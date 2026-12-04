"use client";

import React from "react";
import {
  MessageSquareHeart,
  PhoneCall,
  ClipboardCheck,
  ShieldCheck,
  Users,
  BookOpen,
  Lock,
  AlertCircle,
} from "lucide-react";
import { useSafety } from "@frontend/components/SafetyProvider";
import { SilenceBreakerBanner } from "@frontend/features/silence-breaker/SilenceBreakerBanner";

export function LandingOverview() {
  const { t, setActiveTab, setEmergencyOpen } = useSafety();

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <section className="rounded-2xl border border-[#DCD6C6] bg-[#10281F] p-6 text-white md:p-8">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#6EE7B7]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            BRUH-Enat Women&apos;s Technology Innovation Hackathon · Safe by Design
          </div>
          <h1 className="text-2xl font-bold leading-tight tracking-tight md:text-4xl">
            {t.heroHeading}
          </h1>
          <p className="text-sm leading-relaxed text-[#DCE7E0] md:text-base">
            {t.heroSubheading}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab("assistant")}
              className="inline-flex items-center gap-2 rounded-xl bg-[#108A5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0D734B]"
            >
              <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
              {t.ctaAssistant}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("directory")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              {t.ctaDirectory}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("planner")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#E6F4EE] hover:bg-white/10"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              {t.ctaSafetyPlan}
            </button>
          </div>
          <p className="text-xs text-[#B6CBBF]">{t.privacyGuaranteeNote}</p>
        </div>
      </section>

      {/* Silence Breaker Daily Encouragement */}
      <SilenceBreakerBanner />

      {/* Grounded Problem Significance (Exact Figures from BRUH-Enat Presentation) */}
      <section aria-labelledby="problem-heading" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="problem-heading" className="text-lg font-bold text-[#10281F]">
            Why Tsehay V2 Exists · Evidence from the BRUH-Enat Brief
          </h2>
          <span className="text-xs text-[#4A544E]">
            Source: BRUH-Enat GBV Presentation (Slides 12–14)
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-5">
            <p className="text-3xl font-bold text-[#10281F]">30%</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Of ever-partnered women in Ethiopia have experienced intimate partner violence (physical 23%, emotional 19%, sexual 8%).
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-5">
            <p className="text-3xl font-bold text-[#C84638]">58%</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Of women who experienced physical or sexual violence never told anyone or sought help—only 27% sought formal support.
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-5">
            <p className="text-3xl font-bold text-[#B46A14]">28%</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Of women in Sub-Saharan African countries experienced online/technology-facilitated violence (TFGBV).
            </p>
          </div>
          <div className="rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-5">
            <p className="text-3xl font-bold text-[#108A5A]">Do No Harm</p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Built for a shared phone someone else checks: zero chat history, one-tap Quick Exit, and honest technical limits.
            </p>
          </div>
        </div>
      </section>

      {/* Core Platform Ecosystem Cards */}
      <section aria-labelledby="modules-heading" className="space-y-3">
        <h2 id="modules-heading" className="text-lg font-bold text-[#10281F]">
          What You Can Do Here — Without Pressure
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() => setActiveTab("assistant")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <MessageSquareHeart className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Tsehay AI + Danger Check
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Ask questions about physical, emotional, economic, or digital abuse (sextortion, stalking, doxxing). Urgent danger signals show 991 &amp; 7711 immediately.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("neighbor")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <Users className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Neighbor, Relative &amp; Teacher Safe Report
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Worried about someone else? Submit an anonymous concern with Do-No-Harm safeguards so trained coordinators can plan safe outreach without exposing her.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("report")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <Lock className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Voluntary Private Support &amp; Deletion
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Request a safe callback or partner referral with granular, non-bundled consent. Withdraw consent and erase your record anytime with your token.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("directory")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <PhoneCall className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Support Directory &amp; Hotlines
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Filter Ethiopian helplines (991, 7711, 8844, 9043, 8797), One Stop Centers, shelters, medical care, and legal aid by category and region.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("planner")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <ClipboardCheck className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Personal Safety Planner
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Prepare safe places, trusted contacts, digital account locks, and temporary notes kept strictly in browser memory—cleared on Quick Exit.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("learn")}
            className="rounded-2xl border border-[#DCD6C6] bg-white p-5 text-left transition-colors hover:border-[#108A5A]"
          >
            <BookOpen className="h-6 w-6 text-[#108A5A]" aria-hidden="true" />
            <h3 className="mt-3 font-bold text-[#10281F]">
              Education &amp; Rights Center
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
              Simple guides and self-check quizzes on GBV, TFGBV, consent, digital privacy, Ethiopian legal protections, and 16 Days of Activism.
            </p>
          </button>
        </div>
      </section>

      {/* Honest Safety Notice */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#B46A14]/35 bg-[#FDF3E3] p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B46A14]" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-[#10281F]">
              Safe by Design · Honest Privacy &amp; Limitations
            </h2>
            <p className="mt-0.5 text-xs text-[#6B3F0B]">
              No browser website can erase ISP logs or spyware already installed on a phone. Learn how Tsehay protects your data—and when to use a safer device.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("privacy")}
            className="rounded-xl bg-[#10281F] px-3.5 py-2 text-xs font-semibold text-white"
          >
            View Privacy &amp; Limits
          </button>
          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            className="rounded-xl border border-[#C84638] bg-white px-3.5 py-2 text-xs font-semibold text-[#C84638]"
          >
            Urgent Contacts
          </button>
        </div>
      </section>
    </div>
  );
}
