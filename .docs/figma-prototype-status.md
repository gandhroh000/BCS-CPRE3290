# Figma Prototype Status (BCS-Prototype)

## Context
- Figma Prototype Design: https://www.figma.com/proto/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-3&t=4C99XOCm9atwc5EH-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=3%3A3&show-proto-sidebar=1 
- **Design file (editable target)**: [BCS-Prototype](https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-3&t=FHtrKwKZdVMDBerz-1 )
  - `fileKey`: `mxgGlxmSp7jfIVrhvnK7bm`, Page: `Page 1` (`0:1`)
- **Site/reference file (inaccessible via MCP)**: `j6qUEkWWdAEEOaSKo6dmdv` - access denied; Phase 2 parity skipped. User stated interactions are rectangles going to different images/views.
- **Auth user**: Rohit (`rgandhe@iastate.edu`)
- **Status file**: `.docs/figma-prototype-status.md`

## Screens (Page 1)
| Section | Frame ID | Frame |
|---|---:|---|
| Home `3:18` | `3:3` | DesktopUser |
| /donations `3:24` | `3:20` | Desktop |
| /donationsadmin `3:29` | `3:26` | Desktop |
| /classes `3:36` | `3:31` | Desktop |
| /take-shuttle `3:41` | `3:38` | Desktop |
| /events `3:49` | `3:43` | Desktop |
| /home-care `3:55` | `3:51` | Desktop |
| /teach `3:62` | `3:57` | Desktop |
| /take `3:69` | `3:64` | Desktop |
| /payment `3:75` | `3:71` | Desktop |
| /calendar `3:82` | `3:77` | Desktop |
| /spacerental `3:89` | `3:84` | Desktop |
| /drive-shuttle `3:95` | `3:91` | Desktop |
| /make-event `3:102` | `3:97` | Desktop |
| /login `3:108` | `3:104` | Desktop |
| /book-event `3:115` | `3:110` | Desktop |

## Progress completed

### Phase 1 — Existing view connections (done)
- Audited 48 existing hotspot nodes; all were `ON_CLICK -> NAVIGATE` with `destinationId: null`.
- **47 wired**, **2 failed** as expected (same-frame nav): Home `3:14`, `3:5` -> `3:3`.

Key mappings (inferred marked *):
- Home: Classes `3:6->3:31`, Donations `3:7->3:20`, Home Care `3:8->3:51`, Space Rental `3:9/3:10->3:84`, Shuttle `3:11->3:38`, Calendar `3:12->3:77`, Admin `3:13->3:26`*, small top-right `3:17->3:104`*, lower CTAs `3:15->3:51`*, `3:16->3:20`*.
- Donations: Home `3:23->3:3`, Payment `3:22->3:71`.
- Donations Admin: Home `3:28->3:3`.
- Classes: Home `3:33->3:3`, Teach `3:34->3:57`*, Attend `3:35->3:64`*.
- Take Shuttle: Home `3:40->3:3`.
- Events: Home `3:47->3:3`*, Make Event `3:46->3:97`*, Book Event `3:48->3:110`*.
- Home Care: Home `3:53->3:3`, bottom CTA `3:54->3:38`*.
- Teach: Home `3:59->3:3`, back `3:60->3:31`*, submit `3:61->3:31`*.
- Take: Home `3:66->3:3`, secondary `3:67->3:31`*, submit `3:68->3:31`*.
- Payment: Home `3:74->3:3`, submit `3:73->3:20`*.
- Calendar: Home `3:81->3:3`, Book Event `3:80->3:110`*, Make Event `3:79->3:97`*.
- Space Rental: Home `3:86->3:3`, secondary `3:87->3:77`*, payment `3:88->3:71`*.
- Drive Shuttle: Home `3:93->3:3`, submit `3:94->3:3`*.
- Make Event: Home `3:100->3:3`, calendar `3:101->3:77`*, submit `3:99->3:77`*.
- Login: left `3:107->3:3`*, right `3:106->3:26`*.
- Book Event: Home `3:114->3:3`, back `3:113->3:43`*, submit `3:112->3:77`*.

