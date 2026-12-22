/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Remove splash
  setTimeout(() => { document.getElementById('splash').style.display = 'none'; }, 600);

  // Init DB week
  DB.iw(DB.wkId());

  // Restore theme. Once after the redesign, start everyone on the dark theme;
  // a choice made with the header button afterwards is kept.
  if (!DB.get('redesign-seen')) { DB.set('theme', 'dark'); DB.set('redesign-seen', true); }
  const savedTheme = DB.get('theme');
  if (savedTheme) {
    document.documentElement.dataset.theme = savedTheme;
  }

  // Header date
  document.getElementById('nutr-date').textContent =
    new Date().toLocaleDateString('en-GB', {weekday:'long', day:'numeric', month:'long'});

  // Build all sheets
  buildSheets();

  // Mark today
  markToday();

  // Refresh nutrition
  refreshNutr();

  // Streak chip
  const s = DB.streak();
  document.getElementById('streak-num').textContent = s.cur;

  // API status
  updateApiStatus();

  // Body weight chart
  renderBWChart();

  // Calendar
  renderCalendar();

  // Check achievements
  checkAchievements();

  // Swipe between tabs: only a clearly horizontal, one-finger swipe counts
  let swipeStart = null;
  const pages = ['train','nutr','prog'];
  const app = document.getElementById('app');
  const scrollsSideways = el => {
    for (; el && el !== app; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };
  app.addEventListener('touchstart', e => {
    swipeStart = (e.touches.length === 1 && !e.target.closest('input, textarea, select') && !scrollsSideways(e.target))
      ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, {passive:true});
  app.addEventListener('touchcancel', () => { swipeStart = null; }, {passive:true});
  app.addEventListener('touchend', e => {
    if (!swipeStart) return;
    const dx = e.changedTouches[0].clientX - swipeStart.x;
    const dy = e.changedTouches[0].clientY - swipeStart.y;
    swipeStart = null;
    if (Math.abs(dx) < 80 || Math.abs(dx) < Math.abs(dy) * 2.5) return;
    const idx = pages.indexOf(document.querySelector('.nb.on')?.dataset.p);
    const next = pages[idx + (dx < 0 ? 1 : -1)];
    if (next) goPage(next);
  }, {passive:true});

  console.log('Gym App loaded');
});

/* Preselect the meal that matches the time of day */
document.getElementById('m-type').selectedIndex = (h => h < 11 ? 0 : h < 16 ? 1 : h < 23 && h >= 19 ? 2 : 3)(new Date().getHours());
