// THE FIRE DJINN'S BODY: a giant of black smoke, fire showing through its cracks, posed on bones and painted at any turn.
// Numbers in, a byte a dot out (tools/godot_djinn.ts bakes it). Nothing here touches a page or a file.
//
// HIS OWN MEASURE: `s` to his left hand (the picture's right when he faces the eye), `f` before him, `z` up; one unit is U dots.
// THE BYTE says what a dot is made of and how it is lit, never its colour: the game's shader gives the colour, and lets his fire boil
// inside the smoke, so that he is never still though his picture is (godot/scripts/djinn.gd reads the same table):
//   0        nothing
//   1..128   smoke: 1 + heat * 8 + shade   (heat 0..15: how near the fire is under it; shade 0..7: the light on it)
//   129..156 brass: 129 + tone + 7 * pink (0..1), copper: + 14
//   157..191 dyed cloth: 157 + dye * 5 + light
//   200..205 his own fire, cold to white; 206 the seam; 207 the edge of light round him

import { clamp, rnd } from './oasis_trace';

export type V = readonly [number, number, number];
export const U = 45.25;
/** Down the eye's line: a unit up is .866 of a dot's unit, a unit nearer half of one. */
const UP = 0.8660254, NEAR = 0.5;

const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: V): number => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
// (the town's own shapes, written for speed: a picture of him asks for them some tens of millions of times)
const L3 = (x: number, y: number, z: number): number => Math.sqrt(x * x + y * y + z * z);
function rod(x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, ra: number, rb: number): number {
  const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az;
  let h = (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz || 1);
  h = h < 0 ? 0 : h > 1 ? 1 : h;
  return L3(px - ux * h, py - uy * h, pz - uz * h) - ra - (rb - ra) * h;
}
function egg(x: number, y: number, z: number, a: number, b: number, c: number): number {
  const X = x / a, Y = y / b, Z = z / c, k = L3(X, Y, Z);
  return k < 1e-6 ? -Math.min(a, b, c) : ((k - 1) * k) / Math.max(1e-6, L3(X / a, Y / b, Z / c));
}
function melt(a: number, b: number, k: number): number { let h = 0.5 + (0.5 * (b - a)) / k; h = h < 0 ? 0 : h > 1 ? 1 : h; return b + (a - b) * h - k * h * (1 - h); }
const unit = (a: V): V => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const vec = { add, sub, mul, dot, cross, len, unit, lerp };

/** Three axes: where his own s, f and z point. */
export type Frame = readonly [V, V, V];
/** turned about the upright (+ his chest to the picture's left), leaned forward, tipped to his left */
export function turn(yaw: number, pitch: number, roll: number): Frame {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const s0: V = [cr, 0, -sr], z0: V = [sr, 0, cr], f0: V = [0, 1, 0];
  const lean = (v: V): V => [v[0], v[1] * cp + v[2] * sp, -v[1] * sp + v[2] * cp];
  const yawed = (v: V): V => [v[0] * cy - v[1] * sy, v[0] * sy + v[1] * cy, v[2]];
  return [yawed(lean(s0)), yawed(lean(f0)), yawed(lean(z0))];
}
const out = (F: Frame, v: V): V => add(add(mul(F[0], v[0]), mul(F[1], v[1])), mul(F[2], v[2]));

/** One hand: where its wrist is, where it points, which way its palm looks, how far its fingers are closed (0 flat, 1 a fist), how far spread. */
export interface Hand { at: V; dir: V; palm: V; curl: number; spread: number; /** which way the elbow is pushed */ pole: V }
export interface Pose {
  /** the waist; the chest over it; how each is turned: [yaw, pitch, roll] */
  waist: V; chest: V; turn: V; head: V; headTurn: V;
  /** his left (picture's right) and his right */
  L: Hand; R: Hand;
  /** the mouth: 0 the grin, 1 wide open; the eyes: 1 wide, .3 small; how hot he is (0 as he stands) */
  mouth: number; eyes: number; heat: number;
  /** the swell of his chest, 1 as he stands */
  swell: number;
  /** where his spout comes from */
  root: V;
}
export const mix = (a: Pose, b: Pose, t: number): Pose => {
  const v = (p: V, q: V): V => lerp(p, q, t), n = (p: number, q: number): number => p + (q - p) * t;
  const hand = (p: Hand, q: Hand): Hand => ({ at: v(p.at, q.at), dir: unit(v(p.dir, q.dir)), palm: unit(v(p.palm, q.palm)), curl: n(p.curl, q.curl), spread: n(p.spread, q.spread), pole: v(p.pole, q.pole) });
  return { waist: v(a.waist, b.waist), chest: v(a.chest, b.chest), turn: v(a.turn, b.turn), head: v(a.head, b.head), headTurn: v(a.headTurn, b.headTurn), L: hand(a.L, b.L), R: hand(a.R, b.R), mouth: n(a.mouth, b.mouth), eyes: n(a.eyes, b.eyes), heat: n(a.heat, b.heat), swell: n(a.swell, b.swell), root: v(a.root, b.root) };
};

export const ARM = 2.6, FORE = 2.45;
const SHOULDER = 2.55, SH_UP = 0.85;

/** His joints, from a pose: what hangs on them, and what is measured on them. */
export interface Joints { C: Frame; H: Frame; sh: [V, V]; el: [V, V]; wr: [V, V]; kn: [V, V]; chest: V; head: V; short: number }
export function joints(p: Pose): Joints {
  const C = turn(...p.turn), H = turn(...p.headTurn);
  const sh: V[] = [], el: V[] = [], wr: V[] = [], kn: V[] = [];
  let short = 0;
  [p.L, p.R].forEach((h, i) => {
    const side = i ? -1 : 1;
    const S = add(p.chest, out(C, [side * SHOULDER * (0.5 + 0.5 * p.swell), 0, SH_UP]));
    let to = sub(h.at, S), l = len(to);
    const most = (ARM + FORE) * 0.985;
    if (l > most) { short = Math.max(short, l - most); to = mul(to, most / l); l = most; }
    const w = add(S, to), along = unit(to);
    const a = (ARM * ARM + l * l - FORE * FORE) / (2 * l), up = Math.sqrt(Math.max(0, ARM * ARM - a * a));
    const pole = unit(sub(h.pole, mul(along, dot(h.pole, along))));
    sh.push(S); el.push(add(add(S, mul(along, a)), mul(pole, up))); wr.push(w);
    kn.push(add(w, mul(h.dir, 0.62)));
  });
  return { C, H, sh: [sh[0], sh[1]], el: [el[0], el[1]], wr: [wr[0], wr[1]], kn: [kn[0], kn[1]], chest: p.chest, head: p.head, short };
}

