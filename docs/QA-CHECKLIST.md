# QA checklist (Phase 6)

Legend: [x] verified locally, [ ] needs owner/domain/deploy confirmation.

## Automated checks

- [x] `npm run lint` — client typecheck + server syntax check across 44 files.
- [x] `npm test` — 16 unit tests (slugify, validators, role guard, CSRF origin guard).
- [x] `npm run build` — production client build.
- [x] Server module import smoke with real `.env` (no secrets printed).
- [x] Atlas connection + public API smoke (`/site`, `/projects`, `/skills`, `/experience`, `/education`, `/certificates`, `/chat/faqs`).
- [x] Admin auth smoke: login, `/auth/me`, `/admin/dashboard`.
- [x] Owner content applied from the supplied CV: 3 published projects, 23 visible skills, 3 experience entries, 3 education entries, 1 certificate, 7 chat FAQs.
- [x] Admin CRUD smoke: create/update/delete a draft project and a draft chat FAQ.
- [x] Draft safety: public `/projects` excludes draft projects.
- [x] Contact smoke: submit message, see it in admin messages, delete it.
- [x] CSRF hardening: foreign mutating origin → `403`; allowed client origin passes.
- [x] Chat fallback: missing Gemini key → safe fallback reply (no quota consumed).

## Manual / browser checks

- [x] Public pages render at desktop/tablet/mobile widths: home, about, projects, project detail, contact, 404, admin login, admin dashboard/settings.
- [x] Project search + category filter return the expected cards, including the empty-filter state.
- [ ] Project cover image and screenshot gallery render on cards and detail pages.
- [ ] CV download appears on home/about after a résumé is uploaded.
- [ ] Structured data: Person/WebSite on home/about, CreativeWork on project detail (Rich Results Test).
- [ ] Admin project editor saves problem, role, features, gallery, and per-project SEO fields.
- [x] Dark charcoal/lime theme across public pages and admin (theme is intentionally fixed to dark).
- [ ] Keyboard-only navigation, skip link, focus states, chat panel escape/close.
- [x] Mobile nav, sidebar/mobile header switch, and chat panel fit small screens.
- [ ] Admin login/logout cookie behavior in the deployed cross-site setup.
- [ ] Image/CV uploads with real Cloudinary credentials; replaced assets cleaned up.
- [ ] Chat with a real Gemini key: factual answers, quota limit, provider-failure fallback.
- [ ] SEO: per-page titles/descriptions/canonical, `robots.txt`, `sitemap.xml`.
- [ ] Lighthouse review on the deployed URL.

## Content safety

- [x] No fabricated personal details, dates, employers, clients, metrics, or links in seed content.
- [x] Draft/hidden content is excluded from public endpoints.
- [x] Owner content sourced from the supplied CV: name, headline, intro, contact, social links, education/employment dates, projects, certificate, and CV.
- [ ] Owner supplies a profile photo (the site renders safely without one).
- [ ] Owner confirms the LinkedIn URL choice and the final portfolio domain.
- [x] Selected projects/skills/experience/education/certificate are published.

## Secrets

- [x] `.env` files are gitignored; no secrets in source or client bundle.
- [ ] Previously exposed Atlas/Gemini credentials rotated in `server/.env`.
- [ ] Strong `JWT_SECRET` and admin password set (seeded).
- [ ] Production cookies: `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=none`, `CLIENT_URL` exact origin.
