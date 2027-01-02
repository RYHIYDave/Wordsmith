// WHAT HANGS LOOSE ON THE MAGE: her hair, the tip of her hat, her robe's tails and the tunic under them, the mantle, the ends of her sleeves. Points on threads, swung by a small sum over a whole move:
// gravity, the air she runs into, the wind a pose names, the power that lifts it (`More.rise`); held off her body and the floor. The same for all eight sides.
//   A move that goes round is swung round twice before it counts, so its last picture leads into its first; one that does not begins out of her guard.
import { add, along, cross, dot, len, lerp3, mul, norm, solve, sub } from '../skeleton';
import type { Rot, Skeleton, V3 } from '../skeleton';
import { MAGE_BUILD, STAND, poseAt, staffOf } from './mage_bones';
import type { MageMove, More } from './mage_bones';

/** One picture of her, ready for the painter: her joints, what the pose says besides, and where every loose thing is. */
export interface MageFrame { /** Where the light over her hand is (it trails the hand): from the hand. */ lit?: V3; t: number; s: Skeleton; more: More; loose: Loose; /** The staff's crystal in the last few pictures, newest first (what a streak is made of). */ was: V3[]; /** The air that goes past her (lengths a second). */ air: V3 }
export interface Loose {
  /** Each lock of hair, root to end. */
  hair: V3[][];
  /** The hat's bent upper part: three points, the last its tip. */
  hat: V3[];
  /** Rows of points, waist to hem, round her from her front over her left. */
  tails: V3[][];
  tunic: V3[][];
  mantle: V3[][];
  /** The hanging end of each sleeve. */
  sleeveL: V3;
  sleeveR: V3;
}

const D = Math.PI / 180;
/** THE LOCKS: where each begins on her head (degrees round from her face, over her left; height), how long, how broad; `front`: it falls before her shoulder. */
export const LOCKS: readonly { a: number; u: number; long: number; wide: number; deep: number; front?: boolean }[] = [
  { a: 97, u: 0, long: 21, wide: 2, deep: 1.4, front: true },
  { a: -102, u: 0, long: 23, wide: 2, deep: 1.4, front: true },
  { a: 104, u: -0.8, long: 34, wide: 3.6, deep: 2 },
  { a: -104, u: -0.8, long: 34, wide: 3.6, deep: 2 },
  { a: 130, u: -1.4, long: 41, wide: 4.4, deep: 2.3 },
  { a: -130, u: -1.4, long: 42, wide: 4.4, deep: 2.3 },
  { a: 156, u: -1.8, long: 47, wide: 4.8, deep: 2.5 },
  { a: -156, u: -1.8, long: 45, wide: 4.8, deep: 2.5 },
  { a: 180, u: -2, long: 50, wide: 5, deep: 2.6 },
];
const LINKS = 8;
const FAN = [0.2, 0.2, -1.05, 1.05, -0.6, 0.72, -0.1, 0.4, 0.1];

/** HER ROBE'S TAILS: four, open before her: [where round her hips, how long]; a tail ends where the next begins. */
export const TAILS: readonly (readonly (readonly [number, number])[])[] = [
  [[66, 15], [81, 21], [96, 26], [110, 20]],
  [[115, 21], [134, 28], [154, 35], [174, 24]],
  [[194, 22], [216, 31], [238, 26], [259, 21]],
  [[265, 20], [285, 27], [305, 21], [321, 14]],
];
const TAIL_COLS = TAILS.flat(), TAIL_ROWS = 8;
const TUNIC_N = 14, TUNIC_ROWS = 4, TUNIC_LONG = 9.5;
/** HER MANTLE: torn, short, open at her throat. */
export const MANTLE_COLS: readonly (readonly [number, number])[] = [[32, 9], [54, 14], [76, 11], [98, 16], [120, 12], [142, 18], [163, 13], [184, 19], [206, 13], [228, 17], [250, 12], [272, 15], [294, 11], [316, 13], [332, 8]];
const MANTLE_ROWS = 4;