### Phase 3 — New interactability (in progress, latest fix applied)
- Added `Interaction/SearchBar` and `Interaction/RoleSwitcher` hotspots to all 16 screens.
- Added `Interaction/Dropdown` hotspots to 8 form-heavy screens: `/take-shuttle`, `/home-care`, `/teach`, `/take`, `/spacerental`, `/drive-shuttle`, `/make-event`, `/book-event`.
- Created **40 per-screen overlays** (sized to each screen) replacing earlier generic overlays.
- Rebuilt all 40 overlay contents with visible backdrop, centered/larger menus, and re-wired menu item reactions; updated role labels/destinations per user request.
- **Home search menu shifted down twice**: `Overlay/Home/Search reult` (`27:2`) menu `y:80 -> 140 -> 220` (current).
- **Dropdown functionality implemented**: upgraded 8 existing placeholder dropdowns with screen-specific labels/actions; added 4 new dropdowns (Donations, Payment, Events, Calendar). Verified via read-only API check: all hotspots/overlays/menus/items wired.

#### Per-screen overlays
| Screen | Search | Role | Dropdown |
|---|---:|---:|---:|
| Home `3:3` | `27:2` | `27:17` | — |
| Donations `3:20` | `27:31` | `27:46` | `35:91` |
| Donations Admin `3:26` | `27:60` | `27:75` | — |
| Classes `3:31` | `27:89` | `27:104` | — |
| Take Shuttle `3:38` | `27:118` | `27:133` | `27:145` |
| Events `3:43` | `27:160` | `27:175` | `35:119` |
| Home Care `3:51` | `27:189` | `27:204` | `27:216` |
| Teach `3:57` | `27:231` | `27:246` | `27:258` |
| Take `3:64` | `27:273` | `27:288` | `27:300` |
| Payment `3:71` | `27:315` | `27:330` | `35:105` |
| Calendar `3:77` | `27:344` | `27:359` | `35:133` |
| Space Rental `3:84` | `27:373` | `27:388` | `27:400` |
| Drive Shuttle `3:91` | `27:415` | `27:430` | `27:442` |
| Make Event `3:97` | `27:457` | `27:472` | `27:484` |
| Login `3:104` | `27:499` | `27:514` | — |
| Book Event `3:110` | `27:528` | `27:543` | `27:555` |

#### Current menu actions
- **Search**: Community Classes → `3:31`, Shuttle Schedule → `3:38`, Home Care Services → `3:51`, Donations → `3:20`
- **Role**: Resident (User) → `3:3` (Home), Volunteer Portal → `3:91` (Drive Shuttle), Admin Finances → `3:26` (Donations Admin)
- **Dropdowns (implemented, heuristic labels/destinations)**:
  - Take Shuttle `3:38` (`27:145`): Route A - Community Loop → `3:38`, Route B - Medical Center → `3:38`, View Full Schedule → `3:77`
  - Home Care `3:51` (`27:216`): Home Check-in → `3:51`, Handicap Assistance → `3:51`, Schedule Shuttle → `3:38`
  - Teach `3:57` (`27:258`): Arts & Crafts → `3:57`, Spanish → `3:57`, View All Classes → `3:31`
  - Take `3:64` (`27:300`): Arts & Crafts → `3:64`, Spanish → `3:64`, View All Classes → `3:31`
  - Space Rental `3:84` (`27:400`): Meeting Room → `3:84`, Equipment Rental → `3:84`, Proceed to Payment → `3:71`
  - Drive Shuttle `3:91` (`27:442`): Route A - Community Loop → `3:91`, Route B - Medical Center → `3:91`, View Schedule → `3:77`
  - Make Event `3:97` (`27:484`): Community Meeting → `3:97`, Class/Event → `3:97`, View Calendar → `3:77`
  - Book Event `3:110` (`27:555`): Community Gathering → `3:110`, Workshop → `3:110`, View Calendar → `3:77`
  - Donations `3:20` (`35:91`, new): One-time Donation → `3:71`, Monthly Donation → `3:71`, View Donation Info → `3:20`
  - Payment `3:71` (`35:105`, new): Credit/Debit Card → `3:71`, Bank Transfer → `3:71`, Return to Donations → `3:20`
  - Events `3:43` (`35:119`, new): Community Meetings → `3:43`, Classes & Workshops → `3:31`, View Calendar → `3:77`
  - Calendar `3:77` (`35:133`, new): Events → `3:43`, Classes → `3:31`, Book Event → `3:110`

