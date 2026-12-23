// FLOOR 15, FIRST PICTURES: what the library could become (made solid: solid/world.ts knows how; tools/solid_places.ts bakes it).
//   THE HALL OF FACES (`faces`): busts of the city's great where the shelves were, and over every face one black stroke; the high windows are
//     daubed black too, and the grey day falls in only where the brush missed. His hall: stone judges in tiers, all struck out.
//   THE BLACKWORKS (`works`): the same rooms, where the Order boils its ink (face_works.ts).
// The map is today's, tile for tile. Everybody here is invented: heads are made of a few numbers (`WHO`).
import * as A from './solid/world';
import type { Layout, RGB, Skin, Stuff } from './solid/world';
import { box, capsule, h2, noise, oct } from './solid/shapes';
import type { F3 } from './solid/shapes';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot;

// --- the stuffs ---
export const FLOOR = 0, MARBLE = 1, WALL = 2, STONE = 3, GILT = 4, INK = 5, PAINT = 6, FLESH = 7, MIST = 8;
export const STUFFS: Stuff[] = [
  /* floor  */ { tones: [[22, 22, 38], [36, 40, 56], [56, 64, 80], [74, 84, 98], [98, 108, 118], [130, 138, 142], [172, 177, 174], [212, 213, 204], [244, 243, 232]] },
  /* marble */ { tones: [[31, 29, 48], [53, 54, 76], [84, 88, 108], [117, 122, 138], [150, 154, 165], [183, 186, 190], [212, 212, 210], [235, 233, 225], [253, 251, 243]] },
  /* damask */ { tones: [[28, 13, 32], [45, 17, 40], [68, 23, 46], [92, 31, 50], [118, 42, 54], [148, 62, 62], [180, 94, 82], [210, 138, 116], [238, 194, 168]] },
  /* stone  */ { tones: [[27, 20, 34], [43, 33, 47], [63, 50, 60], [87, 71, 77], [114, 98, 99], [144, 130, 126], [178, 166, 156], [210, 200, 186], [242, 235, 220]] },
  /* gilt   */ { tones: [[34, 20, 38], [56, 33, 42], [84, 51, 44], [118, 76, 46], [154, 106, 52], [192, 143, 66], [226, 184, 96], [248, 222, 150], [255, 247, 216]] },
  /* ink    */ { tones: [[17, 16, 29], [20, 19, 35], [25, 24, 43], [33, 33, 56], [46, 48, 76], [68, 74, 106], [110, 120, 148], [170, 182, 200], [234, 242, 248]] },
  /* paint  */ { tones: [[26, 22, 34], [36, 34, 44], [50, 48, 52], [66, 66, 62], [88, 88, 76], [116, 114, 94], [148, 144, 118], [186, 180, 150], [226, 220, 192]] },
  /* flesh  */ { tones: [[40, 22, 36], [66, 36, 44], [98, 56, 54], [132, 82, 68], [164, 112, 88], [194, 146, 114], [218, 180, 146], [238, 212, 182], [250, 236, 214]] },
  /* mist   */ { tones: [[40, 40, 56], [47, 47, 65], [55, 56, 75], [64, 66, 86], [75, 78, 98], [89, 93, 112], [107, 111, 128], [131, 135, 148], [164, 167, 174]] },
];
const day = (c: RGB): RGB => c;

// --- the brush ---
/** One pull of a wide brush, seen along itself: s from 0 to 1, t across from -1 to 1. Full at first, dry and hairy at its end. */
export function brushed(s: number, t: number, seed: number, dry = 0.55): boolean {
  if (s < -0.02 || s > 1.06) return false;
  const hair = Math.floor((t + 2) * 13), a = h2(hair, seed, 1), wob = (noise(s * 5, seed, 2) - 0.5) * 0.16;
  if (ab(t + wob) > 0.93 + 0.1 * noise(s * 9, hair * 0.7, seed)) return false;
  if (s < 0.05 * noise(t * 5, seed, 3)) return false;
  const end = 1.04 - 0.3 * a * a - 0.12 * noise(t * 3, seed, 4);
  if (s > end) return false;
  // (past `dry` the hairs part: long thin gaps along it)
  if (s > dry) { const k = (s - dry) / (1.04 - dry); if (noise(s * 3.2 + a * 9, hair * 1.7, seed + 5) < 0.18 + k * 0.42 && a < 0.35 + 0.5 * k) return false; }
  return !(a > 0.93 && s > 0.12); // (one or two hairs that never touched)
}

// --- the windows ---
/** A TALL WINDOW DAUBED BLACK, in its own wall: `a` across it (0 its middle), `b` up it (0 its sill), w wide, h high. True where the day comes in. */
export function daubed(a: number, b: number, w: number, h: number, seed: number, cover = 1): boolean {
  const r = w / 2, up = b - (h - r);
  if (ab(a) > r || b < 0 || (up > 0 && hy(a, up) > r)) return false;
  // its leading
  const lead = 0.028 * (w / 2.4) + 0.012;
  if (ab(a) < lead * 1.3 || ab(ab(a) - r * 0.52) < lead * 0.7 || (up < 0 && ab(b / (w * 0.42) - Math.round(b / (w * 0.42))) * w * 0.42 < lead) || ab(up) < lead * 1.4) return false;
  // four or five pulls of the brush, slantwise, each beside the last: the day is what lies between them and past their ends
  const n = Math.round(h / (w * 0.36));
  for (let i = 0; i < n; i++) {
    const back = i & 1, tilt = 0.2 + 0.16 * (h2(i, seed, 11) - 0.5), y0 = ((i + 0.42 + 0.26 * (h2(i, seed, 12) - 0.5)) / n) * h * 1.02, hw = (h / n) * (0.37 + 0.1 * h2(i, seed, 13)) * cover;
    const from = -r * (1.06 - 0.35 * h2(i, seed, 14)), long = w * (0.94 + 0.1 * h2(i, seed, 15)), aa = back ? -a : a;
    const bow = 0.09 * w * Math.sin(((aa - from) / long) * 3.1) * (h2(i, seed, 16) < 0.5 ? 1 : -0.6);
    const s = (aa - from) / long, t = (b - y0 - a * tilt * (back ? 1 : 0.55) - bow) / hw;
    if (brushed(s, t, seed * 7 + i, 0.4)) return false;
    // (it ran: thin black runs down the bright places under it)
    for (let q = 0; q < 3; q++) { const ua = from + long * h2(i * 5 + q, seed, 17), len = h * (0.05 + 0.22 * h2(i * 5 + q, seed, 18)), yb = y0 + (back ? -ua : ua) * tilt * 0.6 - hw * 0.7; if (ab(aa - ua) < 0.016 * w && b < yb && b > yb - len) return false; }
  }
  return true;
}
/** The day through a window in a wall x = p (its middle at y, its sill at z): where it falls on the floor; `away`: a window higher than the
 *  picture, so that nothing stands in its way. */
