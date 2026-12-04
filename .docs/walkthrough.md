# Walkthrough: Best Community Service Full-Stack Application

## Changes Made

Transformed the 16-screen [BCS-Prototype Figma design](https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=0-1) and planning documents in `.docs/` into a full-stack **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma (SQLite)** web application using real, accessible React components and the Figma design system tokens (`#1E56A0`, `#163172`, `#D6E4F0`, `#E07A5F`, `#1F2937`, `#4B5563`, `#F9FAFB`, `#81B29A`, `#F2CC8F`, `#2A9D8F`).

### Core Architecture & Database
- **[prisma/schema.prisma](file:///c:/Users/gandh/CS329/agentSetup/prisma/schema.prisma) & [prisma/seed.ts](file:///c:/Users/gandh/CS329/agentSetup/prisma/seed.ts):** Relational schema and seed data for `User`, `CommunityClass`, `ClassEnrollment`, `CommunityEvent`, `EventRegistration`, `RoomBooking`, `ShuttleRoute`, `ShuttleRideRequest`, `DriverShift`, `HomeCareRequest`, `CareFeedback`, `Donation`, and `PaymentTransaction`.
- **[src/lib/domain.ts](file:///c:/Users/gandh/CS329/agentSetup/src/lib/domain.ts) & [src/lib/auth-shared.ts](file:///c:/Users/gandh/CS329/agentSetup/src/lib/auth-shared.ts):** Pure business-rule helpers (`calculateRentalQuote`, `hasCapacityRemaining`, `isRoomSlotTaken`, `maskAnonymousDonation`, `parseSessionCookie`).
- **[src/components/AppShell.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/components/AppShell.tsx) & [src/components/PageHeader.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/components/PageHeader.tsx):** Unified persistent top header with global quick-search navigation and live role switcher (`Resident`, `Volunteer Portal`, `Admin Staff`), canonical 6-item left sidebar with responsive mobile slide-over drawer, breadcrumbs, and explicit back links.

### Implemented Pages & API Endpoints
- **Auth & Hub:** `/login`, `/`, `POST/GET/DELETE /api/auth/session`
- **Classes (`WBS 1.1.2`):** `/classes`, `/take`, `/teach`, `/api/classes`, `/api/classes/[id]`, `/api/classes/[id]/enroll` (capacity enforcement, instructor proposals, listing removal)
- **Events, Calendar & Space Rentals (`WBS 1.1.1, 1.2.3`):** `/events`, `/calendar`, `/make-event`, `/book-event`, `/spacerental`, `/api/events`, `/api/events/[id]/book`, `/api/rentals` (Admin-only event creation, room conflict check, itemized quote + 10% tax)
- **Shuttle & Home Care (`WBS 1.1.4`):** `/take-shuttle`, `/drive-shuttle`, `/home-care`, `/api/shuttle`, `/api/home-care` (route timetable, ride requests, driver shift capacity/acceptance, care requests, feedback, and volunteer ticket queue)
- **Donations, Admin Ledger & Simulated Payment (`WBS 1.1.3, 1.2.1`):** `/donations`, `/donationsadmin`, `/payment`, `/api/donations`, `/api/payments` (public/anonymous option, simulated checkout storing last-4 + TX code, tax receipt generation, masked donor ledger)
- **Handoff Documentation:** [README.md](file:///c:/Users/gandh/CS329/agentSetup/README.md)

---

## What Was Tested & Validation Results

| Check | Command / Scope | Result |
|---|---|---|
| **Prisma Client & SQLite Seed** | `npx prisma generate`, `npx prisma db push`, `npx tsx prisma/seed.ts` | Passed — SQLite DB created and seeded |
| **Unit Tests** | `npm test` (`src/lib/__tests__/domain.test.ts`) | **5 / 5 passed** (rental quote + tax, double-booking guard, capacity limits, anonymous masking, session parsing) |
| **Linter** | `npm run lint` (`next lint`) | **Passed** — zero ESLint warnings or errors |
| **Production Build** | `npm run build` (`next build`) | **Passed** — 26/26 App Router & API routes compiled cleanly |
| **Live Server & API Probe** | `npx next start -p 3011` | **Passed** — all 16 page routes returned `HTTP 200`; `POST /api/rentals` rejected double-booked slot with `HTTP 409`; `POST /api/events` rejected non-admin with `HTTP 403`; `GET /api/classes` returned `6` seeded classes; `GET /api/donations` returned `270000` cents raised |

---

## Notes & Manual Browser Verification Checklist

- Because local servers started inside the Windows sandbox are isolated from the external Chrome browser, live interactive UI/browser visual checks were not run in Chrome. To test interactively in your browser, run `npm run dev` from your terminal and open `http://localhost:3000`:
  1. Sign in via `/login` as **Resident**, **Volunteer**, and **Admin** and confirm Role Switcher persistence.
  2. Test `/classes` → `/take` enrollment and `/teach` new class creation + removal.
  3. Test `/spacerental` (confirm `Dec 18, 10:00 AM` is locked) → `/payment` simulated checkout → `/calendar`.
  4. Test `/donations` (with **Donate Anonymously** checked) → `/payment` receipt → `/donationsadmin` (confirm `"Anonymous Donor"` masking).
  5. Test mobile drawer layout (`375×812`) and keyboard-only (`Tab`/`Enter`/`Esc`) navigation.
