/* ══════════════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════════════ */
let _tt;
function toast(msg, type = '') {
  msg = String(msg).replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim();
  const el = document.getElementById('toast');
  el.textContent = msg; el.className = 'toast on ' + type;
  clearTimeout(_tt); _tt = setTimeout(() => el.className = 'toast', 2600);
}

function findEx(eid) {
  for (const d of Object.values(R)) { const e = d.ex.find(x => x.id === eid); if (e) return e; }
  return (DB.get('exmeta') || {})[eid] || null;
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
function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.dataset.theme !== 'light';
  html.dataset.theme = isDark ? 'light' : 'dark';
  DB.set('theme', isDark ? 'light' : 'dark');
}


