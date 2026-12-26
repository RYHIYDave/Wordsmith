// WHAT THE CHAINED ONE'S FIGHT USES ON HIS SHORE, in the shore's own stuffs and light (ship_shore.ts; art/solid/world.ts), each a picture of its own, a byte a dot, in the
// place's own numbers: what closes the clouds over the sand closes them over these. Baked by tools/shore_things_bake.ts, laid by godot/scripts/shore/shore_fight.gd.
//   THE ANCHOR (`anchor`, `planted`): standing in the sand as he is found bound to it, leaning a little more each time he heaves on its chain. (Out of the sand it is anchor_held.ts, by the same shape.)
//   THE STAKES OF HIS PLACE (`stake`): two stumps of masts, two frames of a hull; whole, sprung, broken off.
//   THE WRECKERS' FIRES: an iron basket on a pole. AND THE SAND'S OWN (`sandPic`): the hole, the crater, clods, prints: heights, lit as sand is.
import * as A from './solid/world';
import { capsule, h2, noise } from './solid/shapes';
import { FALL, IRON, LAMP, PAINT, PLANK, ROCK, ROPE, SAND, SHELL, TIMBER, WEED, WET, frame, grain } from './ship_shore';
import type { Put } from './ship_shore';

const { S } = A;
const mx = Math.max, mn = Math.min, ab = Math.abs, hy = Math.hypot, sin = Math.sin, cos = Math.cos;
export type V = [number, number, number];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V): V => { const l = hy(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Toward the eye. */
export const EYE: V = norm([A.K, A.K, 1]);
const round = (c: V, r: number): number[] => [c[0] - r, c[1] - r, c[2] - r, c[0] + r, c[1] + r, c[2] + r];

// --- THE ANCHOR ---
/** Along its shank from the crown (0): where its ring is, where its stock goes through, how far its arms' round is; the middle it swings about; how far out the bow of its ring is. */
export const ANCHOR = { ring: 3.86, stock: 3.16, arm: 1.85, mid: 1.75, bow: 4.34 };
/** The anchor with `at` its middle, `u` the way its shank points, its arms always broad to the eye. `size` 4 all of it, wet clods and weed on it; 3 bare; 2 one fluke gone; 1 the
 *  shank; 0 its ring. `cut`: nothing of it below the ground (it stands in the sand). `broad`: the way its first arm goes, where that is told. */
export function anchor(at: V, u0: V, size: number, cut = false, broad?: V, stub = 1, palms = 0): Put[] {
  const u = norm(u0);
  let w = broad ?? cross(u, EYE);
  w = hy(...w) < 0.2 ? [0.7071, -0.7071, 0] : norm(w);
  if (!broad && w[0] - w[1] < 0) w = [-w[0], -w[1], -w[2]];
  if (!broad) { const q = cross(u, w), t = 0.42; w = norm([0, 1, 2].map((i) => w[i] * cos(t) + q[i] * sin(t)) as V); } // (a little out of the broad: so its stock is seen beside it, and the breadth of its palms)
  const n = cross(u, w), to = (x: number, y: number, z: number): V => { const p: V = [x - at[0], y - at[1], z - at[2]]; return [dot(p, u) + ANCHOR.mid, dot(p, w), dot(p, n)]; };
  const box = round(at, 3.0), over = (z: number): number => (cut ? -z - 0.02 : -9), id = { box, stand: true, d: at[0] + at[1] };
  const R = ANCHOR.arm, arm = (a: number, b: number): [number, number] => [hy(b, a - R) - R, Math.atan2(ab(b), R - a)], TIP = 1.36;
  /** (a palm: how broad it is at `t` of its length: a spade, its point toward the arm's) */
  const spade = (t: number): number => (t < 0 || t > 1 ? 0 : 0.8 * (t < 0.24 ? 0.42 + 0.58 * Math.sqrt(t / 0.24) : mx(0, 1 - ((t - 0.24) / 0.76) ** 1.45)));
  const iron = (a: number, b: number, d: number): number => {
    let q = 9;
    if (size > 0) {
      const r = 0.255 - 0.027 * a, top = size === 1 ? 0.55 + 0.5 * h2(Math.floor(b * 14), Math.floor(d * 14), 701) : -0.1;
      q = mx(ab(b) - r, ab(d) - r, (ab(b) + ab(d)) * 0.7071 - r * 1.08, top - a, a - 3.72);
      q = mn(q, mx(hy(b, a - 3.68) - 0.25, ab(d) - 0.16)); // (its eye)
    }
    if (size > 1) {
      const [rho, th] = arm(a, b), off = size === 2 && b < 0, end = off ? 0.42 + 0.12 * h2(Math.floor(d * 13), Math.floor(rho * 13), 702) : TIP, thick = th < 0.9 ? 0.285 - 0.1 * th : mx(0.03, 0.195 - 0.36 * (th - 0.9));
      if (a < R + 0.4) {
        q = mn(q, mx(ab(rho) - thick, ab(d) - thick * 0.95, (th - end) * R));
        // (the palm: a shield of iron on the inner side of the arm, as broad as a door)
        if (!off) { const t = (th - 0.62) / 0.66; q = mn(q, mx(ab(rho + 0.16 + 0.05 * ab(d)) - 0.055, ab(d) - spade(t), -t * 0.9, (th - 1.28) * R)); }
      }
      // (the crown: where both arms come out of the shank, a blunt beak under it)
      q = mn(q, mx(ab(a + 0.02) - 0.32, ab(b) - 0.42 + a * 0.24, ab(d) - 0.29, -a - 0.36 + ab(b) * 0.35));
    }
    // (its ring, through the eye)
    const rr = hy(a - (size ? ANCHOR.ring : ANCHOR.mid) - 0.14, b) - 0.42;
    return mn(q, hy(rr, d) - 0.095);
  };
  const things: Put[] = [{ f: (x, y, z) => { const [a, b, d] = to(x, y, z); return mx(iron(a, b, d) * 0.8, over(z)); }, m: IRON, ...id, paint: (x, y, z) => {
    const [a, b, d] = to(x, y, z), long = noise(a * 0.9 + 9, (b + d) * 7, 711), g = noise(a * 5, (b - d) * 5, 712);
    // (black under tar; rust where it has run, in long streaks down from ring and stock; a chipped edge)
    S.m = long > 0.63 ? IRON : ROCK;
    S.v = S.m === IRON ? (g > 0.6 ? -0.6 : -1.4) : g > 0.72 ? -1.2 : -2.0;
    if (size > 1 && a < R + 0.4) { const [rho, th] = arm(a, b), t = (th - 0.62) / 0.66; if (t > 0 && t < 1 && rho < -0.09 && spade(t) - ab(d) < 0.075) { S.m = IRON; S.v = 0.7; } else if (palms && t > 0 && t < 1 && rho < -0.09) S.v += palms; } // (the palm's worn rim; `palms`: how much lighter their broad sides are, wet and seen from far)
    if (size > 1 && a < 0.5 && noise(a * 3 + 2, b * 2.2 + d, 713) > 0.7) { S.m = WEED; S.v = noise(a * 9, b * 9, 714) > 0.5 ? 0 : -1; }
    if (size > 1 && size !== 4 && noise(a * 6 + b * 4, d * 6 + b * 3, 715) > 0.79) { S.m = SHELL; S.v = -0.8; } // (barnacles)
  } }];
  if (size > 1) {
    // THE STOCK: one round beam of old wet oak (the browns of the weed's warm row) in two iron bands, through the shank's head; one half of it broken off short. One stuff from every side: four browns a small step apart, by which way
    // a place of it looks and by nothing else, so that the light glides over it as it turns
    const HOOPS = [0.46, 1.14], beam = (d: number): number => 0.245 - 0.035 * ab(d) + (HOOPS.some((q) => ab(-d - q) < 0.075) ? 0.03 : 0), SKY = norm([-0.7, 0.3, 0.9]);
    const end = (a: number, b: number, d: number): number => (d < 0 ? 1.62 : 0.42 + 0.2 * h2(Math.floor(a * 13), Math.floor(b * 13), 721));
    things.push({ f: (x, y, z) => { const [a, b, d0] = to(x, y, z), d = d0 * stub; return mx(mx(hy(a - ANCHOR.stock, b) - beam(d), ab(d) - end(a, b, d)) * 0.8, over(z)); }, m: PLANK, ...id, paint: (x, y, z) => {
      const [a, b, d0] = to(x, y, z), d = d0 * stub, g = a - ANCHOR.stock, h = hy(g, b) || 1, cap = ab(d) > end(a, b, d) - 0.03 && h < beam(d) - 0.03;
      const sun = cap ? 0 : (g / h) * dot(u, SKY) + (b / h) * dot(w, SKY), round_ = sun > 0.66 ? 3 : sun > 0.12 ? 2 : sun > -0.45 ? 1 : 0;
      const hoop = HOOPS.some((q) => ab(-d - q) < 0.075), line = !hoop && !cap && round_ > 0 && noise(d * 1.6 + 5, Math.atan2(b, g) * 3.2, 722) > 0.66 ? 1 : 0;
      S.m = hoop ? ROCK : WEED; S.row = 1; S.glow = (hoop ? 3 : 1) + round_ - line;
    } });
  }
  if (size > 3) {
    // WHAT CAME UP WITH IT: small clods of wet sand, on the crown and in the crook of each palm; they do not hide it
    const C: [number, number, number, number][] = [[0.02, 0.42, 0.24, 0.17], [-0.16, -0.12, 0.28, 0.2], [0.2, -0.5, 0.2, 0.15], [0.62, 1.16, 0.1, 0.24], [0.86, 1.2, -0.28, 0.16], [0.66, -1.12, 0.16, 0.25], [0.95, -1.24, -0.2, 0.15], [0.5, 0.92, 0.3, 0.13], [0.3, 0.2, 0.22, 0.12]];
    things.push({ f: (x, y, z) => { const [a, b, d] = to(x, y, z); let q = 9; for (const [p, r, s, k] of C) { const e = hy(a - p, (b - r) * 0.85, d - s) - k * (0.72 + 0.62 * noise(a * 5 + p * 9, b * 5 + d * 5, 731)); q = q < 0.15 && e < 0.15 ? mn(q, e) - 0.03 : mn(q, e); } return mx(q * 0.6, over(z)); }, m: SAND, ...id, paint: (x, y, z) => {
      const [a, b, d] = to(x, y, z), g = noise(a * 6, b * 6 + d * 4, 733), c = h2(Math.floor((a + d) * 14), Math.floor((b - d) * 14), 734);
      S.v = 0.7 + (g > 0.6 ? 0.5 : g < 0.38 ? -0.7 : 0); if (c > 0.985) { S.m = SHELL; S.v = 0.4; } else if (g > 0.7) { S.m = WET; S.v = 0.3; }
    } });
  }
  if (size > 2) {
    // WEED, in long flat ribbons that hang straight down from arms and crown
    const from: [number, number, number, number][] = [[0.75, 1.25, 0.2, 0.95], [0.5, 0.95, -0.25, 0.7], [0.1, 0.35, 0.3, 1.0], [0.05, -0.3, 0.3, 0.75], [0.55, -1.0, 0.25, 1.05], [0.85, -1.3, -0.1, 0.8], [1.0, 1.36, -0.2, 0.55]].slice(0, size > 3 ? 7 : 4) as [number, number, number, number][];
    const P = from.map(([a, b, d, l]) => ({ p: [0, 1, 2].map((i) => at[i] + u[i] * (a - ANCHOR.mid) + w[i] * b + n[i] * d) as V, l: l * (0.8 + 0.5 * h2(Math.round(a * 20), Math.round(b * 20), 741)) }));
    things.push({ f: (x, y, z) => { let q = 9; P.forEach(({ p, l }, i) => { const t = p[2] - z, X = x - p[0] - 0.05 * sin(t * 5 + i), Y = y - p[1] - 0.05 * cos(t * 4 + i * 2), g = 0.085 * (1 - 0.55 * mx(0, t / l)); q = mn(q, mx(ab(X - Y) * 0.7071 - g - 0.025 * sin(t * 17 + i), ab(X + Y) * 0.7071 - 0.03, -t - 0.12, t - l)); }); return mx(q * 0.8, over(z)); }, m: WEED, ...id, paint: (x, y, z) => { S.v = noise((x - y) * 14, z * 2, 742) > 0.5 ? 0.3 : -0.9; } });
  }
  return things;
}
/** HOW IT LIES ON THE SHORE: heeled `HEEL_` from the upright in a plane turned `TURN` from the eye, so that all of it is seen: one arm dug in, the other free in the air. Leaning `lean`
 *  more toward `az` it is that, tipped over about the foot. [the way of its shank, the way of its free arm, its crown from the foot, the bow of its ring from the foot] */
const TURN = 0.55, HEEL_ = 0.84;
export function pose(lean: number, az: number): { u: V; w: V; crown: V; bow: V; H: V } {
  const c = cos(TURN), s = sin(TURN), k = 0.7071, H: V = [k * (c - s), k * (-c - s), 0], up = cos(HEEL_), out = sin(HEEL_);
  const kx = -sin(az), ky = cos(az), cl = cos(lean), sl = sin(lean);
  const tip = (v: V): V => { const e = (kx * v[0] + ky * v[1]) * (1 - cl); return [v[0] * cl + ky * v[2] * sl + kx * e, v[1] * cl - kx * v[2] * sl + ky * e, v[2] * cl + (kx * v[1] - ky * v[0]) * sl]; };
  const u = tip([H[0] * out, H[1] * out, up]), w = tip([-H[0] * up, -H[1] * up, out]), crown = tip([-H[0] * 0.62, -H[1] * 0.62, 0.36]);
  return { u, w, crown, bow: [0, 1, 2].map((i) => crown[i] + u[i] * ANCHOR.bow) as V, H };
}
/** THE ANCHOR ON THE SHORE, its foot (where the arm goes into the sand) at `at`; the sand heaped about the arm, torn open on the side it leans away from. */
export function planted(at: V, lean: number, az: number): Put[] {
  const { u, w, crown, H } = pose(lean, az), m: V = [0, 1, 2].map((i) => at[i] + crown[i] + u[i] * ANCHOR.mid) as V;
  const heave = 0.2 + lean * 0.5, hx = at[0] + H[0] * 0.3 - cos(az) * 0.3 * mn(1, lean * 5), hy1 = at[1] + H[1] * 0.3 - sin(az) * 0.3 * mn(1, lean * 5);
  const pile = (x: number, y: number): number => {
    const X = x - hx, Y = y - hy1, s = X * H[0] + Y * H[1], t = -X * H[1] + Y * H[0], a = Math.atan2(t, s), r = hy(s / 1.25, t / 0.86) / (1 + 0.15 * sin(a * 3 + 1) + 0.08 * sin(a * 7 + 2));
    return heave * mx(0, 1 - r ** 1.7) * (1 + 0.55 * (noise(x * 3.4, y * 3.4, 751) - 0.5)) - 0.03 * mx(0, r - 0.94) * 9;
  };
  return [...anchor(m, u, 3, true, w), { f: (x, y, z) => (z - pile(x, y)) * 0.62, m: SAND, box: [at[0] - 2, at[1] - 2, -0.03, at[0] + 2, at[1] + 2, 0.7], stand: true, d: at[0] + at[1] + 0.02, paint: (x, y) => {
    const X = x - at[0], Y = y - at[1], a = Math.atan2(Y, X), r = hy(X, Y), k = (((a * 1.4 + noise(r * 3, a * 2, 752)) % 1) + 1) % 1, g = noise(x * 5, y * 5, 753);
    S.v = -0.55 + (lean > 0.05 && k < 0.05 * mn(3, lean * 12) && r > 0.35 && r < 1.2 ? -2.0 : 0) + (g > 0.62 ? 0.5 : g < 0.35 ? -0.5 : 0);
    if (h2(Math.floor(x * 22), Math.floor(y * 22), 754) > 0.988) { S.m = SHELL; S.v = 0; }
  } }];
}

// --- THE STAKES OF HIS PLACE ---
/** `kind` 0 and 1 stumps of masts, 2 and 3 the frames of a hull; `state` 0 whole, 1 sprung, 2 broken off. Its foot at `at`. */
export function stake(at: V, kind: number, state: number): Put[] {
  const [X0, Y0] = at, id = { box: [X0 - 1.7, Y0 - 1.7, -0.05, X0 + 1.7, Y0 + 1.7, 4.4], stand: true, d: X0 + Y0 }, out: Put[] = [];
  const pale = (s: number): void => { S.m = PLANK; S.v = 1.5 + s; };
  if (kind < 2) {
    // A MAST: staves round a heart, hooped with iron, wound with rope; its head torn to long splinters; it leans
    const high = kind ? 2.35 : 3.35, lx = kind ? 0.1 : -0.07, ly = kind ? 0.05 : 0.1, r0 = kind ? 0.36 : 0.42, bend = state === 1 ? 0.34 : 0;
    const local = (x: number, y: number, z: number): V => { const b = bend * mx(0, z - 1.35); return [x - X0 - lx * z - b, y - Y0 - ly * z + b * 0.4, z]; };
    const top = (a: number): number => { const n = Math.floor(((a + Math.PI) / 6.2832) * 11), k = h2(n, kind, 761); return state === 2 ? 0.32 + 0.75 * k * k + (n % 4 === 1 ? 0.35 : 0) : high - 0.75 + 1.05 * k; };
    out.push({ f: (x, y, z) => { const [a, b] = local(x, y, z), q = hy(a, b), an = Math.atan2(b, a), n = Math.floor(((an + Math.PI) / 6.2832) * 11), f = ((an + Math.PI) / 6.2832) * 11 - n, r = r0 - 0.035 * z, tp = top(an) - ab(f - 0.45) * 0.55, gap = state === 1 ? mx(0, 0.3 - ab(z - 1.35 - 0.3 * sin(an * 2))) * (n % 3 === 0 ? 0.5 : 0.12) : 0; return mx(q - r + (f < 0.08 ? 0.02 : 0) + gap, z - tp, z > tp - 0.7 && f < 0.12 ? 0.02 : -9, -z - 0.05) * 0.7; }, m: TIMBER, ...id, paint: (x, y, z) => {
      const [a, b] = local(x, y, z), an = Math.atan2(b, a), n = Math.floor(((an + Math.PI) / 6.2832) * 11), f = ((an + Math.PI) / 6.2832) * 11 - n, tp = top(an);
      S.v = (h2(n, 2, 762) - 0.5) * 0.9 + (f < 0.1 ? -1.2 : 0.3) + grain(z, an * 1.6, n & 7);
      if (z > tp - 0.55 - 0.3 * h2(n, 5, 763) || (state === 1 && ab(z - 1.35 - 0.3 * sin(an * 2)) < 0.24 + 0.2 * h2(n, 6, 763)) || hy(a, b) < (r0 - 0.035 * z) * 0.72) pale((f < 0.2 ? -1.6 : 0) + (state === 2 ? 0.3 : 0));
      if (z < 0.42 + 0.3 * noise(an * 2, 3, 764)) { S.m = WEED; S.v = (noise(an * 6, z * 5, 765) - 0.5) * 1.6 - 0.5; }
    } });
    out.push({ f: (x, y, z) => { const [a, b] = local(x, y, z), q = hy(a, b) - r0 + 0.035 * z; let d = 9; for (const k of kind ? [0.62, 1.62] : [0.7, 1.75, 2.45]) if (state < 2 || k < 0.75) d = mn(d, mx(ab(q - 0.02) - 0.045, ab(z - k) - 0.065)); return d * 0.8; }, m: IRON, ...id, paint: () => { S.v = 0.5; } });
    if (state < 2) out.push({ f: (x, y, z) => { const [a, b] = local(x, y, z), an = Math.atan2(b, a) / 6.2832, q = hy(a, b) - r0 + 0.035 * z - 0.02, p = 0.105, zz = (((z / p + an) % 1) + 1) % 1; return mx(hy(q, (zz - 0.5) * p) - 0.05, ab(z - 1.2) - 0.24) * 0.7; }, m: ROPE, ...id });
    // (a cleat and an end of rope on the first)
    if (!kind && state < 2) out.push({ f: (x, y, z) => mn(capsule(x - X0, y - Y0, z, [0.05, 0.52, 1.8], [-0.02, 0.56, 1.0], 0.04, 0.04), mx(ab(x - X0 - 0.02) - 0.2, ab(y - Y0 - 0.55) - 0.07, ab(z - 1.86) - 0.06)), m: ROPE, ...id });
  } else {
    // A FRAME of a hull: two great futtocks bolted side by side, bowed as she was; a plank or two still on them
    const flip = kind === 3 ? -1 : 1, high = kind === 3 ? 3.3 : 3.75, bow = (z: number): number => flip * (0.5 * sin(mn(1, z / 3.9) * 2.35) - 0.12), sag = state === 1 ? 0.3 : 0;
    const local = (x: number, y: number, z: number): V => { const p = x - X0, q = y - Y0, s = (p - q) * 0.7071, t = (p + q) * 0.7071; return [s + bow(z) - flip * sag * mx(0, z - 1.5), t, z]; };
    const tops = state === 2 ? [0.95, 0.55] : [high, high - 0.75];
    out.push({ f: (x, y, z) => { const [a, b] = local(x, y, z); let d = 9; for (const k of [0, 1]) { const tk = tops[k] + 0.35 * h2(Math.floor((a + 2) * 9), k, 771) - ab(a) * 0.4, w = 0.27 - 0.03 * z, gap = state === 1 && !k ? mx(0, 0.22 - ab(z - 1.5 - a * 0.7)) : 0; d = mn(d, mx(ab(a) - w + gap, ab(b - (k ? 0.17 : -0.17)) - 0.155, z - tk, -z - 0.05)); } return d * 0.7; }, m: TIMBER, ...id, paint: (x, y, z) => {
      const [a, b] = local(x, y, z), k = b > 0 ? 1 : 0; S.v = grain(z, a * 1.3 + k * 3, 4 + k) + (k ? 0.1 : 0.35);
      if (z > tops[k] - 0.4 * h2(Math.floor((a + 2) * 9), k + 3, 772) || (state === 1 && !k && ab(z - 1.5 - a * 0.7) < 0.34)) pale(((((a * 9) % 1) + 1) % 1 < 0.22 ? -1.5 : 0));
      if (ab(ab(a) - 0.1) < 0.035 && ab((((z / 0.62) % 1) + 1) % 1 - 0.5) < 0.05) { S.m = IRON; S.v = 0.9; }
      if (z < 0.4 + 0.35 * noise(a * 4, 2, 773)) { S.m = WEED; S.v = (noise(a * 9, z * 5, 774) - 0.5) * 1.6 - 0.5; }
    } });
    if (state < 2) out.push({ f: (x, y, z) => { const [a, b] = local(x, y, z); let d = 9; for (const [zz, b0, b1, tip] of kind === 3 ? [[1.95, -0.75, 0.55, 0.1], [2.35, -0.4, 0.9, -0.08]] : [[0.95, -0.5, 1.0, 0.06], [2.5, -0.85, 0.5, -0.12]]) d = mn(d, mx(ab(a + flip * 0.33) - 0.05, ab(z - zz - tip * b) - 0.13, b0 + 0.12 * h2(Math.floor(z * 16), 1, 775) - b, b - b1 + 0.2 * h2(Math.floor(z * 16), 2, 775))); return d * 0.8; }, m: PLANK, ...id, paint: (x, y, z) => { const [, b] = local(x, y, z); S.v = grain(b, z, 2) - 0.2; } });
  }
  if (state === 2) {
    // (what has come off it: long torn pieces of four lengths, half in the sand)
    const bits: [number, number, number, number][] = [[0.75, 0.35, 0.4, 0.95], [-0.7, 0.55, 2.3, 0.6], [0.35, -0.75, 1.3, 0.4], [-0.45, -0.5, 0.2, 0.26]];
    out.push({ f: (x, y, z) => { let d = 9; bits.forEach(([a, b, yaw, l], i) => { const c = frame(X0 + a + 0.2 * kind * (i & 1 ? -0.4 : 0.4), Y0 + b, 0.07, yaw + kind, 0.4 * i, 0.06), [s, u, h] = c(x, y, z); d = mn(d, mx(ab(s) - l * (0.75 + 0.4 * h2(Math.floor(u * 22), i, 781)), ab(u) - 0.1 + 0.03 * i * 0.5, ab(h) - 0.065)); }); return d * 0.8; }, m: PLANK, ...id, paint: (x, y, z) => { S.v = grain((x - y) * 0.7, (x + y) + z, 5) + 0.9; } });
  }
  out.push({ f: (x, y, z) => { const X = x - X0, Y = y - Y0, a = Math.atan2(Y, X), r = hy(X, Y) / (0.78 + 0.1 * sin(a * 3 + kind)); return (z - 0.15 * mx(0, 1 - r * r) + 0.03 * mx(0, r - 0.9) * 9) * 0.65; }, m: SAND, box: [X0 - 1, Y0 - 1, -0.03, X0 + 1, Y0 + 1, 0.2], stand: true, d: X0 + Y0 + 0.02, paint: () => { S.v = -0.3; } });
  return out;
}

/** A WRECKERS' FIRE: an iron basket on a pole that leans in the sand, driftwood in it, a stay to it. `kind`: which way it leans. */
export const BASKET_Z = 1.62;
export function basket(at: V, kind: number): Put[] {
  const [X0, Y0] = at, lx = kind ? 0.05 : -0.06, ly = kind ? -0.05 : 0.04, id = { box: [X0 - 0.7, Y0 - 0.7, -0.05, X0 + 0.7, Y0 + 0.7, 2.4], stand: true, d: X0 + Y0 };
  const c = (x: number, y: number, z: number): V => [x - X0 - lx * z, y - Y0 - ly * z, z - BASKET_Z];
  return [
    { f: (x, y, z) => { const [a, b, h] = c(x, y, z); return mn(mx(hy(a, b) - 0.085 + 0.012 * z, h + 0.18, -z - 0.05), capsule(x, y, z, [X0 + 0.42, Y0 + 0.1, 0], [X0 + lx, Y0 + ly, 0.95], 0.055, 0.045)) * 0.9; }, m: TIMBER, ...id, paint: (_x, _y, z) => { S.v = 0.3 + (z < 0.35 ? -0.6 : 0); if (ab(z - 0.95) < 0.09) { S.m = ROPE; S.v = 0.2; } } },
    // (the basket: hoops and straps, wider at its mouth)
    { f: (x, y, z) => { const [a, b, h] = c(x, y, z), r = 0.17 + mx(0, h + 0.2) * 0.42, q = hy(a, b), an = Math.atan2(b, a), k = ab((((an / 6.2832) * 8 + 8.5) % 1) - 0.5) * (6.2832 / 8) * q; return mn(mx(ab(q - r) - 0.025, k - 0.035, ab(h - 0.03) - 0.24), mx(ab(q - r) - 0.032, mn(ab(h + 0.18), ab(h - 0.05), ab(h - 0.27)) - 0.03), mx(q - 0.2, ab(h + 0.22) - 0.03)) * 0.8; }, m: IRON, ...id, clear: true, paint: () => { S.v = -1.2; } },
    { f: (x, y, z) => { const [a, b, h] = c(x, y, z); let d = 9; for (let i = 0; i < 5; i++) { const an = i * 1.26 + kind, l = 0.3 + 0.12 * h2(i, kind, 791); d = mn(d, capsule(a, b, h, [cos(an) * 0.1, sin(an) * 0.1, -0.14], [cos(an + 0.5) * l * 0.8, sin(an + 0.5) * l * 0.8, 0.2 + 0.2 * h2(i, kind + 3, 791)], 0.055, 0.035)); } return d; }, m: PLANK, ...id, clear: true, paint: (_x, _y, z) => { if (z < BASKET_Z + 0.16) { S.m = LAMP; S.glow = 2.5 + 2 * h2(Math.floor(z * 20), 3, 792); } else S.v = 0.2; } },
  ];
}
/** A piece of wood that flies, `k` of four sizes, `i` of eight ways it lies. And WET SAND that flies, falling apart: `k` 4 one soft clod that drips, a strand of weed or a shell in it;
 *  5 the same broken in three; 6 crumbs and drops of it. */
export function bit(at: V, k: number, i: number): Put[] {
  const a = (i / 8) * 6.2832;
  if (k > 3) {
    const n = k === 4 ? 4 : k === 5 ? 6 : 11, L = Array.from({ length: n }, (_, q): [number, number, number, number] => {
      const e = h2(q, i, 795) * 6.2832 + a, far = k === 4 ? (q ? 0.1 + 0.05 * q : 0) : k === 5 ? (q < 3 ? 0.13 : 0.24) : 0.12 + 0.24 * h2(q, i, 796), r = k === 4 ? (q ? 0.075 : 0.15) : k === 5 ? (q < 3 ? 0.095 : 0.04) : 0.028 + 0.035 * h2(q, i, 797);
      return [cos(e) * far * 0.7071, -cos(e) * far * 0.7071 + 0.1 * (h2(q, i, 798) - 0.5), sin(e) * far * 0.9 - (k === 4 && q ? 0.09 : 0), r];
    });
    const weed = k < 6 && i % 3 === 0, hang = k === 4 ? 0.42 : 0.3;
    const out: Put[] = [{ f: (x, y, z) => { const X = x - at[0], Y = y - at[1], Z = z - at[2]; let d = 9; for (const [p, q, h, r] of L) { const e = hy(X - p, Y - q, (Z - h) * 0.86) - r * (0.7 + 0.6 * noise(X * 9 + 5, Y * 9 + Z * 8 + 5, 799)), t = mx(0, 0.06 - ab(d - e)); d = mn(d, e) - t * t * 4; } return d * 0.6; }, m: SAND, box: round(at, 0.46), stand: true, d: at[0] + at[1], paint: (x, y, z) => {
      const g = noise(x * 11 + i, y * 11 + z * 9, 800); S.v = 1.15 + (g > 0.62 ? 0.6 : g < 0.36 ? -0.6 : 0); if (g > 0.74 || (k === 6 && h2(Math.floor((x - y) * 6), i, 801) > 0.7)) { S.m = WET; S.v = 0.8; } if (i % 4 === 1 && k < 6 && hy(x - y - at[0] + at[1] + 0.06, z - at[2] - 0.05) < 0.05) { S.m = SHELL; S.v = 1; }
    } }];
    if (weed) out.push({ f: (x, y, z) => { const t = at[2] - z, X = x - y - at[0] + at[1] - 0.07 * sin(t * 9 + i); return mx(ab(X) * 0.7071 - 0.032 * (1 - 0.6 * mx(0, t / hang)), ab(x + y - at[0] - at[1]) * 0.7071 - 0.03, -t - 0.05, t - hang) * 0.8; }, m: WEED, box: round(at, 0.5), stand: true, d: at[0] + at[1], paint: () => { S.v = -0.3; } });
    return out;
  }
  const l = [0.78, 0.5, 0.32, 0.19][k], r = [0.1, 0.085, 0.07, 0.055][k], c = frame(at[0], at[1], at[2], a * 0.5, a * 1.5, 0.9 * sin(a));
  return [{ f: (x, y, z) => { const [s, u, h] = c(x, y, z); return mx(ab(s) - l * (0.7 + 0.45 * h2(Math.floor(u * 25 + 9), Math.floor(h * 25 + 9), 796 + k)), ab(u) - r, ab(h) - r * 0.6) * 0.8; }, m: PLANK, box: round(at, l * 1.25 + 0.1), stand: true, d: at[0] + at[1], paint: (x, y, z) => { const [s, u] = c(x, y, z); S.v = grain(s * 2, u * 2, k) + (ab(s) > l * 0.55 ? 1.5 : 0.2); if (ab(s) < l * 0.3 && k < 2) { S.m = TIMBER; S.v = 0.4; } } }];
}

// --- THE SAND'S OWN MARKS: heights over so many tiles, lit as sand is; numbers of the place ---
const LS = hy(FALL[0], FALL[1], 1), LX = -FALL[0] / LS, LY = -FALL[1] / LS, LZ = 1 / LS;
/** `h(x, y)`: how high the sand is (tiles; NaN: nothing of it is there); below `water` the sky lies in it (`sky`: its tone). As wide as `r` tiles each way. */
export function sandPic(r: number, h: (x: number, y: number) => number, water = -9, sky = 4.4, wet = 0): { w: number; h: number; ax: number; ay: number; c: Uint8Array } {
  const ax = Math.ceil(r * 45.3) + 2, ay = Math.ceil(r * 22.7) + 12, w = ax * 2 + 1, H = ay * 2 + 1, c = new Uint8Array(w * H), sand = A.rowOf(SAND, 2), shade = A.rowOf(SAND, 0), pool = A.rowOf(WET, 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < w; i++) {
    // (the eye's line down onto the heights)
    let x = 0, y = 0, z = 0;
    let met = false;
    for (z = 0.32; z > -0.8; z -= 0.012) { const s = (j - ay + 0.5 + z * A.ZPX) / 16, d = (i - ax + 0.5) / 32; x = (s + d) / 2; y = (s - d) / 2; const v = h(x, y); if (!Number.isNaN(v)) { if (z <= mx(v, water)) { met = true; break; } } else if (z <= 0) break; } // (past the mark's edge the level sand is met first)
    if (!met) continue;
    const here = h(x, y);
    if (here < water) { const lit = noise(x * 6 + 3, y * 3, 801) > 0.62 ? 1.6 : 0; c[j * w + i] = pool + Math.round(mx(0, mn(8, sky + lit - (here > water - 0.02 ? 1.2 : 0)))); continue; }
    const e = 0.02, gx = (h(x + e, y) - h(x - e, y)) / (2 * e) || 0, gy = (h(x, y + e) - h(x, y - e)) / (2 * e) || 0, l = hy(gx, gy, 1), face = (-gx * LX - gy * LY + LZ) / l;
    // (its own shade)
    let dark = face < 0.03;
    for (let t = 0.05; t < 0.9 && !dark; t += 0.05) { const q = h(x - FALL[0] * t * 0.45, y - FALL[1] * t * 0.45); if (q > z + t * 0.45 + 0.01) dark = true; }
    const v = dark ? 2.1 + 0.6 * (1 / l) : 0.25 + 2.0 + 2 + 2.85 * Math.sqrt(mx(0, face)) - wet;
    c[j * w + i] = (dark ? shade : sand) + mx(0, mn(8, Math.floor(v + 0.5)));
  }
  return { w, h: H, ax, ay, c };
}
/** THE HOLE the anchor leaves: torn open to one side, its edge slumping in steps; `i` of HOLES: the water that runs into it, from dry to where it stays; a rill feeds it. */
export const HOLES = 6;
export const hole = (i: number): ReturnType<typeof sandPic> => {
  const f = i / (HOLES - 1);
  return sandPic(2.2, (x, y) => {
    const a = Math.atan2(y, x), r = hy(x, y), R = 0.86 + 0.08 * f + 0.15 * sin(a * 2 + 0.6) + 0.1 * sin(a * 5 + 2) + 0.05 * sin(a * 11), k = r / R, rim = 0.17 * (0.45 + 1.1 * noise(a * 2 + 9, 1, 811)) * (1 - 0.3 * f), out = 1.45 + 0.5 * noise(a * 3 + 9, 5, 812);
    // (the rill: from the light's side, where the ring's own water stands)
    const s = -x * 0.8 + y * 0.6, t = x * 0.6 + y * 0.8 + 0.07 * sin(s * 7) + 0.04 * sin(s * 15), bed = s > 0.5 && s < 1.9 && ab(t) < 0.13 ? -0.07 * f * (1 - (t / 0.13) ** 2) * mn(1, (1.9 - s) * 3) : 0;
    if (k > out) return bed < -0.004 ? bed : NaN;
    // (slumped shelves, one under the other)
    const step = 0.5 * noise(a * 4 + 3, 7, 815), d = 1 - k, shelf = d < 0.16 + 0.1 * step ? 0.1 : d < 0.34 + 0.16 * step ? 0.3 : 0.62;
    const v = k < 1 ? -shelf * mn(1, d * 9) + rim * k ** 4 + 0.05 * (noise(x * 6, y * 6, 813) - 0.5) : rim * (1 - (k - 1) / (out - 1)) ** 1.5 * (0.6 + 0.8 * noise(x * 4.5, y * 4.5, 814));
    return mn(v, v + bed * 3);
  }, f < 0.05 ? -9 : -0.56 + 0.33 * f, 3.6, 0.9);
};
/** Where it comes down: a wide splash of sand thrown out from the middle in tongues. */
export const crater = (great: boolean, seed: number): ReturnType<typeof sandPic> => { const G = great ? 1 : 0.62; return sandPic(2.4 * G, (x0, y0) => {
  const x = x0 / G, y = y0 / G, a = Math.atan2(y, x), r = hy(x, y), n = Math.floor(((a + Math.PI) / 6.2832) * 13), f = ((a + Math.PI) / 6.2832) * 13 - n, long = 1.25 + 0.95 * h2(n, seed, 821) * (1 - (2 * f - 1) ** 2), R = 0.8 + 0.12 * sin(a * 3 + seed) + 0.07 * sin(a * 8);
  if (r > long) return NaN;
  const v = r < R ? -0.26 * (1 - (r / R) ** 2.4) + 0.13 * (r / R) ** 4 : 0.13 * (1 - (r - R) / (long - R + 0.01)) * (0.5 + noise(x * 5 + seed, y * 5, 822));
  return (r > long - 0.25 && noise(x * 9, y * 9, 823) < 0.45 ? NaN : v) * G;
}, great ? -0.17 : -9, 4.2, 0.9); };
/** WHERE IT IS BROUGHT DOWN FROM OVER HIS HEAD, and is buried to the crown: a deep pit, its walls broken off in steps, a rim of plates thrown up round it, and long cracks out through the sand. No two alike. */
export const pit = (seed: number): ReturnType<typeof sandPic> => {
  const N = 9, C = Array.from({ length: N }, (_, n) => { const a = ((n + 0.62 * (h2(n, seed, 881) - 0.5)) / N) * 6.2832 + seed * 0.9; return { a, long: 2.35 + 1.5 * h2(n, seed, 882) ** 1.5 }; }).sort((p, q) => p.a - q.a);
  const turn = (d: number): number => { const v = ((d % 6.2832) + 6.2832) % 6.2832; return v > Math.PI ? v - 6.2832 : v; };
  const p = sandPic(3.95, (x, y) => {
    const a = Math.atan2(y, x), r = hy(x, y), R = 1.42 + 0.15 * sin(a * 2 + seed * 2.1) + 0.10 * sin(a * 5 + seed) + 0.05 * sin(a * 9 + seed * 3);
    // (the cracks: zigzag, narrower outward, a side one off some of them)
    let crack = 0, plate = 0, near = 9;
    C.forEach((c, n) => {
      const zig = 0.13 * (noise(r * 3.1 + n * 7, seed + 2, 883) - 0.5) * 2 + 0.05 * (noise(r * 9 + n * 5, seed + 4, 884) - 0.5) * 2, d = turn(a - c.a) * r - zig, w = 0.135 * mx(0, 1 - (r - R * 0.8) / (c.long - R * 0.8 + 0.01));
      if (r > R * 0.8 && r < c.long) { if (ab(d) < w) crack = mx(crack, 1 - (ab(d) / w) ** 2); if (n % 3 === seed % 3 && r > c.long * 0.55) { const e = d - (r - c.long * 0.55) * 0.75, v = w * 0.7; if (ab(e) < v) crack = mx(crack, 1 - (ab(e) / v) ** 2); } }
      const q = turn(a - c.a); if (q >= 0 && q < near) { near = q; plate = n; }
    });
    const tilt = h2(plate, seed, 885), edge = 1.85 + 0.75 * h2(plate, seed, 886) + 0.12 * sin(a * 13 + seed), k = r / R;
    if (r > edge) return crack > 0.12 ? -0.16 * crack : NaN;
    if (k < 1) {
      // (broken off in three steps, its floor uneven)
      const n = 0.10 * (noise(a * 3 + seed * 5, 3, 887) - 0.5), v = k > 0.88 + n ? -0.14 : k > 0.68 + n ? -0.34 : -0.62;
      return v + 0.07 * (noise(x * 5 + seed, y * 5, 888) - 0.5) + 0.05 * tilt;
    }
    // (the rim: each plate heaved up on its inner side, higher or lower than the next)
    const up = (0.13 + 0.17 * tilt) * mx(0, 1 - (r - R) / (edge - R)) ** 0.8;
    return up + 0.03 * (noise(x * 6 + seed, y * 6, 889) - 0.5) - 0.3 * crack;
  }, -0.47, 3.4, 0.9);
  // (nothing on the shore is as dark as its walls and its cracks)
  const D = A.rowOf(SAND, 0); for (let i = 0; i < p.c.length; i++) if (p.c[i] >= D && p.c[i] < D + 9) p.c[i] = mx(D, p.c[i] - 2);
  return p;
};
/** A PLATE of wet sand as broad as the hero's chest, thrown up and tumbling: `k` of three, `i` of eight ways it lies. */
export function slab(at: V, k: number, i: number): Put[] {
  const a = (i / 8) * 6.2832, G = [0.44, 0.36, 0.28][k], c = frame(at[0], at[1], at[2], 0.7 + k * 2 + a * 0.35, a + k, 0.8 * sin(a + k * 2));
  return [{ f: (x, y, z) => { const [s, u, h] = c(x, y, z), g = Math.atan2(u, s), r = G * (0.86 + 0.16 * sin(g * 3 + k * 2) + 0.1 * sin(g * 7 + k)); return mx(hy(s, u) - r, ab(h) - 0.085 - 0.03 * noise(s * 7 + k, u * 7, 891)) * 0.7; }, m: SAND, box: round(at, G * 1.5), stand: true, d: at[0] + at[1], paint: (x, y, z) => {
    const [s, u, h] = c(x, y, z), g = noise(s * 8 + k, u * 8 + h * 5, 892); if (ab(h) < 0.055) { S.m = WET; S.v = 0.2 + (g > 0.55 ? 0.6 : -0.5); } else S.v = 1.0 + (g > 0.62 ? 0.7 : g < 0.36 ? -0.7 : 0); } }];
}
/** THE CROWN IT TEARS UP, sixteen pictures of 0.045 s: a few great sheets that stand up out of it all round and lean outward, torn at the top, then through and through; `wet` of the pool's water, else of wet sand.
 *  `back`: those behind what stands in the middle; else those before it. */
export const SHEETS = 16;
export function sheets(i: number, back: boolean, wet: boolean): ReturnType<typeof sandPic> {
  const ax = 190, ay = 318, W = ax * 2 + 1, H = ay + 92, c = new Uint8Array(W * H), T = (i + 0.7) * 0.045, G = 1080, n = wet ? 7 : 6, row = wet ? A.rowOf(WET, 2) : A.rowOf(SAND, 2), low = wet ? A.rowOf(WET, 0) : A.rowOf(SAND, 0), z = new Float32Array(W * H).fill(-1e9), K = wet ? 0 : 40;
  const dot_ = (x: number, y: number, far: number, v: number, r = 1): void => { for (let q = -r + 1; q <= r - 1 || q === -r + 1; q++) for (let p = -r + 1; p <= r - 1 || p === -r + 1; p++) { const X = Math.round(ax + x) + p, Y = Math.round(ay + y) + q; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = Y * W + X; if (z[o] > far) continue; z[o] = far; c[o] = v < 0 ? low + 6 + v : row + mn(8, v); } };
  for (let k = 0; k < n; k++) {
    const mid = ((k + 0.5 * (h2(k, 1 + K, 901) - 0.5)) / n) * 6.2832 + 0.35, wide = (wet ? 0.40 : 0.33) + 0.22 * h2(k, 2 + K, 901), v0 = (wet ? 455 : 425) + 190 * h2(k, 3 + K, 901) - 60 * mx(0, sin(mid)), late = 0.03 * h2(k, 4 + K, 901), t = T - late; if (t <= 0) continue;
    const h = v0 * t - 0.5 * G * t * t, R = 34 + 78 * Math.sqrt(t), thin = mx(0, (t - 0.24) / 0.46), gone = mx(0, (t - 0.34) / 0.3); if (h < 4) continue;
    for (let a = -1; a <= 1; a += 0.0065) {
      const g = mid + a * wide, sn = sin(g), cs = cos(g); if (sn < 0 !== back) continue;
      // (its upper rim: high in the middle, torn into tongues)
      const tongue = noise(a * 3.2 + k * 9, 1 + K, 902), nick = noise(a * 11 + k * 5, T * 1.5 + K, 903), top = (1 - 0.62 * a * a) * (0.62 + 0.62 * tongue) * (0.86 + 0.34 * nick), full = h * top; if (full < 3) continue;
      const step = 0.75 / full;
      for (let q = gone * 0.85; q <= 1; q += step) {
        const hole = noise(a * 5 + k * 3, q * 3.2 - t * 4 + K, 904) * 0.62 + noise(a * 13 + k, q * 8 - t * 8, 905) * 0.38; if (hole < thin * (0.35 + 0.5 * q) + 0.02) continue;
        const out = R + full * (0.10 + 0.30 * q) * q, x = cs * out, y = sn * out * 0.5 - full * q, far = sn * out;
        const rim = 1 - q < 5.5 / full || hole < thin * (0.35 + 0.5 * q) + 0.05, run = noise(a * 17 + k * 7, q * 1.4 - t * 2.2, 906), lit = -cs * 0.5 + (back ? -0.15 : 0.1);
        // (water: deep blue with bright runs in it; wet sand: dark, its torn head alone in the light)
        if (wet) dot_(x, y, far, rim ? 8 : q > 0.72 && run > 0.45 ? 7 : run > 0.63 ? 6 : lit + run * 0.7 > 0.42 ? 5 : lit + run * 0.7 > 0.12 ? 4 : 3);
        else dot_(x, y, far, rim ? 7 : q > 0.8 && run > 0.5 ? 5 : run > 0.66 ? 2 : lit + run * 0.7 > 0.42 ? -3 : lit + run * 0.7 > 0.12 ? -4 : -5);
      }
    }
  }
  // (what is flung off their rims, in drops of two sizes)
  for (let k = 0; k < (wet ? 74 : 60); k++) {
    const a = h2(k, 11 + K, 907) * 6.2832, sn = sin(a), t = T - 0.05 * h2(k, 12 + K, 907); if (t <= 0 || sn < 0 !== back) continue;
    const v0 = (wet ? 330 : 260) + 330 * h2(k, 13 + K, 907), up = v0 * t - 0.5 * G * t * t, out = 26 + (90 + 190 * h2(k, 14 + K, 907)) * t; if (up < 0) continue;
    dot_(cos(a) * out, sn * out * 0.5 - up, sn * out + 2, h2(k, 15, 907) > 0.5 ? (wet ? 7 : 6) : 5, k % 4 === 0 ? 3 : 2);
  }
  return { w: W, h: H, ax, ay, c };
}
/** A clod where it has fallen: flat, wet, soft-edged. */
export const splat = (seed: number): ReturnType<typeof sandPic> => sandPic(0.34, (x, y) => { const a = Math.atan2(y, x), r = hy(x, y) / (0.17 + 0.05 * sin(a * 3 + seed) + 0.05 * sin(a * 7 + seed * 2)); return r > 1 ? NaN : 0.07 * (1 - r * r); }, -9, 0, 1.3);
/** A print in wet sand, `w` of 16 ways it points, `side` -1 the left foot, 1 the right. `kind` 0 a boot: sole and heel; 1 his: long, bare, five claws. The sky stands in it. */
export const print = (w: number, side: number, kind: number): ReturnType<typeof sandPic> => { const a = (w / 16) * 6.2832, dx = cos(a), dy = sin(a), G = kind ? 1.55 : 1.06; return sandPic(kind ? 0.62 : 0.38, (x0, y0) => {
  const x = x0 / G, y = y0 / G, s = x * dx + y * dy, t = (-x * dy + y * dx) * side, foot = kind ? mn(hy(s / 0.17, (t + 0.0) / 0.07), hy((s - 0.13) / 0.11, t / 0.095), ...[0, 1, 2, 3, 4].map((i) => hy((s - 0.26 + 0.02 * ab(i - 1.5)) / 0.075, (t - (i - 2) * 0.052) / 0.024))) : mn(hy((s - 0.075) / 0.125, (t - 0.012) / 0.084), hy((s + 0.145) / 0.072, t / 0.066));
  if (foot > 1.75) return NaN;
  return (foot < 1 ? -0.07 * (1 - foot ** 4) : 0.026 * (1.75 - foot) / 0.75) * G;
}, -0.028 * G, kind ? 3.2 : 6.6); };
/** THE HERO'S PRINT, `w` of 16 ways it points, `side` -1 the left foot, 1 the right: as long as his boot, sole and heel apart, water in both; its rim lit where it faces the light. */
export const boot = (w: number, side: number): ReturnType<typeof sandPic> => {
  const a = (w / 16) * 6.2832, dx = cos(a), dy = sin(a), W = 37, H = 23, ax = 18, ay = 11, c = new Uint8Array(W * H), lit = A.rowOf(SAND, 2), dim = A.rowOf(SAND, 0), pool = A.rowOf(WET, 2);
  const foot = (X: number, Y: number): number => { const x = (X / 32 + Y / 16) / 2, y = (Y / 16 - X / 32) / 2, s = x * dx + y * dy, t = (-x * dy + y * dx) * side; return mn(hy((s - 0.085) / 0.135, (t - 0.014 - 0.05 * mx(0, s - 0.05)) / (0.1 - 0.12 * mx(0, 0.06 - s))), hy((s + 0.155) / 0.066, t / 0.08)); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = i - ax, Y = j - ay, f = foot(X, Y);
    if (f <= 1) c[j * W + i] = foot(X - 1, Y - 1) > 1 ? pool + 2 : foot(X + 1, Y + 1) > 1 ? pool + 6 : pool + 5;
    else if (foot(X - 1, Y) <= 1 || foot(X, Y - 1) <= 1 || foot(X - 1, Y - 1) <= 1) c[j * W + i] = lit + 7; else if (foot(X + 1, Y) <= 1 || foot(X, Y + 1) <= 1 || foot(X + 1, Y + 1) <= 1) c[j * W + i] = dim + 2;
  }
  return { w: W, h: H, ax, ay, c };
};
export { LAMP, PAINT };

// --- FIRE: driftwood in the wind off the sea; `FLAMES` of it make a round; `lay` 0 as it burns, -1 or 1 blown flat that way by his roar ---
export const FLAMES = 10;
export function flame(i: number, lay: number): ReturnType<typeof sandPic> {
  const W = lay ? 131 : 71, H = lay ? 47 : 81, ax = 65 - (lay ? 0 : 30), ay = H - 9, c = new Uint8Array(W * H), row = A.rowOf(LAMP), P = 6, up = (i / FLAMES) * P;
  const pn = (x: number, y: number, s: number): number => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), h = (p: number, q: number): number => h2(p, ((q % P) + P) % P, s); return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x - ax + 0.5, Y = ay - y - 0.5, along = lay ? (X * lay) / 58 : Y / 62, across = lay ? (Y - 7 - along * 5) / 9 : (X - 13 * along * along) / 15;
    if (along < -0.12 || along > 1) continue;
    const n = pn(across * 2.2 + 9, along * 4.6 - up, 841) * 0.62 + pn(across * 4.6 + 3, along * 8 - up * 2, 842) * 0.38, wide = along < 0 ? 0.75 + along * 3 : (0.8 + 0.5 * along) * (1 - along) ** 0.62;
    const f = wide - ab(across) + (n - 0.52) * (0.45 + 1.9 * mx(0, along));
    if (f < 0.02) continue;
    const hot = f * 1.5 + (1 - along) * 0.32 - 0.14;
    c[y * W + x] = row + (hot > 1.42 ? 8 : hot > 1.12 ? 7 : hot > 0.82 ? 6 : hot > 0.52 ? 5 : hot > 0.26 ? 4 : 3);
  }
  return { w: W, h: H, ax, ay, c };
}

