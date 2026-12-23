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
      MIERCOLES: '5 min general mobility',
      SABADO: '5 min general mobility',
      LUNES:   '5 min: shoulder mobility, rotations, easy push-ups',
      MARTES:  '5 min: hip mobility, bodyweight squats, lunges',
      JUEVES:  '5 min: upper-back mobility, band rows, pass-throughs',
      VIERNES: '5 min: glute activation, PVC deadlifts, hip circles',
      DOMINGO: '5 min: easy jog, dynamic stretches'
    };
    let html = `<div class="warmup-card"><strong>WARM-UP</strong>${warmupMap[day]||'5 min general mobility'}</div>`;

    const groups = {};
    R[day].ex.forEach(ex => (groups[ex.g] = groups[ex.g] || []).push(ex));

    for (const [grp, exs] of Object.entries(groups)) {
            html += `<div class="grp-hdr"><div class="grp-name">${grp}</div><div class="grp-line"></div><div class="grp-count">${exs.length}</div></div>`;
      exs.forEach(ex => { html += buildCard(ex, dc); });
    }
    if (!R[day].ex.length) html = '<div class="empty-state"><span class="es-em">➕</span>Nothing planned yet.<br>Add an exercise or scan a machine.</div>';
    el.innerHTML = html;

    // Set table inputs: each set keeps its own value; the best one feeds history and 1RM
    el.querySelectorAll('.set-inp').forEach(inp => inp.addEventListener('input', onSetInput));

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

/* Estimated 1RM from each set's own weight and reps (planned reps if none were typed) */
function bestRM(sv, planned) {
  const sets = (sv.w || []).map((kg, i) => DB.rm(kg, sv.rp?.[i] || planned || 10));
  if (!sets.length) return DB.rm(sv.weight, sv.reps || planned || 10);
  return Math.max(0, ...sets);
}

function onSetInput() {
  const eid = this.dataset.eid, field = this.dataset.field, i = Number(this.dataset.i);
  let v = parseFloat(this.value);
  const unit = this.dataset.unit === 'min' ? 60 : 1;
  v *= unit;
  if (field === 'weight') v = wIn(v);
  const max = field === 'time' ? 86400 : 1000;
  if (!isFinite(v) || v < 0) { v = 0; if (this.value.startsWith('-')) this.value = ''; }
  if (v > max) { v = max; this.value = field === 'weight' ? wOut(max) : max / unit; }
  const sv = DB.gex(eid), key = field === 'weight' ? 'w' : field === 'time' ? 'tm' : 'rp';
  const list = [...(sv[key] || [])]; list[i] = v;
  const best = Math.max(0, ...list.map(x => Number(x) || 0));
  DB.logEx(eid, {[key]: list, [field]: best});
  updateDayVol(activeDay);
  if (field === 'time') return;
  const rm = bestRM(DB.gex(eid), findEx(eid)?.r), rmEl = document.getElementById('rm_'+eid);
  if (!rmEl) return;
  if (!rm) { rmEl.textContent = ''; return; }
  if (rm > DB.getPR(eid)) { DB.setPR(eid, rm); rmEl.textContent = 'PR ' + Math.round(wOut(rm)) + wU(); rmEl.className = 'ec-rm pr-val'; }
  else { rmEl.textContent = '1RM ~' + Math.round(wOut(rm)) + wU(); rmEl.className = 'ec-rm'; }
}

/* What was logged for this exercise the last earlier week (shown as a hint, tap to reuse) */
function lastLog(eid) {
  const cur = DB.wkId();
  const w = DB.allW().filter(x => x.id < cur && x.ex?.[eid]?.weight).pop();
  return w ? w.ex[eid] : null;
}

function usePrev(btn) {
  const row = btn.closest('.set-row');
  [['weight', btn.dataset.w], ['reps', btn.dataset.r]].forEach(([field, v]) => {
    const inp = row.querySelector(`.set-inp[data-field="${field}"]`);
    if (!inp || !v) return;
    inp.value = v; inp.dispatchEvent(new Event('input', {bubbles:true}));
  });
}

