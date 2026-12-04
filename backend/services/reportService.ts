import crypto from "node:crypto";
import { getDb, logAuditEvent } from "@backend/security/db";
import {
  decryptField,
  encryptField,
  generateDeletionToken,
  hashToken,
} from "@backend/security/crypto";
import type {
  ReferralRecord,
  StaffSessionUser,
  SupportRequestSummary,
} from "@shared/types";
import type { z } from "zod";
import type {
  CreateReferralSchema,
  SubmitReportSchema,
  UpdateCaseSchema,
} from "@backend/validators/schemas";

export function createSupportRequest(
  input: z.infer<typeof SubmitReportSchema>
): {
  id: string;
  reference_code: string;
  deletion_token: string;
  expires_at: string;
  retention_days: number;
} {
  const db = getDb();
  const consentId = crypto.randomUUID();
  const requestId = crypto.randomUUID();
  const deletionToken = generateDeletionToken();
  const referenceCode = `TSH-${crypto
    .randomBytes(3)
    .toString("hex")
    .toUpperCase()}`;

  const retentionDays = input.consent.retention_days ?? 30;
  const expiresAt = new Date(
    Date.now() + retentionDays * 24 * 60 * 60 * 1000
  ).toISOString();

  db.prepare(
    `INSERT INTO consent_records
     (id, deletion_token_hash, purpose_storage, purpose_callback, purpose_partner_share, shared_organization, language, status, retention_days)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?)`
  ).run(
    consentId,
    hashToken(deletionToken),
    input.consent.purpose_storage ? 1 : 0,
    input.consent.purpose_callback ? 1 : 0,
    input.consent.purpose_partner_share ? 1 : 0,
    input.consent.purpose_partner_share
      ? input.consent.shared_organization ?? null
      : null,
    input.language,
    retentionDays
  );

  const sensitivePayload = {
    display_name: input.display_name || undefined,
    optional_description: input.optional_description || undefined,
    callback_contact:
      input.callback_requested && input.consent.purpose_callback
        ? input.callback_contact
        : undefined,
    safe_contact_window:
      input.callback_requested && input.consent.purpose_callback
        ? input.safe_contact_window
        : undefined,
    bystander_safety_note:
      input.reporter_type === "bystander"
        ? input.bystander_safety_note
        : undefined,
    internal_notes: [],
  };

  const encrypted = encryptField(JSON.stringify(sensitivePayload));

  db.prepare(
    `INSERT INTO support_requests
     (id, reference_code, reporter_type, bystander_relationship, violence_type, urgency_level, region, age_range, encrypted_payload, payload_iv, payload_tag, callback_requested, consent_id, status, is_synthetic, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', 1, ?)`
  ).run(
    requestId,
    referenceCode,
    input.reporter_type,
    input.reporter_type === "bystander"
      ? input.bystander_relationship ?? null
      : null,
    input.violence_type,
    input.urgency_level,
    input.region,
    input.age_range ?? null,
    encrypted.ciphertext,
    encrypted.iv,
    encrypted.tag,
    input.callback_requested ? 1 : 0,
    consentId,
    expiresAt
  );

  logAuditEvent(
    input.reporter_type === "bystander"
      ? "bystander_report_submitted"
      : "report_submitted",
    "anonymous_user",
    "anon",
    "support_request",
    referenceCode,
    {
      region: input.region,
      urgency_level: input.urgency_level,
      lang: input.language,
      partner_share: input.consent.purpose_partner_share,
    }
  );

  return {
    id: requestId,
    reference_code: referenceCode,
    deletion_token: deletionToken,
    expires_at: expiresAt,
    retention_days: retentionDays,
  };
}

