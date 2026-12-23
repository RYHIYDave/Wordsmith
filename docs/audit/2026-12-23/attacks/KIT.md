# THE KIT: how the attacks anew are made

Fire is the first (`--swipetrue=1 --fireanew=1`, both off; pictures: `fire.png` and `swipe.png` here). Ice, lightning, venom, blood, stone, steel and smoke are
made with the same parts. Pictures only: what a word does, when, how hard and how far, stays the rules'.

## 1. The idea

- **The blade's path is numbers.** `tools/swing_paths.ts` writes root, tip and chest eight times a picture into `godot/assets/swings/<group>.json`; its head says the form.
- **A sheet is not a picture of a swipe but a BURN MAP**: for each place, how long it lasts (red) and how much further on in the colours it is (green). The mesh is laid
  along the path (`swipe_true.gd`), and `sheet.gdshader` asks each dot: how old are you, are you gone, which of eight tones are you. So one small picture tears, thins and
  goes out at any speed, in the game's own dots, with hard edges.
- **Everything else is a painted picture of one byte a dot**, which tone of eight (0 nothing). Another word is another row of eight colours, or another picture.

## 2. The files

| file | what |
|---|---|
| `tools/fire_paint.py` | paints `fire.png` + `fire.json` and `sail.png` (one second). Copy it for the next word |
| `tools/attack_sheets.ts` | paints `swipe.png`, the plain blade's burn map |
| `godot/scripts/swipe_true.gd` | the sheet; `TONES` and `NAMES`: the rows of colours (64 at most) |
| `godot/scripts/attack_materials.gd` | THE TABLE: one row to a material, all that is its own (its head says what each entry is) |
| `godot/scripts/attack_pile.gd` | the parts and the ways to lay them, the same for every material |
| `godot/scripts/attack_kit.gd` | which material a blow is of, and a pile for each that is seen |
| `godot/scripts/bench_attacks.gd`, `tools/bench_sheet.py` | the bench: sheet and kit alone, pale floor and dark, the same dots every run (15 seconds) |
| `godot/scripts/sheet.gdshader` | one shader for all: corner colour r age or tone, g row, b which kind (0 sheet, 0.2 picture, 0.4 flat piece, 1 splinter), a inner edge |
| `godot/scripts/fire_lit.gdshader` | a fire's light on one side of a figure |
| `godot/scripts/fire_floor.gdshader` | its light on the floor: in the dark in three steps, on pale stone a fifth as strong, two steps, by whole slabs |
| `godot/scripts/fire_shadow.gdshader` | the shadow of whoever it lights, away from it, on pale stone only |

## 3. The ways to lay a part (`fx.kit.pile(<kind of damage or material>)`)

| way | what it does | fire uses it for |
|---|---|---|
| the sheet (`Stroke.of`) | along the blade's path; it hangs `hang` seconds and moves as `sheet` says: fire's rises and rolls over | the sail of flame |
| `once(name, at, size, shear, wait)` | a picture played once, its top leaning by `shear` | the burst, the column |
| `stand(at, size, dur, wait)` | a loop that stands on the floor, up at once and sinking at its end | the Whirl's ring, behind the lunge |
| `body(m)` | on whoever is in the state, told each frame: two flames, one where more than six burn | what burns |
| `crack(from, to, broad, dur)` | the floor torn open, running out in a tenth of a second | Eruption |
| `slabs(at, n, way, up, big, wait)` | pieces of the floor thrown up, hanging a tenth of a second, falling, sinking | Eruption |
| `pool(at, r, k)` | a picture flat on the floor by how far through its life it is | molten ground |
| `ember(p, way, fast)` | what flies off, along the way the blade goes | embers |
| `lick(p, way, now)` | a flame thrown off the blade's end, where the blade rises | the rising cut |
| `glow_on(at, r, dur, wait, soot)` | light on the floor: the stones there warmed in three flat steps, their edges that look at the fire lit (`fire_floor.gdshader`); `soot`: what is left | everywhere |
| `light(m, from, secs)` | two flat steps of light on the side that looks at the fire; by day his shadow falls the other way | hero and struck |

## 4. The next word, step by step

1. Paint its parts: the same names (a loop that stands, a burst, a column) in a sheet of its own, and its own burn map. The SHAPE says what it is, not the colour: ice is
   straight splinters that stay and break; lightning forks and is gone in two pictures; venom hangs in threads and drips; blood is thrown and falls; stone heaves and lies;
   steel is thin and bright; smoke rolls, soft-edged, lighter at its top.
2. Give it rows in `TONES`/`NAMES`: one for its sheet, one for its pictures. The blade's own cyan edge is laid over by itself (`_edge`).
3. Give it a row in `TABLE` (`attack_materials.gd`) and, if it is a kind of damage, a line in `OF`. That is all: the sheet, the parts, the light on the floor and on the figures,
   the shadow, what is left on the floor and what is seen on whoever it holds all come from the row. In `fx.gd` the word's old squares, rings and flashes go by themselves where
   `Kit.draws(<kind of damage>)` is asked.
