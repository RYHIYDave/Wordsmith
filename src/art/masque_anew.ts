// FLOOR 17 ANEW, THE MASQUE: the whole floor laid with the pieces of masque_kit.ts, on today's map tile for tile: what stands where is
// tools/floor17_things.json (tools/floor17_things.ts). What is alive in it is godot/scripts/masque_anew.gd's, told in `more`:
//   couples   the walls where shadows waltz though nobody dances there: [face, line, middle, room, which couple]
//   rows      where each of the rooms' rows of colours begins; `clock`: its place; `nests`: what the small ones can come out of (place, sort)
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { h2 } from './solid/shapes';
import * as K from './masque_kit';
import type { Deep } from './solid/deep';
import { about } from './solid/deep';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Room = { r: [number, number, number, number]; role: string; room: number };
export type Told = { things: [string, number, number, number, number][]; land: { rooms: Room[]; ways: { r: [number, number, number, number]; alongX: boolean }[] } };
export type Mover = { kind: string; i: number; x: number; y: number; steps: (K.Things | null)[]; well?: undefined; again?: undefined };
const ROLE: Record<string, number> = { blue: 0, purple: 1, green: 2, orange: 3, white: 4, violet: 5, black: 6, cards: 8, lair: 8, store: 8, passage: 9 };
/** Stretches of wall that are lit from across in place of a window: [face, line, middle], and which couple waltzes there (0 none). */
const THROWN: ['x' | 'y', number, number, number][] = [['x', 39, 49.4, 1], ['x', 39, 57.9, 3], ['y', 26, 97, 2]];
const PENDULUM = [-0.2, -0.13, 0, 0.13, 0.2];
/** THE ROOMS THAT HAVE THEIR ONE PANE (all others still as they were): the room, the wall, its line, the pane's middle. */
const PANES: [number, 'x' | 'y', number, number][] = [[2, 'x', 39, 50.4], [6, 'y', 24, 124.5]];
/** The gates' middle on the first room's wall; the feast's bay. */
const GATE = 12.5, FEAST = [103.1, 108.7];

