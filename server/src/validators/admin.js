import { z } from 'zod';

// Validation for admin CMS payloads. Limits mirror the Mongoose models.
// Unknown keys are stripped by Zod, so whole-document form submissions
// (which include _id/createdAt/etc.) are safe to parse.

const str = (max) => z.string().trim().max(max);
const optStr = (max) => str(max).optional();
const bool = z.boolean().optional();
const sortOrder = z.coerce.number().int().min(-10000).max(10000).optional();
const stringArray = (maxItems = 50, maxLen = 300) =>
  z.array(z.string().trim().max(maxLen)).max(maxItems).optional();

// Allows empty values, relative paths, bare domains, and http(s) URLs.
// Rejects dangerous schemes (javascript:, data:text/html, vbscript:) that
// would be unsafe if rendered into an href/src.
function isSafeUrl(v) {
  if (v === '') return true;
  const lower = v.toLowerCase();
  if (lower.startsWith('data:image/')) return true;
  if (/^\s*(javascript|vbscript)\s*:/i.test(v)) return false;
  if (lower.startsWith('data:')) return false;
  if (v.includes('://')) {
    try {
      const url = new URL(v);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
  return true;
}

const urlStr = (max = 500) =>
  str(max)
    .refine(isSafeUrl, 'URL must be http(s), a relative path, or empty')
    .optional();

const emailOrEmpty = str(200)
  .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), 'Enter a valid email or leave empty')
  .optional();

export const mediaSchema = z.object({
  url: urlStr(1000),
  publicId: optStr(500),
  alt: optStr(500),
  width: z.coerce.number().int().min(0).max(100000).optional(),
  height: z.coerce.number().int().min(0).max(100000).optional(),
  format: optStr(60),
  resourceType: optStr(60),
});

export const skillSchema = z.object({
  name: str(80).min(1),
  category: str(60).min(1),
  description: optStr(300),
  proficiencyLabel: optStr(40),
  icon: optStr(60),
  sortOrder,
  isVisible: bool,
});

export const projectSchema = z.object({
  title: str(140).min(1),
  slug: optStr(120),
  shortDescription: optStr(280),
  description: optStr(12000),
  problem: optStr(4000),
  role: optStr(800),
  features: stringArray(100, 300),
  category: optStr(60),
  technologies: stringArray(50, 100),
  coverImage: mediaSchema.optional(),
  gallery: z.array(mediaSchema).max(30).optional(),
  liveUrl: urlStr(500),
  sourceUrl: urlStr(500),
  featured: bool,
  status: z.enum(['draft', 'published']).optional(),
  sortOrder,
  publishedAt: z.union([z.string().max(60), z.date(), z.null()]).optional(),
  seo: z
    .object({
      title: optStr(140),
      description: optStr(300),
    })
    .optional(),
});

export const experienceSchema = z.object({
  company: str(140).min(1),
  role: str(140).min(1),
  employmentType: optStr(60),
  location: optStr(120),
  startDate: optStr(40),
  endDate: optStr(40),
  isCurrent: bool,
  description: optStr(4000),
  achievements: stringArray(100, 1000),
  sortOrder,
  isVisible: bool,
});

export const educationSchema = z.object({
  institution: str(160).min(1),
  degree: optStr(160),
  field: optStr(160),
  startDate: optStr(40),
  endDate: optStr(40),
  description: optStr(2000),
  sortOrder,
  isVisible: bool,
});

export const certificateSchema = z.object({
  title: str(160).min(1),
  issuer: optStr(160),
  issueDate: optStr(40),
  credentialUrl: urlStr(500),
  image: mediaSchema.optional(),
  sortOrder,
  isVisible: bool,
});

export const chatFAQSchema = z.object({
  question: str(300).min(1),
  answer: str(3000).min(1),
  tags: stringArray(30, 100),
  isPublished: bool,
  sortOrder,
});

// All top-level fields optional: PUT replaces only the provided sections.
export const siteSettingsSchema = z.object({
  siteName: optStr(200),
  ownerName: optStr(200),
  headline: optStr(300),
  shortIntro: optStr(2000),
  aboutSummary: optStr(10000),
  profileImage: mediaSchema.optional(),
  logo: mediaSchema.optional(),
  favicon: mediaSchema.optional(),
  resume: z
    .object({
      url: urlStr(1000),
      publicId: optStr(500),
      fileName: optStr(300),
    })
    .optional(),
  contact: z
    .object({
      email: emailOrEmpty,
      phone: optStr(60),
      location: optStr(200),
      showLocation: bool,
      formEnabled: bool,
    })
    .optional(),
  socialLinks: z
    .object({
      github: urlStr(500),
      linkedin: urlStr(500),
      facebook: urlStr(500),
      x: urlStr(500),
      website: urlStr(500),
    })
    .optional(),
  seoDefaults: z
    .object({
      title: optStr(300),
      description: optStr(1000),
      ogImage: mediaSchema.optional(),
    })
    .optional(),
  chatbotSettings: z
    .object({
      enabled: bool,
      greeting: optStr(1000),
      fallbackMessage: optStr(1000),
      dailyLimit: z.coerce.number().int().min(0).max(100000).optional(),
    })
    .optional(),
  footerText: optStr(1000),
});

export const messageStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

export const ADMIN_SCHEMAS = {
  skills: skillSchema,
  projects: projectSchema,
  experience: experienceSchema,
  education: educationSchema,
  certificates: certificateSchema,
  'chat-faqs': chatFAQSchema,
};
