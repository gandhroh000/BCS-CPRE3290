"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Calendar, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface ClassOption {
  id: string;
  title: string;
  description: string;
  schedule: string;
  location: string;
  capacity: number;
  instructorName: string;
  _count: { enrollments: number };
}

function TakeClassContent() {
  const params = useSearchParams();
  const initialClassId = params.get("classId") || "";
  const { user } = useSession();

  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedId, setSelectedId] = useState(initialClassId);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [accommodations, setAccommodations] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName(user.name);
    setEmail(user.email);
  }, [user]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/classes");
      if (res.ok) {
        const data = (await res.json()) as { classes: ClassOption[] };
        setClasses(data.classes);
        if (!initialClassId && data.classes[0]) {
          setSelectedId(data.classes[0].id);
        }
      }
    })();
  }, [initialClassId]);

  const activeClass = classes.find((c) => c.id === selectedId) || classes[0];
  const enrolled = activeClass?._count.enrollments ?? 0;
  const capacity = activeClass?.capacity ?? 20;
  const seatsLeft = Math.max(0, capacity - enrolled);
  const pct = Math.min(100, Math.round((enrolled / Math.max(1, capacity)) * 100));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClass) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/classes/${activeClass.id}/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          participantName: name,
          participantEmail: email,
          accommodations,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not complete registration.");
        return;
      }
      setConfirmed(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={activeClass ? `Register for Class: ${activeClass.title}` : "Register for Class"}
        subtitle="Enroll below capacity and optionally note any accessibility or learning accommodations."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community Classes", href: "/classes" },
          { label: "Register (Take Class)" },
        ]}
        backHref="/classes"
        backLabel="Back to Classes"
      />

      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {confirmed && activeClass ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="w-8 h-8" />
              <h2 className="text-xl font-bold">Registration Confirmed!</h2>
            </div>
            <p className="text-base text-neutral-700">
              You are enrolled in <strong>{activeClass.title}</strong> ({activeClass.schedule} in{" "}
              {activeClass.location}). A confirmation has been noted for <strong>{email}</strong>.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/classes"
                className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
              >
                Return to Class List
              </Link>
              <Link
                href="/calendar"
                className="px-5 py-2.5 rounded-xl border border-primary-500 text-primary-600 font-semibold text-sm"
              >
                View Community Calendar
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="take-class-select" className="block text-sm font-semibold text-neutral-900 mb-1.5">
                Selected Class
              </label>
              <select
                id="take-class-select"
                value={activeClass?.id || ""}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base text-neutral-900"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} — {c.schedule}
                  </option>
                ))}
              </select>
            </div>

            {activeClass && (
              <div className="p-4 rounded-xl bg-neutral-100 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-neutral-700">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Calendar className="w-4 h-4 text-primary-500" />
                    {activeClass.schedule} ({activeClass.location})
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-primary-600">
                    <Users className="w-4 h-4" />
                    Seat Availability: {seatsLeft} seats remaining (out of {capacity})
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden" aria-label={`${pct}% filled`}>
                  <div className="h-full bg-primary-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-sm text-neutral-700">
                  <strong>Instructor:</strong> {activeClass.instructorName} — {activeClass.description}
                </p>
              </div>
            )}

            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <h2 className="text-lg font-bold text-neutral-900">Participant Information</h2>
              <div>
                <label htmlFor="take-name" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Participant Name *
                </label>
                <input
                  id="take-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>

              <div>
                <label htmlFor="take-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Contact Email *
                </label>
                <input
                  id="take-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>

              <div>
                <label htmlFor="take-accom" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Special Accommodations (Optional)
                </label>
                <textarea
                  id="take-accom"
                  rows={3}
                  value={accommodations}
                  onChange={(e) => setAccommodations(e.target.value)}
                  placeholder="Please specify any needs or accommodations required (e.g., accessibility, large print, allergies)..."
                  className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="submit"
                disabled={submitting || seatsLeft === 0}
                className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
              >
                {seatsLeft === 0
                  ? "Class at Capacity"
                  : submitting
                  ? "Submitting..."
                  : "Confirm Registration & Continue"}
              </button>
              <div className="text-center">
                <Link href="/classes" className="text-sm font-semibold text-primary-500 hover:underline">
                  Cancel and return to class list
                </Link>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function TakeClassPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-700">Loading registration form...</div>}>
      <TakeClassContent />
    </Suspense>
  );
}
