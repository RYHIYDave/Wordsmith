// THE WAY TO THE LAST MOORING, a first laying of it for its plan (docs/audit/2026-12-25/chained-shore/way/): four rooms along the beach to the Chained One's hall, in the shore's own
// engine and colours. tools/shore_map.ts makes its map of it (`mooring`), tools/godot_solid.ts bakes it, tools/shore_way_map.ts paints it small.
//   A THE LANDING, where he comes in; B THE RIB WALK, up the middle of a ship's bones; C THE HOLD, in at her torn side and out at her stern; D THE WRECKERS' FIRES; then his ring.
//   ONE THREAD: a mooring chain, its links as long as the hero is high, half in the sand, runs from the first room to the last.
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { FIRES, IRON, LAMP, PAINT, PIECES, PLANK, POOLS, SAND, SHELL, TIMBER, WEED, elsewhere, frame, grain, inland, layShore } from './ship_shore';
import { basket } from './shore_things';

const { S } = A, mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
export type Room = { name: string; x0: number; y0: number; x1: number; y1: number };
export const ROOMS: Record<string, Room> = {
  A: { name: 'The Landing', x0: 32, y0: 116, x1: 52, y1: 135 },
  B: { name: 'The Rib Walk', x0: 31, y0: 76, x1: 49, y1: 106 },
  C: { name: 'The Hold', x0: 53, y0: 75, x1: 76, y1: 87 },
  D: { name: "The Wreckers' Fires", x0: 66, y0: 32, x1: 90, y1: 57 },
  hall: { name: 'The Last Mooring', x0: 28, y0: 28, x1: 52, y1: 53 },
};
/** The ways between them, each as wide as three tiles. */
export const WAYS: number[][][] = [[[41, 116], [40, 106]], [[49, 82], [53, 81]], [[76, 80], [80, 74], [79, 57]], [[66, 36], [52, 34.5]]];
/** Where the chain lies: from the water of the first room, up the middle of all, to his gate, and there under the sand. */
export const CHAIN: number[][] = [[31, 130], [37, 127.5], [42, 121], [41, 113], [39.4, 105], [40.6, 97], [39.2, 89], [42, 83.2], [48, 82], [55, 81.6], [64, 81.4], [73, 80.8], [79.4, 77.6], [80.6, 70], [79, 61], [77.4, 53], [73.6, 45], [67.6, 38.4], [60, 35.4], [53.6, 34.6]];

/** A SHIP'S RIBS, a pair every two and a half tiles, one walks between them: along y. Each two timbers side by side, bolted, their heads broken; to them still hold some of her planks, low down more than
 *  high up; her keelson under the sand up her middle; her stem at the far end. The side toward the eye is broken off lower, so that one sees in. */
