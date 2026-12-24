// About page: the glow follows the section on screen, phones turn with the scroll, numbers count up
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sections = [...document.querySelectorAll('section')];
  sections.forEach(s => s.style.setProperty('--own', s.dataset.glow));
  if (!('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  document.querySelectorAll('.feature .copy, .end h2').forEach(el => el.classList.add('reveal'));

  function count(el) {
    const n = +el.dataset.n, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 1200);
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    seen.unobserve(e.target);
    e.target.classList.add('on');
    if (!still) e.target.querySelectorAll('[data-n]').forEach(count);
  }), {threshold: .4});
  document.querySelectorAll('.problems p, .reveal').forEach(el => seen.observe(el));

  let queued = false;
  function frame() {
    queued = false;
    const h = innerHeight;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top < h / 2 && r.bottom > h / 2) document.body.style.setProperty('--glow', s.dataset.glow);
      if (still || r.bottom < 0 || r.top > h) continue;
      const p = (r.top + r.height / 2 - h / 2) / h;              // -1 above, 0 centred, 1 below
      const side = s.classList.contains('flip') ? -1 : 1;
      s.style.setProperty('--ry', (p * 34 * side - 9 * side).toFixed(2) + 'deg');
      s.style.setProperty('--rx', (p * 10).toFixed(2) + 'deg');
      s.style.setProperty('--drift', (p * -180).toFixed(1) + 'px');
    }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, {passive: true});
  addEventListener('resize', ask);
  frame();
})();
