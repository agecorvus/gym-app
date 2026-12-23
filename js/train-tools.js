/* ══════════════════════════════════════════════════════════════
   TRAINING TOOLS — history, warm-up sets, plate calculator, set count
══════════════════════════════════════════════════════════════ */

/* Add or remove a set on the current day (1 to 10) */
function changeSets(eid, d) {
  const ex = R[activeDay].ex.find(e => e.id === eid); if (!ex) return;
  const s = Math.min(10, Math.max(1, ex.s + d));
  if (s === ex.s) return;
  ex.s = s;
  const meta = DB.get('exmeta') || {}; if (meta[eid]) { meta[eid].s = s; DB.set('exmeta', meta); }
  saveRoutine(activeDay);
}

/* Every logged week of this exercise, also from other days or after removing it */
function exHistory(name) {
  const meta = DB.get('exmeta') || {}, out = [];
  DB.allW().forEach(w => {
    Object.entries(w.ex || {}).forEach(([id, v]) => {
      if ((findEx(id) || meta[id])?.n !== name) return;
      const sets = (v.w || []).map((kg, i) => ({kg:Number(kg) || 0, reps:Number(v.rp?.[i]) || 0})).filter(x => x.kg);
      if (!sets.length && Number(v.weight)) sets.push({kg:Number(v.weight), reps:Number(v.reps) || 0});
      if (sets.length) out.push({week:w.id, sets});
    });
  });
  return out.reverse();
}

/* Lighter sets before the working weight, rounded to 2.5 kg */
function warmupSets(kg) {
  const bar = imperial() ? 45 : 20, step = imperial() ? 5 : 2.5;   // already in the shown unit
  const r = x => Math.max(bar, Math.round(x / step) * step);
  return [[0.4, 8], [0.6, 5], [0.8, 3]].map(([p, reps]) => ({kg:r(kg * p), reps})).filter((s, i, a) => s.kg < kg && (i === 0 || s.kg > a[i-1].kg));
}

/* Plates for ONE side of the bar */
function platesPerSide(total, bar) {
  let rest = (total - bar) / 2;
  const out = [];
  for (const p of imperial() ? [45, 35, 25, 10, 5, 2.5] : [25, 20, 15, 10, 5, 2.5, 1.25]) while (rest >= p - 1e-9) { out.push(p); rest -= p; }
  return {plates:out, missing:Math.round(rest * 2 * 100) / 100};
}

function renderPlates() {
  const kg = parseFloat(document.getElementById('pl-kg').value), bar = parseFloat(document.getElementById('pl-bar').value);
  const out = document.getElementById('pl-out'), warm = document.getElementById('wu-out');
  warm.innerHTML = kg > (imperial() ? 45 : 20) && kg <= (imperial() ? 1100 : 500) ? warmupSets(kg).map(s => `<span class="m-tag" dir="ltr">${s.kg} ${wU()} × ${s.reps}</span>`).join('') : '';
  if (!out) return;
  if (!(kg >= bar) || kg > (imperial() ? 1100 : 500)) { out.innerHTML = ''; return; }
  const {plates, missing} = platesPerSide(kg, bar);
  out.innerHTML = (plates.length ? plates.map(p => `<span class="plate" style="--h:${28 + Math.min(imperial() ? p / 2.2 : p, 25) * 1.4}px">${p}</span>`).join('') : '<span class="m-tag">Empty bar</span>')
    + (missing ? `<span class="m-tag or" dir="ltr">−${missing} ${wU()}</span>` : '');
}

/* Extra block under the exercise details */
function renderExTools(ex) {
  const box = document.getElementById('m-tools');
  if (ex.t !== 'peso') { box.innerHTML = ''; return; }
  const hist = exHistory(ex.n);
  const best = Math.max(0, ...hist.flatMap(h => h.sets.map(s => DB.rm(s.kg, s.reps || 1))));
  const last = hist[0] ? wOut(Math.max(...hist[0].sets.map(s => s.kg))) : '';
  const barbell = /barbell/i.test(LIBRARY.find(e => e.n === ex.n)?.eq || ex.n);
  box.innerHTML = `
    <div class="tool-sec"><div class="tool-h">History</div>
      ${best ? `<div class="hist-row"><span>Best estimated 1RM</span><b dir="ltr">${Math.round(wOut(best))} ${wU()}</b></div>` : ''}
      ${hist.slice(0, 5).map(h => `<div class="hist-row"><span>${weekLabel(h.week)}</span><b dir="ltr">${h.sets.map(s => wOut(s.kg) + (s.reps ? '×' + s.reps : ' ' + wU())).join('  ')}</b></div>`).join('') || '<div class="hist-row"><span>Log a weight and it will show up here.</span></div>'}
    </div>
    <div class="tool-sec"><div class="tool-h">${barbell ? 'Warm-up and plates' : 'Warm-up sets'}</div>
      <div class="pl-inputs">
        <label><span>${unitText('Working weight (kg)')}</span><input class="set-inp" id="pl-kg" type="number" inputmode="decimal" min="0" max="${imperial() ? 1100 : 500}" step="${imperial() ? 5 : 2.5}" value="${last}" oninput="renderPlates()"></label>
        <label${barbell ? '' : ' hidden'}><span>${unitText('Bar (kg)')}</span><input class="set-inp" id="pl-bar" type="number" inputmode="decimal" min="0" max="${imperial() ? 110 : 50}" value="${imperial() ? 45 : 20}" oninput="renderPlates()"></label>
      </div>
      <div class="modal-tags" id="wu-out"></div>
      ${barbell ? '<div class="tool-sub">Plates on each side</div><div class="plates" id="pl-out"></div>' : ''}
    </div>`;
  renderPlates();
}

/* "2026-W52" → the Monday of that week, in the app language */
function weekLabel(id) {
  const [y, w] = id.split('-W').map(Number), jan4 = new Date(Date.UTC(y, 0, 4));
  const monday = new Date(jan4.getTime() + ((w - 1) * 7 - ((jan4.getUTCDay() || 7) - 1)) * 864e5);
  return monday.toLocaleDateString(DB.get('lang') || 'en', {day:'numeric', month:'short', timeZone:'UTC'});
}
