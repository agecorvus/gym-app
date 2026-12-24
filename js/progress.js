/* ══════════════════════════════════════════════════════════════
   PROGRESO
══════════════════════════════════════════════════════════════ */
let calYear = new Date().getFullYear(), calMonth = new Date().getMonth();

function refreshProg() {
  const wid = DB.wkId();
  const adh = DB.adh(wid);
  const week = DB.gw(wid);
  const streak = DB.streak();

  document.getElementById('sb-streak').textContent = streak.cur;
  document.getElementById('streak-best').innerHTML = `<span>Best streak:</span> ${Number(streak.best) || 0} <span>days</span>`;
  document.getElementById('streak-num').textContent = streak.cur;
  document.getElementById('ps-streak').textContent = streak.cur;
  document.getElementById('prog-month').textContent =
    new Date().toLocaleDateString(LANG_CODE && LANG_CODE !== 'en' ? LANG_CODE : 'en-GB', {month:'long', year:'numeric'});

  document.getElementById('p-done').textContent = adh.d;
  document.getElementById('p-adh').textContent = adh.p+'%';
  document.getElementById('adh-pct').textContent = adh.p+'%';
  document.getElementById('adh-fill').style.width = Math.min(100, adh.p)+'%';
  document.getElementById('ps-adh').textContent = adh.p+'%';

  // Volume total
  let totalVol = 0;
  DB.allW().forEach(w => {
    Object.entries(w.ex||{}).forEach(([eid, sv]) => {
      const ex = findEx(eid);
      if (ex && sv.weight && ex.r) totalVol += sv.weight * ex.r * ex.s;
    });
  });
  document.getElementById('p-vol').textContent = Math.round(wOut(totalVol)).toLocaleString();

  // Time
  const totalDays = DB.allW().reduce((s, w) => s + Object.values(w.ex||{}).filter(e=>e.done).length, 0);
  document.getElementById('p-time').textContent = totalDays > 0 ? Math.max(1, Math.round(totalDays*8/60))+'h' : '—';
  document.getElementById('p-done-d').textContent = totalDays > 1 ? `+${totalDays} total` : '';

  // Nutr weekly
  if (week && week.nutr) {
    const days = Object.values(week.nutr).filter(d => d.k > 0);
    if (days.length) {
      const ak = Math.round(days.reduce((s,d) => s+d.k, 0)/days.length);
      const ap = Math.round(days.reduce((s,d) => s+d.p, 0)/days.length);
      const aw = (days.reduce((s,d) => s+(d.w||0), 0)/days.length).toFixed(1);
      document.getElementById('nw-k').textContent = ak;
      document.getElementById('nw-p').textContent = ap;
      document.getElementById('nw-w').textContent = aw;
      document.getElementById('nw-d').textContent = days.length;
    }
  }

  // Bar chart
  const weeks = DB.allW().slice(-8);
  const chart = document.getElementById('bchart');
  if (!weeks.length) {
    chart.innerHTML = '<div class="bchart-empty"><div class="empty-state" style="padding:0"><span class="es-em">📊</span>Complete workouts to see history</div></div>';
  } else {
    const curId = DB.wkId();
    chart.innerHTML = weeks.map(w => {
      const a = DB.adh(w.id), short = w.id.replace(/\d{4}-/,''), isCur = w.id === curId;
      return `<div class="bcol"><div class="bwrap"><div class="bbar${isCur?' cur':a.p===0?' zero':''}" style="height:${Math.max(3,a.p)}%"><span class="bval">${a.p}%</span></div></div><div class="blbl">${short}</div></div>`;
    }).join('');
  }

  // Strength: the heaviest lifts, whatever the exercise
  const hist = {};
  DB.allW().forEach(w => {
    Object.entries(w.ex || {}).forEach(([eid, sv]) => {
      const ex = findEx(eid);
      if (ex && sv.weight > 0) (hist[ex.n] = hist[ex.n] || []).push({w:sv.weight, rm:DB.rm(sv.weight, sv.reps || ex.r)});
    });
  });
  const sl = document.getElementById('str-list');
  const items = Object.entries(hist).sort((a, b) => b[1].at(-1).rm - a[1].at(-1).rm).slice(0, 8).map(([name, d], idx) => {
    const last = d[d.length-1], prev = d.length > 1 ? d[d.length-2] : null;
    const diff = prev ? last.rm - prev.rm : 0;
    const tr = diff > 0 ? `<span class="si-tr up">↑+${diff}</span>` : diff < 0 ? `<span class="si-tr dn">↓${Math.abs(diff)}</span>` : d.length > 1 ? `<span class="si-tr eq">→</span>` : '';
    return `<div class="si"><div class="si-rank">${idx+1}</div><div class="si-n">${esc(name)}</div><span class="si-w">${wOut(last.w)}${wU()}</span><span class="si-rm">~${Math.round(wOut(last.rm))}${wU()}</span>${tr}</div>`;
  }).join('');
  sl.innerHTML = items || '<div class="empty-state"><span class="es-em">💪</span>Log weights to see your progress</div>';

  // Calendar
  renderCalendar();

  // Achievements
  checkAchievements();
}

