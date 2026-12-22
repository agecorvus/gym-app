/* Language database (Cloudflare D1).
   A cron trigger translates the app's interface into every language of the list, a little each
   minute, and stores the result in the table lang_packs. Choosing a stored language is then one
   quick request, with no wait and no AI call. These packs are machine translations (Gemini).
   GET /api/lang          -> {ready: [codes], total}
   GET /api/lang?code=xx  -> {dict} or 404 */
import SOURCE from './lang-source.json';

const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.6-flash']; // lite first: leaves the main model's quota for users
const BATCH = 160;          // texts per AI call
const CALLS_PER_RUN = 2;
const MAX_TRIES = 12;       // per language, so a hopeless one cannot block the queue
const PAUSE_MS = 30 * 60 * 1000;
const FIRST = 'bn ur pl fa vi uk sw tl fil ro el cs sv th he ms ta te mr pa gu kn ml fi da no hu ca gl eu am my ne si km lo af az be bg hr sr sk sl lt lv et ka hy kk uz mn so ha yo ig zu xh'.split(' ');

const TABLES = [
  'CREATE TABLE IF NOT EXISTS lang_packs (code TEXT PRIMARY KEY, dict TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS lang_state (k TEXT PRIMARY KEY, v INTEGER NOT NULL)',
];
const ensure = env => env.DB.batch(TABLES.map(q => env.DB.prepare(q)));

const reply = (body, status = 200, cache = 'no-store') => new Response(JSON.stringify(body), {
  status,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
});

export async function handleLang(request, env) {
  if (request.method !== 'GET') return reply({ error: 'Method not allowed' }, 405);
  if (!env.DB) return reply({ error: 'Not configured' }, 503);
  const code = new URL(request.url).searchParams.get('code');
  try {
    if (code) {
      const row = await env.DB.prepare('SELECT dict FROM lang_packs WHERE code = ? AND done = 1').bind(code.slice(0, 20)).first();
      return row ? reply({ dict: JSON.parse(row.dict) }, 200, 'public, max-age=3600') : reply({ error: 'Not ready' }, 404);
    }
    const { results } = await env.DB.prepare('SELECT code FROM lang_packs WHERE done = 1').all();
    return reply({ ready: results.map(r => r.code), total: SOURCE.languages.length });
  } catch {
    return reply({ ready: [], total: SOURCE.languages.length });  // tables not created yet
  }
}

export function parsePairs(text, part) {
  const found = {};
  for (const m of String(text).matchAll(/"(\d+)"\s*:\s*("(?:[^"\\\n]|\\.)*")/g)) {
    const key = part[+m[1]];
    let v;
    try { v = JSON.parse(m[2]).trim(); } catch { continue; }
    if (key !== undefined && v && v.length < 400) found[key] = v;
  }
  return found;
}

async function askGemini(env, name, part) {
  const prompt = 'Translate these fitness app interface texts from English into ' + name +
    '. Keep emoji, numbers, units and symbols. Return ONLY a JSON object with the same keys and the translations as values. Texts: ' +
    JSON.stringify(Object.assign({}, part));
  let status = 502;
  for (const model of MODELS) {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 16000, temperature: 0.2, responseMimeType: 'application/json' },
      }),
    });
    status = resp.status;
    if (resp.ok) {
      const data = await resp.json();
      return (data.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('');
    }
    if (status !== 404) break;
  }
  throw Object.assign(new Error('gemini ' + status), { status });
}

async function nextLanguage(env) {
  const { results } = await env.DB.prepare('SELECT code, done, tries FROM lang_packs').all();
  const rows = new Map(results.map(r => [r.code, r]));
  const rank = code => { const i = FIRST.indexOf(code); return i < 0 ? FIRST.length : i; };
  return SOURCE.languages
    .filter(([code]) => { const r = rows.get(code); return !r || (!r.done && r.tries < MAX_TRIES); })
    .sort((a, b) => (rows.get(a[0])?.tries || 0) - (rows.get(b[0])?.tries || 0) || rank(a[0]) - rank(b[0]))[0];
}

export async function fillLanguages(env) {
  if (!env.DB || !env.GEMINI_API_KEY) return;
  await ensure(env);
  const pause = await env.DB.prepare("SELECT v FROM lang_state WHERE k = 'paused_until'").first();
  if (pause && pause.v > Date.now()) return;

  for (let call = 0; call < CALLS_PER_RUN; call++) {
    const lang = await nextLanguage(env);
    if (!lang) return;   // every language is stored: nothing left to do
    const [code, name] = lang;
    const row = await env.DB.prepare('SELECT dict, tries FROM lang_packs WHERE code = ?').bind(code).first();
    const dict = row ? JSON.parse(row.dict) : {};
    const part = SOURCE.texts.filter(t => !Object.hasOwn(dict, t)).slice(0, BATCH);
    try {
      Object.assign(dict, parsePairs(await askGemini(env, name, part), part));
    } catch (e) {
      console.log('lang_fill_error', code, e.message);
      if (e.status === 429 || e.status === 503) {   // quota or busy: wait, without counting a try
        await env.DB.prepare("INSERT OR REPLACE INTO lang_state (k, v) VALUES ('paused_until', ?)").bind(Date.now() + PAUSE_MS).run();
        return;
      }
    }
    const missing = SOURCE.texts.filter(t => !Object.hasOwn(dict, t)).length;
    const tries = (row?.tries || 0) + (Object.keys(dict).length > (row ? Object.keys(JSON.parse(row.dict)).length : 0) ? 0 : 1);
    await env.DB.prepare('INSERT OR REPLACE INTO lang_packs (code, dict, done, tries, updated) VALUES (?, ?, ?, ?, ?)')
      .bind(code, JSON.stringify(dict), missing <= SOURCE.texts.length * 0.02 ? 1 : 0, tries, Date.now()).run();
  }
}
