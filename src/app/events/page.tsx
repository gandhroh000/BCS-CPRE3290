"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Plus, Users } from "lucide-react";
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

export default function EventsPage() {
  const { user } = useSession();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/events");
        if (res.ok) {
          const data = (await res.json()) as { events: EventItem[] };
          setEvents(data.events);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const categories = ["All", ...Array.from(new Set(events.map((e) => e.category)))];
  const filtered = events.filter(
    (e) => categoryFilter === "All" || e.category === categoryFilter
  );

  function badgeColor(cat: string) {
    if (cat.toLowerCase().includes("sport")) return "bg-badge-sage/30 text-emerald-950";
    if (cat.toLowerCase().includes("festival")) return "bg-purple-100 text-purple-900";
    if (cat.toLowerCase().includes("food")) return "bg-badge-emerald/20 text-teal-950";
    return "bg-primary-100 text-primary-600";
  }

  return (
    <div>
      <PageHeader
        title="Community Events"
        subtitle="Browse upcoming community gatherings, tournaments, and volunteer distribution days."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community Events" },
        ]}
        actions={
          <>
            <Link
              href="/calendar"
              className="px-4 py-2.5 rounded-xl border border-primary-500 text-primary-600 hover:bg-primary-100/50 font-semibold text-sm"
            >
              View Calendar
            </Link>
            {user.role === "ADMIN" && (
              <Link
                href="/make-event"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-sm"
              >
                <Plus className="w-4 h-4" />
                Make Event
              </Link>
            )}
          </>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3.5 py-2 rounded-full text-sm font-semibold border transition-colors ${
              categoryFilter === cat
                ? "bg-primary-500 text-white border-primary-500"
                : "bg-white text-neutral-700 border-slate-300 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-neutral-700">
          Loading community events...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const start = new Date(ev.startAt);
            const end = new Date(ev.endAt);
            const spotsLeft = Math.max(0, ev.maxCapacity - ev.bookedSpots);
            return (
              <article
                key={ev.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${badgeColor(ev.category)}`}>
                      {ev.category}
                    </span>
                    <span className="text-xs font-semibold text-neutral-700 inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-primary-500" />
                      {spotsLeft} spots left
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-neutral-900">{ev.title}</h2>
                  <p className="text-sm text-neutral-700 mt-2">{ev.description}</p>

                  <div className="mt-4 space-y-1.5 text-sm text-neutral-700">
                    <p className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-primary-500 shrink-0" />
                      <span>
                        <strong>Date:</strong>{" "}
                        {start.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                        , {start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} -{" "}
                        {end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                      <span>
                        <strong>Location:</strong> {ev.location}
                      </span>
                    </p>
                  </div>
                </div>

                <Link
                  href={`/book-event?eventId=${ev.id}`}
                  className="block w-full text-center py-2.5 px-4 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-sm transition-colors"
                >
                  Book Event / Attend
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
