// HOW THE FLESHMANCER MOVES WITH ONE GREAT ARM (godot/scripts/flesh_onearm.gd ONE_ARM, off): between the moments passed as stills (art/fleshmancer_onearm.ts MOMENTS) the arm stays
// the heaviest thing in the room. It starts late, it cannot be stopped, it goes on after he wants it to stop.
//   WHAT STANDS, STANDS: the hand on its knuckles, a foot on its ball, the staff on its foot are said by where they ARE on the floor, and while they are planted nothing of them slides.
//   WHAT IS HEAVY HANGS AFTER: hips, then chest, then the arm; the robe is a chain hung from his hips, stepped 120 times a second.
//   NO MOMENT IS A STOP: a value goes through a moment that lies on its way and rests only where it turns; what lands comes in ever faster and stops dead (`!`).
// Everything is told on the floor of the place where the move began (x before him, y to his left, z up; 29.92 of these are a tile); how far that place itself goes is `root`.
import type { Solid7 } from './anew_solid';
import { EYES, LONG2, MOMENTS, moment, rootTwo, turned } from './fleshmancer_onearm';
import type { Foot, Great, Moment } from './fleshmancer_onearm';
import { FA_BODY, clamp, staffOfAnew } from './fleshmancer_anew';
import type { FaFrame, FaMore, Hang } from './fleshmancer_anew';
import { REST, boned } from './fleshmancer_anew_moves';
import type { Pose } from './fleshmancer_anew_moves';
import { hash } from './kit';
import { add, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Skeleton, V3 } from './skeleton';

/** So many of his lengths are a tile (art/new_mobs3.ts TILE3, over how large he is drawn: BIG). */
export const TILE = 29.918;
const D = Math.PI / 180;
/** Into a moment and out of it: nothing said, through it; `!` it lands: ever faster, and stops dead; `<` flung: off at its fastest, and slower; `-` it rests there; `/` straight. */
export type Go = '!' | '<' | '-' | '/';
type Key1 = readonly [number, number, Go?];
/** A value through its moments, never past one of them. `T`, `S`: round and round, each time so much further on. */
export function through(K0: readonly Key1[], T = 0, S = 0): (t: number) => number {
  const K = T ? [-1, 0, 1].flatMap((k) => K0.map(([t, v, g]) => [t + k * T, v + k * S, g] as Key1)) : [...K0], n = K.length;
  if (n === 1) return () => K[0][1];
  const d = K.slice(1).map((q, i) => (q[1] - K[i][1]) / Math.max(1e-6, q[0] - K[i][0])), a: number[] = [], b: number[] = [];
  K.forEach(([, , g], i) => {
    const l = d[i - 1] ?? 0, r = d[i] ?? 0, hl = i ? K[i][0] - K[i - 1][0] : 1, hr = i < n - 1 ? K[i + 1][0] - K[i][0] : 1, w1 = 2 * hr + hl, w2 = hr + 2 * hl;
    const m = i === 0 || i === n - 1 || l * r <= 0 ? 0 : (w1 + w2) / (w1 / l + w2 / r);
    a.push(g === '!' ? 2 * l : g === '-' || g === '<' ? 0 : g === '/' ? l : m); b.push(g === '<' ? 2 * r : g === '-' || g === '!' ? 0 : g === '/' ? r : m);
  });
  return (t) => {
    if (t <= K[0][0]) return K[0][1];
    if (t >= K[n - 1][0]) return K[n - 1][1];
    let i = 0; while (t > K[i + 1][0]) i++;
    const h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * b[i] + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * a[i + 1];
  };
}
/** Many values, each keyed only where it is said. */
function many<T extends object>(keys: readonly (readonly [number, Partial<T>, Go?])[], rest: T, T_ = 0, on: Partial<Record<keyof T, number>> = {}): (t: number) => T {
  const tr = (Object.keys(rest) as (keyof T)[]).map((k) => {
    const K = keys.filter((q) => q[1][k] !== undefined).map((q) => [q[0], q[1][k] as number, q[2]] as Key1);
    return [k, K.length ? through(K, T_, on[k] ?? 0) : (): number => rest[k] as number] as const;
  });
  return (t) => { const o = {} as Record<keyof T, number>; for (const [k, f] of tr) o[k] = f(t); return o as T; };
}

// --- WHAT IS SAID OF HIM -------------------------------------------------------------------------------------------------------------------------------------
/** His body; `seen`: how far he turns his face to whoever looks (0 to 1: he is painted from eight sides, and his face is his); `nod`: the staff's skull (art/fleshmancer_anew.ts Extra). */
interface Body extends Pose { seen: number; short: number; wide: number; nod: number }
type BodyKey = readonly [number, Partial<Body>, Go?];
/** THE GREAT ARM. Planted: where its knuckles are on the floor, which way its fingers look (degrees to his left), how steep the back of it stands (the heel of the hand comes up as he goes past it).
 * In the air: its wrist, its way, how open; `palm`: its palm to who stands before him. */
interface Down { k: readonly [number, number]; az: number; tl: number }
interface Up { w: V3; d: V3; c?: number }
type ArmKey = readonly [number, (Down | Up) & { p?: V3; spread?: number; palm?: number }, Go?];
/** A FOOT: the ball of it on the floor (and how high), its toes' way, how far the heel is up (under 0: the toes), the knee's way. */
interface Step { b: V3; to: number; heel: number; knee?: V3 }
type FootKey = readonly [number, Step, Go?];
/** THE STAFF: its foot, its way (two numbers: how far it leans for one length up), how high on it his hand is. */
interface Pole { foot: V3; way: readonly number[]; high: number }
type PoleKey = readonly [number, Pole, Go?];

export interface OneMove {
  long: number; loop?: boolean;
  /** His pictures' moments. */
  times: readonly number[];
  body: readonly BodyKey[]; arm: readonly ArmKey[]; feet: readonly [readonly FootKey[], readonly FootKey[]]; staff: readonly PoleKey[];
  /** What trembles or breathes on top of it. */
  more?: (t: number, p: Body) => Partial<Body>;
  /** Round and round: how far each round takes him. */
  on?: number;
  /** His place on the floor: how far it has gone (x, y), and how far he is turned to his left (degrees), as the pictures of what follows will have him. */
  root: (t: number) => readonly [number, number, number];
  /** How much flesh is on the arm; the rib in its fist; how much there is of each rib over his hood; the hole in the floor under him. */
  fat?: (t: number) => number; goes?: (t: number) => number; bone?: (t: number) => Great['bone']; ribs?: (t: number) => readonly number[] | undefined; pit?: (t: number) => NonNullable<FaFrame['pit']>;
  /** From when on the floor does not hold him: he is gone through it, all but his staff, and nothing of a hole is painted. */
  gone?: number;
  /** It is the right one of the two that carried him, the left one gone, and his staff is in his left hand (till then: from there on in his right). */
  second?: boolean; right?: number;
  /** What he comes out of and what he goes over into: how he stands (turned so far to his left on this move's floor), or a moment of another move. */
  from?: number | readonly [string, number]; to?: number | readonly [string, number];
}
/** The hand's knuckles are so far from its wrist, and so high as it stands. */
const PALM = 26, KN = 10.8, BALL = 9.6;
/** A foot as the moments say it (where its HEEL is), said by its ball. */
const F = (at: V3, to: number, heel = 0, knee?: V3): Step => { const a = to * D, u = heel * D; return { b: [at[0] + Math.cos(a) * Math.cos(u) * BALL, at[1] + Math.sin(a) * Math.cos(u) * BALL, at[2] - Math.sin(u) * BALL], to, heel, knee }; };
/** The same foot, its heel lifted so far, its ball where it was. */
const heeled = (f: Step, heel: number, knee?: V3): Step => ({ ...f, heel, knee: knee ?? f.knee });
const footAt = (s: Step): Foot => { const a = s.to * D, u = s.heel * D; return { at: [s.b[0] - Math.cos(a) * Math.cos(u) * BALL, s.b[1] - Math.sin(a) * Math.cos(u) * BALL, s.b[2] + Math.sin(u) * BALL], to: s.to, heel: s.heel, knee: norm(s.knee ?? kneeOf(s.to)) }; };
const kneeOf = (to: number): V3 => [Math.cos(to * D), Math.sin(to * D), 0];
const downAt = (q: Down): { w: V3; d: V3; n: V3 } => { const a = q.az * D, u = q.tl * D, d: V3 = [Math.cos(a) * Math.cos(u), Math.sin(a) * Math.cos(u), -Math.sin(u)]; return { d, w: [q.k[0] - PALM * d[0], q.k[1] - PALM * d[1], KN - PALM * d[2]], n: [0.25 * Math.cos(a), 0.25 * Math.sin(a), 1] }; };
const isDown = (q: ArmKey[1]): q is Down => 'k' in q;

// --- A MOVE AT A MOMENT ----------------------------------------------------------------------------------------------------------------------------------------
interface Ran { body: (t: number) => Body; arm: (t: number) => Great; feet: ((t: number) => Step)[]; staff: (t: number) => { foot: V3; way: V3; high: number; up: boolean } }
const RAN = new Map<OneMove, Ran>();
function run(m: OneMove): Ran {
  const have = RAN.get(m); if (have) return have;
  const T = m.loop ? m.long : 0, S = m.on ?? 0, rest: Body = { ...REST, palm: 0, yaw: 0, seen: 0, short: 0.12, wide: 0.12, nod: 0 };
  const body0 = many<Body>(m.body, rest, T, { px: S }), body = (t: number): Body => { const p = body0(t); return m.more ? { ...p, ...m.more(t, p) } : p; };
  // THE ARM: runs in which it stands, and what it does between them
  const K = T ? [-1, 0, 1].flatMap((k) => m.arm.map(([t, q, g]) => [t + k * T, isDown(q) ? { ...q, k: [q.k[0] + k * S, q.k[1]] } : { ...q, w: [q.w[0] + k * S, q.w[1], q.w[2]] }, g] as ArmKey)) : m.arm;
  const runs: { a: number; b: number; k0: (t: number) => number; k1: (t: number) => number; az: (t: number) => number; tl: (t: number) => number }[] = [];
  for (let i = 0; i < K.length; i++) if (isDown(K[i][1])) {
    let j = i; while (j + 1 < K.length && isDown(K[j + 1][1])) j++;
    const q = K.slice(i, j + 1), ch = (f: (d: Down) => number): ((t: number) => number) => through(q.map(([t, d, g]) => [t, f(d as Down), g]));
    runs.push({ a: q[0][0], b: q[q.length - 1][0], k0: ch((d) => d.k[0]), k1: ch((d) => d.k[1]), az: ch((d) => d.az), tl: ch((d) => d.tl) }); i = j;
  }
  const all = K.map(([t, q, g]) => { const v = isDown(q) ? downAt(q) : { w: q.w, d: norm(q.d) }; return [t, { ...v, c: isDown(q) ? 0 : q.c ?? 0.05, p: q.p, spread: q.spread, palm: q.palm }, g] as const; });
  const ch = (f: (q: (typeof all)[number][1]) => number | undefined, or: number): ((t: number) => number) => { const k = all.filter((q) => f(q[1]) !== undefined).map((q) => [q[0], f(q[1]) as number, q[2]] as Key1); return k.length ? through(k) : () => or; };
  const w = [0, 1, 2].map((i) => ch((q) => q.w[i], 0)), d = [0, 1, 2].map((i) => ch((q) => q.d[i], 0)), p = [0, 1, 2].map((i) => ch((q) => q.p?.[i], [-0.5, 1, 0.5][i])), c = ch((q) => q.c, 0), spread = ch((q) => q.spread ?? undefined, 1.1), palm = ch((q) => q.palm ?? (0 as number), 0);
  // (through a hole in the floor all of him goes under it)
  const fat = m.fat, low = m.pit || m.gone !== undefined ? -999 : 0;
  const arm = (t: number): Great => {
    // (off the floor heel first, its fingers last; and down on them)
    let st = 0, r = runs[0], near = Infinity;
    for (const q of runs) { const k = t < q.a ? 1 - (q.a - t) / 0.05 : t > q.b ? 1 - (t - q.b) / 0.085 : 1, off = t < q.a ? q.a - t : t > q.b ? t - q.b : 0; st = Math.max(st, clamp(k)); if (off < near) { near = off; r = q; } }
    st = st * st * (3 - 2 * st);
    const air = { w: w.map((f) => f(t)) as unknown as V3, d: norm(d.map((f) => f(t)) as unknown as V3) }, pole = norm(p.map((f) => f(t)) as unknown as V3), u = Math.min(r.b, Math.max(r.a, t)), g = downAt({ k: [r.k0(u), r.k1(u)], az: r.az(u), tl: r.tl(u) });
    return { w: lerp3(air.w, g.w, st), d: norm(lerp3(air.d, g.d, st)), n: g.n, c: c(t), p: pole, spread: spread(t), stands: st, palm: palm(t), ...(fat ? { fat: fat(t) } : {}), ...(m.goes ? { goes: m.goes(t) } : {}), ...(m.bone ? { bone: m.bone(t) } : {}) };
  };
  const step = (k: readonly FootKey[]): ((t: number) => Step) => { const f = many<Record<string, number>>(k.map(([t, q, g]) => { const n = q.knee ?? kneeOf(q.to); return [t, { x: q.b[0], y: q.b[1], z: q.b[2], to: q.to, heel: q.heel, kx: n[0], ky: n[1], kz: n[2] }, g]; }), { x: 0, y: 0, z: 0, to: 0, heel: 0, kx: 1, ky: 0, kz: 0 }, T, { x: S }); return (t) => { const q = f(t); return { b: [q.x, q.y, Math.max(low, q.z)], to: q.to, heel: q.heel, knee: [q.kx, q.ky, q.kz] }; }; };
  const pole = many<Record<string, number>>(m.staff.map(([t, q, g]) => { const v = norm([q.way[0], q.way[1], q.way[2] ?? 1]); return [t, { x: q.foot[0], y: q.foot[1], z: q.foot[2], a: v[0], b: v[1], c: v[2], h: q.high }, g]; }), { x: 0, y: 0, z: 0, a: 0, b: 0, c: 1, h: 40 }, T, { x: S });
  const out: Ran = { body, arm, feet: m.feet.map(step), staff: (t) => { const q = pole(t); return { foot: [q.x, q.y, Math.max(low, q.z)], way: norm([q.a, q.b, q.c]), high: q.h, up: q.z > 0.4 || q.z < -0.4 }; } };
  RAN.set(m, out); return out;
}
/** Which way, in degrees to his left, whoever looks at a side of him stands. */
const LOOKS: Readonly<Record<string, number>> = { toward: 0, frontL: 45, sideL: 90, backL: 60, away: 0, back: -60, side: -90, front: -45 };
const ARM_LONG = 68.4;
/** Him at `t`, as the stills say a moment. `side`: the side he is painted from. */
export function momentOf(m: OneMove, t: number, side = 'toward'): Moment {
  const R = run(m), b = R.body(t), a = R.arm(t), eye = EYES[side] ?? EYES.toward, st = a.stands ?? 1, w = R.staff(t);
  let arm: Great = a;
  if (st < 0.999) {
    const back = turned({ ...a, air: 'back' }, eye), pm = (a.palm ?? 0) > 0.001 ? turned({ ...a, air: 'palm' }, eye) : back, n = norm(lerp3(back.n, pm.n, a.palm ?? 0));
    arm = { ...a, d: norm(lerp3(back.d, a.d, st)), n: norm(lerp3(n, a.n, st), a.n) };
  }
  const { seen, short, wide, ...pose } = b, q: Moment = { pose: { ...pose, faceTurn: pose.faceTurn + seen * LOOKS[side] }, arm, feet: [footAt(R.feet[0](t)), footAt(R.feet[1](t))], staff: { foot: w.foot, way: w.way, high: w.high, up: w.up, ...(m.second && t < (m.right ?? Infinity) ? { left: true } : {}) }, short, wide, ...(m.second ? { second: true } : {}), ...(m.ribs ? { ribs: m.ribs(t) } : {}) };
  // THE ARM IS THE STRONGER: what it is too far off for, he is dragged after
  const s = solve(FA_BODY, boned(q.pose as Pose) as never), S = m.second ? rootTwo(s) : add(s.shoulderL, [-3, 4, -3.5]), to = sub(arm.w, S), far = len(to), long = m.second ? LONG2 : ARM_LONG;
  if (far > long) { const k = mul(to, (far - long) / far); q.pose.px = (q.pose.px ?? 0) + k[0]; q.pose.py = (q.pose.py ?? 0) + k[1]; q.pose.pz = (q.pose.pz ?? 0) + k[2] * 0.6; }
  return q;
}

// --- HIS CLOTH -----------------------------------------------------------------------------------------------------------------------------------------------
const LINKS = 5, WIDE = [8.6, 9.4, 10.5, 11.6, 12.8], HANGS = new Map<OneMove, Hang[]>();
/** The robe through all of a move, hung as in the stills: a chain from his hips (art/fleshmancer_anew_moves.ts hangsOf). */
export function clothOf(m: OneMove): Hang[] {
  const have = HANGS.get(m); if (have) return have;
  const dt = 1 / 120, lead = m.loop ? m.long * 2 : 1, R = run(m), S = m.on ?? 0, out: Hang[] = [], end = m.long + 0.05, open = (t: number): boolean => (!!m.pit && m.pit(Math.max(0, t) + 0.05).r > 0) || (m.gone !== undefined && t > m.gone - 0.05);
  const at = (t: number): { s: Skeleton; b: Body } => { const T = m.loop ? t : Math.max(0, Math.min(m.long, t)), u = m.loop ? ((T % m.long) + m.long) % m.long : T, k = m.loop ? Math.round((T - u) / m.long) * S : 0, q = momentOf(m, u); return { s: solve(FA_BODY, boned({ ...(q.pose as Pose), px: (q.pose.px ?? 0) + k }) as never), b: R.body(u) }; };
  const g0 = at(-lead), L0 = 5.2 * (1 - g0.b.short); let P: V3[] = Array.from({ length: LINKS }, (_, i) => add(g0.s.pelvis, [0, 0, -L0 * (i + 1)])), V: V3[] = P.map(() => [0, 0, 0]), A = P.map(() => g0.b.yaw), W = P.map(() => 0), past = g0.s.pelvis, vz = 0, next = 0;
  for (let n = 0; n * dt - lead <= end && next < m.times.length; n++) {
    const t = -lead + n * dt, { s, b } = at(t), pel = s.pelvis, LINK = 5.2 * (1 - b.short);
    vz += ((pel[2] - past[2]) / dt - vz) * 0.2; const vx = (pel[0] - past[0]) / dt, vy = (pel[1] - past[1]) / dt; past = pel;
    const down = norm(add(mul(s.hips[2], -0.45), [0, 0, -0.55])), hip = add(pel, mul(down, 0.6));
    const Q = P.map((p, i) => { const drag = 2.6 + i * 0.5; V[i] = [V[i][0] * (1 - drag * dt), V[i][1] * (1 - drag * dt), V[i][2] * (1 - 2.2 * dt) - 620 * dt]; return add(p, mul(V[i], dt)); });
    for (let it = 0; it < 6; it++) { let up = hip; for (let i = 0; i < LINKS; i++) {
      const want = add(up, mul(i === 0 ? down : norm(sub(up, i > 1 ? Q[i - 2] : pel)), LINK)); Q[i] = lerp3(Q[i], want, i === 0 ? 0.12 : 0.012);
      const d = sub(Q[i], up), l = len(d) || 1; if (l > LINK || l < LINK * 0.5) Q[i] = add(up, mul(d, (l > LINK ? LINK : LINK * 0.5) / l));
      const low = open(t) ? -999 : 4.6 + (LINKS - 1 - i) * 0.9; if (Q[i][2] < low) Q[i] = [Q[i][0], Q[i][1], low]; up = Q[i];
    } }
    V = Q.map((q, i) => { const v = mul(sub(q, P[i]), 1 / dt), l = len(v); return l > 900 ? mul(v, 900 / l) : v; }); P = Q;
    for (let i = 0; i < LINKS; i++) { const to = i ? A[i - 1] : b.yaw * 0.8, k = 260 - i * 26; W[i] += ((to - A[i]) * k - W[i] * 15) * dt; A[i] += W[i] * dt; }
    if (t >= m.times[next] - dt * 0.51) {
      const fall = clamp(-vz * 0.02, -2.5, 6), whirl = (i: number): number => clamp(Math.abs(W[i]) * 0.011, 0, 6), sp = V[LINKS - 1];
      out.push({ c: P.map((p) => [p[0], p[1], Math.max(p[2], open(t) ? -999 : 4.6)] as V3), turn: [...A], flare: WIDE.map((w, i) => w * (1 + b.wide * ((i + 1) / LINKS)) + fall * ((i + 1) / LINKS) ** 1.3 + whirl(i) * ((i + 1) / LINKS)),
        flap: Array.from({ length: 7 }, (_, j) => 0.9 * Math.sin((m.loop ? (t / m.long) * Math.PI * 4 : t * 7.5) + j * 1.9) + clamp(Math.hypot(sp[0] - vx, sp[1] - vy) * 0.012, 0, 2.2) + 0.5 * fall + 0.6 * hash(j, 2, 7)) }); next++;
    }
  }
  while (out.length < m.times.length) out.push(out[out.length - 1]);
  HANGS.set(m, out); return out;
}
/** Picture `i` of a move from `side`: what the painter is asked for. */
export function pictureOf(m: OneMove, i: number, side: string, staff?: (q: Moment, t: number) => Moment): { fr: FaFrame; o: FaMore; wrist: () => V3; q: Moment } {
  const t = m.times[i], fix = staff ?? ((q: Moment): Moment => q), q = fix(momentOf(m, t, side), t), hang = clothOf(m)[i], h = 1 / 90, at = (u: number): V3 => { const v = m.loop ? ((u % m.long) + m.long) % m.long : clamp(u, 0, m.long), g = moment(fix(momentOf(m, v, side), v), side), k = m.loop ? Math.round((u - v) / m.long) * (m.on ?? 0) : 0; return add(staffOfAnew(g.fr.s, g.fr.x).skull, [k, 0, 0]); };
  const v = t > h || m.loop ? mul(sub(at(t), at(t - h)), 1 / h) : ([0, 0, 0] as V3), l = len(v), skullV = l > 420 ? mul(v, 420 / l) : v;
  return { ...moment(q, side, { hang, skullV, t, ...(m.pit ? { pit: m.pit(t) } : {}) }), q };
}