function dayFrom(p: number, y: number, z: number, w: number, h: number, seed: number, cover = 1): void {
  const at = (X: number, Y: number): [number, number] => { const zz = (X - p) / A.AX; return [Y - A.AY * zz - y, zz - z]; };
  const x0 = p + z * A.AX, x1 = p + (z + h) * A.AX, ys = [y - w / 2 + A.AY * z, y + w / 2 + A.AY * z, y - w / 2 + A.AY * (z + h), y + w / 2 + A.AY * (z + h)];
  A.open({ x0, x1, y0: mn(...ys), y1: mx(...ys), f: (X, Y) => { const [a, b] = at(X, Y); return daubed(a, b, w, h, seed, cover); }, hull: (X, Y) => { const [a, b] = at(X, Y); return ab(a) < w / 2 && b > 0 && b < h; } });
}
/** SPLASHES of day: where drops were flicked off a pane the light still comes: small, hard, of three sizes. */
export function window(face: 'x' | 'y', p: number, c: number, z: number, w: number, h: number, seed: number, pane = 8, light = true): void {
  const T = A.onFace(face, p), r = w / 2;
  const inn = (u: number, zz: number, g: number): number => mx(ab(u - c) - r - g, z - g - zz, zz > z + h - r ? hy(u - c, zz - z - h + r) - r - g : -1);
  const B = (g: number, w0: number, w1: number): number[] => A.faceBox(face, p, c - r - g, w0, z - g, c + r + g, w1, z + h + g);
  // its stone: a deep splay and a plain band round it
  A.carve(T((u, ww, zz) => mx(inn(u, zz, 0), -ww - 0.26)), B(0, -0.3, 0.2));
  A.add({ f: T((u, ww, zz) => mx(inn(u, zz, 0.17), -inn(u, zz, 0), ww - 0.09, -ww - 0.1)), m: STONE, box: B(0.17, -0.1, 0.09) });
  A.add({ f: T((u, ww, zz) => mx(ab(u - c) - r - 0.3, ab(zz - z + 0.12) - 0.1, ww - 0.24, -ww - 0.1)), m: STONE, box: B(0.32, -0.1, 0.24) });
  // the glass: black where he painted, white where he did not
  A.add({ clear: true, f: T((u, ww, zz) => mx(inn(u, zz, 0), ab(ww + 0.22) - 0.03)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, on = daubed(u, zz - z, w, h, seed);
    S.raw = on ? pane : daubed(u + 0.05, zz - z + 0.04, w, h, seed) ? 4 : noise(u * 3, zz * 3, seed) > 0.68 ? 2 : 1;
    return on ? MARBLE : INK;
  }, box: B(0, -0.26, -0.18) });
  if (face === 'x' && light) {
    // (the light's own way through the wall behind the pane)
    A.carve((x, y, zz) => { const k = (p - x) / A.AX; return k < -0.3 ? 9 : mx(inn(y - A.AY * k, zz - k, 0.02), x - p - 0.3) * 0.5; }, [p - 6, c - r - 1, z, p + 0.3, c + r + 3.4, 9], true);
    dayFrom(p, c, z, w, h, seed);
  }
}

// --- the heads ---
type Head = { hair: number; beard: number; jaw: number; long: number; nose: number; brow: number; age: number; cap: number };
/** TWELVE OF THE CITY'S GREAT, made up: hair 0 none, 1 cropped, 2 long and straight, 3 a knot on the crown, 4 thick curls, 5 plaits round the head;
 *  beard 0 none, 1 short, 2 long, 3 moustache; cap 0 none, 1 a flat hat, 2 a hood that lies on the shoulders, 3 a chain of office. */
