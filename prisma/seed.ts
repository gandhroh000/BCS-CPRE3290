import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function seedDatabase() {
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    return;
  }

  await prisma.user.createMany({
    data: [
      { name: "Jane Doe", email: "jane.doe@bcs.org", role: "RESIDENT" },
      { name: "Alex Chen", email: "alex.chen@bcs.org", role: "VOLUNTEER" },
      { name: "Sarah Jenkins", email: "admin@bcs.org", role: "ADMIN" },
    ],
  });

  const classes = await Promise.all([
    prisma.communityClass.create({
      data: {
        title: "Crochet for Beginners",
        description:
          "Learn foundational crochet stitches and create cozy community projects in a friendly, supportive group.",
        category: "Arts & Crafts",
        schedule: "Tuesdays, 6:00 PM - 7:30 PM",
        location: "Room 101",
        capacity: 20,
        instructorName: "Sarah Jenkins",
        instructorEmail: "admin@bcs.org",
        equipment: "Crochet hooks, yarn kits, 20 chairs",
        qualifications: "10+ years community crafting instruction",
      },
    }),
    prisma.communityClass.create({
      data: {
        title: "Public Speaking 101",
        description:
          "Build confidence speaking in front of groups, organizing ideas clearly, and engaging listeners.",
        category: "Personal Development",
        schedule: "Wednesdays, 7:00 PM - 8:30 PM",
        location: "Room 203",
        capacity: 18,
        instructorName: "David Lee",
        instructorEmail: "david.lee@bcs.org",
        equipment: "Podium, microphone, projector",
        qualifications: "Toastmasters Distinguished Speaker",
      },
    }),
    prisma.communityClass.create({
      data: {
        title: "Computers for Boomers",
        description:
          "Hands-on digital literacy covering email, video calls with family, online safety, and everyday apps.",
        category: "Technology Skills",
        schedule: "Thursdays, 10:00 AM - 11:30 AM",
        location: "Computer Lab",
        capacity: 15,
        instructorName: "Maria Rodriguez",
        instructorEmail: "maria@bcs.org",
        equipment: "15 desktop workstations, projector",
        qualifications: "Community IT volunteer & adult educator",
      },
    }),
    prisma.communityClass.create({
      data: {
        title: "Yoga for Wellness",
        description:
          "Gentle mobility, breathing, and stretching routines tailored for older adults and beginners.",
        category: "Health & Fitness",
        schedule: "Mondays, 8:00 AM - 9:00 AM",
        location: "Multipurpose Hall",
        capacity: 25,
        instructorName: "Chris Kim",
        instructorEmail: "chris.kim@bcs.org",
        equipment: "Yoga mats and armless chairs",
        qualifications: "ACE Certified Senior Fitness Instructor",
      },
    }),
    prisma.communityClass.create({
      data: {
        title: "Creative Writing Workshop",
        description:
          "Share short stories, memoirs, and journaling prompts over coffee in a welcoming discussion circle.",
        category: "Arts & Crafts",
        schedule: "Saturdays, 1:00 PM - 3:00 PM",
        location: "Library Conference Room",
        capacity: 14,
        instructorName: "Emily Chen",
        instructorEmail: "emily.chen@bcs.org",
        equipment: "Whiteboard and conference table",
        qualifications: "MFA in Creative Writing",
      },
    }),
    prisma.communityClass.create({
      data: {
        title: "Gardening Basics",
        description:
          "Seasonal planting, raised-bed soil prep, and herb care at our community garden plots.",
        category: "Personal Development",
        schedule: "Sundays, 9:00 AM - 11:00 AM",
        location: "Community Garden",
        capacity: 20,
        instructorName: "Mark Johnson",
        instructorEmail: "mark.j@bcs.org",
        equipment: "Hand trowels, watering cans, shade canopy",
        qualifications: "Master Gardener Volunteer",
      },
    }),
  ]);

  // Seed sample enrollments so Crochet shows 16/20 (4 seats left) like the Figma Take screen
  const enrollSeed = Array.from({ length: 16 }, (_, idx) => ({
    classId: classes[0].id,
    participantName: `Member ${idx + 1}`,
    participantEmail: `member${idx + 1}@example.com`,
  }));
  await prisma.classEnrollment.createMany({ data: enrollSeed });

  await prisma.communityEvent.createMany({
    data: [
      {
        title: "Annual Town Picnic & BBQ",
        category: "Social & Recreation",
        startAt: new Date("2026-12-12T12:00:00"),
        endAt: new Date("2026-12-12T17:00:00"),
        location: "Central Park Gazebo",
        maxCapacity: 150,
        description:
          "Join us for food, lawn games, live acoustic music, and community fun. All ages and accessibility needs welcome.",
      },
      {
        title: "Pickleball Tournament",
        category: "Sports & Fitness",
        startAt: new Date("2026-12-14T09:00:00"),
        endAt: new Date("2026-12-14T14:00:00"),
        location: "Community Center Courts",
        maxCapacity: 48,
        description:
          "Friendly neighborhood doubles tournament with beginner and recreational brackets.",
      },
      {
        title: "Winter Holiday Parade",
        category: "Festivals & Celebrations",
        startAt: new Date("2026-12-19T18:00:00"),
        endAt: new Date("2026-12-19T20:00:00"),
        location: "Main Street Route",
        maxCapacity: 300,
        description:
          "Celebrate the season with neighborhood floats, warm cocoa stations, and local marching bands.",
      },
      {
        title: "Food Bank Distribution Day",
        category: "Food Bank",
        startAt: new Date("2026-12-16T14:00:00"),
        endAt: new Date("2026-12-16T17:00:00"),
        location: "Community Pantry Wing",
        maxCapacity: 120,
        description:
          "Weekly fresh produce and pantry staples pickup plus volunteer sorting shifts.",
      },
    ],
  });

  await prisma.roomBooking.create({
    data: {
      roomName: "Community Multipurpose Hall",
      date: "2026-12-18",
      timeSlot: "10:00 AM",
      rateType: "Resident Rate",
      hourlyRateCents: 3000,
      hours: 4,
      equipmentRental: true,
      cateringService: false,
      totalCents: 21450,
      status: "CONFIRMED",
      requesterName: "Local Book Club",
      requesterEmail: "club@bcs.org",
    },
  });

  const routes = await Promise.all([
    prisma.shuttleRoute.create({
      data: {
        routeCode: "101",
        name: "Community Loop",
        description: "Oak Street Senior Center ↔ Community Center ↔ Library",
        operatingHours: "7:00 AM - 9:00 PM",
        status: "Active",
        serviceStatus: "On Time",
        capacity: 14,
        etaNote: "Next shuttle arrives in 8 mins",
      },
    }),
    prisma.shuttleRoute.create({
      data: {
        routeCode: "102",
        name: "Park & Medical Connector",
        description: "Maple Grove Apartments ↔ Regional Medical Center",
        operatingHours: "8:00 AM - 6:00 PM",
        status: "Active",
        serviceStatus: "On Time",
        capacity: 12,
        etaNote: "ADA wheelchair lift equipped",
      },
    }),
    prisma.shuttleRoute.create({
      data: {
        routeCode: "103",
        name: "Shopping & Pantry Shuttle",
        description: "Senior Residences ↔ Westside Grocery & Pantry",
        operatingHours: "10:00 AM - 4:00 PM",
        status: "Active",
        serviceStatus: "Delayed",
        capacity: 10,
        etaNote: "Running 10 mins behind due to roadwork",
      },
    }),
  ]);

  await prisma.shuttleRideRequest.createMany({
    data: [
      {
        routeId: routes[0].id,
        pickupLocation: "Oak Street Senior Center",
        dropoffLocation: "Community Center Main Entrance",
        departureDate: "2026-12-12",
        departureTime: "8:15 AM",
        requesterName: "Sarah Miller",
        requesterEmail: "sarah.m@example.com",
        accessibilityNotes: "Wheelchair Access",
        status: "SCHEDULED",
      },
      {
        routeId: routes[0].id,
        pickupLocation: "Maple Grove Apartments",
        dropoffLocation: "Regional Medical Center",
        departureDate: "2026-12-12",
        departureTime: "8:45 AM",
        requesterName: "John Davis",
        requesterEmail: "john.d@example.com",
        accessibilityNotes: "None",
        status: "SCHEDULED",
      },
      {
        routeId: routes[0].id,
        pickupLocation: "City Library",
        dropoffLocation: "Community Center Main Entrance",
        departureDate: "2026-12-12",
        departureTime: "9:15 AM",
        requesterName: "Maria Garcia",
        requesterEmail: "maria.g@example.com",
        accessibilityNotes: "Walker User",
        status: "SCHEDULED",
      },
    ],
  });

  await prisma.driverShift.create({
    data: {
      routeId: routes[0].id,
      driverName: "Alex Chen",
      driverEmail: "alex.chen@bcs.org",
      shiftWindow: "Morning, 8:00 AM - 12:00 PM",
      maxCapacity: 12,
      availabilityNote: "Mon/Wed/Fri mornings available",
      accepted: false,
    },
  });

  await prisma.homeCareRequest.createMany({
    data: [
      {
        serviceType: "Elderly Check-in",
        date: "2026-12-13",
        timeSlot: "9:00 AM - 10:30 AM",
        address: "412 Oak Street, Apt 3B",
        notes: "Weekly wellness visit and tea chat.",
        requesterName: "Eleanor Vance",
        requesterEmail: "eleanor@example.com",
        status: "OPEN",
      },
      {
        serviceType: "Handicap Assistance",
        date: "2026-12-14",
        timeSlot: "1:00 PM - 2:30 PM",
        address: "88 Maple Grove Ave",
        notes: "Assistance carrying groceries up porch steps.",
        requesterName: "Arthur Pendelton",
        requesterEmail: "arthur@example.com",
        status: "OPEN",
      },
    ],
  });

  await prisma.donation.createMany({
    data: [
      {
        amountCents: 50000,
        frequency: "ONE_TIME",
        campaign: "Food Drive",
        isAnonymous: false,
        donorName: "John Smith",
        donorEmail: "john.smith@example.com",
        status: "COMPLETED",
        receiptNumber: "BCS-2026-1001",
      },
      {
        amountCents: 120000,
        frequency: "MONTHLY",
        campaign: "Housing Fund",
        isAnonymous: false,
        donorName: "Emily Davis",
        donorEmail: "emily.d@example.com",
        status: "COMPLETED",
        receiptNumber: "BCS-2026-1002",
      },
      {
        amountCents: 25000,
        frequency: "ONE_TIME",
        campaign: "Education Initiative",
        isAnonymous: true,
        donorName: "Michael Brown",
        donorEmail: "m.brown@example.com",
        status: "COMPLETED",
        receiptNumber: "BCS-2026-1003",
      },
      {
        amountCents: 75000,
        frequency: "ONE_TIME",
        campaign: "Community Center",
        isAnonymous: false,
        donorName: "Sarah Wilson",
        donorEmail: "s.wilson@example.com",
        status: "COMPLETED",
        receiptNumber: "BCS-2026-1004",
      },
    ],
  });

  await prisma.paymentTransaction.createMany({
    data: [
      {
        purpose: "Food Drive Donation",
        referenceType: "DONATION",
        amountCents: 50000,
        feeCents: 0,
        totalCents: 50000,
        cardLast4: "4242",
        billingZip: "50011",
        txCode: "TX12345",
        status: "PAID",
      },
      {
        purpose: "Housing Fund Donation",
        referenceType: "DONATION",
        amountCents: 120000,
        feeCents: 0,
        totalCents: 120000,
        cardLast4: "4444",
        billingZip: "50010",
        txCode: "TX12346",
        status: "PAID",
      },
    ],
  });
}

if (require.main === module) {
  seedDatabase()
    .then(async () => {
      await prisma.$disconnect();
      console.log("Database seeded.");
    })
    .catch(async (err) => {
      console.error(err);
      await prisma.$disconnect();
      process.exit(1);
    });
}
