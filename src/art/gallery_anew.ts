// FLOOR 18 ANEW, THE GLASS GALLERY: the whole floor laid with the pieces of gallery_kit.ts, on today's map tile for tile: what stands where is
// tools/floor18_things.json (tools/floor18_things.ts). What is alive in it is godot/scripts/gallery_anew.gd's, told in `more`:
//   mirrors   each tall mirror's glass (face, line, middle, sill, wide, high, head, whether it is blind with frost, its gleam): she stands in them
//   fires     what burns: her two candles, the lamps, the candles round the coffin (where, how strong, how far; the wall behind it)
//   ice       the glasshouse's frozen walls (face, line, middle, wide, high)
//   blade     the curtain somebody has opened when she is gone, and the way its day falls
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { h2 } from './solid/shapes';
import * as K from './gallery_kit';
import type { Deep } from './solid/deep';
import { about } from './solid/deep';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
export type Told = { things: [string, number, number, number, number][]; runners: K.Rug[]; holes: [number, number][] };
export type Mover = { kind: string; i: number; x: number; y: number; steps: (K.Things | null)[]; well?: undefined; again?: undefined };

/** Where a window is, by hand: [face, the wall's line, its middle, wide]; rounded heads, the chapel's pointed. */
const WINDOWS: ['x' | 'y', number, number, number][] = [
  ['y', 47, 10.2, 1.7], ['y', 47, 13.6, 1.9], ['x', 8, 55.9, 1.9],
  ['y', 49, 27.4, 1.7], ['y', 49, 36.6, 1.9], ['y', 49, 45.6, 1.6], ['x', 19, 54.5, 1.7],
  ['x', 26, 31.5, 1.8], ['x', 26, 41.4, 2.0],
  ['y', 35, 64.4, 1.8], ['y', 35, 73.9, 1.6],
  ['y', 36, 110.5, 1.7],
  ['y', 17, 69.6, 2.0], ['y', 17, 74.4, 2.0], ['x', 67, 25.6, 1.9],
  ['y', 61, 39, 1.7], ['x', 33, 67, 2.0], ['y', 8, 26.6, 1.9], ['y', 8, 30.4, 1.9], ['x', 24, 11.6, 1.9],
  ['y', 45, 69.6, 2.1], ['x', 63, 49.4, 2.0], ['y', 24, 121.3, 1.8], ['y', 24, 124.9, 1.6], ['x', 119, 28, 2.0],
  ['y', 36, 161, 2.6], ['x', 157, 37.6, 1.6],
];
/** SHE HAS HAD EVERY WINDOW OF THE PALACE SHUT (the owner, 27 December 2026: no window light on this level): the only thing she looks at is herself. Her glasses are her hall's light,
 *  and godot/scripts/gallery_anew.gd makes it; here are only the curtains between them. Her glasses' middles along the long wall (act3/gqueen_fight_marks.gd HALL), and along the end wall. */
