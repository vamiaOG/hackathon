"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Language } from "@shared/types";
import { TRANSLATIONS, type UIStrings } from "@shared/translations";

export type ActiveTab =
  | "home"
  | "assistant"
  | "directory"
  | "planner"
  | "report"
  | "neighbor"
  | "learn"
  | "privacy";

interface SafetyContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: UIStrings;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  disguisedTab: boolean;
  setDisguisedTab: (v: boolean) => void;
  lowBandwidth: boolean;
  setLowBandwidth: (v: boolean) => void;
  camouflaged: boolean;
  exitCamouflage: () => void;
  quickExit: () => void;
  emergencyOpen: boolean;
  setEmergencyOpen: (v: boolean) => void;
  sessionPin: string | null;
  setSessionPin: (pin: string | null) => void;
  locked: boolean;
  unlockWithPin: (attempt: string) => boolean;
  lockNow: () => void;
  idleTimeoutMinutes: number;
  setIdleTimeoutMinutes: (mins: number) => void;
  wipeVersion: number;
}

const SafetyContext = createContext<SafetyContextValue | null>(null);

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [disguisedTab, setDisguisedTab] = useState(false);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [camouflaged, setCamouflaged] = useState(false);
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [sessionPin, setSessionPinState] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] = useState(5);
  const [wipeVersion, setWipeVersion] = useState(0);

  const lastEscRef = useRef<number>(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const t = TRANSLATIONS[language];

  const quickExit = useCallback(() => {
    setEmergencyOpen(false);
    setLocked(false);
    setSessionPinState(null);
    setActiveTab("home");
    setWipeVersion((v) => v + 1);
    setCamouflaged(true);
    if (typeof window !== "undefined") {
      try {
        window.speechSynthesis?.cancel();
        window.sessionStorage?.clear();
        window.history.replaceState(null, "", "/");
      } catch {
        // Ignore browser restriction errors
      }
    }
  }, []);

  const exitCamouflage = useCallback(() => {
    setCamouflaged(false);
  }, []);

  const setSessionPin = useCallback((pin: string | null) => {
    setSessionPinState(pin);
    if (!pin) setLocked(false);
  }, []);

  const unlockWithPin = useCallback(
    (attempt: string) => {
      if (!sessionPin || attempt === sessionPin) {
        setLocked(false);
        return true;
      }
      return false;
    },
    [sessionPin]
  );

  const lockNow = useCallback(() => {
    if (sessionPin) {
      setLocked(true);
    } else {
      quickExit();
    }
  }, [sessionPin, quickExit]);

  // Document title camouflage + low-bandwidth body class
  useEffect(() => {
    if (typeof document === "undefined") return;
    if (camouflaged || disguisedTab) {
      document.title = t.disguisedBrandTitle;
    } else {
      document.title = `${t.brandTitle} — ${t.tagline}`;
    }
    document.documentElement.classList.toggle("low-bandwidth", lowBandwidth);
  }, [camouflaged, disguisedTab, lowBandwidth, t]);

  // Double-Escape keyboard shortcut for instant Quick Exit
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - lastEscRef.current < 800) {
          quickExit();
        }
        lastEscRef.current = now;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [quickExit]);

  // Optional auto-timeout for shared devices
  useEffect(() => {
    if (idleTimeoutMinutes <= 0 || camouflaged) return;
    const resetTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (sessionPin) {
          setLocked(true);
        } else {
          setWipeVersion((v) => v + 1);
          setCamouflaged(true);
        }
      }, idleTimeoutMinutes * 60 * 1000);
    };
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [idleTimeoutMinutes, camouflaged, sessionPin]);

  // Privacy-restricted PWA Service Worker registration
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return (
    <SafetyContext.Provider
      value={{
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
        emergencyOpen,
        setEmergencyOpen,
        sessionPin,
        setSessionPin,
        locked,
        unlockWithPin,
        lockNow,
        idleTimeoutMinutes,
        setIdleTimeoutMinutes,
        wipeVersion,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const ctx = useContext(SafetyContext);
  if (!ctx) {
    throw new Error("useSafety must be used within SafetyProvider");
  }
  return ctx;
}
