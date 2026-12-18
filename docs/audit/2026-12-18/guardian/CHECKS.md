# The red troll redrawn (`guardian4`), and the loin-hide mend of the green troll and his leader (`brute4k`, `chief4k`)

18 Dec 2026, branch `fix/guardian-redraw`, off main's head 0a446b77f. The job: the monsters plan of 15 Dec, job 1a, at the owner's
picks “Yes, both (Recommended)” (15 Dec) and “The Guardian, as planned (Recommended)” (18 Dec). The Warden is not part of it.

## What was made

- **The red troll** (figure `guardian`, a champion Brute; floors 1 to 5 and 7 to 10) is redrawn from the new Brute's sculpture
  (`art/brute2_sculpt.ts` with `guard`):
  - the same beast, a third bigger (`GUARD_K` 1.33), flushed red;
  - a great spiked iron plate on his left shoulder and two iron bands round each forearm;
  - his club bound in two more iron bands, their edges burning in the enemy's pink-to-gold;
  - his right tusk broken short and a pale scar across his chest (the old drawing's own make, `art/monster_brute.ts`).
- **Four true paintings**, never mirrored. He has every list the old guardian has, on the game's own moments (`art/brute2_moves.ts`
  `GD_CLIPS`):

  | List | Frames | Pictures a second | How it is timed |
  | --- | --- | --- | --- |
  | stand | 15 | 10 | the rulebook's rate |
  | walk | 12 | 16 | the rulebook's rate; 2.2 tiles a second over his own size, so his feet grip |
  | `attack`, the slam | 35 | 30 | lands at 0.85 s |
  | `swing` | 35 | 30 | struck at 0.6 s |
  | `chargeWind` | 28 | 30 | 0.9 s |
  | `charge` | 6 | 30 | |
  | `chargeStop` | 31 | 30 | |
  | `die` | 22 | 20 | |

  The swing, slam and charge timings are `monster_moves.gd` "guardian". His rules and his blows' moments are not changed.
- **Baked** by `GUARD=1 tools/godot_bake_brute2.ts` into `godot/assets/monsters/guardian4.*`: 716 frames, 3 sheets, about 1000 KB of
  PNG.
