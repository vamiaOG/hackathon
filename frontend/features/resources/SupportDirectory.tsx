"use client";

import React, { useEffect, useState } from "react";
import {
  PhoneCall,
  Search,
  AlertTriangle,
  Clock,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import type { ServiceCategory, ServiceProvider } from "@shared/types";
import { ETHIOPIA_REGIONS } from "@shared/constants/helplines";
import { useSafety } from "@frontend/components/SafetyProvider";

export function SupportDirectory() {
  const { language } = useSafety();
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [category, setCategory] = useState("all");
  const [region, setRegion] = useState("all");
  const [query, setQuery] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({
      category,
      region,
      q: query,
      emergency: String(emergencyOnly),
    });
    setLoading(true);
    fetch(`/api/directory?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setCategories(data.categories || []);
        setProviders(data.providers || []);
      })
      .finally(() => setLoading(false));
  }, [category, region, query, emergencyOnly]);

  const catLabel = (c: ServiceCategory) => {
    if (language === "am") return c.name_am;
    if (language === "om") return c.name_om;
    if (language === "ti") return c.name_ti;
    return c.name_en;
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DCD6C6] bg-white p-5">
        <h1 className="text-xl font-bold text-[#10281F]">
          Ethiopian Emergency &amp; Support Resource Directory
        </h1>
        <p className="mt-1 text-xs text-[#4A544E]">
          Search by service type, voluntary region, or keyword. No GPS location is ever collected automatically.
        </p>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#B46A14]/35 bg-[#FDF3E3] p-3 text-xs text-[#6B3F0B]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Prototype Transparency: Shortcodes <strong>991, 7711, 8844, 9043, 8797</strong> come from the BRUH-Enat GBV presentation and are marked as requiring verification with each organization before public launch. Regional entries marked <strong>SYNTHETIC DEMO</strong> are fictional placeholders.
          </span>
        </div>

        {/* Filters */}
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <label className="relative block md:col-span-2">
            <span className="sr-only">Search support services</span>
            <Search
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#4A544E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hotline, EWLA, shelter, legal aid..."
              className="w-full rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] py-2.5 pl-9 pr-3 text-sm"
            />
          </label>

          <select
            aria-label="Filter by service category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm"
          >
            <option value="all">All 9 Service Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {catLabel(c)}
              </option>
            ))}
          </select>

          <select
            aria-label="Voluntary region filter"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="rounded-xl border border-[#DCD6C6] bg-[#FBFAF6] px-3 py-2.5 text-sm"
          >
            <option value="all">All Regions (Voluntary)</option>
            {ETHIOPIA_REGIONS.filter((r) => r !== "Prefer not to say").map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <label className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-[#1C211E]">
          <input
            type="checkbox"
            checked={emergencyOnly}
            onChange={(e) => setEmergencyOnly(e.target.checked)}
            className="h-4 w-4 accent-[#C84638]"
          />
          Show immediate emergency &amp; national hotlines only
        </label>
      </div>

      {/* Results */}
      {loading ? (
        <p className="text-sm text-[#4A544E]">Loading support directory...</p>
      ) : providers.length === 0 ? (
        <div className="rounded-2xl border border-[#DCD6C6] bg-white p-6 text-center text-sm text-[#4A544E]">
          No matching services found for that filter. Try selecting &ldquo;All Regions&rdquo; to see national hotlines.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {providers.map((p) => (
            <article
              key={p.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCD6C6] bg-white p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.verification_status === "verified"
                        ? "bg-[#E6F4EE] text-[#108A5A]"
                        : p.verification_status === "synthetic_demo"
                        ? "bg-[#ECE8DC] text-[#4A544E]"
                        : "bg-[#FDF3E3] text-[#B46A14]"
                    }`}
                  >
                    {p.verification_status === "verified"
                      ? "Verified Provider"
                      : p.verification_status === "synthetic_demo"
                      ? "SYNTHETIC DEMO RECORD"
                      : "Requires Org Verification Before Public Launch"}
                  </span>
                  {p.is_emergency && (
                    <span className="rounded-full bg-[#FBEAE8] px-2.5 py-0.5 text-[11px] font-bold text-[#C84638]">
                      Urgent / Hotline
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-base font-bold text-[#10281F]">
                  {p.name}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4A544E]">
                  {p.services_summary}
                </p>

                <dl className="mt-3 space-y-1.5 text-xs text-[#4A544E]">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[#108A5A]" aria-hidden="true" />
                    <span>
                      {p.region}
                      {p.city ? ` · ${p.city}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[#108A5A]" aria-hidden="true" />
                    <span>{p.opening_hours}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#108A5A]" aria-hidden="true" />
                    <span>
                      Languages: {p.languages_supported} · Source: {p.verified_source} (Reviewed {p.last_reviewed_at})
                    </span>
                  </div>
                </dl>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#ECE8DC] pt-3">
                <span className="text-sm font-bold text-[#10281F]">
                  {p.hotline}
                </span>
                <a
                  href={`tel:${p.hotline}`}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white ${
                    p.is_emergency
                      ? "bg-[#C84638] hover:bg-[#AE3A2E]"
                      : "bg-[#108A5A] hover:bg-[#0D734B]"
                  }`}
                >
                  <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                  Call {p.hotline}
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
