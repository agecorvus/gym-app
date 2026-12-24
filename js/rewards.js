/* Reward cards: a sealed card you open when you earn something.
   Weekly rewards look at the last 7 days; achievements get a card too. */
const WEEKLY = {
  fuel:    {em:'🥗', n:'On-target eating', msg:'This week you ate just what you needed.',
            hit:(d, g) => d.k >= g.k * .9 && d.k <= g.k * 1.1 && d.p >= g.p * .9},
  protein: {em:'💪', n:'Protein on point', msg:'Your muscles got the protein they needed this week.', hit:(d, g) => d.p >= g.p},
  train:   {em:'🔥', n:'Training week', msg:'You showed up and trained this week.'},
  water:   {em:'💧', n:'Well hydrated', msg:'You kept your water up this week.', hit:(d, g) => d.w >= g.w},
};
const REWARD_DAYS = 3;

function lastWeekDays() {
  const keys = new Set([...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return dayKey(d); }));
  const food = {}, trained = new Set();
  DB.allW().forEach(w => {
    Object.entries(w.nutr || {}).forEach(([k, v]) => { if (keys.has(k)) food[k] = v; });
    Object.values(w.ex || {}).forEach(e => { if (e.done && e.at && keys.has(dayKey(e.at))) trained.add(dayKey(e.at)); });
  });
  return {food:Object.values(food), trained:trained.size};
}

/* Adds the cards earned since last time: at most one of each weekly kind per week */
function collectRewards(newAchs) {
  const list = DB.get('rewards') || [], week = DB.wkId(), g = DB.goals(), days = lastWeekDays();
  const before = JSON.stringify(list);
  Object.entries(WEEKLY).forEach(([type, r]) => {
    const n = r.hit ? days.food.filter(d => r.hit(d, g)).length : days.trained;
    if (n < REWARD_DAYS) return;
    const old = list.find(x => x.id === type + '_' + week);
    if (!old) list.push({id:type + '_' + week, type, week, n});
    else if (!old.open) old.n = n;
  });
  (newAchs || []).forEach(a => { if (!list.some(x => x.id === a.id)) list.push({id:a.id, ach:true}); });
  if (JSON.stringify(list) !== before) DB.set('rewards', list);
  renderRewards();
  queueReward();
}

/* A badge earned before cards existed gets its card the first time it is tapped */
function openAchCard(id) {
  const list = DB.get('rewards') || [];
  if (!list.some(x => x.id === id)) { list.push({id, ach:true, seen:true}); DB.set('rewards', list); }
  showReward(id);
  renderRewards();
}

function rewardInfo(x) {
  if (!x.ach) return WEEKLY[x.type] && {...WEEKLY[x.type], days:x.n};
  const a = ACHS.find(a => a.id === x.id);
  return a && {em:a.em, n:a.n, msg:unitText(a.desc), ach:true};
}

function renderRewards() {
  const box = document.getElementById('rewards-list');
  if (!box) return;
  const list = (DB.get('rewards') || []).filter(rewardInfo).reverse().slice(0, 8);
  box.innerHTML = list.length ? list.map(x => {
    const r = rewardInfo(x);
    return `<button type="button" class="rw-row${x.open ? '' : ' new'}" onclick="showReward('${x.id}')"><span class="rw-ico">${x.open ? r.em : '🎁'}</span><span class="rw-name">${x.open ? r.n : 'You have a reward'}</span><span class="rw-go">${x.open ? '' : 'Tap to open'}</span></button>`;
  }).join('') : '<div class="sf-hint" style="margin:0">Log your meals and finish your workouts to earn a card.</div>';
}

/* Offers the newest sealed card once, when nothing else is on screen */
let rewardTimer = null;
function queueReward(tries = 0) {
  clearTimeout(rewardTimer);
  rewardTimer = setTimeout(() => {
    const x = (DB.get('rewards') || []).filter(x => !x.open && !x.seen && rewardInfo(x)).sort((a, b) => !!a.ach - !!b.ach)[0];
    if (!x) return;
    const busy = document.querySelector('#splash, #tour, #reward, [id$="-bg"].on, [id$="-bg"].open') || document.documentElement.classList.contains('assembling');
    if (busy) { if (tries < 120) queueReward(tries + 1); return; }
    (DB.get('rewards') || []).forEach(y => markReward(y.id, 'seen'));   // one pop-up; the rest wait in Progress
    showReward(x.id);
  }, 1000);
}

function markReward(id, field) {
  const list = DB.get('rewards') || [], x = list.find(x => x.id === id);
  if (x && !x[field]) { x[field] = true; DB.set('rewards', list); }
}

