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
  const W = cv.width = innerWidth, H = cv.height = innerHeight, far = Math.hypot(W, H) / 2;
  const rays = Array.from({length: 170}, () => ({
    a: Math.random() * Math.PI * 2, d: Math.random(), v: 0.5 + Math.random(),
    w: 0.6 + Math.random() * 2.6, c: ['#ffffff', '#ff9d5c', '#ff9d5c', '#ffd9bd'][Math.random() * 4 | 0]
  }));
  const BURST = 1250, END = 2500;
  let t0 = null, last = 0, raf = 0, buzzed = false;

  /* Phones only allow vibration after a touch (and iPhone/iPad never do), so this is best effort */
  const buzz = () => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.([30, 40, 30, 40, 220]); } catch (e) {} };

  const frame = ts => {
    if (t0 === null) t0 = last = ts;
    const t = ts - t0, dt = Math.min(50, ts - last) / 1000; last = ts;
    g.clearRect(0, 0, W, H);
    if (t > BURST) {
      if (!buzzed) { buzzed = true; buzz(); }
      const k = Math.min(1, (t - BURST) / 800);
      g.lineCap = 'round';
      rays.forEach(r => {
        r.d += dt * r.v * (0.6 + k * 3.2);
        if (r.d > 1) r.d -= 1;
        const from = r.d * r.d * far + 30, len = 20 + r.d * far * 0.5 * k;
        g.globalAlpha = Math.min(1, r.d * 2.5) * Math.min(1, k * 3);
        g.strokeStyle = r.c; g.lineWidth = r.w * (0.5 + r.d * 2);
        g.beginPath();
        g.moveTo(W / 2 + Math.cos(r.a) * from, H / 2 + Math.sin(r.a) * from);
        g.lineTo(W / 2 + Math.cos(r.a) * (from + len), H / 2 + Math.sin(r.a) * (from + len));
        g.stroke();
      });
      g.globalAlpha = 1;
    }
    if (t < END) raf = requestAnimationFrame(frame); else done();
  };
  const done = () => {
    cancelAnimationFrame(raf);
    el.classList.add('out');
    setTimeout(() => el.remove(), 350);
  };
  el.addEventListener('pointerup', () => { buzz(); done(); });
  raf = requestAnimationFrame(frame);
  setTimeout(() => { if (el.isConnected) done(); }, END + 600);
})();