export function layMasque(L0: Layout, t: Told): { movers: Mover[]; more: Record<string, unknown> } {
  A.setLight(2.35, 2.0, 5.4, -5.2, 5.1);
  A.colours(K.STUFFS, K.TORCH, (c) => c);
  const tiles = L0.tiles.map((v) => (v === 3 ? 0 : v)), o = tiles.slice(), W = L0.w, none = new Array(L0.tiles.length).fill(0);
  for (let j = 0; j < L0.h; j++) for (let i = 0; i < W; i++) {
    if (tiles[j * W + i] !== 2) continue;
    let by = false;
    for (let b = -1; b <= 2 && !by; b++) for (let a = -1; a <= 2 && !by; a++) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < L0.h && tiles[(j + b) * W + i + a] === 1) by = true;
    if (!by) o[j * W + i] = 0;
  }
  const L = { ...L0, tiles: o, height: L0.height ?? none, stair: L0.stair ?? none, cut: L0.cut ?? none } as Layout, rooms = t.land.rooms, hall = rooms.find((r) => r.role === 'black')!.r;
  A.begin(L, K.SKIN, 1.95);
  const R: K.Rect[] = rooms.map((q) => ({ x0: q.r[0], y0: q.r[1], x1: q.r[2], y1: q.r[3], k: ROLE[q.role] ?? 7 }));
  // (a doorway belongs to the coloured room it opens into, half its length)
  const kOf = (x: number, y: number): number => R.slice(0, rooms.length).find((r) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1)?.k ?? 7;
  for (const { r: [x0, y0, x1, y1], alongX } of t.land.ways) {
    const a = alongX ? kOf(x0 - 0.5, (y0 + y1) / 2) : kOf((x0 + x1) / 2, y0 - 0.5), b = alongX ? kOf(x1 + 0.5, (y0 + y1) / 2) : kOf((x0 + x1) / 2, y1 + 0.5);
    const m = alongX ? Math.floor((x0 + x1) / 2) : Math.floor((y0 + y1) / 2);
    R.push(alongX ? { x0, y0, x1: m, y1, k: a } : { x0, y0, x1, y1: m, k: a }, alongX ? { x0: m, y0, x1, y1, k: b } : { x0, y0: m, x1, y1, k: b });
  }
  K.fresh(R); K.dry();
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isTall(i, j)) A.setWall(i, j, K.TALL);
  // (THE NEAR WALLS OF THE PRINCE'S HALL, the two toward the eye: one course high all along, so that no wall takes the picture from his fight)
  for (let j = hall[1] - 1; j <= hall[3] + 1; j++) for (let i = hall[0] - 1; i <= hall[2] + 2; i++) if (A.kindAt(i, j) === 2 && !A.cutAt(i, j) && !A.isTall(i, j) && (i >= hall[2] || j >= hall[3])) A.setWall(i, j, K.COURSE, false);
  const movers: Mover[] = [], windows: K.Window[] = [], couples: number[][] = [], nests: [number, number, string][] = [], runs: [string, number, number, number, number][] = [];

  // THE GREAT THINGS that take a wall of their own
  K.clock(); K.gates(33, GATE); K.feast(66, FEAST[0], FEAST[1]);
  movers.push({ kind: 'clock', i: 4, x: 114.5, y: 33.5, steps: [K.bell(false), K.bell(true)] }, { kind: 'swing', i: 0, x: 114.5, y: 33.5, steps: PENDULUM.map((g) => K.pendulum(g)) });
  nests.push([115.4, 33.5, 'clock'], [105.9, 66.6, 'cloth'], [106.5, 67.4, 'cloth']);
  for (const [k, face, p, c] of PANES) K.pane(face, p, c, k);
  const lit = (k: number): boolean => PANES.some((q) => q[0] === k);
  // THE WINDOWS, in the middle of each straight stretch of a room's far wall and one more for every 4.5 tiles of it, as today; some stretches lit from across
  const inRoom = (x: number, y: number): number => R.slice(0, rooms.length).findIndex((r) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1);
  for (const face of ['x', 'y'] as const) for (let p = 1; p < (face === 'y' ? A.H : A.W); p++) for (let q = 0; q < (face === 'y' ? A.W : A.H); q++) {
    const is = (n: number): number => { const [i, j] = face === 'y' ? [n, p - 1] : [p - 1, n]; return A.kindAt(i, j) === 2 && !A.cutAt(i, j) && A.isFloor(face === 'y' ? n : p, face === 'y' ? p : n) ? (A.isTall(i, j) ? 2 : 1) : 0; };
    const w = is(q);
    if (!w) continue;
    let e = q;
    while (is(e) === w) e++;
    stretch(face, p, q, e, w === 1);
    q = e - 1;
  }
  function stretch(face: 'x' | 'y', p: number, a: number, b: number, low: boolean): void {
    const mid = (a + b) / 2, n = b - a, room = inRoom(face === 'y' ? mid : p + 0.5, face === 'y' ? p + 0.5 : mid), k = room < 0 ? 7 : R[room].k;
    if (!low) runs.push([face, p, a, b, k]);
    if (k > 6 || n < 3 || lit(k)) return;
    const m = mx(1, Math.round(n / 4.5));
    for (let i = 0; i < m; i++) {
      const c = a + (n * (i + 0.5)) / m;
      if (!K.free(face, p, c - 0.9, c + 0.9)) continue;
      const q = THROWN.find((w) => w[0] === face && w[1] === p && ab(w[2] - c) < 1.4);
      if (q) { K.thrown(face, p, c); if (q[3]) couples.push([face === 'y' ? 0 : 1, p, c, k, q[3] - 1]); } else { const w = { face, p, c, k, low }; K.window(w); windows.push(w); }
    }
  }
  // WHAT HANGS, by today's names; nothing written: where a notice was is the house's swan
  const wallOf = (x: number, y: number): ['x' | 'y', number, number] => (Number.isInteger(y) ? ['y', y, x] : ['x', x, y]);
  const fits = (face: 'x' | 'y', p: number, c: number, w: number): boolean => K.free(face, p, c - w, c + w) && runs.some((r) => r[0] === face && r[1] === p && c - w > r[2] - 0.05 && c + w < r[3] + 0.05);
  for (const [what, x, y] of t.things) {
    if (!/pier glass|tapestry|sconce|notice|banner|portrait|Order's mask/.test(what)) continue;
    const [face, p, c] = wallOf(x, y);
    if (/sconce/.test(what)) { if (fits(face, p, c, 0.25)) { K.sconce(face, p, c); K.bay(face, p, c - 0.3, c + 0.3); } }
    else if (/pier glass/.test(what)) { if (fits(face, p, c, 0.55)) K.frame(face, p, c, true); }
    else if (/portrait/.test(what)) { if (fits(face, p, c, 0.55)) K.frame(face, p, c, false); }
    else if (/tapestry/.test(what)) { if (fits(face, p, c, 0.9)) K.hanging(face, p, c, false); }
    else if (fits(face, p, c, 0.45)) K.hanging(face, p, c, true);
  }
  // CURTAINS, where a wall of the seven is still bare between two windows
  // (the black room: hung with black all round, but for its pane and the clock)
  for (const [f, p, a, b, k] of runs) if (k === 6 && lit(6)) {
    let from = a;
    for (let u = a; u <= b + 0.01; u += 0.25) if (u > b - 0.01 || !K.free(f as 'x', p, u, u + 0.24)) { if (u - from > 0.7) K.hangings(f as 'x', p, from + 0.02, u - 0.02); from = u + 0.25; }
  }
  for (const [f, p, a, b, k] of runs) if (k < 7) for (let u = a + 0.55; u < b - 0.5; u += 0.25) if (K.free(f as 'x', p, u - 0.5, u + 0.5)) {
    const face = f as 'x' | 'y';
    K.curtain(face, p, u, 0.8, k); nests.push(face === 'y' ? [u, p + 0.5, 'curtain'] : [p + 0.5, u, 'curtain']);
    u += k === 6 ? 0.6 : lit(k) ? 2.9 : 1.4;
  }
  // WHAT STANDS AND LIES
  const stood: number[][] = [];
  const shutBy = new Set<number>(), key = (x: number, y: number): number => Math.floor(y) * W + Math.floor(x);
  for (const p of L.props) { shutBy.add(key(p.x, p.y)); movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [K.chest(p.x, p.y, false), K.chest(p.x, p.y, true)] : [K.breakable(p.x, p.y, p.kind === 'barrel', false), K.breakable(p.x, p.y, p.kind === 'barrel', true)] }); }
  for (const [what, x, y, solid, v] of t.things) {
    const s = Math.round(x * 13 + y * 7), k = key(x, y);
    if (solid && !/clock/.test(what)) stood.push([K.at(x, y), x, y, /couch/.test(what) ? 0.42 : 0.24, /couch/.test(what) ? 0.75 : 1.25]);
    if (solid && shutBy.has(k)) continue;
    if (solid) shutBy.add(k);
    if (/chandelier/.test(what)) K.chandelier(x, y);
    else if (/candelabrum/.test(what)) K.candelabrum(x, y);
    else if (/fainting couch/.test(what)) K.couch(x, y, !(v & 1));
    else if (/folding screen/.test(what)) K.screen(x, y);
    else if (/vase/.test(what)) K.vase(x, y, s);
    else if (/hat stand/.test(what)) K.cloaks(x, y);
    else if (/card table/.test(what)) K.cardTable(x, y, s);
    else if (/harpsichord/.test(what)) K.harpsichord(x, y);
    else if (/viol/.test(what)) K.viol(x, y);
    else if (/buffet/.test(what)) K.buffet(x, y);
    else if (/brazier/.test(what)) K.brazier(x, y);
    else if (/bargain/.test(what)) K.bargain(x, y);
    else if (/masks dropped|invitations|fan and a rose/.test(what)) { K.mask(x, y, s); if (/invitations/.test(what)) K.mask(x + 0.5, y + 0.25, s + 1); }
    else if (/scattered/.test(what)) K.trinkets(x, y, s);
    else if (/wine spilled/.test(what)) K.wine(x, y);
    else if (solid && !/ebony clock/.test(what)) K.vase(x, y, s);
  }
  // (the room beyond his hall has no light of today's: one chandelier, over its far wall's foot, so that the way on is seen)
  K.chandelier(140.5, 26.5);
  const bare: number[][] = [];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W; i++) if (L0.tiles[j * W + i] === 1 && !L.walk[j * W + i] && !shutBy.has(j * W + i)) { bare.push([i, j]); K.vase(i + 0.5, j + 0.5, i * 3 + j); }
  for (const w of [L.ways.way, L.ways.onward]) if (w) K.dais(w.x, w.y);
  A.seal();
  const r3 = (v: number): number => Math.round(v * 1000) / 1000;
  layMasque.told = JSON.stringify({ bare, windows: windows.length, black: windows.filter((w) => w.k === 6).map((w) => [w.face, w.p, w.c]), couples, rooms: [0, 1, 2, 3, 4, 5, 6].map((k) => windows.filter((w) => w.k === k).length) });
  return { movers, more: {
    panes: PANES.map(([k, f, p, c]) => [k, f === 'y' ? 0 : 1, p, c, ...rooms.find((q) => ROLE[q.role] === k)!.r]), stood, pane: K.PANE,
    couples: [...couples, [1, 39, 50.4, 2, 0, 1]].map((q) => q.map(r3)), windows: windows.map((w) => [w.face === 'y' ? 0 : 1, w.p, r3(w.c), w.k]), nests: nests.map((q) => [r3(q[0]), r3(q[1]), q[2]]),
    rows: { room: A.rowOf(K.ROOM), floor: A.rowOf(K.FLOOR), flame: A.rowOf(K.FLAME), stone: A.rowOf(K.STONE) }, zones: R.map((r) => [r.x0, r.y0, r.x1, r.y1, r.k]), hall, big: K.BIG, foot: K.BIG_FOOT,
  } };
}
layMasque.told = '';

