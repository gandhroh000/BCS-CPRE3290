import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRoomSlotTaken } from "@/lib/domain";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      purpose?: string;
      referenceType?: "DONATION" | "RENTAL" | "GENERAL";
      referenceId?: string;
      amountCents?: number;
      cardNumber?: string;
      expiry?: string;
      cvv?: string;
      billingZip?: string;
    };

    const digits = (body.cardNumber || "").replace(/\D/g, "");
    const cvvDigits = (body.cvv || "").replace(/\D/g, "");
    const zip = (body.billingZip || "").trim();
    const expiry = (body.expiry || "").trim();

    if (digits.length < 12 || digits.length > 19) {
      return NextResponse.json({ error: "Please enter a valid 12–19 digit card number." }, { status: 400 });
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      return NextResponse.json({ error: "Expiration date must be in MM/YY format." }, { status: 400 });
    }
    if (cvvDigits.length < 3 || cvvDigits.length > 4) {
      return NextResponse.json({ error: "CVV must be 3 or 4 digits." }, { status: 400 });
    }
    if (zip.length < 5) {
      return NextResponse.json({ error: "Please enter a valid billing zip code." }, { status: 400 });
    }

    const amountCents = Math.max(100, Math.round(Number(body.amountCents) || 0));
    const cardLast4 = digits.slice(-4);
    const txCode = `TX${Date.now().toString().slice(-6)}`;
    const receiptNumber = `BCS-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await prisma.$transaction(async (tx) => {
      let feeCents = 0;
      let totalCents = amountCents;
      let purpose = body.purpose?.trim() || "Community Service Payment";

      if (body.referenceType === "DONATION" && body.referenceId) {
        const don = await tx.donation.findUnique({ where: { id: body.referenceId } });
        if (!don) return { error: "Donation record not found.", status: 404 as const };
        totalCents = don.amountCents;
        purpose = `${don.campaign} Donation (${don.frequency === "MONTHLY" ? "Monthly" : "One-time"})`;
        await tx.donation.update({
          where: { id: don.id },
          data: { status: "COMPLETED", receiptNumber },
        });
      } else if (body.referenceType === "RENTAL" && body.referenceId) {
        const booking = await tx.roomBooking.findUnique({ where: { id: body.referenceId } });
        if (!booking) return { error: "Room booking record not found.", status: 404 as const };
        const sameSlot = await tx.roomBooking.findMany({
          where: { roomName: booking.roomName, date: booking.date, timeSlot: booking.timeSlot },
        });
        if (isRoomSlotTaken(sameSlot, booking.roomName, booking.date, booking.timeSlot)) {
          return { error: "Selected room time slot was just confirmed by another booking.", status: 409 as const };
        }
        totalCents = booking.totalCents;
        purpose = `Room Rental: ${booking.roomName} (${booking.date} ${booking.timeSlot})`;
        await tx.roomBooking.update({
          where: { id: booking.id },
          data: { status: "CONFIRMED" },
        });
      } else {
        feeCents = Math.round(amountCents * 0.03);
        totalCents = amountCents + feeCents;
      }

      const transaction = await tx.paymentTransaction.create({
        data: {
          purpose,
          referenceType: body.referenceType || "GENERAL",
          referenceId: body.referenceId || null,
          amountCents,
          feeCents,
          totalCents,
          cardLast4,
          billingZip: zip,
          txCode,
          status: "PAID",
        },
      });

      return { transaction, receiptNumber, status: 201 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json(
      {
        transaction: result.transaction,
        receiptNumber: result.receiptNumber,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Simulated checkout failed." }, { status: 500 });
  }
}
