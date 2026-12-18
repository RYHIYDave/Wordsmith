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
- **The kilt mend** (`kiltTongues` in `art/brute2_sculpt.ts`) replaces the green troll's and his leader's two stiff flaps of strips
  with twelve tongues of hide hung all round the belt. Each tongue:
  - lies close on him;
  - is swung after his going;
  - is turned out of the way of a thigh or shin it would pass into, or shortened, or tucked under the belt where a thigh comes
    right up under it.

  Baked by `KILT=1` into `brute4k.*` and `chief4k.*`. The red troll always has it.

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

| Rule | The kilt mend (`brute4k`, `chief4k`) | How checked |
| --- | --- | --- |
| Clean bodies: no leg through the kilt, every frame of every side | PASS | Measured every frame of every list (`tests/brute2.test.ts`): every tongue clear of each thigh and shin. |
| It hangs round his waist, read from behind | **FAIL** | Looked at (`kilt_before_after.png`): the tongues hang down and none stands out as a block, but from behind most of the ring is hidden behind his rump and thighs. What shows still gathers at one hip. Better than today, but not yet read as a skirt round the waist. |

## What ran, and what it printed

- `tests/brute2.test.ts` (bundled with esbuild, run with `node --test`): `# tests 120`, `# pass 120`, `# fail 0`. That is every
  measure, on every frame of the Brute's, his leader's and the red troll's lists, with the new kilt test.
- `--only=guardian2` (new, `check_guardian2.gd`, floor 1): `GUARDIAN2: 9 checks, 1 wrong [8]`:
  - ok: the switch off, 2 red trolls drawn from `guardian`;
  - ok: the switch on, 2 drawn from `guardian4`, four sides;
  - ok: every list as long on each side;
  - ok: stand 10, walk 16;
  - ok: his moves' pictures named;
  - ok: his swing landed on its list `swing` frame 19 (his 18; the old figure's also 19);
  - ok: his slam landed on `attack` frame 25 (his 25 to 26);
  - ok: 0 frames without their picture;
  - **NO: his charge was not seen** in the check's 16 seconds, in two runs. In the first the hero was far off from 4 s to 9 s;
    in the second, four tiles dead ahead of him. Both times he walked to the hero instead. He charges only with a clear run past
    the hero (`monster.gd _lane`), and his lair on floor 1 gives him none from where he stands: the game's own rule, not his
    pictures. His charge's lists are made and baked (`sheet_chargeWind.png`, `sheet_charge.png`, `sheet_chargeStop.png`), but
    their showing in the game is not checked.
- `--only=brute2`: `BRUTE2: 10 checks, 0 wrong`. `--only=brute2 --leader=1`: `BRUTE2: 8 checks, 0 wrong`. The green troll and his
  leader are unchanged with `KILT_MEND` off.
- Pixels, on every baked sheet (`guardian4`, `brute4k`, `chief4k`): 0 cyan; the only partial alpha is 110, the edge of light.

## What was NOT run

- The game with `KILT_MEND` on (`brute4k`, `chief4k` drawn in the game): baked and imported, but not played.
- The whole suite (as the job asks: only what this changes).
- The red troll's death in the game. The game film's shots were taken before one mend to his death: the shoulder plate's spikes
  had been named as the club's and floated as he fell. They were mended, rebaked and looked at again (`sheet_die.png`). The film
  has no death in it.

## What I am NOT sure of

- His charge in the game (above).
- The kilt from behind (above, FAIL).
- His colour: a deeper, darker red than the old drawing's pink-red.
- The game film's sides: the red troll turns to the hero, but the hero's four places are only a second each.

## Files

- Pictures (this folder):
  - `before_after.png`: each side alone, old and new, beside the green troll, at the game's size and at 4x;
  - `sheet_<list>.png`: every frame of each list, four sides, at 3x;
  - `hands_8x.png`: his fists at 8x, six moments, four sides, right then left;
  - `film_switch_on.gif`, `film_switch_off.gif`: the same 16 seconds in the game, floor 1;
  - `kilt_before_after.png`.
- Made by `make_pictures.py` and `tools/guardian_hands.ts`.
