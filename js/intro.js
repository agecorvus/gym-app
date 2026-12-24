/* Opening animation: a dumbbell drops in, holds, then rushes at you in a burst of light;
   the lights leave with it and the screen is built piece by piece.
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
  const WARP = 900, BURST = 1350, FADE = 1780, END = 2100;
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

  const frame = ts => {
    if (t0 === null) t0 = last = ts;
    const t = ts - t0, dt = Math.min(50, ts - last) / 1000; last = ts;
    g.clearRect(0, 0, W, H);
    if (t > WARP) {
      if (!buzzed && t > BURST) { buzzed = true; buzz(); }
      const x = Math.min(1, (t - WARP) / 700), k = x * x * (3 - 2 * x);   // eases in, no jump
      const out = Math.max(0, 1 - Math.max(0, t - FADE) / (END - FADE));   // lights leave together with the dumbbell
      glow.classList.toggle('on', t < FADE);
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
        g.globalAlpha = Math.min(1, 0.3 + z * 0.28) * k * out; g.strokeStyle = c; g.lineWidth = 0.8 + z * 1.3;
        g.stroke();
      });
      g.globalAlpha = 1;
    }
    if (t > END) done();
    if (el.isConnected) raf = requestAnimationFrame(frame);
  };
  /* The screen is built in front of you: every piece flies in from its own side, one after another */
  const assemble = () => {
    const app = document.getElementById('app');
    if (!app?.animate) return;
    const pieces = [];
    const collect = node => [...node.children].forEach(c => {
      if (!c.matches('.ec') && (c.matches('.day-strip') || c.querySelector('.page.on, .day-strip, .ec'))) return collect(c);
      const r = c.getBoundingClientRect();
      if (r.width && r.height && r.top < H && r.bottom > 0) pieces.push(c);
    });
    collect(app);
    document.documentElement.classList.add('assembling');
    const step = Math.min(75, 700 / Math.max(1, pieces.length));
    pieces.forEach((c, i) => {
      const side = i % 2 ? 1 : -1;
      const from = c.matches('.hdr') ? `0 ${-90}px` : c.matches('.nav') ? (W < 1000 ? '0 110px' : '-110% 0') : `${side * W * 0.9}px 0`;
      c.animate([
        { opacity: 0, translate: from, rotate: `${side * 7}deg`, scale: 0.85 },
        { opacity: 1, offset: 0.6 },
        { opacity: 1, translate: '0 0', rotate: '0deg', scale: 1 }
      ], { duration: 460, delay: i * step, easing: 'cubic-bezier(.2,.85,.25,1.15)', fill: 'backwards' });
    });
    setTimeout(() => document.documentElement.classList.remove('assembling'), pieces.length * step + 520);
  };
  let leaving = false;
  const done = () => {
    if (leaving) return;
    leaving = true;
    el.style.pointerEvents = 'none';
    assemble();
    el.style.transition = 'opacity .18s ease';
    el.style.opacity = '0';
    setTimeout(() => { cancelAnimationFrame(raf); el.remove(); }, 200);
  };
  el.addEventListener('pointerup', () => { buzz(); done(); });
  raf = requestAnimationFrame(frame);
  setTimeout(() => { if (el.isConnected) { done(); setTimeout(() => el.remove(), 900); } }, END + 800);   // in case frames stop
})();