// --- HOW HE STANDS ----------------------------------------------------------------------------------------------------------------------------------------------
const S0 = MOMENTS.stand, hold = (a: number, b: number, dt: number): number[] => { const out: number[] = []; for (let t = a; t < b - 1e-6; t += dt) out.push(+t.toFixed(4)); return out; };
const HAND: Down = { k: [44.5, 40.2], az: 14, tl: 14 }, POLE: Pole = { foot: [16, -37, 0], way: [-0.1, 0.15], high: 42 };
const STAND: Partial<Body> = { ...S0.pose, short: 0.12, wide: 0.12, seen: 0 }, P0: V3 = [-0.7, 1, 0.5];
const FL = F([-2, 5, 0], 28), FR = F([2, -25, 0], -30);
const still = (): readonly [number, number, number] => [0, 0, 0];
const LOOP = Math.PI * 2, IDLE = 2.6;
/** He hangs away from it, and it breathes: the shoulder is let down, and hitched up again a little too late, like a sack that slips. */
const idle: OneMove = {
  long: IDLE, loop: true, times: hold(0, IDLE, 0.1), root: still,
  body: [[0, { ...STAND, pz: -4.2, roll: -10.4, side: 15.2, bend: 10, pitch: 3 }], [0.95, { ...STAND, pz: -6.6, roll: -12.4, side: 17.6, bend: 13.4, pitch: 3.8, faceUp: 1, twist: 7.6 }], [1.45, { ...STAND, pz: -6.9, roll: -12.7, side: 18, bend: 13.8, pitch: 4, faceUp: 0.6, twist: 7.8 }], [1.85, { ...STAND, pz: -3.3, roll: -9.4, side: 14, bend: 8.6, pitch: 2.2, faceUp: 6, twist: 4.6 }]],
  more: (t, p) => { const a = (t / IDLE) * LOOP; return { heat: p.heat + 0.1 * Math.sin(2 * a), jaw: 0.12 + 0.05 * Math.sin(a), faceTurn: 10 + 6 * Math.sin(a + 0.6) }; },
  arm: [[0, { ...HAND, p: P0 }], [0.95, { ...HAND, tl: 11, az: 14.8, p: [-0.66, 1, 0.38] }], [1.45, { ...HAND, tl: 10.6, az: 15, p: [-0.65, 1, 0.36] }], [1.85, { ...HAND, tl: 17, az: 13.2, p: [-0.74, 1, 0.6] }]],
  feet: [[[0, FL]], [[0, FR]]], staff: [[0, POLE], [1.2, { ...POLE, way: [-0.105, 0.165], high: 41.5 }]],
};

// --- HOW HE WALKS: hand, body, feet, drag ------------------------------------------------------------------------------------------------------------------------
/** How far one round takes him, and how long it is: 2.5 tiles a second, as ever (flesh_fight_rules.gd PACE1). */
export const STRIDE = 106, ROUND = STRIDE / (2.5 * TILE);
const W = MOMENTS, KW: Down = { k: [66.6, 40.1], az: 9.6, tl: 14 }, L1 = F([2, 9, 0], 12), L2 = F([74, 9, 0], 24), R2 = F([82, -20, 0], -26), back = (s: Step): Step => ({ ...s, b: [s.b[0] - STRIDE, s.b[1], s.b[2]] });
const LEG: V3 = [1, 0.2, 0.6], LEGR: V3 = [1, -0.2, 0.6];
/** Where in his round he is: the hand comes down; he has thrown himself on it; both feet are off the floor; they are down; the arm comes off it; it is before him, as far as he can swing it. */
export const WALKS = { hand: 0, on: 0.19, off: 0.27, feet: 0.55, drags: 0.88, swings: 1.16 };
const walk: OneMove = {
  long: ROUND, loop: true, on: STRIDE, root: (t) => [(STRIDE * t) / ROUND, 0, 0],
  times: [0, ...hold(0.045, 0.62, 1 / 24), ...hold(0.62, 0.86, 1 / 14), ...hold(0.88, ROUND - 0.015, 1 / 24)],
  body: [
    // (it has come down, and drags him after it: he falls on it with all he has)
    [0, { px: -17, py: -9, pz: -2.4, pitch: 3, bend: 4, roll: -3, side: -2, twist: -37, faceUp: 8, faceTurn: 6, heat: 1.1, jaw: 0.3, seen: 0 }],
    [0.19, { ...W.walk1.pose, faceTurn: 4, seen: 0 }],
    [0.25, { px: 8, py: -2, pz: -4.5, pitch: 21, bend: 18, roll: 6, side: 8, twist: -22, faceUp: 14 }],
    [0.385, { ...W.walk2.pose, faceTurn: 2 }],
    [0.545, { px: 66, py: -3, pz: -3, pitch: 5, bend: 10, roll: 3, side: 8, twist: 24, faceUp: 10, faceTurn: -8, heat: 1.2 }],
    [0.625, { ...W.walk3.pose }],
    [0.76, { px: 73.5, py: -7, pz: -9, pitch: 14, bend: 17, roll: -7, side: 7, twist: 31, faceUp: 12, faceTurn: -8, heat: 1.2 }],
    [0.87, { px: 74.5, py: -10.5, pz: -10.2, pitch: 13, bend: 16, roll: -18, side: -2, twist: 17, faceUp: 9, faceTurn: 4, heat: 1.35, jaw: 0.5 }],
    [0.97, { ...W.walk4.pose, faceTurn: 14 }],
    [1.16, { ...W.walk5.pose, px: 82, jaw: 0.35 }],
    [1.3, { px: 84.5, py: -10.5, pz: -3.4, pitch: -8, bend: -4, roll: -8, side: -5, twist: -38, faceUp: 4, faceTurn: 8, heat: 1.2 }],
  ],
  arm: [
    [0, { ...KW, p: [-0.1, 1, 0.3], spread: 1.3 }, '!'], [0.1, { ...KW, tl: 10, p: [-0.2, 1, 0.4], spread: 1.2 }], [0.19, { ...KW, tl: 12, p: [-0.3, 1, 0.6], spread: 1.1 }], [0.385, { ...KW, tl: 15, p: [-0.6, 1, 0.5] }], [0.625, { ...KW, tl: 26, p: [-0.5, 0.9, 0.9] }], [0.84, { ...KW, tl: 44, p: [-0.55, 0.6, 1] }],
    [0.9, { w: [54, 45, 30], d: [0.55, 0.45, -0.7], c: 0.02, p: [-0.6, 0.4, 1], spread: 1.2 }], [0.97, { w: [62, 54, 40], d: [0.3, 0.75, -0.6], c: 0.05, p: [-0.6, 0.2, 1], spread: 1.4 }], [1.06, { w: [88, 60, 41], d: [0.62, 0.62, -0.5], c: 0.08, p: [-0.35, 0.7, 0.4], spread: 1.4 }],
    [1.16, { w: [116, 47, 41], d: [0.9, 0.2, -0.32], c: 0.08, p: [0, 1, -0.2], spread: 1.4 }], [1.3, { w: [137, 39, 36], d: [0.9, 0.14, -0.46], c: 0.02, p: [0, 1, 0], spread: 1.4 }],
  ],
  feet: [[
    [0, F([2, 9, 1.2], 12, -10)], [0.09, L1, '!'], [0.2, L1], [0.27, heeled(L1, 38)], [0.385, F([52, 1, 17], 6, -16, LEG)], [0.49, F([71, 7, 7], 20, -14, LEG)], [0.545, L2, '!'], [0.86, L2], [0.98, heeled(L2, 42)], [1.05, F([87, 6, 9], 16, 14, [1, 0, 0.8])], [1.17, F([102, 6, 9], 8, -22, [1, 0, 0.8])], [1.33, F([107, 8, 5], 12, -16, [1, 0, 0.4])],
  ], [
    [0, back(heeled(R2, 14))], [0.19, back(heeled(R2, 50))], [0.225, back(heeled(R2, 64))], [0.29, F([8, -17, 12], -10, 40, LEGR)], [0.385, F([45, -15, 13], -8, -10, LEGR)], [0.51, F([77, -18, 6], -20, -12, LEGR)], [0.575, R2, '!'], [1.24, R2],
  ]],
  // (it catches him twice a round: before him as he lands, and behind him as the arm goes by)
  staff: [
    [0.06, { foot: [-40, -43, 0], way: [0.36, 0.24], high: 41 }], [0.12, { foot: [-37, -41, 3], way: [0.46, 0.16], high: 43 }], [0.19, { foot: [-16, -35, 6], way: [0.42, 0.1], high: 44 }], [0.385, { foot: [20, -37, 14], way: [0.5, 0.12], high: 42 }], [0.51, { foot: [80, -37, 8], way: [0.24, 0.12], high: 41 }], [0.575, { foot: [96, -36, 0], way: [0.12, 0.12], high: 40 }, '!'],
    [0.76, { foot: [96, -36, 0], way: [0.12, 0.14], high: 39 }], [0.95, { foot: [96, -36, 0], way: [0.02, 0.26], high: 38 }], [1.03, { foot: [88, -40, 15], way: [-0.02, 0.24], high: 31 }], [1.12, { foot: [66, -43, 0], way: [0.06, 0.3], high: 39 }, '!'], [1.3, { foot: [66, -43, 0], way: [0.14, 0.3], high: 39 }],
  ],
};

// --- THE SWING, his everyday blow --------------------------------------------------------------------------------------------------------------------------------
/** Another place and way of standing, on this move's floor: turned `deg` to his left about (0, 0), then put at (x, y). */
interface Spot { x: number; y: number; deg: number }
const put = (o: Spot, p: readonly number[]): V3 => { const c = Math.cos(o.deg * D), s = Math.sin(o.deg * D); return [o.x + p[0] * c - p[1] * s, o.y + p[0] * s + p[1] * c, p[2] ?? 0]; };
const stoodAt = (o: Spot): { body: Partial<Body>; hand: Down; feet: [Step, Step]; staff: Pole } => {
  const p = put(o, [STAND.px ?? 0, STAND.py ?? 0]), k = put(o, HAND.k), f = (s: Step): Step => ({ b: put(o, s.b), to: s.to + o.deg, heel: s.heel, knee: s.knee }), v = put({ x: 0, y: 0, deg: o.deg }, POLE.way);
  return { body: { ...STAND, px: p[0], py: p[1], yaw: o.deg, faceTurn: (STAND.faceTurn ?? 0) + o.deg }, hand: { k: [k[0], k[1]], az: HAND.az + o.deg, tl: HAND.tl }, feet: [f(FL), f(FR)], staff: { foot: put(o, POLE.foot), way: [v[0], v[1]], high: POLE.high } };
};
/** The blow lands here (as the old arm's: flesh_fight_rules.gd ARM_HIT); he is caught here; he begins to get up; and he stands. */
export const SWING = { goes: 0.7167, hit: 0.85, down: 1.03, caught: 1.2, up: 1.56, long: 2.1 };
/** (his face goes to you: from the side it is turned right round) */
const E1: Spot = { x: 53, y: -37, deg: -45 }, Z1 = stoodAt(E1);
const shiver = (t: number, a: number, k: number): number => a * (Math.sin(t * 61 + k) * 0.6 + Math.sin(t * 43 + 2 * k) * 0.4), within = (t: number, a: number, b: number): number => clamp((t - a) / 0.07) * clamp((b - t) / 0.04);
/** The same beginning for both: right down, the hand dragged round behind him over the stones, as far as it goes. */
const WIND_B: readonly BodyKey[] = [[0, { ...STAND, seen: 0 }], [0.1, { px: 1, py: -11, pz: -6.5, yaw: 1, pitch: 5, bend: 13, roll: -9, side: 14, twist: 2, faceTurn: 4, heat: 1.1, seen: 0.1 }], [0.3, { px: -3, py: -11, pz: -10.5, yaw: 8, pitch: 11, bend: 18, roll: -15, side: 6, twist: 16, faceTurn: -2, faceUp: 7, heat: 1.3, seen: 0.45 }], [0.52, { ...MOMENTS.wind.pose, faceTurn: 0, seen: 0.73, short: 0.2, jaw: 0.45 }]];
const WIND_A: readonly ArmKey[] = [[0, { ...HAND, p: P0 }], [0.1, { ...HAND, tl: 20, p: P0 }], [0.22, { k: [31, 58], az: 48, tl: 24, p: [-0.7, 0.8, 0.7] }], [0.33, { k: [-4, 62], az: 100, tl: 22, p: [-0.5, 0.6, 0.9] }], [0.43, { k: [-39, 42], az: 160, tl: 18, p: [-0.2, 0.7, 0.9] }], [0.52, { k: [-62.6, 3.4], az: 221.6, tl: 14, p: [0, 0.8, 0.9], spread: 1.25 }]];
const LW = F([-22, 6, 0], 70), RW = F([16, -18, 0], 4), SW: Pole = { foot: [17, -36, 0], way: [0.2, 0.03], high: 35 };
const WIND_F: readonly [readonly FootKey[], readonly FootKey[]] = [[[0, FL], [0.13, FL], [0.22, F([-14, 7, 5], 50, 24)], [0.31, LW, '!']], [[0, FR], [0.31, FR], [0.4, F([10, -20, 5], -10, 20)], [0.48, RW, '!']]];
const WIND_S: readonly PoleKey[] = [[0, POLE], [0.3, { ...SW, way: [0.04, 0.1], high: 39 }], [0.52, SW]];
const swing: OneMove = {
  long: SWING.long, from: 0, to: E1.deg,
  times: [...hold(0, 0.6, 1 / 15), 0.65, 0.6833, 0.7167, 0.75, 0.7833, 0.8167, 0.85, 0.8833, 0.9167, 0.95, 0.9833, 1.0167, 1.05, 1.0833, 1.125, 1.1667, 1.2167, 1.28, 1.36, 1.44, 1.52, 1.58, 1.64, 1.7, 1.7667, 1.8333, 1.9, 1.9667, 2.0333],
  root: (t) => { const k = clamp((t - 0.85) / 0.36), u = 1 - (1 - k) ** 2, v = clamp((t - 1.6) / 0.45); return [E1.x * (0.72 * u + 0.28 * v), E1.y * (0.8 * u + 0.2 * v), t >= SWING.long - 1e-6 ? E1.deg : 0]; },
  body: [...WIND_B,
    [0.64, { px: -3, py: -10, pz: -17, yaw: 12, pitch: 20, bend: 27, roll: -16, side: 4, twist: 13, faceTurn: 0, seen: 0.73, heat: 1.6, jaw: 0.6 }],
    // (the hips go first, his chest after them, and only then does it come)
    [0.7167, { px: -4, py: -10, pz: -14.5, yaw: 2, pitch: 11, bend: 17, roll: -17, side: 0, twist: 18, faceTurn: 0, seen: 0.7, heat: 1.75, jaw: 0.75 }],
    [0.7833, { px: -10, py: -9.5, pz: -11.5, yaw: 0, pitch: -6, bend: 0, roll: -17, side: -7, twist: 6, heat: 1.8, seen: 0.64 }],
    [0.85, { ...MOMENTS.swing2.pose, px: -13, pz: -11, pitch: -19, bend: -12, faceTurn: 0, seen: 0.58 }],
    [0.9167, { px: 2, py: -10, pz: -7, yaw: -20, pitch: 4, bend: -3, roll: -6, side: -4, twist: -12, faceTurn: 0, seen: 0.68, faceUp: 10, heat: 1.75, jaw: 1 }],
    [1.0, { ...MOMENTS.swing3.pose, faceTurn: -4, seen: 0.7 }],
    [1.1, { px: 36, py: -25, pz: -10, yaw: -57, pitch: 17, bend: 14, roll: 9, side: 6, twist: 0, faceTurn: -10, seen: 0.75, heat: 1.2, jaw: 0.9 }],
    [1.2, { ...MOMENTS.swing4.pose, faceTurn: -12, seen: 0.8, pz: -14.5, bend: 21, short: 0.05 }],
    [1.3, { px: 40.5, py: -34, pz: -12.6, yaw: -66, pitch: 2, bend: 15, roll: 12, side: 10, twist: 4, faceTurn: -12, seen: 0.8, heat: 0.7, jaw: 0.6 }],
    [1.42, { px: 40.5, py: -34.5, pz: -14, bend: 19, faceUp: 0, heat: 0.75, jaw: 0.3 }],
    [1.56, { px: 40, py: -35, pz: -12.5, yaw: -66, pitch: 3, bend: 15, roll: 12, side: 10, twist: 4, faceTurn: -14, faceUp: 6, seen: 0.7, heat: 0.9, jaw: 0.5 }],
    // (up on the staff, and the arm after him: he hangs away from it with all he has)
    [1.72, { px: 42, py: -41, pz: -9, yaw: -61, pitch: 5, bend: 11, roll: -6, side: 2, twist: 10, faceTurn: -30, faceUp: 6, seen: 0.35, heat: 1.2, jaw: 0.5 }],
    [1.88, { px: 44, py: -45, pz: -5, yaw: -50, pitch: 2, bend: 8, roll: -20, side: 10, twist: 8, faceTurn: -36, seen: 0.1, heat: 1.2 }],
    [SWING.long, { ...Z1.body, seen: 0 }],
  ],
  more: (t, p) => { const k = within(t, 0.46, 0.7); return { pz: p.pz + shiver(t, 0.5, 3) * k, roll: p.roll + shiver(t, 0.8, 1) * k, bend: p.bend + shiver(t, 0.8, 5) * k + 1.6 * Math.sin(t * 13) * within(t, 1.26, 1.62) }; },
  arm: [...WIND_A, [0.7, { k: [-63, 3], az: 222, tl: 20, p: [0, 0.8, 0.9], spread: 1.25 }],
    [0.75, { w: [-45, 38, 19], d: [-0.86, 0.5, -0.1], c: 0, p: [-0.2, 0.6, 1], spread: 1.35 }], [0.7833, { w: [-12, 64, 22], d: [-0.2, 0.97, -0.1], c: 0, p: [-0.4, 0.5, 1], spread: 1.4 }], [0.8167, { w: [32, 50, 24], d: [0.62, 0.78, -0.1], c: 0, p: [-0.2, 0.5, 1], spread: 1.4 }],
    [0.85, { w: [60, 2, 24], d: [0.97, 0.2, -0.1], c: 0, p: [0, 0.5, 1], spread: 1.4 }], [0.8833, { w: [70, -20, 24], d: [0.98, 0.0, -0.1], c: 0, p: [0.1, 0.5, 1], spread: 1.4 }], [1.0, { w: [92, -54, 23], d: [0.94, -0.3, -0.12], c: 0, p: [0.2, 0.6, 1], spread: 1.4 }],
    [1.06, { k: [120, -80], az: -25, tl: 16, p: [0.2, 0.5, 0.7], spread: 1.25 }, '!'], [1.2, { k: [121.6, -86.7], az: -30.5, tl: 12, p: [0.2, 0.5, 0.7], spread: 1.1 }], [1.6, { k: [121.6, -86.7], az: -30.5, tl: 13, p: [0.2, 0.5, 0.7] }],
    [1.72, { k: [121, -83], az: -28, tl: 26, p: [0.1, 0.4, 1] }], [1.95, { k: [Z1.hand.k[0] + 1, Z1.hand.k[1] - 4], az: Z1.hand.az, tl: 20, p: [-0.1, 1, 0.7] }], [SWING.long, { ...Z1.hand, p: put({ x: 0, y: 0, deg: -45 }, P0) }]],
  feet: [[...WIND_F[0], [0.66, LW], [0.72, F([0, 8, 6], 40, 10)], [0.78, F([14, 8, 0], 12, -18)], [0.86, F([14, 8, 0], 12, -20)], [0.92, F([14, 8, 0], -8, 20)], [1.0, heeled(F([10, 10, 0], -34, 0), 72, [0.6, -0.4, -0.8])], [1.08, F([20, 2, 7], -50, 74, [0.5, -0.4, -0.9])], [1.18, F([35, -14, 5], -62, 72, [0.3, -0.4, -1]), '!'], [1.6, F([35, -14, 5], -62, 72, [0.3, -0.4, -1])], [1.7, F([40, -22, 5], -40, 30, [0.7, -0.4, -0.3])], [1.8, Z1.feet[0], '!']],
    [...WIND_F[1], [0.74, RW], [0.8, F([-4, -22, 5], -18, 24)], [0.85, F([-20, -22, 0], -34), '!'], [0.89, F([-20, -22, 0], -34)], [0.95, F([10, -30, 9], -40, 10)], [1.01, F([34, -34, 0], -44), '!'], [1.06, F([34, -34, 0], -44)], [1.11, F([41, -46, 5], -60, 14)], [1.16, F([46, -56, 0], -72), '!'], [1.76, F([46, -56, 0], -72)], [1.84, F([46, -62, 4], -73, 16)], [1.92, Z1.feet[1], '!']]],
  staff: [...WIND_S, [0.68, SW], [0.76, { foot: [4, -36, 9], way: [-0.6, -0.1], high: 35 }], [0.85, { foot: [-6, -34, 14], way: [-0.85, -0.12, 0.42], high: 36 }], [0.95, { foot: [14, -44, 12], way: [-0.83, -0.11, 0.48], high: 37 }], [1.04, { foot: [24, -52, 9], way: [-1.0, -0.1], high: 39 }], [1.14, { foot: [12, -58, 0], way: [0.05, 0.2], high: 45 }, '!'],
    [1.22, { foot: [12, -58, 0], way: [0.16, 0.26], high: 48 }], [1.6, { foot: [12, -58, 0], way: [0.17, 0.24], high: 47 }], [1.78, { foot: [12, -58, 0], way: [0.22, 0.16], high: 46 }], [1.86, { foot: [22, -66, 6], way: [0.05, 0.05], high: 43 }], [1.96, Z1.staff, '!']],
};

