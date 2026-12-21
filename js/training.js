/* ══════════════════════════════════════════════════════════════
   TRAINING — BUILD SHEETS
══════════════════════════════════════════════════════════════ */
let activeDay = null;
let wktStart = null, wktInterval = null;

function buildSheets() {
  Object.keys(R).forEach(day => {
    const el = document.querySelector(`.dsheet[data-day="${day}"]`);
    if (!el) return;
    const dc = R[day].c;

    // Warmup tip
    const warmupMap = {
      LUNES:   '5 min: movilidad hombros, rotaciones, flexiones ligeras',
      MARTES:  '5 min: movilidad cadera, sentadillas sin peso, zancadas',
      JUEVES:  '5 min: movilidad torácica, remo con goma, dislocaciones',
      VIERNES: '5 min: glúteos activación, peso muerto PVC, hip circles',
      DOMINGO: '5 min: trote suave, estiramientos dinámicos'
    };
    let html = `<div class="warmup-card"><strong>⚡ CALENTAMIENTO</strong>${warmupMap[day]||'5 min movilidad general'}</div>`;

    const groups = {};
    R[day].ex.forEach(ex => (groups[ex.g] = groups[ex.g] || []).push(ex));

    for (const [grp, exs] of Object.entries(groups)) {
      const em = GRP_EM[grp] || '💪';
      html += `<div class="grp-hdr"><div class="grp-em">${em}</div><div class="grp-name">${grp}</div><div class="grp-line"></div><div class="grp-count">${exs.length}</div></div>`;
      exs.forEach(ex => { html += buildCard(ex, dc); });
    }
    el.innerHTML = html;

    // Attach input listeners
    el.querySelectorAll('.ec-inp').forEach(inp => {
      inp.addEventListener('input', function() {
        const eid = this.dataset.eid, tipo = this.dataset.tipo;
        let v = parseFloat(this.value);
        if (isNaN(v)) return;
        if (v < 0) { v = 0; this.value = ''; }
        const maxV = tipo === 'tiempo' ? 86400 : 1000;
        if (v > maxV) { v = maxV; this.value = maxV; }
        const field = tipo === 'peso' ? 'weight' : tipo === 'tiempo' ? 'time' : 'reps';
        DB.logEx(eid, {[field]: v});

        // 1RM + PR check
        if (tipo === 'peso') {
          const ex2 = findEx(eid);
          const rm = DB.rm(v, ex2?.r || 10);
          const rmEl = document.getElementById('rm_'+eid);
          if (rmEl) {
            const pr = DB.getPR(eid);
            if (rm > pr) { DB.setPR(eid, rm); rmEl.textContent = '🏆 PR '+rm+'kg'; rmEl.className = 'ec-rm pr-val'; document.getElementById('ec_'+eid)?.classList.add('pr'); }
            else { rmEl.textContent = '1RM ~'+rm+'kg'; rmEl.className = 'ec-rm'; }
          }
        }
      });
    });

    // Note inputs
    el.querySelectorAll('.ec-note-inp').forEach(ta => {
      ta.addEventListener('input', function() { DB.noteEx(this.dataset.eid, this.value); });
    });

    // RPE buttons
    el.querySelectorAll('.rpe-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const eid = this.dataset.eid, val = parseInt(this.dataset.val);
        const row = this.closest('.rpe-row');
        row.querySelectorAll('.rpe-btn').forEach(b => b.classList.remove('on'));
        this.classList.add('on'); DB.rpeEx(eid, val);
      });
    });
  });
}

