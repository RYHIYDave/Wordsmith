// THE WAY TO THE LAST MOORING, WHAT ONE GOES INTO AND WHAT MOVES (src/art/shore_way.ts lays it): THE HOLD, a ship on her side one walks through; the capstan that winds her stern door up, the lamp and the
// casks that say she rolls, planks over the captain's cabin, a boat to be turned over, the chests; the chain, link by link; how it comes tight across the way in to him.
// Each thing that moves is handed back step by step (`Mover`); godot/scripts/shore/shore_way.gd moves them.
import { capsule, h2, noise } from './solid/shapes';
import * as A from './solid/world';
import { ROCK, IRON, LAMP, PAINT, PLANK, ROPE, SAIL, SAND, SHELL, TIMBER, UNDERFOOT, WEED, add, frame, grain, taken } from './ship_shore';

const { S } = A, mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
type Put = Parameters<typeof A.add>[0];
export type Mover = { kind: string; i: number; x: number; y: number; steps: (Put[] | null)[]; well?: undefined };
type F = (x: number, y: number, z: number) => number;
const st = (f: F, m: number, box: number[], paint?: Put['paint'], more: Partial<Put> = {}): void => add({ f, m, box, stand: true, d: (box[0] + box[1] + box[3] + box[4]) / 2, paint, ...more });
const box3 = (x: number, y: number, z: number, a: number, b: number, c: number, r = 0): number => { const p = ab(x) - a + r, q = ab(y) - b + r, s = ab(z) - c + r; return hy(mx(p, 0), mx(q, 0), mx(s, 0)) + mn(0, mx(p, q, s)) - r; };

