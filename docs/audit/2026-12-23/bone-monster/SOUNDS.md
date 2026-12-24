# The bone monster's sounds (all_of_a_piece.mp4, 71.7 s; every one in sounds.json, the music alone in fight_music.m4a)

459 sounds, 6.4 a second. HIS: 155, 2.2 a second (in the fight alone 1.7; at most 1.2 wanted). His small ones': 47, 0.66 a second (at most 0.6). The hero's, the gate and the place: 257.
The film's track by film_sound.py: centre 1,013 Hz (wanted at most about 1,000), 49.1% under 250 Hz (at least 40), 9.1% over 3,000 Hz (at most 10), -16.3 dB (-16 to -18.5).

| who | sound | how often | say |
|---|---|---|---|
| entrance: the skull rolls and rocks | bones_hurt | 13 | replace: one roll (1) |
| entrance: the skull knocks on the hero's boot | atkBones | 1 | keep, bone on leather and iron |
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
| his walk: a hand set down | slam and hit together | 22 | replace: a hand of bone set down (6), 12 times |
| his fan: the blow | slam | 1 | keep |
| his floor arms: the blow | slam | 4 | replace: the great fall (4) |
| his floor arms: he strains | hit | 6 | strike out |
| his floor arms: an arm wrenched out | hit and slam together | 18 | replace: one wrench for all four (7) |
| his devour begins: his roar | boss_roar | 3 | strike out, he speaks there |
| his devour: he rakes the floor in | swing | 3 | replace: the rake (8) |
| his devour: the bite | slam | 3 | keep, lower |
| his bone rain: he rips his bones out | hit | 3 | strike out |
| his bone rain: his roars | boss_roar | 2 | keep one |
| his bone rain: the blow | slam | 1 | replace: the great fall (4) |
| his bone rain: a skull bursts | hit | 6 | replace: a skull bursts (9), at most four a wave |
| a beast kicks inside him | slam and hit together | 16 | strike out hit, keep slam, low: 8 |
| his ribs burst open | explode | 4 | replace: ribs torn open (10) |
| he is struck: his voice | amalgam_hurt | 1 | keep |
| he speaks | amalgam_* | 8 | keep |
| his death: his voice | amalgam_death | 1 | keep |
| a mite's or a beast's bite | atkBones and swing | 31 | keep atkBones, it is teeth and bone; strike out swing |
| a mite or a beast is struck, falls apart | bones_hurt, bones_death, monster_die | 16 | keep the bones; strike out monster_die |

So laid he has about 1 a second.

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