function buildCard(ex, dc) {
  const sv = DB.gex(ex.id);
  const done = sv.done;
  const val = sv.weight || sv.time || sv.reps || '';
  const unit = ex.t === 'peso' ? 'KG' : ex.t === 'tiempo' ? 'SEG' : 'REPS';
  const ph = ex.t === 'peso' ? 'kg' : ex.t === 'tiempo' ? 'seg' : 'reps';
  const pr = DB.getPR(ex.id);
  const rmVal = (ex.t === 'peso' && val) ? DB.rm(val, ex.r || 10) : 0;
  const isPR = rmVal > 0 && rmVal >= pr && pr > 0;
  const rmStr = (ex.t === 'peso' && val)
    ? `<span class="ec-rm${isPR?' pr-val':''}" id="rm_${ex.id}">${isPR?'🏆 PR ':' 1RM ~'}${rmVal}kg</span>`
    : `<span class="ec-rm" id="rm_${ex.id}"></span>`;

  // History pills
  let histHtml = '';
  const allW = DB.allW().slice(-4);
  const histItems = allW.filter(w => w.ex && w.ex[ex.id] && w.ex[ex.id].weight).map(w => {
    const wv = w.ex[ex.id].weight;
    return `<span class="hist-pill">${w.id.split('-')[1]} · ${wv}kg</span>`;
  });
  if (histItems.length) histHtml = `<div class="ec-hist">${histItems.join('')}</div>`;

  // Dots
  let dots = '<div class="sdots">';
  for (let i = 0; i < ex.s; i++) {
    const hit = sv.s && sv.s[i];
    dots += `<div class="sd${hit?' hit':''}" onclick="dotTap('${ex.id}',${i},this)">${i+1}</div>`;
  }
  dots += '</div>';

  // RPE
  const rpe = sv.rpe || 0;
  let rpeHtml = `<div class="rpe-row">
    <span class="rpe-lbl">RPE</span>
    <div class="rpe-btns">`;
  for (let v = 6; v <= 10; v++) {
    rpeHtml += `<button class="rpe-btn${rpe===v?' on':''}" data-eid="${ex.id}" data-val="${v}">${v}</button>`;
  }
  rpeHtml += `</div><div class="vol-lbl">Vol: <span id="vol_${ex.id}">${val && ex.r ? Math.round(val*(ex.r||0)*ex.s) : 0}kg</span></div></div>`;

  const note = sv.note || '';
  const fav = (DB.get('favs')||[]).includes(ex.id);

  return `<div class="ec${done?' done':''}${(isPR&&done)?' pr':''}" id="ec_${ex.id}" style="--dac:${dc}">
    <div class="ec-top">
      <button class="ec-gifbtn" onclick="openModal('${ex.id}')">
        <span class="em">${GRP_EM[ex.g]||'💪'}</span>
      </button>
      <div class="ec-info">
        <div class="ec-name">${ex.n}</div>
        <div class="ec-meta">
          <span class="ec-badge">${ex.s} × ${ex.r||'∞'}</span>
          ${ex.nota?`<span class="ec-nota">${ex.nota}</span>`:''}
          <span class="ec-kcal-tag">~${ex.kcal||10} kcal</span>
          <span class="ec-fav" onclick="toggleFav('${ex.id}',event)">${fav?'⭐':'☆'}</span>
        </div>
      </div>
      <button class="ec-chk" onclick="chkEx('${ex.id}')">${done?'✓':''}</button>
    </div>
    <div class="ec-bot">
      <input class="ec-inp inp-mono" type="number" placeholder="${ph}" value="${val}"
        data-eid="${ex.id}" data-tipo="${ex.t}"
        min="0" max="${ex.t==='peso'?'1000':ex.t==='tiempo'?'86400':'1000'}" step="${ex.t==='peso'?'0.5':'1'}" inputmode="decimal"
        style="background:var(--bg);border:1.5px solid var(--border2);border-radius:10px;width:90px;padding:7px 8px;font-family:var(--F);font-size:24px;font-weight:700;text-align:center;color:var(--text);">
      <span class="ec-unit">${unit}</span>
      ${rmStr}
    </div>
    ${histHtml}
    ${dots}
    ${rpeHtml}
    <div class="ec-notes${note?' show':''}">
      <textarea class="ec-note-inp" data-eid="${ex.id}" placeholder="Notas personales..." rows="2">${note}</textarea>
    </div>
  </div>`;
}

