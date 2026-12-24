const AI_ICON = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2 6.5L20.5 12 14 14.5 12 21l-2-6.5L3.5 12 10 9.5z"/></svg>';
/* ══════════════════════════════════════════════════════════════
   AI CHAT
══════════════════════════════════════════════════════════════ */
let chatOpen = false, chatHistory = [];

function toggleChat() {
  chatOpen = !chatOpen;
  document.getElementById('chat-panel').classList.toggle('open', chatOpen);
  document.getElementById('ai-fab').classList.toggle('open', chatOpen);
  document.getElementById('ai-badge').classList.remove('show');
  if (chatOpen) document.getElementById('chat-inp').focus();
}

function quickMsg(txt) {
  document.getElementById('chat-inp').value = txt;
  sendChat();
}

function chatKeydown(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 100) + 'px';
}

/* Anonymous per-device id (used only for the daily AI quota; no personal data) */
function clientId() {
  try {
    let id = localStorage.getItem('gymapp_cid');
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)); localStorage.setItem('gymapp_cid', id); }
    return id;
  } catch (e) { return 'anon'; }
}

/* Calls the Worker (/api/ai). The Gemini key never reaches the browser. */
async function askAI({system, messages, image, maxTokens, json, cache}) {
  const resp = await fetch('/api/ai', {
    method: 'POST',
    headers: {'Content-Type': 'application/json', 'X-Client-Id': clientId()},
    body: JSON.stringify({system, messages, image, maxTokens, json, cache})
  });
  let data = {};
  try { data = await resp.json(); } catch (e) {}
  if (!resp.ok) { const err = new Error(data.error || 'AI error'); err.code = data.code; throw err; }
  return data.text;
}

function esc(t) { return String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

function aiErrorMsg(e) {
  if (e && e.code === 'quota') return '⏳ You reached today\'s AI limit. Try again tomorrow.';
  if (e && /not configured/i.test(e.message)) return '🛠 The AI is not set up yet.';
  return '❌ Could not reach the AI. Check your connection and try again.';
}

async function sendChat() {
  const inp = document.getElementById('chat-inp');
  const msg = inp.value.trim();
  if (!msg) return;
  inp.value = ''; inp.style.height = 'auto';

  appendMsg(msg, 'user');
  chatHistory.push({role:'user', content: msg});
  showTyping();

  try {
    const goals = DB.goals();
    const nutr = DB.gday();
    const systemPrompt = `You are Gym App AI, a fitness and nutrition assistant. Always reply in the same language as the user's latest message, even if the app or their data use another language. Only if that message has no clear language, use ${(LANGUAGES.find(l => l[0] === LANG_CODE) || [0, 0, 'English'])[2]}. Today is ${DAY_NAME[WEEK[(new Date().getDay() + 6) % 7]]}, ${dayKey()}. Daily goals: ${goals.k} kcal, ${goals.p}g protein, ${goals.w}L water. Today so far: ${nutr.k} kcal, ${nutr.p}g protein, ${nutr.w}L water. Be brief and encouraging. If asked to log a food, return only JSON: {"food_analysis":true,"name":"...","kcal":number,"prot":number,"fat":number,"carb":number}. If the user asks you to set or change their daily targets (calories, protein, water), return only JSON: {"set_goals":true,"kcal":number,"prot":number,"water":number} using the current goal for anything they did not mention. Otherwise reply in plain text.` + coachContext();

    // Earlier replies may be in another language (the app language was changed): the newest message decides
    const sent = chatHistory.slice(-12);
    sent[sent.length - 1] = {role:'user', content: msg + '\n\n(Reply in the language this message is written in.)'};
    const text = await askAI({system: systemPrompt, messages: sent, maxTokens: 600});
    chatHistory.push({role:'assistant', content: text});
    hideTyping();
    rememberChat('user', msg);

    // Check if food analysis
    try {
      const clean = text.replace(/```json|```/g,'').trim();
      const json = JSON.parse(clean);
      if (json.food_analysis) {
        showFoodAnalysis(json);
        rememberChat('ai', `🍽 ${clean_(json.name)} · ${Math.round(+json.kcal || 0)} kcal`);
        return;
      }
      if (json.set_goals) {
        const ok = (v, lo, hi, d) => (isFinite(+v) && +v >= lo) ? Math.min(+v, hi) : d;
        const g = {k: Math.round(ok(json.kcal, 500, 10000, goals.k)), p: Math.round(ok(json.prot, 10, 500, goals.p)), w: ok(json.water, 0.5, 10, goals.w)};
        DB.set('goals', g); refreshNutr();
        const done = `✓ Goals updated in Nutrition: ${g.k} kcal, ${g.p} g protein, ${g.w} L water.`;
        appendMsg(done, 'ai'); rememberChat('ai', done);
        return;
      }
    } catch(e) {}

    appendMsg(text, 'ai'); rememberChat('ai', text);
  } catch(e) {
    hideTyping();
    chatHistory.pop(); // drop the unanswered user message
    appendMsg(aiErrorMsg(e), 'ai');
  }
}

/* Downscale photos before upload (keeps requests small and fast on mobile) */
function resizeImage(file, maxSide = 1024) {
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res({mime: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.82).split(',')[1]});
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
    img.src = url;
  });
}

