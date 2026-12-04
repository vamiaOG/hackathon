"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Shield,
  LogOut,
  PhoneCall,
  Lock,
  Wifi,
  EyeOff,
  AlertTriangle,
  Menu,
  X,
} from "lucide-react";
import { useSafety, type ActiveTab } from "@frontend/components/SafetyProvider";
import { NeutralCamouflageScreen } from "@frontend/components/NeutralCamouflageScreen";
import { EmergencyHelpModal } from "@frontend/components/EmergencyHelpModal";
import { SessionPinModal } from "@frontend/components/SessionPinModal";
import type { Language } from "@shared/types";

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    language,
    setLanguage,
    t,
    activeTab,
    setActiveTab,
    disguisedTab,
    setDisguisedTab,
    lowBandwidth,
    setLowBandwidth,
    camouflaged,
    exitCamouflage,
    quickExit,
    setEmergencyOpen,
    locked,
    unlockWithPin,
    sessionPin,
  } = useSafety();

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [unlockAttempt, setUnlockAttempt] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (camouflaged) {
    return <NeutralCamouflageScreen onReturn={exitCamouflage} />;
  }

  if (locked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#10281F] p-4">
        <div className="w-full max-w-sm rounded-2xl bg-[#FBFAF6] p-6 text-center shadow-xl">
          <Lock className="mx-auto h-8 w-8 text-[#108A5A]" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-bold text-[#10281F]">
            Session Locked
          </h1>
          <p className="mt-1 text-xs text-[#4A544E]">
            Enter your temporary 4-digit PIN or use Quick Exit to open the neutral screen.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!unlockWithPin(unlockAttempt)) {
                setUnlockError("Incorrect PIN.");
              } else {
                setUnlockAttempt("");
                setUnlockError("");
              }
            }}
            className="mt-4 space-y-3"
          >
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={unlockAttempt}
              onChange={(e) => setUnlockAttempt(e.target.value)}
              placeholder="4-digit PIN"
              aria-label="4-digit session PIN"
              className="w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-center text-lg tracking-widest"
            />
            {unlockError && (
              <p className="text-xs text-[#C84638]">{unlockError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#108A5A] py-2.5 text-sm font-semibold text-white hover:bg-[#0D734B]"
            >
              Unlock Session
            </button>
          </form>
          <button
            type="button"
            onClick={quickExit}
            className="mt-3 w-full rounded-xl border border-[#C84638] py-2 text-xs font-semibold text-[#C84638]"
          >
            {t.quickExit}
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "home", label: t.navHome },
    { id: "assistant", label: t.navAssistant },
    { id: "directory", label: t.navDirectory },
    { id: "planner", label: t.navPlanner },
    { id: "report", label: t.navReport },
    { id: "neighbor", label: t.navNeighborReport },
    { id: "learn", label: t.navLearn },
    { id: "privacy", label: t.navPrivacy },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1C211E] pb-20 md:pb-8">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top Safety & Quick-Exit Utility Bar */}
      <div className="sticky top-0 z-40 border-b border-[#DCD6C6] bg-[#10281F] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#108A5A]/25 text-[#6EE7B7]">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">
                {disguisedTab ? t.disguisedBrandTitle : t.brandTitle}
              </p>
              <p className="text-[11px] text-[#C7D7CE]">{t.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Switcher */}
            <label className="sr-only" htmlFor="lang-select">
              Select language
            </label>
            <select
              id="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-lg border border-white/20 bg-[#1B4332] px-2.5 py-1.5 text-xs font-medium text-white"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ (Amharic)</option>
              <option value="om">Afaan Oromoo</option>
              <option value="ti">ትግርኛ (Tigrinya)</option>
            </select>

            <button
              type="button"
              onClick={() => setDisguisedTab(!disguisedTab)}
              aria-pressed={disguisedTab}
              className={`hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:inline-flex ${
                disguisedTab
                  ? "bg-[#108A5A] text-white"
                  : "bg-white/10 text-[#E6ECE8] hover:bg-white/20"
              }`}
              title="Switch tab title to neutral Addis Study & Weather"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              {t.camouflageLabel}
            </button>

            <button
              type="button"
              onClick={() => setLowBandwidth(!lowBandwidth)}
              aria-pressed={lowBandwidth}
              className={`hidden items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium sm:inline-flex ${
                lowBandwidth
                  ? "bg-[#108A5A] text-white"
                  : "bg-white/10 text-[#E6ECE8] hover:bg-white/20"
              }`}
            >
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              {t.lowBandwidthLabel}
            </button>

            <button
              type="button"
              onClick={() => setPinModalOpen(true)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                sessionPin
                  ? "bg-[#108A5A] text-white"
                  : "bg-white/10 text-[#E6ECE8] hover:bg-white/20"
              }`}
            >
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.pinLockLabel}</span>
            </button>

            {/* Manual Emergency Help Button (always visible) */}
            <button
              type="button"
              onClick={() => setEmergencyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#B46A14] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#9B590F]"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              {t.emergencyHelpBtn}
            </button>

            {/* One-Tap Quick Exit */}
            <button
              type="button"
              onClick={quickExit}
              title={t.quickExitHint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C84638] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#AE3A2E]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              {t.quickExit}
            </button>
          </div>
        </div>

        {/* Navigation Bar */}
        <nav
          aria-label="Primary navigation"
          className="border-t border-white/10 bg-[#153529]"
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5">
            <div className="hidden flex-wrap items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={activeTab === item.id ? "page" : undefined}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === item.id
                      ? "bg-[#108A5A] text-white"
                      : "text-[#D7E4DD] hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-white md:hidden"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
              Menu
            </button>

            <Link
              href="/staff"
              className="rounded-lg border border-white/20 px-2.5 py-1 text-[11px] font-medium text-[#D7E4DD] hover:bg-white/10"
            >
              {t.navStaff}
            </Link>
          </div>

          {mobileMenuOpen && (
            <div className="grid grid-cols-2 gap-1.5 border-t border-white/10 px-4 py-3 md:hidden">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2 text-left text-xs font-medium ${
                    activeTab === item.id
                      ? "bg-[#108A5A] text-white"
                      : "bg-white/5 text-[#E6ECE8]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </nav>
      </div>

      {/* Draft Translation Labeling (Safe by Design / Responsible AI) */}
      {language !== "en" && (
        <div className="border-b border-[#B46A14]/30 bg-[#FDF3E3] px-4 py-1.5 text-center text-xs font-medium text-[#6B3F0B]">
          <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
          {t.translationBadge}
        </div>
      )}

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6">
        {children}
      </main>

      {/* Mobile Sticky Quick-Exit & Emergency Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-2 border-t border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 md:hidden">
        <button
          type="button"
          onClick={() => setEmergencyOpen(true)}
          className="flex-1 rounded-lg bg-[#B46A14] py-2 text-xs font-bold text-white"
        >
          {t.emergencyHelpBtn} (991 / 7711)
        </button>
        <button
          type="button"
          onClick={quickExit}
          className="flex-1 rounded-lg bg-[#C84638] py-2 text-xs font-bold text-white"
        >
          {t.quickExit}
        </button>
      </div>

      <EmergencyHelpModal />
      <SessionPinModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
      />
    </div>
  );
}
