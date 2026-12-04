import { getDb } from "@backend/security/db";

const db = getDb();
const counts = {
  roles: (db.prepare("SELECT COUNT(*) AS c FROM staff_roles").get() as { c: number }).c,
  staff: (db.prepare("SELECT COUNT(*) AS c FROM staff_users").get() as { c: number }).c,
  categories: (db.prepare("SELECT COUNT(*) AS c FROM service_categories").get() as { c: number }).c,
  providers: (db.prepare("SELECT COUNT(*) AS c FROM service_providers").get() as { c: number }).c,
  articles: (db.prepare("SELECT COUNT(*) AS c FROM knowledge_articles").get() as { c: number }).c,
  affirmations: (db.prepare("SELECT COUNT(*) AS c FROM affirmations").get() as { c: number }).c,
  requests: (db.prepare("SELECT COUNT(*) AS c FROM support_requests").get() as { c: number }).c,
};

console.log("Tsehay V2 database initialized & seeded:", counts);