export function withdrawConsentAndEraseReport(
  referenceCode: string,
  deletionToken: string
): { ok: boolean; error?: string } {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT sr.id, sr.consent_id, sr.status, cr.deletion_token_hash
       FROM support_requests sr
       JOIN consent_records cr ON sr.consent_id = cr.id
       WHERE sr.reference_code = ?`
    )
    .get(referenceCode) as
    | {
        id: string;
        consent_id: string;
        status: string;
        deletion_token_hash: string;
      }
    | undefined;

  if (!row) {
    return { ok: false, error: "Matching report reference was not found." };
  }

  const providedHash = hashToken(deletionToken);
  const expected = Buffer.from(row.deletion_token_hash, "utf8");
  const actual = Buffer.from(providedHash, "utf8");
  if (
    expected.length !== actual.length ||
    !crypto.timingSafeEqual(expected, actual)
  ) {
    return { ok: false, error: "Invalid deletion token." };
  }

  db.prepare(
    `UPDATE consent_records
     SET status = 'withdrawn', purpose_callback = 0, purpose_partner_share = 0, shared_organization = NULL, withdrawn_at = datetime('now')
     WHERE id = ?`
  ).run(row.consent_id);

  db.prepare(
    `UPDATE support_requests
     SET encrypted_payload = '[ERASED]', payload_iv = '', payload_tag = '', callback_requested = 0, status = 'deleted', updated_at = datetime('now')
     WHERE id = ?`
  ).run(row.id);

  db.prepare(
    `UPDATE referrals
     SET encrypted_handoff_note = '[ERASED]', note_iv = '', note_tag = '', status = 'declined', updated_at = datetime('now')
     WHERE support_request_id = ?`
  ).run(row.id);

  logAuditEvent(
    "consent_withdrawn_and_erased",
    "anonymous_user",
    "anon",
    "support_request",
    referenceCode,
    { status: "erased" }
  );

  return { ok: true };
}

interface RawRequestRow {
  id: string;
  reference_code: string;
  reporter_type: "survivor" | "bystander";
  bystander_relationship:
    | "neighbor"
    | "relative"
    | "teacher"
    | "community_member"
    | null;
  violence_type: string;
  urgency_level: "standard" | "urgent";
  region: string;
  age_range: string | null;
  encrypted_payload: string;
  payload_iv: string;
  payload_tag: string;
  callback_requested: number;
  consent_status: "active" | "withdrawn";
  purpose_partner_share: number;
  shared_organization: string | null;
  assigned_staff_id: string | null;
  assigned_staff_name: string | null;
  status: SupportRequestSummary["status"];
  is_synthetic: number;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

/**
 * Enforces Least Privilege RBAC:
 * - support_worker: sees ONLY requests assigned to them (never deleted/other workers' cases).
 * - case_coordinator: sees active requests in their region or National scope.
 * - system_admin: CANNOT read survivor case payloads/narratives (returns empty list / blocked).
 */
export function listScopedSupportRequests(
  staff: StaffSessionUser
): SupportRequestSummary[] {
  if (staff.role === "system_admin") {
    return [];
  }

  const db = getDb();
  let rows: RawRequestRow[] = [];

  if (staff.role === "support_worker") {
    rows = db
      .prepare(
        `SELECT sr.*, cr.status AS consent_status, cr.purpose_partner_share, cr.shared_organization,
                su.display_name AS assigned_staff_name
         FROM support_requests sr
         JOIN consent_records cr ON sr.consent_id = cr.id
         LEFT JOIN staff_users su ON sr.assigned_staff_id = su.id
         WHERE sr.assigned_staff_id = ? AND sr.status != 'deleted'
         ORDER BY sr.created_at DESC`
      )
      .all(staff.id) as unknown as RawRequestRow[];
  } else if (staff.role === "case_coordinator") {
    const regionFilter =
      staff.assigned_region && staff.assigned_region !== "National"
        ? staff.assigned_region
        : null;
    if (regionFilter) {
      rows = db
        .prepare(
          `SELECT sr.*, cr.status AS consent_status, cr.purpose_partner_share, cr.shared_organization,
                  su.display_name AS assigned_staff_name
           FROM support_requests sr
           JOIN consent_records cr ON sr.consent_id = cr.id
           LEFT JOIN staff_users su ON sr.assigned_staff_id = su.id
           WHERE sr.status != 'deleted' AND (sr.region = ? OR sr.assigned_staff_id IS NULL)
           ORDER BY sr.created_at DESC`
        )
        .all(regionFilter) as unknown as RawRequestRow[];
    } else {
      rows = db
        .prepare(
          `SELECT sr.*, cr.status AS consent_status, cr.purpose_partner_share, cr.shared_organization,
                  su.display_name AS assigned_staff_name
           FROM support_requests sr
           JOIN consent_records cr ON sr.consent_id = cr.id
           LEFT JOIN staff_users su ON sr.assigned_staff_id = su.id
           WHERE sr.status != 'deleted'
           ORDER BY sr.created_at DESC`
        )
        .all() as unknown as RawRequestRow[];
    }
  }

  return rows.map((r) => {
    let decrypted: SupportRequestSummary["decrypted_details"] = null;
    try {
      const plain = decryptField(r.encrypted_payload, r.payload_iv, r.payload_tag);
      if (plain) {
        decrypted = JSON.parse(plain);
      }
    } catch {
      decrypted = null;
    }

    return {
      id: r.id,
      reference_code: r.reference_code,
      reporter_type: r.reporter_type,
      bystander_relationship: r.bystander_relationship,
      violence_type: r.violence_type,
      urgency_level: r.urgency_level,
      region: r.region,
      age_range: r.age_range,
      callback_requested: Boolean(r.callback_requested),
      consent_status: r.consent_status,
      purpose_partner_share: Boolean(r.purpose_partner_share),
      shared_organization: r.shared_organization,
      assigned_staff_id: r.assigned_staff_id,
      assigned_staff_name: r.assigned_staff_name,
      status: r.status,
      is_synthetic: Boolean(r.is_synthetic),
      expires_at: r.expires_at,
      created_at: r.created_at,
      updated_at: r.updated_at,
      decrypted_details: decrypted,
    };
  });
}

export function updateScopedSupportRequest(
  staff: StaffSessionUser,
  caseId: string,
  input: z.infer<typeof UpdateCaseSchema>
): { ok: boolean; error?: string; statusCode?: number } {
  if (staff.role === "system_admin") {
    return {
      ok: false,
      error: "System administrators cannot modify survivor case records.",
      statusCode: 403,
    };
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT * FROM support_requests WHERE id = ? AND status != 'deleted'")
    .get(caseId) as RawRequestRow | undefined;

  if (!existing) {
    return { ok: false, error: "Case not found.", statusCode: 404 };
  }

  if (
    staff.role === "support_worker" &&
    existing.assigned_staff_id !== staff.id
  ) {
    return {
      ok: false,
      error: "Forbidden: you can only update cases assigned to you.",
      statusCode: 403,
    };
  }

  if (
    input.assigned_staff_id !== undefined &&
    staff.role !== "case_coordinator"
  ) {
    return {
      ok: false,
      error: "Only case coordinators may reassign cases.",
      statusCode: 403,
    };
  }

  let nextEnc = {
    ciphertext: existing.encrypted_payload,
    iv: existing.payload_iv,
    tag: existing.payload_tag,
  };

  if (input.internal_note) {
    const plain = decryptField(
      existing.encrypted_payload,
      existing.payload_iv,
      existing.payload_tag
    );
    const parsed = plain ? JSON.parse(plain) : {};
    const notes = Array.isArray(parsed.internal_notes)
      ? parsed.internal_notes
      : [];
    notes.push({
      author_name: staff.display_name,
      note: input.internal_note,
      created_at: new Date().toISOString(),
    });
    parsed.internal_notes = notes;
    nextEnc = encryptField(JSON.stringify(parsed));
  }

  const nextStatus = input.status ?? existing.status;
  const nextAssigned =
    input.assigned_staff_id !== undefined
      ? input.assigned_staff_id
      : existing.assigned_staff_id;

  db.prepare(
    `UPDATE support_requests
     SET status = ?, assigned_staff_id = ?, encrypted_payload = ?, payload_iv = ?, payload_tag = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    nextStatus,
    nextAssigned,
    nextEnc.ciphertext,
    nextEnc.iv,
    nextEnc.tag,
    caseId
  );

  logAuditEvent(
    "case_updated",
    "staff",
    staff.id,
    "support_request",
    existing.reference_code,
    { status: nextStatus, assigned: Boolean(nextAssigned) }
  );

  return { ok: true };
}

