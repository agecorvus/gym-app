/* Exercise illustrations: Everkinetic, CC BY-SA 4.0 (see assets/art/LICENSE.md) */
const ART = {
  "barbell bench press":"0042",
  "dumbbell bench press":"0055",
  "incline dumbbell press":"0061",
  "chest press machine":"0066",
  "high cable fly":"0048",
  "cable crossover":"0048",
  "push-up":"0077",
  "push-ups to failure":"0077",
  "lat pulldown":"0096",
  "seated cable row":"0025",
  "barbell row":"0026",
  "pull-up":"0087",
  "pull-ups / close pulldown":"0087",
  "cable pullover":"0092",
  "barbell overhead press":"0004",
  "dumbbell shoulder press":"0038",
  "lateral raise":"0018",
  "ez-bar curl":"0226",
  "dumbbell curl":"0224",
  "hammer curl":"0227",
  "preacher curl machine":"0236",
  "cable curl":"0212",
  "rope triceps pushdown":"0206",
  "skull crusher":"0183",
  "overhead dumbbell extension":"0192",
  "parallel bar dips":"0172",
  "bench dips":"0162",
  "barbell back squat":"0122",
  "machine squat":"0124",
  "hack squat":"0123",
  "leg press":"0127",
  "high-foot leg press":"0127",
  "leg extension":"0142",
  "walking lunges":"0121",
  "standing calf raise":"0282",
  "seated calf raise":"0279",
  "romanian deadlift":"0118",
  "dumbbell romanian deadlift":"0118",
  "seated leg curl":"0119",
  "lying leg curl":"0117",
  "glute bridge":"0109",
  "cable glute kickback":"0112",
  "hip abduction machine":"0156",
  "leg raises":"0021",
  "cable crunch":"0288",
  "flutter kicks":"0116",
};

function artId(name) { return ART[String(name || '').trim().toLowerCase()] || ''; }

/* Round thumbnail; exercises without a drawing show their first letter */
function thumb(name) {
  const id = artId(name);
  if (id) return `<img src="assets/art/${id}-r.svg" alt="" loading="lazy">`;
  return `<span class="em">${String(name || '?').replace(/[<>&"'`]/g, '').charAt(0).toUpperCase()}</span>`;
}
