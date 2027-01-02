// WHAT STANDS IN THE KEEP (floor 19, keep_anew.ts), by the names the game's own dresser gives it (tools/floor19_things.ts): the throne, the great bed, the
// King's banners with his swan, racks, bunks, braziers; and what moves: chests, urns, barrels, the two portcullises, the songbird that lies broken.
import * as A from './solid/world';
import { box, capsule, chain, h2, noise, oct, taper } from './solid/shapes';
import type { F3 } from './solid/shapes';

export const FLAG = 0, ASHLAR = 1, PLATE = 2, ROYAL = 3, GOLD = 4, OAK = 5, IRON = 6, LINEN = 7, HONEY = 8, MIST = 9, SHROUD = LINEN, GREEN = 10, MOSS = 11, RUSSET = 12, SUN = 13, AMBER = 14, VERT = 15, PALE = 16, GLIM = 17, SLATE = IRON;
/** (a window that is only lit: the glass's honey) */
export const GLASS = HONEY;
export type Step = Parameters<typeof A.add>[0];
const mx = Math.max, mn = Math.min, ab = Math.abs;

/** THE KING'S SWAN, flat, 1 high and as wide: how far outside it (u to the right, z up from its breast). */
export function swan(u: number, z: number): number {
  const seg = (ax: number, az: number, bx: number, bz: number, r0: number, r1: number): number => { const x = bx - ax, y = bz - az, t = mn(1, mx(0, ((u - ax) * x + (z - az) * y) / (x * x + y * y))); return Math.hypot(u - ax - x * t, z - az - y * t) - r0 - (r1 - r0) * t; };
  let d = mx(Math.hypot((u + 0.02) * 0.62, z - 0.2) - 0.24, 0.04 - z);
  d = mn(d, seg(0.26, 0.2, 0.4, 0.46, 0.11, 0.07), seg(0.4, 0.46, 0.27, 0.68, 0.065, 0.055), seg(0.27, 0.68, 0.32, 0.86, 0.055, 0.05), seg(0.32, 0.86, 0.45, 0.88, 0.065, 0.05), seg(0.45, 0.88, 0.58, 0.8, 0.045, 0.012));
  // (its wing, raised: three long feathers)
  for (const [x, y] of [[-0.5, 0.66], [-0.62, 0.48], [-0.6, 0.3]]) d = mn(d, seg(0.02, 0.26, x, y, 0.1, 0.03));
  return d;
}
/** One of his banners, long, on a wall's face: `torn`: its end gone. */
export function banner(face: 'x' | 'y', p: number, c: number, h: number, g: number, torn: boolean): void {
  const T = A.onFace(face, p), top = mn(h - 0.3, g + 2.35), low = torn ? top - 0.75 : top - 1.45, r = 0.31, stand = !A.isTall(face === 'y' ? Math.floor(c) : p - 1, face === 'y' ? p - 1 : Math.floor(c)), s = Math.round(c * 7 + p);
  const mid = (top + low) / 2 - 0.12, B = (u0: number, w0: number, z0: number, u1: number, w1: number, z1: number): number[] => A.faceBox(face, p, u0, w0, z0, u1, w1, z1);
  A.add({ f: T((u, w, z) => { const q = u - c, end = low + (torn ? 0.5 * noise(u * 6, s, 3) : ab(q) * 0.55); return mx(ab(q) - r, ab(w - 0.09 - 0.03 * Math.sin(q * 13 + s + z * 0.9) * mn(1, top - z)) - 0.022, z - top, end - z) * 0.75; }),
    m: (x, y, z) => { const u = (face === 'y' ? x : y) - c, e = low + ab(u) * 0.55; return ab(ab(u) - 0.25) < 0.022 || (!torn && z - e < 0.08 && z - e > 0.035) || (!torn && swan((face === 'y' ? u : -u) / 0.42, (z - mid) / 0.42) < 0) ? GOLD : ROYAL; },
    stand, d: c + p + 0.2, box: B(c - r - 0.02, 0, low, c + r + 0.02, 0.25, top + 0.02) });
  A.add({ f: T((u, w, z) => mx(ab(u - c) - r - 0.08, oct(w - 0.1, z - top, 0.03))), m: GOLD, stand, d: c + p + 0.21, box: B(c - r - 0.15, 0, top - 0.1, c + r + 0.15, 0.24, top + 0.1) });
}
export function torch(x: number, y: number, z: number, face: 'x' | 'y'): void {
  const dx = face === 'x' ? 0.24 : 0, dy = face === 'y' ? 0.24 : 0;
  A.add({ f: (a, b, c) => mn(capsule(a, b, c, [x, y, z - 0.42], [x + dx, y + dy, z - 0.08], 0.035, 0.05), mx(oct(a - x - dx, b - y - dy, 0.09), ab(c - z + 0.05) - 0.05)), m: IRON, lampSafe: true, stand: true, d: x + y + 0.25, box: [x - 0.1, y - 0.1, z - 0.5, x + dx + 0.1, y + dy + 0.1, z + 0.02] });
  A.lamp(x + dx, y + dy, z + 0.12, 2.5, 0.75);
}

