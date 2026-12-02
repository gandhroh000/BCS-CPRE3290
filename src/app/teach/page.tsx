"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface ClassChoice {
  id: string;
  title: string;
  category: string;
  schedule: string;
  capacity: number;
}

function TeachContent() {
  const params = useSearchParams();
  const initialClassId = params.get("classId") || "NEW";
  const { user } = useSession();

  const [existingClasses, setExistingClasses] = useState<ClassChoice[]>([]);
  const [selectedClassId, setSelectedClassId] = useState(initialClassId);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Arts & Crafts");
  const [description, setDescription] = useState("");
  const [schedule, setSchedule] = useState("");
  const [capacity, setCapacity] = useState(20);
  const [equipment, setEquipment] = useState("");
  const [qualifications, setQualifications] = useState("");
  const [instructorName, setInstructorName] = useState(user.name);
  const [instructorEmail, setInstructorEmail] = useState(user.email);
  const [error, setError] = useState("");
  const [savedTitle, setSavedTitle] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setInstructorName(user.name);
    setInstructorEmail(user.email);
  }, [user]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/classes");
      if (res.ok) {
        const data = (await res.json()) as { classes: ClassChoice[] };
        setExistingClasses(data.classes);
      }
    })();
  }, []);

  const isNew = selectedClassId === "NEW";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          existingClassId: selectedClassId,
          title,
          category,
          description,
          schedule,
          capacity,
          equipment,
          qualifications,
          instructorName,
          instructorEmail,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        communityClass?: { title: string };
      };
      if (!res.ok) {
        setError(data.error || "Unable to submit teaching proposal.");
        return;
      }
      setSavedTitle(data.communityClass?.title || title || "Selected Class");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Instructor Application Form"
        subtitle="Volunteer to teach an existing offering or propose a brand-new community class."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Community Classes", href: "/classes" },
          { label: "Instructor Application (Teach Class)" },
        ]}
        backHref="/classes"
        backLabel="Back to Classes"
      />

      <div className="max-w-3xl bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {savedTitle ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="w-8 h-8" />
              <h2 className="text-xl font-bold">Teaching Proposal Submitted</h2>
            </div>
            <p className="text-base text-neutral-700">
              <strong>{savedTitle}</strong> has been published to the Community Classes catalog. Organizers can follow up at <strong>{instructorEmail}</strong>.
            </p>
            <div className="flex gap-3">
              <Link
                href="/classes"
                className="px-5 py-2.5 rounded-xl bg-primary-500 text-white font-semibold text-sm"
              >
                View Updated Classes
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSavedTitle("");
                  setTitle("");
                  setDescription("");
                  setSchedule("");
                }}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-neutral-900 font-semibold text-sm"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="teach-select" className="block text-sm font-semibold text-neutral-900 mb-1">
                Select Class to Teach
              </label>
              <select
                id="teach-select"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-primary-500 bg-white text-base text-neutral-900"
              >
                <option value="NEW">Teach a New Class</option>
                {existingClasses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.schedule})
                  </option>
                ))}
              </select>
            </div>

            {isNew && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="teach-title" className="block text-sm font-semibold text-neutral-900 mb-1">
                      Proposed Class Title *
                    </label>
                    <input
                      id="teach-title"
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g., Community Watercolor Painting"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                    />
                  </div>
                  <div>
                    <label htmlFor="teach-category" className="block text-sm font-semibold text-neutral-900 mb-1">
                      Category
                    </label>
                    <select
                      id="teach-category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                    >
                      <option value="Arts & Crafts">Arts &amp; Crafts</option>
                      <option value="Technology Skills">Technology Skills</option>
                      <option value="Health & Fitness">Health &amp; Fitness</option>
                      <option value="Personal Development">Personal Development</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="teach-desc" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Class Description (Learning Objectives, Target Audience, etc.) *
                  </label>
                  <textarea
                    id="teach-desc"
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe what participants will learn..."
                    className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="teach-days" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Preferred Days/Times *
                </label>
                <input
                  id="teach-days"
                  type="text"
                  required={isNew}
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="e.g., Thursdays, 2:00 PM - 3:30 PM"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>

              <div>
                <label htmlFor="teach-cap" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Class Capacity
                </label>
                <input
                  id="teach-cap"
                  type="number"
                  min={1}
                  max={100}
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="teach-equip" className="block text-sm font-semibold text-neutral-900 mb-1">
                Required Room Equipment (Projector, Whiteboard, Mats, etc.)
              </label>
              <input
                id="teach-equip"
                type="text"
                value={equipment}
                onChange={(e) => setEquipment(e.target.value)}
                placeholder="Whiteboard, projector, tables..."
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>

            <div>
              <label htmlFor="teach-qual" className="block text-sm font-semibold text-neutral-900 mb-1">
                Instructor Qualifications (Experience, Certifications)
              </label>
              <input
                id="teach-qual"
                type="text"
                value={qualifications}
                onChange={(e) => setQualifications(e.target.value)}
                placeholder="Share your teaching or community background..."
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="teach-name" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Instructor Name *
                </label>
                <input
                  id="teach-name"
                  type="text"
                  required
                  value={instructorName}
                  onChange={(e) => setInstructorName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="teach-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Contact Email (for community organizers) *
                </label>
                <input
                  id="teach-email"
                  type="email"
                  required
                  value={instructorEmail}
                  onChange={(e) => setInstructorEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
            >
              {submitting ? "Submitting Proposal..." : "Submit Teaching Proposal"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function TeachPage() {
  return (
    <Suspense fallback={<div className="p-8 text-neutral-700">Loading instructor form...</div>}>
      <TeachContent />
    </Suspense>
  );
}
