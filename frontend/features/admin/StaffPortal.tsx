"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Shield,
  Lock,
  LogOut,
  UserCheck,
  Send,
  FileText,
  Activity,
  PlusCircle,
  AlertTriangle,
  ArrowLeft,
} from "lucide-react";
import type {
  ReferralRecord,
  StaffSessionUser,
  SupportRequestSummary,
} from "@shared/types";
import { ETHIOPIA_REGIONS, SERVICE_CATEGORY_DEFINITIONS } from "@shared/constants/helplines";

interface AssignableWorker {
  id: string;
  display_name: string;
  assigned_region: string | null;
}

interface AdminStaffRow {
  id: string;
  username: string;
  display_name: string;
  assigned_region: string | null;
  organization_name: string;
  mfa_enabled: number;
  is_active: number;
  role_code: string;
  role_name: string;
}

interface AuditRow {
  id: string;
  event_type: string;
  actor_type: string;
  target_type: string;
  target_id: string;
  metadata_json: string;
  created_at: string;
}

const DEMO_PERSONAS = [
  {
    label: "Support Worker (Assigned Only)",
    username: "worker.selam.demo",
  },
  {
    label: "Case Coordinator (Triage & Referrals)",
    username: "coord.liya.demo",
  },
  {
    label: "System Admin (Zero Case Access)",
    username: "admin.hanna.demo",
  },
];

