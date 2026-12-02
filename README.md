# Best Community Service — Functional Prototype

A full-stack **Next.js (App Router)** functional prototype for **Best Community Services (BCS)**, built from the 16-screen [BCS-Prototype Figma design](https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=0-1) and SE/CPRE 3290 specifications in `.docs/`.

> **Prototype Notice:** This is a **functional course prototype**, not a production deployment. Authentication uses a role-based demo session cookie, and payment checkout is simulated (validates inputs, generates transaction codes, and stores only last-4 card digits).

---

## Purpose & Scope

Best Community Services connects **Residents**, **Volunteers**, and **Administrators** to local resources:
- **In-House Classes (`/classes`, `/take`, `/teach`):** Filterable catalog, capacity-enforced enrollment, instructor proposals, and class listing removal.
- **Events, Calendar & Space Rentals (`/events`, `/calendar`, `/make-event`, `/book-event`, `/spacerental`):** Unified schedule, event RSVP with capacity checks, admin-only event publishing, and facility booking with double-booking prevention plus equipment/catering pricing.
- **Shuttle Transit & Home Care (`/take-shuttle`, `/drive-shuttle`, `/home-care`):** Route timetables, ride requests, volunteer driver shift capacity & dispatch acceptance, home care requests, feedback, and volunteer ticket acceptance.
- **Donations, Checkout & Admin Ledger (`/donations`, `/payment`, `/donationsadmin`):** Public vs. anonymous donations, simulated checkout with receipt generation, and admin fundraising analytics with anonymous donor masking.

---

## Architecture Overview

```mermaid
flowchart LR
  UI["Next.js App Router Pages + AppShell"] --> API["Next.js Route Handlers (/api/*)"]
  API --> Rules["Domain Guards (src/lib/domain.ts)"]
  API --> Prisma["Prisma ORM"]
  Prisma --> DB["SQLite (prisma/dev.db) / DATABASE_URL"]
```

---

## Setup, Run, Test & Build Commands

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client, push schema, and seed demo data
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 3. Run development server (http://localhost:3000)
npm run dev

# 4. Run unit tests, linter, and production build
npm test
npm run lint
npm run build
```

---

## Deployment Notes (Vercel / Cloud Hosting)

- **Build command:** `npx prisma generate && npm run build`
- **Start command:** `npm run start`
- **Environment variable:** `DATABASE_URL` (defaults to `file:./dev.db` locally; for serverless platforms such as Vercel, point `DATABASE_URL` to a hosted PostgreSQL/MySQL/Turso database before publishing).
- **Rollback:** Redeploy the previous build in Vercel Deployments or revert the git commit.

---

## Mocked Features & Future Production Needs

- **Mocked/Simulated:** Demo role sign-on (`/login`, `POST /api/auth/session`) and simulated card checkout (`/payment`, `POST /api/payments`).
- **Production Hardening Still Needed:** Real OAuth/password authentication (e.g., NextAuth/Clerk), live payment gateway (Stripe), transactional email notifications for receipts and confirmations, and managed cloud PostgreSQL/MySQL hosting.
