# Personal Portfolio Website — Full-Stack Build Specification

## 1. Project goal

Build a modern, responsive, production-ready personal portfolio website for **Md. Moniruzzaman (Zaman)** at `https://zaman.gt.tc/`.

The website must have:

- A polished public-facing portfolio (frontend).
- A secure admin dashboard (backend/CMS) so the owner can manage almost all website content without editing code.
- MongoDB for application data.
- Cloudinary for image, video, and document storage (preferred). If Cloudinary is not suitable, use another reliable media-storage provider such as ImageKit; do not use “Malta” unless the owner confirms the intended provider.
- A free-tier AI chatbot with a clear usage limit and graceful fallback.
- A maintainable architecture, validation, security, SEO, accessibility, and deployment documentation.

Use the existing website as a reference for the owner's current identity and content, but do not blindly copy its layout. Preserve accurate personal information and improve the design and user experience.

## 2. Owner profile and content guidance

Use the following known background as initial draft content. Keep every item editable from the admin dashboard and mark uncertain details for owner review.

### Name and professional positioning

- Name: Md. Moniruzzaman
- Also uses: Zaman / Lelin
- Suggested headline: **Textile Engineer | MERN Stack Developer | Trainee Merchandiser**
- Suggested short introduction: A multidisciplinary professional combining textile and garment-industry knowledge with full-stack web development. Interested in building practical digital products, business websites, and data-driven applications.
- Location: Bangladesh (show only if the owner approves).
- Do not invent phone numbers, email addresses, exact employment dates, degrees, grades, client names, testimonials, or social URLs.

### Background

- B.Sc. Textile Engineering background; institution previously provided as Rangpur Textile Engineering College, affiliated with BUTex. Ask the owner to confirm graduation status, dates, and exact institution display name before publishing.
- Trainee Merchandiser at Manami Fashions Ltd. (start date/year and current employment status must be confirmed).
- Practical interests include buyer order handling, garments merchandising, textile production, and apparel operations.
- MERN stack development and freelance/client project experience.

### Skills to seed as editable draft entries

**Development**
- JavaScript
- React
- Node.js
- Express
- MongoDB
- REST APIs
- Tailwind CSS
- Git and GitHub
- Firebase
- Cloudinary
- Chart.js / Recharts

**Textile and merchandising**
- Garment merchandising
- Buyer order handling
- Textile materials and yarn composition
- Garment production processes
- Shipment and CBM basics
- Fabric and garment testing concepts

**Tools**
- VS Code
- Git Bash
- OpenCode CLI
- Figma (only if owner confirms proficiency)

Do not present draft skills as certified expertise. Admin must be able to edit skill names, categories, proficiency labels, and display order.

### Projects to seed as editable drafts

Create draft records for these projects, with visibility disabled until the owner adds descriptions, screenshots, dates, and links:

1. **Revenue Management App** — MERN-based data-entry and revenue management system with admin/adviser roles, dashboards, financial tables, filters, and exports.
2. **FiberFantasia** — textile art and craft sharing platform.
3. **Work Finder** — job-searching and bidding platform.
4. **FreeFood BD** — food-related web application.
5. **Bistro** — restaurant/fast-food web application.
6. **Manami Fashions Website** — corporate website concept with an admin CMS.
7. **Bangladesh E-commerce Platform** — marketplace concept with BDT pricing and Bangla support.

Never claim a project is live, deployed, client-approved, or commercially used unless the owner confirms it.

## 3. Recommended technology stack

Use a single repository with a clear separation between frontend and backend.

### Frontend

- React with Vite.
- TypeScript preferred; if the existing repository is JavaScript, keep it consistent unless migration is explicitly approved.
- Tailwind CSS.
- React Router.
- TanStack Query for server state.
- React Hook Form + Zod for forms and validation.
- Lucide React icons.
- Framer Motion or Motion for restrained animations.
- Recharts for optional admin analytics.
- A reusable component system with accessible primitives.

