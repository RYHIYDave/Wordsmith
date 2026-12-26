// FLOOR 18 ANEW, THE GLASS GALLERY: the whole floor laid with the pieces of gallery_kit.ts, on today's map tile for tile: what stands where is
// tools/floor18_things.json (tools/floor18_things.ts). What is alive in it is godot/scripts/gallery_anew.gd's, told in `more`:
//   mirrors   each tall mirror's glass (face, line, middle, sill, wide, high, head; its number in the game's list): she walks in them
//   panes     each patch of light on the floor that can go out: a mirror's as it cracks, the hall's as the fight goes on
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { h2 } from './solid/shapes';
import * as K from './gallery_kit';
import type { Deep } from './solid/deep';
import { about } from './solid/deep';
import * as HIGH from './high_windows';

const mx = Math.max, mn = Math.min, ab = Math.abs;
type Room = { id: number; x: number; y: number; w: number; h: number; kind: string };
export type Told = { things: [string, number, number, number, number][]; runners: K.Rug[]; holes: [number, number][] };
export type Mover = { kind: string; i: number; x: number; y: number; steps: (K.Things | null)[]; well?: undefined; again?: undefined };
type Pane = { face: 'x' | 'y'; p: number; c: number; z: number; w: number; h: number; who: number };

/** Where a window is, by hand: [face, the wall's line, its middle, wide]; rounded heads, the chapel's pointed. */
const WINDOWS: ['x' | 'y', number, number, number][] = [
  ['y', 47, 10.2, 1.7], ['y', 47, 13.6, 1.9], ['x', 8, 55.9, 1.9],
  ['y', 49, 27.4, 1.7], ['y', 49, 36.6, 1.9], ['y', 49, 45.6, 1.6], ['x', 19, 54.5, 1.7],
  ['x', 26, 31.5, 1.8], ['x', 26, 41.4, 2.0],
  ['y', 35, 64.4, 1.8], ['y', 35, 73.9, 1.6],
  ['x', 83, 42.3, 2.0],
  ['y', 36, 110.5, 1.7],
  ['y', 17, 69.6, 2.0], ['y', 17, 74.4, 2.0], ['x', 67, 25.6, 1.9],
  ['y', 61, 39, 1.7], ['x', 33, 67, 2.0], ['y', 8, 26.6, 1.9], ['y', 8, 30.4, 1.9], ['x', 24, 11.6, 1.9],
  ['y', 45, 69.6, 2.1], ['x', 63, 49.4, 2.0], ['y', 24, 121.3, 1.8], ['y', 24, 124.9, 1.6], ['x', 119, 28, 2.0],
  ['y', 36, 161, 2.6], ['x', 157, 37.6, 1.6],
];
/** The glasses nobody is ever seen in (godot/scripts/gallery_anew.gd EMPTY): smaller than hers. */
/** The hall's bays that are windows, in the order they go out: the bay in the middle, how many wide. Before every second bay one of her glasses stands in her fight
 *  (act3/gqueen_fight_marks.gd HALL): over that one the window begins higher. */
