/* Opening animation: a dumbbell drops in, holds, then rushes at you in a burst of light.
   Plays every time the app is opened or reloaded; tap to skip. */
/* Reloads the app does by itself (language, account, routine) skip the animation */
window.quietReload = () => { try { sessionStorage.setItem('intro-skip', '1'); } catch (e) {} location.reload(); };
(() => {
  const el = document.getElementById('splash');
  if (!el) return;
  let skip = false;
  try { skip = !!sessionStorage.getItem('intro-skip'); sessionStorage.removeItem('intro-skip'); } catch (e) {}
  if (skip || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.remove(); return; }
  el.classList.add('play');

  const cv = el.querySelector('canvas'), g = cv.getContext('2d');
  const dpr = Math.min(1, devicePixelRatio || 1), W = innerWidth, H = innerHeight, far = Math.hypot(W, H) / 2;
  cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);

  /* A warp tunnel: streaks of light that fly from the centre towards you */
  const COLORS = ['#ffffff', '#ff9d5c', '#ff7a2f', '#ffb98a', '#e85d12'];
  const rays = Array.from({length: 150}, () => ({
    a: Math.random() * Math.PI * 2, d: Math.random(), v: 0.45 + Math.random() * 0.8,
    w: 0.5 + Math.random() * 2.2, c: COLORS[Math.random() * COLORS.length | 0]
  }));
  const WARP = 900, BURST = 1350, CRUMBLE = 1700, END = 2400;
  rays.forEach(r => { r.cos = Math.cos(r.a); r.sin = Math.sin(r.a); });
  let t0 = null, last = 0, raf = 0, buzzed = false;

  /* Phones only allow vibration after a touch (and iPhone/iPad never do), so this is best effort */
  const buzz = () => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.([30, 40, 30, 40, 220]); } catch (e) {} };

  /* the background glow is a plain CSS layer: the graphics chip fades it in, the canvas only draws streaks */
  const glow = document.createElement('div'); glow.className = 'intro-glow';
  el.prepend(glow);

  /* streaks are drawn in groups (colour + how close they are), a few strokes per frame instead of one each */
  const groups = [];
  COLORS.forEach(c => [0, 1, 2, 3].forEach(z => groups.push({ c, z })));

  /* When the move is over, the name comes apart into sparks: one for every few pixels of its letters */
  const name = el.querySelector('.intro-name');
  let sparks = null;
  const shatter = () => {
    const box = { top: name.offsetTop, left: 0, height: name.offsetHeight }, css = getComputedStyle(name);
    box.left = W / 2 - 80;
    const off = document.createElement('canvas'); off.width = W; off.height = Math.ceil(box.height) + 8;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
    o.fillText(name.textContent, W / 2, off.height / 2);
    const px = o.getImageData(0, 0, off.width, off.height).data, out = [];
    for (let y = 0; y < off.height; y += 2) for (let x = 0; x < off.width; x += 2) {
      if (px[(y * off.width + x) * 4 + 3] < 128) continue;
      out.push({ x, y: box.top - 4 + y, vx: (x - W / 2) * (0.6 + Math.random() * 1.8) + (Math.random() - 0.5) * 70,
        vy: (Math.random() - 0.65) * 170, delay: Math.max(0, x - box.left) / 160 * 450 + Math.random() * 200,
        c: Math.random() < 0.7 ? '#ffffff' : '#ff9d5c' });
    }
    return out;
  };
  const crumble = ms => sparks.forEach(q => {
    const u = Math.max(0, ms - q.delay) / 1000, fade = Math.max(0, 1 - u / 1.1);
    if (!fade) return;
    g.globalAlpha = fade; g.fillStyle = q.c;
    g.fillRect(q.x + q.vx * u * u * 0.7, q.y + q.vy * u * 0.6 + 25 * u * u, 2, 2);
  });

  const frame = ts => {
    if (t0 === null) t0 = last = ts;
    const t = ts - t0, dt = Math.min(50, ts - last) / 1000; last = ts;
    g.clearRect(0, 0, W, H);
    if (!sparks && t > 650) sparks = shatter();
    if (t > WARP) {
      if (!buzzed && t > BURST) { buzzed = true; buzz(); }
      const x = Math.min(1, (t - WARP) / 700), k = x * x * (3 - 2 * x);   // eases in, no jump
      if (!glow.classList.contains('on')) glow.classList.add('on');
      g.lineCap = 'round';
      rays.forEach(r => { r.d += dt * r.v * (0.25 + k * 1.5); if (r.d > 1) r.d -= 1; r.z = Math.min(3, r.d * 4 | 0); });
      groups.forEach(({ c, z }) => {
        g.beginPath();
        rays.forEach(r => {
          if (r.c !== c || r.z !== z) return;
          const from = r.d * r.d * far + 18, len = 12 + r.d * r.d * far * 0.9 * k;
          g.moveTo(W / 2 + r.cos * from, H / 2 + r.sin * from);
          g.lineTo(W / 2 + r.cos * (from + len), H / 2 + r.sin * (from + len));
        });
        g.globalAlpha = Math.min(1, 0.3 + z * 0.28) * k; g.strokeStyle = c; g.lineWidth = 0.8 + z * 1.3;
        g.stroke();
      });
      g.globalAlpha = 1;
      if (t > CRUMBLE && sparks) { name.style.visibility = 'hidden'; crumble(t - CRUMBLE); g.globalAlpha = 1; }
    }
    if (t > END) done();
    if (el.isConnected) raf = requestAnimationFrame(frame);
  };
  /* The intro does not just vanish: it opens from the centre while the app puts itself together */
  let leaving = false;
  const done = () => {
    if (leaving) return;
    leaving = true;
    el.style.pointerEvents = 'none';
    const app = document.getElementById('app');
    app?.classList.add('arrive');
    setTimeout(() => app?.classList.remove('arrive'), 1400);
    const reach = far + 160, from = performance.now();
    const open = now => {
      const x = Math.min(1, (now - from) / 800), r = x * x * (3 - 2 * x) * reach - 140;
      const mask = `radial-gradient(circle at 50% 50%, transparent ${Math.max(0, r)}px, #000 ${r + 140}px)`;
      el.style.webkitMaskImage = el.style.maskImage = mask;
      if (x < 1) requestAnimationFrame(open); else { cancelAnimationFrame(raf); el.remove(); }
    };
    requestAnimationFrame(open);
  };
  el.addEventListener('pointerup', () => { buzz(); done(); });
  raf = requestAnimationFrame(frame);
  setTimeout(() => { if (el.isConnected) { done(); setTimeout(() => el.remove(), 900); } }, END + 800);   // in case frames stop
})();
