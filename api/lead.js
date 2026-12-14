import { CONTACT } from '../src/data/contact.js';
import { normalizePhone } from '../src/utils/phone.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const GRAPH_URL = 'https://graph.facebook.com/v21.0';
const LEAD_TO = process.env.LEAD_TO || 'hello@nebulyx.live';
const LEAD_FROM = process.env.LEAD_FROM || 'hello@nebulyx.live';
const BUSINESS_WHATSAPP = (process.env.LEAD_WHATSAPP || CONTACT.whatsapp).replace(/\D/g, '');
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { name: 100, email: 200, phone: 24, service: 120, stage: 40, preferredTime: 40, message: 3000, _form: 60 };
const SINGLE_LINE = new Set(['name', 'email', 'phone', 'service', 'stage', 'preferredTime', '_form']);
const ALLOWED_ORIGINS = new Set(['https://www.nebulyx.live', 'https://nebulyx.live']);
const PREVIEW_ORIGIN = /^https:\/\/nebulyx-[a-z0-9-]+\.vercel\.app$/;
const BODY_TYPES = ['application/json', 'application/x-www-form-urlencoded'];
const AI_CHECK_FORM = 'Free AI visibility check';

const FIELDS = [
  ['Name', 'name'],
  ['Email', 'email'],
  ['Mobile', 'phone'],
  ['Service', 'service'],
  ['Stage', 'stage'],
  ['Best time', 'preferredTime'],
  ['Message', 'message'],
];

function clean(value, max, singleLine = false) {
  if (typeof value !== 'string') return '';
  const text = singleLine ? value.replace(/[\r\n\t]+/g, ' ') : value;
  return text.trim().slice(0, max);
}

function originAllowed(origin) {
  if (!origin) return true;
  return ALLOWED_ORIGINS.has(origin) || PREVIEW_ORIGIN.test(origin);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body || '{}');
  } catch {
    return {};
  }
}

function waLink(number, text) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

function firstName(name) {
  return name.split(/\s+/)[0];
}

function button(href, label) {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#25d366;color:#0b1f14;font-weight:600;text-decoration:none">${escapeHtml(label)}</a>`;
}

