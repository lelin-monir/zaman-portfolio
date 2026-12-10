import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { Skill } from '../models/Skill.js';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certificate } from '../models/Certificate.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { ChatFAQ } from '../models/ChatFAQ.js';
import { makeCrudController } from '../controllers/crud.controller.js';
import { notFound, badRequest } from '../utils/httpError.js';
import { uploadImage, uploadDocument, requireMatchingFileType } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimiters.js';
import { validateBody } from '../middleware/validate.js';
import { ADMIN_SCHEMAS, siteSettingsSchema, messageStatusSchema } from '../validators/admin.js';
import { uploadBuffer, deleteAsset, shapeMedia, ensureMediaReady } from '../services/media.service.js';
import { sendAdminReply } from '../services/email.service.js';
import { env } from '../config/env.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('admin', 'editor'));

function mountCrud(path, Model, options) {
  const c = makeCrudController(Model, { schema: ADMIN_SCHEMAS[path], ...options });
  adminRouter.get(`/${path}`, c.list);
  adminRouter.get(`/${path}/:id`, c.get);
  adminRouter.post(`/${path}`, c.create);
  adminRouter.put(`/${path}/:id`, c.update);
  adminRouter.patch(`/${path}/:id`, c.update);
  adminRouter.delete(`/${path}/:id`, c.remove);
}

function mediaFolder(sub, fallback) {
  const clean = String(sub || '')
    .replace(/[^a-zA-Z0-9/_-]/g, '')
    .replace(/\.{2,}/g, '')
    .replace(/^\/+|\/+$/g, '');
  return `${env.CLOUDINARY_FOLDER || 'portfolio'}/${clean || fallback}`;
}

adminRouter.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [
      projects,
      publishedProjects,
      draftProjects,
      skills,
      experience,
      education,
      certificates,
      chatFaqs,
      unreadMessages,
      messages,
      recentMessages,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'published' }),
      Project.countDocuments({ status: 'draft' }),
      Skill.countDocuments(),
      Experience.countDocuments(),
      Education.countDocuments(),
      Certificate.countDocuments(),
      ChatFAQ.countDocuments(),
      ContactMessage.countDocuments({ status: 'unread' }),
      ContactMessage.countDocuments(),
      ContactMessage.find().sort({ createdAt: -1 }).limit(5).select('name email subject status createdAt').lean(),
    ]);
    res.json({
      data: {
        counts: {
          projects,
          publishedProjects,
          draftProjects,
          skills,
          experience,
          education,
          certificates,
          chatFaqs,
          unreadMessages,
          messages,
        },
        recentMessages,
      },
    });
  })
);

adminRouter.get(
  '/site-settings',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSiteSettings();
    res.json({ data: settings });
  })
);

adminRouter.put(
  '/site-settings',
  validateBody(siteSettingsSchema),
  asyncHandler(async (req, res) => {
    const settings = await getOrCreateSiteSettings();
    const allowed = [
      'siteName', 'ownerName', 'headline', 'shortIntro', 'aboutSummary',
      'profileImage', 'logo', 'favicon', 'resume', 'contact', 'socialLinks', 'seoDefaults',
      'chatbotSettings', 'footerText',
    ];
    for (const key of allowed) {
      if (req.body[key] !== undefined) settings[key] = req.body[key];
    }
    await settings.save();
    res.json({ data: settings });
  })
);

// Media upload (Cloudinary). Requires CLOUDINARY_* in env.
adminRouter.post(
  '/uploads/image',
  uploadLimiter,
  (req, res, next) => uploadImage(req, res, (err) => (err ? next(err) : next())),
  requireMatchingFileType,
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('No file uploaded');
    ensureMediaReady();
    const folder = mediaFolder(req.body.folder, 'images');
    const result = await uploadBuffer(req.file.buffer, { folder, resourceType: 'image', filename: req.file.originalname });
    res.status(201).json({ data: shapeMedia(result, req.body.alt || '') });
  })
);

adminRouter.post(
  '/uploads/document',
  uploadLimiter,
  (req, res, next) => uploadDocument(req, res, (err) => (err ? next(err) : next())),
  requireMatchingFileType,
  asyncHandler(async (req, res) => {
    if (!req.file) throw badRequest('No file uploaded');
    ensureMediaReady();
    const folder = mediaFolder(req.body.folder, 'documents');
    const isPdf = req.file.mimetype === 'application/pdf';
    const result = await uploadBuffer(req.file.buffer, {
      folder,
      resourceType: isPdf ? 'raw' : 'image',
      filename: req.file.originalname,
    });
    res.status(201).json({ data: { ...shapeMedia(result, req.body.alt || ''), fileName: req.file.originalname } });
  })
);

adminRouter.delete(
  '/uploads/:publicId(*)',
  asyncHandler(async (req, res) => {
    const publicId = decodeURIComponent(req.params.publicId);
    const resourceType = typeof req.query.resourceType === 'string' ? req.query.resourceType : 'image';
    const result = await deleteAsset(publicId, resourceType);
    res.json({ data: result });
  })
);

mountCrud('skills', Skill, { defaultSort: { category: 1, sortOrder: 1, name: 1 } });
mountCrud('projects', Project, { slugFrom: 'title', defaultSort: { featured: -1, sortOrder: 1, createdAt: -1 } });
mountCrud('experience', Experience, { defaultSort: { isCurrent: -1, sortOrder: 1, startDate: -1 } });
mountCrud('education', Education, { defaultSort: { sortOrder: 1, endDate: -1 } });
mountCrud('certificates', Certificate, { defaultSort: { sortOrder: 1, issueDate: -1 } });
mountCrud('chat-faqs', ChatFAQ, { defaultSort: { sortOrder: 1, createdAt: -1 } });

// Messages: list/get/update status/delete only (no public create here)
adminRouter.get('/messages', asyncHandler(async (_req, res) => {
  const items = await ContactMessage.find().sort({ createdAt: -1 }).lean();
  res.json({ data: items, meta: { total: items.length } });
}));
adminRouter.get('/messages/:id', asyncHandler(async (req, res) => {
  const item = await ContactMessage.findById(req.params.id).lean();
  if (!item) throw notFound();
  res.json({ data: item });
}));
adminRouter.patch('/messages/:id', validateBody(messageStatusSchema), asyncHandler(async (req, res) => {
  const item = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!item) throw notFound();
  res.json({ data: item });
}));
adminRouter.post('/messages/:id/reply', asyncHandler(async (req, res) => {
  const body = String(req.body?.body || '').trim();
  if (!body) throw badRequest('Reply message is required');
  if (body.length > 4000) throw badRequest('Reply must be 4000 characters or fewer');

  const message = await ContactMessage.findById(req.params.id);
  if (!message) throw notFound();

  const settings = await getOrCreateSiteSettings();
  const result = await sendAdminReply({
    message,
    body,
    settings,
    sentBy: req.user?.email || '',
  });

  if (!result.ok) {
    if (result.skipped) throw badRequest('Email is not configured on the server.');
    throw badRequest(result.error?.message || 'The email could not be sent. Check the Resend configuration.');
  }

  message.replies.push({
    body,
    sentAt: new Date(),
    resendEmailId: result.id || '',
    sentBy: req.user?.email || '',
  });
  if (message.status === 'unread') message.status = 'read';
  await message.save();
  res.json({ data: message });
}));
adminRouter.delete('/messages/:id', asyncHandler(async (req, res) => {
  const item = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!item) throw notFound();
  res.json({ data: { ok: true } });
}));
