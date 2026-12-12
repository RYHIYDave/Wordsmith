# The monsters' true facings: the recipe (Monsters 9)

The art rulebook's Monsters 9: every monster is painted for real from FOUR directions, every boss from all EIGHT, never a
mirrored picture. His words, 11 Dec 2026: “For the next hour I want you to throw as many helpers you can at upgrading enemies to
the four facings and bosses to 8”. Branch `build/monster-facings-engine` holds the plumbing; the skeleton is the worked example.

## The convention (fixed)

- **4 sides**, in this order: `0 front` (facing down the screen and to the right, toward the camera), `1 back` (as it is today),
  `2 frontL` (the front facing down and to the LEFT, truly painted), `3 backL` (the back facing up and to the left, truly painted).
  The game picks one as it always did: left when `fx - fy < 0`, away when `fx + fy < -0.2`; never mirrored.
- **8 sides**: the heroes' order, `front, back, toward, frontL, sideL, backL, away, side` (src/art/sides.ts EIGHT_ORDER). The game
  uses `eight_side()` for any figure of eight, with no caller having to ask.
- Sides 0 and 1 stay today's pictures unless he says otherwise: with the switch off the game shows exactly those, mirrored.
- **The true back** (agreed with the dispatcher, 11 Dec 2026, build/facings-all): side 1 stays today's back, so that with the switch
  off nothing changes. Where today's back is a mirror (the figure seen from behind turned over, its weapon in its other hand), the
  Godot bake adds ONE MORE SIDE after its own 4 or 8: the figure truly turned to face up the screen and to the right (`rear`). The
  figure's file names it (`"trueBack": <its index>`); `lens` has one entry more, but `sides` in lists.json stays 4 or 8. With
  FACINGS on, the game draws it wherever it would draw side 1 (godot/scripts/baked_figure.gd `true_back`); with it off, never.
- Turned means turned: what is in its right hand stays in its right hand, the light still falls from the upper left.

## The switch

`godot/scripts/facings.gd`, `static var FACINGS := false`; `--facings=1` (or `0`) on the command line. OFF: every figure of four
or eight sides is drawn from its sides 0 and 1, mirrored, exactly as before (the centipede and the eight-sided figures their callers
already name stay drawn truly, as before). ON: drawn from its own sides (godot/scripts/baked_figure.gd `side_of`). Nothing goes live
until he has seen pictures and said yes.

## 1. Declare the figure

Add ONE line to `src/render/monster_sides.ts`, in the block for the workers, under your floors:

```ts
  fieldhand: 4,      // floor 12's
  'fieldhand:1': 4,  // a kind's other look: its bestiary name
  gking: 8,          // a boss
```

Nothing else in that file. A figure declared there and not giving its sides stops the bake with its name and what is missing.

## 2. Make its turned sides

The figure's make function (the one `src/art/bestiary.ts` `of` calls, or its `act1_figs` entry's `make`) returns the extra
AnimSets beside `front` and `back`: `frontL` and `backL` for 4; `toward, frontL, sideL, backL, away, side` for 8. Each must be
the figure turned round, painted. They are lazy (`lazyFrames`), so nothing is painted until baked. By the kind of art:

- **Sculpted on the heroes' bones (art/skeleton.ts, `project`)** and the **new mobs (art/new_mobs3.ts `mobSet`)**: the views
  `frontL` and `rearL` exist already. Four sides:
  `{ front: mobSet(M, 'front', pace), back: mobSet(M, 'back', pace), frontL: mobSet(M, 'frontL', pace), backL: mobSet(M, 'rearL', pace) }`.
  Watch its death: `mobSet`'s `die` for `frontL`/`rearL` falls as the front/back does (deathOfMob takes no turned view): give it
  one that falls turned, or check that it reads right.
