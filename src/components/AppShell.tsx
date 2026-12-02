"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  GraduationCap,
  HeartHandshake,
  HandHeart,
  CalendarDays,
  Search,
  ChevronDown,
  Menu,
  X,
  LogIn,
  LogOut,
  ShieldCheck,
  Bus,
  Sparkles,
} from "lucide-react";
import { useSession } from "./SessionContext";
import type { UserRole } from "@/lib/auth-shared";

const SEARCH_DIRECTORY = [
  { label: "Home Dashboard", href: "/", category: "Navigation", keywords: "home overview dashboard hub" },
  { label: "Community Classes", href: "/classes", category: "Classes", keywords: "crochet yoga writing computers public speaking classes" },
  { label: "Enroll in a Class", href: "/take", category: "Classes", keywords: "take register class enroll" },
  { label: "Apply to Teach a Class", href: "/teach", category: "Classes", keywords: "teach instructor volunteer class" },
  { label: "Community Events", href: "/events", category: "Events", keywords: "picnic pickleball parade events flyer" },
  { label: "Community Calendar", href: "/calendar", category: "Schedule", keywords: "calendar month week schedule food bank" },
  { label: "Book Event", href: "/book-event", category: "Events", keywords: "book rsvp attend event" },
  { label: "Create New Event (Admin)", href: "/make-event", category: "Admin", keywords: "make create event admin" },
  { label: "Facility & Space Rentals", href: "/spacerental", category: "Rentals", keywords: "room hall rental equipment catering" },
  { label: "Shuttle Transportation", href: "/take-shuttle", category: "Transport", keywords: "shuttle ride transit route bus pickup" },
  { label: "Volunteer Driver Dispatch", href: "/drive-shuttle", category: "Volunteer", keywords: "drive shuttle volunteer shift manifest" },
  { label: "Home Care Services", href: "/home-care", category: "Charity", keywords: "home care elderly check-in handicap assistance" },
  { label: "Donations Portal", href: "/donations", category: "Donations", keywords: "donate funds charity contribution" },
  { label: "Admin Financial Ledger", href: "/donationsadmin", category: "Admin", keywords: "donations admin ledger budget fundraising" },
  { label: "Payment Checkout", href: "/payment", category: "Payment", keywords: "pay checkout card billing" },
  { label: "Sign In / Switch Account", href: "/login", category: "Account", keywords: "login sign in account role" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, switchRole, switching, logout } = useSession();

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(e.target as Node)) {
        setRoleOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setRoleOpen(false);
        setMobileNavOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SEARCH_DIRECTORY.slice(0, 7);
    return SEARCH_DIRECTORY.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    ).slice(0, 8);
  }, [searchQuery]);

  if (pathname === "/login") {
    return <main className="min-h-screen bg-neutral-100">{children}</main>;
  }

  const navItems = [
    {
      label: "Overview / Dashboard",
      href: "/",
      icon: LayoutDashboard,
      match: (p: string) => p === "/",
    },
    {
      label: "Facility & Space Rentals",
      href: "/spacerental",
      icon: Building2,
      match: (p: string) => p.startsWith("/spacerental"),
    },
    {
      label: "In-House Community Classes",
      href: "/classes",
      icon: GraduationCap,
      match: (p: string) => p.startsWith("/classes") || p.startsWith("/take") && !p.startsWith("/take-shuttle") || p.startsWith("/teach"),
    },
    {
      label: "External Community Assistance",
      href: "/home-care",
      icon: HeartHandshake,
      match: (p: string) => p.startsWith("/home-care") || p.startsWith("/take-shuttle") || p.startsWith("/drive-shuttle"),
      subLinks: [
        { label: "Home Care Services", href: "/home-care" },
        { label: "Shuttle Transit", href: "/take-shuttle" },
        { label: "Driver Dispatch", href: "/drive-shuttle" },
      ],
    },
    {
      label: "Donations & Volunteer Portal",
      href: "/donations",
      icon: HandHeart,
      match: (p: string) => p.startsWith("/donations") || p.startsWith("/payment"),
      subLinks:
        user.role === "ADMIN"
          ? [
              { label: "Donation Portal", href: "/donations" },
              { label: "Admin Ledger", href: "/donationsadmin" },
            ]
          : undefined,
    },
    {
      label: "Calendar & Events",
      href: "/calendar",
      icon: CalendarDays,
      match: (p: string) =>
        p.startsWith("/calendar") || p.startsWith("/events") || p.startsWith("/make-event") || p.startsWith("/book-event"),
      subLinks: [
        { label: "Community Calendar", href: "/calendar" },
        { label: "Events Board", href: "/events" },
      ],
    },
  ];

  const roleBadgeText =
    user.role === "ADMIN"
      ? "Admin Staff"
      : user.role === "VOLUNTEER"
      ? "Volunteer Portal"
      : "Resident";

  async function handleRolePick(role: UserRole, redirectHref?: string) {
    setRoleOpen(false);
    await switchRole(role);
    if (redirectHref) router.push(redirectHref);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F8] text-neutral-900">
      {/* Unified Persistent Top Header Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileNavOpen}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-neutral-700 hover:bg-slate-100"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 group shrink-0"
              aria-label="Best Community Service Home"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-500 text-white flex items-center justify-center shadow-sm group-hover:bg-primary-600 transition-colors">
                <HandHeart className="w-6 h-6" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-bold text-neutral-900">
                  Best Community
                </span>
                <span className="block text-sm font-semibold text-primary-500">
                  Service
                </span>
              </div>
            </Link>
          </div>

          {/* Global Search Bar */}
          <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
            <label htmlFor="global-search" className="sr-only">
              Search resources, events, classes, or services
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="global-search"
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search classes, events, shuttles, rentals..."
                className="w-full h-10 pl-10 pr-4 rounded-lg bg-neutral-100 border border-slate-300 text-base text-neutral-900 placeholder:text-slate-500 focus:bg-white focus:border-primary-500"
              />
            </div>

            {searchOpen && (
              <div
                role="listbox"
                aria-label="Search suggestions"
                className="absolute left-0 right-0 mt-1.5 bg-white rounded-xl border border-slate-200 shadow-xl py-2 z-50"
              >
                <p className="px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Quick Navigation
                </p>
                {filteredSearch.length === 0 ? (
                  <p className="px-3.5 py-2.5 text-sm text-slate-500">
                    No matching services found.
                  </p>
                ) : (
                  filteredSearch.map((item) => (
                    <Link
                      key={item.href + item.label}
                      href={item.href}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center justify-between px-3.5 py-2 text-sm hover:bg-primary-100/60 text-neutral-900"
                    >
                      <span className="font-medium">{item.label}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {item.category}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Role Switcher & Account Controls */}
          <div className="flex items-center gap-2.5">
            <div ref={roleRef} className="relative">
              <button
                type="button"
                disabled={switching}
                onClick={() => setRoleOpen((prev) => !prev)}
                aria-expanded={roleOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 h-10 px-3.5 rounded-full border border-slate-300 bg-neutral-100 hover:bg-primary-100/50 text-sm font-medium text-neutral-900 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 text-primary-500" />
                <span className="hidden md:inline text-slate-600">Current Role:</span>
                <span className="font-semibold text-primary-600">{roleBadgeText}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {roleOpen && (
                <div
                  role="menu"
                  aria-label="Switch active role"
                  className="absolute right-0 mt-1.5 w-72 bg-white rounded-xl border border-slate-200 shadow-xl p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Signed in as
                    </p>
                    <p className="text-sm font-semibold text-neutral-900 truncate">
                      {user.name} ({user.email})
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleRolePick("RESIDENT", "/")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between ${
                      user.role === "RESIDENT"
                        ? "bg-primary-100 text-primary-600 font-semibold"
                        : "hover:bg-slate-100 text-neutral-900"
                    }`}
                  >
                    <span>Resident (Home)</span>
                    <Sparkles className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleRolePick("VOLUNTEER", "/drive-shuttle")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between ${
                      user.role === "VOLUNTEER"
                        ? "bg-primary-100 text-primary-600 font-semibold"
                        : "hover:bg-slate-100 text-neutral-900"
                    }`}
                  >
                    <span>Volunteer (Shuttle &amp; Care)</span>
                    <Bus className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleRolePick("ADMIN", "/donationsadmin")}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm flex items-center justify-between ${
                      user.role === "ADMIN"
                        ? "bg-primary-100 text-primary-600 font-semibold"
                        : "hover:bg-slate-100 text-neutral-900"
                    }`}
                  >
                    <span>Admin (Finances &amp; Events)</span>
                    <ShieldCheck className="w-4 h-4" />
                  </button>

                  <div className="border-t border-slate-100 mt-1.5 pt-1.5 flex flex-col gap-1">
                    <Link
                      href="/login"
                      onClick={() => setRoleOpen(false)}
                      className="w-full px-3 py-2 rounded-lg text-sm text-primary-600 hover:bg-primary-100/50 flex items-center gap-2 font-medium"
                    >
                      <LogIn className="w-4 h-4" />
                      Switch Account / Sign In
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setRoleOpen(false);
                        void logout();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-700 hover:bg-red-50 flex items-center gap-2 font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout: Canonical Left Sidebar + Content */}
      <div className="flex-1 max-w-[1440px] w-full mx-auto flex relative">
        {/* Mobile Backdrop */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          aria-label="Primary Sidebar Navigation"
          className={`fixed lg:static inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 p-4 pt-20 lg:pt-6 transition-transform duration-200 overflow-y-auto ${
            mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          {/* Mobile Search */}
          <div className="sm:hidden mb-4">
            <label htmlFor="mobile-search" className="sr-only">
              Quick search
            </label>
            <input
              id="mobile-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services..."
              className="w-full h-10 px-3 rounded-lg bg-neutral-100 border border-slate-300 text-base"
            />
            {searchQuery.trim() && (
              <div className="mt-1 bg-white border border-slate-200 rounded-lg p-1 space-y-1">
                {filteredSearch.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setSearchQuery("");
                      setMobileNavOpen(false);
                    }}
                    className="block px-2.5 py-1.5 text-sm rounded hover:bg-primary-100"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.match(pathname);
              return (
                <div key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileNavOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-base transition-colors ${
                      active
                        ? "bg-primary-500 text-white font-semibold shadow-sm"
                        : "text-neutral-700 hover:bg-primary-100/60 hover:text-primary-600 font-medium"
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                  {item.subLinks && (
                    <div className="ml-8 mt-1 space-y-1 border-l-2 border-slate-200 pl-3">
                      {item.subLinks.map((sub) => {
                        const subActive = pathname === sub.href;
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileNavOpen(false)}
                            className={`block py-1.5 px-2.5 rounded-lg text-sm ${
                              subActive
                                ? "bg-primary-100 text-primary-600 font-semibold"
                                : "text-slate-600 hover:text-primary-600 hover:bg-slate-100"
                            }`}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="mt-8 p-3.5 rounded-xl bg-neutral-100 border border-slate-200 text-sm text-neutral-700">
            <p className="font-semibold text-neutral-900">Need Help?</p>
            <p className="mt-1 text-slate-600">
              All public classes, shuttles, and home care visits are coordinated by local volunteers.
            </p>
            <Link
              href="/login"
              onClick={() => setMobileNavOpen(false)}
              className="mt-2.5 inline-flex items-center gap-1.5 text-primary-500 font-semibold hover:underline"
            >
              <LogIn className="w-4 h-4" />
              Account / Role Sign On
            </Link>
          </div>
        </aside>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">{children}</main>
      </div>
    </div>
  );
}
