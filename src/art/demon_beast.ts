// THE DEMON, A BEAST OFF ITS LEASH (2 Jan 2027, the owner's pick of how he moves): low, claws near the ground, on all fours when he runs, up only to strike.
// The figure is art/demon_anew.ts, untouched; this file is how he moves. Painted by drawBeast, baked by tools/demon_beast_bake.ts.
//   STAND     weight over his hands, hips low, shoulder blades rolling, talons just off the floor
//   RUN       a gallop with a spine: bunched with his hind feet past his hands, then stretched long and flat
//   RAKE      his left from above across, his right from the side, each from the hips with a step; the third drives both in before him and rips them apart
//   DAMNATION both fists in the floor to the wrists, a haul, and up with all of him
//   HELLGATE  the floor splits under him, he drops, claws last on the edge; it breaks open where he was aimed and he tears out
// HOW IT FLOWS. Hips first, chest after them, shoulders, arm, talons last (LEAD); his wings and his tail hang on springs that his body pulls, so they
// come a moment late, go past and settle, and no two pictures are alike. A move that follows another begins in that one's own picture, at its own pace.
import { elbowFor, norm, solve } from './skeleton';
import type { Bones, Key3, Posed, V3 } from './skeleton';
import { SEEN } from './skin';
import type { Drawn } from '../dev/sculpt';
import { Sculpt } from '../dev/sculpt';
import { RIG_CANVAS } from '../dev/sculpt_demon_rig';
import { track } from '../dev/demon_moves';
import { WOLF_B, claws } from '../dev/demon_new';
import type { Built, Kit, WingsHeld } from '../dev/demon_new';
import { SHADOW_STANCE, drawShadowAt, shadowPose } from '../dev/shadow_moves';
import type { ShadowMove } from '../dev/shadow_moves';
import { crackEdge } from './demon_beast_floor';

const BODY = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'hunch', 'shrug', 'faceUp', 'faceTurn', 'faceTilt', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk'] as const;
type Part = (typeof BODY)[number];
export type Body = Partial<Record<Part, number>>;
/** A claw: round its shoulder (degrees to his left, degrees up, how far of his reach), or at a place on the floor's own measure. */
export type Claw = { a: readonly [number, number, number] } | { w: V3 };
export interface Key {
  f: number;
  /** His body in his own numbers; what is not named is as he stands. */
  b?: Body;
  L?: Claw;
  R?: Claw;
  hold?: boolean;
  /** open, lift, sweep */
  wings?: readonly [number, number, number];
  jaw?: number;
  /** under 1 his talons spread, over 1 hooked shut */
  grip?: readonly [number, number];
  pL?: V3;
  pR?: V3;
  /** How far he is in the floor. */
  s?: number;
  tail?: number;
  glow?: number;
}
export interface BeastMove extends ShadowMove {
  /** What it was made of. */
  src: readonly [readonly Key[], More];
  n: number;
  fps: number;
  lands?: number;
  next?: number;
  sunk: (t: number) => number;
  /** (his fists are in the floor, he is not: what is under it is cut, he is not let down) */
  cut: number;
  snap: (f: number) => Snap;
}
interface Snap { b: Required<Body>; v: Body; L: readonly [number, number, number]; R: readonly [number, number, number]; vL: V3; vR: V3; wings: V3; tail: number; grip: readonly [number, number]; pL: V3; pR: V3; jaw: number }

const S0 = SHADOW_STANCE, D = Math.PI / 180, REACH = WOLF_B.upperArm + WOLF_B.foreArm, TAU = Math.PI * 2;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const smooth = (u: number): number => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };
/** HOW HE STANDS. */
export const PROWL: Required<Body> = { px: -7, py: 0, pz: -22, yaw: 0, pitch: 16, roll: 0, twist: 0, bend: 20, side: 0, hunch: 46, shrug: 0.85, faceUp: 2, faceTurn: 0, faceTilt: 0, lfx: 13, lfy: 5, lfz: 0, lfp: 0, lft: 12, rfx: -17, rfy: -5, rfz: 0, rfp: 0, rft: -12, lk: 26, rk: -26 };
const LOW_L: Claw = { w: [58, 36, 24] }, LOW_R: Claw = { w: [42, -40, 24] };
const IN_L: V3 = norm([-0.55, -0.45, -0.7]), IN_R: V3 = norm([-0.55, 0.45, -0.7]);
/** At rest, as a key. */
export const REST: Omit<Key, 'f'> = { b: {}, L: LOW_L, R: LOW_R, wings: [0.86, 0.84, 8], jaw: 0.08, grip: [0.95, 0.95], pL: IN_L, pR: IN_R, s: 0, tail: 0.2, glow: 1 };
/** How many pictures before its key a part of him is there: his hips lead, his arms come last. */
const LEAD: Partial<Record<Part, number>> = { px: 0.9, py: 0.9, pz: 0.9, yaw: 1, pitch: 0.8, roll: 0.8, lfx: 1, lfy: 1, lfz: 1, lfp: 1, lft: 1, rfx: 1, rfy: 1, rfz: 1, rfp: 1, rft: 1, lk: 1, rk: 1, twist: 0.5, bend: 0.45, side: 0.45, hunch: 0.2, shrug: 0.2 };
const out = (s: V3, a: readonly number[]): V3 => { const r = a[2] * REACH; return [s[0] + r * Math.cos(a[1] * D) * Math.cos(a[0] * D), s[1] + r * Math.cos(a[1] * D) * Math.sin(a[0] * D), s[2] + r * Math.sin(a[1] * D)]; };
const round = (h: V3, s: V3, near = 0): [number, number, number] => { const d: V3 = [h[0] - s[0], h[1] - s[1], h[2] - s[2]], l = Math.hypot(...d); let az = Math.atan2(d[1], d[0]) / D; while (az - near > 180) az -= 360; while (near - az > 180) az += 360; return [az, Math.asin(d[2] / l) / D, l / REACH]; };

