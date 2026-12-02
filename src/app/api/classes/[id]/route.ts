import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const user = await getSessionUser();
  const target = await prisma.communityClass.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Class not found." }, { status: 404 });
  }

  const isOwner = target.instructorEmail.toLowerCase() === user.email.toLowerCase();
  if (user.role !== "ADMIN" && !isOwner) {
    return NextResponse.json(
      { error: "Only the class instructor or an administrator can remove this listing." },
      { status: 403 }
    );
  }

  await prisma.communityClass.delete({ where: { id } });
  return NextResponse.json({ deletedId: id });
}
