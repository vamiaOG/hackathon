"use client";

import React, { useEffect, useState } from "react";
import {
  Send,
  ShieldAlert,
  PhoneCall,
  UserCheck,
  Bot,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AssistantResponse } from "@shared/types";
import { useSafety } from "@frontend/components/SafetyProvider";
import { useSpeech } from "@frontend/hooks/useSpeech";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  meta?: AssistantResponse;
}

const SUGGESTED_PROMPTS = [
  "Someone is threatening to share my private photos online (sextortion).",
  "What are the different forms of GBV?",
  "How can I make my shared phone and Telegram safer?",
  "My partner controls my money and yells at me—what support exists?",
  "I am worried about my neighbor—how can I help safely?",
  "He is threatening to hurt me right now!",
];

export function TsehayAssistant() {
  const { language, wipeVersion, setActiveTab, setEmergencyOpen, t } = useSafety();
  const { speaking, supported, speak, stop } = useSpeech();
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Zero-trace rule: immediately clear ephemeral chat buffer when Quick Exit fires
  useEffect(() => {
    setTurns([]);
    setInput("");
    setError("");
  }, [wipeVersion]);

  const sendMessage = async (msgText: string) => {
    const clean = msgText.trim();
    if (!clean || loading) return;

    setError("");
    const userTurn: ChatTurn = {
      id: `u-${Date.now()}`,
      role: "user",
      text: clean,
    };
    setTurns((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to respond right now.");
      } else {
        const assistantData = data as AssistantResponse;
        setTurns((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            text: assistantData.reply,
            meta: assistantData,
          },
        ]);
      }
    } catch {
      setError("Network unavailable. Use Emergency Help (991 / 7711) if urgent.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header & Responsible AI Notice */}
      <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-[#108A5A]" aria-hidden="true" />
              <h1 className="text-xl font-bold text-[#10281F]">
                Tsehay AI — Safe Support Assistant
              </h1>
            </div>
            <p className="mt-1 text-xs text-[#4A544E]">
              Ephemeral session only: your messages are never stored on the server, never sent to external AI providers, and vanish on Quick Exit. I am an automated assistant—not a doctor, lawyer, or human counselor.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEmergencyOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C84638] px-3 py-2 text-xs font-bold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
              Urgent Help (991 / 7711)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("report")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#10281F] px-3 py-2 text-xs font-semibold text-white"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Talk to a Human
            </button>
            {turns.length > 0 && (
              <button
                type="button"
                onClick={() => setTurns([])}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DCD6C6] px-3 py-2 text-xs font-medium text-[#4A544E] hover:bg-[#F7F5EE]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Chat
              </button>
            )}
          </div>
        </div>

        {/* Starter Prompts */}
        <div className="mt-4 flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="rounded-full border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-1.5 text-left text-xs text-[#1C211E] hover:border-[#108A5A] hover:bg-[#E6F4EE]"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation Area */}
      <div
        aria-live="polite"
        className="min-h-[280px] space-y-4 rounded-2xl border border-[#DCD6C6] bg-[#FBFAF6] p-4 md:p-5"
      >
        {turns.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#4A544E]">
            <p className="font-medium text-[#10281F]">
              Ask any question in English, አማርኛ, Afaan Oromoo, or ትግርኛ.
            </p>
            <p className="mt-1 text-xs">
              You never have to share your name or details. A deterministic safety check runs before every answer.
            </p>
          </div>
        ) : (
          turns.map((turn) => (
            <div
              key={turn.id}
              className={`flex ${
                turn.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-2xl rounded-2xl p-4 text-sm ${
                  turn.role === "user"
                    ? "bg-[#10281F] text-white"
                    : turn.meta?.danger_detected
                    ? "border-2 border-[#C84638] bg-[#FBEAE8] text-[#1C211E]"
                    : "border border-[#DCD6C6] bg-white text-[#1C211E]"
                }`}
              >
                {turn.meta?.danger_detected && (
                  <div className="mb-3 flex items-center gap-2 rounded-xl bg-[#C84638] px-3 py-2 text-xs font-bold text-white">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    IMMEDIATE SAFETY PRIORITY — VERIFIED EMERGENCY CONTACTS
                  </div>
                )}

                <p className="whitespace-pre-line leading-relaxed">{turn.text}</p>

                {turn.meta && (
                  <div className="mt-3 space-y-3 border-t border-[#ECE8DC] pt-3">
                    {turn.meta.danger_detected && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {turn.meta.emergency_contacts.map((c) => (
                          <a
                            key={c.hotline}
                            href={`tel:${c.hotline}`}
                            className="flex items-center justify-between rounded-xl border border-[#C84638]/40 bg-white px-3 py-2 text-xs font-semibold text-[#10281F] hover:bg-[#FDF3E3]"
                          >
                            <span>{c.name}</span>
                            <span className="rounded bg-[#C84638] px-2 py-0.5 text-white">
                              {c.hotline}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {supported && (
                        <button
                          type="button"
                          onClick={() =>
                            speaking ? stop() : speak(turn.text, language)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DCD6C6] bg-[#F7F5EE] px-2.5 py-1 text-xs font-medium text-[#10281F]"
                        >
                          {speaking ? (
                            <>
                              <VolumeX className="h-3.5 w-3.5 text-[#C84638]" />
                              {t.stopSpeakLabel}
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5 text-[#108A5A]" />
                              {t.speakLabel}
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveTab("report")}
                        className="rounded-lg bg-[#108A5A] px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Connect with Human Specialist
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("directory")}
                        className="rounded-lg border border-[#108A5A] px-2.5 py-1 text-xs font-semibold text-[#108A5A]"
                      >
                        Support Directory
                      </button>
                    </div>

                    <p className="text-[11px] text-[#4A544E]">
                      {turn.meta.ai_disclosure}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-[#FBEAE8] px-4 py-2 text-xs font-medium text-[#C84638]">
          {error}
        </p>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-2"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Ask Tsehay AI a question
        </label>
        <input
          id="assistant-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question privately (never saved)..."
          className="flex-1 rounded-xl border border-[#DCD6C6] bg-white px-4 py-3 text-sm text-[#1C211E]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#108A5A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0D734B] disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {loading ? "Checking..." : "Send"}
        </button>
      </form>
    </div>
  );
}
