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
   step when the game says so. No films.
9. **The deep** is a shape that repeats every 24 tiles, and its water. Shapes as large as houses; it must be plain at once that one cannot walk there.
10. **Look, then bake.** `WS_TMP=<dir> npx tsx tools/godot_solid.ts <place> <laying> --at=x,y [--day]`: one phone's screen in some fifteen seconds.
    The whole: without `--at`, about five minutes a laying. In Godot: a script of ten lines that extends solid_place.gd (its files' folder, its switch,
    what only it has), made in main.gd where `PrisonAnew.here` stands. Then `--only=prison` for the pictures: nearly black under 4%, light over 12%, the middle over 45.

What went wrong here first, so that you need not: light through a clean round window looks like a wheel laid on the floor; bars too fine turn a
picture under them to noise; keys lying on the floor read as letters; a low noise over the floor becomes a map of clouds in the light; six slabs of
one size are a pattern; loose dots at an edge are a cloud, not mist (give the distance a flat paler tone).

## Added with floor 5 (the mine and the temple: src/art/lair_mine.ts, godot/scripts/lair_anew.gd)

- **A floor without a recorded list of what stands where** (3, 4 and 5: their looks have pictures only): tools/floor5_things.ts makes the level again as
  the exporter did, holds it to the game's layout tile for tile, and writes every thing by name. For another floor: its number, its layings, and leave out what is the lair's own (parts, ways, rails, cracks).
- **The game asks the old look for more than pictures.** With a solid place on, traps and the waypoint are not made unless `look_data` names them
  (`traps`, `waypoint`); quests and ways call `show_variant` by name (floor 5: `temple`, `shaft`; floor 3 and 4 have theirs). Look for `look.` in the scripts of your floor.
- **Every tile that is shut must show why.** Count those that no named thing stands on: floor 5 had about ten a laying.
- `Skin.rough`: raw rock for walls, broken back from the tile's face. `Skin.footLies`: near walls that hide nobody lie in the ground's picture.
- `lamp(..., fall, sort)`: `fall` 1.1 is a torch, 6 to 10 lights a room. `vein`: light out of a crack in the floor, with a ramp of its own (`colours(..., second)`, `glow: true`).
- `S.mirror`: polished stone, what stands over it seen in its own colours; godot mirrors the figures on it. `S.raw`: a tone nothing changes (what burns).
- `Place.deep2`, `Deep.glow`: a second deep for a floor of two places, and lights left burning down there.
- **Something that breathes or flickers all over a floor costs nothing** if it is a row of the colours that changes (lair_anew.gd `_breathe`).
- Flames, lanterns and the like lie on the place's own sheet (solid_place.gd `_live`, colours in `LIVE`), or each of them breaks the drawing in two.
- **A lamp with a hard edge** (`fall` below 0): a pool on the floor, gold in its middle, brown at its rim, nothing past it. Keep two lit ones twice their width apart and
  hang the rest unlit: many soft lamps run together into one yellow floor. Godot moves the rim a little with the lantern (`_draw_rims`).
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
