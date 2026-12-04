# Known Limitations & Production-Readiness Checklist

## Known Limitations (Honest Technical Disclosures)
1. **Browser & Device Limits:** A web application cannot delete ISP/Wi-Fi router logs, telecom call logs (`991`/`7711`), keyboard autocomplete history, or stalkerware already installed on a survivor's phone.
2. **Helpline Verification Required:** Shortcodes `991`, `7711`, `8844`, `9043`, and `8797` are sourced from the BRUH-Enat presentation and require direct verification of operating hours and scope with each organization before public launch.
3. **Draft Multilingual Translations:** Amharic, Afaan Oromoo, and Tigrinya translations are labeled as drafts awaiting native-speaker and GBV domain-expert review.
4. **Simulated MFA & Synthetic Records:** Staff MFA uses a simulated TOTP generator in demo mode (`NODE_ENV !== 'production'`), and all case records are `SYNTHETIC`.
5. **Local SQLite Runtime:** The hackathon runner uses Node's built-in SQLite (`node:sqlite`) for zero-setup portability; production must switch to PostgreSQL with RLS (`001_initial_postgres.sql`).

## Production-Readiness Checklist
- [ ] Host PostgreSQL and app servers inside Ethiopia per Proclamation No. 1321/2024.
- [ ] Run legal & DPO review with Ethiopian legal counsel.
- [ ] Complete native-speaker & survivor-advocate review for `am`, `om`, `ti` strings and emergency audio recordings.
- [ ] Verify all helpline shortcodes, shelter referral pathways, and One Stop Center MOUs.
- [ ] Set `NODE_ENV=production`, `NEXT_PUBLIC_DEMO_MODE=false`, and provision real hardware/app TOTP MFA secrets for staff.
- [ ] Enable automated daily purging of expired `support_requests` and old `audit_events`.
- [ ] Upgrade `next` (`15.2.3` -> `>=15.5.29`) and `zod` (`3.25.76` -> `>=4.6.7`) per `npm audit --omit=dev` (4 advisories: 1 critical, 3 high) before production launch.
- [ ] Conduct external penetration testing and accessibility (WCAG 2.1 AA) audit with screen-reader users.
