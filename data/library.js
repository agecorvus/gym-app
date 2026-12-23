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
ek0005|Shoulder Shrugs|Shoulder Shrugs|Shoulders||Dumbbells|peso|3|10|Stand with your feet shoulder width apart and a slight bend in your knees.
ek0014|Upright Barbell Rows|Upright Barbell Rows|Shoulders|Biceps, Upper Back|Barbell|peso|3|10|Stand with your feet shoulder width apart, your abs drawn in and back straight.
ek0015|Upright Cable Row|Upright Cable Row|Shoulders|Upper Back, Biceps|Cable|peso|3|10|Attach a straight bar to the pulley on the floor.
ek0030|Barbell Shrugs|Barbell Shrugs|Shoulders||Barbell|peso|3|10|Stand on the floor with your abs drawn in and your back straight.
ek0031|Incline Shoulder Press Dumbbell|Incline Shoulder Press Dumbbell|Shoulders||Dumbbells|peso|3|10|Lie down on an incline bench with your feet flat on the floor and grasp the dumbbells.
ek0035|Seated Rear Lateral Cable Raise|Seated Rear Lateral Cable Raise|Shoulders||Cable|peso|3|10|Sit on the edge of a bench with your feet on the floor in front of you.
ek0032|Bent Over Rear Deltoid Raise With Head On Bench|Bent Over Rear Deltoid Raise With Head On Bench|Shoulders||Dumbbells|peso|3|10|Rest your forehead on an incline bench in oder to stabilise your movements so you are bent...
ek0013|Smith Machine Upright Row|Smith Machine Upright Row|Shoulders|Biceps, Upper Back|Machine|peso|3|10|Stand with your feet shoulder width apart and your abs drawn in.
ek0008|Front Cable Raises|Front Cable Raises|Shoulders|Chest, Forearm|Cable|peso|3|10|Place the pulley on the setting just above the floor.
ek0016|Dumbbell Upright Rows|Dumbbell Upright Rows|Shoulders|Biceps, Upper Back|Dumbbells|peso|3|10|Grasp a dumbbell in each hand with an overhand grip (palms facing downwards) and hold them...
ek0043|Incline Bench Press|Incline Bench Press|Chest|Triceps|Barbell|peso|3|10|Lie flat on an incline bench set at a 45 degree angle, with your feet shoulder width apart.
ek0049|Close Grip Barbell Bench Press|Close Grip Barbell Bench Press|Chest|Triceps, Shoulders|Barbell|peso|3|10|Lie on a flat bench with your feet flat on the floor, keep your back flat on the bench.
ek0051|Decline Barbell Bench Press|Decline Barbell Bench Press|Chest|Triceps, Shoulders|Barbell|peso|3|10|Lie on a decline bench with your head lower than your feet.
ek0052|Decline Dumbbell Bench Press|Decline Dumbbell Bench Press|Chest|Triceps, Shoulders|Dumbbells|peso|3|10|Grasp the dumbbells your hands and lie on a decline bench with your head lower than your feet.
ek0053|Decline Dumbbell Flys|Decline Dumbbell Flys|Chest|Shoulders|Dumbbells|peso|3|10|Lie on a decline bench with your head lower than your body and your feet firmly on the ground.
ek0054|Chest Dips|Chest Dips|Chest|Triceps, Shoulders|Bodyweight|reps|3|10|Stand in between the parallel bars.
ek0056|Dumbbell Flys|Dumbbell Flys|Chest|Shoulders, Triceps|Dumbbells|peso|3|10|Lie on a flat bench with a dumbbell in each hand and your feet firmly on the ground.
ek0057|Flat Bench Cable Flys|Flat Bench Cable Flys|Chest|Shoulders|Cable|peso|3|10|<h3> Steps</h3>
ek0060|Incline Cable Flys|Incline Cable Flys|Chest|Biceps, Triceps, Forearm|Cable|peso|3|10|Place an incline bench set at a 45 degree angle between two cable towers.
ek0062|Incline Dumbbell Flys|Incline Dumbbell Flys|Chest|Shoulders|Dumbbells|peso|3|10|Lie on an incline bench set a 45 degree angle with a dumbbell in each hand and your feet...
ek0079|Straight Arm Dumbbell Pullover|Straight Arm Dumbbell Pullover|Chest|Triceps, Lats, Shoulders|Dumbbells|peso|3|10|Lie on a flat bench with your feet flat on the floor and your head at the end of the bench.
ek0082|Wide Grip Bench Press|Wide Grip Bench Press|Chest|Triceps, Shoulders|Barbell|peso|3|10|Lie flat on a bench with your feet flat on the floor.
ek0085|Decline Chest Press|Decline Chest Press|Chest|Shoulders, Triceps|Machine|peso|3|10|Adjust the seat of the machine so that the handles are near the lower portion of your chest.
ek0078|Smith Machine Bench Press|Smith Machine Bench Press|Chest|Shoulders, Triceps|Machine|peso|3|10|Place a flat bench in the middle of the Smith Machine, with the bar in line with the middle...
ek0081|Smith Machine Incline Bench Press|Smith Machine Incline Bench Press|Chest|Shoulders, Triceps|Machine|peso|3|10|Place an incline bench at a 45 degree angle in the middle of the Smith Machine.
ek0029|T-Bar Rows|T-Bar Rows|Back|Biceps, Shoulders|Machine|peso|3|10|Place your feet on either side of a T-Bar Machine.
ek0093|Underhand Pull downs|Underhand Pull downs|Back|Biceps|Cable|peso|3|10|Sitting upright with your abs drawn in grasp a Pull Down bar with and underhand grip...
ek0096|V Bar Pull Down|V Bar Pull Down|Back|Middle Back, Biceps|Cable|peso|3|10|Attach a V bar to the pull down pulley of a cable machine.
ek0092|Straight Arm Push Down|Straight Arm Push Down|Back|Triceps|Cable|peso|3|10|Grasp wide grip pull down bar with a wide grip so your hands are on the portion of the bar...
ek0099|Barbell Dead Lifts|Barbell Dead Lifts|Back|Hamstrings, Calves|Barbell|peso|3|10|Stand with your feet shoulder width apart so that your feet are under the bar.
ek0103|Hyperextensions|Hyperextensions|Back|Hamstrings, Core|Other|peso|3|10|Adjust the hyperextension bench so that your ankles are tucked under the footpads and your...
ek0105|Supermans|Supermans|Back|Core|Bodyweight|reps|3|10|Lie flat on your stomach with your arms stretched out in front of you.
ek0101|Barbell Good Mornings|Barbell Good Mornings|Back|Hamstrings|Barbell|peso|3|10|Place a barbell across your shoulders.
ek0107|Dumbbell Dead Lifts|Dumbbell Dead Lifts|Back|Calves, Hamstring|Dumbbells|peso|3|10|Grasp 2 dumbbells and stand with your feet shoulder width apart.
ek0086|Body Row|Body Row|Chest|Core, Neck, Back|Bodyweight|reps|3|10|Lie under a bar so that the bar is at mid chest level and your feet are firmly on the floor.
ek0115|Dumbbell Lunges|Dumbbell Lunges|Hamstrings|Gluts, Quadriceps, Calves|Dumbbells|peso|3|12|Grasp a dumbbell in each hand.
ek0128|Rear Lunges with Barbell|Rear Lunges with Barbell|Legs|Hip Abductors, Calves, Gluts, Hamstrings|Barbell|peso|3|12|Place a barbell on a rack at chest height.
ek0129|Rear Lunges with Dumbbell|Rear Lunges with Dumbbell|Legs|Calves, Hamstrings, Gluts, Hip Abductors|Dumbbells|peso|3|12|Grasp a dumbbell in each hand.
ek0133|Squat to Bench with Barbell|Squat to Bench with Barbell|Legs|Gluts, Calves, Hamstrings|Barbell|peso|3|12|Place a bench behind you.
ek0134|Step Ups with Barbell|Step Ups with Barbell|Legs|Hamstrings, Calves|Barbell|peso|3|12|Place a bench, box or step in front of you.
ek0137|Step Ups with Dumbbells|Step Ups with Dumbbells|Legs|Calves, Hamstrings|Dumbbells|peso|3|12|Place a bench, box or step in front of you.
ek0138|Front Squat with Barbell|Front Squat with Barbell|Legs|Hamstrings, Calves|Barbell|peso|3|12|The Front Squat works the same muscles as the rear squat without placing the weight of the...
ek0143|Narrow Stance Leg Press|Narrow Stance Leg Press|Legs|Calves, Hamstring|Machine|peso|3|12|Sit on a leg press machine with your feet on the crosspiece 6 inches apart, with your toes...
ek0157|Thigh Adductor|Thigh Adductor|Legs|Hamstrings|Machine|peso|3|12|Sit on the machine and place your knees against the pads.
ek0158|Weighted Sissy Squat with Weight Plate|Weighted Sissy Squat with Weight Plate|Legs||Other|peso|3|12|Don't let the name of this exercise fool you, it is a an assisted squat which effectively...
ek0124|Smith Machine Squats|Smith Machine Squats|Legs|Calves, Gluts, Hamstrings|Machine|peso|3|12|This exercise uses the Smith Machine to work the Quadriceps, Hamstrings, Calves and Glutes....
ek0273|Calves Press on Leg Machine|Calves Press on Leg Machine|Legs||Machine|peso|3|12|This exercise uses a Leg Press Machine to work your calves. You can perform this exercise...
ek0272|Seated Calf Raise with Barbell|Seated Calf Raise with Barbell|Legs||Barbell|peso|3|12|Place a block on the floor about one foot in front of a bench.
ek0275|Donkey Calf Raises|Donkey Calf Raises|Legs||Bodyweight|reps|3|12|Bend your waist and lean your arms against a weight rack or bench that is waist height.
ek0281|Standing Barbell Calf Raise|Standing Barbell Calf Raise|Legs||Barbell|peso|3|12|Place a block or two free weight plates on the floor.
ek0276|Seated One Leg Calf Raise with Dumbbell|Seated One Leg Calf Raise with Dumbbell|Legs||Dumbbells|peso|3|12|This version of a calf raise allows you to exercise each leg individually. This exercise is...
ek0151|Overhead Squat with Barbell|Overhead Squat with Barbell|Legs|Glutes, Calves, Hamstrings, Shoulders, L|Barbell|peso|3|12|Stand with your feet a bit wider than shoulder width apart with your toes pointed slightly...
ek0120|Standing Leg Curls|Standing Leg Curls|Hamstrings||Machine|peso|3|12|Standing at a leg curl machine adjust the rear footpad so it is just above your ankle.
ek0111|Body Leg Lifts|Body Leg Lifts|Glutes|Hamstring|Bodyweight|reps|3|12|Using a post or tall weight bench for balance stand straight with your abs drawn in.
ek0211|Biceps Curls with Barbell|Biceps Curls with Barbell|Biceps|Shoulders, Forearm|Barbell|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0213|Alternating Hammer Curl with Dumbbell|Alternating Hammer Curl with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|This exercise uses a hammering (up and down) motion to isolate the biceps.
ek0214|Alternating Incline Curl with Dumbbell|Alternating Incline Curl with Dumbbell|Biceps||Dumbbells|peso|3|12|Adjust an incline bench to a 45 degree angle.
ek0216|Hammer Curls with Rope and Cable|Hammer Curls with Rope and Cable|Biceps||Cable|peso|3|12|Using the rope with the cable machine allows you isolate the biceps with this version of...
ek0217|Preacher Curl with Cable|Preacher Curl with Cable|Biceps|Forearm|Cable|peso|3|12|Place a padded arm curl bench in front of a cable machine.
ek0218|Close Grip EZ Bar Curl with Barbell|Close Grip EZ Bar Curl with Barbell|Biceps|Forearm|Barbell|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0220|Concentration Curls with Dumbbell|Concentration Curls with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|Sit on the end of a flat bench with your feet flat and your legs spread apart.
ek0221|Cross Body Hammer Curl with Dumbbell|Cross Body Hammer Curl with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|While standing, grab a dumbbell in each arm with palms facing in.
ek0222|Drag Curl with Barbell|Drag Curl with Barbell|Biceps|Forearm|Barbell|peso|3|12|This exercise is credited to the late Vince Gironda, the “Iron Guru”. It not only blasts...
ek0223|Alternating Bicep Curl with Dumbbell|Alternating Bicep Curl with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|Steps
ek0225|Prone Incline Biceps Curl with Dumbbell|Prone Incline Biceps Curl with Dumbbell|Biceps||Dumbbells|peso|3|12|This exercise uses an incline bench to change your body’s position as you perform Biceps...
ek0229|High Cable Curls|High Cable Curls|Biceps|Triceps|Cable|peso|3|12|Place a flat bench next to a cable weigh stack.
ek0232|Lying Bicep Cable Curl|Lying Bicep Cable Curl|Biceps|Forearm|Cable|peso|3|12|Attach a short bar to a cable pulley set on the lowest setting.
ek0237|One Arm Preacher Curl with Dumbbell|One Arm Preacher Curl with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|A Preacher Curl uses a special bench to support the triceps and isolate the biceps to build...
ek0238|Overhead Curl with Cable|Overhead Curl with Cable|Biceps||Cable|peso|3|12|By using cable this exercise isolates and defines the biceps (arm) muscles.
ek0239|Preacher Curl with Barbell|Preacher Curl with Barbell|Biceps|Forearm|Barbell|peso|3|12|&nbsp;
ek0245|Spider Curl with Barbell|Spider Curl with Barbell|Biceps||Barbell|peso|3|12|This exercise uses the straight side of a Preacher Curl bench to increase the range of...
ek0251|Zottman Curl with Dumbbells|Zottman Curl with Dumbbells|Biceps|Forearm|Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your and your abs...
ek0253|Bicep Curl with Machine|Bicep Curl with Machine|Biceps|Forearm|Bodyweight|reps|3|12|Adjust the seat of the machine so your elbows are correctly aligned with the rotation axis.
ek0243|Seated Bicep Curl with Dumbbell|Seated Bicep Curl with Dumbbell|Biceps|Forearm|Dumbbells|peso|3|12|Sit on bench with your feet firmly on the floor and your back straight.
ek0165|Lying Tricep Extension with Cable|Lying Tricep Extension with Cable|Triceps||Cable|peso|3|12|This exercise uses cables to isolate and work the triceps (muscles on the back of the arms).
ek0166|One Arm Tricep Extension with Cable|One Arm Tricep Extension with Cable|Triceps||Cable|peso|3|12|Place a cable pulley on the highest setting and adjust a stirrup handle to the pulley.
ek0171|Tricep Dips using Machine|Tricep Dips using Machine|Triceps|Shoulders|Machine|peso|3|12|Adjust the seat of the machine so that the handles are equal with your elbows.
ek0175|JM Press|JM Press|Triceps|Shoulders|Barbell|peso|3|12|This exercise is named after the inventor, J.M. Blakley. This is an advanced exercise used...
ek0177|Kneeling Triceps Extension with Cable|Kneeling Triceps Extension with Cable|Triceps||Cable|peso|3|12|Place a bench sideways in front of a high pulley machine.
ek0189|Reverse Grip Triceps Pushdown|Reverse Grip Triceps Pushdown|Triceps||Cable|peso|3|12|Stand in front of a cable machine and attach a bar to a high pulley.
ek0193|Seated Overhead Triceps Extension with Barbell|Seated Overhead Triceps Extension with Barbell|Triceps||Barbell|peso|3|12|Sit on a short straight back chair with your feet firmly placed on the floor and your back...
ek0195|Smith Machine Close Grip Bench Press|Smith Machine Close Grip Bench Press|Triceps|Chest|Machine|peso|3|12|Place a flat bench in the middle of a Smith Machine.
ek0201|Standing Overhead Triceps Extension with Barbell|Standing Overhead Triceps Extension with Barbell|Triceps||Barbell|peso|3|12|Stand with your feet shoulder width apart, your back straight and your abs drawn in.
ek0204|Triceps Kickback with Dumbbell|Triceps Kickback with Dumbbell|Triceps||Dumbbells|peso|3|12|Standing along side a flat bench, bend your left knee and place it on the bench.
ek0205|Triceps Pushdown with Cable|Triceps Pushdown with Cable|Triceps||Cable|peso|3|12|Stand in front of a cable machine and attach a short bar to a high pulley.
ek0207|Triceps Pushdown with V Bar and Cable|Triceps Pushdown with V Bar and Cable|Triceps||Cable|peso|3|12|This exercise is the triceps pushdown uses a V shaped bar. Many people find this version...
ek0188|Close Triceps Pushup|Close Triceps Pushup|Triceps|Chest|Bodyweight|reps|3|12|This version of the Pushup isolates the tricep (back of the arm) muscles.
ek0210|Triceps Extensions using Machine|Triceps Extensions using Machine|Triceps||Machine|peso|3|12|Name: This exercise uses a machine to insure proper range of motion. This is a good...
ek0173|One Arm Triceps Extension with Dumbbell|One Arm Triceps Extension with Dumbbell|Triceps||Dumbbells|peso|3|12|Sit on a bench with your back straight and your abs drawn in.
ek0181|Lying Triceps Extension with Dumbbells|Lying Triceps Extension with Dumbbells|Triceps||Dumbbells|peso|3|12|Lay on a flat bench with your head at one end and your feet planted firmly on the floor.
ek0285|Ab Rollout with Barbell|Ab Rollout with Barbell|Abs|Lower Back, Shoulders|Barbell|peso|3|15|Place a barbell on the floor at your feet.
ek0286|Ab Rollout on Knees with Barbell|Ab Rollout on Knees with Barbell|Abs|Lower Back, Shoulders|Barbell|peso|3|15|This exercise works the abs and lower back and is the proper version of an “ab roller”....
ek0287|Bent Knee Hip Raise|Bent Knee Hip Raise|Abs||Bodyweight|reps|3|15|Lie on your back with your arms outstretched to your sides.
ek0289|Cross Body Crunch|Cross Body Crunch|Abs||Bodyweight|reps|3|15|Lie on your back and bring your knees up to a 60 degree angle, keep your feet flat on the...
ek0291|Crunches|Crunches|Abs||Bodyweight|reps|3|15|Lie on your back with your feet up on a bench and your knees bent at a 90 degree angle.
ek0292|Decline Crunch|Decline Crunch|Abs||Bodyweight|reps|3|15|Lie on a decline bench face up.
ek0293|Decline Oblique Crunch|Decline Oblique Crunch|Abs||Bodyweight|reps|3|15|This version of a decline crunch isolates the oblique (side) muscles of the abs.
ek0294|Side Bend with Dumbbell|Side Bend with Dumbbell|Abs||Dumbbells|peso|3|15|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0284|Air Bike|Air Bike|Abs||Bodyweight|reps|3|15|This exercise works your abs by raising your arms to meet your legs. The movements are...
ek0113|Side Plank|Side Plank|Abs||Bodyweight|tiempo|3|40|Lay on one side of your body with your legs straight and your forearm perpendicular to your...
ek0027|Stationary Abdominal Draw In|Stationary Abdominal Draw In|Abs|Core|Bodyweight|tiempo|3|40|Get down on a mat on your hands and knees, forming a four point rectangle or square shape.
ek0295|Stability Ball Abdominal Crunch|Stability Ball Abdominal Crunch|Abs||Bodyweight|reps|3|15|This crunch uses a Stability Ball. The ball allows you a better range of movement because...
ek0001|Static Neck Flexion and Extension|Static Neck Flexion and Extension|Back||Bodyweight|reps|3|12|An exercise to either build or warm-up front and back neck muscles.
ek0002|Static Neck Side Flexion|Static Neck Side Flexion|Back||Bodyweight|reps|3|12|Stand or sit with your head in neutral position.
ek0009|Shoulder Shrugs: Cable|Shoulder Shrugs: Cable|Back|Shoulders|Cable|peso|3|12|Attach a pulley to the lowest setting on cable machine.
ek0017|Bent-over Lateral Cable Raises|Bent-over Lateral Cable Raises|Shoulders|Back|Cable|peso|3|12|Grasp the handle of the low pulley with your right hand.
ek0019|Ball Wall Circles|Ball Wall Circles|Shoulders|Biceps, Triceps|Ball|reps|3|12|Stand upright with your feet shoulder width apart.
ek0020|Back Fly's with Exercise Band|Back Fly's with Exercise Band|Shoulders|Triceps, Back|Band|reps|3|12|Place an exercise band around a post or machine at mid chest height.
ek0022|Smith Machine Rear Deltoid Row|Smith Machine Rear Deltoid Row|Shoulders|Biceps|Smith machine|peso|3|12|This is an exercise for rear deltoid,shoulder, biceps and back strengthening.
ek0023|Lying Rear Lateral Raise|Lying Rear Lateral Raise|Shoulders||Dumbbells|peso|3|12|Place the dumbbells at he head of the bench.
ek0024|Rear Deltoid Row Dumbbell|Rear Deltoid Row Dumbbell|Shoulders|Biceps, Back|Dumbbells|peso|3|12|Place your right foot on the floor, rest your left knee and hand on a flat bench.
ek0028|Rear Deltoid Row Barbell|Rear Deltoid Row Barbell|Shoulders|Biceps|Barbell|peso|3|12|Place a barbell on the floor in front of you with the resided weights attached.
ek0033|Front Dumbbell Raise|Front Dumbbell Raise|Shoulders||Dumbbells|peso|3|12|Stand with a dumbbell in each hand with an overhand grip, your feet shoulder width apart...
ek0034|Internal Cable Rotation|Internal Cable Rotation|Shoulders|Biceps|Cable|peso|3|12|Sit on the floor with your body close to low cable pulley.
ek0037|Lying One Arm Rear Lateral Raise|Lying One Arm Rear Lateral Raise|Shoulders||Dumbbells|peso|3|12|Lay face down on a flat bench high enough for your arms to hang down to the floor.
ek0039|Upright Row: Dumbbell (One Arm)|Upright Row: Dumbbell (One Arm)|Shoulders|Back|Dumbbells|peso|3|12|Stand near a post or other stable tall object.
ek0041|Shoulder Shrugs: Smith Machine|Shoulder Shrugs: Smith Machine|Shoulders||Smith machine|peso|3|12|Place the barbell at waist height.
ek0044|Bench Press: Bands (Incline)|Bench Press: Bands (Incline)|Chest|Biceps|Band|reps|3|12|Securely fasten the band under the leg of a flat bench, near your head.
ek0045|Bent Arm Pullover|Bent Arm Pullover|Chest|Back, Shoulders, Triceps|Barbell|peso|3|12|Lie flat on a bench with your head hanging slightly over the end and your feet flat on the...
ek0046|Dumbbell Bent Arm Pullover|Dumbbell Bent Arm Pullover|Chest|Shoulders, Triceps, Back|Dumbbells|peso|3|12|Lie flat on a bench with your head hanging slightly over the end and your feet flat on the...
ek0050|Crossover with Bands|Crossover with Bands|Chest|Shoulders, Biceps|Band|reps|3|12|This is an exercise for chest, biceps and shoulder strengthening.
ek0058|Barbell Front Raise and Pullover|Barbell Front Raise and Pullover|Chest|Triceps, Shoulders|Barbell|peso|3|12|Lie on a flat bench and grasp a barbell using a medium grip (about 15” apart).
ek0059|Bench Press: Dumbbell (Incline, Hammer Grip)|Bench Press: Dumbbell (Incline, Hammer Grip)|Chest|Shoulders, Triceps|Dumbbells|peso|3|12|Grasp a dumbbell in each hand and lay on an incline bench set at a 45 degree angle.
ek0063|Incline Fly's with a Twist|Incline Fly's with a Twist|Chest|Shoulders|Dumbbells|peso|3|12|Lie on an incline bench set at a 45 degree angle with a dumbbell in each hand and your feet...
ek0064|Wide Grip Decline Barbell Pullover|Wide Grip Decline Barbell Pullover|Chest||Barbell|peso|3|12|Lie on a decline bench with your feet higher than your head and your feet firmly on the ground.
ek0067|Barbell Neck Press|Barbell Neck Press|Chest|Biceps|Barbell|peso|3|12|Lie on a flat bench with you feet planted firmly on the floor.
ek0068|Bench Press: Dumbbell (One Arm)|Bench Press: Dumbbell (One Arm)|Chest|Triceps, Shoulders|Dumbbells|peso|3|12|Lie flat on a bench with your feet placed firmly on the floor and your abs drawn in.
ek0069|Push Up: Bosu Ball|Push Up: Bosu Ball|Chest|Shoulders, Triceps|Ball|reps|3|12|Place the Bosu ball flat side down on the floor.
ek0070|One Arm Barbell Floor Press|One Arm Barbell Floor Press|Chest|Triceps|Barbell|peso|3|12|Lie flat on your back with your knees bent and your feet firmly on the floor.
ek0071|One Arm Flat Bench Fly's|One Arm Flat Bench Fly's|Chest||Dumbbells|peso|3|12|Lie on a flat bench with your free hand holding the bench.
ek0072|One Armed Biased Push Up|One Armed Biased Push Up|Chest|Triceps, Shoulders|Ball|reps|3|12|Arrange the ball so that as you begin the exercise, one hand on the Bosu ball and the other...
ek0075|Push Up: Bench (Feet Elevated)|Push Up: Bench (Feet Elevated)|Chest|Triceps, Shoulders|Bodyweight|reps|3|12|Place your feet on a bench at least 18” off the ground.
ek0076|Push Up: Exercise ball|Push Up: Exercise ball|Chest|Triceps, Shoulders|Ball|reps|3|12|Place your feet and shins flat on an Exercise Ball.
ek0083|Bench Press: Barbell (Decline, Wide Grip)|Bench Press: Barbell (Decline, Wide Grip)|Chest|Triceps, Shoulders|Barbell|peso|3|12|Lie on a decline bench with your head lower than your feet.
ek0090|Narrow Parallel Grip Chin-ups|Narrow Parallel Grip Chin-ups|Shoulders|Back|Bodyweight|reps|3|12|Grasp the bar with an supinated (overhand) grip so that your palms are facing.
ek0091|Wide Grip Chin Up|Wide Grip Chin Up|Back|Biceps|Bodyweight|reps|3|12|Grasp a chin up bar with a slightly wider than shoulder width grip.
ek0094|Upright Band Rows|Upright Band Rows|Back|Triceps, Shoulders|Band|reps|3|12|Stand on the band so that the handles are level with your upper thigh.
ek0095|Pull Down: Underhand|Pull Down: Underhand|Back|Biceps|Cable|peso|3|12|Sitting upright with your abs drawn in grasp a Pull Down bar with and underhand grip...
ek0098|Pullover On Stability Ball With Weight|Pullover On Stability Ball With Weight|Shoulders|Back|Dumbbells|peso|3|12|Grasp a Barbell or Dumbbell and sit on a Ball with your feet firmly placed on the floor.
ek0100|Dead Lifts: Smith Machine|Dead Lifts: Smith Machine|Back|Hamstrings, Legs|Smith machine|peso|3|12|Stand with your feet shoulder width apart so that your feet are under the bar.
ek0102|Good Mornings: Smith Machine|Good Mornings: Smith Machine|Back|Hamstrings|Smith machine|peso|3|12|Place a barbell across your shoulders.
ek0104|Back Extension on Stability Ball|Back Extension on Stability Ball|Back|Hamstrings|Ball|reps|3|12|Lie prone (on your stomach) on a Stability Ball with your toes firmly planted on the floor...
ek0114|Lunges: Barbell|Lunges: Barbell|Hamstrings|Glutes, Legs|Barbell|peso|3|12|Start by placing a barbell across your upper back, using a grip slightly wider than your...
ek0125|Hack Squat: Barbell|Hack Squat: Barbell|Legs|Hamstrings|Barbell|peso|3|12|This is another variation of the basic Squat that focuses primarily on the quadriceps or...
ek0126|Smith Machine Hack Squat|Smith Machine Hack Squat|Legs|Hamstrings, Glutes|Smith machine|peso|3|12|This is another variation of the basic Squat that focuses primarily on the quadriceps, or...
ek0130|Squats: Dumbbells|Squats: Dumbbells|Legs|Hamstrings|Dumbbells|peso|3|12|This is a great overall exercise for the lower body that uses dumbbells instead of a barbell.
ek0131|Side Squats: Barbell|Side Squats: Barbell|Legs|Hamstrings|Barbell|peso|3|12|Place a barbell on your shoulders and grasp it with a wide grip.
ek0132|Single Leg Squat with Barbell|Single Leg Squat with Barbell|Legs|Hamstrings|Barbell|peso|3|12|This is an advanced exercise and modification of the basic squat.
ek0135|Hip Adduction|Hip Adduction|Legs||Cable|peso|3|12|Stand alongside a cable pulley stack and attach a cuff to the pulley and your ankle.
ek0136|Squats: Dumbbells (to Bench)|Squats: Dumbbells (to Bench)|Legs|Hamstrings, Glutes|Dumbbells|peso|3|12|This is a great overall exercise for the lower body.
ek0139|Front Squat to Bench with Barbells|Front Squat to Bench with Barbells|Legs|Hamstrings|Barbell|peso|3|12|The Front Squat works the same muscles as the rear squat without placing the weight of the...
ek0140|Iron Cross: Dumbbell|Iron Cross: Dumbbell|Legs|Back, Glutes, Shoulders, Hamstrings|Dumbbells|peso|3|12|With a dumbbell in each hand, stand in a low squat stance, your feet shoulder width arms...
ek0141|Jefferson Squats: Barbell|Jefferson Squats: Barbell|Hamstrings||Barbell|peso|3|12|This is a rarely used exercise which is without question one of the best exercises for...
ek0144|Lying Squat|Lying Squat|Legs|Hamstrings|Machine|peso|3|12|Adjust the shoulder rack of the machine so that your feet comfortably reach the crosspiece...
ek0145|Narrow Stance Hack Squats|Narrow Stance Hack Squats|Legs|Hamstrings|Machine|peso|3|12|Like the Hack Squat, this exercise works the muscles of the leg.
ek0146|Narrow Stance Squat with Barbell|Narrow Stance Squat with Barbell|Legs|Glutes, Hamstrings|Barbell|peso|3|12|A great overall exercise for the lower body.
ek0147|One Leg Squat with Barbell|One Leg Squat with Barbell|Legs|Hamstrings, Glutes|Barbell|peso|3|12|The One Leg Squat isolates the muscles of the leg for optimal exercise.
ek0148|One Arm Snatch with Barbell|One Arm Snatch with Barbell|Legs|Shoulders, Hamstrings, Back, Abs|Barbell|peso|3|12|This is an advanced exercise that works most of the muscles of the body.
ek0150|Dead Lift: Barbell (One Arm Side)|Dead Lift: Barbell (One Arm Side)|Legs|Abs, Glutes, Hamstrings|Barbell|peso|3|12|This is an advanced exercise that works most of the muscles of the body.
ek0152|Pile Squat with Dumbbell|Pile Squat with Dumbbell|Legs|Hamstrings|Dumbbells|peso|3|12|Stand with your feet 2-4 inches wider than your shoulders, with your toes pointed out at a...
ek0154|Speed Squats: Barbell|Speed Squats: Barbell|Legs|Glutes, Hamstrings|Barbell|peso|3|12|This version of the squat uses an empty barbell and moves at a faster pace than the...
ek0155|Squats: Exercise Bands|Squats: Exercise Bands|Legs|Glutes, Hamstrings|Band|reps|3|12|Stand with your feet on the exercise bands with your feet shoulder width apart.
ek0160|Wide Stance Squat with Barbell|Wide Stance Squat with Barbell|Legs|Hamstrings|Barbell|peso|3|12|Lifting a barbell off of a weight rack, position it on your shoulders.
ek0161|Zecher Squats|Zecher Squats|Legs|Glutes, Hamstrings|Barbell|peso|3|12|This variation of squat is similar to a Front Squat, it works to build the upper muscles of...
ek0163|Incline Pushdown with Cable|Incline Pushdown with Cable|Triceps||Cable|peso|3|12|This exercise uses cables to isolate and work the triceps (muscles on the back of the arms).
ek0164|Triceps Extension: Cable (Incline)|Triceps Extension: Cable (Incline)|Triceps||Cable|peso|3|12|This exercise uses cables to isolate and work the triceps (muscles on the back of the arms).
ek0168|Decline Close Grip Bench to Skull Crusher|Decline Close Grip Bench to Skull Crusher|Triceps|Chest|Barbell|peso|3|12|Lay with your back on a flat bench.
ek0169|Triceps Extension: Dumbbell (Decline)|Triceps Extension: Dumbbell (Decline)|Triceps||Dumbbells|peso|3|12|Lay face up on a decline bench with a dumbbell in each hand.
ek0170|Triceps Extension: EZ Bar Barbell (Decline)|Triceps Extension: EZ Bar Barbell (Decline)|Triceps||Barbell|peso|3|12|Lay face up on a decline bench and grasp an EZ Bar (Curved Barbell).
ek0174|Triceps Extension: Barbell (Incline)|Triceps Extension: Barbell (Incline)|Triceps||Barbell|peso|3|12|Grasp a barbell with a close grip (4-6 inches apart).
ek0176|Kneeling Triceps Concentration Extension with Cable|Kneeling Triceps Concentration Extension with Cable|Triceps||Cable|peso|3|12|Attach a stirrup handle to a cable pulley and adjust the pulley up high.
ek0178|Triceps Extension: Cable (Low)|Triceps Extension: Cable (Low)|Triceps||Cable|peso|3|12|Attach a rope to the cable pulley at of a seated row station.
ek0179|Triceps Extension: Barbell (Lying, Close Grip, Behind the Head)|Triceps Extension: Barbell (Lying, Close Grip, Behind the Head)|Triceps||Barbell|peso|3|12|You can use a barbell or EZ (curl) bar to further concentrate the benefit to your triceps.
ek0180|Lying Close Grip Triceps Press to Chin with Barbell|Lying Close Grip Triceps Press to Chin with Barbell|Triceps||Barbell|peso|3|12|Lie on a flat bench on your back, with your head at one end.
ek0182|Triceps Extension: Dumbbell (Lying, Across Face)|Triceps Extension: Dumbbell (Lying, Across Face)|Triceps||Dumbbells|peso|3|12|This is an advanced exercise and should be avoided by beginners.
ek0184|Triceps Extension: Dumbbell (Lying Two Arm)|Triceps Extension: Dumbbell (Lying Two Arm)|Triceps||Dumbbells|peso|3|12|Lie flat on a bench, on your back, with your head at one end.
ek0185|Old School Reverse Extensions|Old School Reverse Extensions|Triceps||Barbell|peso|3|12|Lie down on a bench, on your back, with your head at one end.
ek0186|Triceps Extension: Dumbbell (Single Arm, Pronated)|Triceps Extension: Dumbbell (Single Arm, Pronated)|Triceps||Dumbbells|peso|3|12|This is an advanced exercise to isolate and work the tricep (back of the arm) muscles.
ek0187|Triceps Extension: Dumbbell (Single Arm, Supinated)|Triceps Extension: Dumbbell (Single Arm, Supinated)|Triceps||Dumbbells|peso|3|12|Lie flat in a bench with your head at one end and your feet placed firmly on the floor.
ek0190|Bench Press: Barbell (Reverse Triceps)|Bench Press: Barbell (Reverse Triceps)|Triceps|Chest|Barbell|peso|3|12|Lie on a flat bench with your head at one end and your feet placed firmly on the floor.
ek0191|Triceps Extension: Dumbbell (Seated, One Arm)|Triceps Extension: Dumbbell (Seated, One Arm)|Triceps||Dumbbells|peso|3|12|Sit on the edge of a bench with your feet flat on the floor.
ek0194|Seated Triceps Press with Dumbbell|Seated Triceps Press with Dumbbell|Triceps||Dumbbells|peso|3|12|Sit on a short, straight backed bench with your feet planted firmly on the floor.
ek0196|Triceps Extension: Dumbbell (Bent-Over, One Arm)|Triceps Extension: Dumbbell (Bent-Over, One Arm)|Triceps||Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your abs drawn in and your back straight as you...
ek0197|Triceps Extension: Dumbbell (Bent-Over, Two Arm)|Triceps Extension: Dumbbell (Bent-Over, Two Arm)|Triceps||Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your abs drawn in and your back straight as you...
ek0198|Triceps Extension: Dumbbell (Standing)|Triceps Extension: Dumbbell (Standing)|Triceps||Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your back straight and your abs drawn in.
ek0199|Triceps Extension: Cable (One Arm, Low-Pulley)|Triceps Extension: Cable (One Arm, Low-Pulley)|Triceps||Cable|peso|3|12|Attach a handle to a low cable pulley machine.
ek0202|Triceps Extension: Towel (Standing)|Triceps Extension: Towel (Standing)|Triceps||Bodyweight|reps|3|12|Stand with your feet shoulder width apart, your back straight and your abs drawn in.
ek0203|Tate Press with Dumbbell|Tate Press with Dumbbell|Triceps||Dumbbells|peso|3|12|Lay flat on a bench with your head at one end and your feet firmly planted on the floor.
ek0208|Weighted Ball Side Bend|Weighted Ball Side Bend|Abs||Ball|reps|3|15|This exercise use a Stability Ball instead of a bench.
ek0209|Triceps Extension: Dumbbell (Incline)|Triceps Extension: Dumbbell (Incline)|Triceps|Shoulders|Dumbbells|peso|3|12|Grasp a dumbbell in each hand and lie against an incline bench, face up with your feet...
ek0215|Lying Incline Curl with Barbell|Lying Incline Curl with Barbell|Biceps||Barbell|peso|3|12|This exercise uses an incline bench to change your body’s position as you perform Biceps Curls.
ek0219|Close Grip Standing Biceps Curls with Barbell|Close Grip Standing Biceps Curls with Barbell|Biceps|Forearms|Barbell|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0228|Flexor Incline Curls with Dumbbell|Flexor Incline Curls with Dumbbell|Biceps||Dumbbells|peso|3|12|Sit on an incline bench with your feet firmly on the floor in front of you.
ek0231|Incline Inner Biceps Curl with Dumbbell|Incline Inner Biceps Curl with Dumbbell|Biceps||Dumbbells|peso|3|12|This exercise uses an incline bench and twist to more to change your body’s position as you...
ek0233|Lying Close Grip Biceps Curls with Cable|Lying Close Grip Biceps Curls with Cable|Biceps||Cable|peso|3|12|Place a flat bench under a cable weight stack and attach a flat bar to the pulley.
ek0234|Lying High Bench Biceps Curl with Barbell|Lying High Bench Biceps Curl with Barbell|Biceps||Barbell|peso|3|12|With this exercise your lay face down to isolate your biceps.
ek0235|Lying Supine Biceps Curl with Dumbbell|Lying Supine Biceps Curl with Dumbbell|Biceps||Dumbbells|peso|3|12|This is another biceps exercise where you lay down to isolate the muscles you are working.
ek0240|Preacher Curl: Dumbbell (Hammer)|Preacher Curl: Dumbbell (Hammer)|Biceps||Dumbbells|peso|3|12|Adjust the seat of the bench so that your arms are level with the top of the bench.
ek0241|Reverse Plate Curls with Weight|Reverse Plate Curls with Weight|Biceps|Forearms|Plate|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0242|Seated Close Grip Concentration Curls with Barbell|Seated Close Grip Concentration Curls with Barbell|Biceps||Barbell|peso|3|12|Concentration exercises limit your range of movement to increase the effectiveness of the...
ek0246|Standing Inner Biceps Curl with Dumbbell|Standing Inner Biceps Curl with Dumbbell|Biceps|Forearms|Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0247|Standing One Arm Bicep Curl with Cable|Standing One Arm Bicep Curl with Cable|Biceps|Forearms|Cable|peso|3|12|This is a single arm version of a bicep cable curl.
ek0248|Standing One Arm Curl Over Incline Bench with Dumbbell|Standing One Arm Curl Over Incline Bench with Dumbbell|Biceps|Forearms|Dumbbells|peso|3|12|This exercise is a great alternative to the Preacher Curl.
ek0249|Preacher Curl: Dumbbell (Two Arm)|Preacher Curl: Dumbbell (Two Arm)|Biceps|Forearms|Dumbbells|peso|3|12|A Preacher Curl uses a special bench to support the triceps and isolate the biceps to build...
ek0250|Wide Grip Standing Biceps Curl with Barbell|Wide Grip Standing Biceps Curl with Barbell|Biceps|Forearms|Barbell|peso|3|12|This is a wide grip version of a biceps curl.
ek0252|Preacher Curl: Dumbbell (Zottman)|Preacher Curl: Dumbbell (Zottman)|Biceps|Forearms|Dumbbells|peso|3|12|Sit at a Preacher Curl Bench.
ek0254|One Arm Bicep Curl with Olympic Bar or Barbell|One Arm Bicep Curl with Olympic Bar or Barbell|Biceps|Forearms|Barbell|peso|3|12|Stand with your feet shoulder width apart and your knees slightly bent.
ek0255|Biceps Curl: Stability Ball with Dumbbell (seated)|Biceps Curl: Stability Ball with Dumbbell (seated)|Biceps|Forearms|Dumbbells|peso|3|12|This version of a biceps curl uses a Stability Ball.
ek0256|Biceps Curl: Squat with Dumbbell|Biceps Curl: Squat with Dumbbell|Biceps|Hamstrings, Glutes|Dumbbells|peso|3|12|This exercise combines a squat with a curl to effectively work the entire body.
ek0257|Biceps Curl: Dumbbell (Reverse)|Biceps Curl: Dumbbell (Reverse)|Biceps|Forearms|Dumbbells|peso|3|12|Stand with your feet shoulder width apart, your knees slightly bent and your abs drawn in.
ek0258|One Arm Bicep Concentration on Stability Ball with Dumbbell|One Arm Bicep Concentration on Stability Ball with Dumbbell|Biceps|Forearms|Dumbbells|peso|3|12|Grasp a dumbbell in one hand and sit on a Stability Ball with your feet wide apart.
ek0259|Dead Lift: Barbell (Biceps Curl)|Dead Lift: Barbell (Biceps Curl)|Biceps|Legs, Back, Hamstrings|Barbell|peso|3|12|This is an advanced exercise.
ek0260|Biceps Curl: Stability Ball with Dumbbell (Overhead Extension)|Biceps Curl: Stability Ball with Dumbbell (Overhead Extension)|Triceps|Forearms, Biceps|Dumbbells|peso|3|12|This is an advanced exercise.
ek0261|Quick Alternating Biceps Curls with Band|Quick Alternating Biceps Curls with Band|Biceps|Triceps|Band|reps|3|12|Place a bungy under your feet and hold the handles palms forward in your hands.
ek0262|Biceps Curl: Medicine Ball (Lunge, Bowling Motion)|Biceps Curl: Medicine Ball (Lunge, Bowling Motion)|Biceps|Legs, Triceps, Hamstrings, Glutes|Ball|reps|3|12|Hold a Medicine Ball in one hand with your palms facing up at shoulder height.
ek0263|Biceps Curl: Stability Ball with Dumbbell (leg raised)|Biceps Curl: Stability Ball with Dumbbell (leg raised)|Biceps|Hamstrings, Forearms, Legs|Dumbbells|peso|3|12|Grasp a dumbbell in each hand with a palms up grip.
ek0264|Lateral Lunge with Bicep Curl with Dumbbell|Lateral Lunge with Bicep Curl with Dumbbell|Legs|Forearms, Hamstrings, Glutes, Biceps|Dumbbells|peso|3|12|Grasp a dumbbell in each hand with your palms facing up.
ek0265|Forward Lunge with Bicep Curl using Dumbbell|Forward Lunge with Bicep Curl using Dumbbell|Biceps|Legs, Forearms, Hamstrings, Glutes|Dumbbells|peso|3|12|Grasp a dumbbell in each hand with your palms facing up.
ek0266|Step Up: Dumbbell (Bicep Curl, Single Leg Balance)|Step Up: Dumbbell (Bicep Curl, Single Leg Balance)|Biceps|Legs, Forearms, Hamstrings, Glutes|Dumbbells|peso|3|12|This is an advanced exercise.
ek0267|Medicine Ball Biceps Curl on Stability Ball|Medicine Ball Biceps Curl on Stability Ball|Biceps|Forearms|Ball|reps|3|12|Sit on a Stability Ball with your feet firmly on the floor in front of you.
ek0268|Stork Stance Bicep Curl with Dumbbells|Stork Stance Bicep Curl with Dumbbells|Biceps|Legs, Hamstrings, Glutes, Triceps|Dumbbells|peso|3|12|Grasp a pair of dumbbells in each hand, palms facing up.
ek0269|Biceps Curl: V-Sit on Dome with Dumbbells|Biceps Curl: V-Sit on Dome with Dumbbells|Biceps|Abs|Dumbbells|peso|3|12|This exercise uses a Dome (or Bosu) as a seat forcing you to engage and contract your abs...
ek0270|Ankle Circles|Ankle Circles|Legs||Bodyweight|reps|3|12|Stand on one foot near a chair or wall for support.
ek0274|Calf Raises with Band|Calf Raises with Band|Legs||Band|reps|3|12|This exercise uses a band to create resistance.
ek0277|Knee Circles|Knee Circles|Legs|Hamstrings|Bodyweight|reps|3|12|Stand with your feet a little closer than shoulder width apart.
ek0278|Rocking Standing Calf Raise with Barbell|Rocking Standing Calf Raise with Barbell|Legs||Barbell|peso|3|12|Stand with a bar across your shoulders.
ek0280|Smith Machine Reverse Calf Raises|Smith Machine Reverse Calf Raises|Legs||Smith machine|peso|3|12|Place a block or low box under the bar at a Smith Machine.
ek0290|Crunches with Legs on Stability Ball|Crunches with Legs on Stability Ball|Abs||Ball|reps|3|15|Lie on your back and place your feet up on a stability ball.
ek0296|Exercise Ball Pull In|Exercise Ball Pull In|Abs||Ball|reps|3|15|Lay down as if you were performing a pushup.
`.trim().split('\n').map(l => { const [key,n,es,g,sec,eq,t,s,r,tip] = l.split('|'); return {key,n,es,g,sec,eq,t,s:+s,r:+r,tip}; });