export function createConsentVerifiedReferral(
  staff: StaffSessionUser,
  input: z.infer<typeof CreateReferralSchema>
): { ok: boolean; error?: string; statusCode?: number; referralId?: string } {
  if (staff.role !== "case_coordinator") {
    return {
      ok: false,
      error: "Only authorized case coordinators can issue partner referrals.",
      statusCode: 403,
    };
  }

  const db = getDb();
  const req = db
    .prepare(
      `SELECT sr.id, sr.reference_code, sr.status, cr.purpose_partner_share, cr.status AS consent_status
       FROM support_requests sr
       JOIN consent_records cr ON sr.consent_id = cr.id
       WHERE sr.id = ?`
    )
    .get(input.support_request_id) as
    | {
        id: string;
        reference_code: string;
        status: string;
        purpose_partner_share: number;
        consent_status: string;
      }
    | undefined;

  if (!req || req.status === "deleted") {
    return { ok: false, error: "Support request not found.", statusCode: 404 };
  }

  if (req.consent_status !== "active" || !req.purpose_partner_share) {
    return {
      ok: false,
      error:
        "Referral blocked: survivor/reporter did not grant consent to share with a partner organization.",
      statusCode: 403,
    };
  }

  const referralId = crypto.randomUUID();
  const encNote = input.handoff_note
    ? encryptField(input.handoff_note)
    : { ciphertext: null, iv: null, tag: null };

  db.prepare(
    `INSERT INTO referrals
     (id, support_request_id, provider_id, organization_name, created_by_staff_id, consent_verified, status, follow_up_date, encrypted_handoff_note, note_iv, note_tag, is_synthetic)
     VALUES (?, ?, ?, ?, ?, 1, 'pending', ?, ?, ?, ?, 1)`
  ).run(
    referralId,
    req.id,
    input.provider_id ?? null,
    input.organization_name,
    staff.id,
    input.follow_up_date ?? null,
    encNote.ciphertext,
    encNote.iv,
    encNote.tag
  );

  db.prepare(
    "UPDATE support_requests SET status = 'referred', updated_at = datetime('now') WHERE id = ?"
  ).run(req.id);

  logAuditEvent(
    "referral_created",
    "staff",
    staff.id,
    "referral",
    req.reference_code,
    { organization: input.organization_name, consent_verified: true }
  );

  return { ok: true, referralId };
}

