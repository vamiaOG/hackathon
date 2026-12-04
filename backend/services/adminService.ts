import { getDb, logAuditEvent } from "@backend/security/db";
import type { StaffSessionUser } from "@shared/types";

export function listStaffDirectoryForAdmin(staff: StaffSessionUser) {
  const db = getDb();
  if (staff.role === "case_coordinator") {
    // Coordinators only need basic assignee list for case assignment
    return db
      .prepare(
        `SELECT u.id, u.display_name, u.assigned_region, r.code AS role_code
         FROM staff_users u
         JOIN staff_roles r ON u.role_id = r.id
         WHERE u.is_active = 1 AND r.code = 'support_worker'`
      )
      .all();
  }
  if (staff.role !== "system_admin") {
    return [];
  }
  return db
    .prepare(
      `SELECT u.id, u.username, u.display_name, u.assigned_region, u.organization_name, u.mfa_enabled, u.is_active, u.is_synthetic, r.code AS role_code, r.name AS role_name
       FROM staff_users u
       JOIN staff_roles r ON u.role_id = r.id
       ORDER BY r.id ASC`
    )
    .all();
}

export function toggleStaffActiveStatus(
  admin: StaffSessionUser,
  targetUserId: string,
  isActive: boolean
): { ok: boolean; error?: string; statusCode?: number } {
  if (admin.role !== "system_admin") {
    return { ok: false, error: "System Administrator role required.", statusCode: 403 };
  }
  if (admin.id === targetUserId && !isActive) {
    return { ok: false, error: "You cannot deactivate your own active session account.", statusCode: 400 };
  }
  const db = getDb();
  const res = db
    .prepare("UPDATE staff_users SET is_active = ? WHERE id = ?")
    .run(isActive ? 1 : 0, targetUserId);
  if (res.changes === 0) {
    return { ok: false, error: "Staff account not found.", statusCode: 404 };
  }
  logAuditEvent("staff_status_changed", "staff", admin.id, "staff_user", targetUserId, {
    is_active: isActive,
  });
  return { ok: true };
}

export function listAnonymizedAuditEvents(staff: StaffSessionUser) {
  if (staff.role !== "system_admin" && staff.role !== "case_coordinator") {
    return [];
  }
  const db = getDb();
  return db
    .prepare(
      `SELECT id, event_type, actor_type, target_type, target_id, metadata_json, created_at
       FROM audit_events
       ORDER BY created_at DESC
       LIMIT 60`
    )
    .all();
}
