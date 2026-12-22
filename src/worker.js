/**
 * Gym App - AI proxy (Cloudflare Worker)
 *
 * Serves the static app (ASSETS binding) and exposes POST /api/ai, which forwards
 * requests to the Google Gemini API. The Gemini key lives ONLY in the Worker secret
 * GEMINI_API_KEY (set in the Cloudflare dashboard) and is never sent to the browser.
 *
 * Request body (JSON):
 *   { system?: string, messages: [{role:'user'|'assistant', content: string}],
 *     image?: {mime: string, data: base64}, maxTokens?: number, json?: boolean }
 * Response: { text: string } or { error: string }
 *
 * Abuse protection: per-client daily quota (KV namespace LIMITS if bound, otherwise
 * best-effort in-memory), size limits, fixed model, and origin check.
 */

// Tried in order; moves to the next one when Google answers 404 (model retired / not available to this key)
const MODEL_FALLBACKS = ['gemini-3.5-flash', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
const MAX_BODY_BYTES = 6 * 1024 * 1024;     // incl. one base64 image
const MAX_MESSAGES = 20;
const MAX_CHARS = 8000;
const DAILY_LIMIT = 40;                     // AI requests per client per day
// Gemini's hidden "thinking" tokens count against maxOutputTokens, so leave room for them
const THINKING_HEADROOM = 2048;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

const memory = new Map(); // fallback counters (per isolate)

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra },
  });
}

async function checkQuota(env, clientId) {
  const day = new Date().toISOString().slice(0, 10);
  const key = `q:${day}:${clientId}`;
  const limit = Number(env.DAILY_LIMIT) || DAILY_LIMIT;
  let used = 0;
  if (env.LIMITS) {
    used = parseInt((await env.LIMITS.get(key)) || '0', 10);
    if (used >= limit) return { ok: false, limit };
    await env.LIMITS.put(key, String(used + 1), { expirationTtl: 60 * 60 * 26 });
  } else {
    used = memory.get(key) || 0;
    if (used >= limit) return { ok: false, limit };
    memory.set(key, used + 1);
    if (memory.size > 5000) memory.clear();
  }
  return { ok: true, remaining: limit - used - 1, limit };
}

async function handleAI(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!env.GEMINI_API_KEY) return json({ error: 'AI is not configured yet' }, 503);

  // Same-origin only (blocks other sites from spending the quota)
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Forbidden' }, 403);

  const len = parseInt(request.headers.get('Content-Length') || '0', 10);
  if (len > MAX_BODY_BYTES) return json({ error: 'Request too large' }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }

  const messages = Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : [];
  if (!messages.length && !body.image) return json({ error: 'No messages' }, 400);

  const contents = [];
  for (const m of messages) {
    if (!m || typeof m.content !== 'string') continue;
    contents.push({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content.slice(0, MAX_CHARS) }],
    });
  }
  if (body.image) {
    const { mime, data } = body.image;
    if (!ALLOWED_MIME.includes(mime) || typeof data !== 'string' || data.length > 5 * 1024 * 1024) {
      return json({ error: 'Invalid image' }, 400);
    }
    const last = contents[contents.length - 1];
    const part = { inlineData: { mimeType: mime, data } };
    if (last && last.role === 'user') last.parts.unshift(part);
    else contents.push({ role: 'user', parts: [part] });
  }
  if (!contents.length) return json({ error: 'No content' }, 400);
  if (contents[0].role !== 'user') contents.unshift({ role: 'user', parts: [{ text: '.' }] });

  // Quota (per client: anonymous id from the app + IP)
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const cid = String(request.headers.get('X-Client-Id') || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
  const quota = await checkQuota(env, `${cid}:${ip}`);
  if (!quota.ok) return json({ error: 'Daily AI limit reached. Try again tomorrow.', code: 'quota' }, 429);

  const models = [env.GEMINI_MODEL, ...MODEL_FALLBACKS].filter(Boolean);
  const payload = {
    contents,
    generationConfig: {
      maxOutputTokens: Math.min(Math.max(parseInt(body.maxTokens, 10) || 700, 50), 1500) + THINKING_HEADROOM,
      temperature: 0.7,
      ...(body.json ? { responseMimeType: 'application/json' } : {}),
    },
  };
  if (typeof body.system === 'string' && body.system) {
    payload.systemInstruction = { parts: [{ text: body.system.slice(0, MAX_CHARS) }] };
  }

  let resp;
  for (const model of models) {
    try {
      resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify(payload),
      });
    } catch {
      return json({ error: 'AI service unreachable' }, 502);
    }
    if (resp.status !== 404) break; // 404 = this model is not available, try the next one
  }
  if (!resp.ok) {
    // Small, safe diagnostic (HTTP status + Google's error status/message; never the key or request)
    let info = {};
    try { const e = (await resp.json()).error || {}; info = { upstream: resp.status, reason: e.status || '', message: String(e.message || '').slice(0, 160) }; } catch { info = { upstream: resp.status }; }
    console.log('gemini_error', JSON.stringify(info));
    return json({ error: resp.status === 429 ? 'AI is busy, try again in a minute' : 'AI service error', ...info }, resp.status === 429 ? 429 : 502);
  }
  const data = await resp.json();
  const text = (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  if (!text) return json({ error: 'Empty AI response' }, 502);
  return json({ text, remaining: quota.remaining });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ai') return handleAI(request, env);
    if (url.pathname === '/api/health') return json({ ok: true, ai: !!env.GEMINI_API_KEY });
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
};
