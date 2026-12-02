"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, TrendingUp, PieChart } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";
import { formatCurrency } from "@/lib/domain";

interface DonationRow {
  id: string;
  donorName: string;
  amountCents: number;
  campaign: string;
  frequency: string;
  receiptNumber: string | null;
  status: string;
  createdAt: string;
}

export default function DonationsAdminPage() {
  const { user, switchRole } = useSession();
  const [totalRaisedCents, setTotalRaisedCents] = useState(0);
  const [annualGoalCents, setAnnualGoalCents] = useState(20000000);
  const [byCampaign, setByCampaign] = useState<Record<string, number>>({});
  const [donations, setDonations] = useState<DonationRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/donations");
        if (res.ok) {
          const data = (await res.json()) as {
            totalRaisedCents: number;
            annualGoalCents: number;
            byCampaign: Record<string, number>;
            donations: DonationRow[];
          };
          setTotalRaisedCents(data.totalRaisedCents);
          setAnnualGoalCents(data.annualGoalCents);
          setByCampaign(data.byCampaign);
          setDonations(data.donations);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [user.role]);

  const goalPct = Math.min(
    100,
    Math.round((totalRaisedCents / Math.max(1, annualGoalCents)) * 100)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Financial Dashboard"
        subtitle="Track fundraising totals, annual goal progress, campaign breakdown, and masked donor ledger."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/donationsadmin" },
          { label: "Donations Ledger" },
        ]}
      />

      {user.role !== "ADMIN" ? (
        <div className="max-w-2xl bg-amber-50 border border-amber-300 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-amber-900 font-bold text-lg">
            <ShieldAlert className="w-6 h-6" />
            Administrator Role Required
          </div>
          <p className="text-base text-amber-900">
            Only Administrators can inspect full financial ledgers and budget projections (SRS §5.3).
          </p>
          <button
            type="button"
            onClick={() => void switchRole("ADMIN")}
            className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
          >
            Switch to Admin Role (Demo)
          </button>
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-neutral-700">
          Loading financial dashboard...
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI + Goal Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white rounded-2xl border-2 border-primary-500 p-8 flex flex-col items-center justify-center text-center shadow-sm">
              <p className="text-4xl sm:text-5xl font-extrabold text-primary-500">
                {formatCurrency(totalRaisedCents)}
              </p>
              <p className="text-lg font-medium text-neutral-700 mt-1">Total Raised This Year</p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-500" />
                  Annual Fundraising Goal
                </h2>
                <span className="text-sm font-bold text-primary-600">{goalPct}%</span>
              </div>
              <div className="w-full h-4 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-primary-500 transition-all" style={{ width: `${goalPct}%` }} />
              </div>
              <p className="text-sm text-neutral-700">
                {formatCurrency(totalRaisedCents)} of {formatCurrency(annualGoalCents)} Goal
              </p>
            </div>
          </div>

          {/* Ledger + Campaign Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
              <h2 className="text-xl font-bold text-neutral-900 mb-4">Monthly Donor Ledger</h2>
              <table className="w-full text-left border-collapse min-w-[580px]">
                <thead>
                  <tr className="bg-neutral-100 text-sm text-neutral-700 border-b border-slate-200">
                    <th className="py-2.5 px-3 font-semibold">Donor Name</th>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                    <th className="py-2.5 px-3 font-semibold">Amount</th>
                    <th className="py-2.5 px-3 font-semibold">Campaign</th>
                    <th className="py-2.5 px-3 font-semibold">Receipt #</th>
                    <th className="py-2.5 px-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {donations.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-3 font-semibold text-neutral-900">{d.donorName}</td>
                      <td className="py-3 px-3 text-neutral-700">
                        {new Date(d.createdAt).toLocaleDateString("en-US")}
                      </td>
                      <td className="py-3 px-3 font-semibold text-neutral-900">
                        {formatCurrency(d.amountCents)}
                      </td>
                      <td className="py-3 px-3 text-neutral-700">{d.campaign}</td>
                      <td className="py-3 px-3 text-slate-600">{d.receiptNumber || "—"}</td>
                      <td className="py-3 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 text-xs font-semibold">
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
              <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-primary-500" />
                Donation by Campaign
              </h2>
              <div className="space-y-3">
                {Object.entries(byCampaign).map(([camp, amt]) => {
                  const pct = Math.round((amt / Math.max(1, totalRaisedCents)) * 100);
                  return (
                    <div key={camp} className="space-y-1">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="text-neutral-900">{camp}</span>
                        <span className="text-neutral-700">
                          {formatCurrency(amt)} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-badge-emerald" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