/* ══════════════════════════════════════════════════════════════
   CALENDAR
══════════════════════════════════════════════════════════════ */
function renderCalendar() {
  const month = new Date(calYear, calMonth, 1).toLocaleDateString([LANG_CODE && LANG_CODE !== 'en' ? LANG_CODE : 'en-GB', 'en-GB'], {month:'long', year:'numeric'});
  document.getElementById('cal-month').textContent = month.charAt(0).toUpperCase() + month.slice(1);

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth+1, 0).getDate();
  const today = new Date();
  const todayStr = dayKey(today);

  // Get trained days from all weeks
  const trainedDays = new Set();
  DB.allW().forEach(w => {
    if (w.ex) {
      Object.values(w.ex).forEach(sv => {
        if (sv.done && sv.at) trainedDays.add(dayKey(sv.at));
      });
    }
    if (w.nutr) Object.keys(w.nutr).forEach(k => { if (w.nutr[k].k > 0) trainedDays.add(k); });
  });

  // Build grid
  const offset = (firstDay === 0 ? 6 : firstDay - 1);
  let html = '';
  for (let i = 0; i < offset; i++) html += '<div class="cal-cell rest"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday = dateStr === todayStr;
    const isTrained = trainedDays.has(dateStr);
    const cls = isToday ? 'today' : isTrained ? 'trained' : new Date(dateStr) < today ? 'has-data' : '';
    html += `<div class="cal-cell ${cls}">${d}</div>`;
  }
  document.getElementById('cal-grid').innerHTML = html;
}

function calPrev() { calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; } renderCalendar(); }
function calNext() { calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; } renderCalendar(); }

/* ══════════════════════════════════════════════════════════════
   BODY WEIGHT
══════════════════════════════════════════════════════════════ */
function logBodyWeight() {
  const v = parseFloat(document.getElementById('bw-inp').value);
  const kg = wIn(v);
  if (!v || kg < 30 || kg > 300) { toast('Invalid weight', 'r'); return; }
  DB.logBW(kg);
  document.getElementById('bw-inp').value = '';
  renderBWChart();
  toast(`⚖️ ${v}${wU()} saved`, 'l');
}

