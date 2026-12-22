/* First-run tour: shows where everything is. Can be replayed from Settings. */
const TOUR = [
  ['.day-strip', 'Your week', 'Every day has its own workout. Tap a day to open it.'],
  ['.dsheet.on .set-table', 'Log your sets', 'Type the weight and reps, then tap the check. A rest timer starts.'],
  ['.dsheet.on .ec-name', 'Exercise details', 'Tap an exercise name to see technique cues.'],
  ['.dsheet.on .ec-foot', 'Edit, swap or remove', 'Change sets and reps, swap for another machine, or remove the exercise from this day. Everything on the page scrolls together.'],
  ['.train-actions .btn-primary', 'Scan a machine', 'Take a photo of a machine and the AI tells you how to use it.'],
  ['.train-actions', 'Make it yours', 'Add exercises from the library or see your whole week.'],
  ['#ai-fab', 'AI assistant', 'Ask about training or food.'],
  [".kcal-hero", "Calories", "Your goal, what you have eaten and what is left today.", 'nutr'],
  [".macro-row", "Protein and water", "How close you are to your protein and water goals.", 'nutr'],
  [".macro-donut-wrap", "Macro split", "Protein, fat and carbs from what you logged today.", 'nutr'],
  ['#food-search', 'Find a food', 'Type a food and tap it to log it. Nutrition values are filled in for you.', 'nutr'],
  ['#m-type', 'Add a meal', 'Pick the meal, write what you ate and the calories, then tap Save meal.', 'nutr'],
  ['#drops', 'Water', 'Tap the drops or type litres to log what you drink.', 'nutr'],
  [".meal-log-card", "Today's log", "Everything you ate today appears here.", 'nutr'],
  [".streak-banner", "Your streak", "Days in a row you have trained, and your best run.", 'prog'],
  [".stats-grid", "Your numbers", "Workouts completed, how often you stick to the plan, kilos moved and time.", 'prog'],
  ['.calendar-card', 'Your calendar', 'Days you trained are marked. Tap a day to see what you did.', 'prog'],
  ['#bw-inp', 'Body weight', 'Write your weight each day and the chart shows how it changes.', 'prog'],
  ['#achievements-wrap', 'Achievements', 'Unlock badges as you keep training.', 'prog'],
  ['.hdr-btn[onclick="openSettings()"]', 'Settings', 'Your goals, language and backup are in here. Let us look inside.', 'train'],
  ["#acct-box", "Account", "Optional. Log in to keep your data and open it on another device.", 'set'],
  ["#sec-body", "Body data", "Add your weight and height to estimate your daily calories.", 'set'],
  ["#sec-goals", "Daily goals", "Set your calories, protein and water, then tap Save goals.", 'set'],
  ["#sec-lang", "Language", "Change the language of the whole app here.", 'set'],
  ["#sec-backup", "Data backup", "Export your data to a file, or import it again.", 'set'],
];
let tourStep = 0;

function tourBox() {
  let el = document.getElementById('tour');
  if (!el) {
    el = document.createElement('div'); el.id = 'tour'; el.className = 'tour';
    el.innerHTML = '<div class="tour-hole none"></div><div class="tour-card" role="dialog" aria-modal="true"></div>';
    document.getElementById('app').appendChild(el);
  }
  return el;
}

function closeTourSheet() { document.getElementById('sheet-bg')?.classList.remove('open'); }

function endTour() {
  DB.set('tour-seen', true);
  if (tourStep && TOUR[tourStep][3] === 'set') closeTourSheet();
  tourStep = 0; document.getElementById('tour')?.remove();
}

function offerTour() {
  if (document.querySelector('#auth-bg.on, #start-bg.on')) return;   // the log in card goes first
  const card = tourBox().querySelector('.tour-card');
  card.style.top = '35%'; card.style.bottom = 'auto';
  card.innerHTML = `<h3>Welcome to Gym App</h3><p>Want a quick tour of where everything is? It takes about a minute.</p>
    <div class="tour-foot"><span class="tour-n"></span>
      <button class="btn btn-ghost" onclick="endTour()">Skip</button>
      <button class="btn btn-primary" onclick="startTour()">Show me</button></div>`;
}

