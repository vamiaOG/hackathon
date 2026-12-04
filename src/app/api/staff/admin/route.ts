import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedStaff } from "@backend/security/auth";
import {
  listAnonymizedAuditEvents,
  listStaffDirectoryForAdmin,
  toggleStaffActiveStatus,
} from "@backend/services/adminService";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (staff.role !== "system_admin" && staff.role !== "case_coordinator") {
    return NextResponse.json(
      { error: "Forbidden: insufficient role permissions." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const audit_events = listAnonymizedAuditEvents(staff);
  const staff_users =
    staff.role === "system_admin" ? listStaffDirectoryForAdmin(staff) : [];

  return NextResponse.json(
    { audit_events, staff_users },
    { headers: { "Cache-Control": "no-store" } }
  );
}

const ToggleSchema = z.object({
  user_id: z.string().uuid(),
  is_active: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = ToggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid staff toggle payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = toggleStaffActiveStatus(
    staff,
    parsed.data.user_id,
    parsed.data.is_active
  );
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error },
      { status: res.statusCode || 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