/** How low each claw's talons hang. */
function lowest(q: Bones, palm: { L: V3; R: V3 }, grip: readonly [number, number]): [number, number] {
  const sc = new Sculpt(), s = solve(WOLF_B, q as Posed), k: Kit = { sc, s, far: () => false, tail: 0, paws: false, palm, grip: { L: grip[0], R: grip[1] } }, at = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'] });
  const o: Built = { floor: [], flames: [], smoke: [], jaw: s.head };
  claws(k, at, at, 1.15, o);
  return [1, -1].map((side) => { const t = o.tips?.find((c) => c.side === side)?.at, h = side > 0 ? s.handL : s.handR; return t ? Math.min(...t.map((p) => p[2])) : h[2] - 14.5; }) as [number, number];
}
/** A thing on a spring after `want`, `hz` how stiff, `z` how soon it is quiet: at every half picture of `n`. */
function sprung(want: (f: number) => number, n: number, fps: number, hz: number, z: number, loops: boolean, from?: number): (f: number) => number {
  const w = hz * TAU, sub = 6, dt = 1 / fps / 2 / sub, N = n * 2, at: number[] = [];
  let x = from ?? want(0), v = 0;
  for (let r = loops ? 3 : 0; r >= 0; r--) for (let i = 0; i <= N; i++) { if (r === 0) at.push(x); for (let j = 0; j < sub; j++) { const f = (i + j / sub) / 2; v += (w * w * (want(f) - x) - 2 * z * w * v) * dt; x += v * dt; } }
  return (f) => { const g = clamp(f * 2, 0, N), i = Math.floor(g), u = g - i; return at[i] * (1 - u) + (at[Math.min(N, i + 1)] ?? at[i]) * u; };
}
interface More { n: number; fps?: number; lands?: number; next?: number; loops?: boolean; paws?: (f: number) => boolean; tremble?: (f: number) => number; cut?: number; digs?: (f: number) => boolean; free?: boolean; after?: () => Snap; fire?: (f: number) => number; elbow?: (f: number, side: 1 | -1) => V3 | undefined; /** his legs by themselves: he strides on under the blow */ legs?: (f: number) => Body }
const lerpTrack = (ks: readonly (readonly [number, number])[], f: number, holds: ReadonlySet<number>, v0?: number): number => {
  // (a move that goes on out of another sets off at the pace it came in at)
  if (v0 === undefined || ks.length < 2 || f >= ks[1][0] || f <= ks[0][0]) return track(ks, f, holds);
  const h = ks[1][0] - ks[0][0], u = (f - ks[0][0]) / h, pace = holds.has(1) || ks.length < 3 ? 0 : (ks[2][1] - ks[0][1]) / (ks[2][0] - ks[0][0]), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * ks[0][1] + (u3 - 2 * u2 + u) * v0 * h + (-2 * u3 + 3 * u2) * ks[1][1] + (u3 - u2) * pace * h;
};
export function beastOf(name: string, keys0: readonly Key[], more: More): BeastMove {
  const fps = more.fps ?? 30, fr = 1 / fps, n = more.n, last = n - 1;
  let set: ReturnType<typeof make> | undefined;
  const made = (): ReturnType<typeof make> => (set ??= make());
  function make() {
    const snap = more.after?.();
    let was: Required<Key> = { ...(REST as Required<Key>), f: 0, hold: false };
    const keys = (snap ? [{ f: 0, b: snap.b, L: { a: snap.L }, R: { a: snap.R }, wings: snap.wings, jaw: snap.jaw, grip: snap.grip, pL: snap.pL, pR: snap.pR, tail: snap.tail } as Key, ...keys0] : keys0).map((k) => (was = { ...was, ...k, hold: k.hold ?? false, b: k.b ?? {} } as Required<Key>));
    const holds = new Set(keys.flatMap((k, i) => (k.hold ? [i] : [])));
    const num = (of: (k: Required<Key>) => number, f: number, v0?: number): number => lerpTrack(keys.map((k) => [k.f, of(k)] as const), f, holds, v0);
    const ahead = (c: Part, f: number): number => f + (LEAD[c] ?? 0) * clamp(Math.min(more.loops ? 1 : f / 3, more.loops ? 1 : (last - f) / 3), 0, 1);
    const part = (c: Part, f: number): number => num((k) => k.b[c] ?? PROWL[c], ahead(c, f), snap?.v[c]);
    const bodyAt = (f: number): Bones => {
      const q = { ...S0 } as Bones & Record<string, number>, sh = more.tremble?.(f) ?? 0;
      for (const c of BODY) (q as Record<string, number>)[c] = part(c, f);
      if (more.legs) Object.assign(q, more.legs(f));
      // (a shoulder stays in its place on his ribs, 5 of his 100 at most: the further back it is let, the more his upper back must stay round)
      q.shrug = clamp(q.shrug ?? 0, 0.28, 0.95); q.hunch = clamp(q.hunch ?? 0, track([[0.28, 45.5], [0.4, 40], [0.55, 34.5], [0.7, 30], [0.85, 28], [1, 28]], q.shrug), 57);
      q.px += 0.6 * sh; q.roll += 1.2 * sh; q.faceTilt += 0.8 * sh; q.hunch = (q.hunch ?? 0) + 1.5 * sh;
      if (more.cut) { q.pz += more.cut; q.lfz += more.cut; q.rfz += more.cut; }
      return q;
    };
    const claw = (side: 'L' | 'R'): ((f: number, s: V3) => V3) => {
      const sh = keys.map((k) => { const s = solve(WOLF_B, bodyAt(k.f) as Posed); return side === 'L' ? s.shoulderL : s.shoulderR; });
      const isA = (k: Required<Key>): boolean => 'a' in k[side];
      const polar: (readonly [number, number, number])[] = [];
      keys.forEach((k, i) => { const c = k[side]; polar.push('a' in c ? c.a : round([c.w[0], c.w[1], c.w[2] + (more.cut ?? 0)], sh[i], isA(keys[i + 1] ?? k) && keys[i + 1] ? (keys[i + 1][side] as { a: V3 }).a[0] : (polar[i - 1]?.[0] ?? 0))); });
      return (f, s) => {
        let i = 0;
        while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
        const j = Math.min(keys.length - 1, i + 1);
        if (!isA(keys[i]) && !isA(keys[j])) {
          const up0 = (w: V3): V3 => [w[0], w[1], w[2] + (more.cut ?? 0)], a = up0((keys[i][side] as { w: V3 }).w), b = up0((keys[j][side] as { w: V3 }).w), u = smooth((f - keys[i].f) / Math.max(1e-6, keys[j].f - keys[i].f));
          const up = Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.25 * Math.sin(Math.PI * u);
          return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + up];
        }
        // (one smooth way round the shoulder, from the last place it stood to the next)
        let i0 = i, i1 = j;
        while (i0 > 0 && isA(keys[i0])) i0--;
        while (i1 < keys.length - 1 && isA(keys[i1])) i1++;
        const idx = Array.from({ length: i1 - i0 + 1 }, (_, m) => i0 + m), hs = new Set(idx.flatMap((m, x) => (keys[m].hold ? [x] : [])));
        return out(s, [0, 1, 2].map((c) => lerpTrack(idx.map((m) => [keys[m].f, polar[m][c]] as const), f, hs, i0 === 0 && snap ? snap[side === 'L' ? 'vL' : 'vR'][c] : undefined)));
      };
    };
    const clawL = claw('L'), clawR = claw('R');
    const S = (f: number): number => num((k) => k.s, f);
    const grip = (f: number, side: 0 | 1): number => num((k) => k.grip[side], f - 0.4 * clamp(f / 3, 0, 1));
    const palms = (f: number): { L: V3; R: V3 } => ({ L: norm([0, 1, 2].map((c) => num((k) => k.pL[c], f)) as unknown as V3), R: norm([0, 1, 2].map((c) => num((k) => k.pR[c], f)) as unknown as V3) });
    const posed = (f: number, lift: readonly [number, number]): Bones => {
      const q = bodyAt(f), s = solve(WOLF_B, q as Posed), L = clawL(f, s.shoulderL), R = clawR(f, s.shoulderR);
      Object.assign(q, { lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2] + lift[0], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2] + lift[1] });
      // (low, his elbows stand out and up at his sides as a stalking cat's; thrown up, they go out with the claw)
      // (out and back as his chest has them, however far it is turned)
      const cf = norm([s.chest[0][0], s.chest[0][1], 0], [1, 0, 0]);
      const want = (side: 1 | -1, h: V3, sh: V3): V3 => { const w = more.elbow?.(f, side), k = clamp((h[2] - sh[2] + 30) / 30, 0, 1), [b, o, u] = w ?? [-10 + 6 * k, 12 + 2 * k, 7 - 2 * k]; return [cf[0] * b - cf[1] * o * side, cf[1] * b + cf[0] * o * side, u]; };
      q.le = elbowFor(WOLF_B, q as Posed, true, want(1, [q.lhx, q.lhy, q.lhz], s.shoulderL));
      q.re = elbowFor(WOLF_B, q as Posed, false, want(-1, [q.rhx, q.rhy, q.rhz], s.shoulderR));
      return q;
    };
    const kept = new Map<number, Bones>();
    const poseAt = (f: number): Bones => {
      const had = kept.get(f);
      if (had) return had;
      let lift: [number, number] = [0, 0], q = posed(f, lift);
      const fl = more.digs?.(f) ? -99 : Math.max(0, S(f)) + (more.cut ?? 0);
      if (!more.free && !more.paws?.(f)) for (let again = 0; again < 6; again++) {
        const low = lowest(q, palms(f), [grip(f, 0), grip(f, 1)]), up = low.map((z, j) => (z < fl + 1 && (j ? q.rhz : q.lhz) > fl - 12 ? fl + 1.3 - z : 0));
        if (up[0] <= 0.1 && up[1] <= 0.1) break;
        lift = [lift[0] + up[0], lift[1] + up[1]];
        q = posed(f, lift);
      }
      kept.set(f, q);
      return q;
    };
    // HIS WINGS AND HIS TAIL: where the keys have them, pulled about by his chest and his hips.
    const chest = (f: number): V3 => { const s = solve(WOLF_B, bodyAt(more.loops ? ((f % n) + n) % n : clamp(f, 0, last)) as Posed); return s.neck; };
    const vel = (f: number): V3 => { const a = chest(f - 0.7), b = chest(f + 0.7); return [(b[0] - a[0]) / 1.4, (b[1] - a[1]) / 1.4, (b[2] - a[2]) / 1.4]; };
    const V = Array.from({ length: n * 2 + 2 }, (_, i) => vel(i / 2)), pull = (c: 0 | 1 | 2) => (f: number): number => V[clamp(Math.round(f * 2), 0, V.length - 1)][c];
    const mix = (x: number, k: number): number => clamp(x, -k, k);
    // (an arm drawn back goes under his wing: the wing goes up and back from it)
    const G = Array.from({ length: n * 2 + 2 }, (_, i) => { const f = more.loops ? (i / 2) % n : Math.min(last, i / 2), q = poseAt(f), s = solve(WOLF_B, q as Posed), cf = norm([s.chest[0][0], s.chest[0][1], 0], [1, 0, 0]), back = (h: V3, e: V3, sh: V3): number => Math.max(0, -((h[0] - sh[0]) * cf[0] + (h[1] - sh[1]) * cf[1]) / 40, -((e[0] - sh[0]) * cf[0] + (e[1] - sh[1]) * cf[1]) / 22); return Math.min(1, Math.max(back(s.handL, s.elbowL, s.shoulderL), back(s.handR, s.elbowR, s.shoulderR))); });
    const gone = (f: number): number => { const i = clamp(Math.round(f * 2), 0, G.length - 1); return Math.max(G[i], 0.7 * G[Math.min(G.length - 1, i + 2)], 0.7 * G[Math.max(0, i - 2)]); };
    const W = [
      sprung((f) => num((k) => k.wings[0], f) + mix(-pull(2)(f) * 0.012, 0.2), n, fps, 3.1, 0.42, !!more.loops, snap?.wings[0]),
      sprung((f) => num((k) => k.wings[1], f) + 0.5 * gone(f) + mix(-pull(2)(f) * 0.05, 0.55), n, fps, 2.9, 0.42, !!more.loops, snap?.wings[1]),
      sprung((f) => num((k) => k.wings[2], f) + 16 * gone(f) + 0.55 * Math.max(0, -part('pitch', f) - part('bend', f)) + mix(pull(0)(f) * 0.8, 10), n, fps, 3.1, 0.45, !!more.loops, snap?.wings[2]),
    ];
    const yawed = (f: number): number => part('yaw', f) + 0.5 * part('twist', f);
    const T = sprung((f) => num((k) => k.tail, f) - mix((yawed(Math.min(last, f + 1)) - yawed(Math.max(0, f - 1))) * 0.035, 0.8), n, fps, 2.2, 0.38, !!more.loops, snap?.tail);
    // (the last pictures of a move that goes home go home with him)
    const home = (f: number): number => (more.loops ? 0 : smooth((f - (last - 7)) / 7));
    const wingAt = (c: 0 | 1 | 2, f: number): number => W[c](f) + (num((k) => k.wings[c], f) + [0, 0.5, 16][c] * gone(f) - W[c](f)) * home(f);
    const tailAt = (f: number): number => T(f) + (num((k) => k.tail, f) - T(f)) * home(f);
    return { num, part, poseAt, palms, grip, S, wingAt, tailAt, bodyAt, clawL, clawR };
  }
  const F = (t: number): number => t / fr, of = (k: 'jaw' | 'glow') => (t: number): number => clamp(made().num((q) => q[k], F(t)), 0, 1);
  const wings = (t: number): WingsHeld => { const m = made(), f = F(t), w = [0, 1, 2].map((c) => m.wingAt(c as 0, f)), b = [0, 1, 2].map((c) => m.wingAt(c as 0, Math.max(0, f - 2.5))); return { open: clamp(w[0], 0.2, 1.9), lift: clamp(w[1], 0.05, 2.1), sweep: w[2], tip: clamp((w[2] - b[2]) * 1.1 + (w[1] - b[1]) * 24 + (w[0] - b[0]) * 12, -11, 14) }; };
  let steps: Key3[] | undefined;
  const snapAt = (f: number): Snap => {
    const m = made(), b = Object.fromEntries(BODY.map((c) => [c, m.part(c, f)])) as Required<Body>, v = Object.fromEntries(BODY.map((c) => [c, m.part(c, f) - m.part(c, f - 1)])) as Body;
    const polar = (g: number, side: 'L' | 'R', near = 0): V3 => { const q = m.poseAt(g), s = solve(WOLF_B, q as Posed); return side === 'L' ? round(s.handL, s.shoulderL, near) : round(s.handR, s.shoulderR, near); };
    const L = polar(f, 'L'), R = polar(f, 'R'), L1 = polar(f - 1, 'L', L[0]), R1 = polar(f - 1, 'R', R[0]), p = m.palms(f);
    return { b, v, L, R, vL: [L[0] - L1[0], L[1] - L1[1], L[2] - L1[2]], vR: [R[0] - R1[0], R[1] - R1[1], R[2] - R1[2]], wings: [0, 1, 2].map((c) => m.wingAt(c as 0, f)) as unknown as V3, tail: m.tailAt(f), grip: [m.grip(f, 0), m.grip(f, 1)], pL: p.L, pR: p.R, jaw: m.num((k) => k.jaw, f) };
  };
  return {
    name, src: [keys0, more], n, fps, lands: more.lands, next: more.next, loops: more.loops ?? false, cut: more.cut ?? 0, snap: snapAt,
    motion: { get keys() { return (steps ??= Array.from({ length: last * 2 + 1 + (more.loops ? 2 : 0) }, (_, i) => ({ at: (i / 2) * fr, ease: 'lin', pose: made().poseAt(i / 2) }) as Key3)); }, ...(more.lands !== undefined ? { hit: more.lands * fr } : {}) },
    long: more.loops ? n * fr : last * fr, rest: S0, wings,
    palms: (t) => made().palms(F(t)), tail: (t) => made().tailAt(F(t)), grip: (t, side) => made().grip(F(t), side > 0 ? 0 : 1),
    jaw: of('jaw'), glow: of('glow'), sunk: (t) => Math.max(0, made().S(F(t))) + (more.cut ?? 0), fire: (t) => more.fire?.(F(t)) ?? 0, paws: (t) => more.paws?.(F(t)) ?? false,
  };
}

/** A round through places `[when, what]`, `long` the round. */
const cyc = (keys: readonly (readonly [number, number])[], long: number): ((p: number) => number) => {
  const all = [-1, 0, 1].flatMap((r) => keys.map(([p, v]) => [p + r * long, v] as const)).sort((a, b) => a[0] - b[0]);
  return (p) => track(all, ((p % long) + long) % long);
};

