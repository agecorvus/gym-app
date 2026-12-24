/* ══════════════════════════════════════════════════════════════
   MY ROUTINE — editable week, exercise library, busy-gym swaps
══════════════════════════════════════════════════════════════ */
const WEEK = ['LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO','DOMINGO']; // storage keys
const DAY_NAME = {LUNES:'Monday',MARTES:'Tuesday',MIERCOLES:'Wednesday',JUEVES:'Thursday',VIERNES:'Friday',SABADO:'Saturday',DOMINGO:'Sunday'};

/* Default workouts for the two days the original plan left empty (library keys) */
const EXTRA_DAYS = {
  MIERCOLES: {n:'Recovery: easy cardio + core', keys:['bike','ellip','pl','crunch','rt','bridge']},
  SABADO:    {n:'Full body, light',             keys:['goblet','pushup','jp','spm','dbcurl','pf','mc']},
};

function defaultDay(d) {
  const extra = EXTRA_DAYS[d];
  const ex = extra.keys.map(key => LIBRARY.find(e => e.key === key)).filter(Boolean).map(e => {
    const x = {id:`${e.key}_${d.slice(0,3).toLowerCase()}`, n:e.n, s:e.s, r:e.r, t:e.t, g:e.g, kcal:e.kcal || 12};
    if (e.tip) x.nota = e.tip;
    return x;
  });
  return {n:extra.n, c:'var(--ac)', ex};
}

(function loadRoutine() {
  const saved = DB.get('routine') || {}, names = DB.get('routine_names') || {};
  WEEK.forEach(d => {
    if (!R[d] && EXTRA_DAYS[d]) R[d] = defaultDay(d);
    if (!R[d]) R[d] = {n:'Free day — add your own exercises', c:'var(--ac)', ex:[]};
    if (Array.isArray(saved[d])) R[d].ex = saved[d];
    if (names[d]) R[d].n = clean(names[d], 60);
    R[d].kcal_est = R[d].ex.reduce((s,e) => s + (e.kcal || 10), 0);
  });
})();

