import { asyncHandler } from '../utils/asyncHandler.js';
import { logger } from '../config/logger.js';
import { env, isProd } from '../config/env.js';
import { ContactMessage } from '../models/ContactMessage.js';
import {
  fetchReceivedEmail,
  htmlToText,
  parseAddress,
  verifyResendWebhook,
} from '../services/email.service.js';

function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  return JSON.stringify(req.body ?? {});
}

function truncate(value = '', max = 4000) {
  const text = String(value);
  if (text.length <= max) return text;
  return `${text.slice(0, max - 24).trimEnd()}\n\n[message truncated]`;
}

function stripSubjectPrefixes(subject = '') {
  return String(subject).replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').trim();
}

function recipientMatches(address) {
  if (!env.RESEND_INBOUND_ADDRESS) return true;
  const wanted = env.RESEND_INBOUND_ADDRESS.trim().toLowerCase();
  return String(address || '').toLowerCase().includes(wanted);
}

export const handleResendWebhook = asyncHandler(async (req, res) => {
  const payload = rawBody(req);

  if (!env.RESEND_WEBHOOK_SECRET) {
    if (isProd) {
      logger.error('RESEND_WEBHOOK_SECRET is not set; rejecting inbound webhook in production.');
      return res.status(503).json({
        error: { code: 'WEBHOOK_NOT_CONFIGURED', message: 'Webhook signing secret is not configured.' },
      });
    }
    logger.warn('RESEND_WEBHOOK_SECRET is not set; accepting an unverified webhook in development.');
  } else {
    try {
      verifyResendWebhook(payload, req.headers);
    } catch (error) {
      logger.warn({ error }, 'Rejected Resend webhook with an invalid signature.');
      return res.status(400).json({
        error: { code: 'INVALID_SIGNATURE', message: 'Webhook signature verification failed.' },
      });
    }
  }

  let event;
  try {
    event = JSON.parse(payload);
  } catch {
    return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Malformed webhook payload.' } });
  }

  if (event?.type !== 'email.received') {
    return res.json({ data: { received: true, ignored: true } });
  }

  const data = event.data || {};
  const emailId = data.email_id || '';
  if (!emailId) {
    logger.warn({ event }, 'Resend email.received webhook had no email_id.');
    return res.json({ data: { received: true, ignored: true } });
  }

  const existing = await ContactMessage.findOne({ resendEmailId: emailId }).select('_id').lean();
  if (existing) {
    return res.json({ data: { received: true, duplicate: true } });
  }

  if (!recipientMatches(data.to?.join(' ') || '')) {
    logger.info({ emailId }, 'Inbound email ignored: recipient does not match RESEND_INBOUND_ADDRESS.');
    return res.json({ data: { received: true, ignored: true } });
  }

  let email = null;
  let bodyError = '';
  try {
    email = await fetchReceivedEmail(emailId);
  } catch (error) {
    bodyError = error?.message || 'Could not load received email.';
    logger.error({ error, emailId }, 'Could not fetch inbound email content from Resend.');
  }

  const parsed = parseAddress(email?.from || data.from || '');
  const subject = stripSubjectPrefixes(email?.subject || data.subject || '') || '(no subject)';
  const body =
    email?.text?.trim() ||
    htmlToText(email?.html || '') ||
    'This email was received, but its body could not be loaded. Grant the Resend API key read access, then open the message in the Resend dashboard to view it.';

  await ContactMessage.create({
    name: truncate(parsed.name, 120) || parsed.email,
    email: parsed.email.slice(0, 200),
    subject: truncate(subject, 200),
    message: truncate(body, 4000),
    status: 'unread',
    source: 'email',
    resendEmailId: truncate(emailId, 120),
    messageId: String(email?.message_id || data.message_id || '').slice(0, 300),
    replies: [],
    ipHash: '',
  });

  logger.info({ emailId, from: parsed.email, bodyLoaded: Boolean(email) }, 'Inbound email stored');
  return res.json({
    data: { received: true, bodyLoaded: Boolean(email), warning: bodyError || undefined },
  });
});
