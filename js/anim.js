/* ══════════════════════════════════════════════════════════════
   EXERCISE ANIMATIONS — draws the stick-figure loops from data/scenes.js as SVG
══════════════════════════════════════════════════════════════ */
function sceneFor(name) { return SCENES[String(name || '').trim().toLowerCase()] || null; }

function sceneSvg(name, animate) {
  const sc = sceneFor(name); if (!sc) return '';
  const P = sc.p, n = P.length;
  const seq = animate && n > 1 ? [...Array(n).keys(), 0] : [0];           // pose order of one loop
  const kt = seq.map((_, i) => (i / (seq.length - 1 || 1)).toFixed(3)).join(';');
  const ks = seq.slice(1).map(() => '.45 0 .55 1').join(';');
  const anim = (attr, vals) => (animate && seq.length > 1 && new Set(vals).size > 1)
    ? `<animate attributeName="${attr}" dur="${n * 1.4}s" repeatCount="indefinite" calcMode="spline" keyTimes="${kt}" keySplines="${ks}" values="${vals.join(';')}"/>` : '';
  const pts = js => seq.map(i => js.map(j => P[i][j].join(',')).join(' '));
  const has = js => js.every(j => P.every(p => p[j]));
  const o = [];
  const line = (js, cls) => { if (has(js)) o.push(`<polyline class="${cls}" points="${pts(js)[0]}">${anim('points', pts(js))}</polyline>`); };
  const arm = has(['N', 'E', 'W']) ? ['N', 'E', 'W'] : ['E', 'W'];
  // faint copy of the far end of the movement, so the range is visible even when still
  if (n > 1) {
    const G = P[animate ? 1 : n - 1];
    const ghost = js => js.every(j => G[j]) ? `<polyline class="ghost" points="${js.map(j => G[j].join(',')).join(' ')}"/>` : '';
    o.push(`<g opacity=".16">${ghost(['F', 'K', 'P', 'N'])}${ghost(arm)}${G.H ? `<circle class="ghost-hd" r="12" cx="${G.H[0]}" cy="${G.H[1]}"/>` : ''}</g>`);
  }
  line(['F2', 'K2', 'P'], 'far'); line(['W2', 'E2', 'N'], 'far');
  line(['F', 'K', 'P'], 'bd');
  line(['N', 'P'], 'bd torso');
  line(arm, 'bd arm');
  if (has(['H'])) o.push(`<circle class="hd" r="12" cx="${P[seq[0]].H[0]}" cy="${P[seq[0]].H[1]}">${anim('cx', seq.map(i => P[i].H[0]))}${anim('cy', seq.map(i => P[i].H[1]))}</circle>`);
  for (const e of sc.eq || []) {
    if (e.rect) o.push(`<rect class="eq" x="${e.rect[0]}" y="${e.rect[1]}" width="${e.rect[2]}" height="${e.rect[3]}" rx="2"/>`);
    else if (e.rectA) { const [x, y, w, h] = e.rectA; o.push(`<rect class="eq" x="${x}" y="${y}" width="${w}" height="${h}" rx="2">${animate ? `<animate attributeName="y" dur="${n * 1.4}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${y};${e.rectB[1]};${y}"/>` : ''}</rect>`); }
    else if (e.line) o.push(`<line class="eqs" x1="${e.line[0]}" y1="${e.line[1]}" x2="${e.line[2]}" y2="${e.line[3]}"/>`);
    else if (e.dot) o.push(`<circle class="eq" r="${e.r}" cx="${P[seq[0]][e.dot][0]}" cy="${P[seq[0]][e.dot][1]}">${anim('cx', seq.map(i => P[i][e.dot][0]))}${anim('cy', seq.map(i => P[i][e.dot][1]))}</circle>`);
    else if (e.lineJ) { const [j, [fx, fy]] = e.lineJ; o.push(`<line class="eqs" x2="${fx}" y2="${fy}" x1="${P[seq[0]][j][0]}" y1="${P[seq[0]][j][1]}">${anim('x1', seq.map(i => P[i][j][0]))}${anim('y1', seq.map(i => P[i][j][1]))}</line>`); }
    else if (e.lineA) { const a = e.lineA, b = e.lineB; o.push(`<line class="eqs" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}">${animate ? `<animate attributeName="y2" dur="2.8s" repeatCount="indefinite" values="${a[3]};${b[3]};${a[3]}"/><animate attributeName="x2" dur="2.8s" repeatCount="indefinite" values="${a[2]};${b[2]};${a[2]}"/>` : ''}</line>`); }
    else if (e.dotA) o.push(`<circle class="eq" r="${e.r}" cx="${e.dotA[0]}" cy="${e.dotA[1]}">${animate ? `<animate attributeName="cy" dur="2.8s" repeatCount="indefinite" values="${e.dotA[1]};${e.dotB[1]};${e.dotA[1]}"/><animate attributeName="cx" dur="2.8s" repeatCount="indefinite" values="${e.dotA[0]};${e.dotB[0]};${e.dotA[0]}"/>` : ''}</circle>`);
  }
  const [x0, y0, size] = sceneBox(sc);
  return `<svg class="scene" viewBox="${x0} ${y0} ${size} ${size}" role="img" aria-label="${String(name).replace(/[<>&"'`]/g, '')} movement"><rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="#fbf8f5"/><rect x="${x0}" y="186" width="${size}" height="${Math.max(0, y0 + size - 186)}" fill="#efe9e3"/>${o.join('')}</svg>`;
}

/* Square frame around everything that moves, so the figure fills the picture */
function sceneBox(sc) {
  const xs = [], ys = [184];
  const add = (x, y) => { xs.push(x); ys.push(y); };
  sc.p.forEach(pose => Object.values(pose).forEach(([x, y]) => add(x, y)));
  for (const e of sc.eq || []) {
    for (const r of [e.rect, e.rectA, e.rectB]) if (r) { add(r[0], r[1]); add(r[0] + (r[2] || 0), r[1] + (r[3] || 0)); }
    for (const l of [e.line, e.lineA, e.lineB]) if (l) { add(l[0], l[1]); add(l[2], l[3]); }
    for (const d of [e.dotA, e.dotB]) if (d) add(d[0], d[1]);
    if (e.lineJ) add(...e.lineJ[1]);
  }
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), size = Math.max(w, h) + 34;
  return [(Math.max(...xs) + Math.min(...xs) - size) / 2, (Math.max(...ys) + Math.min(...ys) - size) / 2, size].map(Math.round);
}

/* The big loop shown in exercise details and scanner results: Everkinetic drawing if there is one, else our own animation */
function exVisual(name) {
  const id = artId(name);
  if (id) return `<img class="art-a" src="assets/art/${id}-r.svg" alt="Start position"><img class="art-b" src="assets/art/${id}-t.svg" alt="End position"><a class="art-credit" href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic · CC BY-SA 4.0</a>`;
  return sceneSvg(name, true);
}
