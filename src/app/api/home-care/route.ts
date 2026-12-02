import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const [requests, feedback] = await Promise.all([
    prisma.homeCareRequest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.careFeedback.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return NextResponse.json({ requests, feedback });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      kind?: "REQUEST" | "FEEDBACK";
      serviceType?: string;
      date?: string;
      timeSlot?: string;
      address?: string;
      notes?: string;
      requesterName?: string;
      requesterEmail?: string;
      rating?: number;
      comments?: string;
      authorName?: string;
    };

    if (body.kind === "FEEDBACK") {
      if (!body.comments?.trim()) {
        return NextResponse.json({ error: "Please enter a feedback comment." }, { status: 400 });
      }
      const created = await prisma.careFeedback.create({
        data: {
          rating: Math.min(5, Math.max(1, Number(body.rating) || 5)),
          comments: body.comments.trim(),
          authorName: body.authorName?.trim() || "Community Member",
        },
      });
      return NextResponse.json({ feedback: created }, { status: 201 });
    }

    const address = body.address?.trim();
    const email = body.requesterEmail?.trim();
    if (!body.serviceType?.trim() || !body.date?.trim() || !body.timeSlot?.trim() || !address || !email?.includes("@")) {
      return NextResponse.json(
        { error: "Service type, date, time slot, address, and contact email are required." },
        { status: 400 }
      );
    }

    const created = await prisma.homeCareRequest.create({
      data: {
        serviceType: body.serviceType.trim(),
        date: body.date.trim(),
        timeSlot: body.timeSlot.trim(),
        address,
        notes: body.notes?.trim() || "",
        requesterName: body.requesterName?.trim() || email.split("@")[0],
        requesterEmail: email,
      },
    });
    return NextResponse.json({ request: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit home care entry." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (user.role !== "VOLUNTEER" && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Only Volunteers or Administrators can accept home care tickets." },
      { status: 403 }
    );
  }

  try {
    const body = (await req.json()) as { id?: string; status?: "ACCEPTED" | "COMPLETED" };
    if (!body.id) {
      return NextResponse.json({ error: "Ticket ID is required." }, { status: 400 });
    }
    const updated = await prisma.homeCareRequest.update({
      where: { id: body.id },
      data: {
        status: body.status || "ACCEPTED",
        assignedVolunteerName: user.name,
        assignedVolunteerEmail: user.email,
      },
    });
    return NextResponse.json({ request: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update care ticket." }, { status: 500 });
  }
}
