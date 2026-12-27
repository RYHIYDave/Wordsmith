// HE GIVES THEM BODIES (the Censor, floor 15; godot/scripts/act2/censor_bodies.gd): his ink stands up and takes a marble head on its shoulders. Behind `--censorbusts=1`, off.
//   ONE BODY FOR ALL OF THEM, its head not painted here: tall, thin, wet, the arms so long that the hands come first; what hangs from it is still running. The heads are the busts' own
//   (art/censor_busts.ts `up{who}_{way}`): where the neck ends in every picture is told with it.
//   Painted by the busts' painter under the busts' light, as a solid grown together out of limbs; lengths are tiles: x to its left, y the way it goes, z up, 0 between its feet.
import { INKED, paint, quick, ROW, turnZ } from './censor_busts';
import type { F3, Shot } from './censor_busts';
import { h2, noise } from './solid/shapes';

type P3 = [number, number, number];
const mn = Math.min, mx = Math.max, sq = Math.sqrt, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const e_ = (a: number, b: number, v: number): number => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const mix3 = (a: P3, b: P3, k: number): P3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

/** A limb: from, to, how thick at either end; how softly it grows into the rest. */
type Limb = [P3, P3, number, number, number];
export type Pose = { limbs: Limb[]; neck: P3 };

/** The joint between `a` and `b`, limbs `la` and `lb` long, bent toward `out`. */
function joint(a: P3, b: P3, la: number, lb: number, out: P3): P3 {
  const d: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = mn(la + lb - 0.001, sq(d[0] ** 2 + d[1] ** 2 + d[2] ** 2)) || 0.001, u = d.map((v) => v / (sq(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) || 1)) as P3;
  const along = (la * la - lb * lb + L * L) / (2 * L), off = sq(mx(0, la * la - along * along)), dot = out[0] * u[0] + out[1] * u[1] + out[2] * u[2], w = out.map((v, i) => v - u[i] * dot), n = sq(w[0] ** 2 + w[1] ** 2 + w[2] ** 2) || 1;
  return [0, 1, 2].map((i) => a[i] + u[i] * along + (w[i] / n) * off) as P3;
}

