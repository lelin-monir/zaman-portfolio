# Deploying the portfolio

Everything runs on **one Vercel project**:

- **Site** â€” React/Vite static build (`client/`)
- **API** â€” the Express app (`server/`) as a Vercel function: `api/index.js`, reached at `/api/*`
- **Database** â€” MongoDB Atlas (M0)
- **Media** â€” Cloudinary
- **Chat** â€” Google Gemini via the API only (server-side key)
- **Email** â€” Resend

Do not put secrets in the client or in git. All keys live in Vercel's environment settings, and never with a `VITE_` prefix (those are built into the public site).

## 0. Before deploying (blocking)

1. Rotate any credential that was ever stored in chat, a text file, or a screenshot:
   - MongoDB Atlas database user password
   - Gemini API key
   - Any previous admin password / JWT secret
2. Confirm owner content is accurate before publishing:
   - name, headline, location, contact details, social links
   - employment/education dates and institution names
   - project descriptions, links, screenshots
   - profile photo and rÃ©sumÃ©/CV
3. Draft/hidden content stays private until published in the admin dashboard.

## 1. MongoDB Atlas

1. Create an M0 cluster and a database user with `readWrite` on the portfolio database.
2. Network access: Vercel functions have no fixed outbound IP, so allow `0.0.0.0/0` (the database password still protects it).
3. Copy the SRV connection string for `MONGODB_URI`.

## 2. Vercel

1. Import the repo. Use the repository root as the project root (so the root `vercel.json` and `api/` folder are used). Pushing to `master` deploys.
2. In **Settings â†’ Environment Variables**, add these for **Production** (and Preview if you use previews), then redeploy. Values for keys, secrets and the database come from your local `server/.env`.

| Key | Value / notes |
| --- | --- |
| `VITE_SITE_URL` | `https://zaman.adgift.shop` (the only `VITE_` variable; do **not** set `VITE_API_BASE_URL`) |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Atlas SRV URI |
| `JWT_SECRET` | 32+ random characters (generate a new one for production) |
| `JWT_EXPIRES_IN` | `8h` |
| `CLIENT_URL` | `https://zaman.adgift.shop` (comma-separated if several, no trailing slash) |
| `SITE_PUBLIC_URL` | `https://zaman.adgift.shop` (emailed sign-in links open this site) |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAME_SITE` | `lax` (site and API share one domain) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | media uploads |
| `GEMINI_API_KEY`, `GEMINI_MODEL`, `CHAT_PROVIDER` | chat assistant (server-side only) |
| `RESEND_API_KEY` | Resend API key; give it read access if you want inbound email bodies. Empty = no email is sent |
| `RESEND_FROM_EMAIL` | sender on a domain verified in Resend. With `onboarding@resend.dev` only your own Resend account's inbox receives mail and auto-replies are skipped |
| `CONTACT_TO_EMAIL` | where contact-form notifications go |
| `EMAIL_AUTO_REPLY` | `true` sends a short, fixed thank-you to the sender; `false` turns it off |
| `RESEND_WEBHOOK_SECRET` | signing secret of the Resend webhook; required for inbound email |
| `RESEND_INBOUND_ADDRESS` | optional; only store inbound emails sent to this address |

   Leave `TRUST_PROXY` unset (default `1` is right for Vercel). The `OWNER_*`, `SOCIAL_*` and `ADMIN_*` variables are only used by the seed scripts and can stay out of Vercel.

3. Admin account and content live in the database. If the database is new, run these once from your computer against it (with `server/.env` pointing at the production `MONGODB_URI`):

```bash
npm run seed:admin -w server
npm run content:apply -w server
```

   `content:apply` resets published content to the verified CV set, so do not run it on a database you have already edited in the dashboard.

4. Verify:

- `GET https://zaman.adgift.shop/api/health` â†’ `{ status: "ok", db: "connected" }`
- `POST https://zaman.adgift.shop/api/auth/login` works from the site; requests from other origins are rejected.

