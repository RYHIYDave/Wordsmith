// FLOOR 4'S DIGGERS' BREACH, LAID INTO THE FLOOR (docs/gameplay/floors_1_to_10.md card 8; docs/gameplay/cell_row_and_diggers_breach.md
// part 2c; behind LONGER.floors[4], off: game/longer_floors.ts OSSUARY). Where the cult's miners broke through the buried chapel's wall:
// three tiles of a north wall of a room of the main way (the host) broken into the miners' drift, three wide and nine long, its rails
// down it; at its head the pass-by, five by five, where they left their tools (the watch, four dagger cultists); the drift turned west,
// eight long; and their gallery, fifteen by eleven, the cut in its north wall where they broke into the charnel, the bones poured out in
// a heap below it (three by two), the shaft and its windlass in its corner (two by two), the cart on the rails' end, the miners'
// strongbox by its west wall; the lesser fleshmancer at the heap raising the dead, his daggers round him.
//
// Its shape is the art lane's, tile for tile (godot/scripts/diggers_breach.gd, its test room: HOST, BREACH_TILES, DRIFT1, PASSBY,
// DRIFT2, GALLERY, HEAP_AT, SHAFT_AT, in tiles from `o`, the host room's corner as the test room has it: the breach's first tile less
// four along x, the host's first row): its pieces are drawn for this one way round (the breach in a north wall, the drift going north,
// turning west at the pass-by), so it is laid only so. The map-maker keeps its ground clear as it plans the floor (`breachGround`;
// game/dungeon.ts growBreach), and carves it once the floor is made (`carveBreach`), as floor 3's arena is (game/furnace_arena.ts).
// What the floor's own things laid in it after is taken away (`clearBreach`): its pieces are the art lane's.
import { doorTiles } from './doors';
import { openRooms } from './open_rooms';
import type { Level } from './state';
import type { Floor, PackSpot, Room } from './types';
import { T_FLOOR, T_VOID, T_WALL } from './types';

/** A part of it: x, y, w, h, in tiles from `o` (godot/scripts/diggers_breach.gd). */
type Part = readonly [number, number, number, number];
export const BREACH = {
  breach: [4, -1, 3, 1] as Part,
  drift1: [4, -10, 3, 9] as Part,
  passby: [3, -15, 5, 5] as Part,
  drift2: [-5, -13, 8, 3] as Part,
  gallery: [-20, -19, 15, 11] as Part,
  /** The heap (3 by 2) and the shaft (2 by 2): floor under their pictures, not walked on. */
  heap: [-14, -19, 3, 2] as Part,
  shaft: [-19, -19, 2, 2] as Part,
  /** What stands in it and is not walked through: the cart on the rails' end, the water barrel and the sacks at the pass-by. */
  solid: [[-8, -12], [7, -13], [6, -15]] as readonly (readonly [number, number])[],
  /** The miners' strongbox (its tile), the watch's middle, the lesser fleshmancer's place at the heap (tiles from `o`). */
  box: [-20, -12] as const,
  watch: [5, -13] as const,
  fm: [-11, -17] as const,
  /** The watch's four; the lesser fleshmancer and his four daggers. */
  watchN: 4,
  fmN: 5,
};

/** The breach as the Godot game takes it (layout.json `breach`): `o`, its corner; its two rooms; its packs; the strongbox's prop. */
export interface BreachFloor {
  o: [number, number];
  host: number;
  passby: number;
  gallery: number;
  /** Its ground, x0, y0, x1, y1 (inclusive), walls and all: the look's pictures in it give way to its own. */
  rect: [number, number, number, number];
  /** The breach's three tiles in the host's north wall: their first (x, y). */
  mouth: [number, number];
  /** Its packs, by their place in the floor's packs. */
  watch: number;
  fm: number;
  /** The strongbox: its tile (a chest of the level's props, laid by clearBreach). */
  box: [number, number];
}

/** Each tile of its floor, in the floor's own x and y, the breach at (bx, by + 1) ... its row `by` = the host's first row less one. */
export function breachTiles(bx: number, hostY: number): [number, number][] {
  const ox = bx - 4;
  const out: [number, number][] = [];
  for (const k of ['breach', 'drift1', 'passby', 'drift2', 'gallery'] as const) {
    const [x, y, w, h] = BREACH[k];
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) out.push([ox + i, hostY + j]);
  }
  return out;
}