/** (where the wall stands back behind a terrace, its torches hang on it there) */
let back: (x: number, y: number, face: 'x' | 'y') => [number, number] = () => [0, 0];
export const setBack = (f: typeof back): void => { back = f; };
function sconce(X: number, Y: number): void { const face = ab(Y - Math.round(Y)) < 0.05 ? 'y' : 'x', [off, up] = back(X, Y, face); if (up < 0) return; torch(X - (face === 'x' ? off : 0), Y - (face === 'y' ? off : 0), 1.75 + up, face); }
export function thing(what: string, X: number, Y: number, v: number): void {
  const s = Math.round(X * 31 + Y * 17), d = X + Y;
  // (as large as they are beside him today)
  const k = what === 'the castle well' ? 0.74 : /rack$|winch|anvil/.test(what) ? 0.8 : /table/.test(what) ? 0.85 : what === 'barracks bunks' ? 0.85 : /brazier|cushion/.test(what) ? 0.85 : 1;
  const put = (f: F3, m: A.Obj['m'], r: number, z1: number, dd = 0, lampSafe = false, ry = r): void => { A.add({ f: (x, y, z) => f((x - X) / k, (y - Y) / k, z / k) * k, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / k, (y - Y) / k, z / k), stand: true, d: d + dd, lampSafe, box: [X - r * k, Y - ry * k, 0, X + r * k, Y + ry * k, z1 * k] }); };
  if (what === 'the throne on its dais') {
    // (three steps; a seat between two swans; a back as high as two men, a swan over it)
    put((a, b, z) => mn(mx(ab(a) - 1.5, ab(b + 0.35) - 1.02, z - 0.16), mx(ab(a) - 1.32, ab(b + 0.42) - 0.86, z - 0.32), mx(ab(a) - 1.14, ab(b + 0.5) - 0.72, z - 0.48)), ASHLAR, 1.55, 0.5, -0.5, false, 1.4);
    const back: F3 = (a, b, z) => mx(ab(a) - 0.62 + mx(0, z - 2.5) * 0.7, ab(b + 0.95) - 0.12, 0.4 - z, z - 3.2);
    const seat: F3 = (a, b, z) => mn(mx(ab(a) - 0.62, ab(b + 0.55) - 0.46, ab(z - 0.76) - 0.3), mx(ab(ab(a) - 0.68) - 0.12, ab(b + 0.5) - 0.5, ab(z - 0.95) - 0.47));
    const necks: F3 = (a, b, z) => { const u = ab(a) - 0.68; return mn(capsule(u, b, z, [0, 0, 1.36], [0, 0.14, 1.66], 0.12, 0.08), capsule(u, b, z, [0, 0.14, 1.66], [0, 0.02, 1.9], 0.08, 0.07), capsule(u, b, z, [0, 0.02, 1.9], [0, 0.2, 1.94], 0.085, 0.04)); };
    put((a, b, z) => mn(back(a, b, z), seat(a, b, z), necks(a, b, z)), (a, b, z) => (necks(a, b, z) < 0.02 ? GOLD : b > -0.86 && b < -0.8 && ab(a) < 0.48 + 0 && z > 1.06 && z < 2.9 ? (swan(a / 0.8, (z - 1.75) / 0.8) < 0 ? GOLD : ROYAL) : ab(ab(a) - 0.56) < 0.07 || z > 2.96 ? GOLD : z > 1.0 && z < 1.09 && ab(a) < 0.5 ? ROYAL : ASHLAR), 1, 3.3, 0, false, 1.1);
  } else if (what === 'a brazier') {
    put((a, b, z) => { let q = mx(oct(a, b, 0.05), z - 0.8); for (const k of [0, 1, 2]) q = mn(q, capsule(a, b, z, [0, 0, 0.4], [Math.cos(k * 2.1 + 0.6) * 0.27, Math.sin(k * 2.1 + 0.6) * 0.27, 0.02], 0.03, 0.035)); return mn(q, mx(oct(a, b, 0.27 - mx(0, 1.0 - z) * 0.6), 0.72 - z, z - 1.0), mx(oct(a, b, 0.3), ab(z - 0.98) - 0.03)); }, IRON, 0.35, 1.05, 0, true);
    A.lamp(X, Y, 1.0, 3, 0.95);
  } else if (what === 'a torch in its sconce') sconce(X, Y);
  else if (what === 'the castle well') {
    put((a, b, z) => mn(mx(oct(a, b, 0.62), -oct(a, b, 0.44), z - 0.55), mx(oct(a, b, 0.7), -oct(a, b, 0.44), ab(z - 0.58) - 0.06)), ASHLAR, 0.72, 0.66);
    put((a, b, z) => mn(mx(ab(ab(a - b) * 0.7071 - 0.55) - 0.06, ab(a + b) * 0.7071 - 0.06, z - 1.75), mx(ab(a - b) * 0.7071 - 0.68, oct((a + b) * 0.7071, z - 1.5, 0.07))), OAK, 0.7, 1.8, 0.05);
    put((a, b, z) => mn(chain(a, b, z, [0, 0, 1.45], [0, 0, 0.85], 0.045), mx(oct(a, b, 0.14), ab(z - 0.72) - 0.14)), IRON, 0.2, 1.5, 0.06);
  } else if (what === 'a crossbow rack' || what === 'a weapon rack') {
    const al = v === 1, g = (f: F3): F3 => (al ? (a, b, z) => f(b, a, z) : f), bows = what === 'a crossbow rack';
    put(g((u, w, z) => mn(mx(ab(ab(u) - 0.52) - 0.055, ab(w + 0.22) - 0.1, z - 1.15), mx(ab(u) - 0.6, ab(w + 0.22) - 0.05, mn(ab(z - 1.02), ab(z - 0.35)) - 0.05))), OAK, 0.65, 1.2);
    put(g((u, w, z) => {
      let q = 9;
      for (const c of [-0.33, 0, 0.33]) q = bows ? mn(q, mx(ab(u - c) - 0.035, ab(w + 0.08) - 0.05, ab(z - 0.72) - 0.42), mx(ab(ab(u - c) * 0.9 + (z - 1.0) * 0.5) - 0.03, ab(u - c) - 0.2, ab(w + 0.08) - 0.03)) : mn(q, mx(ab(u - c) - 0.026, ab(w + 0.1 - z * 0.05) - 0.026, z - 1.5 - 0.2 * h2(Math.round(c * 9), s)), c ? mx(ab(u - c) - 0.09 + mx(0, z - 1.5) * 0.3, ab(w + 0.03) - 0.02, ab(z - 1.5) - 0.17) : mx(ab(u - c + 0.12) - 0.13 + ab(z - 1.42) * 0.4, ab(w + 0.03) - 0.02, ab(z - 1.42) - 0.16));
      return q;
    }), bows ? OAK : PLATE, 0.65, 1.8, 0.05);
  } else if (what === "the portcullis's winch") {
    put((a, b, z) => mn(mx(ab(ab(a) - 0.42) - 0.06, ab(b) - 0.24 + z * 0.12, z - 0.95), mx(ab(a) - 0.5, oct(b, z - 0.68, 0.16))), OAK, 0.55, 1);
    put((a, b, z) => mn(mx(ab(a) - 0.3, ab(oct(b, z - 0.68, 0.2)) - 0.035, ab(((a / 0.12 + 40.5) % 1) - 0.5) * 0.12 - 0.035), mx(ab(a - 0.55) - 0.03, mn(mx(ab(b) - 0.03, ab(z - 0.68) - 0.34), mx(ab(z - 0.68) - 0.03, ab(b) - 0.34)))), IRON, 0.65, 1.1, 0.02);
  } else if (what === "an armourer's anvil") {
    put((a, b, z) => mx(oct(a, b, 0.26), z - 0.42), OAK, 0.3, 0.44);
    put((a, b, z) => mn(mx(ab(a) - 0.17, ab(b) - 0.11, ab(z - 0.52) - 0.12), mx(ab(a - 0.05) - 0.3 - mx(0, a) * 0.25, ab(b) - 0.13 + mx(0, a - 0.12) * 0.42, ab(z - 0.68) - 0.07)), IRON, 0.5, 0.78, 0.01);
  } else if (what === 'the war table, its map' || what === 'a long table') {
    const al = what === 'a long table' && v === 1, map = !(what === 'a long table'), g = (f: F3): F3 => (al ? (a, b, z) => f(b, a, z) : f), L = map ? 0.62 : 1.1, W = map ? 0.5 : 0.36;
    put(g((u, w, z) => mn(mx(ab(u) - L, ab(w) - W, ab(z - 0.66) - 0.05), mx(ab(ab(u) - L + 0.14) - 0.07, ab(ab(w) - W + 0.12) - 0.06, z - 0.62))), OAK, al ? 0.5 : L + 0.05, 0.72, 0, false, al ? L + 0.05 : 0.55);
    // (no map: a model of his castle in stone blocks, and little gold men on it)
    if (map) put((a, b, z) => { let q = 9; for (let i = 0; i < 6; i++) q = mn(q, mx(ab(a - (h2(i, s) - 0.5) * 0.8) - 0.09, ab(b - (h2(i, s, 1) - 0.5) * 0.6) - 0.08, z - 0.75 - 0.22 * h2(i, s, 2), 0.7 - z)); return q; }, (_a, b) => (b > 0.12 ? GOLD : ASHLAR), 0.55, 1.0, 0.02);
    else put(g((u, w, z) => { let q = 9; for (let i = 0; i < 5; i++) q = mn(q, mx(oct(u - (i - 2) * 0.42, w - (h2(i, s) - 0.5) * 0.36, 0.055 + 0.04 * (i & 1)), z - 0.78 - 0.1 * h2(i, s, 1), 0.7 - z)); return q; }), PLATE, 0.45, 0.95, 0.02, false, 1.05);
  } else if (what === 'barracks bunks') {
    const g = (f: F3): F3 => (v === 1 ? (a, b, z) => f(b, a, z) : f);
    put(g((u, w, z) => mn(mx(ab(ab(u) - 0.9) - 0.055, ab(ab(w) - 0.4) - 0.055, z - 1.5), mx(ab(u) - 0.92, ab(w) - 0.42, mn(ab(z - 0.36), ab(z - 1.08)) - 0.06))), OAK, v === 1 ? 0.5 : 1, 1.55, 0, false, v === 1 ? 1 : 0.5);
    put(g((u, w, z) => mx(ab(u) - 0.84, ab(w) - 0.36 + 0.03 * Math.sin(u * 9), mn(ab(z - 0.48), ab(z - 1.2)) - 0.08)), (a, b) => ((v === 1 ? b : a) > 0.35 ? LINEN : ROYAL), v === 1 ? 0.5 : 1, 1.35, 0.02, false, v === 1 ? 1 : 0.5);
  } else if (what === "the king's great bed") bed(X, Y);
  else if (what === "the songbird's silk cushion") {
    // (THE CASKET HIS GOBLET LAY IN, for as long as he had it: open, lined with blue, and in the lining the place where it stood)
    put((a, b, z) => mn(mx(oct(a, b, 0.08), z - 0.56), mx(oct(a, b, 0.24), z - 0.06), mx(ab(a) - 0.3, ab(b) - 0.24, ab(z - 0.59) - 0.03)), OAK, 0.36, 0.63);
    const cup: F3 = (u, w, z) => mx(ab(u) - (z < 0.05 ? 0.09 : z < 0.13 ? 0.025 : z < 0.17 ? 0.045 : 0.03 + 0.085 * Math.sqrt(mx(0, (z - 0.17) / 0.17))), z - 0.34, -z, ab(w) - 0.1);
    put((a, b, z) => { const h = z - 0.62, lid = mx(ab(a) - 0.29, ab((b + 0.24) * 0.96 + (h - 0.24) * 0.28) - 0.035, ab((h - 0.24) * 0.96 - (b + 0.24) * 0.28) - 0.22); return mn(mx(ab(a) - 0.29, ab(b) - 0.21, ab(h - 0.1) - 0.1, -mx(ab(a) - 0.25, ab(b) - 0.17, 0.1 - h)), mx(lid, -cup(a, b + 0.24, h - 0.08))); }, (a, b, z) => { const h = z - 0.62; return cup(a, 0, h - 0.08) < 0.012 && b < 0 ? IRON : ab(ab(a) - 0.27) < 0.022 || h > 0.43 || (h < 0.2 && ab(ab(b) - 0.2) < 0.02 && h > 0.17) ? GOLD : b < 0.15 && ab(a) < 0.25 ? ROYAL : OAK; }, 0.36, 1.15, 0.01);
  } else if (what === 'battlements') {
    // (the wall walk's far edge: a parapet to the breast, merlons over it, the city beyond)
    A.add({ f: (x, y, z) => mn(mx(ab(x - 24.32) - 0.24, ab(y - Y) - 0.5, z - 0.77), mx(ab(x - 24.32) - 0.28, ab(y - Y) - 0.5, ab(z - 0.77) - 0.035), mx(ab(x - 24.32) - 0.22, ab(y / 0.8 - Math.floor(y / 0.8) - 0.5) * 0.8 - 0.23, ab(y - Y) - 0.5, z - 1.17)), m: ASHLAR, box: [23.95, Y - 0.5, 0, 24.7, Y + 0.5, 1.55] });
  } else if (what === 'body') {
    put((a, b, z) => mn(mx(ab(a + 0.1) - 0.5, ab(b) - 0.17 + (a + 0.1) * 0.05, z - 0.2 + ab(b) * 0.5), mx(oct(a - 0.52, b, 0.12), z - 0.2), mx(ab(b - 0.3 - a * 0.25) - 0.05, ab(a - 0.1) - 0.34, z - 0.1)), (a, b, z) => (a > 0.42 ? LINEN : ab(b) > 0.2 || z < 0.08 ? OAK : ROYAL), 0.8, 0.3, -0.3);
  }
}
/** THE GREAT BED, as large as a house: in an alcove behind the line of the wall, its foot out on the boards; its curtains drawn back, its sheets thrown off. */
function bed(X: number, Y: number): void {
  const k = 0.76, T = (f: F3): F3 => (x, y, z) => f((x - X) / k, (y - Y) / k, z / k), add = (f: F3, m: A.Obj['m'], b: number[], dd: number): void => { A.add({ f: (x, y, z) => T(f)(x, y, z) * k, m: typeof m === 'number' ? m : T(m as F3), stand: true, d: X + Y + dd * k, box: [X + b[0] * k, Y + b[1] * k, b[2] * k, X + b[3] * k, Y + b[4] * k, b[5] * k] }); };
  add((a, b, z) => mn(mx(ab(a) - 0.46, ab(b) - 0.34, z - 0.36), mx(ab(a) - 0.5, ab(b) - 0.38, ab(z - 0.36) - 0.05)), OAK, [-0.55, -0.42, 0, 0.55, 0.42, 0.44], 0);
  add((a, b, z) => mn(mx(ab(ab(a) - 1.25) - 0.1, ab(ab(b + 1.95) - 1.0) - 0.1, z - 3.1), mx(ab(a) - 1.4, ab(b + 1.95) - 1.15, ab(z - 3.15) - 0.13), mx(ab(a) - 1.3, ab(b + 1.95) - 1.05, z - 0.7), mx(ab(a) - 1.2, ab(b + 2.95) - 0.08, z - 1.9 + ab(a) * 0.3)), (a, b, z) => (z > 3.05 && z < 3.2 ? GOLD : OAK), [-1.45, -3.15, 0, 1.45, -0.7, 3.4], -1.9);
  add((a, b, z) => mn(mx(ab(a) - 1.14, ab(b + 1.95) - 0.94, ab(z - 0.86) - 0.18 - 0.05 * noise(a * 3, b * 3, 4)), mx(ab(ab(a) - 0.5) - 0.38, ab(b + 2.6) - 0.24, ab(z - 1.12) - 0.13)), (a, b) => (b > -1.75 - a * 0.5 ? ROYAL : LINEN), [-1.2, -3, 0.6, 1.2, -0.9, 1.35], -1.85);
  add((a, b, z) => mx(ab(ab(a) - 1.27 - 0.05 * Math.sin(b * 17)) - 0.05, ab(ab(b + 1.95) - 0.8) - 0.26 + mx(0, 1.4 - ab(z - 1.4)) * 0.06, z - 3.05, 0.1 - z) * 0.8, ROYAL, [-1.45, -3.1, 0.1, 1.45, -0.8, 3.05], -1.8);
}

