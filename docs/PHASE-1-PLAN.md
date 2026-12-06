# Phase 1 — Inspection & Architecture Plan

> Project: Personal portfolio + admin CMS for Mohmmad Monir
> Target: `https://zaman.gt.tc/` (domain decision pending)
> Date: 2026-12-05
>
> Note: the visual layer was later restyled to a fixed-sidebar, dark charcoal + lime design. The architecture, API, and CMS described here are unchanged.

---

## 1. Inspection findings

### 1.1 Workspace

| Item | Finding |
|---|---|
| Path | `F:\Lelin\portfolio` |
| Git | Not initialized |
| Existing code | None — only `portfolio_site_build_spec.md` |
| Extra file | `New Text Document.txt` contains **live credentials in plaintext** (see §2) |
| Local tooling | Node v26.14.0, npm 11.21.3, Git 2.56.1 — all present |

### 1.2 Live site (`zaman.gt.tc`)

- Served behind an InfinityFree-style JavaScript cookie challenge (anti-bot).
- Page is a client-rendered SPA; the HTML shell and the 410 KB JS bundle contain **no personal content**.
- All SEO metadata is still the template's:
  - `<title>Portfolio by Zaman</title>`
  - canonical / OG / Twitter URLs → `ryanbalieiro.github.io/react-portfolio-template`
  - meta author → "Ryan Balieiro"
  - description → "A futuristic react portfolio template…"
- Conclusion: the current site is the **stock "React Portfolio Template" by Ryan Balieiro**, barely customised (title only).
- **Nothing worth preserving** in code, design, or metadata. A full rebuild is correct and avoids inheriting template attribution.

### 1.3 Implications

- No migration constraints; greenfield as agreed.
- The old site's only asset of value is the domain name.
- The current SEO is actively harmful (wrong canonical/author); the rebuild fixes this.

---

## 2. Security finding — exposed credentials ⚠️

`New Text Document.txt` (project root) contains, in plaintext:

- A MongoDB Atlas connection string **including the database user password**
- A Google Gemini API key

Risks:

1. If `git init` + `git add .` happens before `.gitignore`, these are committed and permanent in history.
2. The file is easy to accidentally upload or share.
3. The values were also transmitted through this chat session.

**Required actions (recommended before Phase 2):**

| # | Action | Owner |
|---|---|---|
| 1 | Rotate the Atlas DB user password (Atlas → Database Access → Edit → new password) | You |
| 2 | Delete/regenerate the Gemini key (AI Studio → API keys) | You |
| 3 | Put new values **only** in `server/.env` (git-ignored); never in tracked files | Me + you |
| 4 | Delete `New Text Document.txt` once values are transferred | You (or approve me doing it) |
| 5 | `.gitignore` created **before** the first commit | Me |

Until rotation, treat both credentials as compromised. The app will still work with them, but they must be rotated before launch.

---

## 3. Confirmed technical decisions

| Area | Decision |
|---|---|
| Repo | Single repo, npm workspaces (`client/`, `server/`, `docs/`) |
| Client | React + **TypeScript** + Vite + Tailwind + React Router + TanStack Query |
| Server | Node + Express + **JavaScript (ESM)** |
| DB | MongoDB Atlas (Mongoose), database name `portfolio` |
| Auth | JWT in HttpOnly cookie; admin/editor roles; one-time seed script |
| Media | Cloudinary, uploaded **server-side** (multer → `upload_stream`) |
| AI | Gemini free tier behind a `ChatProvider` adapter |
| Validation | Zod on the server; React Hook Form + Zod on the client |
| Hosting | Vercel (client) + Render (API) |
| Blog | **Not in v1** (no model, routes, or pages) |
| Theme | Teal/emerald accent, light + dark, editable in admin later |

### 3.1 Cross-site cookie warning (Vercel + Render on free subdomains)

`client.vercel.app` and `api.onrender.com` are different sites, so the auth cookie needs:

- `SameSite=None; Secure; HttpOnly`
- CORS with `credentials: true` and an explicit origin allowlist
- Origin-check + custom-header CSRF guard on state-changing requests

If a custom domain is used later (`zaman.gt.tc` + `api.zaman.gt.tc`), cookies can revert to `SameSite=Lax`. This is configurable via env.

---

## 4. Proposed repository structure

