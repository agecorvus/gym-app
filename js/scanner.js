/* ══════════════════════════════════════════════════════════════
   MACHINE SCANNER — photo -> Gemini vision -> add to routine
══════════════════════════════════════════════════════════════ */
let scanResult = null;

function openScanner() {
  openTool('Scan a machine', `
    <p class="lib-s">Take a photo of a gym machine. The photo is sent to the AI (Google Gemini) only when you choose it. Avoid getting other people in the shot.</p>
    <input type="file" id="scan-file" accept="image/*" capture="environment" hidden onchange="scanMachine(this.files[0])">
    <button class="btn btn-primary btn-full" onclick="document.getElementById('scan-file').click()">📷 Take or choose a photo</button>
    <div id="scan-out"></div>`);
}

/* Validates the model's answer; returns null if it is not a usable machine result */
function parseScan(text) {
  let j;
  try { j = JSON.parse(String(text).replace(/```json|```/g, '').trim()); } catch (e) { return null; }
  if (!j || j.is_machine !== true || !clean(j.name)) return null;
  const list = a => (Array.isArray(a) ? a : []).map(x => clean(x, 160)).filter(Boolean).slice(0, 5);
  const groups = ['Chest','Back','Shoulders','Biceps','Triceps','Legs','Hamstrings','Glutes','Forearms','Abs','Cardio'];
  const t = j.type === 'time' ? 'tiempo' : 'peso';
  return {key:'scan', n:clean(j.name, 60), g:groups.includes(j.muscle) ? j.muscle : 'Legs',
    sec:list(j.secondary).join(', '), steps:list(j.steps), mistakes:list(j.mistakes),
    t, s:intIn(j.sets, 1, 8, 3), r:intIn(j.reps, 1, 3600, t === 'tiempo' ? 600 : 10)};
}

async function scanMachine(file) {
  if (!file) return;
  const out = document.getElementById('scan-out');
  out.innerHTML = '<div class="empty-state">Analysing the photo…</div>';
  try {
    const image = await resizeImage(file);
    const goals = DB.goals(), goal = DB.get('goalText') || 'build muscle';
    scanResult = parseScan(await askAI({
      image, json: true, maxTokens: 1500,
      messages: [{role:'user', content:`Identify the gym machine or equipment in this photo. My goal: ${clean(goal)}. Return ONLY JSON: {"is_machine":true,"name":"common English name","muscle":"one of Chest, Back, Shoulders, Biceps, Triceps, Legs, Hamstrings, Glutes, Forearms, Abs, Cardio","secondary":["..."],"steps":["3 to 5 short how-to steps"],"mistakes":["2 or 3 common mistakes"],"type":"weight or time","sets":3,"reps":10}. If there is no gym equipment or you cannot tell, return {"is_machine":false}.`}]
    }));
    if (!scanResult) {
      out.innerHTML = '<div class="empty-state">I could not recognise a machine.<br>Get the whole machine in the frame, with good light.</div>';
      return;
    }
    const x = scanResult, today = activeDay;
    out.innerHTML = `
      <div class="scan-card">
        <div class="lib-n">${x.n}</div>
        <div class="lib-s">Main: ${x.g}${x.sec ? ' · Also: ' + x.sec : ''}</div>
        <div class="card-title">How to use it</div><ol>${x.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="card-title">Common mistakes</div><ul>${x.mistakes.map(s => `<li>${s}</li>`).join('')}</ul>
        <p class="lib-s">AI can be wrong. Check the label on the machine or ask gym staff.</p>
        <a class="btn btn-ghost btn-full vid-btn" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent('how to use ' + x.n + ' gym machine')}">▶ Watch a video of how to use it</a>
        <div class="f-3">
          <label class="lib-s">Sets<input class="inp" type="number" id="sc-s" value="${x.s}" min="1" max="10"></label>
          <label class="lib-s">${x.t === 'tiempo' ? 'Seconds' : 'Reps'}<input class="inp" type="number" id="sc-r" value="${x.r}" min="1" max="3600"></label>
          <label class="lib-s">Day<select class="inp" id="sc-d">${WEEK.map(d => `<option value="${d}"${d === today ? ' selected' : ''}>${DAY_NAME[d]}</option>`).join('')}</select></label>
        </div>
        <button class="btn btn-primary btn-full" onclick="addScanned()">Add to my routine</button>
      </div>`;
  } catch (e) {
    out.innerHTML = `<div class="empty-state">${esc(e.message === 'bad image' ? 'That file is not a readable photo.' : aiErrorMsg(e))}</div>`;
  }
}

function addScanned() {
  const x = scanResult; if (!x) return;
  const day = document.getElementById('sc-d').value;
  addToDay(day, {...x, s:intIn(document.getElementById('sc-s').value, 1, 10, x.s), r:intIn(document.getElementById('sc-r').value, 1, 3600, x.r), tip:x.steps[0]});
  closeTool();
}
