# Tsehay V2 — Deployment & Ethiopia Compliance Guide

## 1. Local / Hackathon Deployment
1. Configure `.env.local` from `.env.example` with a freshly generated 64-hex-char `ENCRYPTION_KEY` and strong `SESSION_SECRET`.
2. Ensure `EXTERNAL_AI_ENABLED=false` so zero survivor text leaves the server.
3. Build and run:
   ```bash
   npm run build
   npm run start
   ```

## 2. Production Deployment & Ethiopia Proclamation No. 1321/2024
Per **Safe by Design BRUH Final.pdf (Slide 19)** and **Ethiopia's Personal Data Protection Proclamation No. 1321/2024** (published Federal Negarit Gazette, 24 July 2024):
- **Local Hosting:** Host production PostgreSQL databases and application servers within Ethiopia on compliant infrastructure, or consult qualified Ethiopian legal counsel before any cross-border transfer.
- **Database Migration:** Apply `database/migrations/001_initial_postgres.sql` on PostgreSQL / Supabase (includes Row-Level Security policies).
- **HTTPS Mandatory:** Enforce TLS 1.3 via reverse proxy (Nginx / Caddy) with HSTS enabled (`Strict-Transport-Security`).
- **Disable Demo Endpoints:** Set `NODE_ENV=production` and `NEXT_PUBLIC_DEMO_MODE=false` — this automatically disables `/api/staff/demo-totp` and synthetic seed credential helpers.
- **Verify Helplines & MOUs:** Confirm operating hours, escalation protocols, and referral MOUs directly with Police (`991`), EWLA (`7711`), MSI (`8844`), EliDA (`9043`), Anti-Trafficking (`8797`), and regional One Stop Centers before public launch.
- **Automated Retention Purging:** Schedule a daily cron job to permanently delete expired `support_requests` where `expires_at < NOW()` and purge `audit_events` older than `AUDIT_RETENTION_DAYS`.
