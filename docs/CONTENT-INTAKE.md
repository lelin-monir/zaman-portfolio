# Content intake — what the owner needs to confirm

The owner's confirmed name, headline, intro, contact details, CV, projects, skills, experience, education, certificate, and chat FAQs have been applied from the supplied CV using `npm run content:apply -w server`. Use this document to collect any remaining or corrected details (for example a profile photo or final domain).

Nothing else is published until you confirm it. Leave anything blank that you are unsure about; it will stay hidden/draft.

> **Never send passwords, API keys, or database connection strings in chat.** Put secrets directly in `server/.env` or your host's environment settings.

## 1. Identity

| Field | Your answer | Notes |
| --- | --- | --- |
| Display name | Md. Moniruzzaman | e.g. “Md. Moniruzzaman (Zaman)” |
| Short name / brand | Zaman | shown in header/footer |
| Headline | Textile Engineer · MERN Stack Developer · Trainee Merchandiser | one line |
| Short intro | | 2–4 sentences for the home hero |
| About / bio | | longer story for the About page |
| Location | | city/country |
| Show location publicly? | yes / no | |
| Profile photo | attach file / URL | square portrait works best |
| Résumé / CV | attach PDF | optional |

## 2. Contact & social

| Field | Your answer |
| --- | --- |
| Public email | |
| Public phone | |
| Contact form enabled? | yes / no |
| GitHub URL | |
| LinkedIn URL | |
| Facebook URL | |
| X / Twitter URL | |
| Website URL | |

## 3. Education

Repeat for each qualification.

| Field | Your answer |
| --- | --- |
| Institution (exact display name) | Rangpur Textile Engineering College (affiliated with BUTEX) — confirm |
| Degree / qualification | B.Sc. in Textile Engineering |
| Field | Textile Engineering |
| Start date | |
| End date | |
| Graduation status | completed / ongoing / expected |
| Description | |

## 4. Experience

Repeat for each role.

| Field | Your answer |
| --- | --- |
| Company / organisation | Manami Fashions Ltd. |
| Role / title | Trainee Merchandiser |
| Employment type | trainee / full-time / freelance / internship |
| Location | |
| Start date | |
| End date (or “current”) | |
| Description | |
| Achievements / responsibilities | one per line |

## 5. Skills

Confirm which of these should be public. Add/remove freely.

- JavaScript, React, Node.js, Express, MongoDB, REST APIs, Tailwind CSS, Git & GitHub, Firebase, Cloudinary, Chart.js/Recharts
- Garment merchandising, Buyer order handling, Textile materials & yarn composition, Garment production processes, Shipment & CBM basics, Fabric & garment testing
- VS Code, Git Bash, OpenCode CLI, Figma (only if you are comfortable claiming it)

Optional proficiency labels: `Learning`, `Comfortable`, `Proficient`, `Advanced`. Do not use a label unless it is accurate.

## 6. Certificates / achievements

Repeat for each.

| Field | Your answer |
| --- | --- |
| Title | |
| Issuer | |
| Issue date | |
| Credential URL | |
| Publish publicly? | yes / no |

## 7. Projects

For each project you want public, fill this block. Copy it as many times as needed.

### Project

| Field | Your answer |
| --- | --- |
| Title | |
| Category | web app / business site / e-commerce / other |
| Short description (1–2 sentences) | |
| Problem / goal | |
| My role | |
| Main features | one per line |
| Technologies | comma separated |
| Live URL | |
| Source URL | |
| Cover image | attach file / URL |
| Screenshots | attach files / URLs |
| Year / dates | |
| Featured on home? | yes / no |
| Publish now? | yes / no |

Draft projects currently in the database:

1. Revenue Management App
2. FiberFantasia
3. Work Finder
4. FreeFood BD
5. Bistro
6. Manami Fashions Website
7. Bangladesh E-commerce Platform

Tell me which should stay hidden or be deleted.

## 8. SEO defaults

| Field | Your answer |
| --- | --- |
| Final domain | `https://zaman.gt.tc/` or another URL |
| Default page title | |
| Default meta description | |
| Social preview image | attach file / URL |

## 9. Chat assistant

| Field | Your answer |
| --- | --- |
| Enable chatbot? | yes / no |
| Greeting | |
| Fallback message | |
| Daily limit per visitor | default 30 |
| Approved FAQs | question + answer pairs |

## 10. Admin / deployment

- Admin login email already seeded: check `ADMIN_EMAIL` in `server/.env`.
- If you want a different admin email/password, say so and I will give you the exact steps (do not paste the password here).
- Rotate the MongoDB and Gemini credentials if they were ever shared outside a secrets manager.
- Confirm whether the site will stay on Vercel + Render, or move to another host.