### Backend

- Node.js + Express.
- MongoDB Atlas with Mongoose.
- JWT-based authentication using secure, HttpOnly cookies; avoid storing long-lived auth tokens in localStorage.
- Role-based authorization (`admin`, optionally `editor`).
- Zod or Joi validation for request payloads.
- Centralized error handling and structured logging.
- Rate limiting and security headers.

### Media

Preferred: Cloudinary.

- Upload media through authenticated backend endpoints or signed upload flows.
- Store only Cloudinary `public_id`, secure URL, resource type, dimensions, and metadata in MongoDB.
- Support profile photo, project covers, project galleries, certificates, résumé/CV, and social preview image.
- Validate MIME type, file size, and allowed extensions.
- Restrict upload and delete operations to authorized admins.
- When replacing/deleting a media item, avoid orphaning files; provide a safe cleanup strategy.
- Keep Cloudinary credentials in environment variables, never in frontend source.

Alternative: ImageKit or another owner-approved provider. The phrase “malta” in the request may be a typo; confirm before choosing an alternative.

## 4. Public website pages and features

### A. Home page

Create a strong first impression with:

- Responsive navigation and mobile menu.
- Hero section with name, role headline, concise intro, profile image, and primary CTA buttons:
  - View Projects
  - Download CV
  - Contact Me
- Optional animated role text, but respect reduced-motion preferences.
- Featured projects managed from admin.
- Skills overview grouped by category.
- About preview.
- Experience/education highlights.
- Contact CTA.
- Footer with editable social links and copyright text.

### B. About page

- Biography.
- Professional journey/timeline.
- Education.
- Work experience.
- Career interests.
- Downloadable résumé.
- All content editable through admin.

### C. Projects page

- Search and category filters.
- Project cards with cover image, title, summary, technology tags, and links.
- Project detail pages with:
  - Problem / goal
  - My role
  - Features
  - Technology stack
  - Screenshots or gallery
  - Live demo and source-code links (optional)
- Draft, published, and featured states.
- Do not show unpublished projects publicly.

### D. Skills page or section

- Skill categories.
- Optional proficiency labels or years of experience, only when owner supplies accurate values.
- Admin-controlled order and visibility.

### E. Experience and education

- Timeline layout.
- Company/institution, role/degree, dates, description, achievements.
- Current/past status.
- Admin-managed entries.

### F. Blog / articles (optional but recommended)

- Admin can create, edit, preview, publish, unpublish, and delete posts.
- Markdown or rich-text editor with safe sanitization.
- SEO title, description, slug, cover image, tags, and publication date.
- Public blog listing and article detail pages.

### G. Contact page

- Contact form with name, email, subject, and message.
- Server-side validation, spam protection, and rate limiting.
- Store messages in MongoDB.
- Admin inbox with read/unread and archive status.
- Optional email notification using a provider with a free tier; keep credentials server-side.
- Show only owner-approved contact details and social links.

## 5. Admin dashboard / CMS

Create a protected `/admin` area with a responsive sidebar and dashboard overview.

### Dashboard overview

Show useful counts and recent activity:

- Published projects
- Draft projects
- Blog posts
- Unread messages
- Skills
- Experience entries

Use charts only when they provide useful information. Do not fabricate visitor analytics; add analytics integration only with owner consent.

### CMS modules

Admin must be able to create, read, update, delete, reorder, publish, unpublish, and preview:

1. Site settings and branding
2. Hero section
3. About / biography
4. Profile image and résumé
5. Skills and skill categories
6. Projects and project galleries
7. Work experience
8. Education
9. Certifications / achievements
10. Blog posts and tags
11. Social links
12. Contact information
13. Contact form submissions
14. SEO defaults and page-specific metadata
15. AI chatbot knowledge / FAQ content

