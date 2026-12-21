/* ══════════════════════════════════════════════════════════════
   INIT
══════════════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Remove splash
  setTimeout(() => { document.getElementById('splash').style.display = 'none'; }, 600);

  // Init DB week
  DB.iw(DB.wkId());

  // Restore theme
  const savedTheme = DB.get('theme');
  if (savedTheme) {
    document.documentElement.dataset.theme = savedTheme;
    document.getElementById('theme-btn').textContent = savedTheme === 'light' ? '☀️' : '🌙';
  }

  // Restore color
  const savedColor = DB.get('colorTheme');
  if (savedColor && COLOR_VARS[savedColor]) {
    const chip = document.querySelector(`.color-chip[data-color="${savedColor}"]`);
    if (chip) setColor(savedColor, chip);
  }

  // Header date
  document.getElementById('nutr-date').textContent =
    new Date().toLocaleDateString('es', {weekday:'long', day:'numeric', month:'long'});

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
  updateApiStatus(!!DB.apiKey());

  // Body weight chart
  renderBWChart();

  // Calendar
  renderCalendar();

  // Check achievements
  checkAchievements();

  // Swipe gesture between tabs
  let touchStartX = 0;
  const pages = ['train','nutr','prog'];
  document.getElementById('app').addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive:true});
  document.getElementById('app').addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 80) {
      const active = document.querySelector('.nb.on')?.dataset.p;
      const idx = pages.indexOf(active);
      if (diff > 0 && idx < pages.length-1) goPage(pages[idx+1]);
      if (diff < 0 && idx > 0) goPage(pages[idx-1]);
    }
  }, {passive:true});

  console.log('🏋️ GymPRO v3.0 loaded');
});
