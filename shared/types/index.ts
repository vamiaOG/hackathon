export type Language = "en" | "am" | "om" | "ti";

export type StaffRoleCode = "support_worker" | "case_coordinator" | "system_admin";

export type VerificationStatus =
  | "verified"
  | "requires_org_verification"
  | "synthetic_demo";

export type TranslationStatus = "approved" | "draft_for_native_review";

export type ReporterType = "survivor" | "bystander";

export type BystanderRelationship =
  | "neighbor"
  | "relative"
  | "teacher"
  | "community_member";

export type CaseStatus =
  | "new"
  | "in_review"
  | "referred"
  | "follow_up"
  | "closed"
  | "deleted";

export type ReferralStatus = "pending" | "accepted" | "completed" | "declined";

export interface ServiceCategory {
  id: number;
  slug: string;
  name_en: string;
  name_am: string;
  name_om: string;
  name_ti: string;
  sort_order: number;
}

export interface ServiceProvider {
  id: string;
  category_id: number;
  category_slug?: string;
  name: string;
  hotline: string;
  secondary_contact: string | null;
  region: string;
  city: string | null;
  services_summary: string;
  languages_supported: string;
  opening_hours: string;
  verification_status: VerificationStatus;
  verified_source: string;
  last_reviewed_at: string;
  is_emergency: boolean;
  is_synthetic: boolean;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  category:
    | "gbv_basics"
    | "tfgbv"
    | "consent_rights"
    | "digital_safety"
    | "support_services"
    | "prevention";
  title_en: string;
  title_am: string;
  title_om: string;
  title_ti: string;
  summary_en: string;
  content_en: string;
  content_am: string;
  content_om: string;
  content_ti: string;
  quiz_json: QuizQuestion[];
  source_reference: string;
  translation_status: TranslationStatus;
  last_reviewed_at: string;
}

export interface Affirmation {
  id: number;
  quote_en: string;
  quote_am: string;
  quote_om: string;
  quote_ti: string;
  theme: string;
  action_prompt_en: string;
  translation_status: TranslationStatus;
  source_note: string;
}

export interface AssistantResponse {
  mode: "URGENT_HELP" | "VETTED_GUIDANCE" | "OUT_OF_SCOPE" | "BLOCKED_INJECTION";
  is_ai_generated: boolean;
  ai_disclosure: string;
  danger_detected: boolean;
  danger_reasons?: string[];
  emergency_contacts: Array<{
    name: string;
    hotline: string;
    note: string;
  }>;
  reply: string;
  follow_up_options: string[];
  human_handover_offered: boolean;
  source_citations: string[];
}

export interface StaffSessionUser {
  id: string;
  username: string;
  display_name: string;
  role: StaffRoleCode;
  assigned_region: string | null;
  organization_name: string;
  permissions: string[];
  is_synthetic: boolean;
}

export interface SupportRequestSummary {
  id: string;
  reference_code: string;
  reporter_type: ReporterType;
  bystander_relationship: BystanderRelationship | null;
  violence_type: string;
  urgency_level: "standard" | "urgent";
  region: string;
  age_range: string | null;
  callback_requested: boolean;
  consent_status: "active" | "withdrawn";
  purpose_partner_share: boolean;
  shared_organization: string | null;
  assigned_staff_id: string | null;
  assigned_staff_name?: string | null;
  status: CaseStatus;
  is_synthetic: boolean;
  expires_at: string;
  created_at: string;
  updated_at: string;
  decrypted_details?: {
    display_name?: string;
    optional_description?: string;
    callback_contact?: string;
    safe_contact_window?: string;
    bystander_safety_note?: string;
    internal_notes?: Array<{
      author_name: string;
      note: string;
      created_at: string;
    }>;
  } | null;
}

export interface ReferralRecord {
  id: string;
  support_request_id: string;
  reference_code?: string;
  provider_id: string | null;
  organization_name: string;
  created_by_staff_id: string;
  consent_verified: boolean;
  status: ReferralStatus;
  follow_up_date: string | null;
  handoff_note?: string | null;
  is_synthetic: boolean;
  created_at: string;
  updated_at: string;
}