Use confirmation dialogs for destructive actions. Add loading, empty, success, and error states. Provide image previews and upload progress. Include draft/publish controls and a preview-before-publish workflow.

### Site settings

Allow the admin to edit:

- Display name and professional headline
- Logo / favicon
- Theme accent colors (within accessible contrast limits)
- Navigation labels and visibility
- Footer text
- Social profile URLs
- Default SEO metadata
- Contact details
- Chatbot greeting and behavior

## 6. Free AI chatbot

Add a small floating chatbot on public pages. It should answer questions about the portfolio owner's background, skills, projects, experience, and contact options.

### Provider strategy

Use a provider that currently offers a free tier, but verify its current terms and limits during implementation. Prefer a provider-agnostic backend adapter so the model provider can be changed without rebuilding the frontend.

Possible providers to evaluate:
- Google Gemini API free tier, subject to current eligibility, quotas, and terms.
- Another genuinely free/available model API if the owner approves.

Do not assume unlimited free usage. Do not expose API keys in the browser.

### Chatbot behavior

- Friendly greeting and suggested questions.
- Answer only from approved portfolio content and admin-managed FAQ/knowledge entries.
- If it does not know an answer, say so and offer the contact page.
- Never invent personal details, skills, employment dates, client names, project results, or contact information.
- Do not answer unrelated high-risk questions; redirect politely.
- Add rate limits, per-IP/session quotas, maximum message length, and a daily usage cap.
- Add basic abuse protection and input sanitization.
- Show a brief notice that responses are AI-generated.
- Provide a clear way to close/minimize the chat.
- Make it keyboard accessible and usable on mobile.
- Log usage metadata only as needed; avoid storing sensitive chat content by default.
- Add admin controls to enable/disable the bot, edit greeting, manage FAQ content, and set usage limits.

### Chatbot technical flow

1. Browser sends the message to the backend chat endpoint.
2. Backend applies rate limits and validates the request.
3. Backend loads only published/approved portfolio data and FAQ content.
4. Backend calls the selected AI provider using a server-side API key.
5. Backend returns a concise answer.
6. If the provider quota is exceeded or unavailable, show a friendly fallback with links to About, Projects, and Contact.

## 7. Suggested MongoDB models

Use Mongoose schemas with timestamps and indexes where appropriate.

- `AdminUser`: email, passwordHash, role, isActive, lastLoginAt.
- `SiteSettings`: siteName, ownerName, headline, bio, logo, favicon, profileImage, résuméAsset, theme, navigation, footer, contact, socialLinks, seoDefaults, chatbotSettings.
- `SectionContent`: sectionKey, content, visibility, sortOrder.
- `Skill`: name, category, description, proficiencyLabel, icon, sortOrder, isVisible.
- `Project`: title, slug, shortDescription, description, category, technologies, coverMedia, gallery, liveUrl, sourceUrl, featured, status, seo, sortOrder, publishedAt.
- `Experience`: organization, role, employmentType, location, startDate, endDate, isCurrent, description, achievements, sortOrder, isVisible.
- `Education`: institution, qualification, field, startDate, endDate, description, sortOrder, isVisible.
- `Certificate`: title, issuer, issueDate, credentialUrl, media, isVisible.
- `BlogPost`: title, slug, excerpt, body, coverMedia, tags, status, seo, publishedAt.
- `ContactMessage`: name, email, subject, message, status, createdAt.
- `ChatFAQ`: question, answer, tags, isPublished.
- `ChatUsage`: dateBucket, anonymousSessionHash, requestCount (store minimal data; do not store raw IP unless genuinely required and disclosed).
- `ActivityLog`: adminId, action, entityType, entityId, createdAt (avoid logging secrets or sensitive payloads).

Avoid overengineering. Combine models only when it makes the data model simpler without making admin editing difficult.

## 8. Suggested API routes

All admin routes must be protected by authentication and authorization middleware.

