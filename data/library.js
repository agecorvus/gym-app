/* Exercise library (written for Gym App). Fields: key, name, Spanish name, muscle, secondary, equipment, type (peso|reps|tiempo), sets, reps, tip */
const LIBRARY = `
bench|Barbell bench press|Press banca|Chest|Triceps, shoulders|Barbell|peso|4|8|Keep shoulder blades pinned and feet planted
dbbench|Dumbbell bench press|Press banca mancuernas|Chest|Triceps, shoulders|Dumbbells|peso|3|10|Lower until elbows are just below the bench
pi|Incline dumbbell press|Press inclinado mancuernas|Chest|Shoulders, triceps|Dumbbells|peso|3|10|Set the bench at about 30 degrees
chestpress|Chest press machine|Press de pecho en máquina|Chest|Triceps|Machine|peso|3|12|Handles level with mid chest
pecdeck|Pec deck|Contractora|Chest|Shoulders|Machine|peso|3|12|Keep a soft bend in the elbows
ap|High cable fly|Aperturas en polea alta|Chest|Shoulders|Cable|peso|3|15|Hug a tree, do not press
crp|Cable crossover|Cruces polea pecho|Chest|Shoulders|Cable|peso|3|12|Meet hands in front of your hips
pushup|Push-up|Flexiones|Chest|Triceps, abs|Bodyweight|reps|3|12|Body in one straight line
jp|Lat pulldown|Jalón al pecho|Back|Biceps|Cable|peso|4|10|Pull elbows down to your ribs
rpb|Seated cable row|Remo polea baja|Back|Biceps|Cable|peso|3|12|Do not rock your torso
rb|Barbell row|Remo con barra|Back|Biceps, hamstrings|Barbell|peso|4|8|Hinge and keep the back flat
dbrow|One-arm dumbbell row|Remo con mancuerna|Back|Biceps|Dumbbells|peso|3|10|Pull towards your hip
machrow|Chest-supported row machine|Remo en máquina|Back|Biceps|Machine|peso|3|12|Chest stays on the pad
pullup|Pull-up|Dominadas|Back|Biceps|Bodyweight|reps|3|6|Start from a full hang
assist|Assisted pull-up machine|Dominadas asistidas|Back|Biceps|Machine|peso|3|8|More weight means more help
pull|Cable pullover|Pullover polea alta|Back|Triceps|Cable|peso|3|15|Arms nearly straight
pm|Dumbbell shoulder press|Press militar mancuernas|Shoulders|Triceps|Dumbbells|peso|4|10|Do not arch your lower back
ohp|Barbell overhead press|Press militar con barra|Shoulders|Triceps, abs|Barbell|peso|4|6|Squeeze glutes and press straight up
spm|Shoulder press machine|Press de hombro en máquina|Shoulders|Triceps|Machine|peso|3|10|Seat so handles start at shoulder height
pa|Arnold press|Press Arnold|Shoulders|Triceps|Dumbbells|peso|3|10|Rotate as you press
el|Lateral raise|Elevaciones laterales|Shoulders||Dumbbells|peso|4|20|Lead with the elbows
cablelat|Cable lateral raise|Elevación lateral en polea|Shoulders||Cable|peso|3|15|Slow on the way down
fp|Face pull|Facepull|Shoulders|Back|Cable|peso|4|15|Pull the rope to your forehead
revpec|Reverse pec deck|Pájaros en máquina|Shoulders|Back|Machine|peso|3|15|Open with the elbows
cbb|EZ-bar curl|Curl bíceps barra Z|Biceps|Forearms|Barbell|peso|3|12|Elbows stay by your sides
dbcurl|Dumbbell curl|Curl con mancuernas|Biceps|Forearms|Dumbbells|peso|3|12|Turn palms up as you lift
mar|Hammer curl|Curl martillo|Biceps|Forearms|Dumbbells|peso|3|12|Thumbs stay on top
preacher|Preacher curl machine|Curl en banco Scott|Biceps||Machine|peso|3|12|Do not lock out hard
cablecurl|Cable curl|Curl en polea|Biceps|Forearms|Cable|peso|3|12|Keep constant tension
et|Rope triceps pushdown|Extensión tríceps cuerda|Triceps||Cable|peso|3|12|Split the rope at the bottom
pf|Skull crusher|Press francés|Triceps||Barbell|peso|3|12|Upper arms stay still
ohext|Overhead dumbbell extension|Extensión sobre la cabeza|Triceps||Dumbbells|peso|3|12|Elbows point forward
fon|Parallel bar dips|Fondos en paralelas|Triceps|Chest, shoulders|Bodyweight|reps|3|8|Stop when shoulders reach elbow height
benchdip|Bench dips|Fondos en banco|Triceps|Chest|Bodyweight|reps|3|12|Stay close to the bench
squat|Barbell back squat|Sentadilla con barra|Legs|Glutes, abs|Barbell|peso|4|6|Brace before you descend
sm|Machine squat|Sentadilla máquina|Legs|Glutes|Machine|peso|4|10|Knees follow your toes
hack|Hack squat|Sentadilla hack|Legs|Glutes|Machine|peso|3|10|Back flat on the pad
goblet|Goblet squat|Sentadilla goblet|Legs|Glutes, abs|Dumbbells|peso|3|12|Elbows go inside the knees
pp|Leg press|Prensa piernas|Legs|Glutes|Machine|peso|3|15|Do not lock your knees
sb|Bulgarian split squat|Sentadilla búlgara|Legs|Glutes|Dumbbells|peso|3|12|Front foot far enough forward
ec|Leg extension|Extensión cuadríceps|Legs||Machine|peso|4|15|Pause at the top
zan|Walking lunges|Zancadas caminando|Legs|Glutes|Dumbbells|peso|3|20|Long steps, upright torso
gp|Standing calf raise|Gemelos de pie|Legs||Machine|peso|5|20|Full stretch at the bottom
gs|Seated calf raise|Gemelos sentado|Legs||Machine|peso|4|20|Pause in the stretch
pmr|Romanian deadlift|Peso muerto rumano|Hamstrings|Glutes, back|Barbell|peso|4|10|Push hips back
dbrdl|Dumbbell Romanian deadlift|Peso muerto rumano mancuernas|Hamstrings|Glutes|Dumbbells|peso|3|10|Weights slide along your legs
cfs|Seated leg curl|Curl femoral sentado|Hamstrings||Machine|peso|4|15|Hips stay down
cft|Lying leg curl|Curl femoral tumbado|Hamstrings||Machine|peso|4|12|Do not lift your hips
ht|Hip thrust|Hip thrust|Glutes|Hamstrings|Barbell|peso|4|12|Chin tucked, ribs down
bridge|Glute bridge|Puente de glúteo|Glutes|Hamstrings|Bodyweight|reps|3|15|Squeeze for one second
kickback|Cable glute kickback|Patada de glúteo en polea|Glutes||Cable|peso|3|15|Do not arch the back
abductor|Hip abduction machine|Abductores en máquina|Glutes||Machine|peso|3|15|Control the return
cm|Wrist curl|Curl de muñeca|Forearms||Dumbbells|peso|3|20|Only the wrists move
cmi|Reverse wrist curl|Curl muñeca inverso|Forearms||Dumbbells|peso|3|15|Use a light weight
pg|Farmer's walk|Paseo del granjero|Forearms|Back, abs|Dumbbells|tiempo|3|60|Stand tall and grip hard
cb|Dead hang|Colgarse de barra|Forearms|Back|Bodyweight|tiempo|3|30|Relax the shoulders slightly
pl|Plank|Plancha|Abs|Shoulders|Bodyweight|tiempo|3|40|Squeeze glutes, do not sag
lr|Leg raises|Elevaciones de piernas|Abs||Bodyweight|reps|3|12|Lower back stays down
crunch|Cable crunch|Crunch en polea|Abs||Cable|peso|3|15|Curl ribs towards hips
abmach|Ab crunch machine|Máquina de abdominales|Abs||Machine|peso|3|15|Exhale as you crunch
rt|Russian twist|Giros rusos|Abs||Bodyweight|reps|3|12|Rotate the ribs, not just arms
mc|Mountain climbers|Escaladores|Abs|Shoulders|Bodyweight|reps|3|14|Hips stay low
cinta|Treadmill|Cinta de correr|Cardio||Machine|tiempo|1|1800|Warm up before raising speed
bike|Stationary bike|Bicicleta estática|Cardio|Legs|Machine|tiempo|1|1200|Slight knee bend at the bottom
rower|Rowing machine|Remo ergómetro|Cardio|Back, legs|Machine|tiempo|1|600|Legs, then body, then arms
ellip|Elliptical|Elíptica|Cardio|Legs|Machine|tiempo|1|1200|Keep your heels down
stairs|Stair climber|Escaladora|Cardio|Glutes|Machine|tiempo|1|900|Do not lean on the rails
burpee|Burpees|Burpees|Cardio|Legs, chest|Bodyweight|reps|3|10|Step back if jumping is too much
`.trim().split('\n').map(l => { const [key,n,es,g,sec,eq,t,s,r,tip] = l.split('|'); return {key,n,es,g,sec,eq,t,s:+s,r:+r,tip}; });
