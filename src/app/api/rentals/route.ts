import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateRentalQuote, isRoomSlotTaken } from "@/lib/domain";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const bookings = await prisma.roomBooking.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      roomName?: string;
      date?: string;
      timeSlot?: string;
      rateType?: string;
      hourlyRateCents?: number;
      hours?: number;
      equipmentRental?: boolean;
      cateringService?: boolean;
      requesterName?: string;
      requesterEmail?: string;
    };

    const roomName = body.roomName?.trim() || "Community Multipurpose Hall";
    const date = body.date?.trim();
    const timeSlot = body.timeSlot?.trim();
    const requesterEmail = body.requesterEmail?.trim();
    if (!date || !timeSlot || !requesterEmail || !requesterEmail.includes("@")) {
      return NextResponse.json(
        { error: "Date, time slot, and a valid contact email are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.roomBooking.findMany({
      where: { roomName, date, timeSlot },
    });
    if (isRoomSlotTaken(existing, roomName, date, timeSlot)) {
      return NextResponse.json(
        { error: `${roomName} is already booked on ${date} at ${timeSlot}. Please pick another slot.` },
        { status: 409 }
      );
    }

    const hourlyRateCents = Math.max(1000, Number(body.hourlyRateCents) || 3000);
    const hours = Math.max(1, Number(body.hours) || 4);
    const quote = calculateRentalQuote({
      hourlyRateCents,
      hours,
      equipmentRental: Boolean(body.equipmentRental),
      cateringService: Boolean(body.cateringService),
    });

    const booking = await prisma.roomBooking.create({
      data: {
        roomName,
        date,
        timeSlot,
        rateType: body.rateType?.trim() || "Resident Rate",
        hourlyRateCents,
        hours,
        equipmentRental: Boolean(body.equipmentRental),
        cateringService: Boolean(body.cateringService),
        totalCents: quote.totalCents,
        status: "PENDING_PAYMENT",
        requesterName: body.requesterName?.trim() || requesterEmail.split("@")[0],
        requesterEmail,
      },
    });

    return NextResponse.json({ booking, quote }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create room reservation." }, { status: 500 });
  }
}
