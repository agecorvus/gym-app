/* ══════════════════════════════════════════════════════════════
   ACCOUNTS — log in / sign up, cloud sync through the Worker (D1)
   The app still works without an account (data stays on the device).
══════════════════════════════════════════════════════════════ */
const ACCT_LOCAL = ['gymapp_token', 'gymapp_user', 'acct-seen', 'gymapp_cid', 'gymapp_synced', 'gymapp_demo', 'gymapp_units', 'apiKey', 'lang', 'langCustom', 'langPartial'];  // never synced: the language belongs to each device
let acctMode = 'login', acctTimer = null, acctBusy = false;

function acctToken() { return localStorage.getItem('gymapp_token'); }
function acctUser() { return localStorage.getItem('gymapp_user'); }
function acctSyncKeys() {
  const out = [];
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && !ACCT_LOCAL.includes(k)) out.push(k); }
  return out;
}
async function acctApi(path, opts = {}) {
  const t = acctToken();
  const r = await fetch(path, { ...opts, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}), ...(opts.headers || {}) } });
  let b = {}; try { b = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error(b.error || 'Something went wrong'); e.status = r.status; throw e; }
  return b;
}

function acctPush() {
  if (!acctToken()) return Promise.resolve();
  const data = {};
  acctSyncKeys().forEach(k => { try { data[k] = JSON.parse(localStorage.getItem(k)); } catch (e) { data[k] = localStorage.getItem(k); } });
  return acctApi('/api/sync', { method: 'PUT', body: JSON.stringify({ data }), keepalive: true }).then(r => acctStamp(r.updated)).catch(e => { if (e.status === 401) acctForget(); });
}
function acctStamp(t) { if (t) localStorage.setItem('gymapp_synced', String(t)); }
function acctApply(cloud) {
  acctSyncKeys().forEach(k => localStorage.removeItem(k));
  Object.entries(cloud.data).forEach(([k, v]) => ACCT_LOCAL.includes(k) || localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)));
  localStorage.setItem('acct-seen', '1');
  acctStamp(cloud.updated);
}
/* If another device saved something newer, load it here */
async function acctPull() {
  if (!acctToken()) return;
  try {
    const cloud = await acctApi('/api/sync');
    if (!cloud.data || cloud.updated <= Number(localStorage.getItem('gymapp_synced') || 0)) return;
    acctApply(cloud); quietReload();
  } catch (e) { if (e.status === 401) acctForget(); }
}
function acctSchedulePush() { if (!acctToken()) return; clearTimeout(acctTimer); acctTimer = setTimeout(() => { acctTimer = null; acctPush(); }, 2000); }
function acctForget() { localStorage.removeItem('gymapp_token'); localStorage.removeItem('gymapp_user'); localStorage.removeItem('gymapp_synced'); acctRender(); }

/* Every save through the data layer also schedules a cloud save */
(function () {
  const set = DB.set.bind(DB), del = DB.del.bind(DB);
  DB.set = (k, v) => { set(k, v); acctSchedulePush(); };
  DB.del = k => { del(k); acctSchedulePush(); };
})();
document.addEventListener('visibilitychange', () => {
  if (!acctToken()) return;
  if (!document.hidden) { acctPull(); return; }
  if (acctTimer) { clearTimeout(acctTimer); acctTimer = null; acctPush(); }   // only unsaved changes: a stale tab must not overwrite
});

/* Demo: sample week and history on this device only, no account. Offered only when there is nothing to overwrite */
function hasOwnData() {
  if (DB.get('routine')) return true;
  return acctSyncKeys().some(k => { if (!k.startsWith('wk_')) return false; const w = DB.get(k) || {};
    return Object.keys(w.ex || {}).length || Object.keys(w.nutr || {}).length; });
}
function startDemo() {
  if (hasOwnData() || !applyPreset('demo')) return;
  localStorage.setItem('gymapp_demo', '1');
  localStorage.setItem('acct-seen', '1');
  quietReload();
}
/* Leaving the demo removes the sample data, so it never ends up in a real account */
function clearDemo() {
  if (!localStorage.getItem('gymapp_demo')) return;
  acctSyncKeys().forEach(k => localStorage.removeItem(k));
  localStorage.removeItem('gymapp_demo');
}
function leaveDemo() { clearDemo(); localStorage.removeItem('acct-seen'); quietReload(); }

