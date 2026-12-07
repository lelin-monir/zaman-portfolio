# Deploying the portfolio

This repo deploys as two services:

- **Client** — React/Vite static site on Vercel (`client/`)
- **API** — Node/Express on Render (`server/`)
- **Database** — MongoDB Atlas (M0)
- **Media** — Cloudinary
- **Chat** — Google Gemini via the API only (server-side key)

Do not put secrets in the client or in git. All keys live in the host's environment settings.

## 0. Before deploying (blocking)

1. Rotate any credential that was ever stored in chat, a text file, or a screenshot:
   - MongoDB Atlas database user password
   - Gemini API key
   - Any previous admin password / JWT secret
2. Confirm owner content is accurate before publishing:
   - name, headline, location, contact details, social links
   - employment/education dates and institution names
   - project descriptions, links, screenshots
   - profile photo and résumé/CV
3. Draft/hidden content stays private until published in the admin dashboard.

## 1. MongoDB Atlas

1. Create an M0 cluster and a database user with `readWrite` on the portfolio database.
2. Network access: allow Render egress. For a quick start, `0.0.0.0/0` works, but restrict it once Render's outbound IPs are known.
3. Copy the SRV connection string for `MONGODB_URI`.

## 2. Render (API)

1. New → Blueprint → connect this repo (uses `render.yaml`), or create a Web Service manually:
   - Runtime: Node
   - Build: `npm ci --omit=dev`
   - Start: `npm run start -w server` (runs `node src/server.js`; Render injects env vars)
   - Health check: `/api/health`
2. Set environment variables (names only; values from your secret manager):

| Key | Notes |
| --- | --- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas SRV URI |
| `CLIENT_URL` | `https://<your-vercel-domain>` (comma-separated if multiple) |
| `JWT_SECRET` | 32+ random chars (Render can generate) |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAME_SITE` | `none` (required for Vercel ↔ Render cross-site cookies) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | used only by `seed:admin` |
| `CLOUDINARY_*` | cloud name, key, secret, folder |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | server-side only |
| `OWNER_*`, `SOCIAL_*`, `SITE_PUBLIC_URL` | non-secret profile defaults (the verified content is applied with `content:apply`) |
| `RESEND_API_KEY` | Resend API key; give it read access if you want inbound email bodies. Empty = no email is sent |
| `RESEND_FROM_EMAIL` | sender on a domain verified in Resend, e.g. `Portfolio <hello@your-domain>`. With `onboarding@resend.dev` only your own inbox receives mail and auto-replies are skipped |
| `CONTACT_TO_EMAIL` | where contact-form notifications go (falls back to the site contact email, then `OWNER_EMAIL`) |
| `EMAIL_AUTO_REPLY` | `true` sends a short, fixed thank-you to the sender; `false` turns it off |
| `RESEND_WEBHOOK_SECRET` | signing secret of the Resend webhook; required in production for inbound email |
| `RESEND_INBOUND_ADDRESS` | optional; only store inbound emails sent to this address |

3. After the first deploy, seed the admin once from the Render shell:

```bash
npm run seed:admin -w server
```

4. Apply the owner's confirmed CV content (idempotent; publishes the verified profile, projects, skills, experience, education, certificate, and chat FAQs):

```bash
npm run content:apply -w server
```

   The CV is served from `client/public/resume/mohmmad-monir-cv.pdf`, so no Cloudinary upload is required for it. Re-run this only when you want to reset the published content to the verified set. Use the admin dashboard for later edits.

   Optional: seed extra draft/hidden starter content (never publishes anything public):

```bash
npm run seed:content -w server
```

5. Verify:

- `GET https://<api-domain>/api/health` → `{ status: "ok", db: "connected" }`
- `POST https://<api-domain>/api/auth/login` works from the Vercel origin only.

## 3. Vercel (client)

1. Import the repo. Use the repository root as the project root (so the `vercel.json` at the root is used).
2. Environment variables (Production + Preview):

| Key | Value |
| --- | --- |
| `VITE_API_BASE_URL` | `https://<api-domain>/api` |
| `VITE_SITE_URL` | `https://<your-vercel-domain>` |

3. Deploy. `vercel.json` builds the client workspace and rewrites SPA routes to `index.html`; `/assets/*` is cached immutably.
4. Update `SITE_PUBLIC_URL` in Render, `VITE_SITE_URL` in Vercel, and `client/public/robots.txt` / `sitemap.xml` if the final domain differs from `https://zaman.gt.tc`.

## 4. Post-deploy checks

- Public site loads with API data and safe empty states.
- Draft/hidden projects, skills, experience, education, and certificates do **not** appear publicly.
- Admin login sets an HttpOnly cookie; browser devtools shows `Secure` and `SameSite=None` in production.
- Admin CRUD save/edit/delete works for projects, skills, experience, education, certificates, and chat FAQs.
- Contact form submits and the message appears under Admin → Messages.
- With Resend configured: the owner gets a notification email, and the sender gets the fixed thank-you (which never repeats what they typed).
- Inbound email: in Resend, add a webhook for `email.received` pointing to `https://<api-domain>/api/webhooks/resend`, set its signing secret as `RESEND_WEBHOOK_SECRET`, and check that a test email appears under Admin → Messages.
- Image/CV uploads succeed only when Cloudinary is configured; otherwise a clear error is shown.
- Chat widget appears only when enabled in Admin → Settings and `GEMINI_API_KEY` is set. It answers from published/visible content and approved FAQs, and falls back when over quota or misconfigured.
- `https://<client-domain>/robots.txt` and `/sitemap.xml` resolve.

## 5. Backups and recovery

- **Atlas M0** includes limited automated snapshots. For a manual backup, run from a trusted machine:

```bash
mongodump --uri="<MONGODB_URI>" --out=backup-$(date +%Y%m%d)
```

- Cloudinary assets are retained by Cloudinary; keep the `publicId` values in MongoDB so they can be replaced or deleted deliberately.
- Before publishing a large content update, export the `sitessettings`, `projects`, `skills`, `experience`, `education`, `certificates`, and `chatfaqs` collections.
- Never commit backups or `.env` files. Store them in an encrypted location.

## 6. Cookie/CORS troubleshooting

Cross-site cookies require **all** of:

- `COOKIE_SECURE=true`
- `COOKIE_SAME_SITE=none`
- `CLIENT_URL` exactly matching the browser origin (scheme + host, no trailing slash)
- requests sent with `credentials: 'include'` (already set in `client/src/lib/api.ts`)

State-changing API requests from origins outside `CLIENT_URL` are rejected by the server as CSRF hardening. If the frontend domain changes, update `CLIENT_URL` and redeploy the API.
