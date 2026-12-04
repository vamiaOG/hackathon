import crypto from "node:crypto";
import type { SQLInputValue } from "node:sqlite";
import { getDb, logAuditEvent } from "@backend/security/db";
import type {
  ServiceCategory,
  ServiceProvider,
  StaffSessionUser,
} from "@shared/types";
import type { z } from "zod";
import type { CreateProviderSchema } from "@backend/validators/schemas";

export function listCategories(): ServiceCategory[] {
  const db = getDb();
  return db
    .prepare("SELECT * FROM service_categories ORDER BY sort_order ASC")
    .all() as unknown as ServiceCategory[];
}

export function searchServiceProviders(filters: {
  categorySlug?: string;
  region?: string;
  query?: string;
  emergencyOnly?: boolean;
}): ServiceProvider[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: SQLInputValue[] = [];

  if (filters.categorySlug && filters.categorySlug !== "all") {
    clauses.push("sc.slug = ?");
    params.push(filters.categorySlug);
  }
  if (filters.region && filters.region !== "all") {
    clauses.push("(sp.region = ? OR sp.region = 'National (Ethiopia)')");
    params.push(filters.region);
  }
  if (filters.emergencyOnly) {
    clauses.push("sp.is_emergency = 1");
  }
  if (filters.query && filters.query.trim()) {
    const q = `%${filters.query.trim()}%`;
    clauses.push(
      "(sp.name LIKE ? OR sp.services_summary LIKE ? OR sp.hotline LIKE ? OR sp.region LIKE ?)"
    );
    params.push(q, q, q, q);
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `SELECT sp.*, sc.slug AS category_slug
       FROM service_providers sp
       JOIN service_categories sc ON sp.category_id = sc.id
       ${where}
       ORDER BY sp.is_emergency DESC, sp.is_synthetic ASC, sp.name ASC`
    )
    .all(...params) as unknown as Array<
    Omit<ServiceProvider, "is_emergency" | "is_synthetic"> & {
      is_emergency: number;
      is_synthetic: number;
    }
  >;

  return rows.map((r) => ({
    ...r,
    is_emergency: Boolean(r.is_emergency),
    is_synthetic: Boolean(r.is_synthetic),
  }));
}

export function addServiceProvider(
  staff: StaffSessionUser,
  input: z.infer<typeof CreateProviderSchema>
): { ok: boolean; error?: string; statusCode?: number; id?: string } {
  if (staff.role !== "case_coordinator" && staff.role !== "system_admin") {
    return {
      ok: false,
      error: "Only coordinators or system administrators can update the service directory.",
      statusCode: 403,
    };
  }
  const db = getDb();
  const cat = db
    .prepare("SELECT id FROM service_categories WHERE slug = ?")
    .get(input.category_slug) as { id: number } | undefined;
  if (!cat) {
    return { ok: false, error: "Unknown service category.", statusCode: 400 };
  }

  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO service_providers
     (id, category_id, name, hotline, secondary_contact, region, city, services_summary, languages_supported, opening_hours, verification_status, verified_source, last_reviewed_at, is_emergency, is_synthetic)
     VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, date('now'), 0, ?)`
  ).run(
    id,
    cat.id,
    input.name,
    input.hotline,
    input.region,
    input.city ?? null,
    input.services_summary,
    input.languages_supported,
    input.opening_hours,
    input.verification_status,
    `Added by ${staff.role} (${staff.organization_name})`,
    input.verification_status === "synthetic_demo" ? 1 : 0
  );

  logAuditEvent("directory_provider_added", "staff", staff.id, "provider", id, {
    region: input.region,
    verification_status: input.verification_status,
  });

  return { ok: true, id };
}