- **The kilt mend** (`kiltTongues` and `beltAt` in `art/brute2_sculpt.ts`) replaces the green troll's and his leader's two stiff
  flaps of strips with a hide tied all round his waist. Mended again on 18 Dec, after the dispatcher's look from behind (the tongues
  showed only as a cluster at one hip, the rump bare, for they hung inside his rump's bulk):
  - the belt sits high on his hips, above the widest of his rump (higher behind, lower under his gut before), drawn tight on his
    skin and never inside it;
  - each of the twelve tongues hangs from the belt on the OUTSIDE of him. It is laid down him a step at a time: falling as it
    would, swung after his going, and pushed back out onto him wherever it would go into his skin (kept half a length off it) or
    into a leg (the legs' old measure, kept). So it lies on his rump and thighs and falls straight down where he bends away;
  - a tongue that would stand out more than 7 lengths from where it hangs, or cannot go on without going into him, ends there.

  Baked by `KILT=1` into `brute4k.*` and `chief4k.*`. The red troll always has it. The same make on all three.

## The switches (PICTURES FIRST)

- `GUARDIAN_REDRAW` and `KILT_MEND` in `godot/scripts/act1/brute2.gd`, both `static var ... := false`.
- Like `BRUTE_REDRAW`, only the checks set them; no game script reads the command line or the environment for them.
- With both off, the game is as today: the `guardian`, `brute4` and `chief4` files are unchanged. Measured in game: the switch off
  draws floor 1's two red trolls from `guardian`.
- The red troll is drawn as `guardian4` only once every one of his lists is baked (`Brute2.ready`, the same guard the Brute has).
- The kilt mend has its own switch because it can be told apart from today at the game's size from behind (`kilt_before_after.png`).
- `monster_moves.gd` PICTURE names `guardian4` and `brute4k` as the old figures are named.

## The table: the art rulebook, the rules that apply

| Rule | Red troll | How checked |
| --- | --- | --- |
| Monsters 1, true to what he is | PASS | Looked at every frame (`sheet_*.png`): the same troll as the green, a third bigger, in iron; his joints bend only as joints bend (measured: arms never stretched, `tests/brute2.test.ts`). |
| Monsters 3, big ones menacing | PASS | Looked at: a third bigger than the green troll (`before_after.png`), slow, his wind-ups held. |
| Monsters 4, the warning is a pose | PASS | His swing's wind-up held 0.42 to 0.53 s; his slam's club over his head held 0.36 to 0.7 s, trembling; his charge's pawing and held set. |
| Monsters 5, weapons rest low | PASS | His club rests on his shoulder at a stand and a walk (the Brute's pose the owner picked: “Over his shoulder (Recommended)”). |
| Monsters 6, pink is his; nothing cyan (Colour 3, pillar 4) | PASS | Measured on all 3 baked sheets: 0 cyan pixels. His eyes, his band edges and his slam's flash are pink and gold; a one-pixel pink edge round him. |
| Monsters 7, equal to the heroes | PASS | Looked at beside the green troll at the game's size and at 4x (`before_after.png`). |
| Monsters 9, four real paintings | PASS | Four sides, each turned for real (`before_after.png`); the in-game check: every list as long on each of his four sides. |
| Pixels 1, crisp | PASS | Measured on the baked sheets: every pixel whole or empty, but the edge of light (alpha 110 by design). |
| Pixels 5, no black outlines; his pink edge | PASS | Looked at every frame: the indigo seams and a one-pixel pink edge. |
| Clean bodies: nothing through anything | PASS | Measured every frame of every list (`tests/brute2.test.ts`, 120 tests, 0 failed): the club not through him (at most 3.5, its haft's skin, but in a strike's two smeared frames); no tongue of the hide in a leg (`kiltTongues.into` at most 0.05). Looked at every frame of the four sides. |
| Movement 1, weight | PASS | Looked at: his swing turns his hips and steps through; his slam drives his weight into his knees; his charge pulls up skidding. |
| Movement 3, wind-up and follow-through | PASS | Each blow: held wind-up, then a follow-through (the swing round to his left; the slam held in the floor and heaved out). |
| Movement 5, slick | PASS | Looked at every frame; his hand turns no more than 60 degrees a frame (measured; the swing's recovery was mended from 70 to 59). |
| Movement 6, alive when still | PASS | His stand breathes, his head turns, his free hand works. |
| Movement 8, feet grip | PASS | Measured: no foot on the floor slides 0.6 or more in a frame, but in the charge's skid. |
| Movement 9, big wind-up, lightning strike | PASS | Each strike two frames, smeared with after-images and speed lines (`sheet_swing.png` 17 to 19, `sheet_attack.png` 24 to 26). |
| Movement 10, real fists and wrists | PASS | Measured every frame: his wrist cocks and snaps no further than a real wrist (35 back, 45 through). The club is never turned in his fist on its own. The haft runs through the fist; blocky fists with knuckle creases (`hands_8x.png`). |
| Animations 1, as big and weighty as it will go | PASS | Looked at: the slam's flash, cracked floor, dust and chips; the swing's smear and speed lines; the charge's dust. |
| NATURAL: held, carried and aimed as a real creature; nothing turned to the camera | PASS | Looked at every frame of the four sides. The club is carried on his shoulder; every blow goes at what stands dead ahead of him in each side (the slam's head lands before him; the swing crosses his front). Nothing is turned to be seen. |
| How art is made 9, real shapes | PASS | One sculpted body; the plate, bands and club shaped as what they are. |
| How art is made 10, beside the Brute at the game's size | PASS | `before_after.png`. |

| Rule | The kilt mend (`guardian4`, `brute4k`, `chief4k`) | How checked |
| --- | --- | --- |
| Clean bodies: no leg through the kilt, every frame of every side | PASS | Measured every frame of every list (`tests/brute2.test.ts`): every tongue clear of each thigh and shin (`into` at most 0.05). |
| From behind, the tongues hang right across his rump, hip to hip | PASS | Measured every frame of stand and walk, all three trolls (`tests/brute2.test.ts`, new): at least 5 of the 6 tongues behind him hang, as many as before him less one at most, from more than 8 lengths to his right to more than 8 to his left, each at least 8 long. Looked at (`kilt_before_after.png`, three rows of before and after, away R and away L, his stand and every fourth frame of his walk, 4x): side by side across his whole rump, drawn over it. |
| None standing out stiff as a block | PASS | Looked at every frame of the four sides: each tongue lies on him and falls straight; none further than 7 lengths out from where it hangs (the make's own limit). |
| From in front, as before | PASS | Looked at (`sheet_idle.png`, `sheet_walk.png`, `before_after.png`): the tongues hang under his gut as before; the belt under it. |
| Toppled (his death) | PASS | Looked at (`sheet_die.png`): lying, the tongues lie on his back and thighs with him. |

## What ran, and what it printed

- `tests/brute2.test.ts` (bundled with esbuild, run with `node --test`): `# tests 126`, `# pass 126`, `# fail 0`. That is every
  measure, on every frame of the Brute's, his leader's and the red troll's lists, with the kilt's two tests (no leg through it;
  across his rump from behind, new).
- Rebaked all three with the mended kilt: `guardian4` 716 frames (1089 KB), `brute4k` 820, `chief4k` 364; every list as long as
  before; imported in Godot. Pixels on every sheet: 0 cyan; the only partial alpha is 110, the edge of light.
- `--only=guardian2` (`check_guardian2.gd`): `GUARDIAN2: 10 checks, 0 wrong`:
  - ok: the switch off, 2 red trolls on floor 1 drawn from `guardian`;
  - ok: the switch on, 2 drawn from `guardian4`, four sides; every list as long on each side; stand 10, walk 16; his moves'
    pictures named;
  - ok: his swing landed on `swing` frame 19 (his 18); his slam on `attack` frame 25 (his 25 to 26);
  - ok: **his charge wound up in `chargeWind`, then ran in `charge`** (and pulled up);
  - ok: his death shown at the end (`die`);
  - ok: 0 frames without their picture.
- WHERE HIS CHARGE IS FILMED: on floor 1 itself, his own lair. The film finds, as the game's own rule asks (`monster.gd _lane`), a
  spot 4 to 6 tiles from him with a clear straight run, tried on floors 1, 2, 7 and 10 in turn; floor 1 has one (4 tiles off).
  The hero is put there, and put back there while the troll walks in at him (as a hero backing off would), till he charges. The
  earlier tries had put the hero where there was no clear run, so he only walked. Nothing in the game is changed for it.
- The film, the switch on and off, the same seconds (`film_switch_on.gif`, `film_switch_off.gif`, 18.5 s each, every second
  frame): the hero on his four sides a second each (he turns to each), then his swing and his slam close, then far off on his clear
  run (his charge: wind-up, run, stop), then close again, then his death. Looked at: the charge's lane drawn on the floor, his run
  and his fall are in it.
- `--only=brute2` and `--only=brute2 --leader=1` were not run again: nothing of the green troll's game side changed, and with
  `KILT_MEND` off `brute4` and `chief4` are untouched.

## What was NOT run

- The game with `KILT_MEND` on (`brute4k`, `chief4k` drawn in the game): baked and imported, but not played.
- The whole suite (as the job asks: only what this changes).

## What I am NOT sure of

- His colour: a deeper, darker red than the old drawing's pink-red.
- In the film the hero is moved by the check, not walked: his places jump.

## Files

- Pictures (this folder):
  - `before_after.png`: each side alone, old and new, beside the green troll, at the game's size and at 4x;
  - `sheet_<list>.png`: every frame of each list, four sides, at 3x;
  - `hands_8x.png`: his fists at 8x, six moments, four sides, right then left;
  - `film_switch_on.gif`, `film_switch_off.gif`: the same 18.5 seconds in the game, floor 1, his charge and his death in them;
  - `kilt_before_after.png`: the three trolls from behind, before and mended, 4x.
- Made by `make_pictures.py` and `tools/guardian_hands.ts`.