// --- what moves ---
export function propSteps(kind: string, X: number, Y: number): Step[][] {
  const s = Math.round(X * 31 + Y * 17);
  const K = 0.78; // (a barrel comes to his belt)
  const one = (f: F3, m: A.Obj['m'], r: number, z1: number): Step[] => [{ f: (x, y, z) => f((x - X) / K, (y - Y) / K, z / K) * K, m: typeof m === 'number' ? m : (x, y, z) => (m as F3)((x - X) / K, (y - Y) / K, z / K), stand: true, d: X + Y, box: [X - r * K, Y - r * K, 0, X + r * K, Y + r * K, z1 * K] }];
  if (kind === 'chest') return [false, true].map((open) => {
    const k = 1.2, f: F3 = (a, b, z) => {
      const body = mx(box(a, b, z, 0, 0, 0.24, 0.42, 0.28, 0.24), open ? -mx(ab(a) - 0.34, ab(b) - 0.2, 0.12 - z) : -9);
      return mn(body, open ? mx(ab(a) - 0.44, ab((b + 0.36) * 0.94 + (z - 0.62) * 0.34) - 0.06, ab((z - 0.62) * 0.94 - (b + 0.36) * 0.34) - 0.26) : mx(ab(a) - 0.44, ab(b) - 0.3, 0.48 - z, z - 0.7 + ab(b) * 0.5));
    };
    return one((a, b, z) => f(a / k, b / k, z / k) * k, (a, b, z) => (open && ab(a) < 0.4 && ab(b) < 0.24 && z < 0.48 ? IRON : ab(ab(a) - 0.36) < 0.06 || ab(z - 0.55) < 0.04 || (ab(a) < 0.11 && ab(z - 0.48) < 0.12) ? GOLD : ROYAL), 0.9, 1.2);
  });
  const bits = one((a, b, z) => { let q = 9; for (let i = 0; i < 7; i++) { const u = a - (h2(i, s) - 0.5) * 0.7, w = b - (h2(i, s, 1) - 0.5) * 0.7, t = h2(i, s, 2) * 3; q = mn(q, mx(ab(u * Math.cos(t) + w * Math.sin(t)) - 0.06 - 0.09 * h2(i, s, 3), ab(w * Math.cos(t) - u * Math.sin(t)) - 0.05, z - 0.05 - 0.07 * h2(i, s, 4) - u * 0.4)); } return q * 0.8; }, kind === 'barrel' ? OAK : LINEN, 0.6, 0.3);
  if (kind === 'barrel') return [one((a, b, z) => mx(oct(a, b, 0.3 - (z - 0.42) ** 2 * 0.35), z - 0.86, -z) * 0.9, (_a, _b, z) => (ab(ab(z - 0.43) - 0.27) < 0.045 ? IRON : OAK), 0.42, 0.9), bits];
  return [one((a, b, z0) => { const z = z0 / 1.12, r = z < 0.42 ? 0.15 + 0.32 * z : z < 0.62 ? 0.285 - (z - 0.42) * 0.65 : 0.14 + (z > 0.7 ? 0.05 : 0); return mx(oct(a, b, r), z - 0.78, -z) * 0.75; }, (_a, _b, z) => (ab(z / 1.12 - 0.45) < 0.035 || z > 0.78 ? GOLD : ROYAL), 0.42, 0.92), bits];
}
/** A portcullis across a room (act3/keep.gd: up, shaking, falling, slammed, down): up, its points alone hang in the slot of the two posts that hold it. */
export function portSteps(q: { x: number; y: number; n: number; alongX: boolean }): Step[][] {
  const X = q.x + (q.alongX ? q.n / 2 : 0.5), Y = q.y + (q.alongX ? 0.5 : q.n / 2), half = q.n / 2, H = 2.35;
  return [1.9, 1.66, 0.85, 0, 0].map((up, k) => {
    const f = (v: number, w: number, z0: number): number => {
      const z = z0 - up, u = ab(((v / 0.3 + 40) % 1) - 0.5) * 0.3, h = ab((((z - 0.1) / 0.36 + 40.5) % 1) - 0.5) * 0.36;
      const bars = mx(mn(mx(u - 0.034, ab(w) - 0.034), mx(h - 0.028, ab(w) - 0.028, 0.2 - z), mx(u - 0.06 + mx(0, 0.17 - z) * 0.42, ab(w) - 0.06, z - 0.17)), ab(v) - half, -z, z0 - H);
      return mn(bars, mx(ab(ab(v) - half + 0.05) - 0.08, ab(w) - 0.13, z0 - H - 0.06), mx(ab(v) - half, ab(w) - 0.1, ab(z0 - H) - 0.09));
    };
    void k;
    return [{ f: q.alongX ? (x, y, z) => f(x - X, y - Y, z) : (x, y, z) => f(y - Y, x - X, z), m: (x, y, z) => { const v = q.alongX ? x - X : y - Y; return ab(ab(v) - half + 0.05) < 0.09 || z > H - 0.1 ? ASHLAR : IRON; }, stand: true, d: X + Y, box: q.alongX ? [X - half - 0.1, Y - 0.22, 0, X + half + 0.1, Y + 0.22, H + 0.2] : [X - 0.22, Y - half - 0.1, 0, X + 0.22, Y + half + 0.1, H + 0.2] }];
  });
}
/** The clockwork songbird, broken; then no longer there. */
export function birdSteps(X: number, Y: number): (Step[] | null)[] {
  const f: F3 = (a, b, z) => mn(mx(Math.hypot(a * 0.8, b, (z - 0.13) * 1.1) - 0.17, 0.0 - z), Math.hypot(a - 0.24, b + 0.05, z - 0.2) - 0.09, mx(ab(b + 0.05) - 0.03, ab(a - 0.36) - 0.07, ab(z - 0.2) - 0.03), mx(ab(b - 0.22 - a * 0.2) - 0.1, ab(a + 0.1) - 0.24, ab(z - 0.05 - b * 0.1) - 0.025), mx(ab(Math.hypot(a + 0.42, b - 0.1) - 0.1) - 0.025, z - 0.05, -z), mx(ab(Math.hypot(a + 0.1, b + 0.34) - 0.07) - 0.025, z - 0.05, -z));
  return [[{ f: (x, y, z) => f((x - X) / 0.9, (y - Y) / 0.9, z / 0.9) * 0.88, m: GOLD, stand: true, d: X + Y, box: [X - 0.7, Y - 0.6, 0, X + 0.6, Y + 0.6, 0.45] }], null];
}
void taper;