function startTour() {
  document.getElementById('sheet-bg')?.classList.remove('open');
  document.querySelector('.nb[data-p="train"]').click();
  document.querySelector('.train-scroll, #pg-train .scroll')?.scrollTo(0, 0);
  tourStep = 0; showStep();
}

// Tight box around what is actually visible: a row's buttons or a name's text, not the full-width container
function tourRect(el) {
  let rects = [...el.children].map(c => c.getBoundingClientRect());
  if (el.matches('.ec-name')) { const g = document.createRange(); g.selectNodeContents(el); rects = [...g.getClientRects()]; }
  else if (!el.matches('.day-strip, .train-actions')) rects = [el.getBoundingClientRect()];
  rects = rects.filter(r => r.width && r.height);
  if (!rects.length) return null;
  const left = Math.min(...rects.map(r => r.left)), top = Math.min(...rects.map(r => r.top));
  const width = Math.max(...rects.map(r => r.right)) - left, height = Math.max(...rects.map(r => r.bottom)) - top;
  return {left, top, width, height: Math.min(height, innerHeight * .45)};
}

// Put the card next to the highlighted element, with an arrow pointing at it
function placeCard(card, r) {
  card.removeAttribute('style'); delete card.dataset.side;
  if (!r) { card.style.top = '35%'; return; }
  const w = card.offsetWidth, h = card.offsetHeight, gap = 18, pad = 12;
  const clamp = (v, max) => Math.max(pad, Math.min(v, max - pad));
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let side, x, y;
  if (r.left < 260 && innerWidth >= 1000) { side = 'right'; x = r.left + r.width + gap; y = clamp(cy - 40, innerHeight - h); }
  else {
    side = r.top + r.height + gap + h < innerHeight ? 'below' : 'above';
    y = side === 'below' ? r.top + r.height + gap : r.top - gap - h;
    x = clamp(cx - w / 2, innerWidth - w);
  }
  y = clamp(y, innerHeight - h);
  card.dataset.side = side;
  Object.assign(card.style, {left: x + 'px', top: y + 'px', right: 'auto', margin: '0'});
  card.style.setProperty('--arrow', Math.max(18, Math.min(side === 'right' ? cy - y : cx - x, (side === 'right' ? h : w) - 18)) + 'px');
}

function showStep() {
  const [sel, title, text, page] = TOUR[tourStep];
  const sheet = document.getElementById('sheet-bg');
  if (page === 'set') {
    if (!sheet.classList.contains('open')) {   // wait for the panel to slide in before measuring
      openSettings(); document.getElementById('tour')?.classList.add('wait'); setTimeout(showStep, 450); return;
    }
  } else { closeTourSheet(); if (page) goPage(page); }
  document.getElementById('tour')?.classList.remove('wait');
  const box = tourBox(), hole = box.querySelector('.tour-hole'), card = box.querySelector('.tour-card');
  const target = document.querySelector(sel);
  target?.scrollIntoView({block: page === 'set' || page === 'nutr' || page === 'prog' ? 'center' : 'nearest', behavior: 'instant'});
  const r = target && tourRect(target);
  if (r) {
    hole.classList.remove('none');
    Object.assign(hole.style, {top: (r.top - 6) + 'px', left: (r.left - 6) + 'px', width: (r.width + 12) + 'px', height: (r.height + 12) + 'px'});
  } else {
    hole.classList.add('none'); hole.removeAttribute('style');
  }
  const last = tourStep === TOUR.length - 1;
  card.innerHTML = `<h3>${title}</h3><p>${text}</p>
    <div class="tour-foot"><span class="tour-n">${tourStep + 1} / ${TOUR.length}</span>
      <button class="btn btn-ghost" onclick="endTour()">${last ? 'Close' : 'Skip'}</button>
      <button class="btn btn-primary" onclick="${last ? 'endTour()' : 'tourStep++;showStep()'}">${last ? 'Done' : 'Next'}</button></div>`;
  placeCard(card, r);
}

window.addEventListener('load', () => { if (!DB.get('tour-seen') && !document.getElementById('auth-bg')?.classList.contains('on')) setTimeout(offerTour, 700); });
window.addEventListener('resize', () => { if (document.querySelector('#tour .tour-n')?.textContent) showStep(); });