4. Look at it on the bench first (`bench_attacks.gd --of=<kind>`), then in the game: `check_swipe_true.gd --film=fire --cases=cuts,whirl,lunge,erupt,crowd`.
5. Whatever is changed in the parts all share: fire on the bench before and after must be the same to the dot (`--step=1`, 346 pictures).

## 5. The rules it keeps

- The sheet begins, runs and ends with the blade. His own edge stays cyan; pink and gold glows are the enemy's.
- `MOST` caps every part. Of one blow the first three struck go off whole, the next three small, the rest only burn.
- A blow's burst is no taller than whoever is struck.
- No smooth glow, no dotted ring, no clean disc, no white star.

## 6. What it costs (this machine, a software renderer; not a phone)

- Pictures in memory: `fire.png` 1.61 MB, `sail.png` 0.07 MB, `swipe.png` 0.07 MB: 1.75 MB (the most allowed: 6).
- **The light on the floor copies the whole picture once a frame** for as long as a fire is burning (a copy of a piece of it reads the wrong place in this renderer).
  Not measured on a phone: the first thing to look at if a phone slows down (leave `_draw_light` out and everything else stands).
- Draw calls: the kit four at most a frame, the sheets four, and one for each figure lit (eight at most), however many are struck.
- Script time of `attack_kit.gd` a frame: twelve struck by one Whirl 0.6 ms, at worst 1.3; Eruption 1.2 ms, at worst 4.6 (its slabs). The sheet's own time is not in it.

## 7. The same sheet for the others: what each painter writes out

One form for all (head of `tools/swing_paths.ts`): for each clip that strikes, eight times a picture, ROOT, TIP and CHEST in the figure's own room (forward, to its left, up;
dots), the pictures in which it strikes, and how far each painted side turns it. Then three places in the game: a group in `GROUPS`, `swipe_true.gd` `covers()` and
`group_of()` let the figure in, and whoever shows its pictures calls `Swipe.seen(...)` as `hero.gd` does. Hold it against the painter with `tools/swing_truth.ts` and
`check_swipe_true.gd` (at most two dots). ROOT is where the sheet's inner side may begin, TIP the furthest thing that strikes.

| who | state | root, tip | where they are | what has to be made |
|---|---|---|---|---|
| **Axe** | works, measured | 0.45 of the haft, the edge's furthest point | `axePosed(m, t).placed` and `onTake` | nothing. The thrown axe turns by itself (`AXE_THROW`): its sheet is a ring round its own middle, not made |
| **Hammer** | works, measured | the same, the head's far corner | the same, `MAUL` | nothing. It strikes flat: a wider last tone and dust at the blow would suit it better than a blade's strips |
| **Brawler** | not begun | elbow and fist; knee and foot | `veteran_moves.ts` `vetAt(m, f).s` (a `Skeleton`); each move's `strikes[]` names its `joint`, `from` and `at` | 1. The turn: `vetPoseAt` gives `turn`, he spins inside a move; turn the points by it before they are written. 2. Two or three strikes in one move: a list needs a path for each strike, not one. 3. `carryAt`: he is carried inside his pictures; add it. 4. His painted lines (`vetFx`: ground, behind, front) go out where the sheet comes in, or there are two swipes again |
| **Demon** | not begun | wrist and claw tips | `demonPose(m, t)`, then `solve`; `clawHand` in `sculpt_demon_rig.ts` gives back the tips of the claws | Three or four paths side by side, one to a claw, thin sheets with bare air between them. He is painted from two sides and mirrored: `spin` has two entries, and a mirrored picture mirrors its path. His fire is cyan: a row of colours of its own |
| **Tinkerer** | not begun | fist and the wrench's head | `tinkerPose(m, t)`, then `solve(TINK_B, ...)`: `handR`; the wrench's way and length are worked out inside `sculpt_tinkerer.ts` (`wrenchIn`) | `wrenchIn` must hand out where the head is, as the great sword's painter hands out `blade`. Her tap throws a vial: only what she really swings needs a sheet |
| **Mage** | not begun | her hand and the staff's upper tip | `muPosed(m, t).s`; in `mage_up.ts`: tip = `handR` + `point` x `STAFF_UP`, foot = `handR` - `point` x `STAFF_DOWN` | Nothing to be handed out: both can be worked out from the skeleton. Eight sides as the Warrior's (`WU_SPIN`). She waves more than she strikes: a sheet only where the staff is quick, thin, in her word's colours |

Not looked at line by line: the clips' numbers in the bake for these four, and which of their pictures strike. `tools/swing_paths.ts --speeds` prints how fast the tip goes in
every picture: the blow is where it leaps, and `at` begins there, never in the wind-up.

A thrust (a lunge, a straight punch, a stab) sweeps nothing: give the clip `thrust`, the picture from which it goes along its own length, and it leaves a wake that opens
behind its point.
