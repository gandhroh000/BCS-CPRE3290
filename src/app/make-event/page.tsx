"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

export default function MakeEventPage() {
  const router = useRouter();
  const { user, switchRole } = useSession();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Social & Recreation");
  const [startAt, setStartAt] = useState("2026-12-20T14:00");
  const [endAt, setEndAt] = useState("2026-12-20T17:00");
  const [location, setLocation] = useState("Community Multipurpose Hall");
  const [maxCapacity, setMaxCapacity] = useState(60);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          startAt,
          endAt,
          location,
          maxCapacity,
          description,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to publish event.");
        return;
      }
      router.push("/calendar");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Create New Event"
        subtitle="Administrators can schedule official community events and publish them straight to the Calendar."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Admin", href: "/donationsadmin" },
          { label: "Event Management", href: "/events" },
          { label: "Create New Event" },
        ]}
        backHref="/events"
        backLabel="Back to Events"
      />

      {user.role !== "ADMIN" ? (
        <div className="max-w-2xl bg-amber-50 border border-amber-300 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-amber-900 font-bold text-lg">
            <ShieldAlert className="w-6 h-6" />
            Administrator Role Required
          </div>
          <p className="text-base text-amber-900">
            Per SRS §5.3 business rules, only Administrators can publish official events to the public calendar.
          </p>
          <button
            type="button"
            onClick={() => void switchRole("ADMIN")}
            className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
          >
            Switch to Admin Role (Demo)
          </button>
        </div>
      ) : (
        <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          {error && (
            <div role="alert" className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ev-title" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Event Title *
                </label>
                <input
                  id="ev-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Fall Harvest Community Potluck"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="ev-cat" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Event Category
                </label>
                <select
                  id="ev-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                >
                  <option value="Community Class">Community Class</option>
                  <option value="Social & Recreation">Social &amp; Recreation</option>
                  <option value="Sports & Fitness">Sports &amp; Fitness</option>
                  <option value="Festivals & Celebrations">Festivals &amp; Celebrations</option>
                  <option value="Food Bank">Food Bank</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ev-start" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Start Date &amp; Time *
                </label>
                <input
                  id="ev-start"
                  type="datetime-local"
                  required
                  value={startAt}
                  onChange={(e) => setStartAt(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="ev-end" className="block text-sm font-semibold text-neutral-900 mb-1">
                  End Date &amp; Time *
                </label>
                <input
                  id="ev-end"
                  type="datetime-local"
                  required
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ev-room" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Room / Facility Selector *
                </label>
                <select
                  id="ev-room"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                >
                  <option value="Community Multipurpose Hall">Community Multipurpose Hall</option>
                  <option value="Library Conference Room">Library Conference Room</option>
                  <option value="Central Park Gazebo">Central Park Gazebo</option>
                  <option value="Community Center Courts">Community Center Courts</option>
                </select>
              </div>
              <div>
                <label htmlFor="ev-cap" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Maximum Capacity *
                </label>
                <input
                  id="ev-cap"
                  type="number"
                  min={1}
                  max={1000}
                  required
                  value={maxCapacity}
                  onChange={(e) => setMaxCapacity(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ev-desc" className="block text-sm font-semibold text-neutral-900 mb-1">
                Description
              </label>
              <textarea
                id="ev-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share event details, accessibility notes, or what to bring..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <Link
                href="/calendar"
                className="text-center py-3 px-5 rounded-xl bg-slate-200 hover:bg-slate-300 text-neutral-900 font-semibold text-base"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
              >
                {submitting ? "Publishing..." : "Publish Event to Calendar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
