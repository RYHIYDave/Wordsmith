// THE AXE GRINDER IN MOTION (art/axe_grinder.ts is who he is): his rig, and every move he has, 30 pictures a second.
// A move is keys: at a moment, where some of him is (`Ch`); what a key leaves out goes on past it, so that hips, chest, hand and weapon each keep their own time. One curve through each number (along_keys.ts).
// Places: s forward, l to his left, u up, in dots before AG_SIZE. Every move begins and ends as the picture stands (`WORKING`).
import { along1 } from './along_keys';
import { WORKING, contactOf, gripOf, laid, sparkAt } from './axe_grinder';
import type { AgPose, Foot, Jet, Moved, Rot } from './axe_grinder';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180, X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const mixn = (a: number, b: number, k: number): number => a + (b - a) * k;
const ease = (k: number): number => { const c = clamp(k); return c * c * (3 - 2 * c); };
const axis = (v: V3, k: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
const spin = (r: Rot, p: V3): V3 => add(mul(r[0], p[0]), add(mul(r[1], p[1]), mul(r[2], p[2])));
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), norm(cross(to, [0.1, 0.9, 0.3])));
/** The least turn that takes `a` to `b`, `k` of it. */
const least = (a: V3, b: V3, k = 1): ((v: V3) => V3) => { const c = cross(a, b), s = len(c), g = (Math.atan2(s, dot(a, b)) / D) * k; return s < 1e-6 ? (v) => v : (v) => axis(v, mul(c, 1 / s), g); };

const B = WORKING, S0 = B.stone as NonNullable<AgPose['stone']>, AZ0 = Math.atan2(S0.ax[1], S0.ax[0]) / D;
/** A place on the stone told by the stone: along its axle, up, the way its rim goes at the top. */
const onStone = (c: V3, a: V3, t: V3): V3 => add(c, add(mul(a, t[0]), add(mul(Z, t[1]), mul(cross(a, Z), t[2]))));
const touch0 = ((): V3 => { const d = sub(contactOf(B), S0.c); return [dot(d, S0.ax), d[2], dot(d, cross(S0.ax, Z))]; })();
/** All there is to tell of him at a moment, and how it is in the picture. */
const BASE = {
  /** His hips' middle; how far all of his trunk leans forward from there, how far his back bends besides; the same to his left; how far hips and chest are turned (to his left). */
  p: B.pelvis as readonly number[], lean: [0], bend: [0], side: [0, 0], yaw: [0, 0],
  /** His neck forward; where he looks (to his left, down, tilted). */
  nod: [0], look: [B.look.yaw, B.look.pitch, B.look.roll],
  /** His feet: where, how high, the way they point, heel up (+) or toes up (-). */
  fl: [B.ankL[0], B.ankL[1], 0, B.toeL, 0], fr: [B.ankR[0], B.ankR[1], 0, B.toeR, 0],
  /** His shoulders: forward and up of their place. */
  sl: [0, 0], sr: [0, 0], el: B.elL as readonly number[], er: B.elR as readonly number[],
  /** The stone: its middle, the way its face looks, how far it leans, how far it is turned. */
  st: S0.c as readonly number[], az: [AZ0], tip: [0], roll: [0],
  /** The axe: on the stone (1) and where, or in his right fist: where that is, how far down the haft. */
  lay: [1], touch: touch0 as readonly number[], at: [B.axe.at], rh: add(B.axe.eye, mul(B.axe.way, -B.axe.hold)) as readonly number[], way: B.axe.way as readonly number[], out: B.axe.out as readonly number[], hold: [B.axe.hold],
  /** His left hand: on the stone's grip, on the haft (`hh` down it), by itself (where, which way, how far open). */
  lw: [1, 0, 0], hh: [84], lh: [34, 46, 48], lbar: [0.8, -0.55, -0.1], open: [0],
  /** His right one, when it has let go; the axe then. */
  rw: [0], rf: [20, -50, 50], rbar: [1, 0, 0], ropen: [0], ae: [0, 0, 0],
};
export type Ch = { [K in keyof typeof BASE]?: readonly number[] };
export type Key = Ch & { at: number };
type Full = { [K in keyof typeof BASE]: readonly number[] };
/** The keys at a moment. */
export function keyed(keys: readonly (readonly [number, Ch])[]): (f: number) => Full {
  const tracks = Object.keys(BASE).map((k) => {
    const ks = keys.filter(([, c]) => c[k as keyof Ch] !== undefined), at = ks.map(([t]) => t), v = ks.map(([, c]) => c[k as keyof Ch] as readonly number[]);
    return [k, at, v] as const;
  });
  return (f) => Object.fromEntries(tracks.map(([k, at, v]) => [k, at.length ? (BASE[k as keyof Ch] as readonly number[]).map((_, i) => along1(at, v.map((x) => x[i]), f)) : BASE[k as keyof Ch]])) as unknown as Full;
}

const J0: readonly V3[] = [B.pelvis, B.waist, B.ribs, B.chest, B.yoke, B.neck, B.head];
const LEG0 = { L: [B.hipL, B.kneeL, B.ankL], R: [B.hipR, B.kneeR, B.ankR] } as const;
/** His trunk's share of bend and turn at each place of his spine. */
const SHARE = [0, 0.35, 0.7, 1, 1, 1], TWIST = [0, 0.25, 0.65, 1, 1, 1];
const rotOf = (yaw: number, pitch: number, side: number): Rot => {
  const cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), cs = Math.cos(side * D), ss = Math.sin(side * D), x: V3 = [cp, 0, -sp], z: V3 = [sp, 0, cp];
  return [x, add(mul(Y, cs), mul(z, -ss)), add(mul(z, cs), mul(Y, ss))].map((v) => axis(v as V3, Z, yaw)) as unknown as Rot;
};
export interface More { sparks?: number; t?: number; jet?: Jet; spin?: number; hem?: V3; beard?: V3; hang?: V3; flat?: boolean; gone?: boolean }