export const WHO: Head[] = [
  { hair: 1, beard: 0, jaw: 1.06, long: 1, nose: 1, brow: 1, age: 0, cap: 3 },
  { hair: 3, beard: 0, jaw: 0.86, long: 1, nose: 0.8, brow: 0.6, age: 0, cap: 0 },
  { hair: 1, beard: 2, jaw: 1, long: 1.04, nose: 1.15, brow: 1.2, age: 1, cap: 0 },
  { hair: 2, beard: 0, jaw: 0.9, long: 1.03, nose: 0.9, brow: 0.7, age: 0, cap: 0 },
  { hair: 1, beard: 3, jaw: 1.12, long: 0.97, nose: 1.2, brow: 1.2, age: 1, cap: 3 },
  { hair: 5, beard: 0, jaw: 0.94, long: 0.98, nose: 0.95, brow: 0.8, age: 1, cap: 0 },
  { hair: 4, beard: 1, jaw: 1.04, long: 1, nose: 1.05, brow: 1, age: 0, cap: 0 },
  { hair: 0, beard: 0, jaw: 0.98, long: 1.07, nose: 1.25, brow: 1.1, age: 1, cap: 3 },
  { hair: 4, beard: 0, jaw: 0.88, long: 0.98, nose: 0.85, brow: 0.6, age: 0, cap: 0 },
  { hair: 2, beard: 2, jaw: 1.05, long: 1.03, nose: 1.1, brow: 1.1, age: 1, cap: 0 },
  { hair: 1, beard: 0, jaw: 0.92, long: 1, nose: 0.9, brow: 0.8, age: 0, cap: 2 },
  { hair: 1, beard: 1, jaw: 1.1, long: 0.98, nose: 1.1, brow: 1.2, age: 0, cap: 0 },
];
const egg = (u: number, w: number, z: number, a: number, b: number, c: number): number => (hy(u / a, w / b, z / c) - 1) * mn(a, b, c);
/** A head, its chin at z 0.5 and its crown near 1, looking toward +w. Cut in planes: brow, cheeks, jaw, a nose with a ridge, eyes set deep. */
export function head(u: number, w: number, z: number, H: Head): number {
  const a = ab(u), zz = (z - 0.76) / (H.long * 1.24), low = mx(0, mn(1, (0.02 - zz) / 0.25));
  const rx = 0.183 * (1 - low * (1 - 0.68 * H.jaw)), front = 0.196 - low * 0.012;
  if (a > 0.45 || ab(w) > 0.5 || zz < -0.6 || zz > 0.5) return mx(a - 0.3, ab(w) - 0.32, ab(zz) - 0.4);
  let d = mx(egg(a, w - 0.005, zz, 0.2, 0.205, 0.262), a - rx, (a * 0.62 + w * 0.79) - 0.212 + low * 0.018, w - front, -zz - 0.25, zz - 0.236 + (a + ab(w)) * 0.24);
  // the brow's ledge, the cheek bones, the hollow of the eye, the nose, lips, chin
  d = mn(d, mx(ab(zz - 0.062) - 0.022, a - 0.142, ab(w - 0.12) - 0.09 - 0.012 * H.brow));
  d = mx(d, -mx(egg(a - 0.077, w - 0.212, zz - 0.012, 0.055, 0.062, 0.043), -9));
  d = mn(d, egg(a - 0.077, w - 0.155, zz - 0.006, 0.033, 0.03, 0.024));
  d = mn(d, mx(a - 0.024 - mx(0, -zz + 0.02) * 0.2, zz - 0.055, -0.088 - zz, w - 0.2 - (0.055 - zz) * 0.34 * H.nose, 0.1 - w));
  d = mn(d, mx(a - 0.062 + ab(zz + 0.148) * 0.8, ab(zz + 0.148) - 0.03, ab(w - 0.15) - 0.062));
  d = mx(d, -mx(a - 0.066, ab(zz + 0.147) - 0.0075, 0.15 - w));
  if (H.age) d = mx(d, -mx(ab(a - 0.082 + (zz + 0.1) * 0.35) - 0.008, ab(zz + 0.1) - 0.055, 0.12 - w));
  d = mn(d, box(a, w, zz, rx + 0.008, -0.01, -0.02, 0.018, 0.032, 0.045));
  const face = mx(0.1 - w, zz - 0.14 - 0.03 * (1 - ab(a) * 4));
  // hair
  if (H.hair) {
    const wave = 0.008 * Math.sin((H.hair === 2 ? a * 46 : hy(a, w) * 34 + zz * 40 + Math.atan2(w, u) * 5));
    let k = mx(egg(a, w + 0.012, zz - 0.02, 0.212, 0.212, 0.262) + wave + (w > 0.05 ? 0.013 : 0), zz - 0.256 + (a + ab(w + 0.02)) * 0.24, mn(0.02 - zz + w * 0.3, 9), mn(w - 0.07, 0.17 - zz));
    if (H.hair === 4) k = mn(k, mx(egg(a, w + 0.02, zz - 0.04, 0.238, 0.236, 0.262) + 0.02 * Math.sin(a * 40) * Math.sin(zz * 38) * 1.2, mn(w - 0.08, 0.16 - zz)));
    if (H.hair === 2) k = mn(k, mx(ab(a - 0.17) - 0.055, ab(w + 0.05) - 0.13, zz - 0.12, -0.36 - zz) + wave, mx(a - 0.2, ab(w + 0.16) - 0.06, zz - 0.1, -0.4 - zz) + wave);
    if (H.hair === 3) k = mn(k, egg(a, w + 0.07, zz - 0.29, 0.09, 0.09, 0.075), mx(ab(zz - 0.235) - 0.018, hy(a, w + 0.06) - 0.09));
    if (H.hair === 5) k = mn(k, mx(ab(hy(a / 0.2, (w + 0.02) / 0.21) - 1) * 0.2 - 0.04, ab(zz - 0.17 - w * 0.12) - 0.045) + 0.012 * Math.sin(Math.atan2(w, u) * 16 + zz * 30));
    d = mn(d, k * 0.8);
  }
  if (H.beard === 1 || H.beard === 2) d = mn(d, mx(a - 0.14 + mx(0, -zz - 0.2) * 0.42, ab(w - 0.13) - 0.085 + mx(0, -zz - 0.22) * 0.12, zz + 0.105 - a * 0.55, -zz - (H.beard === 2 ? 0.46 : 0.29)) * 0.8 + 0.007 * Math.sin(a * 60 + zz * 12));
  if (H.beard) d = mn(d, mx(a - 0.09, ab(zz + 0.11 + a * 0.3) - 0.02, ab(w - 0.19) - 0.03));
  if (H.cap === 1) d = mn(d, mx(hy(u, (w + 0.02) * 0.95) - 0.285, ab(zz - 0.19 - u * 0.12) - 0.035), mx(hy(u, w + 0.02) - 0.22, ab(zz - 0.225 - u * 0.12) - 0.05));
  void face;
  return d;
}
/** A BUST, 1 high from the foot of its block to its crown: a cut chest in cloth, on a turned foot. */
export function bust(u: number, w: number, z: number, H: Head): number {
  const a = ab(u);
  if (z > 0.62 && a < 0.45) return mn(head(u, w, z, H), mx(hy(a, w) - 0.1, z - 0.7));
  const fold = 0.014 * Math.sin((u * 1.2 + z * 0.9) * 19);
  let d = mx(oct(u, w, 0.13 - mn(0.045, mx(0, z - 0.03) * 0.9)), z - 0.16);
  const sh = 0.5 - mx(0, a - 0.09) * 0.42 - a * a * 0.35;
  d = mn(d, mx(a - 0.16 - mn(0.17, mx(0, z - 0.1) * 1.3), ab(w - 0.0) - 0.155 + mx(0, a - 0.2) * 0.35 - (w > 0 ? 0.02 : 0), 0.13 + a * 0.12 - z, z - sh) * 0.82 + (w > 0 ? fold : 0));
  d = mn(d, mx(hy(a, w) - 0.098, z - 0.7, 0.4 - z));
  if (H.cap === 2) d = mn(d, mx(ab(hy(a / 1.25, w) - 0.16) - 0.06, ab(z - 0.47 - w * 0.12) - 0.075));
  if (H.cap === 3) d = mn(d, mx(ab(hy(a * 0.9, (z - 0.56) * 0.75) - 0.215) - 0.02, w - 0.2, 0.1 - w, z - 0.5), mx(oct(u, z - 0.265, 0.045), ab(w - 0.17) - 0.035));
  return mn(d, head(u, w, z, H));
}
/** Whether the stroke over a face lies here: (u, z) as it is painted, from the front: from one temple down over the eyes to past the jaw; it ran. */
export function struck(u: number, w: number, z: number, s: number, upTo = 1): boolean {
  if (w < -0.05) return false;
  const an = (0.62 + 0.3 * h2(s, 4)) * (h2(s, 3) < 0.4 ? -1 : 1), cs = Math.cos(an), sn = Math.sin(an), g = z - 0.765, q = (u * cs + g * sn * + 0.37) / 0.74, t = (g * cs - u * sn) / 0.1;
  if (q < upTo && brushed(an < 0 ? q : 1 - q, t, s, 0.84)) return true;
  for (let k = 0; k < 3; k++) {
    const a = -0.15 + 0.3 * h2(k, s, 5), l = 0.1 + 0.3 * h2(k, s, 6) ** 2;
    if ((a + 0.27) / 0.54 < upTo && ab(u - a) < 0.015 * (1 + h2(k, s, 7) * 0.6) && z < 0.765 + (a * sn) / cs && z > 0.765 + (a * sn) / cs - l) return true;
  }
  return false;
}
/** A thing of marble turned by `turn` toward +x from +y and leaned back by `back`, k high, its foot at (x, y, z). */
const put = (X: number, Y: number, Z: number, k: number, turn: number, back: number, f: F3): F3 => {
  const c = Math.cos(turn), s = Math.sin(turn);
  return (x, y, z) => { const p = (x - X) / k, q = (y - Y) / k, r = (z - Z) / k, u = p * c - q * s, w = p * s + q * c; return f(u, w + (r - 0.4) * back, r) * k * 0.8; };
};
export type Told = { who: number; stroke: number };
export function bustAt(x: number, y: number, z: number, k: number, turn: number, t: Told, o: { stand?: boolean; d?: number } = {}): void {
  const H = WHO[t.who % WHO.length], s = Math.round(x * 31 + y * 17 + z * 5), r = 0.52 * k;
  const seen = put(x, y, z, k, turn, 0.36, (u, w, zz) => (t.stroke > 0 && struck(u, w, zz, s, t.stroke) ? 1 : (zz > 0.55 && (w < 0.075 || zz > 0.975)) || zz < 0.48 ? 2 : 0));
  A.add({ f: put(x, y, z, k, turn, 0.36, (u, w, zz) => bust(u, w, zz, H)), m: (a, b, c) => { const q = seen(a, b, c) / (k * 0.8); if (q > 0.5 && q < 1.5) { S.lit = 2.4; return INK; } S.v = q > 1.5 ? -0.75 : 0.35; return MARBLE; }, box: [x - r, y - r, z, x + r, y + r, z + 1.32 * k], ...o });
}

