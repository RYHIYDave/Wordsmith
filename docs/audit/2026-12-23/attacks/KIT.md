# THE KIT: how the attacks anew are made

Made: fire, ice, lightning, venom, and steam, where fire and ice meet (`--swipetrue=1 --fireanew=1`, both off; `fire.mp4`, `materials.mp4` here). What each of the 31 words and 378
melds is made of: `MATERIALS.md`. The rest are made with the same parts. Pictures only: what a word does, when, how hard and how far, stays the rules'.

## 1. The idea

- **The blade's path is numbers.** `tools/swing_paths.ts` writes root, tip and chest eight times a picture into `godot/assets/swings/<group>.json`; its head says the form.
- **A sheet is not a picture of a swipe but a BURN MAP**: for each place, how long it lasts (red) and how much further on in the colours it is (green). The mesh is laid
  along the path (`swipe_true.gd`), and `sheet.gdshader` asks each dot: how old are you, are you gone, which of eight tones are you. So one small picture tears, thins and
  goes out at any speed, in the game's own dots, with hard edges.
- **Everything else is a painted picture of one byte a dot**, which tone of eight (0 nothing). Another word is another row of eight colours, or another picture.

## 2. The files

| file | what |
|---|---|
| `tools/fire_paint.py`, `tools/materials_paint.py` | paint each material's pictures (`<name>.png`, `.json`) and its sheet's burn map (a minute); `tools/paint_kit.py`: what they share |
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
| `shot`, `into` | a shot of it in flight, told each frame (`shot` in its row: flame, shard, jag, drop, puff), and where it goes in | arrows, hellbolt, thrown axe |
| `wave`, `ray`, `orb`, `lies` | a front that runs over the floor, a beam, a ball that hangs, what waits in a trap | the Mage's and the Ranger's moves |
| `ground(at, r, t, dur, id)` | the ground a word leaves (`LEFT.md`) | burning ground |
| `bolt(a, b)`, `shatters(at)` | a fork between two points of the screen; ice that breaks | (Shock, thaw) |
| `leap(a, b)` | a fork from one body to another, another every picture | (lightning's arcs) |
| `light(m, from, secs)` | two flat steps of light on the side that looks at the fire; by day his shadow falls the other way | hero and struck |

**With less** (ice, venom, steam; the owner of their first look: “The ice and the poison are too much”). Not from root to tip but a `band` along the outermost path; `breaks`, what flies on where
the cut ends; `drops`, which fall in an arc and leave a `spot`; `mark`, a flat picture on the floor in place of a patch; `rime`, laid over the figure's own picture (`rime.gdshader`); `combo`, how
large each of his cuts is. `python3 tools/bench_measure.py <dir> cut,third,whirl` counts what a bench run with `--bare=1 --step=1` covers. THE MEASURE for every new material: no more than lightning
covers, filled no more than fire (24 and 79 in the first cut), and the foe seen all through. For every hero, in the game itself: `check_swipe_true.gd --film=cover --cls=<hero>`: nobody's tap covers more
than the sword's.

## 4. The next word, step by step

1. Paint its parts (a function of its own in `tools/materials_paint.py`): what stands, two bursts, a column, what is seen on a body, and its own burn map. The SHAPE says what it is, not the colour: ice is
   straight splinters that stay and break; lightning forks and is gone in two pictures; venom hangs in threads and drips; blood is thrown and falls; stone heaves and lies;
   steel is thin and bright; smoke rolls, soft-edged, lighter at its top.
2. Give it rows in `TONES`/`NAMES`: one for its sheet, one for its pictures. The blade's own cyan edge is laid over by itself (`_edge`).
3. Give it a row in `TABLE` (`attack_materials.gd`) and, if it is a kind of damage, a line in `OF`. That is all: the sheet, the parts, the light on the floor and on the figures,
   the shadow, what is left on the floor and what is seen on whoever it holds all come from the row. In `fx.gd` the word's old squares, rings and flashes go by themselves where
   `Kit.draws(<kind of damage>)` is asked.
4. Look at it on the bench first (`bench_attacks.gd --of=<kind>`), then in the game: `check_swipe_true.gd --film=fire --cases=cuts,whirl,lunge,erupt,crowd`.
5. Whatever is changed in the parts all share: fire on the bench before and after must be the same to the dot (`--step=1`, 346 pictures).

**Two that meet** are a row like any other, and a line in `MEET` (`fire+frost`: `steam`): a move whose word is a meld of the two is then made of that. What the meld drew before goes out
where it is drawn (`fx_melds3.gd`: Scald's hit and crack ask `fx.kit.draws`).

What told the three apart, for the next: ICE is feathers of rime with air between them and one bright edge, then slim splinters. LIGHTNING is bare air with lines in it, is gone for a
picture and seen once more (`flick`). VENOM is one dark rope with one bright line: it sags, breaks at its necks, and its drops fly on; it gives no light at all (`light` {}). STEAM rolls upward, soft-edged.

## 5. The rules it keeps

- The sheet begins, runs and ends with the blade. His own edge stays cyan; pink and gold glows are the enemy's.
- `MOST` caps every part. Of one blow the first three struck go off whole, the next three small, the rest only burn.
- A blow's burst is no taller than whoever is struck.
- No smooth glow, no dotted ring, no clean disc, no white star.

## 6. What it costs (this machine, a software renderer; not a phone)

| material | pictures in memory | script a frame, one struck: middle, worst |
|---|---|---|
| fire | 1.68 MB | 0.5 ms, 0.9; Eruption 1.4, 3.9 |
| ice | 0.34 MB | 0.4 ms, 2.7; twelve struck 0.6, 2.7 |
| lightning | 1.27 MB | 0.5 ms, 3.0; twelve 0.6, 3.1 |
| venom | 0.42 MB | 0.4 ms, 5.5; twelve 0.4, 1.0 |
| steam | 0.53 MB | not measured since it was made smaller |

- The worst frames are the ones in which a material is taken into memory, not blows.
- A material is taken into memory when a move of his is first made of it, before the first blow. All five and the plain blade's map: 4.9 MB
  of the 6 that are allowed.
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
| **Brawler** | works, measured | the fist, elbow, knee or foot itself, laid along its own way | `veteran_moves.ts` | nothing |
| **Demon** | works, measured | three claws, side by side | `slashTips` in `shadow_fx.ts` | Damning has no sheet of its own |
| **Mage** | works, measured | her hand and the staff's tip | `mage_up_art.ts` | nothing |
| **Tinkerer** | none | | | she strikes nobody with her wrench |

**Every hero's sheet is made of the word's material now** (`heroes_all.mp4`), and so is what he sends: `attack_kit.gd` `_his_shots` reads his own kit's `shots`, `orbs` and `traps` each frame and
draws them; the hero's own look asks `of_shot(p)` or `of_slot(i)` and leaves its picture out. **For a new thing that flies** (the Tinkerer's turrets of ab3db9e5c): if it is in `shots`, give its
`look` a height in `HIGH` and a size in `LARGE`, and skip it where it was drawn; if it is told as a "vial", it has its tail already (`tinkerer_look.gd` `_tail`). The Warlock's and the Demon's fire is
the row `hell`: fire's pictures in their cyan. The film of all: `check_swipe_true.gd --film=every --cls=<hero> [--arms=axe]`, `tools/heroes_all_film.sh`; of what is left: `--film=left`.

`tools/swing_paths.ts --speeds` prints how fast the tip goes in
every picture: the blow is where it leaps, and `at` begins there, never in the wind-up.

A thrust (a lunge, a straight punch, a stab) sweeps nothing: give the clip `thrust`, the picture from which it goes along its own length, and it leaves a wake that opens
behind its point.

## The words and the melds (24 December)

- **What a move is made of** is read off its words: `attack_words.gd` out of `assets/attacks/words.json`, which `python3 tools/materials_table.py` writes together with MATERIALS.md. A word's material or way is
  changed there, nowhere else.
- **The rows** (`attack_materials.gd`): `LIT` the four that shine and what was made of them; `WORDS` the eight dry ones and `own` (a word that says only how: his blade's own light), each only what is other than
  `DRY`; `MEETS` the five meetings with pictures of their own; `PAIRS` the other sixty: whose body, whose motion, and a row of colours that `mixed` makes (`RAMPS`: three made by hand).
- **The ways** (`attack_acts.gd`): one function each, the same for every stuff. `told` a word's own telling, `melded` a meld's: true, and nothing else draws it.
- **What stands on the floor for a word behind**: `attack_kit.gd` ZONES. **Colours**: a ring, flash or square in a word's own colours becomes its stuff wherever it is called from (`fx.gd` `_stuff`).
- Painted by `tools/words_paint.py` and `tools/meets_paint.py`; filmed by `tools/words_film.sh`; cover and colour by `--film=cover --words=<a,b>`.
