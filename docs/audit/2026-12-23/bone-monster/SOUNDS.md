# The bone monster's sounds (he_fights_2.mp4, 74.6 s; every one in sounds.json, the music alone in fight_music.m4a)

390 sounds, 5.2 a second. HIS: 113, 1.5 a second (in the fight alone 1.05 at most, his small ones' six deaths counted in; at most 1.2 wanted). His small ones': 22, 0.29 a second (at most 0.6). The hero's, the gate and the place: 255.
The film's track by film_sound.py: centre 1,019 Hz (wanted at most about 1,000), 51.5% under 250 Hz (at least 40), 9.4% over 3,000 Hz (at most 10), -16.7 dB (-16 to -18.5).

| who | sound | how often | say |
|---|---|---|---|
| entrance: the skull rolls and rocks | bones_hurt | 13 | replace: one roll (1) |
| entrance: the skull is snatched back | bones_aggro | 1 | strike out, the pour begins there |
| entrance: the bones pour, long rattle | f4_bones | 2 | replace: the pour (2) |
| entrance: the bones pour, knocks | bones_aggro, atkBones | 9 | strike out, they are in the pour |
| entrance: the heap grinds up | f4_wall | 1 | strike out, in the pour |
| entrance: a hand set down | slam | 10 | keep four, strike out six |
| entrance: he straightens | break_bone, ledge_crumble | 3 | replace: he draws himself up (3) |
| entrance: his roar | amalgam_roar | 3 | keep one, as he throws himself down |
| entrance: he throws himself down | slam, explode, boss_roar at once | 3 | replace: the great fall (4), one sound |
| entrance: the bones rain back down | atkBones, bones_death, bones_aggro | 6 | replace: the bones come down (5) |
| his roar as the fight begins | amalgam_roar | 1 | strike out, he has just roared |
| his walk: a hand set down | slam | 6 | replace: a hand of bone set down (6) |
| his fan: the blow | slam | 1 | keep |
| his floor arms: the blow, and the ring of arms bursting up | slam | 3, 1 | replace: the great fall (4); four arms wrenched out (7) |
| his devour: he rakes the floor in | swing | 3 | replace: the rake (8) |
| his devour: the bite | slam | 3 | keep, lower |
| his bone rain: his roar as he flings them | boss_roar | 2 | keep |
| his bone rain: the blow | slam | 2 | replace: the great fall (4) |
| what he lays on the floor: a skull bursts; the ring of arms, up and shut | hit 12, slam 3, atkBones 2 | 17 | replace the hits: a skull bursts (9) |
| a beast kicks inside him | slam | 4 | keep, low |
| his ribs burst open | explode | 4 | replace: ribs torn open (10) |
| he is struck: his voice | amalgam_hurt | 5 | keep |
| he speaks | amalgam_* | 9 | keep |
| his death: his voice | amalgam_death | 1 | keep |
| a mite's or a beast's bite | atkBones | 15 | keep, it is teeth and bone |
| a mite or a beast is struck, falls apart | bones_hurt, bones_death | 7 | keep |

Gone since the film before: his strain at the arms, the ripping of his own bones, his roar as the devour begins, the second sound under each hand
he sets down, every other wrench, and `monster_die` and the swing of his small ones.

Missing, one line each:
1. One bare skull rolling over stone flags, slower and slower, one and a half seconds, light and hollow, ends rocking twice.
2. A cartload of dry bones pouring over a stone floor from all sides, three seconds, begins thin, grows deep and dense, ends in one drag inward.
3. A giant heap of bones drawing itself upright, one second, deep creaking joints, ends in one crack.
4. A house-high body of bone falling on its hands on stone paving, one second, very deep, the floor breaks under it, a short rattle after.
5. Some hundred bones coming down on stone after a throw, one second, dense at first, ends with three or four single ones.
6. One huge hand of bone set down on stone, a third of a second, deep and dull, five fingers a hair apart.
7. Four thick arms of bone wrenched out of broken paving one after another, one and a half seconds, deep grinding, stones fall at the end.
8. Eight great finger bones raking over stone toward the listener, three quarters of a second, rough and low, no shriek.
9. One dry skull bursting on stone, a quarter of a second, hollow and low, no glass in it.
10. A breast of ribs torn open from inside, half a second, thick wood-like cracks, deep, a few bones fall after.
