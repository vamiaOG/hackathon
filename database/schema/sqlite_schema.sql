-- Tsehay V2 — SQLite Schema (Mirrors 001_initial_postgres.sql for zero-config local execution)
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS staff_roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL CHECK (code IN ('support_worker', 'case_coordinator', 'system_admin')),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  permissions_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role_id INTEGER NOT NULL REFERENCES staff_roles(id),
  assigned_region TEXT,
  organization_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  mfa_secret_enc TEXT,
  mfa_enabled INTEGER NOT NULL DEFAULT 1,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  is_synthetic INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS service_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_am TEXT NOT NULL,
  name_om TEXT NOT NULL,
  name_ti TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS service_providers (
  id TEXT PRIMARY KEY,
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
  last_reviewed_at TEXT NOT NULL,
  is_emergency INTEGER NOT NULL DEFAULT 0,
  is_synthetic INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS knowledge_articles (
  id TEXT PRIMARY KEY,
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
  quiz_json TEXT NOT NULL DEFAULT '[]',
  source_reference TEXT NOT NULL,
  translation_status TEXT NOT NULL CHECK (translation_status IN ('approved', 'draft_for_native_review')),
  last_reviewed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS consent_records (
  id TEXT PRIMARY KEY,
  deletion_token_hash TEXT NOT NULL,
  purpose_storage INTEGER NOT NULL DEFAULT 0,
  purpose_callback INTEGER NOT NULL DEFAULT 0,
  purpose_partner_share INTEGER NOT NULL DEFAULT 0,
  shared_organization TEXT,
  language TEXT NOT NULL CHECK (language IN ('en', 'am', 'om', 'ti')),
  status TEXT NOT NULL CHECK (status IN ('active', 'withdrawn')) DEFAULT 'active',
  retention_days INTEGER NOT NULL DEFAULT 30,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  withdrawn_at TEXT
);

CREATE TABLE IF NOT EXISTS support_requests (
  id TEXT PRIMARY KEY,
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
  callback_requested INTEGER NOT NULL DEFAULT 0,
  consent_id TEXT NOT NULL REFERENCES consent_records(id),
  assigned_staff_id TEXT REFERENCES staff_users(id),
  status TEXT NOT NULL CHECK (status IN ('new', 'in_review', 'referred', 'follow_up', 'closed', 'deleted')) DEFAULT 'new',
  is_synthetic INTEGER NOT NULL DEFAULT 1,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  support_request_id TEXT NOT NULL REFERENCES support_requests(id) ON DELETE CASCADE,
  provider_id TEXT REFERENCES service_providers(id),
  organization_name TEXT NOT NULL,
  created_by_staff_id TEXT NOT NULL REFERENCES staff_users(id),
  consent_verified INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('pending', 'accepted', 'completed', 'declined')) DEFAULT 'pending',
  follow_up_date TEXT,
  encrypted_handoff_note TEXT,
  note_iv TEXT,
  note_tag TEXT,
  is_synthetic INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('anonymous_user', 'staff', 'system')),
  actor_id TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS affirmations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  quote_en TEXT NOT NULL,
  quote_am TEXT NOT NULL,
  quote_om TEXT NOT NULL,
  quote_ti TEXT NOT NULL,
  theme TEXT NOT NULL,
  action_prompt_en TEXT NOT NULL,
  translation_status TEXT NOT NULL CHECK (translation_status IN ('approved', 'draft_for_native_review')),
  source_note TEXT NOT NULL
);