/** The hat in her head's own space. */
export function hatFrame(s: Skeleton): { c: V3; r: Rot } {
  const f = s.face, tilt = 11 * D, cock = -5 * D;
  // (sat back on her head, and a little over her right eye)
  const up0 = norm(add(mul(f[2], Math.cos(tilt)), mul(f[0], -Math.sin(tilt)))), up = norm(add(mul(up0, Math.cos(cock)), mul(f[1], -Math.sin(cock))));
  const fwd = norm(sub(f[0], mul(up, dot(f[0], up)))), left = cross(up, fwd);
  return { c: add(s.head, add(mul(up, 3.1), mul(f[0], -0.6))), r: [fwd, left, up] };
}
/** Where the bent part of the hat is when nothing pulls at it. */
const HAT_REST: readonly V3[] = [[-2.4, -0.6, 19], [-7, -0.6, 23.2], [-13, 0.4, 21]];

interface Dot3 { p: V3; q: V3; pin: ((s: Skeleton) => V3) | null; /** Drawn toward a place on her: where, how strongly. */ to?: (s: Skeleton) => V3; k?: number; air: number; heavy: number; n: number; r: number; on: number; /** Streaming, it lifts (1) or sinks (-1) out of the others' way: the mane fans out like a torn banner. */ fan?: number; /** It stays under the brim of her hat. */ under?: boolean; /** Never further than this from its place (`to`). */ near?: number; /** It lies close: never further than this off what the hair lies on. */ close?: number }
interface Rod { a: number; b: number; l: number; stiff: number; /** 1: it pulls only (when longer); -1: it pushes only (when bent short). */ only?: 1 | -1 }
/** What nothing loose goes into: a round rod of her. */
interface Cap { a: (s: Skeleton) => V3; b: (s: Skeleton) => V3; r: number; r2: number; on: number }

const BODY = 1, LEGS = 2, HEAD = 4, ARMS = 8, STAFF_ = 16, OVER = 32;
const CAPS: readonly Cap[] = [
  { a: (s) => add(s.pelvis, along(s.hips, [0, 2.2, 0])), b: (s) => add(s.pelvis, along(s.hips, [0, -2.2, 0])), r: 4.7, r2: 4.7, on: BODY },
  { a: (s) => s.waist, b: (s) => add(s.ribs, along(s.chest, [0, 0, 4])), r: 3.8, r2: 5.2, on: BODY },
  { a: (s) => add(s.ribs, along(s.chest, [0, 1.8, 5])), b: (s) => add(s.ribs, along(s.chest, [0, -1.8, 5])), r: 5.2, r2: 5.2, on: BODY },
  { a: (s) => s.shoulderL, b: (s) => s.shoulderR, r: 3.1, r2: 3.1, on: BODY },
  // (her mantle, for the hair that lies on it)
  { a: (s) => add(s.neck, along(s.upper, [-1.6, 0, -1.5])), b: (s) => add(s.ribs, along(s.chest, [-1.6, 0, 1])), r: 6.6, r2: 6.4, on: OVER },
  { a: (s) => add(s.shoulderL, along(s.upper, [-1.2, -1, 0])), b: (s) => add(s.shoulderR, along(s.upper, [-1.2, 1, 0])), r: 4.9, r2: 4.9, on: OVER },
  { a: (s) => add(s.pelvis, along(s.hips, [-1, 1.6, 1])), b: (s) => add(s.pelvis, along(s.hips, [-1, -1.6, 1])), r: 6.8, r2: 6.8, on: OVER },
  { a: (s) => s.shoulderL, b: (s) => s.elbowL, r: 3.2, r2: 2.7, on: ARMS },
  { a: (s) => s.shoulderR, b: (s) => s.elbowR, r: 3.2, r2: 2.7, on: ARMS },
  { a: (s) => s.elbowL, b: (s) => s.handL, r: 3, r2: 2.4, on: ARMS },
  { a: (s) => s.elbowR, b: (s) => s.handR, r: 3, r2: 2.4, on: ARMS },
  { a: (s) => s.hipL, b: (s) => s.kneeL, r: 4.6, r2: 3.6, on: LEGS },
  { a: (s) => s.kneeL, b: (s) => s.ankleL, r: 3.7, r2: 2.8, on: LEGS },
  { a: (s) => s.hipR, b: (s) => s.kneeR, r: 4.6, r2: 3.6, on: LEGS },
  { a: (s) => s.kneeR, b: (s) => s.ankleR, r: 3.7, r2: 2.8, on: LEGS },
  { a: (s) => add(s.head, mul(s.face[0], -0.5)), b: (s) => add(s.head, mul(s.face[2], -1)), r: 5, r2: 4.8, on: HEAD },
  { a: (s) => staffOf(s).foot, b: (s) => staffOf(s).fork, r: 1.8, r2: 2, on: STAFF_ },
];