/**
 * THE GROUND IT NEEDS (the map-maker keeps it clear as it plans: game/dungeon.ts growBreach), for a breach whose first tile is `bx` in
 * the north wall of a room whose first row is `hostY`: each part, its walls and all (the drift's first leg stops a row short of the
 * host's wall, which is the host's).
 */
export function breachGround(bx: number, hostY: number): { x0: number; y0: number; x1: number; y1: number }[] {
  const ox = bx - 4;
  const out: { x0: number; y0: number; x1: number; y1: number }[] = [];
  for (const k of ['drift1', 'passby', 'drift2', 'gallery'] as const) {
    const [x, y, w, h] = BREACH[k];
    out.push({ x0: ox + x - 1, y0: hostY + y - 1, x1: ox + x + w, y1: Math.min(hostY + y + h, hostY - 2) });
  }
  return out;
}

/**
 * CARVE IT into the floor made (its ground kept clear): its floor, the wall round it; its two rooms (the pass-by and the gallery) and
 * its two packs (the watch at the pass-by, a pack as the floor lays one; the lesser fleshmancer's, a yellow pack of the cult's daggers
 * led by him). Null where the host's floor behind the breach is not plain level floor, or its wall there not whole wall (the floor is
 * then laid again: game/level.ts).
 */
export function carveBreach(f: Floor): BreachFloor | null {
  const A = f.breachAt;
  if (!A) return null;
  const host = f.rooms.find((r) => r.id === A.host);
  if (!host) return null;
  const W = f.w;
  const at = (x: number, y: number): number => y * W + x;
  const level = (i: number): boolean => (f.height?.[i] ?? 0) === 0 && (f.stair?.[i] ?? 0) === 0 && (f.cut?.[i] ?? 0) === 0;
  // (the host's own floor behind the breach and a tile either side, plain and level; its wall there whole)
  for (let x = A.x - 2; x <= A.x + 4; x++) {
    const i = at(x, A.y + 1);
    if (f.tiles[i] !== T_FLOOR || !level(i)) return null;
  }
  for (let x = A.x - 1; x <= A.x + 3; x++) if (f.tiles[at(x, A.y)] !== T_WALL) return null;
  // (its ground empty)
  const tiles = breachTiles(A.x, A.y + 1);
  for (const [x, y] of tiles) {
    if (y === A.y) continue;
    if (x < 1 || y < 1 || x >= W - 1 || y >= f.h - 1 || f.tiles[at(x, y)] !== T_VOID) return null;
  }
  // (and no doorway of the floor's within two tiles of it)
  const doorNear = (f.doors ?? []).flatMap((d) => doorTiles(f, d)).some((j) => Math.abs((j % W) - (A.x + 1)) <= 3 && Math.abs(Math.floor(j / W) - A.y) <= 2);
  if (doorNear) return null;
  // CARVE: the floor, then wall wherever nothing is round it
  for (const [x, y] of tiles) {
    const i = at(x, y);
    f.tiles[i] = T_FLOOR;
    if (f.height) f.height[i] = 0;
    if (f.stair) f.stair[i] = 0;
    if (f.cut) f.cut[i] = 0;
  }
  for (const [x, y] of tiles) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const i = at(x + dx, y + dy);
      if (f.tiles[i] === T_VOID) f.tiles[i] = T_WALL;
    }
  }
  const ox = A.x - 4;
  const oy = A.y + 1;
  const room = (k: 'passby' | 'gallery'): Room => {
    const [x, y, w, h] = BREACH[k];
    const r: Room = { id: f.rooms.length, x: ox + x, y: oy + y, w, h, kind: 'normal', path: -1, breach: k };
    f.rooms.push(r);
    return r;
  };
  const passby = room('passby');
  const gallery = room('gallery');
  // ITS PACKS: the watch, as the floor lays a pack of dagger cultists; the lesser fleshmancer's, a yellow pack of them led by him
  const pack = (p: Omit<PackSpot, 'kind'>): number => {
    f.packs.push({ ...p, kind: 'dagger' });
    return f.packs.length - 1;
  };
  const watch = pack({ x: ox + BREACH.watch[0] + 0.5, y: oy + BREACH.watch[1] + 0.5, roomId: passby.id, size: BREACH.watchN, tier: 'normal', most: BREACH.watchN, breach: 'watch' });
  const fm = pack({ x: ox + BREACH.fm[0] + 0.5, y: oy + BREACH.fm[1] + 0.5, roomId: gallery.id, size: BREACH.fmN, tier: 'elite', most: BREACH.fmN, breach: 'fm' });
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of tiles) {
    if (y === A.y) continue;
    x0 = Math.min(x0, x - 1);
    y0 = Math.min(y0, y - 1);
    x1 = Math.max(x1, x + 1);
    y1 = Math.max(y1, y + 1);
  }
  f.breach = { o: [ox, oy], host: host.id, passby: passby.id, gallery: gallery.id, rect: [x0, y0, x1, y1], mouth: [A.x, A.y], watch, fm, box: [ox + BREACH.box[0], oy + BREACH.box[1]] };
  return f.breach;
}

