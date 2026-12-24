# How another floor is made with the prison's tool

The picture is not painted; the place is BUILT, as solids, on the floor's own map, and one light is let into it. Every shadow, bar and branch
on the floor falls out of that. You build things and cut holes for the light. The model of a place is the king's tomb.

**Knows no place (do not put a tomb in it):** `src/art/solid/` (world.ts: map to solids, the eye's line, light, air, water, torches;
shapes.ts; openings.ts: what the light passes; deep.ts: what lies below), `tools/godot_solid.ts`, `tools/godot_solid_pack.py`,
`godot/scripts/solid_place.gd`. **Is the tomb:** `src/art/king_tomb.ts`, `king_tomb_deep.ts`, `godot/scripts/prison_anew.gd`, one entry in
`tools/solid_places.ts`.

1. **Start from what today's floor has.** `today(<laying>)` in solid_places.ts reads its map and what stands where. Whatever a tile is shut for
   today must still be SEEN there: every solid prop of the old look needs a shape in your `thing`. The map is never touched.
2. **Choose the stuffs** (`STUFFS`): nine tones each, dark to light, the colour turning as it darkens (never the same hue all the way). `warm:
   true` gives a stuff two more rows for torchlight. All rows together: 28 at most (255 colours). Give `day()` too, or return the colour as it is.
3. **Say how floor and wall are worked** (`Skin`): your slabs, planks, courses. Set `S.m` (stuff), `S.v` (lighter or darker, about -1.5 to +1),
   `S.gloss`; `S.lit` where metal decides its own tone in the light. Few details, large ones: joints, an edge toward the light, one crack in
   five slabs. No fine noise: it reads as dirt, and it doubles the file.
4. **Lay the walls:** `begin(map, skin, 2, fallen)`: walls he can stand behind are 2 high, those that hide no floor rise to 3.9 by themselves.
   `fallen` says where a near wall over the deep has come down (one stretch of some rooms; walls are whole on the whole).
5. **Dress the tall walls:** `faces()` gives every straight run; work in (u along, w out, z up) through `onFace` and `faceBox`. `carve` cuts niches.
   One big thing to each bay, and the bays differ.
6. **Shapes are distances** (shapes.ts: box, oct, taper, capsule, chain, limbs; join with min, cut with max(a, -b)). Flat pieces with edges; no balls,
   no plain tubes. The box you give `add` must hold the whole thing. `stand: true` for whatever he can walk behind, with `d` = x + y of its middle.
7. **Let the light in** (`open(opening(x, y, r, kind, seed))`): one great slab to a room, one or two lesser, one so near a wall that it climbs it.
   (x, y) is where it lands. A light through your own thing (a torn tent, leaves, a wheel) is one more kind in openings.ts: `f` says open or
   not, `hull` its outline without the bars (the shaft in the air goes by that).
8. **What moves is a list of steps** (`Mover`): the things it is at each. Doors by the map's own number, props by theirs, stairs as a well. Godot shows a
   step when the game says so. No films. Traps are movers of kind `trap`, by the map's own number (spikes: down, two that tremble, then up; a plate: up,
   trodden); the general part has the game lay them, and the waypoint, wherever the map has one, and says so aloud if a trap has no picture.
   `--only=prison --part=whole` counts them for floor 1: copy it for yours.
