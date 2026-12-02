"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock, CheckCircle2, Receipt } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { formatCurrency } from "@/lib/domain";

function PaymentContent() {
  const params = useSearchParams();
  const refType = (params.get("type") as "DONATION" | "RENTAL" | "GENERAL") || "GENERAL";
  const refId = params.get("refId") || undefined;
  const paramAmount = Number(params.get("amount")) || 2500;

  const [category, setCategory] = useState(
    refType === "DONATION"
      ? "Donation Contribution"
      : refType === "RENTAL"
      ? "Facility & Room Rental"
      : "Class / Service Fee"
  );
  const [amountCents, setAmountCents] = useState(paramAmount);
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [expiry, setExpiry] = useState("08/28");
  const [cvv, setCvv] = useState("412");
  const [billingZip, setBillingZip] = useState("50011");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    txCode: string;
    receiptNumber: string;
    purpose: string;
    totalCents: number;
    cardLast4: string;
  } | null>(null);

  const feeCents = refType === "GENERAL" ? Math.round(amountCents * 0.03) : 0;
  const totalCents = amountCents + feeCents;

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose: category,
          referenceType: refType,
          referenceId: refId,
          amountCents,
          cardNumber,
          expiry,
          cvv,
          billingZip,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        receiptNumber?: string;
        transaction?: {
          txCode: string;
          purpose: string;
          totalCents: number;
          cardLast4: string;
        };
      };
      if (!res.ok || !data.transaction) {
        setError(data.error || "Payment failed.");
        return;
      }
      setReceipt({
        txCode: data.transaction.txCode,
        receiptNumber: data.receiptNumber || data.transaction.txCode,
        purpose: data.transaction.purpose,
        totalCents: data.transaction.totalCents,
        cardLast4: data.transaction.cardLast4,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Create Payment"
        subtitle="Simulated checkout gateway — stores only the last 4 digits and a transaction code (SRS §5.1)."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Payments", href: "/payment" },
          { label: "Create Payment" },
        ]}
      />

      {receipt ? (
        <div className="max-w-2xl bg-white rounded-2xl border-2 border-emerald-500 p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3 text-emerald-700">
            <CheckCircle2 className="w-9 h-9" />
            <div>
              <h2 className="text-2xl font-bold">Payment Confirmed &amp; Receipt Issued</h2>
              <p className="text-sm text-neutral-700">
                Simulated 501(c)(3) / Service Transaction Receipt (SRS §4.5 REQ-2)
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-neutral-100 border border-slate-200 space-y-2 text-base">
            <p className="flex justify-between">
              <span className="text-neutral-700">Receipt Number:</span>
              <strong className="text-neutral-900">{receipt.receiptNumber}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-neutral-700">Transaction ID:</span>
              <strong className="text-neutral-900">{receipt.txCode}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-neutral-700">Purpose:</span>
              <strong className="text-neutral-900">{receipt.purpose}</strong>
            </p>
            <p className="flex justify-between">
              <span className="text-neutral-700">Payment Method:</span>
              <strong className="text-neutral-900">Card ending in •••• {receipt.cardLast4}</strong>
            </p>
            <p className="flex justify-between text-lg pt-2 border-t border-slate-300">
              <span className="font-bold text-neutral-900">Total Paid:</span>
              <strong className="text-primary-600">{formatCurrency(receipt.totalCents)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary-500 text-primary-600 font-semibold text-sm"
            >
              <Receipt className="w-4 h-4" />
              Print Tax Receipt
            </button>
            <Link
              href={refType === "RENTAL" ? "/calendar" : "/donations"}
              className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
            >
              {refType === "RENTAL" ? "View Confirmed Booking on Calendar" : "Back to Donations"}
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                {error}
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold text-neutral-900 mb-3">Payment Category</h2>
              <label htmlFor="pay-cat" className="block text-sm font-semibold text-neutral-900 mb-1">
                Select Service / Purpose
              </label>
              <select
                id="pay-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
              >
                <option value="Donation Contribution">Donation Contribution</option>
                <option value="Facility & Room Rental">Facility &amp; Room Rental</option>
                <option value="Class / Service Fee">Class / Service Fee</option>
              </select>
            </div>

            {!refId && (
              <div>
                <p className="text-sm font-semibold text-neutral-900 mb-2">Payment Amount</p>
                <div className="flex flex-wrap gap-2.5">
                  {[1000, 2500, 5000, 10000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmountCents(amt)}
                      className={`px-5 py-2.5 rounded-lg font-bold text-sm border ${
                        amountCents === amt
                          ? "bg-primary-500 text-white border-primary-500"
                          : "bg-slate-100 text-neutral-900 border-slate-300"
                      }`}
                    >
                      {formatCurrency(amt)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 pt-2 border-t border-slate-100">
              <h2 className="text-lg font-bold text-neutral-900">Credit Card Form (Simulated)</h2>
              <div>
                <label htmlFor="pay-card" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Card Number *
                </label>
                <input
                  id="pay-card"
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="XXXX XXXX XXXX XXXX"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pay-exp" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Expiration Date *
                  </label>
                  <input
                    id="pay-exp"
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="pay-cvv" className="block text-sm font-semibold text-neutral-900 mb-1">
                    CVV *
                  </label>
                  <input
                    id="pay-cvv"
                    type="text"
                    required
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="3 or 4 digit"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="pay-zip" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Billing Zip Code *
                </label>
                <input
                  id="pay-zip"
                  type="text"
                  required
                  value={billingZip}
                  onChange={(e) => setBillingZip(e.target.value)}
                  placeholder="Postal code"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>
          </div>

          <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit space-y-5">
            <h2 className="text-xl font-bold text-neutral-900">Itemized Summary</h2>
            <dl className="space-y-2 text-base">
              <div className="flex justify-between text-neutral-700">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(amountCents)}</dd>
              </div>
              <div className="flex justify-between text-neutral-700">
                <dt>Processing Fee</dt>
                <dd>{formatCurrency(feeCents)}</dd>
              </div>
              <div className="flex justify-between text-xl font-bold text-neutral-900 pt-2 border-t border-slate-200">
                <dt>Total Due</dt>
                <dd>{formatCurrency(totalCents)}</dd>
              </div>
            </dl>

            <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
              <Lock className="w-5 h-5" />
              Secure Simulated Checkout
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
            >
              {submitting ? "Processing..." : "Complete Payment"}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-700">Loading payment checkout...</div>}>
      <PaymentContent />
    </Suspense>
  );
}