```
portfolio/
├─ client/                          # React 19 + TS + Vite + Tailwind
│  ├─ src/
│  │  ├─ app/                       # router, providers, error boundaries
│  │  ├─ components/
│  │  │  ├─ ui/                     # Button, Card, Input, Dialog, Toast, Skeleton…
│  │  │  ├─ layout/                 # Header, Footer, ThemeToggle, Container
│  │  │  ├─ sections/               # Hero, FeaturedProjects, SkillsPreview…
│  │  │  └─ admin/                  # Sidebar, DataTable, MediaPicker, Editor…
│  │  ├─ features/                  # projects, skills, experience, contact, chat
│  │  ├─ hooks/
│  │  ├─ lib/                       # api client, query client, formatters, seo
│  │  ├─ styles/                    # tokens.css, globals.css
│  │  └─ types/                     # shared API types
│  ├─ public/                       # favicon, robots.txt, manifest
│  └─ .env.example
├─ server/                          # Express + JS (ESM)
│  ├─ src/
│  │  ├─ config/                    # env, db, cloudinary, logger
│  │  ├─ models/                    # Mongoose schemas
│  │  ├─ routes/                    # auth, public, admin
│  │  ├─ controllers/
│  │  ├─ services/                  # media, chat, content-builder, mail
│  │  ├─ middleware/                # auth, roles, validate, rateLimit, errors
│  │  ├─ validators/                # Zod schemas
│  │  ├─ utils/
│  │  ├─ scripts/                   # seed-admin, seed-content
│  │  ├─ app.js                     # express app (testable, no listen)
│  │  └─ server.js                  # bootstrap
│  ├─ tests/
│  └─ .env.example
├─ docs/                            # plan, setup, deployment, API notes
├─ .gitignore
├─ package.json                     # workspace root + dev scripts
└─ README.md
```

Root scripts (via `concurrently`): `npm run dev` (client + server), `dev:client`, `dev:server`, `build`, `lint`, `test`.

---

## 5. Data model (v1, no blog)

