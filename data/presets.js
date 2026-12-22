/* Starting weeks for the demo accounts, so each person sees a different routine.
   Applied once, the first time that account logs in and has no saved data yet.
   Keys refer to data/library.js. Contains no passwords. */
const PRESETS = {
  vuong: [
    ['Push A', 'bench pi spm el et ek0054'],
    ['Pull A', 'jp rb rpb fp cbb mar'],
    ['Legs A', 'squat pp pmr ec cft gp'],
    ['Push B', 'dbbench ek0031 pa ap ek0205 ohext'],
    ['Pull B', 'pullup dbrow ek0029 revpec dbcurl ek0211'],
    ['Legs B', 'hack sb ht ek0120 gs lr'],
    ['Easy day', 'bike pl'],
  ],
  marcus: [
    ['Upper A', 'ek0043 rb pm jp cbb et'],
    ['Lower A', 'squat pmr pp ek0120 gp crunch'],
    ['Cardio + core', 'cinta rower pl lr'],
    ['Upper B', 'dbbench machrow ohp cablelat mar pf'],
    ['Lower B', 'hack ek0138 ht ec gs rt'],
    ['Light cardio', 'ellip ek0291'],
    ['Rest day', ''],
  ],
  jesslyn: [
    ['Glutes', 'ht ek0134 kickback abductor bridge ek0111'],
    ['Upper body light', 'pm jp cablelat dbcurl ek0205 pl'],
    ['Legs', 'goblet pp pmr ec cfs gs'],
    ['Cardio + core', 'bike stairs crunch lr rt'],
    ['Glutes B', 'sb dbrdl ek0129 ek0157 ek0111 kickback'],
    ['Full body light', 'pushup rpb pa ek0291'],
    ['Walk', 'cinta'],
  ],
  mathias: [
    ['Push + core', 'pushup benchdip fon lr pl'],
    ['Pull + conditioning', 'ek0086 ek0188 mc burpee rt'],
    ['Back + glutes', 'ek0105 bridge ek0287 ek0113 cb'],
    ['Strength skills', 'pushup assist fon ek0291 pg'],
    ['Full body circuit', 'burpee goblet ek0137 mc pl'],
    ['Cardio', 'cinta rower'],
    ['Rest day', ''],
  ],
};

function applyPreset(username) {
  const plan = PRESETS[String(username || '').toLowerCase()];
  if (!plan) return false;
  const routine = {}, names = {};
  WEEK.forEach((d, i) => {
    const [title, keys] = plan[i] || ['Rest day', ''];
    names[d] = title;
    routine[d] = keys.split(' ').filter(Boolean).map(k => libItem(k)).filter(Boolean).map(e => {
      const x = {id: `${e.key}_${d.slice(0, 3).toLowerCase()}_p`, n: e.n, s: e.s, r: e.r, t: e.t, g: e.g, kcal: e.kcal || 12};
      if (e.tip) x.nota = e.tip;
      return x;
    });
  });
  DB.set('routine', routine); DB.set('routine_names', names);
  return true;
}