9. **The deep** is a shape that repeats every 24 tiles, and its water. Shapes as large as houses; it must be plain at once that one cannot walk there.
10. **Look, then bake.** `WS_TMP=<dir> npx tsx tools/godot_solid.ts <place> <laying> --at=x,y [--day]`: one phone's screen, `<dir>/look.png`, in some
    fifteen seconds. The whole: without `--at`, about five minutes a laying (`deep`: the colours and what lies below, first and again after any change
    of a stuff). In Godot: a script of ten lines that extends solid_place.gd (`HERE`, its files' folder; `lay`; what only it has) and ONE LINE in
    `godot/scripts/prison_whole.gd` PLACES. Then the pictures: nearly black under 4%, light over 12%, the middle over 45. `*.solid` is in every
    export's own list already.

11. **An open place** (floor 2, `src/art/yard_anew.ts`, is the model): `setLight(ax, ay, top, foot)` first (a low moon: long shadows). A `Skin` with
    `sky` has no openings and no shafts: the light falls wherever nothing stands in its way, so what stands between it and the ground IS the picture.
    `head` shapes a wall's top (roofs), `foot` how it is lost below, `begin(..., high)` says each wall's height yourself. In `solid_places.ts` give
    `sky` (one far picture, a cloud picture, their colours) in place of `deep`; Godot then runs clouds in the sky and their shadows over the ground.
    `tag: 1` on a thing marks its piece: `hide_marked` puts all such out of sight (the cell row's house while he is inside).
12. **A place inside a place** (floor 2's cell row, `src/art/row_anew.ts`): a file of its own beside the laying's (`<laying>_row`), in the same colours,
    its own light. `bare` in solid_place.gd lays it with nothing beyond it, `rest(true)` puts one of the two to sleep while the other is seen. Its light:
    windows as openings on the floor's plane (`slab`: a window in a wall the eye never sees whole); `within` says where that light may fall at all,
    `air` where its shafts hang. Walls toward the eye are cut low with dark heads. A wall something climbs over must not be `tall`: cut out piece by
    piece, its own stones hide who hangs behind it (climber.gd; `over` in the head says how high each wall and roof is, step by step).

13. **A place without walls** (floor 10, `src/art/fen_anew.ts`, is the model): a `Skin` with `land(x, y)` has no tiles: how high the ground is anywhere is
    yours to say (keep it at 0 wherever a body can stand; `toLand` there: how far it is to such ground; outside it the bank may tear, slope and go under).
    `sea` is water one sees INTO: `dot` says what a dot of it is (a bank under it, a tree mirrored in it, a shadow on it); 0 is open water, which Godot
    paints itself, out to the edge of the picture (solid_place.gd SEA). In `solid_places.ts` give `sea`: the bed's picture, the net's, and four rows of colours.
    A LIGHT THAT MOVES is not baked: `takes` says how much a dot would take of it (0 to 2), Godot chooses the row by how far off `glow` is.
    `--at=x,y --lit=0..3` looks at one screen in five seconds, without the net.

What went wrong here first, so that you need not: light through a clean round window looks like a wheel laid on the floor; bars too fine turn a
picture under them to noise; keys lying on the floor read as letters; a low noise over the floor becomes a map of clouds in the light; six slabs of
one size are a pattern; loose dots at an edge are a cloud, not mist (give the distance a flat paler tone).

## ONE TOOL FOR ALL FIVE FLOORS (23 Dec): what it gives, by what you want

**What a place must give** (`tools/solid_places.ts`, one entry in PLACES): `out`, `layings`, `lay(name)` (which calls `A.colours`, `A.begin`, puts the
things, lamps and lights, and gives back `{ movers, more }`), `mist`, and `deep` (or `sky`, in the open). All else may be left out.

| You want | Say |
|---|---|
| a place higher or deeper than the tomb | `A.roof(top, foot?, high?)` before `A.begin`; another light too: `A.setLight(ax, ay, top, foot)` |
| to say each wall's height yourself | `begin(L, SKIN, low, fallen, (k, i, j) => height)`, or `=> [height, nobody can stand behind it]`; `k`: how many tiles behind it the next floor is |
| a lamp that is no torch | `A.lamp(x, y, z, r, k, { fall, dark, hot, cold, sort })`: `fall` 1.1 a torch, 4 to 10 lights a room, below 0 a pool with a hard edge; `dark` no flame drawn; `hot` in the fire's own rows; `cold` no warmth; `sort` what godot draws there |
| one great light from outside | `A.open(opening(...))` (floor 1) |
| the open sky | `SKIN.sky` and the entry's `sky` (floor 2) |
| a fire from below | `A.under(...)`, `colours(..., { below: { ramp, mix } })`, `SKIN.footFire` (floor 3) |
| great lights within, every shadow away from them | `A.source(x, y, z, r, k)` (floor 4) |
| light out of cracks, with a ramp of its own | `A.vein(...)`, `colours(..., { second: ramp })`, a stuff's `glow: true` (floor 5) |
| what burns by itself, whatever falls on it | `S.glow = <tone>` |
| polished stone that mirrors | `S.mirror` 0 to 1 |
| raw rock for walls | `SKIN.rough`; walls that hide nobody laid in the ground: `SKIN.footLies` |
| ground sunk below 0 (`height` -1) | nothing: the map says it, and it is sunk; stairs, sides and the light in it with it |
| no dither; an even rim to a lamp's warmth; a stairwell's own dark | `SKIN.crisp`; `SKIN.fineRim`; `SKIN.well` |
| a deep with lights of its own | `Deep.own` (a tone for a dot, or null), or `Deep.dot` for all of it; a second deep: the entry's `deep2`, `mist2` |
| something that turns in the deep; a thing with a film of its own | the entry's `wheel`; `film` |
| a mover that lays the place itself anew at each step | the mover's `again` |
| a smaller sheet of what stands | the entry's `widest` (2048 to 4096): past it what stands is cut into strips |

**In Godot** a place shows a state by its name through four calls of solid_place.gd: `show_variant(name, k)`, `play_variant(name, from, loop)`,
`has_variant(name)`, `clear_variant(name)`; a warp is `play_variant("warp")`, a waking waypoint `way_woken()`, a trap `show_trap(...)`.

**Renamed as the five were joined:** `reach(top)` is `roof(top)`; `lamp`'s sixth word and those after it are one `{ ... }`; `Skin.foot` as floor 3 had it is
`footFire`; `S.raw` is `S.glow`; `Deep.glow` is `Deep.own`; `colours`' last word is `{ below, second }`; `begin`'s `high` is told `k` first;
`show_state`, `clear_state` and `way_warp` are `show_variant`, `clear_variant` and `play_variant("warp")`; `PrisonAnew.ON` and each place's `here` are
`prison_whole.gd`'s PRISON_ANEW and PLACES.

**Proof that nothing else changed:** bake a laying again and hold it against the file its maker baked: `python3 tools/solid_same.py <a.solid> <b.solid>`.

## What floor 3 added to the tool (the black iron prison: src/art/iron_prison.ts, godot/scripts/iron_anew.gd)

- **A fire from below:** `A.under({ x0, y0, x1, y1, f, at, k, r })`: a hole in the floor, `f` whether it is open there, `at` the fire under it. Put the fire
  out from the wall (3.7 tiles) and 2.3 deep: the bars' shadows then climb the wall behind, wider as they rise. A lamp with `hot` lies in the same rows.
- **Its light has rows of its own** (a stuff's third): the table of colours alone makes it breathe, or puts it out in one part of the floor (iron_anew.gd
  `_breathe`, `LOOKUP`): nothing is baked twice. The shared file's head tells the rows (`rows` in solid_places.ts).
- **`ghost`:** a thing not seen that still throws its shadow: stand one where a `Mover` of your own (a wheel, a swaying cage) is drawn step by step.
- **`begin(..., high)`** says how high a far wall rises by how many tiles behind it are free; call `A.roof` first, half a tile and more above the highest.
- Behind a field of bars' shadows the wall must be plain, with one great thing before it. Cells, rails and ladders there turn it into noise.

**Added for the chapel of bones (floor 4), for whoever needs it:** `source(x, y, z, r, k)`: a place lit from within, one great light to a room, every
shadow running away from it (no `open` then); sunk ground (`height` below 0); `lamp(..., { cold: true })`; `S.glow`: what burns itself; `crisp: true`: no dither;
a thing's own `v`; `heights`, `film` and a mover's `again` (tools/solid_places.ts). The model: src/art/bone_chapel.ts, chapel_anew.gd.

**NO `.gdignore` IN A PLACE'S FOLDER:** a folder with one is left out of an exported game whole, `*.solid` in the export list or not (tried 23 Dec with
`--export-pack`). Name everything in it `.solid`, whatever is in it, and nothing there is imported.

## Added with floor 5 (the mine and the temple: src/art/lair_mine.ts, godot/scripts/lair_anew.gd)

- **A floor without a recorded list of what stands where** (3, 4 and 5: their looks have pictures only): tools/floor5_things.ts makes the level again as
  the exporter did, holds it to the game's layout tile for tile, and writes every thing by name. For another floor: its number, its layings, and leave
  out what is the lair's own (parts, ways, rails, cracks).
- **The game asks the old look for more than pictures.** Quests and ways call `show_variant` by name (floor 5: `temple`, `shaft`; floors 3 and 4 have
  theirs). Look for `look.` in the scripts of your floor.
- **Every tile that is shut must show why.** Count those that no named thing stands on: floor 5 had about ten a laying.
- **Something that breathes or flickers all over a floor costs nothing** if it is a row of the colours that changes (lair_anew.gd `_breathe`).
- **A lamp with a hard edge**: a pool on the floor, gold in its middle, brown at its rim, nothing past it. Keep two lit ones twice their width apart and
  hang the rest unlit: many soft lamps run together into one yellow floor. Godot moves the rim a little with the lantern (`_draw_rims`).
- **A face or a figure cut in a wall is seen from above and from one side.** Lean its face back (0.4) and turn it toward the eye (0.4), or its brow hides
  its eyes. Of two figures on both sides of a way the near one hides the far: one, on the far side, and nothing higher than a knee before it.

## Added with floor 8 (Echo Canyon at sunset: src/art/canyon_anew.ts, canyon_things.ts, canyon_deep.ts, godot/scripts/canyon_anew.gd)

- **Land instead of walls** (`SKIN.land`, `landAt`; solid/land.ts, hewn.ts) and **the ground's own sun** (`SKIN.low`) came from floor 6 (art/quarry-walls); its `beam`, its leaves in the wind and its dust are not in here.
- **A light whose way differs from place to place:** `SKIN.way(x, y)` gives [ax, ay] there; `low.way` the same for the ground alone. In Godot override `_fall_at`, `_breadth_at`, `_light_at`.
- **A lit wall as the lamp:** `SKIN.thrown(x, y, z, nx, ny, nz)`: so much light thrown back onto a spot, in a stuff's warm rows, nothing marched: costs nothing.
- `low.small: true`: what is as great as a wall is lit as the walls are. `SKIN.openGround`: no square of dusk round each small thing on bright ground. `G.cutInBlocks(..., loose)`: 0 for natural rock.
- **The stair of tiles at a floor's edge:** blur "is it land" by quarters of a tile and cut the rock's foot back to where half is rock (`fields`, `EDGE`, `land` in canyon_anew.ts): one calm line, and the light's edge by the same field.
- **What stands where**, for a floor of act 1: tools/floor8_things.ts makes the level again and holds it to the game's map tile for tile.
- **Faster looks:** `npx esbuild tools/godot_solid.ts --bundle --platform=node --format=esm --outfile=<tmp>/gs.mjs`, then `node <tmp>/gs.mjs <place> ...`: its hands are the same bundle.
- `has_variant` and `show_variant` of solid_place.gd put a 0 behind the name; a stronghold is asked for as `hold0`: canyon_anew.gd answers to both.

## Added with floor 9 (the Pinewood: src/art/pinewood_anew.ts its light, ground and trees, pinewood_things.ts what stands there, godot/scripts/pinewood_anew.gd)

(Taken from floor 13's branch, word for word: world.ts `thin`, `fine`, a mover's `own`, the packer's "twice is kept once", `check_places.gd`, `places_film.sh`, `places_sheet.py`.)

- **A light that moves over a whole floor for nothing (`ROOF`):** bake the place in full sun and let Godot take the light away: a small picture that closes on itself (here coins
  of light), held against a number for each tile, says which dots fall back to the shade's list of colours. Two layers of it sliding against each other swim. Leaves, water's
  nets, a dome's shards go the same way. Figures ask the same two pictures (`under_cloud`), so the coins run over them too.
- **Several hours in one map (`region`, `hours`):** one picture, a dot a tile, says how much night or evening there is; each hour is one more row in the table of colours, made from
  the day's by a rule (`nightly`, `evening`). `SKIN.aim(x, y)` gives a part of the place its own way of the light, so its shadows are its own; Godot's `_fall_at` must say the same.
- **A wood without draw calls:** a tree that hides no open ground is part of the ground's picture, however tall. `allowed(x, y, half)` says how high a thing may be there.
  Toward the eye the trees grow with the distance from the edge; at the far edge they stand full, their trunks bare, and one sees in between them. Pines in one flat colour each side
  of the light, in broad boughs: needles drawn one by one are noise.
- **Fog on the ground must have trees standing out of it:** `inGrove` puts a dozen of them into one piece, sorted behind everybody.
- **What a fight breaks** is a mover with two steps, its shadow Godot's (`_prop_shadow`), and the place tells the fight what stands where (`camp_pieces`, `camp_down`).
- **One screen in eight seconds, with all that Godot adds:** `npx tsx tools/pinewood_look.ts <laying> x,y ...` (`WS_LAST=1`: what moves, at its last step).
- What went wrong first: coins with ragged edges are camouflage (round them, and give each a half-lit rim); two grasses that meet in islands are a cloth of patches (tongues, a tone
  apart, their shades near one another); a running water's rim must not be one of its beats, or it blinks; a deer of capsules is a sausage: chest, haunch, hock, ears, a white tail.

## Added with floor 11 (the Gate Ward, houses on every side: src/art/ward_anew.ts, ward_things.ts, godot/scripts/ward_anew.gd)

- **A light that lies only in places and creeps** (panes of glass, a searchlight): bake the whole sun; Godot says which dot is in it. `PANE` in ward_anew.gd: one picture of the
  places, looked up where the light's own way meets the floor, so a pane climbs a wall. The ground's blocks need `heights`; what stands knows its height by its foot. The dusk row is made in
  `_rows`: every lit tone goes back to what lies beside it in the shade, or shadows without a sun are left lying about.
- **Houses from any map** (`build`, `roofAt`, `head`): every tile that is no floor is of a house; each as high as it can be and hide no more than one and a quarter tiles of floor (`hides`); where a gable
  would hide a street, a roof that falls away behind its front (`lean`).
- **`slice`** (world.ts `add`): a thing longer than a tile, sorted tile by tile with no seam. **`paint`**: a thing that works its own skin. **`like`** on a mover: the same thing somewhere else, baked once a hand.
- **A window with a state**: a mover `win<n>`, its pictures `own`, so that all of one kind are one picture on the sheet: 165 windows of six states cost less than one stall.
- **Many small flat pieces of Godot's own** (birds, glass, blades of light): gather them, `canvas_item_add_triangle_array` once: 341 draw calls went to 269.

## Added with floor 14 (the House of Quiet: src/art/quiet_house.ts, quiet_house_kit.ts, godot/scripts/house_anew.gd)

- **Rooms with windows in either far wall:** `Skin.turned(x, y)`: there the light comes in by the wall along x, the common way mirrored. In godot give `_fall_at` the same, or shadows fall wrong.
- **Something that moves in the light and nowhere else** (water on a pane, leaves, smoke): `Skin.litRow`: what the great light falls on lies in that row of its stuff. The shader sees by the
  number alone what is lit, and may darken or brighten it; nothing is drawn anew. Put the stuffs with three rows first. `litBy` holds the light down, `airStep` keeps a shaft that lies along the eye from striping.
- **A window** is a hollow for the light (`carve(..., true)`), panes that are `clear`, and an opening of the same shape on the floor's plane (`throws`). A light from higher than the wall needs only the last.
- **On a wall, reckon a moving picture from the screen's own dots,** not from the kept heights: those come in steps, and steps show on glass.
- **A boss's scene that wants the old look's dark** (`look._dark`): give the place `scene_dark(k, at)`, and the scene one question, `ready_in(look)` (boss_cines/physician.gd).
- **A wave of light as a ring is a clean ellipse.** Let the lit things themselves flare, one after another.

## Added with floor 17 (the Masque: src/art/masque_kit.ts the pieces, masque_anew.ts the floor, godot/scripts/masque_anew.gd)

- **A window's light that begins at its own wall:** `Opening.from: ['y' or 'x', p]`: nothing behind that wall is asked for, so no way has to be cut through the rooms behind.
- **A colour a room** is two stuffs a room (what is hard, what is soft); everything in the room is of these two. 27 rows of 28 are then full.
- **All light and colour of a floor changed at once, for nothing:** the rows of colours are laid anew (`_colour`): the bright tones sink toward the shade, each tone goes grey at its own time.
  The tones in order ARE "from the windows inward": 8 the panes, 6 and 7 what they light, 2 and 3 the shade. Keep the baked colours in an array: asking a picture for each is slow.
- **A shade's two tones close together** (`near`) make a checkered floor quiet; the step up to the light stays large.
- **A wall cut away for the eye keeps its windows:** what is of them below the cut is given the wall's own number (`partOf`), so it thins with the wall; their light falls whole.
- **A shadow on a wall** is one sprite whose shader works out the wall's own place for each dot (SHADE) and is cut to the lit shape there.
- **A boss who brings light of his own** (his entrance, his hall): the place's own leaves the floor there (`_give_way`), or two lights lie over each other.

## Added with floor 13 (the bleaching fields: src/art/millrace_anew.ts, godot/scripts/millrace_anew.gd)

- **Cloth the light comes through:** `A.add({ thin: true, v })`: lit from behind it glows by its own folds (`v`), what stands behind it is a sharp shadow on it, and on
  the ground under it lies a third of the light. The sun must come toward the eye: `setLight(2.5, 1.4, ...)` (both above 0).
- **What moves and is there many times:** a mover with `own: true` is made by itself, unshaded by the place. Two alike are then one picture, and the packer keeps a picture
  that comes twice only once. For that, put them on quarters of a tile. Its shadow on the ground: the same things once more with `ghost: true`.
- **`SKIN.fine: true`** on open ground: no square shade round round things.
- **Running water for nothing:** a stuff whose nine tones are nine beats of a wave; a dot says its beat (`S.glow`), the beat falls as one goes with the stream, and Godot moves
  the nine colours on in the table (millrace_anew.gd `_run_water`). One stuff for the sun, one for the shade. Long thin streaks, or it is a chequerboard.
- **Clouds without a sky:** an entry's `sky` with a small blank `far`; hide `_deep[0]` in `lay`.
- **Large ground needs no wall:** `high` gives 0 (`tall`) where nothing stands and corn or a bank elsewhere; every tile no screen ever shows is taken out of the map first.
- **A figure's shadow on a standing thing:** the thing's own pieces drawn once more with a material that keeps only the dots inside an outline, some tones down (`SHADE`).

## Added with floor 18 (the Glass Gallery: src/art/gallery_kit.ts the pieces, gallery_anew.ts the floor, godot/scripts/gallery_anew.gd)

- **A window in a wall that throws its own picture:** `add({ clear: true })` is glass, the light goes through it; `carve(f, box, true)` a way for the light alone; `dayFrom` in the
  kit lays the window's picture on the floor. `setWall(i, j, h, tall)`: a wall tile as high as you like. (From floor 15, on the joined tool.)
- **Light from behind, toward the eye** (`setLight(1.02, 0.76, ...)`; `FALL` in Godot the same numbers): every window lies whole on the floor before its wall. No wall face is lit then:
  what stands needs a light top edge (`edge`) and a paler stuff than the wall behind it. A cold `lamp` with no flame before each window keeps the wall round it soft.
- **Everything built keeps today's size against the hero** (docs/audit/2026-12-23/scale/THE_SCALE.md): panes 0.29 wide, two or three narrow windows side by side for one wide one. The LIGHT
  they throw may have wider bars than the panes (`comes(..., pane)`): bars as fine as the panes turn its patch into a brick wall.
- **`mirrorFrom`** (Skin): polished stone gives back only what is at least so bright; else the thin edges of things lie on the floor as loose lines.
- **Snow, its shadows, light that goes out: all in the ground's shader**, by the place of a dot on the floor; no draw call, nothing baked twice. The rows of `rows` in the head say which dots are panes.
- **In a fragment shader COLOR already holds the picture's colour:** multiply by it and a sheet of numbers goes black. Give a tint as a uniform.
- **A figure in a mirror** is one sprite cut to the glass by its own shader (IN_GLASS). As the eye stands, one who is `d` from the glass is seen `d` further along the wall and 32 dots higher for each tile.
- **`kerb: true` and `setWall(i, j, 0.42, false)`**: a low parapet where something on the far side of a near wall must be seen (the skylights).
- **What lies beyond by day must stay blue:** white roofs take the light from the windows; dark ones make it night. Look at the deep alone first.
- **Do not bake while the game runs:** it reads the file half written, and a floor is missing.

## Added with floor 19 (the Keep: src/art/keep_anew.ts the floor, keep_things.ts what stands on it, keep_vigil.ts its knights; godot/scripts/keep_anew.gd)

- **One far, low lamp for a whole floor**: `A.setLight(-0.85, 2.9, ...)` first, then `A.open(gate('y' or 'x', line, from, to, low, high, f))` (openings.ts): an opening
  IN A WALL. Its picture on the floor, the wall and whoever stands there follows from it, long; the light is followed back to the opening and no further, so what
  lies behind that wall does not matter. The same `f` draws the window's own bars (`windowIn`).
- **`Skin.gold`**: what that light falls on lies in the stuff's third row (`colours(..., { below: { ramp, mix } })` colours it). The table of colours alone then dims it, turns
  it to copper or puts it out (keep_anew.gd `_shine`). Go from gold to blue by way of copper: straight across it is khaki.
- **Room for a crowd where the map is only wall**: `plan()` in keep_anew.ts lays terraces behind a room's far walls, a knee high, and sets the wall back. The map is not
  touched, nobody walks there. Walls then one tile thick over the night: two are a blank field.
- **`within`** keeps light off the heads of walls that are cut low for the eye, and off their outer feet.
- **Figures that change their stand** (a head turned, got up) are movers of three steps; a `ghost` of the first step throws the baked shadow.
- **A wall too high for the room behind it**: `setTags` and `tag: 1` on its windows, `hide_marked` while he is in there; its torch flame goes too.
- **Today's sizes** (docs/audit/2026-12-23/scale/THE_SCALE.md): a great light stays great while its window becomes two or three lancets as tall as a door: `windowIn` gives the
  light its own opening. `add({ clear: true })`: the light goes through a thing (the low arches), so that no patch of it shrinks with the stone. tools/scale_proof.py makes the proof.
- A crowd is great by its number: 173 kneeling men no higher than the hero's shoulder, in ranks 1.1 tiles deep and 1.4 to 1.5 apart; closer than that they are one heap.
  Blue cloaks before blue walls are not seen: pale ones are.
- `stands_at` (look.gd asks the place, if it has one): scenes that look for a thing of the old look by its place find it.
- tools/place_sheet.py makes the look sheet; tools/solid_numbers.py the numbers.

## Added with floor 20 (the Quiet Tower: src/art/quiet_anew.ts, quiet_deep.ts, godot/scripts/quiet_anew.gd)

- **A place with no light at all:** put no `open`, no `source`, no lamp. What is left is the shape's own shade; raise or lower it with `S.v` till the ground is where you want it.
- **A map that is solid between its rooms** (every tile not floor is wall): keep one tile of wall round the floor and make the rest nothing, before `begin`, or there is no distance.
- **Stone that goes into the fog:** cut the wall's own shape by a slow noise (`shreds`), and pale it in two flat steps below the cut. The noise's fine part must not depend on the height, or needles and loose crumbs are left.
- **A window one sees through** goes through the wall aslant, the way the eye looks (`lancet`); what goes by behind it is a node between the deep and the ground: the wall cuts it.
- **Fog, a passing dimness, a warm pool** cost least in the place's own shaders: `_mat` of the place adds a few lines to the general ones (AIR, ON_GROUND, ON_STANDS, ON_DEEP).
- **Colour that comes back:** `colours`' day list need not be the day: it is laid over the first list row by row.
- **In a check, never put all monsters on one tile:** their names make room for one another, and the frame does not end.

- **A face or a figure cut in a wall is seen from above and from one side.** Lean its face back (0.4) and turn it toward the eye (0.4), or its brow hides its eyes. Of two
  figures on both sides of a way the near one hides the far: one, on the far side, and nothing higher than a knee before it.

## Added with floor 12 (the Undercity: src/art/undercity_anew.ts, godot/scripts/undercity_anew.gd)

- **Water between quays** (`Skin.canal`, how deep it lies): the map's tiles of kind 3 become water under the floor's edge, with the quay's side seen, what stands
  over it seen in it, and light. In godot the figures' mirror picture goes down by twice that depth (CAST `sunk`). Only the canals' tiles are "wet" for godot then.
- **A row of small lights along a wall** (`vein` with a `fall`, 2 to 7, `wa` and `wb` 0): one light from end to end, long low shadows; every row that reaches a place counts (the
  strongest whole, the rest a third). Rows at the near walls' feet light the floor though their jars are never seen: without them half of each room is dark.
- **Gleams** (`S.wet`, and any water whose stuff has `glow` rows): the lights lie in it in long broken streaks, straight down the screen.
- `Skin.clean`: hardly any dither between tones. `Skin.high`: how high a wall is that hides nobody. `isOpen`: floor or water.
- **A floor cut out of solid rock** (its map is wall from edge to edge): `opened()` in undercity_anew.ts leaves one tile of wall about each way and lets the deep be seen; walls that stand
  alone in water become pillars. Only what is SEEN: the walk grid is the game's file and is not touched.
- **Two lights that can be dimmed apart**: `lamp`s use the torch's rows of colour, `vein`s the second's. One wall lit by lamps alone goes dark by changing its rows (`_whisper`).
- **A thing's tone chosen dot by dot**: a stuff told as a fraction (HONEY + 0.1 x tone) and turned into `S.raw` in `Skin.other`.
- **A crowd that is scenery**: one node, one shader, one strip of pictures; the strip is told in dots along the wall, so it slides without a frame painted twice (`_rat_mat`).
- `more.mouths` ([x, y, which way out x, y]): the low pipe mouths small ones can come out of. `more.falls`, `more.river`: where rats run.
- The game asks this floor's look for `variants` of kind `jar` (quest1115.gd, quest1620.gd), and `bell0`.. `bell4`, `muffled`, `onward`, by name.

## Added with floor 15 (the Hall of Faces: src/art/face_hall.ts the kit, face_floor.ts the floor, godot/scripts/faces_anew.gd)

- `--crop=x0,y0,x1,y1;...`: only the blocks round those tiles are baked: a first picture in the game in half a minute.
- `setWall(i, j, h)`: a wall tile as high as you like; `reach(top, walls)`: how high walls may go at all. `add({ clear: true })`: glass, the light goes through it;
  `carve(f, box, true)`: a way for the light alone. Together: a window in a wall that throws its own picture on the floor.
- **A light can be put out, or go for a walk, without baking twice** (faces_anew.gd LIGHT, GROUND_AT): a dot's tone tells whether it is lit; in the shader a lit dot of a blinded
  window takes a shade's tone, and a shaded dot of the floor under a moving pane a lit one. A figure's shadow asks the same question. What stands does not shade a moving light.
- **Something that changes on a thing** (paint over a face) is the same shape a hair fatter, told as a mover's steps: only the dots that differ are baked.
- White stone reads in shade only if its tops are kept darker than its sides (`other` is told nz), and if what it stands on is another colour: cold marble, warm wood brown.
- A black band level over the eyes is a blindfold: a stroke goes slantwise, ragged, past the edge, and runs.

## Added with floor 16 (the Swan Gardens: src/art/garden_anew.ts its light, ground and hedges, garden_things.ts what stands there, garden_deep.ts the city below, godot/scripts/garden_anew.gd)

(Taken word for word: from floor 9's branch world.ts, godot_solid.ts, the packer, places_anew.gd, places_film.sh, places_sheet.py; its check_places.gd with a part for floor 16.)

- **An hour that goes by the place, for nothing:** the floor is baked once in its last light; each other hour is one more list of colours made from it by a rule (`HOURS`: every tone laid by its
  lightness on the hour's own ladder, a part of its own colour kept). Godot's `_mat` puts `hue(n, at)` in place of the one look-up in every shader of the place, the deep's too (`HUE`).
- **A part with no sun at all:** `SKIN.within`. There the lamps are the light (`lamp`, `fall` -1: a pool with a rim); where the sun does fall a lamp is a stain on the ground: put it out.
- **Water that mirrors what is darker than itself:** `SKIN.deepMirror`, with `S.mirror` 0.86 and `S.lit` for the water's own tone (else the sun on it makes it milk). A row left out here and there is its breath.
- **A flat walk that is seen as terraces:** a wall 0.8 high fills its row of tiles; what is seen over it is the next lawn. The stair is a thing with `stand: false`: it climbs, and is walked over.
- **One hedge out of many tiles:** `head` asks no side where the next tile is as high, or each tile has its own rim. The burning edge is `S.v` within three dots of the top of the shaded side.
- **What has fallen (feathers, petals) is drawn in `floor`, not stood:** a thing on the ground, however small, lays a soft dark blot round itself.
- **Many pieces that are one thing:** `together(d, f)` gives all that `f` stands one number: one piece, one draw.
- **Land that ends in the air:** `foot` and a `deep` of the ordinary kind under an open sky (`SKIN.sky` without an entry's `sky`).
- What went wrong first: small flowers as dots are pepper; tufts of one size on a grid are a vegetable bed (drifts, three sizes); blades all leaning one way are rain; a swan of stone seen from the
  front is a heap: turn it to its side.