// --- THE THROW, the rare great one ---------------------------------------------------------------------------------------------------------------------------------
/** It lands here; he after it; he lies till here; and he stands. */
export const THROW = { bow: 0.94, goes: 1.0167, hit: 1.15, falls: 1.25, lies: 3.2, long: 4.2 };
const E2: Spot = { x: 72.8, y: 2.9, deg: -45 }, Z2 = stoodAt(E2), KT: Down = { k: [132.7, -0.1], az: -28, tl: 8 }, LIES = MOMENTS.throw4.pose;
const throw_: OneMove = {
  long: THROW.long, from: 0, to: E2.deg,
  times: [...hold(0, 0.6, 1 / 15), ...hold(0.6, 0.98, 1 / 20), 0.9833, 1.0167, 1.05, 1.0833, 1.1167, 1.15, 1.1833, 1.2167, 1.25, 1.2833, 1.3167, 1.35, 1.4, 1.46, 1.54, ...hold(1.64, 3.1, 0.13), ...hold(3.1, 3.4, 0.0667), ...hold(3.4, 4.17, 1 / 18)],
  root: (t) => { const k = clamp((t - 1.02) / 0.24), v = clamp((t - 3.3) / 0.7); return [E2.x * (0.5 * k + 0.5 * v * v * (3 - 2 * v)), E2.y * v, t >= THROW.long - 1e-6 ? E2.deg : 0]; },
  body: [...WIND_B,
    [0.6, { px: -7, py: -9, pz: -15.5, yaw: 9, pitch: 17, bend: 23, roll: -17, side: 6, twist: 8, faceTurn: 0, seen: 0.76, heat: 1.6, jaw: 0.6 }],
    // (he gets under it: legs, then back; it hangs down there till he is nearly up)
    [0.76, { px: -5, py: -9, pz: -8, yaw: 2, pitch: 2, bend: 2, roll: -18, side: 0, twist: 10, faceTurn: 0, faceUp: 9, seen: 0.82, heat: 1.7, jaw: 0.7 }],
    [0.94, { ...MOMENTS.throw2.pose, faceTurn: 0, seen: 0.89 }],
    [1.0167, { px: 2, py: -3, pz: 5, yaw: -10, pitch: -21, bend: -29, roll: -6, side: -8, twist: -4, faceTurn: 0, faceUp: 10, seen: 0.89, heat: 2, jaw: 0.95 }],
    [1.0667, { px: 6, py: -2, pz: 15, yaw: -8, pitch: 4, bend: -16, roll: -3, side: -6, twist: -26, faceTurn: 0, faceUp: 12, seen: 0.89, heat: 2, jaw: 1 }],
    [1.1167, { ...MOMENTS.throw3.pose, faceTurn: 0, seen: 0.89 }],
    [1.15, { px: 24, py: 0, pz: 28, yaw: -5, pitch: 47, bend: 15, roll: 0, side: -4, twist: -44, faceTurn: 0, faceUp: 20, seen: 0.6, heat: 2.1, jaw: 1 }],
    [1.25, { ...LIES, faceTurn: 0, pz: -23, seen: 0.1, jaw: 1 }, '!'],
    [1.31, { px: 35, pz: -17.5, pitch: 60, bend: 4, faceUp: 28, twist: -15, heat: 1.2 }],
    [1.39, { ...LIES, px: 35, pz: -23, pitch: 67, bend: 11, faceUp: 14, faceTurn: 0, seen: 0, heat: 0.7, jaw: 0.6 }],
    [1.8, { px: 35, pz: -22.4, pitch: 66, bend: 12, faceUp: -4, twist: -14, heat: 0.45, jaw: 0.3, eyes: 0.8 }],
    // (he tries it once, and it does not let him)
    [2.15, { px: 35.6, pz: -20.6, pitch: 60, bend: 2, faceUp: 26, twist: -18, heat: 0.95, jaw: 0.7, eyes: 1.6 }],
    [2.32, { px: 35.6, pz: -20.4, pitch: 60, bend: 1, faceUp: 28, twist: -18, heat: 1 }],
    [2.47, { px: 35, pz: -23, pitch: 67, bend: 13, faceUp: -2, twist: -13, heat: 0.5, jaw: 0.4, eyes: 0.8 }, '!'],
    [2.8, { px: 35, pz: -22, pitch: 65, bend: 10, faceUp: 0, heat: 0.6, seen: 0 }],
    [3.05, { px: 35, pz: -22.6, pitch: 66, bend: 12, faceUp: 4, faceTurn: 0, twist: -14, roll: 0, side: 0, yaw: -4, heat: 0.7, jaw: 0.4, eyes: 1.2, short: 0.05 }],
    // (up along it: hand over hand up his staff, his knees under him, all his weight on the great hand)
    [3.35, { px: 44, py: -2, pz: -18, pitch: 48, bend: 20, faceUp: 18, yaw: -14, twist: -20, roll: 4, side: 4, heat: 1.1, jaw: 0.7 }],
    [3.62, { px: 56, py: -4, pz: -14, pitch: 32, bend: 26, faceUp: 10, yaw: -28, faceTurn: -20, twist: -10, roll: 6, side: 8, heat: 1.2, jaw: 0.6 }],
    [3.9, { px: 64, py: -5, pz: -7, pitch: 12, bend: 17, yaw: -40, faceTurn: -32, twist: 4, roll: -4, side: 12, faceUp: 6, heat: 1.1, short: 0.12 }],
    [THROW.long, { ...Z2.body, seen: 0 }],
  ],
  more: (t, p) => { const k = within(t, 0.46, 1.03); return { pz: p.pz + shiver(t, 0.5, 3) * k, roll: p.roll + shiver(t, 0.9, 1) * k, bend: p.bend + shiver(t, 0.9, 5) * k + 1.3 * Math.sin(t * 7) * within(t, 1.5, 3.1) }; },
  arm: [...WIND_A, [0.62, { k: [-63, 3], az: 222, tl: 22, p: [0, 0.8, 0.9], spread: 1.25 }],
    [0.7, { w: [-49, 21, 25], d: [-0.8, -0.35, -0.5], c: 0.04, p: [-0.1, 0.9, 0.7], spread: 1.25, palm: 0 }], [0.82, { w: [-54, 24, 56], d: [-0.9, -0.1, 0.1], c: 0.06, p: [-0.3, 1, 0.2], spread: 1.3, palm: 0.5 }], [0.94, { w: [-46, 22, 88], d: [-0.7, 0, 0.75], c: 0.06, p: [-0.4, 1, -0.3], spread: 1.35, palm: 1 }],
    [1.0167, { w: [-41, 22, 97], d: [-0.62, 0, 0.8], c: 0.02, p: [-0.4, 1, -0.3], spread: 1.4, palm: 1 }], [1.05, { w: [-22, 22, 118], d: [-0.2, 0, 1], c: 0, p: [-0.4, 1, 0], spread: 1.4, palm: 0.5 }], [1.0833, { w: [24, 17, 130], d: [0.5, 0, 0.8], c: 0, p: [-0.3, 1, 0.2], spread: 1.4, palm: 0 }], [1.1167, { w: [78, 10, 98], d: [0.95, 0, -0.05], c: 0, p: [-0.3, 1, 0.3], spread: 1.4, palm: 0 }],
    [1.15, { ...KT, p: [0, 0.8, 1], spread: 1.35 }, '!'], [1.25, { ...KT, tl: 6, spread: 1.35, p: [0, 0.8, 1] }], [2.1, { ...KT, spread: 1.25, p: [0, 0.8, 1] }], [2.32, { ...KT, tl: 13, spread: 1.15, p: [-0.05, 0.8, 1] }], [2.5, { ...KT, spread: 1.25, p: [0, 0.8, 1] }], [3.1, { ...KT, p: [0, 0.8, 1], spread: 1.2 }], [3.62, { ...KT, az: -30, tl: 12, p: [-0.3, 0.5, 1], spread: 1.12 }], [THROW.long, { ...Z2.hand, p: put({ x: 0, y: 0, deg: -45 }, P0), spread: 1.1 }]],
  feet: [[...WIND_F[0], [0.74, LW], [0.94, F([-14, 8, 7], 30, 55)], [1.03, F([-14, 8, 9], 14, 62)], [1.1167, F([-22, 9, 37], 16, 74, [0.6, 0.3, -1])], [1.15, F([-4, 10, 42], 16, 80, [0.6, 0.3, -1])], [1.19, F([-5, 11, 28], 16, 80, [0.6, 0.3, -1])], [1.27, F([-5, 12, 9], 14, 76, [0.4, 0.3, -1]), '!'], [1.33, F([-5, 12, 12], 14, 70, [0.4, 0.3, -1])], [1.4, F([-5, 12, 9], 14, 76, [0.4, 0.3, -1]), '!'], [3.06, F([-5, 12, 9], 14, 76, [0.4, 0.3, -1])], [3.28, F([14, 12, 7], 0, 60, [0.8, 0.2, -0.6])], [3.5, F([40, 6, 5], -16, 40, [1, -0.2, -0.2])], [3.62, Z2.feet[0], '!']],
    [...WIND_F[1], [0.8, RW], [0.94, F([12, -12, 4], -4, 30)], [1.03, F([12, -12, 7], -4, 50)], [1.1167, F([-11, -9, 26], -6, 66, [0.8, -0.2, -0.6])], [1.15, F([2, -10, 36], -10, 76, [0.8, -0.2, -0.6])], [1.19, F([0, -10, 25], -12, 76, [0.8, -0.2, -0.6])], [1.29, F([-2, -11, 8], -14, 74, [0.4, -0.3, -1]), '!'], [1.35, F([-2, -11, 10], -14, 70, [0.4, -0.3, -1])], [1.42, F([-2, -11, 8], -14, 74, [0.4, -0.3, -1]), '!'], [3.24, F([-2, -11, 8], -14, 74, [0.4, -0.3, -1])], [3.48, F([22, -14, 8], -40, 56, [0.8, -0.4, -0.4])], [3.74, F([46, -20, 5], -60, 26, [0.8, -0.6, 0])], [3.86, Z2.feet[1], '!']]],
  staff: [...WIND_S, [0.68, SW], [0.8, { foot: [22, -36, 0], way: [0.1, 0.02], high: 40 }], [0.94, { foot: [34, -36, 6], way: [0.4, -0.1], high: 38 }], [1.0167, { foot: [36, -38, 12], way: [0.3, -0.1], high: 38 }], [1.1167, { foot: [2, -44, 30], way: [-0.62, -0.14, 0.72], high: 40 }], [1.17, { foot: [0, -38, 26], way: [0.8, -0.3], high: 41 }], [1.27, { foot: [8, -30, 4], way: [0.86, -0.42, 0.1], high: 42 }, '!'],
    [3.2, { foot: [8, -30, 4], way: [0.86, -0.42, 0.1], high: 42 }], [3.42, { foot: [40, -38, 6], way: [1.2, -0.5], high: 40 }], [3.56, { ...Z2.staff, way: [0.2, -0.1], high: 40 }, '!'], [THROW.long, Z2.staff]],
};

// --- FROM ONE THING TO THE NEXT ------------------------------------------------------------------------------------------------------------------------------------
/** HE SETS OFF: he leans out over the hand that stands beside him, and throws himself past it; from where he comes down he walks (`walk` from `into` on). */
export const SETS_OFF = { long: 0.6, into: WALKS.feet + 0.075 };
const BY = 66.6 - 44.5, fro = (s: Step): Step => ({ ...s, b: [s.b[0] - BY, s.b[1], s.b[2]] });
const off: OneMove = {
  from: 0, to: ['walk', SETS_OFF.into], long: SETS_OFF.long, times: hold(0, SETS_OFF.long - 0.01, 1 / 24), root: (t) => { const k = clamp((t - 0.12) / 0.48); return [((STRIDE * SETS_OFF.into) / ROUND - BY) * k, 0, 0]; },
  body: [[0, { ...STAND, seen: 0 }], [0.07, { px: -3, py: -9, pz: -7, pitch: -2, bend: 8, roll: -8, side: 12, twist: 0, faceTurn: 6 }], [0.19, { px: 0, py: -4, pz: -8.5, pitch: 22, bend: 21, roll: 3, side: 8, twist: -20, faceUp: 14, faceTurn: 3, heat: 1.2, jaw: 0.4 }], [0.36, { ...W.walk2.pose, px: 17, faceTurn: 2 }],
    [0.515, { px: 44, py: -3, pz: -3, pitch: 5, bend: 10, roll: 3, side: 8, twist: 24, faceUp: 10, faceTurn: -8, heat: 1.2 }], [0.6, { ...W.walk3.pose, px: 72 - BY }]],
  arm: [[0, { ...HAND, p: P0 }], [0.19, { ...HAND, tl: 11, p: [-0.4, 1, 0.6] }], [0.36, { ...HAND, az: 11, tl: 15, p: [-0.6, 1, 0.5] }], [0.6, { ...KW, k: [66.6 - BY, 40.1], tl: 26, p: [-0.5, 0.9, 0.9] }]],
  feet: [[[0, FL], [0.17, FL], [0.235, heeled(FL, 40)], [0.36, F([30, 1, 17], 6, -16, LEG)], [0.46, F([48, 7, 7], 20, -14, LEG)], [0.515, fro(L2), '!']], [[0, FR], [0.13, FR], [0.2, heeled(FR, 46)], [0.27, F([6, -21, 10], -16, 36, LEGR)], [0.36, F([23, -16, 13], -8, -10, LEGR)], [0.48, F([54, -18, 6], -20, -12, LEGR)], [0.545, fro(R2), '!']]],
  staff: [[0, POLE], [0.17, { ...POLE, way: [0.16, 0.12], high: 42 }], [0.24, { foot: [18, -37, 5], way: [0.34, 0.1], high: 43 }], [0.36, { foot: [22, -37, 13], way: [0.4, 0.12], high: 42 }], [0.48, { foot: [58, -37, 8], way: [0.24, 0.12], high: 41 }], [0.545, { foot: [96 - BY, -36, 0], way: [0.12, 0.12], high: 40 }, '!']],
};
/** HE STOPS: out of his walk as the arm is before him (`walk` till `out`): he lets it fall, and stands beside it. */
export const HALTS = { out: WALKS.swings, long: 0.56 };
const E3: Spot = { x: 89.5, y: 0.8, deg: 0 }, Z3 = stoodAt(E3), G5 = { ...W.walk5.pose, px: 82, jaw: 0.35 };
const halt: OneMove = {
  from: ['walk', HALTS.out], to: 0, long: HALTS.long, times: hold(0, HALTS.long - 0.01, 1 / 20), root: (t) => { const k = clamp(t / 0.4), a = (STRIDE * HALTS.out) / ROUND; return [a + (E3.x - a) * k, E3.y * k, 0]; },
  body: [[0, { ...G5, seen: 0 }], [0.13, { px: 83, py: -11, pz: -4.5, pitch: -10, bend: -4, roll: -10, side: -2, twist: -24, faceUp: 3, faceTurn: 8 }], [0.27, { px: 86, py: -9, pz: -9, pitch: 6, bend: 16, roll: -6, side: 12, twist: -2, faceUp: 0, faceTurn: 9, heat: 1 }], [HALTS.long, { ...Z3.body, seen: 0 }]],
  arm: [[0, { w: [116, 47, 41], d: [0.9, 0.2, -0.32], c: 0.08, p: [0, 1, -0.2], spread: 1.4 }], [0.1, { w: [114, 42, 33], d: [0.88, 0.2, -0.44], c: 0.02, p: [-0.2, 1, 0], spread: 1.35 }], [0.17, { ...Z3.hand, p: [-0.4, 1, 0.3], spread: 1.25 }, '!'], [0.27, { ...Z3.hand, tl: 10, p: [-0.6, 1, 0.4], spread: 1.12 }], [HALTS.long, { ...Z3.hand, p: P0, spread: 1.1 }]],
  feet: [[[0, F([102, 6, 9], 8, -22, [1, 0, 0.8])], [0.17, Z3.feet[0], '!']], [[0, R2], [0.24, R2], [0.31, F([88, -23, 4], -28, 14)], [0.38, Z3.feet[1], '!']]],
  staff: [[0, { foot: [66, -43, 0], way: [0.08, 0.3], high: 39 }], [0.2, { foot: [66, -43, 0], way: [0.2, 0.26], high: 40 }], [0.31, { foot: [88, -40, 9], way: [0.06, 0.2], high: 41 }], [0.42, Z3.staff, '!']],
};
/** HE TURNS, an eighth at a time, ROUND THE HAND THAT STANDS: he walks round it. Told on the floor of the way he will look: `S` 1 to his left, -1 to his right. */
export const TURNS = { long: 0.44 };
const about = (deg: number): Spot => { const p = put({ x: 0, y: 0, deg }, HAND.k); return { x: HAND.k[0] - p[0], y: HAND.k[1] - p[1], deg }; };
const turnBy = (S: 1 | -1): OneMove => {
  const A = stoodAt(about(-45 * S)), M = stoodAt(about(-24 * S)), Z = stoodAt(about(0)), one = S > 0 ? 1 : 0, two = 1 - one, a = about(-45 * S), mid = (u: Step, v: Step, k: number, to: number): Step => ({ b: [u.b[0] + (v.b[0] - u.b[0]) * k, u.b[1] + (v.b[1] - u.b[1]) * k, 6.5], to: u.to + (v.to - u.to) * to, heel: 22, knee: norm(kneeOf(u.to + (v.to - u.to) * to), [1, 0, 0]) });
  const f1: readonly FootKey[] = [[0, A.feet[one]], [0.05, A.feet[one]], [0.13, mid(A.feet[one], Z.feet[one], 0.55, 0.6)], [0.2, Z.feet[one], '!']], f2: readonly FootKey[] = [[0, A.feet[two]], [0.16, A.feet[two]], [0.25, { ...mid(A.feet[two], Z.feet[two], 0.62, 0.5), b: [mid(A.feet[two], Z.feet[two], 0.62, 0.5).b[0], mid(A.feet[two], Z.feet[two], 0.62, 0.5).b[1], 4.5] }], [0.35, Z.feet[two], '!']];
  return {
    from: -45 * S, to: 0, long: TURNS.long, times: hold(0, TURNS.long - 0.01, 0.055), root: (t) => { const k = clamp((t - 0.04) / 0.32), v = k * k * (3 - 2 * k); return [a.x * (1 - v), a.y * (1 - v), 0]; },
    body: [[0, { ...A.body, seen: 0 }], [0.2, { ...M.body, pz: -9.5, roll: -4 - 4 * S, side: 9, pitch: 9, bend: 17, faceTurn: 6, heat: 1.15, yaw: -20 * S }], [TURNS.long, { ...Z.body, seen: 0 }]],
    arm: [[0, { ...A.hand, p: put({ x: 0, y: 0, deg: -45 * S }, P0) }], [0.1, { ...A.hand, az: A.hand.az + 6 * S, tl: 26 }], [0.32, { ...Z.hand, az: Z.hand.az - 3 * S, tl: 24, p: P0 }], [TURNS.long, { ...Z.hand, p: P0 }]],
    feet: (S > 0 ? [f2, f1] : [f1, f2]) as readonly [readonly FootKey[], readonly FootKey[]],
    staff: [[0, A.staff], [0.03, A.staff], [0.17, { foot: [(A.staff.foot[0] + Z.staff.foot[0]) / 2, (A.staff.foot[1] + Z.staff.foot[1]) / 2, 9], way: M.staff.way, high: 42 }], [0.3, Z.staff, '!']],
  };
};
// --- ACT ONE'S OTHER MOVES -----------------------------------------------------------------------------------------------------------------------------------------
/** Where he stands again without moving the hand that lies at `k`: turned an eighth to his right behind it. */
const behindIt = (k: readonly [number, number]): Spot => ({ x: k[0] - 59.89, y: k[1] + 3.04, deg: -45 });
const smooth = (k: number): number => { const v = clamp(k); return v * v * (3 - 2 * v); };
const vee = (keys: readonly (readonly [number, V3])[]): ((t: number) => V3) => { const f = [0, 1, 2].map((d) => through(keys.map(([t, v]) => [t, v[d]] as Key1))); return (t) => norm(f.map((g) => g(t)) as unknown as V3); };
/** THE RIB: the arm goes up over him (it all but presses him down), the hand closes on the widest of the ribs over his hood, breaks it off and draws it out of his back, longer and longer; flung, it
 * takes the arm with it, and the arm him. Off; out; it leaves his hand; the hand is down again; and he stands. */
