// THE FOREST ROUND THE WAY TO THE TROLL CHIEFTAIN (troll_way.ts), painted by the hand that painted the one round his hall (troll_city_jungle.ts, jungle_camp.ts: its giants, bushes, fronds,
// lianas), in one picture with it: that one lies in it as it is, but where the way goes through. Behind every room stand the giants, as high as the picture has room before the next place
// further up begins, their heads lost in a roof of leaves; before it nothing is higher than a man's knee.
//   In dots, (0, 0) the middle of the hall; how near a dot is counts as there: 1.5 for each dot down the picture, half a dot for each dot up a thing.
import * as C from './jungle_camp';
import { hash } from './jungle_kit';
import { OX as HX, OY as HY, PH as HH, PW as HW, open as hallOpen } from './troll_city_jungle';
import type { Painted } from './troll_city_jungle';
import { FLIGHTS, LAND_R, MID, UP, inRiver, riverSeen, wayOpen } from './troll_way_plan';

/** (so far to every side that from no place one can stand on is its end in the picture, on the widest phone too; MORE: what was put on at the left, the rest lies as it did) */
const MORE = 128;
export const JW = 5180 + MORE, JH = 3540, JX = 3900 + MORE, JY = HY;
const mx = Math.max, mn = Math.min, hy = Math.hypot, ab = Math.abs;
const tile = (sx: number, sy: number): [number, number] => [MID + (sx / 32 + sy / 16) / 2, MID + (sy / 16 - sx / 32) / 2];
/** Whether a place of the picture shows the stair's own walls and steps (no ground one walks on, but no forest either). */
export function masonry(x: number, y: number): number {
  let o = -9;
  FLIGHTS.forEach((f, n) => { const z = (f.y1 + 0.4 - y) / UP, k = mn(f.z1 + 0.3, mx(f.z0, z)), X = x + k * UP, q = LAND_R[n], e = mn(X - q.x0 + 1.2, q.x1 + 0.6 - X, (z - f.z0) * UP + 0.4, (f.z1 + 0.35 - z) * UP); if (e > o) o = e; });
  return o;
}
/** How far a place is out of the forest: the way, its masonry, the hall. */
export const clearing = (x: number, y: number): number => mx(wayOpen(x, y), riverSeen(x, y) * 0.8 - 0.1, y < 112 && y > 62 && x < 66 ? masonry(x, y) : -9, hallOpen(x - MID, y - MID));
/** WHERE NOTHING GROWS UP before what is built: [place, how far to each side, up and down; dots]. */
const CLEAR: [number, number, number, number][] = [[54.2, 125.4, 150, 70], [87.6, 120.6, 60, 40], [89.8, 119.8, 120, 40], [76, 128.4, 70, 46], [82.6, 95.8, 90, 50], [72.2, 96.6, 90, 50], [77.4, 95.4, 60, 36], [79.8, 95.2, 50, 36], [65.2, 99.2, 70, 50], [86.9, 101, 90, 50], [69.6, 97.8, 50, 40]];