## Read-only overlay audit (baseline; no changes made during that audit)
Audit run against live Figma file; checked all `Interaction/*` hotspots, overlay size/visibility, menu bounds, and menu item reactions. **Note: after this audit, Home search was shifted again and dropdowns were upgraded/added (see "Updates after audit").**

- **All 40 overlays present/visible** and sized to their frames; all menus in bounds; all menu items have reactions.
- **Home search**: menu at audit time was `x=476,y=140,w=420,h=244`; now `y=220`.
- **Dropdowns (8 screens at audit time)** — all wired to `OVERLAY`, menu in bounds, items were `CLOSE` placeholders at audit time:

| Screen | Hotspot (x,y,w,h) | Overlay | Menu (x,y,w,h) | Items |
|---|---|---:|---|---|
| Take Shuttle `3:38` | 320,260,360,44 | `27:145` | 480,250,320,200 | Option 1/2/3 → CLOSE |
| Home Care `3:51` | 320,260,360,44 | `27:216` | 352,250,320,200 | Option 1/2/3 → CLOSE |
| Teach `3:57` | 320,260,360,44 | `27:258` | 352,250,320,200 | Option 1/2/3 → CLOSE |
| Take `3:64` | 320,260,360,44 | `27:300` | 336,250,320,200 | Option 1/2/3 → CLOSE |
| Space Rental `3:84` | 320,200,300,44 | `27:400` | 366,250,320,200 | Option 1/2/3 → CLOSE |
| Drive Shuttle `3:91` | 320,260,360,44 | `27:442` | 380,250,320,200 | Option 1/2/3 → CLOSE |
| Make Event `3:97` | 360,260,360,44 | `27:484` | 380,250,320,200 | Option 1/2/3 → CLOSE |
| Book Event `3:110` | 360,260,360,44 | `27:555` | 380,250,320,200 | Option 1/2/3 → CLOSE |

**Audit observations (at audit time):**
- Dropdown hotspot/menu positions are heuristic; on image-based screens the visible dropdown control may not be at `y≈200-260`, so the overlay may appear “wrong” or miss the click target. Visual confirmation needed per screen.
- Dropdown menus sat at `y=250` and may overlap/cover the hotspot area; fine for overlay display but can feel misaligned relative to the actual control.
- Dropdown items were `CLOSE` placeholders at audit time — this explained “clicked option doesn’t take you to the view.” They have since been replaced with functional navigation actions (see below).
- Search/role overlays on non-Home screens have menus at `y=80`; may need same downward shift as Home depending on header layout.

## Updates after audit (changes made)
- Home search menu moved to `y=220` (`27:2`).
- Upgraded 8 existing dropdown overlays with screen-specific labels/actions and rebuilt their menus.
- Added 4 new dropdown hotspots+overlays: Donations `35:91`, Payment `35:105`, Events `35:119`, Calendar `35:133`.
- Read-only verification passed for all 12 dropdowns: hotspot visible, `OVERLAY` nav, overlay size matches frame, menu in bounds, menu items have `NODE` navigation actions.
- Rebuilt **38 input overlay fields** on 11 form screens as transparent, variable-bound `Input/*` frames (`FormInputs` variable collection). Each text node is bound to a string variable (`characters` binding) with placeholder default; overlays use near-transparent fill + blue stroke so they sit over the image's existing boxes. **Image-evaluation limitation**: current model cannot read screenshot images, so positions were not visually tuned per image - user should report misaligned fields for adjustment.

