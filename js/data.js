/* ══════════════════════════════════════════════════════════════
   DATA LAYER — localStorage engine
══════════════════════════════════════════════════════════════ */
/* Calendar day in the user's own time zone (toISOString alone gives the UTC day) */
function dayKey(t = new Date()) { t = new Date(t); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }

const DB = {
  wkId() {
    const d = new Date(dayKey()), day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const y = d.getUTCFullYear(), j = new Date(Date.UTC(y, 0, 4));
    return `${y}-W${String(Math.ceil(((d - j) / 864e5 + (j.getUTCDay() || 7) - 1) / 7)).padStart(2,'0')}`;
  },
  today() { return dayKey(); },
  get(k)  { try { return JSON.parse(localStorage.getItem(k)); } catch(e) { return null; } },
  set(k,v){ localStorage.setItem(k, JSON.stringify(v)); },
  del(k)  { localStorage.removeItem(k); },

  /* Week data */
  iw(id)  { let w = this.get('wk_'+id); if (!w) { w = {id, ex:{}, nutr:{}, ts: Date.now(), dur:0}; this.set('wk_'+id, w); } return w; },
  gw(id)  { return this.get('wk_'+id); },
  sw(id,d){ this.set('wk_'+id, d); },

  /* Exercise logging */
  logEx(eid, data) {
    // Sanitize numeric fields: never store negative, NaN or absurd values
    const LIMITS = {weight:[0,1000], reps:[0,1000], time:[0,86400]};
    data = {...data};
    for (const k in LIMITS) if (k in data) {
      const v = Number(data[k]);
      if (!isFinite(v) || v < LIMITS[k][0]) data[k] = 0;
      else data[k] = Math.min(v, LIMITS[k][1]);
    }
    const id = this.wkId(), w = this.iw(id);
    w.ex[eid] = {...(w.ex[eid]||{}), ...data};
    this.sw(id, w);
  },
  chkEx(eid, v) {
    const id = this.wkId(), w = this.iw(id);
    if (!w.ex[eid]) w.ex[eid] = {};
    w.ex[eid].done = v; w.ex[eid].at = v ? Date.now() : null;
    this.sw(id, w);
  },
  dotEx(eid, i) {
    const id = this.wkId(), w = this.iw(id);
    if (!w.ex[eid]) w.ex[eid] = {};
    if (!w.ex[eid].s) w.ex[eid].s = {};
    w.ex[eid].s[i] = !w.ex[eid].s[i];
    this.sw(id, w);
    return w.ex[eid].s[i];
  },
  noteEx(eid, note) {
    const id = this.wkId(), w = this.iw(id);
    if (!w.ex[eid]) w.ex[eid] = {};
    w.ex[eid].note = note;
    this.sw(id, w);
  },
  rpeEx(eid, rpe) {
    const id = this.wkId(), w = this.iw(id);
    if (!w.ex[eid]) w.ex[eid] = {};
    w.ex[eid].rpe = rpe;
    this.sw(id, w);
  },
  gex(eid)       { const w = this.gw(this.wkId()); return (w && w.ex[eid]) || {}; },

  /* Nutrition */
  gday(k)  { k = k||this.today(); const w = this.iw(this.wkId()); return w.nutr[k] || {k:0, p:0, f:0, c:0, w:0, m:[]}; },
  sday(d,k){ k = k||this.today(); const id = this.wkId(), w = this.iw(id); w.nutr[k] = d; this.sw(id, w); },
  addM(kcal,prot,fat,carb,name) {
    const d = this.gday();
    d.k += kcal; d.p += prot; d.f += (fat||0); d.c += (carb||0);
    d.m.push({n:name||'Meal', k:kcal, p:prot, f:fat||0, c:carb||0,
      t: new Date().toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'})});
    this.sday(d); return d;
  },
  delM(i) {
    const d = this.gday(), m = d.m[i];
    if (!m) return d;
    d.k = Math.max(0, d.k - m.k); d.p = Math.max(0, d.p - m.p);
    d.f = Math.max(0, d.f - m.f); d.c = Math.max(0, d.c - m.c);
    d.m.splice(i, 1); this.sday(d); return d;
  },
  addW(l)  { const d = this.gday(); d.w = Math.round((d.w + l) * 100) / 100; this.sday(d); return d.w; },

  /* Body weight */
  logBW(kg){ const bw = this.get('bw_log') || {}; bw[this.today()] = kg; this.set('bw_log', bw); },
  getBW()  { return this.get('bw_log') || {}; },

  /* All weeks */
  allW() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('wk_')) try { out.push(JSON.parse(localStorage.getItem(k))); } catch(e) {}
    }
    return out.sort((a, b) => a.id.localeCompare(b.id));
  },

  /* Stats */
  adh(id)  {
    const w = this.gw(id); if (!w) return {d:0, t:0, p:0};
    const d = Object.values(w.ex).filter(e => e.done).length;
    const t = Object.values(R).reduce((n, day) => n + day.ex.length, 0); // planned for the week
    return {d, t, p: t ? Math.min(100, Math.round(d / t * 100)) : 0};
  },
  rm(kg,r) { kg = Number(kg); r = Number(r); if (!isFinite(kg) || kg <= 0) return 0; if (!r || r <= 1) return Math.round(kg); return Math.round(kg * (1 + r/30)); },
  goals()  { return this.get('goals') || {k:2100, p:165, w:3}; },
  profile(){ return this.get('profile') || {name:'USER', weight:75, height:175}; },
  apiKey() { return this.get('apiKey') || ''; },
  streak() {
    let s = 0, best = 0, cur = 0;
    const allDays = new Set();
    this.allW().forEach(w => { if (w.nutr) Object.keys(w.nutr).forEach(d => allDays.add(d)); });
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = dayKey(d - i*864e5);
      if (allDays.has(key) || this.gw(this.wkId())?.ex && Object.values(this.gw(this.wkId())?.ex||{}).some(e=>e.done && e.at && dayKey(e.at)===key)) {
        cur++;
        if (i === 0 || i < s + cur) s = cur;
      } else {
        best = Math.max(best, cur);
        if (i > 0) break;
        cur = 0;
      }
    }
    return {cur: s, best: Math.max(best, s)};
  },
  /* PR tracking */
  getPR(eid) { return this.get('pr_'+eid) || 0; },
  setPR(eid, val) { this.set('pr_'+eid, val); }
};