// --- THE HOLD ---
/** She lies along x, from her torn end at 52.6 to her stern at 76.3; her middle at y 81. */
export const HOLD = { x0: 52.6, x1: 76.5, y: 81, door: [80, 83], cabin: { x0: 71.5, y1: 79.5 }, boards: [73, 75] };
const beam = (x: number): number => 5.75 - (x > 66 ? 0.95 * ((x - 66) / 10.4) ** 2 : 0) - (x < 58 ? 0.5 * ((58 - x) / 5.4) ** 2 : 0);
/** Her side's line at a height: out as it goes up from her deck, and in again over it. */
const flare = (z: number): number => -0.3 + 0.42 * sin(mn(1, z / 2.4) * 1.5708) - 0.36 * mx(0, (z - 2.2) / 2) ** 2;
const RIB = 1.15, PORT = [59.6, 64.1, 68.6], BEAMS = [58.1, 64.6, 71];
const torn = (x: number, n: number): boolean => x < 54.9 + 2.6 * h2(n, 3, 701);
/** Whether a place is on her deck, and how far in from her side. */
export const onDeck = (x: number, y: number): number => (x < 53.4 + 1.4 * noise(y * 0.9, 3, 702) || x > HOLD.x1 ? 0 : mx(0, beam(x) - 0.12 - ab(y - HOLD.y)));
function far(): void {
  const Y = (x: number, z: number): number => HOLD.y - beam(x) - flare(z), top = (x: number): number => 4.15 - (x < 61 ? 1.9 * noise(x * 0.9, 1, 703) * ((61 - x) / 6) : 0) + 0.12 * sin(x * 0.4);
  // (her far side, whole: strakes, three ports with the evening in them; cut into lengths, so that each has its own depth)
  for (let a = 52; a < 76.6; a += 2.44) {
    const b = mn(76.6, a + 2.44), bx = [a - 0.02, HOLD.y - 6.5, -0.1, b + 0.02, HOLD.y - 3.6, 4.6];
    st((x, y, z) => {
      const e = y - Y(x, z), n = Math.floor(z / 0.36); let port = 9; for (const p of PORT) port = mn(port, mx(ab(x - p) - 0.42, ab(z - 1.95) - 0.36));
      return mx(ab(e + 0.12) - 0.075, z - top(x) - 0.06 * sin(x * 9), -z - 0.1, a - x, x - b, torn(x, n) ? 0.08 : -1, h2(n, Math.floor(x / 1.7 + n * 0.4), 704) < (z > 2.6 ? 0.2 : 0.05) ? 0.06 : -1, -port) * 0.7;
    }, PLANK, bx, (x, _y, z) => {
      const n = Math.floor(z / 0.36), f = z / 0.36 - n, k = Math.floor(x / 2.3 + h2(n, 1, 705));
      S.v = (h2(n, k, 706) - 0.5) * 1.1 + (f < 0.12 ? -1.8 : 0) + grain(x, z, n & 7) - 0.1;
      if (z < 0.5 + 0.5 * noise(x * 1.2, 2, 707)) { S.m = noise(x * 3, z * 4, 708) > 0.5 ? WEED : TIMBER; S.v = (noise(x * 8, z * 5, 709) - 0.5) * 1.6 - 0.2; }
      if (n === 8 && noise(x * 2, z * 3, 710) > 0.42) { S.m = PAINT; S.v = noise(x * 5, z * 6, 711) > 0.6 ? -1 : 0.9; }
    });
  }
  // (her ribs against it, a knee under each beam)
  for (let n = 46; n <= 66; n++) {
    const x0 = n * RIB, high = x0 < 58 ? 2.2 + 2.6 * h2(n, 1, 712) : 4.3 + 0.25 * h2(n, 1, 712); if (x0 > 75.9) continue;
    st((x, y, z) => { const e = y - Y(x0, z); return mx(ab(x - x0) - 0.12, ab(e - 0.1) - 0.17 + 0.02 * z, z - high - 0.1 * sin(e * 20), -z - 0.1) * 0.8; }, TIMBER, [x0 - 0.16, HOLD.y - 6.4, -0.1, x0 + 0.16, HOLD.y - 3.9, 4.9], (x, y, z) => { S.v = grain(z, y * 2, n & 7) + (h2(n, 2, 713) - 0.5) * 0.7 + 0.2 + (z > high - 0.25 && x0 < 58 ? 1 : 0); for (const q of [0.9, 2.3, 3.4]) if (hy(x - x0, z - q) < 0.05) { S.m = IRON; S.v = 0.5; } if (z < 0.45) S.m = WEED; });
  }
  for (const b of BEAMS) st((x, y, z) => { const e = y - Y(b, 3.3); return mx(ab(x - b) - 0.11, mx(e, 3.3 - z) - 0.95 + mn(e, 3.3 - z) * 0.9, z - 3.32, -e) * 0.7; }, TIMBER, [b - 0.15, HOLD.y - 6.2, 2.2, b + 0.15, HOLD.y - 4, 3.4], (_x, y, z) => { S.v = grain(y, z, 2) + 0.3; });
}
function near(): void {
  const Y = (x: number, z: number): number => HOLD.y + beam(x) + flare(z) * 0.6, top = (x: number, n: number): number => 0.5 + 0.55 * h2(n, 4, 714) + 0.1 * sin(x * 7);
  // (her near side, broken down to a hand over the deck, so that one sees in)
  for (let k = 0, a = 54; a < 76.6; a += 1.86, k++) {
    const b = mn(76.6, a + 1.86);
    st((x, y, z) => { const e = y - Y(x, z), n = Math.floor(x / 0.93 + Math.floor(z / 0.36) * 0.5); return mx(ab(e) - 0.08, z - top(x, n), -z - 0.1, a - x, x - b) * 0.75; }, PLANK, [a - 0.02, HOLD.y + 3.4, -0.1, b + 0.02, HOLD.y + 6.3, 1.4], (x, _y, z) => { const n = Math.floor(z / 0.36), f = z / 0.36 - n; S.v = (h2(n, Math.floor(x / 1.9 + n), 715) - 0.5) + (f < 0.12 ? -1.6 : 0.2) + grain(x, z, n & 7) + (z > 0.7 ? 0.7 : 0); if (z < 0.4 && noise(x * 2, z * 3, 716) > 0.45) { S.m = WEED; S.v = (noise(x * 8, z * 6, 717) - 0.5) * 2; } });
  }
  for (let n = 48; n <= 65; n++) { const x0 = n * RIB, high = 0.75 + 0.85 * h2(n, 5, 718); st((x, y, z) => { const e = y - Y(x0, z); return mx(ab(x - x0) - 0.12, ab(e + 0.2) - 0.15, z - high - 0.8 * (x - x0) - 0.12 * sin(e * 14), -z - 0.1) * 0.7; }, TIMBER, [x0 - 0.16, HOLD.y + 3.8, -0.1, x0 + 0.16, HOLD.y + 6.2, 1.9], (_x, y, z) => { S.v = grain(z, y * 2, n & 7) + 0.3 + (z > high - 0.2 ? 0.9 : 0); if (z < 0.35) S.m = WEED; }); }
  // (three beams still span her, each with a post at its near end)
  for (const b of BEAMS) {
    const y0 = HOLD.y - beam(b) + 0.1, y1 = HOLD.y + beam(b) - 0.1;
    add({ f: (x, y, z) => mx(ab(x - b) - 0.13, ab(z - 3.42 - 0.12 * (1 - ((y - HOLD.y) / 5.7) ** 2)) - 0.12, y0 - y, y - y1) * 0.85, m: TIMBER, box: [b - 0.15, y0, 3.2, b + 0.15, y1, 3.8], stand: true, d: b + y1, paint: (x, y, z) => { S.v = grain(y, x + z, 3) + 0.25; if (ab(((y * 0.6) % 1) - 0.5) < 0.03) { S.m = IRON; S.v = 0.4; } } });
    st((x, y, z) => mx(hy(x - b, y - y1 + 0.06) - 0.12, z - 3.35, -z), TIMBER, [b - 0.15, y1 - 0.25, 0, b + 0.15, y1 + 0.15, 3.36], (x, _y, z) => { S.v = grain(z, x, 4) + 0.2; if (z < 0.4) S.m = WEED; if (ab(z - 1.1) < 0.07) { S.m = ROPE; S.v = 0.4; } });
  }
}
function sternWall(): void {
  const [d0, d1] = HOLD.door, x0 = HOLD.x1;
  st((x, y, z) => mx(ab(x - x0) - 0.09, ab(y - HOLD.y) - beam(x0) - 0.1, z - 1.2 - 0.1 * sin(y * 5), -z - 0.1, -mx(ab(y - (d0 + d1) / 2) - (d1 - d0) / 2 - 0.1, -9)), PLANK, [x0 - 0.12, HOLD.y - 5, -0.1, x0 + 0.12, HOLD.y + 5, 1.4], (_x, y, z) => { const n = Math.floor(z / 0.3), f = z / 0.3 - n; S.v = (h2(n, Math.floor(y / 2 + n * 0.5), 719) - 0.5) + (f < 0.13 ? -1.7 : 0) + grain(y, z, n & 7) - 0.2; if (z > 0.95) { S.m = PAINT; S.v = noise(y * 3, z * 4, 720) > 0.55 ? -1 : 1.2; } });
  for (const y of [d0 - 0.12, d1 + 0.12]) st((x, Y, z) => mx(ab(x - x0) - 0.17, ab(Y - y) - 0.15, z - 2.75, -z - 0.1), TIMBER, [x0 - 0.2, y - 0.18, -0.1, x0 + 0.2, y + 0.18, 2.8], (_x, Y, z) => { S.v = grain(z, Y * 2, 5) + 0.35; if (ab(z - 0.5) < 0.06 || ab(z - 2.4) < 0.06) { S.m = IRON; S.v = 0.6; } });
  st((x, y, z) => mn(mx(ab(x - x0) - 0.14, ab(z - 2.72) - 0.13, d0 - 0.4 - y, y - d1 - 0.4), mx(hy(x - x0, z - 2.45) - 0.09, d0 - y, y - d1)), TIMBER, [x0 - 0.2, d0 - 0.45, 2.3, x0 + 0.2, d1 + 0.45, 2.9], (_x, y, z) => { S.v = grain(y, z, 6) + 0.4; if (z < 2.56) { S.m = ROPE; S.v = ab(((y * 7) % 1) - 0.5) < 0.2 ? -0.8 : 0.4; } });
}
/** THE CAPTAIN'S CABIN, a corner of her walled off: a painted wall with the boards of its door nailed up; in it his bed, a shelf, a chest. */
function cabin(): void {
  const { x0, y1 } = HOLD.cabin, [b0, b1] = HOLD.boards, wall = (y: number, z: number): void => { const n = Math.floor(y / 0.42), f = y / 0.42 - n; S.v = (h2(n, 1, 721) - 0.5) + (f < 0.1 ? -1.7 : 0) + grain(z, y, n & 7); if (z > 0.35 && z < 1.05 && noise(y * 2.2, z * 2.4, 722) > 0.36) { S.m = PAINT; S.v = f < 0.1 ? -1.2 : 0.7; } };
  st((x, y, z) => mx(ab(x - x0) - 0.07, y - y1 - 0.07, HOLD.y - 5.9 - y, z - 2.3 + 0.35 * (y - 75.5) * 0.4 - 0.05 * sin(y * 8), -z), PLANK, [x0 - 0.1, HOLD.y - 6, 0, x0 + 0.1, y1 + 0.1, 2.5], (_x, y, z) => wall(y, z));
  for (const [a, b] of [[x0, b0], [b1, HOLD.x1]]) st((x, y, z) => mx(ab(y - y1) - 0.07, a - x, x - b, z - 1.25 - 0.05 * sin(x * 9), -z), PLANK, [a, y1 - 0.1, 0, b, y1 + 0.1, 1.35], (x, _y, z) => wall(x, z));
  for (const x of [b0, b1]) st((X, y, z) => mx(ab(X - x) - 0.1, ab(y - y1) - 0.12, z - 1.6, -z), TIMBER, [x - 0.12, y1 - 0.15, 0, x + 0.12, y1 + 0.15, 1.65], (X, _y, z) => { S.v = grain(z, X * 2, 7) + 0.4; });
  // (his bed built into her side, its blanket; a shelf with a jug)
  st((x, y, z) => mn(box3(x - 72.6, y - 76.1, z - 0.24, 1.15, 0.5, 0.24, 0.03), box3(x - 72.7, y - 76.12, z - 0.52, 1.0, 0.42, 0.07, 0.05)), PLANK, [71.4, 75.5, 0, 73.8, 76.7, 0.65], (x, y, z) => { if (z > 0.47) { S.m = SAIL; S.v = noise(x * 3, y * 4, 723) > 0.6 ? -1 : 0.2; if (x > 73.1) S.v += 0.9; } else S.v = grain(x, z, 2); });
}
export function hold(): void {
  UNDERFOOT.deck = onDeck;
  far(); near(); sternWall(); cabin();
  // (what is lashed at the ends of the ways the casks take)
  for (const x of LANES) for (const [y, k] of [[HOLD.y - beam(x) + 0.62, 0], [HOLD.y + beam(x) - 0.78, 1]] as const) for (const q of [-0.44, 0.44]) caskAt(x + q, y, 0.36, 0.36, 0, 60 + k + Math.round(x));
  // (hammocks on her far side, a grating, a ladder that leads nowhere any more)
  st((x, y, z) => { const t = (x - 60.6) / 2.4, sag = 1.5 - 0.62 * (1 - (2 * t - 1) ** 2), w = 0.3 * mx(0, 1 - (2 * t - 1) ** 4) + 0.03; return t < 0.02 || t > 0.98 ? 0.06 + mx(-t, t - 1) : mx(ab(z - sag - ((y - 76.3) / 0.45) ** 2 * 0.16) - 0.045, ab(y - 76.3) - w) * 0.5; }, SAIL, [60.5, 75.8, 0.7, 63.1, 76.8, 1.7], (x, y) => { S.v = (noise(x * 3, y * 5, 724) - 0.5) * 1.6; });
  st((x, y, z) => { const u = z / 3.3, Y = 76.0 - 0.5 * u; return mn(mx(ab(ab(x - 69.9) - 0.3) - 0.05, ab(y - Y) - 0.06), mx(ab(x - 69.9) - 0.3, ab(y - Y) - 0.05, ab(((z * 2.6) % 1) - 0.5) * 0.385 - 0.05)) * 0.8 + (z > 3.3 || z < 0 ? 1 : 0); }, TIMBER, [69.5, 75.3, 0, 70.3, 76.2, 3.3], (x, _y, z) => { S.v = grain(z, x, 1) + 0.4; });
}
/** Where casks cross her deck when she rolls. */
export const LANES = [57.6, 62.4, 67.2];
/** A cask, lying along x, rolled so far about itself. */
export function caskAt(cx: number, cy: number, cz: number, r: number, roll: number, seed: number): void {
  const L = r * 1.32;
  st((x, y, z) => { const s = x - cx, q = hy(y - cy, z - cz), b = r * (1 - 0.2 * (s / L) ** 2); return mx(q - b, ab(s) - L, -(mx(q - b + 0.05, L - 0.06 - ab(s)))) * 0.85; }, PLANK, [cx - L - 0.05, cy - r - 0.05, cz - r - 0.05, cx + L + 0.05, cy + r + 0.05, cz + r + 0.05], (x, y, z) => {
    const s = x - cx, an = Math.atan2(z - cz, y - cy) + roll + 20, n = Math.floor(an * 2.6), f = an * 2.6 - n, k = ((n % 16) + 16) % 16;
    if (ab(ab(s) - L * 0.62) < 0.045 || ab(ab(s) - L * 0.93) < 0.045) { S.m = IRON; S.v = 0.4; return; }
    S.v = (h2(k, seed, 725) - 0.5) * 1.2 + (f < 0.13 ? -1.1 : 0.1) + (k === 3 ? 1.6 : 0); if (k === 3 && ab(s) < 0.09) S.v = -3; // (the bung, that one sees it turn)
  });
}

