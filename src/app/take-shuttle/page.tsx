"use client";

import React, { useEffect, useState } from "react";
import { Bus, Clock, MapPin, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface ShuttleRoute {
  id: string;
  routeCode: string;
  name: string;
  description: string;
  operatingHours: string;
  status: string;
  serviceStatus: string;
  capacity: number;
  etaNote: string;
}

export default function TakeShuttlePage() {
  const { user } = useSession();
  const [routes, setRoutes] = useState<ShuttleRoute[]>([]);
  const [routeId, setRouteId] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [dropoffLocation, setDropoffLocation] = useState("");
  const [departureDate, setDepartureDate] = useState("2026-12-12");
  const [departureTime, setDepartureTime] = useState("8:00 AM");
  const [requesterEmail, setRequesterEmail] = useState(user.email);
  const [accessibilityNotes, setAccessibilityNotes] = useState("");
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRequesterEmail(user.email);
  }, [user]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/shuttle");
      if (res.ok) {
        const d = (await res.json()) as { routes: ShuttleRoute[] };
        setRoutes(d.routes);
        if (d.routes[0]) setRouteId(d.routes[0].id);
      }
    })();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/shuttle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "RIDE_REQUEST",
          routeId,
          pickupLocation,
          dropoffLocation,
          departureDate,
          departureTime,
          requesterName: user.name,
          requesterEmail,
          accessibilityNotes,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not schedule shuttle ride.");
        return;
      }
      setConfirmed(true);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shuttle Transit"
        subtitle="View active routes, seat capacities, and delay alerts, or request a community ride."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Assistance", href: "/home-care" },
          { label: "Shuttle Transit" },
        ]}
      />

      {/* Timetable Card */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm overflow-x-auto">
        <h2 className="text-xl font-bold text-neutral-900 mb-4">Scheduled Transit Routes Timetable</h2>
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-neutral-100 text-neutral-700 text-sm border-b border-slate-200">
              <th className="py-3 px-4 font-semibold">Route #</th>
              <th className="py-3 px-4 font-semibold">Description</th>
              <th className="py-3 px-4 font-semibold">Operating Hours</th>
              <th className="py-3 px-4 font-semibold">Capacity</th>
              <th className="py-3 px-4 font-semibold">Status &amp; ETA</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-base">
            {routes.map((rt) => (
              <tr key={rt.id} className="hover:bg-slate-50">
                <td className="py-3.5 px-4 font-bold text-primary-600">{rt.routeCode}</td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-neutral-900">{rt.name}</p>
                  <p className="text-sm text-neutral-700">{rt.description}</p>
                </td>
                <td className="py-3.5 px-4 text-sm text-neutral-700">{rt.operatingHours}</td>
                <td className="py-3.5 px-4 text-sm font-medium">{rt.capacity} seats</td>
                <td className="py-3.5 px-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-900">
                      {rt.status}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        rt.serviceStatus === "Delayed"
                          ? "bg-amber-100 text-amber-950"
                          : "bg-badge-amber/40 text-amber-950"
                      }`}
                    >
                      {rt.serviceStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{rt.etaNote}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Ride Request Form + Service Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-neutral-900 mb-4">Ride Request Form</h2>

          {confirmed ? (
            <div className="space-y-3 py-4">
              <div className="flex items-center gap-2.5 text-emerald-700 font-bold text-lg">
                <CheckCircle2 className="w-7 h-7" />
                Shuttle Ride Scheduled!
              </div>
              <p className="text-base text-neutral-700">
                Pickup from <strong>{pickupLocation}</strong> to <strong>{dropoffLocation}</strong> on{" "}
                <strong>{departureDate}</strong> at <strong>{departureTime}</strong>. Confirmation sent to{" "}
                <strong>{requesterEmail}</strong>.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(false);
                  setPickupLocation("");
                  setDropoffLocation("");
                }}
                className="px-4 py-2 rounded-xl bg-primary-500 text-white text-sm font-semibold"
              >
                Schedule Another Ride
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="ts-route" className="block text-sm font-semibold text-neutral-900 mb-1">
                  Shuttle Route
                </label>
                <select
                  id="ts-route"
                  value={routeId}
                  onChange={(e) => setRouteId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                >
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      Route {r.routeCode} — {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ts-pickup" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Pickup Location *
                  </label>
                  <input
                    id="ts-pickup"
                    type="text"
                    required
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    placeholder="e.g., Oak Street Senior Center"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="ts-dropoff" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Drop-off Destination *
                  </label>
                  <input
                    id="ts-dropoff"
                    type="text"
                    required
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    placeholder="e.g., Regional Medical Center"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ts-date" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Preferred Date *
                  </label>
                  <input
                    id="ts-date"
                    type="date"
                    required
                    value={departureDate}
                    onChange={(e) => setDepartureDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="ts-time" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Preferred Time *
                  </label>
                  <select
                    id="ts-time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                  >
                    <option value="8:00 AM">8:00 AM</option>
                    <option value="10:30 AM">10:30 AM</option>
                    <option value="1:00 PM">1:00 PM</option>
                    <option value="3:30 PM">3:30 PM</option>
                    <option value="6:00 PM">6:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ts-email" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Confirmation Email *
                  </label>
                  <input
                    id="ts-email"
                    type="email"
                    required
                    value={requesterEmail}
                    onChange={(e) => setRequesterEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
                  />
                </div>
                <div>
                  <label htmlFor="ts-access" className="block text-sm font-semibold text-neutral-900 mb-1">
                    Accessibility Needs
                  </label>
                  <select
                    id="ts-access"
                    value={accessibilityNotes}
                    onChange={(e) => setAccessibilityNotes(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
                  >
                    <option value="None">None</option>
                    <option value="Wheelchair Access">Wheelchair Access</option>
                    <option value="Walker User">Walker User</option>
                    <option value="Door-to-Door Escort">Door-to-Door Escort</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
              >
                {submitting ? "Scheduling Ride..." : "Schedule Ride"}
              </button>
            </form>
          )}
        </section>

        <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 text-primary-600 font-bold text-lg">
            <Bus className="w-6 h-6" />
            Service Boundaries
          </div>
          <p className="text-sm text-neutral-700">
            Shuttles serve a 10-mile radius around Best Community Center including senior apartments,
            grocery hubs, public libraries, and Regional Medical Center.
          </p>
          <ul className="space-y-2 text-sm text-neutral-700">
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-500" />
              Oak Street Senior Center
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary-500" />
              Maple Grove Apartments
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-500" />
              Curb-to-curb 10 min pickup window
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
