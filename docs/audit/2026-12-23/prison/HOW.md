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

**Added for the chapel of bones (floor 4), for whoever needs it:** `source(x, y, z, r, k)`: a place lit from within, one great light to a room, every
shadow running away from it (no `open` then); sunk ground (`height` below 0); `lamp(..., cold)`; `S.glow`: what burns itself; `crisp: true`: no dither;
a thing's own `v`; `heights`, `film` and a mover's `again` (tools/solid_places.ts). The model: src/art/bone_chapel.ts, chapel_anew.gd.

**NO `.gdignore` IN A PLACE'S FOLDER:** a folder with one is left out of an exported game whole, `*.solid` in the export list or not (tried 23 Dec with
`--export-pack`). Name everything in it `.solid`, whatever is in it, and nothing there is imported.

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
