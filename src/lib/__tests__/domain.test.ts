import { describe, it, expect } from "vitest";
import {
  calculateRentalQuote,
  hasCapacityRemaining,
  isRoomSlotTaken,
  maskAnonymousDonation,
} from "../domain";
import { parseSessionCookie } from "../auth-shared";

describe("Best Community Service domain rules (SRS §4 & §5.3)", () => {
  it("calculates itemized room rental quote with equipment, catering, and 10% tax", () => {
    const quote = calculateRentalQuote({
      hourlyRateCents: 3000,
      hours: 4,
      equipmentRental: true,
      cateringService: true,
    });
    expect(quote.baseCents).toBe(12000);
    expect(quote.equipmentCents).toBe(7500);
    expect(quote.cateringCents).toBe(15000);
    expect(quote.subtotalCents).toBe(34500);
    expect(quote.taxCents).toBe(3450);
    expect(quote.totalCents).toBe(37950);
  });

  it("prevents room double-booking only when a confirmed booking exists for that slot", () => {
    const bookings = [
      {
        roomName: "Community Multipurpose Hall",
        date: "2026-12-18",
        timeSlot: "10:00 AM",
        status: "CONFIRMED",
      },
      {
        roomName: "Community Multipurpose Hall",
        date: "2026-12-18",
        timeSlot: "4:00 PM",
        status: "PENDING_PAYMENT",
      },
    ];
    expect(
      isRoomSlotTaken(bookings, "Community Multipurpose Hall", "2026-12-18", "10:00 AM")
    ).toBe(true);
    expect(
      isRoomSlotTaken(bookings, "Community Multipurpose Hall", "2026-12-18", "4:00 PM")
    ).toBe(false);
  });

  it("enforces class and event capacity limits", () => {
    expect(hasCapacityRemaining(19, 20, 1)).toBe(true);
    expect(hasCapacityRemaining(20, 20, 1)).toBe(false);
    expect(hasCapacityRemaining(48, 50, 3)).toBe(false);
    expect(hasCapacityRemaining(47, 50, 3)).toBe(true);
  });

  it("masks anonymous donor identity even for admin ledger views", () => {
    const masked = maskAnonymousDonation({
      isAnonymous: true,
      donorName: "Michael Brown",
      donorEmail: "m.brown@example.com",
    });
    expect(masked.donorName).toBe("Anonymous Donor");
    expect(masked.donorEmail).toBe("hidden@anonymous");

    const publicDonor = maskAnonymousDonation({
      isAnonymous: false,
      donorName: "John Smith",
      donorEmail: "john@example.com",
    });
    expect(publicDonor.donorName).toBe("John Smith");
  });

  it("parses session cookie safely and falls back to Resident on invalid values", () => {
    expect(parseSessionCookie(undefined).role).toBe("RESIDENT");
    expect(parseSessionCookie("not-json").role).toBe("RESIDENT");
    const admin = parseSessionCookie(
      encodeURIComponent(JSON.stringify({ name: "Sarah", email: "admin@bcs.org", role: "ADMIN" }))
    );
    expect(admin.role).toBe("ADMIN");
    expect(admin.email).toBe("admin@bcs.org");
  });
});
