# Step 4: Build & Test Plan

Prepared per [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md#L73-L88).

## 1. Lightweight Stack & Hosting
- **Stack:** **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Prisma ORM (SQLite) + Vitest** — chosen because SRS §3.2 mandates Next.js, Tailwind maps directly to the Figma design tokens, and Prisma + SQLite enables zero-config local CRUD persistence and business-rule tests.
- **Setup Commands:**
  - `npm install`
  - `npx prisma generate && npx prisma db push && npx tsx prisma/seed.ts`
  - `npm run dev` (local) / `npm test && npm run lint && npm run build` (verification)
- **Hosting Target:** **Vercel** (Hobby free tier, `$0/mo`, deploys via Vercel CLI or GitHub repo; requires switching `DATABASE_URL` in `prisma/schema.prisma` from local SQLite file to a hosted database before production publish).

## 2. Work Packages

| Package | WBS ID | Milestone | Deliverable | Acceptance Check |
|---|---|---|---|---|
| **WP1: Foundation & Schema** | `1` | M1 (Setup) | Next.js + Tailwind design tokens, `AppShell`, `PageHeader`, `prisma/schema.prisma`, `seed.ts` | `npx prisma db push` & `seed.ts` succeed; app boots cleanly |
| **WP2: Auth & Home Hub** | `1, 1.2.2` | M1 (Core Shell) | `/login`, `/`, `SessionContext`, `/api/auth/session` | Demo login sets role cookie; Home shows 4 service cards + live counts |
| **WP3: Classes Module** | `1.1.2` | M2 (Core Features) | `/classes`, `/take`, `/teach`, `/api/classes/**` | Filterable catalog, capacity-checked enrollment, class creation & removal |
| **WP4: Events, Calendar & Rentals** | `1.1.1, 1.2.3` | M2 (Core Features) | `/events`, `/calendar`, `/make-event`, `/book-event`, `/spacerental`, `/api/events/**`, `/api/rentals` | Admin-only event creation, RSVP capacity check, room double-booking blocked (`409`) |
| **WP5: Shuttle & Home Care** | `1.1.4` | M3 (Charity & Transit) | `/take-shuttle`, `/drive-shuttle`, `/home-care`, `/api/shuttle`, `/api/home-care` | Route timetable, ride requests, driver shift toggle, care requests, volunteer ticket queue |
| **WP6: Donations & Payment** | `1.1.3, 1.2.1` | M3 (Finances) | `/donations`, `/donationsadmin`, `/payment`, `/api/donations`, `/api/payments` | Anonymous masking verified, simulated payment confirms bookings/donations & issues receipt |
| **WP7: QA & Handoff** | `1` | M4 (`12/10/2026`) | Vitest unit suite, lint, build, browser QA across desktop & `375×812` mobile, `README.md`, `step6-test-report.md` | All automated + browser checks pass or documented as accepted gaps |

## 3. Accessibility, Mobile & Error-State Standards
- **Keyboard access:** Semantic `<button>`, `<Link>`, `<label htmlFor>`, `Esc` closes Search/Role/Mobile menus, visible `3px solid #1E56A0` focus rings.
- **Mobile layout:** Responsive `1-col` → `2/3-col` Tailwind grids + slide-over navigation drawer below `1024px`.
- **Empty & error states:** Empty filter reset state on `/classes`, inline `role="alert"` validation banners on forms, `403` role prompts on Admin/Volunteer-restricted pages, and `409` lock states on full classes and booked room slots.

## 4. Definition of Done
- All 16 Figma-referenced routes and all SRS `REQ-*` features implemented with real DB persistence (except explicitly mocked login & payment).
- `npm test`, `npm run lint`, and `npm run build` pass with zero errors.
- Live browser QA confirms main journeys, keyboard navigation, mobile viewport, error states, zero console errors, zero exposed secrets, and visual alignment against the Figma frames.