function showReward(id) {
  const x = (DB.get('rewards') || []).find(x => x.id === id), r = x && rewardInfo(x);
  if (!r) return;
  markReward(id, 'seen');
  document.getElementById('reward')?.remove();
  const el = document.createElement('div');
  el.id = 'reward'; el.className = 'reward';
  el.innerHTML = `<div class="rw-card" role="dialog" aria-modal="true">
      <button type="button" class="rw-sealed">
        <span class="rw-ribbon"></span><span class="rw-gift">🎁</span>
        <span class="rw-t">You have a reward</span><span class="rw-sub">Tap to open</span>
      </button>
      <div class="rw-prize" hidden>
        <div class="rw-medal">${r.em}</div>
        <div class="rw-hello">${r.ach ? 'Achievement unlocked' : 'Congratulations!'}</div>
        <div class="rw-title">${r.n}</div>
        <div class="rw-msg">${r.msg}</div>
        ${r.days ? `<div class="rw-days"><b>${r.days}</b> <span>days this week</span></div>` : ''}
        <button type="button" class="btn btn-primary btn-full rw-save">Save card</button>
      </div>
    </div>
    <button type="button" class="rw-close">Later</button>`;
  document.body.appendChild(el);
  const close = el.querySelector('.rw-close'), sealed = el.querySelector('.rw-sealed'), card = el.querySelector('.rw-card');
  close.onclick = () => el.remove();
  const open = () => {
    sealed.hidden = true;
    el.querySelector('.rw-prize').hidden = false;
    close.textContent = 'Close';
    markReward(id, 'open');
    renderRewards();
  };
  sealed.onclick = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return open();
    sealed.onclick = null;
    card.animate([{transform:'none'}, {transform:'rotateY(90deg) scale(1.06)'}], {duration:260, easing:'ease-in'}).onfinish = () => {
      open(); confetti(el);
      card.animate([{transform:'rotateY(-90deg) scale(1.06)'}, {transform:'none'}], {duration:420, easing:'cubic-bezier(.2,1.5,.4,1)'});
    };
  };
  el.querySelector('.rw-save').onclick = () => saveRewardCard(r);
}

function confetti(el) {
  const colors = ['#ff9d5c', '#ffd166', '#34c759', '#5ac8fa', '#f5f5f7'];
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i');
    p.className = 'rw-conf'; p.style.background = colors[i % colors.length];
    el.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    p.animate([
      {transform:'translate(0,0) rotate(0)', opacity:1},
      {transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${Math.random() * 540}deg)`, opacity:1, offset:.55},
      {transform:`translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 220}px) rotate(${Math.random() * 900}deg)`, opacity:0}
    ], {duration:1300 + Math.random() * 700, easing:'cubic-bezier(.15,.7,.4,1)', fill:'forwards'}).onfinish = () => p.remove();
  }
}

/* The card as a picture, to share or keep */
function saveRewardCard(r) {
  const t = s => (typeof DICT !== 'undefined' && DICT && DICT[s]) || s;
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), font = getComputedStyle(document.body).fontFamily;
  const bg = x.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#2b1708'); bg.addColorStop(1, '#000');
  x.fillStyle = bg; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = '#ff9d5c'; x.lineWidth = 8; x.beginPath(); x.roundRect(50, 50, 980, 1250, 48); x.stroke();
  x.textAlign = 'center'; x.direction = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
  let y = 0;
  const text = (s, size, weight, color, top) => {
    x.font = `${weight} ${size}px ${font}`; x.fillStyle = color; y = top;
    const words = s.includes(' ') ? s.split(/(?<= )/) : [...s];
    let line = '';
    words.forEach(w => { if (line && x.measureText(line + w).width > 860) { x.fillText(line.trim(), 540, y); y += size * 1.25; line = ''; } line += w; });
    x.fillText(line.trim(), 540, y);
  };
  text(r.em, 260, 400, '#fff', 410);
  text(t(r.ach ? 'Achievement unlocked' : 'Congratulations!'), 56, 600, '#ff9d5c', 570);
  text(t(r.n), 92, 800, '#f5f5f7', 700);
  text(t(r.msg), 46, 400, '#d1d1d6', y + 110);
  if (r.days) text(r.days + ' ' + t('days this week'), 52, 700, '#ff9d5c', y + 140);
  text('Gym App', 40, 700, '#98989f', 1240);
  c.toBlob(async blob => {
    const file = new File([blob], 'gym-app-reward.png', {type:'image/png'});
    if (navigator.canShare && navigator.canShare({files:[file]})) {
      try { await navigator.share({files:[file]}); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
}