function ribs(cx: number, cy: number, long: number, wide: number, high: number): void {
  const G = 2.45, n0 = Math.floor(long / G), B = (y: number): number => wide * Math.sqrt(mx(0.05, 1 - (ab(y - cy) / (long * 1.12)) ** 2.4));
  const out = (y: number, h: number): number => { const t = mx(0, h) / high; return B(y) * mn(1, (0.3 + t * 1.7) ** 0.5) * (1 - 0.42 * mx(0, t - 0.5)); };
  for (let n = -n0; n <= n0; n++) for (const q of [-1, 1]) {
    const y0 = cy + n * G, W = B(y0), k = h2(n, q, 812), top = high * (q > 0 ? 0.3 + 0.3 * k : h2(n, q, 811) < 0.2 ? 0.5 : 0.78 + 0.3 * k), lean = (h2(n, q, 813) - 0.5) * 0.5, two = top * (0.5 + 0.3 * h2(n, q, 818));
    A_add((x, y, z) => {
      const t = mx(0, z) / high, e = (x - cx) * q - out(y0, z), v = y - y0 - lean * t, w = 0.025 * sin(z * 3.1 + n);
      const one = mx(ab(e) - 0.25 + 0.05 * t, ab(v + 0.1 + w) - 0.13 + 0.03 * t, z - top - e * 1.3 - 0.16 * sin(v * 11 + n)), other = mx(ab(e - 0.02) - 0.2, ab(v - 0.15 - w) - 0.115, z - two + e * 1.1 - 0.1 * sin(v * 13));
      return mx(mn(one, other), -z - 0.3) * 0.58;
    }, TIMBER, [cx + (q < 0 ? -W - 0.6 : 0), y0 - 0.85, -0.3, cx + (q < 0 ? 0 : W + 0.6), y0 + 0.85, mn(high * 1.25, top + 0.6)], (x, y, z) => {
      const v = y - y0 - (lean * mx(0, z)) / high, on = v > 0.03 && z < two, e = (x - cx) * q - out(y0, z);
      S.v = grain(z, y * 2 + (on ? 3 : 0), (n & 3) + (on ? 4 : 0)) + (k - 0.5) * 0.6 + (on ? -0.1 : 0.45) + (ab(v - 0.03) < 0.025 && z < two ? -1.6 : 0);
      if (z > (on ? two : top) - 0.22) { S.m = PLANK; S.v = 0.9 + 0.8 * h2(Math.floor(v * 9), n, 819); } // (broken wood is pale)
      for (const b of [1.1, 2.3, 3.6]) { const r = hy(v + 0.08, z - b); if (r < 0.055) { S.m = IRON; S.v = 0.5; } else if (ab(v + 0.08) < 0.03 && z < b && z > b - 0.45) { S.m = PAINT; S.v = -0.6; } }
      const wet = 0.55 + 0.75 * noise(y * 3, x * 2 + n, 815); void e;
      if (z < wet) { if (noise(x * 9 + y * 9, z * 5, 816) > 0.34) { S.m = WEED; S.v = (noise(x * 14 + y * 14, z * 4, 817) - 0.5) * 2.4 - 0.5; } else { S.m = h2(Math.floor((x + y) * 11), Math.floor(z * 11), 820) > 0.5 ? SHELL : TIMBER; S.v = -0.6; } }
    });
    if (n === n0) continue;
    // (her planks, from this rib to the next: whole ones, and ends of them)
    for (let r = 0; r < (q < 0 ? 9 : 3); r++) {
      const w = h2(n, r + (q > 0 ? 40 : 0), 821), keep = q < 0 ? (r < 2 ? 0.86 : r < 4 ? 0.5 : r < 6 ? 0.3 : 0.2) : r < 1 ? 0.7 : 0.26;
      if (w > keep) continue;
      const h = 0.24 + r * 0.44, whole = h2(n, r, 822) < 0.5, from = y0 - 0.2, till = y0 + (whole ? G + 0.25 : 0.6 + 1.3 * h2(n, r, 823)), drop = whole ? 0 : 0.12 + 0.3 * h2(n, r, 824), X = cx + q * out(y0 + 1.2, h);
      A_add((x, y, z) => { const u = (y - from) / (till - from), hh = z - h + drop * u; return mx(ab((x - cx) * q - out(y, h) - 0.29) - 0.05, ab(hh) - 0.19, from - y, y - till + (whole ? 0 : 0.35 * ab(sin(hh * 15 + n))), -z - 0.1) * 0.62; }, PLANK, [X - 1.3, from - 0.05, -0.1, X + 1.3, till + 0.05, h + 0.3], (x, y, z) => {
        const f = z - h + (drop * (y - from)) / (till - from); void x;
        S.v = grain(y, z, (r + n) & 7) + (w - 0.3) + (f < -0.14 ? -1.2 : 0.15); if (r === 5) { S.m = PAINT; S.v = noise(y * 3, z * 6, 825) > 0.5 ? -1.3 : 1; }
        if (z < 0.35 + 0.5 * noise(y * 2.2, 3, 826)) { S.m = WEED; S.v = (noise(y * 9, z * 5, 827) - 0.5) * 2.2; }
      });
    }
  }
  // (her keelson, worn down to the sand, the step of a mast in it)
  A_low((x, y, z) => mn(mx(ab(x - cx + 0.9) - 0.2, ab(y - cy) - long + 0.6, z - 0.1 - 0.05 * sin(y * 0.8), -z - 0.2), mx(ab(x - cx + 0.9) - 0.42, ab(y - cy + 3) - 0.6, z - 0.2, -mx(ab(x - cx + 0.9) - 0.2, ab(y - cy + 3) - 0.3))) * 0.8, TIMBER, [cx - 1.5, cy - long, -0.2, cx - 0.3, cy + long, 0.3], (x, y) => { S.v = grain(y, x, 2) - 0.2; if (noise(x * 4, y * 1.4, 828) > 0.6) S.m = WEED; });
  // HER STEM, at the far end: one great bent timber with the irons of her bowsprit on it, taller than all
  const sy = cy - long - 0.6;
  A_add((x, y, z) => { const t = z / 7, back = 1.9 * t * t - 0.5; return mn(mx(ab(x - cx) - 0.24 + 0.05 * t, ab(y - sy + back) - 0.46 + 0.16 * t, z - 6.7 - (y - sy) * 0.4, -z - 0.3), mx(ab(x - cx) - 0.16, ab(y - sy - 0.75 + back * 0.6) - 0.4, z - 3.1 - 0.6 * (y - sy), -z - 0.3)) * 0.7; }, TIMBER, [cx - 0.5, sy - 2.4, -0.3, cx + 0.5, sy + 1.6, 7.2], (x, y, z) => {
    S.v = grain(z, y * 1.4, 5) + 0.35; for (const b of [4.1, 4.9]) if (ab(z - b) < 0.09) { S.m = IRON; S.v = 0.6; } if (z > 1.2 && z < 3.4 && ab(z * 2 - Math.floor(z * 2) - 0.5) < 0.1 && ab(y - sy + 0.3) < 0.2) { S.m = PAINT; S.v = 1.2; } // (feet and marks of her draught)
    if (z < 0.9 + 0.7 * noise(y * 3, 4, 829)) { S.m = noise(y * 9, z * 5, 830) > 0.4 ? WEED : SHELL; S.v = (noise(y * 12, z * 6, 831) - 0.5) * 2; }
  });
}
/** A SHIP'S BOAT turned over on the sand: lapped strakes, a keel that runs up into her stem, a band of old paint, a hole stove in her; propped up on one side, dark under it. */
function boat(cx: number, cy: number, yaw: number, L: number): void {
  const c = frame(cx, cy, -0.1, yaw, 0.16), W = L * 0.38, H = L * 0.36, r = L + 0.5;
  const at = (s: number, u: number, h: number): [number, number] => { const k = ab(s) / L, b = W * mx(0.02, 1 - k ** 2.6) ** 0.72, t = H * (1 - 0.34 * k ** 4), a = Math.atan2(mx(0, h) / t, ab(u) / b); return [(hy(ab(u) / b, mx(0, h) / t) - 1) * mn(b, t) * 0.9, (a / 1.5708) * 6]; };
  const hole = (s: number, u: number, h: number): number => hy((s + 0.3 * L) * 1.1, (h - 0.55 * H) * 1.5) - 0.36 - 0.12 * sin(Math.atan2(h - 0.55 * H, s + 0.3 * L) * 5) + (u < 0 ? 9 : 0);
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z), [e, n] = at(s, u, h); return mx(ab(e + 0.05 - 0.045 * (1 - (n - Math.floor(n)))) - 0.05, ab(s) - L, -h, -hole(s, u, h)) * 0.55; }, PLANK, [cx - r, cy - r, -0.2, cx + r, cy + r, H + 0.6], (x, y, z) => {
    const [s, u, h] = c(x, y, z), [, q] = at(s, u, h), n = Math.floor(q), f = q - n;
    S.v = (h2(n, Math.floor(s / 1.4 + n * 0.4), 851) - 0.5) + (f < 0.14 ? -1.9 : f > 0.8 ? 0.7 : 0) + grain(s, h, n & 7);
    if (n === 1) { S.m = PAINT; S.v += noise(s * 3.4, h * 6, 852) > 0.52 ? -1.4 : 0.9; } else if (h < 0.24 + 0.2 * noise(s * 2, 2, 853)) { S.m = WEED; S.v = (noise(s * 9, h * 5, 854) - 0.5) * 2; }
    if (hole(s, u, h) < 0.07) { S.m = TIMBER; S.v = 1.4; }
  });
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z), k = ab(s) / L; return mn(mx(ab(u) - 0.07, ab(h - H * (1 - 0.34 * k ** 4) - 0.04) - 0.09, ab(s) - L * 0.93), mx(ab(at(s, u, 0.06)[0]) - 0.09, ab(h - 0.07) - 0.07, ab(s) - L), mx(ab(u) - 0.09, ab(ab(s) - L + 0.02) - 0.1, h - H * 0.72, -h)) * 0.6; }, TIMBER, [cx - r, cy - r, -0.2, cx + r, cy + r, H + 0.6], (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(s, h, 3) + 0.6; });
}
/** Planks and stumps the tide has thrown about: [x, y, turned, long]. */
const FLOTSAM: number[][] = [[35.2, 121.2, 0.5, 1.1], [39.6, 119.3, 2.2, 0.8], [47.8, 123.6, 1.1, 1.0], [36.4, 129.7, -0.4, 0.7], [49.2, 129.2, 0.2, 0.9], [41.6, 112.6, 0.9, 0.9], [43.3, 108.8, 2.5, 0.7], [37.6, 103.4, 0.3, 1.0], [43.6, 98.4, 1.9, 0.8], [36.2, 90.6, 0.8, 0.9], [44.4, 87.6, 2.7, 1.1], [38.4, 80.4, 0.1, 0.8], [51.4, 79.4, 1.2, 0.8]];
function flotsam(): void {
  for (const [x0, y0, yaw, L] of FLOTSAM) { const c = frame(x0, y0, 0.02, yaw, 0.12, 0.05), k = h2(Math.floor(x0 * 9), Math.floor(y0 * 9), 861); A_add((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - L + 0.16 * ab(sin(u * 15)), ab(u) - 0.15, ab(h) - 0.05) * 0.8; }, k < 0.5 ? PLANK : TIMBER, [x0 - L - 0.1, y0 - L - 0.1, -0.1, x0 + L + 0.1, y0 + L + 0.1, 0.35], (x, y, z) => { const [s, u] = c(x, y, z); S.v = grain(s, u, Math.floor(k * 7)) + 0.2 + (ab(ab(s) - L + 0.24) < 0.03 && ab(ab(u) - 0.07) < 0.03 ? -2 : 0); }); }
}
const A_add = (f: (x: number, y: number, z: number) => number, m: number, box: number[], paint?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => void): void => { A.add({ f, m, box, stand: true, d: (box[0] + box[1] + box[3] + box[4]) / 2, paint }); };
/** (what lies so low in the sand that one steps over it: part of the ground, nobody is ever behind it) */
const A_low: typeof A_add = (f, m, box, paint) => { A.add({ f, m, box, stand: false, paint }); };
/** A BOAT TURNED OVER, a wreckers' hut: its keel in the air, a hole sawn in its side for a door, a lamp behind it. */
function hut(cx: number, cy: number, yaw: number, long: number): void {
  const c = frame(cx, cy, 0, yaw), W = long * 0.42, H = long * 0.36, r = long + 0.4;
  const hull = (s: number, u: number, h: number): number => (hy(s / long, u / W, mx(0, h) / H) - 1) * H;
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z), door = mx(ab(s - 0.2 * long) - 0.42, h - 1.0, -u), e = hull(s, u, h); return mn(mx(ab(e + 0.05) - 0.07, -door, -h - 0.1), mx(ab(u) - 0.09, ab(hull(s, 0, h) - 0.08) - 0.12, -h, -h + H * 0.4)) * 0.6; }, PLANK, [cx - r, cy - r, -0.1, cx + r, cy + r, H + 0.4], (x, y, z) => {
    const [s, u, h] = c(x, y, z), n = Math.floor(Math.atan2(h / H, ab(u) / W) * 7), f = Math.atan2(h / H, ab(u) / W) * 7 - n; S.v = (h2(n, Math.floor(s / 1.2 + n * 0.4), 821) - 0.5) * 1.3 + (f < 0.16 ? -1.3 : 0.1) + grain(s, h, n & 7); if (h > H * 0.93) S.m = TIMBER; else if (h < 0.3 && noise(s * 4, h * 5 + u, 822) > 0.55) S.m = WEED;
  });
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s - 0.2 * long) - 0.5, ab(u - W * 0.55) - 0.05, h - 1.05, -h) * 0.8; }, LAMP, [cx - r, cy - r, 0, cx + r, cy + r, 1.1], () => { S.v = 0.4; });
}
/** THE CHAIN, link by link, one flat, one on its edge, each half in the sand; the last one broken open. */
function thread(): void {
  const P: [number, number, number][] = [];
  for (let i = 0; i + 1 < CHAIN.length; i++) { const [a, b] = CHAIN[i], [c, d] = CHAIN[i + 1], l = hy(c - a, d - b); for (let k = 0; k < l; k += 0.1) P.push([a + ((c - a) * k) / l + 0.35 * sin((i * 9 + k) * 0.7), b + ((d - b) * k) / l + 0.35 * cos((i * 9 + k) * 0.55), 0]); }
  let from = 0, n = 0;
  for (let i = 1; i < P.length; i++) if (hy(P[i][0] - P[from][0], P[i][1] - P[from][1]) > 1.02) {
    const [a, b] = P[from], [c, d] = P[i], yaw = Math.atan2(d - b, c - a), x0 = (a + c) / 2, y0 = (b + d) / 2, up = n % 2 === 1, deep = 0.02 + 0.22 * noise(x0 * 0.35, y0 * 0.35, 831), Q = frame(x0, y0, up ? 0.12 - deep : 0.08 - deep * 0.5, yaw);
    A_low((x, y, z) => { const [s, u, h] = Q(x, y, z), k = up ? h : u, o = up ? u : h; return (hy(hy(mx(ab(s) - 0.36, 0), k) - 0.3, o) - 0.125) * 0.85; }, IRON, [x0 - 0.9, y0 - 0.9, -0.4, x0 + 0.9, y0 + 0.9, 0.62], (x, y, z) => { S.v = 0.5 + (noise(x * 6, y * 6 + z * 4, 832) - 0.5) * 1.6; });
    from = i; n++;
  }
}
/** The wreckers' fires in D, and one in the hold's torn mouth: [x, y]. */
export const FIRES_D: [number, number][] = [[71, 34], [85.4, 40.6], [70, 50.6], [82.2, 54.4], [77.6, 43.6], [51.2, 84.6]];
/** What stands along the way, room by room; the hall is ship_shore.ts's own. */
export function layWay(): void {
  const { wreck, keel, mast, bones, heap, cask, gun, rock, tangle, boot, bottle, ram } = PIECES;
  thread();
  // A: the landing. A ship's boat hauled up, the wheel he came by a ring of stones, low bones about
  POOLS.splice(0, 9, [39.6, 121.6, 4.6, 2.3, 2.5], [48.4, 125.6, 2.6, 1.3, 2.2], [40.6, 109.6, 1.9, 1.0, 1.4], [40.2, 98.6, 5.4, 2.7, 1.62], [41, 86.6, 4.4, 3.0, 1.5], [50.6, 84.4, 2.0, 1.1, 0.3], [79, 66, 3.0, 1.6, 1.3], [76.8, 40.4, 3.2, 2.2, 0.4]); flotsam();
  elsewhere(1.2, 80.6, () => mast()); elsewhere(3.2, 82.2, () => keel());
  boat(48.2, 118.8, 2.5, 2.9); bones(50.5, 131.5, 0.4, 3.6, 1.5, 2.2, 5); rock(30.4, 121.5, 0.9, 0.8, 5); rock(29.6, 133.5, 1.2, 0.95, 6); tangle(36.4, 133.2); cask(46.8, 132.6, 0.4, 0.36, true, 5); cask(45.7, 133.3, 1.6, 0.34, false, 6);
  for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.3; rock(43.4 + 2 * cos(a), 127.6 + 2 * sin(a), 0.34, 0.5, 20 + i); }
  boot(38.2, 118.8); heap(51, 125, 2.4, 1.2, 0.5, 0.6);
  // B: her ribs
  ribs(40, 91, 14.6, 7.6, 5.6); heap(47.7, 96, 1.4, 6, 0.4, 0); heap(32.3, 84, 1.2, 4, 0.35, 0.1); tangle(45.2, 101.6); cask(34.2, 98.2, 0.9, 0.36, true, 7); cask(35.1, 99.1, 2.1, 0.34, false, 8, 0.3); gun(46.2, 79.4, 2.2); bottle(37.2, 86);
  // (the sandbank off it, that the tide takes back)
  heap(22.2, 91.5, 3.4, 2.4, 0.3, 0.9); heap(25.3, 93.6, 2.4, 1.6, 0.22, 0.5); rock(19.4, 88.6, 0.7, 0.6, 9); chest(22, 91.4);
  // C: the ship one goes through; what she carried lies beside her
  elsewhere(30.6, 56.6, wreck); cask(57, 88.6, 0.3, 0.36, true, 10); cask(58.3, 88.9, 1.5, 0.36, true, 11); cask(60, 89.4, 0.2, 0.34, false, 12, 0.2); tangle(66.5, 89.8); gun(71.5, 88.7, 3.6); chest(66.2, 72.4);
  // D: the wreckers' fires. Their boats are their houses; between them what they have sorted
  hut(87.6, 36.6, 2.36, 3.1); hut(88.4, 44.6, 2.75, 2.5); hut(82.4, 33.4, 1.9, 2.4); heap(70.2, 55.4, 3.4, 1.4, 0.5, 0.1); bones(86.6, 53.6, 1.2, 4.2, 1.7, 2.6, 6);
  FIRES_D.forEach(([x, y], k) => { for (const o of basket([x, y, 0], k & 1)) A.add(o); A.lamp(x, y, 1.95, 5.6, 1.1, { fall: 2.6, dark: true }); });
  FIRES.forEach(([x, y], k) => { for (const o of basket([x, y, 0], k & 1)) A.add(o); });
  // (racks of spars and planks, sorted by length)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 73.6 + r * 4.1, y = 48.8 + i * 0.36 + r * 0.7; A_add((X, Y, Z) => capsule(X, Y, Z, [x - 1.5 + 0.2 * h2(i, r, 841), y, 0.16 + 0.1 * (i & 1)], [x + 1.4 + 0.4 * h2(i, r, 842), y + 0.1, 0.18 + 0.1 * (i & 1)], 0.15, 0.11), r === 1 ? PLANK : TIMBER, [x - 2, y - 0.4, 0, x + 2.2, y + 0.5, 0.6], (X, Y, Z) => { S.v = grain(X, Y * 3 + Z, i) + 0.5; }); }
  for (let i = 0; i < 7; i++) cask(73.2 + (i % 4) * 0.95, 33.1 + Math.floor(i / 4) * 0.9, 1.57, 0.36, i > 3, 30 + i); for (let i = 0; i < 4; i++) gun(67.4, 41.4 + i * 1.1, 0.1);
  chest(84.4, 37.4); chest(78.4, 34.2);
  elsewhere(22.5, 34.5, () => ram()); void SAND;
}
/** A seaman's chest, iron at its corners. */
function chest(cx: number, cy: number): void {
  const c = frame(cx, cy, 0, 0.25);
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - 0.52, ab(u) - 0.34, h - 0.5 - 0.16 * mx(0, 1 - (u / 0.34) ** 2), -h) * 0.8; }, PLANK, [cx - 0.8, cy - 0.8, -0.05, cx + 0.8, cy + 0.8, 0.75], (x, y, z) => { const [s, u, h] = c(x, y, z); if (ab(ab(s) - 0.42) < 0.07 || ab(h - 0.46) < 0.04 || (ab(s) < 0.1 && h > 0.3)) { S.m = ab(s) < 0.1 ? LAMP : IRON; S.v = 0.6; } else S.v = grain(s, h + u, 2) + 0.4; });
}

