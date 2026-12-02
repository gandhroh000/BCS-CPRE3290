export interface RentalQuoteInput {
  hourlyRateCents: number;
  hours: number;
  equipmentRental: boolean;
  cateringService: boolean;
}

export interface RentalQuoteResult {
  baseCents: number;
  equipmentCents: number;
  cateringCents: number;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export const EQUIPMENT_FEE_CENTS = 7500;
export const CATERING_FEE_CENTS = 15000;

export function calculateRentalQuote(input: RentalQuoteInput): RentalQuoteResult {
  const hours = Math.max(1, Math.round(input.hours));
  const baseCents = Math.max(0, input.hourlyRateCents) * hours;
  const equipmentCents = input.equipmentRental ? EQUIPMENT_FEE_CENTS : 0;
  const cateringCents = input.cateringService ? CATERING_FEE_CENTS : 0;
  const subtotalCents = baseCents + equipmentCents + cateringCents;
  const taxCents = Math.round(subtotalCents * 0.1);
  return {
    baseCents,
    equipmentCents,
    cateringCents,
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
  };
}

export function hasCapacityRemaining(
  currentCount: number,
  maxCapacity: number,
  requestedDelta = 1
): boolean {
  if (requestedDelta <= 0) return false;
  return currentCount + requestedDelta <= maxCapacity;
}

export function isRoomSlotTaken(
  existingBookings: Array<{ roomName: string; date: string; timeSlot: string; status: string }>,
  roomName: string,
  date: string,
  timeSlot: string
): boolean {
  return existingBookings.some(
    (b) =>
      b.roomName === roomName &&
      b.date === date &&
      b.timeSlot === timeSlot &&
      b.status === "CONFIRMED"
  );
}

export function maskAnonymousDonation<
  T extends { isAnonymous: boolean; donorName: string; donorEmail: string }
>(donation: T): T {
  if (!donation.isAnonymous) return donation;
  return {
    ...donation,
    donorName: "Anonymous Donor",
    donorEmail: "hidden@anonymous",
  };
}

export function formatCurrency(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