/** HIM, from what a moment tells. */
export function posed(c: Full, more: More = {}): AgPose {
  const p = c.p as unknown as V3, rot = SHARE.map((k, i) => rotOf(mixn(c.yaw[0], c.yaw[1], TWIST[i]), c.lean[0] + c.bend[0] * k, c.side[0] + c.side[1] * k));
  const J: V3[] = [p];
  for (let i = 0; i < 5; i++) { const d = sub(J0[i + 1], J0[i]); J.push(add(J[i], lerp3(spin(rot[i], d), spin(rot[i + 1], d), 0.5))); }
  const neck = rotOf(mixn(c.yaw[0], c.yaw[1], 1) * 0.6, (c.lean[0] + c.bend[0]) * 0.8 + c.nod[0], (c.side[0] + c.side[1]) * 0.7), head = add(J[5], spin(neck, sub(B.head, B.neck)));
  const at = (q: V3, i: number): V3 => add(J[i], spin(rot[i], sub(q, J0[i])));
  const shL = add(at(B.shL, 3), spin(rot[3], [c.sl[0], 0, c.sl[1]])), shR = add(at(B.shR, 3), spin(rot[3], [c.sr[0], 0, c.sr[1]]));
  // --- his legs ---
  const leg = (S: 'L' | 'R'): { hip: V3; kn: V3; an: V3; ft: Foot; pull: number } => {
    const [h0, k0, a0] = LEG0[S], [x, y, z, yaw, pit] = S === 'L' ? c.fl : c.fr, hip = at(h0, 0), yaw0 = S === 'L' ? B.toeL : B.toeR;
    const F = axis(X, Z, yaw), dp = pit > 0 ? 10 : -7, f = add(mul(F, Math.cos(pit * D)), mul(Z, -Math.sin(pit * D))), u = add(mul(Z, Math.cos(pit * D)), mul(F, Math.sin(pit * D)));
    const o = sub(add([x, y, z], mul(F, dp)), mul(f, dp)), an = add(o, mul(u, 4)), a1 = len(sub(k0, h0)), a2 = len(sub(a0, k0)), line = sub(an, hip), far = len(line), d = Math.min(far, a1 + a2 - 0.05), w = mul(line, 1 / far);
    const w0 = norm(sub(a0, h0)), pole0 = sq(sub(k0, h0), w0), go = least(w0, w), pole = sq(go(axis(pole0, Z, yaw - yaw0)), w), n = (a1 * a1 - a2 * a2 + d * d) / (2 * d);
    return { hip, kn: add(hip, add(mul(w, n), mul(pole, Math.sqrt(Math.max(0, a1 * a1 - n * n))))), an, ft: { o, f, z: u, k: norm(go(F)) }, pull: far - (a1 + a2) };
  };
  const L = leg('L'), R = leg('R');
  const th0 = norm(add(sub(B.kneeL, B.hipL), sub(B.kneeR, B.hipR))), th1 = norm(add(sub(L.kn, L.hip), sub(R.kn, R.hip)), th0), go = least(th0, th1, 0.8), skirt = [X, Y, Z].map((v) => go(axis(v, Z, c.yaw[0]))) as unknown as Rot;
  // --- the stone, the axe, his hands ---
  const a = axis(axis(X, Y, -c.tip[0]), Z, c.az[0]), st = c.st as unknown as V3, stone = { c: st, ax: Math.abs(c.tip[0]) < 1e-6 ? ([Math.cos(c.az[0] * D), Math.sin(c.az[0] * D), 0] as V3) : a, r: S0.r, half: S0.half, roll: c.roll[0], spin: more.spin ?? 1 };
  const way = norm(c.way as unknown as V3), out = sq(c.out as unknown as V3, way), rh = c.rh as unknown as V3;
  const on = laid(onStone(st, stone.ax, c.touch as unknown as V3), way, out, c.at[0]), eye = lerp3(lerp3(add(rh, mul(way, c.hold[0])), on.eye, c.lay[0]), c.ae as unknown as V3, c.rw[0]);
  const held = add(eye, mul(way, -c.hold[0])), [g, h, o] = c.lw, sum = g + h + o, left = { p: mul(add(mul(gripOf(stone), g), add(mul(add(eye, mul(way, -c.hh[0])), h), mul(c.lh as unknown as V3, o))), 1 / sum), bar: norm(add(mul(cross(stone.ax, Z), g), add(mul(way, h), mul(norm(c.lbar as unknown as V3), o)))), open: c.open[0] };
  const k = c.rw[0], right = k > 0 ? { p: lerp3(held, c.rf as unknown as V3, k), bar: norm(lerp3(way, norm(c.rbar as unknown as V3), k)), open: c.ropen[0] } : null;
  const moved: Moved = { rot, skirt, hem: more.hem ?? [0, 0, 0], beard: more.beard ?? [0, 0, 0], hang: more.hang ?? [0, 0, 0], L: L.ft, R: R.ft, left, right, flat: more.flat ?? false };
  return {
    moved, pelvis: p, waist: J[1], ribs: J[2], chest: J[3], yoke: J[4], neck: J[5], head, turn: 0, look: { yaw: c.look[0], pitch: c.look[1], roll: c.look[2] },
    hipL: L.hip, kneeL: L.kn, ankL: L.an, hipR: R.hip, kneeR: R.kn, ankR: R.an, toeL: c.fl[3], toeR: c.fr[3], shL, shR, elL: axis(c.el as unknown as V3, Z, c.yaw[1]), elR: axis(c.er as unknown as V3, Z, c.yaw[1]), arm: B.arm,
    stone: more.gone ? null : stone, axe: { eye, way, out, foot: B.axe.foot, hold: c.hold[0], at: c.at[0] }, sparks: more.sparks ?? 0, t: more.t ?? 0, jet: more.jet,
  };
}

/** WHAT IS WRONG WITH A MOMENT, by numbers: an arm or a leg too short for where hand or foot is, a place where one thing stands in another. */
export function faults(q: AgPose): string[] {
  const bad: string[] = [], arm = q.arm[0] + q.arm[1], mv = q.moved as Moved, ha = mv.right?.p ?? add(q.axe.eye, mul(q.axe.way, -q.axe.hold)), say = (s: string, v: number): void => { bad.push(`${s} ${v.toFixed(1)}`); };
  const far = (s: string, v: number): void => { if (v > arm) say(s, v - arm); };
  far('left arm short', len(sub(mv.left.p, q.shL))); far('right arm short', len(sub(ha, q.shR)));
  for (const S of ['L', 'R'] as const) { const [h, k, a] = S === 'L' ? [q.hipL, q.kneeL, q.ankL] : [q.hipR, q.kneeR, q.ankR], [h0, k0, a0] = LEG0[S], over = len(sub(k, h)) + len(sub(a, k)) - len(sub(k0, h0)) - len(sub(a0, k0)); if (over > 0.3) say(`${S} leg short`, over); }
  const seg = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), k = clamp(dot(sub(p, a), ab) / Math.max(1e-6, dot(ab, ab))); return len(sub(p, lerp3(a, b, k))); };
  const haft = Array.from({ length: 31 }, (_, i) => add(q.axe.eye, mul(q.axe.way, mixn(-q.axe.foot, 14, i / 30)))), blade = [-20, -10, 0, 9, 16].flatMap((y) => [10, 22].map((x) => add(q.axe.eye, add(mul(q.axe.out, x), mul(q.axe.way, y)))));
  const body: [string, V3, V3, number][] = [['head', q.head, q.head, 14], ['chest', q.ribs, q.yoke, 18], ['belly', q.pelvis, q.ribs, 16], ['left thigh', q.hipL, q.kneeL, 11.5], ['right thigh', q.hipR, q.kneeR, 11.5], ['left shin', q.kneeL, q.ankL, 9], ['right shin', q.kneeR, q.ankR, 9]];
  for (const [n, a, b, r] of body) { const d = Math.min(...haft.map((p) => seg(p, a, b))), e = Math.min(...blade.map((p) => seg(p, a, b))); if (d < r) say(`haft in ${n}`, r - d); if (e < r) say(`blade in ${n}`, r - e); }
  if (q.stone) {
    const s = q.stone, inside = (p: V3): number => { const d = sub(p, s.c), h = Math.abs(dot(d, s.ax)); return Math.min(s.half - h, s.r - len(sub(d, mul(s.ax, dot(d, s.ax))))); };
    for (const [n, P] of [['haft', haft], ['blade', blade]] as const) { const d = Math.max(...P.map(inside)); if (d > 1.5) say(`${n} in the stone`, d); }
    for (const [n, a, b, r] of body) { const d = Math.max(...[0, 0.25, 0.5, 0.75, 1].map((k) => { const c0 = lerp3(a, b, k), to = sub(s.c, c0), h = dot(to, s.ax), e = sub(to, mul(s.ax, h)), q1 = add(c0, add(mul(s.ax, Math.sign(h) * Math.min(r, Math.abs(h))), mul(norm(e), Math.min(len(e), Math.sqrt(Math.max(0, r * r - Math.min(r, Math.abs(h)) ** 2)))))); return inside(q1); })); if (d > 1) say(`stone in ${n}`, d); }
    if (s.c[2] - s.r * Math.sqrt(Math.max(0, 1 - s.ax[2] ** 2)) < -0.6) say('stone under the floor', -(s.c[2] - s.r));
  }
  return bad;
}
export { BASE, ease };

