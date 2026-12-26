// WHAT STANDS ABOUT THE CHAINED ONE AS HE IS FOUND ON HIS SHORE: he hangs by his wrists between TWO MASTS, under HALF A HULL that lies keel up over his back. He hauls; the masts bend over him
// and crack; they go, whip back and come down behind him; the hull is lifted off its sand, breaks along its keel and falls open to both sides, its ribs up. His own pictures are the ones he has
// (chained_scene.ts: its clock, its leans, where his chains run); these are made round them, in the shore's stuffs and light. Told from his place: x the way he faces, y his right, z up; tiles.
//   Baked by tools/shore_things_bake.ts entrance; laid by godot/scripts/shore/shore_entrance.gd.
import { GO, leanAt } from './chained_scene';
import { capsule, h2, noise } from './solid/shapes';
import * as A from './solid/world';
import { IRON, PLANK, ROPE, SAIL, SAND, SHELL, TIMBER, WEED, grain } from './ship_shore';
import type { Put } from './ship_shore';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
type V = [number, number, number];
/** (when what comes down strikes: godot/scripts/chained_entrance_times.gd) */
const CRASH = 2.34;
/** His pillars' own measures, as big as his fight is (1.2), in tiles: where each stands from him; how high its ring is, and where it splits. */
const T = 1.2 / 39.19;
export const AT: Record<'L' | 'R', V> = { L: [-64 * T, -47 * T, 0], R: [-64 * T, 47 * T, 0] };
const RING = 183 * T, MID = (12 + 35.4 * 3) * T, FOOT = 12 * T, HIGH = 6.35, STUMP = 0.42;
/** How they come down: which way each falls, from him. */
const FALLS: Record<'L' | 'R', number> = { L: Math.PI + 0.9, R: Math.PI - 0.79 };
const ease = (v: number): number => { const u = mx(0, mn(1, v)); return u * u * (3 - 2 * u); };
/** A MAST at `t` of the scene. `side`: L away from the eye. Its foot at `at`. */
export function mast(at: V, side: 'L' | 'R', t: number): Put[] {
  const l = leanAt(mn(t, GO)), D = Math.PI / 180, gone = t - GO, seed = side === 'L' ? 1 : 2, r0 = side === 'L' ? 0.33 : 0.37;
  // (gone: it whips back upright, over, and down on its back; strikes, springs once, lies)
  const land = CRASH - GO + (side === 'L' ? 0.0 : 0.05), fall = gone <= 0 ? 0 : gone < land ? 86 * (gone / land) ** 2.1 : 86 - 7 * mx(0, sin(((gone - land) / 0.22) * Math.PI)) * mx(0, 1 - (gone - land) / 0.22);
  const back = gone <= 0 ? 1 : mx(0, 1 - gone / 0.12), fwd = l.fwd * D * back, bend = l.bend * D * back, w = FALLS[side], ax = cos(w), ay = sin(w), down = gone > 0;
  const cf = cos(fwd), sf = sin(fwd), ct = cos(fall * D), st = sin(fall * D), cb = cos(bend), sb = sin(bend);
  /** (from the world into the mast as it grew: up it, and across; `up1`: whether the piece over the split is asked for) */
  const into = (x: number, y: number, z: number, up1: boolean): V => {
    let X = x - at[0], Y = y - at[1], Z = z - at[2] - STUMP;
    if (down) { const a = X * ax + Y * ay, b = -X * ay + Y * ax, a1 = a * ct - (Z - 0.1) * st, z1 = a * st + (Z - 0.1) * ct; X = a1 * ax - b * ay; Y = a1 * ay + b * ax; Z = z1; }
    { const x1 = X * cf - Z * sf, z1 = X * sf + Z * cf; X = x1; Z = z1 + STUMP; }
    if (up1) { const dz = Z - MID, x1 = X * cb - dz * sb, z1 = X * sb + dz * cb; X = x1; Z = MID + z1; }
    return [X, Y, Z];
  };
  const R = (z: number): number => r0 - 0.022 * z, jag = (a: number, k: number): number => { const n = Math.floor(((a + Math.PI) / 6.2832) * 11); return h2(n, k + seed, 1001); };
  const split = l.crack, body = (p: V, z0: number, z1: number, j0: number, j1: number): number => { const [X, Y, Z] = p, a = Math.atan2(Y, X), q = hy(X, Y); return mx(q - R(Z) - 0.012 * sin(a * 11), z0 + j0 * jag(a, 3) - Z, Z - z1 - j1 * (jag(a, 5) - 0.5)) * 0.75; };
  const box = [at[0] - 7, at[1] - 7, -0.05, at[0] + 7, at[1] + 7, 7.2], id = { box, stand: true, d: at[0] + at[1] };
  const wood = (p: V, x: number, y: number): void => {
    const [X, Y, Z] = p, a = Math.atan2(Y, X), n = Math.floor(((a + Math.PI) / 6.2832) * 11), f = ((a + Math.PI) / 6.2832) * 11 - n;
    S.m = TIMBER; S.v = 0.35 + (h2(n, seed, 1002) - 0.5) * 0.9 + (f < 0.1 ? -1.1 : 0) + grain(Z, a * 1.6, n & 7);
    // (cracks, pale inside, that run as he hauls: at the split and at the foot)
    if (split > 0.05) for (const [zz, k] of [[MID, 1], [STUMP + 0.25, 0.8], [RING - 0.5, 0.5]]) { const run = ab(Z - zz - 0.45 * sin(a * 2 + zz) - 0.2 * (noise(a * 4, Z * 3, 1003) - 0.5)); if (run < 0.05 * split * k) S.v = -3; else if (run < 0.16 * split * k) { S.m = PLANK; S.v = 1.7; } }
    if (hy(X, Y) < R(Z) - 0.05) { S.m = PLANK; S.v = 1.5 + (f < 0.2 ? -1.5 : 0); }
    if (Z < 0.9 + 0.5 * noise(a * 2, 3, 1004)) { S.m = WEED; S.v = (noise(a * 6, Z * 5, 1005) - 0.5) * 1.8 - 0.5; if (noise(a * 9, Z * 9, 1006) > 0.72) { S.m = SHELL; S.v = -1.2; } }
    void x; void y;
  };
  const out: Put[] = [];
  out.push({ f: (x, y, z) => { const lo = into(x, y, z, false), hi = into(x, y, z, true); let d = mn(body(lo, down ? STUMP + 0.05 : 0, MID + 0.12, down ? 0.4 : 0, 0.2), body(hi, MID - 0.12, HIGH, 0, 0.5)); if (down) { const X = x - at[0], Y = y - at[1], Z = z - at[2]; d = mn(d, body([X, Y, Z], -0.1, STUMP - 0.1, 0, 0.55)); } return mx(d, -z); }, m: TIMBER, ...id, paint: (x, y, z) => {
    if (down && hy(x - at[0], y - at[1]) < r0 + 0.02 && z < STUMP + 0.25 && into(x, y, z, false)[2] < STUMP) { wood([x - at[0], y - at[1], z - at[2]], x, y); if (z > STUMP - 0.12) { S.m = PLANK; S.v = 1.4; } return; }
    const lo = into(x, y, z, false); wood(lo[2] > MID ? into(x, y, z, true) : lo, x, y);
  } });
  // (hoops; the band and the ring his chain runs through; a wrapping of rope; the shrouds' ends that hang from its head, a rag of sail)
  out.push({ f: (x, y, z) => { const lo = into(x, y, z, false), hi = into(x, y, z, true); let d = 9; for (const k of [1.35, 2.5]) d = mn(d, mx(ab(hy(lo[0], lo[1]) - R(lo[2]) - 0.02) - 0.045, ab(lo[2] - k) - 0.07)); for (const k of [RING, HIGH - 0.45]) d = mn(d, mx(ab(hy(hi[0], hi[1]) - R(hi[2]) - 0.02) - 0.05, ab(hi[2] - k) - 0.1)); const s = side === 'L' ? 1 : -1, c = [0.95 * (R(RING) + 0.24), 0.3 * s * (R(RING) + 0.24), RING - 0.05], u = (hi[0] - c[0]) * 0.95 + (hi[1] - c[1]) * 0.3 * s, w1 = -(hi[0] - c[0]) * 0.3 * s + (hi[1] - c[1]) * 0.95; return mn(d, hy(hy(u, hi[2] - c[2]) - 0.17, w1) - 0.045) * 0.75; }, m: IRON, ...id, paint: () => { S.v = 0.6; } });
  out.push({ f: (x, y, z) => { const lo = into(x, y, z, false), q = hy(lo[0], lo[1]) - R(lo[2]) - 0.03, a = Math.atan2(lo[1], lo[0]) / 6.2832, p = 0.105, zz = (((lo[2] / p + a) % 1) + 1) % 1; return mx(hy(q, (zz - 0.5) * p) - 0.05, ab(lo[2] - 1.95) - 0.26) * 0.7; }, m: ROPE, ...id });
  const sway = 0.12 * sin(t * 9 + seed) * (t > 0.9 ? 1 : 0.3);
  out.push({ f: (x, y, z) => { const hi = into(x, y, z, true); let d = 9; for (const [a, k, n] of [[0.6, 2.4, 1], [2.6, 1.5, 2], [4.4, 3.1, 3]]) { const u = HIGH - 0.5 - hi[2], g = R(HIGH) + 0.05 + (0.12 + 0.1 * sway) * u; d = mn(d, mx(hy(hi[0] - cos(a) * g - 0.05 * sin(u * 3 + n), hi[1] - sin(a) * g) - 0.032, -u, u - k)); } return d * 0.7; }, m: ROPE, ...id, paint: () => { S.v = -0.4; } });
  out.push({ f: (x, y, z) => { const hi = into(x, y, z, true), u = HIGH - 0.3 - hi[2], g = (hi[0] * 0.3 + hi[1] * (side === 'L' ? -0.95 : 0.95)), c = hi[0] * 0.95 - hi[1] * (side === 'L' ? -0.3 : 0.3); return mx(ab(c + 0.1 * sin(u * 4 + g * 3 + t * 8)) - 0.03, -g, g - 0.75 + 0.5 * mx(0, u - 0.5) - 0.18 * noise(u * 5, seed, 1007), -u, u - 1.35) * 0.6; }, m: SAIL, ...id, paint: (x, y, z) => { S.v = (noise((x + y) * 2.2, z * 1.6, 1008) - 0.5) * 2.4 - 0.6; } });
  // (the sand heaped at its foot, thrown up as it goes)
  out.push({ f: (x, y, z) => { const X = x - at[0], Y = y - at[1], a = Math.atan2(Y, X), r = hy(X, Y) / (0.85 + 0.12 * sin(a * 3 + seed) + 0.06 * sin(a * 7)); return (z - (0.16 + 0.12 * split) * mx(0, 1 - r * r) * (0.8 + 0.5 * noise(x * 4, y * 4, 1009)) + 0.03 * mx(0, r - 0.92) * 9) * 0.62; }, m: SAND, box: [at[0] - 1.1, at[1] - 1.1, -0.03, at[0] + 1.1, at[1] + 1.1, 0.45], stand: true, d: at[0] + at[1] + 0.02, paint: (x, y) => { S.v = -0.4 + (noise(x * 5, y * 5, 1010) - 0.5) * 0.9; } });
  return out;
}

