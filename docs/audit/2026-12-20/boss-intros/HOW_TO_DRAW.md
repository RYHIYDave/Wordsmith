# How to draw a boss a move of his own for his entrance

The stage for entrances is in `HOW_TO_ADD.md` (this folder). This page is the other half: how to draw a NEW move for a boss, seen
only in his entrance, and get it into the Godot game. The worked example is the Headsman's whetstone (`whet`), made on the branch
`feat/boss-entrances-art` as a proof of the path. Its owner's want: each boss's entrance is "a scene made for him, with new
drawing", not one of his fight's moves under black bars (his words: "Are you actually crafting entrances for these bosses or just
playing one of their attack animations with a couple black bars?").

**On the stage (`feat/boss-stage`) the whetstone is NOT played and NOT baked.** Its scene did not read, and the Headsman's real
entrance is being made. The stage carries the tools, this page and the worked example's source and test only: no baked picture,
no `whet` in `lists.json`, no `entrance` frames in `headsman.json`, and `boss_cines/headsman.gd` as it was (no `WHET`). Where this
page says the proof's film or the Headsman's file plays the whetstone, that was on `feat/boss-entrances-art`. The bake tool makes the
outputs again in about 2 seconds when an entrance wants them.

**The switch stays off.** `BOSS_INTROS` (`godot/scripts/boss_cine.gd`) is off; nothing here is seen in the game until he has seen
the film and said yes.

## 1. Where a boss and his moves are painted

- **The TypeScript in `src/` is the art tool.** Godot has no painter: every boss is painted by code in `src/art/` and baked into
  pictures. The Headsman is `src/art/headsman2.ts` (his look) and `src/art/headsman2_moves.ts` (his moves). The Unfinished is
  `src/art/unfinished2_sculpt.ts` and `src/art/unfinished2_moves.ts` (`UF2_LISTS`, his `tearFree` among them).
- **A boss is a `Mob`** (`src/art/new_mobs3.ts`): a skeleton (`Build`, here `H2_BODY`), a `rest` pose, moves (`stand`, `walk`,
  `attack`, `reel`, `dying`, and `more: { name: MobMove }`), and `bits(st, m)`, which turns a posed skeleton into solids (rods,
  balls, cloth, panels, motes, glows). The painter lights them from the upper left, seams them in indigo and puts his pink edge
  round him (`paintMob`, `paintMobOn`).
- **A move is a `Motion`:** `keys: [{ at: seconds, pose: Partial<Bones>, ease }]`. A pose says the body (`px py pz yaw pitch twist
  bend faceTurn faceUp ...`), the hands and the weapon. Hands (`src/art/skeleton.ts` `HandIn`): `rhIn: 2` puts the right hand at a
  point on the floor's axes (x forward, y to his left, z up), `lhIn: 3` puts the left hand on the weapon, `lhIn: 2` puts it at a
  point of its own. The axe is said by `axeWay(haft way, edge way)` and `draw` (how far up the haft his hand is); `axe2Of(skeleton,
  pose)` gives back its butt, eye, edge, horns and spike. `footwork(...)` keeps his feet planted where they stand (a move with no
  `feet` lets them slide with his body). A move that carries him ends where `H2_SHIFT` says.
