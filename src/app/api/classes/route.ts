import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const classes = await prisma.communityClass.findMany({
    include: { _count: { select: { enrollments: true } } },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ classes });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      existingClassId?: string;
      title?: string;
      description?: string;
      category?: string;
      schedule?: string;
      location?: string;
      capacity?: number;
      instructorName?: string;
      instructorEmail?: string;
      equipment?: string;
      qualifications?: string;
    };

    const email = body.instructorEmail?.trim();
    const title = body.title?.trim();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid contact email is required." },
        { status: 400 }
      );
    }

    if (body.existingClassId && body.existingClassId !== "NEW") {
      const existing = await prisma.communityClass.findUnique({
        where: { id: body.existingClassId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Selected class not found." }, { status: 404 });
      }
      const updated = await prisma.communityClass.update({
        where: { id: existing.id },
        data: {
          instructorName: body.instructorName?.trim() || existing.instructorName,
          instructorEmail: email,
          schedule: body.schedule?.trim() || existing.schedule,
          capacity: body.capacity && body.capacity > 0 ? Number(body.capacity) : existing.capacity,
          equipment: body.equipment?.trim() || existing.equipment,
          qualifications: body.qualifications?.trim() || existing.qualifications,
        },
        include: { _count: { select: { enrollments: true } } },
      });
      return NextResponse.json({ communityClass: updated, mode: "updated" });
    }

    if (!title || !body.description?.trim() || !body.schedule?.trim()) {
      return NextResponse.json(
        { error: "Title, description, and preferred schedule are required for a new class." },
        { status: 400 }
      );
    }

    const created = await prisma.communityClass.create({
      data: {
        title,
        description: body.description.trim(),
        category: body.category?.trim() || "Arts & Crafts",
        schedule: body.schedule.trim(),
        location: body.location?.trim() || "Community Center Room 102",
        capacity: Math.max(1, Number(body.capacity) || 20),
        instructorName: body.instructorName?.trim() || email.split("@")[0],
        instructorEmail: email,
        equipment: body.equipment?.trim() || "",
        qualifications: body.qualifications?.trim() || "",
      },
      include: { _count: { select: { enrollments: true } } },
    });

    return NextResponse.json({ communityClass: created, mode: "created" }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit teaching proposal." }, { status: 500 });
  }
}