export const RIB = { off: 0.5, out: 0.72, goes: 1.0, down: 1.2, long: 2.0 };
const KR: readonly [number, number] = [96, -3], E4 = behindIt(KR), Z4 = stoodAt(E4), LRib = F([16, 9, 0], 0, -14), LRibF = F([16, 9, 0], -8);
const ribWay = vee([[0.5, [-0.2, 0.4, 0.9]], [0.66, [0.35, 0.2, 0.9]], [0.78, [0.95, -0.05, 0.3]], [0.9, [1, -0.08, 0.06]], [1.0, [1, 0, -0.08]]]), ribLong = through([[0.5, 0.42], [0.58, 0.6], [0.72, 1]]);
const rib: OneMove = {
  long: RIB.long, from: 0, to: E4.deg, times: [...hold(0, 0.9, 1 / 18), 0.9167, 0.95, 0.975, 1.0, 1.0333, 1.0667, 1.1, 1.15, 1.2, 1.25, 1.32, 1.4, 1.5, ...hold(1.58, RIB.long - 0.01, 1 / 16)],
  root: (t) => { const k = clamp((t - 0.98) / 0.24), v = clamp((t - 1.5) / 0.4); return [E4.x * (0.6 * smooth(k) + 0.4 * v), E4.y * v, t >= RIB.long - 1e-6 ? E4.deg : 0]; },
  body: [[0, { ...STAND, seen: 0 }], [0.1, { px: 1, py: -9, pz: -8.5, pitch: 7, bend: 15, roll: -7, side: 12, twist: 4, faceTurn: 8, heat: 1.1 }], [0.22, { px: 0, py: -12, pz: -5, pitch: -2, bend: 4, roll: -14, side: 8, twist: 10, heat: 1.2 }],
    [0.38, { px: -1, py: -13, pz: -9, pitch: 3, bend: 11, roll: -13, side: 17, twist: 14, faceUp: 8, faceTilt: -12, heat: 1.3, jaw: 0.4, seen: 0.2 }], [0.49, { px: -1, py: -13.5, pz: -11, pitch: 5, bend: 15, side: 20, roll: -13, faceTilt: -20, heat: 1.4, jaw: 0.6 }],
    [0.57, { px: -3, py: -13, pz: -4, pitch: -4, bend: -3, side: 5, roll: -17, faceTilt: 5, twist: 16, jaw: 1, heat: 1.8 }, '<'], [0.72, { px: -7, py: -12, pz: -5, pitch: -14, bend: -14, roll: -13, side: -3, twist: 28, yaw: 8, faceTurn: -6, faceTilt: 0, seen: 0.45 }],
    [0.92, { px: -10, py: -11, pz: -8, pitch: -19, bend: -22, roll: -12, side: -4, twist: 36, yaw: 12, faceTurn: -14, seen: 0.5, heat: 1.95, jaw: 0.8, eyes: 2 }], [1.0, { px: 5, py: -7, pz: -4, pitch: 14, bend: 6, roll: -5, side: 0, twist: -20, yaw: -6, faceTurn: 0, seen: 0.4, heat: 2, jaw: 1 }],
    [1.1, { px: 19, py: -4, pz: -7, pitch: 33, bend: 17, roll: 2, side: 2, twist: -36, yaw: -18, faceUp: 14, seen: 0.2 }], [1.22, { px: 27, py: -3, pz: -16, pitch: 36, bend: 29, twist: -24, yaw: -26, seen: 0, heat: 1.4, jaw: 0.8 }, '!'], [1.36, { px: 27, py: -3, pz: -13.5, pitch: 31, bend: 23, heat: 1.1, jaw: 0.5, eyes: 1.4 }],
    [1.62, { px: E4.x - 12, py: E4.y - 7, pz: -12.5, pitch: 25, bend: 23, yaw: -33, faceTurn: -24, twist: -8, roll: 4, side: 9, faceUp: 8 }], [1.8, { px: E4.x - 8, py: E4.y - 8, pz: -7, pitch: 11, bend: 16, yaw: -41, faceTurn: -33, twist: 4, roll: -5, side: 13, faceUp: 5 }], [RIB.long, { ...Z4.body, eyes: REST.eyes, faceTilt: 0, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.36, 0.5) + within(t, 0.78, 0.95); return { pz: p.pz + shiver(t, 0.6, 3) * k, bend: p.bend + shiver(t, 1.1, 5) * k, roll: p.roll + shiver(t, 0.8, 1) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.1, { ...HAND, tl: 24, p: P0 }], [0.2, { w: [24, 31, 36], d: [0.2, -0.2, -0.9], c: 0.12, p: [-0.3, 1, 0.4], spread: 1.15 }], [0.32, { w: [9, 28, 56], d: [-0.1, -0.5, 0.8], c: 0.35, p: [0.1, 1, 0.5] }], [0.4, { w: [8, 23, 54], d: [-0.3, -0.75, 0.55], c: 0.7, p: [0.1, 1, 0.6] }], [0.49, { w: [7, 23, 51], d: [-0.3, -0.75, 0.5], c: 1, p: [0.1, 1, 0.7] }],
    [0.57, { w: [2, 34, 68], d: [-0.35, -0.2, 1], c: 1, p: [0, 1, 0.3] }], [0.68, { w: [-6, 40, 82], d: [-0.4, 0.05, 0.9], c: 1, p: [-0.2, 1, 0.1] }], [0.78, { w: [-34, 40, 64], d: [-0.3, 0.1, 0.95], c: 1, p: [-0.5, 1, -0.2] }], [0.92, { w: [-47, 34, 47], d: [-0.25, 0.05, 0.95], c: 1, p: [-0.6, 1, -0.1] }], [0.965, { w: [-22, 30, 72], d: [0.1, 0, 1], c: 1, p: [-0.4, 1, -0.1] }],
    [1.0, { w: [54, 6, 64], d: [0.95, -0.05, 0.05], c: 0.35, p: [0, 1, 0.2] }], [1.05, { w: [70, -2, 46], d: [0.9, -0.15, -0.35], c: 0, p: [0.1, 0.9, 0.5], spread: 1.35 }], [1.2, { k: KR, az: -26, tl: 10, p: [0, 0.8, 0.9], spread: 1.3 }, '!'], [1.5, { k: KR, az: -28, tl: 9, p: [-0.1, 0.7, 1], spread: 1.2 }], [RIB.long, { ...Z4.hand, p: put({ x: 0, y: 0, deg: -45 }, P0), spread: 1.1 }]],
  feet: [[[0, FL], [0.56, FL], [0.63, F([6, 8, 7], 14, 6)], [0.7, LRib, '!'], [0.95, LRib], [1.02, LRibF], [1.44, LRibF], [1.54, F([24, 7, 5], -24, 14)], [1.64, Z4.feet[0], '!']], [[0, FR], [0.95, FR], [1.06, heeled(FR, 52)], [1.14, F([8, -22, 6], -36, 30)], [1.21, Z4.feet[1], '!']]],
  staff: [[0, POLE], [0.4, { ...POLE, way: [-0.12, 0.2], high: 40 }], [0.9, { ...POLE, way: [-0.3, 0.16], high: 42 }], [1.06, { ...POLE, way: [0.3, 0.24], high: 44 }], [1.22, { ...POLE, way: [0.55, 0.34], high: 42 }], [1.5, { ...POLE, way: [0.42, 0.24], high: 43 }], [1.62, { foot: [15, -37, 5], way: [0.2, 0.1], high: 43 }], [1.72, Z4.staff, '!']],
  bone: (t) => (t >= RIB.off - 0.001 && t < RIB.goes - 0.001 ? { way: ribWay(t), k: ribLong(t), at: 0.4, rooted: 1 - smooth((t - 0.62) / 0.12) } : null),
  // (and a new one grows)
  ribs: (t) => (t < RIB.off ? undefined : [t < 1.4 ? 0 : (t - 1.4) / 0.5, 1, 1, 1, 1, 1]),
};
/** HE CALLS IT HOME: he leans back against the arm with all he has, staff behind him, and holds it out; caught, it knocks the arm round, and the hand drinks it. The rib is torn loose out there; here he
 * waits for it (the rules hold him so till it is there); it is in his hand; the hand is down. */
export const CALL = { tears: 0.9, grabs: 1.0, down: 1.36, long: 1.9 };
const calledWay = vee([[1.0, [-0.8, -0.55, 0.2]], [1.1, [-0.95, 0.1, 0.35]], [1.3, [-0.6, -0.3, 0.8]]]);
const call: OneMove = {
  long: CALL.long, from: 0, to: 0, root: still, times: [...hold(0, 0.42, 1 / 18), ...hold(0.42, 0.95, 1 / 12), 0.95, 1.0, 1.0333, 1.0667, 1.1, 1.15, 1.2, 1.25, 1.3, 1.36, 1.43, 1.52, 1.6, 1.68, 1.76, 1.84],
  body: [[0, { ...STAND, seen: 0 }], [0.1, { px: 1, py: -9, pz: -8.5, pitch: 7, bend: 15, roll: -7, side: 12, twist: 4, heat: 1.1 }], [0.24, { px: -3, py: -13, pz: -7, pitch: -6, bend: 0, roll: -15, side: 6, twist: -8, heat: 1.3 }], [0.42, { px: -7, py: -14, pz: -5, pitch: -14, bend: -11, roll: -16, side: 6, twist: -18, faceUp: 4, faceTurn: 6, heat: 1.5, eyes: 2, jaw: 0.4 }],
    [0.68, { px: -8, py: -14, pz: -7.5, pitch: -13, bend: -7, roll: -18, side: 9, twist: -15, heat: 1.6 }], [0.88, { px: -8, py: -14, pz: -5.5, pitch: -15, bend: -11, roll: -16, side: 6, twist: -17, heat: 1.8 }], [1.0, { px: -10, py: -14, pz: -6, pitch: -17, bend: -14, twist: -8, jaw: 0.9, heat: 2 }],
    [1.1, { px: -13, py: -15, pz: -7, pitch: -13, bend: -11, roll: -14, side: 0, twist: 28, yaw: 10, faceTurn: -4, jaw: 1 }], [1.36, { px: -3, py: -9, pz: -11, pitch: 7, bend: 20, roll: -8, side: 12, twist: 14, yaw: 5, faceTurn: 6, heat: 1.3, jaw: 0.5 }, '!'], [1.55, { px: -1, py: -9, pz: -8.5, pitch: 5, bend: 15, roll: -9, side: 14, twist: 9, yaw: 1 }], [CALL.long, { ...STAND, yaw: 0, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.4, 1.0); return { pz: p.pz + shiver(t, 0.6, 3) * k, bend: p.bend + shiver(t, 1.1, 5) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.1, { ...HAND, tl: 24, p: P0 }], [0.24, { w: [46, 30, 31], d: [0.75, 0, -0.5], c: 0.05, p: [-0.2, 1, -0.2], spread: 1.2 }], [0.42, { w: [49, 16, 52], d: [1, -0.05, 0.2], c: 0.02, p: [0, 0.9, -0.6], spread: 1.45, palm: 0.25 }], [0.68, { w: [50, 16, 46], d: [1, -0.05, 0.08], c: 0.05, p: [0, 0.9, -0.6], spread: 1.4 }], [0.88, { w: [49, 16, 51], d: [1, -0.05, 0.2], c: 0.1 }], [0.95, { w: [48, 16, 51], d: [1, -0.05, 0.2], c: 0.3 }],
    [1.0, { w: [46, 17, 51], d: [1, 0, 0.1], c: 1, p: [-0.1, 0.9, -0.4] }], [1.1, { w: [12, 58, 54], d: [0.2, 1, 0.1], c: 1, p: [-0.8, 0.4, 0.4] }], [1.2, { w: [6, 60, 42], d: [0.4, 0.9, -0.35], c: 0.9, p: [-0.9, 0.5, 0.4], palm: 0 }], [CALL.down, { ...HAND, tl: 10, p: [-0.7, 1, 0.3], spread: 1.25 }, '!'], [CALL.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, FL], [0.2, FL], [0.28, F([8, 8, 6], 20, 4)], [0.36, F([15, 9, 0], 14, -20), '!'], [1.42, F([15, 9, 0], 14, -20)], [1.52, F([6, 7, 5], 22, 8)], [1.62, FL, '!']], [[0, FR]]],
  staff: [[0, POLE], [0.16, POLE], [0.25, { foot: [-6, -38, 7], way: [0.1, 0.12], high: 43 }], [0.35, { foot: [-27, -36, 0], way: [0.24, 0.1], high: 44 }, '!'], [1.1, { foot: [-27, -36, 0], way: [0.18, 0.08], high: 43 }], [1.5, { foot: [-27, -36, 0], way: [0.34, 0.14], high: 45 }], [1.6, { foot: [-6, -38, 7], way: [0.14, 0.14], high: 43 }], [1.72, POLE, '!']],
  bone: (t) => (t >= CALL.grabs && t < 1.42 ? { way: calledWay(t), k: 1 - 0.95 * smooth((t - 1.14) / 0.26), at: 0.45 } : null),
};
/** HE TAKES THE FLESH: the hand flung out over the floor toward one of his dead, and drinking: the arm swells till it lifts him; torn loose, up, and down. From here to there it drinks: */
export const TAKES = { from: 0.45, till: 2.1, down: 2.7, long: 3.05 };
const KD: Down = { k: [72, 22], az: 0, tl: 8 }, LD = F([19, 7, 0], 8);
const takes: OneMove = {
  long: TAKES.long, from: 0, to: 0, root: still, times: [...hold(0, 0.42, 1 / 18), ...hold(0.42, 2.1, 1 / 10), ...hold(2.1, TAKES.long - 0.01, 1 / 18)],
  body: [[0, { ...STAND, seen: 0 }], [0.1, { px: 0, py: -10, pz: -8.5, pitch: 4, bend: 12, roll: -10, side: 12, twist: 6 }], [0.24, { px: 0, py: -11, pz: -5, pitch: -2, bend: 2, roll: -12, side: 5, twist: -4, heat: 1.3 }], [0.37, { px: 11, py: -7, pz: -13, pitch: 20, bend: 23, roll: 0, side: 9, twist: -20, faceUp: 14, faceTurn: 6, heat: 1.6, jaw: 0.5, eyes: 2 }, '!'], [0.6, { px: 10, py: -7, pz: -12, pitch: 17, bend: 21, jaw: 0.8, heat: 1.7 }],
    [1.35, { px: 7, py: -10, pz: -7, pitch: 6, bend: 9, roll: -6, side: 7, twist: -14, heat: 2, jaw: 0.9 }], [2.02, { px: 3, py: -13, pz: -1, pitch: -7, bend: -6, roll: -12, side: 4, twist: -8, faceUp: 10, heat: 2.2, jaw: 1 }], [2.2, { px: -4, py: -13, pz: -4, pitch: -12, bend: -13, roll: -15, side: 0, twist: 8, heat: 2.3 }], [2.46, { px: -5, py: -14, pz: -2, pitch: -12, bend: -15, roll: -17, side: -2, twist: 13, faceTurn: 4, heat: 2.3, jaw: 1 }],
    [TAKES.down, { px: 1, py: -8, pz: -11, pitch: 10, bend: 20, roll: -6, side: 12, twist: 1, faceUp: 6, heat: 1.5, jaw: 0.6 }, '!'], [TAKES.long, { ...STAND, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.44, 2.1), b = Math.sin(t * 8.6) * k; return { rhz: p.rhz + shiver(t, 0.7, 2) * k, pz: p.pz + 1.1 * b, bend: p.bend - 1.6 * b, roll: p.roll + shiver(t, 0.7, 1) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.09, { ...HAND, tl: 26, p: P0 }], [0.22, { w: [40, 37, 34], d: [0.8, 0.05, -0.6], c: 0.02, p: [-0.4, 1, 0.2], spread: 1.3 }], [0.37, { ...KD, p: [-0.2, 1, 0.4], spread: 1.45 }, '!'], [2.1, { ...KD, tl: 14, p: [-0.4, 1, 0.7], spread: 1.3 }],
    [2.2, { w: [36, 36, 32], d: [0.75, 0.15, -0.5], c: 0.6, p: [-0.5, 1, 0.3] }], [2.46, { w: [14, 42, 74], d: [0.05, 0.25, 1], c: 1, p: [-0.3, 1, -0.2] }], [TAKES.down, { ...HAND, tl: 8, p: [-0.7, 1, 0.3], spread: 1.35 }, '!'], [TAKES.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, FL], [0.2, FL], [0.29, F([10, 7, 6], 16, 10)], [0.37, LD, '!'], [2.3, LD], [2.42, F([8, 7, 6], 18, 12)], [2.54, FL, '!']], [[0, FR], [0.32, FR], [0.4, heeled(FR, 22)], [1.4, heeled(FR, 16)], [1.9, FR]]],
  staff: [[0, POLE], [0.37, { ...POLE, way: [0.2, 0.2], high: 41 }], [1.3, { ...POLE, way: [0.1, 0.18], high: 41 }], [2.1, { ...POLE, way: [-0.02, 0.14], high: 43 }], [2.5, { ...POLE, way: [-0.2, 0.12], high: 42 }], [TAKES.long, POLE]],
  fat: (() => { const f = through([[0, 1], [0.45, 0.94], [1.0, 1.08], [2.06, 1.4], [2.6, 1.3], [TAKES.long, 1]]); return (t: number) => f(t) + 0.05 * Math.sin(t * 17.2) * clamp((t - 0.45) / 0.1) * clamp((2.1 - t) / 0.1); })(),
};
/** STRUCK OUT OF IT: what he had drunk goes out of the arm, it whips back empty, and he goes down on a knee over what is left of it; slowly it fills. `reelS`: the same out of his stand. */
export const REEL = { down: 0.4, up: 1.3, long: 1.8 };
const KNEELS: Partial<Body> = { px: 3, py: -9, pz: -17, pitch: 21, bend: 42, roll: 3, side: 8, twist: 10, faceUp: -22, faceTilt: 10, heat: 0.15, jaw: 0.7, eyes: 0.4 }, KNEE = F([-15, 7, 5], 30, 72, [0.5, 0.1, -1]);
const reelOf = (out: Down, l0: Step): OneMove => ({
  long: REEL.long, to: 0, root: still, times: [...hold(0, 0.44, 1 / 18), ...hold(0.44, 1.3, 1 / 8), ...hold(1.3, REEL.long - 0.01, 1 / 16)],
  body: [[0, { px: 6, py: -8, pz: -9, pitch: 10, bend: 13, roll: -6, side: 6, twist: -12, faceUp: 10, heat: 1.8, jaw: 1, eyes: 2, seen: 0 }], [0.1, { px: -9, py: -12, pz: -4, pitch: -19, bend: -23, roll: -12, side: 0, twist: 18, faceUp: 20, faceTilt: 0, heat: 0.7, jaw: 1, eyes: 1 }, '<'], [0.22, { px: -8, py: -12, pz: -7, pitch: -6, bend: 0, roll: -8, side: 4, twist: 16, faceUp: 0, heat: 0.4 }], [REEL.down, KNEELS, '!'], [1.25, { ...KNEELS, bend: 38, pz: -17.5 }], [1.5, { px: 1, py: -10, pz: -13, pitch: 12, bend: 26, roll: -5, side: 12, twist: 8, faceUp: -6, faceTilt: 4, heat: 0.7, jaw: 0.4, eyes: 1 }], [REEL.long, { ...STAND, faceTilt: 0, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => ({ bend: p.bend + 3.2 * Math.sin(t * 7.4) * within(t, 0.42, 1.32), pz: p.pz - 0.8 * Math.sin(t * 7.4 + 0.5) * within(t, 0.42, 1.32) }),
  arm: [[0, { ...out, p: [-0.4, 1, 0.6], spread: 1.3 }], [0.04, { ...out, tl: 24, p: [-0.4, 1, 0.6] }], [0.12, { w: [30, 44, 48], d: [0.3, 0.3, 0.8], c: 0.5, p: [-0.5, 1, -0.2] }], [0.21, { w: [18, 50, 36], d: [0.5, 0.5, -0.3], c: 0.6, p: [-0.6, 1, 0] }], [0.34, { k: [40, 42], az: 26, tl: 8, p: [-0.7, 1, 0.1], spread: 0.95 }, '!'], [1.3, { k: [40, 42], az: 26, tl: 8, p: [-0.7, 1, 0.1], spread: 0.95 }], [1.55, { ...HAND, tl: 24, p: [-0.7, 1, 0.5] }], [REEL.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, l0], [0.06, l0], [0.16, F([-2, 7, 6], 24, 10)], [0.25, F([-14, 7, 8], 30, 40)], [REEL.down, KNEE, '!'], [1.34, KNEE], [1.46, F([-8, 6, 6], 30, 30)], [1.57, FL, '!']], [[0, FR]]],
  staff: [[0, { ...POLE, way: [0.04, 0.17], high: 42 }], [0.12, { ...POLE, way: [-0.3, 0.14], high: 42 }], [REEL.down, { ...POLE, way: [0.0, 0.36], high: 33 }], [1.3, { ...POLE, way: [0.0, 0.36], high: 34 }], [REEL.long, POLE]],
  fat: through([[0, 1.2], [0.1, 0.92], [0.32, 0.42], [1.2, 0.36], [REEL.long, 1]]),
});
/** DOWN INTO THE FLOOR: the hand goes up over him and in through the stones like a spade, and hauls him in after it, head first, his staff last. */
export const SINK = { through: 0.4, long: 0.9 };
const DOWN_IN: readonly [number, number] = [17, 1], sinkPit = (t: number): NonNullable<FaFrame['pit']> => ({ r: 29 * smooth((t - 0.355) / 0.09), seed: 7, lit: 1, at: DOWN_IN });
const sink: OneMove = {
  long: SINK.long, from: 0, root: still, times: [...hold(0, 0.34, 1 / 18), ...hold(0.34, 0.9, 1 / 24)],
  body: [[0, { ...STAND, seen: 0 }], [0.09, { px: 1, py: -8, pz: -10, pitch: 8, bend: 17, roll: -6, side: 12, twist: 4, heat: 1.2 }], [0.27, { px: -4, py: -8, pz: 1, pitch: -15, bend: -19, roll: -10, side: -5, twist: 8, faceUp: 8, heat: 1.8, jaw: 0.9, eyes: 2 }], [0.4, { px: 6, py: -4, pz: -11, pitch: 40, bend: 30, roll: 0, side: 2, twist: -16, faceUp: 16 }, '!'],
    [0.5, { px: 13, py: -1, pz: -15, pitch: 66, bend: 22, twist: -8, heat: 1.6 }], [0.62, { px: 17, py: 1, pz: -40, pitch: 100, bend: 10, twist: 0 }], [0.76, { px: 17, py: 1, pz: -104, pitch: 112, bend: 4 }], [0.9, { px: 17, py: 1, pz: -190, pitch: 112 }]],
  arm: [[0, { ...HAND, p: P0 }], [0.09, { ...HAND, tl: 26, p: P0 }], [0.17, { w: [27, 34, 42], d: [0.5, 0, -0.5], c: 0.1, p: [-0.3, 1, 0.1] }], [0.27, { w: [2, 16, 102], d: [-0.2, -0.1, 1], c: 0.1, p: [-0.4, 1, -0.2], spread: 1 }], [0.34, { w: [22, 8, 74], d: [0.5, -0.1, -0.7], c: 0, p: [-0.2, 1, 0.4], spread: 0.7 }], [0.4, { w: [18, 2, 22], d: [0.06, 0, -1], c: 0, p: [-0.4, 0.8, 0.6] }], [0.5, { w: [17, 1, -20], d: [0, 0, -1], c: 0, p: [-0.4, 0.8, 0.4] }], [0.62, { w: [17, 1, -64], d: [0, 0, -1] }], [0.9, { w: [17, 1, -230], d: [0, 0, -1] }]],
  feet: [[[0, FL], [0.4, FL], [0.47, heeled(FL, 60)], [0.55, F([-10, 6, 22], 20, 96, [0.3, 0.3, -1])], [0.64, F([4, 5, 34], 10, 120, [0.3, 0.3, -1])], [0.76, F([14, 4, -30], 6, 130, [0.3, 0.3, -1])], [0.9, F([17, 4, -130], 6, 130, [0.3, 0.3, -1])]], [[0, FR], [0.42, FR], [0.5, heeled(FR, 64)], [0.6, F([-2, -10, 20], -10, 96, [0.3, -0.3, -1])], [0.68, F([10, -5, 26], -10, 124, [0.3, -0.3, -1])], [0.8, F([15, -3, -40], -8, 130, [0.3, -0.3, -1])], [0.9, F([17, -3, -120], -6, 130, [0.3, -0.3, -1])]]],
  staff: [[0, POLE], [0.38, { ...POLE, way: [0.06, 0.18], high: 41 }], [0.46, { foot: [2, -30, 9], way: [0.4, 0.2], high: 42 }], [0.6, { foot: [-14, -18, 26], way: [0.62, 0.3, 0.5], high: 36 }], [0.76, { foot: [8, -6, 16], way: [0.16, 0.08], high: 26 }], [0.9, { foot: [14, -2, -92], way: [0.06, 0.02], high: 26 }]],
  pit: sinkPit,
};
/** OUT OF ONE OF HIS DEAD: the arm first, straight up like a tower; it stands there, and topples, and its fall hauls him out over the edge after it. It is out; it falls here; and he stands. */
export const BURST = { out: 0.14, falls: 0.6, up: 1.05, long: 1.75 };
const KB: readonly [number, number] = [86, 0], E5 = behindIt(KB), Z5 = stoodAt(E5), TOWER: readonly ArmKey[] = [[0, { w: [6, 6, -46], d: [0.05, 0, 1], c: 0.5, p: [-0.2, 1, -0.2], spread: 1.2 }], [0.06, { w: [6, 6, 6], d: [0.05, 0, 1], c: 0.35, p: [-0.2, 1, -0.2] }], [BURST.out, { w: [5, 8, 62], d: [0.1, 0.05, 1], c: 0, p: [-0.2, 1, -0.2], spread: 1.55 }]];
const burst: OneMove = {
  long: BURST.long, to: E5.deg, times: [0, 0.035, 0.07, 0.105, 0.14, 0.18, 0.22, 0.27, 0.32, 0.37, 0.42, 0.46, 0.5, 0.5333, 0.5667, 0.6, 0.6333, 0.6667, 0.71, 0.77, 0.85, 0.95, ...hold(1.05, BURST.long - 0.01, 1 / 16)],
  root: (t) => { const k = clamp((t - 0.48) / 0.14), v = clamp((t - 1.1) / 0.5); return [E5.x * (0.5 * smooth(k) + 0.5 * smooth(v)), E5.y * v, t >= BURST.long - 1e-6 ? E5.deg : 0]; },
  body: [[0, { px: -4, py: 0, pz: -96, pitch: 4, bend: 0, roll: 0, side: 0, twist: 0, yaw: 0, faceTurn: 0, faceUp: 10, heat: 1.6, jaw: 1, eyes: 2, seen: 0.2, short: 0.05 }], [BURST.out, { px: -4, py: 0, pz: -50, pitch: -4, bend: -12, heat: 2 }], [0.28, { px: -5, py: -1, pz: -7, pitch: -14, bend: -22, roll: -6, side: -4, twist: 14, faceUp: 14, heat: 2.2 }, '<'], [0.4, { px: -4, py: -2, pz: -8, pitch: -10, bend: -16, roll: -9, side: -4, twist: 12, heat: 2.1 }],
    [0.5, { px: 5, py: -1, pz: -9, pitch: 18, bend: 2, roll: -3, side: 0, twist: -20, faceUp: 16 }], [0.61, { px: 26, py: -1, pz: -20, pitch: 56, bend: 16, roll: 0, side: 0, twist: -26, yaw: -5, faceUp: 26, heat: 1.8, seen: 0 }, '!'], [0.68, { px: 27, pz: -15.5, pitch: 50, bend: 9 }], [0.77, { px: 27, pz: -20.5, pitch: 56, bend: 18, faceUp: 10, heat: 1.1, jaw: 0.7, eyes: 1.4 }, '!'], [1.0, { px: 27, py: -2, pz: -19.5, pitch: 53, bend: 18, twist: -22, yaw: -8, faceUp: 10, heat: 1, jaw: 0.5 }],
    [1.22, { px: E5.x - 14, py: E5.y - 6, pz: -16, pitch: 38, bend: 25, yaw: -20, faceTurn: -12, twist: -14, roll: 5, side: 6, faceUp: 14, heat: 1.1 }], [1.46, { px: E5.x - 9, py: E5.y - 8, pz: -8.5, pitch: 14, bend: 18, yaw: -39, faceTurn: -31, twist: 3, roll: -3, side: 12, faceUp: 6 }], [BURST.long, { ...Z5.body, eyes: REST.eyes, seen: 0, short: 0.12 }]],
  more: (t, p) => { const k = within(t, 0.22, 0.44); return { bend: p.bend + shiver(t, 1.2, 5) * k, roll: p.roll + shiver(t, 1, 1) * k }; },
  arm: [...TOWER, [0.28, { w: [-5, 18, 106], d: [-0.1, 0.1, 1], c: 0.02, p: [-0.3, 1, -0.2], spread: 1.5 }], [0.42, { w: [-3, 17, 106], d: [0, 0.05, 1], c: 0.05, p: [-0.3, 1, -0.2], spread: 1.45 }], [0.5, { w: [38, 9, 92], d: [0.65, 0, 0.6], c: 0, p: [-0.3, 1, 0.1], spread: 1.4 }], [0.56, { w: [68, 5, 52], d: [0.95, 0, -0.25], c: 0, p: [-0.2, 1, 0.3], spread: 1.4 }],
    [BURST.falls, { k: KB, az: -10, tl: 7, p: [0, 0.8, 0.9], spread: 1.4 }, '!'], [1.05, { k: KB, az: -18, tl: 8, p: [0, 0.8, 1], spread: 1.25 }], [1.4, { k: KB, az: -29, tl: 12, p: [-0.25, 0.6, 1], spread: 1.15 }], [BURST.long, { ...Z5.hand, p: put({ x: 0, y: 0, deg: -45 }, P0), spread: 1.1 }]],
  feet: [[[0, F([-10, 7, -92], 10, 40)], [BURST.out, F([-10, 7, -56], 10, 40)], [0.28, F([-9, 8, -12], 20, 30)], [0.46, F([-9, 8, -13], 20, 30)], [0.6, F([-9, 9, 6], 14, 74, [0.4, 0.3, -1])], [1.08, F([-9, 9, 6], 14, 74, [0.4, 0.3, -1])], [1.2, F([8, 9, 8], -10, 44, [0.8, 0, -0.3])], [1.33, Z5.feet[0], '!']], [[0, F([-6, -10, -92], -10, 40)], [BURST.out, F([-6, -10, -56], -10, 40)], [0.28, F([4, -13, -10], -20, 30)], [0.46, F([4, -13, -11], -20, 30)], [0.62, F([-2, -12, 5], -14, 72, [0.4, -0.3, -1])], [1.22, F([-2, -12, 5], -14, 72, [0.4, -0.3, -1])], [1.36, F([6, -16, 7], -44, 34, [0.8, -0.4, -0.2])], [1.5, Z5.feet[1], '!']]],
  staff: [[0, { foot: [0, -6, -130], way: [0.02, 0], high: 40 }], [BURST.out, { foot: [0, -10, -72], way: [0.02, -0.02], high: 40 }], [0.28, { foot: [2, -24, -10], way: [0.0, -0.22], high: 40 }], [0.42, { foot: [4, -25, -6], way: [0.02, -0.2], high: 40 }], [0.52, { foot: [2, -28, 8], way: [0.2, -0.3], high: 41 }], [0.62, { foot: [12, -24, 5], way: [0.52, -0.84, 0.14], high: 34 }, '!'], [1.05, { foot: [12, -24, 5], way: [0.52, -0.84, 0.14], high: 34 }], [1.24, { foot: [12, -34, 6], way: [0.4, -0.5], high: 40 }], [1.38, { ...Z5.staff, way: [0.2, -0.12], high: 41 }, '!'], [BURST.long, Z5.staff]],
  pit: (t) => ({ r: 27 * smooth(t / 0.09) * (1 - smooth((t - 1.0) / 0.4)), seed: 11, lit: 1 - 0.8 * smooth((t - 0.6) / 0.5) }),
};
/** THE HERO THERE FIRST: he falls out of it backward, and the arm last, across himself: under it he lies on his back like a beetle and cannot get up. It lies on him; twice he tries; he gets it over. */
export const ONBACK = { falls: 0.5, over: 2.1, long: 2.75 };
const BACKED: Partial<Body> = { px: -10, py: -4, pz: -22.5, pitch: -74, bend: -6, roll: 0, side: 0, twist: 4, faceUp: 34, faceTilt: 0, heat: 0.45, jaw: 0.9, eyes: 0.7, short: 0.1 }, LIES1: Partial<ArmKey[1]> = {};
void LIES1;
const kicks = (y: number, k0: number): readonly FootKey[] => [0.62, 0.8, 0.98, 1.16, 1.34, 1.52, 1.7, 1.88].map((t, i) => [t, F([20 + (i % 2 === k0 ? 5 : -3), y, i % 2 === k0 ? 24 : 6], y > 0 ? 14 : -14, i % 2 === k0 ? -30 : -8, [0.4, y > 0 ? 0.3 : -0.3, 1])] as FootKey);
const onback: OneMove = {
  long: ONBACK.long, to: 0, root: still, times: [0, 0.035, 0.07, 0.105, 0.14, 0.18, 0.22, 0.26, 0.3, 0.34, 0.38, 0.42, 0.46, 0.5, 0.54, 0.6, ...hold(0.68, 2.0, 1 / 11), ...hold(2.0, ONBACK.long - 0.01, 1 / 16)],
  body: [[0, { px: -4, py: 0, pz: -96, pitch: 4, bend: 0, roll: 0, side: 0, twist: 0, yaw: 0, faceTurn: 0, faceUp: 10, heat: 1.6, jaw: 1, eyes: 2, seen: 0, short: 0.05 }], [0.14, { px: -4, pz: -48, pitch: -6, bend: -14, heat: 1.8 }], [0.26, { px: -7, py: -1, pz: 6, pitch: -26, bend: -26, twist: 10, faceUp: 20 }], [0.42, { ...BACKED, pz: -22 }, '!'], [0.5, { ...BACKED, pz: -24, bend: 8, heat: 0.3 }], [0.6, { ...BACKED }],
    [1.0, { ...BACKED, bend: 6, pitch: -68, side: 5, heat: 0.6 }], [1.12, BACKED], [1.52, { ...BACKED, bend: 9, pitch: -64, side: -5, heat: 0.8 }], [1.64, BACKED], [1.92, { ...BACKED, bend: 12, pitch: -62, roll: 8, heat: 0.8 }], [2.1, { px: -6, py: -3, pz: -19, pitch: -30, bend: 22, roll: 16, side: 8, twist: 22, faceUp: 14, heat: 0.9 }], [2.36, { px: 2, py: -7, pz: -14, pitch: 16, bend: 27, roll: 2, side: 12, twist: 12, faceUp: 2, heat: 1, jaw: 0.5, eyes: 1 }], [ONBACK.long, { ...STAND, faceTilt: 0, eyes: REST.eyes, seen: 0, short: 0.12 }]],
  more: (t, p) => ({ side: p.side + 6 * Math.sin(t * 9) * within(t, 0.6, 1.95) }),
  arm: [...TOWER, [0.26, { w: [2, 20, 98], d: [0.1, 0.1, 1], c: 0, p: [-0.2, 1, -0.2], spread: 1.5 }], [0.38, { w: [8, 14, 78], d: [0.4, -0.3, 0.9], c: 0.1, p: [0.1, 1, 0.3], spread: 1.35 }], [ONBACK.falls, { w: [6, -13, 25], d: [0.62, -0.72, -0.22], c: 0.12, p: [0.1, 1, 0.5], spread: 1.25 }, '!'], [0.68, { w: [6, -13, 24], d: [0.62, -0.72, -0.22], c: 0.16, p: [0.1, 1, 0.5], spread: 1.2 }],
    [1.0, { w: [8, -8, 38], d: [0.7, -0.6, 0.1], c: 0.3, p: [0.1, 1, 0.4] }], [1.12, { w: [6, -13, 24], d: [0.62, -0.72, -0.22], c: 0.12, p: [0.1, 1, 0.5] }, '!'], [1.52, { w: [9, -4, 43], d: [0.75, -0.5, 0.2], c: 0.35, p: [0.1, 1, 0.4] }], [1.64, { w: [6, -12, 24], d: [0.62, -0.72, -0.22], c: 0.1, p: [0.1, 1, 0.5] }, '!'], [1.78, { w: [6, -12, 24], d: [0.62, -0.72, -0.22], c: 0.2, p: [0.1, 1, 0.5] }], [1.98, { w: [16, 22, 46], d: [0.8, 0.3, 0.1], c: 0.2, p: [-0.4, 1, 0.3], spread: 1.25 }],
    [ONBACK.over, { ...HAND, tl: 8, p: [-0.7, 1, 0.4], spread: 1.3 }, '!'], [2.4, { ...HAND, tl: 18, p: [-0.7, 1, 0.6], spread: 1.15 }], [ONBACK.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, F([-10, 7, -92], 10, 40)], [0.14, F([-8, 7, -50], 10, 20)], [0.28, F([10, 8, 4], 14, -10)], [0.42, F([22, 8, 26], 14, -40, [0.4, 0.3, 1])], ...kicks(8, 0), [2.06, F([8, 7, 6], 24, 10)], [2.22, FL, '!']], [[0, F([-6, -10, -92], -10, 40)], [0.14, F([-4, -10, -50], -10, 20)], [0.28, F([12, -10, 2], -14, -10)], [0.42, F([24, -9, 20], -14, -36, [0.4, -0.3, 1])], ...kicks(-9, 1), [2.12, F([10, -16, 6], -24, 10)], [2.3, FR, '!']]],
  staff: [[0, { foot: [0, -6, -130], way: [0.02, 0], high: 40 }], [0.14, { foot: [0, -10, -72], way: [0.0, -0.02], high: 40 }], [0.28, { foot: [6, -26, 2], way: [-0.3, -0.3], high: 38 }], [0.44, { foot: [6, -38, 6], way: [-0.92, -0.22, 0.2], high: 38 }, '!'], [1.9, { foot: [6, -38, 6], way: [-0.92, -0.22, 0.2], high: 38 }], [2.1, { foot: [10, -40, 6], way: [-0.5, 0, 0.8], high: 40 }], [2.26, { ...POLE, way: [-0.14, 0.2], high: 38 }, '!'], [ONBACK.long, POLE]],
  pit: (t) => ({ r: 25 * smooth(t / 0.09) * (1 - smooth((t - 0.45) / 0.45)), seed: 11, lit: 1 - smooth((t - 0.25) / 0.4), at: [2, 0] }),
};
/** HE PUTS THE DEAD ON, till they are all in: the arm flung up, and everything there is dragged into it; it can hold it no longer, and comes down (from there on: art/fleshmancer_fight_moves.ts puts). */
export const PUTS = { up: 0.56, on: 1.5 };
const puts: OneMove = {
  long: PUTS.on, from: 0, root: still, times: hold(0, PUTS.on - 0.01, 1 / 16),
  body: [[0, { ...STAND, seen: 0 }], [0.12, { px: 1, py: -8, pz: -10.5, pitch: 8, bend: 18, roll: -6, side: 12, twist: 4, heat: 1.2 }], [0.36, { px: -2, py: -11, pz: -4, pitch: -6, bend: -6, roll: -14, side: 2, twist: 8, heat: 1.6, jaw: 0.7 }], [0.56, { px: -4, py: -11, pz: 0, pitch: -13, bend: -20, roll: -13, side: -4, twist: 8, faceUp: 16, faceTurn: 4, heat: 2, jaw: 1, eyes: 2 }], [1.36, { px: -3, py: -12, pz: -7, pitch: -9, bend: -10, roll: -14, side: 3, twist: 6, faceUp: 14, heat: 2.3 }], [PUTS.on, { px: 5, py: -4, pz: -15, pitch: 27, bend: 36, roll: 0, side: 4, twist: -8, faceUp: 6, heat: 2.2 }, '!']],
  more: (t, p) => { const k = within(t, 0.5, 1.4) * (0.5 + t); return { pz: p.pz + shiver(t, 0.9, 3) * k, bend: p.bend + shiver(t, 1.3, 5) * k, roll: p.roll + shiver(t, 1, 1) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.12, { ...HAND, tl: 26, p: P0 }], [0.3, { w: [22, 34, 56], d: [0.4, 0, 0.3], c: 0.1, p: [-0.3, 1, 0] }], [PUTS.up, { w: [-6, 15, 103], d: [0, 0.05, 1], c: 0, p: [-0.3, 1, -0.2], spread: 1.6 }], [1.38, { w: [-4, 15, 96], d: [0.05, 0, 1], c: 0.25, p: [-0.3, 1, -0.2], spread: 1.5 }], [PUTS.on, { w: [30, 12, 20], d: [0.5, -0.1, -0.9], c: 0.5, p: [-0.2, 1, 0.5] }, '!']],
  feet: [[[0, FL]], [[0, FR]]], staff: [[0, POLE], [0.56, { ...POLE, way: [-0.18, 0.14], high: 43 }], [1.38, { ...POLE, way: [-0.15, 0.16], high: 40 }], [PUTS.on, { ...POLE, way: [0.12, 0.3], high: 37 }]],
  fat: (() => { const f = through([[0, 1], [0.6, 1], [1.38, 1.55], [PUTS.on, 1.5]]); return (t: number) => f(t) + 0.04 * Math.sin(t * 21) * clamp((t - 0.6) / 0.1); })(),
};
// --- ACT TWO, ONE HAND LEFT: IT IS HIS CRUTCH ------------------------------------------------------------------------------------------------------------------------
const C1 = MOMENTS.crutch1, CROUCH: Partial<Body> = { ...C1.pose, short: 0.12, wide: 0.12, seen: 0, yaw: 0 }, HAND2: Down = { k: [68.6, -29.5], az: -12.5, tl: 14.6 }, P2: V3 = [-0.8, -0.8, 0.9], POLE2: Pole = { foot: [4, 26, 0], way: [-0.2, 0.05], high: 38 }, FL2 = F([-10, 14, 2], 18, 26), FR2 = F([2, -6, 1], -18, 20);
const IDLE2 = 2.2;
/** He crouches on its bent elbow, feet and staff just holding the side where nothing is; it gives under him, and he wobbles. */
const idle1: OneMove = {
  long: IDLE2, loop: true, second: true, times: hold(0, IDLE2, 0.1), root: still,
  body: [[0, { ...CROUCH }], [0.7, { ...CROUCH, pz: -5.5, roll: 13, side: 7, bend: 19, pitch: 21, twist: 9 }], [1.05, { ...CROUCH, pz: -6, roll: 13.6, side: 7.6, bend: 19.6 }], [1.35, { ...CROUCH, pz: 0.6, roll: 5.5, side: 1, bend: 13, pitch: 18, twist: 6 }], [1.6, { ...CROUCH, pz: -1.2, roll: 11, side: 4.6 }]],
  more: (t, p) => { const a = (t / IDLE2) * LOOP; return { heat: p.heat + 0.12 * Math.sin(2 * a), jaw: 0.42 + 0.1 * Math.sin(a), faceTurn: 7 * Math.sin(a + 0.6) }; },
  arm: [[0, { ...HAND2, p: P2 }], [0.95, { ...HAND2, tl: 11, p: [-0.76, -0.86, 0.8] }], [1.35, { ...HAND2, tl: 18, p: [-0.84, -0.74, 1] }]],
  feet: [[[0, FL2], [1.05, FL2], [1.35, { ...FL2, heel: 34 }], [1.6, FL2]], [[0, FR2]]], staff: [[0, POLE2], [1.05, { ...POLE2, way: [-0.23, 0.0], high: 37 }], [1.35, { ...POLE2, way: [-0.16, 0.14], high: 39 }]],
};
/** HE GOES ON IT: he crouches, it throws him up, he swings through past it, legs first, and is down on his feet and the staff, wobbling; and it is hauled after him, round his right. */
export const STRIDE2 = 104, ROUND2 = STRIDE2 / (2.4 * TILE), HOPS = { hand: 0, off: 0.3, feet: 0.8, drags: 1.0, swings: 1.24 };
const M2 = MOMENTS, K2: Down = { k: [68.6, -29.5], az: -12.5, tl: 14.6 }, on2 = (s: Step): Step => ({ ...s, b: [s.b[0] + STRIDE2, s.b[1], s.b[2]] }), L4 = F([96, 16, 0], 22), R4 = F([108, -7, 0], -16), back2 = (s: Step): Step => ({ ...s, b: [s.b[0] - STRIDE2, s.b[1], s.b[2]] });
const walk1: OneMove = {
  long: ROUND2, loop: true, on: STRIDE2, second: true, root: (t) => [(STRIDE2 * t) / ROUND2, 0, 0], times: [...hold(0, 0.28, 1 / 18), ...hold(0.28, 0.86, 1 / 24), ...hold(0.86, ROUND2 - 0.015, 1 / 20)],
  body: [[0, { px: 2, py: 5, pz: -3, pitch: 14, bend: 14, roll: 2, side: 2, twist: -8, faceUp: 8, faceTurn: 0, heat: 1.5, jaw: 0.5, eyes: 2, seen: 0 }], [0.15, { ...M2.crutch1.pose, px: 4, py: 1, pz: -8, bend: 21, pitch: 23, roll: 9 }], [0.3, { ...M2.crutch2.pose, px: 21, pz: 24 }], [0.44, { px: 44, py: -2, pz: 37, pitch: 6, bend: 4, roll: -7, side: 2, twist: -4, faceUp: 4 }], [0.62, { ...M2.crutch3.pose, px: 76, pz: 22 }],
    [0.73, { px: 94, py: 3, pz: 6, pitch: -8, bend: 9, roll: 0, side: 6, twist: -14, faceUp: 4 }], [0.8, { px: 101, py: 6, pz: -4, pitch: 6, bend: 14, roll: 10, side: 8, twist: -18 }], [0.9, { ...M2.crutch4.pose, pz: -13, bend: 23 }, '!'], [1.02, { ...M2.crutch4.pose, py: 10, pz: -8, bend: 14, roll: 20, side: 12, faceTurn: 6 }], [1.14, { px: 103, py: 11, pz: -7, pitch: 4, bend: 6, roll: 17, side: 10, twist: -4 }], [1.3, { px: 104, py: 8, pz: -5, pitch: 6, bend: 6, roll: 10, side: 4, twist: 4, faceTurn: 0 }]],
  arm: [[0, { ...K2, p: P2, spread: 1.3 }, '!'], [0.15, { ...K2, tl: 10, p: [-0.8, -0.8, 0.8], spread: 1.15 }], [0.44, { ...K2, tl: 18, p: [-0.6, -0.8, 0.6] }], [0.7, { ...K2, az: -15, tl: 34, p: [-0.4, -0.9, 0.8] }], [0.98, { ...K2, az: -18, tl: 46, p: [-0.3, -0.6, 1] }], [1.06, { w: [58, -50, 36], d: [0.35, -0.7, -0.6], c: 0.05, p: [-0.4, -0.4, 1], spread: 1.35 }], [1.18, { w: [96, -70, 44], d: [0.6, -0.65, -0.45], c: 0.08, p: [-0.4, -0.7, 0.6], spread: 1.4 }], [1.33, { w: [140, -44, 38], d: [0.88, -0.25, -0.4], c: 0.04, p: [-0.5, -0.9, 0.5], spread: 1.4 }]],
  feet: [[[0, FL2], [0.17, FL2], [0.26, F([-4, 20, 6], 20, 56)], [0.33, F([2, 12, 34], 8, 70, [0.9, 0.2, -0.4])], [0.46, F([50, 9, 34], 4, 10, [0.9, 0.2, 0.4])], [0.62, F([106, 9, 20], 8, -26, [0.7, 0.2, 1])], [0.72, F([106, 13, 9], 16, -18, [0.8, 0.2, 0.7])], [0.8, L4, '!'], [1.05, L4], [1.36, on2(FL2)]], [[0, FR2], [0.2, FR2], [0.27, F([10, -8, 8], -14, 56)], [0.34, F([14, -7, 30], -10, 60, [1, 0, -0.2])], [0.47, F([54, -8, 30], -6, 6, [1, 0, 0.4])], [0.62, F([103, -8, 16], -8, -22, [0.7, -0.1, 1])], [0.74, F([112, -8, 7], -12, -16, [0.8, -0.1, 0.6])], [0.83, R4, '!'], [1.1, R4], [1.36, on2(FR2)]]],
  staff: [[0, POLE2], [0.16, { ...POLE2, way: [-0.1, 0], high: 37 }], [0.24, { foot: [6, 30, 8], way: [0.05, 0.15], high: 34 }], [0.34, { foot: [22, 34, 24], way: [0.1, 0.5, 0.8], high: 26 }], [0.62, { foot: [88, 36, 18], way: [0.05, 0.45, 0.86], high: 34 }], [0.74, { foot: [108, 34, 9], way: [-0.1, 0], high: 38 }], [0.83, { ...POLE2, foot: [108, 26, 0], way: [-0.12, 0], high: 39 }, '!'], [1.05, { ...POLE2, foot: [108, 26, 0], way: [-0.16, 0.06], high: 39 }], [1.36, { ...POLE2, foot: [108, 26, 0] }]],
};
/** ITS BLOW IS A LEAP OFF IT: the hand comes in beside him, right down on it; it throws him up, the whole man in the air behind it, over, and flat down after it. It leaves the floor; it strikes; he after
 * it; he begins to pull it in; and he is on it again. */
export const LEAP = { down: 0.32, goes: 0.6, off: 0.73, hit: 1.0, falls: 1.06, lies: 1.95, long: 2.7 };
const KL: Down = { k: [25.1, -68.4], az: -40.6, tl: 14.6 }, KF: Down = { k: [198.9, -33.3], az: -42.5, tl: 10.4 }, KE: Down = { k: [152, -33.3], az: -12.5, tl: 14.6 }, E6: Spot = { x: KE.k[0] - HAND2.k[0], y: KE.k[1] - HAND2.k[1], deg: 0 };
const crouchAt = (o: Spot): { body: Partial<Body>; hand: Down; feet: [Step, Step]; staff: Pole } => { const p = put(o, [C1.pose.px ?? 0, C1.pose.py ?? 0]), k = put(o, HAND2.k), f = (s: Step): Step => ({ b: put(o, s.b), to: s.to + o.deg, heel: s.heel, knee: s.knee }), v = put({ x: 0, y: 0, deg: o.deg }, POLE2.way); return { body: { ...CROUCH, px: p[0], py: p[1], yaw: o.deg, faceTurn: o.deg }, hand: { k: [k[0], k[1]], az: HAND2.az + o.deg, tl: HAND2.tl }, feet: [f(FL2), f(FR2)], staff: { foot: put(o, POLE2.foot), way: [v[0], v[1]], high: POLE2.high } }; };
const Z6 = crouchAt(E6), up1 = (v: V3): V3 => v;
const leap: OneMove = {
  long: LEAP.long, second: true, from: 0, to: 0, times: [...hold(0, 0.6, 1 / 15), 0.6, 0.6333, 0.6667, 0.7, 0.7333, 0.7667, 0.8, 0.8333, 0.8667, 0.9, 0.9333, 0.9667, 1.0, 1.0333, 1.0667, 1.1, 1.15, 1.2, 1.26, ...hold(1.36, 1.9, 0.12), ...hold(1.95, LEAP.long - 0.01, 1 / 16)],
  root: (t) => { const k = clamp((t - 0.64) / 0.42), v = clamp((t - 2.0) / 0.55); return [E6.x * (0.86 * k + 0.14 * v), E6.y * v, 0]; },
  body: [[0, { ...CROUCH }], [0.12, { px: -3, py: 6, pz: -5, pitch: 14, bend: 18, roll: 13, side: 8, twist: 6, faceTurn: 0, seen: 0.1 }], [0.24, { px: 4, py: 5, pz: -7, pitch: 18, bend: 20, roll: 8, side: 4, twist: -8, yaw: -18, seen: 0.4, heat: 1.6 }], [0.42, { ...M2.leap1.pose, faceTurn: 0, seen: 0.87, short: 0.25 }], [0.59, { px: 13, py: 3, pz: -19.5, yaw: -42, pitch: 27, bend: 31, roll: 7, side: 3, twist: -20, faceTurn: 0, faceUp: 6, seen: 0.87, heat: 1.95, jaw: 0.7 }],
    // (up he goes, it last; at the height of it he hangs, bent back like a bow, it behind and over him; and it takes him over and down)
    [0.6667, { px: 19, py: -3, pz: 30, yaw: -26, pitch: 14, bend: 2, roll: 0, twist: -26, faceUp: 0 }], [0.7333, { ...M2.leap2.pose, pz: 84, faceTurn: 0, seen: 0.89, short: 0 }], [0.8, { px: 32, py: -5, pz: 112, yaw: -14, pitch: -6, bend: -24, roll: -3, side: -4, twist: -14, faceTurn: 0, faceUp: 4, seen: 0.9 }], [0.8667, { px: 39, py: -4, pz: 119, yaw: -14, pitch: -10, bend: -29, roll: -4, side: -6, twist: -4, faceTurn: 0, faceUp: 10, seen: 0.93, heat: 2.1, jaw: 1 }],
    [0.9, { px: 43, py: -2, pz: 114, yaw: -14, pitch: 24, bend: -14, roll: -2, side: -4, twist: -30, faceTurn: 0, faceUp: 10, seen: 0.93, heat: 2.1, jaw: 1 }], [0.9333, { ...M2.leap3.pose, px: 49, pz: 92, faceTurn: 0, seen: 0.93 }], [0.9667, { px: 60, pz: 52, pitch: 78, bend: 9, twist: -58, seen: 0.9 }], [1.0, { px: 71, pz: 6, yaw: -26, pitch: 68, bend: 10, twist: -52, faceUp: 20, seen: 0.89 }],
    [LEAP.falls, { ...M2.leap4.pose, faceTurn: 0, seen: 0.89, short: 0.05 }, '!'], [1.13, { px: 75, pz: -12.5, pitch: 57, bend: 6, seen: 0.6, heat: 1.6 }], [1.23, { px: 76, pz: -19.5, pitch: 64, bend: 14, faceUp: 14, twist: -44, seen: 0.4, heat: 0.9, jaw: 0.7 }, '!'], [1.55, { px: 76, pz: -18.6, bend: 11, faceUp: 6, heat: 0.7, jaw: 0.4, eyes: 1.1 }], [1.9, { px: 76, pz: -19.4, pitch: 64, bend: 14, faceUp: 10, yaw: -28, twist: -42, seen: 0.3, heat: 0.8 }],
    [2.14, { px: 78, py: 0, pz: -16, pitch: 46, bend: 24, yaw: -20, twist: -26, roll: 4, side: 2, faceUp: 14, seen: 0.1, heat: 1.2, jaw: 0.6, eyes: 1.6 }], [2.42, { px: E6.x - 2, py: 3, pz: -10, pitch: 28, bend: 24, yaw: -6, twist: -2, roll: 9, side: 4, faceUp: 10, seen: 0, heat: 1.4 }], [LEAP.long, { ...Z6.body, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.38, 0.6); return { pz: p.pz + shiver(t, 0.7, 3) * k, roll: p.roll + shiver(t, 1, 1) * k, bend: p.bend + shiver(t, 1, 5) * k + 1.4 * Math.sin(t * 8) * within(t, 1.3, 1.95) }; },
  arm: [[0, { ...HAND2, p: P2 }], [0.09, { ...HAND2, tl: 24, p: P2 }], [0.2, { w: [28, -46, 34], d: [0.55, -0.45, -0.7], c: 0.06, p: [-0.9, -0.5, 0.8], spread: 1.3 }], [LEAP.down, { ...KL, p: [-1, -0.1, 0.9], spread: 1.35 }, '!'], [0.6, { ...KL, tl: 9, p: [-1, 0, 0.9], spread: 1.2 }], [0.68, { ...KL, tl: 30, p: [-1, -0.2, 0.4] }], [LEAP.off, { ...KL, tl: 50, p: [-1, -0.4, 0.1] }],
    [0.7667, { w: [-34, -52, 104], d: [-0.8, -0.3, -0.1], c: 0, p: [-0.8, -0.8, 0.1], spread: 1.35 }], [0.8, { w: [-50, -48, 172], d: [-0.8, -0.2, 0.5], c: 0, p: [-0.7, -0.8, -0.1], spread: 1.35 }], [0.8333, { w: [-42, -42, 226], d: [-0.66, -0.12, 0.74], c: 0, p: [-0.6, -0.8, -0.2], spread: 1.4 }], [0.8667, { w: [-32, -38, 238], d: [-0.56, -0.08, 0.82], c: 0, p: [-0.6, -0.8, -0.2], spread: 1.4 }],
    [0.9, { w: [84, -27, 254], d: [0.45, -0.06, 0.88], c: 0, p: [-0.45, -0.7, 0.4], spread: 1.4 }], [0.9333, { w: [178, -18, 154], d: [0.97, -0.05, 0.0], c: 0, p: [-0.3, -0.6, 1], spread: 1.45 }], [0.9667, { w: [188, -16, 84], d: [0.92, -0.2, -0.35], c: 0, p: [-0.2, -0.5, 1], spread: 1.45 }], [LEAP.hit, { ...KF, p: [-0.1, -0.5, 1], spread: 1.4 }, '!'], [1.12, { ...KF, tl: 7, p: [-0.1, -0.5, 1], spread: 1.45 }], [LEAP.lies, { ...KF, p: [-0.1, -0.5, 1], spread: 1.25 }],
    [2.2, { k: [184, -33.3], az: -30, tl: 30, p: [-0.3, -0.7, 1], spread: 1.1 }], [2.52, { ...KE, tl: 24, p: [-0.7, -0.8, 1] }], [LEAP.long, { ...Z6.hand, p: P2, spread: 1.1 }]],
  feet: [[[0, FL2], [0.26, FL2], [0.33, F([-8, 18, 6], 0, 30)], [0.4, F([-6, 20, 3], -10, 36), '!'], [0.63, F([-6, 20, 3], -10, 44)], [0.7333, F([-4, 6, 80], -4, 78, up1([1, 0.2, -0.3]))], [0.8, F([-8, 9, 100], 0, 86, [1, 0.25, -0.5])], [0.8667, F([-14, 11, 108], 4, 96, [1, 0.3, -0.7])], [0.9333, F([-2, 12, 122], 6, 100, [0.4, 0.3, -1])], [0.9667, F([14, 12, 84], 10, 94, [0.4, 0.3, -1])], [1.0, F([28, 12, 40], 14, 84, [0.4, 0.3, -1])], [1.08, F([33, 12, 10], 14, 76, [0.4, 0.3, -1]), '!'], [1.14, F([33, 12, 13], 14, 70, [0.4, 0.3, -1])], [1.2, F([33, 12, 10], 14, 76, [0.4, 0.3, -1]), '!'], [2.04, F([33, 12, 10], 14, 76, [0.4, 0.3, -1])], [2.2, F([54, 14, 8], 14, 60, [0.8, 0.2, -0.4])], [2.36, Z6.feet[0], '!']],
    [[0, FR2], [0.3, FR2], [0.38, F([7, -3, 5], -30, 26)], [0.44, F([10, -2, 2], -40, 26), '!'], [0.62, F([10, -2, 2], -40, 34)], [0.7333, F([2, -12, 72], -20, 76, up1([1, -0.1, -0.1]))], [0.8, F([0, -10, 90], -16, 82, [1, -0.15, -0.4])], [0.8667, F([-4, -9, 94], -12, 88, [1, -0.2, -0.6])], [0.9333, F([5, -8, 108], -10, 92, [0.6, -0.2, -1])], [0.9667, F([20, -9, 72], -12, 86, [0.6, -0.2, -1])], [1.0, F([34, -10, 30], -14, 80, [0.4, -0.3, -1])], [1.1, F([41, -10, 8], -14, 74, [0.4, -0.3, -1]), '!'], [2.16, F([41, -10, 8], -14, 74, [0.4, -0.3, -1])], [2.34, F([66, -8, 7], -16, 50, [0.8, -0.2, -0.4])], [2.5, Z6.feet[1], '!']]],
  staff: [[0, POLE2], [0.18, POLE2], [0.28, { foot: [20, 28, 8], way: [-0.05, -0.04], high: 35 }], [0.4, { foot: [34, 26, 0], way: [0.06, -0.12], high: 32 }, '!'], [0.6, { foot: [34, 26, 0], way: [0.08, -0.14], high: 30 }], [0.7333, { foot: [30, 32, 70], way: [0.22, 0.84, 0.5], high: 20 }], [0.8667, { foot: [34, 38, 96], way: [0.06, 0.9, 0.42], high: 14 }], [0.9333, { foot: [34, 38, 74], way: [-0.24, 0.91, 0.34], high: 12 }], [1.0, { foot: [64, 30, 26], way: [-0.26, 0.95, 0.16], high: 18 }], [1.09, { foot: [76, 26, 5], way: [-0.26, 0.97, 0.09], high: 20 }, '!'], [2.0, { foot: [76, 26, 5], way: [-0.26, 0.97, 0.09], high: 20 }], [2.22, { foot: [84, 30, 6], way: [-0.2, 0.5, 0.8], high: 32 }], [2.38, Z6.staff, '!']],
};
/** HE TURNS on it, an eighth at a time: he hangs himself on the hand that stands and swings his feet round it. */
export const TURNS1 = { long: 0.48 };
const about2 = (deg: number): Spot => { const p = put({ x: 0, y: 0, deg }, HAND2.k); return { x: HAND2.k[0] - p[0], y: HAND2.k[1] - p[1], deg }; };
const turn1By = (S: 1 | -1): OneMove => {
  const A = crouchAt(about2(-45 * S)), M = crouchAt(about2(-22 * S)), Z = crouchAt(about2(0)), a = about2(-45 * S), hop = (u: Step, v: Step, up: number): Step => ({ b: [(u.b[0] + v.b[0]) / 2, (u.b[1] + v.b[1]) / 2, up], to: (u.to + v.to) / 2, heel: 34, knee: [1, 0, 0.1] });
  return {
    second: true, from: -45 * S, to: 0, long: TURNS1.long, times: hold(0, TURNS1.long - 0.01, 0.055), root: (t) => { const v = smooth((t - 0.08) / 0.26); return [a.x * (1 - v), a.y * (1 - v), 0]; },
    body: [[0, { ...A.body }], [0.1, { ...A.body, pz: -6, bend: 21 }], [0.21, { ...M.body, pz: 6, roll: 4, bend: 8, pitch: 12, yaw: -22 * S, heat: 1.7 }], [0.34, { ...Z.body, pz: -8, bend: 23, roll: 14 }, '!'], [TURNS1.long, { ...Z.body }]],
    arm: [[0, { ...A.hand, p: put({ x: 0, y: 0, deg: -45 * S }, P2) }], [0.21, { ...M.hand, tl: 20 }], [0.36, { ...Z.hand, tl: 10, p: P2 }], [TURNS1.long, { ...Z.hand, p: P2 }]],
    feet: [[[0, A.feet[0]], [0.09, A.feet[0]], [0.2, hop(A.feet[0], Z.feet[0], 13)], [0.31, Z.feet[0], '!']], [[0, A.feet[1]], [0.12, A.feet[1]], [0.23, hop(A.feet[1], Z.feet[1], 11)], [0.34, Z.feet[1], '!']]],
    staff: [[0, A.staff], [0.09, A.staff], [0.21, { foot: [(A.staff.foot[0] + Z.staff.foot[0]) / 2, (A.staff.foot[1] + Z.staff.foot[1]) / 2, 10], way: M.staff.way, high: 38 }], [0.33, Z.staff, '!']],
  };
};
/** THE HAND HE STANDS ON STRUCK AWAY: it goes out sideways from under him, and he goes down on his face; and up on it again. */
export const FALLS1 = { down: 0.4, up: 1.75, long: 2.7 };
const E7: Spot = { x: 12, y: -7, deg: 0 }, Z7 = crouchAt(E7), FACE: Partial<Body> = { px: 20, py: -6, pz: -21.5, yaw: -14, pitch: 65, bend: 10, roll: -4, side: 0, twist: 12, faceUp: 30, heat: 0.5, jaw: 0.9, eyes: 0.6, short: 0.05 };
const falls1: OneMove = {
  long: FALLS1.long, second: true, from: 0, to: 0, times: [...hold(0, 0.5, 1 / 24), 0.5, 0.56, 0.64, ...hold(0.74, 1.75, 1 / 8), ...hold(1.75, FALLS1.long - 0.01, 1 / 16)], root: (t) => { const v = clamp((t - 0.2) / 0.2), u = clamp((t - 1.9) / 0.5); return [E7.x * (0.6 * v + 0.4 * u), E7.y * (0.5 * v + 0.5 * u), 0]; },
  body: [[0, { ...CROUCH }], [0.08, { px: 1, py: 2, pz: 2, pitch: 14, bend: 6, roll: 16, side: 8, twist: 12, faceUp: 16, jaw: 1, heat: 0.9 }], [0.24, { px: 11, py: -5, pz: -5, pitch: 38, bend: 8, roll: 14, side: 2, twist: 16, faceUp: 24 }], [FALLS1.down, FACE, '!'], [0.47, { ...FACE, pz: -16.5, pitch: 58, bend: 3 }], [0.56, { ...FACE, bend: 15, faceUp: 10 }, '!'], [1.1, { ...FACE, pz: -20.4, pitch: 63, bend: 13, faceUp: 0 }], [1.35, { ...FACE, pz: -19, pitch: 58, bend: 3, faceUp: 24, heat: 0.8, jaw: 0.6 }], [1.55, { ...FACE, pz: -21.5, pitch: 65, bend: 13, faceUp: 2 }, '!'], [1.78, { ...FACE, bend: 14, faceUp: 6, heat: 0.7 }],
    [2.04, { px: 18, py: -5, pz: -17, yaw: -8, pitch: 44, bend: 26, roll: 6, side: 2, twist: 6, faceUp: 12, heat: 1.1, eyes: 1.4, short: 0.1 }], [2.36, { px: 12, py: -3, pz: -11, yaw: -2, pitch: 28, bend: 25, roll: 11, side: 5, twist: 8, faceUp: 10, heat: 1.4 }], [FALLS1.long, { ...Z7.body, eyes: C1.pose.eyes }]],
  more: (t, p) => ({ roll: p.roll + 3 * Math.sin(t * 8) * within(t, 0.6, 1.8) }),
  arm: [[0, { ...HAND2, p: P2 }], [0.03, { ...HAND2, p: P2 }], [0.1, { w: [44, -42, 24], d: [0.6, -0.78, -0.1], c: 0.25, p: [-0.7, -0.4, 1] }], [0.24, { w: [38, -76, 30], d: [0.25, -0.95, 0.1], c: 0.4, p: [-0.8, -0.2, 0.7] }], [FALLS1.down, { k: [66, -106], az: -52, tl: 5, p: [-1, -0.25, 0.12], spread: 0.95 }, '!'], [1.8, { k: [66, -106], az: -52, tl: 5, p: [-1, -0.25, 0.12], spread: 0.95 }], [1.92, { w: [54, -78, 34], d: [0.6, -0.6, -0.5], c: 0.1, p: [-0.9, -0.5, 0.7], spread: 1.3 }], [2.08, { ...Z7.hand, tl: 9, p: [-0.7, -0.7, 0.9], spread: 1.35 }, '!'], [2.4, { ...Z7.hand, tl: 20, p: [-0.8, -0.8, 1] }], [FALLS1.long, { ...Z7.hand, p: P2, spread: 1.1 }]],
  feet: [[[0, FL2], [0.12, FL2], [0.26, F([-14, 12, 14], 16, 60, [0.4, 0.3, -1])], [0.44, F([-22, 12, 9], 14, 76, [0.4, 0.3, -1]), '!'], [1.98, F([-22, 12, 9], 14, 76, [0.4, 0.3, -1])], [2.14, F([-8, 12, 8], 16, 50, [0.8, 0.2, -0.4])], [2.26, Z7.feet[0], '!']], [[0, FR2], [0.16, FR2], [0.3, F([-4, -12, 12], -14, 60, [0.4, -0.3, -1])], [0.46, F([-15, -12, 8], -14, 74, [0.4, -0.3, -1]), '!'], [2.1, F([-15, -12, 8], -14, 74, [0.4, -0.3, -1])], [2.26, F([2, -12, 8], -16, 44, [0.8, -0.2, -0.4])], [2.4, Z7.feet[1], '!']]],
  staff: [[0, POLE2], [0.14, { ...POLE2, way: [0.05, 0.2] }], [0.28, { foot: [12, 34, 8], way: [0.4, 0.7, 0.5], high: 32 }], [0.42, { foot: [20, 30, 5], way: [0.4, 0.9, 0.1], high: 26 }, '!'], [1.95, { foot: [20, 30, 5], way: [0.4, 0.9, 0.1], high: 26 }], [2.16, { foot: [16, 30, 7], way: [0, 0.4, 0.9], high: 34 }], [2.3, Z7.staff, '!']],
};
/** THE LEFT HAND SHAKEN OFF: that side drops at once, he topples, tears the staff off his back, and it catches him; the hand that is left comes in under him (after art/fleshmancer_fight_moves.ts shakes). */
export const DROPS = { caught: 0.34, long: 1.15 };
const drops: OneMove = {
  long: DROPS.long, second: true, to: 0, times: [...hold(0, 0.44, 1 / 24), ...hold(0.46, DROPS.long - 0.01, 1 / 14)], root: still,
  body: [[0, { px: 16, py: 0, pz: 25, yaw: 0, pitch: 13, bend: 18, roll: -12, side: 0, twist: -26, faceUp: 0, faceTurn: 0, heat: 2, jaw: 1, eyes: 2, seen: 0, short: 0.05, wide: 0.12 }], [0.1, { px: 14, py: 6, pz: 17, pitch: 12, bend: 10, roll: -24, side: -6, twist: -12 }], [0.26, { px: 8, py: 18, pz: -6, pitch: 8, bend: 14, roll: -32, side: -10, twist: 8, faceUp: 10 }], [0.36, { px: 6, py: 21, pz: -14, pitch: 8, bend: 22, roll: -30, side: -6, twist: 12, faceUp: 6 }, '!'], [0.46, { px: 6, py: 20, pz: -10, pitch: 8, bend: 16, roll: -24, side: -2, twist: 12, heat: 1.4, jaw: 0.7 }], [0.72, { px: 4, py: 13, pz: -9, pitch: 13, bend: 18, roll: -4, side: 6, twist: 10, faceUp: 8 }], [DROPS.long, { ...CROUCH }]],
  arm: [[0, { k: [32.3, -54], az: -18, tl: 12, p: [-0.25, -0.7, 1], spread: 1.25 }], [0.3, { k: [32.3, -54], az: -18, tl: 20, p: [-0.5, -0.6, 1] }], [0.5, { k: [32.3, -54], az: -20, tl: 34, p: [-0.6, -0.6, 1] }], [0.6, { w: [30, -40, 34], d: [0.75, -0.25, -0.6], c: 0.06, p: [-0.7, -0.7, 1], spread: 1.3 }], [0.76, { ...HAND2, tl: 9, p: P2, spread: 1.3 }, '!'], [DROPS.long, { ...HAND2, p: P2, spread: 1.1 }]],
  feet: [[[0, F([-6, 12, 20], 18, 50)], [0.24, F([-2, 20, 4], 20, 10)], [0.32, F([-2, 22, 0], 24), '!'], [0.62, F([-2, 22, 0], 24)], [0.72, F([-8, 17, 6], 20, 24)], [0.82, FL2, '!']], [[0, F([4, -8, 18], -18, 50)], [0.28, F([4, -2, 4], -16, 20)], [0.36, F([4, -2, 0], -18), '!'], [0.74, F([4, -2, 0], -18)], [0.92, FR2]]],
  staff: [[0, { foot: [-24, 20, 30], way: [0.3, -0.5, 0.8], high: 34 }], [0.14, { foot: [0, 38, 26], way: [0, -0.1], high: 30 }], [0.28, { foot: [10, 56, 6], way: [-0.05, -0.46], high: 36 }], [DROPS.caught, { foot: [10, 58, 0], way: [-0.05, -0.5], high: 40 }, '!'], [0.6, { foot: [10, 58, 0], way: [-0.1, -0.55], high: 42 }], [0.72, { foot: [8, 44, 7], way: [-0.14, -0.2], high: 39 }], [0.86, POLE2, '!']],
};
// --- ACT THREE: ONE ARM AND THE STAFF --------------------------------------------------------------------------------------------------------------------------------------
/** THE SECOND ARM CUT OFF. The blow: it gives at its stitches; it is off him (from there on a thing of its own: tools/flesh_onearm_props.ts `offarm`), and he pitches over where it held him; his own great arm
 * comes out from under the yoke and catches him; he gets his feet under him; the staff goes up; its flame leaps; he stands. (`cut0` with it still on him, `cut1` without; seen from in front only.) */
export const CUT = { off: 0.15, caught: 0.43, up: 1.2, leaps: 1.6, long: 2.95 };
const cut0: OneMove = {
  long: CUT.off, second: true, from: 0, times: [0, 0.05, 0.1], root: still,
  body: [[0, { ...CROUCH }], [0.05, { px: -3, py: 5, pz: 3, pitch: 12, bend: 4, roll: 17, side: 9, twist: 16, faceUp: 18, jaw: 1, heat: 2, eyes: 2 }], [0.15, { px: 1, py: 2, pz: 2, pitch: 18, bend: 6, roll: 8, side: 6, twist: 10, faceUp: 18, jaw: 1 }]],
  arm: [[0, { ...HAND2, p: P2 }], [0.05, { ...HAND2, tl: 24, p: [-0.6, -1, 0.9] }], [0.15, { w: [46, -40, 24], d: [0.7, -0.6, -0.4], c: 0.15, p: [-0.4, -1, 0.7] }]],
  feet: [[[0, FL2]], [[0, FR2]]], staff: [[0, POLE2], [0.15, { foot: [8, 20, 3], way: [0.05, 0.02], high: 38 }]],
};
const C_ = (t: number): number => +(t - CUT.off).toFixed(4);
const HELD: Down = { k: [70, 25], az: 3, tl: 8 }, KNEEL: Partial<Body> = { px: 17, py: -8, pz: -17, yaw: 4, pitch: 50, bend: 17, roll: -10, side: -2, twist: -14, faceUp: 24, faceTurn: 0 };
const LIFT: Partial<Body> = { px: -3, py: -11, pz: 1, yaw: 0, pitch: -9, bend: -11, roll: -13, side: 7, twist: 16, faceUp: 14, faceTurn: 6, heat: 2.2, jaw: 1, eyes: 2 };
/** The staff held up as high as he can. */
const HIGHUP: Pole = { foot: [10, -31, 47], way: [-0.05, 0.03], high: 24 };
const cut1: OneMove = {
  long: +(CUT.long - CUT.off).toFixed(4), to: 0, times: hold(0, CUT.long - CUT.off - 0.01, 1 / 20), root: still,
  body: [[0, { px: 2, py: 2, pz: 2, pitch: 20, bend: 7, roll: 6, side: 6, twist: 8, faceUp: 18, faceTurn: 0, yaw: 0, heat: 1.8, jaw: 1, eyes: 2, seen: 0, short: 0.08, wide: 0.12 }], [0.13, { px: 9, py: -5, pz: -3, pitch: 38, bend: 10, roll: -15, side: -5, twist: -8, faceUp: 24 }], [C_(CUT.caught), KNEEL, '!'],
    [0.4, { ...KNEEL, pz: -13.5, pitch: 44, bend: 9, faceUp: 20, heat: 1 }], [0.55, { ...KNEEL, pz: -17.5, pitch: 48, bend: 24, faceUp: 2, heat: 0.6, jaw: 0.5, eyes: 1 }], [0.78, { px: 13, py: -8, pz: -14, pitch: 36, bend: 24, roll: -8, side: 3, twist: -6, faceUp: 6, heat: 0.7 }],
    [1.02, { px: 3, py: -10, pz: -8, pitch: 12, bend: 17, roll: -10, side: 12, twist: 4, faceUp: 6, heat: 1, jaw: 0.6, eyes: 1.4 }], [1.22, { px: 0, py: -11, pz: -7, pitch: 3, bend: 9, roll: -12, side: 12, twist: 8, faceUp: 6, heat: 1.3 }], [C_(CUT.leaps), LIFT, '<'],
    [2.15, { ...LIFT, pz: 0, bend: -9 }], [2.45, { px: 0, py: -10, pz: -6, pitch: 3, bend: 10, roll: -12, side: 14, twist: 8, faceUp: 6, heat: 1.5, jaw: 0.4 }], [+(CUT.long - CUT.off).toFixed(4), { ...STAND, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 1.42, 2.2); return { pz: p.pz + shiver(t, 0.5, 3) * k, bend: p.bend + shiver(t, 0.9, 5) * k + 2 * Math.sin(t * 11) * within(t, 0.42, 0.95) }; },
  arm: [[0, { w: [7, 24, 32], d: [0.35, 0.1, -0.9], c: 0.6, p: [-0.5, 1, 0.2], spread: 1.0 }], [0.14, { w: [36, 30, 42], d: [0.85, -0.05, -0.35], c: 0.1, p: [-0.4, 1, 0.4], spread: 1.35 }], [C_(CUT.caught), { ...HELD, p: [-0.3, 1, 0.7], spread: 1.35 }, '!'], [0.4, { ...HELD, tl: 13, p: [-0.3, 1, 0.9], spread: 1.3 }], [0.86, { ...HELD, tl: 12, p: [-0.4, 1, 0.8], spread: 1.25 }],
    [0.96, { w: [38, 32, 31], d: [0.72, 0.1, -0.6], c: 0.05, p: [-0.5, 1, 0.5], spread: 1.25 }], [1.08, { ...HAND, tl: 9, p: [-0.65, 1, 0.45], spread: 1.25 }, '!'], [1.45, { ...HAND, tl: 20, p: [-0.7, 1, 0.6], spread: 1.12 }], [2.2, { ...HAND, tl: 19, p: P0 }], [+(CUT.long - CUT.off).toFixed(4), { ...HAND, p: P0, spread: 1.1 }]],
  fat: through([[0, 0.45], [0.16, 0.85], [0.3, 1.12], [0.5, 1]]),
  feet: [[[0, FL2], [0.12, F([-14, 12, 12], 16, 60, [0.4, 0.3, -1])], [0.28, F([-15, 12, 9], 14, 74, [0.4, 0.3, -1]), '!'], [0.8, F([-15, 12, 9], 14, 74, [0.4, 0.3, -1])], [0.94, F([-7, 8, 8], 22, 30)], [1.06, FL, '!']], [[0, FR2], [0.14, FR2], [0.28, F([-3, -14, 9], -14, 70, [0.4, -0.3, -1]), '!'], [0.66, F([-3, -14, 9], -14, 70, [0.4, -0.3, -1])], [0.8, F([0, -21, 7], -24, 30)], [0.92, FR, '!']]],
  staff: [[0, { foot: [10, 14, 4], way: [0.1, -0.1], high: 38 }], [0.13, { foot: [26, -14, 14], way: [0.4, -0.3], high: 40 }], [0.27, { foot: [32, -35, 0], way: [0.24, 0.02], high: 46 }, '!'], [0.86, { foot: [32, -35, 0], way: [0.1, 0.08], high: 44 }], [1.02, { foot: [22, -35, 6], way: [0.02, 0.1], high: 40 }], [1.22, { foot: [18, -34, 14], way: [0.08, 0.06], high: 34 }], [C_(CUT.leaps), HIGHUP, '<'], [2.2, HIGHUP], [2.42, { foot: [15, -36, 14], way: [-0.06, 0.1], high: 38 }], [2.6, POLE, '!']],
};
/** HIS END: struck, he lifts the staff for one more spell; it draws breath, and blows back on him; and at one seam after the other he comes apart, down on his knees, down, till there is only his robe on the
 * floor, and then not even that. The staff stands where he put it, alone; its skull flares up once, and what it drove so long, his great hand, comes for the hero (art/fleshmancer_last_hand.ts; how long it burns
 * till then the game knows: `waits`, round and round); it goes out, all at once; and last of all the staff goes over. (His arm, his hand and all the dead he was made of: godot/scripts/flesh_onearm_end.gd.) */
export const ENDS = { lifts: 0.95, back: 1.4, seams: [1.52, 1.84, 2.14, 2.42], gone: 2.55, flares: 2.8, waits: [3.4, 4.4], out: 4.6, long: 5, tips: 0.44, lies: 0.75 };
const DOWN_: Partial<Body> = { px: 6, py: -6, pz: -26, yaw: 0, pitch: 34, bend: 34, roll: -4, side: 0, twist: 0, faceUp: -22, faceTurn: 0, jaw: 0.8, eyes: 0.8 };
/** Its skull, once it burns by itself: it flares up, burns on, and is out: when, how hot, how far its jaws are open, how its eyes burn. */
const ALONE = [[2.65, 1.6, 0.5, 0.8], [ENDS.flares, 1.6, 0.45, 0.8], [2.86, 3, 1.35, 2], [3.06, 3, 1.3, 2], [3.36, 1.9, 0.7, 2], [4.5, 1.8, 0.6, 2], [ENDS.out, 0.7, 0.55, 1], [4.63, 0, 0.5, 0], [ENDS.long, 0, 0.3, 0]];
const alone = (t: number): Partial<Body> => { let i = 0; while (i < ALONE.length - 2 && t > ALONE[i + 1][0]) i++; const [a, c] = [ALONE[i], ALONE[i + 1]], u = Math.max(0, Math.min(1, (t - a[0]) / (c[0] - a[0]))), [heat, jaw, eyes] = [1, 2, 3].map((j) => a[j] + (c[j] - a[j]) * u); return { heat, jaw, eyes }; };
const ends: OneMove = {
  long: ENDS.long, from: 0, root: still, times: [...hold(0, 0.5, 1 / 20), ...hold(0.5, 1.35, 1 / 16), ...hold(1.35, 2.6, 1 / 20), 2.6, 2.7, 2.8, 2.84, 2.88, 2.93, 2.99, 3.06, 3.14, 3.23, 3.32, ...hold(3.4, 4.45, 0.1), 4.6, 4.64, 4.72],
  body: [[0, { ...STAND, seen: 0 }], [0.1, { px: -7, py: -8, pz: -5, pitch: 10, bend: 28, roll: -5, side: 6, twist: 20, faceUp: -10, jaw: 1, heat: 0.6, eyes: 2 }], [0.3, { px: -5, py: -10, pz: -9, pitch: 8, bend: 24, roll: -11, side: 14, twist: 8, faceUp: 2, heat: 1 }], [0.62, { px: -1, py: -11, pz: -8, pitch: 4, bend: 14, roll: -12, side: 13, twist: 6, faceUp: 6, heat: 1.6, jaw: 0.6 }],
    [ENDS.lifts, { ...LIFT, heat: 2.4 }, '<'], [1.32, { ...LIFT, pz: 3, bend: -14, pitch: -11, heat: 3 }], [ENDS.back, { px: -2, py: -10, pz: -4, pitch: -2, bend: 10, roll: -8, side: 6, twist: -8, faceUp: 26, jaw: 1, heat: 3 }], [1.52, { px: -10, py: -8, pz: -6, pitch: -22, bend: -20, roll: -4, side: -6, twist: 26, faceUp: 30, jaw: 1, heat: 2.4, eyes: 2 }, '<'],
    [1.7, { px: -6, py: -8, pz: -12, pitch: 6, bend: 20, roll: -8, side: 4, twist: 4, faceUp: 0 }], [1.84, { px: -8, py: -3, pz: -13, pitch: -10, bend: -4, roll: 10, side: 10, twist: -22, faceUp: 18, heat: 2 }, '<'], [2.0, { px: -2, py: -6, pz: -18, pitch: 16, bend: 28, roll: -4, side: 0, twist: 0, faceUp: -8, heat: 1.8 }], [2.14, { px: -4, py: -8, pz: -20, pitch: 6, bend: 12, roll: -14, side: -8, twist: 16, faceUp: 10, heat: 1.7 }, '<'],
    [2.42, DOWN_], [2.5, { ...DOWN_, pz: -30, pitch: 40, bend: 38 }], [ENDS.gone, { ...DOWN_, pz: -260, pitch: 40, bend: 38, jaw: 0.5 }], [2.8, { heat: 1.6 }], [4.4, { heat: 1.35 }], [5.15, { pz: -260, jaw: 0.35 }], [6, { ...DOWN_, pz: -260, pitch: 40, bend: 38, eyes: 0, jaw: 0.35 }]],
  more: (t, p) => { const k = within(t, 0.9, 1.4); return { pz: p.pz + shiver(t, 0.8, 3) * k, bend: p.bend + shiver(t, 1.5, 5) * k, ...(t > 2.65 ? alone(t) : {}) }; }, gone: ENDS.gone,
  arm: [[0, { ...HAND, p: P0 }], [0.3, { ...HAND, tl: 9, p: [-0.65, 1, 0.4] }], [0.95, { ...HAND, tl: 22, p: [-0.75, 1, 0.65] }], [1.45, { ...HAND, tl: 18, p: P0 }], [1.55, { ...HAND, tl: 34, p: [-0.8, 1, 0.8], spread: 1.35 }], [1.75, { ...HAND, tl: 8, p: [-0.6, 1, 0.4], spread: 1.3 }], [2.5, { ...HAND, tl: 6, p: [-0.5, 1, 0.3], spread: 1.25 }], [ENDS.gone, { w: [30, 30, -200], d: [0.5, 0, -0.8], c: 0.5, p: [-0.5, 1, 0.3] }], [ENDS.long, { w: [30, 30, -200], d: [0.5, 0, -0.8], c: 0.5, p: [-0.5, 1, 0.3] }]],
  feet: [[[0, FL], [2.1, FL], [2.36, F([-14, 9, 8], 16, 74, [0.5, 0.2, -1])], [2.5, F([-14, 9, 8], 16, 74, [0.5, 0.2, -1])], [ENDS.gone, F([-14, 9, -230], 16, 74, [0.5, 0.2, -1])]], [[0, FR], [2.0, FR], [2.28, F([-10, -20, 8], -20, 74, [0.5, -0.2, -1])], [2.5, F([-10, -20, 8], -20, 74, [0.5, -0.2, -1])], [ENDS.gone, F([-10, -20, -230], -20, 74, [0.5, -0.2, -1])]]],
  staff: [[0, POLE], [0.55, { ...POLE, way: [0.02, 0.12], high: 40 }], [0.72, { foot: [16, -35, 14], way: [0.06, 0.06], high: 34 }], [ENDS.lifts, HIGHUP, '<'], [1.3, { ...HIGHUP, way: [-0.1, 0.06] }], [ENDS.back, { foot: [14, -34, 40], way: [-0.34, 0.24], high: 24 }], [1.52, { foot: [18, -38, 26], way: [-0.42, 0.3], high: 30 }], [1.76, { foot: [16, -37, 0], way: [0.03, 0.03], high: 42 }, '!'], [6, { foot: [16, -37, 0], way: [0.02, 0.03], high: 30 }]],
};
/** THE STAFF GOES OVER, the last of all, whichever of four ways is clear: to his right, away from who looks on, toward them, to his left; slowly, then all at once; its skull strikes the stones, once more, and it lies. */
const staffOver = (x: number, y: number): OneMove => {
  const N = { ...DOWN_, pz: -260, pitch: 40, bend: 38, heat: 0, eyes: 0, jaw: 0.3 }, F0: Pole = { foot: [16, -37, 0], way: [0.02, 0.03], high: -90 }, to = (deg: number, slip = 0): Pole => { const g = (deg * Math.PI) / 180; return { foot: [16 - x * slip, -37 - y * slip, deg > 60 ? 0.38 : 0], way: [x * Math.sin(g) + 0.02 * Math.cos(g), y * Math.sin(g) + 0.03 * Math.cos(g), Math.cos(g)], high: -90 }; };
  return { ...ends, long: ENDS.lies, times: [0, 0.08, 0.16, 0.22, 0.28, 0.33, 0.37, 0.405, ENDS.tips, 0.49, 0.55, 0.62], body: [[0, N], [ENDS.lies, N]], more: undefined, gone: 0, arm: [[-2, { ...HAND, p: P0 }], [-1, { w: [30, 30, -200], d: [0.5, 0, -0.8], c: 0.5, p: [-0.5, 1, 0.3] }], [ENDS.lies, { w: [30, 30, -200], d: [0.5, 0, -0.8], c: 0.5, p: [-0.5, 1, 0.3] }]],
    feet: [[[0, F([-14, 9, -230], 16, 74, [0.5, 0.2, -1])]], [[0, F([-10, -20, -230], -20, 74, [0.5, -0.2, -1])]]],
    staff: [[0, F0], [0.08, to(4)], [0.16, to(12)], [0.22, to(22)], [0.28, to(36)], [0.33, to(51, 1)], [0.37, to(64, 2)], [0.405, to(75, 3)], [ENDS.tips, to(83.5, 4), '!'], [0.49, to(77, 5)], [0.55, to(80, 5)], [0.62, to(83.5, 5), '!'], [ENDS.lies, to(83.5, 5)]] };
};
const staffL = staffOver(0.24, -0.97), staffB = staffOver(-0.86, -0.51), staffF = staffOver(0.93, -0.36), staffR = staffOver(0.6, 0.8);
/** (as it falls nobody holds it any more: his right hand, that goes with it wherever it lies, is taken out) */
export const letGo = (b: Solid7): void => { const his = new Set(b.parts().flatMap((n, i) => (/^(hand|fore|sleeve|cuff)R/.test(n) ? [i] : []))), T = b.tris.filter((t) => !his.has(t.g)); b.tris.length = 0; for (const t of T) b.tris.push(t); };
// THE STAFF'S OWN FIRE, AND THREE SPELLS OUT OF IT ------------------------------------------------------------------------------------------------------------------------
/** THE FLAME: the staff comes up off the floor; he leans back, its skull opens its jaws and draws breath; and he throws himself in behind it: the staff level under his arm, the skull looking out over its end.
 * The fire breaks out of its jaws at `goes`. */
export const FLAME = { draws: 0.3, goes: 0.93, long: 1.0 };
const CAST: Partial<Body> = { ...STAND, px: 7, py: -9, pz: -10, yaw: 0, pitch: 20, bend: 8, roll: -6, side: 6, twist: 26, faceUp: 10, faceTurn: 2, heat: 2.4, jaw: 1.35, eyes: 2, nod: 60, short: 0.05 };
const CASTS: Pole = { foot: [-4, -22, 31], way: [0.95, 0.04, 0.26], high: 28 }, CL = F([13, 8, 0], 8), CR = F([-16, -23, 0], -44, 16), PC: V3 = [-0.8, 0.9, 0.7];
const BREATH: Partial<Body> = { px: -10, py: -12, pz: -1, yaw: 0, pitch: -19, bend: -19, roll: -10, side: 6, twist: 18, faceUp: 20, faceTurn: 4, heat: 0.5, jaw: 1.2, eyes: 2, nod: 26, short: 0.12 };
const flame: OneMove = {
  long: FLAME.long, from: 0, root: still, times: [...hold(0, 0.78, 1 / 14), 0.8, 0.86, 0.9, 0.93, 0.96],
  body: [[0, { ...STAND, seen: 0 }], [0.12, { px: 1, py: -10, pz: -9, pitch: 8, bend: 16, roll: -9, side: 13, twist: 4, heat: 1.6, jaw: 0.3 }], [0.42, { ...BREATH, heat: 1.0, jaw: 0.95 }], [0.78, { ...BREATH, px: -12, pitch: -23, bend: -25, pz: 1.5, heat: 0.12, jaw: 1.45 }], [0.86, { ...BREATH, px: -7, pitch: -15, bend: -16, pz: -5, heat: 0.3, jaw: 1.45, nod: 36 }], [FLAME.goes, { ...CAST, px: 9, pitch: 24, bend: 11 }, '!'], [FLAME.long, CAST]],
  more: (t, p) => { const k = within(t, 0.4, 0.86); return { pz: p.pz + shiver(t, 0.5, 3) * k, bend: p.bend + shiver(t, 1.0, 5) * k, roll: p.roll + shiver(t, 0.7, 1) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.12, { ...HAND, tl: 9, p: [-0.65, 1, 0.4] }], [0.5, { ...HAND, tl: 24, p: [-0.76, 1, 0.68] }], [0.82, { ...HAND, tl: 25, p: [-0.76, 1, 0.7] }], [FLAME.goes, { ...HAND, tl: 11, p: PC, spread: 1.25 }, '!'], [FLAME.long, { ...HAND, tl: 12, p: PC, spread: 1.2 }]],
  feet: [[[0, FL], [0.78, FL], [0.85, F([6, 7, 6], 18, -10)], [FLAME.goes, CL, '!']], [[0, FR], [0.14, FR], [0.24, F([-8, -24, 5], -36, 16)], [0.33, CR, '!']]],
  staff: [[0, POLE], [0.1, { ...POLE, foot: [16, -37, 2] }], [0.42, { foot: [10, -28, 26], way: [0.3, 0.02], high: 28 }], [0.8, { foot: [4, -28, 31], way: [0.2, 0.02], high: 28 }], [0.87, { foot: [2, -26, 30], way: [0.6, 0.04, 0.75], high: 28 }], [FLAME.goes, { ...CASTS, foot: [0, -22, 31] }, '!'], [FLAME.long, CASTS]],
};
/** HE DRAWS IT ACROSS THE HALL: an eighth of a turn at a time, round the great hand that stands: `S` 1 to his left, -1 to his right; one after the other, as many as he likes. Told on the floor of the way he
 * looks at its end. */
export const FIRES = { long: 0.42 };
const castAt = (o: Spot): { body: Partial<Body>; hand: Down; feet: [Step, Step]; staff: Pole } => {
  const p = put(o, [CAST.px ?? 0, CAST.py ?? 0]), k = put(o, HAND.k), f = (s: Step): Step => ({ b: put(o, s.b), to: s.to + o.deg, heel: s.heel, knee: s.knee }), v = put({ x: 0, y: 0, deg: o.deg }, CASTS.way);
  return { body: { ...CAST, px: p[0], py: p[1], yaw: o.deg, faceTurn: (CAST.faceTurn ?? 0) + o.deg }, hand: { k: [k[0], k[1]], az: HAND.az + o.deg, tl: 12 }, feet: [f(CL), f(CR)], staff: { foot: put(o, CASTS.foot), way: [v[0], v[1], CASTS.way[2]], high: CASTS.high } };
};
const fireBy = (S: 1 | -1): OneMove => {
  const N = 4, at = Array.from({ length: N + 1 }, (_, i) => castAt(about(-45 * S * (1 - i / N)))), A = at[0], Z = at[N], T = FIRES.long, one = S > 0 ? 1 : 0, two = 1 - one;
  const over = (u: Step, v: Step): Step => ({ b: [(u.b[0] + v.b[0]) / 2, (u.b[1] + v.b[1]) / 2, 6], to: (u.to + v.to) / 2, heel: Math.max(u.heel, v.heel, 24), knee: norm(kneeOf((u.to + v.to) / 2), [1, 0, 0]) });
  const f = (k: 0 | 1, t0: number): readonly FootKey[] => [[0, A.feet[k]], [t0, A.feet[k]], [t0 + 0.09, over(A.feet[k], Z.feet[k])], [t0 + 0.17, Z.feet[k], '!']];
  const f1 = f(one as 0 | 1, 0.02), f2 = f(two as 0 | 1, 0.21);
  return {
    from: -45 * S, to: 0, long: T, times: hold(0, T - 0.01, T / 8), root: (t) => { const q = about(-45 * S * (1 - t / T)); return [t >= T - 1e-6 ? 0 : q.x, t >= T - 1e-6 ? 0 : q.y, 0]; },
    body: at.map((q, i) => [(T * i) / N, { ...q.body, pz: (CAST.pz ?? 0) + (i % 2 ? 1.6 : -0.8), roll: (CAST.roll ?? 0) - 3 * S, side: (CAST.side ?? 0) - 2 * S }, '/'] as BodyKey),
    more: (t, p) => ({ bend: p.bend + 1.2 * Math.sin((t / T) * Math.PI * 4), jaw: 1.3 + 0.1 * Math.sin((t / T) * Math.PI * 6), heat: 2.4 + 0.2 * Math.sin((t / T) * Math.PI * 4) }),
    arm: at.map((q, i) => [(T * i) / N, { ...q.hand, az: q.hand.az + 9 * S * (1 - (2 * i) / N), tl: i % 2 ? 17 : 13, p: put({ x: 0, y: 0, deg: -45 * S * (1 - i / N) }, PC), spread: 1.2 }, '/'] as ArmKey),
    feet: (S > 0 ? [f2, f1] : [f1, f2]) as readonly [readonly FootKey[], readonly FootKey[]],
    staff: at.map((q, i) => [(T * i) / N, q.staff, '/'] as PoleKey),
  };
};
/** It is out: the skull hangs, its jaws still open; he takes it back, and stands. */
export const OUT = { long: 0.7 };
const flameout: OneMove = {
  long: OUT.long, to: 0, root: still, times: hold(0, OUT.long - 0.01, 1 / 15),
  body: [[0, { ...CAST, seen: 0 }], [0.14, { ...CAST, px: 4, pz: -13, pitch: 24, bend: 19, faceUp: -2, heat: 0.3, jaw: 1.1, eyes: 1, nod: 40 }], [0.4, { px: 2, py: -10, pz: -9, pitch: 8, bend: 17, roll: -10, side: 13, twist: 8, faceUp: 0, heat: 0.7, jaw: 0.5, nod: 6 }], [0.52, { nod: 0 }], [OUT.long, { ...STAND, eyes: REST.eyes, nod: 0, seen: 0 }]],
  arm: [[0, { ...HAND, tl: 12, p: PC, spread: 1.2 }], [0.2, { ...HAND, tl: 8, p: [-0.65, 1, 0.45] }], [OUT.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, CL], [0.32, CL], [0.42, F([4, 7, 5], 20, 10)], [0.52, FL, '!']], [[0, CR], [0.16, CR], [0.26, F([-6, -25, 5], -36, 14)], [0.36, FR, '!']]],
  staff: [[0, CASTS], [0.15, { foot: [2, -26, 24], way: [0.95, 0.02, 0.05], high: 30 }], [0.36, { foot: [16, -33, 12], way: [0.34, 0.1], high: 38 }], [0.5, POLE, '!']],
};
/** THE SKULLS: up on his toes with the staff as high as he can, and he knocks it on the floor. They come up at `hits`. */
export const KNOCK = { up: 0.4, hits: 0.54, long: 1.45 };
const BOWS: Partial<Body> = { px: 9, py: -12, pz: -14, yaw: 0, pitch: 24, bend: 20, roll: -4, side: 4, twist: 18, faceUp: 14, faceTurn: 4, heat: 2.6, jaw: 1.2, eyes: 2 };
const knock: OneMove = {
  long: KNOCK.long, from: 0, to: 0, root: still, times: [...hold(0, 0.42, 1 / 15), 0.42, 0.46, 0.5, 0.54, 0.58, 0.63, 0.7, 0.78, ...hold(0.88, 1.12, 0.1), ...hold(1.12, KNOCK.long - 0.01, 1 / 15)],
  body: [[0, { ...STAND, seen: 0 }], [0.12, { px: 2, py: -10, pz: -9.5, pitch: 9, bend: 17, roll: -8, side: 12, twist: 6, heat: 1.6 }], [KNOCK.up, { px: -3, py: -11, pz: 4, yaw: 0, pitch: -10, bend: -12, roll: -12, side: 6, twist: 18, faceUp: 14, heat: 2.2, jaw: 0.9, eyes: 2 }], [0.45, { px: -3, pz: 4.4, pitch: -11, bend: -13 }], [KNOCK.hits, BOWS, '!'], [0.63, { ...BOWS, pz: -11.5, bend: 15 }], [0.78, { ...BOWS, pz: -14.5, bend: 21 }], [1.06, { ...BOWS, pz: -13, bend: 18, heat: 2 }], [KNOCK.long, { ...STAND, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.56, 1.1); return { bend: p.bend + shiver(t, 0.9, 5) * k, pz: p.pz + shiver(t, 0.5, 3) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [KNOCK.up, { ...HAND, tl: 25, p: [-0.76, 1, 0.7] }], [KNOCK.hits, { ...HAND, tl: 7, p: [-0.6, 1, 0.4], spread: 1.25 }, '!'], [1.1, { ...HAND, tl: 9, p: [-0.64, 1, 0.42], spread: 1.2 }], [KNOCK.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, FL], [0.22, FL], [KNOCK.up, heeled(FL, 34)], [KNOCK.hits, FL, '!']], [[0, FR], [0.22, FR], [KNOCK.up, heeled(FR, 40)], [0.46, heeled(FR, 40)], [KNOCK.hits, F([10, -25, 0], -20), '!'], [1.1, F([10, -25, 0], -20)], [1.2, F([6, -25, 5], -26, 16)], [1.3, FR, '!']]],
  staff: [[0, POLE], [0.14, { ...POLE, foot: [17, -36, 2] }], [KNOCK.up, { foot: [22, -31, 42], way: [-0.02, 0.04], high: 23 }], [0.45, { foot: [22, -31, 43], way: [-0.03, 0.04], high: 23 }], [KNOCK.hits, { foot: [30, -34, 0], way: [0.02, 0.05], high: 43 }, '!'], [1.14, { foot: [30, -34, 0], way: [0.04, 0.06], high: 43 }], [1.26, { foot: [22, -36, 6], way: [-0.02, 0.1], high: 42 }], [1.36, POLE, '!']],
};
/** THE RIBS: he drives the staff into the floor and hangs himself on it backwards, like on a crowbar: the floor gives at `breaks`. */
export const LEVER = { drives: 0.5, heaves: 0.72, breaks: 0.98, out: 1.5, long: 2.0 };
const lever: OneMove = {
  long: LEVER.long, from: 0, to: 0, root: still, times: [...hold(0, 0.42, 1 / 15), 0.42, 0.46, 0.5, 0.54, 0.6, 0.68, 0.76, 0.84, 0.9, 0.94, 0.98, 1.02, 1.08, 1.16, ...hold(1.26, 1.5, 0.12), ...hold(1.5, LEVER.long - 0.01, 1 / 15)],
  body: [[0, { ...STAND, seen: 0 }], [0.12, { px: 1, py: -10, pz: -9, pitch: 7, bend: 16, roll: -9, side: 13, twist: 5 }], [0.36, { px: -3, py: -11, pz: 1, yaw: 0, pitch: -9, bend: -12, roll: -11, side: 4, twist: 20, faceUp: 10, heat: 2, jaw: 0.7, eyes: 2 }], [LEVER.drives, { px: 17, py: -11, pz: -13, pitch: 34, bend: 18, roll: -2, side: 0, twist: 22, faceUp: 16, heat: 2.2, jaw: 1 }, '!'],
    [LEVER.heaves, { px: 13, py: -11, pz: -16, pitch: 20, bend: 20, roll: -4, side: 2, twist: 14, faceUp: 8, jaw: 0.6 }], [0.86, { px: 6, py: -11, pz: -15, pitch: 6, bend: 12, roll: -6, side: 4, twist: 10, faceUp: 8 }], [LEVER.breaks, { px: -13, py: -22, pz: -14, pitch: -20, bend: -14, roll: -25, side: -10, twist: 0, faceUp: 24, heat: 2.6, jaw: 1.2 }, '<'], [1.12, { px: -15, py: -25, pz: -17, pitch: -23, bend: -8, roll: -30, side: -12, faceUp: 26 }],
    [1.46, { px: -13, py: -23, pz: -15, pitch: -18, bend: -6, roll: -25, side: -8, faceUp: 18, heat: 2 }], [1.66, { px: -5, py: -10, pz: -10, pitch: -2, bend: 10, roll: -10, side: 10, twist: 6, faceUp: 6, heat: 1.4, jaw: 0.5 }], [LEVER.long, { ...STAND, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.56, 0.92) + within(t, 1.04, 1.44); return { bend: p.bend + shiver(t, 1.3, 5) * k, pz: p.pz + shiver(t, 0.7, 3) * k, roll: p.roll + shiver(t, 0.9, 1) * k }; },
  arm: [[0, { ...HAND, p: P0 }], [0.36, { ...HAND, tl: 23, p: [-0.76, 1, 0.68] }], [LEVER.drives, { ...HAND, tl: 8, p: [-0.5, 1, 0.5], spread: 1.25 }, '!'], [0.84, { ...HAND, tl: 11, p: [-0.6, 1, 0.5] }], [LEVER.breaks, { ...HAND, tl: 24, p: [-0.85, 1, 0.5], spread: 1.3 }], [1.44, { ...HAND, tl: 22, p: [-0.82, 1, 0.5], spread: 1.25 }], [LEVER.long, { ...HAND, p: P0, spread: 1.1 }]],
  feet: [[[0, FL], [0.24, FL], [0.36, F([6, 6, 7], 20, 10)], [LEVER.drives, F([20, 7, 0], 6), '!'], [0.88, F([20, 7, 0], 6)], [LEVER.breaks, F([20, 7, 0], 6, -24)], [1.5, F([20, 7, 0], 6, -20)], [1.6, F([8, 6, 5], 18, 8)], [1.7, FL, '!']], [[0, FR], [0.36, heeled(FR, 40)], [0.5, heeled(FR, 58)], [0.7, heeled(FR, 40)], [0.86, FR], [0.96, F([-14, -34, 4], -50, 6)], [1.03, F([-24, -42, 0], -58), '!'], [1.56, F([-24, -42, 0], -58)], [1.68, F([-10, -32, 5], -42, 14)], [1.78, FR, '!']]],
  staff: [[0, POLE], [0.12, { ...POLE, foot: [18, -36, 3] }], [0.36, { foot: [44, -33, 34], way: [-0.42, 0.06], high: 40 }], [LEVER.drives, { foot: [60, -31, -9], way: [-0.46, 0.05], high: 52 }, '!'], [LEVER.heaves, { foot: [60, -31, -9], way: [-0.5, 0.06], high: 53 }], [0.86, { foot: [60, -31, -9], way: [-0.62, 0.08], high: 53 }], [LEVER.breaks, { foot: [56, -29, -8], way: [-1.5, -0.85], high: 56 }, '<'], [1.12, { foot: [56, -29, -8], way: [-1.85, -1.1], high: 56 }], [1.46, { foot: [56, -29, -8], way: [-1.6, -0.95], high: 56 }], [1.58, { foot: [40, -33, 8], way: [-0.6, -0.2], high: 48 }], [1.8, POLE, '!']],
};
/** THE SLAM: up on his two legs, the arm straight up over him, the hand opening at the top of it; it comes down flat, he after it; he leans on it; and gets up behind it. */
export const SLAM = { up: 0.6, goes: 0.98, hit: 1.12, lies: 2.15, long: 2.85 };
const KS: readonly [number, number] = [112, 2], E8 = behindIt(KS), Z8 = stoodAt(E8), LS = F([20, 10, 0], 14), RS = F([-14, -20, 0], -34), RS2 = F([54, -20, 0], -14);
const TALL: Partial<Body> = { px: 4, py: -5, pz: 6, yaw: 0, pitch: -15, bend: -20, roll: -6, side: -10, twist: 16, faceUp: 22, faceTurn: 2, heat: 2.2, jaw: 1, eyes: 2 }, LEANS: Partial<Body> = { px: 56, py: -7, pz: -15, yaw: -8, pitch: 46, bend: 24, roll: 0, side: 2, twist: -20, faceUp: 14, faceTurn: 0, heat: 1.2, jaw: 0.8 };
const slam: OneMove = {
  long: SLAM.long, from: 0, to: E8.deg, times: [...hold(0, 0.64, 1 / 16), ...hold(0.64, 0.96, 0.08), 0.98, 1.01, 1.04, 1.0667, 1.0933, 1.12, 1.15, 1.19, 1.24, 1.3, 1.4, ...hold(1.52, 2.1, 0.145), ...hold(2.1, SLAM.long - 0.01, 1 / 15)],
  root: (t) => { const k = clamp((t - 0.98) / 0.16), v = clamp((t - 2.2) / 0.5); return [E8.x * (0.6 * k + 0.4 * smooth(v)), E8.y * smooth(v), t >= SLAM.long - 1e-6 ? E8.deg : 0]; },
  body: [[0, { ...STAND, seen: 0 }], [0.14, { px: 3, py: -9, pz: -13, pitch: 14, bend: 22, roll: -5, side: 12, twist: 0, faceTurn: 4, heat: 1.4 }], [0.34, { px: 2, py: -7, pz: -4, pitch: -2, bend: 2, roll: -8, side: 0, twist: 10, faceUp: 10, heat: 1.8, jaw: 0.5 }], [SLAM.up, TALL], [0.92, { ...TALL, px: 3, pz: 7, pitch: -18, bend: -24, twist: 18 }],
    [SLAM.goes, { px: 8, py: -5, pz: 5, pitch: -10, bend: -20, roll: -4, side: -8, twist: 4, faceUp: 20, seen: 0.35 }], [1.05, { px: 32, py: -5, pz: 8, pitch: 18, bend: 2, roll: -2, side: -4, twist: -16, faceUp: 38, seen: 0.4, jaw: 1.1, heat: 2.4, eyes: 2 }], [SLAM.hit, { ...LEANS, pitch: 50, bend: 26, pz: -16, faceUp: 58, seen: 0.4, eyes: 2 }, '!'], [1.22, { ...LEANS, pz: -11, bend: 17, pitch: 42, faceUp: 50, seen: 0.35, eyes: 2 }], [1.42, { ...LEANS, bend: 28, faceUp: 6, seen: 0.1, heat: 0.8, jaw: 0.5, eyes: 1 }],
    [1.75, { ...LEANS, pz: -13.5, bend: 23, faceUp: 4, seen: 0, heat: 0.8, jaw: 0.4, eyes: 1 }], [2.05, { ...LEANS, bend: 27, faceUp: 0, heat: 0.9, eyes: 1.2 }], [2.3, { px: 54, py: -8, pz: -13, yaw: -18, pitch: 28, bend: 26, roll: 2, side: 8, twist: -8, faceUp: 6, faceTurn: -14, heat: 1.1 }], [2.55, { px: E8.x - 6, py: E8.y - 8, pz: -8, yaw: -38, pitch: 12, bend: 17, roll: -5, side: 13, twist: 4, faceUp: 5, faceTurn: -30, heat: 1.2, jaw: 0.4 }], [SLAM.long, { ...Z8.body, eyes: REST.eyes, seen: 0 }]],
  more: (t, p) => { const k = within(t, 0.6, 0.96); return { pz: p.pz + shiver(t, 0.6, 3) * k, roll: p.roll + shiver(t, 1.1, 1) * k, bend: p.bend + shiver(t, 0.9, 5) * k + 1.6 * Math.sin(t * 9) * within(t, 1.4, 2.1) }; },
  arm: [[0, { ...HAND, p: P0 }], [0.14, { ...HAND, tl: 8, p: [-0.6, 1, 0.4] }], [0.22, { ...HAND, tl: 42, p: [-0.6, 0.8, 0.8] }], [0.32, { w: [26, 40, 44], d: [0.4, 0.2, -0.6], c: 0.5, p: [-0.6, 0.9, 0.2], spread: 1.1 }], [0.44, { w: [2, 40, 84], d: [-0.4, 0.2, 0.9], c: 0.75, p: [-0.7, 0.8, -0.2], palm: 0.5 }], [SLAM.up, { w: [-4, 20, 124], d: [-0.2, -0.05, 1], c: 0.5, p: [-0.7, 0.8, 0], palm: 1, spread: 1.2 }], [0.74, { w: [-5, 18, 127], d: [-0.3, -0.05, 1], c: 0, p: [-0.7, 0.8, 0], palm: 1, spread: 1.5 }], [0.92, { w: [-12, 18, 126], d: [-0.5, 0, 0.9], c: 0, p: [-0.7, 0.8, 0], palm: 1, spread: 1.5 }],
    [SLAM.goes, { w: [-4, 17, 128], d: [-0.3, 0, 1], c: 0, p: [-0.6, 0.9, 0], palm: 0.7, spread: 1.5 }], [1.0267, { w: [34, 14, 128], d: [0.5, 0, 0.8], c: 0, p: [-0.4, 1, 0.2], palm: 0, spread: 1.5 }], [1.06, { w: [78, 9, 106], d: [0.95, 0, 0.1], c: 0, p: [-0.3, 1, 0.3], spread: 1.5 }], [1.0933, { w: [92, 5, 58], d: [0.95, 0, -0.2], c: 0, p: [-0.2, 1, 0.5], spread: 1.5 }],
    [SLAM.hit, { k: KS, az: -4, tl: 7, p: [-0.2, 0.9, 0.9], spread: 1.45 }, '!'], [1.3, { k: KS, az: -4, tl: 6, p: [-0.2, 0.9, 0.9], spread: 1.4 }], [2.1, { k: KS, az: -4, tl: 9, p: [-0.25, 0.9, 0.9], spread: 1.25 }], [2.4, { k: KS, az: -20, tl: 11, p: [-0.3, 0.6, 1], spread: 1.15 }], [SLAM.long, { ...Z8.hand, p: put({ x: 0, y: 0, deg: -45 }, P0), spread: 1.1 }]],
  feet: [[[0, FL], [0.3, FL], [0.4, F([10, 9, 8], 18, 6)], [0.5, LS, '!'], [0.97, LS], [1.03, heeled(LS, 50)], [1.08, F([30, 9, 14], 8, 60, [0.8, 0.2, -0.4])], [1.16, F([24, 9, 7], 6, 66, [0.9, 0.2, -0.5]), '!'], [2.2, F([24, 9, 7], 6, 66, [0.9, 0.2, -0.5])], [2.34, F([40, 10, 7], -14, 30)], [2.46, Z8.feet[0], '!']], [[0, FR], [0.42, FR], [0.52, F([-8, -22, 6], -34, 14)], [0.62, RS, '!'], [0.92, RS], [1.0, F([6, -20, 12], -26, 40)], [1.07, F([38, -20, 16], -16, -12, [1, -0.1, 0.5])], [SLAM.hit, RS2, '!'], [2.4, RS2], [2.5, F([52, -24, 5], -44, 18)], [2.6, Z8.feet[1], '!']]],
  staff: [[0, POLE], [0.3, { ...POLE, way: [-0.05, 0.1], high: 41 }], [0.42, { foot: [12, -36, 8], way: [-0.2, -0.05], high: 38 }], [SLAM.up, { foot: [4, -36, 22], way: [-0.42, -0.2], high: 34 }], [0.95, { foot: [2, -36, 23], way: [-0.5, -0.22], high: 34 }], [1.05, { foot: [26, -40, 24], way: [-0.7, -0.3], high: 36 }], [SLAM.hit, { foot: [50, -44, 14], way: [-0.8, -0.35], high: 38 }], [1.24, { foot: [62, -44, 0], way: [-0.3, 0.1], high: 42 }, '!'], [2.3, { foot: [62, -44, 0], way: [-0.16, 0.12], high: 42 }], [2.44, { foot: [62, -46, 6], way: [-0.1, 0.06], high: 42 }], [2.56, Z8.staff, '!']],
};
export const ONE_MOVES: Readonly<Record<string, OneMove>> = { staffL, staffB, staffF, staffR, idle, walk, swing, throw: throw_, off, halt, turnL: turnBy(1), turnR: turnBy(-1), rib, call, takes, reel: reelOf(KD, LD), reelS: reelOf(HAND, FL), sink, burst, onback, puts, idle1, walk1, turn1L: turn1By(1), turn1R: turn1By(-1), leap, falls1, drops, cut0, cut1, ends, flame, fireL: fireBy(1), fireR: fireBy(-1), flameout, knock, lever, slam };
