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
10. **Look, then bake.** `WS_TMP=<dir> npx tsx tools/godot_solid.ts <place> <laying> --at=x,y [--day]`: one phone's screen in some fifteen seconds.
    The whole: without `--at`, about five minutes a laying. In Godot: a script of ten lines that extends solid_place.gd (its files' folder, its switch,
    what only it has), made in main.gd where `PrisonAnew.here` stands. Then `--only=prison` for the pictures: nearly black under 4%, light over 12%, the middle over 45.

What went wrong here first, so that you need not: light through a clean round window looks like a wheel laid on the floor; bars too fine turn a
picture under them to noise; keys lying on the floor read as letters; a low noise over the floor becomes a map of clouds in the light; six slabs of
one size are a pattern; loose dots at an edge are a cloud, not mist (give the distance a flat paler tone).

**Added for the chapel of bones (floor 4), for whoever needs it:** `source(x, y, z, r, k)`: a place lit from within, one great light to a room, every
shadow running away from it (no `open` then); sunk ground (`height` below 0); `lamp(..., cold)`; `S.glow`: what burns itself; `crisp: true`: no dither;
a thing's own `v`; `heights`, `film`, `bits` and a mover's `again` (tools/solid_places.ts). The model: src/art/bone_chapel.ts, chapel_anew.gd.

**NO `.gdignore` IN A PLACE'S FOLDER:** a folder with one is left out of an exported game whole, `*.solid` in the export list or not (tried 23 Dec with
`--export-pack`). Name everything in it `.solid`, whatever is in it, and nothing there is imported.