const HER_GLASSES = [133.1, 137.5, 141.9, 146.3, 150.7], HER_END = [44.5, 50.6];
/** A LAMP BEFORE EVERY THIRD MIRROR, and one in each room that has none: the tile it stands on (godot/assets/floor18/layout.json `walk` keeps the feet off it, and off HER_PLACE: tools/floor18_feet.py). */
const LAMPS: [number, number][] = [[22, 49], [38, 49], [26, 30], [59, 35], [74, 35], [105, 36], [118, 36], [70, 17], [38, 61], [31, 8], [68, 45], [124, 24], [163, 36], [14, 47]];
const HER_PLACE: [number, number][] = [[132, 46], [132, 47], [132, 48], [133, 47], [133, 42], [133, 46]];
/** THE CURTAIN SOMEBODY HAS OPENED when she is gone: which glass it hangs after, on the long wall. */
const OPENED = 3;
/** The smaller ones among the gallery's mirrors. */
const SMALL = [0, 3, 6, 8, 11, 15];
export function layGallery(L0: Layout, t: Told, gallery: { mirrors: { tx: number; ty: number; variant: number }[] }): { movers: Mover[]; more: Record<string, unknown> } {
  A.setLight(1.8, 1.6, 9.6, -5.2, 9.0);
  A.colours(K.STUFFS, K.STUFFS[K.PANE].tones, (c) => c);
  // (what is solid far from any floor is nothing: beyond it the palace's roofs lie in the snow)
  const tiles = L0.tiles.map((v) => (v === 3 ? 0 : v)), o = tiles.slice(), W = L0.w, none = new Array(L0.tiles.length).fill(0);
  for (let j = 0; j < L0.h; j++) for (let i = 0; i < W; i++) {
    if (tiles[j * W + i] !== 2) continue;
    let by = false;
    for (let b = -2; b <= 2 && !by; b++) for (let a = -2; a <= 2 && !by; a++) if (i + a >= 0 && i + a < W && j + b >= 0 && j + b < L0.h && tiles[(j + b) * W + i + a] === 1 && mx(a, b) <= 1) by = true;
    if (!by) o[j * W + i] = 0;
  }
  const L = { ...L0, tiles: o, height: L0.height ?? none, stair: L0.stair ?? none, cut: L0.cut ?? none } as Layout, rooms = L.rooms as Room[], hall = rooms.find((r) => r.kind === 'boss')!;
  A.begin(L, K.SKIN, 1.95);
  K.fresh({ x: hall.x + hall.w / 2, y: hall.y + hall.h / 2, a: hall.w / 2, b: hall.h / 2 });
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isTall(i, j)) A.setWall(i, j, 4.2);
  // (before each skylight broken through the wall toward the eye has come down to a kerb, so that one sees what is down there)
  for (const [x0, y0, x1, y1] of [[71, 41, 80, 43], [112, 43, 121, 45], [33, 25, 35, 29]]) for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) if (A.wallHeight(i, j)) A.setWall(i, j, 0.42, false);
  const roomAt = (x: number, y: number): Room | undefined => rooms.find((r) => x >= r.x - 0.5 && x <= r.x + r.w + 0.5 && y >= r.y - 0.5 && y <= r.y + r.h + 0.5);
  const movers: Mover[] = [], mirrors: (K.Mirror & { i: number })[] = [];
  // (how each room's floor is laid today)
  const LAID: Record<number, number> = { 3: 2, 5: 1, 7: 4, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3 };
  K.setLaid((x, y) => { for (const q of rooms) if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return LAID[q.id] ?? 0; return 0; });
  // THE MIRRORS where they hang today; three sizes; one blind with frost
  gallery.mirrors.forEach((q, i) => {
    const face = q.variant & 1 ? 'x' : 'y', s = h2(q.tx, q.ty, 9), n = SMALL.includes(i) ? Math.floor(s * 2) : 2, big = [2.3, 2.5, 2.72][n], M: K.Mirror & { i: number } = { i, face, p: face === 'x' ? q.tx : q.ty, c: (face === 'x' ? q.ty : q.tx) + 0.5, z: 0.26, w: [1.4, 1.55, 1.72][n], h: big, head: s * 7 % 1 < 0.35 ? 'p' : 'r', seed: q.tx * 7 + q.ty, frost: i === 8 };
    mirrors.push(M);
    K.mirror(M);
    K.bay(face, M.p, M.c - 0.85, M.c + 0.85);
    movers.push({ kind: 'mirror', i, x: q.tx + 0.5, y: q.ty + 0.5, steps: [null, K.broken(M, 1), K.broken(M, 2)] });
  });
  // THE WINDOWS
  const taken: [string, number, number, number][] = mirrors.map((m) => [m.face, m.p, m.c - 0.95, m.c + 0.95]);
  for (const [face, p, c, w] of WINDOWS) {
    K.curtain(face, p, c, w + 0.5, Math.round(c * 7 + p));
    K.bay(face, p, c - w / 2 - 0.2, c + w / 2 + 0.2);
    taken.push([face, p, c - w / 2 - 0.3, c + w / 2 + 0.3]);
  }
  let blade: number[] = [];
  const ice: number[][] = [], fires: number[][] = [], GALLERY = [0, 1, 2, 4, 6, 8];
  A.faces((face, p, a, b) => {
    const mid = (a + b) / 2, X = face === 'y' ? mid : p, Y = face === 'y' ? p : mid, r = roomAt(X, Y), free = (u: number, g = 0.24): boolean => !taken.some((q) => q[0] === face && q[1] === p && u > q[2] - g && u < q[3] + g);
    if (r?.id === 3) { K.bay(face, p, a, b); K.glassWall(face, p, a, b); ice.push([face === 'y' ? 0 : 1, p, (a + b) / 2, b - a, 3.8]); return; }
    if (r === hall) { hallWall(face, p, a, b); return; }
    if (!r) { if (b - a >= 2.8) { K.curtain(face, p, mid, 1.5, Math.round(mid * 3 + p)); K.bay(face, p, mid - 0.9, mid + 0.9); } return; }
    for (const u of [a + 0.24, b - 0.24]) if (free(u, 0.1)) K.pilaster(face, p, u);
    if (GALLERY.includes(r.id)) {
      // (from mirror to mirror the curtains are drawn, a flat pillar between two)
      const at = [...taken.filter((q) => q[0] === face && q[1] === p && q[3] > a && q[2] < b).map((q) => [q[2], q[3]]).sort((m, n) => m[0] - n[0]), [b - 0.3, b]];
      let u = a + 0.3;
      for (const [q0, q1] of at) {
        const n = Math.floor((q0 - u + 0.55) / 1.6), g = (q0 - u) / mx(1, n);
        for (let i = 0; i < n; i++) { K.curtain(face, p, u + g * (i + 0.5), mn(2.1, g - 0.12), Math.round(u * 5 + i * 3 + p)); if (i) K.pilaster(face, p, u + g * i); }
        if (n) K.bay(face, p, u, q0);
        u = mx(u, q1);
      }
      return;
    }
    for (let u = a + 1.5; u < b - 1.2; u += 0.25) if (free(u) && !taken.some((q) => q[0] === 'pil' + face && q[1] === p && ab(q[2] - u) < 2.6)) { K.pilaster(face, p, u); taken.push(['pil' + face, p, u, u]); }
  });
  // THE MIRROR HALL's walls: curtains drawn shut from glass to glass, a flat pillar at each one's edge; round a glass the bare dark wall
  function hallWall(face: 'x' | 'y', p: number, a: number, b: number): void {
    if (b - a < 2.4) return;
    const far = face === 'y' && p === hall.y, end = face === 'x' && p === hall.x;
    const at = far ? HER_GLASSES.map((u) => [u - 1.16, u + 1.16]) : end ? [[HER_END[0] - 1.75, HER_END[0] + 1.75], [HER_END[1] - 1.16, HER_END[1] + 1.16]] : [];
    let u = a;
    // (only what hangs on this stretch of it: between two of them is the door he comes in by)
    for (const [q0, q1] of [...at.filter((q) => q[1] > a && q[0] < b), [b, b]]) {
      const n = Math.round((q0 - u) / 2.7) || (q0 - u > 0.9 ? 1 : 0);
      for (let i = 0; i < n; i++) { const g = (q0 - u) / n; if (far && ab(u - HER_GLASSES[OPENED] - 1.16) < 0.01) { const c = u + g * (i + 0.5); movers.push({ kind: 'curtain', i: 0, x: c, y: p + 0.2, steps: [K.drawn(face, p, c, g - 0.12, 7), K.drawn(face, p, c, g - 0.12, 7, 0.26)] }); blade = [c, p]; } else K.curtain(face, p, u + g * (i + 0.5), g - 0.12, Math.round(u * 5 + i * 3 + p)); }
      for (const e of [q0, q1]) if (e > a + 0.2 && e < b - 0.2) K.pilaster(face, p, e);
      u = q1;
    }
    K.bay(face, p, a, b);
  }
  // WHAT STANDS, by today's names
  const shutBy = new Set<number>(), key = (x: number, y: number): number => Math.floor(y) * W + Math.floor(x);
  for (const p of L.props) { shutBy.add(key(p.x, p.y)); movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [K.chest(p.x, p.y, false), K.chest(p.x, p.y, true)] : [K.breakable(p.x, p.y, p.kind === 'barrel', false), K.breakable(p.x, p.y, p.kind === 'barrel', true)] }); }
  for (const [i, j] of [...LAMPS, ...HER_PLACE]) shutBy.add(j * W + i);
  for (const [i, j] of LAMPS) { K.lamp(i + 0.5, j + 0.5); { const own = rooms.find((q) => i >= q.x && i < q.x + q.w && j >= q.y && j < q.y + q.h), lone = !!own && [9, 10, 11, 12, 13].includes(own.id); fires.push([i + 0.5, j + 0.5, 1.62, lone ? 1.6 : 0.85, lone ? 4.6 : 3.2, own && i === own.x ? 1 : 0, own && i === own.x ? i : j]); } }
  const COFFIN = [[90, 37], [90, 38]];
  K.coffin(90.5, 38);
  for (const [i, j] of COFFIN) shutBy.add(j * W + i);
  for (const [what, x, y, solid, v] of t.things) {
    const s = Math.round(x * 13 + y * 7), k = key(x, y);
    if (solid && shutBy.has(k)) continue;
    if (solid) shutBy.add(k);
    if (what === 'a silver candelabrum') { if (h2(s, 1) < 0.62) K.candelabrum(x, y, s); else K.vase(x, y, s); }
    else if (what === 'a velvet banquette') K.banquette(x, y, !(v & 1));
    else if (what === 'a grand vase') K.vase(x, y, s);
    else if (what === 'a bust on a plinth') K.statue(x, y, s, true);
    else if (what === 'a marble statue of a royal') K.statue(x, y, s);
    else if (what === 'a dressing table') K.dressingTable(x, y, !(v & 1), s);
    else if (what === 'a wardrobe of gowns') K.wardrobe(x, y, !(v & 1));
    else if (what === 'a dressing screen') K.screen(x, y);
    else if (what === 'a cheval mirror') K.cheval(x, y, s);
    else if (what === 'a chapel pew') K.pew(x, y, s);
    else if (what === 'a bench of dead orchids') K.orchids(x, y, s);
    else if (what === 'a pane fallen from the roof') K.fallenPane(x, y, s);
    else if (what === "a mirror's shards") A.add(K.shards(x + 0.2, y + 0.7, 0.7, s, 7));
    else if (what === 'the apple on a silver dish') K.dish(x, y);
    else if (solid) K.vase(x, y, s);
  }
  const bare: number[][] = [];
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W; i++) if (L0.tiles[j * W + i] === 1 && !L.walk[j * W + i] && !shutBy.has(j * W + i)) { bare.push([i, j]); K.vase(i + 0.5, j + 0.5, i * 3 + j); }
  // THE SKYLIGHTS: those broken through, and those still whole (the traps)
  const H = t.holes.slice();
  while (H.length) { const [i, j] = H.shift()!, n = H.findIndex(([a, b]) => ab(a - i) + ab(b - j) === 1), q = n < 0 ? [i, j] : H.splice(n, 1)[0]; K.skylight(mn(i, q[0]), mn(j, q[1]), ab(i - q[0]) + 1, ab(j - q[1]) + 1); }
  ((L as any).hazards as { x: number; y: number }[]).forEach((h, i) => { K.paneInFloor(h.x, h.y); movers.push({ kind: 'trap', i, x: h.x + 0.5, y: h.y + 0.5, steps: [null, K.paneBreaks(h.x, h.y, 1), K.paneBreaks(h.x, h.y, 2), K.paneBreaks(h.x, h.y, 3), K.paneBreaks(h.x, h.y, 4), K.paneBreaks(h.x, h.y, 5), K.paneBreaks(h.x, h.y, 6)] }); });
  for (const r of t.runners) K.rug(r);
  for (const w of [L.ways.way, L.ways.onward]) if (w) A.add({ m: (_a, _b, z) => (z > 0.17 ? K.SILVER : K.MARBLE), f: (a, b, z) => { const u = ab(a - w.x), v = ab(b - w.y), q = mx(u, v, (u + v) * 0.7071); return mn(mx(q - 1.02, z - 0.1), mx(q - 0.88, z - 0.2)); }, box: [w.x - 1.05, w.y - 1.05, 0, w.x + 1.05, w.y + 1.05, 0.2] });
  // THE CHAPEL: seven candles on the floor round the coffin, and nothing else
  for (const [x, y, h] of [[89.72, 36.75, 0.42], [89.62, 37.75, 0.24], [89.75, 39.0, 0.36], [91.3, 36.85, 0.28], [91.36, 38.1, 0.46], [91.2, 39.15, 0.22], [90.55, 39.42, 0.34]]) K.candle(x, y, h);
  fires.push([90.5, 38, 0.3, 2.3, 3.9, 0, 35]);
  // HER PLACE in the hall, by her great glass: the only warm light there is
  K.herTable(hall.x + 0.42, HER_END[0] + 3.1);
  for (const y of [42.3, 46.7]) { K.candlestick(hall.x + 1.25, y); fires.push([hall.x + 1.25, y, 1.85, 0.9, 3.2, 1, hall.x]); } // (her great glass stands out from the wall: one at each side of it)
  A.seal();
  const R = (v: number): number => Math.round(v * 1000) / 1000;
  layGallery.told = JSON.stringify({ bare, mirrors: mirrors.length });
  return { movers, more: {
    mirrors: mirrors.map((m) => [m.face === 'y' ? 0 : 1, m.p, R(m.c), m.z, m.w, m.h, m.head === 'p' ? 1 : 0, m.frost ? 1 : 0, R(h2(m.seed, 2) * 3)]),
    rows: { floor: A.rowOf(K.FLOOR) }, fires, ice, blade, hall: [hall.x, hall.y, hall.w, hall.h],
  } };
}
layGallery.told = '';
/** WHAT LIES BEYOND: the palace's roofs in the snow: long and steep, a snowed-over court between them; a row of tall windows under the eaves, dark; two towers with
 *  low caps, chimneys in pairs. Few and large, in deep blue shade, paler far off. */
