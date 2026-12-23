/* ══════════════════════════════════════════════════════════════
   EXERCISE ANIMATIONS — draws the stick-figure loops from data/scenes.js as SVG
══════════════════════════════════════════════════════════════ */
function sceneFor(name) { return SCENES[String(name || '').trim().toLowerCase()] || null; }

/* One body part as a tapered, muscle-shaped outline from joint a to joint b. Every pose gives the same
   path commands, so the browser can move smoothly from one to the next */
function limb(a, b, r1, mid, r2) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
  const p = (base, along, side) => `${(base[0] + ux * along + nx * side).toFixed(1)} ${(base[1] + uy * along + ny * side).toFixed(1)}`;
  const m = [a[0] + dx * .45, a[1] + dy * .45], bulge = mid * 2 - (r1 + r2) / 2;
  return `M${p(a, 0, r1)}Q${p(m, 0, bulge)} ${p(b, 0, r2)}Q${p(b, r2 * 1.35, 0)} ${p(b, 0, -r2)}Q${p(m, 0, -bulge)} ${p(a, 0, -r1)}Q${p(a, -r1 * 1.35, 0)} ${p(a, 0, r1)}Z`;
}
/* The head: an oval that tilts with the neck */
function oval(c, toward, rx, ry) {
  const dx = c[0] - toward[0], dy = c[1] - toward[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  const p = (up, side) => `${(c[0] + ux * ry * up - uy * rx * side).toFixed(1)} ${(c[1] + uy * ry * up + ux * rx * side).toFixed(1)}`;
  const k = .55;
  return `M${p(1, 0)}C${p(1, k)} ${p(k, 1)} ${p(0, 1)}C${p(-k, 1)} ${p(-1, k)} ${p(-1, 0)}C${p(-1, -k)} ${p(-k, -1)} ${p(0, -1)}C${p(k, -1)} ${p(1, -k)} ${p(1, 0)}Z`;
}
/* A short line inside a body part, the way a drawing marks a muscle */
function crease(a, b, from, to, side) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  const p = (t, s) => `${(a[0] + dx * t + nx * s).toFixed(1)} ${(a[1] + dy * t + ny * s).toFixed(1)}`;
  return `M${p(from, side)}Q${p((from + to) / 2, side * 1.9)} ${p(to, side * .6)}`;
}
/* Muscle strokes like a pen drawing: thick in the middle, pointed at both ends. Each mark is
   [from, side, to, side, bend], measured along the body part and across it */
function marks(a, b, list) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  const p = (t, s) => `${(a[0] + dx * t + nx * s).toFixed(1)} ${(a[1] + dy * t + ny * s).toFixed(1)}`;
  return list.map(([t1, s1, t2, s2, bend]) => {
    const tm = (t1 + t2) / 2, sm = (s1 + s2) / 2;
    return `M${p(t1, s1)}Q${p(tm, sm + bend + .9)} ${p(t2, s2)}Q${p(tm, sm + bend - .7)} ${p(t1, s1)}Z`;
  }).join('');
}
/* Both sides of the body mirror each other */
const both = list => list.concat(list.map(([a, b, c, d, e]) => [a, -b, c, -d, -e]));
const MUSCLE = {
  shin: both([[.1, 3.4, .5, 1.2, 1.8], [.62, 1.4, .9, 1, .2]]).concat([[.03, -3.5, .08, 3.5, 2]]),
  thigh: both([[.45, 4.8, .9, 2.2, 1.6]]).concat([[.5, .6, .84, -1.2, 1.2], [.92, -3, .98, 3, 2.2]]),
  upper: [[.18, -4.5, .46, 3, 4], [.48, 2.2, .86, 1, 2], [.52, -3.4, .82, -1.6, -1.2]],
  fore: [[.08, 2.6, .55, .4, 1.6], [.14, -2.4, .46, -1.2, -1]],
  hand: [[.1, 1.2, .9, 1.6, .3], [.15, -1, .8, -1.4, -.2]],
  chest: both([[.1, 1, .34, 9.5, 2.6], [.13, 3, .18, 8, -.8]]),
  abs: [[.42, .2, .86, .4, .3]].concat(both([[.46, .6, .5, 4.6, 1.2], [.6, .5, .63, 4.4, 1], [.73, .5, .76, 3.8, .9], [.38, 8, .62, 6, -1.4], [.3, 9, .4, 6.5, .8]])),
  band: [[.04, -7.5, .04, 7.5, 1.5], [.28, -6.5, .5, -3, 1.2], [.3, 5.5, .46, 2, -1]],
  neck: [[.1, 2.6, .9, .6, -.6], [.1, -2.6, .7, -1.4, .5]]
};
const along = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* The poses of one loop, with eased steps in between so the movement flows instead of jumping */
function sceneFrames(P, animate, linear) {
  if (!animate || P.length < 2) return [P[0]];
  const out = [], steps = 12;
  P.forEach((A, i) => {
    const B = P[(i + 1) % P.length];
    for (let k = 0; k < steps; k++) {
      // wheels keep turning; everything else slows down at each end
      const t = linear ? k / steps : (1 - Math.cos(Math.PI * k / steps)) / 2, pose = {};
      for (const j in A) pose[j] = B[j] ? along(A[j], B[j], t) : A[j];
      out.push(pose);
    }
  });
  out.push(out[0]);
  return out;
}

