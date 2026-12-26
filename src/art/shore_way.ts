// THE WAY TO THE LAST MOORING, a first laying of it for its plan (docs/audit/2026-12-25/chained-shore/way/): four rooms along the beach to the Chained One's hall, in the shore's own
// engine and colours. tools/shore_map.ts makes its map of it (`mooring`), tools/godot_solid.ts bakes it, tools/shore_way_map.ts paints it small.
//   A THE LANDING, where he comes in; B THE RIB WALK, up the middle of a ship's bones; C THE HOLD, in at her torn side and out at her stern; D THE WRECKERS' FIRES; then his ring.
//   ONE THREAD: a mooring chain, its links as long as the hero is high, half in the sand, runs from the first room to the last.
import * as A from './solid/world';
import type { Layout } from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { FIRES, IRON, PAINT, PIECES, PLANK, POOLS, SHELL, TIMBER, UNDERFOOT, WEED, elsewhere, frame, grain, inland, layShore, taken, wetAt, LAMP, ROCK, SAND, ROPE, WET } from './ship_shore';
import { HOLD, LAMP_AT, LANES, anchor, bollards, hold, house, link, onDeck, pyre, rack, rooms, type Mover } from './shore_rooms';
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
export const WAYS: number[][][] = [[[46, 82.2], [54, 81.2]], [[76, 81.5], [79.6, 80], [80.4, 70], [79.2, 57]], [[66, 36], [52, 34.5]]];
/** Where the chain lies: from the water of the first room, up the middle of all, to his gate, and there under the sand. */
export const CHAIN: number[][] = [[31, 130], [37, 127.5], [42, 121], [41, 113], [39.4, 105], [40.6, 97], [39.2, 89], [42, 83.2], [48, 82], [55, 81.7], [64, 82.2], [72, 81.4], [77.2, 81.5], [80, 78.4], [80.8, 70], [79, 61], [77.4, 53], [73.6, 45], [67.6, 38.4], [60, 35.4], [53.6, 34.6]];

/** A SHIP'S RIBS, a pair every two and a half tiles, one walks between them: along y. Each two timbers side by side, bolted, their heads broken; to them still hold some of her planks, low down more than
 *  high up; her keelson under the sand up her middle; her stem at the far end. The side toward the eye is broken off lower, so that one sees in. */
