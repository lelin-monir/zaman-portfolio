import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' },
    alt: { type: String, default: '' },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: 'main', unique: true, immutable: true },
    siteName: { type: String, default: 'Mohmmad Monir' },
    ownerName: { type: String, default: 'Mohmmad Monir' },
    headline: {
      type: String,
      default: 'MERN Web Developer',
    },
    shortIntro: { type: String, default: '' },
    aboutSummary: { type: String, default: '' },
    profileImage: { type: imageSchema, default: () => ({}) },
    logo: { type: imageSchema, default: () => ({}) },
    favicon: { type: imageSchema, default: () => ({}) },
    resume: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      fileName: { type: String, default: '' },
    },
    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      showLocation: { type: Boolean, default: false },
      formEnabled: { type: Boolean, default: true },
    },
    socialLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      facebook: { type: String, default: '' },
      x: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    seoDefaults: {
      title: { type: String, default: 'Mohmmad Monir | MERN Web Developer' },
      description: { type: String, default: '' },
      ogImage: { type: imageSchema, default: () => ({}) },
    },
    chatbotSettings: {
      enabled: { type: Boolean, default: true },
      greeting: {
        type: String,
        default: "Hi! I can help you learn about Mohmmad Monir's background, skills, and projects.",
      },
      fallbackMessage: {
        type: String,
        default: "I don't have that detail right now. You can use the contact page to reach out directly.",
      },
      dailyLimit: { type: Number, default: 30 },
    },
    footerText: { type: String, default: '' },
  },
  { timestamps: true }
);

export const SiteSettings = mongoose.model('SiteSettings', siteSettingsSchema);

export async function getOrCreateSiteSettings() {
  const existing = await SiteSettings.findOne({ singleton: 'main' });
  if (existing) return existing;
  return SiteSettings.create({ singleton: 'main' });
}
