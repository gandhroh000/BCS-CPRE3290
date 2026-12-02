"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { GraduationCap, Trash2, Users, Calendar, MapPin, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface CommunityClassItem {
  id: string;
  title: string;
  description: string;
  category: string;
  schedule: string;
  location: string;
  capacity: number;
  instructorName: string;
  instructorEmail: string;
  _count: { enrollments: number };
}

export default function ClassesPage() {
  const { user } = useSession();
  const [classes, setClasses] = useState<CommunityClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dayFilter, setDayFilter] = useState("All Days");
  const [sortBy, setSortBy] = useState<"availability" | "title">("availability");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [statusMsg, setStatusMsg] = useState("");

  async function loadClasses() {
    setLoading(true);
    try {
      const res = await fetch("/api/classes");
      if (res.ok) {
        const data = (await res.json()) as { classes: CommunityClassItem[] };
        setClasses(data.classes);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadClasses();
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(classes.map((c) => c.category)))],
    [classes]
  );

  const filtered = useMemo(() => {
    return classes
      .filter((c) => categoryFilter === "All" || c.category === categoryFilter)
      .filter((c) =>
        dayFilter === "All Days"
          ? true
          : c.schedule.toLowerCase().includes(dayFilter.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title);
        return b._count.enrollments - a._count.enrollments;
      });
  }, [classes, categoryFilter, dayFilter, sortBy]);

  async function handleRemoveClass(id: string, title: string) {
    const res = await fetch(`/api/classes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setStatusMsg(`Removed class listing "${title}".`);
      await loadClasses();
    } else {
      const err = (await res.json()) as { error?: string };
      setStatusMsg(err.error || "Unable to remove class.");
    }
  }

  return (
    <div>
      <PageHeader
        title="Available Community Center Classes"
        subtitle="Browse upcoming in-house workshops, enroll below capacity, or volunteer to teach."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community Classes" },
        ]}
        actions={
          <Link
            href="/teach"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm"
          >
            <PlusCircle className="w-4 h-4" />
            Teach / Propose Class
          </Link>
        }
      />

      {statusMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-primary-100/70 border border-primary-500/30 text-primary-600 font-medium text-sm">
          {statusMsg}
        </div>
      )}

      {/* Filter & View Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm font-medium text-neutral-700 flex items-center gap-2">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "availability" | "title")}
              className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-neutral-900"
            >
              <option value="availability">Popularity</option>
              <option value="title">Alphabetical</option>
            </select>
          </label>

          <label className="text-sm font-medium text-neutral-700 flex items-center gap-2">
            <span>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-neutral-900"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>

          <label className="text-sm font-medium text-neutral-700 flex items-center gap-2">
            <span>Schedule:</span>
            <select
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-neutral-900"
            >
              <option value="All Days">All Days</option>
              <option value="Monday">Mondays</option>
              <option value="Tuesday">Tuesdays</option>
              <option value="Wednesday">Wednesdays</option>
              <option value="Thursday">Thursdays</option>
              <option value="Saturday">Saturdays</option>
              <option value="Sunday">Sundays</option>
            </select>
          </label>
        </div>

        <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`px-3.5 py-2 text-sm font-semibold ${
              viewMode === "grid" ? "bg-primary-100 text-primary-600" : "bg-white text-neutral-700"
            }`}
          >
            Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`px-3.5 py-2 text-sm font-semibold border-l border-slate-300 ${
              viewMode === "list" ? "bg-primary-100 text-primary-600" : "bg-white text-neutral-700"
            }`}
          >
            List View
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-neutral-700">
          Loading community classes...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-lg font-semibold text-neutral-900">No classes match your filters.</p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter("All");
              setDayFilter("All Days");
            }}
            className="px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              : "space-y-4"
          }
        >
          {filtered.map((cls) => {
            const seatsLeft = Math.max(0, cls.capacity - cls._count.enrollments);
            const isFull = seatsLeft === 0;
            const canRemove =
              user.role === "ADMIN" ||
              cls.instructorEmail.toLowerCase() === user.email.toLowerCase();

            return (
              <article
                key={cls.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-badge-sage/30 text-emerald-950 text-xs font-semibold">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {cls.category}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        isFull
                          ? "bg-red-100 text-red-800"
                          : "bg-primary-100 text-primary-600"
                      }`}
                    >
                      {isFull ? "Full" : `${seatsLeft} / ${cls.capacity} seats left`}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold text-neutral-900">{cls.title}</h2>
                  <p className="text-sm text-neutral-700 mt-1.5">{cls.description}</p>

                  <dl className="mt-4 space-y-1.5 text-sm text-neutral-700">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary-500 shrink-0" />
                      <dt className="sr-only">Instructor</dt>
                      <dd>
                        <strong>Instructor:</strong> {cls.instructorName}
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-primary-500 shrink-0" />
                      <dt className="sr-only">Schedule</dt>
                      <dd>{cls.schedule}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary-500 shrink-0" />
                      <dt className="sr-only">Location</dt>
                      <dd>{cls.location}</dd>
                    </div>
                  </dl>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {isFull ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-200 text-slate-600 font-semibold text-sm cursor-not-allowed"
                    >
                      Class Full
                    </button>
                  ) : (
                    <Link
                      href={`/take?classId=${cls.id}`}
                      className="block w-full text-center py-2.5 px-4 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-sm transition-colors"
                    >
                      Take Class
                    </Link>
                  )}

                  <div className="flex gap-2">
                    <Link
                      href={`/teach?classId=${cls.id}`}
                      className="flex-1 text-center py-2 px-3 rounded-xl border border-primary-500 text-primary-600 hover:bg-primary-100/50 font-semibold text-sm transition-colors"
                    >
                      Teach / Apply to Instruct
                    </Link>
                    {canRemove && (
                      <button
                        type="button"
                        onClick={() => void handleRemoveClass(cls.id, cls.title)}
                        aria-label={`Remove ${cls.title}`}
                        className="px-3 py-2 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-sm font-semibold inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