export function StaffPortal() {
  const [user, setUser] = useState<StaffSessionUser | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login form state
  const [username, setUsername] = useState("coord.liya.demo");
  const [password, setPassword] = useState("TsehayDemo!2026");
  const [totpCode, setTotpCode] = useState("");
  const [mfaNote, setMfaNote] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard data
  const [cases, setCases] = useState<SupportRequestSummary[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [workers, setWorkers] = useState<AssignableWorker[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditRow[]>([]);
  const [staffList, setStaffList] = useState<AdminStaffRow[]>([]);
  const [notice, setNotice] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  // Case interaction state
  const [noteByCase, setNoteByCase] = useState<Record<string, string>>({});
  const [referralTargetCase, setReferralTargetCase] = useState<string>("");
  const [referralOrg, setReferralOrg] = useState(
    "EWLA (Ethiopian Women Lawyers Association)"
  );
  const [referralDate, setReferralDate] = useState("2026-12-10");
  const [referralNote, setReferralNote] = useState("");

  // Directory add state
  const [newProvName, setNewProvName] = useState("");
  const [newProvCat, setNewProvCat] = useState(SERVICE_CATEGORY_DEFINITIONS[3].slug);
  const [newProvHotline, setNewProvHotline] = useState("");
  const [newProvRegion, setNewProvRegion] = useState<string>(ETHIOPIA_REGIONS[1]);
  const [newProvSummary, setNewProvSummary] = useState("");

  const loadWorkspaceData = useCallback(async (staff: StaffSessionUser) => {
    const casesRes = await fetch("/api/staff/cases");
    if (casesRes.ok) {
      const data = await casesRes.json();
      setCases(data.cases || []);
      setReferrals(data.referrals || []);
      setWorkers(data.assignable_workers || []);
      setNotice(data.notice || "");
    }
    if (staff.role === "case_coordinator" || staff.role === "system_admin") {
      const adminRes = await fetch("/api/staff/admin");
      if (adminRes.ok) {
        const adm = await adminRes.json();
        setAuditEvents(adm.audit_events || []);
        setStaffList(adm.staff_users || []);
      }
    }
  }, []);

  useEffect(() => {
    fetch("/api/staff/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated && d.user) {
          setUser(d.user);
          loadWorkspaceData(d.user);
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [loadWorkspaceData]);

  const simulateDemoTotp = async (targetUser = username) => {
    setMfaNote("");
    const res = await fetch(
      `/api/staff/demo-totp?username=${encodeURIComponent(targetUser)}`
    );
    const data = await res.json();
    if (res.ok && data.code) {
      setTotpCode(data.code);
      setMfaNote(data.note);
    } else {
      setAuthError(data.error || "Could not generate demo MFA code.");
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/staff/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, totp_code: totpCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed.");
      } else {
        setUser(data.user);
        await loadWorkspaceData(data.user);
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/staff/logout", { method: "POST" });
    setUser(null);
    setCases([]);
    setReferrals([]);
    setAuditEvents([]);
    setStaffList([]);
    setTotpCode("");
  };

  const updateCase = async (
    caseId: string,
    payload: {
      status?: string;
      assigned_staff_id?: string | null;
      internal_note?: string;
    }
  ) => {
    setActionMsg("");
    const res = await fetch(`/api/staff/cases/${caseId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Update failed.");
    } else {
      setActionMsg("Case updated securely.");
      setNoteByCase((prev) => ({ ...prev, [caseId]: "" }));
      if (user) await loadWorkspaceData(user);
    }
  };

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralTargetCase) return;
    setActionMsg("");
    const res = await fetch("/api/staff/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        support_request_id: referralTargetCase,
        organization_name: referralOrg,
        follow_up_date: referralDate,
        handoff_note: referralNote || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Referral blocked.");
    } else {
      setActionMsg("Consent-verified referral recorded.");
      setReferralNote("");
      setReferralTargetCase("");
      if (user) await loadWorkspaceData(user);
    }
  };

  const handleAddProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg("");
    const res = await fetch("/api/staff/directory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        category_slug: newProvCat,
        name: newProvName,
        hotline: newProvHotline,
        region: newProvRegion,
        services_summary: newProvSummary,
        languages_supported: "Amharic, Afaan Oromoo, Tigrinya, English",
        opening_hours: "Mon–Fri 08:30–17:00 (Verify)",
        verification_status: "synthetic_demo",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Failed to add service provider.");
    } else {
      setActionMsg("Service provider added to directory.");
      setNewProvName("");
      setNewProvHotline("");
      setNewProvSummary("");
    }
  };

  const toggleStaffAccount = async (targetId: string, nextActive: boolean) => {
    const res = await fetch("/api/staff/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: targetId, is_active: nextActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionMsg(data.error || "Action failed.");
    } else if (user) {
      await loadWorkspaceData(user);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5EE] text-[#1C211E]">
      <header className="border-b border-[#DCD6C6] bg-[#10281F] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-[#6EE7B7]" />
            <div>
              <p className="text-sm font-bold">
                Tsehay V2 · Authorized Case Management Portal
              </p>
              <p className="text-[11px] text-[#C7D7CE]">
                SYNTHETIC DEMO DATA ONLY · Role-Based Access &amp; MFA Protected
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Survivor Platform
            </Link>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg bg-[#C84638] px-3 py-1.5 text-xs font-bold text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-5 flex items-start gap-2 rounded-xl border border-[#B46A14]/40 bg-[#FDF3E3] p-3.5 text-xs text-[#6B3F0B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <strong>SYNTHETIC DEMO NOTICE:</strong> All staff accounts, cases, and referrals in this portal are fictional synthetic records per BRUH-Enat&apos;s Safe by Design data rule. No employee has unrestricted access to all survivor records.
          </span>
        </div>

        {checkingAuth ? (
          <p className="text-sm text-[#4A544E]">Verifying staff session...</p>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#DCD6C6] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-[#10281F]">
              <Lock className="h-5 w-5 text-[#108A5A]" />
              <h1 className="text-lg font-bold">Staff Sign-In (MFA Required)</h1>
            </div>
            <p className="mt-1 text-xs text-[#4A544E]">
              Separate authentication from anonymous survivor browsing. 5 failed attempts lock the account for 10 minutes.
            </p>

            {/* Demo Role Quick-Selector */}
            <div className="mt-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A544E]">
                Synthetic Demo Personas
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_PERSONAS.map((p) => (
                  <button
                    key={p.username}
                    type="button"
                    onClick={() => {
                      setUsername(p.username);
                      setPassword("TsehayDemo!2026");
                      setTotpCode("");
                      setMfaNote("");
                    }}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                      username === p.username
                        ? "border-[#108A5A] bg-[#E6F4EE] text-[#10281F]"
                        : "border-[#DCD6C6] bg-[#FBFAF6] text-[#4A544E]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleLogin} className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-[#10281F]">
                Staff Username
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
                />
              </label>

              <label className="block text-xs font-semibold text-[#10281F]">
                Password
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-sm font-normal"
                />
              </label>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="totp-input"
                    className="text-xs font-semibold text-[#10281F]"
                  >
                    6-Digit TOTP MFA Code
                  </label>
                  <button
                    type="button"
                    onClick={() => simulateDemoTotp(username)}
                    className="text-[11px] font-semibold text-[#108A5A] underline"
                  >
                    Simulate Demo Authenticator Code
                  </button>
                </div>
                <input
                  id="totp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="6-digit code"
                  className="mt-1 w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 font-mono text-sm tracking-widest"
                />
                {mfaNote && (
                  <p className="mt-1 text-[11px] text-[#B46A14]">{mfaNote}</p>
                )}
              </div>

              {authError && (
                <p className="rounded-lg bg-[#FBEAE8] px-3 py-2 text-xs font-medium text-[#C84638]">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={loggingIn}
                className="w-full rounded-xl bg-[#108A5A] py-2.5 text-sm font-semibold text-white hover:bg-[#0D734B] disabled:opacity-50"
              >
                {loggingIn ? "Verifying Credentials & MFA..." : "Sign In"}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Active Staff Banner */}
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCD6C6] bg-white p-5">
              <div>
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#108A5A]" />
                  <h1 className="text-lg font-bold text-[#10281F]">
                    {user.display_name}
                  </h1>
                  <span className="rounded-full bg-[#E6F4EE] px-2.5 py-0.5 text-xs font-bold text-[#108A5A]">
                    {user.role.replace("_", " ").toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#4A544E]">
                  {user.organization_name} · Region scope:{" "}
                  <strong>{user.assigned_region || "Unassigned"}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {user.permissions.map((perm) => (
                  <span
                    key={perm}
                    className="rounded-md bg-[#F7F5EE] px-2 py-1 font-mono text-[11px] text-[#4A544E]"
                  >
                    {perm}
                  </span>
                ))}
              </div>
            </section>

            {actionMsg && (
              <div className="rounded-xl border border-[#108A5A]/40 bg-[#E6F4EE] px-4 py-2.5 text-xs font-semibold text-[#10281F]">
                {actionMsg}
              </div>
            )}

            {notice && (
              <div className="rounded-xl border border-[#B46A14]/40 bg-[#FDF3E3] p-4 text-xs font-medium text-[#6B3F0B]">
                {notice}
              </div>
            )}

            {/* Case Management (Support Worker & Case Coordinator) */}
            {user.role !== "system_admin" && (
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-base font-bold text-[#10281F]">
                    <FileText className="h-4 w-4 text-[#108A5A]" />
                    Scoped Support Requests ({cases.length})
                  </h2>
                </div>

                <div className="grid gap-4">
                  {cases.map((c) => (
                    <article
                      key={c.id}
                      className="rounded-2xl border border-[#DCD6C6] bg-white p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#10281F]">
                            {c.reference_code}
                          </span>
                          <span className="rounded-full bg-[#ECE8DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#4A544E]">
                            {c.reporter_type === "bystander"
                              ? `Neighbor/Bystander (${c.bystander_relationship})`
                              : "Survivor Direct"}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              c.urgency_level === "urgent"
                                ? "bg-[#FBEAE8] text-[#C84638]"
                                : "bg-[#E6F4EE] text-[#108A5A]"
                            }`}
                          >
                            {c.urgency_level.toUpperCase()}
                          </span>
                          <span className="rounded-full bg-[#10281F] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            Status: {c.status}
                          </span>
                          {c.is_synthetic && (
                            <span className="rounded-full border border-[#B46A14]/40 px-2 py-0.5 text-[10px] font-bold text-[#B46A14]">
                              SYNTHETIC
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#4A544E]">
                          Region: {c.region} · Violence: {c.violence_type}
                        </span>
                      </div>

                      {c.decrypted_details && (
                        <div className="mt-3 space-y-2 rounded-xl bg-[#FBFAF6] p-3.5 text-xs">
                          <p>
                            <strong>Display Name:</strong>{" "}
                            {c.decrypted_details.display_name || "Unnamed"} ·{" "}
                            <strong>Age Range:</strong> {c.age_range || "Not given"}
                          </p>
                          {c.decrypted_details.optional_description && (
                            <p className="text-[#1C211E]">
                              <strong>Summary:</strong>{" "}
                              {c.decrypted_details.optional_description}
                            </p>
                          )}
                          {c.decrypted_details.bystander_safety_note && (
                            <p className="text-[#B46A14]">
                              <strong>Bystander Safety Note:</strong>{" "}
                              {c.decrypted_details.bystander_safety_note}
                            </p>
                          )}
                          {c.callback_requested && (
                            <p className="text-[#108A5A]">
                              <strong>Callback Consented:</strong>{" "}
                              {c.decrypted_details.callback_contact || "None"} (
                              {c.decrypted_details.safe_contact_window || "Any safe time"})
                            </p>
                          )}
                          <p>
                            <strong>Partner Share Consent:</strong>{" "}
                            {c.purpose_partner_share
                              ? `YES — ${c.shared_organization}`
                              : "NO (Referral blocked by consent policy)"}
                          </p>
                          {c.decrypted_details.internal_notes &&
                            c.decrypted_details.internal_notes.length > 0 && (
                              <div className="border-t border-[#ECE8DC] pt-2">
                                <p className="font-semibold text-[#10281F]">
                                  Restricted Internal Notes:
                                </p>
                                {c.decrypted_details.internal_notes.map(
                                  (n, idx) => (
                                    <p key={idx} className="mt-1 text-[#4A544E]">
                                      [{n.author_name}]: {n.note}
                                    </p>
                                  )
                                )}
                              </div>
                            )}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#ECE8DC] pt-3">
                        <select
                          aria-label={`Update status for ${c.reference_code}`}
                          value={c.status}
                          onChange={(e) =>
                            updateCase(c.id, { status: e.target.value })
                          }
                          className="rounded-lg border border-[#DCD6C6] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="new">new</option>
                          <option value="in_review">in_review</option>
                          <option value="referred">referred</option>
                          <option value="follow_up">follow_up</option>
                          <option value="closed">closed</option>
                        </select>

                        {user.role === "case_coordinator" && (
                          <select
                            aria-label={`Assign worker for ${c.reference_code}`}
                            value={c.assigned_staff_id || ""}
                            onChange={(e) =>
                              updateCase(c.id, {
                                assigned_staff_id: e.target.value || null,
                              })
                            }
                            className="rounded-lg border border-[#DCD6C6] bg-white px-2.5 py-1.5 text-xs"
                          >
                            <option value="">Unassigned</option>
                            {workers.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.display_name}
                              </option>
                            ))}
                          </select>
                        )}

                        <input
                          type="text"
                          value={noteByCase[c.id] || ""}
                          onChange={(e) =>
                            setNoteByCase((prev) => ({
                              ...prev,
                              [c.id]: e.target.value,
                            }))
                          }
                          placeholder="Add encrypted internal note..."
                          className="min-w-[200px] flex-1 rounded-lg border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const txt = noteByCase[c.id]?.trim();
                            if (txt) updateCase(c.id, { internal_note: txt });
                          }}
                          className="rounded-lg bg-[#10281F] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Save Note
                        </button>

                        {user.role === "case_coordinator" && (
                          <button
                            type="button"
                            onClick={() => {
                              setReferralTargetCase(c.id);
                              if (c.shared_organization) {
                                setReferralOrg(c.shared_organization);
                              }
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#108A5A] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            <Send className="h-3 w-3" />
                            Create Referral
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>

                {/* Consent-Controlled Referral Creation (Coordinator Only) */}
                {user.role === "case_coordinator" && referralTargetCase && (
                  <form
                    onSubmit={handleCreateReferral}
                    className="space-y-3 rounded-2xl border border-[#108A5A] bg-[#E6F4EE] p-5"
                  >
                    <h3 className="text-sm font-bold text-[#10281F]">
                      Issue Consent-Verified Referral
                    </h3>
                    <div className="grid gap-3 md:grid-cols-3">
                      <input
                        type="text"
                        required
                        value={referralOrg}
                        onChange={(e) => setReferralOrg(e.target.value)}
                        placeholder="Target partner organization"
                        className="rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="date"
                        value={referralDate}
                        onChange={(e) => setReferralDate(e.target.value)}
                        className="rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="text"
                        value={referralNote}
                        onChange={(e) => setReferralNote(e.target.value)}
                        placeholder="Encrypted warm-handoff note..."
                        className="rounded-xl border border-[#DCD6C6] bg-white px-3 py-2 text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-xl bg-[#108A5A] px-4 py-2 text-xs font-semibold text-white"
                      >
                        Confirm Consent &amp; Send Referral
                      </button>
                      <button
                        type="button"
                        onClick={() => setReferralTargetCase("")}
                        className="rounded-xl border border-[#DCD6C6] bg-white px-4 py-2 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Referrals List */}
                <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
                  <h3 className="text-sm font-bold text-[#10281F]">
                    Active Referrals &amp; Follow-Ups ({referrals.length})
                  </h3>
                  <div className="mt-3 space-y-2 text-xs">
                    {referrals.map((rf) => (
                      <div
                        key={rf.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FBFAF6] p-3"
                      >
                        <div>
                          <span className="font-mono font-bold text-[#10281F]">
                            {rf.reference_code}
                          </span>{" "}
                          → <strong>{rf.organization_name}</strong>
                          {rf.handoff_note && (
                            <p className="mt-0.5 text-[#4A544E]">
                              {rf.handoff_note}
                            </p>
                          )}
                        </div>
                        <span className="rounded-full bg-[#E6F4EE] px-2.5 py-0.5 font-semibold text-[#108A5A]">
                          {rf.status} · Follow-up: {rf.follow_up_date || "TBD"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* System Admin: Staff Management */}
            {user.role === "system_admin" && (
              <section className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
                <h2 className="text-base font-bold text-[#10281F]">
                  Staff Role &amp; Access Governance (SYNTHETIC)
                </h2>
                <div className="mt-3 space-y-2 text-xs">
                  {staffList.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ECE8DC] bg-[#FBFAF6] p-3"
                    >
                      <div>
                        <p className="font-bold text-[#10281F]">
                          {s.display_name} ({s.username})
                        </p>
                        <p className="text-[#4A544E]">
                          Role: {s.role_name} · {s.organization_name} · MFA:{" "}
                          {s.mfa_enabled ? "Enabled" : "Off"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleStaffAccount(s.id, !s.is_active)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          s.is_active
                            ? "border border-[#C84638] text-[#C84638]"
                            : "bg-[#108A5A] text-white"
                        }`}
                      >
                        {s.is_active ? "Deactivate" : "Reactivate"}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Service Directory Management (Coordinator & Admin) */}
            {(user.role === "case_coordinator" ||
              user.role === "system_admin") && (
              <form
                onSubmit={handleAddProvider}
                className="space-y-3 rounded-2xl border border-[#DCD6C6] bg-white p-5"
              >
                <div className="flex items-center gap-2">
                  <PlusCircle className="h-4 w-4 text-[#108A5A]" />
                  <h2 className="text-sm font-bold text-[#10281F]">
                    Add Service Provider to Directory (Demo)
                  </h2>
                </div>
                <div className="grid gap-3 md:grid-cols-4">
                  <input
                    type="text"
                    required
                    value={newProvName}
                    onChange={(e) => setNewProvName(e.target.value)}
                    placeholder="Provider Name (mark SYNTHETIC)"
                    className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={newProvHotline}
                    onChange={(e) => setNewProvHotline(e.target.value)}
                    placeholder="Hotline / Contact"
                    className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-xs"
                  />
                  <select
                    value={newProvCat}
                    onChange={(e) => setNewProvCat(e.target.value)}
                    className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-xs"
                  >
                    {SERVICE_CATEGORY_DEFINITIONS.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name_en}
                      </option>
                    ))}
                  </select>
                  <select
                    value={newProvRegion}
                    onChange={(e) => setNewProvRegion(e.target.value)}
                    className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-xs"
                  >
                    {ETHIOPIA_REGIONS.filter((r) => r !== "Prefer not to say").map(
                      (r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div className="flex gap-3">
                  <input
                    type="text"
                    required
                    value={newProvSummary}
                    onChange={(e) => setNewProvSummary(e.target.value)}
                    placeholder="Services summary..."
                    className="flex-1 rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-[#108A5A] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Add Provider
                  </button>
                </div>
              </form>
            )}

            {/* Anonymized Event-Only Audit Stream */}
            {(user.role === "case_coordinator" ||
              user.role === "system_admin") && (
              <section className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#108A5A]" />
                  <h2 className="text-sm font-bold text-[#10281F]">
                    Anonymized Audit Events (Event-Only — Zero PII / Zero Narratives)
                  </h2>
                </div>
                <div className="mt-3 max-h-60 overflow-y-auto space-y-1.5 text-xs">
                  {auditEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#FBFAF6] px-3 py-2 font-mono text-[11px]"
                    >
                      <span>
                        <strong>{ev.event_type}</strong> · {ev.target_type}:{" "}
                        {ev.target_id}
                      </span>
                      <span className="text-[#4A544E]">
                        {ev.metadata_json} · {ev.created_at}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