function sceneSvg(name, animate) {
  const sc = sceneFor(name); if (!sc) return '';
  const P = sc.p, n = P.length, F = sceneFrames(P, animate, sc.linear), dur = `${n * (sc.sec || 1.5)}s`;
  const anim = (attr, vals) => (F.length > 1 && new Set(vals).size > 1)
    ? `<animate attributeName="${attr}" dur="${dur}" repeatCount="indefinite" values="${vals.join(';')}"/>` : '';
  const o = [];
  const path = (cls, fn) => { const v = F.map(fn); o.push(`<path class="${cls}" d="${v[0]}">${anim('d', v)}</path>`); };
  const has = (...js) => js.every(j => P.every(p => p[j]));
  const X = P[0];
  // which way the toes point (0 when the figure faces the viewer)
  const lean = X.H && X.P && Math.abs(X.H[0] - X.P[0]) > 8 ? X.H[0] - X.P[0] : X.W && X.P && Math.abs(X.W[0] - X.P[0]) > 8 ? X.W[0] - X.P[0] : 0;
  const dir = Math.sign(lean);
  const front = !dir && has('F', 'F2');
  const far = front ? 'body' : 'body back';

  const leg = (K, Ft, cls) => {
    if (!has('P', K, Ft)) return;
    path(cls, p => limb(p[K], p[Ft], 6, 7.6, 3.4));                                  // shin
    path('mark', p => marks(p[K], p[Ft], MUSCLE.shin));
    path(cls, p => limb(p[Ft], [p[Ft][0] + dir * 10, p[Ft][1] + 1], 3.8, 4, 3));      // foot
    path(cls, p => limb(p.P, p[K], 9.5, 10, 5.6));                                    // thigh
    path('mark', p => marks(p.P, p[K], MUSCLE.thigh));
    path(cls + ' short', p => limb(along(p.P, p[K], .06), along(p.P, p[K], .5), 8.6, 8.9, 7.2));
    path('mark', p => marks(p.P, along(p.P, p[K], .5), MUSCLE.band));
  };
  const arm = (E, W, cls) => {
    if (!has(E, W)) return;
    if (has('N')) path(cls, p => limb(along(p.N, p[E], .08), p[E], 6.4, 7, 4.2));      // upper arm and shoulder
    if (has('N')) path('mark', p => marks(p.N, p[E], MUSCLE.upper));
    path(cls, p => limb(p[E], p[W], 4.8, 5.4, 2.8));
    path('mark', p => marks(p[E], p[W], MUSCLE.fore));
    path(cls, p => limb(p[W], along(p[W], p[E], -.14), 3.4, 3.9, 3));                 // hand
    path('mark', p => marks(p[W], along(p[W], p[E], -.14), MUSCLE.hand));
  };

  // equipment the body rests on goes behind it
  for (const e of sc.eq || []) {
    if (e.rect) o.push(`<rect class="eq" x="${e.rect[0]}" y="${e.rect[1]}" width="${e.rect[2]}" height="${e.rect[3]}" rx="2"/>`);
    else if (e.rectA) { const [x, y, w, h] = e.rectA; o.push(`<rect class="eq" x="${x}" y="${y}" width="${w}" height="${h}" rx="2">${animate ? `<animate attributeName="y" dur="${dur}" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${y};${e.rectB[1]};${y}"/>` : ''}</rect>`); }
    else if (e.wheel) { const [x, y, r] = e.wheel; o.push(`<circle class="eq" cx="${x}" cy="${y}" r="${r}"/><circle class="plate" cx="${x}" cy="${y}" r="${r * .72}"/><circle class="hub" cx="${x}" cy="${y}" r="3"/>`); }
    else if (e.crank) { const [x, y, j] = e.crank; const xs = F.map(p => p[j][0].toFixed(1)), ys = F.map(p => (p[j][1] + 4).toFixed(1)); o.push(`<line class="eqs" x1="${x}" y1="${y}" x2="${xs[0]}" y2="${ys[0]}">${anim('x2', xs)}${anim('y2', ys)}</line><circle class="hub" cx="${x}" cy="${y}" r="3.5"/>`); }
    else if (e.line) o.push(`<line class="eqs" x1="${e.line[0]}" y1="${e.line[1]}" x2="${e.line[2]}" y2="${e.line[3]}"/>`);
  }

  arm('E2', 'W2', far);
  leg('K2', 'F2', far);
  if (has('N', 'P')) {
    path('body', p => front ? limb(p.N, p.P, 16, 12.5, 9) : limb(p.N, p.P, 12, 11.8, 8.6));                                 // torso
    path('mark', p => marks(p.N, p.P, MUSCLE.chest.concat(MUSCLE.abs)));
  }
  leg('K', 'F', 'body');
  if (has('N', 'P')) path('body short', p => limb(along(p.P, p.N, .15), along(p.P, p.N, -.02), 8.4, 8.6, 7.6));
  if (has('N', 'H')) path('body', p => limb(p.N, p.H, 4.6, 4.4, 4.2));                // neck
  if (has('N', 'H')) path('mark', p => marks(p.N, p.H, MUSCLE.neck));
  if (has('H')) path('body', p => { const n = p.N || [p.H[0], p.H[1] + 1]; return oval(p.H, n, 9.6, 11.6); });
  // ear and brow
  if (has('H', 'N')) path('mark', p => marks(p.N, p.H, [[.86, -1.5, 1.16, -1.5, -2.8], [.95, -1.5, 1.07, -1.5, -1.2], [1.24, dir * 4, 1.2, dir * 8.5, .6]]));
  arm('E', 'W', 'body');

  // weights, cables and anything held go in front
  for (const e of sc.eq || []) {
    const ring = (x, y, r, ax, ay) => { o.push(`<circle class="plate" r="${r + 2}" cx="${x}" cy="${y}">${ax}${ay}</circle><circle class="plate hub" r="${Math.max(2, r / 3)}" cx="${x}" cy="${y}">${ax}${ay}</circle>`); };
    if (e.dot) { const xs = F.map(p => p[e.dot][0].toFixed(1)), ys = F.map(p => p[e.dot][1].toFixed(1)); ring(xs[0], ys[0], e.r, anim('cx', xs), anim('cy', ys)); }
    else if (e.lineJ) { const [j, [fx, fy]] = e.lineJ; const xs = F.map(p => p[j][0].toFixed(1)), ys = F.map(p => p[j][1].toFixed(1)); o.push(`<line class="eqs" x2="${fx}" y2="${fy}" x1="${xs[0]}" y1="${ys[0]}">${anim('x1', xs)}${anim('y1', ys)}</line>`); }
    else if (e.lineA) { const a = e.lineA, b = e.lineB; o.push(`<line class="eqs" x1="${a[0]}" y1="${a[1]}" x2="${a[2]}" y2="${a[3]}">${animate ? `<animate attributeName="y2" dur="${dur}" repeatCount="indefinite" values="${a[3]};${b[3]};${a[3]}"/><animate attributeName="x2" dur="${dur}" repeatCount="indefinite" values="${a[2]};${b[2]};${a[2]}"/>` : ''}</line>`); }
    else if (e.dotA) { const move = (i, attr) => animate ? `<animate attributeName="${attr}" dur="${dur}" repeatCount="indefinite" values="${e.dotA[i]};${e.dotB[i]};${e.dotA[i]}"/>` : ''; ring(e.dotA[0], e.dotA[1], e.r, move(0, 'cx'), move(1, 'cy')); }
  }
  const [x0, y0, size] = sceneBox(sc);
  return `<svg class="scene" viewBox="${x0} ${y0} ${size} ${size}" role="img" aria-label="${String(name).replace(/[<>&"'`]/g, '')} movement"><rect x="${x0}" y="${y0}" width="${size}" height="${size}" fill="#fff"/><rect x="${x0}" y="188" width="${size}" height="1.2" fill="#d6d6d6"/>${o.join('')}</svg>`;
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
    if (e.wheel) { const [x, y, r] = e.wheel; add(x - r, y - r); add(x + r, y + r); }
  }
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), size = Math.max(w, h) + 34;
  return [(Math.max(...xs) + Math.min(...xs) - size) / 2, (Math.max(...ys) + Math.min(...ys) - size) / 2, size].map(Math.round);
}

/* The big loop shown in exercise details and scanner results: Everkinetic drawing if there is one, else our own animation */
function exVisual(name) {
  const id = artId(name);
  if (id) {
    const credit = id.startsWith('g-')
      ? '<span class="art-credit">AI drawing · Gemini</span>'
      : '<a class="art-credit" href="https://github.com/everkinetic/data" target="_blank" rel="noopener">Everkinetic · CC BY-SA 4.0</a>';
    return `<img class="art-a" src="${artSrc(id, 'r')}" alt="Start position"><img class="art-b" src="${artSrc(id, 't')}" alt="End position">${credit}`;
  }
  return sceneSvg(name, true);
}
