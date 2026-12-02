import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { maskAnonymousDonation } from "@/lib/domain";
import { seedDatabase } from "../../../../prisma/seed";

export async function GET() {
  await seedDatabase();
  const user = await getSessionUser();
  const donations = await prisma.donation.findMany({
    where: { status: "COMPLETED" },
    orderBy: { createdAt: "desc" },
  });

  const totalRaisedCents = donations.reduce((sum, d) => sum + d.amountCents, 0);
  const byCampaign = donations.reduce<Record<string, number>>((acc, d) => {
    acc[d.campaign] = (acc[d.campaign] || 0) + d.amountCents;
    return acc;
  }, {});

  // SRS 5.3: anonymous donors must never be identified even to admins
  const maskedDonations = donations.map(maskAnonymousDonation);

  return NextResponse.json({
    isAdmin: user.role === "ADMIN",
    totalRaisedCents,
    annualGoalCents: 20000000, // $200,000 goal
    byCampaign,
    donations: user.role === "ADMIN" ? maskedDonations : maskedDonations.slice(0, 5),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      amountCents?: number;
      frequency?: "ONE_TIME" | "MONTHLY";
      campaign?: string;
      isAnonymous?: boolean;
      donorName?: string;
      donorEmail?: string;
    };

    const amountCents = Math.round(Number(body.amountCents) || 0);
    if (amountCents < 100) {
      return NextResponse.json(
        { error: "Minimum donation amount is $1.00." },
        { status: 400 }
      );
    }

    const isAnonymous = Boolean(body.isAnonymous);
    const donorEmail = body.donorEmail?.trim() || "donor@bcs.org";
    const donorName = isAnonymous
      ? "Anonymous Donor"
      : body.donorName?.trim() || donorEmail.split("@")[0];

    const donation = await prisma.donation.create({
      data: {
        amountCents,
        frequency: body.frequency === "MONTHLY" ? "MONTHLY" : "ONE_TIME",
        campaign: body.campaign?.trim() || "Community Center",
        isAnonymous,
        donorName,
        donorEmail: isAnonymous ? "hidden@anonymous" : donorEmail,
        status: "PENDING_PAYMENT",
      },
    });

    return NextResponse.json({ donation }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to initiate donation." }, { status: 500 });
  }
}