// --- floor and walls ---
type Pool = { x: number; y: number; r: number; k: number };
let pools: Pool[] = [], rings: { x: number; y: number; r: number }[] = [], near = new Uint8Array(0);
export const ink = (x: number, y: number, r: number, k = 1): void => { pools.push({ x, y, r, k }); };
/** How deep in spilled ink a place is: below 1 in it. */
function inkAt(x: number, y: number): number {
  let s = 0;
  for (const p of pools) { const q = ((x - p.x) ** 2 + ((y - p.y) * p.k) ** 2) / (p.r * p.r); if (q < 6) s += 1 / (0.12 + q * q); }
  return s <= 0 ? 9 : 0.9 / s + (noise(x * 5, y * 5, 61) - 0.5) * 0.2 + (noise(x * 1.9, y * 1.9, 62) - 0.5) * 0.9;
}
function floorSkin(px: number, py: number, i: number, j: number): void {
  // GREAT SLABS of two tiles, a dark band let in between fields of them; quiet
  const n = 3, bi = Math.floor(i / n), bj = Math.floor(j / n), fx = px - bi * n, fy = py - bj * n, e = mn(fx, fy, n - fx, n - fy), s = h2(bi, bj, 3);
  let v = (s - 0.5) * 0.55 + (noise(px * 0.4, py * 0.4, 2) - 0.5) * 0.35;
  S.m = FLOOR;
  if (e < 0.022) v -= 0.8;
  else if (e < 0.06) v += fx < 0.06 || n - fy < 0.06 ? 0.5 : -0.25;
  else {
    const cr = ab(noise(px * 0.55 + 3, py * 0.55, 6) - 0.5), ve = ab(noise(px * 0.8 + py * 0.5, py * 0.9, 9) - 0.52);
    if (s > 0.66 && cr < 0.008) v -= 1.1; else if (ve < 0.012 && s < 0.6) v += 0.4;
  }
  for (const r of rings) {
    const q = hy(px - r.x, py - r.y);
    if (q > r.r + 0.3) continue;
    // HIS HALL: a round floor: rings, and rays from the middle
    v = (h2(Math.floor((Math.atan2(py - r.y, px - r.x) / 6.2832 + 0.5) * 24), Math.floor(q / 2.6), 5) - 0.5) * 0.6;
    const an = (Math.atan2(py - r.y, px - r.x) / 6.2832 + 0.5) * 24, ray = ab(an - Math.round(an)) * (q * 6.2832) / 24;
    for (const g of [r.r, r.r - 0.55, r.r * 0.62, r.r * 0.3]) if (ab(q - g) < (g === r.r - 0.55 ? 0.05 : 0.15)) { v = -1.3; S.m = STONE; }
    if (q > r.r * 0.3 && q < r.r * 0.62 && ray < 0.03) v -= 1;
    if (q > r.r * 0.62 && q < r.r - 0.6 && ray < 0.03) v -= 1;
  }
  S.v = v;
  if (near[j * A.W + i]) {
    const k = inkAt(px, py);
    if (k < 1) { S.water = k; return; }
    if (k < 1.12) S.v -= 0.7;
    // (drops flung off it)
    const c = Math.floor(px * 3), d = Math.floor(py * 3), g = h2(c, d, 63);
    if (k < 4 && g < 0.2 && hy(px * 3 - c - 0.5, py * 3 - d - 0.5) < g * 1.5 + 0.05) { S.m = INK; S.v = 0.2; S.gloss = 0.5; }
  }
}
function stoneSkin(px: number, py: number, pz: number, u: number, nx: number, ny: number, nz: number, what: number): void {
  let v = 0;
  if (what === 2 && ab(nz) < 0.5 && pz > 0) {
    // the wall: a stone foot, then red damask, broad and dim, a rail of stone under the ceiling
    const uu = Number.isNaN(u) ? px + py : u;
    if (pz < 0.62) { S.m = STONE; v = pz > 0.55 ? 1 : pz < 0.1 ? -0.3 : ab(uu / 1.5 - Math.round(uu / 1.5)) < 0.018 ? -1 : 0; }
    else if (pz > 3.72) { S.m = STONE; v = pz > 3.86 ? 0.8 : -0.3; }
    else {
      S.m = WALL;
      const a = uu * 1.25, r = Math.floor(pz * 0.9), q = ab(((a + (r & 1) * 0.5) % 1) - 0.5), z = ab(((pz * 0.9) % 1) - 0.5);
      v = 0.35 + (q + z * 0.9 < 0.3 ? 0.42 : q + z * 0.9 < 0.36 ? -0.35 : 0) + (noise(uu * 0.5, pz * 0.5, 13) - 0.5) * 0.5;
    }
  } else {
    S.m = what === 2 ? STONE : S.m;
    v = (noise(px * 2 + pz, py * 2 - pz, 19) - 0.5) * 0.16 + (nz > 0.75 ? 0.3 : 0);
    if (what === 1 && ab(nz) < 0.5) { const c = Math.floor(pz / 0.8), uu = Number.isNaN(u) ? px + py : u; if (pz - c * 0.8 < 0.05 || ab(((uu + (c & 1) * 0.8) / 1.6) % 1) < 0.03) v -= 1; }
  }
  S.v = v;
}
export const SKIN: Skin = {
  water: INK, mist: MIST, worked: [WALL, STONE], floor: floorSkin, stone: stoneSkin,
  other: (m, x, y, z, nz) => {
    if (m === INK) { S.gloss = 0.8; S.v = -0.35; }
    else if (m === MARBLE) { S.gloss = 0.35; S.v += 1.45 - mx(0, nz - 0.35) * 1.3 - (ab(noise(x * 2.3 + z, y * 2.3 + z * 1.7, 31) - 0.5) < 0.02 ? 0.6 : 0); }
    else if (m === GILT) S.gloss = 0.9;
  },
  ripple: () => 0,
};