// ================================================================================================ HIS MOVES
/** A move: how many pictures (30 a second), him at each, whether it comes round, the stone while it is away from him. */
export interface AgMove { frames: number; loop?: boolean; pose: (f: number) => AgPose; loose?: (f: number) => NonNullable<AgPose['stone']> | null; /** the picture the blow lands on */ hit?: number }
/** What he grinds with at a move's two ends: the fan of the picture runs out at the beginning and comes again at the end. */
const endsOf = (f: number, n: number): Pick<More, 'sparks' | 't' | 'jet' | 'spin'> => (f < 14 ? { sparks: 1, t: f, jet: { kind: 'work', press: (b) => (b <= 0.01 ? 1 : 0), round: 0, from: sparkAt(B) } } : f > n - 12 ? { sparks: 1, t: f - n, jet: { kind: 'work', press: (b) => (b > -10 ? 1 : 0), round: 0, from: sparkAt(B) } } : { sparks: 0 });
/** What comes after him by itself: the hem, the beard's ends, the old axe heads: each a weight on a spring, thrown by how its root moves. */
function trailing(n: number, root: (f: number) => { hips: V3; chin: V3; back: V3 }, loop: boolean): (f: number) => Pick<More, 'hem' | 'beard' | 'hang'> {
  const sim = (pick: (r: { hips: V3; chin: V3; back: V3 }) => V3, k: number, c: number, most: number): V3[] => {
    const P = Array.from({ length: n + 1 }, (_, i) => pick(root(loop ? i % n : i))), got: V3[] = [];
    let x: V3 = [0, 0, 0], v: V3 = [0, 0, 0];
    for (let i = 0; i < (loop ? n * 3 : n + 1); i++) {
      const j = i % n, a = loop ? add(sub(P[(j + 1) % n], mul(P[j], 2)), P[(j - 1 + n) % n]) : add(sub(P[Math.min(n, i + 1)], mul(P[i], 2)), P[Math.max(0, i - 1)]);
      if (!loop) got[i] = x;
      const A = mul(a, Math.min(1, 7 / Math.max(1e-6, len(a))));
      v = add(mul(v, c), sub(mul(x, -k), A)); x = add(x, v);
      const l = len(x); if (l > most) { x = mul(x, most / l); v = mul(v, 0.5); }
      if (loop) got[j] = x;
    }
    return got;
  };
  const hem = sim((r) => r.hips, 0.055, 0.82, 9), beard = sim((r) => r.chin, 0.09, 0.8, 7), hang = sim((r) => r.back, 0.07, 0.86, 8);
  return (f) => { const i = Math.floor(f), k = f - i, j = loop ? (i + 1) % n : Math.min(n, i + 1), m = (a: V3[]): V3 => { const b = lerp3(a[loop ? i % n : i], a[j], k); return loop ? b : mul(b, ease((n - f) / 10)); }; return { hem: m(hem), beard: m(beard), hang: m(hang) }; };
}
/** A move out of its keys: `more` for what else a moment has. */
function move(frames: number, told: (f: number) => Full, more: (f: number) => More, extra: Partial<AgMove> = {}): AgMove {
  const root = (f: number): { hips: V3; chin: V3; back: V3 } => { const q = posed(told(f)); return { hips: q.pelvis, chin: q.head, back: q.chest }; };
  let after: ReturnType<typeof trailing> | null = null;
  return { frames, pose: (f) => { after ??= trailing(frames, root, extra.loop ?? false); return posed(told(f), { ...after(f), ...more(f) }); }, ...extra };
}
const round = (f: number, n: number, lag = 0, times = 1): number => Math.sin(((f * times) / n + lag) * 2 * Math.PI);

// ---- STANDING: he grinds. A long draw of the blade along the rim, pressed, and back, light; the stone goes round under it; he breathes ----
const STAND = 72;
/** How hard he presses at a moment of it. */
const pressed = (f: number): number => { const k = (((f % STAND) + STAND) % STAND) / STAND; return k < 0.52 ? 1 : mixn(1, 0.28, ease((k - 0.52) / 0.08)) + 0.72 * ease((k - 0.93) / 0.06); };
const standing = (f: number): Full => {
  const k = f / STAND, go = k < 0.56 ? ease(k / 0.56) : 1 - ease((k - 0.56) / 0.44), a = round(f, STAND), breath = round(f, STAND, 0, 1);
  const c: Full = { ...BASE };
  return { ...c, p: [-5 + 1.6 * go, 1.2 * go, 50 - 1.1 * go], lean: [2.2 * go], bend: [2.4 * go], side: [0, 1.2 * go], yaw: [1.5 * go, 4.5 * go], nod: [0.8 * a], look: [16 + 2 * go, 22 + 3 * go, 0.8 * a], sl: [0.8 * go, 0.9 * breath], sr: [2.2 * go, 0.9 * breath],
    at: [B.axe.at + 0.62 * go], st: [S0.c[0] + 0.8 * go, S0.c[1], S0.c[2] - 1.2 * go], roll: [-2 * Math.PI * k], hh: [84] };
};
// ---- WALKING: heavy and even, the blade lying on the stone. The hips go over the foot that stands; the stone comes after, on its long arm ----
const WALK = 36;
/** How far he comes a picture of it, in his own dots. */
export const WALK_STEP = 2.05;
const walking = (f: number): Full => {
  const stand = 0.6, reach = (WALK_STEP * WALK * stand) / 2;
  const foot = (k0: number, l: number, yaw: number): number[] => {
    const k = ((k0 % 1) + 1) % 1;
    if (k < stand) { const u = k / stand; return [reach - 2 * reach * u, l, 0, yaw, u < 0.14 ? -13 * (1 - u / 0.14) : u > 0.62 ? 30 * ease((u - 0.62) / 0.38) : 0]; }
    const u = (k - stand) / (1 - stand), h = Math.sin(Math.PI * u ** 0.85);
    return [mixn(-reach, reach, ease(u) * 0.75 + u * 0.25), l, 5.5 * h, yaw, mixn(30, -13, ease(u * 1.15))];
  };
  const k = f / WALK, s = (lag: number): number => Math.sin((k + lag) * 2 * Math.PI), c2 = (lag: number): number => Math.cos((k + lag) * 4 * Math.PI);
  // (his left foot comes down at k = 0, his right one at a half; at a quarter of the way he stands over his left)
  const up = -1.5 * c2(-0.045), sway = 3.2 * s(-0.03), load = -1.9 * c2(-0.13);
  return { ...BASE, p: [-3, sway, 46.5 + up], lean: [5], bend: [3], side: [-1.5 * s(-0.02), 2.6 * s(-0.06)], yaw: [-6 * Math.cos(k * 2 * Math.PI), 4 * Math.cos((k - 0.05) * 2 * Math.PI)], nod: [-3], look: [6, 14, 0],
    fl: foot(k, 18, 10), fr: foot(k + 0.5, -19, -9), sl: [0, 1.2 * c2(-0.16)], sr: [0, 0.8 * c2(-0.14)],
    st: [S0.c[0] + 2 - 3.4 * Math.cos((k - 0.1) * 2 * Math.PI), S0.c[1] - 4 + 2.2 * s(-0.14), S0.c[2] - 1 + load], roll: [0], at: [B.axe.at] };
};