## Input overlay fields (heuristic placement)
| Screen | Frame | Fields (node IDs) |
|---|---:|---|
| Login | `3:104` | Email / Username (`39:2`), Password (`39:4`) |
| Donations | `3:20` | Donor Name (`39:6`), Email (`39:8`), Donation Amount (`39:10`) |
| Payment | `3:71` | Cardholder Name (`39:12`), Card Number (`39:14`), Expiry Date (`39:16`), CVV (`39:18`) |
| Take Shuttle | `3:38` | Full Name (`39:20`), Pickup Location (`39:22`), Preferred Date/Time (`39:24`) |
| Home Care | `3:51` | Full Name (`39:26`), Address (`39:28`), Service Details (`39:30`) |
| Teach | `3:57` | Full Name (`39:32`), Email (`39:34`), Class Topic (`39:36`), Description (`39:38`) |
| Take | `3:64` | Full Name (`39:40`), Email (`39:42`), Class Selection (`39:44`), Notes (`39:46`) |
| Space Rental | `3:84` | Full Name (`39:48`), Email (`39:50`), Date/Time (`39:52`), Space or Equipment (`39:54`) |
| Drive Shuttle | `3:91` | Full Name (`39:56`), Route Preference (`39:58`), Availability (`39:60`) |
| Make Event | `3:97` | Event Title (`39:62`), Date/Time (`39:64`), Location (`39:66`), Description (`39:68`) |
| Book Event | `3:110` | Full Name (`39:70`), Email (`39:72`), Number of Guests (`39:74`), Special Accommodations (`39:76`) |

## Current known issues
1. **Hotspot alignment is approximate** on image-based screens. If user clicks visual search/role/dropdown but hotspot is elsewhere, overlay won't open. Need per-screen visual alignment.
2. **Overlay menu placement is heuristic** (centered/safe positions), not pixel-aligned to each screen's actual control. Home search is at `y=220`; other screens may need similar tuning.
3. **Dropdown options/targets are heuristic**: labels and destinations were assigned by plausible screen intent, but may not match the actual visible field/options. Some options navigate to the same screen (acting as selection acknowledgement) while others navigate to related screens. Visual confirmation needed.
4. **Inferred Phase 1 mappings need visual confirmation**.
5. **Home self-nav hotspots** `3:14`,`3:5` cannot navigate to same frame.
6. **No login input/form states** (filled/error/success).
7. **No site-file parity** (reference file inaccessible).
8. **Overlay background interaction** may be API-limited; verify close-on-click-outside behavior in Figma.
9. **Input overlay alignment/typing**: fields are variable-bound transparent overlays (`FormInputs` collection) placed heuristically because model cannot visually inspect image-based screens. User should verify in Figma prototype that click+type works as expected; if a field is misaligned, report screen + field + desired box position/size for adjustment.

## Pending / TODOs (status updated)

### Resolved in latest pass
1. **Per-image visual inspection & pixel alignment completed across all 16 screens**:
   - Visually inspected every screen via `get_screenshot` and measured exact pixel bounds of form fields, dropdowns, header bars, and buttons.
   - Removed hallucinated `Input/*` and `Interaction/Dropdown` overlays from screens that do not have them (`Donations`, `Events`, `Calendar`, `Space Rental`, `Drive Shuttle`, `Take`, `Login` header).
   - Repositioned and added `Input/*` overlays so all **29 real form fields** sit directly over their visible image boxes (`Login`, `Donations Custom Amount`, `Take Shuttle`, `Home Care`, `Teach` all 6 fields, `Take`, `Payment`, `Make Event`, `Book Event`), and re-verified visually with post-edit screenshots.
2. **Dropdown-backed input entry + Login autopopulation + Clear on navigate away**:
   - Upgraded all 29 `Input/*` fields with conditional white cover (`FilledBg`) + `FormInputs` variable bindings (`*_Filled` booleans) and `ON_CLICK -> OVERLAY` dropdown menus with section-specific sample values + `Clear Field`.
   - **Login (`3:104`)**: Clicking **Email** opens a demo-account dropdown (`Jane Doe`, `Alex Chen`, `Sarah Jenkins`) that auto-fills **Password** (`••••••••••••`) and autopopulates shared Name/Email variables (`Teach_Email`, `Take_Name`, `Take_Email`) across forms.
   - **Clear on navigate away**: Outgoing navigation/submit/cancel/back buttons on form screens reset section-specific `FormInputs` variables (`""` / `false`) while preserving the logged-in user's Name/Email until cleared at Login.
