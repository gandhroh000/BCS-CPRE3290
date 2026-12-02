import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const [routes, requests, shifts] = await Promise.all([
    prisma.shuttleRoute.findMany({ orderBy: { routeCode: "asc" } }),
    prisma.shuttleRideRequest.findMany({
      include: { route: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.driverShift.findMany({
      include: { route: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  return NextResponse.json({ routes, requests, shifts });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      kind?: "RIDE_REQUEST" | "DRIVER_SHIFT";
      routeId?: string;
      pickupLocation?: string;
      dropoffLocation?: string;
      departureDate?: string;
      departureTime?: string;
      requesterName?: string;
      requesterEmail?: string;
      accessibilityNotes?: string;
      shiftId?: string;
      shiftWindow?: string;
      maxCapacity?: number;
      availabilityNote?: string;
      accepted?: boolean;
    };

    if (body.kind === "DRIVER_SHIFT") {
      const user = await getSessionUser();
      if (user.role !== "VOLUNTEER" && user.role !== "ADMIN") {
        return NextResponse.json(
          { error: "Switch to Volunteer or Admin role to manage driver dispatch shifts." },
          { status: 403 }
        );
      }

      if (body.shiftId) {
        const updated = await prisma.driverShift.update({
          where: { id: body.shiftId },
          data: {
            accepted: typeof body.accepted === "boolean" ? body.accepted : undefined,
            maxCapacity: body.maxCapacity ? Math.max(1, Number(body.maxCapacity)) : undefined,
            shiftWindow: body.shiftWindow?.trim() || undefined,
            availabilityNote: body.availabilityNote?.trim() ?? undefined,
          },
          include: { route: true },
        });
        return NextResponse.json({ shift: updated });
      }

      const route = body.routeId
        ? await prisma.shuttleRoute.findUnique({ where: { id: body.routeId } })
        : await prisma.shuttleRoute.findFirst();
      if (!route) {
        return NextResponse.json({ error: "Shuttle route not found." }, { status: 404 });
      }

      const createdShift = await prisma.driverShift.create({
        data: {
          routeId: route.id,
          driverName: user.name,
          driverEmail: user.email,
          shiftWindow: body.shiftWindow?.trim() || "Afternoon, 1:00 PM - 5:00 PM",
          maxCapacity: Math.max(1, Number(body.maxCapacity) || 12),
          availabilityNote: body.availabilityNote?.trim() || "",
          accepted: Boolean(body.accepted ?? true),
        },
        include: { route: true },
      });
      return NextResponse.json({ shift: createdShift }, { status: 201 });
    }

    const pickup = body.pickupLocation?.trim();
    const dropoff = body.dropoffLocation?.trim();
    const date = body.departureDate?.trim();
    const time = body.departureTime?.trim();
    const email = body.requesterEmail?.trim();

    if (!pickup || !dropoff || !date || !time || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Pickup, drop-off, date, time, and a valid confirmation email are required." },
        { status: 400 }
      );
    }

    const route = body.routeId
      ? await prisma.shuttleRoute.findUnique({ where: { id: body.routeId } })
      : await prisma.shuttleRoute.findFirst();
    if (!route) {
      return NextResponse.json({ error: "No shuttle route available." }, { status: 404 });
    }

    const rideRequest = await prisma.shuttleRideRequest.create({
      data: {
        routeId: route.id,
        pickupLocation: pickup,
        dropoffLocation: dropoff,
        departureDate: date,
        departureTime: time,
        requesterName: body.requesterName?.trim() || email.split("@")[0],
        requesterEmail: email,
        accessibilityNotes: body.accessibilityNotes?.trim() || "None",
      },
      include: { route: true },
    });

    return NextResponse.json({ rideRequest }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to process shuttle request." }, { status: 500 });
  }
}