// ---- HE STANDS. 96 pictures: two breaths; his weight goes from one claw to the other, the shoulder blade over it rises as the other claw is lifted and set down again; his head hunts.
const STAND_N = 96;
const wait: Key[] = (() => {
  const N = STAND_N, turn = cyc([[0, 4], [10, 20], [20, 25], [27, 15], [34, 22], [44, 2], [54, -16], [64, -22], [71, -12], [78, -20], [88, -8]], N), up = cyc([[0, 0], [12, -12], [20, -16], [27, -8], [34, -14], [46, 6], [56, -8], [66, -16], [72, -9], [79, -15], [90, 2]], N), tilt = cyc([[0, 0], [20, -5], [34, -2], [58, 5], [72, 8], [84, 2]], N);
  // (his left claw rakes the floor twice while his weight is on the right, then is set down; his right goes forward and takes the weight)
  const lx = cyc([[0, 58], [10, 62], [15, 70], [21, 52], [26, 68], [32, 50], [38, 60], [60, 58], [82, 55]], N), lz = cyc([[0, 24], [9, 32], [14, 30], [17, 22], [21, 22], [25, 30], [28, 22], [32, 22], [36, 29], [41, 23], [80, 24]], N);
  const rx = cyc([[0, 42], [20, 36], [48, 34], [55, 42], [62, 54], [68, 40], [74, 46], [88, 43]], N), rz = cyc([[0, 24], [24, 22], [48, 25], [55, 36], [61, 30], [64, 22], [68, 22], [74, 24], [88, 24]], N);
  const gl = cyc([[0, 0.95], [10, 0.6], [15, 0.7], [21, 1.35], [26, 0.7], [32, 1.35], [40, 0.9], [60, 1.1]], N), gr = cyc([[0, 0.95], [20, 1.2], [40, 0.9], [55, 0.55], [62, 0.7], [68, 1.35], [78, 0.9]], N), jaw = cyc([[0, 0.05], [20, 0.25], [30, 0.1], [46, 0.35], [56, 0.1], [70, 0.3], [84, 0.05]], N);
  // (a wing twitches: the one, and a good while later the other way)
  const twitch = cyc([[0, 0], [38, 0], [41, 1], [44, -0.3], [47, 0.5], [51, 0], [83, 0], [86, 0.9], [89, 0]], N);
  return Array.from({ length: N + 1 }, (_, f) => {
    const u = f / N, br = 0.5 - 0.5 * Math.cos(u * 2 * TAU), w = Math.sin(u * TAU), w2 = Math.sin(u * TAU - 0.5), g = f % N;
    return { f, b: { px: PROWL.px + 3.5 * Math.sin(u * 2 * TAU + 0.6), py: -5 * w, pz: PROWL.pz - 1.5 + 3 * br, yaw: 5 * w2, roll: 5 * w, pitch: PROWL.pitch + 2 - 3 * br, twist: -7 * w2, side: -4 * w, bend: PROWL.bend + 1 - 4 * br, hunch: PROWL.hunch + 3 - 7 * br, shrug: 0.76 + 0.16 * br, faceTurn: turn(g), faceUp: up(g), faceTilt: tilt(g), rfp: 6 + 6 * w, lfp: 0 },
      L: { w: [lx(g), 36 - 3 * w, lz(g)] }, R: { w: [rx(g), -40 - 3 * w, rz(g)] }, grip: [gl(g), gr(g)], jaw: jaw(g), wings: [0.88 + 0.08 * br + 0.16 * twitch(g), 0.9 + 0.12 * br + 0.4 * twitch(g), 9 - 3 * br], tail: 0.1 + 0.7 * Math.sin(u * 2 * TAU - 1.3) + 0.25 * Math.sin(u * 3 * TAU), pL: IN_L, pR: IN_R, s: 0, glow: 1 } as Key;
  });
})();
const stand = beastOf('He stands', wait, { n: STAND_N, loops: true });

// ---- HE RUNS. 20 pictures a round; what is on the floor goes back under him as fast as the floor does (GOES a picture).
export const RUN_N = 20;
const GOES = 6;
/** One limb's round: lands at `at`, `x0` before him, stands `st` pictures, then `fly`: [pictures after it lands, x, z]. */
const limb = (at: number, x0: number, st: number, z0: number, fly: readonly (readonly [number, number, number])[]): ((p: number) => [number, number]) => {
  const xs = cyc([...Array.from({ length: st + 1 }, (_, i) => [i, x0 - GOES * i] as const), ...fly.map(([p, x]) => [p, x] as const)], RUN_N), zs = cyc([...Array.from({ length: st + 1 }, (_, i) => [i, z0] as const), ...fly.map(([p, , z]) => [p, z] as const)], RUN_N);
  return (p) => [xs(p - at), Math.max(z0, zs(p - at))];
};
const runKeys: Key[] = (() => {
  const N = RUN_N;
  const R = limb(0, 64, 6, 8, [[7.6, 12, 19], [10, 2, 24], [13, 28, 27], [16, 60, 31], [18.4, 76, 22]]), L = limb(3, 70, 6, 8, [[7.6, 18, 19], [10, 8, 24], [13, 34, 27], [16, 66, 31], [18.4, 82, 22]]);
  const rf = limb(8, 30, 7, 0, [[8.5, -24, 8], [10.5, -38, 17], [13, -34, 20], [15.5, -8, 17], [18, 24, 10]]), lf = limb(10, 36, 7, 0, [[8.5, -18, 8], [10.5, -34, 17], [13, -30, 20], [15.5, -2, 17], [18, 30, 10]]);
  const lfp = cyc([[10, -8], [12, 0], [15, 12], [17, 34], [20, 52], [24, 46], [27, 14]].map(([p, v]) => [p % N, v] as const).sort((a, b) => a[0] - b[0]), N), rfp = (p: number): number => lfp(p + 2);
  // (bunched, his back a hoop over his own feet; then laid out long, nearly level from his rump to his claws)
  const px = cyc([[0, -12], [5, 4], [9, 9], [13, -1], [17, -19]], N), pz = cyc([[0, -17], [4, -8], [8, -13], [13, -19], [17, -20]], N), pitch = cyc([[0, 37], [4, 30], [9, 13], [14, 20], [18, 43]], N), bend = cyc([[0, 13], [4, 26], [8.5, 38], [12, 32], [17, 10]], N), hunch = cyc([[0, 24], [4, 40], [9, 58], [14, 36], [18, 20]], N);
  const open = cyc([[1, 0.95], [6, 0.5], [10, 0.42], [14, 0.85], [18, 1.15]], N), lift = cyc([[1, 0.9], [6, 0.35], [10, 0.5], [14, 1.35], [18, 1.5]], N), sweep = cyc([[0, 24], [8, 26], [15, 18]], N), up = cyc([[0, 2], [5, 6], [9, -4], [15, 6]], N), jaw = cyc([[0, 0.5], [9, 0.15], [16, 0.6]], N);
  return Array.from({ length: N + 1 }, (_, f) => {
    const g = f % N, a = (g / N) * TAU, l = L(g), r = R(g), q = lf(g), v = rf(g);
    const wide = cyc([[0, 0], [6, 1], [10, 15], [13, 15], [17, 4]], N);
    const gripOf = (at: number): number => cyc([[0, 0.75], [4, 1], [6.5, 1.45], [10, 1.3], [14, 0.8], [18, 0.5]], N)(g - at);
    return { f, b: { px: px(g), py: 1.6 * Math.sin(a - 0.6), pz: pz(g), pitch: pitch(g), bend: bend(g), hunch: hunch(g), shrug: 0.8 + 0.15 * Math.cos(a), yaw: 4 * Math.sin(a - 0.4), twist: -7 * Math.sin(a - 0.4), roll: 3.5 * Math.sin(a + 0.5), faceUp: up(g), faceTurn: 1.5 * Math.sin(a), faceTilt: 2 * Math.sin(a + 1), lfx: q[0], lfy: 7, lfz: q[1], lfp: lfp(g), rfx: v[0], rfy: -7, rfz: v[1], rfp: rfp(g), lk: 34, rk: -34 },
      L: { w: [l[0], 33 + 0.6 * wide(g - 3), l[1]] }, R: { w: [r[0], -33 - 0.6 * wide(g), r[1]] }, grip: [gripOf(3), gripOf(0)], jaw: jaw(g), wings: [open(g), lift(g), sweep(g)], tail: 0.35 * Math.sin(a + 1), pL: norm([-0.7, -0.2, -0.7]), pR: norm([-0.7, 0.2, -0.7]), s: 0, glow: 1 } as Key;
  });
})();
const run = beastOf('He runs', runKeys, { n: RUN_N, loops: true, free: true });
/** Off: he coils back on his haunches and is gone into the round at GO_INTO. */
export const GO_INTO = 17;
const go = beastOf('Off he goes', [
  { ...REST, f: 0 },
  { f: 2.6, b: { px: -16, pz: -26, pitch: 8, bend: 32, hunch: 56, faceUp: 4, lfx: 14, rfx: -4, lk: 48, rk: -48, lfy: 10, rfy: -10 }, L: { w: [46, 26, 15] }, R: { w: [38, -28, 15] }, wings: [0.5, 0.4, 20], jaw: 0.3, grip: [1.3, 1.3] },
  { ...(runKeys[GO_INTO] as Key), f: 7, hold: false },
], { n: 8, free: true });
/** And he stops, out of the picture his claws come down in: they dig in, his rump drops under him, he rocks over them and is low again. */
const halt = beastOf('He stops', [
  { f: 2.5, b: { px: 2, pz: -14, pitch: 22, bend: 24, hunch: 50, faceUp: 8, lfx: 10, lfz: 6, rfx: -6, rfz: 8, lk: 22, rk: -22 }, L: { w: [62, 27, 15] }, R: { w: [50, -29, 15] }, wings: [1.5, 1.6, 6], jaw: 0.6, grip: [1.3, 1.3], tail: 0.5 },
  { f: 5.5, b: { px: 4, pz: -27, pitch: 18, bend: 26, hunch: 52, faceUp: 4, lfx: 18, rfx: -14, lfy: 10, rfy: -10, lk: 48, rk: -48 }, L: { w: [60, 27, 17] }, R: { w: [48, -30, 17] }, wings: [1.2, 1.5, 12], jaw: 0.3, grip: [1.2, 1.2] },
  { f: 9, b: { px: -11, pz: -25, pitch: 13, bend: 17, hunch: 43, lfx: 16, rfx: -15 }, L: { w: [56, 27, 22] }, R: { w: [44, -31, 22] }, wings: [0.95, 1.0, 10] },
  { ...REST, f: 13, hold: true },
], { n: 14, after: () => run.snap(0), free: true });