// --- WHAT MOVES ---
/** A SEAMAN'S CHEST, iron at its corners; open: its lid thrown back, gold in it. */
export function chest(cx: number, cy: number, yaw: number, open: boolean): void {
  const c = frame(cx, cy, 0, yaw), R = 1.0;
  st((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(box3(s, u, h - 0.24, 0.5, 0.32, 0.24, 0.02), open ? -box3(s, u, h - 0.36, 0.44, 0.26, 0.24) : -1) * 0.9; }, PLANK, [cx - R, cy - R, -0.02, cx + R, cy + R, 0.55], (x, y, z) => { const [s, u, h] = c(x, y, z); iron(s, u, h); });
  st((x, y, z) => { const [s, u0, h0] = c(x, y, z); let u = u0, h = h0 - 0.49; if (open) { const v = u0 + 0.32, w = h0 - 0.49, k = 1.75; u = v * cos(k) + w * sin(k) - 0.32; h = -v * sin(k) + w * cos(k); } return mx(hy(u / 0.33, h / 0.24) - 1, -h, ab(s) - 0.52) * 0.2; }, PLANK, [cx - R, cy - R, 0.4, cx + R, cy + R, 1.3], (x, y, z) => { const [s, u, h] = c(x, y, z); iron(s, u, h); S.v += 0.4; });
  st((x, y, z) => { const [s, u, h] = c(x, y, z); return open ? 1 : box3(s, u - 0.34, h - 0.44, 0.08, 0.04, 0.1, 0.02); }, IRON, [cx - R, cy - R, 0.2, cx + R, cy + R, 0.7], () => { S.v = 1; });
  if (open) st((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(h - 0.38 - 0.1 * noise(s * 5, u * 5, 731), ab(s) - 0.45, ab(u) - 0.27, 0.1 - h) * 0.8; }, LAMP, [cx - R, cy - R, 0, cx + R, cy + R, 0.6], (x, y) => { S.v = (h2(Math.floor(x * 14), Math.floor(y * 14), 732) - 0.5) * 3 - 0.6; });
  function iron(s: number, u: number, h: number): void { if (ab(ab(s) - 0.42) < 0.06 || (ab(ab(s) - 0.24) > 0.2 && ab(h - 0.44) < 0.04)) { S.m = IRON; S.v = 0.3; } else S.v = grain(s, u + h, 3) + (ab(((h * 5) % 1) - 0.5) > 0.42 ? -1.2 : 0.2); }
}
/** A SHIP'S BOAT, turned over or not (`heel`): lapped strakes, a keel that runs up into her stem, a band of old paint, a hole stove in her. */
export function boat(cx: number, cy: number, yaw: number, L: number, heel = 0.16, up = -0.1): void {
  const c = frame(cx, cy, up, yaw, heel), W = L * 0.38, H = L * 0.36, r = L + 0.6;
  const at = (s: number, u: number, h: number): [number, number] => { const k = ab(s) / L, b = W * mx(0.02, 1 - k ** 2.6) ** 0.72, t = H * (1 - 0.34 * k ** 4), a = Math.atan2(mx(0, h) / t, ab(u) / b); return [(hy(ab(u) / b, mx(0, h) / t) - 1) * mn(b, t) * 0.9, (a / 1.5708) * 6]; };
  const hole = (s: number, u: number, h: number): number => hy((s + 0.3 * L) * 1.1, (h - 0.55 * H) * 1.5) - 0.36 - 0.12 * sin(Math.atan2(h - 0.55 * H, s + 0.3 * L) * 5) + (u < 0 ? 9 : 0);
  const B = [cx - r, cy - r, -0.2, cx + r, cy + r, H + 1.6];
  st((x, y, z) => { const [s, u, h] = c(x, y, z), [e, n] = at(s, u, h); return mx(ab(e + 0.05 - 0.045 * (1 - (n - Math.floor(n)))) - 0.05, ab(s) - L, -h, -hole(s, u, h), -z - 0.05) * 0.55; }, PLANK, B, (x, y, z) => {
    const [s, u, h] = c(x, y, z), [, q] = at(s, u, h), n = Math.floor(q), f = q - n;
    S.v = (h2(n, Math.floor(s / 1.4 + n * 0.4), 851) - 0.5) + (f < 0.14 ? -1.9 : f > 0.8 ? 0.7 : 0) + grain(s, h, n & 7);
    if (n === 1) { S.m = PAINT; S.v += noise(s * 3.4, h * 6, 852) > 0.52 ? -1.4 : 0.9; } else if (h < 0.24 + 0.2 * noise(s * 2, 2, 853)) { S.m = WEED; S.v = (noise(s * 9, h * 5, 854) - 0.5) * 2; }
    if (hole(s, u, h) < 0.07) { S.m = TIMBER; S.v = 1.4; }
  });
  st((x, y, z) => { const [s, u, h] = c(x, y, z), k = ab(s) / L; return mx(mn(mx(ab(u) - 0.07, ab(h - H * (1 - 0.34 * k ** 4) - 0.04) - 0.09, ab(s) - L * 0.93), mx(ab(at(s, u, 0.06)[0]) - 0.09, ab(h - 0.07) - 0.07, ab(s) - L), mx(ab(u) - 0.09, ab(ab(s) - L + 0.02) - 0.1, h - H * 0.72, -h), heel > 1 ? mx(ab(ab(s) - 0.7) - 0.14, ab(h - 0.2) - 0.05, at(s, u, h)[0]) : 9), -z - 0.05) * 0.6; }, TIMBER, B, (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(s, h, 3) + 0.6; });
}
/** THE CAPSTAN: a drum on her deck, its bars out, the rope that goes to her stern door wound on it. */
function capstan(cx: number, cy: number, turn: number): void {
  const an = (x: number, y: number): number => Math.atan2(y - cy, x - cx) + turn;
  st((x, y, z) => { const r = hy(x - cx, y - cy), a = an(x, y), R = z < 0.16 ? 0.62 : z < 0.86 ? 0.34 + 0.1 * ab(z - 0.5) + 0.035 * (cos(a * 8) > 0.5 ? 1 : 0) : z < 1.12 ? 0.5 : 0.42; return mx(r - R, z - 1.18, -z) * 0.7; }, TIMBER, [cx - 0.7, cy - 0.7, 0, cx + 0.7, cy + 0.7, 1.2], (x, y, z) => {
    const a = an(x, y); S.v = grain(z, a * 1.2, 2) + (cos(a * 8) > 0.5 ? 0.5 : -0.3);
    if (z > 0.3 && z < 0.72) { S.m = ROPE; S.v = ab(((z * 9 + a / 6.283) % 1) - 0.5) < 0.17 ? -1 : 0.4; } else if (ab(z - 0.9) < 0.04 || ab(z - 1.09) < 0.035) { S.m = IRON; S.v = 0.6; } else if (z > 1.17) S.v += 0.5 + (ab(((hy(x - cx, y - cy) * 6) % 1) - 0.5) < 0.1 ? -1 : 0);
  });
  st((x, y, z) => { const a = an(x, y), k = Math.round(a / 1.2566), r = hy(x - cx, y - cy), w = ab(sin(a - k * 1.2566)) * r; return cos(a - k * 1.2566) < 0 ? 1 : mx(hy(w, z - 1.0) - 0.065 + 0.012 * r, r - 1.5, 0.3 - r) * 0.9; }, PLANK, [cx - 1.55, cy - 1.55, 0.85, cx + 1.55, cy + 1.55, 1.12], (x, y) => { const r = hy(x - cx, y - cy); S.v = 0.6 + grain(r, 1, 3) + (r > 1.35 ? 0.8 : 0); });
}
/** HER STERN DOOR, a hatch of planks that goes up between its posts. */
function sternDoor(k: number): void {
  const [d0, d1] = HOLD.door, x0 = HOLD.x1 - 0.02, up = 2.35 * k;
  st((x, y, z) => mx(ab(x - x0) - 0.07, d0 + 0.04 - y, y - d1 - (-0.04), z - 2.3 - up, up - z, -z), PLANK, [x0 - 0.1, d0, 0, x0 + 0.1, d1, 2.35 + up], (_x, y, z) => { const n = Math.floor((y - d0) / 0.3), f = (y - d0) / 0.3 - n, h = z - up; S.v = (h2(n, 1, 733) - 0.5) + (f < 0.12 ? -1.7 : 0) + grain(z, y, n & 7) + 0.1; if (ab(h - 0.4) < 0.08 || ab(h - 1.8) < 0.08) { S.m = IRON; S.v = ab(((y * 3.4) % 1) - 0.5) < 0.12 ? 1.6 : 0.3; } });
}
/** The boards nailed over his cabin's door; broken: their ends still on the posts. */
function boards(broken: boolean): void {
  const [b0, b1] = HOLD.boards, y1 = HOLD.cabin.y1;
  for (let n = 0; n < 5; n++) { const z0 = 0.2 + n * 0.3, t = (h2(n, 1, 734) - 0.5) * 0.24, gap = broken ? 0.55 + 0.25 * h2(n, 2, 734) : 0; st((x, y, z) => mx(ab(y - y1 - 0.12 - 0.02 * n) - 0.045, ab(z - z0 - t * (x - 74)) - 0.125, b0 - 0.16 - x, x - b1 - 0.16, gap ? gap - ab(x - 74 - 0.2 * (h2(n, 3, 734) - 0.5)) - 0.12 * ab(sin(z * 26)) : ab(x - 73.6 - 0.3 * n * 0.4) < 0.02 ? 0.02 : -1) * 0.8, PLANK, [b0 - 0.2, y1, z0 - 0.35, b1 + 0.2, y1 + 0.35, z0 + 0.35], (x, _y, z) => { S.v = (h2(n, 4, 734) - 0.5) * 1.3 + grain(x, z, n) + 0.5; if (hy(ab(x - 74) - 1.02, z - z0 - t * (x - 74)) < 0.045) { S.m = IRON; S.v = 0.6; } if (noise(x * 3, z * 9, 735) > 0.78) S.v -= 1.6; }); }
  if (broken) for (let n = 0; n < 5; n++) { const c = frame(73.2 + 0.42 * n, 80 + 0.35 * h2(n, 5, 734), 0.05, h2(n, 6, 734) * 3); add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - 0.4 + 0.12 * ab(sin(u * 20)), ab(u) - 0.11, ab(h) - 0.04) * 0.8; }, m: PLANK, box: [72.6, 79.4, 0, 75.8, 81, 0.15], stand: false, paint: () => { S.v = 0.6; } }); }
}
/** THE LAMP under her middle beam, hung on a hook: so far out of the upright, toward the eye or from it. */
export const LAMP_AT = [64.6, 81, 3.3];
function lamp(k: number): void {
  const [lx, ly, lz] = LAMP_AT, a = k * 0.66, dy = sin(a), dz = cos(a), L = 1.05, cy = ly + dy * L, cz = lz - dz * L;
  st((x, y, z) => { const u = (y - ly) * dy + (lz - z) * dz, w = (y - ly) * dz - (lz - z) * dy, h = L + 0.16 - u, r = hy(x - lx, w); return mn(mx(hy(x - lx, w) - 0.03, -u, u - L + 0.3), mx(r - 0.17 + 0.3 * mx(0, h - 0.3), ab(h - 0.38) - 0.06), mx(r - 0.18, ab(h - 0.02) - 0.05), mx(ab(ab(x - lx) - 0.11) - 0.02, ab(ab(w) - 0.11) - 0.02, ab(h - 0.18) - 0.16)) * 0.8; }, IRON, [lx - 0.3, mn(ly, cy) - 0.35, cz - 0.4, lx + 0.3, mx(ly, cy) + 0.35, lz + 0.05], () => { S.v = 0.4; });
  st((x, y, z) => { const u = (y - ly) * dy + (lz - z) * dz, w = (y - ly) * dz - (lz - z) * dy, h = L + 0.16 - u; return mx(hy(x - lx, w) - 0.11, ab(h - 0.18) - 0.14); }, LAMP, [lx - 0.3, mn(ly, cy) - 0.35, cz - 0.4, lx + 0.3, mx(ly, cy) + 0.35, lz], (x, y, z) => { S.glow = 8 - 9 * mn(0.5, hy(x - lx, y - cy, z - cz)); });
}
/** ONE LINK OF A SHIP'S MOORING CHAIN, as long as a man is high: dark iron forged flat, its edges worn bright, the bar across its middle; rust only where link sits in link, and run down from
 *  there; barnacles and weed on some. `up`: on its edge. `wet`: it lies in a pool. */
