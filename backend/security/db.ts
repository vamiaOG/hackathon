import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { seedDatabase } from "@database/seed/seedData";

const globalForDb = globalThis as unknown as {
  __tsehayDb?: DatabaseSync;
  __tsehayDbPath?: string;
};

function resolveDbPath(): string {
  const configured = process.env.SQLITE_DB_PATH || "./database/tsehay_demo.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getDb(): DatabaseSync {
  const targetPath = resolveDbPath();
  if (globalForDb.__tsehayDb && globalForDb.__tsehayDbPath === targetPath) {
    return globalForDb.__tsehayDb;
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const db = new DatabaseSync(targetPath);
  const schemaPath = path.join(
    process.cwd(),
    "database",
    "schema",
    "sqlite_schema.sql"
  );
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  db.exec(schemaSql);
  seedDatabase(db);

  globalForDb.__tsehayDb = db;
  globalForDb.__tsehayDbPath = targetPath;
  return db;
}

const BLOCKED_AUDIT_KEYS = new Set([
  "name",
  "display_name",
  "phone",
  "callback_contact",
  "email",
  "gps",
  "address",
  "message",
  "description",
  "optional_description",
  "narrative",
  "password",
]);

/**
 * Logs strictly non-PII system events per Safe by Design (Slide 26: Log events, not people).
 */
export function logAuditEvent(
  eventType: string,
  actorType: "anonymous_user" | "staff" | "system",
  actorId: string,
  targetType: string,
  targetId: string,
  metadata: Record<string, unknown> = {}
): void {
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(metadata)) {
    if (!BLOCKED_AUDIT_KEYS.has(k.toLowerCase())) {
      sanitized[k] = v;
    }
  }
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_events (id, event_type, actor_type, actor_id, target_type, target_id, metadata_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    crypto.randomUUID(),
    eventType,
    actorType,
    actorId,
    targetType,
    targetId,
    JSON.stringify(sanitized)
  );
}
