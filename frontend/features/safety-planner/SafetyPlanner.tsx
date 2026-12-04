"use client";

import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  ShieldCheck,
  Trash2,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { SAFETY_PLANNER_CHECKLIST } from "@shared/constants/gbvContent";
import { useSafety } from "@frontend/components/SafetyProvider";

export function SafetyPlanner() {
  const { wipeVersion } = useSafety();
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [safePlaceNote, setSafePlaceNote] = useState("");
  const [trustedContactNote, setTrustedContactNote] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");

  // Zero-trace guarantee: wipe all local temporary planner notes on Quick Exit
  useEffect(() => {
    setCheckedIds([]);
    setSafePlaceNote("");
    setTrustedContactNote("");
    setPrivateNotes("");
  }, [wipeVersion]);

  const toggleItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const progress = Math.round(
    (checkedIds.length / SAFETY_PLANNER_CHECKLIST.length) * 100
  );

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
              <h1 className="text-xl font-bold text-[#10281F]">
                Personal Safety Planner (Local &amp; Temporary Only)
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#4A544E]">
              Everything you type here stays strictly in temporary browser memory. Nothing is sent to any server, no GPS is collected, and trusted contacts are NEVER notified automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCheckedIds([]);
              setSafePlaceNote("");
              setTrustedContactNote("");
              setPrivateNotes("");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#C84638]/40 px-3 py-2 text-xs font-semibold text-[#C84638] hover:bg-[#FBEAE8]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Wipe Planner Notes
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs font-medium text-[#10281F]">
            <span>Safety Preparation Progress</span>
            <span>
              {checkedIds.length} / {SAFETY_PLANNER_CHECKLIST.length} reviewed ({progress}%)
            </span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#ECE8DC]">
            <div
              className="h-full rounded-full bg-[#108A5A] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Interactive Safety Checklist */}
        <section className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
          <h2 className="text-base font-bold text-[#10281F]">
            1. Physical &amp; Digital Safety Checklist
          </h2>
          <p className="mt-1 text-xs text-[#4A544E]">
            Only take steps that do not increase your risk if someone checks your phone or belongings.
          </p>

          <div className="mt-4 space-y-3">
            {SAFETY_PLANNER_CHECKLIST.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                    checked
                      ? "border-[#108A5A] bg-[#E6F4EE]"
                      : "border-[#DCD6C6] bg-[#FBFAF6]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleItem(item.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#108A5A]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#10281F]">
                      {item.title_en}
                    </p>
                    <p className="mt-0.5 text-xs text-[#4A544E]">
                      {item.tip_en}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* Private Temporary Notes */}
        <section className="space-y-4 rounded-2xl border border-[#DCD6C6] bg-white p-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#108A5A]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#10281F]">
              2. Safe Place, Trusted Contact &amp; Temporary Notes
            </h2>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#FDF3E3] p-3 text-xs text-[#6B3F0B]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Do not write anything here if someone is watching your screen. Pressing <strong>Quick Exit</strong> (or Esc twice) erases all fields below instantly.
            </span>
          </div>

          <label className="block text-xs font-semibold text-[#10281F]">
            Safe Place Plan (where you can go quickly)
            <input
              type="text"
              value={safePlaceNote}
              onChange={(e) => setSafePlaceNote(e.target.value)}
              placeholder="e.g., Aunt's house near Bole / One Stop Center"
              className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="block text-xs font-semibold text-[#10281F]">
            Trusted Contact &amp; Discreet Code Word (never messaged automatically)
            <input
              type="text"
              value={trustedContactNote}
              onChange={(e) => setTrustedContactNote(e.target.value)}
              placeholder="e.g., Sister — code phrase: 'Did you buy coffee?'"
              className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
            />
          </label>

          <label className="block text-xs font-semibold text-[#10281F]">
            Private Temporary Notes (reminders, emergency bag items, phone PIN check)
            <textarea
              rows={5}
              value={privateNotes}
              onChange={(e) => setPrivateNotes(e.target.value)}
              placeholder="Temporary thoughts — cleared automatically on Quick Exit or tab close..."
              className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-3 text-sm font-normal"
            />
          </label>

          <div className="flex items-center gap-2 rounded-xl bg-[#E6F4EE] p-3 text-xs text-[#10281F]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#108A5A]" aria-hidden="true" />
            <span>
              Emergency shortcut numbers to memorize if safe: <strong>991</strong> (Police), <strong>7711</strong> (EWLA), <strong>8844</strong> (MSI), <strong>9043</strong> (EliDA), <strong>8797</strong> (Anti-Trafficking).
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
