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

async function sendChat() {
  const inp = document.getElementById('chat-inp');
  const msg = inp.value.trim();
  if (!msg) return;
  inp.value = ''; inp.style.height = 'auto';

  appendMsg(msg, 'user');
  chatHistory.push({role:'user', content: msg});
  showTyping();

  const key = DB.apiKey();
  if (!key) {
    hideTyping();
    appendMsg('⚠️ Necesito una API key de Anthropic para funcionar. Ve a ⚙️ Ajustes → API Key.', 'ai');
    return;
  }

  try {
    const goals = DB.goals();
    const nutr = DB.gday();
    const systemPrompt = `Eres GymPRO AI, asistente experto en fitness y nutrición. El usuario tiene estas metas: ${goals.k} kcal/día, ${goals.p}g proteína/día, ${goals.w}L agua. Hoy lleva: ${nutr.k} kcal, ${nutr.p}g proteína, ${nutr.w}L agua. Responde en español, de forma concisa y motivadora. Si analizas comida, devuelve JSON: {"food_analysis":true,"name":"...","kcal":número,"prot":número,"fat":número,"carb":número}. Si no es análisis de comida, responde en texto normal.`;

    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', max_tokens: 600,
        system: systemPrompt,
        messages: chatHistory
      })
    });

    const data = await resp.json();
    const text = (data.content||[]).map(c=>c.text||'').join('').trim();
    chatHistory.push({role:'assistant', content: text});
    hideTyping();

    // Check if food analysis
    try {
      const clean = text.replace(/```json|```/g,'').trim();
      const json = JSON.parse(clean);
      if (json.food_analysis) {
        showFoodAnalysis(json);
        return;
      }
    } catch(e) {}

    appendMsg(text, 'ai');
  } catch(e) {
    hideTyping();
    appendMsg('❌ Error de conexión. Verifica tu API key y conexión a internet.', 'ai');
  }
}

async function sendPhotoToChat(file) {
  if (!file) return;
  const key = DB.apiKey();
  if (!key) { toast('API key necesaria en ⚙️', 'o'); return; }

  const b64 = await new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result.split(',')[1]);
    r.onerror = rej;
    r.readAsDataURL(file);
  });

  appendMsg('📸 Foto enviada para análisis...', 'user');
  showTyping();

  try {
    const goals = DB.goals();
    const resp = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {'Content-Type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514', max_tokens: 400,
        messages: [{role:'user', content:[
          {type:'image', source:{type:'base64', media_type:file.type, data:b64}},
          {type:'text', text:`Analiza esta foto de comida. El usuario tiene meta de ${goals.p}g proteína y ${goals.k} kcal/día. Devuelve SOLO JSON sin backticks: {"food_analysis":true,"name":"nombre del plato","kcal":número,"prot":número,"fat":número,"carb":número,"desc":"descripción breve"}`}
        ]}]
      })
    });
    const data = await resp.json();
    const text = (data.content||[]).map(c=>c.text||'').join('').replace(/```json|```/g,'').trim();
    hideTyping();
    const json = JSON.parse(text);
    if (json.food_analysis) showFoodAnalysis(json);
  } catch(e) {
    hideTyping();
    appendMsg('❌ No pude analizar la foto. Intenta con mejor iluminación.', 'ai');
  }
}

function showFoodAnalysis(data) {
  const container = document.getElementById('chat-messages');
  const wrap = document.createElement('div');
  wrap.className = 'msg ai';
  wrap.style.maxWidth = '94%';
  wrap.innerHTML = `
    <div class="msg-avatar">🤖</div>
    <div>
      <div class="food-analysis-card">
        <div class="fa-title">🍽 ${data.name}</div>
        ${data.desc ? `<div style="font-size:11px;color:var(--muted);font-family:var(--FM)">${data.desc}</div>` : ''}
        <div class="fa-macros">
          <span class="fa-m k">⚡ ${data.kcal} kcal</span>
          <span class="fa-m p">💪 ${data.prot||data.p||0}g prot</span>
          <span class="fa-m" style="color:var(--orange)">🧈 ${data.fat||data.f||0}g grasa</span>
          <span class="fa-m" style="color:var(--purple)">🌾 ${data.carb||data.c||0}g carb</span>
        </div>
        <div class="fa-actions">
          <button class="fa-add" onclick="addFromAI('${data.name.replace(/'/g,"\\'")}',${data.kcal},${data.prot||data.p||0},${data.fat||data.f||0},${data.carb||data.c||0},this)">✓ AÑADIR AL DIARIO</button>
          <button class="fa-no" onclick="this.closest('.food-analysis-card').style.opacity='.4'">✗ No añadir</button>
        </div>
      </div>
      <div class="msg-time">Análisis IA</div>
    </div>`;
  container.appendChild(wrap);
  scrollChat();
}

function addFromAI(name, k, p, f, c, btn) {
  DB.addM(k, p, f, c, name);
  refreshNutr();
  btn.textContent = '✓ AÑADIDO';
  btn.style.background = 'var(--ok)';
  btn.disabled = true;
  toast('✓ '+name+' añadido al diario', 'l');
}

function appendMsg(text, who) {
  const container = document.getElementById('chat-messages');
  const time = new Date().toLocaleTimeString('es', {hour:'2-digit', minute:'2-digit'});
  const el = document.createElement('div');
  el.className = `msg ${who}`;
  if (who === 'ai') {
    el.innerHTML = `<div class="msg-avatar">🤖</div><div><div class="msg-bubble">${text.replace(/\n/g,'<br>')}</div><div class="msg-time">${time}</div></div>`;
  } else {
    el.innerHTML = `<div class="msg-avatar user">👤</div><div><div class="msg-bubble">${text}</div><div class="msg-time">${time}</div></div>`;
  }
  container.appendChild(el);
  scrollChat();
}

function showTyping() {
  const container = document.getElementById('chat-messages');
  const el = document.createElement('div');
  el.className = 'msg ai'; el.id = 'typing-msg';
  el.innerHTML = `<div class="msg-avatar">🤖</div><div class="typing-indicator"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  container.appendChild(el);
  scrollChat();
}

function hideTyping() { document.getElementById('typing-msg')?.remove(); }
function scrollChat() { const c = document.getElementById('chat-messages'); c.scrollTop = c.scrollHeight; }

document.getElementById('chat-photo-input').addEventListener('change', function() {
  if (this.files?.[0]) sendPhotoToChat(this.files[0]);
});