### Authentication

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/change-password`

### Public content

- `GET /api/public/site`
- `GET /api/public/sections`
- `GET /api/public/skills`
- `GET /api/public/projects`
- `GET /api/public/projects/:slug`
- `GET /api/public/experience`
- `GET /api/public/education`
- `GET /api/public/certificates`
- `GET /api/public/blog`
- `GET /api/public/blog/:slug`
- `POST /api/public/contact`
- `POST /api/public/chat`

### Admin content management

- `GET/PUT /api/admin/site-settings`
- CRUD `/api/admin/sections`
- CRUD `/api/admin/skills`
- CRUD `/api/admin/projects`
- CRUD `/api/admin/experience`
- CRUD `/api/admin/education`
- CRUD `/api/admin/certificates`
- CRUD `/api/admin/blog`
- `GET/PATCH/DELETE /api/admin/messages`
- CRUD `/api/admin/chat-faq`
- `POST /api/admin/media/sign-upload` (if using signed direct uploads)
- `DELETE /api/admin/media/:publicId` (authorized and validated)

Use pagination, filtering, sorting, and consistent response shapes for list endpoints.

## 9. Security requirements

- Hash passwords with Argon2 or bcrypt using a secure work factor.
- Use secure, HttpOnly, SameSite cookies for authentication.
- Configure CORS to allow only the production frontend and approved development origins.
- Add Helmet/security headers.
- Add rate limiting to login, contact, upload, and chatbot endpoints.
- Validate and sanitize all user input.
- Prevent NoSQL injection and unsafe HTML rendering.
- Restrict file uploads by MIME type, extension, and size.
- Keep all secrets in environment variables.
- Never commit `.env` files.
- Provide `.env.example` with placeholder values only.
- Use least-privilege admin roles.
- Add login attempt throttling and secure password-change flow.
- Do not create a public admin registration route. Create the first admin using a one-time seed script or protected setup command.
- Use HTTPS in production.
- Avoid exposing stack traces or database details to clients.

## 10. UI / design direction

Create a distinctive, polished developer portfolio rather than a generic template.

Suggested visual direction:
- Clean, modern, editorial layout.
- Neutral background with one strong accent color chosen to complement the owner's profile photo.
- Strong typography hierarchy and generous whitespace.
- Subtle gradients, soft borders, and restrained shadows.
- Smooth but lightweight transitions.
- Responsive from small mobile screens upward.
- Dark/light theme toggle, with preference saved locally.
- Accessible color contrast and visible focus states.
- Skeleton loading states and friendly empty states.
- Avoid excessive animation, clutter, and oversized effects.

Use a consistent spacing scale, reusable buttons/cards/forms, and a clear design token system.

## 11. SEO, performance, and accessibility

- Unique page titles and meta descriptions.
- Open Graph and social sharing metadata.
- Canonical URLs.
- Sitemap.xml and robots.txt.
- Structured data where appropriate (Person, WebSite, Article).
- Human-readable project and blog slugs.
- Optimized responsive images and lazy loading.
- Code splitting and route-level loading.
- Use semantic HTML and accessible labels.
- Keyboard navigation for menus, dialogs, forms, and chatbot.
- Respect `prefers-reduced-motion`.
- Aim for strong Lighthouse performance, accessibility, SEO, and best-practice scores.

## 12. Deployment and environment

Prepare the app for deployment with:

- Frontend: Vercel or Netlify.
- Backend: Render, Railway, or another suitable Node hosting provider.
- Database: MongoDB Atlas.
- Media: Cloudinary.
- AI: chosen provider's API, called only from backend.

Create `.env.example` files for frontend and backend.

Example backend variables:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=
JWT_SECRET=
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
AI_PROVIDER=
AI_API_KEY=
AI_MODEL=
CHAT_DAILY_LIMIT=30
```

Example frontend variable:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Do not put private keys in variables prefixed with `VITE_`.

