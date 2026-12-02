import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasCapacityRemaining } from "@/lib/domain";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const body = (await req.json()) as {
      attendeeName?: string;
      attendeeEmail?: string;
      attendeeCount?: number;
      accommodations?: string;
    };
    const name = body.attendeeName?.trim();
    const email = body.attendeeEmail?.trim();
    const count = Math.max(1, Number(body.attendeeCount) || 1);

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Attendee name and valid email address are required." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const ev = await tx.communityEvent.findUnique({
        where: { id },
        include: { registrations: { select: { attendeeCount: true } } },
      });
      if (!ev) return { error: "Event not found.", status: 404 as const };

      const used = ev.registrations.reduce((s, r) => s + r.attendeeCount, 0);
      if (!hasCapacityRemaining(used, ev.maxCapacity, count)) {
        return {
          error: `Only ${Math.max(0, ev.maxCapacity - used)} spot(s) remaining for this event.`,
          status: 409 as const,
        };
      }

      const registration = await tx.eventRegistration.create({
        data: {
          eventId: id,
          attendeeName: name,
          attendeeEmail: email,
          attendeeCount: count,
          accommodations: body.accommodations?.trim() || "",
        },
      });
      return { registration, status: 201 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ registration: result.registration }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to book event." }, { status: 500 });
  }
}