// ---- HEW: the stone goes down on its rim beside his left foot and stands there by itself; both hands take the haft; straight up over his head, a beat, and down in two pictures. It stays in the floor; he heaves
// it out, goes back, takes up his stone ----
const DOWN = [7, 74, 30], HEW = 104;
const hewing = keyed([
  [0, BASE],
  // (the axe comes off the rim, he goes down to his left with the stone)
  [3, { p: [-5, 2, 48.5], lay: [0.25], way: [0.05, 0.8, 0.55], out: [0.1, 0.35, -0.9], rh: [34, -13, 54] }],
  [6, { p: [-4, 6, 45], lay: [0], way: [0.42, 0.52, 0.66], out: [0.55, 0.25, -0.75], rh: [32, -20, 60], look: [34, 32, 2], side: [6, 9], lean: [10], bend: [8], yaw: [6, 12], az: [AZ0], st: [6, 82, 40] }],
  [11, { p: [-3, 9, 41.5], st: DOWN as readonly number[], lean: [15], bend: [11], side: [9, 13], yaw: [8, 16], look: [42, 40, 3], sl: [2, -4], lw: [1, 0, 0], open: [0], roll: [0], way: [0.6, 0.42, 0.66], rh: [31, -24, 62] }],
  [14, { p: [-3, 8.5, 42], hold: [104], lw: [1, 0, 0], roll: [0.07], open: [0.1], look: [38, 36, 3] }],
  // (lets it go, and gets up; left hand to the haft; his weight to the back)
  [17, { st: DOWN as readonly number[], roll: [-0.05], lw: [0.2, 0.15, 0.65], lh: [22, 42, 46], open: [0.8] }],
  [20, { p: [-7, 3, 46.5], lean: [5], bend: [4], side: [3, 3], yaw: [-2, -2], look: [8, 16, 0], sl: [0, 0], lw: [0, 1, 0], hold: [108], hh: [90], open: [0], roll: [0.03], rh: [29, -11, 64], way: [0.84, 0.16, 0.52], out: [0.45, 0, -0.9] }],
  [23, { p: [-10, 1, 47.5], roll: [0], lean: [-1], rh: [26, -7, 74], way: [0.8, 0.08, 0.6], out: [0.5, 0, -0.85], yaw: [-5, -6], look: [2, 12, 0], fr: [0, -25, 0, -6, 0] }],
  // (up, in front of him and over; hips go back, chest opens, both arms long)
  [29, { p: [-14, 1, 49], lean: [-6], bend: [-5], rh: [13, -4, 125], way: [0.34, 0.02, 0.94], out: [0.95, 0, -0.3], sl: [1, 9], sr: [1, 8], look: [0, 6, 0], hh: [92], nod: [6], fr: [-3, -24, 0, -8, 0], el: [0.2, 0.7, 0.1], er: [0.2, -0.8, 0.1] }],
  [33, { p: [-16, 1, 48.6], lean: [-9], bend: [-9], side: [0, 0], yaw: [-7, -9], rh: [0, -3, 147], way: [-0.08, 0, 1], out: [1, 0, 0.1], sl: [0, 14], sr: [0, 12], look: [0, 8, 0], nod: [12] }],
  // (the beat: he strains, and his hips and his right foot are on their way already)
  [37, { p: [-13, 0, 48.4], lean: [-10], bend: [-13], yaw: [-4, -9], rh: [-3, -3, 148], way: [-0.17, 0, 0.98], out: [1, 0, 0.17], hh: [89], sl: [1, 15], sr: [0, 14], fr: [4, -24, 6, -7, 14], hold: [103], fl: [-9, 20, 0, 20, 0], look: [0, 12, 0], nod: [12] }],
  [38, { p: [-1, 0, 46.5], lean: [6], bend: [2], yaw: [5, 0], rh: [41, -4, 137], hold: [113], hh: [100], way: [0.72, 0.02, 0.69], out: [0.69, 0, -0.72], fr: [18, -23, 5, -6, -8], fl: [-9, 20, 0, 20, 10], look: [0, 16, 0], nod: [8], sl: [6, 4], sr: [6, 2] }],
  [39, { p: [7, -1, 40], lean: [17], bend: [13], yaw: [7, 6], rh: [45, -7, 55], way: [0.945, 0.04, -0.32], out: [-0.32, 0, -0.95], fr: [22, -23, 0, -6, 0], fl: [-9, 20, 0, 20, 20], look: [0, 28, 0], nod: [0], sl: [7, -3], sr: [7, -4], hold: [115], hh: [94], el: [0.1, 0.9, 0.3], er: [-0.1, -0.9, 0.3] }],
  // (his weight sinks onto it)
  [43, { p: [10, -1, 36.8], lean: [21], bend: [16], rh: [47, -8, 48], way: [0.955, 0.04, -0.255], out: [-0.255, 0, -0.97], look: [0, 30, 0], sl: [7, -4], sr: [7, -5], fl: [-9, 20, 0, 20, 24] }],
  [49, { p: [10.2, -1, 37.6], lean: [20.5], bend: [14], sl: [7, -1], sr: [7, -2], look: [0, 25, 1.5] }],
  [55, { sl: [7, -4], sr: [7, -5], p: [9, -1, 37.4], lean: [20], bend: [15.5], rh: [47, -8, 49], way: [0.955, 0.04, -0.26], look: [0, 26, 0] }],
  // (a wrench that does not do it, then the heave, out of his legs)
  [58, { p: [7, -1, 39.4], lean: [15], bend: [13], rh: [45, -8, 55], way: [0.945, 0.04, -0.32], out: [-0.32, 0, -0.95], look: [0, 30, 1] }],
  [61, { p: [9, -1, 37.4], lean: [20], bend: [16], rh: [47, -8, 49], way: [0.955, 0.04, -0.26], out: [-0.26, 0, -0.97], look: [0, 30, 0] }],
  [67, { p: [3, 0, 44.5], lean: [10], bend: [9], rh: [46, -11, 64], way: [0.94, 0.06, 0.02], out: [0.02, 0, -1], look: [0, 22, 0], sl: [2, 0], sr: [2, 0], fl: [-9, 20, 0, 20, 8], fr: [22, -23, 0, -6, 0], nod: [0], hold: [115], hh: [94] }],
  [72, { p: [-1, 2, 47], lean: [7], bend: [5], yaw: [2, 2], side: [0, 0], rh: [36, -15, 66], way: [0.84, 0.18, 0.44], out: [0.44, 0.05, -0.9], look: [10, 18, 0], fl: [-9, 20, 0, 20, 0], fr: [18, -24, 4.5, -6, 6], lw: [0, 1, 0], hold: [108], hh: [90], open: [0] }],
  [77, { p: [-4, 5, 46.5], fr: [2, -25, 3, -6, -6], lw: [0.3, 0.1, 0.7], lh: [22, 44, 46], lean: [9], bend: [7], side: [5, 7], yaw: [5, 9], look: [32, 30, 2], open: [0.9], way: [0.6, 0.42, 0.66], out: [0.55, 0.2, -0.8], rh: [31, -23, 62] }],
  [80, { hold: [104], hh: [84], fr: [0, -25, 0, -6, 0] }],
  // (down to it, his hand round the grip; up with it, out of his back)
  [83, { p: [-3, 9, 42], lean: [15], bend: [11], side: [9, 13], yaw: [8, 16], look: [42, 38, 3], sl: [2, -4], lw: [1, 0, 0], open: [0], el: B.elL as readonly number[], er: B.elR as readonly number[], st: DOWN as readonly number[] }],
  [86, { p: [-4, 8, 43], st: DOWN as readonly number[], way: [0.5, 0.5, 0.68], out: [0.5, 0.2, -0.8], rh: [32, -20, 62] }],
  [94, { p: [-8, 0, 49.4], lean: [-2], bend: [-1], side: [-3, -3], yaw: [0, 2], look: [24, 26, 1], sl: [0, 2], st: [3, 85, 47.5], lay: [0], way: [0.1, 0.78, 0.55], out: [0, 0.35, -0.92], rh: [34, -13, 58] }],
  [98, { lay: [0.3], st: [2, 84, 43] }],
  [HEW, BASE],
]);
// ---- ROLL: back with the stone, his whole weight with it; bowled from low beside his hip with a back-spin on it, so that it runs out over the yard, slows, swings round on its rim and comes home by another way.
// While it is away his left hand waits, open and low. He stops it with his arm and leans against it until it stands ----
const OFF = 32, CAUGHT = 110, ROLL = 150, FAR = 250, TURNS = 3;
/** How fast it spins at a moment (a share), and how far it has turned. */
const spun = (f: number): number => ease((f - 22) / 9) * (1 - ease((f - CAUGHT - 2) / 12));
const SPUN = Array.from({ length: ROLL + 1 }, (_, i) => i).reduce<number[]>((a, i) => [...a, (a[i - 1] ?? 0) + (i ? spun(i) : 0)], []);
const turned = (f: number): number => { const i = Math.floor(f); return (-2 * Math.PI * TURNS * mixn(SPUN[i], SPUN[Math.min(ROLL, i + 1)], f - i)) / SPUN[ROLL]; };
/** Where the stone is on its way: fast out, slower and slower; a moment at the far end; then home at an even pace. */
const wayOut = (f: number): V3 => {
  const A: V3 = [50, 60, 30], t = f - OFF, out = 34, k = t <= out ? 1 - (1 - t / out) ** 1.9 : 0;
  if (t <= out) return [A[0] + FAR * k, A[1] + 34 * Math.sin(Math.PI * k), 30];
  const u = (t - out) / (CAUGHT - OFF - out), g = u < 0.3 ? u * u / 0.51 : (u - 0.15) / 0.85, x = A[0] + FAR - (FAR - 18) * g;
  return [x, A[1] - 2 - 32 * Math.sin(Math.PI * ((x - 68) / (FAR - 18))), 30];
};
const AWAY = Array.from({ length: CAUGHT - OFF + 1 }, (_, i) => {
  // (the way its rim looks: along its path, and round on the spot at the far end; its lean into the curve)
  const head = (f: number): number => { const a = wayOut(clamp(f - 0.5, OFF, CAUGHT)), b = wayOut(clamp(f + 0.5, OFF, CAUGHT)), d = sub(b, a); return d[0] >= 0 ? Math.atan2(d[1], d[0]) / D : Math.atan2(-d[1], -d[0]) / D; };
  let az = 0, n = 0; for (let j = -7; j <= 7; j++) { const w = 8 - Math.abs(j); az += head(clamp(OFF + i + j, OFF + 1, CAUGHT - 1)) * w; n += w; }
  return az / n;
});
const flying = (f: number): { st: V3; az: number; tip: number } => { const i = clamp(f - OFF, 0, CAUGHT - OFF - 1e-6), j = Math.floor(i), az = mixn(AWAY[j], AWAY[j + 1], i - j) * ease(i / 5) * ease((CAUGHT - OFF - i) / 8), turning = mixn(AWAY[Math.min(j + 3, AWAY.length - 1)], AWAY[Math.max(0, j - 3)], 0) - AWAY[Math.max(0, j - 3)], tip = clamp(-turning * 0.9, -9, 9), p = wayOut(f); return { st: [p[0], p[1], S0.r * Math.cos(tip * D) + S0.half * Math.abs(Math.sin(tip * D))], az: 91 + az, tip }; };
const WAITS: Ch = { p: [2, 1, 46.4], lean: [7], bend: [6], side: [0, 1], yaw: [2, 5], nod: [-2], sl: [2, 0], sr: [0, -1], fl: [-10, 21, 0, 22, 0], fr: [18, -23, 0, -8, 0], lw: [0, 0, 1], lh: [60, 46, 60], lbar: [0.75, -0.6, 0.2], open: [1], rh: [10, -50, 40], way: [0.95, -0.14, -0.04], out: [0, 0.05, -1], hold: [62] };
const rolling0 = keyed([
  [0, { ...BASE, el: B.elL as readonly number[] }],
  // (the axe off the stone and over to his right side, his fist sliding up to where it hangs level)
  [3, { lay: [0.2], way: [0.1, 0.8, 0.55], out: [0.1, 0.3, -0.92], rh: [35, -14, 55] }],
  [7, { p: [-6, 1, 48], lay: [0], way: [0.62, 0.5, 0.45], out: [0.35, 0.1, -0.9], rh: [36, -28, 60], hold: [98], st: [4, 78, 43], az: [68], lean: [5], bend: [5], yaw: [4, 6], side: [0, 1], look: [6, 16, 0] }],
  [7.5, { er: B.elR as readonly number[] }],
  [12, { way: [0.9, 0.05, 0.05], out: [0.05, 0.05, -1], rh: [22, -48, 52], hold: [66], er: [-0.4, -0.5, -0.8] }],
  // (back: hips, chest, arm, stone; his weight on his left foot)
  [15, { p: [-11, 5, 46], lean: [4], bend: [4], side: [2, 2], yaw: [14, 22], st: [-28, 66, 50], az: [88], look: [-4, 14, 0], fr: [0, -25, 0, -6, 0], sl: [0, 0] }],
  [18, { rh: [17, -50, 50], way: [0.94, -0.16, -0.06], out: [0, 0, -1], hold: [62] }],
  [21, { p: [-15, 7, 43.5], lean: [8], bend: [5], side: [2, 2], yaw: [22, 36], st: [-60, 64, 69], az: [91], look: [-8, 14, 0], sl: [-5, 2], nod: [-4], fr: [3, -25, 0, -6, 0] }],
  [26, { p: [-15, 7, 42.5], lean: [9], bend: [5], yaw: [23, 41], st: [-69, 63, 80], az: [91], look: [-10, 14, 0], sl: [-6, 3], fr: [6, -24.5, 2, -7, 4], fl: [-9, 20, 0, 20, 0] }],
  [28, { p: [-7, 5, 41.5], yaw: [12, 32], lean: [14], bend: [7], st: [-60, 63, 70], fr: [20, -24, 4, -8, -8] }],
  [29, { st: [-40, 62, 52], yaw: [6, 22] }],
  [30, { p: [4, 3, 42], yaw: [-1, 9], lean: [12], bend: [6], st: [-10, 61, 35], fr: [28, -23, 0, -8, 0], sl: [0, -3], side: [2, 6], look: [0, 18, 0], nod: [-4] }],
  [31, { st: [22, 60, 30] }],
  [OFF, { p: [13, 2, 40.5], yaw: [-9, -14], lean: [14], bend: [7], side: [3, 11], rh: [12, -72, 50], st: [50, 60, 30], az: [91], sl: [6, -5], fl: [-9, 20, 0, 20, 16], lw: [1, 0, 0], lh: [62, 40, 32], open: [0.2], lbar: [1, 0, 0.1], look: [2, 20, 0] }],
  // (after it with the arm, over his front foot; then he stands and waits)
  [33, { lw: [0.3, 0, 0.7], open: [0.8] }],
  [34, { lw: [0, 0, 1], lh: [80, 40, 44], open: [1] }],
  [39, { p: [16, 0, 42.5], yaw: [-14, -24], lean: [15], bend: [8], lh: [92, 34, 74], lbar: [0.7, -0.6, 0.4], sl: [8, 0], side: [1, 2], fl: [-9, 20, 2, 20, 30], fr: [28, -23, 0, -8, 0], nod: [-10] }],
  [47, { p: [12, 1, 43], yaw: [-7, -11], lean: [13], bend: [7], lh: [74, 42, 66], sl: [3, 1], fl: [-9, 20, 0, 20, 12], rh: [14, -62, 46], nod: [-6], lbar: [0.7, -0.65, 0.3] }],
  [60, { ...WAITS, fr: [28, -23, 0, -8, 0] }],
  [76, { ...WAITS, p: [3, 1, 45.7], lh: [61, 46, 58.2], fr: [28, -23, 0, -8, 0], lean: [8] }],
  [92, { ...WAITS, fr: [28, -23, 0, -8, 0] }],
  // (it comes: his hand goes out to it, he sets himself)
  [104, { p: [9, 3, 43], lean: [12], bend: [7], yaw: [-4, -12], lh: [84, 41, 38], lbar: [1, 0, 0], open: [1], sl: [6, -2], lw: [0, 0, 1], fl: [-10, 21, 0, 22, 6], fr: [28, -23, 0, -8, 0], rh: [14, -58, 42], nod: [-6] }],
  [108, { lw: [0.15, 0, 0.85], lh: [78, 40, 32], open: [0.8] }],
  [CAUGHT, { p: [12, 3, 41.5], lean: [14], bend: [7], side: [3, 8], yaw: [-5, -14], lw: [1, 0, 0], open: [0], sl: [7, -3], nod: [-4] }],
  // (its weight goes into him, arm, shoulder, hips; he gives, and leans against it)
  [115, { p: [2, 3, 41.5], lean: [9], bend: [9], yaw: [3, 10], sl: [-3, -1], side: [2, 4], look: [26, 30, 0], nod: [0], fl: [-16, 21, 0, 22, 0] }],
  [121, { p: [11, 4, 40.5], lean: [17], bend: [9], yaw: [1, 2], sl: [4, -4], side: [3, 8], look: [30, 34, 0], fl: [-16, 21, 0, 22, 10], fr: [28, -23, 0, -8, 0] }],
  [126, { p: [10, 4, 40.8], lean: [16], bend: [9], lay: [0], st: [39, 60, 30], az: [91], rh: [18, -62, 48], way: [0.94, -0.12, -0.03], out: [0, 0, -1], hold: [62], el: B.elL as readonly number[], er: [-0.4, -0.5, -0.8] }],
  // (up with it, and the axe back on its rim)
  [133, { p: [-4, 2, 46], lean: [8], bend: [7], yaw: [4, 6], side: [0, 1], st: [26, 74, 42], az: [72], fl: [-9, 20, 0, 20, 0], fr: [16, -24, 4.5, -7, 6], rh: [34, -34, 58], way: [0.72, 0.38, 0.42], out: [0.3, 0.1, -0.9], hold: [90], sl: [0, 0], look: [20, 26, 0] }],
  [140, { p: [-7, 0, 49], lean: [0], bend: [1], side: [-2, -2], st: [5, 84, 47], az: [AZ0], fr: [0, -25, 0, -6, 0], rh: [36, -14, 60], way: [0.16, 0.78, 0.55], out: [0, 0.3, -0.92], hold: [104], er: B.elR as readonly number[] }],
  [144, { lay: [0.3] }],
  [ROLL, { ...BASE, el: B.elL as readonly number[] }],
]);
const rolling = (f: number): Full => {
  const c = rolling0(f);
  if (f > OFF && f < CAUGHT) { const s = flying(f), to = sub(s.st, [c.p[0] + 22, 0, 0]), k = ease((f - OFF - 2) / 8), yaw = clamp(Math.atan2(to[1], to[0]) / D, -40, 40), down = clamp(Math.atan2(72, Math.hypot(to[0], to[1])) / D, 8, 36); return { ...c, st: s.st, az: [s.az], tip: [s.tip], roll: [turned(f)], look: [mixn(c.look[0], yaw, k), mixn(c.look[1], down, k), 0] }; }
  if (f >= CAUGHT && f < 126) { const k = clamp((f - CAUGHT) / 12); return { ...c, st: [39 + 29 * (1 - k) ** 2.4, mixn(58, 60, k), 30], az: [91], roll: [turned(f)] }; }
  return { ...c, roll: [turned(f)] };
};
/** From when to when the stone is a picture by itself. */
const LOOSE = [OFF + 4, CAUGHT - 6] as const;

