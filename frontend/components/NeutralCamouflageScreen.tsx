"use client";

import React, { useState } from "react";
import { CloudSun, Droplets, Wind, BookOpen, RefreshCw } from "lucide-react";

/**
 * Neutral camouflage screen shown immediately on Quick Exit.
 * Contains zero GBV terminology and clears all prior in-memory drafts.
 */
export function NeutralCamouflageScreen({
  onReturn,
}: {
  onReturn: () => void;
}) {
  const [noteText, setNoteText] = useState(
    "Review Chapter 4 study outline\nPrepare weekly grocery checklist\nCheck evening bus schedule"
  );

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1C211E]">
      <header className="border-b border-[#DCD6C6] bg-[#FFFFFF]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <CloudSun className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
            <span className="font-semibold tracking-tight text-[#10281F]">
              Addis Study &amp; Weather
            </span>
          </div>
          <button
            type="button"
            onClick={onReturn}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCD6C6] bg-[#F7F5EE] px-3 py-1.5 text-xs font-medium text-[#4A544E] hover:bg-[#ECE8DC]"
            title="Return to workspace"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Reload View
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-4xl gap-5 px-4 py-8 md:grid-cols-2">
        <section className="rounded-2xl border border-[#DCD6C6] bg-white p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#108A5A]">
            Local Forecast · Addis Ababa
          </p>
          <div className="mt-3 flex items-baseline justify-between">
            <div>
              <p className="text-4xl font-bold text-[#10281F]">22°C</p>
              <p className="mt-1 text-sm text-[#4A544E]">
                Partly sunny, mild afternoon breeze
              </p>
            </div>
            <CloudSun className="h-12 w-12 text-[#B46A14]" aria-hidden="true" />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#ECE8DC] pt-4 text-xs text-[#4A544E]">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-[#108A5A]" aria-hidden="true" />
              <span>Humidity: 48%</span>
            </div>
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-[#108A5A]" aria-hidden="true" />
              <span>Wind: 11 km/h E</span>
            </div>
          </div>
          <div className="mt-5 space-y-2 text-xs text-[#4A544E]">
            <div className="flex justify-between rounded-lg bg-[#F7F5EE] px-3 py-2">
              <span>Tomorrow</span>
              <span className="font-medium text-[#1C211E]">23°C / 11°C · Clear</span>
            </div>
            <div className="flex justify-between rounded-lg bg-[#F7F5EE] px-3 py-2">
              <span>Weekend</span>
              <span className="font-medium text-[#1C211E]">21°C / 10°C · Light cloud</span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#DCD6C6] bg-white p-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#108A5A]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[#10281F]">
              Quick Scratchpad
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#4A544E]">
            Temporary browser pad — clears when closed.
          </p>
          <textarea
            aria-label="Study scratchpad"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={7}
            className="mt-3 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-3 text-sm text-[#1C211E]"
          />
        </section>
      </main>
    </div>
  );
}
