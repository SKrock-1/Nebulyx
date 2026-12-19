import { createHmac, timingSafeEqual } from 'node:crypto';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TEAM_EMAIL = process.env.LEAD_TO || 'hello@nebulyx.live';
const SIGNATURE_PREFIX = 'sha256=';
const MAX_TEXT = 300;
const SKIPPED_KINDS = new Set(['read', 'echo']);

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

function validSignature(raw, header, secret) {
  if (typeof header !== 'string' || !header.startsWith(SIGNATURE_PREFIX)) return false;
  return safeEqual(header, SIGNATURE_PREFIX + createHmac('sha256', secret).update(raw).digest('hex'));
}

function short(text) {
  return String(text || '').replace(/\s+/g, ' ').slice(0, MAX_TEXT);
}

function messagingKind(event) {
  if (event.message?.is_echo) return 'echo';
  if (event.message) return 'message';
  if (event.postback) return 'postback';
  if (event.reaction) return 'reaction';
  if (event.read) return 'read';
  return 'other';
}

function summarize(payload) {
  const lines = [];
  for (const entry of payload.entry || []) {
    for (const change of entry.changes || []) {
      const value = change.value || {};
      const from = value.from?.username ? `@${value.from.username}` : value.from?.id || 'unknown';
      lines.push(`${change.field}: ${from} on media ${value.media?.id || '?'} (comment ${value.id || '?'}): "${short(value.text)}"`);
    }
    for (const event of entry.messaging || []) {
      const kind = messagingKind(event);
      if (SKIPPED_KINDS.has(kind)) continue;
      const text = event.message?.text || event.postback?.title || event.reaction?.reaction || '';
      lines.push(`${kind}: sender ${event.sender?.id || '?'}: "${short(text)}"`);
    }
  }
  return lines;
}

async function notifyTeam(lines) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey || lines.length === 0) return false;
  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        sender: { name: 'Nebulyx Instagram', email: TEAM_EMAIL },
        to: [{ email: TEAM_EMAIL, name: 'Nebulyx' }],
        subject: `Instagram webhook: ${lines.length} event${lines.length === 1 ? '' : 's'}`,
        textContent: lines.join('\n'),
      }),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function GET(request) {
  const params = new URL(request.url).searchParams;
  const verifyToken = process.env.IG_VERIFY_TOKEN;
  const subscribing = params.get('hub.mode') === 'subscribe';
  if (!verifyToken || !subscribing || !safeEqual(params.get('hub.verify_token') || '', verifyToken)) {
    return new Response('Forbidden', { status: 403 });
  }
  return new Response(params.get('hub.challenge') || '', { status: 200, headers: { 'Content-Type': 'text/plain' } });
}

export async function POST(request) {
  const secret = process.env.IG_APP_SECRET;
  if (!secret) return new Response('Not configured', { status: 503 });

  const raw = await request.text();
  if (!validSignature(raw, request.headers.get('x-hub-signature-256'), secret)) {
    return new Response('Invalid signature', { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  await notifyTeam(summarize(payload));
  return new Response('EVENT_RECEIVED', { status: 200 });
}