/* ══════════════════════════════════════════════════════════════
   ROUTINE DATA
══════════════════════════════════════════════════════════════ */
const CUES = {
  pi:   ["Shoulder blades back and down","Elbows at 45°, not flared","Lower slowly for 3 seconds","Full range down to the chest"],
  pm:   ["Flat back, core braced","Elbows slightly in front","Full lockout at the top","Breathe in on the way down"],
  cbb:  ["Elbows tucked to your sides","Fully rotate your palms up","Lower under control","No swinging"],
  sm:   ["Knees track over feet","Hips down to parallel","Keep a neutral spine","Drive through the floor"],
  pmr:  ["Hips back, not down","Back flat like a board","Lower until hamstrings stretch","Keep the weight close"],
  rb:   ["Chest to the bar, not your head","Elbows at 45°","Squeeze shoulder blades at the top","Control the descent"],
  ht:   ["Feet shoulder-width apart","Push through your heels","Fully extend the hips","Squeeze glutes at the top"],
};

const GIF_URLS = {
  'press-inclinado.gif':      'https://media.giphy.com/media/l0HlBO7eyXzSZkJri/giphy.gif',
  'press-militar.gif':        'https://media.giphy.com/media/3o7TKP9ln2Dr6ze6f6/giphy.gif',
  'sentadilla-maquina.gif':   'https://media.giphy.com/media/xT9IgG50Lg7rusKZMI/giphy.gif',
  'peso-muerto-rumano.gif':   'https://media.giphy.com/media/3o7TKwmnDgye5b7MaA/giphy.gif',
  'remo-barra.gif':           'https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif',
  'hip-thrust.gif':           'https://media.giphy.com/media/3o7TKtnuHOHHUjR38Y/giphy.gif',
  'plancha.gif':              'https://media.giphy.com/media/3o7TKF1fSIs1R19B8k/giphy.gif',
  'dominadas.gif':            'https://media.giphy.com/media/26gs78HRO8sOuhTkQ/giphy.gif',
};

