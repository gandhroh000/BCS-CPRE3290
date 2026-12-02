"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CalendarDays, MapPin, Users, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface EventItem {
  id: string;
  title: string;
  category: string;
  startAt: string;
  endAt: string;
  location: string;
  maxCapacity: number;
  bookedSpots: number;
  description: string;
}

function BookEventContent() {
  const params = useSearchParams();
  const initialId = params.get("eventId") || "";
  const { user } = useSession();

  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedId, setSelectedId] = useState(initialId);
  const [attendeeName, setAttendeeName] = useState(user.name);
  const [attendeeEmail, setAttendeeEmail] = useState(user.email);
  const [attendeeCount, setAttendeeCount] = useState(1);
  const [accommodations, setAccommodations] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAttendeeName(user.name);
    setAttendeeEmail(user.email);
  }, [user]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/events");
      if (res.ok) {
        const d = (await res.json()) as { events: EventItem[] };
        setEvents(d.events);
        if (!initialId && d.events[0]) setSelectedId(d.events[0].id);
      }
    })();
  }, [initialId]);

  const activeEvent = events.find((e) => e.id === selectedId) || events[0];
  const spotsLeft = activeEvent
    ? Math.max(0, activeEvent.maxCapacity - activeEvent.bookedSpots)
    : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEvent) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${activeEvent.id}/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attendeeName,
          attendeeEmail,
          attendeeCount,
          accommodations,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to complete event registration.");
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
        title={activeEvent ? activeEvent.title : "Book Event"}
        subtitle="Reserve spots for yourself and guests, and note any dietary or accessibility needs."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Events", href: "/events" },
          { label: "Event Registration" },
        ]}
        backHref="/calendar"
        backLabel="Back to Calendar"
      />

      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {confirmed && activeEvent ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="w-8 h-8" />
              <h2 className="text-xl font-bold">Event Registration Confirmed!</h2>
            </div>
            <p className="text-base text-neutral-700">
              Reserved <strong>{attendeeCount}</strong> spot(s) for <strong>{activeEvent.title}</strong> at{" "}
              {activeEvent.location}.
            </p>
            <div className="flex gap-3">
              <Link href="/calendar" className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm">
                View Calendar
              </Link>
              <Link href="/events" className="px-5 py-2.5 rounded-xl border border-primary-500 text-primary-600 font-semibold text-sm">
                Back to Events
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="be-select" className="block text-sm font-semibold text-neutral-900 mb-1">
                Select Event
              </label>
              <select
                id="be-select"
                value={activeEvent?.id || ""}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title} — {ev.location}
                  </option>
                ))}
              </select>
            </div>

            {activeEvent && (
              <div className="p-4 rounded-xl bg-neutral-100 border border-slate-200 space-y-2 text-sm text-neutral-700">
                <p className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-primary-500" />
                  <span>{new Date(activeEvent.startAt).toLocaleString("en-US")}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary-500" />
                  <span>{activeEvent.location}</span>
                </p>
                <p className="flex items-center gap-2 font-semibold text-primary-600">
                  <Users className="w-4 h-4" />
                  <span>Remaining Spots: {spotsLeft} spots left</span>
                </p>
              </div>
            )}

            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="be-name" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Your Name *
                </label>
                <input
                  id="be-name"
                  type="text"
                  required
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="be-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Contact Email *
                </label>
                <input
                  id="be-email"
                  type="email"
                  required
                  value={attendeeEmail}
                  onChange={(e) => setAttendeeEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="be-guests" className="block text-sm font-semibold text-neutral-900 mb-1">
                Number of Attendees
              </label>
              <select
                id="be-guests"
                value={attendeeCount}
                onChange={(e) => setAttendeeCount(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-lg border border-primary-500 bg-white text-base"
              >
                <option value={1}>1 (Myself)</option>
                <option value={2}>2 Attendees</option>
                <option value={3}>3 Attendees</option>
                <option value={4}>4 Attendees</option>
              </select>
            </div>

            <div>
              <label htmlFor="be-accom" className="block text-sm font-semibold text-neutral-900 mb-1">
                Special Accommodations (e.g., dietary restrictions, accessibility needs)
              </label>
              <textarea
                id="be-accom"
                rows={3}
                value={accommodations}
                onChange={(e) => setAccommodations(e.target.value)}
                placeholder="Let us know if you need any accommodations..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || spotsLeft === 0}
              className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
            >
              {submitting ? "Confirming..." : "Confirm Event Registration"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function BookEventPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-700">Loading event registration...</div>}>
      <BookEventContent />
    </Suspense>
  );
}
