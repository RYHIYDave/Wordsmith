// THE WAY TO THE LAST MOORING, a first laying of it for its plan (docs/audit/2026-12-25/chained-shore/way/): four rooms along the beach to the Chained One's hall, in the shore's own
// engine and colours. Of the game nothing reads this yet. tools/shore_way_map.ts paints it.
//   A THE LANDING, where he comes in; B THE RIB WALK, up the middle of a ship's bones; C THE HOLD, in at her torn side and out at her stern; D THE WRECKERS' FIRES; then his ring.
//   ONE THREAD: a mooring chain, its links as long as the hero is high, half in the sand, runs from the first room to the last.
import * as A from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { FIRES, IRON, LAMP, PIECES, PLANK, SAND, TIMBER, WEED, elsewhere, frame, grain } from './ship_shore';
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

/** A ship's ribs, a tall one every two and a half tiles, one walks between them: along y, the keel under the sand. */
function ribs(cx: number, cy: number, long: number, wide: number, high: number): void {
  const G = 2.45, n0 = Math.floor(long / G);
  for (let n = -n0; n <= n0; n++) for (const q of [-1, 1]) {
    const y0 = cy + n * G, B = wide * Math.sqrt(mx(0.05, 1 - (ab(n * G) / (long * 1.12)) ** 2.4)), top = high * (h2(n, q, 811) < 0.2 ? 0.42 : 0.78 + 0.3 * h2(n, q, 812)), lean = (h2(n, q, 813) - 0.5) * 0.5;
    A_add((x, y, z) => { const u = (x - cx) * q, t = mx(0, z) / high, b = B * mn(1, (0.3 + t * 1.7) ** 0.5) * (1 - 0.42 * mx(0, t - 0.5)); return mx(ab(u - b) - 0.24 + 0.06 * t, ab(y - y0 - lean * t) - 0.2 + 0.06 * t, z - top - u * 0.2 + B * 0.2, -z - 0.3) * 0.6; },
      TIMBER, [cx + (q < 0 ? -B - 0.5 : 0), y0 - 0.8, -0.3, cx + (q < 0 ? 0 : B + 0.5), y0 + 0.8, high * 1.2], (x, y, z) => { S.v = grain(z, y * 2, n & 7) + (h2(n, q, 814) - 0.5) * 0.6 + 0.4; if (z < 0.5 + 0.6 * h2(n, q, 815)) { S.m = WEED; S.v = (noise(x * 9 + y * 9, z * 5, 816) - 0.5) * 2 - 0.4; } });
  }
}
const A_add = (f: (x: number, y: number, z: number) => number, m: number, box: number[], paint?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => void): void => { A.add({ f, m, box, stand: true, d: (box[0] + box[1] + box[3] + box[4]) / 2, paint }); };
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
    A_add((x, y, z) => { const [s, u, h] = Q(x, y, z), k = up ? h : u, o = up ? u : h; return (hy(hy(mx(ab(s) - 0.36, 0), k) - 0.3, o) - 0.125) * 0.85; }, IRON, [x0 - 0.9, y0 - 0.9, -0.4, x0 + 0.9, y0 + 0.9, 0.62], (x, y, z) => { S.v = 0.5 + (noise(x * 6, y * 6 + z * 4, 832) - 0.5) * 1.6; });
    from = i; n++;
  }
}
/** The wreckers' fires in D, and one in the hold's torn mouth: [x, y]. */
export const FIRES_D: [number, number][] = [[71, 34], [85.4, 40.6], [70, 50.6], [82.2, 54.4], [77.6, 43.6], [51.2, 84.6]];
/** What stands along the way, room by room; the hall is ship_shore.ts's own. */
export function layWay(): void {
  const { wreck, keel, bones, heap, cask, gun, rock, tangle, boot, bottle, ram } = PIECES;
  thread();
  // A: the landing. A ship's boat hauled up, the wheel he came by a ring of stones, low bones about
  hut(48.6, 118.6, 2.5, 2.3); bones(50.5, 131.5, 0.4, 3.6, 1.5, 2.2, 5); rock(30.4, 121.5, 0.9, 0.8, 5); rock(29.6, 133.5, 1.2, 0.95, 6); tangle(36.4, 133.2); cask(46.8, 132.6, 0.4, 0.36, true, 5); cask(45.7, 133.3, 1.6, 0.34, false, 6);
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
  elsewhere(22.5, 34.5, () => ram()); void keel; void SAND;
}
/** A seaman's chest, iron at its corners. */
function chest(cx: number, cy: number): void {
  const c = frame(cx, cy, 0, 0.25);
  A_add((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - 0.52, ab(u) - 0.34, h - 0.5 - 0.16 * mx(0, 1 - (u / 0.34) ** 2), -h) * 0.8; }, PLANK, [cx - 0.8, cy - 0.8, -0.05, cx + 0.8, cy + 0.8, 0.75], (x, y, z) => { const [s, u, h] = c(x, y, z); if (ab(ab(s) - 0.42) < 0.07 || ab(h - 0.46) < 0.04 || (ab(s) < 0.1 && h > 0.3)) { S.m = ab(s) < 0.1 ? LAMP : IRON; S.v = 0.6; } else S.v = grain(s, h + u, 2) + 0.4; });
}