const R = {
  LUNES:{n:"Upper body push + forearms + abs",c:"var(--lun)",kcal_est:320,ex:[
    {id:"pi",n:"Incline dumbbell press",s:3,r:10,t:"peso",g:"Chest",gif:"press-inclinado.gif",kcal:22,alt:"Floor press"},
    {id:"ap",n:"High cable fly",s:3,r:15,t:"peso",g:"Chest",gif:"aperturas-polea.gif",nota:"+ Drop set",kcal:18},
    {id:"jp",n:"Lat pulldown",s:4,r:10,t:"peso",g:"Back",gif:"jalon-pecho.gif",nota:"3s lowering",kcal:20},
    {id:"rpb",n:"Seated cable row",s:3,r:12,t:"peso",g:"Back",gif:"remo-polea-baja.gif",kcal:18},
    {id:"pm",n:"Dumbbell shoulder press",s:4,r:10,t:"peso",g:"Shoulders",gif:"press-militar.gif",kcal:20},
    {id:"el",n:"Lateral raise",s:4,r:20,t:"peso",g:"Shoulders",gif:"elevaciones-laterales.gif",kcal:12},
    {id:"cbb",n:"EZ-bar curl",s:3,r:12,t:"peso",g:"Biceps",gif:"curl-biceps-barra.gif",kcal:14},
    {id:"et",n:"Rope triceps pushdown",s:3,r:12,t:"peso",g:"Triceps",gif:"extension-triceps.gif",kcal:14},
    {id:"ff_l",n:"Push-ups to failure",s:3,r:null,t:"reps",g:"Finisher 🔥",gif:"flexiones.gif",nota:"to failure!",kcal:25},
    {id:"cm_l",n:"Wrist curl",s:3,r:20,t:"peso",g:"Forearms",gif:"curl-muneca.gif",kcal:8},
    {id:"cb_l",n:"Dead hang",s:3,r:null,t:"tiempo",g:"Forearms",gif:"colgarse-barra.gif",nota:"grip failure",kcal:10},
    {id:"lr_l",n:"Leg raises",s:3,r:12,t:"reps",g:"Abs",gif:"leg-raises.gif",kcal:10},
    {id:"fk_l",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abs",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_l",n:"Plank",s:3,r:40,t:"tiempo",g:"Abs",gif:"plancha.gif",nota:"sec",kcal:6},
    {id:"mc_l",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abs",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_l",n:"Weighted Russian twist",s:3,r:12,t:"peso",g:"Abs",gif:"russian-twists.gif",kcal:10}
  ]},
  MARTES:{n:"Legs (quads/hams) + core",c:"var(--mar)",kcal_est:450,ex:[
    {id:"sm",n:"Machine squat",s:4,r:10,t:"peso",g:"Legs",gif:"sentadilla-maquina.gif",kcal:35},
    {id:"pp",n:"Leg press",s:3,r:15,t:"peso",g:"Legs",gif:"prensa-piernas.gif",nota:"+ triple drop",kcal:30},
    {id:"sb",n:"Bulgarian split squat",s:3,r:12,t:"peso",g:"Legs",gif:"sentadilla-bulgara.gif",nota:"each leg",kcal:28},
    {id:"ec_q",n:"Leg extension",s:4,r:15,t:"peso",g:"Legs",gif:"extension-cuadriceps.gif",nota:"hold 2s at top",kcal:22},
    {id:"cfs",n:"Seated leg curl",s:4,r:15,t:"peso",g:"Legs",gif:"curl-femoral.gif",kcal:22},
    {id:"gp",n:"Standing calf raise",s:5,r:20,t:"peso",g:"Legs",gif:"gemelos-pie.gif",nota:"30s rest",kcal:18},
    {id:"pg_m",n:"Farmer's walk",s:3,r:60,t:"tiempo",g:"Forearms",gif:"paseo-granjero.gif",nota:"sec",kcal:20},
    {id:"cmi_m",n:"Reverse wrist curl",s:3,r:15,t:"peso",g:"Forearms",gif:"curl-muneca-inverso.gif",kcal:8},
    {id:"lr_m",n:"Leg raises",s:3,r:12,t:"reps",g:"Abs",gif:"leg-raises.gif",kcal:10},
    {id:"fk_m",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abs",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_m",n:"Plank",s:3,r:40,t:"tiempo",g:"Abs",gif:"plancha.gif",nota:"sec",kcal:6},
    {id:"mc_m",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abs",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_m",n:"Russian twists",s:3,r:12,t:"reps",g:"Abs",gif:"russian-twists.gif",kcal:10},
    {id:"bur_m",n:"Modified burpees",s:2,r:15,t:"reps",g:"Cardio",gif:"burpees.gif",nota:"no jump",kcal:30}
  ]},
  JUEVES:{n:"Upper body pull/push + forearms + abs",c:"var(--jue)",kcal_est:310,ex:[
    {id:"rb",n:"Barbell row",s:4,r:8,t:"peso",g:"Back",gif:"remo-barra.gif",nota:"heavy",kcal:24},
    {id:"dom",n:"Pull-ups / close pulldown",s:4,r:null,t:"reps",g:"Back",gif:"dominadas.gif",nota:"to failure",kcal:22},
    {id:"pull",n:"Cable pullover",s:3,r:15,t:"peso",g:"Back",gif:"pullover-polea.gif",kcal:18},
    {id:"crp",n:"Cable crossover",s:3,r:12,t:"peso",g:"Chest",gif:"cruces-polea.gif",kcal:16},
    {id:"fp",n:"Facepull",s:4,r:15,t:"peso",g:"Shoulders",gif:"facepull.gif",kcal:14},
    {id:"pa",n:"Arnold press",s:3,r:10,t:"peso",g:"Shoulders",gif:"press-arnold.gif",kcal:18},
    {id:"mar_j",n:"Hammer curl",s:3,r:12,t:"peso",g:"Biceps",gif:"curl-martillo.gif",kcal:14},
    {id:"pf",n:"Skull crusher",s:3,r:12,t:"peso",g:"Triceps",gif:"press-frances.gif",kcal:14},
    {id:"fon",n:"Parallel bar dips",s:3,r:null,t:"reps",g:"Triceps",gif:"fondos-paralelas.gif",nota:"to failure",kcal:20},
    {id:"cmw_j",n:"Wrist curl",s:3,r:20,t:"peso",g:"Forearms",gif:"curl-muneca.gif",kcal:8},
    {id:"pg_j",n:"Farmer's walk",s:3,r:60,t:"tiempo",g:"Forearms",gif:"paseo-granjero.gif",nota:"sec",kcal:20},
    {id:"lr_j",n:"Leg raises",s:3,r:12,t:"reps",g:"Abs",gif:"leg-raises.gif",kcal:10},
    {id:"fk_j",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abs",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_j",n:"Plank",s:3,r:40,t:"tiempo",g:"Abs",gif:"plancha.gif",nota:"sec",kcal:6},
    {id:"mc_j",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abs",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_j",n:"Russian twists",s:3,r:12,t:"reps",g:"Abs",gif:"russian-twists.gif",kcal:10}
  ]},
  VIERNES:{n:"Legs (hams/glutes) + forearms + abs",c:"var(--vie)",kcal_est:420,ex:[
    {id:"pmr",n:"Romanian deadlift",s:4,r:10,t:"peso",g:"Hamstrings",gif:"peso-muerto-rumano.gif",kcal:32},
    {id:"ht",n:"Hip Thrust",s:4,r:12,t:"peso",g:"Glutes",gif:"hip-thrust.gif",kcal:28},
    {id:"ppa",n:"High-foot leg press",s:3,r:15,t:"peso",g:"Hamstrings",gif:"prensa-pies-altos.gif",kcal:26},
    {id:"zan",n:"Walking lunges",s:3,r:20,t:"peso",g:"Legs",gif:"zancadas.gif",nota:"total steps",kcal:24},
    {id:"cft",n:"Lying leg curl",s:4,r:12,t:"peso",g:"Hamstrings",gif:"curl-femoral-tumbado.gif",nota:"+ drop set",kcal:20},
    {id:"gs",n:"Seated calf raise",s:4,r:20,t:"peso",g:"Legs",gif:"gemelos-sentado.gif",kcal:16},
    {id:"iso_v",n:"Wall sit",s:3,r:null,t:"tiempo",g:"Finisher 🔥",gif:"sentadilla-isometrica.gif",nota:"hold to failure",kcal:25},
    {id:"cb_v",n:"Dead hang",s:3,r:null,t:"tiempo",g:"Forearms",gif:"colgarse-barra.gif",nota:"to failure",kcal:10},
    {id:"cmi_v",n:"Reverse wrist curl",s:3,r:15,t:"peso",g:"Forearms",gif:"curl-muneca-inverso.gif",kcal:8},
    {id:"lr_v",n:"Leg raises",s:3,r:12,t:"reps",g:"Abs",gif:"leg-raises.gif",kcal:10},
    {id:"fk_v",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abs",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_v",n:"Plank",s:3,r:40,t:"tiempo",g:"Abs",gif:"plancha.gif",nota:"sec",kcal:6},
    {id:"mc_v",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abs",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_v",n:"Russian twists",s:3,r:12,t:"reps",g:"Abs",gif:"russian-twists.gif",kcal:10}
  ]},
  DOMINGO:{n:"Cardio + forearms + abs + sauna",c:"var(--dom)",kcal_est:280,ex:[
    {id:"cinta",n:"Treadmill",s:1,r:null,t:"tiempo",g:"Cardio 🏃",gif:"cinta.gif",nota:"30–45 min",kcal:200},
    {id:"cm_d",n:"Wrist curl",s:3,r:15,t:"peso",g:"Forearms",gif:"curl-muneca.gif",kcal:8},
    {id:"pg_d",n:"Farmer's walk",s:3,r:60,t:"tiempo",g:"Forearms",gif:"paseo-granjero.gif",nota:"sec",kcal:20},
    {id:"lr_d",n:"Leg raises",s:3,r:12,t:"reps",g:"Abs",gif:"leg-raises.gif",kcal:10},
    {id:"fk_d",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abs",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_d",n:"Plank",s:3,r:40,t:"tiempo",g:"Abs",gif:"plancha.gif",nota:"sec",kcal:6},
    {id:"mc_d",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abs",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_d",n:"Russian twists",s:3,r:12,t:"reps",g:"Abs",gif:"russian-twists.gif",kcal:10},
    {id:"sauna",n:"Sauna",s:1,r:null,t:"tiempo",g:"Sauna 🧖",gif:"",nota:"15–20 min",kcal:30}
  ]}
};

