import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@backend/security/auth";
import {
  listScopedReferrals,
  listScopedSupportRequests,
} from "@backend/services/reportService";
import { listStaffDirectoryForAdmin } from "@backend/services/adminService";

export async function GET() {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (staff.role === "system_admin") {
    return NextResponse.json(
      {
        cases: [],
        referrals: [],
        assignable_workers: [],
        notice:
          "Least-privilege policy: System Administrators do not have access to survivor support narratives or personal callback details.",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const cases = listScopedSupportRequests(staff);
  const referrals = listScopedReferrals(staff);
  const assignable_workers =
    staff.role === "case_coordinator" ? listStaffDirectoryForAdmin(staff) : [];

  return NextResponse.json(
    { cases, referrals, assignable_workers },
    { headers: { "Cache-Control": "no-store" } }
  );
}