function switchDay(day) {
  if (!R[day]) return;
  activeDay = day;
  const dc = R[day].c;

  document.querySelectorAll('.dp').forEach(p => p.classList.remove('on'));
  const pill = document.querySelector(`.dp[data-day="${day}"]`);
  if (pill) { pill.classList.add('on'); pill.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'}); }

  document.getElementById('day-name').textContent = day + ' · ' + R[day].n.split(' ').slice(0,3).join(' ')+'...';
  document.getElementById('day-desc').textContent = R[day].n;

  document.querySelectorAll('.dsheet').forEach(s => s.classList.remove('on'));
  document.querySelector(`.dsheet[data-day="${day}"]`).classList.add('on');

  document.getElementById('train-scroll').style.setProperty('--dac', dc);
  document.getElementById('prog-fill').style.setProperty('--ac', dc);

  if (!wktStart) {
    wktStart = Date.now();
    updateDuration();
    wktInterval = setInterval(updateDuration, 1000);
  }

  updateProg(day);
  updateDayVol(day);
}

function chkEx(eid) {
  const nd = !DB.gex(eid).done;
  DB.chkEx(eid, nd);
  const card = document.getElementById('ec_'+eid);
  if (!card) return;
  card.classList.toggle('done', nd);
  card.querySelector('.ec-chk').textContent = nd ? '✓' : '';
  updateProg(activeDay);
  if (nd) { toast('✓ Completado 💪', 'l'); startRestTimer(); }
  checkDayComplete();
}

function dotTap(eid, i, el) {
  const on = DB.dotEx(eid, i);
  el.classList.toggle('hit', on);
  const card = document.getElementById('ec_'+eid);
  if (card && [...card.querySelectorAll('.sd')].every(d => d.classList.contains('hit')) && !card.classList.contains('done')) chkEx(eid);
}

function toggleFav(eid, e) {
  e.stopPropagation();
  const favs = DB.get('favs') || [];
  const idx = favs.indexOf(eid);
  if (idx >= 0) favs.splice(idx, 1); else favs.push(eid);
  DB.set('favs', favs);
  e.target.textContent = favs.includes(eid) ? '⭐' : '☆';
  toast(favs.includes(eid) ? '⭐ Favorito guardado' : 'Favorito eliminado');
}

function updateProg(day) {
  if (!day || !R[day]) return;
  const ids = R[day].ex.map(e => e.id);
  const tot = ids.length, done = ids.filter(id => DB.gex(id).done).length;
  const pct = tot ? Math.round(done/tot*100) : 0;
  document.getElementById('prog-fill').style.width = pct+'%';
  document.getElementById('prog-pct').textContent = pct+'%';
  document.getElementById('prog-txt').textContent = `${done} / ${tot} ejercicios · ${R[day].kcal_est} kcal est.`;
}

function updateDayVol(day) {
  if (!day || !R[day]) return;
  let vol = 0;
  R[day].ex.forEach(ex => {
    const sv = DB.gex(ex.id);
    if (sv.weight && ex.r) vol += sv.weight * ex.r * ex.s;
  });
  document.getElementById('day-vol').textContent = vol > 0 ? Math.round(vol)+'kg' : '0kg';
  // Update vol labels
  R[day].ex.forEach(ex => {
    const sv = DB.gex(ex.id), el = document.getElementById('vol_'+ex.id);
    if (el && sv.weight && ex.r) el.textContent = Math.round(sv.weight*(ex.r||0)*ex.s)+'kg';
  });
}

function updateDuration() {
  if (!wktStart) return;
  const secs = Math.floor((Date.now() - wktStart) / 1000);
  document.getElementById('day-dur').textContent = '⏱ '+fmtTime(secs);
}

function checkDayComplete() {
  if (!activeDay || !R[activeDay]) return;
  const ids = R[activeDay].ex.map(e => e.id);
  if (ids.every(id => DB.gex(id).done)) {
    launchConfetti();
    toast('🎉 ¡Día completado! BRUTAL!', 'l');
  }
}

function markToday() {
  const map = {1:'LUNES', 2:'MARTES', 4:'JUEVES', 5:'VIERNES', 0:'DOMINGO'};
  const t = map[new Date().getDay()];
  if (t) {
    document.querySelector(`.dp[data-day="${t}"]`)?.classList.add('today');
    switchDay(t);
  } else switchDay('LUNES');
}

/* ══════════════════════════════════════════════════════════════
   REST TIMER
══════════════════════════════════════════════════════════════ */
let restInt = null, restSec = 0, restTotal = 60;

function startRestTimer(sec = 60) {
  clearInterval(restInt); restSec = sec; restTotal = sec;
  const bar = document.getElementById('rest-bar');
  bar.classList.add('show');
  updateRestDisplay();
  restInt = setInterval(() => {
    restSec--;
    updateRestDisplay();
    if (restSec <= 0) { clearInterval(restInt); bar.classList.remove('show'); }
  }, 1000);
}

function updateRestDisplay() {
  document.getElementById('rest-count').textContent = restSec;
  document.getElementById('rest-fill').style.width = (restSec/restTotal*100)+'%';
  document.getElementById('rest-count').style.color = restSec <= 10 ? 'var(--err)' : 'var(--ac)';
}

function skipRest() { clearInterval(restInt); document.getElementById('rest-bar').classList.remove('show'); }

/* ══════════════════════════════════════════════════════════════
   GIF MODAL + TIMER
══════════════════════════════════════════════════════════════ */
let _ts = 0, _ti = 0, _tr = false, _tInt = null;

function openModal(eid) {
  const ex = findEx(eid); if (!ex) return;
  const img = document.getElementById('m-img'), ph = document.getElementById('gif-ph');
  document.getElementById('m-ttl').textContent = ex.n;
  img.style.display = 'none'; ph.style.display = 'flex';

  // Try GIF_URLS first, then local
  const gifUrl = GIF_URLS[ex.gif];
  if (gifUrl) { img.src = gifUrl; }
  else if (ex.gif) {
    const base = location.href.replace(/\/[^\/]*$/, '/');
    img.src = base + 'assets/gifs/' + ex.gif;
  }

  // Tags
  const tags = `<span class="m-tag ac">${ex.s} series</span>
    ${ex.r ? `<span class="m-tag ac">${ex.r} ${ex.t==='tiempo'?'seg':'reps'}</span>` : ''}
    <span class="m-tag">${ex.g}</span>
    ${ex.nota ? `<span class="m-tag or">${ex.nota}</span>` : ''}
    ${ex.kcal ? `<span class="m-tag cy">~${ex.kcal} kcal</span>` : ''}`;
  document.getElementById('m-tags').innerHTML = tags;

  // Cues
  const cues = CUES[eid] || [];
  document.getElementById('m-cues').innerHTML = cues.map(c => `<div class="cue-item">${c}</div>`).join('');

  // Timer
  const tb = document.getElementById('timer-box');
  if (ex.t === 'tiempo') { tb.classList.add('show'); initTimer(ex.r || 40); }
  else tb.classList.remove('show');

  document.getElementById('modal-bg').classList.add('open');
}

function gifOk() { document.getElementById('m-img').style.display = 'block'; document.getElementById('gif-ph').style.display = 'none'; }
function gifErr() { document.getElementById('m-img').style.display = 'none'; document.getElementById('gif-ph').style.display = 'flex'; }
function closeModal() { document.getElementById('modal-bg').classList.remove('open'); stopTimer(); }

function initTimer(s) { stopTimer(); _ts = s; _ti = s; renderTimer(); document.getElementById('t-go').textContent = '▶ Iniciar'; }
function renderTimer() { document.getElementById('t-num').textContent = fmtTime(_ts); document.getElementById('t-num').style.color = _ts <= 5 ? 'var(--err)' : 'var(--ac)'; }
function toggleTimer() {
  if (_tr) { stopTimer(); document.getElementById('t-go').textContent = '▶ Iniciar'; }
  else {
    _tr = true; document.getElementById('t-go').textContent = '⏸ Pausa';
    _tInt = setInterval(() => { if (_ts > 0) { _ts--; renderTimer(); } else { stopTimer(); toast('⏱ ¡Tiempo!', 'o'); closeModal(); } }, 1000);
  }
}
function resetTimer() { stopTimer(); _ts = _ti; renderTimer(); document.getElementById('t-go').textContent = '▶ Iniciar'; }
function stopTimer() { clearInterval(_tInt); _tr = false; }

/* ══════════════════════════════════════════════════════════════
   CONFETTI
══════════════════════════════════════════════════════════════ */
function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  canvas.style.display = 'block';
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  const pieces = Array.from({length: 120}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: Math.random() * 8 + 4, h: Math.random() * 14 + 6,
    color: ['#d4ff3c','#00e5ff','#ff6b2b','#b060ff','#ff2d9a','#44ff88'][Math.floor(Math.random()*6)],
    rot: Math.random() * 360, vx: Math.random() * 4 - 2, vy: Math.random() * 4 + 2,
    vrot: Math.random() * 6 - 3
  }));
  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vrot;
      ctx.save(); ctx.translate(p.x + p.w/2, p.y + p.h/2); ctx.rotate(p.rot * Math.PI/180);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h); ctx.restore();
    });
    frames++;
    if (frames < 120) requestAnimationFrame(draw);
    else { canvas.style.display = 'none'; ctx.clearRect(0,0,canvas.width,canvas.height); }
  }
  draw();
}