const GRP_EM = {
  Chest:'💪', Back:'🏋️', Shoulders:'🔼', Biceps:'💪', Triceps:'💥',
  Legs:'🦵', Hamstrings:'🔙', Glutes:'🍑', Forearms:'✊', Abs:'⚡',
  'Finisher 🔥':'🔥', 'Cardio 🏃':'🏃', 'Sauna 🧖':'🧖', Cardio:'🏃'
};

/* Food database (100g portions) */
const FOODS = [
  {n:'Grilled chicken breast',es:'Pechuga de pollo a la plancha',k:165,p:31,f:3.6,c:0},
  {n:'Cooked white rice',es:'Arroz blanco cocido',k:130,p:2.7,f:0.3,c:28},
  {n:'Cooked brown rice',es:'Arroz integral cocido',k:112,p:2.6,f:0.9,c:23},
  {n:'Whole egg',es:'Huevo entero',k:155,p:13,f:11,c:1.1},
  {n:'Egg white',es:'Clara de huevo',k:52,p:11,f:0.2,c:0.7},
  {n:'Canned tuna (in water)',es:'Atún en lata (al natural)',k:116,p:26,f:1,c:0},
  {n:'Grilled salmon',es:'Salmón a la plancha',k:208,p:20,f:13,c:0},
  {n:'Lean beef',es:'Ternera magra',k:250,p:26,f:15,c:0},
  {n:'Oats',es:'Avena',k:389,p:17,f:7,c:66},
  {n:'Banana',es:'Plátano',k:89,p:1.1,f:0.3,c:23},
  {n:'Apple',es:'Manzana',k:52,p:0.3,f:0.2,c:14},
  {n:'Cooked broccoli',es:'Brócoli cocido',k:35,p:2.4,f:0.4,c:7},
  {n:'Boiled potato',es:'Patata cocida',k:87,p:1.9,f:0.1,c:20},
  {n:'Cooked pasta',es:'Pasta cocida',k:131,p:5,f:1.1,c:25},
  {n:'Wholemeal bread',es:'Pan integral',k:247,p:13,f:4.2,c:41},
  {n:'Skim milk',es:'Leche desnatada',k:35,p:3.4,f:0.1,c:5},
  {n:'Greek yogurt 0%',es:'Yogur griego 0%',k:59,p:10,f:0.4,c:3.6},
  {n:'Cottage cheese',es:'Queso cottage',k:98,p:11,f:4.3,c:3.4},
  {n:'Whey protein shake',es:'Whey protein shake',k:120,p:24,f:1.5,c:3},
  {n:'Olive oil',es:'Aceite de oliva',k:884,p:0,f:100,c:0},
  {n:'Almonds',es:'Almendras',k:579,p:21,f:50,c:22},
  {n:'Peanut butter',es:'Mantequilla de cacahuete',k:588,p:25,f:50,c:20},
  {n:'Tomato',es:'Tomate',k:18,p:0.9,f:0.2,c:3.9},
  {n:'Lettuce',es:'Lechuga',k:15,p:1.4,f:0.2,c:2.9},
  {n:'Orange',es:'Naranja',k:47,p:0.9,f:0.1,c:12},
  {n:'Boiled sweet potato',es:'Batata cocida',k:86,p:1.6,f:0.1,c:20},
  {n:'Cooked lentils',es:'Lentejas cocidas',k:116,p:9,f:0.4,c:20},
  {n:'Cooked chickpeas',es:'Garbanzos cocidos',k:164,p:8.9,f:2.6,c:27},
  {n:'Wheat tortilla (80g)',es:'Tortilla de trigo (80g)',k:218,p:5.7,f:6,c:34},
  {n:'Margherita pizza (100g)',es:'Pizza margarita (100g)',k:266,p:11,f:10,c:33},
];