const HALL_WINDOWS: [number, number][] = [[7, 1], [5, 1], [2, 3]];
const EMPTY = [0, 3, 6, 8, 11, 15];
export function layGallery(L0: Layout, t: Told, gallery: { mirrors: { tx: number; ty: number; variant: number }[] }): { movers: Mover[]; more: Record<string, unknown> } {
  A.setLight(1.5, 1.25, 8.2, -5.2, 7.6);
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
  const movers: Mover[] = [], panes: Pane[] = [], mirrors: (K.Mirror & { i: number })[] = [];
  // (how each room's floor is laid today)
  const LAID: Record<number, number> = { 3: 2, 5: 1, 7: 4, 9: 3, 10: 3, 11: 3, 12: 3, 13: 3 };
  K.setLaid((x, y) => { for (const q of rooms) if (x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h) return LAID[q.id] ?? 0; return 0; });
  // THE MIRRORS where they hang today; three sizes; one blind with frost
  gallery.mirrors.forEach((q, i) => {
    const face = q.variant & 1 ? 'x' : 'y', s = h2(q.tx, q.ty, 9), n = EMPTY.includes(i) ? Math.floor(s * 2) : 2, big = [2.3, 2.5, 2.72][n], M: K.Mirror & { i: number } = { i, face, p: face === 'x' ? q.tx : q.ty, c: (face === 'x' ? q.ty : q.tx) + 0.5, z: 0.26, w: [1.4, 1.55, 1.72][n], h: big, head: s * 7 % 1 < 0.35 ? 'p' : 'r', seed: q.tx * 7 + q.ty, frost: i === 8 };
    mirrors.push(M);
    K.mirror(M, true);
    K.bay(face, M.p, M.c - 0.85, M.c + 0.85);
    panes.push({ face, p: M.p, c: M.c, z: M.z, w: M.w, h: M.h, who: i });
    movers.push({ kind: 'mirror', i, x: q.tx + 0.5, y: q.ty + 0.5, steps: [null, K.broken(M, 1), K.broken(M, 2)] });
  });
  // THE WINDOWS
  const taken: [string, number, number, number][] = mirrors.map((m) => [m.face, m.p, m.c - 0.95, m.c + 0.95]);
  for (const [face, p, c, w] of WINDOWS) {
    const chapel = face === 'y' ? c > 83 && c < 98 && p === 35 : p === 83;
    // (what was one wide window is two side by side, or in the chapel three, each no wider than his arms reach)
    const n = chapel ? 3 : w > 1.55 ? 2 : 1, each = chapel ? 0.6 : n > 1 ? 0.8 : 1.0, step = chapel ? 0.76 : 0.98;
    for (let q = 0; q < n; q++) { const mid = chapel && q === 1; K.window(face, p, c + (q - (n - 1) / 2) * step, chapel ? (mid ? 0.95 : 1.05) : 0.86, each, chapel ? (mid ? 2.25 : 1.9) : 2.2, chapel ? 'p' : 'r', Math.round(c * 7 + p + q * 3)); }
    K.bay(face, p, c - w / 2 - 0.2, c + w / 2 + 0.2);
    taken.push([face, p, c - w / 2 - 0.3, c + w / 2 + 0.3]);
    K.drift(face === 'y' ? c + 0.3 : p + 0.1, face === 'y' ? p + 0.1 : c + 0.3, 0.55 + 0.35 * h2(Math.round(c), p), face === 'y' ? 1.7 : 0.6);
  }
  A.faces((face, p, a, b) => {
    const mid = (a + b) / 2, X = face === 'y' ? mid : p, Y = face === 'y' ? p : mid, r = roomAt(X, Y), free = (u: number, g = 0.24): boolean => !taken.some((q) => q[0] === face && q[1] === p && u > q[2] - g && u < q[3] + g);
    if (r?.id === 3) { K.bay(face, p, a, b); K.glassWall(face, p, a, b, true); return; }
    if (r === hall) { hallWall(face, p, a, b); return; }
    if (!r) { if (b - a >= 2.8) { K.window(face, p, mid, 0.86, 0.9, 2.1, 'r', Math.round(mid * 3 + p)); K.bay(face, p, mid - 0.9, mid + 0.9); } return; }
    for (const u of [a + 0.24, b - 0.24]) if (free(u, 0.1)) K.pilaster(face, p, u);
    for (let u = a + 1.5; u < b - 1.2; u += 0.25) if (free(u) && !taken.some((q) => q[0] === 'pil' + face && q[1] === p && ab(q[2] - u) < 2.6)) { K.pilaster(face, p, u); taken.push(['pil' + face, p, u, u]); }
  });
  // THE MIRROR HALL's long walls: glass behind glass, arch in arch
  function hallWall(face: 'x' | 'y', p: number, a: number, b: number): void {
    if (b - a < 2.4) return;
    const her = face === 'x' && a < 44.5 && b > 44.5; // (her own glass hangs there: its wall is left dark and bare round it)
    const from = her ? 47.2 : a, n = mx(1, Math.round((b - from) / 2.3)), g = (b - from) / n;
    for (let i = 0; i < n; i++) if (face === 'x' || !HALL_WINDOWS.some(([j, k]) => (k > 1 ? ab(i - j) === 1 : i === j))) K.endless(face, p, from + g * (i + 0.5), g - 0.72, (face === 'y' ? [1, 1, 0, 1, 2, 1, 1, 0, 1, 1] : [1, 0, 1])[i] ?? 1);
    for (let i = 0; i <= n; i++) K.pilaster(face, p, mn(b - 0.22, mx(from + 0.22, from + g * i)));
    K.bay(face, p, a, b);
  }
  // WHAT STANDS, by today's names
  const shutBy = new Set<number>(), key = (x: number, y: number): number => Math.floor(y) * W + Math.floor(x);
  for (const p of L.props) { shutBy.add(key(p.x, p.y)); movers.push({ kind: 'prop', i: p.i, x: p.x, y: p.y, steps: p.kind === 'chest' ? [K.chest(p.x, p.y, false), K.chest(p.x, p.y, true)] : [K.breakable(p.x, p.y, p.kind === 'barrel', false), K.breakable(p.x, p.y, p.kind === 'barrel', true)] }); }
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
  // THE GLASSHOUSE: a roof heavy with snow, one pane gone, the cone of snow under it
  const gh = rooms.find((r) => r.id === 3)!, gx = gh.x + 6.2, gy = gh.y + 6.2;
  K.heap(gx, gy, 1.75, 0.34);
  K.drift(gx, gy, 2.1, 1.1);
  A.open(roof(gx + 0.3, gy + 0.2, 4.3, 3.1));
  // THE CHAPEL's light: three tall windows over its altar wall; the first lets the day down on the coffin
  HIGH.fresh();
  HIGH.gable({ face: 'y', p: 35, u0: 83, u1: 98, from: 4.2, top: (u) => 5.0 + mx(0, 1.9 - ab(u - 90.5) * 0.36), coping: [K.MARBLE, 0.1], look: K.TALL('p', 3), panes: [{ c: 86.7, z: 0.95, w: 1.7, h: 3.7 }, { c: 90.5, z: 0.95, w: 1.9, h: 5.3 }, { c: 94.3, z: 0.95, w: 1.7, h: 3.7 }] });
  // THE HALL's three great lights, tall windows between its glasses, that go out one after another as she loses her life: [middle, how many bays]
  { const g = hall.w / 10, at = (i: number): number => hall.x + g * (i + 0.5), top = (u: number): number => mx(...HALL_WINDOWS.map(([i, n]) => { const c = at(i), half = n * g * 0.5; return 4.2 + (n > 1 ? 3.4 : 2.5) * mn(1, mx(0, (half + 0.1 - ab(u - c)) / 0.02)) - (n > 1 ? ab(u - c) * 0.35 : 0); }));
    HALL_WINDOWS.forEach(([i, n], k) => {
      const c = at(i), wide = n > 1, q = wide ? [{ c: c - g, z: 0.5, w: 1.66, h: 5.4 }, { c, z: 3.45, w: 1.66, h: 3.4 }, { c: c + g, z: 0.5, w: 1.66, h: 5.4 }] : [{ c, z: 0.5, w: 1.62, h: 5.3 }];
      HIGH.gable({ face: 'y', p: 35, u0: c - n * g / 2, u1: c + n * g / 2, from: 4.2, top, coping: [K.MARBLE, 0.1], look: K.TALL('r', 14 + k), panes: q });
      panes.push({ face: 'y', p: 35, c, z: 0.5, w: wide ? 2 * g + 1.66 : 1.62, h: wide ? 6.4 : 5.3, who: 1000 + k });
    }); }
  K.drift(8.4, 57.4, 0.8); K.drift(132.6, 53.2, 1.0); K.drift(38.6, 41.2, 1.1, 1.3); K.drift(52.3, 41.4, 0.9); K.drift(38.7, 31.8, 0.9); K.drift(97.4, 44.4, 0.7); K.drift(163.8, 37, 1);
  K.told();
  A.seal();
  const R = (v: number): number => Math.round(v * 1000) / 1000;
  layGallery.told = JSON.stringify({ bare, mirrors: mirrors.length, panes: panes.length });
  return { movers, more: {
    mirrors: mirrors.map((m) => [m.face === 'y' ? 0 : 1, m.p, R(m.c), m.z, m.w, m.h, m.head === 'p' ? 1 : 0, m.frost ? 1 : 0, R(h2(m.seed, 2) * 3)]),
    panes: panes.map((q) => [q.face === 'y' ? 0 : 1, R(q.p), R(q.c), R(q.z), R(q.w), R(q.h), q.who]),
    rows: { floor: A.rowOf(K.FLOOR), pane: A.rowOf(K.PANE), snow: A.rowOf(K.SNOW), glass: A.rowOf(K.GLASS), red: A.rowOf(K.RED) },
    high: HIGH.gables, glasshouse: [gx, gy], hall: [hall.x, hall.y, hall.w, hall.h],
  } };
}
layGallery.told = '';
/** The glasshouse's roof as the light sees it: rafters and bars, most panes under snow, the one that is gone all open. */
function roof(cx: number, cy: number, rx: number, ry: number): A.Opening {
  const g = 1.3;
  return { x0: cx - rx, y0: cy - ry, x1: cx + rx, y1: cy + ry, hull: (x, y) => ab(x - cx) < 1.3 && ab(y - cy) < 1.2, f: (x, y) => {
    const u = (x - cx) / g, v = (y - cy) / g, i = Math.round(u), j = Math.round(v), a = ab(u - i) * g, b = ab(v - j) * g;
    if (ab(i) + ab(j) > 3 || (i === 0 && j === 0 && a < 0.6 && b < 0.6)) return i === 0 && j === 0;
    if (a > 0.6 || b > 0.6 || ab(b - 0.0) < 0.035) return false;
    // (snow slid off in part: a slant edge in each pane, some still covered)
    const k = h2(i, j, 31);
    return k > 0.42 && (u - i) * (k > 0.7 ? 1 : -1) + (v - j) * 0.6 > 0.62 - k + 0.09 * Math.sin((u + v) * 7);
  } };
}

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