- **Proportions, colours, outline, shading** all come from his own files: the build (`H2_BODY`), the ramps at the top of
  `headsman2.ts` (`BLOOD`, `LEATHER`, `COAT`, `HAFT`, `BLACK_STEEL`; `FLAME` in `mkit.ts` for the enemy's fire), the rim
  (`ENEMY_RIM`), the canvas (`H2_CANVAS`, 480 x 450, his feet at 200, 316). A new move made on his `Mob` gets all of it for nothing.
  Something new he holds (the whetstone) is one more solid put in `bits`, with a ramp of its own.
- **Facings.** A boss is baked from all eight sides (`front, back, toward, frontL, sideL, backL, away, side`: the order is
  `godot/scripts/baked_figure.gd` EIGHT_ORDER), each truly turned (`src/art/mob_turned.ts` `sideStage`). **A move seen from one side
  only is painted for that side alone**: the game shows a side's own pictures of a list if it has them, and the front's
  (side 0) if it has none (`baked_figure.gd`, the loop after `_names`). So a one-facing move is laid in side 0, and every facing
  shows that one painting. Choose the side by painting a strip from several (`peek`, below) and looking. For the whetstone the
  front was clearest: from the side the stroke ran behind his hood.
- **How to start a new move for an entrance** (`src/art/headsman2_whet.ts` is the pattern): a file of its own that nothing of the
  game imports; a `MobMove` for the new move; and `HEADSMAN_ENTRANCE = { ...HEADSMAN_2, more: { ...HEADSMAN_2.more, whet }, bits }`,
  his `Mob` with the move beside his own. His fight's `Mob` is not touched, so his release bake and his fight do not change.
  Measure, don't guess: `tools/whet_grip_probe.ts` found by arithmetic a grip where the haft clears both legs and both hands are within
  reach (his arm is 46 long), before anything was drawn.

## 2. From painted frames to what Godot loads

- **What Godot loads** (`godot/assets/monsters/`): `<figure>.json` (sheets, `frames` [sheet, x, y, w, h, part], `parts` {w, h,
  ax, ay, density 2, lights, aura}, `lens[side][list]`, `at` [side, list, frame, frame index]), the sheets `<figure>-<n>.png`, and
  `lists.json`, which names each figure's lists in order with their frames a second. `baked_figure.gd` reads them; a list is found
  by its name in `lists.json`, so `_set_list("whet")` works only once it is named there.
- **A boss's whole bake**: `node tools/bake_monsters.mjs --only headsman` (the release's bake, in a browser page: Chromium is
  installed) or `node tools/godot_bake_figures.mjs <figure>` (straight into `godot/assets/monsters`), then
  `npx tsx tools/godot_monster_lists.ts` for `lists.json`. The Unfinished has his own: `sh tools/unfinished2_bake.sh [lists]`
  (`tools/unfinished2_film.ts` paints a list from one side to PNGs, `tools/godot_bake_unfinished2.py` lays them on sheets; his
  `tearFree` is painted from the front only). The Headsman is 3,267 frames over 18 sheets; his whole bake was not run here (not
  needed, and not timed).
- **An entrance's own move (new, made for this)**: `tools/godot_bake_entrance_move.ts`.
  - `npx tsx tools/godot_bake_entrance_move.ts headsman whet peek <dir> front side back toward` paints a strip of the move from
    each side named, to choose from. About 1 to 2 seconds for four sides.
  - `npx tsx tools/godot_bake_entrance_move.ts headsman whet front` paints it from that side and lays it beside his bake: a sheet
    of its own (`headsman-whet.png`, 1,822 x 166, 18 KB), its frames and parts added to `headsman.json` (marked under `entrance`),
    in side 0 (and its own side, if not the front), and `whet` named after his lists in `lists.json`. Under 2 seconds. Run again,
    it takes out what it laid before and lays it again (the same bytes). His other pictures are not painted again.
  - A new boss's moves go in its `ENTRANCES` table (one line), from his own `src/art/<boss>_<move>.ts`.
  - `tools/godot_monster_lists.ts` now keeps an entrance's lists when it writes `lists.json`. **Careful: that tool, run on its own,
    already drops entries other bake tools added (the `unfinished2` entry, 53 lines): it was so before this work. Do not run it
    and commit its `lists.json` without looking at the diff.**