// ---------------------------------------------------------------------------------------------------------------------------
// THE BOIL: rounded billows with creases between them; the fire is in the creases. It comes round again every PZ units up.
const N = 32, PZ = 4;
const table = (cells: number, s: number): Float32Array => { const t = new Float32Array(N * N * cells); for (let z = 0; z < cells; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) t[(z * N + y) * N + x] = rnd(x + y * N, z, s); return t; };
const T1 = table(PZ, 11), T2 = table(PZ * 2, 12);
function noise(t: Float32Array, cells: number, x: number, y: number, z: number): number {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
  let u = x - X, v = y - Y, w = z - Z;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const x0 = X & 31, x1 = (X + 1) & 31, y0 = (Y & 31) * N, y1 = ((Y + 1) & 31) * N;
  const z0 = (((Z % cells) + cells) % cells) * N * N, z1 = ((((Z + 1) % cells) + cells) % cells) * N * N;
  const a = t[z0 + y0 + x0] * (1 - u) + t[z0 + y0 + x1] * u, b = t[z0 + y1 + x0] * (1 - u) + t[z0 + y1 + x1] * u;
  const c = t[z1 + y0 + x0] * (1 - u) + t[z1 + y0 + x1] * u, d = t[z1 + y1 + x0] * (1 - u) + t[z1 + y1 + x1] * u;
  return (a * (1 - v) + b * v) * (1 - w) + (c * (1 - v) + d * v) * w;
}
const puffs = { big: 0, small: 0 };
/** how many billows to a unit */
const Q = 1.38;
function billow(X: number, Y: number, Z: number): number {
  const x = X * Q, y = Y * Q, z = Z * Q;
  puffs.big = Math.abs(noise(T1, PZ, x, y, z) * 2 - 1);
  puffs.small = Math.abs(noise(T2, PZ * 2, x * 2 + 5.3, y * 2 + 1.7, z * 2) * 2 - 1);
  return puffs.big;
}

// ---------------------------------------------------------------------------------------------------------------------------
type Fn = (x: number, y: number, z: number) => number;
type Coat = (x: number, y: number, z: number, n: V) => number;
interface Part { f: Fn; c: V; r: number; id: number; paint: Coat; /** smoke: what it is of, so that a small square of the picture asks only for what can lie in it */ of?: readonly Puff[]; k?: number; amp?: number; fine?: number }
/** A piece of smoke: how far from it, and where its own billows ride. */
interface Puff { f: Fn; c: V; r: number; ride: V; hot: number }

export interface Drawn { w: number; h: number; x: number; y: number; px: Uint8Array; depth: Float32Array; J: Joints; /** the ribbons' ends as they are now */ ribbons: V[][] }
export interface Look { yaw: number; /** 0..1 round the boil */ boil: number; ribbons?: V[][]; /** a solid held before him: his dots behind it are left out */ hold?: Fn | null; holdBall?: [V, number]; seed?: number }

export const W0 = 820, H0 = 900;
/** where (0, 0, 0) lies in the big picture */
export const AX = 410, AY = 620;

export function project(p: V, yaw: number): [number, number, number] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const u = p[0] * c - p[1] * s, d = p[0] * s + p[1] * c;
  return [u * U, d * U * NEAR - p[2] * U * UP, d * UP + p[2] * NEAR];
}

const DYES = 7;
const smokeByte = (heat: number, shade: number): number => 1 + clamp(Math.floor(heat), 0, 15) * 8 + clamp(Math.floor(shade), 0, 7);
const brassByte = (tone: number, pink: boolean, copper: boolean): number => 129 + clamp(Math.floor(tone), 0, 6) + (pink ? 7 : 0) + (copper ? 14 : 0);
const clothByte = (dye: number, light: number): number => 157 + (((dye % DYES) + DYES) % DYES) * 5 + clamp(Math.floor(light), 0, 4);
const SEAM = 206, EDGE = 207, FIRE = 200;