// --- as a level of the game ---
/** (rocks in the surf by the first two rooms: the water breaks about them) */
const SURF: number[][] = [[30.4, 121.5, 0.9], [29.6, 133.5, 1.2], [19.4, 88.6, 0.7]];
export const SIZE = { w: 116, h: 150 };
/** What stands in a hero's way at a place: looked for between his shins and his head. */
export function stands(x: number, y: number): boolean {
  // (the chain is stepped over: nothing that is not as high as his knee)
  for (const o of A.objsNow()) if (o.stand && o.z1 > 0.65 && x > o.x0 - 0.1 && x < o.x1 + 0.1 && y > o.y0 - 0.1 && y < o.y1 + 0.1) for (const z of [0.5, 0.8, 1.2]) if (o.f(x, y, z) < 0.1) return true;
  return false;
}
/** The whole way with his hall at its end, for the baker. */
export function layMooring(L: Layout, bare = true): ReturnType<typeof layShore> {
  const near = (x: number, y: number): boolean => { const i = Math.floor(x), j = Math.floor(y); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (L.walk[(j + b) * L.w + i + a]) return true; return false; };
  return layShore('mooring', L, layWay, { seen: { x: 16, y: 12, w: SIZE.w - 22, h: SIZE.h - 14 }, rows: SIZE.h, rocks: SURF, only: near, bare, fires: FIRES_D });
}
export { inland };