- **HIS ORDINARY BAKE WIPES THE ENTRANCE'S FRAMES. Put them back after it, every time.** `node tools/godot_bake_figures.mjs
  headsman` writes `headsman.json` again from his fight's moves alone: no `entrance`, so `whet`, `light` and `turn` are gone from it
  (and `tools/godot_monster_lists.ts` then drops them from `lists.json`, since it keeps an entrance's lists only when the json has
  `entrance`). The entrance's own sheets (`headsman-whet.png` and the rest) stay on disk but nothing names them. Nothing errors: the
  entrance's `clip` beats simply play nothing (`monster.gd` `_set_list` asks `art.has`). After ANY bake of his, run, in this order:
  ```
  node tools/godot_bake_figures.mjs headsman            # (his ordinary bake, if it was wanted)
  npx tsx tools/godot_bake_entrance_move.ts headsman whet,light,turn side   # puts the entrance back (all three: what is not named is taken out)
  godot --headless --path godot --import                # the new sheets taken in
  ```
  and check: `headsman.json` has an `entrance` key naming `whet`, `light`, `turn` and `props`, and `lists.json`'s `headsman` ends
  with `whet`, `light`, `turn`. The side is `side` since round three (it was `back` before).
- **Godot must import a new sheet**: `godot --headless --path godot --import`. On a fresh checkout this imports the whole project
  (over 10,000 files) and is the slowest step by far (see the timings in the report, the last commit); once imported, a new sheet
  alone takes seconds. Commit the sheet's `.png.import` beside it, as his other sheets have.
- **Limits**: no picture over 4,096 dots a side (`--only=bigpics` checks a floor's); the entrance tool keeps a move to one sheet
  of at most 2,048 a side and refuses more. A figure whose file has `groups` has its sheets taken in a move at a time
  (`baked_figure.gd` `lazy`); the Headsman's has none, so `headsman-whet.png` is taken in as his other sheets are.

## 3. How a drawn move plays in an entrance

- **The Unfinished** (`godot/scripts/act1/unfinished.gd`): his opening is one of his fight's own acts. `cine_intro(m)` (asked by
  `doors.gd` `_intro`) marks him called; `forced()` then gives the last of his `ACTS_2`, `{"id": "unfinished:tear", "clip":
  "tearFree", "long": 5.7, ...}`, which plays his list `tearFree` (front only) while his rules (`_tearing`, `UF_2["tear"]`) shake
  the screen and throw the slabs. `act1/unfinished_cine.gd` only frames it: camera, bars, his name.
- **Any other boss** (`godot/scripts/boss_cine.gd`, his file `boss_cines/<kind>.gd`): a `clip` beat plays any list he has by its
  name: `{"t": 0.0, "do": "clip", "clip": "whet", "face": true}`. It needs only that the list is in `lists.json` for his figure
  and in his `<figure>.json` side 0. It is not one of the fight's moves and needs nothing in his rules: `monster.gd` `_set_list`
  plays it from its first frame (or `from` seconds in) and holds its last. His sounds go in `sound` beats; what only he does
  (a mark, a prop) in an `own` beat, a static function of his file.
- **Timing**: a list of n frames at 30 a second lasts n / 30. The whetstone is 13 frames (0.43 s), so the Headsman's file adds
  `WHET` to every time after it (`boss_cines/headsman.gd`).

## 4. Scenery and props

- **The Headsman's yard** (floor 2, laid by `src/game/yard.ts` and `src/game/first5.ts`, drawn by `src/art/yard.ts` and
  `src/render/yard.ts`, recorded for Godot in `godot/assets/looks/floor2v3.json`; tiles from its far corner at 112, 90, 13 each
  way): the scaffold, draped, in the middle (about 118.5, 95.4: the floor's own block and basket on it; he waits at the foot of
  its steps), the long gallows against the far wall (122.5, 91), the grindstone (123.9, 93.9), the great bell (113.6, 92.8), the
  stocks (114, 99), the gibbet (113.1, 101.4), a brazier of irons (115.5, 98.5), the yard's torch, a barrel and a pail by the
  arch, puddles, and the gate (arch, portcullis) he came through. In the round-three film he vaults over the yard's low wall.
  The grindstone is already there: a natural partner for a whetting scene.
- **How a place is drawn in Godot** (`godot/scripts/look.gd`): every item is a picture with its anchor on a screen point
  (x = (wx - wy) * 16, y = (wx + wy) * 8, game pixels), on a layer; what stands among the figures goes in `look.stands`
  (`stands.gd`, sorted by depth). The scaffold and gallows are cut in strips and seen through while the hero is behind them.
- **A new prop for an entrance**: an `own` beat in his file makes a `Sprite2D` (its picture a new file in `godot/assets/`, baked
  as the gate's are), sets its position from the world point, and adds it as a child of the entrance node (`c`, the boss_cine
  instance) or of `look.stands` so that it sorts among the figures. A child of the entrance node is freed with it when the fight
  begins; one added to `stands` must be freed by a later `own` beat. With the switch off his file is never loaded, so nothing of
  it exists.
- **Moving or changing a prop**: `look.hide_stands_at(point)` hides what stands at an anchor (show it again by making those
  nodes visible), `look.play_variant(name)` plays a recorded state of a place (a door, the warp), and the yard's own gate has
  its own beat (`look.yard_gate_fall`). A prop an entrance moves must be back as it was, or harmless, when the fight begins.
  The fight must begin exactly as today: his floor's own check, with the switch off and on.

## 5. Sounds he and his yard already have (nothing may be generated or bought)

Files in `godot/assets/sound/` as `<name>_1.mp3`, `_2.mp3` (played by name: `sfx.play(name, db)`, a `sound` beat). His fight
plays `boss_roar`, `swing`, `slam`, `hit`, `explode`. Steel and scraping: `atkSteel` (the knights' and footmen's blows; the
whetstone's scrape in the proof), `anvil`. The yard's: `f2_bell`, `bell_ring`, `f2_gibbet`, `f2_ravens`, `gate_fall`,
`portcullis`, `fire`. His three spoken lines are `godot/assets/voices/headsman_<line>_<take>.ogg` (doors.gd `LINES`: "Kneel.",
"The block is waiting.", "Your name is on my list."), said on a retry; his entrance's own is "Sharp enough to take your head."
(`voices/real/headsman_m3_1.ogg`, `boss_cines/headsman.gd` LINE). Another boss's own sounds (`scraper_claw`, `colossus_tentacle_scrape`) are
his, not the Headsman's.

## 6. What the art rules demand of a new move before the owner sees it

From `docs/art/RULEBOOK.md` and `docs/art/ATTACK_STANDARD.md`:

- **Attack or not.** A move that strikes has a force card: `node tools/force_card.mjs --body <force.json>` must say PASS with
  every effect off, by a notch (15%) over its measure, before any effect is drawn (ATTACK_STANDARD 3, 4; `--selftest` proves the
  script). A move that does not strike (a whetstone, a taunt) has no card (ATTACK_STANDARD 10), but every movement rule holds.
- **Real hands and wrists** (Movement 10, 11): the weapon fixed in the fist, never sliding; arms never stretched; a tool held as
  its trade holds it; nothing turned to the player just so it shows.
- **Nothing through anything** (How art is made 7): his arms, his coat, his axe, anything new he holds.
- **Weight** (Movement 1, Animations 1): his body goes with what he does; as big and wild as it will go.
- **Feet grip the floor** (Movement 8); nothing jerks or jumps inside a move (Movement 5).
- **Colours**: only the enemy's pink burning to gold glows on him; never cyan (Pillar 4, Colour 3). Sparks gold and white-hot.
- **Crisp pixels, his pink edge, real shapes** (Pixels 1, 5; How art is made 9).
- **Readable at phone size** (How art is made 6, 10): his silhouette and the action read at the game's own size, beside the
  Brawler.
- **An entrance strikes the hero only where that is its idea; no two in a row alike.** The owner's words, 22 Dec 2026: “It doesn't
  always need to hit the character.  It's fine if that's the idea, but let's not fall into a pattern”.
- **The body first, bare** (ATTACK_STANDARD 3): the effects are drawn only with `m.bare` false, so the move is checked without them.
- **Checked by someone who did not draw it** (ATTACK_STANDARD 7), and **one version** shown to him beside its measure.

**The tools that check them:**
- `src/art/boss_checks.ts` `checkBoss(mob, shape, ['<move>'])`: every frame, front and back: nothing through his body or coat,
  feet that grip, nothing in the floor, no jerks. The entrance moves' own test runs it: `npx tsx --test tests/headsman2_entrance.test.ts`
  (2 seconds). That test adds what the boss checks cannot see: the axe fixed in his hand, his arm never stretched, the stone on the
  edge as drawn (it is bowed: a straight line between the horns runs 4.5 inside the steel) and never through it, nothing cyan,
  his pink edge, nothing cut off, no sparks with the effects off.
- `tests/headsman2.test.ts`, his fight's own (unchanged).
- `tools/force_card.mjs` for a move that strikes.
- The film: `tools/boss_intro_film.sh headsman <out dir>` (the switch on for the film only), then every frame of
  `headsman_dense.png` looked at, at full size.

## What the checks caught in the proof (so the next helper does not repeat them)

The first painting had his left hand inside the blade (an offset the wrong way along `out`), the haft passing through his right
leg, his upper arm through the blade as the stone came off, the stone inside the bowed edge mid-stroke, and a frame counted as
on the edge after the stone had left it (a key between frames). All five were found by the checks above, not by eye.

## What the proof's film showed (read this before placing a new move in an entrance)

`tools/boss_intro_film.sh headsman` with the whetstone first (`headsman_whet_for_him.mp4`, `headsman_whet_dense.png`):
- **The camera reaches him about 0.1 s in.** The first three frames of a move begun at the entrance's first beat are never seen.
  Begin a short move a little later, or have the camera on him first.
- **He stands behind the yard's low wall**, and its merlons hide the blade's head and his stone hand: on the phone the stroke reads
  as a few gold sparks at the top of the wall, not as a man whetting his axe. Look at where he stands in the round-three film
  before choosing what he does and from which side it is painted; a move at the height of his chest or head is half behind it.
- **A move cut straight into another pops.** The whetstone ends in his rest pose facing the front; the vault begins 0.6 s into its
  own pictures, crouched and facing the hero. End an entrance move where the next one begins (its first frame), or play the next
  from its own start.
- **His glint also lights his hood.** `m.glint` (headsman2Bits) brightens the pink in his hood as well as the edge: after the
  stroke his hood flares for 0.2 s. Fine in the enemy's colour, but know it is there.
- **The path itself held:** painted, baked and played with no error; his entrance's check (17 checks, 0 wrong) and his floor's
  boss check, the switch off and on, as before.

## Round two: the Headsman's real entrance (on `feat/boss-entrances-art`, NOT passed: see its report)

What was made, so that the next helper starts from it:

- **One move to a file, one frame for all of them.** `src/art/headsman2_scene.ts` (what the moves share), `headsman2_whet.ts`
  (1.9 s a round), `headsman2_light.ts` (0.9 s), `headsman2_turn.ts` (2.5 s, his line in it), `headsman2_entrance.ts` (his Mob with them beside his own). The
  tool now bakes several lists and an entrance's props in one run: `npx tsx tools/godot_bake_entrance_move.ts headsman
  whet,light,turn side` (run again, the same bytes; it takes out everything an entrance laid before). His file plays each list
  in its own `clip` beat (`godot/scripts/boss_cines/headsman.gd`).
- **Every pose said facing the hero, his body turned round at his work** (`turned`): so the game's facing never changes in the scene,
  and the last frame of the last new move IS the first frame the fight's move is played from (here his vault at 0.24 s, its crouch).
  The test proves it joint for joint (`tests/headsman2_entrance.test.ts` 4). No pop into the fight's move.
- **Which way to turn him** is found by looking, not by reasoning: `peek` from the side the game shows him (the hero to the north:
  his true back's side, painted as `rear`, which is not the other sides' turned stage). From there, turned 180 or 135 his work was
  hidden by his own body or seen edge on; turned -90 (to his right) the blade was broadside and the sparks clear. What faces the
  camera on a stage can be read from it: `stage(...).seen(v)` of ways round him (the widest across the screen is the way a flat
  thing must run to face the camera square).
- **Measure, then pose.** `tools/whet_grip_probe.ts` (grips by arithmetic: haft clear of the legs, both hands in reach) and a grid
  search scored by `checkBoss` itself (135 grips tried in a minute, the clear ones taken).
- **One smooth curve through the keys** (`smoothed` in the scene file: a key every frame, Hermite through the keys, at rest at both
  ends). Eased keys start and stop at every key, and the boss checks' jerk tests (a step 2.2 times its neighbours' "leaps"; a turn of
  more than 120 degrees at speed "turns straight back") catch it. Every hand of a smoothed move said on the floor's axes (`rhIn`/`lhIn`
  2); a key that changes how a hand is measured mid-move makes it leap (his stand holds the axe on his chest: `onFloor` solves it).
- **A held thing never slides**: `draw` (where his hand is on the haft) never changes inside a move; a swing that would put the haft
  through his leg is moved, not shortened.
- **Real props in his frames**: the stone (a rod in his fingers, on the edge AS DRAWN: the edge bows 4.5 out past the line between
  its horns), dropped out of his opened hand, its knock on the snap of his head. A prop that must stay after his own moves end is a picture of its own
  laid in the world (the stone on the floor: `STONE_LYING`, `headsman-stoneLying.png`, laid on `look.flat_layer` by an `own` beat, under every figure).

What stopped it (read before staging any boss near a wall):

- **His spot.** On floor 2's yards the Headsman waits a tile and a half inside the yard's wall nearest the camera. That wall's face
  covers him to the shoulders. Its faces can be faded round him (`stands.gd` `through`, added for this: as walls fade round the hero,
  wider and fainter, judged from his chest), and they are; but **a block of the wall's top stays drawn over his hood, his axe head
  and his stone hand**, all through his work. Neither the place's second window (`look.gd` `spot_window`, which opens
  walls that stand whole) nor judging the fade from higher up him reached it, and what draws it was not found (it is not a picture
  under `look`; the walls are under `stands`). The same thing failed twice, so it is reported, not tried a third time.
- **A prop must be held to his own ground**: measure where the wall is before laying anything long on the floor.
- **His spot changes with each laying of the floor** (`floor2v3_n1` and the others): in one run he stood at 124.5, 109.5, in another at
  117.5, 101.5. Read where he and the walls are in the game itself (an `own` beat that prints the map round him) before choosing what
  he does and where.

For the next boss: find his spot and what stands between it and the camera FIRST (an hour saved); stage the scene where nothing
stands in front of him, or ask the main chat to move his spot; then draw.

## Round three: the Headsman's entrance staged for him (`feat/entrance-headsman`)

The second try at his scene, built on the first try's moves (round two, above). What changed, and why, for the next boss's helper:

- **STAGE FIRST, THEN DRAW.** The stage now lets a boss wait somewhere of his own, at work, from the moment his floor is laid
  (`boss_cine.gd` `wait`; his file's `wait: {"at": <a static function of his file>, "clip": <a list>, "min_lead": s}`). His
  function works the place out from his ground's own pieces (the Headsman's `work_at`: from his scaffold, which the yard is laid round
  in every laying, and facing his gate). Take stills of two or three places at the phone's size with the entrance's own camera
  (`WS_BOSSINTRO_FILM=1`, `--shots`, every frame kept) BEFORE drawing, and look at them FULL SIZE: half-size sheets hid a near wall's
  merlons crossing his legs at the third place tried.
- **How the floor's camera-side walls cover a figure.** Every wall nearer the eye than him (on floor 2's yard: the south wall, along
  y, and the east wall, along x) is drawn over whatever lies above its top on the screen. A tile further from such a wall lifts him 32
  world px clear of its top line; the yard's are about six tiles' worth tall. In the yard, the only open floor clear of them is the half
  away from the eye, and that is where the hero comes in.
- **WHAT STANDS IN THE WAY (the Headsman):** his vault, as the owner liked it, bites about six tiles ahead of where it springs from,
  its blast ring 2.5 tiles wide (`headsman.gd` VAULT `spot` 6.121). The hero is held where his gate drops him, two and a half tiles
  inside the yard's far wall. Every place six and a half tiles or more from there is against the yard's near walls; every place
  clear of them is about six tiles or less from the hero. So in this yard he cannot both work in the clear and bring the axe down
  BETWEEN you: he works in the clear (the yard's west edge, six tiles west of his scaffold and half a tile toward the eye) and the
  vault's axe comes down at the hero's feet, the blast round him. That is the main chat's to put to the owner.
- **The view the game shows.** A move painted for one facing is baked from the side the game draws him from when he faces the hero
  from where he works: from the yard's west edge, `side` (the hero to his front's right on the screen). His entrance's pictures are
  said facing the hero (`face` beats), his body turned round (`ROUND`, here -135: his back to the gate, facing open floor; turned 180
  he would face the yard's west wall half a tile away).
- **A loop of his work.** `whet` goes round (its last frame its first: the test proves it); the light begins at the end of the flick;
  the stage begins the scene when his work comes round to that frame (`out`; `lead`, at least `min_lead`: the camera reaches him first and
  sees a stroke). The fight then begins that much later: the check's "began as his fight did" line counts it.
- **Things the checks caught this time, not by eye:** a bigger body swing with the axe held at a fixed point puts his own arm through
  the blade (move the body by sinking and rising, `pz`, not by bowing into the steel); a hand stalls at the end of a stroke unless the
  stroke runs on off the tip before the flick; a bowed head turned even a little swings far (lift it before turning it); and a stage
  bug: the `move` beat changed his place without placing him on the screen, so for one frame the camera, his light and his line went
  back three tiles (mended: `m._place()`; the check's new line "he is never seen to change place" measures it).
- **A prop on the floor must be held to open floor as the eye sees it**, clear of the near wall's top and of the yard's
  brazier. Look at the frame, full size, where it lies.

## The Chained One's (`feat/entrance-chained`): what is new in how it is made

- **A figure of its own, not lists beside his fight's.** `tools/bake_chained_entrance.ts` bakes each front as `chained_entrance_<front>`; `boss_cines/chained.gd`
  puts it on him as he is hung up (`work_at`, `hang_up`) and takes it off as his fight begins. His fight's files are never opened, his ordinary bake
  wipes nothing, and only the front his hall shows is read (about 41 MB raw). Its waiting list is named `idle`, a name his fight's figure has too, so
  that the stage's `wait` finds it.
- **Big props are pictures of their own** (the pillars, the dust, the rubble: `pics` in the same file), each hung from its own point on the floor and played by the scene's clock.
- **His place moves on at the end of his stride** (list `rise`, hung from there), so his light, his ring and his line are with him from then.
- **The camera went to and fro** while the hero was half in the close frame's corner: stand him far enough off, or far enough round, that the hero is wholly in or out.
- **Look at what burns near his place**, on the floor and behind him: fires are drawn over whoever stands there.
- **A lean must be seen from the side.** Turned toward the eye his haul read as a squat; seen from his front as the game has it, the same lean is a slant. Turn the scene, not the pose.
- **If his reach stops the pose, let the thing that holds him give**: his chains run out through the rings (`linkAt`), so he can lean.
- **The hall can give him the light** (`chained.gd` `_hall`, `_light`): its floor grates sink to a third while he has the scene, its hanging chains fade where they cross him; all of it back as the fight begins.
- **Stay close on him through his great moment, and come out once**: `hero_out` in an `ENTRANCE` keeps the hero out of the frame till its first `shot` (`boss_cine.gd`). Only as his arms come down does the camera ease back to both of them, there before his line.
- **`no_ring`** in an `ENTRANCE`: the dotted ring of his words is not drawn under him (`shadows.gd`).

## The Amalgamation's (`feat/entrance-amalgam`): what is new in how it is made

- **One body moved from shape to shape** (`src/art/amalgam_scene.ts`): its fight's own lumps and arms, put elsewhere (`amalgamBits` takes a heap and arms given to
  it), so that its last picture is its fight's own stand and nothing is seen to change. `tests/amalgam_entrance.test.ts` proves it.
- **A drop in size is hidden by the blow**: it strikes the floor big, is held a frame or two, and goes down to its fight's size while a hundred bones come down over it.
- **A camera of its own** (`camera` in an `ENTRANCE`, `boss_cine.gd`): for a scene that is not on the boss all through. Safe framing is then its file's to keep. The camera is
  a frame behind what is drawn, so a fast move is framed with its next pictures as well as the one now.
- **A boss who is not there yet** (his meta `cine_unseen`, `sight.gd`): no picture, no shadow, no badge, till his scene brings him.
- **Seen in the dark at no cost**: what the scene lights is drawn over the hall's dark (`z_index` 51 on the sprite itself, still sorted among the figures), its brightness by
  its `modulate`. No second copy of anything.
- **A flood is a few painted rollers** (`wavePainted`: a head and a body, 8 pictures round), many to a stream, each on a way laid out beforehand; the loose bones leap off their backs.
- **A skull is not a ball**: without its cheeks and jaw it was taken for a football. And lit eyes need dim bone round them, not a bigger glow.
- **A line that stands by a great body, not by a head**: `line_beside`; the check measures it from the nearest painted dot of the figure (40 px).
- **End on the boss, not on the hall**: after a great shape falls, the camera goes in on the fight's own body for one last word, its name over that, and only then out to the fight.
- **Its light stays with it** (`amalgam.gd` `MawLight`, `MAW_LIGHT`): the scene's own light is handed over to its fight's as the camera eases out.