/** `trunks`: the giants of the way, as they stand: [foot, how thick, how far off, how high], dots. */
export function paintWayJungle(hall: Painted): Painted & { trunks: number[][] } {
  const S = new C.Scene(JW, JH), X = (x: number): number => x + JX, Y = (y: number): number => y + JY, L = C.LEAF, Q = 4, cw = Math.ceil(JW / Q) + 1, ch = Math.ceil(JH / Q) + 1;
  // (how open each place is, and how far it is down to open ground, and up to it: by columns)
  const O = new Float32Array(cw * ch), down = new Float32Array(cw * ch), upto = new Float32Array(cw * ch), wet = new Uint8Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const [x, y] = tile(i * Q - JX, j * Q - JY); O[j * cw + i] = clearing(x, y); wet[j * cw + i] = x < 62 && y > 100 && inRiver(x, y)[0] > -0.6 ? 1 : 0; }
  for (let i = 0; i < cw; i++) { let d = 9999; for (let j = ch - 1; j >= 0; j--) { d = O[j * cw + i] > 0.1 ? 0 : d + Q; down[j * cw + i] = d; } d = 9999; for (let j = 0; j < ch; j++) { d = O[j * cw + i] > 0.1 ? 0 : d + Q; upto[j * cw + i] = d; } }
  const cell = (sx: number, sy: number): number => mx(0, mn(ch - 1, Math.round(Y(sy) / Q))) * cw + mx(0, mn(cw - 1, Math.round(X(sx) / Q)));
  const openAt = (sx: number, sy: number): number => O[cell(sx, sy)], wetAt = (sx: number, sy: number): boolean => wet[cell(sx, sy)] > 0;
  const clearOf = (x: number, y: number): boolean => CLEAR.some(([a, b, p, q]) => hy((x - (a - b) * 32) / p, (y - (a + b - 2 * MID) * 16) / q) < 1);
  // --- how high the forest may stand over a place at its foot: as high as there is room before the next open ground further up; in the hall's own picture it stands already
  const inHall = (sx: number, sy: number): boolean => sx > -HX + 40 && sx < HW - HX - 40 && sy < HH - HY - 60, roomOver = (sx: number, sy: number): number => { let u = 999; for (let q = -60; q <= 60; q += 30) u = mn(u, upto[cell(sx + q, sy)]); return u; };
  // --- the deep of it
  for (let y = 0; y < JH; y++) for (let x = 0; x < JW; x++) {
    const sx = x - JX, sy = y - JY, k = cell(sx, sy), o = O[k];
    if (o > 0.35) continue;
    const d = down[k], n = C.vn((x - MORE) / 34, y / 22, 3) * 0.6 + C.vn((x - MORE) / 9, y / 7, 4) * 0.4, dt = C.dither(x, y) * 0.08, high = d < 900 ? mn(1, C.step(150, 270, d)) * (upto[k] < 900 ? C.step(60, 200, upto[k]) : 1) : 0;
    const near = C.step(-5, 0, o), t = 0.7 + near * 2.1 + (n - 0.5) * 3.2 + dt * 4;
    S.put(x, y, high > 0.02 && n + dt > 1 - high * 0.75 ? (n + dt > 0.62 ? [38, 82, 84] : n + dt > 0.42 ? [20, 50, 60] : [14, 36, 50]) : L[mx(0, mn(5, Math.round(t)))]);
  }
  // --- THE HALL'S OWN FOREST, as it is, but where the way goes
  for (let j = 0; j < HH; j++) for (let i = 0; i < HW; i++) {
    const k = j * HW + i; if (!hall.rgb[k * 4 + 3]) continue;
    const sx = i - HX, sy = j - HY, [x, y] = tile(sx, sy);
    if (y > 64 && (wayOpen(x, y) > -1.6 || masonry(x, y) > -0.6)) continue;
    S.put(X(sx), Y(sy), [hall.rgb[k * 4], hall.rgb[k * 4 + 1], hall.rgb[k * 4 + 2]]); S.z[Y(sy) * JW + X(sx)] = hall.near[k];
  }
  // --- THE GIANTS behind each room, found along its far edge: [foot, how thick, how far off in the haze, how high]
  const G: [number, number, number, number, number][] = [];
  const row = (from: number, gap: number, back: number, spread: number, r0: number, r1: number, fog: number, s: number): void => {
    for (let sx = -3860, i = 0; sx < 900; i++, sx += gap * (0.72 + 0.56 * hash(i, 1, s))) {
      for (let j = 1; j < ch; j++) {
        const k = j * cw + mn(cw - 1, Math.round(X(sx) / Q)); if (!(O[k] > 0.1 && O[k - cw] <= 0.1)) continue;
        const sy = j * Q - JY - back - spread * hash(i, j >> 5, s + 1), r = r0 + (r1 - r0) * hash(i, j >> 5, s + 2), over1 = roomOver(sx, sy), high = mn(620, over1 - 40);
        if (sy < from || inHall(sx, sy) || high < 170 || openAt(sx, sy + r * 0.3) > -0.5 || openAt(sx - r * 1.1, sy + r * 0.3) > -0.25 || openAt(sx + r * 1.1, sy + r * 0.3) > -0.25 || wetAt(sx, sy) || wetAt(sx - r, sy) || wetAt(sx + r, sy) || clearOf(sx, sy + 8) || G.some(([a, b, q]) => fog < 0.2 && hy((a - sx) / (q + r), (b - sy) / ((q + r) * 0.5)) < 0.8)) continue;
        G.push([sx, sy, r, fog, high]);
      }
    }
  };
  row(-600, 132, 250, 80, 18, 30, 0.8, 5); row(-600, 170, 160, 60, 27, 42, 0.55, 15); row(-600, 230, 96, 46, 38, 54, 0.3, 25); row(-600, 150, 30, 46, 60, 100, 0, 35); row(-600, 130, 40, 60, 40, 62, 0, 45);
  const all = G.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r, fog, high] of all) {
    const t = C.giant(r, Math.round(high), Math.round(x * 3 + y * 7 + r), undefined, fog ? 0.5 : 0.44), { px } = t.d, gone = mn(200, high * 0.42);
    // (no trunk has a top: it goes up into the leaves and is lost there, in shreds)
    for (let v = 0; v < gone && v < px.h; v++) for (let u = 0; u < px.w; u++) { const k = (v * px.w + u) * 4, q = 1 - v / gone; if (px.d[k + 3] && C.vn((u + x) / 11, v / 17, 63) * 0.7 + C.vn((u + x) / 4, v / 5, 64) * 0.3 < q * 1.25 - 0.12) px.d[k + 3] = 0; else if (q > 0.3) for (let c = 0; c < 3; c++) px.d[k + c] = Math.round(px.d[k + c] * (1 - 0.5 * (q - 0.3))); }
    C.lay(S, { d: t.d, ax: t.C.ax, ay: t.C.ay, x: X(x), y: Y(y), fog, sink: 2 }, [20, 50, 60]);
  }
  for (const [n, [x, y, r, fog, high]] of all.entries()) {
    // (ferns in the forks of their bark, creepers wound down from them; their heads are lost in leaves)
    if (fog < 0.4) for (let q = 0; q < (fog ? 2 : 5); q++) {
      const h = 90 + (high - 150) * hash(n, q, 81), u = (hash(n, q, 82) - 0.5) * 1.7 * r, k = 15 + 15 * hash(n, q, 83) + r * 0.08;
      for (let e = 0; e < 3; e++) C.bush(S, X(x + u + (e - 1) * k * 0.6), Y(y) + r * 0.4 - (e & 1) * 4, k, (fog ? 1.7 : 2.3) + (u < 0 ? 0.9 : 0) + 0.7 * hash(n, q, 84), n * 31 + q * 7 + e, h + r * 0.4);
      if (q & 1) C.liana(S, Array.from({ length: 10 }, (_, j): [number, number] => [X(x + u) + Math.sin(j * 0.8 + n) * 6 + j * (hash(n, q, 85) - 0.5) * 5, Y(y) - h + j * (9 + 8 * hash(n, q, 86))]), 1.4 + 1.2 * hash(n, q, 87), 2.4 + hash(n, q, 88), 1.5 * Y(y) + 0.5 * h + 6, 300 + n * 9 + q, 0.4);
    }
    const wide = r * 1.5 + 30;
    for (let q = 0; q < 10 + r * 0.2; q++) {
      const cx = x + (hash(n, q, 91) - 0.5) * 2 * wide, cy = y - high + 150 - 150 * hash(n, q, 92) + 30 * ab(cx - x) / wide, tn = (fog ? 1.5 : 1.9) + 1.4 * hash(n, q, 93) - fog - (cx > x ? 0.6 : 0);
      for (let j = 0; j < 9; j++) { const a = Math.PI * (0.04 + 0.92 * ((j * 0.618 + hash(n, q, 94)) % 1)), l = (22 + 22 * hash(q, j, 95)) * (fog ? 0.75 : 1); C.leaf(S, X(cx) + Math.cos(a) * l * 0.2, Y(cy), a, l, l * 0.27, tn + (hash(q, j, 96) - 0.5), 1.5 * Y(y) + 0.5 * high + 30 + q, 0.45, n * 97 + q * 9 + j, j % 4 === 0 ? 6 : 0); }
    }
  }
  // --- creepers from trunk to trunk
  const big = all.filter((q) => !q[3]);
  for (let i = 0; i < big.length; i++) for (let j = 0; j < big.length; j++) { const a = big[i], b = big[j], d = b[0] - a[0]; if (d < 90 || d > 330 || ab(a[1] - b[1]) > 150 || hash(i, j, 97) < 0.35) continue; const h = mn(a[4], b[4]) * (0.55 + 0.25 * hash(i, j, 98)); C.liana(S, C.sag([X(a[0]), Y(a[1]) - h], [X(b[0]), Y(b[1]) - h * 0.9], 40 + 40 * hash(i, j, 99), 22), 2.4 + 1.4 * hash(i, j, 100), 2.2 + 0.7 * hash(i, j, 101), 1.5 * Y(mx(a[1], b[1])) + 0.5 * h - 20, 41 + i * 7 + j, 0.42); }
  // --- THE FOREST'S ROOF, over the ground between the rooms: one crown behind another, each a heap of leaves that lie over one another like shingles, lit where it looks to the sun
  let n = 0;
  for (const [from, till, first] of [[MORE - JX - 30, JW - JX + 30, 0], [-JX - 30, MORE - JX - 31, 9000]]) for (let y = ((n = first), -700); y < JH - JY + 60; y += 44) for (let x = from; x < till; x += 104) {
    n++;
    const sx = x + (hash(n, 1, 171) - 0.5) * 84, sy = y + (hash(n, 2, 171) - 0.5) * 34, k = cell(sx, sy), o = O[k], front = upto[k], back = down[k];
    if (o > -2.5 || front < 120 || back < 330 || inHall(sx, sy)) continue;
    // (one in six is an old giant whose head stands out over the others, in the sun; groves of them are lighter, and between two groves the roof lies in shade)
    const tall = hash(n, 8, 171) > 0.84 && front > 210, grove = C.step(0.52, 0.78, C.vn(sx / 520, sy / 280, 77)), R = (46 + 44 * hash(n, 3, 171)) * (front < 200 ? 0.7 : tall ? 1.3 : 1), base = 0.8 + 1.5 * C.step(-20, -4, o) + 0.8 * (C.vn(sx / 210, sy / 110, 75) - 0.4) + 1.3 * grove + (tall ? 1.5 : 0), m = Math.round(R * (tall ? 0.8 : 0.62));
    for (let q = 0; q < m; q++) {
      const a = q * 2.39996, e = Math.sqrt((q + 0.5) / m), ux = Math.cos(a) * e, uy = Math.sin(a) * e, px = sx + ux * R, py = sy - R * 0.34 + uy * R * 0.56, l = 15 + 12 * hash(n, q, 172) + R * 0.06, lit = base + 1.5 * (-ux * 0.6 - uy * 0.75) * (tall ? 1.35 : 1) - 0.6 * e * e + (hash(n, q, 173) - 0.5) * 0.7;
      C.leaf(S, X(px), Y(py), Math.atan2(0.55 + uy * 0.7, ux * 1.2 + 0.001), l, l * (0.22 + 0.1 * hash(n, 5, 171)), lit, 1.5 * Y(sy) + 20 + 0.5 * (sy - py + R) * 0.6, 0.5, n * 61 + q, hash(n, 6, 171) > 0.7 ? 6 : 0);
    }
  }
  // --- THE GREEN: bushes and ferns from the depth to every edge, brightest where the sun comes in; before a room as low as its edge is near; high over the ground between two rooms it is the forest's roof
  const trunk = (x: number, y: number, i: number): boolean => big.some(([a, b, r]) => hy((x - a) / r, (y - b - r * 0.35) / (r * 0.6)) < 0.8 + hash(i, 6, 71) * 0.35);
  let i = 0;
  for (const [from, till, first] of [[MORE - JX - 10, JW - JX + 10, 0], [-JX - 10, MORE - JX - 11, 90000]]) for (let y = ((i = first), -700); y < JH - JY + 30; y += 12) for (let x = from; x < till; x += 25) {
    i++;
    const sx = x + (hash(i, 1, 71) - 0.5) * 22, sy = y + (hash(i, 2, 71) - 0.5) * 12, k = cell(sx, sy), o = O[k];
    if (o > -0.12 || hash(i, 3, 71) < 0.26 || trunk(sx, sy, i) || clearOf(sx, sy) || (wetAt(sx, sy) && o > -3) || inHall(sx, sy)) continue;
    const back = down[k], front = upto[k];
    // (between the trunks behind a room one looks into the air: nothing there but at their feet)
    if (back > 120 && back < 330 && front > 260 && hash(i, 8, 71) < 0.86) continue;
    const gap = front < 100 ? front : 99, size = mn(15 + hash(i, 5, 71) * 18 * (front > 200 ? 1.5 : 1.15), gap * 0.62 + 3), lit = C.step(-3.2, -0.2, o);
    const patch = C.vn(sx / 120, sy / 60, 73), tone = 1.3 + 2.6 * lit + (patch > 0.6 ? 0.9 : 0) - (front > 130 && o < -3 ? 0.5 : 0) + (hash(i, 4, 71) - 0.5) * 0.8;
    C.bush(S, X(sx), Y(sy), size, tone, i);
  }
  return { rgb: S.rgb, near: S.z, trunks: big.map((q) => q.map(Math.round)) };
}