export function draw(p: Pose, look: Look): Drawn {
  const J = joints(p), { C, H } = J;
  const cy = Math.cos(look.yaw), sy = Math.sin(look.yaw);
  // the world's way from his: he is painted by turning the eye and the light round him
  const back = (u: number, d: number, z: number): V => [u * cy + d * sy, -u * sy + d * cy, z];
  const eye = back(0, -UP, -NEAR), key = unit(back(-0.52, 0.12, 0.85)), low = unit(back(0.18, 0.72, -0.66));
  const rise = (look.boil * PZ) / Q;

  // --- THE SMOKE ---
  const puffsOf: Puff[] = [];
  const ballOf = (a: V, b: V, r: number): [V, number] => [lerp(a, b, 0.5), len(sub(a, b)) / 2 + r];
  const limb = (a: V, b: V, ra: number, rb: number, ride: V, hot: number): void => { const [c, r] = ballOf(a, b, Math.max(ra, rb)); puffsOf.push({ f: (x, y, z) => rod(x, y, z, a[0], a[1], a[2], b[0], b[1], b[2], ra, rb), c, r, ride, hot }); };
  const lump = (c: V, F: Frame, a: number, b: number, h: number, ride: V, hot: number): void => { puffsOf.push({ f: (x, y, z) => { const q: V = [x - c[0], y - c[1], z - c[2]]; return egg(dot(q, F[0]), dot(q, F[1]), dot(q, F[2]), a, b, h); }, c, r: Math.max(a, b, h), ride, hot }); };
  // the spout: out of the fire he stands in, twisting, wider as it climbs, narrow at his waist
  const w = p.waist, root = p.root;
  {
    const K = 11, up = Math.max(1, w[2] - root[2]);
    for (let j = 0; j < 3; j++) {
      let q: V = root, r = 0.07;
      for (let i = 1; i <= K; i++) {
        const t = i / K, turnd = t * 7.6 + (j * Math.PI * 2) / 3 + look.boil * Math.PI * 2 / 3, wide = 0.04 + 0.56 * t ** 1.3, sway = 0.42 * Math.sin(Math.PI * t) * (1 - 0.3 * t) * Math.min(1, up / 3);
        const m: V = [root[0] + (w[0] - root[0]) * t ** 1.5 + sway * Math.sin(t * 4.4 + 0.5) + wide * Math.cos(turnd), root[1] + (w[1] - root[1]) * t ** 1.5 + wide * Math.sin(turnd), root[2] + (w[2] - root[2]) * t];
        const R = (0.09 + 0.36 * t ** 1.2) * Math.max(1, p.swell);
        limb(q, m, r, R, [0, 0, 0], 4.2 * (1 - t) + 1.2);
        q = m; r = R;
      }
    }
  }
  const c0 = p.chest, S = p.swell, at = (s: number, f: number, z: number): V => add(c0, out(C, [s * S, f * S, z]));
  const belly = lerp(w, at(0, 0, -0.5), 0.42);
  limb(w, belly, 0.66 * Math.max(1, S), 0.98 * S, mul(w, 0.6), 1.7);
  limb(belly, at(0, 0, -0.35), 1.0 * S, 1.35 * S, mul(c0, 0.8), 1.1);
  lump(at(0, -0.05, 0.05), C, 2.25 * S, 1.3 * S, 1.45 * S, c0, 0.5);
  // the breast and the back's two great slabs, the neck like a bull's
  for (const k of [-1, 1]) { lump(at(k * 1.08, 0.62, 0.2), C, 1.22 * S, 0.82 * S, 1.02 * S, c0, 0.3); lump(at(k * 1.2, -0.55, 0.4), C, 1.2 * S, 0.75 * S, 1.2 * S, c0, 0.2); lump(at(k * 1.25, -0.15, 1.06), C, 1.2 * S, 0.72 * S, 0.55 * S, c0, -0.2); }
  limb(at(0, 0, 0.9), p.head, 0.95, 0.6, p.head, 1);
  // the arms: shoulder like a boulder, the upper arm's swell, a narrow elbow, a great forearm
  for (const i of [0, 1]) {
    const s = J.sh[i], e = J.el[i], a = J.wr[i], ua = unit(sub(e, s)), fa = unit(sub(a, e));
    lump(add(s, mul(ua, 0.12)), ((): Frame => { const y = unit(cross(C[1], ua)); return [ua, y, cross(ua, y)]; })(), 1.2, 1.02, 1.05, s, -0.3);
    limb(s, lerp(s, e, 0.5), 0.84, 0.8, s, 0.3); limb(lerp(s, e, 0.5), e, 0.8, 0.52, e, 0.8);
    limb(e, add(e, mul(fa, 0.75)), 0.52, 0.7, e, 1.1); limb(add(e, mul(fa, 0.75)), a, 0.7, 0.42, a, 1.6);
  }
  // SMOKE BOILS OFF HIM: gobs of it leave his shoulders, his back and his arms, climb, curl and are gone, round and round
  const gob = (from: V, i: number, big: number, away: V): void => {
    for (let j = 0; j < 3; j++) {
      const t = (((look.boil + rnd(i, j, 5) * 0.3 + j / 3) % 1) + 1) % 1, r = big * (0.8 + 1.1 * t) * Math.sqrt(1 - t);
      if (r < 0.1) continue;
      const a = i * 2.1 + t * 3.4, c = add(from, add(mul(away, t * 1.1), [0.4 * t * Math.sin(a), 0.2 * t * Math.cos(a), t * 1.9 - 0.25]));
      lump(c, [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r * 1.15, r, r * 0.85, c, 0.6 - 2 * t);
      lump(add(c, [r * 0.75 * Math.cos(a * 1.7), 0, r * 0.3 * Math.sin(a * 1.7)]), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r * 0.7, r * 0.7, r * 0.6, c, 0.4 - 2 * t);
    }
  };
  for (const k of [-1, 1]) {
    const i = k > 0 ? 0 : 1, side = mul(C[0], k * 0.5);
    gob(at(k * 1.7, -0.6, 1.0), 1 + i, 0.66, side); gob(at(k * 2.7, -0.3, 1.2), 3 + i, 0.6, side);
    gob(lerp(J.sh[i], J.el[i], 0.6), 7 + i, 0.5, side);
  }
  // --- the hands: a palm, four fingers and a thumb, each with its own joints; hotter to their tips ---
  const HB = 1.34;
  const handPuffs: Puff[][] = [[], []];
  const tips: V[][] = [[], []];
  [p.L, p.R].forEach((h, i) => {
    const d = unit(h.dir), nn = unit(sub(h.palm, mul(d, dot(h.palm, d)))), side = cross(nn, d); // `side`: across the hand
    const k = (i ? -1 : 1);
    const a = J.wr[i], keep = puffsOf.length;
    const pt = (x: number, y: number, z: number): V => add(a, add(add(mul(side, x * k * HB), mul(d, y * HB)), mul(nn, z * HB)));
    limb(a, pt(0, 0.2, 0), 0.42, 0.46, a, 1.2);
    lump(pt(0, 0.5, 0), [side, d, nn], 0.56 * HB, 0.52 * HB, 0.27 * HB, a, 1.0);
    for (let q = 0; q < 4; q++) {
      const x = (q - 1.5) * 0.27, fan = (q - 1.5) * 0.24 * h.spread;
      let from = pt(x * (1 + 0.15 * h.spread), 0.86 - 0.05 * Math.abs(q - 1.2), 0), ang = -0.12 * h.spread + h.curl * 1.45;
      const L = [0.5, 0.4, 0.32].map((l) => l * [0.92, 1.06, 1, 0.8][q] * HB), R = [0.18, 0.16, 0.135, 0.06];
      for (let j = 0; j < 3; j++) {
        const dir: V = add(add(mul(d, Math.cos(ang) * Math.cos(fan)), mul(side, Math.sin(fan) * k * Math.max(0.2, Math.cos(ang)))), mul(nn, Math.sin(ang)));
        const to = add(from, mul(unit(dir), L[j]));
        limb(from, to, R[j] * HB, R[j + 1] * HB, a, [1.6, 3.6, 7][j]);
        from = to; ang += h.curl * 1.5 + 0.22;
      }
      tips[i].push(from);
    }
    // the thumb: beside the palm, over the fingers when it is a fist
    const t0 = pt(-0.42, 0.2, 0.06), c = h.curl;
    const t1 = pt(-0.74 + 0.3 * c - 0.12 * h.spread, 0.5 + 0.06 * c, 0.14 + 0.34 * c), t2 = pt(-0.86 + 0.8 * c - 0.2 * h.spread, 0.84 - 0.16 * c, 0.2 + 0.42 * c);
    limb(t0, t1, 0.24 * HB, 0.19 * HB, a, 1.8); limb(t1, t2, 0.19 * HB, 0.09 * HB, a, 6);
    handPuffs[i] = puffsOf.splice(keep);
  });

  const AMP = 0.34;
  const ride = { x: 0, y: 0, z: 0, hot: 0 };
  const smoke = (list: readonly Puff[], k: number, amp: number): Fn => (x, y, z) => {
    let d = 9;
    for (const q of list) { const far = L3(x - q.c[0], y - q.c[1], z - q.c[2]) - q.r; if (far > d + k || far > 1.2) { if (far < d) d = Math.max(0.6, far); continue; } const v = q.f(x, y, z); d = d > 8 ? v : melt(v, d, k); }
    if (d > 0.5) return d - amp;
    riding(list, x, y, z);
    billow(x - ride.x, y - ride.y, z - ride.z - rise);
    return (d + amp * (0.62 - 0.95 * puffs.big ** 0.7) + amp * 0.42 * (0.5 - puffs.small)) * 0.8;
  };
  const riding = (list: readonly Puff[], x: number, y: number, z: number): void => {
    let sum = 0, a = 0, b = 0, c = 0, h = 0;
    for (const q of list) { const far = L3(x - q.c[0], y - q.c[1], z - q.c[2]) - q.r; if (far > 0.9) continue; const d = q.f(x, y, z), v = Math.exp(-5 * Math.max(-0.4, d)); sum += v; a += q.ride[0] * v; b += q.ride[1] * v; c += q.ride[2] * v; h += q.hot * v; }
    if (sum > 0) { ride.x = a / sum; ride.y = b / sum; ride.z = c / sum; ride.hot = h / sum; } else { ride.x = ride.y = ride.z = 0; ride.hot = 0; }
  };
  const smokePaint = (list: readonly Puff[], fine: number) => (x: number, y: number, z: number, n: V): number => {
    riding(list, x, y, z);
    billow(x - ride.x, y - ride.y, z - ride.z - rise);
    // the fire: in the creases, wider where he is hot; under him more than over him
    const crease = 1 - puffs.big / (Math.max(0.12, 0.24 + 0.04 * (ride.hot + p.heat * 1.3))), little = 1 - puffs.small / 0.24;
    const under = dot(n, low), up = dot(n, key);
    let heat = crease > 0 ? 5 + crease * 8.5 : 2.4 + little * 2.2;
    heat += ride.hot * (0.42 + fine * 0.6) + p.heat + under * 1.5 - Math.max(0, up) * 1.6;
    const shade = 0.4 + 3.6 * Math.max(0, up) ** 1.2 + 2.3 * puffs.big * (0.25 + 0.75 * Math.max(0, up)) + 0.9 * puffs.small * Math.max(0, up);
    return smokeByte(heat, shade);
  };
  const parts: Part[] = [];
  const whole = (list: readonly Puff[]): [V, number] => { let c: V = [0, 0, 0]; for (const q of list) c = add(c, mul(q.c, 1 / list.length)); let r = 0; for (const q of list) r = Math.max(r, len(sub(q.c, c)) + q.r); return [c, r + 0.3]; };
  const put = (id: number, ball: [V, number], f: Fn, paint: Part['paint']): void => void parts.push({ id, c: ball[0], r: ball[1], f, paint });
  const smoky = (id: number, of: readonly Puff[], k: number, amp: number, fine: number): void => { const [c, r] = whole(of); parts.push({ id, c, r, f: () => 9, paint: () => 0, of, k, amp, fine }); };
  smoky(1, puffsOf, 0.3, AMP, 0);
  [0, 1].forEach((i) => smoky(2 + i, handPuffs[i], 0.07, 0.05, 1));

  // --- THE BRASS: hard bands of the light round it ---
  const shine = (copper: boolean, mark: (x: number, y: number, z: number) => number) => (x: number, y: number, z: number, n: V): number => {
    const e = dot(eye, n), r: V = [eye[0] - 2 * e * n[0], eye[1] - 2 * e * n[1], eye[2] - 2 * e * n[2]];
    const g = dot(r, key), hot = dot(r, low);
    const v = 2.5 + (g > 0.93 ? 4 : g > 0.72 ? 2.2 : g > 0.3 ? 1.1 : g < -0.35 ? -1.1 : 0) + 0.9 * Math.max(0, dot(n, key)) + (hot > 0.75 ? 1.8 : hot > 0.4 ? 0.8 : 0) + mark(x, y, z);
    return brassByte(v, hot > 0.4 && g < 0.6, copper);
  };
  // THE TRAY on his breast, beaten and cut: sunk in the smoke, which laps its rim
  {
    const n = unit(out(C, [0, 1, 0.22])), c = at(0, 1.42, -0.12), r = 1.36, su = unit(cross(C[2], n)), uu = cross(n, su);
    put(5, [c, r + 0.2], (x, y, z) => {
      const q: V = [x - c[0], y - c[1], z - c[2]], h = dot(q, n), k = Math.sqrt(Math.max(0, dot(q, q) - h * h));
      const lip = k > r * 0.84 ? (k - r * 0.84) * 0.75 : 0;
      return Math.max(Math.abs(h - 0.02 + 0.24 * (k / r) ** 2 - lip) * 0.8 - 0.045, k - r) * 0.9;
    }, shine(false, (x, y, z) => {
      const q: V = [x - c[0], y - c[1], z - c[2]], a = dot(q, su), b = dot(q, uu), k = Math.hypot(a, b) / r, an = Math.atan2(b, a);
      if (Math.abs(k - 0.82) < 0.03 || Math.abs(k - 0.4) < 0.035) return -2.4;
      if (k < 0.33) return Math.abs(k - 0.17 - 0.08 * Math.cos(an * 8)) < 0.04 ? -2.2 : 0.4;
      if (k > 0.44 && k < 0.78) { const petal = 0.62 + 0.13 * Math.cos(an * 12); return Math.abs(k - petal) < 0.035 ? -2.2 : k < petal ? 0.5 : -0.5; }
      return 0.3;
    }));
  }
  // THE BRACERS: two brass pots with their bottoms knocked out, a handle still on each, their mouths toward his hands
  [0, 1].forEach((i) => {
    const e = J.el[i], a = J.wr[i], d = unit(sub(a, e)), o = add(e, mul(d, 0.78)), L = 1.42;
    const sd = unit(cross(d, Math.abs(d[2]) > 0.8 ? [0, 1, 0] : [0, 0, 1])), sn = cross(d, sd), k = i ? -1 : 1;
    put(7 + i, [add(o, mul(d, L / 2)), 1.6], (x, y, z) => {
      const q: V = [x - o[0], y - o[1], z - o[2]], t = dot(q, d), u = dot(q, sd), v = dot(q, sn), r = Math.hypot(u, v), s = clamp(t / L);
      const prof = 0.75 + 0.2 * Math.sin(Math.min(1, s / 0.72) * Math.PI) ** 0.8 - 0.1 * s + (s > 0.8 ? (s - 0.8) * 1.15 : 0);
      const dents = 0.018 * Math.sin(Math.atan2(v, u) * 9 + t * 6) * Math.sin(t * 11);
      const wall = Math.max(Math.abs(r - prof + dents) - 0.05, t - L, -t) * 0.75;
      const rim = Math.hypot(r - 0.88, t - L) - 0.085;
      const ear = Math.max(Math.hypot(Math.hypot((u * k) + 0.92, t - 0.56) - 0.36, v) - 0.085, u * k + 0.8);
      return Math.min(wall, rim * 0.85, ear * 0.85);
    }, shine(true, (x, y, z) => { const q: V = [x - o[0], y - o[1], z - o[2]], t = dot(q, d) / L; return Math.abs(t - 0.2) < 0.035 || Math.abs(t - 0.74) < 0.03 ? -2.4 : Math.abs(t - 0.47) < 0.13 && Math.sin(Math.atan2(dot(q, sn), dot(q, sd)) * 10 + (t > 0.47 ? 1.57 : 0)) > 0.72 ? -1.7 : 0; }));
  });

  // --- HIS HEAD: a face of black smoke, white-hot eyes, a grin ---
  const hs = 1.3, hc = p.head, inHead = (x: number, y: number, z: number): V => { const q: V = [x - hc[0], y - hc[1], z - hc[2]]; return [dot(q, H[0]) / hs, dot(q, H[1]) / hs, dot(q, H[2]) / hs]; };
  const gape = p.mouth;
  put(10, [add(hc, out(H, [0, 0.1, -0.1])), 1.55], (x, y, z) => {
    const [a, b, h] = inHead(x, y, z);
    const skull = egg(a, b, h, 0.72, 0.68, 0.78), jaw = egg(a, b - 0.17, h + 0.48 + 0.26 * gape, 0.66, 0.6, 0.43 + 0.1 * gape), nose = rod(a, b, h, 0, 0.6, 0.1, 0, 0.72, -0.1, 0.09, 0.12);
    const brow = Math.min(rod(a, b, h, -0.1, 0.64, 0.24, -0.5, 0.48, 0.42, 0.12, 0.09), rod(a, b, h, 0.1, 0.64, 0.24, 0.5, 0.48, 0.42, 0.12, 0.09));
    const cheek = Math.min(egg(a - 0.46, b - 0.42, h + 0.06, 0.2, 0.2, 0.16), egg(a + 0.46, b - 0.42, h + 0.06, 0.2, 0.2, 0.16));
    return melt(melt(melt(melt(skull, jaw, 0.18), nose, 0.07), brow, 0.06), cheek, 0.12) * 0.85 * hs;
  }, (x, y, z, n) => {
    const [a, b, h] = inHead(x, y, z);
    if (b > 0.08) {
      // THE MOUTH: a grin that goes on being a grin however wide it opens: corners up, fangs of fire above and below, a furnace behind them,
      // its edge torn in the smoke (never a rim round it)
      const g = gape, wide = 0.62, across = clamp(Math.abs(a) / wide), mid = -0.5 - 0.13 * g + (0.62 + 0.1 * g) * a * a, open = (0.29 + 0.17 * g) * (1 - across ** 2.2) ** 0.6;
      const m = Math.abs(h - mid) - open - 0.02 * Math.sin(a * 23) * g;
      if (Math.abs(a) < wide && m < 0) {
        const row = open - Math.abs(h - mid), upper = h > mid, saw = Math.abs((((a * 5.4 + (upper ? 0 : 0.5) + 40) % 1) + 1) % 1 - 0.5) * 2;
        const long = 1 + 0.35 * Math.sin(Math.floor(a * 5.4 + (upper ? 40 : 40.5)) * 2.3);
        if (g < 0.3) {
          const bite = open * (1.12 - 0.34 * saw ** 1.6 + 0.1 * Math.sin(Math.floor(a * 5.4 + 40) * 2.3));
          return row > bite || saw > 0.9 ? FIRE + 1 : row > bite * 0.8 ? FIRE + 4 : m < -0.035 ? FIRE + 5 : FIRE + 4;
        }
        const fang = Math.min(open * 0.72, (0.11 + 0.07 * g) * long * (1 - across * 0.45)) * (1 - saw ** 1.4);
        if (row < fang) return FIRE + (row > fang * 0.75 ? 4 : 5);
        // between the fangs and behind them: dark, then his fire deep in his throat
        const deep = Math.hypot(a / 0.36, (h - mid + 0.05) / (0.27 * g + 0.02)) + 0.18 * Math.sin(a * 17 + h * 9 + look.boil * 12);
        return deep < 0.5 ? FIRE + 3 : deep < 0.74 ? FIRE + 2 : deep < 1 ? FIRE + 1 : deep < 1.25 ? FIRE : SEAM;
      }
      if (g < 0.3 && Math.abs(a) < wide + 0.05 && m < 0.06) return FIRE + 1;
      const big = p.eyes, ex = Math.abs(a) - 0.31, ez = h - 0.1 - 0.42 * ex, q = (ex / (0.23 * (0.55 + 0.45 * big))) ** 2 + (ez / (0.125 * big)) ** 2;
      if (q < 1) return FIRE + (q < 0.5 ? 5 : 4);
      if (q < 1.75) return FIRE + 2;
      const bl = Math.abs(h - 0.33 - 0.3 * (Math.abs(a) - 0.3));
      if (big > 0.6 && b > 0.2 && Math.abs(a) > 0.08 && Math.abs(a) < 0.64 && bl < 0.06) return FIRE + (bl < 0.028 ? 4 : 2);
    }
    billow(a * 1.3, b * 1.3, h * 1.1 - rise);
    const up = Math.max(0, dot(n, key)), under = dot(n, low);
    const c = 1 - puffs.big / 0.17;
    return smokeByte((c > 0 && (b < 0.5 || Math.abs(a) > 0.42) ? 5 + 6 * c : 1.5) + p.heat * 0.6 + under * 1.2, 0.4 + 3.4 * up + 0.9 * puffs.small * up);
  });
  // THE TURBAN: the market's dyed cloths, wound round and round
  const TZ = 0.88;
  put(11, [add(hc, out(H, [0, -0.1, 1.25 * hs])), 2.0], (x, y, z) => {
    const [a, b, h0] = inHead(x, y, z), h = h0 - TZ - 0.1 * a, q = b + 0.1, an = Math.atan2(q, a);
    const wind = (h + 0.34 * Math.sin(an + 2.6 + h) + 0.1 * Math.sin(an * 2)) * 4.6;
    return (melt(egg(a, q, h, 0.96, 0.9, 0.46), egg(a - 0.12, q + 0.12, h - 0.38, 0.68, 0.64, 0.42), 0.12) - 0.06 * Math.abs(Math.sin(wind * Math.PI))) * 0.7 * hs;
  }, (x, y, z, n) => {
    const [a, b, h0] = inHead(x, y, z), h = h0 - TZ - 0.1 * a, q = b + 0.1, an = Math.atan2(q, a);
    const wind = (h + 0.34 * Math.sin(an + 2.6 + h) + 0.1 * Math.sin(an * 2)) * 4.6, k = Math.floor(wind), f = wind - k;
    const light = 1.3 + 2.7 * Math.max(0, dot(n, key)) + 1.1 * Math.max(0, dot(n, low)) - (f < 0.13 ? 1.6 : 0) + (f > 0.84 ? 0.7 : 0);
    const dye = [0, 1, 4, 2, 6][((k % 5) + 5) % 5], pat = ((an * 5 + k) % 1 + 1) % 1;
    return clothByte(k % 3 === 0 && Math.abs(f - 0.55) < 0.12 ? 1 : k % 3 === 1 && pat < 0.2 && f > 0.35 && f < 0.75 ? 3 : dye, light);
  });

  // ---------------------------------------------------------------------------------------------------------------------------
  // LOOKING: each dot's line of sight, against the parts whose ball it crosses
  const px = new Uint8Array(W0 * H0), depth = new Float32Array(W0 * H0).fill(-99), ids = new Uint8Array(W0 * H0);
  const B = 8;
  const cen = parts.map((q) => project(q.c, look.yaw));
  const nn: number[] = [0, 0, 0];
  const holdAt = look.holdBall ? project(look.holdBall[0], look.yaw) : null;
  for (let by = 0; by < H0; by += B) for (let bx = 0; bx < W0; bx += B) {
    const X = bx + B / 2 - AX, Y = by + B / 2 - AY;
    const near: Part[] = [];
    parts.forEach((q, i) => {
      if (Math.hypot(X - cen[i][0], Y - cen[i][1]) >= q.r * U + B) return;
      if (!q.of) return void near.push(q);
      const of = q.of.filter((b) => { const c = project(b.c, look.yaw); return Math.hypot(X - c[0], Y - c[1]) < (b.r + 0.62) * U + B * 0.7; });
      if (!of.length) return;
      const [c, r] = whole(of);
      near.push({ ...q, c, r: r + 0.2, f: smoke(of, q.k!, q.amp!), paint: smokePaint(of, q.fine!) });
    });
    if (!near.length) continue;
    let far = -99, close = 99;
    near.forEach((q) => { const c = project(q.c, look.yaw)[2]; far = Math.max(far, c + q.r); close = Math.min(close, c - q.r); });
    for (let y = by; y < Math.min(H0, by + B); y++) for (let x = bx; x < Math.min(W0, bx + B); x++) {
      const u = (x + 0.5 - AX) / U, v = (y + 0.5 - AY) / U;
      // the dot's own point on the plane through his root square to the eye: d * NEAR - z * UP = v, d * UP + z * NEAR = depth
      let t = far;
      let hit: Part | null = null;
      let P: V = [0, 0, 0];
      for (let i = 0; i < 90 && t > close; i++) {
        const d = v * NEAR + t * UP, z = -v * UP + t * NEAR;
        P = back(u, d, z);
        if (z < 0) break;
        let m = 9;
        for (const q of near) { const o = L3(P[0] - q.c[0], P[1] - q.c[1], P[2] - q.c[2]) - q.r; if (o > 0.3) { if (o < m) { m = o; hit = null; } continue; } const s = q.f(P[0], P[1], P[2]); if (s < m) { m = s; hit = q; } }
        if (m < 0.012 && hit) break;
        t -= Math.max(0.012, m * 0.92);
        hit = null;
      }
      if (!hit) continue;
      const e = 0.02, f = hit.f;
      const g0 = f(P[0] + e, P[1] - e, P[2] - e), g1 = f(P[0] - e, P[1] - e, P[2] + e), g2 = f(P[0] - e, P[1] + e, P[2] - e), g3 = f(P[0] + e, P[1] + e, P[2] + e);
      nn[0] = g0 - g1 - g2 + g3; nn[1] = -g0 - g1 + g2 + g3; nn[2] = -g0 + g1 - g2 + g3;
      const l = Math.hypot(nn[0], nn[1], nn[2]) || 1, i = y * W0 + x;
      px[i] = hit.paint(P[0], P[1], P[2], [nn[0] / l, nn[1] / l, nn[2] / l]); depth[i] = t; ids[i] = hit.id;
    }
  }
  // --- THE LOOSE ENDS of his turban: two long strips, laid in as they fly ---
  const ribbons = look.ribbons ?? [];
  ribbons.forEach((R, q) => ribbon(R, q, look.yaw, key, px, depth, ids));

  // --- what he holds before him hides him ---
  if (look.hold && holdAt) {
    const f = look.hold, r = look.holdBall![1];
    for (let y = Math.max(0, Math.floor(AY + holdAt[1] - r * U)); y < Math.min(H0, AY + holdAt[1] + r * U); y++) for (let x = Math.max(0, Math.floor(AX + holdAt[0] - r * U)); x < Math.min(W0, AX + holdAt[0] + r * U); x++) {
      const i = y * W0 + x;
      if (!px[i]) continue;
      const u = (x + 0.5 - AX) / U, v = (y + 0.5 - AY) / U;
      let t = holdAt[2] + r;
      for (let k = 0; k < 60 && t > depth[i]; k++) { const P = back(u, v * NEAR + t * UP, -v * UP + t * NEAR), m = f(P[0], P[1], P[2]); if (m < 0.012) { px[i] = 0; ids[i] = 0; break; } t -= Math.max(0.012, m * 0.9); }
    }
  }
  // --- THE SEAMS between one part and what is behind it, and the edge of light round him ---
  const src = px.slice();
  for (let y = 1; y < H0 - 1; y++) for (let x = 1; x < W0 - 1; x++) {
    const i = y * W0 + x;
    if (!src[i]) continue;
    let seam = false, edge = false;
    for (const k of [i - 1, i + 1, i - W0, i + W0]) { if (!src[k]) { if (depth[k] < -90) edge = true; continue; } const q = depth[k] - depth[i]; if (q > 0.42 || (q > 0.02 && ids[k] !== ids[i] && ids[i] !== 10 && !(ids[i] === 1 && ids[k] === 10))) seam = true; }
    if (edge) px[i] = EDGE; else if (seam) px[i] = SEAM;
  }
  // his own box
  let x0 = W0, y0 = H0, x1 = 0, y1 = 0;
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (px[y * W0 + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x0 === 0 || y0 === 0 || x1 === W0 - 1 || y1 === H0 - 1) throw new Error(`he runs out of his picture: ${x0} ${y0} ${x1} ${y1}`);
  const ww = x1 - x0 + 1, hh = y1 - y0 + 1, o = new Uint8Array(ww * hh), od = new Float32Array(ww * hh);
  for (let y = 0; y < hh; y++) { o.set(px.subarray((y + y0) * W0 + x0, (y + y0) * W0 + x0 + ww), y * ww); od.set(depth.subarray((y + y0) * W0 + x0, (y + y0) * W0 + x0 + ww), y * ww); }
  void tips;
  return { w: ww, h: hh, x: x0 - AX, y: y0 - AY, px: o, depth: od, J, ribbons };
}

/** Where the turban's two ends are tied on. */
export const knots = (p: Pose): V[] => { const H = turn(...p.headTurn); return [out(H, [0.95, -0.55, 1.25]), out(H, [0.8, -0.8, 0.95])].map((v) => add(p.head, v)); };
export const RIB = 9;
/** The ends a thirtieth of a second later: they hang by their knots, his heat blows them up and back. */
export function fly(R: V[][], old: V[][], p: Pose, tt: number, steps = 1): V[][] {
  const K = knots(p), F = turn(p.headTurn[0], 0, 0);
  return R.map((r, q) => {
    const L = q ? 0.42 : 0.52, o = old[q];
    let n = r.map((v, i): V => {
      const vel = mul(sub(v, o[i]), 0.74), a = tt * (7.4 + q) - i * 0.82 + q * 2, d = i * L;
      // where his heat would have it: out to one side and up, a wave running down it
      const to = add(K[q], add(mul(F[0], d * 0.82), add(mul(F[1], -0.3 * d + 0.1 * d * Math.cos(a)), [0, 0, d * (q ? -0.02 : 0.42) + (0.12 + 0.13 * d) * Math.sin(a)])));
      return add(add(v, vel), mul(sub(to, v), 0.13 * steps));
    });
    for (let it = 0; it < 6; it++) {
      n[0] = K[q];
      for (let i = 1; i < n.length; i++) { const d = sub(n[i], n[i - 1]), l = len(d) || 1e-6; n[i] = add(n[i - 1], mul(d, L / l)); const h = sub(n[i], p.head), hl = len(h); if (hl < 1.55) n[i] = add(p.head, mul(h, 1.55 / hl)); }
    }
    return n;
  });
}
export const loose = (p: Pose): V[][] => { const F = turn(p.headTurn[0], 0, 0); return knots(p).map((k, q) => Array.from({ length: RIB }, (_, i) => add(k, add(mul(F[1], -0.1 * i), [i * 0.36, 0, i * (q ? 0.02 : 0.16)])))); };

function ribbon(R: V[], q: number, yaw: number, key: V, px: Uint8Array, depth: Float32Array, ids: Uint8Array): void {
  // a smooth line through its points, its breadth standing upright
  const M = 8, pts: V[] = [];
  const at = (i: number): V => R[clamp(i, 0, R.length - 1)];
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < M; k++) {
    const t = k / M, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const g = (n: 0 | 1 | 2): number => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
    pts.push([g(0), g(1), g(2)]);
  }
  const n = pts.length, wide = q ? 0.24 : 0.32;
  const edge = pts.map((c, i) => { const d = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])); const up: V = unit(sub([0, 0, 1], mul(d, d[2]))); const w = wide * (0.5 + 0.7 * Math.min(1, i / 18)) * Math.min(1, (n - i + 2) / 22); return [add(c, mul(up, w)), sub(c, mul(up, w)), d, up] as const; });
  for (let i = 0; i < n - 1; i++) {
    const a = project(edge[i][0], yaw), b = project(edge[i][1], yaw), c = project(edge[i + 1][0], yaw), d = project(edge[i + 1][1], yaw);
    const nrm = cross(edge[i][2], edge[i][3]), li = 1.2 + 3.2 * Math.abs(dot(nrm, key)) + (dot(nrm, key) > 0 ? 0.4 : -0.4);
    for (const [p0, p1, p2, v0, v1, v2] of [[a, b, c, 0, 1, 0], [b, d, c, 1, 1, 0]] as const) {
      const area = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
      if (Math.abs(area) < 1e-6) continue;
      for (let y = Math.max(0, Math.floor(AY + Math.min(p0[1], p1[1], p2[1]))); y <= Math.min(H0 - 1, AY + Math.max(p0[1], p1[1], p2[1])); y++) for (let x = Math.max(0, Math.floor(AX + Math.min(p0[0], p1[0], p2[0]))); x <= Math.min(W0 - 1, AX + Math.max(p0[0], p1[0], p2[0])); x++) {
        const X = x + 0.5 - AX, Y = y + 0.5 - AY;
        const w0 = ((p1[0] - X) * (p2[1] - Y) - (p2[0] - X) * (p1[1] - Y)) / area, w1 = ((p2[0] - X) * (p0[1] - Y) - (p0[0] - X) * (p2[1] - Y)) / area, w2 = 1 - w0 - w1;
        if (w0 < -0.01 || w1 < -0.01 || w2 < -0.01) continue;
        const z = p0[2] * w0 + p1[2] * w1 + p2[2] * w2, k = Y0at(x, y);
        if (z <= depth[k]) continue;
        const v = v0 * w0 + v1 * w1 + v2 * w2, hem = v < 0.14 || v > 0.86;
        px[k] = clothByte(hem ? 1 : q ? 2 : 0, li + (hem ? 0.4 : 0)); depth[k] = z; ids[k] = 12 + q;
      }
    }
  }
}
const Y0at = (x: number, y: number): number => y * W0 + x;

