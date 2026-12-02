"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, GraduationCap, Bus, Building2, Plus } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface EventRow {
  id: string;
  title: string;
  category: string;
  startAt: string;
  location: string;
}

interface ClassRow {
  id: string;
  title: string;
  category: string;
  schedule: string;
  location: string;
}

interface BookingRow {
  id: string;
  roomName: string;
  date: string;
  timeSlot: string;
  status: string;
}

export default function CalendarPage() {
  const { user } = useSession();
  const [view, setView] = useState<"month" | "week">("month");
  const [filter, setFilter] = useState<"ALL" | "EVENT" | "CLASS" | "RENTAL">("ALL");
  const [events, setEvents] = useState<EventRow[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const [evRes, clsRes, rntRes] = await Promise.all([
          fetch("/api/events"),
          fetch("/api/classes"),
          fetch("/api/rentals"),
        ]);
        if (evRes.ok) {
          const d = (await evRes.json()) as { events: EventRow[] };
          setEvents(d.events);
        }
        if (clsRes.ok) {
          const d = (await clsRes.json()) as { classes: ClassRow[] };
          setClasses(d.classes);
        }
        if (rntRes.ok) {
          const d = (await rntRes.json()) as { bookings: BookingRow[] };
          setBookings(d.bookings.filter((b) => b.status === "CONFIRMED"));
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const showEvents = filter === "ALL" || filter === "EVENT";
  const showClasses = filter === "ALL" || filter === "CLASS";
  const showRentals = filter === "ALL" || filter === "RENTAL";

  return (
    <div>
      <PageHeader
        title="Community Calendar"
        subtitle="Unified schedule for public events, in-house classes, shuttle departures, and facility bookings."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community Calendar" },
        ]}
        actions={
          <>
            <div className="inline-flex rounded-xl border border-slate-300 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setView("month")}
                className={`px-3.5 py-2 text-sm font-semibold ${
                  view === "month" ? "bg-primary-100 text-primary-600" : "text-neutral-700"
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setView("week")}
                className={`px-3.5 py-2 text-sm font-semibold border-l border-slate-300 ${
                  view === "week" ? "bg-primary-100 text-primary-600" : "text-neutral-700"
                }`}
              >
                Week
              </button>
            </div>
            {user.role === "ADMIN" && (
              <Link
                href="/make-event"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-sm"
              >
                <Plus className="w-4 h-4" />
                Make Event
              </Link>
            )}
            <Link
              href="/book-event"
              className="px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm"
            >
              Book Event
            </Link>
          </>
        }
      />

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: "ALL", label: "All Schedule Items" },
          { key: "EVENT", label: "Events & Food Bank" },
          { key: "CLASS", label: "Classes" },
          { key: "RENTAL", label: "Confirmed Room Rentals" },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key as typeof filter)}
            className={`px-3.5 py-2 rounded-full text-sm font-semibold border ${
              filter === f.key
                ? "bg-primary-500 text-white border-primary-500"
                : "bg-white text-neutral-700 border-slate-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-neutral-700">
          Loading community schedule...
        </div>
      ) : (
        <div className="space-y-6">
          <p className="text-sm font-semibold text-slate-600">
            Showing {view === "month" ? "December 2026 Monthly Overview" : "This Week's Schedule"}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {showEvents &&
              events.map((ev) => {
                const dt = new Date(ev.startAt);
                const isFood = ev.category.toLowerCase().includes("food");
                return (
                  <div
                    key={ev.id}
                    className={`rounded-2xl border p-5 bg-white shadow-sm ${
                      isFood ? "border-l-4 border-l-badge-emerald" : "border-l-4 border-l-primary-500"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span
                        className={`px-2.5 py-1 rounded-full ${
                          isFood ? "bg-badge-emerald/20 text-teal-950" : "bg-primary-100 text-primary-600"
                        }`}
                      >
                        {ev.category}
                      </span>
                      <span className="text-slate-600">
                        {dt.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                      <CalendarDays className="w-5 h-5 text-primary-500 shrink-0" />
                      {ev.title}
                    </h2>
                    <p className="text-sm text-neutral-700 mt-1">
                      {dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {ev.location}
                    </p>
                    <Link
                      href={`/book-event?eventId=${ev.id}`}
                      className="mt-3 inline-block text-sm font-semibold text-primary-500 hover:underline"
                    >
                      Register / RSVP →
                    </Link>
                  </div>
                );
              })}

            {showClasses &&
              classes.map((cls) => (
                <div
                  key={cls.id}
                  className="rounded-2xl border border-slate-200 border-l-4 border-l-badge-sage p-5 bg-white shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-badge-sage/30 text-emerald-950">
                      Class · {cls.category}
                    </span>
                    <span className="text-slate-600">Weekly</span>
                  </div>
                  <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-emerald-700 shrink-0" />
                    {cls.title}
                  </h2>
                  <p className="text-sm text-neutral-700 mt-1">
                    {cls.schedule} · {cls.location}
                  </p>
                  <Link
                    href={`/take?classId=${cls.id}`}
                    className="mt-3 inline-block text-sm font-semibold text-primary-500 hover:underline"
                  >
                    Enroll in Class →
                  </Link>
                </div>
              ))}

            {showRentals &&
              bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="rounded-2xl border border-slate-200 border-l-4 border-l-badge-amber p-5 bg-white shadow-sm"
                >
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span className="px-2.5 py-1 rounded-full bg-badge-amber/40 text-amber-950">
                      Facility Reservation
                    </span>
                    <span className="text-slate-600">{bk.date}</span>
                  </div>
                  <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-amber-700 shrink-0" />
                    {bk.roomName}
                  </h2>
                  <p className="text-sm text-neutral-700 mt-1">
                    Reserved at {bk.timeSlot} ({bk.status})
                  </p>
                </div>
              ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Bus className="w-6 h-6 text-primary-500" />
              <div>
                <p className="font-bold text-neutral-900">Need transportation to an event or class?</p>
                <p className="text-sm text-neutral-700">
                  Community Shuttles 101–103 operate daily starting at 7:00 AM.
                </p>
              </div>
            </div>
            <Link
              href="/take-shuttle"
              className="px-4 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
            >
              Schedule Shuttle Ride
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