function buildCard(ex, dc) {
  const sv = DB.gex(ex.id), done = sv.done;
  const weighted = ex.t === 'peso', timed = ex.t === 'tiempo';
  const mins = timed && ex.r >= 120;
  const rmVal = weighted ? bestRM(sv, ex.r) : 0;
  const isPR = rmVal > 0 && rmVal >= DB.getPR(ex.id);
  const last = weighted ? lastLog(ex.id) : null;

  const input = (field, i, value, ph) =>
    `<input class="set-inp" type="number" inputmode="decimal" min="0" step="${field === 'weight' ? '0.5' : '1'}"
      data-eid="${ex.id}" data-field="${field}" data-i="${i}"${mins ? ' data-unit="min"' : ''} value="${value ? (mins ? +(value / 60).toFixed(1) : value) : ''}" placeholder="${mins ? Math.round(ph / 60) : ph}" aria-label="${mins ? 'minutes' : field}">`;

  let rows = '';
  for (let i = 0; i < ex.s; i++) {
    const prev = last ? wOut(last.w?.[i] || last.weight) : '';
    const prevReps = last ? Number(last.rp?.[i] || last.reps) || '' : '';
    const prevCell = prev
      ? `<button class="set-prev" dir="ltr" data-w="${prev}" data-r="${prevReps}" onclick="usePrev(this)" aria-label="Use last time">${prev}${prevReps ? '×' + prevReps : ' ' + wU()}</button>`
      : '<span class="set-prev">–</span>';
    const cells = weighted
      ? input('weight', i, wOut(sv.w ? sv.w[i] : sv.weight), prev || '–') + input('reps', i, sv.rp?.[i], ex.r || '–')
      : input(timed ? 'time' : 'reps', i, (timed ? sv.tm : sv.rp)?.[i], ex.r || '–');
    rows += `<div class="set-row${weighted ? '' : ' one'}"><span class="set-n">${i+1}</span>${prevCell}${cells}
      <button class="sd${sv.s && sv.s[i] ? ' hit' : ''}" onclick="dotTap('${ex.id}',${i},this)" aria-label="Set done">✓</button></div>`;
  }

  const rpe = sv.rpe || 0;
  const rpeHtml = [6,7,8,9,10].map(v => `<button class="rpe-btn${rpe===v?' on':''}" data-eid="${ex.id}" data-val="${v}">${v}</button>`).join('');
  const note = sv.note || '';
  const fav = (DB.get('favs')||[]).includes(ex.id);

  return `<div class="ec${done?' done':''}" id="ec_${ex.id}">
    <div class="ec-top">
      <button class="ec-gifbtn" onclick="openModal('${ex.id}')" aria-label="Details">${thumb(ex.n)}</button>
      <div class="ec-info">
        <div class="ec-name" onclick="openModal('${ex.id}')">${ex.n}</div>
        <div class="ec-meta">
          <span dir="ltr">${ex.s} × ${timed && ex.r >= 120 ? Math.round(ex.r / 60) + ' min' : ex.r||'max'}</span>
          ${ex.nota?`<span class="ec-nota">${ex.nota}</span>`:''}
        </div>
      </div>
      <button class="ec-chk" onclick="chkEx('${ex.id}')" aria-label="Exercise done">${done?'✓':''}</button>
    </div>
    <div class="set-table">
      <div class="set-row set-head${weighted ? '' : ' one'}"><span>Set</span><span class="set-prev">Previous</span>${weighted ? '<span>${wU().toUpperCase()}</span><span>Reps</span>' : `<span>${mins ? 'MIN' : timed ? 'SEC' : 'Reps'}</span>`}<span></span></div>
      ${rows}
    </div>
    <div class="ec-foot">
      <button class="ec-edit ec-mv" onclick="changeSets('${ex.id}',-1)" aria-label="Remove a set">−</button><span class="ec-sets">Set</span><button class="ec-edit ec-mv" onclick="changeSets('${ex.id}',1)" aria-label="Add a set">+</button>
      <button class="ec-edit" onclick="openEdit('${ex.id}')">Edit · Swap</button>
      <button class="ec-edit ec-del" onclick="delExCard('${ex.id}')" aria-label="Remove exercise">Remove</button>
      <button class="ec-edit ec-mv" onclick="moveEx('${ex.id}',-1)" aria-label="Move up">↑</button><button class="ec-edit ec-mv" onclick="moveEx('${ex.id}',1)" aria-label="Move down">↓</button>
      <span class="ec-rm${isPR?' pr-val':''}" id="rm_${ex.id}">${rmVal ? (isPR?'PR ':'1RM ~')+Math.round(wOut(rmVal))+wU() : ''}</span>
    </div>
    <details class="ec-more"${note || rpe ? ' open' : ''}>
      <summary>More</summary>
      <div class="rpe-row"><span class="rpe-lbl">RPE</span><div class="rpe-btns">${rpeHtml}</div>
        <span class="ec-fav" onclick="toggleFav('${ex.id}',event)">${fav?'⭐':'☆'}</span></div>
      <div class="ec-notes show"><textarea class="ec-note-inp" data-eid="${ex.id}" placeholder="Personal notes..." rows="2">${note}</textarea></div>
    </details>
  </div>`;
}