const ROOF: [number, number, number, number, number, number, number][] = [ // (along x or y, its middle x, y, half its length, half its breadth, eaves, ridge)
  [0, 12, 5.5, 12.1, 2.6, 2.9, 5.6], [1, 18.5, 15.5, 8.2, 2.9, 3.6, 6.8], [0, 7, 15, 5.2, 2.2, 1.9, 4.2],
];
export const ROOFS: Deep = {
  top: 7.6, moon: null, shafts: [],
  near: (x, y, z, far) => {
    let d = 9;
    for (const [on, a, b, L, R, e, r] of ROOF) {
      const u = ab(on ? about(y, b) : about(x, a)), w = ab(on ? about(x, a) : about(y, b)), s = (r - e) / R;
      d = mn(d, mx(u - L, w - R, z - e), mx(u - L - 0.15, w - R - 0.25, (z - r + w * s) / Math.hypot(1, s), e - 0.35 - z));
    }
    for (const [a, b, r, h] of [[3.4, 9.6, 1.5, 5.6], [22.2, 21, 1.35, 6.4]]) { const u = ab(about(x, a)), w = ab(about(y, b)), o = mx(u, w, (u + w) * 0.7071); d = mn(d, mx(o - r, z - h), mx(o - r - 0.2 + mx(0, z - h) * 1.5, h - 0.2 - z, z - h - 1) * 0.55); }
    if (far) return mn(d, z - 0.1);
    for (const [a, b, h] of [[8.6, 5.5, 6.4], [18.5, 11.2, 7.5]]) d = mn(d, mx(ab(about(x, a)) - 0.3, ab(about(y, b)) - 0.3, z - h));
    return d;
  },
  own: (x, y, z, nx, ny, nz, _v, far) => {
    let v = nz > 0.25 ? (nz > 0.9 ? 3.6 : ny > nx ? 3.5 : 2.4) : ny > nx ? 1.3 : 0.4;
    if (nz < 0.2 && z > 0.8 && z < 2.4) { const u = ab(ny) > ab(nx) ? x : y; if (ab(u / 1.2 - Math.round(u / 1.2)) < 0.17) v -= 0.8; }
    const k = Math.round(mn(1, mx(0, 1 - z / 5)) * 3) / 3;
    v = v * (1 - k * 0.5) + 2.6 * k * 0.5;
    return far ? v * 0.34 + 2.3 : v;
  },
};