function sendEmail(apiKey, payload) {
  return fetch(BREVO_URL, {
    method: 'POST',
    headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
}

function teamEmail(lead) {
  const rows = FIELDS.filter(([, key]) => lead[key]);
  const reply = waLink(lead.phone, `Hi ${firstName(lead.name)}, this is Nebulyx. Thanks for your ${lead.service || 'enquiry'} request. When is a good time for a quick call?`);
  const html = `<h2>${escapeHtml(lead._form || 'New enquiry')}</h2><p>${button(reply, `Reply to ${firstName(lead.name)} on WhatsApp`)}</p><table cellpadding="6">${rows
    .map(([label, key]) => `<tr><td><strong>${label}</strong></td><td>${escapeHtml(lead[key]).replace(/\n/g, '<br>')}</td></tr>`)
    .join('')}</table>`;
  const text = `${rows.map(([label, key]) => `${label}: ${lead[key]}`).join('\n')}\n\nReply on WhatsApp: ${reply}`;
  return {
    sender: { name: 'Nebulyx website', email: LEAD_FROM },
    to: [{ email: LEAD_TO, name: 'Nebulyx' }],
    replyTo: { email: lead.email, name: lead.name },
    subject: `New enquiry: ${lead.service || 'General'} from ${lead.name}`,
    htmlContent: html,
    textContent: text,
  };
}

function confirmationEmail(lead) {
  const isCheck = lead._form === AI_CHECK_FORM;
  const next = isCheck
    ? 'Your free AI visibility report will reach this inbox within two working days.'
    : "We'll reply within 24 hours to set up a time for your scoping call. You'll get a written scope, timeline and price before anything starts.";
  const chat = waLink(BUSINESS_WHATSAPP, `Hi Nebulyx, I'm ${lead.name}. I just sent a ${isCheck ? 'free AI check' : 'scoping call'} request.`);
  const hi = `Hi ${escapeHtml(firstName(lead.name))},`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1c1a17;max-width:560px">
<p>${hi}</p>
<p>Thanks for reaching out to Nebulyx. We've got your request${lead.service ? ` for <strong>${escapeHtml(lead.service)}</strong>` : ''}.</p>
<p>${next}</p>
<p>Want to talk sooner? Message us on WhatsApp and we'll pick it up straight away.</p>
<p>${button(chat, 'Chat with us on WhatsApp')}</p>
<p>Team Nebulyx<br><a href="https://www.nebulyx.live/">nebulyx.live</a></p>
</div>`;
  const text = `Hi ${firstName(lead.name)},\n\nThanks for reaching out to Nebulyx. We've got your request.\n\n${next}\n\nWant to talk sooner? Message us on WhatsApp: ${chat}\n\nTeam Nebulyx\nhttps://www.nebulyx.live/`;
  return {
    sender: { name: 'Nebulyx', email: LEAD_FROM },
    to: [{ email: lead.email, name: lead.name }],
    replyTo: { email: LEAD_TO, name: 'Nebulyx' },
    subject: isCheck ? 'We got your free AI check request' : 'We got your scoping call request',
    htmlContent: html,
    textContent: text,
  };
}

async function sendWhatsAppTemplate(lead) {
  const token = process.env.WA_CLOUD_TOKEN;
  const phoneId = process.env.WA_PHONE_NUMBER_ID;
  const template = process.env.WA_TEMPLATE_NAME;
  if (!token || !phoneId || !template) return 'skipped';
  const response = await fetch(`${GRAPH_URL}/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: lead.phone.replace(/\D/g, ''),
      type: 'template',
      template: {
        name: template,
        language: { code: process.env.WA_TEMPLATE_LANG || 'en' },
        components: [{ type: 'body', parameters: [{ type: 'text', text: firstName(lead.name) }] }],
      },
    }),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`WhatsApp send failed: ${response.status} ${detail.slice(0, 300)}`);
  }
  return 'sent';
}

async function runFollowUps(apiKey, lead) {
  const results = await Promise.allSettled([
    sendEmail(apiKey, confirmationEmail(lead)).then(async (r) => {
      if (!r.ok) throw new Error(`Confirmation email failed: ${r.status} ${(await r.text().catch(() => '')).slice(0, 300)}`);
    }),
    sendWhatsAppTemplate(lead),
  ]);
  results.filter((r) => r.status === 'rejected').forEach((r) => console.error(r.reason?.message || r.reason));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!originAllowed(req.headers.origin)) {
    return res.status(403).json({ error: 'Requests are only accepted from nebulyx.live.' });
  }
  const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
  if (!BODY_TYPES.includes(type)) {
    return res.status(415).json({ error: 'Unsupported request format.' });
  }

  const body = readBody(req);
  if (clean(body.website, 200)) return res.status(200).json({ ok: true });

  const lead = Object.fromEntries(Object.entries(LIMITS).map(([key, max]) => [key, clean(body[key], max, SINGLE_LINE.has(key))]));
  if (!lead.name || !EMAIL_PATTERN.test(lead.email)) {
    return res.status(400).json({ error: 'Please add your name and a valid email address.' });
  }
  lead.phone = normalizePhone(lead.phone);
  if (!lead.phone) {
    return res.status(400).json({ error: 'Please add a valid mobile number, for example +91 98765 43210.' });
  }

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: `Our form is offline right now. Please email us at ${LEAD_TO}.` });
  }

  let response;
  try {
    response = await sendEmail(apiKey, teamEmail(lead));
  } catch {
    return res.status(502).json({ error: `We couldn't send your request. Please email us at ${LEAD_TO}.` });
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error(`Brevo send failed: ${response.status} ${detail.slice(0, 300)}`);
    return res.status(502).json({ error: `We couldn't send your request. Please email us at ${LEAD_TO}.` });
  }

  await runFollowUps(apiKey, lead);
  return res.status(200).json({ ok: true });
}
