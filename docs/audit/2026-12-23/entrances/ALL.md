# All the bosses' entrances on one stage (23 Dec 2026)

Pictures: `all.png`, the great moments side by side; `beside_their_own.png`, each beside the same moment of its own branch's film.

Every scene is behind a switch of its own. All are off, but the two that go out on 24 December, which came in switched on. The checks are whole runs of `--only=bossintro` (off, on, cut
short, the retry both ways; the Warped Wordsmith's is `--only=wsintro`) in one laying, 1266x585, the Warrior. Seconds: from the gate (or the meeting) to the fight. Memory: the pictures unpacked, one front of those that have two, let go of by the fight.

| boss | floor (laying) | switch | s | MB on disk | MB in memory | the check's last line | still weak |
|---|---|---|---|---|---|---|---|
| The Ossuary Amalgamation | 4 (floor4v4) | `AMALGAM_INTRO`, `--amalgamintro=1` | 10.1 | 2.0 | 38 | `BOSSINTRO: 27 checks, 0 wrong` | zooms of 1.23 and 2.2 are not whole numbers, so its dots are not all one size; the drifts' last bones go a little late |
| The Fleshmancer | 5 (floor5v4) | `FLESH_INTRO`, `--fleshintro=1` | 9.2 | 0.9 | 18 | `BOSSINTRO: 27 checks, 0 wrong` (each of the four layings) | NEW SCENE since this page was made (docs/audit/2026-12-23/fleshmancer2; the old one, on in the others' runs above, is gone): the farthest of his three is greyer than the others; the fight begins with three skeletons up |
| The Carrion Queen | 7 (floor7v3) | `QUEEN_INTRO`, **on**, `--queenintro=0` | 7.6 | 2.3 | 61 | `BOSSINTRO: 27 checks, 0 wrong` | as she lands the hero's head flickers over the lower bar for a quarter of a second: floor7v3_n2 met from above, 1280x720, the Warlock with his demon (release/24-dec found it; not mended) |
| The Cantor | 8 (floor8v3_n1) | `CANTOR_INTRO`, `--cantorintro=1` | 10.3 | 0.7 | 23 | `BOSSINTRO: 27 checks, 0 wrong` | the hero's "face to face" with the echo is read from the body more than the head |
| The Drowned Eye | 10 (floor10v3) | `EYE_INTRO`, `--eyeintro=1` | 10.7 | 0.7 | 48 | `BOSSINTRO: 28 checks, 0 wrong` | the last of the torn water stands a moment like dark rocks |
| The Crier | 11 (the one) | `CRIER_INTRO`, `--crierintro=1` | 8.6 | 0.4 | 17 | `BOSSINTRO: 27 checks, 0 wrong` | the leaning banner is half behind the stall; the button is small beside the litter; the storm is drawn live for 1.7 s, its speed on a phone unknown |
| The Rat King | 12 (the one, from the east tunnel) | `RATKING_INTRO`, `--ratkingintro=1` | 10.0 | 4.1 | 42 | `BOSSINTRO: 27 checks, 0 wrong` | for 0.1 s at the burst the iron and the knot half hide the small one |
| The Physician | 14 (the one) | `PHYSICIAN_INTRO`, `--physicianintro=1` | 9.5 | 0.5 | 13 | `BOSSINTRO: 27 checks, 0 wrong` | the patients' clapping is heard more than seen; his line is smaller here than on his own branch (the one size) |
| The Censor | 15 (the one, from the near door) | `CENSOR_INTRO`, `--censorintro=1` | 8.7 | 0.6 | 24 | `BOSSINTRO: 28 checks, 0 wrong` | the hero's feet can touch the lower bar in the camera's first half second |
| The Princess | 16 (the one) | `PRINCESS_INTRO`, `--princessintro=1` | 8.5 | 1.6 | 57 | `BOSSINTRO: 27 checks, 0 wrong` | the light through the shirt's stitches is drawn, not true; three leaning swans on the left lie close together |
| The Prince | 17 (the one) | `PRINCE_INTRO`, `--princeintro=1` | 8.1 | 0.5 | 24 | `BOSSINTRO: 27 checks, 0 wrong` | for a moment in each round one shadow passes behind the other |
| The Glass Queen | 18 (the one) | `GQUEEN_INTRO`, `--gqueenintro=1` | 10.0 | 0.5 | 10 | `BOSSINTRO: 27 checks, 0 wrong` | her face is small on a phone; the near side's glasses do not crack |
| The Moth | 20 (the one) | `MOTH_INTRO`, `--mothintro=1` | 10.0 | 2.0 | 41 | `BOSSINTRO: 26 checks, 0 wrong` | for the last half second she rises toward the picture's top; her wings and the dust are shaders over the whole screen, four layers deep: to be tried on a middling phone |
| The Warped Wordsmith | the shaft's bottom (his arena) | `WS_INTRO`, `--wsintro=1` | 10.0 | 0.8 | 35 | `WSINTRO: 11 checks, 0 wrong` | in the last wide picture he is small; the hammer held up goes out of the top of the picture; the wave and the sparks are drawn live |

## The two live scenes, on the same stage

- The Headsman (floor2v3): `BOSSINTRO: 30 checks, 0 wrong`; his floor's `--only=boss`: `BOSS floor 2: dead true`
- The Chained One (floor3v4): `BOSSINTRO: 28 checks, 0 wrong`; his floor's `--only=boss`: `BOSS floor 3: dead true`

They change in two things: nothing hurts the hero while a scene holds them (`scene_safe.gd`, no switch of its own), and their lines are the one size (`LINE_ONE_SIZE`, on; `--lineonesize=0`).

## When each was run

The table and the two above: whole runs on the final code, the Princess laid in, after release/24-dec's newest stage (`d3b1270e`) was taken in; the life bar's switch as the game has it, off. The Fleshmancer and the Carrion Queen `scenesafe`, and the Prince cut short, on that code too; `--only=boss` on floors 2 and 3, the other `scenesafe` runs, `silence`, `physring`, `mothcut`, `final` before it. The pictures are films with the bar away; the Princess's and the Carrion Queen's are from the final code, the others from before it.

## The other checks

- NOBODY TOUCHES THE HERO, `--only=scenesafe`: Amalgamation `SCENESAFE: 17 checks, 0 wrong`, Fleshmancer `SCENESAFE: 17 checks, 0 wrong`, Carrion Queen `SCENESAFE: 17 checks, 0 wrong`, Cantor `SCENESAFE: 17 checks, 0 wrong`, Crier `SCENESAFE: 17 checks, 0 wrong`.
- The Moth cut short, `--only=mothcut`: `MOTHCUT: 6 checks, 0 wrong`. The Warped Wordsmith, `--only=wsintro`: cut `WSINTRO: 3 checks, 0 wrong`, his fight after it `WSINTRO: 11 checks, 0 wrong`, off `WSINTRO: 2 checks, 0 wrong`; `--only=final` on `GLOWS: 29 checks, 0 wrong`, off `GLOWS: 29 checks, 0 wrong`. His film run (`--wsrun=film --wsframes=1`) ends with the engine aborting as it quits, its checks all right and every frame there: not looked into.
- The Princess cut short at 4.2 s, `--bosscut=4.2`: `BOSSINTRO: 11 checks, 0 wrong`.
- The Crier's silence, `--only=silence`: `SILENCE: 16 checks, 0 wrong`.
- The Prince cut short, `--only=princecut`: `PRINCECUT DONE: 24, 0 WRONG`. The Physician's ring, `--only=physring`: `PHYSRING: 1 checks, 0 wrong`.
- The entrances' unit tests: all pass (amalgam 7, eye 6, prince 5, princess 5, crier 5, censor 4, physician 5, cantor 5, gqueen 5, queen 4, fleshmancer_sewing 6; endless_boss 4, cantor 5 and carrion_queen2 19 besides).
- Four older tests fail one line each, and fail it on the base too: rat_king, ratking_action, act2_censor, floor11.
- `tsc`: no error that is not on the base.

## One way where there were two

- The life bar and the thumb's marks: `HERO_BAR_OFF`, OFF by itself. `bare`, `bar_off` set by a scene, `no_bar` are gone: so with it off the Rat King, the Cantor and the Physician show the bar, which they put away on their own branches. Turn it on with the first of them.
- The camera: `cam`. `camera` and `pan` are gone; `cam` may give {} and leave a part of the scene to the stage; `cam_out` is the Amalgamation's.
- The line: one size on the glass, `LINE_BIG` 2.0 (4 dots of the screen to one of the letters'). It was between about 1.2 and 3.0 times. Bigger now: Amalgamation, Drowned Eye, Carrion Queen, Headsman. Smaller: Fleshmancer, Rat King, Physician, Glass Queen.
- `silent` is `no_line`; `silence` is `no_sound`; `marches` is `walks`; `look` is `looks`; `quiet` is `no_roar` (the music's own `quiet` keeps its name).
- `meet` holds on every floor out in the open, by one function (doors.gd `_meets_at`).
- The check: `--bossfromat` in place of `WS_BOSSINTRO_FROM`; every entrance is cut short once; `line_gap` says how far a line may stand from him (Rat King 90, Glass Queen 115 dots; 40 for the others).
- The light of the Amalgamation's mouth in its FIGHT (`MAW_LIGHT`) is off; `--mawlight=1`. With it off the scene's own light fades out as the camera eases back.

## Not checked

A real phone, its speed, the sound by ear; the other layings, the other five heroes and other screens on this joined stage (each branch says what it ran itself).