function ribs(cx: number, cy: number, long: number, wide: number, high: number): void {
  const G = 2.45, n0 = Math.floor(long / G), B = (y: number): number => wide * Math.sqrt(mx(0.05, 1 - (ab(y - cy) / (long * 1.12)) ** 2.4));
  const out = (y: number, h: number): number => { const t = mx(0, h) / high; return B(y) * mn(1, (0.3 + t * 1.7) ** 0.5) * (1 - 0.42 * mx(0, t - 0.5)); };
  for (let n = -n0; n <= n0; n++) for (const q of [-1, 1]) {
    if (q > 0 && n === -4) continue; // (stove in here: the way out of her)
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
    if (n === n0 || (q > 0 && n === -5)) continue;
    // (her planks, from this rib to the next: whole ones, and ends of them)
    for (let r = 0; r < (q < 0 ? 9 : 3); r++) {
      const w = h2(n, r + (q > 0 ? 40 : 0), 821), keep = q < 0 ? (r < 2 ? 0.86 : r < 4 ? 0.5 : r < 6 ? 0.3 : 0.2) : r < 2 ? 1 : 0.26;
      if (w > keep) continue;
      const h = 0.24 + r * 0.44, whole = (q > 0 && r < 2) || h2(n, r, 822) < 0.5, from = y0 - 0.2, till = y0 + (whole ? G + 0.25 : 0.6 + 1.3 * h2(n, r, 823)), drop = whole ? 0 : 0.12 + 0.3 * h2(n, r, 824), X = cx + q * out(y0 + 1.2, h);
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
/** Planks and stumps the tide has thrown about: [x, y, turned, long]. */
const FLOTSAM: number[][] = [[35.2, 121.2, 0.5, 1.1], [39.6, 119.3, 2.2, 0.8], [47.8, 123.6, 1.1, 1.0], [36.4, 129.7, -0.4, 0.7], [49.2, 129.2, 0.2, 0.9], [41.6, 112.6, 0.9, 0.9], [43.3, 108.8, 2.5, 0.7], [37.6, 103.4, 0.3, 1.0], [43.6, 98.4, 1.9, 0.8], [36.2, 90.6, 0.8, 0.9], [44.4, 87.6, 2.7, 1.1], [38.4, 80.4, 0.1, 0.8], [51.4, 79.4, 1.2, 0.8], [71.2, 47.6, 0.7, 1.1], [76.2, 49.8, 2.3, 0.9], [82.6, 45.6, 1.1, 1.2], [80.4, 37.6, 0.3, 1.0], [87.6, 52.6, 2.0, 0.8], [72.4, 36.8, 1.6, 0.7]];
function flotsam(): void {
  for (const [x0, y0, yaw, L] of FLOTSAM) { const c = frame(x0, y0, 0.02, yaw, 0.12, 0.05), k = h2(Math.floor(x0 * 9), Math.floor(y0 * 9), 861); A_add((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - L + 0.16 * ab(sin(u * 15)), ab(u) - 0.15, ab(h) - 0.05) * 0.8; }, k < 0.5 ? PLANK : TIMBER, [x0 - L - 0.1, y0 - L - 0.1, -0.1, x0 + L + 0.1, y0 + L + 0.1, 0.35], (x, y, z) => { const [s, u] = c(x, y, z); S.v = grain(s, u, Math.floor(k * 7)) + 0.2 + (ab(ab(s) - L + 0.24) < 0.03 && ab(ab(u) - 0.07) < 0.03 ? -2 : 0); }); }
}
const A_add = (f: (x: number, y: number, z: number) => number, m: number, box: number[], paint?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => void): void => { A.add({ f, m, box, stand: true, d: (box[0] + box[1] + box[3] + box[4]) / 2, paint }); };
/** (what lies so low in the sand that one steps over it: part of the ground, nobody is ever behind it) */
const A_low: typeof A_add = (f, m, box, paint) => { A.add({ f, m, box, stand: false, paint }); };
/** THE CHAIN, link by link, one flat, one on its edge, each half in the sand; the last one broken open: where each lies, and the line of it. */
type Link = { x: number; y: number; z: number; yaw: number; up: boolean; pitch: number; wet: boolean };
const LINKS: Link[] = [], LINE = new Map<number, [number, number][]>();
/** (where it goes under: the sand heaped over it there) */
const UNDER: number[][] = [];
function thread(): void {
  const P: [number, number][] = [];
  LINKS.length = 0; UNDER.length = 0; LINE.clear();
  for (let i = 0; i + 1 < CHAIN.length; i++) { const [a, b] = CHAIN[i], [c, d] = CHAIN[i + 1], l = hy(c - a, d - b); for (let k = 0; k < l; k += 0.1) P.push([a + ((c - a) * k) / l + 0.35 * sin((i * 9 + k) * 0.7), b + ((d - b) * k) / l + 0.35 * cos((i * 9 + k) * 0.55)]); }
  let from = 0, n = 0;
  for (let i = 1; i < P.length; i++) if (hy(P[i][0] - P[from][0], P[i][1] - P[from][1]) > 1.02) {
    const [a, b] = P[from], [c, d] = P[i], x = (a + c) / 2, y = (b + d) / 2, up = n % 2 === 1, on = onDeck(x, y) > 0, deep = on ? 0 : 0.02 + 0.22 * noise(x * 0.35, y * 0.35, 831);
    const yaw = Math.atan2(d - b, c - a), wet = !on && wetAt(x, y) > 0;
    // (every few links it goes under the sand for three, one of them showing its back in every second heap)
    const at = n % 13, sunk = !on && !wet && n > 4 && at >= 8 && at <= 10 && hy(x - 53, y - 34.6) > 5 && (x < 49 || x > 79 || y < 50);
    from = i; n++;
    if (sunk && at === 9) UNDER.push([x + 0.12, y - 0.2, yaw, 0.25 + 0.06 * h2(n, 3, 844)]);
    if (sunk && !(at === 9 && n % 2 === 0)) continue;
    const down = !on && (at === 7 || at === 11) ? 0.13 : 0;
    LINKS.push({ x, y, z: sunk ? 0.2 : on ? (up ? 0.3 : 0.13) : (up ? 0.14 - deep : 0.09 - deep * 0.5) - down, yaw, up: sunk ? true : up, pitch: down ? (at === 7 ? -0.22 : 0.22) : 0, wet });
  }
  for (const p of P) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (Math.floor(p[1]) + b) * 1000 + Math.floor(p[0]) + a; if (!LINE.has(k)) LINE.set(k, []); LINE.get(k)!.push(p); }
  UNDERFOOT.groove = (x, y) => { let d = 9; for (const [a, b] of LINE.get(Math.floor(y) * 1000 + Math.floor(x)) ?? []) d = mn(d, (x - a) ** 2 + (y - b) ** 2); return d < 9 ? Math.sqrt(d) : 9; };
}
const chainMovers = (): Mover[] => LINKS.map((l, i) => ({ kind: 'link', i, x: l.x, y: l.y, steps: [taken(() => link(l.x, l.y, l.z, l.yaw, l.up, l.pitch, l.wet))] }));
/** A BREAKWATER: tarred posts driven into the sand, a board here and there between them: where one goes no further. [x, y] by [x, y]. */
const GROYNES: number[][][] = [
  [[53, 116.4], [44.6, 115.2], [45.6, 110.6], [48.4, 105.6]], [[54, 134.6], [53.6, 128]], [[29.6, 136.2], [34, 136.4]],
  [[29.4, 75.2], [34.4, 74.8], [38.6, 74.6]], [[41.6, 74.8], [46.4, 76.6], [48, 78.6]], [[48.4, 85.4], [53.4, 86.4]], [[48.6, 78.8], [53.6, 76.4]],
  [[77, 84.6], [81.6, 83], [83, 78], [83.2, 66], [82, 57.6]], [[77, 79.2], [77.8, 73], [77.4, 64], [76.4, 57.6]], [[76.2, 57.8], [65.4, 57.6], [65, 51]], [[82.2, 57.8], [90.6, 57.6], [91, 48]],
  [[65.4, 38.6], [58.4, 37.8], [54.2, 37.6]], [[66, 32.4], [60.4, 32.2], [54, 31.6]],
];
function groynes(): void {
  GROYNES.forEach((L, g) => { for (let i = 0; i + 1 < L.length; i++) {
    const [a, b] = L[i], [c, d] = L[i + 1], l = hy(c - a, d - b), n = Math.max(1, Math.round(l / 0.92)), ux = (c - a) / l, uy = (d - b) / l;
    for (let k = 0; k < n; k++) {
      const q = h2(k + i * 40, g, 871), x0 = a + ((c - a) * k) / n + (q - 0.5) * 0.12, y0 = b + ((d - b) * k) / n + (h2(k + i * 40, g, 872) - 0.5) * 0.12, high = q < 0.1 ? 0.55 : 0.8 + 0.75 * h2(k + i * 40, g, 873), lx = (h2(k, g + i, 874) - 0.5) * 0.16, ly = (h2(k, g + i, 875) - 0.5) * 0.16, r = 0.15 + 0.04 * h2(k, g + i, 876);
      A_add((x, y, z) => mx(hy(x - x0 - lx * z, y - y0 - ly * z) - r + 0.015 * z, z - high - 0.3 * (x - x0) - 0.04 * sin(y * 40), -z - 0.2) * 0.9, TIMBER, [x0 - 0.36, y0 - 0.36, -0.2, x0 + 0.36, y0 + 0.36, high + 0.15], (x, y, z) => {
        S.v = grain(z, (x + y) * 1.4, k & 7) - 0.1 + (z > high - 0.1 ? 1.4 : 0); if (z < 0.3 + 0.4 * noise(x * 5 + k, y * 5, 877)) { S.m = noise(x * 9 + y * 9, z * 5, 878) > 0.36 ? WEED : SHELL; S.v = (noise(x * 14 + y * 14, z * 5, 879) - 0.5) * 2.2 - 0.3; } else if (q > 0.86 && ab(z - high + 0.3) < 0.09) { S.m = IRON; S.v = 0.5; }
      });
      if (k + 1 < n && h2(k + i * 40, g, 880) < 0.5) { const z0 = 0.22 + 0.36 * h2(k, g + i, 881), t = (h2(k, g + i, 882) - 0.5) * 0.3, x1 = x0 + ux * 0.46 + uy * 0.18, y1 = y0 + uy * 0.46 - ux * 0.18; A_add((x, y, z) => { const s0 = (x - x1) * ux + (y - y1) * uy, u = -(x - x1) * uy + (y - y1) * ux; return mx(ab(s0) - 0.62, ab(u) - 0.045, ab(z - z0 - t * s0) - 0.15, -z - 0.1) * 0.85; }, PLANK, [x1 - 0.75, y1 - 0.75, -0.1, x1 + 0.75, y1 + 0.75, 1], (x, y, z) => { S.v = (h2(k, g, 883) - 0.5) * 1.2 + grain(x + y, z, k & 7); if (z < 0.22) { S.m = WEED; S.v = -0.4; } }); }
    }
  } });
}
// --- each room its own ground ---
/** (how far into a room a place is, its edge torn: over 0 in it) */
const into = (x: number, y: number, r: number[]): number => mn(x - r[0], r[2] - x, y - r[1], r[3] - y) + 1.6 * (noise(x * 0.7 + 3, y * 0.7, 851) - 0.5) + 0.7 * (noise(x * 2.3, y * 2.3, 852) - 0.5);
const GA = [27, 108, 54, 139], GB = [30, 74, 50, 107.5], GL = [77.2, 57, 83.4, 86], GD = [64.6, 28.5, 93, 58];
/** (fish they have eaten, where they sat: [x, y, which way]) */
const FISH = [[75.4, 41.6, 1], [76.2, 40.9, 0], [80.9, 45.3, 1], [81.7, 44.4, 0], [85.4, 38.9, 0], [86.1, 46.6, 1], [85.2, 47.3, 0], [70.1, 50.6, 1], [82.9, 53.7, 0], [71.6, 33.4, 1], [79.3, 40.2, 1]];
/** Black with soot and ash: 0 none, 1 where the fires have burnt longest. */
const sooty = (x: number, y: number): number => { if (into(x, y, GD) < 0) return 0; let d = (hy(x - 78, y - 43.4) - 1.2) / 5.4; for (const [a, b] of FIRES_D) d = mn(d, (hy(x - a, y - b) - 0.3) / 1.9); return mx(0, 1 - d + 0.7 * (noise(x * 0.8, y * 0.8, 853) - 0.5) + 0.3 * (noise(x * 2.6, y * 2.6, 854) - 0.5)); };
const ownTone = (x: number, y: number): number => (into(x, y, GD) > 0 ? -0.95 : into(x, y, GL) > 0 ? -0.6 : into(x, y, GB) > 0 ? -0.3 : into(x, y, GA) > 0 ? 0.1 : 0);
const ownWet = (x: number, y: number): number => (into(x, y, GA) > 0 ? 0.23 + 0.18 * mx(0, 1 - inland(x, y) / 16) : into(x, y, GB) > 0 ? 0.03 : into(x, y, GD) > 0 || into(x, y, GL) > 0 ? -0.3 : 0);
function layPools(): void {
  POOLS.splice(0, POOLS.length, [39.6, 121.6, 4.6, 2.3, 2.5], [48.4, 125.6, 2.6, 1.3, 2.2], [40.6, 109.6, 1.9, 1.0, 1.4], [40.2, 98.6, 5.4, 2.7, 1.62], [41, 86.6, 4.4, 3.0, 1.5], [50.6, 84.4, 2.0, 1.1, 0.3], [79, 66, 3.0, 1.6, 1.3], [73.4, 40.6, 2.9, 1.8, 0.4], [81.6, 48.6, 2.6, 1.3, 1.2],
    [38.6, 127.3, 2.9, 1.5, 1.8], [35.2, 95.4, 1.3, 0.8, 1.2], [34.9, 88.2, 1.7, 0.8, 1.7], [44.8, 93.4, 0.9, 0.6, 0.4], [36.4, 101.4, 1.1, 0.7, 2.2], [44.6, 81.6, 1.2, 0.7, 0.9]);
}
/** A small thing seldom: the dot from its middle, in a net of cells `w` by `h` dots, where `share` of them hold one; or null. */
function spot(x: number, y: number, w: number, h: number, share: number, seed: number): [number, number, number, number] | null {
  const X = Math.floor((x - y) * 32), Y = Math.floor((x + y) * 16), i = Math.floor(X / w), j = Math.floor(Y / h), k = h2(i, j, seed);
  return k > share ? null : [X - i * w - Math.floor(w * (0.3 + 0.4 * h2(i, j, seed + 1))), Y - j * h - Math.floor(h * (0.3 + 0.4 * h2(i, j, seed + 2))), k / share, h2(i, j, seed + 3)];
}
/** WHERE FEET HAVE GONE: along a line, left and right by turns: 1 in the print, 2 its lit lip, 0 beside it. */
function print(along: number, across: number, step = 0.42): number {
  const n = Math.floor(along / step), a = along - (n + 0.5) * step, b = across - (n & 1 ? 0.13 : -0.13) - 0.03 * (h2(n, 7, 855) - 0.5), sole = hy(a / 0.15, b / (0.062 - 0.02 * sin(a * 16)));
  return sole < 1 ? 1 : hy((a - 0.02) / 0.17, (b - 0.035) / 0.075) < 1 ? 2 : 0;
}
/** THE LAST LACE OF A WAVE: how a line of foam lies: [how far seaward of it, whether it is there]. */
function lace(y: number, e: number, n: number, e0: number, deep: number, long: number): [number, boolean] {
  const lobe = y / long + 0.4 * noise(y * 0.3, n, 856), k = Math.floor(lobe), f = lobe - k;
  return [e - e0 - deep * (0.35 + 0.9 * h2(k, n, 857)) * Math.sqrt(mx(0, 1 - (2 * f - 1) ** 2)) - 0.06 * noise(y * 3, n, 858), h2(k, n, 859) < 0.86 && noise(y * 0.8, n + 3, 860) > 0.3];
}
function ownGround(x: number, y: number, e: number, wet: boolean): boolean {
  const plain = (v: number): boolean => { S.m = SAND; S.v = v; return true; };
  if (into(x, y, GA) > 0) {
    for (const [n, [e0, deep, long]] of [[1.0, 0.9, 3.4], [3.4, 1.5, 4.8], [6.8, 1.9, 6.2]].entries()) {
      const [d, there] = lace(y, e, n, e0, deep, long); if (!there) continue;
      if (ab(d) < 0.035 + 0.03 * noise(y * 5, n, 862) || (d < 0 && d > -0.42 && noise(x * 6, y * 6, 863) > 0.55 && noise(x * 6, y * 6, 863) < 0.6)) { S.m = SHELL; S.v = wet ? -0.4 : -0.9; return true; }
      if (d > 0 && d < 0.09) return plain(-1.5);
    }
    return false;
  }
  if (into(x, y, GB) > 0 && !wet) {
    // (weed in thick wet mats along her ribs, and shells)
    const n = noise(x * 1.1 + 4, y * 0.55, 864) * 0.65 + noise(x * 4.2, y * 2.6, 865) * 0.35 + 0.05 * mn(3, ab(x - 40) - 3);
    if (n > 0.66) { const h = noise(x * 9, y * 6, 866); S.m = WEED; S.v = n < 0.68 ? -2.2 : h > 0.62 ? 0 : h < 0.36 ? -2 : -1.1; return true; }
    const q = spot(x, y, 27, 15, noise(x * 0.55 + 9, y * 0.4, 889) > 0.7 ? 0.6 : 0.015, 867);
    if (q) { const [a, b, , f] = q; if (a >= 0 && a < 5 && b >= 0 && b < 3 && !(b === 0 && (a === 0 || a === 4))) { S.m = SHELL; S.v = b === 0 ? 1.1 : a < 3 ? (a + (f > 0.5 ? 1 : 0)) % 2 ? 0.3 : -0.5 : -1.7; return true; } if (a > 0 && a < 7 && b > 0 && b < 4) return plain(-1.7); }
    return false;
  }
  if (into(x, y, GL) > 0 && !wet) {
    for (const [x0, w, way] of [[78.7, 0.3, 1], [81.7, 0.25, -1], [80.9, 0.4, 1]]) { const p = print(y * way + 90, (x - x0 - w * sin(y * 0.31 + x0)) * way); if (p) return plain(p === 1 ? -3.2 : 0); }
    // (trodden hard: smooth, one tone, a rut here and there)
    return plain(-1.25 + (noise(x * 3.2, y * 0.35, 868) > 0.7 ? -0.6 : 0));
  }
  const soot = sooty(x, y);
  if (into(x, y, GD) > 0 && !wet) {
    const X0 = Math.floor((x - y) * 32), Y0 = Math.floor((x + y) * 16);
    for (const [bx, by, f0] of FISH) {
      const bone = [X0 - Math.floor((bx - by) * 32), Y0 - Math.floor((bx + by) * 16), 0, f0]; if (ab(bone[0]) > 12 || ab(bone[1]) > 8) continue;
      // (a fish, eaten: head, spine, ribs shorter and shorter, tail)
      const [a, b, , f] = bone, X = f > 0.5 ? a : -a, Y = b - Math.round(X * 0.3);
      if (X >= -9 && X <= 10) {
        const on = (X < -5 && ab(Y) <= 2 && ab(Y) + -6 - X < 3) || (Y === 0 && X < 8) || (X >= -4 && X < 7 && X % 2 === 0 && ab(Y) <= 3 - Math.floor((X + 4) / 4)) || (X >= 7 && ab(Y) === X - 7);
        if (on) { S.m = SHELL; S.v = Y < 0 ? 0.9 : -0.1; return true; }
        if (ab(Y - 1) <= 2 && X < 8 && X > -9) return plain(-2.0);
      }
    }
    for (const [x0, y0, c, d] of [[79, 57, -0.45, -0.89], [70, 47, 0.86, -0.5], [84, 50, -0.6, -0.8]]) { const p = print((x - x0) * c + (y - y0) * d + 60, -(x - x0) * d + (y - y0) * c + 0.25 * sin((x + y) * 0.7)); if (p && soot < 0.85 && ab(-(x - x0) * d + (y - y0) * c) < 0.6) return plain(p === 1 ? -3.4 : -0.6); }
    if (soot > 0.34) {
      const f = noise(x * 1.9 + 2, y * 1.5, 870), g = noise(x * 6, y * 5, 890);
      if (soot > 0.5 && f > 0.6) { S.m = ROCK; S.v = f > 0.7 ? -0.2 : g > 0.5 ? -0.9 : -1.6; return true; } // (ash, pale and cold, in drifts)
      if (soot > 0.66) { S.m = TIMBER; S.v = g > 0.68 ? -3.8 : -5.2; return true; }
      return plain(soot > 0.48 ? -4.3 : -3.2);
    }
  }
  return false;
}
/** The wreckers' fires in D, and one in the hold's torn mouth: [x, y]. */
export const FIRES_D: [number, number][] = [[68.4, 34], [85.2, 41.2], [68.2, 52.4], [84.2, 55.4], [50.6, 85.2]];
export const PYRE = [78, 43.4];
/** THE SANDBANK and the bar out to it, all one: long low backs drawn out the way the waves run, their ends running out thin; wet and dark at the water, the sky in the wettest; a step where the last
 *  tide stood. */
const BACKS = [[22.2, 91.4, 2.7, 4.9, 0.36], [24.2, 94.2, 1.5, 3.9, 0.26], [20.0, 95.6, 0.7, 3.4, 0.13], [25.4, 87.0, 0.8, 3.3, 0.14], [18.9, 87.8, 0.5, 2.2, 0.09], [27.4, 92.3, 3.6, 1.75, 0.2], [27.2, 96.2, 0.55, 2.3, 0.1]];
const bankAt = (x: number, y: number): number => {
  const X = x + 1.1 * (noise(x * 0.7, y * 0.32, 871) - 0.5) + 0.3 * (noise(x * 2.4, y * 1.1, 872) - 0.5), Y = y + 0.6 * (noise(x * 0.6 + 7, y * 0.5, 873) - 0.5); let h = 0;
  for (const [a, b, rx, ry, high] of BACKS) { const v = (Y - b) / ry, u = (X - a + 0.1 * (Y - b)) / (rx * mx(0.05, 1 - ab(v) ** 2.6) ** 0.62); if (ab(v) < 1) h = mx(h, high * mx(0, 1 - u * u) * (1 - v * v) ** 0.5); }
  return h;
};
/** (for the sea about it: how far from its edge each place is, in hundredths of a tile, over 0 on it) */
export function bankMap(): { x: number; y: number; w: number; h: number; k: number; v: number[] } {
  const k = 6, w = 120, h = 120, x = 14, y = 82, on = Array.from({ length: w * h }, (_, i) => bankAt(x + (i % w) / k, y + Math.floor(i / w) / k) > 0.03), v: number[] = [];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let d = 14; const me = on[j * w + i];
    for (let b = -13; b <= 13; b++) for (let a = -13; a <= 13; a++) { const q = i + a, r = j + b; if (q >= 0 && r >= 0 && q < w && r < h && on[r * w + q] !== me) d = mn(d, hy(a, b)); }
    v.push(Math.round(((me ? 1 : -1) * (d - 0.5) * 100) / k));
  }
  return { x, y, w, h, k, v };
}
function bank(): void {
  A_low((x, y, z) => (z - bankAt(x, y) + 0.03) * 0.5, SAND, [17, 84.5, -0.02, 32, 99.6, 0.4], (x, y, z) => {
    const line = 0.055 + 0.03 * noise(y * 0.9, x * 0.6, 874);
    if (z < line) { S.m = WET; S.v = noise(x * 1.6, y * 0.6, 875) > 0.55 ? 0.2 : -1.2; } else if (z < line + 0.05) S.v = -2.6; else S.v = -0.9 + (z > 0.2 + 0.05 * noise(x * 0.9, y * 0.4, 876) ? 0.8 : 0) + (z > 0.27 ? 0.4 : 0) + (ab(((x * 2.2 + noise(y * 0.6, 3, 877) * 1.4) % 1) - 0.5) < 0.12 && noise(y * 0.7, x, 878) > 0.55 ? -0.7 : 0);
  });
}
/** What stands along the way, room by room; the hall is ship_shore.ts's own. */
export function layWay(): void {
  const { keel, mast, bones, heap, cask, gun, rock, tangle, boot, bottle, ram } = PIECES;
  UNDERFOOT.deck = onDeck; UNDERFOOT.own = ownTone; UNDERFOOT.wet = ownWet; UNDERFOOT.ground = ownGround; layPools(); thread(); groynes();
  for (const [x, y, yaw, high] of UNDER) { heap(x, y, 2.3, 1.05, high, yaw); heap(x - 0.9, y + 0.9, 1.9, 0.6, high * 0.4, yaw + 0.5); }
  // A: the landing. A ship's boat hauled up, a few stones the tide has left, low bones about
  flotsam();
  elsewhere(1.2, 80.6, () => mast()); elsewhere(3.2, 82.2, () => keel());
  bones(50.5, 131.5, 0.4, 3.6, 1.5, 2.2, 5); rock(30.4, 121.5, 0.9, 0.8, 5); rock(29.6, 133.5, 1.2, 0.95, 6); tangle(36.4, 133.2); 
  rock(40.7, 125.6, 0.62, 0.6, 20); rock(41.6, 125.0, 0.33, 0.34, 21); rock(46.4, 129.9, 0.45, 0.42, 22); rock(39.5, 128.9, 0.26, 0.24, 23); rock(46.9, 124.4, 0.3, 0.3, 24);
  boot(38.2, 118.8); heap(51, 125, 3.0, 1.5, 0.36, 0.6);
  // B: her ribs
  ribs(40, 91, 14.6, 7.6, 5.6); heap(47.7, 96, 1.4, 6, 0.4, 0); heap(32.3, 84, 1.2, 4, 0.35, 0.1); tangle(45.2, 101.6);  gun(46.2, 79.4, 2.2); bottle(37.2, 86);
  // (the sandbank off it, that the tide takes back)
  bank(); rock(19.4, 88.6, 0.7, 0.6, 9);
  // (the bar one wades out on, a hand over the water)

  // C: the ship one goes through; what she carried lies beside her
  hold(); cask(57, 88.9, 0.3, 0.36, true, 10); cask(58.3, 88.9, 1.5, 0.36, true, 11); cask(60, 89.4, 0.2, 0.34, false, 12, 0.2); tangle(66.5, 90.2); gun(71.5, 89.2, 3.6);
  // D: the wreckers' fires. Their boats are their houses; between them what they have sorted
  house(87.6, 36.6, 0.42, 3.1); house(88.6, 44.4, 0.3, 2.7); house(83.4, 31.6, 0.12, 2.6); pyre(PYRE[0], PYRE[1]); rack(86.4, 49.0, 0.5, 1.5, true); rack(72.4, 55.4, 0.1, 1.7, false); rack(70.4, 34.6, 0.75, 1.4, true);
  bollards(); anchor(69.6, 52.6, 0.4, 0.8); anchor(71.2, 52.4, 0.4, 0.95); anchor(73, 52.2, 0.4, 1.1); heap(70.2, 55.4, 3.4, 1.4, 0.5, 0.1); 
  FIRES_D.forEach(([x, y], k) => { for (const o of basket([x, y, 0], k & 1)) A.add(o); A.lamp(x, y, 1.95, 5.6, 1.1, { fall: 2.6, dark: true }); });
  FIRES.forEach(([x, y], k) => { for (const o of basket([x, y, 0], k & 1)) A.add(o); });
  // (racks of spars and planks, sorted by length)
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = 74.6 + r * 4.0, y = 53.6 + i * 0.36 + r * 0.25; A_add((X, Y, Z) => capsule(X, Y, Z, [x - 1.5 + 0.2 * h2(i, r, 841), y, 0.16 + 0.1 * (i & 1)], [x + 1.4 + 0.4 * h2(i, r, 842), y + 0.1, 0.18 + 0.1 * (i & 1)], 0.15, 0.11), r === 1 ? PLANK : TIMBER, [x - 2, y - 0.4, 0, x + 2.2, y + 0.5, 0.6], (X, Y, Z) => { S.v = grain(X, Y * 3 + Z, i) + 0.5; }); }
  elsewhere(22.5, 34.5, () => ram());
}
// --- as a level of the game ---
/** (rocks in the surf by the first two rooms: the water breaks about them) */
const SURF: number[][] = [[30.4, 121.5, 0.9], [29.6, 133.5, 1.2], [19.4, 88.6, 0.7]];
export const SIZE = { w: 116, h: 150 };
/** What stands in a hero's way at a place: looked for between his shins and his head. */
/** CHESTS: under the boat, on the sandbank, in the captain's cabin, among the wreckers' casks, in the wreck that stands up. */
export const CHESTS = [[48.5, 118.5, 0.5], [21.5, 91.5, 0.25], [75.5, 76.5, 0.1], [75.5, 34.5, 0.4], [85.5, 52.5, 0.3]];
export const BOAT = [48.2, 118.8, 2.5, 2.9];
/** Whether a place is under her. */
export const underBoat = (x: number, y: number): boolean => { const a = x - BOAT[0], b = y - BOAT[1], c = cos(BOAT[2]), d = sin(BOAT[2]); return hy((a * c + b * d) / 2.9, (-a * d + b * c) / 1.15) < 1; };
/** THE WRECKERS' ROW of figureheads, all looking one way; which of them are alive. */
export const ROW = { x: 67.4, y0: 38.4, step: 2.2, n: 6, alive: [1, 3, 4] };
/** Casks that break: [x, y, lying]. */
export const CASKS = [[46.5, 131.5, 0], [47.5, 131.5, 1], [35.5, 101.5, 0], [45.5, 89.5, 1], [56.5, 85.5, 0], [73.5, 85.5, 0], [74.5, 84.5, 0], [73.5, 33.5, 0], [74.5, 33.5, 0], [76.5, 33.5, 0], [77.5, 33.5, 0], [73.5, 34.5, 0], [77.5, 34.5, 0], [79.5, 34.5, 1]];
/** Whether one could go there if nothing stood on it. */
export function open(x: number, y: number): boolean {
  const e = inland(x, y), I = (r: Room): boolean => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1;
  if (I(ROOMS.hall) || I(ROOMS.D)) return true;
  // (the sandbank and the bar that goes out to it)
  if (hy((x - 22.4) / 3.3, (y - 91.7) / 2.5) < 1 || hy((x - 27.2) / 4.4, (y - 92.2) / 1.35) < 1) return true;
  if (x < 50 && e > 0.55) { if (y >= 116 && y < 135) return x < 52; if (y >= 105 && y < 116) return x < 45.4 + (116 - y) * 0.3; if (y >= 75.4 && y < 105) return x < 40 + ribOut(y) - 0.2; }
  if (y >= 116 && y < 135 && x < 52.6 && x >= 50) return true;
  if (y >= 78.9 && y < 83.6 && x >= 40 && x < 54) return true;
  return onDeck(x, y) > 0.3;
}
/** (her near side's line, which one does not cross but where the way goes on) */
const ribOut = (y: number): number => 7.6 * Math.sqrt(mx(0.05, 1 - (ab(y - 91) / (14.6 * 1.12)) ** 2.4)) * 0.62;
export function stands(x: number, y: number): boolean {
  // (the chain is stepped over: nothing that is not as high as his knee)
  for (const o of A.objsNow()) if (o.stand && o.z1 > 0.65 && x > o.x0 - 0.1 && x < o.x1 + 0.1 && y > o.y0 - 0.1 && y < o.y1 + 0.1) for (const z of [0.5, 0.8, 1.2]) if (o.f(x, y, z) < 0.1) return true;
  return false;
}
/** The whole way with his hall at its end, for the baker. */
export function layMooring(L: Layout, bare = true): ReturnType<typeof layShore> {
  const near = (x: number, y: number): boolean => { const i = Math.floor(x), j = Math.floor(y); for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (L.walk[(j + b) * L.w + i + a]) return true; return false; };
  return layShore('mooring', L, layWay, { seen: { x: 16, y: 12, w: SIZE.w - 22, h: SIZE.h - 14 }, rows: SIZE.h, rocks: SURF, only: near, more: { lanes: LANES, hold: HOLD, lampAt: LAMP_AT, bank: [22.4, 91.7], bankMap: bankMap(), pyre: PYRE, row: ROW, boat: BOAT }, bare, fires: FIRES_D, movers: () => [...rooms(CHESTS, CASKS, BOAT), ...chainMovers()] });
}
export { inland };
