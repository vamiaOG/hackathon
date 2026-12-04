"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Search, Volume2, VolumeX, CheckCircle2 } from "lucide-react";
import type { KnowledgeArticle, Language } from "@shared/types";
import { useSafety } from "@frontend/components/SafetyProvider";
import { useSpeech } from "@frontend/hooks/useSpeech";

function getArticleTitle(a: KnowledgeArticle, lang: Language): string {
  if (lang === "am") return a.title_am;
  if (lang === "om") return a.title_om;
  if (lang === "ti") return a.title_ti;
  return a.title_en;
}

function getArticleContent(a: KnowledgeArticle, lang: Language): string {
  if (lang === "am") return a.content_am;
  if (lang === "om") return a.content_om;
  if (lang === "ti") return a.content_ti;
  return a.content_en;
}

export function EducationCenter() {
  const { language, t } = useSafety();
  const { speaking, supported, speak, stop } = useSpeech();
  const [articles, setArticles] = useState<KnowledgeArticle[]>([]);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    fetch(`/api/education?category=${encodeURIComponent(category)}`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.articles)) {
          setArticles(d.articles);
          if (!selectedSlug && d.articles.length > 0) {
            setSelectedSlug(d.articles[0].slug);
          }
        }
      })
      .catch(() => undefined);
  }, [category]);

  const filtered = articles.filter((a) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      a.title_en.toLowerCase().includes(q) ||
      a.summary_en.toLowerCase().includes(q) ||
      a.content_en.toLowerCase().includes(q)
    );
  });

  const active =
    filtered.find((a) => a.slug === selectedSlug) || filtered[0] || null;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
          <h1 className="text-xl font-bold text-[#10281F]">
            Education, Digital Safety &amp; Rights Awareness Center
          </h1>
        </div>
        <p className="mt-1 text-xs text-[#4A544E]">
          Grounded in the BRUH-Enat GBV briefing &amp; Safe by Design guide. Plain language with optional audio playback and self-check quizzes.
        </p>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="relative block md:col-span-2">
            <span className="sr-only">Search educational topics</span>
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4A544E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sextortion, consent, Constitution, One Stop Center..."
              className="w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] py-2.5 pl-9 pr-3 text-sm"
            />
          </label>
          <select
            aria-label="Filter education topics"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm"
          >
            <option value="all">All Topics</option>
            <option value="gbv_basics">Understanding GBV</option>
            <option value="tfgbv">Digital Violence (TFGBV)</option>
            <option value="digital_safety">Digital Account Protection</option>
            <option value="consent_rights">Consent &amp; Ethiopian Law</option>
            <option value="support_services">Support Services</option>
            <option value="prevention">Prevention &amp; 16 Days</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-2.5">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelectedSlug(a.slug)}
              className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                active?.slug === a.slug
                  ? "border-[#108A5A] bg-[#E6F4EE]"
                  : "border-[#DCD6C6] bg-white hover:border-[#108A5A]/50"
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#108A5A]">
                {a.category.replace("_", " ")}
              </p>
              <h2 className="mt-1 text-sm font-bold text-[#10281F]">
                {getArticleTitle(a, language)}
              </h2>
              <p className="mt-1 text-xs text-[#4A544E]">{a.summary_en}</p>
            </button>
          ))}
        </div>

        <article className="rounded-2xl border border-[#DCD6C6] bg-white p-6 lg:col-span-2">
          {active ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="rounded-full bg-[#ECE8DC] px-2.5 py-0.5 text-[11px] font-medium text-[#4A544E]">
                    Source: {active.source_reference}
                  </span>
                  <h2 className="mt-2 text-xl font-bold text-[#10281F]">
                    {getArticleTitle(active, language)}
                  </h2>
                </div>
                {supported && (
                  <button
                    type="button"
                    onClick={() =>
                      speaking
                        ? stop()
                        : speak(getArticleContent(active, language), language)
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-1.5 text-xs font-semibold text-[#10281F]"
                  >
                    {speaking ? (
                      <>
                        <VolumeX className="h-4 w-4 text-[#C84638]" />
                        {t.stopSpeakLabel}
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4 text-[#108A5A]" />
                        {t.speakLabel}
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="whitespace-pre-line text-sm leading-relaxed text-[#1C211E]">
                {getArticleContent(active, language)}
              </div>

              {active.quiz_json.length > 0 && (
                <div className="mt-6 space-y-4 border-t border-[#ECE8DC] pt-5">
                  <h3 className="text-sm font-bold text-[#10281F]">
                    Quick Knowledge Check
                  </h3>
                  {active.quiz_json.map((q, qIdx) => {
                    const key = `${active.slug}-${qIdx}`;
                    const picked = quizAnswers[key];
                    return (
                      <div
                        key={key}
                        className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-4"
                      >
                        <p className="text-sm font-semibold text-[#10281F]">
                          {q.question}
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {q.options.map((opt, optIdx) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [key]: optIdx,
                                }))
                              }
                              className={`block w-full rounded-lg border px-3 py-2 text-left text-xs ${
                                picked === optIdx
                                  ? optIdx === q.correctIndex
                                    ? "border-[#108A5A] bg-[#E6F4EE] font-semibold text-[#10281F]"
                                    : "border-[#C84638] bg-[#FBEAE8] text-[#C84638]"
                                  : "border-[#DCD6C6] bg-white text-[#1C211E]"
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                        {picked !== undefined && (
                          <p className="mt-2.5 flex items-start gap-1.5 text-xs text-[#10281F]">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#108A5A]" />
                            <span>{q.explanation}</span>
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-[#4A544E]">
              No matching articles found.
            </p>
          )}
        </article>
      </div>
    </div>
  );
}
