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
      participantName?: string;
      participantEmail?: string;
      accommodations?: string;
    };
    const name = body.participantName?.trim();
    const email = body.participantEmail?.trim();

    if (!name || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Participant name and a valid email address are required." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const cls = await tx.communityClass.findUnique({
        where: { id },
        include: { _count: { select: { enrollments: true } } },
      });
      if (!cls) return { error: "Class not found.", status: 404 as const };

      if (!hasCapacityRemaining(cls._count.enrollments, cls.capacity, 1)) {
        return { error: "This class is already at full capacity.", status: 409 as const };
      }

      const duplicate = await tx.classEnrollment.findUnique({
        where: { classId_participantEmail: { classId: id, participantEmail: email } },
      });
      if (duplicate) {
        return { error: "You are already enrolled in this class.", status: 409 as const };
      }

      const enrollment = await tx.classEnrollment.create({
        data: {
          classId: id,
          participantName: name,
          participantEmail: email,
          accommodations: body.accommodations?.trim() || "",
        },
      });
      return { enrollment, status: 201 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ enrollment: result.enrollment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to complete enrollment." }, { status: 500 });
  }
}
