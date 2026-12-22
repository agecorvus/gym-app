/* First-run tour: shows where everything is. Can be replayed from Settings. */
const TOUR = [
  ['.day-strip', 'Your week', 'Every day has its own workout. Tap a day to open it.'],
  ['.dsheet.on .set-table', 'Log your sets', 'Type the weight and reps, then tap the check. A rest timer starts.'],
  ['.dsheet.on .ec-name', 'Exercise details', 'Tap an exercise name to see technique cues.'],
  ['.train-actions .btn-primary', 'Scan a machine', 'Take a photo of a machine and the AI tells you how to use it.'],
  ['.train-actions', 'Make it yours', 'Add exercises from the library or see your whole week.'],
  ['#ai-fab', 'AI assistant', 'Ask about training or food.'],
  ['.nb[data-p="nutr"]', 'Nutrition', 'Meals, protein and water.'],
  ['.nb[data-p="prog"]', 'Progress', 'Your calendar, volume and records.'],
  ['.hdr-btn[onclick="openSettings()"]', 'Settings', 'Your goals, language and backup. You can replay this tour here.'],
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

function endTour() { DB.set('tour-seen', true); document.getElementById('tour')?.remove(); }

function offerTour() {
  const card = tourBox().querySelector('.tour-card');
  card.style.top = '35%'; card.style.bottom = 'auto';
  card.innerHTML = `<h3>Welcome to Gym App</h3><p>Want a quick tour of where everything is? It takes about 30 seconds.</p>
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

function showStep() {
  const [sel, title, text] = TOUR[tourStep];
  const box = tourBox(), hole = box.querySelector('.tour-hole'), card = box.querySelector('.tour-card');
  const target = document.querySelector(sel);
  target?.scrollIntoView({block: 'nearest'});
  const r = target?.getBoundingClientRect();
  if (r && r.width) {
    hole.classList.remove('none');
    const h = Math.min(r.height, innerHeight * .45);
    Object.assign(hole.style, {top: (r.top - 4) + 'px', left: (r.left - 4) + 'px', width: (r.width + 8) + 'px', height: (h + 8) + 'px'});
    const below = r.top + h / 2 < innerHeight / 2;
    card.style.top = below ? (r.top + h + 16) + 'px' : 'auto';
    card.style.bottom = below ? 'auto' : (innerHeight - r.top + 16) + 'px';
  } else {
    hole.classList.add('none'); hole.removeAttribute('style');
    card.style.top = '35%'; card.style.bottom = 'auto';
  }
  const last = tourStep === TOUR.length - 1;
  card.innerHTML = `<h3>${title}</h3><p>${text}</p>
    <div class="tour-foot"><span class="tour-n">${tourStep + 1} / ${TOUR.length}</span>
      <button class="btn btn-ghost" onclick="endTour()">${last ? 'Close' : 'Skip'}</button>
      <button class="btn btn-primary" onclick="${last ? 'endTour()' : 'tourStep++;showStep()'}">${last ? 'Done' : 'Next'}</button></div>`;
}

window.addEventListener('load', () => { if (!DB.get('tour-seen')) setTimeout(offerTour, 700); });
window.addEventListener('resize', () => { if (document.querySelector('#tour .tour-n')?.textContent) showStep(); });