export function listScopedReferrals(staff: StaffSessionUser): ReferralRecord[] {
  if (staff.role === "system_admin") return [];
  const db = getDb();
  const query =
    staff.role === "support_worker"
      ? `SELECT rf.*, sr.reference_code
         FROM referrals rf
         JOIN support_requests sr ON rf.support_request_id = sr.id
         WHERE sr.assigned_staff_id = ? AND sr.status != 'deleted'
         ORDER BY rf.created_at DESC`
      : `SELECT rf.*, sr.reference_code
         FROM referrals rf
         JOIN support_requests sr ON rf.support_request_id = sr.id
         WHERE sr.status != 'deleted'
         ORDER BY rf.created_at DESC`;

  const rows = (
    staff.role === "support_worker"
      ? db.prepare(query).all(staff.id)
      : db.prepare(query).all()
  ) as Array<
    Omit<ReferralRecord, "consent_verified" | "is_synthetic"> & {
      encrypted_handoff_note?: string | null;
      note_iv?: string | null;
      note_tag?: string | null;
      consent_verified: number;
      is_synthetic: number;
    }
  >;

  return rows.map((r) => {
    let handoffNote: string | null = null;
    if (r.encrypted_handoff_note && r.note_iv && r.note_tag) {
      try {
        handoffNote = decryptField(r.encrypted_handoff_note, r.note_iv, r.note_tag);
      } catch {
        handoffNote = null;
      }
    }
    return {
      id: r.id,
      support_request_id: r.support_request_id,
      reference_code: r.reference_code,
      provider_id: r.provider_id,
      organization_name: r.organization_name,
      created_by_staff_id: r.created_by_staff_id,
      consent_verified: Boolean(r.consent_verified),
      status: r.status,
      follow_up_date: r.follow_up_date,
      handoff_note: handoffNote,
      is_synthetic: Boolean(r.is_synthetic),
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  });
}
