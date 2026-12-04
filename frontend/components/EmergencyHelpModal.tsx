"use client";

import React from "react";
import { PhoneCall, ShieldAlert, X, AlertTriangle } from "lucide-react";
import { VERIFIED_SOURCE_HOTLINES } from "@shared/constants/helplines";
import { useSafety } from "@frontend/components/SafetyProvider";

export function EmergencyHelpModal() {
  const { emergencyOpen, setEmergencyOpen, t, setActiveTab, quickExit } =
    useSafety();

  if (!emergencyOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10281F]/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="urgent-help-heading"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#C84638]/40 bg-[#FBFAF6] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[#C84638]">
            <ShieldAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
            <h2
              id="urgent-help-heading"
              className="text-lg font-bold text-[#10281F]"
            >
              {t.urgentBannerTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setEmergencyOpen(false)}
            aria-label="Close emergency dialog"
            className="rounded-lg p-1.5 text-[#4A544E] hover:bg-[#ECE8DC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-[#1C211E]">{t.urgentBannerBody}</p>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#B46A14]/35 bg-[#FDF3E3] p-3 text-xs text-[#6B3F0B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Prototype notice: These shortcodes come from the BRUH-Enat GBV briefing and require confirmation with each organization before public deployment.
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {VERIFIED_SOURCE_HOTLINES.map((item) => (
            <div
              key={item.hotline}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DCD6C6] bg-white p-3.5"
            >
              <div>
                <p className="font-semibold text-[#10281F]">{item.name}</p>
                <p className="text-xs text-[#4A544E]">{item.services_summary}</p>
              </div>
              <a
                href={`tel:${item.hotline}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C84638] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#AE3A2E]"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                Call {item.hotline}
              </a>
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE8DC] pt-4">
          <button
            type="button"
            onClick={() => {
              setEmergencyOpen(false);
              setActiveTab("report");
            }}
            className="rounded-lg bg-[#10281F] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1B4332]"
          >
            Request Private Human Callback
          </button>
          <button
            type="button"
            onClick={quickExit}
            className="rounded-lg border border-[#C84638] px-3.5 py-2 text-xs font-semibold text-[#C84638] hover:bg-[#FBEAE8]"
          >
            {t.quickExit}
          </button>
        </div>
      </div>
    </div>
  );
}