Include:
- Local setup instructions.
- Database connection instructions.
- Admin seed instructions.
- Cloudinary setup instructions.
- AI provider setup and quota notes.
- Deployment instructions.
- Backup and restore notes.

## 13. Testing and quality checklist

- Public pages render correctly on mobile, tablet, and desktop.
- Admin routes cannot be accessed without authentication.
- Non-admin users cannot call admin APIs.
- Admin can update every intended content section without code changes.
- Changes appear on the public site after saving/publishing.
- Draft content is never exposed publicly.
- Image upload, replacement, and deletion work safely.
- Contact messages are stored and visible in admin.
- Chatbot answers only from approved content and respects quotas.
- Chatbot fallback works when API key is missing or quota is exhausted.
- Forms show validation messages and server errors clearly.
- Empty/loading/error states are implemented.
- SEO metadata is correct for each public page.
- No secrets are committed.
- No fake testimonials, analytics, metrics, or personal claims appear.

## 14. Implementation plan for Claude / coding agent

Work in small, verifiable phases. Do not generate the entire application in one uncontrolled step.

### Phase 1 — Inspect and plan
1. Inspect the existing website and any available source repository.
2. Identify existing content, assets, links, and design patterns worth preserving.
3. Report the current structure and propose the final architecture.
4. List missing owner details that must be confirmed.
5. Do not overwrite or delete existing work without approval.

### Phase 2 — Project foundation
1. Set up frontend and backend structure.
2. Configure environment variables and MongoDB connection.
3. Add error handling, logging, validation, and security middleware.
4. Add reusable frontend layout and design tokens.

### Phase 3 — Public portfolio
1. Build responsive Home, About, Projects, Experience/Education, Blog, and Contact pages.
2. Seed only confirmed information; keep uncertain items as drafts.
3. Connect public pages to API endpoints.
4. Add SEO and accessibility basics.

### Phase 4 — Admin CMS
1. Implement admin authentication and protected routes.
2. Build dashboard overview.
3. Build CRUD modules for all editable content.
4. Add media uploads and preview.
5. Add draft/publish and preview workflow.
6. Verify every public content area can be managed from admin.

### Phase 5 — AI chatbot
1. Implement provider adapter and backend endpoint.
2. Add approved-content retrieval and FAQ management.
3. Add rate limits, quotas, and fallback responses.
4. Build accessible floating chat UI.
5. Test free-tier quota and provider failure behavior.

### Phase 6 — Hardening and deployment
1. Add tests for auth, admin permissions, CRUD, uploads, contact, and chatbot.
2. Check mobile responsiveness and accessibility.
3. Run lint, type checks, and production builds.
4. Document deployment and backups.
5. Provide a final report with completed features, known limitations, environment variables, and owner actions still required.

## 15. Definition of done

The project is complete only when:

- The public portfolio is responsive and populated with owner-approved content.
- The owner can log in securely and manage the website from the admin dashboard.
- MongoDB stores all structured content.
- Cloudinary (or an owner-approved alternative) stores media.
- The AI chatbot works through a backend API, uses approved portfolio knowledge, and enforces free-tier usage limits.
- The app has clear setup and deployment documentation.
- No fabricated personal information or project claims are published.
- The owner receives a list of credentials/configuration steps they must complete themselves.

## 16. Important instructions to the coding agent

- First inspect the current website and repository; do not assume the source code or current design.
- Ask before making irreversible changes.
- Use maintainable, production-minded code, not a mockup-only implementation.
- Keep frontend and backend responsibilities separate.
- Do not expose database credentials, Cloudinary secrets, or AI API keys in client code.
- Do not promise that an AI API is permanently free; document its current limits and make the provider replaceable.
- Use Cloudinary by default. Confirm what “malta” means before selecting it as a storage provider.
- Keep all profile, project, skill, experience, education, social, SEO, and chatbot FAQ content editable in admin.
- At the end of each phase, summarize files changed, tests run, and remaining tasks before moving to the next phase.
