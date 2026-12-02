import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const events = await prisma.communityEvent.findMany({
    include: { registrations: { select: { attendeeCount: true } } },
    orderBy: { startAt: "asc" },
  });
  const formatted = events.map((ev) => ({
    ...ev,
    bookedSpots: ev.registrations.reduce((sum, r) => sum + r.attendeeCount, 0),
  }));
  return NextResponse.json({ events: formatted });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Only Administrators can create official community events." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as {
      title?: string;
      category?: string;
      startAt?: string;
      endAt?: string;
      location?: string;
      maxCapacity?: number;
      description?: string;
    };

    const title = body.title?.trim();
    const location = body.location?.trim();
    const startAt = body.startAt ? new Date(body.startAt) : null;
    const endAt = body.endAt ? new Date(body.endAt) : null;

    if (!title || !location || !startAt || !endAt || Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      return NextResponse.json(
        { error: "Title, valid start/end times, and location are required." },
        { status: 400 }
      );
    }
    if (endAt <= startAt) {
      return NextResponse.json(
        { error: "End time must be after the start time." },
        { status: 400 }
      );
    }

    const overlap = await prisma.communityEvent.findFirst({
      where: {
        location,
        AND: [{ startAt: { lt: endAt } }, { endAt: { gt: startAt } }],
      },
    });
    if (overlap) {
      return NextResponse.json(
        { error: `Room conflict: "${overlap.title}" already uses ${location} during that window.` },
        { status: 409 }
      );
    }

    const created = await prisma.communityEvent.create({
      data: {
        title,
        category: body.category?.trim() || "Social & Recreation",
        startAt,
        endAt,
        location,
        maxCapacity: Math.max(1, Number(body.maxCapacity) || 50),
        description: body.description?.trim() || "Community event hosted at Best Community Service.",
      },
    });
    return NextResponse.json({ event: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to publish event." }, { status: 500 });
  }
}