/* Keeps AI / imported text safe to place in HTML and attributes */
function clean(s, max = 80) { return String(s ?? '').replace(/[<>&"'`\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function intIn(v, lo, hi, d) { v = parseInt(v, 10); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; }

function saveRoutine(day) {
  const saved = DB.get('routine') || {};
  saved[day] = R[day].ex;
  DB.set('routine', saved);
  R[day].kcal_est = R[day].ex.reduce((s,e) => s + (e.kcal || 10), 0);
  buildSheets(); switchDay(day);
}

function newExercise(item, day) {
  const id = `${item.key}_${day.slice(0,3).toLowerCase()}_${Date.now().toString(36).slice(-4)}`;
  const ex = {id, n:item.n, s:item.s, r:item.r, t:item.t, g:item.g, kcal:item.kcal || 12};
  if (item.tip) ex.nota = item.tip;
  const meta = DB.get('exmeta') || {}; meta[id] = ex; DB.set('exmeta', meta); // history survives removal
  return ex;
}

function addToDay(day, item) {
  R[day].ex.push(newExercise(item, day));
  saveRoutine(day);
  toast(`✓ ${item.n} added to ${DAY_NAME[day]}`, 'l');
}

/* ── Bottom sheet used by library, editor and scanner ── */
function openTool(title, html) {
  document.getElementById('tool-title').textContent = title;
  document.getElementById('tool-body').innerHTML = html;
  document.getElementById('tool-bg').classList.add('open');
}
function closeTool() { document.getElementById('tool-bg').classList.remove('open'); }

/* ── Whole week at a glance ── */
function openWeek() {
  const today = WEEK[(new Date().getDay() + 6) % 7];
  openTool('My week', `<div class="lib-list">` + WEEK.map(d => {
    const day = R[d], done = day.ex.filter(e => DB.gex(e.id).done).length;
    const groups = [...new Set(day.ex.map(e => e.g.replace(/\p{Extended_Pictographic}/gu, '').trim()))].slice(0, 4).join(', ');
    return `<button class="lib-row week-row" onclick="switchDay('${d}');closeTool()">
      <span><span class="lib-n">${DAY_NAME[d]}${d === today ? ' <em>Today</em>' : ''}</span>
      <small>${groups || 'Rest'}</small></span>
      <span class="week-n">${done}/${day.ex.length}</span></button>`;
  }).join('') + `</div>`);
}

/* ── Library ── */
function openLibrary() {
  const muscles = [...new Set(LIBRARY.map(e => e.g))];
  openTool('Add to ' + DAY_NAME[activeDay], `
    <input class="inp" id="lib-q" placeholder="Search: bench, legs, cable..." autocomplete="off">
    <select class="inp" id="lib-m"><option value="">All muscles</option>${muscles.map(m => `<option value="${m}">${m}</option>`).join('')}</select>
    <div id="lib-list" class="lib-list"></div>`);
  const q = document.getElementById('lib-q'), m = document.getElementById('lib-m');
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const draw = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    const found = LIBRARY.filter(e => (!m.value || e.g === m.value) &&
      words.every(w => norm(`${e.n} ${e.es} ${e.g} ${e.sec} ${e.eq}`).includes(w)));
    document.getElementById('lib-list').innerHTML = found.length
      ? found.map(e => libRow(e, `addToDay(activeDay, libItem('${e.key}'));closeTool()`, 'Add')).join('')
      : '<div class="empty-state">No exercise found</div>';
  };
  q.addEventListener('input', draw); m.addEventListener('change', draw); draw();
}
function libItem(key) { return LIBRARY.find(e => e.key === key); }
function libRow(e, action, label) {
  return `<div class="lib-row"><button type="button" class="thumb thumb-btn" onclick="previewEx(this,'${e.key}')" aria-expanded="false" aria-label="Show ${e.n} in motion">${thumb(e.n)}</button><div class="lib-txt" onclick="previewEx(this,'${e.key}')"><div class="lib-n">${e.n}</div><div class="lib-s">${e.g}${e.sec ? ' · ' + e.sec : ''} · ${e.eq}</div><div class="lib-tip">${e.tip}</div></div>
    <button class="btn btn-ghost btn-sm" onclick="${action}">${label}</button></div>`;
}

/* Tapping a row's drawing or name shows the movement full size right under it */
function previewEx(el, key) {
  const row = el.closest('.lib-row'), open = row.nextElementSibling?.classList.contains('lib-prev');
  document.querySelectorAll('.lib-prev').forEach(p => p.remove());
  document.querySelectorAll('.thumb-btn').forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (open) return;
  row.insertAdjacentHTML('afterend', `<div class="gif-view lib-prev">${exVisual(libItem(key).n)}</div>`);
  row.querySelector('.thumb-btn').setAttribute('aria-expanded', 'true');
  row.nextElementSibling.scrollIntoView({block:'nearest', behavior:'smooth'});
}

/* ── Edit one exercise (and swap it when the machine is taken) ── */
function openEdit(eid) {
  const ex = R[activeDay].ex.find(e => e.id === eid); if (!ex) return;
  const name = ex.n.toLowerCase();
  const same = LIBRARY.find(e => e.n.toLowerCase() === name);
  const alts = LIBRARY.filter(e => e.g === ex.g.replace('Cardio 🏃','Cardio') && e.n.toLowerCase() !== name)
    .sort((a,b) => (same && a.eq === same.eq) - (same && b.eq === same.eq)).slice(0, 5); // other equipment first
  openTool(ex.n, `
    <div class="f-2">
      <label class="lib-s">Sets<input class="inp" type="number" id="ed-s" value="${ex.s}" min="1" max="10"></label>
      <label class="lib-s">${ex.t === 'tiempo' ? 'Seconds' : 'Reps'}<input class="inp" type="number" id="ed-r" value="${ex.r || ''}" min="1" max="3600"></label>
    </div>
    <button class="btn btn-primary btn-full" onclick="saveEdit('${eid}')">Save</button>
    ${alts.length ? `<div class="card-title">Machine busy? Same muscle, try</div><div class="lib-list">${alts.map(e => libRow(e, `swapEx('${eid}','${e.key}')`, 'Swap')).join('')}</div>` : ''}
    <button class="btn btn-danger btn-full" onclick="removeEx('${eid}')">Remove from ${DAY_NAME[activeDay]}</button>`);
}
function saveEdit(eid) {
  const ex = R[activeDay].ex.find(e => e.id === eid);
  ex.s = intIn(document.getElementById('ed-s').value, 1, 10, ex.s);
  ex.r = intIn(document.getElementById('ed-r').value, 1, 3600, ex.r);
  saveRoutine(activeDay); closeTool();
}
function swapEx(eid, key) {
  const i = R[activeDay].ex.findIndex(e => e.id === eid);
  R[activeDay].ex[i] = newExercise(libItem(key), activeDay);
  saveRoutine(activeDay); closeTool(); toast('✓ Swapped', 'l');
}
function removeEx(eid) {
  R[activeDay].ex = R[activeDay].ex.filter(e => e.id !== eid);
  saveRoutine(activeDay); closeTool();
}

function delExCard(eid) {
  const ex = R[activeDay].ex.find(e => e.id === eid); if (!ex) return;
  if (confirm('Remove "' + ex.n + '" from ' + DAY_NAME[activeDay] + '?')) removeEx(eid);
}

function moveEx(eid, dir) {
  const list = R[activeDay].ex, i = list.findIndex(e => e.id === eid), j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  saveRoutine(activeDay);
}

/* New users can start from an empty week and add only what they want */
function startBlankWeek() {
  const routine = {}, names = {};
  WEEK.forEach(d => { routine[d] = []; names[d] = 'Your workout'; });
  DB.set('routine', routine); DB.set('routine_names', names);
  quietReload();
}
function startSampleWeek() { DB.del('routine'); DB.del('routine_names'); quietReload(); }
function askStart() { document.getElementById('start-bg').classList.add('on'); }
function closeStart() { document.getElementById('start-bg').classList.remove('on'); }
