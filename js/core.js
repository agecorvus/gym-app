/* ══════════════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════════════ */
let _tt;
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = 'toast on ' + type;
  clearTimeout(_tt); _tt = setTimeout(() => el.className = 'toast', 2600);
}

function findEx(eid) {
  for (const d of Object.values(R)) { const e = d.ex.find(x => x.id === eid); if (e) return e; }
  return null;
}

function fmtTime(s) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
}

/* ══════════════════════════════════════════════════════════════
   NAVIGATION
══════════════════════════════════════════════════════════════ */
/* Read a number from an input, clamped to [min,max]; returns null if empty/invalid */
function readNum(id, min, max) {
  const el = document.getElementById(id);
  const v = parseFloat(el && el.value);
  if (!isFinite(v)) return null;
  return Math.min(max, Math.max(min, v));
}

function goPage(pg) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('on'));
  document.querySelectorAll('.nb').forEach(b => b.classList.remove('on'));
  document.getElementById('pg-' + pg).classList.add('on');
  document.querySelector(`.nb[data-p="${pg}"]`).classList.add('on');
  if (pg === 'nutr') refreshNutr();
  if (pg === 'prog') refreshProg();
}
document.querySelectorAll('.nb').forEach(b => b.addEventListener('click', () => goPage(b.dataset.p)));

/* ══════════════════════════════════════════════════════════════
   THEME
══════════════════════════════════════════════════════════════ */
const COLOR_VARS = {
  lime:   ['#d4ff3c', '#b8e020'],
  cyan:   ['#00e5ff', '#00b8cc'],
  orange: ['#ff6b2b', '#e05020'],
  purple: ['#b060ff', '#8840dd'],
  pink:   ['#ff2d9a', '#dd1880'],
  green:  ['#44ff88', '#22dd66'],
};

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.dataset.theme !== 'light';
  html.dataset.theme = isDark ? 'light' : 'dark';
  document.getElementById('theme-btn').textContent = isDark ? '🌙' : '☀️';
  DB.set('theme', isDark ? 'light' : 'dark');
}

function setColor(name, chip) {
  document.querySelectorAll('.color-chip').forEach(c => c.classList.remove('on'));
  chip.classList.add('on');
  const [c1, c2] = COLOR_VARS[name] || COLOR_VARS.lime;
  document.documentElement.style.setProperty('--lime', c1);
  document.documentElement.style.setProperty('--lime2', c2);
  document.documentElement.style.setProperty('--ac', c1);
  document.documentElement.style.setProperty('--lime3', `color-mix(in srgb,${c1} 10%, transparent)`);
  DB.set('colorTheme', name);
  toast('🎨 Tema actualizado', 'l');
}

