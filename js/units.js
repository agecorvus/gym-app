/* ══════════════════════════════════════════════════════════════
   UNITS — kg/cm or lb/ft. Data is always stored in kg and cm;
   only what is shown and typed is converted
══════════════════════════════════════════════════════════════ */
const LB = 2.2046226;
/* Countries that weigh in pounds; everyone can still change it in Settings */
const POUND_COUNTRIES = /-(US|LR|MM)$/i;
function imperial() {
  const chosen = localStorage.getItem('gymapp_units');
  return chosen ? chosen === 'imperial' : POUND_COUNTRIES.test(navigator.language || '');
}
const wU = () => imperial() ? 'lb' : 'kg';
/* kg → number to show */
function wOut(kg) {
  const n = Number(kg);
  if (!n) return '';
  return imperial() ? Math.round(n * LB * 10) / 10 : Math.round(n * 100) / 100;
}
/* typed number → kg */
function wIn(v) { const n = Number(v); return imperial() ? Math.round(n / LB * 1000) / 1000 : n; }
function cmToFtIn(cm) { const t = Math.round(cm / 2.54); return [Math.floor(t / 12), t % 12]; }
function ftInToCm(ft, inch) { return Math.round((Number(ft) * 12 + Number(inch || 0)) * 2.54 * 10) / 10; }

/* A translated label with its unit swapped, so it works in every language */
function unitText(source) {
  const s = (typeof DICT !== 'undefined' && DICT && DICT[source]) || source;
  return imperial() ? s.replace('100,000', '220,000').replace('100.000', '220.000').replace(/kg|кг|公斤|كجم/i, 'lb') : s;
}

function applyUnitLabels() {
  const set = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  set('lbl-vol', unitText('Volume kg'));
  set('lbl-weight', unitText('Weight (kg)'));
  set('lbl-height', imperial() ? ((typeof DICT !== 'undefined' && DICT && DICT['Height (ft, in)']) || 'Height (ft, in)') : unitText('Height (cm)'));
  const bw = document.getElementById('bw-inp');
  if (bw) { bw.placeholder = unitText("Today's weight (kg)"); bw.min = imperial() ? 66 : 30; bw.max = imperial() ? 660 : 300; }
  const h = document.getElementById('s-height'), ft = document.getElementById('s-ftin');
  if (h) h.hidden = imperial();
  if (ft) ft.hidden = !imperial();
  ['metric', 'imperial'].forEach(u => {
    const b = document.getElementById('un-' + u);
    if (b) b.className = 'btn btn-sm ' + ((u === 'imperial') === imperial() ? 'btn-primary' : 'btn-ghost');
  });
}

function setUnits(u) {
  if ((u === 'imperial') === imperial()) return;
  closeSettings();                       // keep what was typed, read in the old unit
  localStorage.setItem('gymapp_units', u);
  quietReload();
}

/* Labels that are in the page from the start */
document.addEventListener('DOMContentLoaded', applyUnitLabels);