/* ══════════════════════════════════════════════════════════════
   NUTRICIÓN
══════════════════════════════════════════════════════════════ */
function refreshNutr() {
  const d = DB.gday(), g = DB.goals();
  const kpct = Math.min(100, d.k / g.k * 100);
  const ppct = Math.min(100, Math.round(d.p / g.p * 100));
  const wpct = Math.min(100, Math.round(d.w / g.w * 100));

  // Ring (r=44, c=276.5)
  document.getElementById('kcal-ring').style.strokeDashoffset = 276.5 * (1 - kpct/100);
  document.getElementById('kc-num').textContent = Math.round(d.k);
  document.getElementById('kc-con').textContent = Math.round(d.k);
  document.getElementById('kc-goal').textContent = g.k;
  document.getElementById('kc-pct').textContent = Math.round(kpct)+'%';
  const rem = Math.max(0, g.k - d.k);
  document.getElementById('kc-rem').textContent = rem;
  document.getElementById('kc-rem').className = 'ks-v ' + (rem > 0 ? 'ok' : 'dim');

  document.getElementById('pt-v').textContent = Math.round(d.p);
  document.getElementById('pt-g').textContent = g.p;
  document.getElementById('pt-fill').style.width = ppct+'%';
  document.getElementById('wt-v').textContent = d.w.toFixed(1);
  document.getElementById('wt-g').textContent = g.w;
  document.getElementById('wt-fill').style.width = wpct+'%';

  // Macro donut (simplified: prot=4kcal/g, fat=9, carb=4)
  const totalKcal = d.k || 1;
  const pKcal = d.p * 4, fKcal = (d.f||0) * 9, cKcal = (d.c||0) * 4;
  const circ = 188.5;
  const pD = (pKcal/totalKcal)*circ, fD = (fKcal/totalKcal)*circ, cD = (cKcal/totalKcal)*circ;
  document.getElementById('donut-prot').setAttribute('stroke-dasharray', `${pD} ${circ-pD}`);
  document.getElementById('donut-prot').setAttribute('stroke-dashoffset', '0');
  document.getElementById('donut-fat').setAttribute('stroke-dasharray', `${fD} ${circ-fD}`);
  document.getElementById('donut-fat').setAttribute('stroke-dashoffset', -pD);
  document.getElementById('donut-carb').setAttribute('stroke-dasharray', `${cD} ${circ-cD}`);
  document.getElementById('donut-carb').setAttribute('stroke-dashoffset', -(pD+fD));
  document.getElementById('dl-prot').textContent = Math.round(d.p)+'g';
  document.getElementById('dl-fat').textContent = Math.round(d.f||0)+'g';
  document.getElementById('dl-carb').textContent = Math.round(d.c||0)+'g';
  document.getElementById('dl-total').textContent = Math.round(d.k)+' kcal';

  renderDrops(d.w, g.w);
  renderMeals(d.m);
}

