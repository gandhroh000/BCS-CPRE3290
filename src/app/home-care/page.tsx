"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { HeartHandshake, Star, Bus, CalendarDays, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface CareRequest {
  id: string;
  serviceType: string;
  date: string;
  timeSlot: string;
  address: string;
  notes: string;
  requesterName: string;
  requesterEmail: string;
  status: string;
  assignedVolunteerName: string | null;
}

export default function HomeCarePage() {
  const { user } = useSession();
  const [requests, setRequests] = useState<CareRequest[]>([]);
  const [serviceType, setServiceType] = useState("Elderly Check-in");
  const [date, setDate] = useState("2026-12-15");
  const [timeSlot, setTimeSlot] = useState("9:00 AM - 10:30 AM");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [requesterEmail, setRequesterEmail] = useState(user.email);
  const [apptMsg, setApptMsg] = useState("");
  const [apptErr, setApptErr] = useState("");

  const [rating, setRating] = useState(4);
  const [comments, setComments] = useState("");
  const [fbMsg, setFbMsg] = useState("");

  useEffect(() => {
    setRequesterEmail(user.email);
  }, [user]);

  async function loadData() {
    const res = await fetch("/api/home-care");
    if (res.ok) {
      const data = (await res.json()) as { requests: CareRequest[] };
      setRequests(data.requests);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleBookAppt(e: React.FormEvent) {
    e.preventDefault();
    setApptErr("");
    setApptMsg("");
    const res = await fetch("/api/home-care", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "REQUEST",
        serviceType,
        date,
        timeSlot,
        address,
        notes,
        requesterName: user.name,
        requesterEmail,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setApptErr(data.error || "Unable to book home care visit.");
      return;
    }
    setApptMsg("Home care request submitted! A volunteer can now accept your ticket.");
    setAddress("");
    setNotes("");
    await loadData();
  }

  async function handleFeedback(e: React.FormEvent) {
    e.preventDefault();
    setFbMsg("");
    const res = await fetch("/api/home-care", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "FEEDBACK",
        rating,
        comments,
        authorName: user.name,
      }),
    });
    if (res.ok) {
      setFbMsg("Thank you! Your feedback has been recorded.");
      setComments("");
    }
  }

  async function handleAcceptTicket(id: string) {
    const res = await fetch("/api/home-care", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "ACCEPTED" }),
    });
    if (res.ok) {
      await loadData();
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Home Care Services"
        subtitle="Request elderly check-ins or handicap assistance, or manage volunteer home-care tickets."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Assistance", href: "/home-care" },
          { label: "Home Care" },
        ]}
      />

      {/* Top Two Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#C85334] text-white p-4 flex items-center gap-3">
            <HeartHandshake className="w-7 h-7" />
            <h2 className="text-xl font-bold">Elderly Check-in</h2>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-base text-neutral-700">
              Scheduled daily or weekly well-being visits, safety check-ins, and social calls for seniors.
            </p>
            <div className="flex items-center justify-between pt-2">
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-semibold">
                Available
              </span>
              <button
                type="button"
                onClick={() => setServiceType("Elderly Check-in")}
                className="px-4 py-2 rounded-xl bg-[#C85334] text-white text-sm font-semibold"
              >
                Select Check-in
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="bg-[#C85334] text-white p-4 flex items-center gap-3">
            <HeartHandshake className="w-7 h-7" />
            <h2 className="text-xl font-bold">Handicap Assistance</h2>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-base text-neutral-700">
              In-home mobility support, grocery carry-in, and daily accessibility tasks with trained volunteers.
            </p>
            <div className="flex items-center justify-between pt-2">
              <span className="px-3 py-1 rounded-full bg-badge-amber/40 text-amber-950 text-xs font-semibold">
                Limited Availability
              </span>
              <button
                type="button"
                onClick={() => setServiceType("Handicap Assistance")}
                className="px-4 py-2 rounded-xl bg-[#C85334] text-white text-sm font-semibold"
              >
                Select Assistance
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cross-Module Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/take-shuttle"
          className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-base"
        >
          <Bus className="w-5 h-5" />
          Schedule Shuttle Transportation for Care Visit
        </Link>
        <Link
          href="/calendar"
          className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-base"
        >
          <CalendarDays className="w-5 h-5" />
          View Care Schedule Calendar
        </Link>
      </div>

      {/* Appointment Form + Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-neutral-900">Schedule Home Care Appointment</h2>

          {apptMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              {apptMsg}
            </div>
          )}
          {apptErr && (
            <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
              {apptErr}
            </div>
          )}

          <form onSubmit={handleBookAppt} className="space-y-4">
            <div>
              <label htmlFor="hc-type" className="block text-sm font-semibold text-neutral-900 mb-1">
                Service Type
              </label>
              <select
                id="hc-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
              >
                <option value="Elderly Check-in">Elderly Check-in</option>
                <option value="Handicap Assistance">Handicap Assistance</option>
                <option value="General Support">General Support</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="hc-date" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Preferred Date *
                </label>
                <input
                  id="hc-date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="hc-time" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Time Slot *
                </label>
                <select
                  id="hc-time"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                >
                  <option value="9:00 AM - 10:30 AM">9:00 AM - 10:30 AM</option>
                  <option value="1:00 PM - 2:30 PM">1:00 PM - 2:30 PM</option>
                  <option value="3:30 PM - 5:00 PM">3:30 PM - 5:00 PM</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="hc-addr" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Home Address / Location *
                </label>
                <input
                  id="hc-addr"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="412 Oak Street, Apt 3B"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
              <div>
                <label htmlFor="hc-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Contact Email *
                </label>
                <input
                  id="hc-email"
                  type="email"
                  required
                  value={requesterEmail}
                  onChange={(e) => setRequesterEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                />
              </div>
            </div>

            <div>
              <label htmlFor="hc-notes" className="block text-sm font-semibold text-neutral-900 mb-1">
                Notes
              </label>
              <textarea
                id="hc-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Share entry instructions, mobility notes, or preferences..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-base"
            >
              Book Appointment
            </button>
          </form>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
          <h2 className="text-xl font-bold text-neutral-900">Your Feedback Matters</h2>
          {fbMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium">
              {fbMsg}
            </div>
          )}
          <form onSubmit={handleFeedback} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-neutral-900 mb-2">Rating</p>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`Rate ${n} stars`}
                    onClick={() => setRating(n)}
                    className="p-1"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        n <= rating ? "fill-amber-400 text-amber-500" : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="hc-comments" className="block text-sm font-semibold text-neutral-900 mb-1">
                Comments
              </label>
              <textarea
                id="hc-comments"
                rows={4}
                required
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Tell us about your recent home care experience..."
                className="w-full p-3.5 rounded-lg border border-slate-300 text-base"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base"
            >
              Submit Feedback
            </button>
          </form>
        </section>
      </div>

      {/* SRS 4.3 REQ-2 Volunteer Ticket System */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-neutral-900">Volunteer Home Care Ticket Queue</h2>
            <p className="text-sm text-neutral-700">
              Volunteers and staff can accept open home care requests and view requester contact details (SRS §4.3 REQ-2).
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-primary-100 text-primary-600">
            Active Role: {user.role}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((reqItem) => (
            <div key={reqItem.id} className="p-4 rounded-xl border border-slate-200 bg-neutral-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900">{reqItem.serviceType}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    reqItem.status === "OPEN"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900"
                  }`}
                >
                  {reqItem.status}
                </span>
              </div>
              <p className="text-sm text-neutral-700">
                {reqItem.date} · {reqItem.timeSlot} — <strong>{reqItem.address}</strong>
              </p>
              {reqItem.notes && <p className="text-sm text-slate-600">{reqItem.notes}</p>}
              <p className="text-xs text-slate-600">
                Requester: {reqItem.requesterName} ({reqItem.requesterEmail})
              </p>
              {reqItem.status === "OPEN" ? (
                user.role === "VOLUNTEER" || user.role === "ADMIN" ? (
                  <button
                    type="button"
                    onClick={() => void handleAcceptTicket(reqItem.id)}
                    className="mt-2 px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-semibold"
                  >
                    Accept Care Request
                  </button>
                ) : (
                  <p className="text-xs font-medium text-primary-600">
                    Switch to Volunteer or Admin role in the header to accept tickets.
                  </p>
                )
              ) : (
                <p className="text-xs font-semibold text-emerald-800">
                  Assigned to: {reqItem.assignedVolunteerName}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