function openAuth(mode) {
  acctMode = mode || 'login';
  document.getElementById('auth-bg').classList.add('on');
  document.getElementById('auth-demo').hidden = hasOwnData();
  acctFormRender();
}
function closeAuth() {
  document.getElementById('auth-bg').classList.remove('on');
  localStorage.setItem('acct-seen', '1');
  if (!DB.get('tour-seen') && typeof offerTour === 'function') setTimeout(offerTour, 300);
}
function acctFormRender() {
  const login = acctMode === 'login';
  document.getElementById('auth-ttl').textContent = login ? 'Log in' : 'Sign up';
  document.getElementById('auth-go').textContent = login ? 'Log in' : 'Create account';
  document.getElementById('auth-pass').autocomplete = login ? 'current-password' : 'new-password';
  document.getElementById('auth-switch').innerHTML = login
    ? 'No account yet? <button type="button" onclick="openAuth(\'signup\')">Sign up</button>'
    : 'Already have an account? <button type="button" onclick="openAuth(\'login\')">Log in</button>';
  document.getElementById('auth-err').textContent = '';
}
async function submitAuth(ev) {
  ev.preventDefault();
  if (acctBusy) return;
  const user = document.getElementById('auth-user').value.trim(), pass = document.getElementById('auth-pass').value;
  const err = document.getElementById('auth-err'), btn = document.getElementById('auth-go');
  acctBusy = true; btn.disabled = true; err.textContent = '';
  const wasDemo = !!localStorage.getItem('gymapp_demo');
  try {
    const r = await acctApi('/api/' + (acctMode === 'login' ? 'login' : 'register'), { method: 'POST', body: JSON.stringify({ username: user, password: pass }) });
    localStorage.setItem('gymapp_token', r.token); localStorage.setItem('gymapp_user', r.username);
    document.getElementById('auth-pass').value = '';
    clearDemo();
    const cloud = await acctApi('/api/sync');
    if (cloud.data && Object.keys(cloud.data).length) {
      // This account already has saved data: it replaces what is on the device
      acctApply(cloud);
      quietReload();
      return;
    }
    if (acctMode === 'login' && applyPreset(r.username)) { await acctPush(); quietReload(); return; }   // demo account: its own starting week
    await acctPush();   // new account: upload what is on this device
    const fresh = acctMode === 'signup';
    if (wasDemo) { quietReload(); return; }   // the screen still shows sample data
    closeAuth(); acctRender(); toast('✅ Signed in as ' + r.username, 'l');
    if (fresh) askStart();
  } catch (e) {
    err.textContent = e.message || 'Could not connect. Check your internet.';
  } finally { acctBusy = false; btn.disabled = false; }
}
async function acctLogout() {
  if (!confirm('Log out? Your data stays saved in your account and this device will be cleared.')) return;
  clearTimeout(acctTimer);
  await acctPush();
  try { await acctApi('/api/logout', { method: 'POST' }); } catch (e) {}
  acctSyncKeys().forEach(k => localStorage.removeItem(k));
  acctForget();
  quietReload();
}
function acctRender() {
  const el = document.getElementById('acct-box'); if (!el) return;
  const u = acctUser();
  el.innerHTML = u
    ? `<div class="acct-row"><div><div class="acct-name">${u.replace(/[<>&"]/g, '')}</div><div class="sf-hint" style="margin:0">Saved to your account</div></div><button class="btn btn-ghost btn-sm" onclick="acctLogout()">Log out</button></div>`
    : localStorage.getItem('gymapp_demo')
    ? `<div class="acct-row"><div class="sf-hint" style="margin:0">Demo with sample data.</div><button class="btn btn-primary btn-sm" onclick="leaveDemo()">Exit demo</button></div>`
    : `<div class="acct-row"><div class="sf-hint" style="margin:0">Not signed in. Your data stays on this device.</div><button class="btn btn-primary btn-sm" onclick="closeSettings();openAuth('login')">Log in</button></div>`;
}
window.addEventListener('load', () => {
  acctRender();
  if (acctToken()) acctPull();
  else if (!localStorage.getItem('acct-seen')) openAuth('login');
});

/* about.html links here as gym.html?demo: start the demo unless this device already has its own data */
if (location.search === '?demo') addEventListener('load', () => startDemo());