function renderDrops(cur, goal) {
  const tot = 12, filled = Math.min(tot, Math.round(cur/goal*tot));
  document.getElementById('drops').innerHTML =
    Array.from({length: tot}, (_, i) =>
      `<span class="drop${i<filled?' on':''}" onclick="addDrop()">💧</span>`
    ).join('');
}

function renderMeals(meals) {
  const el = document.getElementById('meal-log');
  if (!meals || !meals.length) {
    el.innerHTML = '<div class="empty-state"><span class="es-em">🍽</span>Sin comidas registradas<br>Añade algo arriba o pídele a la IA</div>';
    return;
  }
  el.innerHTML = meals.map((m, i) => `
    <div class="meal-item">
      <div class="mi-dot"></div>
      <div class="mi-body">
        <div class="mi-name">${m.n}</div>
        <div class="mi-t">${m.t}${m.f?` · ${m.f}g grasa`:''}${m.c?` · ${m.c}g carbs`:''}</div>
      </div>
      <div class="mi-stats">
        <div class="mi-k">${m.k} kcal</div>
        <div class="mi-p">${m.p}g prot</div>
      </div>
      <button class="mi-del" onclick="delMeal(${i})">×</button>
    </div>`).join('');
}

function addDrop() { const w = DB.addW(0.25); refreshNutr(); toast(`💧 ${w.toFixed(1)}L total`, 'g'); }
function addWater() {
  const v = readNum('w-inp', 0, 5);
  if (!v || v <= 0) { toast('Introduce los litros (0.05 – 5)', 'r'); return; }
  DB.addW(v); document.getElementById('w-inp').value = '';
  refreshNutr(); toast(`💧 +${v}L añadido`, 'g');
}
function addMeal() {
  const n = document.getElementById('mn').value.trim() || 'Comida';
  const raw = ['mk','mp','mf','mc-inp'].map(id => parseFloat(document.getElementById(id).value || 0) || 0);
  if (raw.some(v => v < 0)) { toast('Los valores no pueden ser negativos', 'r'); return; }
  const k = Math.min(raw[0], 5000), p = Math.min(raw[1], 500), f = Math.min(raw[2], 500), c = Math.min(raw[3], 1000);
  if (!k && !p) { toast('Introduce calorías o proteína', 'r'); return; }
  DB.addM(k, p, f, c, n);
  ['mn','mk','mp','mf','mc-inp'].forEach(id => document.getElementById(id).value = '');
  refreshNutr(); toast('✓ '+n+' añadido', 'l');
  checkAchievements();
}
function delMeal(i) { DB.delM(i); refreshNutr(); }

// Food search
function searchFood(q) {
  const res = document.getElementById('food-results');
  if (!q || q.length < 2) { res.classList.remove('open'); return; }
  const matches = FOODS.filter(f => f.n.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  if (!matches.length) { res.classList.remove('open'); return; }
  res.innerHTML = matches.map(f => `
    <div class="food-result-item" onclick="selectFood('${f.n.replace(/'/g,"\\'")}',${f.k},${f.p},${f.f},${f.c})">
      <div><div class="fri-name">${f.n}</div><div class="fri-per">por 100g</div></div>
      <div class="fri-macros"><div class="fri-k">${f.k} kcal</div><div class="fri-p">${f.p}g prot</div></div>
    </div>`).join('');
  res.classList.add('open');
}

function selectFood(name, k, p, f, c) {
  document.getElementById('mn').value = name;
  document.getElementById('mk').value = k;
  document.getElementById('mp').value = p;
  document.getElementById('mf').value = f;
  document.getElementById('mc-inp').value = c;
  document.getElementById('food-results').classList.remove('open');
  document.getElementById('food-search').value = '';
  toast('✓ '+name+' seleccionado', 'g');
}

