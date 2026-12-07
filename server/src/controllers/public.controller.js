import crypto from 'node:crypto';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certificate } from '../models/Certificate.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ChatFAQ } from '../models/ChatFAQ.js';
import { notFound } from '../utils/httpError.js';
import { answerChat } from '../services/chat.service.js';
import { deliverContactEmails, logEmailFailure } from '../services/email.service.js';
import { logger } from '../config/logger.js';

const PUBLIC_PROJECT_FIELDS =
  'title slug shortDescription description problem role features category technologies coverImage gallery liveUrl sourceUrl featured publishedAt seo sortOrder';

export const getPublicSite = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSiteSettings();
  res.json({
    data: {
      siteName: settings.siteName,
      ownerName: settings.ownerName,
      headline: settings.headline,
      shortIntro: settings.shortIntro,
      aboutSummary: settings.aboutSummary,
      profileImage: settings.profileImage,
      logo: settings.logo,
      favicon: settings.favicon,
      resume: settings.resume?.url ? { url: settings.resume.url, fileName: settings.resume.fileName } : null,
      contact: settings.contact,
      socialLinks: settings.socialLinks,
      seoDefaults: settings.seoDefaults,
      chatbot: {
        enabled: settings.chatbotSettings?.enabled ?? false,
        greeting: settings.chatbotSettings?.greeting ?? '',
      },
      footerText: settings.footerText,
    },
  });
});

export const getPublicSkills = asyncHandler(async (_req, res) => {
  const skills = await Skill.find({ isVisible: true }).sort({ category: 1, sortOrder: 1, name: 1 }).lean();
  res.json({ data: skills });
});

export const getPublicProjects = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (typeof req.query.category === 'string' && req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;

  const projects = await Project.find(filter)
    .select(PUBLIC_PROJECT_FIELDS)
    .sort({ featured: -1, sortOrder: 1, publishedAt: -1, createdAt: -1 })
    .lean();
  res.json({ data: projects, meta: { total: projects.length } });
});

export const getPublicProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug, status: 'published' })
    .select(PUBLIC_PROJECT_FIELDS)
    .lean();
  if (!project) throw notFound('Project not found');
  res.json({ data: project });
});

export const getPublicExperience = asyncHandler(async (_req, res) => {
  const items = await Experience.find({ isVisible: true }).sort({ isCurrent: -1, sortOrder: 1, startDate: -1 }).lean();
  res.json({ data: items });
});

export const getPublicEducation = asyncHandler(async (_req, res) => {
  const items = await Education.find({ isVisible: true }).sort({ sortOrder: 1, endDate: -1 }).lean();
  res.json({ data: items });
});

export const getPublicCertificates = asyncHandler(async (_req, res) => {
  const items = await Certificate.find({ isVisible: true }).sort({ sortOrder: 1, issueDate: -1 }).lean();
  res.json({ data: items });
});

export const submitContact = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSiteSettings();
  if (settings.contact?.formEnabled === false) {
    return res.status(403).json({ error: { code: 'CONTACT_DISABLED', message: 'The contact form is currently closed.' } });
  }

  // Honeypot: silently accept to avoid tipping off bots.
  if (req.body.website) {
    return res.status(202).json({ data: { ok: true } });
  }

  const ip = req.ip || req.socket?.remoteAddress || '';
  const ipHash = ip ? crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24) : '';

  await ContactMessage.create({
    name: req.body.name,
    email: req.body.email,
    subject: req.body.subject || '',
    message: req.body.message,
    ipHash,
  });

  // Notify the owner and optionally acknowledge the sender. This is awaited
  // because serverless hosts (Vercel) may stop work once the reply is sent.
  // Email failures are logged but never fail the public contact form.
  try {
    const results = await deliverContactEmails(
      { name: req.body.name, email: req.body.email, subject: req.body.subject || '', message: req.body.message },
      settings
    );
    logEmailFailure(results, 'contact-form');
  } catch (error) {
    logger.error({ error }, 'Contact email delivery failed');
  }

  res.status(201).json({ data: { ok: true, message: 'Message received. Thank you.' } });
});

export const postChat = asyncHandler(async (req, res) => {
  const ip = req.ip || req.socket?.remoteAddress || '';
  const result = await answerChat({
    message: req.body.message,
    sessionId: req.body.sessionId,
    ip,
  });
  res.json({ data: result });
});

export const getPublicChatFAQs = asyncHandler(async (_req, res) => {
  const items = await ChatFAQ.find({ isPublished: true })
    .select('question answer tags sortOrder')
    .sort({ sortOrder: 1, createdAt: -1 })
    .lean();
  res.json({ data: items });
});