function switchDay(day) {
  if (!R[day]) return;
  activeDay = day;
  const dc = R[day].c;

  document.querySelectorAll('.dp').forEach(p => p.classList.remove('on'));
  const pill = document.querySelector(`.dp[data-day="${day}"]`);
  if (pill) { pill.classList.add('on'); pill.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'}); }

  document.getElementById('day-name').textContent = DAY_NAME[day];
  document.getElementById('day-desc').textContent = R[day].n;

  document.querySelectorAll('.dsheet').forEach(s => s.classList.remove('on'));
  document.querySelector(`.dsheet[data-day="${day}"]`).classList.add('on');

  document.getElementById('train-scroll').style.setProperty('--dac', dc);

  if (!wktStart) {
    wktStart = Date.now();
    updateDuration();
    wktInterval = setInterval(updateDuration, 1000);
  }

  paintWeek();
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
  paintWeek();
  if (nd) { toast('✓ Done 💪', 'l'); startRestTimer(); }
  checkDayComplete();
}

function dotTap(eid, i, el) {
  const on = DB.dotEx(eid, i);
  el.classList.toggle('hit', on);
  if (on) startRestTimer(); else skipRest();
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
  toast(favs.includes(eid) ? '⭐ Favourite saved' : 'Favourite removed');
}

function updateProg(day) {
  if (!day || !R[day]) return;
  const ids = R[day].ex.map(e => e.id);
  const tot = ids.length, done = ids.filter(id => DB.gex(id).done).length;
  const pct = tot ? Math.round(done/tot*100) : 0;
  document.getElementById('prog-fill').style.width = pct+'%';
  document.getElementById('prog-pct').textContent = pct+'%';
  document.getElementById('prog-txt').innerHTML = `${done} / ${tot} <span>exercises</span> · ${Number(R[day].kcal_est) || 0} <span>kcal est.</span>`;
  renderBarbell(done, tot);
}

/* The day's progress as a barbell: each finished exercise loads one plate on each side */
function renderBarbell(done, tot) {
  const el = document.getElementById('barbell'); if (!el) return;
  const n = Math.max(1, Math.min(tot, 10)), on = tot ? Math.round(done / tot * n) : 0;
  const was = el.querySelectorAll('.pl.on').length / 2;
  const side = Array.from({length: n}, (_, i) =>
    `<i class="pl${i < on ? ' on' : ''}${i < on && i >= was ? ' new' : ''}" style="height:${Math.max(40, 100 - i * 9)}%"></i>`);
  el.innerHTML = `<i class="tip"></i>${[...side].reverse().join('')}<i class="collar"></i><i class="grip"></i><i class="collar"></i>${side.join('')}<i class="tip"></i>`;
}

/* Date under each weekday, and a mark on the days that already have finished work */
function paintWeek() {
  const now = new Date(), wk = DB.gw(DB.wkId());
  const order = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO'];
  const todayIdx = (now.getDay() + 6) % 7;
  order.forEach((day, i) => {
    const pill = document.querySelector(`.dp[data-day="${day}"]`); if (!pill) return;
    let num = pill.querySelector('b');
    if (!num) { num = document.createElement('b'); pill.appendChild(num); }
    const d = new Date(now); d.setDate(now.getDate() + i - todayIdx);
    num.textContent = d.getDate();
    pill.classList.toggle('worked', (R[day]?.ex || []).some(e => wk?.ex?.[e.id]?.done));
  });
}

function updateDayVol(day) {
  if (!day || !R[day]) return;
  let vol = 0;
  R[day].ex.forEach(ex => {
    const sv = DB.gex(ex.id);
    if (sv.weight && ex.r) vol += sv.weight * ex.r * ex.s;
  });
  document.getElementById('day-vol').textContent = vol > 0 ? Math.round(wOut(vol))+wU() : '0'+wU();
  // Update vol labels
  R[day].ex.forEach(ex => {
    const sv = DB.gex(ex.id), el = document.getElementById('vol_'+ex.id);
    if (el && sv.weight && ex.r) el.textContent = Math.round(wOut(sv.weight*(ex.r||0)*ex.s))+wU();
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
  if (ids.length && ids.every(id => DB.gex(id).done)) {
    launchConfetti();
    toast('🎉 Workout complete!', 'l');
  }
}

function markToday() {
  const t = WEEK[(new Date().getDay() + 6) % 7];
  document.querySelector(`.dp[data-day="${t}"]`)?.classList.add('today');
  switchDay(t);
}

/* ══════════════════════════════════════════════════════════════
   REST TIMER
══════════════════════════════════════════════════════════════ */
let restInt = null, restSec = 0, restTotal = 90, restEnd = 0;
const restDefault = () => Math.min(600, Math.max(15, Number(DB.get('restSec')) || 90));

/* Counts from the clock, so it stays right when the screen is off */
function startRestTimer(sec = restDefault()) {
  clearInterval(restInt); restSec = sec; restTotal = sec; restEnd = Date.now() + sec * 1000;
  document.getElementById('rest-bar').classList.add('show');
  updateRestDisplay();
  restInt = setInterval(tickRest, 250);
}

function tickRest() {
  restSec = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
  updateRestDisplay();
  if (restSec <= 0) { skipRest(); navigator.vibrate?.([200, 100, 200]); }
}

/* -15 / +15 also becomes the rest length from now on */
function adjustRest(d) {
  const next = Math.min(600, Math.max(15, restDefault() + d));
  DB.set('restSec', next);
  restEnd += d * 1000; restTotal = Math.max(15, restTotal + d);
  tickRest();
}

function updateRestDisplay() {
  document.getElementById('rest-count').textContent = fmtTime(restSec);
  document.getElementById('rest-fill').style.width = Math.min(100, restSec/restTotal*100)+'%';
  document.getElementById('rest-count').style.color = restSec <= 10 ? 'var(--err)' : 'var(--on-ac)';
}

function skipRest() { clearInterval(restInt); document.getElementById('rest-bar').classList.remove('show'); }

/* ══════════════════════════════════════════════════════════════
   GIF MODAL + TIMER
══════════════════════════════════════════════════════════════ */
let _ts = 0, _ti = 0, _tr = false, _tInt = null;

function openModal(eid) {
  const ex = findEx(eid); if (!ex) return;
  document.getElementById('m-ttl').textContent = ex.n;

  // Drawing: the two positions alternate to show the movement
  document.getElementById('gif-view').innerHTML = exVisual(ex.n);

  // Tags
  const tags = `<span class="m-tag ac">${ex.s} <span>sets</span></span>
    ${ex.r ? `<span class="m-tag ac">${ex.t==='tiempo' && ex.r >= 120 ? Math.round(ex.r/60)+' min' : ex.r+' <span>'+(ex.t==='tiempo'?'sec':'reps')+'</span>'}</span>` : ''}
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

  renderExTools(ex);
  document.querySelector('#modal-bg .modal-card').scrollTop = 0;
  document.getElementById('modal-bg').classList.add('open');
}

function closeModal() { document.getElementById('modal-bg').classList.remove('open'); stopTimer(); }

function initTimer(s) { stopTimer(); _ts = s; _ti = s; renderTimer(); document.getElementById('t-go').textContent = '▶ Start'; }
function renderTimer() { document.getElementById('t-num').textContent = fmtTime(_ts); document.getElementById('t-num').style.color = _ts <= 5 ? 'var(--err)' : 'var(--ac)'; }
function toggleTimer() {
  if (_tr) { stopTimer(); document.getElementById('t-go').textContent = '▶ Start'; }
  else {
    _tr = true; document.getElementById('t-go').textContent = '⏸ Pause';
    _tInt = setInterval(() => { if (_ts > 0) { _ts--; renderTimer(); } else { stopTimer(); toast('⏱ Time’s up!', 'o'); closeModal(); } }, 1000);
  }
}
function resetTimer() { stopTimer(); _ts = _ti; renderTimer(); document.getElementById('t-go').textContent = '▶ Start'; }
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
    color: ['#ff9d5c','#ffc299','#ffffff','#8a8a8a'][Math.floor(Math.random()*4)],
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
  drawRecent();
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
    el.innerHTML = '<div class="empty-state"><span class="es-em">🍽</span>No meals yet<br>Add one above or ask the AI</div>';
    return;
  }
  const row = (m, i) => `
    <div class="meal-item">
      <div class="mi-body">
        <div class="mi-name">${clean(m.n)}</div>
        <div class="mi-t">${m.t}${m.f?` · ${m.f}g fat`:''}${m.c?` · ${m.c}g carbs`:''}</div>
      </div>
      <div class="mi-stats">
        <div class="mi-k">${m.k} kcal</div>
        <div class="mi-p">${m.p}g prot</div>
      </div>
      <button class="mi-del" onclick="delMeal(${i})" aria-label="Delete">×</button>
    </div>`;
  el.innerHTML = ['Breakfast','Lunch','Dinner','Snack',''].map(type => {
    const items = meals.map((m, i) => [m, i]).filter(([m]) => (m.type || '') === type);
    if (!items.length) return '';
    const total = Math.round(items.reduce((sum, [m]) => sum + m.k, 0));
    return `<div class="meal-group"><span>${type || 'Other'}</span><span>${total} kcal</span></div>` + items.map(([m, i]) => row(m, i)).join('');
  }).join('');
}

/* Tags the meal that was just added with Breakfast, Lunch... */
function setMealType(type) {
  const d = DB.gday(), m = d.m[d.m.length - 1];
  if (m) { m.type = type; DB.sday(d); }
}

/* One tap to log something you ate before */
function recentFoods() {
  const seen = new Map();
  DB.allW().forEach(w => Object.keys(w.nutr || {}).sort().forEach(day => (w.nutr[day].m || []).forEach(m => { seen.delete(m.n); seen.set(m.n, m); })));
  return [...seen.values()].reverse().slice(0, 6);
}
function drawRecent() {
  const el = document.getElementById('recent-foods');
  if (!el) return;
  el.innerHTML = recentFoods().map((m, i) => `<button class="chat-sug" onclick="addRecent(${i})">+ ${clean(m.n, 24)}</button>`).join('');
}
function addRecent(i) {
  const m = recentFoods()[i]; if (!m) return;
  DB.addM(m.k, m.p, m.f, m.c, m.n);
  setMealType(document.getElementById('m-type').value);
  refreshNutr(); toast(m.n + ' added', 'l'); checkAchievements();
}

function addDrop() { const w = DB.addW(0.25); refreshNutr(); toast(`💧 ${w.toFixed(1)}L total`, 'g'); }
function addWater() {
  const v = readNum('w-inp', 0, 5);
  if (!v || v <= 0) { toast('Enter litres (0.05 – 5)', 'r'); return; }
  DB.addW(v); document.getElementById('w-inp').value = '';
  refreshNutr(); toast(`💧 +${v}L added`, 'g');
}
function addMeal() {
  const n = document.getElementById('mn').value.trim() || 'Meal';
  const raw = ['mk','mp','mf','mc-inp'].map(id => parseFloat(document.getElementById(id).value || 0) || 0);
  if (raw.some(v => v < 0)) { toast('Values can’t be negative', 'r'); return; }
  const k = Math.min(raw[0], 5000), p = Math.min(raw[1], 500), f = Math.min(raw[2], 500), c = Math.min(raw[3], 1000);
  if (!k && !p) { toast('Enter calories or protein', 'r'); return; }
  DB.addM(k, p, f, c, n);
  setMealType(document.getElementById('m-type').value);
  ['mn','mk','mp','mf','mc-inp'].forEach(id => document.getElementById(id).value = '');
  refreshNutr(); toast('✓ '+n+' added', 'l');
  checkAchievements();
}
function delMeal(i) { DB.delM(i); refreshNutr(); }

// Food search
function searchFood(q) {
  const res = document.getElementById('food-results');
  if (!q || q.length < 2) { res.classList.remove('open'); return; }
  const matches = FOODS.filter(f => (f.n+' '+f.es).toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  if (!matches.length) { res.classList.remove('open'); return; }
  res.innerHTML = matches.map(f => `
    <div class="food-result-item" onclick="selectFood('${f.n.replace(/'/g,"\\'")}',${f.k},${f.p},${f.f},${f.c})">
      <div><div class="fri-name">${f.n}</div><div class="fri-per">per 100g</div></div>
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
  toast('✓ '+name+' selected', 'g');
}

