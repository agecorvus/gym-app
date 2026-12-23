/* ══════════════════════════════════════════════════════════════
   AI COACH — optional, off by default. Sends a small summary (no name).
══════════════════════════════════════════════════════════════ */
const coachBox = document.getElementById('coach-on');
coachBox.checked = DB.get('coach') === true;
coachBox.addEventListener('change', () => DB.set('coach', coachBox.checked));

function coachSummary() {
  const g = DB.goals(), week = DB.gw(DB.wkId()) || {ex:{}};
  const days = WEEK.filter(d => R[d].ex.length).map(d => {
    const items = R[d].ex.map(e => {
      const sv = week.ex[e.id] || {};
      return `${e.n} ${e.s}x${e.r || 'max'}${sv.weight ? ' @' + sv.weight + 'kg' : ''}${sv.done ? ' (done)' : ''}`;
    });
    return `${DAY_NAME[d]}: ${items.join('; ')}`;
  });
  const bw = Object.entries(DB.getBW()).sort().slice(-5).map(([d, v]) => `${d} ${v}kg`);
  return `${imperial() ? 'The user uses pounds and feet: give weights in lb.\n' : ''}Daily goals: ${g.k} kcal, ${g.p}g protein, ${g.w}L water.\n${bw.length ? 'Body weight: ' + bw.join(', ') + '.\n' : ''}This week:\n${days.join('\n')}`.slice(0, 5000);
}

function coachContext() {
  return coachBox.checked ? '\nAct as my personal coach. Base advice on this data and do not invent numbers:\n' + coachSummary() : '';
}

function weeklyReview() {
  if (!coachBox.checked) { toast('Turn on Coach mode first', 'r'); return; }
  quickMsg('Review my week: what went well, what to change, and what to do next session.');
}
