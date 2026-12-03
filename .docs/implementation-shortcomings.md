# Known Shortcomings & Limitations (Figma Prototype & Full Application)

This document lists the current shortcomings, technical constraints, and gaps across both the **BCS-Prototype** Figma file and the **Next.js** web application in this workspace.

---

## 1. Figma Prototype Shortcomings (`BCS-Prototype`)

### A. Demo Profile & Form Input Limitations
- **No real keyboard text entry:** Standard Figma Design prototypes do not support native `<input>` fields with a text cursor, arbitrary typing, or backspace. All 29 form fields use clickable overlays that populate preset sample strings via `FormInputs` variables.
- **Preset profile scope:** Selecting a demo account on `/login` (`Jane Doe`, `Alex Chen`, `Sarah Jenkins`) auto-fills `Login_Email`, `Login_Password`, and shared user variables (`Teach_Email`, `Take_Name`, `Take_Email`), but other screens do not carry full user profile state (e.g., phone/address) and only offer fixed dropdown examples.
- **Role Switcher vs. Login profile separation:** Switching roles from the top-right `Role Switcher` navigates between Resident, Volunteer, and Admin screens, but does not update the `FormInputs` profile variables set at `/login`.

### B. Visual & Underlying Screenshot Constraints
- **Flattened raster backgrounds:** All 16 Figma screens sit on top of static AI-generated PNGs (`HomeBackground`, `teach`, `home_care`, etc.) rather than editable native Figma components/auto-layout layers.
- **Baked-in image artifacts & open dropdowns:** Several screenshots have permanently baked-in open dropdown menus (`Teach`, `Home Care`, `Make Event`, `Book Event`), fixed placeholder text, or AI-generated sidebar typos (*"Hollidy Assistance"*, *"Usage Fites"*, *"Real Companer"*, *"Pans"*) that overlays can only sit above rather than edit.
- **Static interactive controls:** Radio buttons (`Space Rental`), frequency toggles (`Donations`), star ratings (`Home Care`), and shift switches (`Drive Shuttle`) inside the PNGs do not visually toggle state when clicked in Present mode.
- **No validation, loading, or error states:** Prototype flows assume happy-path clicks and do not model invalid input errors, full-class blocks, or double-booking warnings.

### C. Overlay & Reference Gaps
- **Subpage Search/Role overlays still use centered `OVERLAY` frames:** Only **Home (`3:3`)** was converted to inline variable-toggled dropdowns (`Home/SearchDropdown`, `Home/RoleDropdown`). The 14 subpages still use full-frame centered `OVERLAY` frames, which can shift vertically if a viewer zooms or uses a short browser viewport.
- **Legacy `Interaction/Dropdown` menus:** The 8 non-form/form `Interaction/Dropdown` overlays (`Take Shuttle`, `Home Care`, `Teach`, `Payment`, `Make Event`, `Book Event`) use static menu positions and navigation placeholders rather than updating displayed field text.
- **Inaccessible reference file:** Original Figma Site reference (`j6qUEkWWdAEEOaSKo6dmdv`) returned access denied via MCP, so direct visual parity against that file was skipped.

---

## 2. Full Application Shortcomings (Next.js App)

### A. Authentication & Role Security (`/login`, `AppShell`)
- **Unverified demo session cookie:** `src/app/api/auth/session/route.ts` stores `bcs_session` as a plain, unsigned JSON cookie (`httpOnly: true`) with no password hashing, credential verification, or account registration flow.
- **Unrestricted role switching:** Anyone can switch to `VOLUNTEER` or `ADMIN` from the top-right Role Switcher dropdown (`AppShell.tsx`) for demo purposes. In production, role elevation must be gated behind authenticated server-side permissions.
- **Forgot Password / Remember Me:** Password visibility and "Remember Me" are UI-only on `/login`; there is no real password reset or token expiration flow.

### B. Simulated Checkout & Database Persistence
- **Mocked payment processing (`/payment`):** `POST /api/payments` only checks card digit length (`12–19`), `MM/YY` format, CVV length, and zip code length. There is no Stripe/payment gateway integration, no refunds, and no recurring billing job for `MONTHLY` donations.
- **SQLite local file storage (`prisma/dev.db`):** `prisma/schema.prisma` is configured with `provider = "sqlite"` (`DATABASE_URL="file:./dev.db"`). SQLite works locally, but will not persist data across serverless deployments (e.g., Vercel) without switching the Prisma provider and `DATABASE_URL` to a hosted PostgreSQL or MySQL database.
- **Cross-entity room conflict gap:** `POST /api/rentals` prevents double-booking against confirmed `RoomBooking` rows, and `POST /api/events` prevents overlapping `CommunityEvent` rows, but the two tables do not cross-check each other (an admin event and a room rental in the same room/time are not checked together).

### C. UI, Search & Scope Gaps
- **Static global search index:** The top-bar search (`AppShell.tsx`) filters a static `SEARCH_DIRECTORY` array of pages rather than querying live database records (newly created classes, events, or shuttle requests).
- **Schedule & chart simplifications:** `/calendar` renders schedule cards grouped by type with a Month/Week toggle rather than an interactive day-cell calendar grid; `/donationsadmin` renders goal and campaign progress bars rather than interactive SVG bar/donut charts or CSV export.
- **No real email delivery:** Confirmation messages (class enrollment, shuttle requests, donation tax receipts) appear on-screen only; no SMTP/email service is wired.
- **No standalone Food Bank page:** Deliverable 1 describes a dedicated Community Food Bank page (meals made, volunteer hours, signup), whereas the current app represents Food Bank items inside `/events` and `/calendar` (matching the 16 Figma frames and SRS §4).
- **Placeholder icons instead of photos/maps:** Cards and `/take-shuttle` / `/book-event` use Lucide icons and clean layout cards rather than embedded photography or interactive maps.

### D. Testing & Verification Gaps
- **No live external browser verification run yet:** `vitest` (`5/5` unit tests), `next lint`, `next build`, and a live `next start` HTTP probe (`16/16` routes `200`, `409` rental conflict, `403` non-admin event guard) passed, but end-to-end interactive UI tests (Playwright/Chrome click-through, keyboard tab order, and `375×812` mobile drawer checks) have not been automated or run in an external browser yet.
- **API route integration tests not separated:** Business rules in `src/lib/domain.ts` and `src/lib/auth-shared.ts` have unit tests, while Next.js API route handlers (`src/app/api/**`) were only smoke-tested against the running server rather than covered by a full automated integration suite.
