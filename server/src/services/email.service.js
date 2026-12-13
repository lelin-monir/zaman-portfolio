import { Resend } from 'resend';
import { env, isProd } from '../config/env.js';
import { logger } from '../config/logger.js';

let client;

function getClient() {
  if (!env.RESEND_API_KEY) return null;
  if (!client) client = new Resend(env.RESEND_API_KEY);
  return client;
}

export function emailConfigured() {
  return Boolean(env.RESEND_API_KEY);
}

export function inboundConfigured() {
  return Boolean(env.RESEND_API_KEY && env.RESEND_WEBHOOK_SECRET);
}

function headerSafe(value = '') {
  return String(value).replace(/[\r\n]+/g, ' ').trim();
}

function ownerAddress(settings) {
  return (
    env.CONTACT_TO_EMAIL ||
    settings?.contact?.email ||
    env.OWNER_EMAIL ||
    ''
  ).trim();
}

function addressOnly(value = '') {
  const match = String(value).match(/<([^>]+)>/);
  return (match ? match[1] : String(value)).trim().toLowerCase();
}

/** True when the sender uses Resend's shared test address (onboarding@resend.dev). */
export function isTestSenderAddress(from = env.RESEND_FROM_EMAIL) {
  return /@resend\.dev$/i.test(addressOnly(from));
}

function isResendTestSender() {
  return isTestSenderAddress();
}

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function layout({ title, intro, body, footer }) {
  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#080a08;color:#f5f5f5;font-family:Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#080a08;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#151a15;border:1px solid #2a3029;border-radius:18px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px 8px;">
                <p style="margin:0;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#b6ff3b;">Portfolio</p>
                <h1 style="margin:10px 0 0;font-size:24px;line-height:1.25;color:#f5f5f5;">${escapeHtml(title)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 0;">
                <p style="margin:0 0 18px;font-size:15px;line-height:1.7;color:#a8b0a6;">${escapeHtml(intro)}</p>
                ${body}
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 30px;">
                <p style="margin:0;font-size:12px;line-height:1.6;color:#7c847b;">${escapeHtml(footer)}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function detailsBlock(rows) {
  const cells = rows
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 0;font-size:13px;color:#7c847b;width:110px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:6px 0;font-size:14px;color:#f5f5f5;word-break:break-word;">${escapeHtml(value)}</td></tr>`
    )
    .join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-top:1px solid #2a3029;border-bottom:1px solid #2a3029;">${cells}</table>`;
}

export async function sendEmail({ to, subject, text, html, replyTo }) {
  const resend = getClient();
  if (!resend) {
    // Error level on purpose: the caller still replies success (to avoid
    // revealing which addresses have accounts), so this log line may be the
    // only sign that no mail was actually sent.
    logger.error(
      'Resend is not configured (RESEND_API_KEY missing); email NOT sent. Set RESEND_API_KEY in this environment (on Vercel: Project Settings > Environment Variables for Production, then redeploy).'
    );
    return { ok: false, skipped: true, reason: 'not_configured' };
  }
  if (!to) {
    return { ok: false, skipped: true, reason: 'no_recipient' };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: env.RESEND_FROM_EMAIL,
      to: Array.isArray(to) ? to : [to],
      subject: headerSafe(subject),
      text,
      html,
      replyTo: replyTo ? headerSafe(replyTo) : undefined,
    });

    if (error) {
      logger.error({ error }, 'Resend email send failed');
      return { ok: false, error };
    }
    return { ok: true, id: data?.id };
  } catch (error) {
    logger.error({ error }, 'Resend email send threw');
    return { ok: false, error };
  }
}

export async function sendOwnerNotification(message, settings) {
  const to = ownerAddress(settings);
  if (!to) {
    logger.warn('No CONTACT_TO_EMAIL / owner contact email configured; notification skipped.');
    return { ok: false, skipped: true, reason: 'no_owner_address' };
  }

  const subject = `New portfolio message from ${message.name}`;
  const text = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Subject: ${message.subject || '(no subject)'}`,
    '',
    message.message,
  ].join('\n');

  const html = layout({
    title: 'New contact message',
    intro: `${message.name} sent a message through your portfolio contact form. Reply directly to this email to answer them.`,
    body: `${detailsBlock([
      ['Name', message.name],
      ['Email', message.email],
      ['Subject', message.subject || '(no subject)'],
    ])}<p style="margin:0 0 24px;font-size:15px;line-height:1.75;color:#f5f5f5;white-space:pre-wrap;">${escapeHtml(message.message)}</p>`,
    footer: 'Sent automatically by your portfolio contact form.',
  });

  const result = await sendEmail({ to, subject, text, html, replyTo: message.email });
  if (result.ok) logger.info({ id: result.id }, 'Contact notification email sent');
  return result;
}

export async function sendContactAutoReply(message, settings) {
  if (!env.EMAIL_AUTO_REPLY) {
    return { ok: false, skipped: true, reason: 'auto_reply_disabled' };
  }
  if (isResendTestSender()) {
    // onboarding@resend.dev can only send to the account owner, so external
    // auto-replies will bounce. Configure a verified domain to enable them.
    logger.info('Contact auto-reply skipped: RESEND_FROM_EMAIL uses resend.dev.');
    return { ok: false, skipped: true, reason: 'test_sender' };
  }

  // The recipient address is whatever a visitor typed into the public form, so
  // this email must contain only fixed, owner-controlled text. Never echo the
  // submitted name, subject or message: that would let anyone use this domain
  // to send arbitrary content to arbitrary addresses.
  const owner = ownerAddress(settings);
  const ownerName = settings?.ownerName || env.OWNER_NAME;
  const subject = `Thanks for reaching out to ${ownerName}`;
  const text = [
    'Hi,',
    '',
    'Thanks for your message. I received it and will get back to you soon.',
    '',
    'If you did not send a message through my portfolio, you can ignore this email.',
    '',
    `— ${ownerName}`,
  ].join('\n');

  const html = layout({
    title: 'Thanks for reaching out',
    intro: 'Your message reached my inbox. I will get back to you as soon as I can.',
    body: '<p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#a8b0a6;">If you did not send a message through my portfolio, you can ignore this email.</p>',
    footer: `Sent by ${ownerName}'s portfolio.`,
  });

  const result = await sendEmail({ to: message.email, subject, text, html, replyTo: owner || undefined });
  if (result.ok) logger.info({ id: result.id }, 'Contact auto-reply sent');
  return result;
}

