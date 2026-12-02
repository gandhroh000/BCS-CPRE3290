"use client";

import React, { useEffect, useState } from "react";
import { ShieldAlert, Bus, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";

interface RideManifestRow {
  id: string;
  pickupLocation: string;
  dropoffLocation: string;
  departureTime: string;
  requesterName: string;
  accessibilityNotes: string;
}

interface DriverShiftRow {
  id: string;
  routeId: string;
  driverName: string;
  shiftWindow: string;
  maxCapacity: number;
  availabilityNote: string;
  accepted: boolean;
  route: { routeCode: string; name: string };
}

export default function DriveShuttlePage() {
  const { user, switchRole } = useSession();
  const [requests, setRequests] = useState<RideManifestRow[]>([]);
  const [shifts, setShifts] = useState<DriverShiftRow[]>([]);
  const [shiftWindow, setShiftWindow] = useState("Morning, 8:00 AM - 12:00 PM");
  const [maxCapacity, setMaxCapacity] = useState(12);
  const [availabilityNote, setAvailabilityNote] = useState("Available Mon/Wed/Fri");
  const [statusMsg, setStatusMsg] = useState("");

  async function loadData() {
    const res = await fetch("/api/shuttle");
    if (res.ok) {
      const data = (await res.json()) as {
        requests: RideManifestRow[];
        shifts: DriverShiftRow[];
      };
      setRequests(data.requests);
      setShifts(data.shifts);
      if (data.shifts[0]) {
        setShiftWindow(data.shifts[0].shiftWindow);
        setMaxCapacity(data.shifts[0].maxCapacity);
        setAvailabilityNote(data.shifts[0].availabilityNote);
      }
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const primaryShift = shifts[0];
  const canDrive = user.role === "VOLUNTEER" || user.role === "ADMIN";

  async function handleToggleShift(accepted: boolean) {
    setStatusMsg("");
    const res = await fetch("/api/shuttle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "DRIVER_SHIFT",
        shiftId: primaryShift?.id,
        shiftWindow,
        maxCapacity,
        availabilityNote,
        accepted,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error || "Unable to update shift.");
      return;
    }
    setStatusMsg(accepted ? "Dispatch shift accepted and schedule saved." : "Shift updated to pending.");
    await loadData();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Volunteer Driver Dispatch Dashboard"
        subtitle="Review passenger manifest, set your vehicle capacity and availability, and accept dispatch shifts."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Volunteer", href: "/take-shuttle" },
          { label: "Shuttle Dispatch" },
        ]}
      />

      {!canDrive && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-amber-950 font-medium">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            Switch to the Volunteer Portal role to modify or accept dispatch shifts.
          </div>
          <button
            type="button"
            onClick={() => void switchRole("VOLUNTEER")}
            className="px-4 py-2 rounded-xl bg-primary-500 text-white text-sm font-semibold"
          >
            Switch to Volunteer Role
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Passenger Manifest */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-neutral-900">Assigned Shift Card</h2>
              <p className="text-sm text-neutral-700 mt-0.5">
                <strong>Route:</strong> {primaryShift ? `#${primaryShift.route.routeCode} (${primaryShift.route.name})` : "#101 Community Loop"} ·{" "}
                <strong>Vehicle:</strong> Community Shuttle 3 (ADA Accessible)
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                primaryShift?.accepted ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"
              }`}
            >
              {primaryShift?.accepted ? "Shift Accepted" : "Pending Acceptance"}
            </span>
          </div>

          <h3 className="text-base font-bold text-neutral-900 pt-2">Passenger Manifest</h3>
          <table className="w-full text-left border-collapse min-w-[540px]">
            <thead>
              <tr className="bg-neutral-100 text-sm text-neutral-700 border-b border-slate-200">
                <th className="py-2.5 px-3 font-semibold">Passenger Name</th>
                <th className="py-2.5 px-3 font-semibold">Pickup Time</th>
                <th className="py-2.5 px-3 font-semibold">Location</th>
                <th className="py-2.5 px-3 font-semibold">Accessibility Needs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 px-3 font-semibold text-neutral-900">{r.requesterName}</td>
                  <td className="py-3 px-3 text-neutral-700">{r.departureTime}</td>
                  <td className="py-3 px-3 text-neutral-700">
                    {r.pickupLocation} → {r.dropoffLocation}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-100 text-primary-600 text-xs font-semibold">
                      {r.accessibilityNotes || "None"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Capacity & Shift Controls */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit">
          <div className="flex items-center gap-2 text-primary-600 font-bold text-lg">
            <Bus className="w-5 h-5" />
            Driver Schedule &amp; Capacity
          </div>

          <div>
            <label htmlFor="ds-window" className="block text-sm font-semibold text-neutral-900 mb-1">
              Shift Window
            </label>
            <input
              id="ds-window"
              type="text"
              value={shiftWindow}
              onChange={(e) => setShiftWindow(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
            />
          </div>

          <div>
            <label htmlFor="ds-cap" className="block text-sm font-semibold text-neutral-900 mb-1">
              Max Passenger Capacity
            </label>
            <input
              id="ds-cap"
              type="number"
              min={1}
              max={30}
              value={maxCapacity}
              onChange={(e) => setMaxCapacity(Number(e.target.value))}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
            />
          </div>

          <div>
            <label htmlFor="ds-avail" className="block text-sm font-semibold text-neutral-900 mb-1">
              Proposed Availability
            </label>
            <textarea
              id="ds-avail"
              rows={2}
              value={availabilityNote}
              onChange={(e) => setAvailabilityNote(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 text-base"
            />
          </div>

          <div className="pt-2 space-y-2.5">
            <button
              type="button"
              disabled={!canDrive}
              onClick={() => void handleToggleShift(true)}
              className="w-full py-3 px-4 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
            >
              Accept Dispatch Shift
            </button>
            {primaryShift?.accepted && (
              <button
                type="button"
                disabled={!canDrive}
                onClick={() => void handleToggleShift(false)}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 text-neutral-700 font-semibold text-sm"
              >
                Mark Shift Pending
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
