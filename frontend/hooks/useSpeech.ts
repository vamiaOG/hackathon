"use client";

import { useCallback, useState } from "react";
import type { Language } from "@shared/types";

const LANG_BCP47: Record<Language, string> = {
  en: "en-US",
  am: "am-ET",
  om: "om-ET",
  ti: "ti-ET",
};

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);

  const supported =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, lang: Language) => {
      if (!supported) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_BCP47[lang];
      utterance.rate = 0.94;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  return { speaking, supported, speak, stop };
}
