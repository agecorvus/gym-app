if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' })
    .then(() => console.log('SW registered'))
    .catch(err => console.error('SW error:', err));
}

/* An installed app can stay open for days: when you come back to it, load the new version if there is one */
(() => {
  const version = async () => {
    const files = ['gym.html', 'service-worker.js',
      ...[...document.querySelectorAll('script[src], link[rel="stylesheet"]')].map(n => n.src || n.href)
        .filter(u => new URL(u, location.href).origin === location.origin)];
    const tags = await Promise.all(files.map(async f => {
      const r = await fetch(f, { method: 'HEAD', cache: 'no-store' });
      return r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '') : '';
    }));
    return tags.join('|');
  };
  /* never reload while something is being typed or a window is open */
  const busy = () => document.activeElement?.matches('input, textarea, select') ||
    !!document.querySelector('#modal-bg.open, #tool-bg.open, #start-bg.on, #auth-bg.on, #rest-bar.show, #chat-panel.open');
  let loaded = null;
  addEventListener('load', () => version().then(v => { loaded = v; }).catch(() => {}));
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || loaded === null) return;
    try { if (await version() !== loaded && !busy()) location.reload(); } catch (e) { /* offline: keep what we have */ }
  });
})();
