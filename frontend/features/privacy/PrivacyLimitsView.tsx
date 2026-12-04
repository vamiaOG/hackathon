"use client";

import React from "react";
import { ShieldCheck, AlertTriangle, Database, Lock, EyeOff } from "lucide-react";

export function PrivacyLimitsView() {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[#DCD6C6] bg-white p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#10281F]">
            How Tsehay V2 Protects Your Privacy — And Our Honest Limitations
          </h1>
        </div>
        <p className="mt-2 text-sm text-[#4A544E]">
          Inspired by the <em>Safe by Design</em> (BRUH-Enat) review of Tsehay V1: every leak is a design choice. Here is exactly what this platform does and what no web browser can guarantee.
        </p>
      </section>

      {/* Data Lifecycle */}
      <section className="rounded-2xl border border-[#DCD6C6] bg-white p-6">
        <h2 className="text-base font-bold text-[#10281F]">
          1. Five-Stage Data Lifecycle (Collect → Store → Use → Share → Delete)
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          {[
            {
              step: "1. Collect",
              text: "Anonymous browsing by default. No national ID, no mandatory legal name, no auto-GPS.",
            },
            {
              step: "2. Store",
              text: "Submitted reports are encrypted at rest (AES-256-GCM). AI chats are NOT stored.",
            },
            {
              step: "3. Use",
              text: "Least-privilege RBAC + MFA. Support workers see only assigned cases; system admins see zero survivor narratives.",
            },
            {
              step: "4. Share",
              text: "Referrals require explicit, separate opt-in consent naming the organization. Zero ad trackers.",
            },
            {
              step: "5. Delete",
              text: "Automatic expiration (7–90 days) plus instant cryptographic erasure with your deletion token.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-3.5"
            >
              <p className="text-xs font-bold text-[#108A5A]">{item.step}</p>
              <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Honest Technical Limitations */}
      <section className="rounded-2xl border border-[#C84638]/40 bg-[#FBEAE8] p-6">
        <div className="flex items-center gap-2 text-[#C84638]">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          <h2 className="text-base font-bold text-[#10281F]">
            2. Honest Technical Limitations (Read Before Using a Monitored Phone)
          </h2>
        </div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-[#1C211E]">
          <li>
            <strong>No browser website can erase all traces:</strong> Quick Exit wipes Tsehay&apos;s in-memory chat, planner notes, and replaces the current history entry, but it <strong>cannot</strong> delete prior browser history pages, keyboard autocomplete memory, Wi-Fi router logs, telecom/ISP logs, or stalkerware already installed on the phone.
          </li>
          <li>
            <strong>Calling hotlines leaves call-log traces:</strong> Dialing <code>991</code>, <code>7711</code>, <code>8844</code>, <code>9043</code>, or <code>8797</code> creates a record in the phone dialer and telecom bill unless deleted or made from a safer phone.
          </li>
          <li>
            <strong>No automatic rescue dispatch:</strong> Tsehay V2 displays urgent contacts and offers human connection; it does not dispatch police automatically or track your GPS.
          </li>
        </ul>
      </section>

      {/* Legal & AI Compliance */}
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-[#108A5A]" />
            <h2 className="text-sm font-bold text-[#10281F]">
              Ethiopia Proclamation No. 1321/2024 Readiness
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#4A544E]">
            In accordance with Ethiopia&apos;s Personal Data Protection Proclamation No. 1321/2024 (Federal Negarit Gazette, 24 July 2024), this hackathon prototype uses <strong>synthetic test data only</strong> and disables external AI calls. Production launch requires local Ethiopian server hosting, verified organization MOUs, and formal legal/DPO review.
          </p>
        </section>

        <section className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#108A5A]" />
            <EyeOff className="h-4 w-4 text-[#108A5A]" />
            <h2 className="text-sm font-bold text-[#10281F]">
              Traffic-Light Data Rule &amp; Event-Only Logs
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#4A544E]">
            Audit logs record system events only (e.g., <code>report_submitted</code>, region, timestamp). Names, phone numbers, exact locations, report descriptions, and AI chat text are never written to application logs or error trackers.
          </p>
        </section>
      </div>
    </div>
  );
}
