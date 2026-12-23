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

import { handleLang, fillLanguages } from './lang-db.js';

// Text chat uses the fastest model first; photos keep the stronger one for accuracy
const CHAT_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.6-flash'];
const thinking = model => ({ thinkingLevel: /lite/.test(model) ? 'minimal' : 'low' });

// Tried in order; moves to the next one when Google answers 404 (model not available to this key), 429 or 503 (busy)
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

async function checkQuota(env, clientId, max) {
  const day = new Date().toISOString().slice(0, 10);
  const key = `q:${day}:${clientId}`;
  const limit = max || Number(env.DAILY_LIMIT) || DAILY_LIMIT;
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


/* ── Accounts (Cloudflare D1) ───────────────────────────────────────────
   POST /api/register {username,password}  -> {token,username}
   POST /api/login    {username,password}  -> {token,username}
   GET  /api/sync     (Bearer token)       -> {data}   (saved app data or null)
   PUT  /api/sync     (Bearer token)       {data}      saves app data
   POST /api/logout   (Bearer token)
   Passwords are stored only as salted PBKDF2-SHA256 hashes. Sessions are random tokens in D1. */
const MAX_SYNC_BYTES = 1024 * 1024;
const SESSION_MS = 30 * 24 * 3600 * 1000;
const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));

async function hashPw(password, salt) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 100000 }, key, 256));
}
function sameHex(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }

async function newSession(env, userId) {
  const token = rand(32);
  await env.DB.prepare('INSERT INTO sessions (token, user_id, expires) VALUES (?, ?, ?)').bind(token, userId, Date.now() + SESSION_MS).run();
  return token;
}
async function authUser(request, env) {
  const m = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') || '');
  if (!m) return null;
  const row = await env.DB.prepare('SELECT user_id FROM sessions WHERE token = ? AND expires > ?').bind(m[1], Date.now()).first();
  return row ? row.user_id : null;
}

async function handleAccount(request, env, path) {
  if (!env.DB) return json({ error: 'Accounts are not configured yet' }, 503);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'Forbidden' }, 403);

  if (path === '/api/register' || path === '/api/login') {
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
    let b; try { b = await request.json(); } catch { return json({ error: 'Invalid JSON' }, 400); }
    const username = String(b.username || '').trim();
    const password = String(b.password || '');
    if (!/^[A-Za-z0-9._@+-]{3,40}$/.test(username)) return json({ error: 'Username: 3-40 letters, numbers or . _ - @ +' }, 400);
    if (password.length < 4 || password.length > 100) return json({ error: 'Password must be 4-100 characters' }, 400);

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const quota = await checkQuota(env, `auth:${ip}`, 30);
    if (!quota.ok) return json({ error: 'Too many attempts today. Try again later.' }, 429);

    if (path === '/api/register') {
      const salt = rand(16);
      const hash = await hashPw(password, salt);
      try {
        const r = await env.DB.prepare('INSERT INTO users (username, salt, hash, created) VALUES (?, ?, ?, ?)').bind(username, salt, hash, Date.now()).run();
        const token = await newSession(env, r.meta.last_row_id);
        return json({ token, username });
      } catch { return json({ error: 'That username is taken' }, 409); }
    }
    const u = await env.DB.prepare('SELECT id, username, salt, hash FROM users WHERE username = ?').bind(username).first();
    const ok = u ? sameHex(await hashPw(password, u.salt), u.hash) : (await hashPw(password, 'x'), false);
    if (!ok) return json({ error: 'Wrong username or password' }, 401);
    return json({ token: await newSession(env, u.id), username: u.username });
  }

  const uid = await authUser(request, env);
  if (!uid) return json({ error: 'Not signed in' }, 401);

  if (path === '/api/logout') {
    const t = (request.headers.get('Authorization') || '').slice(7);
    await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(t).run();
    return json({ ok: true });
  }
  if (path === '/api/sync') {
    if (request.method === 'GET') {
      const row = await env.DB.prepare('SELECT blob, updated FROM userdata WHERE user_id = ?').bind(uid).first();
      return json({ data: row ? JSON.parse(row.blob) : null, updated: row ? row.updated : 0 });
    }
    if (request.method === 'PUT') {
      const text = await request.text();
      if (text.length > MAX_SYNC_BYTES) return json({ error: 'Data too large' }, 413);
      let b; try { b = JSON.parse(text); } catch { return json({ error: 'Invalid JSON' }, 400); }
      if (!b || typeof b.data !== 'object' || b.data === null || Array.isArray(b.data)) return json({ error: 'Invalid data' }, 400);
      const now = Date.now();
      await env.DB.prepare('INSERT INTO userdata (user_id, blob, updated) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET blob = excluded.blob, updated = excluded.updated').bind(uid, JSON.stringify(b.data), now).run();
      return json({ ok: true, updated: now });
    }
  }
  return json({ error: 'Not found' }, 404);
}

