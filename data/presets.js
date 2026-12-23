/* Starting weeks for the demo accounts, so each person sees a different routine.
   Applied once, the first time that account logs in and has no saved data yet.
   It also writes made-up sample history, so progress and achievements have something to show.
   Keys refer to data/library.js. Contains no passwords. */
const PRESETS = {
  vuong: [
    ['Push A', 'bench pi spm el et ek0054'],
    ['Pull A', 'jp rb rpb fp cbb mar'],
    ['Legs A', 'squat pp pmr ec cft gp'],
    ['Push B', 'dbbench ek0031 pa ap ek0205 ohext'],
    ['Pull B', 'pullup dbrow ek0029 revpec dbcurl ek0211'],
    ['Legs B', 'hack sb ht ek0120 gs lr'],
    ['Easy day', 'bike pl'],
  ],
  marcus: [
    ['Upper A', 'ek0043 rb pm jp cbb et'],
    ['Lower A', 'squat pmr pp ek0120 gp crunch'],
    ['Cardio + core', 'cinta rower pl lr'],
    ['Upper B', 'dbbench machrow ohp cablelat mar pf'],
    ['Lower B', 'hack ek0138 ht ec gs rt'],
    ['Light cardio', 'ellip ek0291'],
    ['Rest day', ''],
  ],
  jesslyn: [
    ['Glutes', 'ht ek0134 kickback abductor bridge ek0111'],
    ['Upper body light', 'pm jp cablelat dbcurl ek0205 pl'],
    ['Legs', 'goblet pp pmr ec cfs gs'],
    ['Cardio + core', 'bike stairs crunch lr rt'],
    ['Glutes B', 'sb dbrdl ek0129 ek0157 ek0111 kickback'],
    ['Full body light', 'pushup rpb pa ek0291'],
    ['Walk', 'cinta'],
  ],
  mathias: [
    ['Push + core', 'pushup benchdip fon lr pl'],
    ['Pull + conditioning', 'ek0086 ek0188 mc burpee rt'],
    ['Back + glutes', 'ek0105 bridge ek0287 ek0113 cb'],
    ['Strength skills', 'pushup assist fon ek0291 pg'],
    ['Full body circuit', 'burpee goblet ek0137 mc pl'],
    ['Cardio', 'cinta rower'],
    ['Rest day', ''],
  ],
};

PRESETS.demo = PRESETS.vuong;   // the "Try the demo" button

function applyPreset(username) {
  const plan = PRESETS[String(username || '').toLowerCase()];
  if (!plan) return false;
  const routine = {}, names = {};
  WEEK.forEach((d, i) => {
    const [title, keys] = plan[i] || ['Rest day', ''];
    names[d] = title;
    routine[d] = keys.split(' ').filter(Boolean).map(k => libItem(k)).filter(Boolean).map(e => {
      const x = {id: `${e.key}_${d.slice(0, 3).toLowerCase()}_p`, n: e.n, s: e.s, r: e.r, t: e.t, g: e.g, kcal: e.kcal || 12};
      if (e.tip) x.nota = e.tip;
      return x;
    });
  });
  DB.set('routine', routine); DB.set('routine_names', names);
  seedHistory(username, routine);
  return true;
}

/* Sample history relative to today: the 6 days before today in a row,
   protein goal met 4 of 5 times and water goal 6 of 7, so some badges are one step away */
function seedHistory(username, routine) {
  const base = {demo:1, vuong:1, marcus:0.9, jesslyn:0.6, mathias:0.75}[String(username).toLowerCase()] || 0.8;
  const dayName = ['DOMINGO','LUNES','MARTES','MIERCOLES','JUEVES','VIERNES','SABADO'];
  const bw = {}, meta = {}, prs = {};
  for (let ago = 20; ago >= 1; ago--) {
    if (ago === 7 || ago === 12 || ago === 17) continue;          // days off
    const date = new Date(); date.setDate(date.getDate() - ago); date.setHours(18, 0, 0, 0);
    const id = DB.wkId(date), key = dayKey(date), w = DB.iw(id);
    (routine[dayName[date.getDay()]] || []).forEach((ex, n) => {
      const v = {done:true, at:date.getTime() + n * 6e5, s:{}};
      for (let i = 0; i < ex.s; i++) v.s[i] = true;
      if (ex.t === 'peso') {
        const start = /squat|deadlift|press|thrust/i.test(ex.n) ? 40 : /row|pulldown/i.test(ex.n) ? 35 : 12.5;
        const kg = Math.round((start + (20 - ago) * 0.35) * base / 2.5) * 2.5 || 2.5;
        v.w = Array(ex.s).fill(kg); v.rp = Array(ex.s).fill(ex.r); v.weight = kg; v.reps = ex.r;
        prs[ex.id] = Math.max(prs[ex.id] || 0, DB.rm(kg, ex.r));
      }
      w.ex[ex.id] = v; meta[ex.id] = ex;
    });
    const water = ago <= 6 ? 3 : 2, prot = ago <= 4 ? 170 : 130;
    w.nutr[key] = {k:2150 - ago * 7, p:prot, f:65, c:230, w:water, m:[]};
    DB.sw(id, w);
    if (ago % 3 === 0) bw[key] = Math.round((78 * base + 8 + ago * 0.08) * 10) / 10;
  }
  if (String(username).toLowerCase() === 'demo') seedToday();
  Object.entries(prs).forEach(([eid, rm]) => DB.setPR(eid, rm));
  DB.set('exmeta', meta); DB.set('bw_log', bw);
  DB.set('achievements', ['first_workout', 'week_warrior', 'month_legend', 'pr_hunter']);
}

/* The demo button also logs two meals and some water today, so Nutrition is not empty on the first visit */
function seedToday() {
  const m = [
    {n:'Oats with banana and skim milk', k:420, p:20, f:8, c:68, t:'08:30', type:'Breakfast'},
    {n:'Chicken and rice', k:620, p:52, f:12, c:72, t:'14:00', type:'Lunch'},
  ];
  const sum = key => m.reduce((s, x) => s + x[key], 0);
  DB.sday({k:sum('k'), p:sum('p'), f:sum('f'), c:sum('c'), w:1.5, m});
}