// --- what hangs and stands ---
const inEgg = (u: number, z: number, a: number, b: number): number => hy(u / a, z / b);
/** A GREAT PORTRAIT in a gilt frame, and over its face the stroke, past the frame's edge and on over the wall, still running. */
function portrait(face: 'x' | 'y', p: number, c: number, z: number, w: number, h: number, seed: number): void {
  const T = A.onFace(face, p), hw = w / 2, hh = h / 2, zc = z + hh, flip = face === 'x' ? -1 : 1;
  const over = (u: number, zz: number): boolean => { const g = u * flip, t = (zz - zc - h * 0.17 - g * 0.16) / (h * 0.105), q = (g + w * 0.66) / (w * 1.32); if (brushed(q, t, seed, 0.6)) return true; for (let k = 0; k < 6; k++) { const a = -w * 0.5 + w * h2(k, seed, 5), top = zc + h * 0.17 + a * 0.16; if (ab(g - a) < 0.02 + 0.014 * h2(k, seed, 7) && zz < top && zz > top - h * (0.15 + 0.5 * h2(k, seed, 6))) return true; } return false; };
  const r2 = h2(seed, 1), coat = r2 < 0.4 ? WALL : r2 < 0.7 ? PAINT : GILT, grey = h2(seed, 2);
  A.add({ f: T((u, ww, zz) => mx(ab(u - c) - hw + 0.02, ab(zz - zc) - hh + 0.02, ab(ww - 0.03) - 0.035)), m: (x, y, zz) => {
    const u = (face === 'y' ? x : y) - c, q = zz - zc;
    if (over(u, zz)) { S.lit = 1.4; return INK; }
    const g = u * flip, e = h * 0.17, f = inEgg(g - 0.01, q - e, w * 0.15, h * 0.135);
    S.lit = 4.6;
    if (f < 1) { S.v = 1.6 - (g > w * 0.04 ? 0.9 : 0) - (ab(ab(g) - w * 0.055) < 0.03 && ab(q - e - 0.02) < 0.025 ? 1.6 : 0) - (q < e - h * 0.07 && ab(q - e + h * 0.08) < 0.018 && ab(g) < w * 0.05 ? 1 : 0); return FLESH; }
    if (inEgg(g, q - e - h * 0.03, w * 0.2, h * 0.165) < 1 && q > e - h * (grey > 0.5 ? 0.14 : 0.02)) { S.v = grey > 0.5 ? 0.6 : -0.6; return PAINT; }
    if (q < h * 0.02 - mx(0, ab(g) - w * 0.1) * 0.55 && ab(g) < w * 0.4) { S.v = -0.1 + (g < 0 ? 0.5 : -0.3) - (ab(((g * 9 + q * 2 + 20) % 1) - 0.5) < 0.1 ? 0.5 : 0); return ab(g) < w * 0.05 + (h * 0.02 - q) * 0.12 ? MARBLE : coat; }
    S.v = -1.1 + 0.9 * mx(0, 1 - hy(g + 0.2, q - 0.3) / h) ; return PAINT;
  }, box: A.faceBox(face, p, c - hw, -0.02, z, c + hw, 0.08, z + h) });
  A.add({ f: T((u, ww, zz) => {
    const e = mx(ab(u - c) - hw, ab(zz - zc) - hh), i = mx(ab(u - c) - hw + 0.0, ab(zz - zc) - hh + 0.0);
    return mx(e - 0.15, -i, ww - 0.16 + ab(e - 0.07) * 0.9 - 0.014 * Math.sin((u + zz) * 26), -ww - 0.05) * 0.8;
  }), m: (x, y, zz) => (over((face === 'y' ? x : y) - c, zz) ? INK : GILT), box: A.faceBox(face, p, c - hw - 0.16, -0.05, z - 0.16, c + hw + 0.16, 0.18, z + h + 0.16) });
  // (and past the frame, on the wall itself)
  A.add({ f: T((u, ww, zz) => (over(u - c, zz) ? mx(ab(ww) - 0.012, ab(u - c) - w * 0.72) : 0.03)), m: INK, box: A.faceBox(face, p, c - w * 0.72, -0.012, z - 0.1, c + w * 0.72, 0.014, z + h + 0.1) });
}
/** A flat pillar of stone on the wall. */
export function pilaster(face: 'x' | 'y', p: number, c: number, top: number): void {
  A.add({ f: A.onFace(face, p)((u, w, z) => { const g = ab(u - c); return mn(mx(g - 0.2, w - 0.13, -w - 0.1, z - top), mx(g - 0.27, w - 0.2, -w - 0.1, z - 0.62), mx(g - 0.24 - mx(0, z - top + 0.42) * 0.25, w - 0.16 - mx(0, z - top + 0.42) * 0.25, -w - 0.1, ab(z - top + 0.2) - 0.2)); }), m: STONE, box: A.faceBox(face, p, c - 0.36, -0.1, 0, c + 0.36, 0.3, top + 0.02) });
}
/** A ROW OF THE GREAT: a stepped bench of stone, `n` steps high, a tile thick; on each step their heads, side by side, all looking one way
 *  (+y). `told` says of each how much of his stroke is there. */