// ---- CLAW RAKE. The first two land on picture 14 of 34, the third on THIRD.hit.
export const HIT = 14, NEXT = 21;
const OUT_L: V3 = [0.2, -1, -0.15], OUT_R: V3 = [0.2, 1, -0.15];
const one = beastOf('Tap, the first: his left, from above across', [
  { ...REST, f: 0 },
  // (down and back first, onto his hind foot; his right claw stays on the floor and holds him)
  { f: 3.5, b: { px: -18, py: 2, pz: -30, yaw: 8, twist: 8, pitch: 10, bend: 20, hunch: 50, faceTurn: 4, lfx: 13, rfx: -20, lk: 30, rk: -28 }, L: { a: [26, -40, 0.9] }, R: { w: [42, -40, 17] }, wings: [0.7, 0.55, 14], grip: [1.3, 0.8], pL: [-0.2, -0.8, -0.5], jaw: 0.1, tail: 0.5 },
  { f: 7.5, b: { px: -16, pz: -9, yaw: 27, twist: 32, pitch: 0, bend: 2, hunch: 36, shrug: 0.4, roll: 5, faceTurn: 30, faceUp: 8, lfx: 12, lfz: 7, lfp: -10, rfx: -20, lk: 20 }, L: { a: [112, -8, 0.78] }, R: { a: [-22, -42, 0.8] }, wings: [1.15, 1.5, 12], grip: [1.25, 1.1], pL: [0.3, -0.9, -0.3], jaw: 0.3 },
  // (up over his hind foot, the other off the floor, the claw high behind him, his back a bow)
  { f: 10.7, b: { px: -25, pz: -4, yaw: 33, twist: 40, pitch: -7, bend: -7, hunch: 34, shrug: 0.4, roll: 7, faceTurn: 40, faceUp: 14, faceTilt: -4, lfx: 10, lfz: 15, lfp: -14, rfx: -20, lk: 14 }, L: { a: [176, 26, 0.93] }, R: { a: [4, -20, 0.66] }, wings: [1.25, 1.85, 12], grip: [1.3, 1.2], pL: [0.5, -0.3, -0.8], jaw: 0.45, tail: -0.4 },
  { f: 12.9, hold: true, b: { px: -26, pz: -3, yaw: 36, twist: 42, pitch: -9, bend: -9, hunch: 34, shrug: 0.4, roll: 8, faceTurn: 42, faceUp: 16, faceTilt: -4, lfx: 10, lfz: 16, lfp: -14, rfx: -20, lk: 14 }, L: { a: [184, 30, 0.95] }, R: { a: [4, -18, 0.66] }, wings: [1.25, 1.9, 12], grip: [1.3, 1.2], pL: [0.5, -0.3, -0.8], jaw: 0.5, tail: -0.5 },
  { f: 13, b: { px: 8, pz: -12, yaw: 4, twist: 8, pitch: 10, bend: 8, hunch: 32, shrug: 0.3, faceTurn: -18, faceUp: -8, lfx: 25, lfz: 5, rfx: -20, rfz: 2, rfp: 20 }, L: { a: [60, 24, 1] }, R: { a: [-58, -22, 0.7] }, wings: [0.9, 1.0, 10], grip: [0.9, 0.9], pL: OUT_L },
  { f: HIT, b: { px: 36, pz: -27, yaw: -26, twist: -40, pitch: 27, bend: 17, hunch: 42, shrug: 0.15, roll: -9, faceTurn: -46, faceUp: -12, faceTilt: 1, lfx: 44, lfy: 22, lk: 72, rfx: -20, rfz: 6, rfp: 34 }, L: { a: [-32, -16, 1] }, R: { a: [-112, -34, 0.74] }, wings: [0.45, 0.4, 24], grip: [1.15, 1.2], pL: [-0.4, -0.85, -0.3], pR: [0.5, 0.6, -0.2], jaw: 0.8, tail: 0.7 },
  { f: 15.5, b: { px: 38, pz: -31, yaw: -31, twist: -44, pitch: 30, bend: 19, hunch: 44, shrug: 0.15, roll: -10, faceTurn: -42, faceUp: -12, faceTilt: 0, lfx: 44, lfy: 22, lk: 72, rfx: -19, rfz: 7, rfp: 38 }, L: { a: [-62, -44, 0.95] }, R: { a: [-116, -36, 0.74] }, wings: [0.8, 1.1, 24], jaw: 0.6 },
  // (it drags him on: low over the claw, his back turned to them, his right already behind him)
  { f: 21, b: { px: 27, pz: -30, yaw: -32, twist: -42, pitch: 24, bend: 20, hunch: 46, shrug: 0.25, roll: -5, faceTurn: -26, faceUp: -2, faceTilt: -3, lfx: 42, rfx: -14, rfz: 2, rfp: 16, lfy: 22, lk: 72 }, L: { a: [-64, -54, 0.84] }, R: { a: [-122, -38, 0.74] }, wings: [1.15, 1.5, 18], grip: [1.25, 0.8], jaw: 0.25, tail: 0.1 },
  { f: 27, b: { px: 9, pz: -27, yaw: -14, twist: -20, pitch: 20, bend: 21, hunch: 47, faceUp: 6, faceTurn: -10, lfx: 26, lfy: 10, rfx: -14, lk: 44 }, L: { a: [-8, -46, 0.86] }, R: { a: [-84, -46, 0.72] }, wings: [1.0, 1.2, 14], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.1 },
  { ...REST, f: 34, hold: true },
], { n: 35, lands: HIT, next: NEXT });
const two = beastOf('Tap, the second: his right, from the side', [
  // (out of the twist: he sinks, and the claw goes the whole way out behind him, flat over the floor)
  { f: 4, b: { px: 24, pz: -32, yaw: -28, twist: -34, pitch: 20, bend: 20, hunch: 46, shrug: 0.25, roll: -3, faceTurn: -32, faceUp: -2, faceTilt: -3, lfx: 40, rfx: -12, lfy: 17, lk: 60, rfy: -18, rk: -54 }, L: { a: [-60, -50, 0.72] }, R: { a: [-78, -40, 0.9] }, wings: [0.8, 0.7, 12], grip: [1.1, 1.3], pR: [0.7, 0.6, 0], tail: 0.6 },
  { f: 8, b: { px: 5, pz: -28, yaw: -42, twist: -40, pitch: 13, bend: 14, hunch: 38, shrug: 0.15, roll: -6, faceTurn: -56, faceUp: 5, lfx: 40, rfx: -6, rfz: 5, rfp: 10, lfy: 13, lk: 48, rk: -16 }, L: { a: [-26, -44, 0.76] }, R: { a: [-158, -18, 0.95] }, wings: [1.15, 1.5, 12], grip: [0.9, 1.2], jaw: 0.35 },
  { f: 10.8, b: { px: 1, pz: -25, yaw: -48, twist: -42, pitch: 9, bend: 11, hunch: 34, shrug: 0.1, roll: -8, faceTurn: -56, faceUp: 5, faceTilt: 2, lfx: 40, rfx: 2, rfz: 11, rfp: -4, lk: 24, rk: -8 }, L: { a: [-10, -32, 0.72] }, R: { a: [-198, -16, 0.97] }, wings: [1.2, 2.05, 18], grip: [1, 1.1], jaw: 0.45, pR: [0.85, 0.4, 0.1], tail: 0.7 },
  { f: 12.9, hold: true, b: { px: -6, pz: -24, yaw: -50, twist: -44, pitch: 9, bend: 11, hunch: 34, shrug: 0.1, roll: -9, faceTurn: -4, faceUp: 0, faceTilt: 2, lfx: 40, rfx: 6, rfz: 12, rfp: -6, lk: 24, rk: -8 }, L: { a: [-8, -30, 0.72] }, R: { a: [-199, -15, 0.98] }, wings: [1.25, 2.1, 20], grip: [1, 1.1], jaw: 0.5, pR: [0.85, 0.4, 0.1], tail: 0.8 },
  { f: 13, b: { px: 20, pz: -22, yaw: -6, twist: -10, pitch: 14, bend: 10, hunch: 34, shrug: 0.2, faceTurn: 15, lfx: 32, rfx: 34, rfz: 5 }, L: { a: [58, -20, 0.8] }, R: { a: [-103, -8, 1] }, wings: [0.9, 0.9, 10], grip: [0.8, 0.9], pR: OUT_R },
  // (a whole stride through with the other foot, his hips and his back all the way round after it)
  { f: HIT, b: { px: 33, pz: -25, yaw: 30, twist: 40, pitch: 20, bend: 12, hunch: 38, shrug: 0.15, roll: 9, faceTurn: 52, faceUp: -6, faceTilt: 0, lfx: 26, lfz: 5, lfp: 34, rfx: 47, rfy: -18, rk: -54 }, L: { a: [108, -36, 0.74] }, R: { a: [30, -6, 1] }, wings: [0.45, 0.4, 24], grip: [1.2, 1.15], pR: [-0.5, 0.8, -0.1], pL: [0.5, -0.6, -0.2], jaw: 0.85, tail: -0.7 },
  { f: 15.5, b: { px: 41, pz: -28, yaw: 35, twist: 44, pitch: 21, bend: 13, hunch: 40, shrug: 0.15, roll: 10, faceTurn: 55, faceUp: -10, faceTilt: 3, lfx: 27, lfz: 7, lfp: 40, rfx: 47, rfy: -22, rk: -68 }, L: { a: [112, -38, 0.74] }, R: { a: [60, -24, 0.93] }, wings: [0.8, 1.1, 24], jaw: 0.6 },
  { f: 21, b: { px: 33, pz: -27, yaw: 31, twist: 40, pitch: 17, bend: 15, hunch: 42, shrug: 0.25, roll: 5, faceTurn: 30, faceUp: -4, faceTilt: -3, lfx: 28, lfz: 2, lfp: 18, rfx: 47, rfy: -22, rk: -68 }, L: { a: [112, -42, 0.76] }, R: { a: [66, -46, 0.82] }, wings: [1.15, 1.5, 18], grip: [0.9, 1.25], jaw: 0.25, tail: -0.1 },
  { f: 27, b: { px: 15, pz: -26, yaw: 12, twist: 20, pitch: 18, bend: 20, hunch: 47, lfx: 22, lfy: 9, rfx: 22, rfy: -19, rfz: 7, lk: 40, rk: -64 }, L: { a: [76, -44, 0.74] }, R: { a: [20, -46, 0.78] }, wings: [1.0, 1.2, 14], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.1 },
  { ...REST, f: 34, hold: true },
], { n: 35, lands: HIT, next: NEXT, after: () => one.snap(NEXT) });
/** The third: both in at `dig`, pulled apart from `held` to `hit`, three pictures. */
export const THIRD = { top: 9, dig: 12, held: 17, hit: 20 };
const three = beastOf('Tap, the third: both in, and ripped apart', [
  { f: 4.5, b: { px: 24, pz: -30, yaw: 8, twist: 12, pitch: 8, bend: 8, hunch: 40, shrug: 0.5, faceTurn: 10, faceUp: 4, lfx: 30, lfy: 10, rfx: 38, rfy: -16, lk: 40, rk: -50 }, L: { a: [122, -22, 0.76] }, R: { a: [-60, -38, 0.8] }, wings: [1.3, 1.5, 12], grip: [1.2, 1.2], pL: [0.6, -0.5, -0.4], pR: [0.6, 0.5, -0.4], jaw: 0.5 },
  // (he rears back over his hind foot: low in the knees, everything he has drawn back)
  { f: THIRD.top, hold: true, b: { px: -6, pz: -15, yaw: -8, pitch: -12, bend: -17, hunch: 36, shrug: 0.55, faceUp: 20, lfx: 34, lfy: 12, lfz: 5, lfp: -8, rfx: -12, rfy: -14, lk: 40, rk: -46 }, L: { a: [118, -12, 0.86] }, R: { a: [-124, -14, 0.86] }, wings: [1.5, 1.8, 10], grip: [1.1, 1.1], pL: [0.3, -0.5, -0.8], pR: [0.3, 0.5, -0.8], jaw: 0.9, tail: 0 },
  { f: 10.5, b: { px: 18, pz: -18, pitch: 10, bend: 6, hunch: 36, shrug: 0.55, faceUp: 0, lfx: 44, lfy: 14, lfz: 6, rfx: -14, rfy: -13, lk: 44, rk: -40 }, L: { a: [72, 6, 1] }, R: { a: [-72, 4, 1] }, wings: [1.0, 1.0, 8], grip: [1, 1], pL: [0.3, -0.8, -0.5], pR: [0.3, 0.8, -0.5], jaw: 0.7 },
  // (both together into the middle before him, side by side, sunk to the knuckles)
  { f: THIRD.dig, b: { px: 38, pz: -30, pitch: 34, bend: 18, hunch: 46, shrug: 0.6, faceUp: 0, lfx: 50, lfy: 22, rfx: -14, rfy: -15, rfz: 4, rfp: 34, lk: 64, rk: -40 }, L: { a: [3, -18, 0.94] }, R: { a: [-3, -24, 0.94] }, wings: [0.7, 1.7, 20], grip: [0.9, 0.9], pL: [-0.1, -0.2, -0.95], pR: [-0.1, 0.2, -0.95], jaw: 0.4, tail: 0.3 },
  // (he goes down over them, nearly to the floor, every cord in him hauling)
  { f: 14.5, b: { px: 44, pz: -36, pitch: 36, bend: 20, hunch: 50, shrug: 0.65, faceUp: 4, lfx: 50, lfy: 27, rfx: -16, rfy: -18, rfz: 3, rfp: 28, lk: 72, rk: -52 }, L: { a: [0, -24, 0.94] }, R: { a: [0, -29, 0.94] }, wings: [0.6, 1.85, 20], grip: [1.5, 1.5], pL: [0, 0.9, -0.3], pR: [0, -0.9, -0.3], jaw: 0.15 },
  { f: THIRD.held + 0.6, hold: true, b: { px: 50, pz: -40, yaw: 6, pitch: 38, bend: 22, hunch: 52, shrug: 0.7, faceUp: 6, lfx: 50, lfy: 28, rfx: -18, rfy: -20, rfz: 3, rfp: 26, lk: 76, rk: -60 }, L: { a: [-3, -26, 0.95] }, R: { a: [3, -31, 0.95] }, wings: [0.5, 1.95, 20], grip: [1.6, 1.6], jaw: 0.25 },
  { f: 18, b: { px: 40, pz: -32, yaw: -4, pitch: 24, bend: 14, hunch: 44, shrug: 0.6, faceUp: 8, lfx: 50, lfy: 23, rfx: -24, rfy: -18, rfz: 2, rfp: 24, lk: 66, rk: -54 }, L: { a: [30, -14, 1] }, R: { a: [-34, -18, 1] }, wings: [0.7, 2.0, 24], grip: [1.5, 1.5], jaw: 0.6 },
  { f: 19, b: { px: 14, pz: -18, yaw: -18, twist: -4, pitch: 2, bend: -4, hunch: 38, shrug: 0.55, faceUp: 16, faceTurn: -6, lfx: 50, lfy: 20, rfx: -28, rfy: -16, rfz: 2, rfp: 22, lk: 54, rk: -46 }, L: { a: [66, -2, 1] }, R: { a: [-94, -6, 1] }, wings: [1.1, 2.05, 28], grip: [1.35, 1.35], jaw: 0.85 },
  // (open: thrown back over the hind foot he has dug in, his hips turned, his knees bent; one claw at each end of the tear; the wings come after)
  { f: THIRD.hit, b: { px: -8, pz: -13, yaw: -26, twist: -10, pitch: -14, bend: -21, hunch: 36, shrug: 0.55, faceUp: 26, faceTurn: -24, lfx: 48, lfy: 18, rfx: -30, rfy: -16, rfz: 1, rfp: 16, lk: 40, rk: -52 }, L: { a: [84, 10, 1] }, R: { a: [-154, 2, 1] }, wings: [1.7, 2.1, 26], grip: [1.25, 1.25], pL: [-0.4, 0.5, -0.7], pR: [-0.4, -0.5, -0.7], jaw: 1, tail: 0 },
  { f: 22, b: { px: -13, pz: -12, yaw: -30, twist: -14, pitch: -16, bend: -24, hunch: 36, shrug: 0.55, faceUp: 28, faceTurn: -30, lfx: 48, lfy: 18, rfx: -30, rfy: -16, rfp: 10, lk: 40, rk: -54 }, L: { a: [72, -8, 0.96] }, R: { a: [-162, 2, 0.97] }, wings: [1.8, 2.1, 24], jaw: 1 },
  { f: 28, b: { px: -4, pz: -19, yaw: -22, twist: -8, pitch: -4, bend: -8, hunch: 40, shrug: 0.55, faceUp: 18, faceTurn: -20, lfx: 46, lfy: 16, rfx: -28, rfy: -15, lk: 44, rk: -50 }, L: { a: [70, -24, 0.86] }, R: { a: [-132, -16, 0.84] }, wings: [1.5, 1.6, 10], grip: [1, 1.1], jaw: 0.8 },
  { f: 35, b: { px: 4, pz: -23, yaw: -8, pitch: 9, bend: 12, hunch: 44, shrug: 0.7, faceUp: 4, faceTurn: 6, lfx: 30, lfy: 9, lfz: 5, rfx: -22, rfy: -9, lk: 34, rk: -38 }, L: { a: [66, -38, 0.78] }, R: { a: [-86, -42, 0.76] }, wings: [1.2, 1.5, 14], pL: IN_L, pR: IN_R, grip: [0.9, 0.9], jaw: 0.3, tail: 0.3 },
  { ...REST, f: 42, hold: true },
], { n: 43, lands: THIRD.hit, next: 34, after: () => two.snap(NEXT), elbow: (f) => (f > 11 && f < 17.8 ? [-2, 14, 4] : undefined), tremble: (f) => (f > 13 && f < THIRD.held + 0.6 ? Math.sin(f * 2.9) * smooth((f - 13) / 2) : 0) });

