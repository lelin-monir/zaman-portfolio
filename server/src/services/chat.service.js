import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { getOrCreateSiteSettings } from '../models/SiteSettings.js';
import { Project } from '../models/Project.js';
import { Skill } from '../models/Skill.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { Certificate } from '../models/Certificate.js';
import { ChatFAQ } from '../models/ChatFAQ.js';
import { ChatUsage } from '../models/ChatUsage.js';
import { getChatProvider } from './ai/index.js';

function dayBucket() {
  return new Date().toISOString().slice(0, 10);
}

function fallback(settings, message) {
  return {
    reply:
      message ||
      settings.chatbotSettings?.fallbackMessage ||
      "I don't have that detail yet. Please use the contact page and I'll follow up.",
    fallback: true,
  };
}

async function buildContext() {
  const [settings, projects, skills, experience, education, certificates, faqs] = await Promise.all([
    getOrCreateSiteSettings(),
    Project.find({ status: 'published' })
      .select('title shortDescription description problem role features technologies category liveUrl sourceUrl')
      .limit(30)
      .lean(),
    Skill.find({ isVisible: true }).select('name category proficiencyLabel').limit(80).lean(),
    Experience.find({ isVisible: true })
      .select('company role employmentType startDate endDate isCurrent description')
      .limit(20)
      .lean(),
    Education.find({ isVisible: true })
      .select('institution degree field startDate endDate description')
      .limit(10)
      .lean(),
    Certificate.find({ isVisible: true }).select('title issuer issueDate').limit(20).lean(),
    ChatFAQ.find({ isPublished: true }).select('question answer').limit(60).lean(),
  ]);

  const lines = [];
  lines.push(`Owner: ${settings.ownerName}`);
  lines.push(`Headline: ${settings.headline}`);
  if (settings.shortIntro) lines.push(`Intro: ${settings.shortIntro}`);
  if (settings.aboutSummary) lines.push(`About: ${settings.aboutSummary}`);
  if (settings.contact?.email) lines.push(`Public email: ${settings.contact.email}`);
  if (settings.contact?.showLocation && settings.contact?.location) lines.push(`Location: ${settings.contact.location}`);

  if (projects.length) {
    lines.push('Published projects:');
    for (const p of projects) {
      lines.push(
        `- ${p.title}${p.category ? ` (${p.category})` : ''}: ${p.shortDescription || ''} Tech: ${(p.technologies || []).join(', ')}`
      );
    }
  }

  if (skills.length) {
    lines.push('Visible skills: ' + skills.map((s) => `${s.name}${s.category ? ` [${s.category}]` : ''}`).join(', '));
  }

  if (experience.length) {
    lines.push('Experience:');
    for (const e of experience) {
      lines.push(
        `- ${e.role} at ${e.company} (${e.startDate || 'date TBD'} to ${e.isCurrent ? 'present' : e.endDate || 'date TBD'})`
      );
    }
  }

  if (education.length) {
    lines.push('Education:');
    for (const e of education) {
      lines.push(`- ${e.degree || e.field || 'Study'} at ${e.institution} (${e.endDate || 'date TBD'})`);
    }
  }

  if (certificates.length) {
    lines.push('Certificates: ' + certificates.map((c) => c.title).join(', '));
  }

  if (faqs.length) {
    lines.push('Approved FAQ:');
    for (const f of faqs) lines.push(`Q: ${f.question}\nA: ${f.answer}`);
  }

  return { settings, context: lines.join('\n') };
}

export async function answerChat({ message, sessionId, ip }) {
  const { settings, context } = await buildContext();

  if (!settings.chatbotSettings?.enabled) {
    return { ...fallback(settings, 'Chat is currently disabled.'), disabled: true };
  }
  const provider = getChatProvider();
  if (!provider.isConfigured()) {
    return fallback(settings, 'The chat assistant is not configured yet. Please use the contact page.');
  }

  const bucket = dayBucket();
  const identity = sessionId || ip || 'anonymous';
  const sessionHash = crypto.createHash('sha256').update(identity).digest('hex').slice(0, 32);
  const dailyLimit = settings.chatbotSettings.dailyLimit || env.CHAT_DAILY_LIMIT;

  const existing = await ChatUsage.findOne({ dateBucket: bucket, sessionHash });
  if (existing && existing.requestCount >= dailyLimit) {
    return fallback(settings, "I've reached today's chat limit. Please use the contact page or come back tomorrow.");
  }

  const globalAgg = await ChatUsage.aggregate([
    { $match: { dateBucket: bucket } },
    { $group: { _id: null, total: { $sum: '$requestCount' } } },
  ]);
  const globalTotal = globalAgg[0]?.total || 0;
  if (globalTotal >= env.CHAT_GLOBAL_DAILY_LIMIT) {
    return fallback(settings, 'The chat assistant is at capacity today. Please use the contact page.');
  }

  await ChatUsage.findOneAndUpdate(
    { dateBucket: bucket, sessionHash },
    { $inc: { requestCount: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const system = [
    `You are the portfolio assistant for ${settings.ownerName}.`,
    'Answer ONLY using the verified context below.',
    'If the answer is not in the context, say you do not have that detail and suggest the Contact page.',
    'Never invent personal details, dates, employers, clients, metrics, links, or project results.',
    'Keep answers concise (2-4 sentences). Do not answer unrelated high-risk questions; redirect politely.',
    '',
    'VERIFIED CONTEXT:',
    context || '(No published portfolio content yet.)',
  ].join('\n');

  try {
    const text = await provider.generate({ system, message });
    if (!text) return fallback(settings);
    return { reply: text, fallback: false };
  } catch {
    return fallback(settings);
  }
}
