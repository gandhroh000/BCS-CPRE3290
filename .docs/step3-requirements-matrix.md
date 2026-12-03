# Step 3: Requirements-to-Screen Traceability Matrix

Prepared per [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md#L61-L71).

## 1. Requirement Mapping Table

| Requirement ID | Screen | Expected Behavior | WBS ID | Mode | Acceptance Check |
|---|---|---|---|---|---|
| `SRS 4.1 REQ-1` | `/classes` | Filterable catalog of available community classes (sort, category, schedule, grid/list) | `1.1.2` | Real DB | Selecting category/day filters visible class cards and supports empty-state reset |
| `SRS 4.1 REQ-2` | `/classes`, `/take` | Enroll in classes below capacity; block enrollment when full | `1.1.2.2` | Real DB | `POST /api/classes/[id]/enroll` increments enrollment count; returns `409` when `enrolled >= capacity` |
| `SRS 4.1 REQ-3` | `/teach`, `/classes` | Volunteer to teach existing or new class, set schedule/capacity, and remove own listing | `1.1.2.1` | Real DB | `POST /api/classes` publishes new class; `DELETE /api/classes/[id]` removes listing for instructor/Admin |
| `SRS 4.2 REQ-1` | `/calendar`, `/events` | Public calendar & flyer board showing scheduled events and classes | `1.1.1`, `1.2.3` | Real DB | All seeded and newly published events/classes render on `/events` and `/calendar` |
| `SRS 4.2 REQ-2` | `/make-event` | Admin-only event creation with room/time conflict check, published to calendar | `1.1.1.1` | Real DB | Non-Admin gets `403`; Admin publishes non-conflicting event (`201`) and sees it on `/calendar` |
| `SRS 4.2 REQ-3` | `/spacerental`, `/payment` | Book room, equipment (`+$75`), and catering (`+$150`), calculate total + 10% tax, pay to confirm | `1.1.1.2`, `1.1.1.3`, `1.2.1` | Real DB + Simulated Payment | Booking stays `PENDING_PAYMENT` until `/api/payments` succeeds; confirmed slot returns `409` if re-booked |
| `SRS 4.3 REQ-1` | `/home-care` | Submit home care request (service type, date, time slot, address, notes, email) | `1.1.4.2` | Real DB | `POST /api/home-care` persists `OPEN` ticket and displays confirmation |
| `SRS 4.3 REQ-2` | `/home-care` | Volunteers/staff view open care tickets, see contact info, and accept tickets | `1.1.4.2` | Real DB | Volunteer/Admin clicks `Accept Care Request` (`PATCH /api/home-care`) and status updates to `ACCEPTED` |
| `SRS 4.4 REQ-1` | `/drive-shuttle` | Volunteer driver sets shift window, max capacity, availability, and accepts dispatch shift | `1.1.4.1` | Real DB | `POST /api/shuttle` (`DRIVER_SHIFT`) saves capacity/schedule and toggles shift acceptance |
| `SRS 4.4 REQ-2` | `/take-shuttle` | View active shuttle routes, hours, capacity, delay/ETA status, and request a ride | `1.1.4.1` | Real DB | Timetable renders routes `101–103`; ride request form saves `ShuttleRideRequest` |
| `SRS 4.5 REQ-1` | `/donations`, `/donationsadmin` | Donate publicly or anonymously; anonymous donors never identified | `1.1.3` | Real DB | Checking `Donate Anonymously` masks donor name/email as `Anonymous Donor` in `/api/donations` and `/donationsadmin` |
| `SRS 4.5 REQ-2` | `/payment` | Upon completed donation/payment, issue receipt with TX code and receipt number | `1.1.3`, `1.2.1` | Simulated Checkout + Real DB | `POST /api/payments` stores last-4 card digits only, updates donation to `COMPLETED`, renders printable receipt |
| `SRS 5.1` | `/payment` | Payment data validated server-side; only last-4 card digits + TX code persisted | `1.2.1` | Real API + Simulated Gateway | Full card number & CVV are never stored in `PaymentTransaction` |
| `SRS 5.2` | All screens | Accessible UI for elderly/disabled users (`>=16px` body, high contrast, keyboard nav, mobile drawer) | `1` | Real UI | Visible focus outlines, semantic labels, responsive mobile drawer at `375×812` |
| `SRS 5.3` | `/make-event`, `/spacerental`, `/donationsadmin` | Business rules: Admin-only events/finances, no double-booked rooms, paid before confirmed, costs visible | `1.1.1`, `1.1.3`, `1.2.1` | Real DB + Unit Tests | Verified by Vitest (`domain.test.ts`) and live API guards (`403`, `409`) |
| `PROPOSED-1` | `/login`, Header | Role-based demo sign-on and header Role Switcher (`Resident`, `Volunteer`, `Admin`) | `1.2.2` | Mocked Session | Cookie `bcs_session` switches role context and pre-fills form names/emails |
| `PROPOSED-2` | `/book-event` | Event RSVP form with attendee count (`1–4`) and special accommodations | `1.1.1` | Real DB | `POST /api/events/[id]/book` enforces remaining spots and decrements availability |
| `PROPOSED-3` | `/home-care` | Star rating + feedback comment submission | `1.1.4.2` | Real DB | `POST /api/home-care` (`FEEDBACK`) stores `CareFeedback` |

## 2. Conflicts, Missing Screens & Out-of-Scope Items
- **Conflicts resolved:**
  - `Deliverable 1` specified MySQL + AWS; `SRS §3.2` specified Next.js; `opencode_figma_prototype_guide.md` recommended lightweight local/mocked boundaries. Resolved with **Next.js + Prisma (SQLite locally, `DATABASE_URL` portable)** and Vercel-ready config.
  - Figma screenshot sidebars contained AI-generated mismatches/typos; unified on the **6-item canonical sidebar** from `Final Project Figma Prototype Deliverable.md`.
- **Missing Figma screens added in app:**
  - Volunteer Home Care Ticket Queue (`SRS 4.3 REQ-2`) added to `/home-care`.
  - Anonymous Donation toggle (`SRS 4.5 REQ-1`) added to `/donations`.
  - Printable Tax/Booking Receipt (`SRS 4.5 REQ-2`) added to `/payment`.
- **Out of Scope (deferred for v1 functional prototype):**
  - Standalone **Community Food Bank** statistics/signup page (Deliverable 1) — kept as Food Bank events on `/events` & `/calendar`.
  - Real payment gateway (Stripe), real password/OAuth auth, and automated SMTP email delivery.