// ---- DAMNATION. His fists are in the floor at DAMN.dig, it comes at DAMN.rip (the game's blow). Posed on a floor 30 over his own, that what of his fists is under it can be cut.
export const DAMN = { dig: 8, held: 22, rip: 24 };
const FIST = 27;
const hold = beastOf('Hold: Damnation, up out of the floor', [
  { ...REST, f: 0 },
  // (both fists drawn in to his chest: no swing, they go straight down by themselves)
  { f: 4, b: { px: -12, pz: -14, pitch: 8, bend: 10, hunch: 38, shrug: 0.7, faceUp: 0, lfx: 15, rfx: -20, lk: 34, rk: -34 }, L: { a: [26, -30, 0.56] }, R: { a: [-26, -30, 0.56] }, wings: [1.3, 1.5, 6], grip: [1.6, 1.6], pL: [0, -0.3, -0.95], pR: [0, 0.3, -0.95], jaw: 0.4 },
  { f: DAMN.dig, b: { px: 6, pz: -27, pitch: 30, bend: 20, hunch: 48, shrug: 0.7, faceUp: 4, lfx: 14, lfy: 15, rfx: -36, rfy: -13, rfp: 20, rfz: 3, lk: 58, rk: -40 }, L: { w: [64, FIST, -7] }, R: { w: [64, -FIST, -7] }, wings: [0.9, 1.5, 20], jaw: 0.2, tail: 0.5 },
  // (a first heave: it will not come)
  { f: 12, b: { px: -6, pz: -18, pitch: 30, bend: 22, hunch: 50, shrug: 0.65, faceUp: -2, lfx: 14, lfy: 15, rfx: -38, rfy: -14, rfp: 22, rfz: 4, lk: 54, rk: -40 }, L: { w: [64, FIST, -4] }, R: { w: [64, -FIST, -4] }, wings: [0.55, 1.5, 22], jaw: 0.5, tail: -0.3 },
  // (and he sets himself: his hind foot dug in, his back humped high over his buried fists, his wings shut tight on it, his head up between his shoulders, and holds)
  { f: 16, b: { px: 2, pz: -14, pitch: 27, bend: 32, hunch: 54, shrug: 0.7, faceUp: -8, lfx: 14, lfy: 16, rfx: -40, rfy: -15, rfp: 26, rfz: 4, lk: 58, rk: -44 }, L: { w: [64, FIST, -9] }, R: { w: [64, -FIST, -9] }, wings: [0.3, 1.35, 24], jaw: 0.3, tail: 0.4 },
  { f: 19, b: { px: 5, pz: -15, pitch: 28, bend: 34, hunch: 55, shrug: 0.72, faceUp: -10, lfx: 14, lfy: 16, rfx: -40, rfy: -15, rfp: 28, rfz: 4, lk: 60, rk: -46 }, L: { w: [65, FIST, -10] }, R: { w: [65, -FIST, -10] }, wings: [0.26, 1.3, 25], jaw: 0.55, tail: 0.9 },
  { f: DAMN.held + 0.9, hold: true, b: { px: 12, pz: -19, pitch: 31, bend: 35, hunch: 56, shrug: 0.74, faceUp: -12, lfx: 14, lfy: 17, rfx: -40, rfy: -16, rfp: 30, rfz: 4, lk: 64, rk: -48 }, L: { w: [66, FIST, -12] }, R: { w: [66, -FIST, -12] }, wings: [0.22, 1.25, 26], grip: [1.6, 1.6], jaw: 0.75, tail: 1 },
  { f: 23, b: { px: -2, pz: -16, yaw: -8, pitch: 12, bend: 6, hunch: 42, shrug: 0.6, faceUp: 16, lfx: 14, lfy: 17, rfx: -38, rfy: -16, rfp: 24, rfz: 3, lk: 54, rk: -46 }, L: { a: [14, -18, 1] }, R: { a: [-14, -22, 1] }, wings: [0.5, 1.5, 20], jaw: 0.9 },
  // (it comes, and everything flies open: back over the dug-in foot, hips turned, knees bent under it; his fists up and behind him)
  { f: DAMN.rip, b: { px: -28, pz: -3, yaw: -18, twist: -6, pitch: -18, bend: -25, hunch: 36, shrug: 0.55, faceUp: 33, faceTurn: -20, lfx: 18, lfy: 17, lfz: 3, lfp: -6, rfx: -38, rfy: -16, rfp: 10, rfz: 1, lk: 44, rk: -50 }, L: { a: [82, 62, 1] }, R: { a: [-136, 50, 1] }, wings: [1.6, 2.0, 14], grip: [1.5, 1.5], pL: [-0.8, -0.2, 0.3], pR: [-0.8, 0.2, 0.3], jaw: 1, tail: -0.2 },
  { f: 26, b: { px: -30, pz: -6, yaw: -22, twist: -10, pitch: -20, bend: -28, hunch: 36, shrug: 0.55, faceUp: 34, faceTurn: -18, lfx: 19, lfy: 17, lfz: 4, lfp: -8, rfx: -38, rfy: -16, rfp: 4, lk: 46, rk: -54 }, L: { a: [66, 20, 0.96] }, R: { a: [-142, 26, 0.96] }, wings: [1.8, 2.1, 12], jaw: 1 },
  { f: 32, b: { px: -14, pz: -17, yaw: -16, twist: -6, pitch: -8, bend: -14, hunch: 38, shrug: 0.55, faceUp: 26, faceTurn: 6, lfx: 18, lfy: 15, rfx: -36, rfy: -15, lk: 46, rk: -52 }, L: { a: [66, -14, 0.8] }, R: { a: [-112, -8, 0.8] }, wings: [1.55, 1.65, 12], grip: [1.35, 1.35], pL: [-0.3, -0.6, -0.5], pR: [-0.3, 0.6, -0.5], jaw: 0.85 },
  { f: 39, b: { px: -8, pz: -20, yaw: -6, pitch: 5, bend: 8, hunch: 42, shrug: 0.65, faceUp: -2, faceTurn: -4, lfx: 15, lfy: 9, rfx: -28, rfy: -9, rfz: 3, lk: 34, rk: -40 }, L: { a: [66, -30, 0.74] }, R: { a: [-78, -34, 0.74] }, wings: [1.2, 1.3, 12], grip: [1, 1], pL: IN_L, pR: IN_R, jaw: 0.35, tail: 0.3 },
  { ...REST, f: 48, hold: true },
], { n: 49, lands: DAMN.rip, cut: 30, digs: (f) => f > 4.5 && f < 23.2, tremble: (f) => (f > 9 && f < 22.9 ? Math.sin(f * 2.7) * smooth((f - 9) / 3) * (0.5 + (f - 9) * 0.05) : 0) });

