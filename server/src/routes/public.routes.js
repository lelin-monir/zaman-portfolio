import { Router } from 'express';
import {
  getPublicSite,
  getPublicSkills,
  getPublicProjects,
  getPublicProjectBySlug,
  getPublicExperience,
  getPublicEducation,
  getPublicCertificates,
  getPublicChatFAQs,
  submitContact,
  postChat,
} from '../controllers/public.controller.js';
import { validateBody } from '../middleware/validate.js';
import { contactSchema } from '../validators/contact.js';
import { chatSchema } from '../validators/chat.js';
import { contactLimiter, chatLimiter } from '../middleware/rateLimiters.js';

export const publicRouter = Router();

publicRouter.get('/site', getPublicSite);
publicRouter.get('/sections', (_req, res) => res.json({ data: [] }));
publicRouter.get('/skills', getPublicSkills);
publicRouter.get('/projects', getPublicProjects);
publicRouter.get('/projects/:slug', getPublicProjectBySlug);
publicRouter.get('/experience', getPublicExperience);
publicRouter.get('/education', getPublicEducation);
publicRouter.get('/certificates', getPublicCertificates);
publicRouter.get('/chat/faqs', getPublicChatFAQs);
publicRouter.post('/chat', chatLimiter, validateBody(chatSchema), postChat);
publicRouter.post('/contact', contactLimiter, validateBody(contactSchema), submitContact);