/** The body itself, from its joints. */
type Joints = { hip: P3; chest: P3; neck: P3; hands: [P3, P3]; feet: [P3, P3]; /** which way the elbows and knees go; how the hands are held: 0 open, 1 closed */ elbow: [P3, P3]; knee: P3; grip: number; /** how far what hangs from it lags behind */ lag: number; seed: number };
const LONG = { arm: [0.66, 0.68], leg: [0.55, 0.56] };
function built(j: Joints): Limb[] {
  const L: Limb[] = [], add = (a: P3, b: P3, ra: number, rb: number, k = 0.07): void => { L.push([a, b, ra, rb, k]); };
  const { hip, chest, neck } = j, up: P3 = [chest[0] - hip[0], chest[1] - hip[1], chest[2] - hip[2]];
  const belly = mix3(hip, chest, 0.42);
  // the trunk: narrow at the waist, the ribs standing out over it, shoulders like a coat-hanger
  add(hip, belly, 0.135, 0.105, 0.12); add(belly, chest, 0.11, 0.185, 0.12); add(chest, neck, 0.13, 0.075, 0.12);
  add([hip[0] - 0.1, hip[1], hip[2]], [hip[0] + 0.1, hip[1], hip[2]], 0.1, 0.1, 0.1);
  const sh = (s: number): P3 => [chest[0] + s * 0.31, chest[1] - 0.02, chest[2] + 0.13];
  add(sh(-1), sh(1), 0.082, 0.082, 0.12);
  for (const [n, s] of [[0, -1], [1, 1]] as const) {
    const a = sh(s), h = j.hands[n], el = joint(a, h, LONG.arm[0], LONG.arm[1], j.elbow[n]);
    add(a, el, 0.082, 0.052, 0.09); add(el, h, 0.054, 0.036);
    // the hand: long, four fingers and a thumb, no two of one length
    const d: P3 = [h[0] - el[0], h[1] - el[1], h[2] - el[2]], q = sq(d[0] ** 2 + d[1] ** 2 + d[2] ** 2) || 1, f: P3 = [d[0] / q, d[1] / q, d[2] / q], side: P3 = [f[1], -f[0], 0], sn = sq(side[0] ** 2 + side[1] ** 2) || 1;
    const palm: P3 = [h[0] + f[0] * 0.07, h[1] + f[1] * 0.07, h[2] + f[2] * 0.07];
    add(h, palm, 0.042, 0.052, 0.03);
    for (let i = 0; i < 4; i++) {
      const o = (i - 1.5) * 0.04, w = (i - 1.5) * 0.3, long = (0.25 + 0.06 * h2(i, n, j.seed)) * (1 - 0.35 * j.grip), a0: P3 = [palm[0] + (side[0] / sn) * o, palm[1] + (side[1] / sn) * o, palm[2]];
      const m0: P3 = [a0[0] + (f[0] + (side[0] / sn) * w) * long * 0.55, a0[1] + (f[1] + (side[1] / sn) * w) * long * 0.55, a0[2] + f[2] * long * 0.55 + 0.02 - 0.05 * j.grip];
      add(a0, m0, 0.026, 0.021, 0.016);
      add(m0, [m0[0] + (f[0] * (1 - j.grip * 1.4) + (side[0] / sn) * w * 0.6) * long * 0.55, m0[1] + (f[1] * (1 - j.grip * 1.4) + (side[1] / sn) * w * 0.6) * long * 0.55, m0[2] + f[2] * long * 0.5 - 0.075 - 0.04 * j.grip], 0.021, 0.01, 0.012);
    }
    add(palm, [palm[0] - s * 0.1 * 1, palm[1] + 0.05, palm[2] - 0.05], 0.018, 0.011, 0.014);
    // what runs off the forearm: three drops, each longer than the last
    for (let i = 0; i < 5; i++) { const b = i < 4 ? mix3(el, h, 0.04 + 0.24 * i + 0.1 * h2(i, n, j.seed + 3)) : mix3(a, el, 0.6), l = 0.1 + 0.27 * h2(i, n, j.seed + 5) ** 1.5; add(b, [b[0], b[1] - j.lag * l * 0.6, mx(0.02, b[2] - l)], 0.032, 0.009, 0.05); }
    // the leg, and the foot that is no foot: a pool drawn along
    const t: P3 = [hip[0] + s * 0.1, hip[1], hip[2] - 0.03], g = j.feet[n], kn = joint(t, g, LONG.leg[0], LONG.leg[1], j.knee);
    add(t, kn, 0.1, 0.066, 0.09); add(kn, g, 0.068, 0.046); add(g, [g[0], g[1] + 0.16, mx(0.015, g[2] - 0.03)], 0.055, 0.03, 0.05);
  }
  // and from the hips, all round, the ink that has not made up its mind to be a body
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 2 * PI + 0.3 * h2(i, 3, j.seed), r = 0.13 + 0.04 * h2(i, 4, j.seed), l = mn(hip[2] - 0.03, 0.34 + 0.72 * h2(i, 5, j.seed) ** 0.8), b: P3 = [hip[0] + r * cos(a), hip[1] + r * sin(a) * 0.85, hip[2] + 0.06 * h2(i, 6, j.seed)];
    // (bowed as it hangs: straight down first, its end behind)
    const m0: P3 = [b[0] * 1.12, b[1] - j.lag * (0.03 + l * 0.12), b[2] - l * 0.55];
    add(b, m0, 0.062, 0.042, 0.07); add(m0, [b[0] * 1.2, b[1] - j.lag * (0.1 + l * 0.4), b[2] - l], 0.042, 0.011, 0.04);
  }
  void up;
  return L;
}

