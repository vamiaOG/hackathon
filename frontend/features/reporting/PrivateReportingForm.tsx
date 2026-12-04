"use client";

import React, { useEffect, useState } from "react";
import {
  Lock,
  ShieldCheck,
  Trash2,
  Users,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { ETHIOPIA_REGIONS } from "@shared/constants/helplines";
import { AGE_RANGES, VIOLENCE_TYPES } from "@shared/constants/gbvContent";
import { useSafety } from "@frontend/components/SafetyProvider";

const NAMED_PARTNER_ORGS = [
  "EWLA (Ethiopian Women Lawyers Association)",
  "MSI (Medical & Reproductive Support)",
  "EliDA (Women's Psychosocial Support)",
  "Addis Integrated One Stop Support Center (SYNTHETIC DEMO)",
  "Oromia Regional Safe Shelter (SYNTHETIC DEMO)",
];

export function PrivateReportingForm({
  defaultMode = "survivor",
}: {
  defaultMode?: "survivor" | "bystander";
}) {
  const { language, wipeVersion } = useSafety();
  const [mode, setMode] = useState<"survivor" | "bystander" | "withdraw">(
    defaultMode
  );

  // Shared form fields (minimized per Safe by Design)
  const [bystanderRelationship, setBystanderRelationship] = useState<
    "neighbor" | "relative" | "teacher" | "community_member"
  >("neighbor");
  const [bystanderDoNoHarm, setBystanderDoNoHarm] = useState(false);
  const [bystanderSafetyNote, setBystanderSafetyNote] = useState("");

  const [violenceType, setViolenceType] = useState<string>(VIOLENCE_TYPES[0].id);
  const [urgencyLevel, setUrgencyLevel] = useState<"standard" | "urgent">(
    "standard"
  );
  const [region, setRegion] = useState<string>("Prefer not to say");
  const [ageRange, setAgeRange] = useState<string>("Prefer not to say");
  const [displayName, setDisplayName] = useState("");
  const [description, setDescription] = useState("");
  const [callbackRequested, setCallbackRequested] = useState(false);
  const [callbackContact, setCallbackContact] = useState("");
  const [safeWindow, setSafeWindow] = useState("");

  // Granular non-bundled consent checkboxes
  const [consentStorage, setConsentStorage] = useState(false);
  const [consentCallback, setConsentCallback] = useState(false);
  const [consentPartnerShare, setConsentPartnerShare] = useState(false);
  const [sharedOrg, setSharedOrg] = useState(NAMED_PARTNER_ORGS[0]);
  const [retentionDays, setRetentionDays] = useState(30);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<{
    reference_code: string;
    deletion_token: string;
    expires_at: string;
    retention_days: number;
  } | null>(null);

  // Withdrawal fields
  const [withdrawRef, setWithdrawRef] = useState("");
  const [withdrawToken, setWithdrawToken] = useState("");
  const [withdrawResult, setWithdrawResult] = useState("");

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  // Clear drafts on Quick Exit
  useEffect(() => {
    setDisplayName("");
    setDescription("");
    setCallbackContact("");
    setSafeWindow("");
    setBystanderSafetyNote("");
    setReceipt(null);
    setWithdrawRef("");
    setWithdrawToken("");
    setError("");
  }, [wipeVersion]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reporter_type: mode === "bystander" ? "bystander" : "survivor",
          bystander_relationship:
            mode === "bystander" ? bystanderRelationship : null,
          bystander_do_no_harm_confirmed:
            mode === "bystander" ? bystanderDoNoHarm : undefined,
          bystander_safety_note:
            mode === "bystander" ? bystanderSafetyNote : undefined,
          violence_type: violenceType,
          urgency_level: urgencyLevel,
          region,
          age_range: ageRange,
          display_name: displayName || undefined,
          optional_description: description || undefined,
          callback_requested: callbackRequested,
          callback_contact: callbackRequested ? callbackContact : undefined,
          safe_contact_window: callbackRequested ? safeWindow : undefined,
          language,
          consent: {
            purpose_storage: consentStorage,
            purpose_callback: callbackRequested ? consentCallback : false,
            purpose_partner_share: consentPartnerShare,
            shared_organization: consentPartnerShare ? sharedOrg : null,
            retention_days: retentionDays,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit request.");
      } else {
        setReceipt(data);
        setDisplayName("");
        setDescription("");
        setCallbackContact("");
        setBystanderSafetyNote("");
      }
    } catch {
      setError("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setWithdrawResult("");
    const res = await fetch("/api/reports/withdraw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reference_code: withdrawRef,
        deletion_token: withdrawToken,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to verify deletion token.");
    } else {
      setWithdrawResult(data.message);
      setWithdrawRef("");
      setWithdrawToken("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#10281F]">
              Voluntary Private Support &amp; Neighbor Safe Reporting
            </h1>
            <p className="mt-1 text-xs text-[#4A544E]">
              Completely optional. No full legal name, national ID, or exact street address is ever required. Never displayed publicly.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("survivor");
                setReceipt(null);
                setError("");
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                mode === "survivor"
                  ? "bg-[#10281F] text-white"
                  : "border border-[#DCD6C6] text-[#1C211E]"
              }`}
            >
              For Myself (Private)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("bystander");
                setReceipt(null);
                setError("");
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                mode === "bystander"
                  ? "bg-[#10281F] text-white"
                  : "border border-[#DCD6C6] text-[#1C211E]"
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Neighbor / Relative / Teacher Report
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("withdraw");
                setError("");
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                mode === "withdraw"
                  ? "bg-[#C84638] text-white"
                  : "border border-[#C84638]/40 text-[#C84638]"
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Withdraw Consent &amp; Delete
            </button>
          </div>
        </div>
      </div>

      {mode === "withdraw" ? (
        <form
          onSubmit={handleWithdraw}
          className="space-y-4 rounded-2xl border border-[#DCD6C6] bg-white p-6"
        >
          <h2 className="text-base font-bold text-[#10281F]">
            Withdraw Consent &amp; Permanently Erase Your Record
          </h2>
          <p className="text-xs text-[#4A544E]">
            Enter the reference code and deletion token you received when submitting. This cryptographically wipes the encrypted payload and revokes referral consent immediately.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-[#10281F]">
              Reference Code
              <input
                type="text"
                required
                value={withdrawRef}
                onChange={(e) => setWithdrawRef(e.target.value)}
                placeholder="e.g., TSH-A1B2C3"
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-[#10281F]">
              Deletion Token
              <input
                type="text"
                required
                value={withdrawToken}
                onChange={(e) => setWithdrawToken(e.target.value)}
                placeholder="e.g., TSH-DEL-..."
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm"
              />
            </label>
          </div>
          {error && <p className="text-xs font-medium text-[#C84638]">{error}</p>}
          {withdrawResult && (
            <div className="flex items-center gap-2 rounded-xl bg-[#E6F4EE] p-3 text-xs font-semibold text-[#10281F]">
              <CheckCircle2 className="h-4 w-4 text-[#108A5A]" />
              {withdrawResult}
            </div>
          )}
          <button
            type="submit"
            className="rounded-xl bg-[#C84638] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#AE3A2E]"
          >
            Withdraw Consent &amp; Erase Permanently
          </button>
        </form>
      ) : receipt ? (
        <div className="space-y-4 rounded-2xl border border-[#108A5A] bg-[#E6F4EE] p-6">
          <div className="flex items-center gap-2 text-[#10281F]">
            <ShieldCheck className="h-6 w-6 text-[#108A5A]" />
            <h2 className="text-lg font-bold">
              Encrypted Support Request Received
            </h2>
          </div>
          <p className="text-xs text-[#2E463B]">
            Your details are encrypted at rest (AES-256-GCM) and auto-expire after {receipt.retention_days} days. Only authorized case staff scoped by role and your explicit consent can view it.
          </p>
          <div className="grid gap-3 rounded-xl bg-white p-4 text-xs sm:grid-cols-2">
            <div>
              <span className="text-[#4A544E]">Reference Code:</span>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#10281F]">
                {receipt.reference_code}
              </p>
            </div>
            <div>
              <span className="text-[#4A544E]">Private Deletion Token:</span>
              <p className="mt-0.5 font-mono text-sm font-bold text-[#C84638]">
                {receipt.deletion_token}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#6B3F0B]">
            Warning: If someone checks your phone, do not leave a screenshot of this token in a shared photo album.
          </p>
          <button
            type="button"
            onClick={() => {
              setWithdrawRef(receipt.reference_code);
              setWithdrawToken(receipt.deletion_token);
              setMode("withdraw");
            }}
            className="rounded-xl border border-[#C84638] bg-white px-4 py-2 text-xs font-semibold text-[#C84638]"
          >
            Test Consent Withdrawal &amp; Erasure Now
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[#DCD6C6] bg-white p-6"
        >
          {mode === "bystander" && (
            <div className="space-y-3 rounded-xl border border-[#B46A14]/40 bg-[#FDF3E3] p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B46A14]" />
                <div>
                  <h2 className="text-sm font-bold text-[#10281F]">
                    Neighbor / Relative / Teacher Safe Reporting Rules
                  </h2>
                  <p className="mt-1 text-xs text-[#6B3F0B]">
                    Submit anonymously to help a trained coordinator assess safe support options—without putting the woman or girl at risk of retaliation. Do not include her exact home address or confront the suspected perpetrator directly.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="block text-xs font-semibold text-[#10281F]">
                  Your Relationship
                  <select
                    value={bystanderRelationship}
                    onChange={(e) =>
                      setBystanderRelationship(
                        e.target.value as typeof bystanderRelationship
                      )
                    }
                    className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm font-normal"
                  >
                    <option value="neighbor">Neighbor</option>
                    <option value="relative">Relative / Family</option>
                    <option value="teacher">Teacher / School Counselor</option>
                    <option value="community_member">Trusted Community Member</option>
                  </select>
                </label>

                <label className="block text-xs font-semibold text-[#10281F]">
                  Safe Outreach Note (optional, no exact street address)
                  <input
                    type="text"
                    value={bystanderSafetyNote}
                    onChange={(e) => setBystanderSafetyNote(e.target.value)}
                    placeholder="e.g., Do not call home phone; school hours only"
                    className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>

              <label className="flex items-start gap-2 text-xs font-medium text-[#10281F]">
                <input
                  type="checkbox"
                  checked={bystanderDoNoHarm}
                  onChange={(e) => setBystanderDoNoHarm(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#108A5A]"
                />
                <span>
                  I confirm I am reporting in good faith to protect someone&apos;s safety, without sharing unnecessary personal identifiers that could trigger retaliation.
                </span>
              </label>
            </div>
          )}

          {/* Minimized Fields */}
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-[#10281F]">
              Type of Concern / Violence
              <select
                value={violenceType}
                onChange={(e) => setViolenceType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm font-normal"
              >
                {VIOLENCE_TYPES.map((vt) => (
                  <option key={vt.id} value={vt.id}>
                    {vt.label_en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#10281F]">
              Urgency Level
              <select
                value={urgencyLevel}
                onChange={(e) =>
                  setUrgencyLevel(e.target.value as "standard" | "urgent")
                }
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm font-normal"
              >
                <option value="standard">Standard support / guidance</option>
                <option value="urgent">Urgent safety concern (still call 991 if in immediate danger)</option>
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#10281F]">
              Region (Voluntary — no GPS collected)
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm font-normal"
              >
                {ETHIOPIA_REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-semibold text-[#10281F]">
              Age Range (Optional)
              <select
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm font-normal"
              >
                {AGE_RANGES.map((ar) => (
                  <option key={ar} value={ar}>
                    {ar}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block text-xs font-semibold text-[#10281F]">
              Safe Display Name or Nickname (Optional — no legal name needed)
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Leave blank to stay unnamed"
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
              />
            </label>

            <label className="block text-xs font-semibold text-[#10281F]">
              Data Retention Period
              <select
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
              >
                <option value={7}>Delete automatically after 7 days</option>
                <option value={30}>Delete automatically after 30 days</option>
                <option value={90}>Delete automatically after 90 days</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold text-[#10281F]">
            Optional Summary (only share what feels safe; avoid national IDs or street addresses)
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional context for the support specialist..."
              className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-3 text-sm font-normal"
            />
          </label>

          {/* Optional Callback */}
          <div className="space-y-3 rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] p-4">
            <label className="flex items-center gap-2 text-xs font-bold text-[#10281F]">
              <input
                type="checkbox"
                checked={callbackRequested}
                onChange={(e) => setCallbackRequested(e.target.checked)}
                className="h-4 w-4 accent-[#108A5A]"
              />
              Request a safe callback from a support specialist (optional)
            </label>

            {callbackRequested && (
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block text-xs font-semibold text-[#10281F]">
                  Safe Phone / Contact (synthetic in demo)
                  <input
                    type="text"
                    value={callbackContact}
                    onChange={(e) => setCallbackContact(e.target.value)}
                    placeholder="e.g., 0900000000 (Synthetic)"
                    className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm font-normal"
                  />
                </label>
                <label className="block text-xs font-semibold text-[#10281F]">
                  Safe Time Window to Call
                  <input
                    type="text"
                    value={safeWindow}
                    onChange={(e) => setSafeWindow(e.target.value)}
                    placeholder="e.g., Weekdays 10:00–12:00 only"
                    className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm font-normal"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Granular, Non-Bundled Plain-Language Consent */}
          <fieldset className="space-y-3 rounded-xl border border-[#108A5A]/35 bg-[#E6F4EE] p-4">
            <legend className="px-1 text-xs font-bold uppercase tracking-wider text-[#10281F]">
              Clear, Separate Consent Choices (No Bundled Consent)
            </legend>
            <p className="text-xs text-[#2E463B]">
              <strong>What is stored:</strong> Only the fields above, encrypted at rest.{" "}
              <strong>Who can read it:</strong> An assigned coordinator or support worker scoped by region and role.{" "}
              <strong>Retention:</strong> Automatically expires after {retentionDays} days or whenever you withdraw consent.
            </p>

            <label className="flex items-start gap-2.5 text-xs text-[#10281F]">
              <input
                type="checkbox"
                checked={consentStorage}
                onChange={(e) => setConsentStorage(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#108A5A]"
              />
              <span>
                <strong>1. Temporary Encrypted Storage (Required to submit):</strong> I understand this request is stored encrypted for {retentionDays} days and I can erase it anytime using my deletion token.
              </span>
            </label>

            {callbackRequested && (
              <label className="flex items-start gap-2.5 text-xs text-[#10281F]">
                <input
                  type="checkbox"
                  checked={consentCallback}
                  onChange={(e) => setConsentCallback(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#108A5A]"
                />
                <span>
                  <strong>2. Safe Callback Consent:</strong> I explicitly consent for an authorized support worker to reach out using the contact and time window I provided.
                </span>
              </label>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[#10281F]">
              <input
                type="checkbox"
                checked={consentPartnerShare}
                onChange={(e) => setConsentPartnerShare(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#108A5A]"
              />
              <span>
                <strong>3. Optional Referral Sharing:</strong> Allow a coordinator to refer my request to a specific named support organization (you may leave this unchecked).
              </span>
            </label>

            {consentPartnerShare && (
              <label className="block pl-6 text-xs font-semibold text-[#10281F]">
                Named Support Organization
                <select
                  value={sharedOrg}
                  onChange={(e) => setSharedOrg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-sm font-normal"
                >
                  {NAMED_PARTNER_ORGS.map((org) => (
                    <option key={org} value={org}>
                      {org}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </fieldset>

          {error && (
            <p className="rounded-xl bg-[#FBEAE8] px-4 py-2 text-xs font-semibold text-[#C84638]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#108A5A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0D734B] disabled:opacity-50"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Encrypting & Submitting..." : "Submit Encrypted Request"}
          </button>
        </form>
      )}
    </div>
  );
}