// ---- SPARKS: the stone swung in front of him and set spinning the other way, the blade lifted over it; then his whole weight on it, a second long, and the fire goes out before him. Then he is out of breath ----
const PRESS = [25, 55] as const, SPARKS = 92;
const whirl = (f: number): number => ease((f - 5) / 15) * (1 - 0.35 * ease((f - PRESS[0]) / 12)) * (1 - ease((f - PRESS[1]) / 24));
const WHIRL = Array.from({ length: SPARKS + 1 }, (_, i) => i).reduce<number[]>((a, i) => [...a, (a[i - 1] ?? 0) + (i ? whirl(i) : 0)], []), WT = Math.round((WHIRL[SPARKS] * 0.4) / (2 * Math.PI));
const whirled = (f: number): number => { const i = Math.floor(f); return (2 * Math.PI * WT * mixn(WHIRL[i], WHIRL[Math.min(SPARKS, i + 1)], f - i)) / WHIRL[SPARKS]; };
const sparking0 = keyed([
  [0, BASE],
  [3, { lay: [0.15], way: [0, 0.82, 0.55], rh: [33, -14, 56] }],
  [8, { p: [-8, 1, 48], lay: [0], st: [24, 70, 48], az: [72], lean: [0], bend: [0], yaw: [0, -4], look: [12, 22, 0], rh: [34, -26, 74], way: [0.1, 0.74, 0.66], out: [0.1, 0.4, -0.91], fl: [-9, 20, 0, 20, 0] }],
  // (the blade lifted high over the stone, which runs the faster; he leans away from it)
  [16, { p: [-9, -1, 48.8], st: [47, 52, 46], az: [90], lean: [-4], bend: [-4], side: [0, -2], yaw: [-2, -9], look: [14, 28, 0], rh: [30, -24, 130], way: [0.02, 0.84, 0.54], out: [0.1, 0.52, -0.85], sl: [5, 0], sr: [2, 6], touch: [0, 27.5, 12], at: [0], fl: [-9, 20, 0, 20, 0], nod: [5] }],
  [22, { p: [-10, -1, 49], lean: [-7], bend: [-6], rh: [27, -24, 138], way: [0, 0.84, 0.54], fl: [-3, 21, 4, 17, 2], st: [47, 52, 47], look: [14, 30, 0], sr: [1, 9], lay: [0] }],
  [PRESS[0], { p: [5, 1, 43.5], lean: [9], bend: [8], side: [0, 3], yaw: [0, 2], lay: [1], way: [0.07, 0.87, 0.44], out: [0.02, 0.3, -0.95], sl: [3, 0], sr: [6, 2], look: [18, 36, 0], nod: [4], fr: [-12, -25, 0, -12, 8], st: [55, 50, 45], fl: [12, 22, 0, 14, 0] }],
  [32, { p: [11, 2, 43], lean: [11], bend: [9], side: [1, 4], st: [55, 50, 44], look: [18, 36, 0], fr: [-12, -25, 0, -12, 16] }],
  [PRESS[1], { p: [14, 2, 42], lean: [13], bend: [11], side: [1, 5], lay: [1], st: [56, 50, 43], look: [18, 37, 0], sl: [3, 0], sr: [7, 1], fr: [-12, -25, 0, -12, 21] }],
  [59, { lay: [0.5], rh: [54, -40, 56] }],
  [63, { p: [3, 1, 44], lean: [8], bend: [10], lay: [0], rh: [48, -36, 58], way: [0.08, 0.8, 0.58], out: [0.05, 0.4, -0.9], fr: [-12, -25, 0, -12, 6], st: [50, 52, 44], look: [14, 34, 0], sr: [2, -2], sl: [0, -2] }],
  // (out of breath: his shoulders go up once, and down)
  [69, { p: [-5, 1, 47.4], lean: [6], bend: [5], st: [36, 62, 44], az: [82], sl: [0, 4], sr: [0, 4], look: [10, 22, 0], rh: [40, -30, 60], fl: [12, 22, 0, 14, 0], nod: [0], side: [0, 1] }],
  [76, { p: [-4, 1, 46.4], lean: [8], bend: [9], st: [22, 72, 42.5], az: [70], sl: [0, -2], sr: [0, -2], look: [12, 30, 0], rh: [36, -24, 57], way: [0.06, 0.82, 0.56], out: [0, 0.35, -0.92], fl: [12, 22, 0, 14, 0], touch: [0, 27.5, 12], at: [0], fr: [-12, -25, 0, -12, 0] }],
  [81, { fl: [1, 21, 3, 17, 4], fr: [-12, -25, 0, -12, 0], touch: touch0 as readonly number[], at: [B.axe.at], lay: [0] }],
  [85, { fl: [-9, 20, 0, 20, 0], fr: [-8, -25, 3, -10, 6], st: [3, 84, 45], az: [AZ0], rh: [34, -13, 55], lay: [0.2] }],
  [SPARKS, BASE],
]);
const sparking = (f: number): Full => { const c = sparking0(f), k = ease((f - PRESS[0]) / 4) * (1 - ease((f - PRESS[1] + 3) / 4)), t = 0.55 * k * Math.sin(f * 1.9); return { ...c, roll: [whirled(f)], p: [c.p[0] + 0.5 * t, c.p[1], c.p[2] + 0.4 * t], sr: [c.sr[0], c.sr[1] + t] }; };
/** The one fire of it: where the blade lies while he presses. */
let blastFrom: { c: V3; f: V3 } | null = null;
const blast = (f: number): More => {
  if (f < 12 || f > SPARKS - 12) return { ...endsOf(f, SPARKS), spin: 1 };
  blastFrom ??= sparkAt(posed(sparking(40), { spin: -1 }));
  return { spin: f < 82 ? -1 : 1, sparks: 1, t: f, jet: { kind: 'blast', press: (b) => (b >= PRESS[0] - 0.5 && b <= PRESS[1] ? 1 : 0), round: 0, from: f > PRESS[1] || f < PRESS[0] ? blastFrom : undefined } };
};