/** The loose things as points and rods, once. */
class Swing {
  readonly d: Dot3[] = [];
  readonly rods: Rod[] = [];
  readonly hair: number[][] = [];
  readonly hat: number[] = [];
  readonly tails: number[][] = [];
  readonly tunic: number[][] = [];
  readonly mantle: number[][] = [];
  readonly sleeves: number[] = [];
  constructor(s0: Skeleton) {
    const put = (o: Partial<Dot3> & { p: V3 }): number => this.d.push({ q: o.p, pin: null, air: 3, heavy: 1, n: this.d.length, r: 0.6, on: 0, ...o }) - 1;
    // ---- hair
    for (const L of LOCKS) {
      const a = L.a * D, dir: V3 = [Math.cos(a), Math.sin(a), 0], root = (s: Skeleton): V3 => add(s.head, along(s.face, [dir[0] * 4.6 - 0.4, dir[1] * 4.3, L.u + 0.6]));
      const ids: number[] = [], seg = L.long / (LINKS - 1), H = MAGE_BUILD.headR;
      for (let i = 0; i < LINKS; i++) {
        const k = i * seg, out = L.front ? 1.4 + 0.1 * k : 1.6 + 0.16 * k;
        const at = (s: Skeleton): V3 => add(s.head, along(s.face, [dir[0] * (4.6 + (i ? out : 0)) - 0.4 , dir[1] * (4.3 + (i ? out * 0.8 : 0)), L.u + 0.6 - k * (i ? 0.98 : 0)]));
        ids.push(put({ p: at(s0), pin: i === 0 ? root : null, to: i > 0 && i < 4 ? at : undefined, k: [0, 60, 26, 8][i] ?? 0, air: 3.4 + 0.25 * i, r: L.front ? 1 : 1.4, on: (L.front ? BODY : OVER) | HEAD | ARMS, under: i > 0, fan: FAN[LOCKS.indexOf(L)] * Math.min(1, i / 3) }));
        if (i) this.rods.push({ a: ids[i - 1], b: ids[i], l: seg, stiff: 1 });
        if (i > 1) this.rods.push({ a: ids[i - 2], b: ids[i], l: seg * 1.9, stiff: 0.3, only: -1 });
      }
      this.hair.push(ids);
      void H;
    }
    // (neighbours keep together: one mane)
    for (const [a, b] of [[2, 4], [4, 6], [6, 8], [8, 7], [7, 5], [5, 3]]) for (let i = 2; i < LINKS; i++) this.rods.push({ a: this.hair[a][i], b: this.hair[b][i], l: 3.2 + i * 0.85, stiff: 0.1, only: 1 });
    // ---- the hat's tip
    HAT_REST.forEach((v, i) => {
      const at = (s: Skeleton): V3 => { const h = hatFrame(s); return add(h.c, along(h.r, v)); };
      this.hat.push(put({ p: at(s0), pin: i === 0 ? at : null, to: at, k: [0, 900, 260][i], air: [0, 1.2, 2.2][i], heavy: 0.25 + 0.2 * i, r: 0.6, near: [0, 3, 9][i] }));
      if (i) this.rods.push({ a: this.hat[i - 1], b: this.hat[i], l: len(sub(HAT_REST[i], HAT_REST[i - 1])), stiff: 1 });
    });
    // ---- the robe's tails
    const waist = (deg: number, more: number, up: number) => (s: Skeleton): V3 => { const a = deg * D; return add(s.pelvis, along(s.hips, [Math.cos(a) * (4.4 + more), Math.sin(a) * (5.3 + more), 4 + up])); };
    const sheet = (cols: readonly (readonly [number, number])[], rows: number, more: number, up: number, open: (j: number) => boolean, air: number, on: number, flare: number, r: number): number[][] => {
      const R: number[][] = [];
      for (let i = 0; i < rows; i++) R.push(cols.map(([deg, long]) => {
        const pin = waist(deg, more, up), a = deg * D, l = (long * i) / (rows - 1);
        const at = (s: Skeleton): V3 => { const w = pin(s), o = along(s.hips, [Math.cos(a), Math.sin(a), 0]); return add(w, add(mul(o, l * flare), [0, 0, -l * Math.sqrt(1 - flare * flare)])); };
        const n = put({ p: at(s0), pin: i === 0 ? pin : null, to: i === 1 ? at : undefined, k: i === 1 ? 160 : 0, air: air * (0.75 + 0.5 * (i / rows)), r, on });
        return n;
      }));
      const P = (n: number): V3 => this.d[n].p;
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols.length; j++) {
        if (i) this.rods.push({ a: R[i - 1][j], b: R[i][j], l: cols[j][1] / (rows - 1), stiff: 1 });
        if (i > 1) this.rods.push({ a: R[i - 2][j], b: R[i][j], l: (cols[j][1] / (rows - 1)) * 1.92, stiff: 0.25, only: -1 });
        const k = (j + 1) % cols.length;
        if (open(j) || (k === 0 && cols.length < 3)) continue;
        if (i) {
          this.rods.push({ a: R[i][j], b: R[i][k], l: len(sub(P(R[i][j]), P(R[i][k]))), stiff: 0.7 });
          this.rods.push({ a: R[i - 1][j], b: R[i][k], l: len(sub(P(R[i - 1][j]), P(R[i][k]))), stiff: 0.25 }, { a: R[i][j], b: R[i - 1][k], l: len(sub(P(R[i][j]), P(R[i - 1][k]))), stiff: 0.25 });
        }
      }
      return R;
    };
    let n = 0;
    const ends = new Set(TAILS.map((t) => (n += t.length) - 1));
    this.tails = sheet(TAIL_COLS, TAIL_ROWS, 1.5, 0.4, (j) => ends.has(j), 3, BODY | LEGS | STAFF_, 0.36, 1.1);
    this.tunic = sheet(Array.from({ length: TUNIC_N }, (_, j) => [(j / TUNIC_N) * 360, TUNIC_LONG] as const), TUNIC_ROWS, 0.5, -0.6, () => false, 1.4, BODY | LEGS, 0.36, 0.5);
    // ---- the mantle: from her collar out over her shoulders and down
    for (let i = 0; i < MANTLE_ROWS; i++) this.mantle.push(MANTLE_COLS.map(([deg, long]) => {
      const a = deg * D, ell = (x: number, y: number): V3 => [Math.cos(a) * x, Math.sin(a) * y, 0];
      const at = (s: Skeleton): V3 => {
        if (i === 0) return add(s.neck, along(s.upper, add(ell(3, 3.4), [-0.6, 0, 1.2])));
        if (i === 1) return add(s.neck, along(s.upper, add(ell(4.9, MAGE_BUILD.shoulderHalf + 2.2), [-0.6, 0, -0.6 - 1.2 * Math.abs(Math.sin(a))])));
        const k = (i - 1) / (MANTLE_ROWS - 2);
        return add(s.neck, along(s.upper, add(ell(5.7 + k, MAGE_BUILD.shoulderHalf + 3 + 0.8 * k), [-0.6, 0, -1.8 - long * k])));
      };
      return put({ p: at(s0), pin: i === 0 ? at : null, to: i ? at : undefined, k: [0, 700, 70, 0][i] ?? 0, air: 1.3, heavy: 1.2, r: 0.8, on: BODY | ARMS, close: [0, 0, 0.1, 0.5][i] });
    }));
    for (let i = 1; i < MANTLE_ROWS; i++) for (let j = 0; j < MANTLE_COLS.length; j++) {
      const M = this.mantle, L = (a: number, b: number): number => len(sub(this.d[a].p, this.d[b].p));
      this.rods.push({ a: M[i - 1][j], b: M[i][j], l: L(M[i - 1][j], M[i][j]), stiff: 1 });
      if (j + 1 < MANTLE_COLS.length) this.rods.push({ a: M[i][j], b: M[i][j + 1], l: L(M[i][j], M[i][j + 1]), stiff: 0.6 });
    }
    // ---- the sleeves' ends
    for (const side of [1, -1] as const) {
      const at = (s: Skeleton): V3 => { const h = side > 0 ? s.handL : s.handR, e = side > 0 ? s.elbowL : s.elbowR; return lerp3(e, h, 0.64); };
      const a = put({ p: at(s0), pin: at }), b = put({ p: add(at(s0), [0, 0, -5.8]), air: 3, r: 0.4, on: BODY | LEGS });
      this.rods.push({ a, b, l: 5.8, stiff: 1 });
      this.sleeves.push(b);
    }
  }
  step(s: Skeleton, more: More, t: number, dt: number, pace: number, round: number): void {
    const w = (2 * Math.PI) / round;
    for (const o of this.d) {
      if (o.pin) { o.p = o.pin(s); o.q = o.p; continue; }
      const v = mul(sub(o.p, o.q), 1 / dt), gust = 1 + 0.4 * Math.sin(w * 2 * t - o.p[2] * 0.09 + o.p[1] * 0.12) + 0.25 * Math.sin(w * 3 * t + o.p[0] * 0.17);
      const calm = 1 - Math.min(1, more.rise) * 0.55;
      const air: V3 = [more.windX * gust - pace, more.windY * gust + 14 * Math.sin(w * 3 * t + o.p[2] * 0.12), more.windZ * gust];
      const lift = Math.min(2.4, more.rise) * 330;
      let a = add(mul(sub(air, v), o.air * calm), [0, 0, -300 * o.heavy + lift]);
      if (more.rise > 0.3) a = add(a, [60 * Math.sin(w * 4 * t + o.p[2] * 0.2), 60 * Math.cos(w * 4 * t + o.p[2] * 0.17), 0]);
      if (o.fan) a = add(a, [0, 0, o.fan * Math.min(2600, 0.95 * Math.hypot(air[0], air[1]))]);
      if (o.to && o.k) a = add(a, sub(mul(sub(o.to(s), o.p), o.k), mul(v, Math.sqrt(o.k) * 0.7)));
      const q = o.p, go = add(mul(sub(o.p, o.q), 0.996), mul(a, dt * dt)), far = len(go);
      o.p = add(o.p, far > 6 ? mul(go, 6 / far) : go);
      o.q = q;
    }
    const hat = hatFrame(s);
    const caps = CAPS.map((c) => ({ a: c.a(s), b: c.b(s), r: c.r, r2: c.r2, on: c.on }));
    for (let i = 0; i < 9; i++) {
      for (const r of this.rods) {
        const A = this.d[r.a], B = this.d[r.b], d = sub(B.p, A.p), l = len(d) || 1e-6, wa = A.pin ? 0 : 1, wb = B.pin ? 0 : 1;
        if (!(wa + wb) || (r.only === 1 && l < r.l) || (r.only === -1 && l > r.l)) continue;
        const m = mul(d, ((l - r.l) / l) * r.stiff / (wa + wb));
        if (wa) A.p = add(A.p, m);
        if (wb) B.p = sub(B.p, m);
      }
      if (i % 3 === 2) for (const o of this.d) {
        if (o.pin) continue;
        if (o.close !== undefined) {
          let near = 1e9, to: V3 = o.p;
          for (const c of caps) if (c.on === OVER) { const ab = sub(c.b, c.a), k = Math.max(0, Math.min(1, dot(sub(o.p, c.a), ab) / (dot(ab, ab) || 1))), n = add(c.a, mul(ab, k)), d = sub(o.p, n), l = len(d), R = c.r + (c.r2 - c.r) * k + o.close; if (l - R < near) { near = l - R; to = add(n, mul(d, R / (l || 1e-6))); } }
          if (near > 0) o.p = lerp3(o.p, to, 0.8);
        }
        for (const c of caps) {
          if (!(o.on & c.on)) continue;
          const ab = sub(c.b, c.a), k = Math.max(0, Math.min(1, dot(sub(o.p, c.a), ab) / (dot(ab, ab) || 1))), n = add(c.a, mul(ab, k)), d = sub(o.p, n), l = len(d), R = c.r + (c.r2 - c.r) * k + o.r;
          if (l < R) o.p = add(n, mul(d, R / (l || 1e-6)));
        }
        if (o.near && o.to) { const h = o.to(s), d = sub(o.p, h), l = len(d); if (l > o.near) o.p = add(h, mul(d, o.near / l)); }
        if (o.under) {
          // (the brim: broad as it is, a little lower toward its back; what is blown up against it slides out along it)
          const d = sub(o.p, hat.c), x = dot(d, hat.r[0]), y = dot(d, hat.r[1]), z = dot(d, hat.r[2]), far = Math.hypot(x, y), roof = (far < 16.5 ? -1.6 : -1.6 + (far - 16.5) * 2.2) - (x < 0 ? Math.min(2.6, -x * 0.22) : 0);
          if (z > roof && far < 24) o.p = add(o.p, mul(hat.r[2], roof - z));
        }
        if (o.p[2] < 0.9) o.p = [o.p[0], o.p[1], 0.9];
      }
    }
  }
  now(): Loose {
    const P = (i: number): V3 => this.d[i].p, all = (g: number[][]): V3[][] => g.map((r) => r.map(P));
    return { hair: all(this.hair), hat: this.hat.map(P), tails: all(this.tails), tunic: all(this.tunic), mantle: all(this.mantle), sleeveL: P(this.sleeves[0]), sleeveR: P(this.sleeves[1]) };
  }
}