function renderBWChart() {
  const bw = DB.getBW();
  const entries = Object.entries(bw).sort((a,b) => a[0].localeCompare(b[0])).slice(-14);
  const wrap = document.getElementById('bw-chart-wrap');
  if (!entries.length) {
    wrap.innerHTML = '<div class="empty-state" style="padding:0"><span class="es-em">⚖️</span>Log your weight daily</div>';
    return;
  }
  const vals = entries.map(([,v]) => v);
  const mn = Math.min(...vals) - 1, mx = Math.max(...vals) + 1;
  const w = 340, h = 100;
  const pts = entries.map(([,v], i) => {
    const x = 10 + (i/(entries.length-1||1))*(w-20);
    const y = h - 10 - ((v-mn)/(mx-mn||1))*(h-20);
    return `${x},${y}`;
  }).join(' ');
  wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${h}px">
    <polyline points="${pts}" fill="none" stroke="var(--ac)" stroke-width="2" stroke-linejoin="round"/>
    ${entries.map(([,v],i) => {
      const x = 10+(i/(entries.length-1||1))*(w-20), y = h-10-((v-mn)/(mx-mn||1))*(h-20);
      return `<circle cx="${x}" cy="${y}" r="3" fill="var(--ac)"/><text x="${x}" y="${y-7}" text-anchor="middle" fill="var(--muted)" font-size="8" font-family="Inter">${wOut(v)}</text>`;
    }).join('')}
  </svg>`;
}

/* ══════════════════════════════════════════════════════════════
   ACHIEVEMENTS
══════════════════════════════════════════════════════════════ */
function checkAchievements() {
  const unlocked = DB.get('achievements') || [];
  const streak = DB.streak();
  const allW = DB.allW();
  const totalCompleted = allW.reduce((s, w) => s + Object.values(w.ex||{}).filter(e=>e.done).length, 0);
  let totalVol = 0;
  allW.forEach(w => Object.entries(w.ex||{}).forEach(([eid,sv]) => { const ex=findEx(eid); if(ex&&sv.weight&&ex.r) totalVol+=sv.weight*ex.r*ex.s; }));
  const nutrDays = allW.reduce((s,w) => s+Object.values(w.nutr||{}).filter(d=>d.p>0).length, 0);
  const g = DB.goals();
  let protDays = 0, waterDays = 0;
  allW.forEach(w => { Object.values(w.nutr||{}).forEach(d => { if(d.p>=g.p)protDays++; if(d.w>=g.w)waterDays++; }); });
  const prs = Object.keys(localStorage).filter(k => k.startsWith('pr_') && DB.get(k) > 0).length;
  const perfectWeeks = allW.filter(w => DB.adh(w.id).p === 100).length;

  const ctx = {totalCompleted, streak: streak.cur, protDays, waterDays, prs, totalVol, perfectWeeks};
  const newUnlocks = [];
  ACHS.forEach(a => {
    if (!unlocked.includes(a.id) && a.cond(ctx)) { unlocked.push(a.id); newUnlocks.push(a); }
  });
  if (newUnlocks.length) {
    DB.set('achievements', unlocked);
  }
  collectRewards(newUnlocks);

  // Render
  const wrap = document.getElementById('achievements-wrap');
  if (!wrap) return;
  wrap.innerHTML = ACHS.map(a => {
    const on = unlocked.includes(a.id);
    return `<div class="ach${on?' unlocked':' locked'}" title="${unitText(a.desc)}"${on?` onclick="openAchCard('${a.id}')"`:''}><div class="ach-em">${a.em}</div><div class="ach-name">${a.n}</div></div>`;
  }).join('');
}

/* ══════════════════════════════════════════════════════════════
   SETTINGS
══════════════════════════════════════════════════════════════ */
function openSettings() {
  const g = DB.goals(), p = DB.profile();
  document.getElementById('g-k').value = g.k;
  document.getElementById('g-p').value = g.p;
  document.getElementById('g-w').value = g.w;
  document.getElementById('s-name').value = p.name !== 'USER' && p.name !== 'USUARIO' ? p.name : '';
  document.getElementById('s-weight').value = wOut(p.weight);
  document.getElementById('s-height').value = p.height || '';
  const [ft, inch] = p.height ? cmToFtIn(p.height) : ['', ''];
  document.getElementById('s-ft').value = ft;
  document.getElementById('s-in').value = inch;
  applyUnitLabels();
  document.getElementById('profile-name').textContent = p.name;
  document.getElementById('profile-av').textContent = (p.name||'G')[0].toUpperCase();
  updateApiStatus();
  document.getElementById('ps-streak').textContent = DB.streak().cur;
  document.getElementById('ps-adh').textContent = DB.adh(DB.wkId()).p+'%';
  calcTDEE();
  document.getElementById('sheet-bg').classList.add('open');
}

function closeSettings() {
  // Save name + body
  const name = document.getElementById('s-name').value.trim();
  const w = typedWeight(), h = typedHeight();
  if (name || w || h) {
    const p = DB.profile();
    if (name) p.name = name.toUpperCase();
    // an untouched field keeps the exact stored value, so switching units never drifts it
    if (w >= 30 && w <= 300 && document.getElementById('s-weight').value !== String(wOut(p.weight))) p.weight = w;
    const same = imperial() && p.height && cmToFtIn(p.height).join() === [document.getElementById('s-ft').value, document.getElementById('s-in').value || 0].map(Number).join();
    if (h >= 100 && h <= 250 && !same) p.height = h;
    DB.set('profile', p);
    document.getElementById('profile-name').textContent = p.name;
    document.getElementById('profile-av').textContent = p.name[0];
  }
  document.getElementById('sheet-bg').classList.remove('open');
}

/* What is typed in Settings, in kg and cm */
function typedWeight() { return wIn(parseFloat(document.getElementById('s-weight').value)); }
function typedHeight() {
  if (!imperial()) return parseFloat(document.getElementById('s-height').value);
  const ft = parseFloat(document.getElementById('s-ft').value);
  return ft ? ftInToCm(ft, parseFloat(document.getElementById('s-in').value) || 0) : NaN;
}

function calcTDEE() {
  const w = typedWeight(), h = typedHeight();
  if (!w || !h || w < 30 || w > 300 || h < 100 || h > 250) return;
  const bmr = 88.36 + (13.4 * w) + (4.8 * h) - (5.7 * 30); // 30 assumed age
  const tdee = Math.round(bmr * 1.55); // moderately active
  document.getElementById('tdee-card').style.display = 'block';
  document.getElementById('tdee-val').textContent = tdee + ' kcal';
}
['s-weight', 's-height', 's-ft', 's-in'].forEach(id => document.getElementById(id)?.addEventListener('input', calcTDEE));
document.getElementById('s-height')?.addEventListener('input', calcTDEE);

function saveGoals() {
  const clamp = (v, lo, hi, d) => (isFinite(v) && v >= lo) ? Math.min(v, hi) : d;
  const k = clamp(parseInt(document.getElementById('g-k').value), 500, 10000, 2100);
  const p = clamp(parseInt(document.getElementById('g-p').value), 10, 500, 165);
  const w = clamp(parseFloat(document.getElementById('g-w').value), 0.5, 10, 3);
  DB.set('goals', {k, p, w});
  toast('✓ Goals saved', 'l');
  closeSettings(); refreshNutr();
}

/* AI status: the key lives in the Worker, so we just ask it whether AI is configured */
async function updateApiStatus() {
  let ok = false;
  try { const r = await fetch('/api/health', {cache:'no-store'}); ok = r.ok && (await r.json()).ai; } catch (e) {}
  const dot = document.getElementById('api-dot'), st = document.getElementById('api-st');
  if (dot) dot.className = 'api-dot' + (ok ? ' ok' : '');
  if (st) st.textContent = ok ? '✅ AI assistant ready (Gemini)' : '⚠️ AI unavailable right now';
  const cs = document.getElementById('chat-status');
  if (cs) {
    cs.className = 'chat-status' + (ok ? '' : ' offline');
    cs.innerHTML = ok ? '<div class="chat-status-dot"></div><span>Online</span>' : '<div class="chat-status-dot"></div><span>Offline</span>';
  }
}

