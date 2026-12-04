import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { getDb } from "@backend/security/db";
import { generateTotpCode } from "@backend/security/crypto";
import { authenticateStaff } from "@backend/security/auth";
import {
  createConsentVerifiedReferral,
  createSupportRequest,
  listScopedSupportRequests,
  updateScopedSupportRequest,
  withdrawConsentAndEraseReport,
} from "@backend/services/reportService";
import { SubmitReportSchema } from "@backend/validators/schemas";

const tmpDb = path.join(os.tmpdir(), `tsehay_test_${Date.now()}.db`);

beforeAll(() => {
  process.env.SQLITE_DB_PATH = tmpDb;
  getDb();
});

describe("Consent, Data Deletion, Neighbor Reporting & RBAC", () => {
  it("rejects callback request without separate callback consent", () => {
    const parsed = SubmitReportSchema.safeParse({
      reporter_type: "survivor",
      violence_type: "tfgbv_sextortion",
      urgency_level: "standard",
      region: "Addis Ababa",
      callback_requested: true,
      callback_contact: "0900000000",
      language: "en",
      consent: {
        purpose_storage: true,
        purpose_callback: false,
        purpose_partner_share: false,
        retention_days: 30,
      },
    });
    expect(parsed.success).toBe(false);
  });

  it("supports survivor submission, consent withdrawal, and permanent erasure", () => {
    const input = SubmitReportSchema.parse({
      reporter_type: "survivor",
      violence_type: "emotional",
      urgency_level: "standard",
      region: "Oromia",
      display_name: "Test User Delete",
      optional_description: "Synthetic test narrative to be erased.",
      callback_requested: false,
      language: "en",
      consent: {
        purpose_storage: true,
        purpose_callback: false,
        purpose_partner_share: false,
        retention_days: 14,
      },
    });

    const created = createSupportRequest(input);
    expect(created.reference_code).toMatch(/^TSH-/);
    expect(created.deletion_token).toMatch(/^TSH-DEL-/);

    // Wrong deletion token fails
    const badWithdraw = withdrawConsentAndEraseReport(
      created.reference_code,
      "TSH-DEL-WRONG"
    );
    expect(badWithdraw.ok).toBe(false);

    // Valid deletion token wipes payload permanently
    const okWithdraw = withdrawConsentAndEraseReport(
      created.reference_code,
      created.deletion_token
    );
    expect(okWithdraw.ok).toBe(true);

    const db = getDb();
    const row = db
      .prepare(
        "SELECT encrypted_payload, status FROM support_requests WHERE id = ?"
      )
      .get(created.id) as { encrypted_payload: string; status: string };
    expect(row.status).toBe("deleted");
    expect(row.encrypted_payload).toBe("[ERASED]");
  });

  it("supports anonymous Neighbor/Teacher safe reporting with Do-No-Harm check", () => {
    const badBystander = SubmitReportSchema.safeParse({
      reporter_type: "bystander",
      bystander_relationship: "neighbor",
      bystander_do_no_harm_confirmed: false,
      violence_type: "physical",
      region: "Addis Ababa",
      consent: {
        purpose_storage: true,
        purpose_callback: false,
        purpose_partner_share: false,
        retention_days: 30,
      },
    });
    expect(badBystander.success).toBe(false);

    const validBystander = SubmitReportSchema.parse({
      reporter_type: "bystander",
      bystander_relationship: "neighbor",
      bystander_do_no_harm_confirmed: true,
      bystander_safety_note: "Do not knock on door; safe contact via school.",
      violence_type: "physical",
      urgency_level: "urgent",
      region: "Addis Ababa",
      consent: {
        purpose_storage: true,
        purpose_callback: false,
        purpose_partner_share: false,
        retention_days: 30,
      },
    });
    const created = createSupportRequest(validBystander);
    expect(created.reference_code).toMatch(/^TSH-/);
  });

  it("enforces staff MFA login, least-privilege RBAC, and referral consent checks", () => {
    const workerAuth = authenticateStaff(
      "worker.selam.demo",
      "TsehayDemo!2026",
      generateTotpCode("JBSWY3DPEHPK3PXP")
    );
    expect(workerAuth.ok).toBe(true);

    const coordAuth = authenticateStaff(
      "coord.liya.demo",
      "TsehayDemo!2026",
      generateTotpCode("KRSXG5CTMVRXEZLU")
    );
    expect(coordAuth.ok).toBe(true);

    const adminAuth = authenticateStaff(
      "admin.hanna.demo",
      "TsehayDemo!2026",
      generateTotpCode("MFRGGZDFMZTWQ2LK")
    );
    expect(adminAuth.ok).toBe(true);

    // System admin gets ZERO survivor case records
    expect(listScopedSupportRequests(adminAuth.user!).length).toBe(0);

    const coordCases = listScopedSupportRequests(coordAuth.user!);
    const workerCases = listScopedSupportRequests(workerAuth.user!);
    expect(coordCases.length).toBeGreaterThan(workerCases.length);

    // Support worker CANNOT update an unassigned case
    const unassignedCase = coordCases.find((c) => !c.assigned_staff_id);
    expect(unassignedCase).toBeDefined();
    const forbiddenUpdate = updateScopedSupportRequest(
      workerAuth.user!,
      unassignedCase!.id,
      { status: "in_review" }
    );
    expect(forbiddenUpdate.ok).toBe(false);
    expect(forbiddenUpdate.statusCode).toBe(403);

    // Coordinator CANNOT create a referral when survivor withheld partner share consent
    const noShareCase = coordCases.find((c) => !c.purpose_partner_share);
    expect(noShareCase).toBeDefined();
    const blockedReferral = createConsentVerifiedReferral(coordAuth.user!, {
      support_request_id: noShareCase!.id,
      organization_name: "EWLA",
    });
    expect(blockedReferral.ok).toBe(false);
    expect(blockedReferral.statusCode).toBe(403);
  });
});

// Cleanup temp DB handle note: node:sqlite closes on process exit; file sits in OS tmpdir
void fs;
