# Mohmmad Monir — Portfolio

Full-stack personal portfolio with an admin CMS.

- `client/` — React + TypeScript + Vite (public site + admin UI)
- `server/` — Node + Express + MongoDB (API, auth, media, chat)
- `docs/` — plans and setup notes

## Quick start

```bash
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
# fill server/.env values, then:
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000/api

See `docs/PHASE-1-PLAN.md` for architecture and `docs/DEPLOY.md` for Vercel + Render setup.

## Features

- Public pages: a dark, lime-accented portfolio with a fixed profile sidebar, full-height home hero, about/services/works/contact sections, about (bio, journey, skills, certificates, CV download), projects (search + category filter) + detail (case study, features, gallery), and contact.
- Admin CMS (`/admin`): projects (cover + gallery uploads, case-study fields, per-project SEO), skills, experience (achievements), education, certificates, chat FAQs, messages inbox, site settings (profile photo, CV, social preview image), dashboard.
- Secure auth: HttpOnly cookie JWT, no public registration, rate limits, origin allowlist.
- Optional chat assistant: server-side Gemini adapter, quota tracking, published-content-only context, safe fallback.
- SEO: per-page metadata, canonical URLs, Open Graph/Twitter cards, Person/WebSite/CreativeWork structured data, `robots.txt` and `sitemap.xml`.
- Performance: route-level code splitting, lazy images, reduced-motion support, forced dark theme (no theme toggle).

## Content

The public site intentionally publishes only confirmed content. See `docs/CONTENT-INTAKE.md` for the exact owner details needed before launch.

The owner's confirmed CV content is applied with:

```bash
npm run content:apply -w server
```

This is idempotent and republishes the verified projects, skills, experience, education, certificate, and chat FAQs. Unverified draft records created by `seed:content` stay hidden. The CV PDF is served from `client/public/resume/mohmmad-monir-cv.pdf`.

## Tests

```bash
npm test        # server unit tests
npm run lint    # client typecheck + server syntax check
npm run build   # production client build
```

## Important

- Never commit `.env` files or secrets.
- Rotate any credentials that were ever stored outside a secrets manager.
- Draft content is never shown publicly until published.
- In production the host injects environment variables; `npm start` does not read a `.env` file. Use `npm run start:local` for local runs against `server/.env`.