| Model | Purpose / key fields |
|---|---|
| `AdminUser` | email, passwordHash (argon2), role (`admin`/`editor`), isActive, lastLoginAt |
| `SiteSettings` | singleton: owner/headline/bio, logo, favicon, profileImage, resumeAsset, theme, navigation, footer, contact, socialLinks, seoDefaults, chatbotSettings |
| `Section` | sectionKey, content, visibility, sortOrder (hero/about copy that doesn't fit elsewhere) |
| `Skill` | name, category, description, proficiencyLabel, icon, sortOrder, isVisible |
| `Project` | title, slug, shortDescription, description, category, technologies[], coverMedia, gallery[], liveUrl, sourceUrl, featured, status (`draft`/`published`), seo, sortOrder, publishedAt |
| `Experience` | organization, role, employmentType, location, startDate, endDate, isCurrent, description, achievements[], sortOrder, isVisible |
| `Education` | institution, qualification, field, startDate, endDate, description, sortOrder, isVisible |
| `Certificate` | title, issuer, issueDate, credentialUrl, media, isVisible |
| `ContactMessage` | name, email, subject, message, status (`unread`/`read`/`archived`), createdAt |
| `ChatFAQ` | question, answer, tags[], isPublished |
| `ChatUsage` | dateBucket, anonymousSessionHash, requestCount (no raw IP stored) |
| `MediaAsset` | cloudinary publicId, secureUrl, resourceType, format, bytes, width/height, folder, uploadedBy, orphanedAt (cleanup) |
| `ActivityLog` | adminId, action, entityType, entityId, createdAt (no payload/secrets) |

Shared conventions: `timestamps: true`, public list queries filter `status: published` / `isVisible: true`, unique indexes on `slug`, compound index on `dateBucket + sessionHash`.

---

## 6. API surface

### Auth
`POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` · `POST /api/auth/change-password`

### Public (read-only + contact/chat)
`GET /api/public/site` · `/sections` · `/skills` · `/projects` (+ `/:slug`) · `/experience` · `/education` · `/certificates`
`POST /api/public/contact` · `POST /api/public/chat`
`GET /api/public/health` (deployment probe)

### Admin (auth + role middleware)
- `GET/PUT /api/admin/site-settings`
- CRUD `/api/admin/sections|skills|projects|experience|education|certificates|chat-faq`
- `GET/PATCH/DELETE /api/admin/messages` (+ unread counts)
- `POST /api/admin/media/upload` · `DELETE /api/admin/media/:id`
- `GET /api/admin/dashboard` (counts + recent activity)
- `POST /api/admin/projects/:id/publish` / `/unpublish` (or PATCH status)

Response envelope: `{ data, meta? }` for success, `{ error: { code, message, details? } }` for failures. List endpoints support `page`, `limit`, `sort`, `q`, `status`.

---

## 7. Security baseline

- Argon2id password hashing; login throttling per IP + per account.
- JWT (HS256) in HttpOnly cookie; 8 h sessions; logout clears cookie; `change-password` invalidates sessions via `tokenVersion`.
- `helmet`, strict CORS allowlist, `express-rate-limit` on auth/contact/chat/upload.
- Zod validation on every body/query/param; Mongoose `strictQuery`; reject `$`-prefixed keys (NoSQL injection guard).
- HTML sanitization for any rich text (DOMPurify server-side + client-side).
- Uploads: multer memory storage, MIME + magic-byte check, 5 MB images / 10 MB PDF limit, server-side Cloudinary upload, cleanup of replaced assets.
- No admin registration route; `npm run seed:admin` creates the first account from env vars.
- Chat: per-session + per-IP limits, 1,000-char messages, 30 requests/day cap (configurable), approved-content-only system prompt, graceful fallback.
- Secrets only in `server/.env` / `client/.env`; `.env*` ignored except `.env.example`.

---

## 8. Frontend architecture & design system

- Route-level code splitting; TanStack Query caching with sensible `staleTime`.
- Layout: sticky header, mobile drawer, skip-link, footer.
- Design tokens (CSS variables → Tailwind theme):
  - Accent: teal `#0f766e` (light) / `#2dd4bf` (dark), emerald support tones
  - Neutrals: slate/zinc scale; surfaces `#ffffff` / `#0b0f10`
  - Type: `Fraunces` display + `Inter` body (self-hosted or fontsource)
  - Radius: 8/12/20 px; spacing scale 4 px base
- Dark/light via `class` strategy, persisted in `localStorage`, respects `prefers-color-scheme` on first visit.
- Accessibility: WCAG AA contrast, visible focus rings, reduced-motion media query, labeled controls, focus-trapped dialogs.
- UI primitives built in-house (no heavy component library) for a distinctive look; Lucide icons; Framer Motion only for subtle enters.

---

## 9. Phased execution plan (checkpoint after each)

| Phase | Deliverable | Exit criteria |
|---|---|---|
| **1. Plan** (this doc) | Architecture, structure, security review | You approve |
| **2. Foundation** | Workspaces, env loading, Mongo connection, Express app skeleton, logger, error handler, security middleware, client shell + tokens, CI-ready lint/format | `npm run dev` boots both sides; `/api/public/health` returns DB status; client renders themed shell |
| **3. Public portfolio** | Home, About, Projects (+detail), Experience/Education, Contact, 404; seeded draft data; SEO + sitemap | All pages responsive; only published content visible; contact form stores messages |
| **4. Admin CMS** | Auth flow, dashboard, CRUD modules, media upload, publish/preview, messages inbox, settings | Owner can change every public section without code; unauthorized access blocked |
| **5. AI chatbot** | Gemini adapter, content-grounded prompt, quotas, floating accessible widget | Answers only from approved data; quota fallback verified |
| **6. Hardening & deploy** | Tests (API + auth + permissions), Lighthouse/a11y pass, docs, `.env.example`, deployment | Green tests; deploy docs; owner credential checklist |

Testing approach: Node's built-in test runner for unit tests (validators, auth guards, CSRF origin guard); integration smokes run against Atlas when locally configured. `mongodb-memory-server`/Supertest can be added for CI without Atlas. Playwright smoke test optional.

---

## 10. Open items requiring owner input

### Blocking Phase 2
- [ ] Cloudinary account/keys (only missing provider)
- [ ] Admin login email for the seed script
- [ ] Approval to use the Atlas URI + Gemini key from the text file for local dev
- [ ] Decision: rotate exposed credentials now or after scaffolding

### Needed before public launch (Phase 3-4)
- [ ] Confirm name display, headline, location visibility
- [ ] Public contact details (email/phone or form-only)
- [ ] Real social URLs
- [ ] Education: institution, degree, dates, graduation status
- [ ] Employment: title, start date, current status
- [ ] Profile photo + CV PDF
- [ ] Per-project publish/keep-hidden decisions, links, screenshots

### Later
- [ ] Domain: keep `zaman.gt.tc` or move
- [ ] Email notifications for contact form (optional)
- [ ] Analytics (not included by default)

---

## 11. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Cross-site auth cookie issues on free hosts | `SameSite=None; Secure` + origin allowlist; custom domain path documented |
| Render free tier cold starts | Health endpoint + client retry/toast messaging; document upgrade path |
| Gemini quota changes | Provider adapter + daily cap + friendly fallback linking to About/Projects/Contact |
| Cloudinary orphaned files | `MediaAsset` registry + delete-on-replace; periodic orphan report script |
| Accidental secret commit | `.gitignore` first, `gitleaks`-style check in CI optional, `.env.example` only |
| Atlas free-tier limits | Indexed queries, pagination, connection pooling; documented upgrade path |
| Fabricated content | Draft-by-default seeding; publish checklist; no invented dates/claims |
