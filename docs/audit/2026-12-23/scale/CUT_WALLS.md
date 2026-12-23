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