- **Sculpted in 3D with a turn angle** (art/centipede.ts `CP_SIDES`, art/foreman_art.ts): turn by `FOUR_TURN[side].turn`
  (src/render/monster_sides.ts: front 0, back 90, frontL -90, backL 180, degrees to the figure's left). Eight: the golem's
  turns, art/tinkerer_art.ts `GOLEM_TURN`, and art/sides_more.ts.
- **Drawn in 2D by a kit rig (art/kit.ts `Rig`, art/mkit.ts `monsterArt`)**, the skeleton's way, the hook to fill:
  1. give the rig a `swap` flag: what it holds goes to its other arm, the free arm to the first, each posed from its own shoulder
     as the other was (art/monster_bones.ts `bones`, `swap`, `SWAP_OUT`), the layers ordered for which arm is now near;
  2. paint the turned rig through `paintTurned` (art/turned.ts): it paints with the light from the upper right (kit.ts
     `MIRROR_LIGHT`, which `lit()` reads; read it too in any hand-written shading, as the skeleton's `shade` and `sword` do) and
     turns the painting over about the floor point, its lights with it. Turned over, the weapon is back in its own hand and lit
     from the upper left;
  3. call `monsterArt` a second time with the turned rig (and the turned death) and return
     `{ ...art, frontL: turned.front, backL: turned.back }` (art/monster_bones.ts `makeSkeletonArt`).
  Parts stamped from a map shaded in the map (`stamp`: the skeleton's skull, ribs, pelvis) keep the map's shading, turned over
  with it: give a map of its own for the left if that shows.
- **Anything else** (a figure painted frame by frame): it needs its own painting from the other side; follow the nearest of the
  above.

### Its true back

Nothing to do for most figures: `tools/godot_bake_figures.mjs` makes it for every declared figure (src/dev/bake_monsters_page.ts).
It takes the art's own `trueBack` AnimSet if it has one, or else repaints the figure's front with every front stage turned to `rear`
(art/facings_turn.ts turnedSet, skin.ts STAGE_TURN). It keeps the extra side only where it differs from today's back, and prints
which of these applied: `its true back made`, `its back already true` (a Mob flagged `trueBack`, or the same both ways round), or
`NO TRUE BACK: not turned`. Give the figure its own `trueBack` when its painter keeps anything per view by the view's name (an eye
direction cached for `front`, a choice made on `view === 'front'`), because the repaint would reuse the front's. The deer, hound, rat,
stag and Rat King have their own (art/facings_f0912_kit.ts fourOf, eightOf). A 2D kit-rig figure (the skeleton, archer, cultist,
priest) has its back already true-handed; that is why flip(swap(back)) gives its backL. `WS_TRUE_BACK=0` bakes without it.

## 3. Bake and unpack into the game

From the repository's root (node_modules linked from another worktree if there is none; playwright's browser found with
`PLAYWRIGHT_BROWSERS_PATH` pointing at a folder with `chromium_headless_shell-<its number>` linked to the one in /opt/pw-browsers):

```sh
node tools/godot_bake_figures.mjs <figure>[,<figure>...]   # straight into godot/assets/monsters: <name>.json, <name>-<n>.png
```

Then in `godot/assets/monsters/lists.json` change your figure's `"sides": 2` to 4 (or 8) BY HAND. (tools/godot_monster_lists.ts
writes it too, but rewrites the whole file and drops figures it does not know, unfinished2 among them: do not commit its output.)
A figure baked by its own tool (the centipede's tools/godot_bake_centipede.ts, the cell row's, the moth's) bakes its sides there.
The release's packs (tools/bake_monsters.mjs, then tools/godot_unpack_monsters.mjs) bake every declared side the same way.

Then let Godot take the new sheets in: `godot --headless --path godot --import` (after copying an imported `godot/.godot` from
another worktree; a fresh import takes 40 minutes).

## 4. Check

- The sides 0 and 1 unchanged: compare each picture of the new bake's sides 0 and 1 with the old (git show HEAD:<file>).
- Look at it yourself: `python3 tools/facings_sheet.py <name> <scratchpad>/<name>_4.png` (one row a side at game size, and a
  `_x2`): frontL and backL must be the figure turned, the weapon in its own hand, the light from the upper left.
- In the game, both ways:
  `xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=facings --figure=<name> --facings=1 --shots=<dir>` and again
  with `--facings=0`. Every line `OK`, `FACINGS DONE ... all as wanted`; `<dir>/facings_1.png` shows it facing the eight ways.
  A boss's figure of eight is checked the same way (the heroes' order with it on, front and back mirrored with it off).
- With the switch on, the check wants the true back in place of side 1 and every list as long as the front's.
- Compare the new bake with the old one: `python3 tools/facings_same01.py <old dir> godot/assets/monsters <name> [all]`.
- Commit the figure's json, its sheets, the one line of lists.json, the one line of monster_sides.ts and its art. No stray `.uid`
  files, no package-lock.json.