async function sendPhotoToChat(file) {
  if (!file) return;
  appendMsg('📸 Photo sent for analysis...', 'user');
  showTyping();

  try {
    const goals = DB.goals();
    const image = await resizeImage(file);
    const text = (await askAI({
      image, json: true, maxTokens: 400,
      messages: [{role:'user', content:`Analyse this food photo. My daily goals are ${goals.p}g protein and ${goals.k} kcal. Return ONLY JSON: {"food_analysis":true,"name":"dish name","kcal":number,"prot":number,"fat":number,"carb":number,"desc":"short description in English"}`}]
    })).replace(/```json|```/g,'').trim();
    hideTyping();
    const json = JSON.parse(text);
    if (json.food_analysis) showFoodAnalysis(json);
    else appendMsg("❌ I couldn’t find food in that photo.", 'ai');
  } catch(e) {
    hideTyping();
    appendMsg(e instanceof SyntaxError || e.message === 'bad image' ? '❌ I couldn’t analyse that photo. Try better lighting.' : aiErrorMsg(e), 'ai');
  }
}

function showFoodAnalysis(data) {
  // Model output is untrusted: force numbers and strip markup characters
  const num = v => Math.max(0, Math.min(10000, Math.round(Number(v) || 0)));
  data = {name: clean(data.name) || 'Meal', desc: clean(data.desc, 160), kcal: num(data.kcal),
    prot: num(data.prot ?? data.p), fat: num(data.fat ?? data.f), carb: num(data.carb ?? data.c)};
  const container = document.getElementById('chat-messages');
  const wrap = document.createElement('div');
  wrap.className = 'msg ai';
  wrap.style.maxWidth = '94%';
  wrap.innerHTML = `
    <div class="msg-avatar">${AI_ICON}</div>
    <div>
      <div class="food-analysis-card">
        <div class="fa-title">🍽 ${esc(data.name)}</div>
        ${data.desc ? `<div style="font-size:11px;color:var(--muted);font-family:var(--FM)">${esc(data.desc)}</div>` : ''}
        <div class="fa-macros">
          <span class="fa-m k">⚡ ${data.kcal} kcal</span>
          <span class="fa-m p">💪 ${data.prot||data.p||0}g prot</span>
          <span class="fa-m" style="color:var(--orange)">🧈 ${data.fat||data.f||0}g fat</span>
          <span class="fa-m" style="color:var(--purple)">🌾 ${data.carb||data.c||0}g carb</span>
        </div>
        <div class="fa-actions">
          <button class="fa-add" onclick="addFromAI('${data.name.replace(/'/g,"\\'")}',${data.kcal},${data.prot||data.p||0},${data.fat||data.f||0},${data.carb||data.c||0},this)">✓ ADD TO LOG</button>
          <button class="fa-no" onclick="this.closest('.food-analysis-card').style.opacity='.4'">✗ Don't add</button>
        </div>
      </div>
      <div class="msg-time">AI analysis</div>
    </div>`;
  container.appendChild(wrap);
  scrollChat();
}

function addFromAI(name, k, p, f, c, btn) {
  DB.addM(k, p, f, c, name);
  refreshNutr();
  btn.textContent = '✓ ADDED';
  btn.style.background = 'var(--ok)';
  btn.disabled = true;
  toast('✓ '+name+' added to your log', 'l');
}

function appendMsg(text, who, at) {
  const container = document.getElementById('chat-messages');
  const time = new Date(at || Date.now()).toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  if (who === 'ai') {
    el.innerHTML = `<div class="msg-avatar">${AI_ICON}</div><div><div class="msg-bubble" dir="auto">${esc(text).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}</div><div class="msg-time">${time}</div></div>`;
  } else {
    el.innerHTML = `<div class="msg-avatar user">👤</div><div><div class="msg-bubble" dir="auto">${esc(text)}</div><div class="msg-time">${time}</div></div>`;
  }
  container.appendChild(el);
  scrollChat();
}

/* The conversation is kept on the device and, when signed in, saved with the account */
const CHAT_KEEP = 60;
function clean_(t) { return String(t || 'Meal').slice(0, 60); }
function rememberChat(who, text) {
  const log = DB.get('chatlog') || [];
  log.push({w: who, t: String(text).slice(0, 2000), at: Date.now()});
  DB.set('chatlog', log.slice(-CHAT_KEEP));
}
function restoreChat() {
  const log = DB.get('chatlog');
  if (!Array.isArray(log)) return;
  log.forEach(m => {
    const who = m.w === 'user' ? 'user' : 'ai';
    appendMsg(String(m.t), who, m.at);
    chatHistory.push({role: who === 'user' ? 'user' : 'assistant', content: String(m.t)});
  });
}
function clearChat() {
  if (!confirm('Delete the chat history?')) return;
  DB.del('chatlog'); chatHistory = [];
  document.querySelectorAll('#chat-messages .msg:not(:first-child)').forEach(m => m.remove());
}
restoreChat();

function showTyping() {
  const container = document.getElementById('chat-messages');
  const el = document.createElement('div');
  el.className = 'msg ai'; el.id = 'typing-msg';
  el.innerHTML = `<div class="msg-avatar">${AI_ICON}</div><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  container.appendChild(el);
  scrollChat();
}

function hideTyping() { document.getElementById('typing-msg')?.remove(); }
function scrollChat() { const c = document.getElementById('chat-messages'); c.scrollTop = c.scrollHeight; }

document.getElementById('chat-photo-input').addEventListener('change', function() {
  if (this.files?.[0]) sendPhotoToChat(this.files[0]);
});

