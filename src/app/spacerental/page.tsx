"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { useSession } from "@/components/SessionContext";
import { calculateRentalQuote, formatCurrency, isRoomSlotTaken } from "@/lib/domain";

interface ExistingBooking {
  id: string;
  roomName: string;
  date: string;
  timeSlot: string;
  status: string;
}

const TIME_SLOTS = [
  "10:00 AM",
  "12:00 PM",
  "2:30 PM",
  "4:00 PM",
  "5:00 PM",
  "6:00 PM",
  "8:00 PM",
];

export default function SpaceRentalPage() {
  const router = useRouter();
  const { user } = useSession();

  const [roomName, setRoomName] = useState("Community Multipurpose Hall");
  const [rateType, setRateType] = useState<"Resident Rate" | "Standard Rate">("Resident Rate");
  const [date, setDate] = useState("2026-12-18");
  const [timeSlot, setTimeSlot] = useState("4:00 PM");
  const [hours, setHours] = useState(4);
  const [equipmentRental, setEquipmentRental] = useState(true);
  const [cateringService, setCateringService] = useState(true);
  const [requesterEmail, setRequesterEmail] = useState(user.email);
  const [bookings, setBookings] = useState<ExistingBooking[]>([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setRequesterEmail(user.email);
  }, [user]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/rentals");
      if (res.ok) {
        const data = (await res.json()) as { bookings: ExistingBooking[] };
        setBookings(data.bookings);
      }
    })();
  }, []);

  const hourlyRateCents = rateType === "Resident Rate" ? 3000 : 5000;
  const quote = useMemo(
    () =>
      calculateRentalQuote({
        hourlyRateCents,
        hours,
        equipmentRental,
        cateringService,
      }),
    [hourlyRateCents, hours, equipmentRental, cateringService]
  );

  const selectedTaken = isRoomSlotTaken(bookings, roomName, date, timeSlot);

  async function handleProceed() {
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName,
          date,
          timeSlot,
          rateType,
          hourlyRateCents,
          hours,
          equipmentRental,
          cateringService,
          requesterName: user.name,
          requesterEmail,
        }),
      });
      const data = (await res.json()) as { error?: string; booking?: { id: string } };
      if (!res.ok || !data.booking) {
        setError(data.error || "Unable to reserve selected slot.");
        return;
      }
      router.push(`/payment?type=RENTAL&refId=${data.booking.id}&amount=${quote.totalCents}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={`Room Booking: ${roomName}`}
        subtitle="Reserve facility rooms, equipment, and catering. Confirmed slots lock automatically to prevent double-booking."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Facility Rentals", href: "/spacerental" },
          { label: "Room Booking" },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="sr-room" className="block text-sm font-semibold text-neutral-900 mb-1.5">
              Select Facility Room
            </label>
            <select
              id="sr-room"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
            >
              <option value="Community Multipurpose Hall">Community Multipurpose Hall</option>
              <option value="Library Conference Room">Library Conference Room</option>
              <option value="Central Park Gazebo">Central Park Gazebo</option>
            </select>
          </div>

          <div>
            <p className="text-sm font-semibold text-neutral-900 mb-2">Select Hourly Rate:</p>
            <div className="space-y-2">
              {[
                { label: "Standard Rate: $50/hr", val: "Standard Rate" as const },
                { label: "Resident Rate: $30/hr", val: "Resident Rate" as const },
              ].map((opt) => (
                <label
                  key={opt.val}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-neutral-100 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="rateType"
                    checked={rateType === opt.val}
                    onChange={() => setRateType(opt.val)}
                    className="w-4 h-4 text-primary-500"
                  />
                  <span className="font-medium text-neutral-900">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="sr-date" className="block text-sm font-semibold text-neutral-900 mb-1.5">
                Select Date:
              </label>
              <input
                id="sr-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
              />
              <label htmlFor="sr-hours" className="block text-sm font-semibold text-neutral-900 mt-4 mb-1.5">
                Duration (Hours):
              </label>
              <select
                id="sr-hours"
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 bg-white text-base"
              >
                {[2, 4, 6, 8].map((h) => (
                  <option key={h} value={h}>
                    {h} hours
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-semibold text-neutral-900 mb-2">Select Time Slot:</p>
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const taken = isRoomSlotTaken(bookings, roomName, date, slot);
                  const active = timeSlot === slot && !taken;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={taken}
                      onClick={() => setTimeSlot(slot)}
                      className={`py-2 px-3 rounded-lg text-sm font-semibold border flex items-center justify-center gap-1.5 ${
                        taken
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through"
                          : active
                          ? "bg-primary-100 border-primary-500 text-primary-600"
                          : "bg-white border-slate-300 text-neutral-700 hover:bg-slate-50"
                      }`}
                    >
                      {taken && <Lock className="w-3.5 h-3.5" />}
                      {slot}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Booked slots (e.g., Dec 18 at 10:00 AM) are locked to prevent double-booking.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <p className="text-sm font-semibold text-neutral-900">Add-on Options</p>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={equipmentRental}
                onChange={(e) => setEquipmentRental(e.target.checked)}
                className="w-5 h-5 rounded text-primary-500"
              />
              <span className="text-base text-neutral-900">
                Equipment Rental (Projector, Sound System, Chairs) — <strong>+$75.00</strong>
              </span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={cateringService}
                onChange={(e) => setCateringService(e.target.checked)}
                className="w-5 h-5 rounded text-primary-500"
              />
              <span className="text-base text-neutral-900">
                Catering Service (Coffee &amp; Meal Setup) — <strong>+$150.00</strong>
              </span>
            </label>
          </div>

          <div>
            <label htmlFor="sr-email" className="block text-sm font-semibold text-neutral-900 mb-1">
              Confirmation Email *
            </label>
            <input
              id="sr-email"
              type="email"
              required
              value={requesterEmail}
              onChange={(e) => setRequesterEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-base"
            />
          </div>
        </div>

        {/* Itemized Pricing Summary */}
        <aside className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-fit space-y-4">
          <h2 className="text-xl font-bold text-neutral-900">Itemized Pricing Summary</h2>
          <dl className="space-y-2.5 text-base text-neutral-700 border-b border-slate-200 pb-4">
            <div className="flex justify-between">
              <dt>
                Base Cost ({hours} hrs @ {formatCurrency(hourlyRateCents)}/hr)
              </dt>
              <dd className="font-semibold text-neutral-900">{formatCurrency(quote.baseCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Equipment Rental</dt>
              <dd className="font-semibold text-neutral-900">{formatCurrency(quote.equipmentCents)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Catering Service</dt>
              <dd className="font-semibold text-neutral-900">{formatCurrency(quote.cateringCents)}</dd>
            </div>
          </dl>

          <dl className="space-y-2 text-base">
            <div className="flex justify-between text-neutral-700">
              <dt>Subtotal</dt>
              <dd>{formatCurrency(quote.subtotalCents)}</dd>
            </div>
            <div className="flex justify-between text-neutral-700">
              <dt>Tax (10%)</dt>
              <dd>{formatCurrency(quote.taxCents)}</dd>
            </div>
            <div className="flex justify-between text-xl font-bold text-neutral-900 pt-2 border-t border-slate-200">
              <dt>Total Cost</dt>
              <dd>{formatCurrency(quote.totalCents)}</dd>
            </div>
          </dl>

          <p className="text-xs text-slate-600 flex items-center gap-1.5">
            <Check className="w-4 h-4 text-emerald-700 shrink-0" />
            Booking is confirmed only after simulated payment succeeds (SRS §5.3).
          </p>

          <button
            type="button"
            disabled={submitting || selectedTaken}
            onClick={() => void handleProceed()}
            className="w-full py-3 px-5 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base disabled:opacity-50"
          >
            {selectedTaken
              ? "Slot Already Booked"
              : submitting
              ? "Creating Reservation..."
              : "Proceed to Payment"}
          </button>
        </aside>
      </div>
    </div>
  );
}
