"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Volume2, VolumeX, RefreshCw, ArrowRight } from "lucide-react";
import type { Affirmation, Language } from "@shared/types";
import { useSafety } from "@frontend/components/SafetyProvider";
import { useSpeech } from "@frontend/hooks/useSpeech";

function pickQuote(item: Affirmation, lang: Language): string {
  if (lang === "am") return item.quote_am;
  if (lang === "om") return item.quote_om;
  if (lang === "ti") return item.quote_ti;
  return item.quote_en;
}

export function SilenceBreakerBanner() {
  const { language, t, setActiveTab } = useSafety();
  const { speaking, supported, speak, stop } = useSpeech();
  const [quotes, setQuotes] = useState<Affirmation[]>([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetch("/api/affirmations")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.affirmations) && d.affirmations.length > 0) {
          setQuotes(d.affirmations);
          // Rotate daily based on day-of-month while staying predictable
          const day = new Date().getDate();
          setIndex(day % d.affirmations.length);
        }
      })
      .catch(() => undefined);
  }, []);

  const current = quotes[index];
  if (!current) return null;

  const text = pickQuote(current, language);

  return (
    <section
      aria-label={t.silenceBreakerTitle}
      className="rounded-2xl border border-[#108A5A]/30 bg-[#E6F4EE] p-5 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#108A5A]" aria-hidden="true" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#10281F]">
            {t.silenceBreakerTitle}
          </h2>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#108A5A]">
            {current.theme}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {supported && (
            <button
              type="button"
              onClick={() => (speaking ? stop() : speak(text, language))}
              className="inline-flex items-center gap-1 rounded-lg border border-[#108A5A]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#10281F] hover:bg-[#F7F5EE]"
            >
              {speaking ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#C84638]" aria-hidden="true" />
                  {t.stopSpeakLabel}
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#108A5A]" aria-hidden="true" />
                  {t.speakLabel}
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % quotes.length)}
            className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C6] bg-white px-2.5 py-1 text-xs font-medium text-[#1C211E] hover:bg-[#F7F5EE]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t.nextQuote}
          </button>
        </div>
      </div>

      <blockquote className="mt-3 text-base font-medium leading-relaxed text-[#10281F] md:text-lg">
        &ldquo;{text}&rdquo;
      </blockquote>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#108A5A]/15 pt-3">
        <p className="text-xs text-[#2E463B]">{t.silenceBreakerSubtitle}</p>
        <button
          type="button"
          onClick={() => setActiveTab("report")}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#10281F] underline decoration-[#108A5A] underline-offset-4 hover:text-[#108A5A]"
        >
          {current.action_prompt_en}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