const UPRIGHT = { hip: [0, -0.02, 1.05] as P3, chest: [0, 0.1, 1.5] as P3, neck: [0, 0.2, 1.88] as P3 };
/** One step of its walk: `q` of a leg's way round: on the floor it goes back under it, then it is dragged on, hardly lifted. */
const foot = (q: number, s: number): P3 => { const u = q - Math.floor(q), on = 0.62; return u < on ? [s * 0.12, 0.38 - 0.74 * (u / on), 0.04] : [s * 0.12, -0.36 + 0.74 * e_(0, 1, (u - on) / (1 - on)), 0.04 + 0.12 * sin((PI * (u - on)) / (1 - on))]; };
/** IT COMES: slowly, bent forward out of the hips, the hands before it, now this one further, now that. `p`: 0 to 1, once round (two steps). */
export function walking(p: number): Pose {
  const w = 2 * PI * p, bob = 0.026 * cos(2 * w + 0.4), sway = 0.035 * sin(w);
  const hip: P3 = [UPRIGHT.hip[0] + sway * 0.6, -0.06, UPRIGHT.hip[2] + bob - 0.04], chest: P3 = [sway, 0.16, UPRIGHT.chest[2] + bob - 0.05], neck: P3 = [sway * 0.8, 0.34, UPRIGHT.neck[2] + bob * 0.8 - 0.1];
  const hand = (s: number, f: number): P3 => [s * (0.34 + 0.06 * sin(w + f)), 0.98 + 0.2 * sin(w + f), 1.2 + 0.16 * cos(w + f) + bob];
  return { limbs: built({ hip, chest, neck, hands: [hand(-1, 0), hand(1, PI)], feet: [foot(p, -1), foot(p + 0.5, 1)], elbow: [[-0.3, 0, -1], [0.3, 0, -1]], knee: [0, 1, 0.1], grip: 0, lag: 1, seed: 5 }), neck };
}
/** IT HOLDS HIM: it lets itself fall forward, along the floor, and has him by the leg. `u`: 0 to 1; from 0.42 on it lies and pulls. */
export function holding(u: number): Pose {
  const k = e_(0, 0.42, u), pull = 0.06 * sin(PI * cl((u - 0.42) / 0.58) * 3);
  const hip: P3 = [0, mix(-0.06, -0.05, k), mix(1.0, 0.26, k)], chest: P3 = [0, mix(0.16, 0.42, k) - pull, mix(1.45, 0.36, k)], neck: P3 = [0, mix(0.34, 0.74, k) - pull, mix(1.78, 0.56, k)];
  const hand = (s: number): P3 => { const over = sin(PI * k) * 0.2; return [s * mix(0.34, 0.1, k), mix(1.0, 1.42, k) - pull, mix(1.2, 0.16, k) + over]; };
  return { limbs: built({ hip, chest, neck, hands: [hand(-1), hand(1)], feet: [[-0.15, mix(0.1, -0.95, k), 0.04], [0.17, mix(-0.1, -1.06, k), 0.04]], elbow: [[-0.5, 0, mix(-1, 0.9, k)], [0.5, 0, mix(-1, 0.9, k)]], knee: [0, mix(1, 0.1, k), mix(0.1, 1, k)], grip: e_(0.36, 0.46, u), lag: 1 - 0.7 * k, seed: 5 }), neck };
}
/** Everything of it drawn down to the floor and out: `m`: 0 it stands, 1 it is a pool. The top goes last (rising), or first (`top`: struck). */
function melted(p: Pose, m: number, top: boolean): Pose {
  if (m <= 0) return p;
  const f = (v: P3): P3 => { const h = cl(v[2] / 1.9), k = cl(m * 1.55 - 0.55 * (top ? 1 - h : h)), q = k * k * (3 - 2 * k); return [v[0] * mix(1, 0.45, q), v[1] * mix(1, 0.4, q), mix(v[2], 0.03 + 0.1 * h, q)]; };
  // (what is drawn together is thick, and grows into itself)
  return { neck: f(p.neck), limbs: p.limbs.map(([a, b, ra, rb, k]) => { const A = f(a), B = f(b), s = 1 + 1.1 * m * (1 - 0.6 * m), g = 0.02 * m; return [A, B, ra * s + g, rb * s + g, k + 0.16 * sin(PI * mn(1, m * 1.2))] as Limb; }) };
}
/** IT STANDS UP out of a pool (`u` 0 to 1): a dome first, a pillar with a head on it, then the shoulders, last the arms. */
export function rising(u: number): Pose {
  const hang = (s: number): P3 => [s * 0.36, 0.14, 0.52], up = e_(0.52, 1, u), to = walking(0.12);
  const neck = mix3([0, 0.08, 1.86], to.neck, up);
  const limbs = built({ hip: mix3(UPRIGHT.hip, [0, -0.06, 1.01], up), chest: mix3([0, 0.04, 1.47], [0, 0.16, 1.45], up), neck, hands: [mix3(hang(-1), [-0.34, 1.1, 1.3], up), mix3(hang(1), [0.34, 0.86, 1.06], up)], feet: [[-0.12, 0.14, 0.04], [0.12, -0.12, 0.04]], elbow: [[-0.4, -0.2, -0.9], [0.4, -0.2, -0.9]], knee: [0, 1, 0.1], grip: 0.4 * (1 - up), lag: 0.15, seed: 5 });
  return melted({ limbs, neck }, 1 - e_(0, 0.72, u), false);
}
/** IT FALLS TOGETHER, struck: the shoulders go through the knees, and what is left runs out over the stones. `u` 0 to 1. */
export const falling = (u: number): Pose => melted(walking(0.12), e_(0, 0.8, u), true);

