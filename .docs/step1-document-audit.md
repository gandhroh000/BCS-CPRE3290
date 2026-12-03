# Step 1: Document & MCP Readiness Audit

Prepared per [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md#L19-L47).

## 1. Read (Available & Inspected)
- **Project Narrative & Charter:** [Project Scope (Deliverable 1).md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Project%20Scope%20%28Deliverable%201%29.md) — Project title (*Community Service Website Design and Release*), timeline (`9/29/2026` – `12/10/2026`), MySQL/AWS initial notes, 5 initial subpages.
- **WBS & Scope Baseline:** [Scope Baseline (Deliverable 3).md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Scope%20Baseline%20%28Deliverable%203%29.md) — WBS `1` (`1.1` Core Services: Events `1.1.1`, Classes `1.1.2`, Donate `1.1.3`, Charity `1.1.4`; `1.2` Auxiliary Services: Payment `1.2.1`, Sign On `1.2.2`, Calendar `1.2.3`).
- **Software Requirements Specification:** [SRS-BestCommunityService.docx.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/SRS-BestCommunityService.docx.md) — Version 1.0 (`11/19/2026`), user classes (Administrator, Volunteer, Resident), Next.js framework choice (`§3.2`), functional requirements `4.1`–`4.5`, security/quality/business rules (`§5`).
- **Figma Prototype Deliverable & Design System:** [Final Project Figma Prototype Deliverable.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/Final%20Project%20Figma%20Prototype%20Deliverable.md) — 16 screen descriptions, design tokens (`#1E56A0`, `#163172`, `#D6E4F0`, `#E07A5F`, `#1F2937`, `#4B5563`, `#F9FAFB`, `#81B29A`, `#F2CC8F`, `#2A9D8F`), typography (`Inter`, ≥16px body), hub-and-spoke navigation, cross-module flows.
- **Figma Prototype Audit Log:** [figma-prototype-status.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/figma-prototype-status.md) — Complete 16-frame inventory (`BCS-Prototype`, `fileKey: mxgGlxmSp7jfIVrhvnK7bm`) and interactive prototype wiring status.
- **Figma MCP Tools:** Verified working (`create_session`, `whoami`, `get_metadata`, `get_screenshot`, `use_figma`).
- **Canonical 16 Figma Frame Links (`BCS-Prototype`):**
  - Home (`3:3`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-3
  - Donations (`3:20`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-20
  - Donations Admin (`3:26`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-26
  - Classes (`3:31`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-31
  - Take Shuttle (`3:38`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-38
  - Events (`3:43`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-43
  - Home Care (`3:51`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-51
  - Teach (`3:57`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-57
  - Take (`3:64`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-64
  - Payment (`3:71`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-71
  - Calendar (`3:77`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-77
  - Space Rental (`3:84`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-84
  - Drive Shuttle (`3:91`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-91
  - Make Event (`3:97`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-97
  - Login (`3:104`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-104
  - Book Event (`3:110`): https://www.figma.com/design/mxgGlxmSp7jfIVrhvnK7bm/BCS-Prototype?node-id=3-110

## 2. Missing or Unreadable
- **Reference Figma Site file (`j6qUEkWWdAEEOaSKo6dmdv`):** Access denied via Figma MCP (read/replaced by editable `BCS-Prototype` file `mxgGlxmSp7jfIVrhvnK7bm`).
- **Mid-project milestone dates & budget:** Deliverable 1 lists `Budget Information: (Unknown)` and interim milestone dates `(Unknown, due dates not yet posted)`.
- **Grading rubric & risk register:** Optional artifacts from Step 1 are not present in `.docs/`.
- **Mobile Figma layouts:** `BCS-Prototype` contains desktop frames only (`991px`–`1521px` wide); no dedicated mobile frames exist in Figma.
- **Dedicated Food Bank Figma screen:** Deliverable 1 mentions a Food Bank subpage, which is absent from `BCS-Prototype` and SRS §4 system features (represented instead as Calendar/Event items).

## 3. Unclear (Resolved via Plan Approval)
- **Database engine (`MySQL` vs. `SQLite`):** Resolved in approved plan — Prisma + local SQLite for zero-config execution, switchable via `DATABASE_URL`.
- **Hosting platform & budget (`AWS` vs. `Vercel`):** Resolved in approved plan — Vercel-ready config; deployment remains gated until explicit release approval (Steps 7–8).
- **Auth & payment depth:** Resolved in approved plan — role-based demo session cookie (`Resident`, `Volunteer`, `Admin`) and simulated checkout storing last-4 digits + transaction code.