export function row(x0: number, x1: number, y: number, told: (tier: number, i: number, x: number) => number, seed: number, tiers = 2): void {
  const cx = (x0 + x1) / 2, hx = (x1 - x0) / 2, st = { stand: true, d: cx + y + 0.5 }, step = [0.36, 1.08, 1.8].slice(0, tiers);
  const back = (t: number): number => (t ? (tiers < 3 ? 0.44 : 0.72 - 0.34 * (t - 1)) : 1); // (how far out step t stands from the row's back)
  A.add({ ...st, f: (a, b, z) => {
    const u = ab(a - cx) - hx, w = b - y;
    let d = mx(u, ab(w - 0.5) - 0.5, z - 0.1);
    step.forEach((h, t) => { const e = back(t); d = mn(d, mx(u + 0.02, w - e + 0.02, 0.02 - w, z - h), mx(u, w - e, -w, ab(z - h) - 0.05)); });
    return d;
  }, m: STONE, box: [x0, y, 0, x1, y + 1, step[tiers - 1] + 0.06] });
  const n = Math.round((x1 - x0) / 1.42), pitch = (x1 - x0) / n;
  for (let t = 0; t < tiers; t++) for (let i = 0; i < n - (t & 1); i++) {
    const x = x0 + pitch * (i + 0.5 + (t & 1) * 0.5), s = Math.floor(h2(Math.round(x * 3), y * 2 + t, seed) * 97), k = told(t, i, x), Z = step[t] + 0.05, e = back(t);
    if (k >= 1 && h2(s, 21, i) < 0.09) continue; // (one was carried off)
    bustAt(x, y + (tiers < 2 ? 0.5 : e - 0.27), Z, 1.4 + 0.08 * h2(s, 4), 0.45 + 0.2 * (h2(s, 5) - 0.5), { who: s, stroke: k }, st);
    // (it ran down over the step)
    if (k >= 1 && h2(s, 8) < 0.7) A.add({ ...st, f: (a, b, z) => { let d = 9; for (let q = 0; q < 3; q++) { const g = x - 0.2 + 0.4 * h2(q, s, 9), low = t ? step[t - 1] : 0.02 + 0.2 * h2(q, s, 11) * h2(q, s, 12); d = mn(d, mx(ab(a - g) - 0.022 - 0.022 * h2(q, s, 10), ab(b - y - e) - 0.02, z - Z, low - z)); } return d; }, m: INK, box: [x - 0.25, y + e - 0.02, 0, x + 0.25, y + e + 0.02, Z + 0.01] });
  }
}
/** THE STROKE THAT DRAWS ITSELF: wet ink in the air along a row, from x0 on; its head is over the next face, thick, throwing drops ahead; its tail
 *  is gone in hairs. (y, z): where it goes, just before the faces. */
export function wet(x0: number, x1: number, y: number, z: number, d: number, seed: number): void {
  const L = x1 - x0, mid = (s: number): number => z + 0.1 * Math.sin(s * 5.2 + 0.4) + 0.16 * mx(0, s - 0.7) * (s - 0.7) * 8, out = (s: number): number => y + 0.06 * Math.sin(s * 7) + 0.12 * s;
  A.add({ stand: true, d, m: (a, b, c) => { const t = c - mid(mn(1, mx(0, (a - x0) / L))); S.lit = noise(a * 1.1, t * 17, seed) > 0.74 ? 7.4 : noise(a * 0.9, t * 9, seed + 1) > 0.66 ? 3.4 : 1.3; void b; return INK; }, f: (a, b, c) => {
    const s = (a - x0) / L, t = (c - mid(mn(1, mx(0, s)))) / (0.3 + 0.1 * s), on = brushed(1 - s, t, seed, 0.42);
    // the body of it, swelling toward its head; flat, a little bowed
    let q = on ? mx(ab(b - out(s) - t * t * 0.05) - 0.03 - 0.05 * s * s, -s * L, (s - 0.985) * L) : 0.05;
    const hz = mid(1), hx = x1 - 0.06;
    q = mn(q, (hy((a - hx) * 0.8, (b - out(1)) * 1.5, c - hz) - 0.38) * 0.6);
    // tongues thrown forward from it, and drops
    for (let k = 0; k < 5; k++) { const zz = hz - 0.28 + 0.14 * k, l = 0.34 + 0.5 * h2(k, seed, 3), g = (a - hx - 0.1) / l; if (g > 0 && g < 1) q = mn(q, hy(b - out(1), c - zz - g * g * 0.12 * (k - 1.6)) - 0.06 * (1 - g)); }
    for (let k = 0; k < 11; k++) q = mn(q, hy(a - hx - 0.45 - 1.0 * h2(k, seed, 5), b - out(1) - 0.3 * (h2(k, seed, 6) - 0.3), c - hz - 0.65 * (h2(k, seed, 7) - 0.45)) - 0.028 - 0.04 * h2(k, seed, 8));
    // it runs already
    for (let k = 0; k < 9; k++) { const u = 0.2 + 0.78 * h2(k, seed, 9), g = x0 + u * L, l = 0.2 + 0.5 * h2(k, seed, 10), top = mid(u) - 0.14; q = mn(q, mx(hy(a - g, b - out(u)) - 0.02 - 0.012 * h2(k, seed, 11), c - top, top - l - c), hy(a - g, b - out(u), c - top + l) - 0.04); }
    return q * 0.7;
  }, box: [x0 - 0.1, y - 0.3, z - 0.95, x1 + 1.6, y + 0.55, z + 0.75] });
}
/** A post of stone with one of the great on it. */
export function post(x: number, y: number, seed: number, stroke = 1): void {
  A.add({ stand: true, d: x + y, f: (a, b, z) => mn(mx(oct(a - x, b - y, 0.3), z - 0.95), mx(oct(a - x, b - y, 0.38), ab(z - 0.95) - 0.06), mx(oct(a - x, b - y, 0.4), z - 0.14)), m: STONE, box: [x - 0.42, y - 0.42, 0, x + 0.42, y + 0.42, 1.02] });
  bustAt(x, y, 1.0, 1.2, 0.5, { who: seed, stroke }, { stand: true, d: x + y });
}