// ---- HELLGATE. The floor splits under him, across the way he faces; he drops and hangs on its edge by his claws, a step deeper every 24 pictures; let go, his claws go last, it slams shut;
// it breaks open again where he was aimed and he tears out of it. `s` is how far down he is; RIM where its near edge is before him.
const WAIST = 34, CHEST = 60, EYES = 82, UNDER = 172, RIM = 47;
const onRim = (s: number, x = RIM, y = 35): { L: Claw; R: Claw } => ({ L: { w: [x, y, s + 7] }, R: { w: [x - 3, -y - 2, s + 7] } });
const DOWN: V3 = [0.25, 0, -1];
const HUNG: Record<'waist' | 'chest' | 'eyes', Omit<Key, 'f'>> = {
  waist: { s: WAIST, b: { px: 2, pz: -6, pitch: 14, bend: 16, hunch: 44, faceUp: 4, lfx: 4, rfx: -6 }, ...onRim(WAIST), wings: [1.25, 1.35, 2], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0.3, tail: 0 },
  chest: { s: CHEST, b: { px: 0, pz: -2, pitch: 10, bend: 12, hunch: 38, faceUp: 6, lfx: 4, rfx: -6 }, ...onRim(CHEST), wings: [1.15, 1.7, 14], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0.35, tail: 0 },
  eyes: { s: EYES, b: { px: 0, pz: 0, pitch: 10, bend: 12, hunch: 40, faceUp: 8, lfx: 4, rfx: -6 }, ...onRim(EYES), wings: [1.0, 1.5, 16], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0, tail: 0 },
};
const bigIn = beastOf('Hellgate: the floor splits, he drops to the waist', [
  { ...REST, f: 0 },
  // (he hooks the floor before him and hauls it open)
  { f: 4, b: { px: -12, pz: -12, pitch: 4, bend: 6, hunch: 28, faceUp: -6, lfx: 13, rfx: -17 }, L: { a: [52, -16, 0.66] }, R: { a: [-52, -16, 0.66] }, wings: [1.3, 1.6, 12], grip: [1.3, 1.3], pL: DOWN, pR: DOWN, jaw: 0.4 },
  { f: 7, b: { px: 2, pz: -28, pitch: 26, bend: 20, hunch: 46, shrug: 0.6, faceUp: 2, lfx: 6, lfy: 13, rfx: -24, rfy: -13, lk: 54, rk: -54 }, L: { w: [62, 17, 7] }, R: { w: [60, -18, 7] }, wings: [0.5, 0.5, 18], jaw: 0.15 },
  { f: 10.5, b: { px: -10, pz: -26, pitch: 14, bend: 26, hunch: 58, faceUp: 0, lfx: 16, lfy: 12, rfx: -20, rfy: -12, lk: 40, rk: -40 }, L: { w: [52, 42, 7] }, R: { w: [50, -44, 7] }, wings: [0.9, 1.3, 14], jaw: 0.6 },
  // (and there is none under him)
  { f: 13, s: 4, b: { px: -4, pz: -8, pitch: 2, bend: 4, hunch: 26, faceUp: 10, roll: 5, lfx: 10, rfx: -14 }, L: { a: [44, -6, 0.9] }, R: { a: [-50, 2, 0.84] }, wings: [1.6, 2.0, 12], grip: [0.9, 0.9], jaw: 0.8 },
  // (he falls, arms and wings flung up after him; his claws catch the edge, he swings into it and hauls himself up to the waist)
  { f: 15, s: 46, b: { px: -6, pz: 0, pitch: -4, bend: -8, hunch: 40, shrug: 0.6, faceUp: 30, roll: 8, lfx: 10, rfx: -14 }, L: { a: [30, 52, 0.96] }, R: { a: [-44, 56, 0.92] }, wings: [1.3, 2.1, 6], grip: [0.6, 0.6], jaw: 1 },
  { ...HUNG.chest, f: 17.5, s: CHEST + 10, ...onRim(CHEST + 10), jaw: 0.7, wings: [0.9, 2.1, 12] },
  { ...HUNG.waist, f: 20.5, s: WAIST - 4, ...onRim(WAIST - 4) },
  { ...HUNG.waist, f: 23, hold: true },
], { n: 24, paws: (f) => (f > 6 && f < 11.5) || f > 16 });
/** He slips: one claw tears loose, and bites again further in. */
const slip = (a: 'waist' | 'chest', b: 'chest' | 'eyes', left: boolean): Key[] => {
  const A = HUNG[a].s ?? 0, B = HUNG[b].s ?? 0, M = (A + B) / 2 + 3, loose: Claw = left ? { w: [RIM - 12, 42, M + 20] } : { w: [RIM - 14, -46, M + 20] };
  return [
    { ...HUNG[a], f: 0, hold: true },
    { ...HUNG[a], f: 6, s: A - 3, ...onRim(A - 3), jaw: 0.45 },
    { ...HUNG[a], f: 11, s: A + 2, ...onRim(A + 2) },
    { ...HUNG[b], f: 14, s: M, ...onRim(M), ...(left ? { L: loose } : { R: loose }), b: { ...HUNG[b].b, roll: left ? -9 : 9, twist: left ? 16 : -16, faceUp: 12 }, wings: [1.4, 1.8, -4], jaw: 0.7 },
    { ...HUNG[b], f: 17.5, s: B + 5, ...onRim(B + 5), b: { ...HUNG[b].b, roll: left ? 3 : -3 }, jaw: 0.3 },
    { ...HUNG[b], f: 23, hold: true },
  ];
};
const big1 = beastOf('Hellgate, the first step: to the chest', slip('waist', 'chest', true), { n: 24, paws: () => true });
const big2 = beastOf('Hellgate, the second step: to the eyes', slip('chest', 'eyes', false), { n: 24, paws: () => true });
const big3 = beastOf('Hellgate, the third step: his eyes and his claws', Array.from({ length: 17 }, (_, f) => { const u = (f / 16) * TAU, s = EYES + 2 * Math.sin(u); return { ...HUNG.eyes, f, s, b: { ...HUNG.eyes.b, faceTurn: 9 * Math.sin(u), roll: 1.5 * Math.sin(u) }, ...onRim(s), wings: [1.0, 1.5 + 0.1 * Math.cos(u), 16] } as Key; }), { n: 16, loops: true, paws: () => true });
/** Let go: gone at GATE.shut, the floor breaks where he was aimed at GATE.burst (the game's blow), he is out at GATE.out. */
export const GATE = { slip: 3, shut: 5, burst: 8, out: 12 };
const bigGo = beastOf('Hellgate: his claws last; and out of it there', [
  { ...HUNG.eyes, f: 0 },
  // (his head goes, his wings shut down over him; his two claws are still on the edge, and it closes on them)
  { ...HUNG.eyes, f: 1, s: 112, ...onRim(112, RIM - 4), wings: [0.4, 0.3, 10] },
  { ...HUNG.eyes, f: 2, s: 138, ...onRim(138, RIM - 12), wings: [0.25, 0.1, 6] },
  { ...HUNG.eyes, f: GATE.slip, s: 142, ...onRim(142, RIM - 22, 31), wings: [0.2, 0.05, 4] },
  { ...HUNG.eyes, f: 4.4, s: UNDER, L: { w: [22, 26, UNDER - 66] }, R: { w: [18, -28, UNDER - 66] }, hold: true },
  { f: 7.5, s: UNDER, hold: true, b: { px: 0, pz: 0, pitch: 16, bend: 22, hunch: 50, faceUp: 16, lfx: 6, rfx: -8 }, L: { w: [30, 16, UNDER - 60] }, R: { w: [30, -18, UNDER - 60] }, wings: [0.3, 0.3, 14], grip: [1.1, 1.1], jaw: 0.2 },
  // (claws first, on the edge; then his horns; then all of him, and his claws tear the edges apart behind him)
  { f: GATE.burst + 0.5, s: 112, b: { pitch: 14, bend: 16, hunch: 44, faceUp: 14, px: 0, pz: 0 }, ...onRim(112, 42, 30), wings: [0.6, 1.5, 26], jaw: 0.6 },
  { f: 10, s: 44, b: { px: 6, pz: -4, pitch: 20, bend: 18, hunch: 46, faceUp: 4, lfx: 10, rfx: -10 }, ...onRim(44, 44, 40), wings: [1.0, 1.9, 26], jaw: 0.9 },
  // (out of it, all of him: one foot on either edge, his claws and his wings flung wide)
  { f: GATE.out, hold: true, s: 0, b: { px: 4, pz: -17, yaw: -10, pitch: -10, bend: -18, hunch: 36, shrug: 0.55, faceUp: 26, faceTurn: -6, lfx: 41, lfy: 15, rfx: -33, rfy: -15, lk: 42, rk: -44 }, L: { a: [96, 2, 0.98] }, R: { a: [-122, 4, 0.98] }, wings: [1.75, 2.1, 20], grip: [1.25, 1.25], pL: [-0.4, 0.5, -0.7], pR: [-0.4, -0.5, -0.7], jaw: 1, tail: 0 },
  { f: 15, s: 0, b: { px: 1, pz: -14, yaw: -14, pitch: -13, bend: -22, hunch: 36, shrug: 0.55, faceUp: 34, faceTurn: -8, lfx: 41, lfy: 15, rfx: -33, rfy: -15, lk: 42, rk: -44 }, L: { a: [99, 4, 0.95] }, R: { a: [-132, 8, 0.95] }, wings: [1.85, 2.1, 20], jaw: 1 },
], { n: 16, lands: GATE.burst, paws: (f) => f < 3.6 || (f > 7.9 && f < 10.6), free: true });
const bigEnd = beastOf('Hellgate: it shuts under him and he is low again', [
  { f: 5, b: { px: 3, pz: -19, yaw: -8, pitch: -2, bend: -6, hunch: 40, shrug: 0.55, faceUp: 20, faceTurn: 10, lfx: 41, lfy: 15, rfx: -33, rfy: -15, lk: 46, rk: -48 }, L: { a: [90, -16, 0.84] }, R: { a: [-112, -14, 0.84] }, wings: [1.5, 1.8, 16], grip: [1.2, 1.2], jaw: 0.85, pL: [-0.4, 0.3, -0.8], pR: [-0.4, -0.3, -0.8] },
  { f: 11, b: { px: 8, pz: -24, yaw: -2, pitch: 10, bend: 12, hunch: 44, shrug: 0.7, faceUp: 6, faceTurn: -10, lfx: 40, lfy: 12, rfx: -24, rfy: -11, rfz: 8, lk: 44, rk: -40 }, L: { a: [66, -36, 0.8] }, R: { a: [-74, -38, 0.78] }, wings: [1.2, 1.4, 14], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.4, tail: 0.4 },
  { f: 17, b: { px: 2, pz: -23, lfx: 26, lfy: 8, lfz: 7, rfx: -15, rfy: -7, lk: 34, rk: -32 }, L: { a: [38, -42, 0.76] }, R: { a: [-42, -42, 0.74] }, wings: [0.95, 1.0, 10], jaw: 0.15 },
  { ...REST, f: 24, hold: true },
], { n: 25, after: () => bigGo.snap(15) });
/** LET GO EARLY: three pictures from where he hangs, in place of the first two of `big_go`, whose picture 2 (only his claws) comes after them. */
const drop = (from: 'waist' | 'chest'): BeastMove => { const s0 = HUNG[from].s ?? 0; return beastOf(`Hellgate, let go at the ${from}: he falls`, [
  { ...HUNG[from], f: 0, s: s0 + 8, b: { ...HUNG[from].b, faceUp: 20 }, ...onRim(s0 + 8), wings: [0.9, 1.9, 8], jaw: 0.8 },
  { ...HUNG.eyes, f: 1, s: (s0 + 8 + 118) / 2 + 8, ...onRim((s0 + 8 + 118) / 2 + 8, RIM - 4), b: { ...HUNG.eyes.b, faceUp: 24 }, wings: [0.4, 1.0, 8], jaw: 0.6 },
  { ...HUNG.eyes, f: 2, s: 120, hold: true, ...onRim(120, RIM - 8), wings: [0.25, 0.1, 6] },
], { n: 3, paws: () => true, free: true }); };

