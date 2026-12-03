# Step 7: Pre-Deploy Release Checklist (Vercel — Not Published)

Prepared per [opencode_figma_prototype_guide.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/opencode_figma_prototype_guide.md#L125-L135) and [step4-build-plan.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/step4-build-plan.md#L11).
**Current status:** Local build only — nothing has been published, pushed, created, or billed.

---

## 1. Platform & Build Configuration Verified

| Setting | Verified Value / Behavior | Source / Notes |
|---|---|---|
| **Approved Hosting Platform** | **Vercel** | [step4-build-plan.md](file:///c:/Users/gandh/CS329/agentSetup/.docs/step4-build-plan.md#L11) |
| **Build Command** | Repo script: `npm run build` (`next build`); **Vercel Build Command:** `npx prisma generate && npm run build` | [package.json](file:///c:/Users/gandh/CS329/agentSetup/package.json#L7); generating Prisma Client during build prevents cached `node_modules` client mismatches |
| **Output Folder** | `.next` (Next.js App Router default; leave Vercel Output Directory unset / framework default) | [next.config.ts](file:///c:/Users/gandh/CS329/agentSetup/next.config.ts), [.gitignore](file:///c:/Users/gandh/CS329/agentSetup/.gitignore#L2) |
| **Runtime Version** | Local: **Node.js `v24.22.1`** (`npm 12.2.1`); `@types/node: ^22.14.0`; Vercel recommendation: **Node `22.x` LTS** (or `24.x`, unpinned in `package.json`) | Checked via `node -v`; no `.nvmrc` or `"engines"` set |
| **Environment Variables** | `DATABASE_URL` (local `.env` uses `file:./dev.db`; **no API keys/secrets required**) | [.env](file:///c:/Users/gandh/CS329/agentSetup/.env); enter `DATABASE_URL` directly in Vercel Dashboard / CLI prompt (never in chat) |
| **Database Caveat for Serverless** | [prisma/schema.prisma](file:///c:/Users/gandh/CS329/agentSetup/prisma/schema.prisma#L5-L8) currently uses `provider = "sqlite"` (`file:./dev.db`). **SQLite will NOT persist writes across Vercel serverless functions** (ephemeral/read-only filesystem). Switch `provider` to `postgresql` (e.g., free-tier Neon / Supabase / Vercel Postgres) and set `DATABASE_URL` in Vercel before production data persistence works. | Local SQLite DB is gitignored (`/prisma/*.db`) |
| **Inner-Page Refresh Behavior** | **Confirmed:** All 16 App Router pages (`/`, `/login`, `/classes`, `/take`, `/teach`, `/events`, `/calendar`, `/make-event`, `/book-event`, `/spacerental`, `/take-shuttle`, `/drive-shuttle`, `/home-care`, `/donations`, `/donationsadmin`, `/payment`) render as direct Next.js routes (`RootLayout` reads session cookie server-side; verified HTTP `200` on direct URL loads & Chrome reload of `/take?classId=...`). | Live check on `next start -p 3012` (`task-444`, browser `b7b34710`); API data after refresh on Vercel depends on hosted `DATABASE_URL` |
| **Git Repo vs. Direct Folder Deploy** | **Can deploy straight from this folder** via Vercel CLI (`npx vercel` -> `npx vercel --prod`) without pushing to Git. (A local `.git` repo with `origin` `https://github.com/gandhroh000/BCS-CPRE3290.git` exists, so Git-connected deploys are optional; `.vercel/` is not linked yet and global `vercel` CLI is not installed on `PATH`.) | Checked `.git`, `.vercel`, `git remote -v`, `Get-Command vercel` |

---

## 2. Deployment Target Parameters (Fill / Confirm Before Step 8)

- **Account & Project:** `<ACCOUNT_AND_PROJECT>` (your existing Vercel Hobby account, e.g., `<your-vercel-username>/best-community-service` — must be signed in locally via `npx vercel login` in browser without sharing tokens in chat)
- **Visibility:** `<VISIBILITY>` — Note: Vercel Hobby Tier **Production** URLs (`*.vercel.app`) are **Public**; **Preview** deployments can stay **Public** or enable Vercel Authentication Protection in Dashboard if preferred.
- **Cost:** **\$0 / month** (`COST_LIMIT`: **\$0** on Vercel Hobby free tier; confirm no paid add-ons are selected).

---

## 3. Exact Pre-Deploy & Deploy Checklist (Not Executed Yet)

1. **[ ] Authenticate CLI locally (user action / browser OAuth):** Run `npx vercel login` in your terminal (opens browser OAuth; never paste tokens into chat).
2. **[ ] Resolve serverless DB target (recommended before live publish):** Either connect a free-tier PostgreSQL DB (update `provider = "postgresql"` in `prisma/schema.prisma` and add `DATABASE_URL` directly via `npx vercel env add DATABASE_URL` or Vercel Dashboard) — or approve deploying UI-only preview knowing SQLite writes will fail/reset on serverless.
3. **[ ] Link folder to existing project / confirm name (no push needed):** Run `npx vercel link` in `c:\Users\gandh\CS329\agentSetup` selecting `<ACCOUNT_AND_PROJECT>` with Framework Preset `Next.js`, Build Command `npx prisma generate && npm run build`, Output Directory default (`.next`), Node `22.x`.
4. **[ ] Optional Preview Deploy & Smoke Test:** Run `npx vercel` (preview URL), verify `/` and refreshing an inner route (e.g., `/classes`, `/events`).
5. **[ ] Production Deploy (requires explicit Step 8 approval):** Run `npx vercel --prod`.
6. **[ ] Post-Deploy Check:** Load the live URL, hard-refresh inner pages (`/classes`, `/spacerental`, `/home-care`), check console/images/links, and run one happy-path journey.

---

## 4. How to Undo / Roll Back

- **Roll back to an earlier deployment:** In Vercel Dashboard -> *Deployments* -> select previous working deployment -> *Promote to Production* (or run `npx vercel rollback <previous-deployment-url>`).
- **Take the site offline / delete the deployment:** Run `npx vercel remove <deployment-or-project-name>` or delete the project in Vercel Dashboard -> *Settings* -> *Delete Project*.
- **Local impact:** Undoing on Vercel does **not** touch this local workspace folder, `.git` history, or `prisma/dev.db`.
