# Implementation Plan: Best Community Service Web Application

## Goal Description

Transform the 16-screen Figma prototype ([BCS-Prototype](https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=0-1)) and project planning specifications ([SRS-BestCommunityService.docx.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/SRS-BestCommunityService.docx.md), [Scope Baseline (Deliverable 3).md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Scope%20Baseline%20%28Deliverable%203%29.md), [Project Scope (Deliverable 1).md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Project%20Scope%20%28Deliverable%201%29.md), and [Final Project Figma Prototype Deliverable.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Final%20Project%20Figma%20Prototype%20Deliverable.md)) into a deployed, accessible **Best Community Service** web application by **12/10/2026**, following the structured build, verification, and handoff discipline in [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md).

Currently the workspace contains only OpenCode/Figma MCP configuration and `.docs/` planning artifacts — **no application source code exists yet**. Using the Figma screens strictly as the visual and navigational reference (rebuilding real, accessible React/HTML components from the Figma design tokens rather than embedding screenshots), we will build a unified, responsive web application covering all Resident, Volunteer, and Administrator workflows.

---

## User Review Required

> [!IMPORTANT]
> **Stack & Persistence Decision (Full App vs. Course Prototype Scope)**
> - **SRS §3.2** explicitly specifies **Next.js**; **Deliverable 1 & 3** mention **MySQL** and **AWS**; whereas `opencode_figma_prototype_guide.md` recommends avoiding real external databases, real payment processors, and complex auth unless explicitly approved.
> - **Recommended Stack:** **Next.js (App Router) + TypeScript + Tailwind CSS + Prisma ORM (SQLite for zero-config local dev/testing, switchable to PostgreSQL/MySQL via `DATABASE_URL`)**. This satisfies real CRUD persistence, business-rule enforcement (no double-booked rooms, class capacity caps), and cross-browser support (Chrome/Firefox/Safari) without blocking local setup on a manual MySQL server.
> - **Mocked External Boundaries:** Payment processing (`/payment`) will be **simulated** (validates inputs, generates a transaction ID, stores only the last 4 digits per SRS §5.1, and issues a receipt — no live Stripe/bank API). Auth (`/login`) will support **role-based demo sign-in + optional email/session persistence** without storing real PII or sensitive passwords.

