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
`.trim().split('\n').map(l => { const [key,n,es,g,sec,eq,t,s,r,tip] = l.split('|'); return {key,n,es,g,sec,eq,t,s:+s,r:+r,tip}; });
