import { cookies } from "next/headers";
import { getDb, logAuditEvent } from "@backend/security/db";
import {
  decryptField,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifyTotpCode,
} from "@backend/security/crypto";
import type { StaffRoleCode, StaffSessionUser } from "@shared/types";

export const STAFF_COOKIE_NAME = "tsehay_staff_session";

interface StaffRow {
  id: string;
  username: string;
  display_name: string;
  role_code: StaffRoleCode;
  permissions_json: string;
  assigned_region: string | null;
  organization_name: string;
  password_hash: string;
  mfa_secret_enc: string | null;
  mfa_enabled: number;
  failed_attempts: number;
  locked_until: string | null;
  is_active: number;
  is_synthetic: number;
}

export interface AuthAttemptResult {
  ok: boolean;
  error?: string;
  statusCode?: number;
  user?: StaffSessionUser;
  sessionToken?: string;
}

export function authenticateStaff(
  username: string,
  password: string,
  totpCode: string
): AuthAttemptResult {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.*, r.code AS role_code, r.permissions_json
       FROM staff_users u
       JOIN staff_roles r ON u.role_id = r.id
       WHERE u.username = ?`
    )
    .get(username) as StaffRow | undefined;

  if (!row || !row.is_active) {
    logAuditEvent("staff_login_failed", "staff", "unknown", "staff_auth", "login", {
      reason: "invalid_user",
    });
    return {
      ok: false,
      error: "Invalid credentials or MFA code.",
      statusCode: 401,
    };
  }

  if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) {
    logAuditEvent("staff_login_locked", "staff", row.id, "staff_auth", row.id, {
      role: row.role_code,
    });
    return {
      ok: false,
      error: "Account temporarily locked after repeated failed attempts. Try again later.",
      statusCode: 423,
    };
  }

  const passwordValid = verifyPassword(password, row.password_hash);
  let mfaValid = true;
  if (row.mfa_enabled && row.mfa_secret_enc) {
    const parsed = JSON.parse(row.mfa_secret_enc) as {
      ciphertext: string;
      iv: string;
      tag: string;
    };
    const secret = decryptField(parsed.ciphertext, parsed.iv, parsed.tag);
    mfaValid = secret ? verifyTotpCode(secret, totpCode) : false;
  }

  if (!passwordValid || !mfaValid) {
    const nextFailed = row.failed_attempts + 1;
    const lockUntil =
      nextFailed >= 5
        ? new Date(Date.now() + 10 * 60 * 1000).toISOString()
        : null;
    db.prepare(
      "UPDATE staff_users SET failed_attempts = ?, locked_until = ? WHERE id = ?"
    ).run(nextFailed, lockUntil, row.id);

    logAuditEvent("staff_login_failed", "staff", row.id, "staff_auth", row.id, {
      attempts: nextFailed,
      locked: Boolean(lockUntil),
    });

    return {
      ok: false,
      error: lockUntil
        ? "Account locked for 10 minutes after 5 failed attempts."
        : "Invalid credentials or MFA code.",
      statusCode: lockUntil ? 423 : 401,
    };
  }

  db.prepare(
    "UPDATE staff_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?"
  ).run(row.id);

  const sessionToken = signSessionToken(row.id, row.role_code);
  logAuditEvent("staff_login_success", "staff", row.id, "staff_auth", row.id, {
    role: row.role_code,
  });

  return {
    ok: true,
    sessionToken,
    user: {
      id: row.id,
      username: row.username,
      display_name: row.display_name,
      role: row.role_code,
      assigned_region: row.assigned_region,
      organization_name: row.organization_name,
      permissions: JSON.parse(row.permissions_json) as string[],
      is_synthetic: Boolean(row.is_synthetic),
    },
  };
}

export function getStaffFromToken(token: string | undefined): StaffSessionUser | null {
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = getDb();
  const row = db
    .prepare(
      `SELECT u.*, r.code AS role_code, r.permissions_json
       FROM staff_users u
       JOIN staff_roles r ON u.role_id = r.id
       WHERE u.id = ? AND u.is_active = 1`
    )
    .get(payload.sub) as StaffRow | undefined;

  if (!row) return null;

  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role_code,
    assigned_region: row.assigned_region,
    organization_name: row.organization_name,
    permissions: JSON.parse(row.permissions_json) as string[],
    is_synthetic: Boolean(row.is_synthetic),
  };
}

export async function getAuthenticatedStaff(): Promise<StaffSessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(STAFF_COOKIE_NAME)?.value;
  return getStaffFromToken(token);
}

export function hasPermission(
  user: StaffSessionUser,
  permission: string
): boolean {
  return user.permissions.includes(permission);
}