/** HALF A HULL, keel up, `at` his place: its broken end open toward the way he faces, its bow behind him; at `t` of the scene. */
const LONG = 2.75, WIDE = 1.12, ARCH = 3.15;
export function hull(at: V, t: number): Put[] {
  const l = leanAt(mn(t, GO)), gone = t - GO, D = Math.PI / 180;
  // (it stirs at each jerk; it goes up over his back; it breaks along the keel and falls open; strikes, rocks once)
  const lift = gone <= 0 ? 7 * l.crack : gone < 0.16 ? 7 + 15 * ease(gone / 0.16) : mx(0, 22 * (1 - ((gone - 0.16) / 0.22) ** 2)), up = gone <= 0 ? 0.12 * l.crack : gone < 0.38 ? 0.12 + 0.75 * sin(mn(1, gone / 0.38) * Math.PI) * (1 - 0.2 * gone) : 0;
  const land = CRASH - GO + 0.06, open = gone <= 0.05 ? 0 : gone < land ? 98 * ((gone - 0.05) / (land - 0.05)) ** 1.6 : 98 - 9 * mx(0, sin(((gone - land) / 0.24) * Math.PI)) * mx(0, 1 - (gone - land) / 0.24);
  // (what is higher than this has flown off it in pieces)
  const left = gone < 0.12 ? 9 : mx(1.35, 3.3 - (gone - 0.12) * 9);
  const cl = cos(lift * D), sl = sin(lift * D), co = cos(open * D), so = sin(open * D), X0 = -LONG - 0.1;
  /** (how wide and how high it is at `s`, from its bow (0) to its broken end (1)) */
  const B = (s: number): number => WIDE * mx(0.02, 1 - (1 - mn(1, s / 0.72)) ** 2.3) ** 0.6, H = (s: number): number => ARCH * (0.52 + 0.48 * mn(1, s / 0.6) ** 0.8);
  /** (from the world into the hull as it was: along it, across, up; `k` which half) */
  const into = (x: number, y: number, z: number, k: number): V => {
    let X = x - at[0] - X0, Y = y - at[1], Z = z - at[2] - up; { const x1 = X * cl + Z * sl, z1 = -X * sl + Z * cl; X = x1; Z = z1; }
    // (each half turned about its own edge on the sand)
    const e = Y * k - WIDE, y1 = e * co - Z * so * 1, z1 = e * so + Z * co; void y1;
    return [X, (e * co + -Z * so) + WIDE, z1];
  };
  const shell = (p: V, k: number): [number, number] => {
    const [X, Y, Z] = p, s = X / LONG, b = B(s), h = H(s), a = Math.atan2(Z / h, mx(-0.2, Y) / b), q = (hy(mx(0, Y) / b, Z / h) - 1) * mn(b, h), row = Math.floor(a * 6.4), f = a * 6.4 - row, end = LONG * (0.86 + 0.2 * h2(row, k > 0 ? 1 : 0, 1021)) - (row % 3 === 1 ? 0.35 : 0), hole = noise(X * 1.3 + k * 5, a * 3.2, 1022);
    const keelgap = open > 0 ? 0.05 + 0.1 * h2(Math.floor(X * 6), k > 0 ? 3 : 4, 1023) : -0.2;
    return [mx(ab(q) - 0.055 - (f < 0.12 ? -0.02 : 0), X - end, -X + 0.02, -Z - 0.02, keelgap - Y, hole > 0.74 && s > 0.25 ? 0.05 : -9, Z - left - 0.45 * h2(Math.floor(X * 3.2), k > 0 ? 7 : 8, 1033)) * 0.55, a];
  };
  const ribs = (p: V, k: number): number => { const [X, Y, Z] = p, n = Math.round(X / 0.52), s = (n * 0.52) / LONG, b = B(s) - 0.09, h = H(s) - 0.09, q = (hy(mx(0, Y) / b, Z / h) - 1) * mn(b, h), torn = open > 0 ? 0.25 * h2(n, k > 0 ? 5 : 6, 1024) : -0.2; return mx(ab(q) - 0.075, ab(X - n * 0.52) - 0.07, n < 1 || n > 5 ? 1 : -1, -Z - 0.02, torn - Y, Z - left - 0.75 * h2(n, k > 0 ? 9 : 10, 1034)) * 0.55; };
  const r = 5.4, id = { box: [at[0] - r - 0.6, at[1] - r + 1, -0.05, at[0] + 2.4, at[1] + r - 1, 5.2], stand: true, d: at[0] + at[1] - 2 }, out: Put[] = [];
  for (const k of [-1, 1]) {
    out.push({ f: (x, y, z) => mx(shell(into(x, y, z, k), k)[0], -z), m: PLANK, ...id, paint: (x, y, z) => {
      const p = into(x, y, z, k), [X, Y, Z] = p, [, a] = shell(p, k), row = Math.floor(a * 6.4), f = a * 6.4 - row, s = X / LONG, inner = hy(mx(0, Y) / B(s), Z / H(s)) < 1;
      S.v = (h2(row, Math.floor(X / 1.1 + row * 0.4), 1025) - 0.5) * 1.1 + (f < 0.13 ? -1.4 : 0.2) + grain(X, a * 3, row & 7) - (inner ? 1.0 : 0);
      if (!inner) { const g = noise(X * 1.5 + k * 3, a * 2.4, 1026); if (g > 0.6) { S.m = WEED; S.v = (noise(X * 8, a * 14, 1027) - 0.5) * 2.2; } else if (g < 0.36 && h2(Math.floor(X * 13), Math.floor(a * 26), 1028) > 0.6) { S.m = SHELL; S.v = -0.8; } }
      if (ab((((X / 0.52) % 1) + 1) % 1 - 0.5) > 0.44 && f > 0.35 && f < 0.6) { S.m = IRON; S.v = 0.4; }
      const end = LONG * (0.86 + 0.2 * h2(row, k > 0 ? 1 : 0, 1021)) - (row % 3 === 1 ? 0.35 : 0); if (X > end - 0.14) { S.m = PLANK; S.v = 1.8; }
    } });
    out.push({ f: (x, y, z) => mx(ribs(into(x, y, z, k), k), -z), m: TIMBER, ...id, paint: (x, y, z) => { const [X, Y, Z] = into(x, y, z, k); S.v = 0.6 + grain(Z + Y, X, 3); if (open > 0 && (Y < 0.32 || Z > left - 0.1)) { S.m = PLANK; S.v = 1.8; } } });
  }
  // (the keel goes with the far half)
  out.push({ f: (x, y, z) => { const [X, Y, Z] = into(x, y, z, -1), s = mx(0, X / LONG), h = H(s); return mx(ab(Y + 0.02) - 0.1, ab(Z - h - 0.08) - 0.15, X - LONG - 0.35 + 0.3 * h2(Math.floor(Z * 14), 2, 1029), -X - 0.12, -z, Z - left - 0.3) * 0.6; }, m: TIMBER, ...id, paint: (x, y, z) => { const [X, , Z] = into(x, y, z, -1); S.v = 0.4 + grain(X, Z, 1); if (X > LONG + 0.05) { S.m = PLANK; S.v = 1.6; } else if (noise(X * 3, Z * 6, 1030) > 0.6) S.m = WEED; } });
  // (sand drifted against its foot, that slides off as it goes)
  if (gone < 0.1) out.push({ f: (x, y, z) => { const X = x - at[0] - X0, Y = ab(y - at[1]), b = B(mx(0.05, X / LONG)) + 0.1, q = (Y - b) / 0.42, e = mx(0, 1 - q * q) * (X > -0.4 && X < LONG - 0.2 ? 1 : 0) * (1 - 0.6 * l.crack); return (z - 0.34 * e * (0.7 + 0.6 * noise(x * 2.4, y * 2.4, 1031)) + 0.01) * 0.55; }, m: SAND, ...id, paint: (x, y) => { S.v = -0.4 + (noise(x * 5, y * 5, 1032) - 0.5); } });
  void capsule;
  return out;
}
