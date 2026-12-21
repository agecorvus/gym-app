/* ══════════════════════════════════════════════════════════════
   DATA LAYER — localStorage engine
══════════════════════════════════════════════════════════════ */
const DB = {
  wkId() {
    const d = new Date(), day = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - day);
    const y = d.getUTCFullYear(), j = new Date(Date.UTC(y, 0, 4));
    return `${y}-W${String(Math.ceil(((d - j) / 864e5 + (j.getUTCDay() || 7) - 1) / 7)).padStart(2,'0')}`;
  },
  today() { return new Date().toISOString().split('T')[0]; },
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
    d.m.push({n:name||'Comida', k:kcal, p:prot, f:fat||0, c:carb||0,
      t: new Date().toLocaleTimeString('es', {hour:'2-digit', minute:'2-digit'})});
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
  adh(id)  { const w = this.gw(id); if (!w) return {d:0, t:0, p:0}; const ex = Object.values(w.ex), d = ex.filter(e=>e.done).length; return {d, t:ex.length, p: ex.length ? Math.round(d/ex.length*100) : 0}; },
  rm(kg,r) { kg = Number(kg); r = Number(r); if (!isFinite(kg) || kg <= 0) return 0; if (!r || r <= 1) return Math.round(kg); return Math.round(kg * (1 + r/30)); },
  goals()  { return this.get('goals') || {k:2100, p:165, w:3}; },
  profile(){ return this.get('profile') || {name:'USUARIO', weight:75, height:175}; },
  apiKey() { return this.get('apiKey') || ''; },
  streak() {
    let s = 0, best = 0, cur = 0;
    const allDays = new Set();
    this.allW().forEach(w => { if (w.nutr) Object.keys(w.nutr).forEach(d => allDays.add(d)); });
    const d = new Date();
    for (let i = 0; i < 365; i++) {
      const key = new Date(d - i*864e5).toISOString().split('T')[0];
      if (allDays.has(key) || this.gw(this.wkId())?.ex && Object.values(this.gw(this.wkId())?.ex||{}).some(e=>e.done && e.at && new Date(e.at).toISOString().split('T')[0]===key)) {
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
  pi:   ["Escápulas retraídas y deprimidas","Codos a 45°, no abiertos","Baja lento 3 segundos","Rango completo hasta pecho"],
  pm:   ["Espalda recta, core activado","Codos delante del cuerpo","Lockout completo arriba","Respira al bajar"],
  cbb:  ["Codos pegados al cuerpo","Supinación completa arriba","Baja controlado","No uses el impulso"],
  sm:   ["Rodillas en línea con pies","Cadera paralela al suelo","Espalda neutra siempre","Empuja el suelo"],
  pmr:  ["Caderas hacia atrás, no abajo","Espalda recta como tabla","Baja hasta sentir isquios","Peso cerca del cuerpo"],
  rb:   ["Pecho a la barra, no cabeza","Codos a 45°","Aprieta escápulas arriba","Control en la bajada"],
  ht:   ["Pies a ancho de hombros","Empuja con talones","Extensión de cadera completa","Aprieta glúteo arriba"],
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
  LUNES:{n:"Torso Empuje + Antebrazo + Abdomen",c:"var(--lun)",kcal_est:320,ex:[
    {id:"pi",n:"Press inclinado mancuernas",s:3,r:10,t:"peso",g:"Pecho",gif:"press-inclinado.gif",kcal:22,alt:"Press en suelo"},
    {id:"ap",n:"Aperturas en polea alta",s:3,r:15,t:"peso",g:"Pecho",gif:"aperturas-polea.gif",nota:"+ Drop set",kcal:18},
    {id:"jp",n:"Jalón al pecho",s:4,r:10,t:"peso",g:"Espalda",gif:"jalon-pecho.gif",nota:"baja lento 3s",kcal:20},
    {id:"rpb",n:"Remo polea baja",s:3,r:12,t:"peso",g:"Espalda",gif:"remo-polea-baja.gif",kcal:18},
    {id:"pm",n:"Press militar mancuernas",s:4,r:10,t:"peso",g:"Hombro",gif:"press-militar.gif",kcal:20},
    {id:"el",n:"Elevaciones laterales",s:4,r:20,t:"peso",g:"Hombro",gif:"elevaciones-laterales.gif",kcal:12},
    {id:"cbb",n:"Curl bíceps barra Z",s:3,r:12,t:"peso",g:"Bíceps",gif:"curl-biceps-barra.gif",kcal:14},
    {id:"et",n:"Extensión tríceps cuerda",s:3,r:12,t:"peso",g:"Tríceps",gif:"extension-triceps.gif",kcal:14},
    {id:"ff_l",n:"Flexiones al fallo",s:3,r:null,t:"reps",g:"Castigo 🔥",gif:"flexiones.gif",nota:"¡al fallo!",kcal:25},
    {id:"cm_l",n:"Curl de muñeca",s:3,r:20,t:"peso",g:"Antebrazo",gif:"curl-muneca.gif",kcal:8},
    {id:"cb_l",n:"Colgarse de barra",s:3,r:null,t:"tiempo",g:"Antebrazo",gif:"colgarse-barra.gif",nota:"fallo agarre",kcal:10},
    {id:"lr_l",n:"Leg raises",s:3,r:12,t:"reps",g:"Abdomen",gif:"leg-raises.gif",kcal:10},
    {id:"fk_l",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abdomen",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_l",n:"Plancha",s:3,r:40,t:"tiempo",g:"Abdomen",gif:"plancha.gif",nota:"seg",kcal:6},
    {id:"mc_l",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abdomen",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_l",n:"Russian twists con peso",s:3,r:12,t:"peso",g:"Abdomen",gif:"russian-twists.gif",kcal:10}
  ]},
  MARTES:{n:"Pierna Cuádriceps/Isquios + Core",c:"var(--mar)",kcal_est:450,ex:[
    {id:"sm",n:"Sentadilla máquina",s:4,r:10,t:"peso",g:"Pierna",gif:"sentadilla-maquina.gif",kcal:35},
    {id:"pp",n:"Prensa piernas",s:3,r:15,t:"peso",g:"Pierna",gif:"prensa-piernas.gif",nota:"+ triple drop",kcal:30},
    {id:"sb",n:"Sentadilla búlgara",s:3,r:12,t:"peso",g:"Pierna",gif:"sentadilla-bulgara.gif",nota:"c/pierna",kcal:28},
    {id:"ec_q",n:"Extensión cuadríceps",s:4,r:15,t:"peso",g:"Pierna",gif:"extension-cuadriceps.gif",nota:"aguanta 2s arriba",kcal:22},
    {id:"cfs",n:"Curl femoral sentado",s:4,r:15,t:"peso",g:"Pierna",gif:"curl-femoral.gif",kcal:22},
    {id:"gp",n:"Gemelos de pie",s:5,r:20,t:"peso",g:"Pierna",gif:"gemelos-pie.gif",nota:"descanso 30s",kcal:18},
    {id:"pg_m",n:"Paseo del granjero",s:3,r:60,t:"tiempo",g:"Antebrazo",gif:"paseo-granjero.gif",nota:"seg",kcal:20},
    {id:"cmi_m",n:"Curl muñeca inverso",s:3,r:15,t:"peso",g:"Antebrazo",gif:"curl-muneca-inverso.gif",kcal:8},
    {id:"lr_m",n:"Leg raises",s:3,r:12,t:"reps",g:"Abdomen",gif:"leg-raises.gif",kcal:10},
    {id:"fk_m",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abdomen",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_m",n:"Plancha",s:3,r:40,t:"tiempo",g:"Abdomen",gif:"plancha.gif",nota:"seg",kcal:6},
    {id:"mc_m",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abdomen",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_m",n:"Russian twists",s:3,r:12,t:"reps",g:"Abdomen",gif:"russian-twists.gif",kcal:10},
    {id:"bur_m",n:"Burpees adaptados",s:2,r:15,t:"reps",g:"Cardio",gif:"burpees.gif",nota:"sin salto",kcal:30}
  ]},
  JUEVES:{n:"Torso Tirón/Empuje + Antebrazo + Abdomen",c:"var(--jue)",kcal_est:310,ex:[
    {id:"rb",n:"Remo con barra",s:4,r:8,t:"peso",g:"Espalda",gif:"remo-barra.gif",nota:"pesado",kcal:24},
    {id:"dom",n:"Dominadas / Jalón estrecho",s:4,r:null,t:"reps",g:"Espalda",gif:"dominadas.gif",nota:"al fallo",kcal:22},
    {id:"pull",n:"Pullover polea alta",s:3,r:15,t:"peso",g:"Espalda",gif:"pullover-polea.gif",kcal:18},
    {id:"crp",n:"Cruces polea pecho",s:3,r:12,t:"peso",g:"Pecho",gif:"cruces-polea.gif",kcal:16},
    {id:"fp",n:"Facepull",s:4,r:15,t:"peso",g:"Hombro",gif:"facepull.gif",kcal:14},
    {id:"pa",n:"Press Arnold",s:3,r:10,t:"peso",g:"Hombro",gif:"press-arnold.gif",kcal:18},
    {id:"mar_j",n:"Curl martillo",s:3,r:12,t:"peso",g:"Bíceps",gif:"curl-martillo.gif",kcal:14},
    {id:"pf",n:"Press francés",s:3,r:12,t:"peso",g:"Tríceps",gif:"press-frances.gif",kcal:14},
    {id:"fon",n:"Fondos en paralelas",s:3,r:null,t:"reps",g:"Tríceps",gif:"fondos-paralelas.gif",nota:"al fallo",kcal:20},
    {id:"cmw_j",n:"Curl de muñeca",s:3,r:20,t:"peso",g:"Antebrazo",gif:"curl-muneca.gif",kcal:8},
    {id:"pg_j",n:"Paseo del granjero",s:3,r:60,t:"tiempo",g:"Antebrazo",gif:"paseo-granjero.gif",nota:"seg",kcal:20},
    {id:"lr_j",n:"Leg raises",s:3,r:12,t:"reps",g:"Abdomen",gif:"leg-raises.gif",kcal:10},
    {id:"fk_j",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abdomen",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_j",n:"Plancha",s:3,r:40,t:"tiempo",g:"Abdomen",gif:"plancha.gif",nota:"seg",kcal:6},
    {id:"mc_j",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abdomen",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_j",n:"Russian twists",s:3,r:12,t:"reps",g:"Abdomen",gif:"russian-twists.gif",kcal:10}
  ]},
  VIERNES:{n:"Pierna Isquios/Glúteo + Antebrazo + Abdomen",c:"var(--vie)",kcal_est:420,ex:[
    {id:"pmr",n:"Peso muerto rumano",s:4,r:10,t:"peso",g:"Isquios",gif:"peso-muerto-rumano.gif",kcal:32},
    {id:"ht",n:"Hip Thrust",s:4,r:12,t:"peso",g:"Glúteo",gif:"hip-thrust.gif",kcal:28},
    {id:"ppa",n:"Prensa pies altos (isquios)",s:3,r:15,t:"peso",g:"Isquios",gif:"prensa-pies-altos.gif",kcal:26},
    {id:"zan",n:"Zancadas caminando",s:3,r:20,t:"peso",g:"Pierna",gif:"zancadas.gif",nota:"pasos totales",kcal:24},
    {id:"cft",n:"Curl femoral tumbado",s:4,r:12,t:"peso",g:"Isquios",gif:"curl-femoral-tumbado.gif",nota:"+ drop set",kcal:20},
    {id:"gs",n:"Gemelos sentado",s:4,r:20,t:"peso",g:"Pierna",gif:"gemelos-sentado.gif",kcal:16},
    {id:"iso_v",n:"Sentadilla isométrica",s:3,r:null,t:"tiempo",g:"Castigo 🔥",gif:"sentadilla-isometrica.gif",nota:"fallo tiempo",kcal:25},
    {id:"cb_v",n:"Colgarse de barra",s:3,r:null,t:"tiempo",g:"Antebrazo",gif:"colgarse-barra.gif",nota:"al fallo",kcal:10},
    {id:"cmi_v",n:"Curl muñeca inverso",s:3,r:15,t:"peso",g:"Antebrazo",gif:"curl-muneca-inverso.gif",kcal:8},
    {id:"lr_v",n:"Leg raises",s:3,r:12,t:"reps",g:"Abdomen",gif:"leg-raises.gif",kcal:10},
    {id:"fk_v",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abdomen",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_v",n:"Plancha",s:3,r:40,t:"tiempo",g:"Abdomen",gif:"plancha.gif",nota:"seg",kcal:6},
    {id:"mc_v",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abdomen",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_v",n:"Russian twists",s:3,r:12,t:"reps",g:"Abdomen",gif:"russian-twists.gif",kcal:10}
  ]},
  DOMINGO:{n:"Cardio + Antebrazo + Abdomen + Sauna",c:"var(--dom)",kcal_est:280,ex:[
    {id:"cinta",n:"Cinta de correr",s:1,r:null,t:"tiempo",g:"Cardio 🏃",gif:"cinta.gif",nota:"30–45 min",kcal:200},
    {id:"cm_d",n:"Curl de muñeca",s:3,r:15,t:"peso",g:"Antebrazo",gif:"curl-muneca.gif",kcal:8},
    {id:"pg_d",n:"Paseo del granjero",s:3,r:60,t:"tiempo",g:"Antebrazo",gif:"paseo-granjero.gif",nota:"seg",kcal:20},
    {id:"lr_d",n:"Leg raises",s:3,r:12,t:"reps",g:"Abdomen",gif:"leg-raises.gif",kcal:10},
    {id:"fk_d",n:"Flutter kicks",s:3,r:20,t:"reps",g:"Abdomen",gif:"flutter-kicks.gif",kcal:8},
    {id:"pl_d",n:"Plancha",s:3,r:40,t:"tiempo",g:"Abdomen",gif:"plancha.gif",nota:"seg",kcal:6},
    {id:"mc_d",n:"Mountain climbers",s:3,r:14,t:"reps",g:"Abdomen",gif:"mountain-climbers.gif",kcal:12},
    {id:"rt_d",n:"Russian twists",s:3,r:12,t:"reps",g:"Abdomen",gif:"russian-twists.gif",kcal:10},
    {id:"sauna",n:"Sauna",s:1,r:null,t:"tiempo",g:"Sauna 🧖",gif:"",nota:"15–20 min",kcal:30}
  ]}
};

const GRP_EM = {
  Pecho:'💪', Espalda:'🏋️', Hombro:'🔼', Bíceps:'💪', Tríceps:'💥',
  Pierna:'🦵', Isquios:'🔙', Glúteo:'🍑', Antebrazo:'✊', Abdomen:'⚡',
  'Castigo 🔥':'🔥', 'Cardio 🏃':'🏃', 'Sauna 🧖':'🧖', Cardio:'🏃'
};

/* Food database (100g portions) */
const FOODS = [
  {n:'Pechuga de pollo a la plancha',k:165,p:31,f:3.6,c:0},
  {n:'Arroz blanco cocido',k:130,p:2.7,f:0.3,c:28},
  {n:'Arroz integral cocido',k:112,p:2.6,f:0.9,c:23},
  {n:'Huevo entero',k:155,p:13,f:11,c:1.1},
  {n:'Clara de huevo',k:52,p:11,f:0.2,c:0.7},
  {n:'Atún en lata (al natural)',k:116,p:26,f:1,c:0},
  {n:'Salmón a la plancha',k:208,p:20,f:13,c:0},
  {n:'Ternera magra',k:250,p:26,f:15,c:0},
  {n:'Avena',k:389,p:17,f:7,c:66},
  {n:'Plátano',k:89,p:1.1,f:0.3,c:23},
  {n:'Manzana',k:52,p:0.3,f:0.2,c:14},
  {n:'Brócoli cocido',k:35,p:2.4,f:0.4,c:7},
  {n:'Patata cocida',k:87,p:1.9,f:0.1,c:20},
  {n:'Pasta cocida',k:131,p:5,f:1.1,c:25},
  {n:'Pan integral',k:247,p:13,f:4.2,c:41},
  {n:'Leche desnatada',k:35,p:3.4,f:0.1,c:5},
  {n:'Yogur griego 0%',k:59,p:10,f:0.4,c:3.6},
  {n:'Queso cottage',k:98,p:11,f:4.3,c:3.4},
  {n:'Whey protein shake',k:120,p:24,f:1.5,c:3},
  {n:'Aceite de oliva',k:884,p:0,f:100,c:0},
  {n:'Almendras',k:579,p:21,f:50,c:22},
  {n:'Mantequilla de cacahuete',k:588,p:25,f:50,c:20},
  {n:'Tomate',k:18,p:0.9,f:0.2,c:3.9},
  {n:'Lechuga',k:15,p:1.4,f:0.2,c:2.9},
  {n:'Naranja',k:47,p:0.9,f:0.1,c:12},
  {n:'Batata cocida',k:86,p:1.6,f:0.1,c:20},
  {n:'Lentejas cocidas',k:116,p:9,f:0.4,c:20},
  {n:'Garbanzos cocidos',k:164,p:8.9,f:2.6,c:27},
  {n:'Tortilla de trigo (80g)',k:218,p:5.7,f:6,c:34},
  {n:'Pizza margarita (100g)',k:266,p:11,f:10,c:33},
];

/* Achievements definitions */
const ACHS = [
  {id:'first_workout', em:'🏋️', n:'Primer día', desc:'Completar el primer entrenamiento', cond: d => d.totalCompleted >= 1},
  {id:'week_warrior',  em:'⚡', n:'Guerrero', desc:'5 días completados', cond: d => d.totalCompleted >= 5},
  {id:'month_legend',  em:'🔥', n:'Leyenda', desc:'20 días completados', cond: d => d.totalCompleted >= 20},
  {id:'streak_7',      em:'7️⃣', n:'Racha 7', desc:'7 días seguidos', cond: d => d.streak >= 7},
  {id:'streak_30',     em:'💎', n:'Diamante', desc:'30 días seguidos', cond: d => d.streak >= 30},
  {id:'protein_king',  em:'💪', n:'Rey proteína', desc:'5 días superando meta prot.', cond: d => d.protDays >= 5},
  {id:'hydrated',      em:'💧', n:'Hidratado', desc:'Meta de agua 7 días', cond: d => d.waterDays >= 7},
  {id:'pr_hunter',     em:'🏆', n:'Cazador PR', desc:'Primer récord personal', cond: d => d.prs >= 1},
  {id:'volume_100',    em:'🚀', n:'Volumen 100', desc:'Levantar 100.000kg totales', cond: d => d.totalVol >= 100000},
  {id:'perfect_week',  em:'⭐', n:'Semana perfecta', desc:'100% adherencia 1 semana', cond: d => d.perfectWeeks >= 1},
];

