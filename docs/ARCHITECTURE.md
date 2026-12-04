# Tsehay V2 — System Architecture & Database Design

## High-Level Architecture

```mermaid
flowchart TB
  subgraph Client["Survivor & Bystander Client (PWA · Zero-Trace Memory)"]
    UI["Mobile-First UI (Forest Green / Ivory)"]
    QE["Quick Exit + Double-Esc -> Camouflage Screen"]
    SW["Restricted PWA Service Worker (Static Shell Only — Never /api/*)"]
  end

  subgraph StaffUI["Protected Staff Portal (/staff)"]
    Login["Staff Login + TOTP MFA + Lockout"]
    Dash["Scoped Case & Referral Dashboard"]
  end

  subgraph API["Next.js Server API Layer (Zod Validated + Rate Limited)"]
    AssistAPI["/api/assistant (Ephemeral, No DB Storage)"]
    DirAPI["/api/directory, /api/education, /api/affirmations"]
    ReportAPI["/api/reports & /api/reports/withdraw"]
    StaffAPI["/api/staff/* (HTTP-Only Strict Cookie + RBAC)"]
  end

  subgraph Security["Security & AI Guardrails"]
    Danger["Deterministic Danger-Check + Injection Filter"]
    Crypto["AES-256-GCM Field Encryption + scrypt + TOTP"]
    Audit["Event-Only Audit Logger (Zero PII)"]
  end

  subgraph DB["Database Layer (SQLite Runtime / PostgreSQL + RLS Production)"]
    Tables["staff_users, staff_roles, service_providers, service_categories,\nknowledge_articles, consent_records, support_requests, referrals, affirmations, audit_events"]
  end

  UI --> AssistAPI
  UI --> DirAPI
  UI --> ReportAPI
  Login --> StaffAPI
  Dash --> StaffAPI

  AssistAPI --> Danger
  ReportAPI --> Crypto
  StaffAPI --> Crypto
  ReportAPI --> Audit
  StaffAPI --> Audit
  Danger --> Audit

  Crypto --> Tables
  DirAPI --> Tables
```

## Entity Relationships

- `staff_roles (1) ──< (N) staff_users`
- `service_categories (1) ──< (N) service_providers`
- `consent_records (1) ── (1) support_requests`
- `staff_users (1) ──< (N) support_requests` (`assigned_staff_id`)
- `support_requests (1) ──< (N) referrals`
- `service_providers (1) ──< (N) referrals`
- `audit_events` — independent append-only event stream containing zero PII or narrative fields.