/** A whole move as pictures, `fps` of them a second (one that goes round: its last leads into its first). `out of`: what she did before (her guard, if not said). */
export function filmOf(m: MageMove, fps = 30, before: MageMove = STAND): MageFrame[] {
  const HZ = 120, dt = 1 / HZ, skel = (mv: MageMove, t: number): [Skeleton, More] => { const { q, more } = poseAt(mv, t); return [solve(MAGE_BUILD, q), more]; };
  const first = m.loops ? m : before, sw = new Swing(skel(first, 0)[0]), out: MageFrame[] = [], was: V3[] = [];
  const pre = Math.max(2, Math.ceil(2.4 / first.long)) * Math.round(first.long * HZ);
  for (let i = 0; i < pre; i++) { const t = (i + 1) * dt, [s, more] = skel(first, t); sw.step(s, more, t, dt, first.pace ?? 0, first.long < 1 ? first.long * 2 : first.long); }
  const n = Math.round(m.long * fps), every = HZ / fps;
  // (A LIGHT IS NOT FASTENED TO HER HAND: it comes after it, half the way in a twentieth of a second, and the air she runs into holds it back a little)
  const LIT = 1 - Math.pow(0.5, dt / 0.05), back: V3 = [-(m.pace ?? 0) * 0.012, 0, 0];
  let lit: V3 = skel(m.loops ? m : before, 0)[0].handL;
  const trail = (h: V3): void => { lit = add(lit, mul(sub(h, lit), LIT)); };
  if (m.loops) for (let i = 0; i < Math.round(m.long * HZ); i++) trail(skel(m, (i + 1) * dt)[0].handL);
  let done = 0;
  for (let f = 0; f <= n - (m.loops ? 1 : 0); f++) {
    for (; done < Math.round(f * every); done++) { const t = (done + 1) * dt, [s, more] = skel(m, t); sw.step(s, more, t, dt, m.pace ?? 0, m.loops ? (m.long < 1 ? m.long * 2 : m.long) : 2.4); trail(s.handL); }
    const [s, more] = skel(m, f / fps);
    was.unshift(staffOf(s, more.slide).crystal);
    // (it stays over her palm: never lower than it, never farther off than a hand's breadth)
    const o = add(sub(lit, s.handL), back), far = Math.hypot(...o), near = mul(o, far > 4 ? 4 / far : 1);
    out.push({ lit: [near[0], near[1], Math.max(-0.8, near[2])], t: f / fps, s, more, loose: sw.now(), was: was.slice(0, 8), air: [more.windX - (m.pace ?? 0), more.windY, more.windZ] });
  }
  return out;
}
void norm;