> [!WARNING]
> **Document & Figma Conflicts Reconciled in This Plan**
> 1. **AI-generated Figma Sidebar Artifacts:** The 16 Figma background images have inconsistent/corrupted sidebar labels (e.g., *"Hollidy Assistance"*, *"Usage Fites"*, *"Real Companer"*, *"Pans"*). The app will standardize on the **6 canonical sidebar items** and unified persistent top header specified in [Final Project Figma Prototype Deliverable.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Final%20Project%20Figma%20Prototype%20Deliverable.md#L149-L166), plus a responsive mobile drawer.
> 2. **Volunteer Home Care Ticket System (`SRS 4.3 REQ-2`):** Required in the SRS for volunteers to view/accept open home-care requests, but not shown as a separate screen in the 16 Figma frames. Proposed resolution: add a **Volunteer Request Queue** tab/section on `/home-care` visible to Volunteer/Admin roles.
> 3. **Anonymous Donations & Tax Receipts (`SRS 4.5 REQ-1/2`):** Figma's `/donations` screen shows only amount chips and frequency toggle. Proposed resolution: add a **Public vs. Anonymous** toggle + donor name/email (disabled/hidden when anonymous) on `/donations` and a printable/downloadable **Tax Receipt** confirmation view after `/payment`.
> 4. **Community Food Bank (`Deliverable 1`):** Mentioned in Deliverable 1 and as calendar entries on `/calendar`, but absent from the SRS §4 system features and the 16 Figma screens. Proposed resolution: exclude as a standalone page (keep as calendar event category/entries) unless you want a dedicated `/food-bank` page added.

---

## Open Questions

> [!CAUTION]
> Please confirm these 4 decisions before implementation starts:
> 1. **Database choice:** Approve **Prisma + SQLite** (zero-config local file DB, easily pointed at MySQL/Postgres for deployment), or do you strictly require a live **MySQL** server locally?
> 2. **Authentication scope:** Approve **role-based demo login + session cookie** (matching the Login screen's Resident / Volunteer / Admin buttons + account switcher) vs. full password-hashed registration?
> 3. **Hosting target:** Approve **Vercel** (native Next.js hosting, free Hobby tier, instant CLI/GitHub deploy) vs. **AWS** (Amplify/ECS + RDS per Deliverable 1)?
> 4. **Food Bank page:** Confirm keeping Food Bank as calendar/event items only, or request adding a dedicated Food Bank page per Deliverable 1?

---

## Design Map & Requirement Traceability

### Visual Design System (from Figma Prototype Deliverable)
- **Colors:** `primary/500` `#1E56A0`, `primary/600` `#163172`, `primary/100` `#D6E4F0`, `secondary/500` `#E07A5F`, `neutral/900` `#1F2937`, `neutral/700` `#4B5563`, `neutral/100` `#F9FAFB`, `Sage` `#81B29A` (Classes), `Amber` `#F2CC8F` (Shuttle/Home Care), `Emerald` `#2A9D8F` (Donations).
- **Typography & Accessibility:** `Inter` font family, minimum `16px` (`1rem`, line-height `1.5`) body copy for elderly/accessibility readability, `24px` H1 titles, `20px` card titles, WCAG AA/AAA contrast, focus rings, semantic labels, and keyboard navigation.

### Architecture & Main User Journeys

```mermaid
flowchart LR
    Login["/login (Sign On)"] -->|Resident / Volunteer / Admin| Home["/ (Home Hub)"]
    Home --> Classes["/classes (Catalog)"]
    Classes -->|Take Class| Take["/take (Enroll)"]
    Classes -->|Apply to Teach| Teach["/teach (Propose Class)"]
    Home --> Events["/events (Flyer Board)"]
    Home --> Calendar["/calendar (Schedule)"]
    Events --> BookEvent["/book-event"]
    Calendar --> BookEvent
    Events -->|Admin| MakeEvent["/make-event"]
    Calendar -->|Admin| MakeEvent
    Home --> Rental["/spacerental (Room + Add-ons)"]
    Home --> Shuttle["/take-shuttle (Routes + Request)"]
    Home --> HomeCare["/home-care (Request + Queue)"]
    Home --> Donations["/donations (User Portal)"]
    HomeCare -->|Schedule Ride| Shuttle
    HomeCare -->|View Schedule| Calendar
    Rental -->|Proceed to Pay| Payment["/payment (Simulated Checkout)"]
    Donations -->|Continue| Payment
    Payment -->|Donation Receipt| Donations
    Role["Role Switcher"] -->|Volunteer| Drive["/drive-shuttle (Dispatch)"]
    Role -->|Admin| DonAdmin["/donationsadmin (Ledger)"]
```

### Requirement-to-Screen Mapping (Figma + SRS + WBS)

| Route | Figma Screen (`Page 1`) | WBS ID | SRS Requirements | Mode | Acceptance Check |
|---|---|---|---|---|---|
| `/` | Home (`3:3`) | `1` | Hub-and-spoke dispatch, global search, role switcher | Real UI + DB counts | All 5 service paths & calendar accessible via keyboard/click; active sidebar state highlighted |
| `/login` | `/login` (`3:104`) | `1.2.2` | SRS 2.3 (Resident, Volunteer, Admin) | Mocked/Demo Session | Selecting/entering user sets role cookie & pre-fills form Name/Email |
| `/classes` | `/classes` (`3:31`) | `1.1.2` | SRS 4.1 REQ-1 (filterable catalog), REQ-2 (capacity badges) | Real DB CRUD | Filter by category/schedule/search; full classes disable enrollment |
| `/take` | `/take` (`3:64`) | `1.1.2.2` | SRS 4.1 REQ-2 (enroll below capacity) | Real DB CRUD | Decrements remaining seats; rejects enrollment if capacity reached |
| `/teach` | `/teach` (`3:57`) | `1.1.2.1` | SRS 4.1 REQ-3 (propose class, set time/capacity, remove listing) | Real DB CRUD | Submitting adds/updates class in `/classes` & `/calendar`; author/admin can remove listing |
| `/events` | `/events` (`3:43`) | `1.1.1` | SRS 4.2 REQ-1 (public event cards) | Real DB Read | Displays seeded + admin-created events; links to `/book-event` and `/make-event` (Admin) |
| `/calendar` | `/calendar` (`3:77`) | `1.2.3` | SRS 4.2 REQ-1, 1.2.3.1–2 | Real DB Read | Month/Week toggle renders Events, Classes, Shuttle & Rentals from DB |
| `/make-event` | `/make-event` (`3:97`) | `1.1.1.1` | SRS 4.2 REQ-2, 5.3 (Admin-only event creation) | Real DB CRUD | Restricted to Admin role; validates non-overlapping room/time; publishes to `/calendar` & `/events` |
| `/book-event` | `/book-event` (`3:110`) | `1.1.1` | WBS 1.1.1 (event RSVP + attendees + accommodations) | Real DB CRUD | Validates remaining capacity; decrements spots left |
| `/spacerental` | `/spacerental` (`3:84`) | `1.1.1.2–3` | SRS 4.2 REQ-3, 5.3 (no double-booking; equipment & catering) | Real DB + Pending Payment | Disables already-booked slots; calculates hourly + equipment + catering; routes to `/payment` |
| `/take-shuttle` | `/take-shuttle` (`3:38`) | `1.1.4.1` | SRS 4.4 REQ-2 (view routes, capacity, delays/ETA, request ride) | Real DB CRUD | Shows route status/ETA/capacity; persists ride request |
| `/drive-shuttle` | `/drive-shuttle` (`3:91`) | `1.1.4.1` | SRS 4.4 REQ-1 (volunteer capacity/schedule & shift acceptance) | Real DB CRUD | Volunteer sets availability/capacity & toggles/accepts dispatch shift; updates passenger manifest |
| `/home-care` | `/home-care` (`3:51`) | `1.1.4.2` | SRS 4.3 REQ-1 (requests), REQ-2 (volunteer ticket queue) | Real DB CRUD | Residents submit service requests + feedback; Volunteers/Admins view & accept open tickets |
| `/donations` | `/donations` (`3:20`) | `1.1.3` | SRS 4.5 REQ-1 (public vs. anonymous) | Real DB + Flow to `/payment` | Presets + custom amount + frequency + anonymous toggle; routes to `/payment` |
| `/donationsadmin` | `/donationsadmin` (`3:26`) | `1.1.3` | SRS 4.5, 5.3 (anonymous donors never identified) | Real DB Read (Admin) | Restricted to Admin; displays totals, goal progress, campaign breakdown; masks anonymous donors |
| `/payment` | `/payment` (`3:71`) | `1.2.1` | SRS 4.2 REQ-3, 4.5 REQ-2, 5.1, 5.3 (paid confirmation) | Simulated Checkout + DB Record | Validates card fields; saves last-4 + TX ID; marks pending booking/donation `PAID`; renders tax receipt |

---

## Proposed Changes

### Work Package 1: Project Foundation, Design System & Database (`WBS 1`, Milestone 1)

Initialize the Next.js App Router project inside `c:\Users\gandh\CS329\agentSetup` alongside existing `.docs/` and `opencode.json`.

#### [MODIFY] [package.json](file:///c:/Users/gandh/CS329/agentSetup/package.json)
- Retain `@opencode/cli` and `opencode-ai` dev/existing dependencies or add Next.js 15, React 19, TypeScript, Tailwind CSS, `lucide-react`, `@prisma/client`, `prisma`, and Vitest + Playwright for testing.

#### [NEW] [prisma/schema.prisma](file:///c:/Users/gandh/CS329/agentSetup/prisma/schema.prisma)
- Define relational models enforcing SRS business rules:
  - `User` (`id`, `name`, `email`, `role`: `RESIDENT | VOLUNTEER | ADMIN`)
  - `CommunityClass` (`id`, `title`, `description`, `category`, `schedule`, `location`, `capacity`, `enrolledCount`, `instructorName`, `instructorEmail`) & `ClassEnrollment`
  - `CommunityEvent` (`id`, `title`, `category`, `startAt`, `endAt`, `roomName`, `maxCapacity`, `bookedSpots`, `description`) & `EventRegistration`
  - `RoomBooking` (`id`, `roomName`, `date`, `timeSlot`, `rateType`, `equipmentRental`, `cateringService`, `totalCents`, `status`: `PENDING_PAYMENT | CONFIRMED`, `userEmail`) with unique constraint on `(roomName, date, timeSlot)` when `CONFIRMED` to prevent double-booking
  - `ShuttleRoute`, `ShuttleRideRequest`, `DriverShift`
  - `HomeCareRequest` (`id`, `serviceType`, `date`, `timeSlot`, `address`, `notes`, `status`: `OPEN | ACCEPTED | COMPLETED`, `assignedVolunteer`), `CareFeedback`
  - `Donation` (`id`, `amountCents`, `frequency`, `isAnonymous`, `donorName`, `donorEmail`, `status`, `receiptNumber`)
  - `PaymentTransaction` (`id`, `purpose`, `amountCents`, `cardLast4`, `billingZip`, `txCode`, `status`, `createdAt`)

#### [NEW] [prisma/seed.ts](file:///c:/Users/gandh/CS329/agentSetup/prisma/seed.ts)
- Seed realistic demo accounts (`Jane Doe` Resident, `Alex Chen` Volunteer, `Sarah Jenkins` Admin) and initial classes (*Crochet for Beginners*, *Public Speaking 101*, *Computers for Boomers*, *Yoga for Wellness*, *Creative Writing Workshop*, *Gardening Basics*), events, shuttle routes (`101`, `102`, `103`), home-care tickets, and ledger donations matching the Figma screens.

#### [NEW] [src/components/AppShell.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/components/AppShell.tsx)
- Persistent top header bar (`Best Community Service` logo → `/`, live Search bar with dropdown results across classes/events/services, `Current Role` switcher + Sign In/Out link, mobile hamburger menu).
- Canonical 6-item left sidebar (`Overview / Dashboard`, `Facility & Space Rentals`, `In-House Community Classes`, `External Community Assistance`, `Donations & Volunteer Portal`, `Settings / Account`) with `#1E56A0` active state and responsive mobile slide-over drawer.

---

### Work Package 2: Auth, Role Context & Homepage Hub (`WBS 1, 1.2.2`, Milestone 1)

#### [NEW] [src/app/login/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/login/page.tsx)
- Accessible sign-in card matching Figma `/login` (`3:104`): email/password inputs, demo account quick-select dropdown, `Login as Resident / User` and `Login as Admin / Volunteer` actions storing an HTTP-only/session cookie via `POST /api/auth/session`.

#### [NEW] [src/app/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/page.tsx)
- Hub-and-spoke landing dashboard matching Figma `Home` (`3:3`): hero banner with `[ View Community Calendar ]` CTA and the 4 core service cards (**Facility & Space Rentals**, **Shuttle Transportation**, **Home Care Services**, **Donations**) plus live summary metrics from the database.

---

### Work Package 3: Classes Module (`WBS 1.1.2`, Milestone 2)

#### [NEW] [src/app/classes/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/classes/page.tsx)
- Filterable class catalog (`Sort`, `Category`, `Schedule`, Grid/List view toggle) matching `/classes` (`3:31`), showing seat availability and `[ Take Class ]` / `[ Teach / Apply to Instruct ]` CTAs.
- Allows instructors/admins to remove their class listing (`DELETE /api/classes/[id]`) per SRS 4.1 REQ-3.

#### [NEW] [src/app/take/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/take/page.tsx)
- Class registration page matching `/take` (`3:64`): displays selected class details & seat availability bar, pre-fills logged-in user Name/Email, submits `POST /api/classes/[id]/enroll` with capacity check.

#### [NEW] [src/app/teach/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/teach/page.tsx)
- Instructor application form matching `/teach` (`3:57`): dropdown of existing classes + `"Teach a New Class"` option, fields for title, description, days/times, capacity, equipment, qualifications, and contact email; persists via `POST /api/classes`.

---

### Work Package 4: Events, Calendar & Space Rentals (`WBS 1.1.1, 1.2.3`, Milestone 2)

#### [NEW] [src/app/events/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/events/page.tsx) & [src/app/calendar/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/calendar/page.tsx)
- `/events`: Flyer-style event grid matching `/events` (`3:43`) with category badges, `+ Make Event` (visible to Admin), and `[ Book Event / Attend ]`.
- `/calendar`: Month/Week schedule grid matching `/calendar` (`3:77`) aggregating Events, Classes, Shuttle departures, and Space Rentals with category filter chips.

#### [NEW] [src/app/make-event/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/make-event/page.tsx) & [src/app/book-event/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/book-event/page.tsx)
- `/make-event`: Admin-guarded event creation form (`POST /api/events`) with room conflict validation.
- `/book-event`: Event registration form (`POST /api/events/[id]/book`) with attendee count (`1`, `2`, `3+`), special accommodations, and capacity enforcement.

#### [NEW] [src/app/spacerental/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/spacerental/page.tsx)
- Facility booking matching `/spacerental` (`3:84`): hourly rate radio selector, date & time-slot availability picker (disabling confirmed booked slots to prevent double-booking), Equipment Rental (`+$75`) and Catering Service (`+$150`) add-ons, live itemized pricing summary + 10% tax, creating a `PENDING_PAYMENT` booking and routing to `/payment?bookingId=...`.

---

### Work Package 5: Charity & Transport (`WBS 1.1.4`, Milestone 3)

#### [NEW] [src/app/take-shuttle/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/take-shuttle/page.tsx) & [src/app/drive-shuttle/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/drive-shuttle/page.tsx)
- `/take-shuttle`: Live route timetable (`Active`, `On Time / Delayed`, capacity, ETA) + Ride Request Form (pickup, drop-off, date, time, confirmation email) persisting via `POST /api/shuttle/requests`.
- `/drive-shuttle`: Volunteer Driver Dispatch dashboard matching `/drive-shuttle` (`3:91`) showing assigned shift, passenger manifest, driver capacity/schedule input, and shift acceptance toggle (`PATCH /api/shuttle/shifts`).

#### [NEW] [src/app/home-care/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/home-care/page.tsx)
- Resident view matching `/home-care` (`3:51`): Elderly Check-in / Handicap Assistance cards, cross-links to `/take-shuttle` and `/calendar`, `Schedule Home Care Appointment` form (service type, date, time slot, address, notes), and `Your Feedback Matters` rating + comments form.
- Volunteer/Admin Ticket Queue section (`SRS 4.3 REQ-2`): lists `OPEN` home-care requests with `[ Accept Request ]` and requester contact info.

---

### Work Package 6: Donations, Payment & Admin Ledger (`WBS 1.1.3, 1.2.1`, Milestone 3)

#### [NEW] [src/app/donations/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/donations/page.tsx) & [src/app/donationsadmin/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/donationsadmin/page.tsx)
- `/donations`: Amount selector (`$10`, `$25`, `$50`, `Custom`), `One-time / Monthly` toggle, and **Public vs. Anonymous** option (`SRS 4.5 REQ-1`), routing to `/payment?donationId=...`.
- `/donationsadmin`: Admin-guarded financial dashboard matching `/donationsadmin` (`3:26`): total raised, annual goal progress bar, monthly chart, campaign breakdown, and paginated donor ledger where anonymous donations display `"Anonymous Donor"` (`SRS 5.3`).

#### [NEW] [src/app/payment/page.tsx](file:///c:/Users/gandh/CS329/agentSetup/src/app/payment/page.tsx)
- Simulated checkout matching `/payment` (`3:71`): displays itemized subtotal/fee/total from the linked donation or room rental (or standalone service selection), validates card format/expiry/CVV/zip, records `PaymentTransaction` (last 4 digits only) + marks booking/donation `CONFIRMED`/`PAID`, and renders a **Tax/Booking Receipt** (`SRS 4.5 REQ-2`).

---

## Verification Plan

### Automated Tests
1. **Unit & Business-Rule Tests (Vitest):**
   - `npm test` covering:
     - Room double-booking rejection (`RoomBooking` conflict check).
     - Class & Event capacity limits (rejects enrollment when `enrolledCount >= capacity`).
     - Paid-before-confirmed rule (`RoomBooking` stays `PENDING_PAYMENT` until `/api/payments` succeeds).
     - Anonymous donor masking in `/api/donations` admin responses.
     - Role guard checks (Admin-only `/make-event` and `/donationsadmin`).
2. **Typecheck, Lint & Production Build:**
   - `npx prisma validate`
   - `npm run lint`
   - `npm run build` (ensures Next.js App Router compiles with zero TypeScript or bundling errors and handles page refreshes cleanly).

### Browser & Visual Parity Verification
1. Start the local Next.js server (`npm run dev` / `npm run start`) and test in Chrome via browser automation + visual screenshots:
   - Walk through all 3 role journeys: **Resident** (Login → Class Enroll → Home Care Request → Shuttle Request → Space Rental → Simulated Payment → Donation + Receipt), **Volunteer** (Login → Teach Class → Drive Shuttle shift acceptance → Accept Home Care ticket), **Admin** (Login → Make Event → Calendar verification → Donations Admin ledger).
   - Verify keyboard-only navigation (`Tab`, `Enter`, `Esc`), mobile viewport (`375×812`) sidebar drawer layout, empty/error form validation states, and zero console errors or exposed secrets.
   - Compare rendered page screenshots at desktop width against the 16 `BCS-Prototype` Figma reference frames.
2. Create `README.md` handoff note and `walkthrough.md` test report per `opencode_figma_prototype_guide.md` Steps 6–9 before deployment approval.