// ---- STRUCK: his head and chest go back, the stone swings on his arm, the blade jumps off it; he is back at once ----
const STRUCK = 17;
const struck = keyed([
  [0, BASE],
  [2.5, { p: [-13, -3, 46.6], lean: [-9], bend: [-13], side: [-3, -8], yaw: [-7, -19], look: [-20, -4, -13], nod: [-14], st: [11, 84, 47], roll: [0.12], lay: [0], rh: [31, -17, 58], way: [-0.02, 0.8, 0.6], out: [-0.1, 0.4, -0.9], sl: [3, 3], sr: [-3, 3] }],
  [8, { p: [-7, 1, 46.6], lean: [7], bend: [8], side: [1, 2], yaw: [2, 5], look: [20, 28, 3], nod: [5], st: [-2, 83, 42.5], roll: [-0.06], rh: [33, -13, 52], way: [-0.1, 0.85, 0.5], out: [-0.2, 0.4, -0.88], sl: [-1, -2], sr: [1, -2], lay: [0.3] }],
  [STRUCK, BASE],
]);

// ---- HE FALLS: a great tree. His knees go, he sits down hard, his back and his head after it, his arms last; his stone rolls off by itself, leans, and rings down flat; the axe lies at his right ----
const FALL = 66;
const falling0 = keyed([
  [0, BASE],
  [3, { p: [-11, -1, 48], lean: [-9], bend: [-12], side: [-1, -4], yaw: [-4, -9], look: [-8, -6, -6], nod: [-12], lay: [0], rh: [30, -20, 60], way: [0.1, 0.75, 0.64], out: [0, 0.5, -0.86], lw: [1, 0, 0], open: [0], sl: [2, 3], sr: [0, 3], rw: [0], ropen: [0], fr: [0, -25, 0, -6, 0], fl: [-9, 20, 0, 20, 0] }],
  [5, { lw: [0.8, 0, 0.2], lh: [-2, 72, 52], open: [0.5] }],
  [8, { p: [-14, 0, 45], lean: [-13], bend: [-12], yaw: [-2, -4], look: [-4, -14, 0], lw: [0, 0, 1], lh: [12, 72, 74], lbar: [0.6, -0.5, 0.5], open: [1], rh: [32, -36, 74], way: [0.5, 0.55, 0.66], out: [0.5, 0.1, -0.85], rw: [0], rf: [32, -36, 74], ropen: [0.1], ae: [84, 21, 143] }],
  [14, { p: [-20, 0, 35], lean: [-20], bend: [-4], lh: [14, 74, 86], rw: [1], rf: [16, -64, 84], ropen: [1], rbar: [0.6, 0.5, 0.5], ae: [88, -14, 88], way: [0.86, 0.2, 0.46], out: [0.4, -0.75, -0.5], nod: [-8], look: [0, -14, 4], fl: [-8, 20, 0, 24, 0], fr: [1, -25, 0, -12, 0] }],
  [19, { p: [-32, 0, 17], lean: [-36], bend: [8], lh: [-4, 78, 68], rf: [-4, -74, 70], ae: [86, -44, 16], way: [0.93, 0.3, 0.06], out: [0.28, -0.95, -0.1], nod: [8], look: [0, -18, 4], fl: [-4, 21, 0, 28, -18], fr: [5, -26, 0, -18, -16], rw: [1] }],
  [21, { ae: [86, -50, 5], way: [0.94, 0.27, 0], out: [0.27, -0.94, 0] }],
  [24, { p: [-36, 0, 15], lean: [-72], bend: [-2], lh: [-34, 84, 52], rf: [-44, -80, 48], nod: [4], look: [0, -46, 4], ae: [87, -51, 7], fl: [4, 22, 2, 34, -50], fr: [10, -27, 2, -24, -46] }],
  [27, { p: [-37, 0, 15.5], lean: [-88], bend: [0], lh: [-62, 86, 22], rf: [-76, -80, 22], nod: [-14], look: [3, -66, 6], ae: [87, -51, 4.2], fl: [8, 23, 11, 38, -62], fr: [13, -28, 12, -28, -58], sl: [-2, 2], sr: [-2, 2] }],
  [30, { p: [-38, 0, 16], lean: [-85], bend: [0], lh: [-70, 85, 7], rf: [-84, -79, 7], nod: [-10], look: [6, -62, 8], fl: [10, 23, 7, 40, -68], fr: [14, -28, 6, -30, -64] }],
  [35, { p: [-38, 0, 15], lean: [-88.5], bend: [0], lh: [-71, 84, 5.5], rf: [-85, -78, 5.5], nod: [-14], look: [14, -64, 16], fl: [12, 23, 0, 44, -70], fr: [15, -28, 0, -34, -66], side: [0, 0], yaw: [0, 0], open: [0.6], ropen: [0.5], hh: [84] }],
  [44, { sl: [-2, 4.5], sr: [-2, 4.5], look: [16, -64, 17] }],
  [54, { sl: [-2, 1], sr: [-2, 1], look: [19, -64, 20], lh: [-71, 84, 5.5], open: [0.6] }],
  [FALL, { look: [27, -65, 25], open: [0.75] }],
]);
/** His stone when he has let it go: down on its rim, a little way by itself in a bend, over on its back with a last ring. */
const dropped = (f: number): { st: V3; az: number; tip: number; roll: number } => {
  const fell = Math.min(1, ((f - 4) / 6) ** 2), t = clamp((f - 9) / 26), go = 1 - (1 - t) ** 2, az = mixn(AZ0, 118, go), over = clamp((f - 24) / 15), tip = f < 24 ? 0 : over < 1 ? 86 * over ** 2.1 : 86 + 4 * clamp((f - 39) / 9) - 9 * Math.abs(Math.sin((f - 39) * 0.62)) * (1 - clamp((f - 39) / 9)) ** 1.5;
  const a: V3 = [Math.cos(az * D), Math.sin(az * D), 0];
  let p: V3 = [S0.c[0], S0.c[1], 0]; for (let i = 0; i < 20; i++) { const g = 1 - (1 - t * ((i + 0.5) / 20)) ** 2, z = mixn(AZ0, 118, g) * D, d = ((58 * go) / 20); p = add(p, [Math.sin(z) * d, -Math.cos(z) * d, 0]); }
  const s = Math.sin(tip * D), c = Math.cos(tip * D);
  return { st: add(add(p, mul(a, -S0.r * s + S0.half * (1 - c) * 0.5)), [0, 0, mixn(S0.c[2], S0.r, fell) * (f < 11 ? 1 : c) + (f < 11 ? 0 : S0.half * s)]), az, tip: Math.min(89.4, tip), roll: (58 * go) / S0.r };
};
const falling = (f: number): Full => { const c = falling0(f); if (f < 4) return c; const s = dropped(f); return { ...c, st: s.st, az: [s.az], tip: [s.tip], roll: [s.roll] }; };