// ---- THE PLAIN ROLL: a beast's slip, nine pictures of way (0.30 s) and four to come up: flat to the floor, long, over one shoulder, and on his claws again.
const roll = beastOf('Swipe: the roll', [
  { f: 0, b: { px: 2, pz: -28, pitch: 24, bend: 22, hunch: 46, faceUp: 6, lfx: 2, rfx: -24, rfp: 20, lk: 34, rk: -34 }, L: { w: [66, 30, 16] }, R: { w: [56, -34, 16] }, wings: [0.5, 0.6, 20], grip: [0.9, 0.9], jaw: 0.3 },
  { f: 2.5, b: { px: 8, pz: -33, yaw: -10, pitch: 42, bend: 14, hunch: 40, roll: 14, faceUp: 8, lfx: -26, lfz: 8, lfp: 54, rfx: -38, rfz: 9, rfp: 60, lk: 24, rk: -24 }, L: { w: [92, 24, 9] }, R: { w: [80, -28, 9] }, wings: [0.3, 0.5, 26], grip: [0.8, 0.8] },
  { f: 5, b: { px: 2, pz: -21, yaw: 6, pitch: 22, bend: 20, hunch: 54, roll: -10, faceUp: 0, lfx: 14, lfz: 10, lfp: 18, rfx: 2, rfz: 12, rfp: 24, lfy: 16, rfy: -16, lk: 58, rk: -58 }, L: { w: [46, 38, 8] }, R: { w: [32, -42, 8] }, wings: [0.3, 0.6, 22], grip: [1.3, 1.3], tail: -0.6 },
  { f: 7, b: { px: -2, pz: -27, pitch: 20, bend: 20, hunch: 52, roll: -4, lfx: 24, lfz: 2, rfx: 12, rfz: 4, lfy: 15, rfy: -15, lk: 58, rk: -58 }, L: { w: [40, 40, 9] }, R: { w: [26, -44, 9] }, wings: [0.45, 0.8, 18], grip: [1.1, 1.1] },
  { f: 9.5, b: { px: 0, pz: -27, pitch: 24, bend: 20, hunch: 48, faceUp: 6, lfx: 14, rfx: -14, lk: 34, rk: -34 }, L: { w: [64, 38, 16] }, R: { w: [48, -42, 16] }, wings: [0.9, 1.2, 12], grip: [0.9, 0.9], tail: 0.5 },
  { ...REST, f: 12, hold: true },
], { n: 13, free: true });
// ---- STRUCK, 13 pictures: out of the crouch, and back into it with his teeth showing.
const struckF = beastOf('Struck from in front', [
  { f: 0, b: { px: -12, pz: -20, pitch: 8, bend: 12, hunch: 42, faceUp: -6, lk: 30, rk: -30 }, L: { a: [30, -36, 0.84] }, R: { a: [-34, -40, 0.82] }, wings: [1.1, 1.2, 4], grip: [0.7, 0.7], jaw: 0.3 },
  { f: 2, hold: true, b: { px: -24, pz: -17, yaw: -12, twist: -18, pitch: -4, bend: -4, hunch: 40, shrug: 0.6, roll: -5, faceUp: 22, faceTurn: -18, faceTilt: 4, lfx: 12, lfz: 6, rfx: -30, rfy: -9, lk: 30, rk: -40 }, L: { a: [22, -14, 0.92] }, R: { a: [-84, -26, 0.82] }, wings: [1.4, 1.7, 2], grip: [0.55, 0.55], jaw: 0.8, tail: -0.5 },
  { f: 5.5, b: { px: -18, pz: -25, yaw: -6, twist: -8, pitch: 14, bend: 20, hunch: 48, faceUp: -10, rfx: -30, rfy: -9, lk: 34, rk: -38 }, L: { w: [46, 36, 22] }, R: { w: [30, -42, 22] }, wings: [1, 1.0, 10], jaw: 0.3 },
  { f: 8.5, b: { px: -3, pz: -24, twist: 6, pitch: 20, bend: 20, hunch: 48, faceUp: 4, rfx: -22 }, L: LOW_L, R: LOW_R, wings: [1.0, 1.1, 8], jaw: 0.6, grip: [1.2, 1.2] },
  { ...REST, f: 12, hold: true },
], { n: 13 });
const struckB = beastOf('Struck from behind', [
  { f: 0, b: { px: 2, pz: -20, pitch: 14, bend: 8, hunch: 40, faceUp: 12 }, L: { a: [50, -30, 0.86] }, R: { a: [-50, -34, 0.86] }, wings: [1.2, 1.2, 14], grip: [0.6, 0.6], jaw: 0.3 },
  { f: 2, hold: true, b: { px: 16, pz: -24, yaw: 8, pitch: 20, bend: -8, hunch: 38, shrug: 0.6, roll: 5, faceUp: 34, faceTilt: -6, lfx: 28, lfy: 9, rfx: -20, rfz: 4, rfp: 24, lk: 40, rk: -30 }, L: { a: [84, -24, 0.9] }, R: { a: [-78, -20, 0.9] }, wings: [1.4, 1.7, 20], grip: [0.5, 0.5], jaw: 0.8, tail: 0.5 },
  { f: 5.5, b: { px: 14, pz: -29, pitch: 28, bend: 22, hunch: 50, faceUp: -8, lfx: 26, lfy: 17, rfx: -18, lk: 62, rk: -30 }, L: { w: [76, 36, 18] }, R: { w: [64, -40, 18] }, wings: [1.0, 1.1, 12], jaw: 0.2 },
  { f: 8.5, b: { px: 2, pz: -24, twist: -12, yaw: -4, pitch: 18, bend: 20, faceTurn: -14, lfx: 18 }, L: LOW_L, R: LOW_R, wings: [1.0, 1.1, 8], jaw: 0.55, grip: [1.2, 1.2] },
  { ...REST, f: 12, hold: true },
], { n: 13 });
// ---- HIS FALL: THE FLOOR TAKES HIM BACK, 20 pictures a second. It opens under him; he claws at its edge, is dragged back off it, and one claw goes under last.
const fall = beastOf('His fall: the floor takes him back', [
  { f: 0, b: { px: -14, pz: -18, pitch: 4, bend: 6, hunch: 42, faceUp: 10 }, L: { a: [40, -30, 0.86] }, R: { a: [-44, -32, 0.86] }, wings: [1.2, 1.3, 4], jaw: 0.5, grip: [0.7, 0.7] },
  { f: 3, b: { px: -22, pz: -14, yaw: -16, twist: -14, pitch: -8, bend: -10, hunch: 38, shrug: 0.6, faceUp: 28, faceTurn: 10, rfx: -28, rfy: -9, lk: 32, rk: -40 }, L: { a: [30, 2, 0.92] }, R: { a: [-100, -14, 0.86] }, wings: [1.5, 1.8, 6], jaw: 0.9, tail: -0.5 },
  { f: 8, s: 20, b: { px: -6, pz: -12, pitch: 16, bend: 18, hunch: 48, faceUp: -14, lfx: 8, rfx: -12 }, L: { a: [52, -24, 0.86] }, R: { a: [-58, -24, 0.86] }, wings: [1.3, 1.8, 6], jaw: 0.3, tail: 0.2, glow: 0.95 },
  { ...HUNG.waist, f: 13, s: 50, ...onRim(50), jaw: 0.9, wings: [1.4, 2.1, 8] },
  // (up again with everything he has: nearly out)
  { ...HUNG.waist, f: 18, s: 18, b: { ...HUNG.waist.b, px: 10, pitch: 20, bend: 14, faceUp: 14 }, ...onRim(18, RIM + 9), jaw: 1, wings: [1.7, 2.1, 10] },
  { ...HUNG.chest, f: 24, s: 54, ...onRim(54, RIM + 7), wings: [1.2, 1.8, 14], jaw: 0.6, glow: 0.8 },
  // (dragged back over the floor, his claws ploughing it)
  { ...HUNG.chest, f: 30, s: 70, ...onRim(70, RIM - 3), b: { ...HUNG.chest.b, px: -4, roll: 6, faceUp: 16 }, wings: [0.9, 1.5, 12], jaw: 0.7, glow: 0.65 },
  { ...HUNG.eyes, f: 35, s: 94, L: onRim(94, RIM - 2).L, R: { w: [46, -42, 94] }, b: { ...HUNG.eyes.b, roll: 10, twist: -10, faceUp: 18 }, wings: [0.6, 0.9, 8], jaw: 0.5, glow: 0.5 },
  { ...HUNG.eyes, f: 39, s: 122, L: onRim(122, RIM - 6).L, R: { w: [24, -38, 84] }, b: { ...HUNG.eyes.b, roll: 12, twist: -12 }, wings: [0.25, 0.1, 6], jaw: 0.3, glow: 0.3 },
  { ...HUNG.eyes, f: 44, s: 138, L: onRim(138, RIM - 14).L, R: { w: [14, -30, 90] }, wings: [0.2, 0.05, 4], glow: 0.2, grip: [1.5, 1] },
  { ...HUNG.eyes, f: 48, s: 186, L: { w: [20, 24, 110] }, R: { w: [14, -30, 100] }, hold: true },
  { ...HUNG.eyes, f: 51, s: 190, L: { w: [20, 24, 110] }, R: { w: [14, -30, 100] }, hold: true },
], { n: 52, fps: 20, paws: (f) => f > 11, free: true });
/** THE CRACK: how wide it stands open (0 to 1), how far the floor over it is pushed up, and whether it is where he went in or where he comes out. */
export function crackAt(list: string, f: number): { open: number; bulge: number; there: boolean } {
  const k = (ks: readonly (readonly [number, number])[]): number => clamp(track(ks, f, new Set(ks.map((_, i) => i))), 0, 1.2);
  if (list === 'big_in') return { open: k([[7, 0], [8, 0.07], [10.5, 0.3], [13, 1.05], [16, 0.97], [23, 1]]), bulge: 0, there: false };
  if (list === 'big_1' || list === 'big_2' || list === 'big_3') return { open: 1 + 0.03 * Math.sin(f * 0.8), bulge: 0, there: false };
  if (list.startsWith('big_drop')) return { open: k([[0, 1], [2, 0.85]]), bulge: 0, there: false };
  if (list === 'big_go') return f < 6 ? { open: k([[0, 1], [1.6, 0.9], [3, 0.5], [4.4, 0.12], [5, 0]]), bulge: 0, there: false } : { open: k([[6, 0], [7, 0.05], [7.6, 0.1], [8.3, 1.15], [11, 0.86], [15, 0.84]]), bulge: k([[6, 0], [7.8, 1], [8.4, 0]]), there: true };
  if (list === 'big_end') return { open: k([[0, 0.84], [5, 0.8], [10, 0.2], [13, 0.05], [15, 0]]), bulge: 0, there: true };
  if (list === 'fall') return { open: k([[3, 0], [4, 0.08], [8, 1], [30, 1], [40, 0.7], [46, 0.3], [49, 0.05], [50.5, 0]]), bulge: 0, there: false };
  return { open: 0, bulge: 0, there: false };
}

/** HE STOPS out of other pictures of the run than its first, so that wherever in his stride he is let go of he does not jump; and THE FIRST RAKE AFTER THE THIRD, begun where that one leaves him (pictures 0 to 13, then the first rake's own). */
const haltFrom = (r: number): BeastMove => beastOf(`He stops, out of picture ${r} of his run`, halt.src[0], { ...halt.src[1], after: () => run.snap(r) });
const oneOn = beastOf('Tap, the first again, out of the third', one.src[0].slice(1), { ...one.src[1], after: () => three.snap(34) });
/** HE ROARS as he sets foot on a floor: coiled low, then up over his hind feet, all he has thrown open, and shaking with it; it goes out at picture 8 (heroes/demon.gd `roar`). */
export const ROAR_HIT = 8;
const roar = beastOf('He roars', [
  { ...REST, f: 0 },
  { f: 4.5, hold: true, b: { px: -12, pz: -30, pitch: 22, bend: 30, hunch: 54, faceUp: -6, lfx: 20, lfy: 11, rfx: -16, rfy: -12, lk: 52, rk: -52 }, L: { a: [44, -48, 0.8] }, R: { a: [-44, -48, 0.8] }, wings: [0.55, 0.6, 20], grip: [1.5, 1.5], jaw: 0.1 },
  { f: ROAR_HIT, b: { px: -4, pz: -12, pitch: -8, bend: -14, hunch: 36, shrug: 0.55, faceUp: 24, lfx: 34, lfy: 17, rfx: -24, rfy: -16, lk: 40, rk: -46 }, L: { a: [84, -22, 0.9] }, R: { a: [-84, -26, 0.9] }, wings: [1.7, 2.0, 22], grip: [1.15, 1.15], pL: [0.2, -0.6, -0.7], pR: [0.2, 0.6, -0.7], jaw: 1, tail: 0 },
  { f: 12, b: { px: -8, pz: -11, pitch: -11, bend: -18, hunch: 36, shrug: 0.55, faceUp: 28, faceTurn: 7, lfx: 34, lfy: 17, rfx: -24, rfy: -16, lk: 40, rk: -46 }, L: { a: [94, -20, 0.94] }, R: { a: [-92, -24, 0.93] }, wings: [1.8, 2.05, 20], grip: [1.1, 1.1], jaw: 1 },
  { f: 22, b: { px: -6, pz: -13, pitch: -9, bend: -15, hunch: 37, shrug: 0.55, faceUp: 25, faceTurn: -8, lfx: 34, lfy: 17, rfx: -24, rfy: -16, lk: 42, rk: -47 }, L: { a: [88, -25, 0.9] }, R: { a: [-90, -27, 0.9] }, wings: [1.65, 1.9, 18], grip: [1.25, 1.25], jaw: 0.95 },
  { f: 31, b: { px: 2, pz: -22, pitch: 8, bend: 10, hunch: 43, shrug: 0.7, faceUp: 8, lfx: 24, lfy: 11, rfx: -18, rfy: -11, lk: 36, rk: -40 }, L: { a: [62, -42, 0.78] }, R: { a: [-66, -44, 0.76] }, wings: [1.2, 1.4, 12], pL: IN_L, pR: IN_R, jaw: 0.4, tail: 0.3 },
  { ...REST, f: 41, hold: true },
], { n: 42, lands: ROAR_HIT, tremble: (f) => (f > 7 && f < 24 ? 0.8 * Math.sin(f * 2.6) * smooth((f - 7) / 2) * smooth((24 - f) / 4) : 0) });
/** THE THREE RAKES ON THE RUN: the blow is the one he strikes standing, only his legs stride on under it, as fast as he runs (GOES a picture); `way` 1 ahead, -1 backwards. A round is 14 pictures, so that the next
 *  rake, begun in this one's picture 21, goes on in the same step. */