3. **Navigation & hotspot bugs fixed via visual audit**:
   - **Home (`3:3`)**: Removed `3:13` hotspot blocking `Interaction/RoleSwitcher`; aligned Search & Role Switcher.
   - **Classes (`3:31`)**: Fixed swapped `[Take Class]` (`-> 3:64`) and `[Teach / Apply to Instruct]` (`-> 3:57`) on card 1 and wired cards 2–6; added `<- Back to Home`.
   - **Calendar (`3:77`)**: Fixed swapped `[Make Event]` (`-> 3:97`) and `[Book Event]` (`-> 3:110`).
   - **Home Care (`3:51`)**: Moved `3:54` (`[Schedule Shuttle Transportation]`) from `[Book Appointment]` up to its actual button (`-> 3:38`), added `[View Care Schedule Calendar]` (`-> 3:77`), `[Book Appointment]`, and `[Submit Feedback]`.
   - **Space Rental (`3:84`)**: Fixed `<- Back to Home` (`3:87` -> `3:3` instead of `3:77`) and aligned `[Proceed to Payment]`.
   - **Book Event (`3:110`)**: Fixed `<- Back to Calendar` (`3:113` -> `3:77` instead of `3:43`).
   - **Donations (`3:20`)**, **Donations Admin (`3:26`)**, **Events (`3:43`)**, **Make Event (`3:97`)**, **Drive Shuttle (`3:91`)**: Aligned header Search/Role Switcher, `<- Back` buttons, and card CTAs.
   - **Overlay backdrop dismiss**: Added `BackdropClose` (`ON_CLICK -> CLOSE`) to all 29 new input dropdown overlays.
4. **Search Bar, Role Switcher, and Left Sidebar panel navigation completed across all 15 app screens**:
   - **Home (`3:3`) inline dropdowns**: Replaced Home's tall `1372×1460` centered overlays (`27:2`, `27:17`) with inline variable-toggled menus (`Home/SearchDropdown` `67:6` at `x=388, y=76` and `Home/RoleDropdown` `67:31` at `x=872, y=76`, bound to `Home_Search_Open` / `Home_Role_Open` with backdrop close) so they always sit directly beneath the Search bar and `Current Role: Resident` pill without getting cut off in Present mode.
   - **Search Bar (`Overlay/*/Search reult`, 14 subpage overlays)**: Rebuilt with 7 platform-wide routes (`Community Classes -> 3:31`, `Community Events -> 3:43`, `Community Calendar -> 3:77`, `Facility & Space Rentals -> 3:84`, `Shuttle Schedule -> 3:38`, `Home Care Services -> 3:51`, `Donations Portal -> 3:20`), aligned right beneath each screen's SearchBar, highlights `(Current)` screen, clears section variables on navigate, and includes `BackdropClose`.
   - **Role Switcher (`Overlay/*/Switch role`, 14 subpage overlays)**: Rebuilt with 5 role/account routes (`Resident (Home) -> 3:3`, `Volunteer (Shuttle Dispatch) -> 3:91`, `Admin (Donations & Finances) -> 3:26`, `Admin (Event Management) -> 3:97`, `Sign In / Switch Account -> 3:104`), aligned below each screen's RoleSwitcher, clears section variables on navigate, and includes `BackdropClose`.
   - **Sidebar Panel (`Sidebar/*`, 59 total sidebar links across all 15 screens)**: Added clickable box hotspots over every sidebar item that maps to an existing view (skipping non-existent views like Settings/Reports/Greetings/Support), clearing section variables when leaving form views. Programmatic audit verified `0` broken links across all 16 screens.
   - **Logo → Home (`3:3`)**: Added missing logo hotspots on Events (`68:2`), Home Care (`68:4`), Payment (`68:6`), Calendar (`68:8`), Drive Shuttle (`68:10`), and Login (`68:12`), and removed redundant self-nav (`3:14`) on Home; all 15 non-Home views now route to Home from their logo.

### Remaining / Optional
1. **User live test in Figma Present mode**: Walk through Login → form autopopulation → Search/Role/Sidebar cross-navigation → Submit/Back reset to confirm end-to-end flow matches expectations.
2. **Optional login/form validation states** (error/success banners) if required for grading.
3. **Site reference file parity** remains blocked (`j6qUEkWWdAEEOaSKo6dmdv` inaccessible).