/** Whether a tile is of the breach's own ground (its floor and its wall, the host's wall broken by it not), from its file. */
export function inBreach(b: BreachFloor, x: number, y: number): boolean {
  const [x0, y0, x1, y1] = b.rect;
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  // (the rect is the parts' walls and all; the host's wall row below the drift is the host's)
  return y < b.mouth[1];
}

/**
 * CLEARED of what the floor's own things laid in it (its dress, the chapel's candles and rock, the floor's moments), and its floor all
 * walked but for what stands there (the heap, the shaft, the cart, the barrel and the sacks: its pieces, the art lane's); and the
 * miners' strongbox laid by its west wall, shut (it opens as the lesser fleshmancer falls: godot/scripts/diggers_breach.gd).
 */
export function clearBreach(level: Level): void {
  const f = level.floor;
  const b = f.breach;
  if (!b) return;
  const W = f.w;
  const here = (x: number, y: number): boolean => inBreach(b, x, y) || (y === b.mouth[1] && x >= b.mouth[0] && x <= b.mouth[0] + 2);
  // (THE PRISON'S FLOORS OPENED UP, open_rooms.ts: and the host's floor just before the breach, where the tide comes out: in a great
  // room a brazier set against the wall there before the wall was broken stood in its way)
  const before = (x: number, y: number): boolean => openRooms(f.depth) && y === b.mouth[1] + 1 && x >= b.mouth[0] - 1 && x <= b.mouth[0] + 3;
  for (const p of level.props) if (before(p.tx, p.ty) && p.solid && f.tiles[p.ty * W + p.tx] === T_FLOOR) level.walk[p.ty * W + p.tx] = 1;
  level.props = level.props.filter((p) => !here(p.tx, p.ty) && !before(p.tx, p.ty));
  if (openRooms(f.depth) && f.props) f.props = f.props.filter((p) => !before(p.x, p.y));
  for (const [x, y] of breachTiles(b.mouth[0], b.mouth[1] + 1)) level.walk[y * W + x] = 1;
  const [ox, oy] = b.o;
  const block = (x: number, y: number): void => {
    level.walk[(oy + y) * W + ox + x] = 0;
  };
  for (const k of ['heap', 'shaft'] as const) {
    const [x, y, w, h] = BREACH[k];
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) block(i, j);
  }
  for (const [x, y] of BREACH.solid) block(x, y);
  const d = level.dress;
  if (d) {
    const at = (i: number): boolean => here(i % W, Math.floor(i / W));
    d.tiles = d.tiles.filter((t) => !at(t.i));
    d.wall = d.wall.filter((w) => !at(w.side === 0 ? w.i + W : w.i + 1));
    d.moments = d.moments.filter((m) => !here(Math.floor(m.x), Math.floor(m.y)));
  }
  // THE MINERS' STRONGBOX: a chest, shut, solid
  const tx = ox + BREACH.box[0];
  const ty = oy + BREACH.box[1];
  level.props.push({ kind: 'chest', tx, ty, x: tx + 0.5, y: ty + 0.5, solid: true, state: 0, variant: f.variant[ty * W + tx] });
  level.walk[ty * W + tx] = 0;

}
