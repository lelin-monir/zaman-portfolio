import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(5000),
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(1),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_NAME: z.string().default('portfolio_token'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().default('portfolio'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.0-flash'),
  CHAT_PROVIDER: z.string().default('gemini'),
  // Trim (and unquote the API key) so a value pasted into a hosting dashboard
  // with stray spaces/quotes still authenticates instead of failing with a 401.
  RESEND_API_KEY: z
    .string()
    .optional()
    .default('')
    .transform((v) => v.trim().replace(/^["']|["']$/g, '').trim()),
  RESEND_FROM_EMAIL: z.string().optional().default('onboarding@resend.dev').transform((v) => v.trim()),
  RESEND_WEBHOOK_SECRET: z.string().optional().default('').transform((v) => v.trim()),
  RESEND_INBOUND_ADDRESS: z.string().optional().default('').transform((v) => v.trim()),
  CONTACT_TO_EMAIL: z.string().optional().default('').transform((v) => v.trim()),
  EMAIL_AUTO_REPLY: z.string().optional().default('true').transform((v) => v === 'true'),
  CHAT_DAILY_LIMIT: z.coerce.number().default(30),
  CHAT_GLOBAL_DAILY_LIMIT: z.coerce.number().default(200),
  CHAT_MAX_MESSAGE_LENGTH: z.coerce.number().default(1000),
  LOGIN_WINDOW_MS: z.coerce.number().default(900000),
  LOGIN_MAX_ATTEMPTS: z.coerce.number().default(10),
  ADMIN_EMAIL: z.string().optional().default('').transform((v) => v.trim().toLowerCase()),
  ADMIN_PASSWORD: z.string().optional().default(''),
  ADMIN_NAME: z.string().optional().default('Admin'),

  // Owner/profile defaults (non-secret). Used to seed SiteSettings; editable later in admin.
  OWNER_NAME: z.string().optional().default('Mohmmad Monir'),
  OWNER_HEADLINE: z.string().optional().default('MERN Web Developer'),
  OWNER_SHORT_INTRO: z.string().optional().default(''),
  OWNER_ABOUT: z.string().optional().default(''),
  OWNER_EMAIL: z.string().optional().default('').transform((v) => v.trim()),
  OWNER_PHONE: z.string().optional().default(''),
  OWNER_LOCATION: z.string().optional().default(''),
  OWNER_SHOW_LOCATION: z.string().optional().default('false').transform((v) => v === 'true'),
  SOCIAL_GITHUB: z.string().optional().default(''),
  SOCIAL_LINKEDIN: z.string().optional().default(''),
  SOCIAL_FACEBOOK: z.string().optional().default(''),
  SOCIAL_X: z.string().optional().default(''),
  SOCIAL_WEBSITE: z.string().optional().default(''),
  SITE_PUBLIC_URL: z.string().optional().default('').transform((v) => v.trim()),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `- ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  console.error('Invalid environment configuration:\n' + issues);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
export const isDev = env.NODE_ENV === 'development';