// ---------------------------------------------------------------------------------------------------------------------------
// THE COLOURS, as the game's shader gives them (a look at him without the game)
const C = (s: string): number[] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const SMOKE = ['#0a0614', '#110a1d', '#1a1129', '#251a38', '#342649', '#48375f', '#62507a', '#837199'];
export const HEAT = ['#2c0c30', '#4a0f3c', '#7a1058', '#a01860', '#c0206a', '#e23a7c', '#ff4f8a', '#ff8078', '#ffb070', '#fff0a0', '#fffce4'];
export const BRASS = ['#241226', '#4a2430', '#7c4426', '#b5762c', '#e0a83c', '#ffd870', '#fff8d0', '#2e0f2a', '#5e1c3c', '#983c40', '#cc6848', '#f09a58', '#ffd080', '#fff0c0'];
export const COPPER = ['#220e22', '#48202c', '#7c3a2a', '#b0582c', '#dc8440', '#ffb870', '#ffecc8', '#2e0f2a', '#5e1838', '#943240', '#c85a48', '#ec8a5c', '#ffc088', '#ffe8c0'];
export const DYE = ['#d0303a', '#f2a024', '#4c48c8', '#ecdcc0', '#8c3474', '#5c9440', '#cc5a26'];
export const LIGHTS = [0.3, 0.5, 0.74, 0.98, 1.2];
export const FIRES = ['#7a1058', '#c0206a', '#ff4f8a', '#ffb070', '#fff0a0', '#fffdf0'];
export function colours(): Uint8Array {
  const t = new Uint8Array(256 * 3), set = (i: number, c: number[]): void => { for (let k = 0; k < 3; k++) t[i * 3 + k] = Math.min(255, Math.max(0, c[k])); };
  for (let h = 0; h < 16; h++) for (let s = 0; s < 8; s++) set(1 + h * 8 + s, h < 5 ? C(SMOKE[s]) : C(HEAT[h - 5]));
  BRASS.forEach((c, i) => set(129 + i, C(c))); COPPER.forEach((c, i) => set(143 + i, C(c)));
  DYE.forEach((c, d) => LIGHTS.forEach((l, i) => { const q = C(c); set(157 + d * 5 + i, [q[0] * l + 10 * (1 - l), q[1] * l * (i < 2 ? 0.85 : 1), q[2] * l + 34 * Math.max(0, 1 - l)]); }));
  FIRES.forEach((c, i) => set(200 + i, C(c)));
  set(SEAM, C('#0e0c24')); set(EDGE, C('#ff4f8a'));
  return t;
}
