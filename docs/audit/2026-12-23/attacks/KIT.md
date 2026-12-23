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
| `godot/scripts/swipe_true.gd` | the sheet; `TONES` and `NAMES`: the rows of colours (16 at most, 14 used) |
| `godot/scripts/attack_kit.gd` | the parts, the ways to lay them, and what fire makes of them |
| `godot/scripts/sheet.gdshader` | one shader for all: corner colour r age or tone, g row, b which kind (0 sheet, 0.2 picture, 0.4 flat piece, 1 splinter), a inner edge |
| `godot/scripts/fire_lit.gdshader` | a fire's light on one side of a figure |

## 3. The ways to lay a part (`fx.kit`)

| way | what it does | fire uses it for |
|---|---|---|
| the sheet (`Stroke.fire`) | along the blade's path; it hangs `SAIL` seconds, rises, rolls over | the sail of flame |
| `once(name, at, size, shear, wait)` | a picture played once, its top leaning by `shear` | the burst, the column |
| `stand(at, size, dur, wait)` | a loop that stands on the floor, up at once and sinking at its end | the Whirl's ring, behind the lunge |
| `body(m)` | on whoever is in the state, told each frame: two flames, one where more than six burn | what burns |
| `crack(from, to, broad, dur)` | the floor torn open, running out in a tenth of a second | Eruption |
| `slabs(at, n, way, up, big, wait)` | pieces of the floor thrown, turning over, landing, sinking | Eruption |
| `pool(at, r, k)` | a picture flat on the floor by how far through its life it is | molten ground |
| `ember(p, way, fast)` | what flies off, along the way the blade goes | embers |
| `glow_on(at, r, dur, wait, soot)` | light on the floor in two flat steps; `soot`: what is left | everywhere |
| `light(m, from, secs)` | two flat steps of light on the side that looks at the fire | hero and struck |

## 4. The next word, step by step

1. Paint its parts: the same names (a loop that stands, a burst, a column) in a sheet of its own, and its own burn map. The SHAPE says what it is, not the colour: ice is
   straight splinters that stay and break; lightning forks and is gone in two pictures; venom hangs in threads and drips; blood is thrown and falls; stone heaves and lies;
   steel is thin and bright; smoke rolls, soft-edged, lighter at its top.
2. Give it rows in `TONES`/`NAMES`: one for its sheet, one for its pictures. The blade's own cyan edge is laid over by itself (`_edge`).
3. **What is still fire's alone and must be opened first**: `attack_kit.gd` holds one atlas and one `material()`, `Stroke.fire` is yes or no, `row_blaze` is the only row of
   pictures, and `his()` asks for fire. Make each of them a word's own entry (atlas, burn map, rows, how long it hangs) before the second word is begun, so that ten helpers
   do not each do it their own way.
4. In `fx.gd` take the word's old squares, rings and flashes out where the kit draws (search for `Kit.ON`).
5. Look: `check_swipe_true.gd --film=fire --cases=cuts,whirl,lunge,erupt,crowd`, then `tools/fire_stills.py`.

## 5. The rules it keeps

- The sheet begins, runs and ends with the blade. His own edge stays cyan; pink and gold glows are the enemy's.
- `MOST` caps every part. Of one blow the first three struck go off whole, the next three small, the rest only burn.
- A blow's burst is no taller than whoever is struck.
- No smooth glow, no dotted ring, no clean disc, no white star.

## 6. What it costs (this machine, a software renderer; not a phone)

- Pictures in memory: `fire.png` 1.61 MB, `sail.png` 0.07 MB, `swipe.png` 0.07 MB: 1.75 MB (the most allowed: 6).
- Draw calls: the kit three at most a frame, the sheets four, and one for each figure lit (eight at most), however many are struck.
- Script time of `attack_kit.gd` a frame: twelve struck by one Whirl 0.7 ms, at worst 1.7; Eruption 1.6 ms, at worst 4.0 (its slabs). The sheet's own time is not in it.
