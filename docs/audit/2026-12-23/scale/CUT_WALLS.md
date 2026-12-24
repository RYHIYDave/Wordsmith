# CUT WALLS: how a place with cliffs gets them

Floor 6's are made; the owner has said yes to them, for the quarry and for the other floors' cliffs. Pictures: `../places/quarry_walls.png` (today, round, cut),
`../quarry/walls_look.png`, the film `../quarry/walls.mp4`. The code: `src/art/solid/hewn.ts`; the model of a place that uses it: `src/art/quarry_anew.ts`.

## What it is

The benches stay as `land.ts` `shape` lays them. Then every edge is told again in blocks: right angles along the map's two ways, faces in lifts each set back a
little, single blocks gone or proud, some top corners broken. Why: a round line has no size; a corner as big as one block says how big all of it is.

## How a place asks for it

    G.measure();
    G.shape(LIFTS, lift, most);                                    // as before
    const cut = G.cutInBlocks(most, keep, bright);                 // new: straight after it, before anything is strewn or stood

- `most(x, y)`: how high land may stand there and hide nobody: `(x, y) => G.highest(G.sight(x, y, -1, 16))`.
- `keep(x, y)`: true where no single block may be touched (round the floor's one great thing, a gate, the way on).
- `bright(x, y)`: whether the sun falls there; the pit's rim has its big pieces there. Left out: everywhere.
- LEVELS: `shape` must have NINE, low to high: three below the floor, one shelf at its edge, five of cliff. Their heights become `HEWN`'s (-4.68, -2.88, -1.44 | 0.29 |
  1.45, 2.9, 4.35, 6.09, 8.12), all on a course's joint. Other heights: change `HEWN`, each a multiple of 0.29 (below the floor 0.36).
- After it `G.near`, `heightAt`, `levelAt`, `rim` speak of the cut land. `G.plainHeight` is the land as `shape` left it: use it for whatever must not move
  (floor 6: the scree the small ones break out of).
- `cut.breaks` (where to lay chips), `cut.ledges` (kerbs and ledges for a thing), `cut.cut(box)` (one more hole).
- No call: the place is drawn as before. Going back to round on floor 6: `WS_ROUND=1` before the baking tool.

## The skin

- Joints must be the shape's own: `course(z)` high, `blockLong(q, right)` long (both from hewn.ts), or a missing block does not sit in its joints.
- A corner is seen because its two sides differ IN THE SHADE too: to the lower right 0.35, to the lower left 0.85 (quarry_anew.ts `stoneSkin`, the part under `hewn`).
- A kerb (0.29 high) and a ledge are not walked on: two tones darker, rough, grass in the joints. On a floor without grass: rubble, sand, ice, but never the paving.
- Half holes of the drill are a quarry's. Elsewhere leave them out. Natural rock (a canyon) wants fewer single blocks gone: lower the 0.4 and 0.02 at `atTop`.

## Shade on the ground (every floor, cliffs or none)

A SHADE ON WALKABLE GROUND IS THERE ONLY IF ITS THROWER STANDS ON THE SAME PHONE SCREEN, TOUCHES IT, AND IS PLAINLY TALLER THAN THE GROUND IT DARKENS.
- Rims, kerbs and crests of a drop throw none on the floor: a rim that falls away reads as a mistake there, even where the sum is right.
- For the ground alone the sun stands higher: a wall's shade reaches at most half as far as the wall is high to the eye. No field of shade lies out in the open.
- Small things (carts, hoists, barrels, blocks, trees) keep a sharp shade of their own, a third shorter than the light's way. Figures the same.
- The FACES of the walls keep the long light: as dark and as blue as they were.
- A floor in the light is not flat: warm and warmer slabs, in broad pieces along the light's way. Never a grey veil.

In the code: `low` in the place's `Skin` (world.ts): `{ land: 0.267, things: 0.667, from: 0.45, within }`. `land` is half over the light's own reach on the screen: for a
light (AX, AY) the reach is `hypot((AX - AY) * 32, (AX + AY) * 16) / 39.2`, floor 6's 1.87, so 0.5 / 1.87. `within(x, y)`: false where the sun does not come at all (floor
6: his hall, between its cliffs). In Godot: `FALL` times 0.667. What stands on a cliff or down in the pit throws nothing on the floor.
Only the floor and its kerbs have this sun: ledges below the rim keep the long light, or they lie in the pit's dark wall as bright zigzag stripes.
The floor's fifth tone must be blue in the shade (`DUST`, `WARM`): a lighter slab there turns pink if it is not.

## The paving

ONE CLEAR LAYING (quarry_anew.ts `bedAt`, `floorSkin`): rows a tile deep, slabs of three lengths (1, 1.5, 2; another floor: its own of today). The joints of one row lie on
the halves, those of the next on the quarters between, so each ends in a T and none runs through a slab. Neighbours are one tone apart at most; one slab in twelve a tone
darker, one in forty lighter, and lighter by little (the ramp's last tone is close to the one under it), or they jump out like lamps.
A worn way a tone paler runs from place to place (`paths`): broad, slab by slab, frayed, gone here and there, never a line. Two stuffs for the lit floor, `DUST` and `WARM`, slab by slab, in pieces ten tiles long.
Chips and dust only at the foot of walls (`G.footAway`) and at work places, where a few wedges and a coil of rope lie too. NOT on the paving: sunk beds (only their two dark sides are seen, as an L), torn patches of rust,
ruts of carts (long wavy lines), saw lines, rows of wedge holes, pools.

## The numbers (hewn.ts)

| what | where | now |
|---|---|---|
| how large the pieces of wall are | `cutUp(x, y, 6, 5, 3.5, 1.25, 201)` | fields 6 by 5, longest 3.5, shortest 1.25. SMALLER IS NOISE: 2.25 and 0.75 was tried |
| how the lifts are set back | `G(211, 0, 1)`, `G(211, 1, 2)`, `G(251, 0, 2)` | eighths of a tile; the same seed twice, so that one tower goes up in one piece |
| the pit's rim | `rimPiece`, and `v = part < 0.14 ...` | two fields in five long slabs with one block out; the rest 0.75 to 3.25; more kerb where the sun falls |
| blocks gone at the top | `r < (group > 0.6 ? 0.4 : 0.02)` | in groups, hardly any between them |
| corners broken | `r > 0.3` | only where nothing stands on them, or they are a row of teeth |

## What to look at

1. One times first: a hewn wall, or noise? Then the rim over a pit: if every step is alike it is a saw.
2. `npx tsx tools/check_hewn.ts <place> <laying>` (ten seconds): no spot of floor bare, none with land on it, few spots past the walk.
3. A kerb must not be taken for floor, in the sun above all.
4. Cut boxes that share a side leave a sheet of no thickness between them (pale little squares in the shade): let them overlap by a hundredth.
5. The great thing and the way on, on every laying.
6. Quick looks: `--at=x,y`, some ten seconds. A few screens in the game without a whole bake: `WS_ONLY='x,y;x,y'`, then `tools/solid_patch.py`.
7. THINGS OF A KNOWN SIZE: one a screen, by the way, never on the walk, nothing between them and the eye (quarry_anew.ts, `masons` and where it is called).
