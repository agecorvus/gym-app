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
  line(['F2', 'K2', 'P'], 'far'); line(['W2', 'E2', 'N'], 'far');
  line(['N', 'P'], 'bd');
  line(['F', 'K', 'P'], 'bd');
  line(has(['N', 'E', 'W']) ? ['N', 'E', 'W'] : ['E', 'W'], 'bd');
  if (has(['H'])) o.push(`<circle class="bd hd" r="10" cx="${P[seq[0]].H[0]}" cy="${P[seq[0]].H[1]}">${anim('cx', seq.map(i => P[i].H[0]))}${anim('cy', seq.map(i => P[i].H[1]))}</circle>`);
  for (const e of sc.eq || []) {
    if (e.rect) o.push(`<rect class="eq" x="${e.rect[0]}" y="${e.rect[1]}" width="${e.rect[2]}" height="${e.rect[3]}" rx="2"/>`);
    else if (e.rectA) { const [x, y, w, h] = e.rectA; o.push(`<rect class="eq" x="${x}" y="${y}" width="${w}" height="${h}" rx="2">${animate ? `<animate attributeName="y" dur="${n * 1.4}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${y};${e.rectB[1]};${y}"/>` : ''}</rect>`); }
    else if (e.line) o.push(`<line class="eqs" x1="${e.line[0]}" y1="${e.line[1]}" x2="${e.line[2]}" y2="${e.line[3]}"/>`);
    else if (e.dot) o.push(`<circle class="eq" r="${e.r}" cx="${P[seq[0]][e.dot][0]}" cy="${P[seq[0]][e.dot][1]}">${anim('cx', seq.map(i => P[i][e.dot][0]))}${anim('cy', seq.map(i => P[i][e.dot][1]))}</circle>`);
    else if (e.lineJ) { const [j, [fx, fy]] = e.lineJ; o.push(`<line class="eqs" x2="${fx}" y2="${fy}" x1="${P[seq[0]][j][0]}" y1="${P[seq[0]][j][1]}">${anim('x1', seq.map(i => P[i][j][0]))}${anim('y1', seq.map(i => P[i][j][1]))}</line>`); }
    else if (e.lineA) { const a = e.lineA, b = e.lineB; o.push(`<line class="eqs" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}">${animate ? `<animate attributeName="y2" dur="2.8s" repeatCount="indefinite" values="${a[3]};${b[3]};${a[3]}"/><animate attributeName="x2" dur="2.8s" repeatCount="indefinite" values="${a[2]};${b[2]};${a[2]}"/>` : ''}</line>`); }
    else if (e.dotA) o.push(`<circle class="eq" r="${e.r}" cx="${e.dotA[0]}" cy="${e.dotA[1]}">${animate ? `<animate attributeName="cy" dur="2.8s" repeatCount="indefinite" values="${e.dotA[1]};${e.dotB[1]};${e.dotA[1]}"/><animate attributeName="cx" dur="2.8s" repeatCount="indefinite" values="${e.dotA[0]};${e.dotB[0]};${e.dotA[0]}"/>` : ''}</circle>`);
  }
  return `<svg class="scene" viewBox="0 0 200 200" role="img" aria-label="${String(name).replace(/[<>&"'`]/g, '')} movement"><rect width="200" height="200" fill="#fff"/><line x1="0" y1="186" x2="200" y2="186" stroke="#ddd" stroke-width="2"/>${o.join('')}</svg>`;
}

/* The big loop shown in exercise details and scanner results: Everkinetic drawing if there is one, else our own animation */
function exVisual(name) {
  const id = artId(name);
  if (id) return `<img class="art-a" src="assets/art/${id}-r.svg" alt="Start position"><img class="art-b" src="assets/art/${id}-t.svg" alt="End position"><a class="art-credit" href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic · CC BY-SA 4.0</a>`;
  return sceneSvg(name, true);
}
