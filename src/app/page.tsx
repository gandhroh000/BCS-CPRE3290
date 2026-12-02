import Link from "next/link";
import {
  Building2,
  Bus,
  HeartHandshake,
  HandHeart,
  CalendarDays,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { seedDatabase } from "../../prisma/seed";
import { formatCurrency } from "@/lib/domain";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await seedDatabase();
  const [classCount, eventCount, openCareCount, donationAgg] = await Promise.all([
    prisma.communityClass.count(),
    prisma.communityEvent.count(),
    prisma.homeCareRequest.count({ where: { status: "OPEN" } }),
    prisma.donation.aggregate({
      where: { status: "COMPLETED" },
      _sum: { amountCents: true },
    }),
  ]);

  const totalRaised = donationAgg._sum.amountCents || 0;

  const serviceCards = [
    {
      title: "Facility & Space Rentals",
      description:
        "Reserve the Multipurpose Hall or equipment for meetings, celebrations, and community gatherings without double-booking.",
      cta: "Book Space / Equipment",
      href: "/spacerental",
      icon: Building2,
      badge: "Payable Booking",
      badgeClass: "bg-primary-100 text-primary-600",
    },
    {
      title: "Shuttle Transportation",
      description:
        "View active routes, accessible vans, real-time delays, or request pickup and drop-off across town.",
      cta: "View Routes & Book Ride",
      href: "/take-shuttle",
      icon: Bus,
      badge: "3 Active Routes",
      badgeClass: "bg-badge-amber/40 text-amber-900",
    },
    {
      title: "Home Care Services",
      description:
        "Request elderly wellness check-ins or handicap mobility assistance, or manage volunteer care tickets.",
      cta: "Request Assistance",
      href: "/home-care",
      icon: HeartHandshake,
      badge: `${openCareCount} Open Tickets`,
      badgeClass: "bg-badge-amber/40 text-amber-900",
    },
    {
      title: "Donations & Giving",
      description:
        "Support local programs publicly or anonymously with instant tax-deductible receipt generation.",
      cta: "Donate Funds",
      href: "/donations",
      icon: HandHeart,
      badge: `${formatCurrency(totalRaised)} Raised`,
      badgeClass: "bg-badge-emerald/20 text-teal-900",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Banner matching Home (3:3) */}
      <section className="rounded-2xl bg-gradient-to-r from-[#D6E4F0] via-[#E8F1F8] to-[#D9EDE4] border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 text-primary-600 text-sm font-semibold border border-primary-100">
            <Sparkles className="w-4 h-4" />
            Best Community Service Hub
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
            Connecting Citizens with Local Resources
          </h1>
          <p className="text-base sm:text-lg text-neutral-700">
            Access community classes, reserve shared facilities, schedule accessible shuttle rides,
            request home care support, or contribute to neighborhood initiatives—all in one place.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/calendar"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base shadow-sm transition-colors"
            >
              <CalendarDays className="w-5 h-5" />
              View Community Calendar
            </Link>
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-primary-100/60 text-primary-600 border border-primary-500 font-semibold text-base transition-colors"
            >
              <GraduationCap className="w-5 h-5" />
              Browse {classCount} Classes &amp; {eventCount} Events
            </Link>
          </div>
        </div>
      </section>

      {/* Core 2x2 Service Cards Grid */}
      <section aria-label="Core Community Services">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {serviceCards.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between hover:border-primary-500/50 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-primary-100 text-primary-500 flex items-center justify-center">
                      <Icon className="w-8 h-8" />
                    </div>
                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${card.badgeClass}`}>
                      {card.badge}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-neutral-900">{card.title}</h2>
                  <p className="mt-2 text-base text-neutral-700">{card.description}</p>
                </div>

                <Link
                  href={card.href}
                  className="mt-6 w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#C85334] hover:bg-[#B44629] text-white font-semibold text-base transition-colors"
                >
                  {card.cta}
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Secondary Quick Strip for Classes & Events */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-badge-sage/30 text-emerald-900 mb-2">
              In-House Classes
            </span>
            <h3 className="text-lg font-bold text-neutral-900">Learn or Teach a Class</h3>
            <p className="text-sm text-neutral-700 mt-1">
              Register for upcoming workshops or volunteer as a community instructor.
            </p>
          </div>
          <Link
            href="/classes"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm"
          >
            Open Classes
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-100 text-primary-600 mb-2">
              Community Flyer Board
            </span>
            <h3 className="text-lg font-bold text-neutral-900">Upcoming Neighborhood Events</h3>
            <p className="text-sm text-neutral-700 mt-1">
              Browse picnics, tournaments, parades, and reserve spots for your family.
            </p>
          </div>
          <Link
            href="/events"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-semibold text-sm"
          >
            View Events
          </Link>
        </div>
      </section>
    </div>
  );
}
