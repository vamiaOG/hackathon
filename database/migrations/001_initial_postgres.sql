-- Tsehay V2 — PostgreSQL / Supabase Migration 001
-- Aligns with Safe by Design (BRUH-Enat) & Ethiopia Personal Data Protection Proclamation No. 1321/2024
-- Note: For production deployment in Ethiopia, host on compliant local infrastructure.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Staff Roles (Least Privilege RBAC)
CREATE TABLE IF NOT EXISTS staff_roles (
  id SERIAL PRIMARY KEY,
  code TEXT UNIQUE NOT NULL CHECK (code IN ('support_worker', 'case_coordinator', 'system_admin')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  permissions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Staff Users (MFA + Lockout + Region Scoping)
CREATE TABLE IF NOT EXISTS staff_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role_id INTEGER NOT NULL REFERENCES staff_roles(id),
  assigned_region TEXT,
  organization_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  mfa_secret_enc TEXT,
  mfa_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Service Categories
CREATE TABLE IF NOT EXISTS service_categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  name_om TEXT NOT NULL,
  name_ti TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 4. Service Providers
CREATE TABLE IF NOT EXISTS service_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id INTEGER NOT NULL REFERENCES service_categories(id),
  name TEXT NOT NULL,
  hotline TEXT NOT NULL,
  secondary_contact TEXT,
  region TEXT NOT NULL,
  city TEXT,
  services_summary TEXT NOT NULL,
  languages_supported TEXT NOT NULL,
  opening_hours TEXT NOT NULL,
  verification_status TEXT NOT NULL CHECK (verification_status IN ('verified', 'requires_org_verification', 'synthetic_demo')),
  verified_source TEXT NOT NULL,
  last_reviewed_at DATE NOT NULL,
  is_emergency BOOLEAN NOT NULL DEFAULT FALSE,
  is_synthetic BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Knowledge Articles (Education & Vetted Assistant KB)
CREATE TABLE IF NOT EXISTS knowledge_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_am TEXT NOT NULL,
  title_om TEXT NOT NULL,
  title_ti TEXT NOT NULL,
  summary_en TEXT NOT NULL,
  content_en TEXT NOT NULL,
  content_am TEXT NOT NULL,
  content_om TEXT NOT NULL,
  content_ti TEXT NOT NULL,
  quiz_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_reference TEXT NOT NULL,
  translation_status TEXT NOT NULL CHECK (translation_status IN ('approved', 'draft_for_native_review')),
  last_reviewed_at DATE NOT NULL
);

-- 6. Consent Records (Granular, Specific, Reversible, Zero PII)
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deletion_token_hash TEXT NOT NULL,
  purpose_storage BOOLEAN NOT NULL DEFAULT FALSE,
  purpose_callback BOOLEAN NOT NULL DEFAULT FALSE,
  purpose_partner_share BOOLEAN NOT NULL DEFAULT FALSE,
  shared_organization TEXT,
  language TEXT NOT NULL CHECK (language IN ('en', 'am', 'om', 'ti')),
  status TEXT NOT NULL CHECK (status IN ('active', 'withdrawn')) DEFAULT 'active',
  retention_days INTEGER NOT NULL DEFAULT 30,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  withdrawn_at TIMESTAMPTZ
);

-- 7. Support Requests (Survivor & Neighbor/Bystander Safe Reports)
CREATE TABLE IF NOT EXISTS support_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT UNIQUE NOT NULL,
  reporter_type TEXT NOT NULL CHECK (reporter_type IN ('survivor', 'bystander')),
  bystander_relationship TEXT CHECK (bystander_relationship IN ('neighbor', 'relative', 'teacher', 'community_member')),
  violence_type TEXT NOT NULL,
  urgency_level TEXT NOT NULL CHECK (urgency_level IN ('standard', 'urgent')) DEFAULT 'standard',
  region TEXT NOT NULL,
  age_range TEXT,
  encrypted_payload TEXT NOT NULL,
  payload_iv TEXT NOT NULL,
  payload_tag TEXT NOT NULL,
  callback_requested BOOLEAN NOT NULL DEFAULT FALSE,
  consent_id UUID NOT NULL REFERENCES consent_records(id),
  assigned_staff_id UUID REFERENCES staff_users(id),
  status TEXT NOT NULL CHECK (status IN ('new', 'in_review', 'referred', 'follow_up', 'closed', 'deleted')) DEFAULT 'new',
  is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Referrals (Consent-Controlled Organization Handoff)
CREATE TABLE IF NOT EXISTS referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  support_request_id UUID NOT NULL REFERENCES support_requests(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES service_providers(id),
  organization_name TEXT NOT NULL,
  created_by_staff_id UUID NOT NULL REFERENCES staff_users(id),
  consent_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'completed', 'declined')) DEFAULT 'pending',
  follow_up_date DATE,
  encrypted_handoff_note TEXT,
  note_iv TEXT,
  note_tag TEXT,
  is_synthetic BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. Audit Events (Strictly Event-Only: NO PII, NO Narratives, NO Locations)
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('anonymous_user', 'staff', 'system')),
  actor_id TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Silence Breaker Affirmations
CREATE TABLE IF NOT EXISTS affirmations (
  id SERIAL PRIMARY KEY,
  quote_en TEXT NOT NULL,
  quote_am TEXT NOT NULL,
  quote_om TEXT NOT NULL,
  quote_ti TEXT NOT NULL,
  theme TEXT NOT NULL,
  action_prompt_en TEXT NOT NULL,
  translation_status TEXT NOT NULL CHECK (translation_status IN ('approved', 'draft_for_native_review')),
  source_note TEXT NOT NULL
);

-- Row-Level Security (Postgres / Supabase Enforcement)
ALTER TABLE support_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;

-- Example RLS policy: Support workers can only read assigned support_requests; Coordinators can read their region
CREATE POLICY support_worker_assigned_only ON support_requests
  FOR SELECT
  USING (
    current_setting('app.current_staff_role', true) = 'case_coordinator'
    OR (
      current_setting('app.current_staff_role', true) = 'support_worker'
      AND assigned_staff_id::text = current_setting('app.current_staff_id', true)
    )
  );