export function deliverContactEmails(message, settings) {
  return Promise.allSettled([
    sendOwnerNotification(message, settings),
    sendContactAutoReply(message, settings),
  ]);
}

export async function sendAdminReply({ message, body, settings, sentBy }) {
  const owner = ownerAddress(settings);
  const ownerName = settings?.ownerName || env.OWNER_NAME;
  const baseSubject = String(message.subject || 'your message').replace(/^\s*((re|fw|fwd)\s*:\s*)+/i, '').trim();
  const subject = `Re: ${baseSubject || 'your message'}`;
  const text = [body, '', `— ${ownerName}`, owner ? `Reply to: ${owner}` : '']
    .filter(Boolean)
    .join('\n');
  const html = layout({
    title: subject,
    intro: `Reply from ${ownerName}.`,
    body: `<p style="margin:0 0 18px;font-size:15px;line-height:1.75;color:#f5f5f5;white-space:pre-wrap;">${escapeHtml(body)}</p>`,
    footer: `${ownerName}'s portfolio${owner ? ` · ${owner}` : ''}${sentBy ? ` · sent by ${sentBy}` : ''}`,
  });

  return sendEmail({ to: message.email, subject, text, html, replyTo: owner || undefined });
}

export async function sendLoginLinkEmail({ to, url, minutes, ownerName }) {
  if (isResendTestSender()) {
    // onboarding@resend.dev can only deliver to the Resend account owner's
    // inbox, and that mail often lands in spam. The send below still works
    // when the admin is the account owner (the common single-owner setup),
    // but a verified sending domain is needed for reliable delivery.
    logger.warn(
      { to },
      'Sending sign-in link from the Resend test sender (onboarding@resend.dev): only the Resend account owner inbox receives it, often in spam. Verify your own domain in Resend and set RESEND_FROM_EMAIL to an address on it.'
    );
  }
  const name = ownerName || env.OWNER_NAME;
  const subject = `Your sign-in link for ${name}'s portfolio admin`;
  const text = [
    'Use this link to sign in to your portfolio admin:',
    '',
    url,
    '',
    `It works once and expires in ${minutes} minutes.`,
    'If you did not ask to sign in, ignore this email; nobody can sign in without the link.',
  ].join('\n');

  const html = layout({
    title: 'Sign in to your admin',
    intro: `Click the button to sign in. The link works once and expires in ${minutes} minutes.`,
    body: `<p style="margin:0 0 22px;"><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#b6ff3b;color:#080a08;font-size:15px;font-weight:700;text-decoration:none;">Sign in to admin</a></p><p style="margin:0 0 22px;font-size:13px;line-height:1.7;color:#7c847b;word-break:break-all;">Or paste this address into your browser:<br />${escapeHtml(url)}</p>`,
    footer: 'If you did not ask to sign in, ignore this email. Nobody can sign in without the link.',
  });

  return sendEmail({ to, subject, text, html });
}

export async function fetchReceivedEmail(emailId) {
  const resend = getClient();
  if (!resend) throw new Error('Resend is not configured');
  const { data, error } = await resend.emails.receiving.get(emailId);
  if (error) throw new Error(error.message || 'Could not load received email');
  return data;
}

export function verifyResendWebhook(payload, headers) {
  const resend = getClient();
  if (!resend) throw new Error('Resend is not configured');
  return resend.webhooks.verify({
    payload,
    headers,
    webhookSecret: env.RESEND_WEBHOOK_SECRET,
  });
}

export function parseAddress(value = '') {
  const raw = headerSafe(value);
  const match = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1].trim() || match[2].trim(), email: match[2].trim().toLowerCase() };
  }
  const email = raw.trim().toLowerCase();
  return { name: email, email };
}

export function htmlToText(html = '') {
  return String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function logEmailFailure(results, context) {
  for (const result of results) {
    if (result.status === 'rejected') {
      logger.error({ error: result.reason, context }, 'Email delivery task failed');
    }
  }
}

// Exposed for diagnostics in admin/deploy checks without revealing the key.
// The from address is not secret (it appears in the From header of every
// received mail), and `configured` lets the site owner verify production
// email settings from /api/health even when locked out of the admin.
export function emailStatus() {
  return {
    configured: emailConfigured(),
    inboundConfigured: inboundConfigured(),
    from: env.RESEND_FROM_EMAIL,
    testSender: isTestSenderAddress(),
    ownerAddressConfigured: Boolean(env.CONTACT_TO_EMAIL || env.OWNER_EMAIL),
    autoReply: env.EMAIL_AUTO_REPLY,
    nodeEnv: isProd ? 'production' : env.NODE_ENV,
  };
}
