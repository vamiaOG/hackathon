"use client";

import React, { useState } from "react";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useSafety } from "@frontend/components/SafetyProvider";

export function SessionPinModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const {
    sessionPin,
    setSessionPin,
    lockNow,
    idleTimeoutMinutes,
    setIdleTimeoutMinutes,
    disguisedTab,
    setDisguisedTab,
  } = useSafety();
  const [pinInput, setPinInput] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSetPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(pinInput)) {
      setError("Enter a 4-digit PIN (kept in memory for this session only).");
      return;
    }
    setSessionPin(pinInput);
    setPinInput("");
    setError("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#10281F]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="session-privacy-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#10281F]">
            <Lock className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
            <h2 id="session-privacy-title" className="text-base font-bold">
              Private Access &amp; Timeout Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy controls"
            className="rounded-lg p-1 text-[#4A544E] hover:bg-[#ECE8DC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-xs text-[#4A544E]">
          Your PIN lives in temporary browser memory only—never saved on disk. Clearing or closing the tab erases it.
        </p>

        <form onSubmit={handleSetPin} className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-[#1C211E]">
            Optional 4-Digit Session Lock PIN
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={sessionPin ? "PIN active (enter new to change)" : "e.g. 4 digit code"}
              className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm"
            />
          </label>
          {error && <p className="text-xs text-[#C84638]">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="rounded-lg bg-[#108A5A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0D734B]"
            >
              {sessionPin ? "Update PIN" : "Enable Session PIN"}
            </button>
            {sessionPin && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    lockNow();
                    onClose();
                  }}
                  className="rounded-lg bg-[#10281F] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  Lock Screen Now
                </button>
                <button
                  type="button"
                  onClick={() => setSessionPin(null)}
                  className="rounded-lg border border-[#DCD6C6] px-3 py-2 text-xs text-[#4A544E]"
                >
                  Remove PIN
                </button>
              </>
            )}
          </div>
        </form>

        <div className="mt-5 space-y-3 border-t border-[#ECE8DC] pt-4 text-xs">
          <label className="flex items-center justify-between gap-3">
            <span className="font-medium text-[#1C211E]">
              Auto-timeout on inactivity
            </span>
            <select
              value={idleTimeoutMinutes}
              onChange={(e) => setIdleTimeoutMinutes(Number(e.target.value))}
              className="rounded-lg border border-[#DCD6C6] bg-white px-2.5 py-1.5"
            >
              <option value={2}>2 minutes</option>
              <option value={5}>5 minutes (Recommended)</option>
              <option value={15}>15 minutes</option>
              <option value={0}>Off</option>
            </select>
          </label>

          <label className="flex items-center justify-between gap-3">
            <span className="font-medium text-[#1C211E]">
              Discreet browser tab title (&ldquo;Addis Study &amp; Weather&rdquo;)
            </span>
            <input
              type="checkbox"
              checked={disguisedTab}
              onChange={(e) => setDisguisedTab(e.target.checked)}
              className="h-4 w-4 accent-[#108A5A]"
            />
          </label>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#E6F4EE] p-3 text-xs text-[#10281F]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#108A5A]" aria-hidden="true" />
          <span>No notification previews, sounds, or SMS receipts are sent by default.</span>
        </div>
      </div>
    </div>
  );
}
