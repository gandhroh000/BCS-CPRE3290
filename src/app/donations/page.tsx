"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { HandHeart, Shield } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

export default function DonationsPage() {
  const router = useRouter();
  const { user } = useSession();

  const [presetCents, setPresetCents] = useState<number>(2500);
  const [customDollars, setCustomDollars] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [frequency, setFrequency] = useState<"ONE_TIME" | "MONTHLY">("ONE_TIME");
  const [campaign, setCampaign] = useState("Community Center");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [donorName, setDonorName] = useState(user.name);
  const [donorEmail, setDonorEmail] = useState(user.email);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setDonorName(user.name);
    setDonorEmail(user.email);
  }, [user]);

  const effectiveCents = isCustom
    ? Math.round((parseFloat(customDollars) || 0) * 100)
    : presetCents;

  async function handleContinue(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (effectiveCents < 100) {
      setError("Please select or enter at least $1.00.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/donations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountCents: effectiveCents,
          frequency,
          campaign,
          isAnonymous,
          donorName,
          donorEmail,
        }),
      });
      const data = (await res.json()) as { error?: string; donation?: { id: string } };
      if (!res.ok || !data.donation) {
        setError(data.error || "Unable to initiate donation.");
        return;
      }
      router.push(`/payment?type=DONATION&refId=${data.donation.id}&amount=${effectiveCents}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Resident Donation Portal"
        subtitle="Support Best Community Services (501(c)(3) non-profit) publicly or anonymously."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Donations" },
        ]}
      />

      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <form onSubmit={handleContinue} className="space-y-6">
          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <p className="text-sm font-semibold text-neutral-900 mb-3">Select Donation Amount</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "$10", cents: 1000 },
                { label: "$25", cents: 2500 },
                { label: "$50", cents: 5000 },
              ].map((opt) => {
                const active = !isCustom && presetCents === opt.cents;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setIsCustom(false);
                      setPresetCents(opt.cents);
                    }}
                    className={`py-4 px-3 rounded-xl border-2 text-lg font-bold transition-colors ${
                      active
                        ? "border-primary-500 bg-primary-100 text-primary-600"
                        : "border-slate-300 bg-white text-neutral-900 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                    <span className="block text-xs font-medium mt-0.5 text-slate-600">
                      {active ? "SELECTED" : "UNSELECTED"}
                    </span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsCustom(true)}
                className={`py-4 px-3 rounded-xl border-2 text-base font-bold transition-colors ${
                  isCustom
                    ? "border-primary-500 bg-primary-100 text-primary-600"
                    : "border-slate-300 bg-white text-neutral-900 hover:bg-slate-50"
                }`}
              >
                Custom Amount
                <span className="block text-xs font-medium mt-0.5 text-slate-600">
                  {isCustom ? "SELECTED" : "UNSELECTED"}
                </span>
              </button>
            </div>

            {isCustom && (
              <div className="mt-3">
                <label htmlFor="don-custom" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Enter Custom Amount (USD)
                </label>
                <input
                  id="don-custom"
                  type="number"
                  min={1}
                  step="0.01"
                  required
                  value={customDollars}
                  onChange={(e) => setCustomDollars(e.target.value)}
                  placeholder="100.00"
                  className="w-full sm:w-64 h-11 px-3.5 rounded-lg border border-primary-500 text-base"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <p className="text-sm font-semibold text-neutral-900 mb-2">Donation Frequency</p>
              <div className="inline-flex rounded-xl border border-slate-300 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setFrequency("ONE_TIME")}
                  className={`px-4 py-2.5 text-sm font-semibold ${
                    frequency === "ONE_TIME" ? "bg-primary-500 text-white" : "bg-white text-neutral-700"
                  }`}
                >
                  One-time
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency("MONTHLY")}
                  className={`px-4 py-2.5 text-sm font-semibold border-l border-slate-300 ${
                    frequency === "MONTHLY" ? "bg-primary-500 text-white" : "bg-white text-neutral-700"
                  }`}
                >
                  Monthly Recurring
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="don-campaign" className="block text-sm font-semibold text-neutral-900 mb-1">
                Campaign Fund
              </label>
              <select
                id="don-campaign"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
              >
                <option value="Community Center">Community Center</option>
                <option value="Food Drive">Food Drive</option>
                <option value="Housing Fund">Housing Fund</option>
                <option value="Education Initiative">Education Initiative</option>
              </select>
            </div>
          </div>

          {/* SRS 4.5 REQ-1: Public vs Anonymous */}
          <div className="p-4 rounded-xl bg-neutral-100 border border-slate-200 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded text-primary-500"
              />
              <div>
                <span className="font-semibold text-neutral-900 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-primary-500" />
                  Donate Anonymously
                </span>
                <p className="text-sm text-neutral-700">
                  Anonymous donors are never identified in public listings or admin donor ledgers (SRS §5.3).
                </p>
              </div>
            </label>

            {!isAnonymous && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label htmlFor="don-name" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Donor Name
                  </label>
                  <input
                    id="don-name"
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                  />
                </div>
                <div>
                  <label htmlFor="don-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Receipt Email
                  </label>
                  <input
                    id="don-email"
                    type="email"
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <HandHeart className="w-5 h-5" />
            {submitting ? "Preparing Checkout..." : "Continue to Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}