/** THROWN WATER where something heavy goes under: a crown of thick jets with heavy heads, a column that stands up out of the middle after them, both
 *  tearing into lumps and falling back into a round of foam; `i` of SPLASHES. (Painted as one skin over round lumps, lit from the upper left.) */
export const SPLASHES = 12;
export function splash(i: number): ReturnType<typeof sandPic> {
  const W = 211, H = 181, ax = 104, ay = 138, c = new Uint8Array(W * H), lit = A.rowOf(WET, 2), dim = A.rowOf(WET, 0), p = i / (SPLASHES - 1), T = 0.06 + p * 0.94;
  const skins = [new Float32Array(W * H), new Float32Array(W * H)];
  // (a lump of water at x along, y up from the foot; lumps that touch melt into one skin, those behind into another than those in front)
  const lump = (x: number, y: number, r: number, far: number): void => {
    if (r < 0.7) return;
    const X = x + ax, Y = ay - y, R = r * 1.75, F = skins[far > 0.25 ? 0 : 1];
    for (let v = mx(0, Math.floor(Y - R)); v <= mn(H - 1, Math.ceil(Y + R)); v++) for (let u = mx(0, Math.floor(X - R)); u <= mn(W - 1, Math.ceil(X + R)); u++) {
      const d = ((u + 0.5 - X) ** 2 + (v + 0.5 - Y) ** 2) / (R * R); if (d < 1) F[v * W + u] += (1 - d) ** 2 * mn(1, r / 3 + 0.35);
    }
  };
  const N = 36, G = 262;
  for (let n = 0; n < N; n++) {
    const a = ((n + 0.7 * h2(n, 7, 861)) / N) * 6.2832, k = h2(n, 1, 861), j = h2(n, 2, 861), v0 = 96 + 128 * k * k + (n % 5 === 1 ? 26 : 0), side = 26 + 62 * j, far = -sin(a), foot = 15 + 13 * Math.sqrt(T);
    // its drops left the water one after another: the first of them is its head, the last still at the foot
    for (let q = 0; q < 26; q++) {
      const late = (q / 26) * (0.3 + 0.12 * j), t = T - late; if (t < 0) break;
      const up = v0 * (1 - late * 1.3) * t - G * t * t; if (up < -3) continue;
      const out = foot + side * t, neck = 1 - q / 26, r = (q === 0 ? 4.6 : 4.1 - 1.5 * neck) * (0.7 + 0.5 * k) * mx(0, 1 - 1.05 * mx(0, T - 0.25) * (q === 0 ? 0.75 : 1.25)) * (0.75 + 0.5 * h2(n, q, 862)), wob = (h2(n, q, 863) - 0.5) * 9 * t;
      if (T > 0.42 && h2(n, q, 864) < (T - 0.42) * 1.6) continue;
      lump(cos(a) * out + wob, up - sin(a) * out * 0.5, r, far);
    }
    for (let q = 0; q < 6; q++) { const w = h2(n, q, 865), t = T - 0.05; if (t > 0) { const up = (v0 + 34 * w) * t - G * t * t; if (up > -2) lump(cos(a) * (foot + (side + 30 * w) * t), up - sin(a) * (foot + side * t) * 0.5, 1.2 + 1.3 * w * (1 - T * 0.5), far); } }
  }
  // (the column: it stands up as the crown falls)
  for (let q = 0; q < 34; q++) { const late = (q / 34) * 0.42, t = T - 0.16 - late; if (t < 0) break; const up = 176 * (1 - late) * t - G * t * t; if (up > -3) lump((h2(q, 1, 866) - 0.5) * 24 * (0.3 + t), up, (3.4 + 3.6 * (q / 34)) * (0.7 + 0.6 * h2(q, 2, 866)) * mx(0, 1 - 1.1 * mx(0, T - 0.5)), 0.1); }
  // THE FOAM where it stands, spreading, full of holes at the last
  const R = 22 + 44 * Math.sqrt(T);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5 - ax, Y = (y + 0.5 - ay) * 2, r = hy(X, Y) / R, a = Math.atan2(Y, X), n = noise(X * 0.09, Y * 0.09 - T * 2, 867), m = noise(X * 0.24, Y * 0.2, 868);
    if (r > 0.82 + 0.3 * noise(cos(a) * 3 + 9, sin(a) * 3 + T, 869)) continue;
    if (n * 0.6 + m * 0.4 < 0.2 + 0.5 * mx(0, T - 0.2) + 0.12 * (1 - r)) continue;
    c[y * W + x] = m > 0.52 ? lit + 6 : n > 0.5 ? lit + 4 : dim + 6;
  }
  for (const back of [1, 0]) {
    const F = skins[1 - back], at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? 0 : Math.sqrt(mn(2.2, F[y * W + x])) * 7);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const f = F[y * W + x], tear = noise(x * 0.21, y * 0.12 + T * 5, 870) * 0.6 + noise(x * 0.5, y * 0.32 + T * 9, 871) * 0.4;
      if (f < 0.24 + 0.95 * mx(0, tear - 0.3) * (0.7 + T)) continue;
      const gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1), l = 1 / Math.sqrt(gx * gx + gy * gy + 3), sun = (gx * 0.7 + gy * 0.42 + 1.7 * 0.5) * l + (tear - 0.42) * 1.1 - back * 0.3;
      c[y * W + x] = sun > 0.86 ? lit + 8 : sun > 0.55 ? lit + 7 : sun > 0.3 ? lit + 6 : sun > 0.02 ? lit + 5 : sun > -0.35 ? lit + 3 : dim + 5;
    }
  }
  return { w: W, h: H, ax, ay, c };
}