/* Translations of the app's own interface texts are shared: the first person who picks a
   language pays the AI call, everyone after gets it at once. The key is a hash of the whole
   prompt and only the Worker writes the reply, so a client cannot plant a fake translation. */
async function translationCache(env, prompt) {
  if (!env.DB) return null;
  const key = hex(await crypto.subtle.digest('SHA-256', enc.encode(prompt)));
  try {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS ai_cache (key TEXT PRIMARY KEY, text TEXT NOT NULL, created INTEGER NOT NULL)').run();
    const row = await env.DB.prepare('SELECT text FROM ai_cache WHERE key = ?').bind(key).first();
    return { key, text: row ? row.text : null };
  } catch { return null; }
}

// Only complete replies are stored, so a cut or empty one is never served again
function isComplete(prompt, reply) {
  try {
    const asked = Object.keys(JSON.parse(prompt.slice(prompt.indexOf('Texts: ') + 7)));
    const got = JSON.parse(reply);
    return asked.length > 0 && asked.every(k => typeof got[k] === 'string' && got[k].trim());
  } catch { return false; }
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

  const prompt = body.cache && body.json && !body.image && !body.system && contents.length === 1 ? contents[0].parts[0].text : '';
  const cache = prompt.startsWith('Translate these fitness app interface texts') ? await translationCache(env, prompt) : null;
  if (cache && cache.text) return json({ text: cache.text, cached: true });

  // Quota (per client: anonymous id from the app + IP)
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const cid = String(request.headers.get('X-Client-Id') || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 40);
  const quota = await checkQuota(env, `${cid}:${ip}`);
  if (!quota.ok) return json({ error: 'Daily AI limit reached. Try again tomorrow.', code: 'quota' }, 429);

  const models = [env.GEMINI_MODEL, ...(body.image ? MODEL_FALLBACKS : CHAT_MODELS)].filter(Boolean);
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
      const call = config => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({ ...payload, generationConfig: config }),
      });
      resp = await call({ ...payload.generationConfig, thinkingConfig: thinking(model) });
      if (resp.status === 400) resp = await call(payload.generationConfig);   // model without that setting
    } catch {
      return json({ error: 'AI service unreachable' }, 502);
    }
    // 404 = model not available, 429/503 = model busy: try the next one
    if (![404, 429, 503].includes(resp.status)) break;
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
  if (cache && isComplete(prompt, text)) {
    try { await env.DB.prepare('INSERT OR REPLACE INTO ai_cache (key, text, created) VALUES (?, ?, ?)').bind(cache.key, text, Date.now()).run(); } catch {}
  }
  return json({ text, remaining: quota.remaining });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ai') return handleAI(request, env);
    if (url.pathname === '/api/lang') return handleLang(request, env);
    if (['/api/register', '/api/login', '/api/logout', '/api/sync'].includes(url.pathname)) return handleAccount(request, env, url.pathname);
    if (url.pathname === '/api/health') return json({ ok: true, ai: !!env.GEMINI_API_KEY, accounts: !!env.DB });
    if (url.pathname.startsWith('/api/')) return json({ error: 'Not found' }, 404);
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(fillLanguages(env));
  },
};