const STEP_N = 14;
const striding = (m: BeastMove, off: number, way: 1 | -1): BeastMove => {
  const xs = cyc([...Array.from({ length: 8 }, (_, i) => [i, 24 - GOES * i] as const), [9, -23], [11, -3], [13, 24]], STEP_N), zs = cyc([...Array.from({ length: 8 }, (_, i) => [i, 0] as const), [8.5, 10], [10.5, 17], [12.7, 8]], STEP_N), tip = cyc([[0, -8], [3, 0], [6, 20], [8, 44], [10, 34], [12.5, 2]], STEP_N);
  const foot = (f: number, at: number): readonly [number, number, number] => { const g = ((way * (f + off) + at) % STEP_N + STEP_N * 9) % STEP_N; return way > 0 ? [xs(g), Math.max(0, zs(g)), tip(g)] : [xs(g) * 0.86 + 4, Math.max(0, zs(g)) * 0.6, tip(g) * 0.6]; };
  // (his tail streams straight behind him, between his legs as they go)
  const made = beastOf(`${m.name}, on the run`, m.src[0], { ...m.src[1], legs: (f) => { const a = foot(f, 0), b = foot(f, 7); /* (behind him a foot goes out round his tail) */ const wide = (x: number): number => 10 + 9 * smooth((6 - x) / 28); return { lfx: a[0] + 4, lfy: wide(a[0]), lfz: a[1], lfp: a[2], rfx: b[0] - 2, rfy: -wide(b[0]), rfz: b[1], rfp: b[2] }; } });
  return { ...made, motion: made.motion, tail: (t) => 0.2 * (made.tail?.(t) ?? 0) };
};
export const DEMON_BEAST: Record<string, BeastMove> = { stand, run, go, halt, tap1: one, tap2: two, tap3: three, hold, big_in: bigIn, big_1: big1, big_2: big2, big_3: big3, big_go: bigGo, big_end: bigEnd, big_drop_1: drop('waist'), big_drop_2: drop('chest'), roll, struck_f: struckF, struck_b: struckB, fall, roar, tap1_on: oneOn, halt_5: haltFrom(5), halt_10: haltFrom(10), halt_15: haltFrom(15), ...Object.fromEntries(([1, -1] as const).flatMap((way) => [one, two, three].map((m, i) => [`tap${i + 1}_walk${way > 0 ? 0 : 2}`, striding(m, i * NEXT, way)]))) };

/** HIM AT PICTURE `f` of a move, turned `turn`, on a canvas of 480 by 440 with his foot's point at 240, 296. */
export const BEAST_CANVAS = { w: 480, h: 440, ax: 240, ay: 296 };
export function drawBeast(m: BeastMove, f: number, turn: number): Drawn {
  const t = f / m.fps, s = m.sunk(t), was = { ...RIG_CANVAS };
  let d: Drawn;
  // (the painter lays 40 more rows under his feet itself: dev/demon_new.ts SHADOW_BELOW)
  Object.assign(RIG_CANVAS, { w: BEAST_CANVAS.w, h: BEAST_CANVAS.h - 40, ax: BEAST_CANVAS.ax, ay: BEAST_CANVAS.ay });
  try { d = drawShadowAt('front', m, m.loops ? t : Math.min(t, m.long), turn); } finally { Object.assign(RIG_CANVAS, was); }
  if (s <= 0.01) return d;
  const list = Object.keys(DEMON_BEAST).find((k) => DEMON_BEAST[k] === m) ?? '', crack = m.cut ? 0 : crackAt(list, f).open;
  const cut = underFloor(d, s, crack > 0.2 ? { open: crack, turn } : undefined);
  // (the two holes his fists make stay where they are made, until the floor has been torn up)
  if (m.cut) { const k = smooth((f - DAMN.dig + 2.2) / 2) * (1 - smooth((f - DAMN.rip - 3) / 6)); if (k > 0.05) [1, -1].forEach((side) => brokenStone(cut, [68, side * FIST, m.cut], turn, k, side + 2)); }
  return cut;
}
/** THE STONE HIS FIST HAS GONE THROUGH: shards stood up round the wrist, his fire in the gap between, so that it goes into the floor and does not end at it. `p` on his own floor. */
const STONE: readonly (readonly [number, number, number])[] = [[30, 29, 42], [52, 51, 68], [84, 84, 104], [122, 124, 144]], FIRE: readonly (readonly [number, number, number])[] = [[20, 120, 140], [34, 196, 212], [122, 240, 236]];
function brokenStone(d: Drawn, p: V3, turn: number, k: number, seed: number): void {
  const { w, h } = d.px, down = Math.round(p[2] * (Math.sqrt(3) / 2) * SEEN), A = turn * D, r = (n: number): number => { const v = Math.sin(n * 91.7 + seed * 37.3) * 43758.5453; return v - Math.floor(v); };
  const spin = (q: V3): V3 => [q[0] * Math.cos(A) - q[1] * Math.sin(A), q[0] * Math.sin(A) + q[1] * Math.cos(A), q[2]];
  const at = (q: V3): readonly [number, number, number] => { const v = spin(q), [x, y] = d.st.at(v); return [x, y + down, d.st.near(v)]; };
  const dot1 = (x: number, y: number, z: number, c: readonly number[]): void => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; if (d.px.d[i * 4 + 3] && d.z[i] > z) return; d.px.d.set([c[0], c[1], c[2], 255], i * 4); d.z[i] = z; };
  const tri = (a: V3, b: V3, c: V3, ink: readonly number[]): void => {
    const [P, Q, R] = [at(a), at(b), at(c)], area = (Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1]);
    if (Math.abs(area) < 0.01) return;
    for (let y = Math.floor(Math.min(P[1], Q[1], R[1])); y <= Math.ceil(Math.max(P[1], Q[1], R[1])); y++) for (let x = Math.floor(Math.min(P[0], Q[0], R[0])); x <= Math.ceil(Math.max(P[0], Q[0], R[0])); x++) {
      const X = x + 0.5, Y = y + 0.5, u = ((Q[0] - X) * (R[1] - Y) - (R[0] - X) * (Q[1] - Y)) / area, v = ((R[0] - X) * (P[1] - Y) - (P[0] - X) * (R[1] - Y)) / area, o = 1 - u - v;
      if (u >= -0.02 && v >= -0.02 && o >= -0.02) dot1(x, y, P[2] * u + Q[2] * v + R[2] * o, ink);
    }
  };
  const on = (deg: number, out: number, up = 0): V3 => [p[0] + Math.cos(deg * D) * out, p[1] + Math.sin(deg * D) * out, p[2] + up], n = 9;
  // (the gap: dark, his fire low in it; two cracks that run off from it, each its own way)
  for (let i = 0; i < 24; i++) { const a = i * 15, rim = (q: number): number => 12.5 * k + 2 * r(q % 24); tri(on(a, 0), on(a, rim(i)), on(a + 15, rim(i + 1)), i % 4 === 1 ? FIRE[0] : STONE[0]); tri(on(a, 0), on(a, rim(i) * 0.6), on(a + 15, rim(i + 1) * 0.6), FIRE[i % 3 ? 1 : 2]); }
  for (let i = 0; i < 2; i++) { let a = (seed > 2 ? 50 : -60) + i * 150 + 30 * r(i + 50), o = 12 * k; for (let j = 0; j < 3; j++) { const b = a + 26 * (r(i * 5 + j + 60) - 0.5) * (j ? 1 : 0), l = (6 + 4 * r(i * 7 + j + 70)) * k, w = (1.5 - 0.42 * j) * (180 / Math.PI) / o; tri(on(a - w, o), on(a + w, o), on(b, o + l), FIRE[j ? 0 : 1]); tri(on(a + w, o), on(b, o + l), on(b + w * 0.5, o + l), FIRE[j ? 0 : 1]); a = b; o += l; } }
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 360 + 18 * r(i), wide = 15 + 9 * r(i + 10), tall = (6 + 6.5 * r(i + 20)) * k, lean = 15.5 * k + 3 * r(i + 30), low = 11 * k, tip = on(a + 8 * (r(i + 40) - 0.5), lean, tall);
    tri(on(a - wide, low + 1), on(a, low + 5), tip, STONE[2]); tri(on(a, low + 5), on(a + wide, low + 1), tip, STONE[1]); tri(on(a - wide, low), on(a + wide, low), tip, STONE[3 * (i % 3 === 0 ? 1 : 0)]);
  }
}
/** Every dot of him lower than `s` is under the floor and goes, and he is let down by as much; no crumb of him is left by itself. */
export function underFloor(d: Drawn, s: number, hole?: { open: number; turn: number }): Drawn {
  const { w, h } = d.px, P = d.px.d, [ox, oy] = d.st.at([0, 0, 0]), COS = Math.sqrt(3) / 2, keep = new Uint8Array(w * h);
  const solid = (k: number): boolean => k >= 0 && k < w * h && Number.isFinite(d.z[k]) && d.z[k] > -1e8;
  // (through the crack he is seen on down: what lies behind a dot of the open floor, and no further than its own dark)
  const A = ((hole?.turn ?? 0)) * D, o = d.st.at([0, 0, 0]), fx = d.st.at([100 * Math.cos(A), 100 * Math.sin(A), 0]), fy = d.st.at([-100 * Math.sin(A), 100 * Math.cos(A), 0]), a0 = (fx[0] - o[0]) / 100, a1 = (fx[1] - o[1]) / 100, b0 = (fy[0] - o[0]) / 100, b1 = (fy[1] - o[1]) / 100, det = a0 * b1 - b0 * a1, sink = Math.round(s * COS * SEEN);
  for (let k = 0; k < w * h; k++) {
    if (!solid(k)) continue;
    const up = 0.5 * d.z[k] - COS * ((Math.floor(k / w) - oy) / SEEN);
    if (up >= s) { keep[k] = 1; continue; }
    if (!hole || up < s - 30) continue;
    const x = (k % w) - ox, y = Math.floor(k / w) - oy + sink;
    if (crackEdge((x * b1 - y * b0) / det, (y * a0 - x * a1) / det, hole.open) < -0.5) keep[k] = 1;
  }
  const mark = new Uint8Array(w * h), todo: number[] = [];
  for (let k0 = 0; k0 < w * h; k0++) {
    if (!keep[k0] || mark[k0]) continue;
    const own = [k0];
    mark[k0] = 1; todo.push(k0);
    while (todo.length) { const k = todo.pop() as number; for (const j of [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]) if (keep[j] && !mark[j]) { mark[j] = 1; todo.push(j); own.push(j); } }
    if (own.length < 60) for (const k of own) keep[k] = 0;
  }
  const down = Math.round(s * COS * SEEN), n = P.slice().fill(0), z = d.z.slice().fill(-Infinity), stuff = d.stuff.slice().fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (!P[k * 4 + 3] || !(solid(k) ? keep[k] : [k - 1, k + 1, k - w, k + w].some((j) => keep[j])) || y + down >= h) continue;
    const j = k + down * w;
    n.set(P.subarray(k * 4, k * 4 + 4), j * 4); z[j] = d.z[k]; stuff[j] = d.stuff[k];
  }
  P.set(n);
  return { ...d, z, stuff };
}