/* Achievements definitions */
const ACHS = [
  {id:'first_workout', em:'🏋️', n:'First day', desc:'Complete your first workout', cond: d => d.totalCompleted >= 1},
  {id:'week_warrior',  em:'⚡', n:'Warrior', desc:'5 exercises completed', cond: d => d.totalCompleted >= 5},
  {id:'month_legend',  em:'🔥', n:'Legend', desc:'20 exercises completed', cond: d => d.totalCompleted >= 20},
  {id:'streak_7',      em:'7️⃣', n:'7-day streak', desc:'7 days in a row', cond: d => d.streak >= 7},
  {id:'streak_30',     em:'💎', n:'Diamond', desc:'30 days in a row', cond: d => d.streak >= 30},
  {id:'protein_king',  em:'💪', n:'Protein king', desc:'Hit protein goal 5 days', cond: d => d.protDays >= 5},
  {id:'hydrated',      em:'💧', n:'Hydrated', desc:'Hit water goal 7 days', cond: d => d.waterDays >= 7},
  {id:'pr_hunter',     em:'🏆', n:'PR hunter', desc:'First personal record', cond: d => d.prs >= 1},
  {id:'volume_100',    em:'🚀', n:'Volume 100', desc:'Lift 100,000 kg in total', cond: d => d.totalVol >= 100000},
  {id:'perfect_week',  em:'⭐', n:'Perfect week', desc:'100% adherence for a week', cond: d => d.perfectWeeks >= 1},
];

