# Step 2: Figma Design Map (`BCS-Prototype`)

Prepared per [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md#L49-L59) from direct `get_screenshot` and `use_figma` inspection of `mxgGlxmSp7jfIVrhvnK7bm` (`Page 1`, `0:1`).

## 1. Table of Screens

| Screen | Frame ID | Size (px) | Shared Chrome | Figma-Shown Interactions | Inferred / Upgraded Interactions | States Shown in Figma |
|---|---|---|---|---|---|---|
| Home | `3:3` | `1372×1460` | Top header, search, role pill, 6-item sidebar | Card CTAs (`Book Space`, `Shuttle`, `Home Care`, `Donations`), Banner (`Calendar`), Avatar (`Login`) | Inline `Home/SearchDropdown` & `Home/RoleDropdown` | Default populated dashboard only (no empty/loading/error) |
| Donations | `3:20` | `1280×1080` | Top header, back btn, sidebar | `$10`/`$25`/`$50`/`Custom Amount`, One-time/Monthly toggle, `Continue to Payment` | `Custom Amount` dropdown overlay (`$100/$250/$500`) | Static `UNSELECTED` chips; no error/receipt state |
| Donations Admin | `3:26` | `1521×1080` | Top header, back btn, sidebar | `Back to Admin Dashboard`, `Volunteers` sidebar link | Search & Role overlays | Seeded KPIs, bar chart, donut chart, ledger table |
| Classes | `3:31` | `1024×1024` | Top header, back btn, sidebar | `[Take Class]` → `/take`, `[Teach / Apply]` → `/teach` across 6 cards | Sort/Category/Schedule dropdowns, Grid/List toggle | Static 6-card grid; no full-capacity or empty state |
| Take Shuttle | `3:38` | `1280×1080` | Top header, back btn, sidebar | Timetable (`101–103`), Pickup/Drop-off/Date/Time inputs, `[Schedule Ride]` | Dropdown-backed field values + clear on navigate | Static timetable + form; no confirmation/error |
| Events | `3:43` | `1024×1024` | Top header, back btn, sidebar | `+ Make Event` → `/make-event`, `[Book Event / Attend]` → `/book-event` | Category badges & Search/Role overlays | 6 populated event cards only |
| Home Care | `3:51` | `1024×1024` | Top header, back btn, sidebar | `[Schedule Shuttle]` → `/take-shuttle`, `[View Care Calendar]` → `/calendar`, Appointment & Feedback forms | Date/Time/Notes/Comments dropdowns; Volunteer queue added per SRS | Baked-in open Service Type dropdown in PNG |
| Teach | `3:57` | `1024×1024` | Top header, back btn, sidebar | `Select Class to Teach`, 6 form inputs, `[Submit Teaching Proposal]` | Dropdown-backed inputs + email autopopulation from Login | Baked-in open dropdown in PNG; no validation errors |
| Take | `3:64` | `991×1024` | Top header, back btn, sidebar | Seat bar (`80%`, `4 seats remaining`), Name/Email/Accommodations, `[Confirm Registration]` | Autopopulated Name/Email from Login; dropdown notes | Single seeded class preview only |
| Payment | `3:71` | `1120×1018` | Top header, back btn, sidebar | Category dropdown, `$10/$25/$50/Custom`, Card/Expiry/CVV/Zip, `[Complete Payment]` | Dropdown test card values + itemized summary | `$0.00` summary placeholder; no receipt state |
| Calendar | `3:77` | `1165×1144` | Top header, back btn, sidebar | `[Make Event]` → `/make-event`, `[Book Event]` → `/book-event` | Month/Week toggle & category filter | Static Oct 2023 grid in PNG |
| Space Rental | `3:84` | `1052×1080` | Top header, back btn, sidebar | Rate radios, Date/Time slots, Equipment/Catering add-ons, `[Proceed to Payment]` | Locked-slot double-booking prevention in app | Static pricing summary (`$379.50`) |
| Drive Shuttle | `3:91` | `1080×1080` | Top header, back btn, sidebar | Assigned shift card, Passenger manifest table, `[Accept Dispatch Shift]` | Driver capacity/availability inputs in app | Static `OFF` toggle |
| Make Event | `3:97` | `1080×1080` | Top header, back btn, sidebar | Title, Category, Start/End, Room, Capacity, `[Publish Event to Calendar]`, `Cancel` | Room overlap check & Admin role guard in app | Baked-in open Category dropdown in PNG |
| Login | `3:104` | `1280×714` | Centered card (no header) | Email/Password inputs, `Login as Resident`, `Login as Admin / Volunteer` | Demo-account dropdown auto-filling password & forms | Static placeholders; no invalid-email error |
| Book Event | `3:110` | `1080×1080` | Top header, back btn, sidebar | Event summary + map, Attendees dropdown (`1`, `2`, `3+`), Accommodations, `[Confirm]` | Live capacity deduction in app | Baked-in open Attendees dropdown in PNG |

## 2. Shared Components, Colors, Fonts & Assets
- **Shared Chrome:** Unified Top Header (Brand logo → Home, Global Search bar, Role Switcher pill) + Left Sidebar (`#1E56A0` active pill, `#4B5563` inactive items) + Breadcrumb & `← Back` bar.
- **Colors:** `primary/500` `#1E56A0`, `primary/600` `#163172`, `primary/100` `#D6E4F0`, `secondary/500` `#E07A5F`, `neutral/900` `#1F2937`, `neutral/700` `#4B5563`, `neutral/100` `#F9FAFB`, Badges `#81B29A` / `#F2CC8F` / `#2A9D8F`.
- **Typography:** `Inter`, ≥16px body, 24px H1, 20px card titles.
- **Assets in Figma:** All 16 Figma screens use flattened Gemini Notebook PNGs as backgrounds (`HomeBackground`, `*_view_v2 1`); no standalone vector icon library or photo assets are exported in the Figma file.

## 3. Numbered User Journeys
1. **Sign-On & Role Selection:** `/login` → pick Resident or Admin/Volunteer → `/` (or `/donationsadmin` / `/drive-shuttle`).
2. **Class Discovery & Enrollment:** `/` → `/classes` → filter/select class → `/take` → confirm enrollment → `/classes`.
3. **Volunteer Class Proposal:** `/` → `/classes` → `/teach` → choose existing or `"Teach a New Class"` → submit → `/classes`.
4. **Event Discovery, Creation & Booking:** `/` → `/calendar` or `/events` → (Admin) `/make-event` → `/calendar` → `/book-event` → confirm RSVP.
5. **Facility Rental & Checkout:** `/` → `/spacerental` → pick rate, date, open time slot, add-ons → `/payment` → confirm & lock slot.
6. **Shuttle Transit & Driver Dispatch:** `/` → `/take-shuttle` → view routes/ETA & submit ride request; Role Switcher (`Volunteer`) → `/drive-shuttle` → review manifest & accept shift.
7. **Home Care & Cross-Module Transit:** `/` → `/home-care` → book appointment or submit feedback, or jump to `/take-shuttle` / `/calendar`; Volunteer accepts open ticket.
8. **Donations & Admin Ledger:** `/` → `/donations` → select amount, frequency, public/anonymous → `/payment` → receipt; Role Switcher (`Admin`) → `/donationsadmin`.

## 4. Visual & Design Gaps Flagged
- **No mobile layouts in Figma** (`375px` width must be designed/verified in the web app via responsive Tailwind grids and mobile drawer).
- **AI-generated sidebar inconsistencies & typos in Figma PNGs** (*"Hollidy Assistance"*, *"Usage Fites"*, *"Real Companer"*, *"Pans"*) replaced with the canonical 6-item sidebar in the web app.
- **Missing states in Figma:** Empty search/filter states, form validation errors, loading indicators, capacity-full disabled states, double-booked slot lock states, Volunteer Home Care ticket queue (`SRS 4.3 REQ-2`), Anonymous donation toggle (`SRS 4.5 REQ-1`), and Tax Receipt screen (`SRS 4.5 REQ-2`).