// --- HIS HALL ---
/** A JUDGE OF STONE, sitting, 2.3 high: broad shoulders in a heavy robe, fists on his knees, his head thrust forward over them. */
function judge(u: number, w: number, z: number, H: Head): number {
  const a = ab(u);
  if (a > 1.1 || w < -1 || w > 1.2) return mx(a - 0.85, ab(w) - 0.85);
  const fold = 0.035 * (ab(((u * 2.1 + 20) % 1) - 0.5) * 4 - 1);
  let d = mx(a - 0.62, ab(w + 0.1) - 0.5, z - 0.5); // (his block)
  d = mn(d, mx(a - 0.56 - mx(0, 0.55 - z) * 0.12, w - 0.56 - mx(0, 0.62 - z) * 0.06, -0.3 - w, z - 0.78 + mx(0, w) * 0.12 - (ab(a - 0.3) < 0.2 ? 0.07 : 0)) + (w > 0.3 ? fold : 0));
  d = mn(d, mx(a - 0.42 - mx(0, z - 0.7) * 0.3, ab(w + 0.1 - (z - 0.7) * 0.22) - 0.27, z - 1.72 + a * 0.5, 0.6 - z) + fold * 0.5);
  const el = [0.7, -0.02, 1.02];
  d = mn(d, capsule(a, w, z, [0.56, 0, 1.4], el, 0.17, 0.14), capsule(a, w, z, el, [0.36, 0.48, 0.92], 0.14, 0.1));
  return mn(d, bustHead(u / HK, (w - 0.2 - (z - 1.5) * 0.1) / HK, (z - HZ) / HK, H) * HK * 0.85);
}
const HK = 1.72, HZ = 0.76;
const bustHead = (u: number, w: number, z: number, H: Head): number => mn(head(u, w, z, H), mx(hy(u, w) - 0.105, z - 0.72, 0.45 - z));
export const TIERS = [{ d: 0, h: 1.6 }, { d: 1.9, h: 3.35 }, { d: 3.8, h: 5.1 }];
/** THE ROUND HALL: over its two far walls three steps of judges, bent round its corner, leaning over him. (x0, y0): the hall's far corner. */
function judges(x0: number, y0: number, x1: number, y1: number): void {
  const R = 4.6, off = (x: number, y: number): number => { const a = x0 + R - x, b = y0 + R - y; return a > 0 && b > 0 ? hy(a, b) - R : mx(a, b) - R; };
  const inside = (x: number, y: number): number => mx(x - x1, y - y1);
  A.add({ m: (x, y, z) => { S.v = 0; const q = off(x, y); for (const t of TIERS) if (z > t.h - 0.95 && z < t.h - 0.2 && q > t.d - 0.05 && q < t.d + 0.3) { const u = (x - y) * 1.1; if (ab(u - Math.round(u)) < 0.4 && ab(z - t.h + 0.57) < 0.27) return WALL; } return STONE; }, f: (x, y, z) => {
    const q = off(x, y);
    let d = 9;
    for (const t of TIERS) d = mn(d, mx(t.d - q, z - t.h), mx(t.d - 0.14 - q, ab(z - t.h + 0.09) - 0.09, q - t.d - 0.6), mx(t.d - 0.07 - q, ab(z - t.h + 1.02) - 0.05, q - t.d - 0.6));
    return mx(d, q - 6, inside(x, y), -0.3 - z) * 0.9;
  }, box: [x0 - 6, y0 - 6, 0, x1, y1, 5.2] });
  // (each at his place along the bend, looking in)
  const mid = { x: x0 + 12.5, y: y0 + 12 };
  TIERS.forEach((t, k) => {
    const r = R + t.d + 0.78, arc = (r * Math.PI) / 2, La = y1 - y0 - R, Lb = x1 - x0 - R, n = Math.floor((La + arc + Lb) / 1.95);
    for (let i = 0; i < n; i++) {
      const s = (i + 0.3 + 0.5 * (k & 1)) * 1.95;
      let x: number, y: number;
      if (s < La) { x = x0 + R - r; y = y1 - s; } else if (s < La + arc) { const g = (s - La) / r; x = x0 + R - Math.cos(g) * r; y = y0 + R - Math.sin(g) * r; } else { x = x0 + R + s - La - arc; y = y0 + R - r; }
      const g = Math.atan2(mid.x - x, mid.y - y) * 0.4 + Math.PI * 0.15, /* (toward the middle, and half toward the eye) */ q = Math.floor(h2(i, k, 91) * 97), c = Math.cos(g), sn = Math.sin(g), H = WHO[q % 12], kk = 1.14;
      const at = (f: (u: number, w: number, z: number) => number): F3 => (a, b, z) => { const X = (a - x) / kk, Y = (b - y) / kk; return f(X * c - Y * sn, X * sn + Y * c, (z - t.h) / kk); };
      const m = at((u, w, z) => { const zz = (z - HZ) / HK, ww = (w - 0.2 - (z - 1.5) * 0.1) / HK; return zz > 0.44 && zz < 1.2 && ww > -0.05 ? (struck(u / HK, ww, zz, q + i) ? 1 : 2) : zz > 0.05 && ww > 0.05 && struck(u / HK, ww, zz, q + i) ? 1 : 0; }), f = at((u, w, z) => judge(u, w, z, H));
      A.add({ f: (a, b, z) => f(a, b, z) * kk * 0.8, m: (a, b, z) => { const g = m(a, b, z); if (g === 1) { S.lit = 2; return INK; } S.v = g ? 0.55 : -0.15; return MARBLE; }, box: [x - 1.15, y - 1.15, t.h, x + 1.15, y + 1.15, t.h + 3.2] });
    }
  });
}
/** Where his desk stood: a great bowl of black ink on a round foot. */
function bowl(x: number, y: number, big: number): void {
  A.add({ stand: true, d: x + y, f: (a, b, z) => { const r = hy(a - x, b - y) / big; return mn(mx(r - 0.42 - mx(0, z - 0.3) * 0.5, z - 0.78, -mx(r - 0.6, 0.66 - z)), mx(r - 0.5, z - 0.12)) * 0.8; }, m: (a, b, z) => (z < 0.7 && z > 0.6 && hy(a - x, b - y) / big < 0.6 ? INK : STONE), box: [x - 0.7 * big, y - 0.7 * big, 0, x + 0.7 * big, y + 0.7 * big, 0.8] });
}