export function link(x0: number, y0: number, z0: number, yaw: number, up: boolean, pitch = 0, wet = false): void {
  const Q = frame(x0, y0, z0, yaw, 0, pitch), k0 = h2(Math.floor(x0 * 31), Math.floor(y0 * 31), 835), k1 = h2(Math.floor(x0 * 31), Math.floor(y0 * 31), 836);
  const in3 = (x: number, y: number, z: number): [number, number, number, number] => { const [s, u, h] = Q(x, y, z), k = up ? h : u, o = up ? u : h; return [s, k, o, hy(mx(ab(s) - 0.34, 0), k) - 0.29]; };
  add({ f: (x, y, z) => { const [s, k, o, e] = in3(x, y, z), a = ab(e), b = ab(o); return mn(mx(a - 0.125, b - 0.11, (a + b) * 0.7071 - 0.128), mx(ab(s) - 0.085 - 0.12 * mx(0, ab(k) - 0.1), ab(k) - 0.27, b - 0.075)) * 0.85; }, m: ROCK, box: [x0 - 0.9, y0 - 0.9, mn(-0.4, z0 - 0.7), x0 + 0.9, y0 + 0.9, z0 + 0.8], stand: false, paint: (x, y, z) => {
    const [s, k, o, e] = in3(x, y, z), a = ab(e), b = ab(o), bar = ab(s) < 0.11 && ab(k) < 0.2, dent = noise(s * 4 + k0 * 9, k * 4 + o * 3 + 5, 837);
    S.m = ROCK; S.v = -1.35 + (dent > 0.66 ? 0.6 : dent < 0.3 ? -0.6 : 0) + (a > 0.07 && b > 0.065 && !bar ? 1.5 : 0) + (bar ? -0.35 : 0) + (wet ? -0.7 : 0);
    // (rust: in the joints, and in streaks from them)
    const joint = ab(s) - 0.4 - 0.12 * noise(k * 9, o * 9 + k1 * 7, 838);
    if ((joint > 0 && e < 0.05) || (ab(s) > 0.22 && noise(s * 2.2 + k1 * 5, k * 13 + o * 11, 839) > 0.74)) { S.m = IRON; S.v = -0.7 + (a > 0.07 && b > 0.065 ? 0.9 : 0); }
    if (k0 < 0.3 && noise(x * 9 + 3, y * 9 + z * 6, 840) > 0.56) { S.m = WEED; S.v = (noise(x * 17, y * 17 + z * 9, 841) - 0.5) * 2 - 0.4; } else if (k0 > 0.66 && noise(x * 7, y * 7 + z * 5, 842) > 0.6) { const c = noise(x * 21, y * 21 + z * 19, 843); if (c > 0.5) { S.m = SHELL; S.v = c > 0.64 ? -1.2 : -2.6; } }
  } });
}
/** THE TWO POSTS at the way in to him, as thick as he is: roped, an iron ring round each. */
const POSTS = [[52.5, 31.9], [52.9, 37.3]];
export function bollards(): void {
  for (const [px, py] of POSTS) st((x, y, z) => mx(hy(x - px, y - py) - 0.36 + 0.02 * z - (z > 0.35 && z < 0.8 ? 0.05 : 0) - (ab(z - 1.25) < 0.08 ? 0.06 : 0), z - 1.75 - 0.05 * sin(x * 13) * cos(y * 11), -z - 0.2) * 0.9, TIMBER, [px - 0.5, py - 0.5, -0.2, px + 0.5, py + 0.5, 1.85], (x, y, z) => {
    const a = Math.atan2(y - py, x - px); S.v = grain(z, a * 1.3, 3) + (z > 1.68 ? 1.3 : 0.1);
    if (z > 0.35 && z < 0.8) { S.m = ROPE; S.v = ab((((z * 9 + a / 6.283) % 1) + 1) % 1 - 0.5) < 0.17 ? -1 : 0.4; } else if (ab(z - 1.25) < 0.08) { S.m = IRON; S.v = 0.6; } else if (z < 0.3 + 0.2 * noise(a * 2, 3, 899)) { S.m = WEED; S.v = (noise(a * 9, z * 5, 900) - 0.5) * 2; }
  });
}
/** THE SAME CHAIN SHUTS THE WAY IN TO HIM: out of the sand and tight from post to post, twice (`k` 1), half up, or, when he is gone, lying there slack. */
export function gateChain(k: number, slack = false): Put[] {
  return taken(() => {
    const [a, b] = POSTS, L = hy(b[0] - a[0], b[1] - a[1]) - 0.7, ux = (b[0] - a[0]) / (L + 0.7), uy = (b[1] - a[1]) / (L + 0.7), n = 6;
    for (let r = 0; r < (slack ? 1 : 2); r++) for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, arch = sin(t * Math.PI), s0 = 0.35 + L * t, side = slack ? 0.55 * sin(i * 2.1) : 0;
      const z = slack ? 0.08 : mx(-0.4, (r ? 0.62 : 1.3) - 0.14 * arch - (1 - k) * (r ? 1.1 : 1.0) * (0.35 + 0.65 * arch));
      const yaw = Math.atan2(uy, ux) + (slack ? 0.5 * cos(i * 2.1) : 0), pitch = slack ? 0 : Math.atan2(-(0.14 + (1 - k) * 0.65) * Math.PI * cos(t * Math.PI), L);
      link(a[0] + ux * s0 - uy * side, a[1] + uy * s0 + ux * side, z, yaw, (i + r) % 2 === 1, pitch);
    }
  }).map((q) => ({ ...q, stand: !slack, d: slack ? undefined : 52.7 + 34.6 }));
}
/** A WRECKERS' HOUSE: a ship's boat turned over, a door sawn in her, light behind it, a stove's pipe through her bottom. */
export function house(cx: number, cy: number, yaw: number, L: number): void {
  const c = frame(cx, cy, 0, yaw), W = L * 0.44, H = L * 0.46, r = L + 0.5, D = 0.12 * L;
  const at = (s: number, u: number, h: number): [number, number] => { const k = ab(s) / L, b = W * mx(0.02, 1 - k ** 2.6) ** 0.72, t = H * (1 - 0.34 * k ** 4), a = Math.atan2(mx(0, h) / t, ab(u) / b); return [(hy(ab(u) / b, mx(0, h) / t) - 1) * mn(b, t) * 0.9, (a / 1.5708) * 7]; };
  const door = (s: number, u: number, h: number, g = 0): number => mx(ab(s - D) - 0.44 - g, h - 1.12 - g, -u), B = [cx - r, cy - r, -0.1, cx + r, cy + r, H + 1.3];
  st((x, y, z) => { const [s, u, h] = c(x, y, z), [e, n] = at(s, u, h); return mx(ab(e + 0.05 - 0.05 * (1 - (n - Math.floor(n)))) - 0.055, ab(s) - L, -h, -door(s, u, h)) * 0.55; }, PLANK, B, (x, y, z) => {
    const [s, u, h] = c(x, y, z), [, q] = at(s, u, h), n = Math.floor(q), f = q - n;
    S.v = (h2(n, Math.floor(s / 1.5 + n * 0.4), 861) - 0.5) + (f < 0.13 ? -1.9 : f > 0.82 ? 0.6 : 0) + grain(s, h, n & 7) - 0.2;
    if (n === 5) { S.m = PAINT; S.v += noise(s * 3, h * 5, 862) > 0.5 ? -1.4 : 0.8; } else if (n === 2 && noise(s * 1.4, 3, 863) > 0.6) { S.m = SAIL; S.v = noise(s * 6, h * 6, 864) - 0.6; } else if (h < 0.2 + 0.25 * noise(s * 2, 2, 865)) { S.m = WEED; S.v = (noise(s * 9, h * 5, 866) - 0.5) * 2; }
  });
  st((x, y, z) => { const [s, u, h] = c(x, y, z), k = ab(s) / L, e = at(s, u, h)[0]; return mn(mx(ab(u) - 0.08, ab(h - H * (1 - 0.34 * k ** 4) - 0.05) - 0.1, ab(s) - L * 0.94), mx(ab(u) - 0.1, ab(ab(s) - L + 0.02) - 0.11, h - H * 0.72, -h), mx(ab(door(s, u, h, 0.04)) - 0.06, ab(e + 0.02) - 0.1, -h)) * 0.55; }, TIMBER, B, (x, y, z) => { const [s, u, h] = c(x, y, z); S.v = grain(s, h, 3) + 0.6; if (door(s, u, h, 0.14) < 0) S.m = PAINT; });
  st((x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s - D) - 0.42, ab(u - W * 0.42) - 0.05, h - 1.1, -h); }, LAMP, B, (x, y, z) => { const [s, , h] = c(x, y, z); S.glow = 6.4 - 3.2 * hy((s - D) * 1.2, h - 0.7) - (h < 0.5 && ab(s - D - 0.12) < 0.13 ? 4 : 0); });
  st((x, y, z) => { const [s, u, h] = c(x, y, z); return mn(mx(hy(s + L * 0.42, u + 0.18) - 0.09, h - H - 0.7, 0.4 - h), mx(hy(s + L * 0.42, u + 0.18) - 0.17, ab(h - H - 0.78) - 0.04)); }, IRON, B, (_x, _y, z) => { S.v = ab(z - H - 0.3) < 0.05 ? 0.8 : -0.2; });
  const q = [cx - sin(yaw) * (W + 0.8) + cos(yaw) * D, cy + cos(yaw) * (W + 0.8) + sin(yaw) * D]; A.lamp(q[0], q[1], 0.9, 3.4, 0.9, { fall: 2.4, dark: true });
}
/** THE SIGNAL FIRE they call ships in with: spars and ribs leaned together, the embers in it; its flames are godot's. */
export function pyre(cx: number, cy: number): void {
  for (let i = 0; i < 13; i++) {
    const a = i * 0.4833 + 0.3 * h2(i, 1, 891), r = 1.0 + 0.45 * h2(i, 2, 891), h = 1.5 + 1.0 * h2(i, 3, 891), p = [cx + r * cos(a), cy + r * sin(a), 0], q = [cx - 0.16 * cos(a), cy - 0.16 * sin(a), h], w = 0.08 + 0.05 * h2(i, 4, 891);
    add({ f: (x, y, z) => capsule(x, y, z, p, q, w, w * 0.8), m: TIMBER, box: [0, 1].map((k) => mn(p[k], q[k]) - 0.2).concat(-0.1, [0, 1].map((k) => mx(p[k], q[k]) + 0.2), h + 0.2), stand: true, d: cx + cy + 0.3 * (cos(a) + sin(a)), paint: (x, y, z) => { const c = z / h; S.v = grain(z, x + y, i & 7) + (c > 0.35 ? -2.2 : 0.2); if (c > 0.3 && noise(x * 7, z * 6, 892) > 0.62) { S.m = LAMP; S.glow = 3 + 2.4 * noise(x * 11, z * 9, 893); } } });
  }
  add({ f: (x, y, z) => { const r = hy(x - cx, y - cy) / 1.15; return (z - (r < 1 ? 0.22 * (1 - r * r) * (0.6 + 0.8 * noise(x * 4, y * 4, 894)) - 0.004 : -0.06)) * 0.6; }, m: LAMP, box: [cx - 1.2, cy - 1.2, -0.05, cx + 1.2, cy + 1.2, 0.35], stand: false, paint: (x, y) => { const r = hy(x - cx, y - cy), n = noise(x * 6, y * 6, 895); if (n > 0.5 - 0.25 * r) { S.m = TIMBER; S.v = -2.6 + n; } else S.glow = 6 - 3.4 * r; } });
  A.lamp(cx, cy, 1.5, 7.5, 1.3, { fall: 2.2, dark: true });
}
/** A RACK to dry on: two crossed pairs of spars, a pole between, what hangs over it: a torn sail, or a net. */
export function rack(cx: number, cy: number, yaw: number, L: number, net: boolean): void {
  const c = frame(cx, cy, 0, yaw), R = L + 0.7, B = [cx - R, cy - R, 0, cx + R, cy + R, 2];
  st((x, y, z) => { const [s, u, h] = c(x, y, z), e = ab(s) - L + 0.15; return mn(hy(e, u * 0.93 - (h - 1.55) * 0.36) - 0.06, hy(e, u * 0.93 + (h - 1.55) * 0.36) - 0.06, mx(hy(u, h - 1.62) - 0.055, ab(s) - L - 0.1)) * 0.85 + (h > 1.9 ? 0.2 : 0); }, TIMBER, B, (x, y, z) => { const [s, , h] = c(x, y, z); S.v = grain(h + s, 1, 2) + 0.4; });
  st((x, y, z) => { const [s, u, h] = c(x, y, z), n = Math.floor((s + L) * 1.4), long = 0.7 + 0.55 * h2(n, L * 10, 896), w = 0.05 + 0.13 * (1.62 - h) + 0.03 * sin(s * 9); if (net) { const g = 0.19, a = ab((((s + h) / g) % 1 + 1) % 1 - 0.5), b = ab((((s - h) / g) % 1 + 1) % 1 - 0.5); return mx(ab(ab(u) - w) - 0.03, h - 1.68, 1.68 - long - h, ab(s) - L + 0.3, mn(a, b) * g - 0.024) * 0.5; } return mx(ab(ab(u) - w) - 0.03, h - 1.68, 1.68 - long - h, ab(s) - L + 0.3) * 0.6; }, net ? ROPE : SAIL, B, (x, y, z) => { const [s, , h] = c(x, y, z); S.v = (noise(s * 3, h * 4, 897) - 0.5) * 1.8 + (net ? 0 : ab(((s * 1.4 + 9) % 1) - 0.5) > 0.44 ? -1.2 : 0); });
}
/** AN ANCHOR lying flat, one of a row sorted by size. */
export function anchor(cx: number, cy: number, yaw: number, k: number): void {
  const c = frame(cx, cy, 0.09, yaw);
  add({ f: (x, y, z) => { const [s0, u0, h0] = c(x, y, z), s = s0 / k, u = u0 / k, h = h0 / k, arm = mx(ab(hy(s - 0.35, u) - 0.62) - 0.085 + 0.03 * ab(u), 0.55 - s, ab(h) - 0.09); return mn(mx(hy(u, h) - 0.075, ab(s) - 1.0), arm, mx(ab(ab(u) - 0.56) - 0.17 + 0.8 * mx(0, s - 0.6), ab(s - 0.6) - 0.16, ab(h) - 0.05), mx(hy(s + 0.78, h - 0.05) - 0.07, ab(u) - 0.62), mx(ab(hy(s + 1.14, u) - 0.13) - 0.035, ab(h) - 0.04)) * k * 0.8; }, m: IRON, box: [cx - 1.4 * k, cy - 1.4 * k, -0.05, cx + 1.4 * k, cy + 1.4 * k, 0.4], stand: false, paint: (x, y, z) => { const [s] = c(x, y, z); S.v = 0.3 + (noise(x * 7, y * 7, 898) - 0.5) * 1.6; if (ab(s / k + 0.78) < 0.1) { S.m = TIMBER; S.v = 0.4; } } });
}
/** All that moves along the way, but the chain that leads. `chests`: where, turned how far. */
export function rooms(chests: number[][], casks: number[][], boatAt: number[]): Mover[] {
  const M: Mover[] = [], put = (kind: string, i: number, x: number, y: number, steps: ((() => void) | null)[]): void => { M.push({ kind, i, x, y, steps: steps.map((f) => (f ? taken(f) : null)) }); };
  chests.forEach(([x, y, yaw], i) => put('prop', i, x, y, [() => chest(x, y, yaw, false), () => chest(x, y, yaw, true)]));
  const [bx, by, bw, bl] = boatAt;
  put('prop', 10, bx, by, [() => boat(bx, by, bw, bl), () => boat(bx - 1.5, by - 1.7, bw, bl, 2.86, 0.98)]);
  put('boat', 0, bx, by, [null, () => boat(bx - 0.4, by - 0.5, bw, bl, 0.75, 0.3), () => boat(bx - 0.9, by - 1.0, bw, bl, 1.5, 0.75), () => boat(bx - 1.3, by - 1.5, bw, bl, 2.3, 1.1)]);
  put('prop', 11, 74, HOLD.cabin.y1 + 0.1, [() => boards(false), () => boards(true)]);
  put('prop', 12, CAPSTAN[0], CAPSTAN[1], [0, 1].map((k) => () => capstan(CAPSTAN[0], CAPSTAN[1], k * 0.6)));
  put('capstan', 0, CAPSTAN[0], CAPSTAN[1], [null, ...[0, 1, 2, 3, 4, 5].map((k) => () => capstan(CAPSTAN[0], CAPSTAN[1], (k * 1.2566) / 6))]);
  put('door', 1, HOLD.x1, 81.5, [0, 1, 2, 3, 4, 5, 6].map((k) => () => sternDoor(k / 6)));
  put('lamp', 0, LAMP_AT[0], LAMP_AT[1], [-3, -2, -1, 0, 1, 2, 3].map((k) => () => lamp(k / 3)));
  put('roll', 0, 60, 81, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => () => caskAt(60, 81, 0.38, 0.38, (k * Math.PI) / 4, 40)));
  casks.forEach(([x, y, lie], i) => put('prop', 20 + i, x, y, [() => (lie ? caskAt(x, y, 0.33, 0.35, h2(i, 1, 741) * 6, 70 + i) : upright(x, y, 70 + i)), () => staves(x, y, i)]));
  M.push({ kind: 'door', i: 0, x: 52.5, y: 34.5, steps: [gateChain(1), gateChain(0.45), null] }, { kind: 'slack', i: 0, x: 52.5, y: 34.5, steps: [null, gateChain(0, true)] });
  return M;
}
export const CAPSTAN = [70.5, 83.5];
function upright(cx: number, cy: number, seed: number): void {
  const r = 0.35, L = r * 1.32;
  st((x, y, z) => { const q = hy(x - cx, y - cy), a = z - L + 0.08, b = r * (1 - 0.2 * (a / L) ** 2); return mx(q - b, ab(a) - L, -(mx(q - b + 0.05, L - 0.06 - a))) * 0.85; }, PLANK, [cx - 0.42, cy - 0.42, -0.1, cx + 0.42, cy + 0.42, 0.92], (x, y, z) => { const a = z - L + 0.08, an = Math.atan2(y - cy, x - cx) * 2.6 + 20, n = Math.floor(an); if (ab(ab(a) - L * 0.62) < 0.045 || ab(ab(a) - L * 0.93) < 0.045) { S.m = IRON; S.v = 0.4; return; } S.v = (h2(n, seed, 551) - 0.5) * 1.2 + (an - n < 0.13 ? -1.1 : 0.1) + (z < 0.2 ? -0.7 : 0); });
}
/** (what is left of a broken one) */
function staves(cx: number, cy: number, seed: number): void {
  for (let i = 0; i < 6; i++) { const a = h2(i, seed, 742) * 6.28, c = frame(cx + 0.42 * cos(i * 1.05), cy + 0.42 * sin(i * 1.05), 0.03, a); add({ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - 0.36, ab(u) - 0.075, ab(h - 0.05 * (s * 2) ** 2) - 0.03) * 0.8; }, m: PLANK, box: [cx - 1, cy - 1, -0.05, cx + 1, cy + 1, 0.2], stand: false, paint: () => { S.v = (h2(i, seed, 743) - 0.5) * 1.6 + 0.3; } }); }
  add({ f: (x, y, z) => mx(ab(hy(x - cx - 0.1, y - cy + 0.1) - 0.3) - 0.03, ab(z - 0.05) - 0.03), m: IRON, box: [cx - 0.6, cy - 0.6, 0, cx + 0.6, cy + 0.6, 0.1], stand: false, paint: () => { S.v = 0.2; } });
}
void capsule; void SAND; void SHELL;