/** WHAT LIES BEYOND: the shut palace by night: long steep roofs with courts between them, chimneys, two towers; few windows lit, none in a row. */
const ROOF: [number, number, number, number, number, number, number][] = [[0, 12, 5.5, 12.1, 2.6, 2.9, 5.6], [1, 18.5, 15.5, 8.2, 2.9, 3.6, 6.8], [0, 7, 15, 5.2, 2.2, 1.9, 4.2]];
export const NIGHT: Deep = {
  top: 7.6, moon: null, shafts: [],
  near: (x, y, z, far) => {
    let d = 9;
    for (const [on, a, b, l, q, e, r] of ROOF) { const u = ab(on ? about(y, b) : about(x, a)), w = ab(on ? about(x, a) : about(y, b)), s = (r - e) / q; d = mn(d, mx(u - l, w - q, z - e), mx(u - l - 0.15, w - q - 0.25, (z - r + w * s) / Math.hypot(1, s), e - 0.35 - z)); }
    for (const [a, b, r, h] of [[3.4, 9.6, 1.5, 5.6], [22.2, 21, 1.35, 6.4]]) { const u = ab(about(x, a)), w = ab(about(y, b)), q = mx(u, w, (u + w) * 0.7071); d = mn(d, mx(q - r, z - h), mx(q - r - 0.2 + mx(0, z - h) * 1.5, h - 0.2 - z, z - h - 1) * 0.55); }
    if (far) return mn(d, z - 0.1);
    for (const [a, b, h] of [[8.6, 5.5, 6.4], [18.5, 11.2, 7.5]]) d = mn(d, mx(ab(about(x, a)) - 0.3, ab(about(y, b)) - 0.3, z - h));
    return d;
  },
  own: (x, y, z, nx, ny, nz, _v, far) => {
    let v = nz > 0.25 ? (nz > 0.9 ? 2.4 : ny > nx ? 3.2 : 2.0) : ny > nx ? 1.4 : 0.6;
    if (nz > 0.25 && nz < 0.9) { const c = (z * 2.4) % 1; if (c < 0.14) v -= 0.4; }
    if (nz < 0.2 && z > 0.8 && z < 2.1) { const u = (ab(ny) > ab(nx) ? x : y) / 1.2, i = Math.round(u); if (ab(u - i) < 0.13) v = h2(i, Math.round(x + y), 3) < 0.16 ? 6.6 : v - 0.7; }
    const k = Math.round(mn(1, mx(0, 1 - z / 5)) * 3) / 3;
    if (v < 5) v = v * (1 - k * 0.5) + 2.0 * k * 0.5;
    return far ? v * 0.34 + 1.6 : v;
  },
};