export const MOVES: Record<string, AgMove> = {
  roll: move(ROLL, rolling, (f) => ({ ...endsOf(f, ROLL), gone: f > LOOSE[0] && f < LOOSE[1] }), { hit: OFF, loose: (f) => { if (f <= LOOSE[0] || f >= LOOSE[1]) return null; const q = posed(rolling(f)); return q.stone; } }),
  sparks: move(SPARKS, sparking, blast, { hit: PRESS[0] }),
  struck: move(STRUCK, struck, (f) => (f > 8 ? { ...endsOf(f + 14, STRUCK + 14) } : { ...endsOf(f, 99) })),
  fall: move(FALL, falling, (f) => ({ ...(f < 14 ? endsOf(f, 99) : {}), flat: f > 19 })),
  hew: move(HEW, hewing, (f) => endsOf(f, HEW), { hit: 39 }),
  stand: move(STAND, standing, (f) => ({ sparks: 1, t: f, jet: { kind: 'work', press: pressed, round: STAND } }), { loop: true }),
  walk: move(WALK, walking, () => ({ sparks: 0 }), { loop: true }),
};
/** The canvas his moves need: the axe straight up over him, the blow's far end, the great sparks. */
export const AG_ROOM = { w: 400, h: 330, ax: 200, ay: 235 };