// --- laid ---
export type Laid = { movers: never[]; more: Record<string, unknown> };
/** Which tiles are a row inside a room (shut, low, with the room round them): runs along x. */
export function rowsOf(L: Layout): { x0: number; x1: number; y: number; room: number }[] {
  const out: { x0: number; x1: number; y: number; room: number }[] = [];
  for (const r of L.rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) {
    if (L.tiles[y * L.w + x] !== 2) continue;
    let e = x;
    while (e < r.x + r.w && L.tiles[y * L.w + e] === 2) e++;
    out.push({ x0: x, x1: e, y, room: r.id });
    x = e;
  }
  return out;
}
/** The map as the tool wants it: the rows are ground with things on it, and what is solid two tiles from any floor is nothing (the deep is there). */
export function ground(L: Layout, keep = 2): Layout {
  const t = L.tiles.slice(), W = L.w;
  for (const r of rowsOf(L)) for (let x = r.x0; x < r.x1; x++) t[r.y * W + x] = 1;
  const o = t.slice();
  for (let j = 0; j < L.h; j++) for (let i = 0; i < W; i++) {
    if (t[j * W + i] !== 2) continue;
    let by = false;
    for (let b = -keep; b <= keep && !by; b++) for (let a = -keep; a <= keep && !by; a++) if (t[(j + b) * W + i + a] === 1 && i + a >= 0 && i + a < W && mx(a, b) <= 1) by = true;
    if (!by) o[j * W + i] = 0;
  }
  const none = new Array(L.tiles.length).fill(0);
  return { ...L, tiles: o, height: L.height ?? none, stair: L.stair ?? none, cut: L.cut ?? none };
}
export function layFaces(L0: Layout): Laid {
  A.reach(8.6, 8);
  A.colours(STUFFS, STUFFS[GILT].tones, day);
  const L = ground(L0);
  pools = []; rings = [];
  A.begin(L, SKIN, 1.95);
  near = new Uint8Array(A.W * A.H);
  for (let j = 0; j < A.H; j++) for (let i = 0; i < A.W; i++) if (A.isTall(i, j)) A.setWall(i, j, 3.98);
  const boss = L.rooms.find((r) => r.kind === 'boss')!, hall = L.rooms.find((r) => r.id === 4)!;
  const inHall = (x: number, y: number): boolean => x >= hall.x - 1 && x <= hall.x + hall.w && y >= hall.y - 1 && y <= hall.y + hall.h;
  // his hall's far walls give way to the judges
  for (let j = boss.y - 8; j < boss.y + boss.h; j++) for (let i = boss.x - 8; i < boss.x + boss.w; i++) if (i >= 0 && j >= 0 && (i < boss.x || j < boss.y)) A.setWall(i, j, A.isTall(i, j) ? 0.3 : A.wallHeight(i, j) ? 0.3 : 0);
  A.faces((face, p, a, b) => {
    const mid = (a + b) / 2, X = face === 'y' ? mid : p, Y = face === 'y' ? p : mid;
    if (X >= boss.x - 1 && X <= boss.x + boss.w && Y >= boss.y - 1 && Y <= boss.y + boss.h) return;
    const n = mx(1, Math.round((b - a) / 3.4)), wide = (b - a) / n;
    for (let i = 0; i <= n; i++) if (n > 1 || b - a > 2) pilaster(face, p, mn(b - 0.25, mx(a + 0.25, a + i * wide)), 3.72);
    for (let i = 0; i < n; i++) {
      const c = a + (i + 0.5) * wide, s = Math.round(c * 7 + p * 13);
      if (wide < 2.4) continue;
      if (face === 'x') window(face, p, c, 0.95, 1.95, 2.72, s);
      else portrait(face, p, c, 1.08, 1.7, 2.2, s);
    }
  });
  // THE ROWS. In the hall the stroke is on its way along one of them: behind it all are struck, before it they still look at you
  const wave = { y: hall.y + 5, x: hall.x + 13.35 };
  for (const r of rowsOf(L0)) {
    const here = r.room === hall.id && r.y === wave.y && r.x0 > hall.x + 8;
    row(r.x0, r.x1, r.y, here ? (t, _i, x) => (x < wave.x - 0.35 - t * 0.7 ? 1 : ab(x - wave.x + t * 0.7) < 0.55 ? 0.5 : 0) : () => 1, r.y, r.room !== hall.id ? 2 : r.y > wave.y ? 1 : r.y < wave.y ? 3 : 2);
    if (!here) for (let x = r.x0 + 0.6; x < r.x1; x += 1.3) if (h2(Math.round(x * 5), r.y, 71) < 0.42) ink(x, r.y + 1.12, 0.3 + 0.32 * h2(Math.round(x * 5), r.y, 72), 1.5);
  }
  wet(wave.x - 3.6, wave.x + 0.05, wave.y + 1.2, 1.5, wave.x + wave.y + 2.4, 5);
  for (const [x, y, r] of [[wave.x - 3.0, wave.y + 1.5, 0.75], [wave.x - 1.6, wave.y + 1.75, 0.95], [wave.x - 0.4, wave.y + 1.45, 0.5], [wave.x - 5.2, wave.y + 1.9, 0.85], [hall.x + 9.6, hall.y + 9.6, 0.75], [hall.x + 9.4, hall.y + 12.6, 0.6], [hall.x + 9.9, hall.y + 3.6, 0.7], [hall.x + 19.2, hall.y + 6.4, 0.9], [hall.x + 1.5, hall.y + 5.5, 0.8]]) ink(x, y, r, 1.35);
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const c = j * L.w + i;
    if (L.tiles[c] !== 1 || L.walk[c] || L0.tiles[c] === 2) continue;
    if (i >= boss.x + 10 && i <= boss.x + 16 && j === 31) { bowl(i + 0.5, j + 0.5, i === 33 ? 1.15 : 0.8); continue; }
    post(i + 0.5, j + 0.5, i * 3 + j * 7);
  }
  rings.push({ x: boss.x + 13, y: boss.y + 12.5, r: 11.6 });
  judges(boss.x, boss.y, boss.x + boss.w, boss.y + boss.h);
  // THE DAY from the windows above the picture: long daubed panes of it over the floor
  for (const [y, z, w, h, s] of [[128.9, 9.2, 5.2, 7.4, 3], [130.2, 4.2, 4.6, 5.2, 8], [138.6, 6.4, 4.8, 7.4, 14]]) dayFrom(hall.x, y, z, w, h, s, 0.72);
  dayFrom(boss.x - 9, boss.y + 13.6, 8.2, 6.8, 10.5, 21, 0.72);
  dayFrom(boss.x - 5.5, boss.y + 25.6, 8.6, 5.4, 9, 33, 0.8);
  dayFrom(boss.x - 5.5, boss.y + 5.2, 7.6, 5.4, 10.5, 27, 0.72);
  for (const p of pools) for (let j = Math.floor(p.y - 2.4 * p.r); j <= p.y + 2.4 * p.r; j++) for (let i = Math.floor(p.x - 2.4 * p.r); i <= p.x + 2.4 * p.r; i++) if (i >= 0 && j >= 0) near[j * A.W + i] = 1;
  void inHall;
  A.seal();
  return { movers: [], more: { pools: pools.filter((p) => inHall(p.x, p.y)).map((p) => [p.x, p.y, p.r]) } };
}