**Vercel limits to know:** request bodies over 4.5 MB are rejected, so uploads are capped at 4 MB. Rate limits are kept in memory per function instance, so they are looser than on a single long-running server. Emails are sent before the API replies, because Vercel may stop a function once it has replied.

**Alternative:** `render.yaml` still describes running the API on Render instead. Then set `VITE_API_BASE_URL` to the Render address, and use `COOKIE_SAME_SITE=none` there (Safari and Brave block that cookie).

## 4. Post-deploy checks

- Public site loads with API data and safe empty states.
- Draft/hidden projects, skills, experience, education, and certificates do **not** appear publicly.
- Admin login sets an HttpOnly cookie; browser devtools shows `Secure` and `SameSite=None` in production.
- Admin CRUD save/edit/delete works for projects, skills, experience, education, certificates, and chat FAQs.
- Contact form submits and the message appears under Admin â†’ Messages.
- With Resend configured: the owner gets a notification email, and the sender gets the fixed thank-you (which never repeats what they typed).
- Inbound email: in Resend, add a webhook for `email.received` pointing to `https://<api-domain>/api/webhooks/resend`, set its signing secret as `RESEND_WEBHOOK_SECRET`, and check that a test email appears under Admin â†’ Messages.
- Image/CV uploads succeed only when Cloudinary is configured; otherwise a clear error is shown.
- Chat widget appears only when enabled in Admin â†’ Settings and `GEMINI_API_KEY` is set. It answers from published/visible content and approved FAQs, and falls back when over quota or misconfigured.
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

Site and API share one domain on Vercel, so the login cookie is first-party and works in every browser. It needs:

- `COOKIE_SECURE=true` and `COOKIE_SAME_SITE=lax`
- `CLIENT_URL` exactly matching the browser origin (scheme + host, no trailing slash), e.g. `https://zaman.adgift.shop`
- no `VITE_API_BASE_URL` in Vercel (if it is set, the browser calls that address instead of the site's own `/api`)

Symptoms:

- Sign-in link email never arrives, but the site says "a sign-in link is on its way": the reply is deliberately generic and does not prove the mail was sent. Open `https://zaman.adgift.shop/api/health` and check `data.email`: `configured` must be `true` and `from` must be a sender on a domain verified in Resend. Common causes, in order: (1) `RESEND_API_KEY` was never added in Vercel for **Production** (adding it later needs a redeploy), or the pasted key belongs to a different Resend account; (2) `RESEND_FROM_EMAIL` uses a domain that is not verified in Resend, so Resend rejects the send with a 403 — the function logs show `Sign-in link email was NOT sent`; (3) `from` is the shared test sender `onboarding@resend.dev`, which only delivers to the Resend account owner's inbox and often lands in spam — verify your own domain in Resend (SPF/DKIM DNS records) and set `RESEND_FROM_EMAIL` to an address on it. Also check the spam folder for mail from `onboarding@resend.dev`, and make sure the email typed on the login page is exactly the admin email stored in the database (an unknown email gets the same generic reply and no mail).
- "404 / Request failed" on login: `/api` is not reaching the function. Check the latest deployment includes `api/index.js` and that `https://zaman.adgift.shop/api/health` answers.
- 503 `DB_UNAVAILABLE`: `MONGODB_URI` is missing or wrong, or Atlas Network Access does not allow `0.0.0.0/0`.
- 500 on every request with "Invalid environment configuration" in the function logs: a required variable (`MONGODB_URI`, `JWT_SECRET` of 32+ characters) is missing in Vercel.
- 403 "Request origin is not allowed": `CLIENT_URL` does not match the address in the browser.

State-changing API requests from origins outside `CLIENT_URL` are rejected by the server as CSRF hardening. If the frontend domain changes, update `CLIENT_URL` and redeploy the API.