/** THE BODY AS A SOLID, its limbs grown together; its skin runs. */
export function solid(p: Pose, run: number): F3 {
  const L = p.limbs.map(([a, b, ra, rb, k]) => { const u: P3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; return { a, u, l: u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1e-6, ra, rb, k }; });
  return (x, y, z) => {
    let d = 9;
    for (const q of L) {
      const px = x - q.a[0], py = y - q.a[1], pz = z - q.a[2], t = cl((px * q.u[0] + py * q.u[1] + pz * q.u[2]) / q.l), v = sq((px - q.u[0] * t) ** 2 + (py - q.u[1] * t) ** 2 + (pz - q.u[2] * t) ** 2) - (q.ra + (q.rb - q.ra) * t);
      const h = mx(q.k - Math.abs(d - v), 0) / q.k;
      d = mn(d, v) - h * h * q.k * 0.25;
    }
    // (it runs down it: long low ridges)
    if (d < 0.1) d += 0.05 * (noise(x * 15 + y * 12, z * 2.3 + run * 1.7, 7) - 0.45) + 0.012 * (noise(x * 34 - y * 27, z * 5 + run * 2.6, 9) - 0.5);
    return mx(d, -z);
  };
}
/** (black, and wet: a light only where the light is hardest, and a cold one along the edge) */
const BLACK = [0, 1, 2, 3, 4, 5, 6, 7, 8];
export const LISTS = { rise: 16, walk: 12, hold: 12, fall: 9 } as const;
export type ListName = keyof typeof LISTS;
export function bodyPose(list: ListName, i: number): Pose {
  const n = LISTS[list];
  return list === 'walk' ? walking(i / n) : list === 'hold' ? holding(i / (n - 1)) : list === 'rise' ? rising(i / (n - 1)) : falling(i / (n - 1));
}
/** One picture of it, going the way `w` (eighths of a turn over the floor, 0 along x): and where its neck ends, the picture's dots from its foot. */
export function bodyShot(list: ListName, i: number, w: number, dens = 1): { s: Shot; neck: [number, number] } {
  const p = bodyPose(list, i), R = turnZ(w * 45 - 90), f = solid(p, i * 0.31);
  let r = 0.6;
  const c: P3 = [0, 0.2, 0.9];
  for (const [a, b, ra, rb] of p.limbs) for (const [q, s] of [[a, ra], [b, rb]] as const) r = mx(r, sq((q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2) + s + 0.05);
  const s = paint([{ f: quick(f, c, r, 44), R, k: 1, at: [0, 0, 0], r, c, row: ROW.marble, tell: undefined }], dens, { sub: 3, wet: true });
  for (let k = 0; k < s.n.length; k++) if (s.n[k]) s.n[k] = 1 + 9 * ROW.ink + BLACK[(s.n[k] - 1) % 9];
  const q = [0, 1, 2].map((a) => R[a] * p.neck[0] + R[3 + a] * p.neck[1] + R[6 + a] * p.neck[2]);
  return { s, neck: [Math.round((q[0] - q[1]) * 32 * dens), Math.round(((q[0] + q[1]) * 16 - q[2] * 39.2) * dens)] };
}
void INKED;
