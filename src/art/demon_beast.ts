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
import { SHADOW_STANCE, drawShadowAt } from '../dev/shadow_moves';
import type { ShadowMove } from '../dev/shadow_moves';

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
interface More { n: number; fps?: number; lands?: number; next?: number; loops?: boolean; paws?: (f: number) => boolean; tremble?: (f: number) => number; cut?: number; digs?: (f: number) => boolean; free?: boolean; after?: () => Snap; fire?: (f: number) => number; elbow?: (f: number, side: 1 | -1) => V3 | undefined }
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
      q.px += 0.6 * sh; q.roll += 1.2 * sh; q.faceTilt += 1.6 * sh; q.hunch = (q.hunch ?? 0) + 1.5 * sh;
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
      const want = (side: 1 | -1, h: V3, sh: V3): V3 => { const w = more.elbow?.(f, side); if (w) return [w[0], w[1] * side, w[2]]; const k = clamp((h[2] - sh[2] + 30) / 30, 0, 1); return [-10 + 4 * k, side * (11 + 2 * k), 7 + 3 * k]; };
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
    const W = [
      sprung((f) => num((k) => k.wings[0], f) + mix(-pull(2)(f) * 0.012, 0.2), n, fps, 3.1, 0.42, !!more.loops, snap?.wings[0]),
      sprung((f) => num((k) => k.wings[1], f) + mix(-pull(2)(f) * 0.05, 0.55), n, fps, 2.9, 0.42, !!more.loops, snap?.wings[1]),
      sprung((f) => num((k) => k.wings[2], f) + mix(pull(0)(f) * 0.8, 10), n, fps, 3.1, 0.45, !!more.loops, snap?.wings[2]),
    ];
    const yawed = (f: number): number => part('yaw', f) + 0.5 * part('twist', f);
    const T = sprung((f) => num((k) => k.tail, f) - mix((yawed(Math.min(last, f + 1)) - yawed(Math.max(0, f - 1))) * 0.035, 0.8), n, fps, 2.2, 0.38, !!more.loops, snap?.tail);
    // (the last pictures of a move that goes home go home with him)
    const home = (f: number): number => (more.loops ? 0 : smooth((f - (last - 7)) / 7));
    const wingAt = (c: 0 | 1 | 2, f: number): number => W[c](f) + (num((k) => k.wings[c], f) - W[c](f)) * home(f);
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
    name, n, fps, lands: more.lands, next: more.next, loops: more.loops ?? false, cut: more.cut ?? 0, snap: snapAt,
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
  const N = STAND_N, turn = cyc([[0, 0], [14, 20], [26, 26], [36, 20], [48, -4], [60, -24], [72, -28], [84, -12]], N), up = cyc([[0, 2], [14, 6], [26, 8], [40, -2], [56, -12], [68, -10], [82, 2]], N), tilt = cyc([[0, 0], [20, -7], [34, -3], [58, 8], [70, 10], [84, 3]], N);
  const lx = cyc([[0, 58], [12, 56], [20, 46], [28, 62], [36, 64], [60, 60], [80, 57]], N), lz = cyc([[0, 24], [12, 26], [20, 37], [27, 34], [33, 24], [60, 23], [80, 24]], N);
  const rx = cyc([[0, 42], [20, 40], [52, 38], [62, 32], [70, 46], [78, 48], [88, 45]], N), rz = cyc([[0, 24], [24, 23], [54, 27], [62, 38], [69, 35], [75, 24], [88, 24]], N);
  const gl = cyc([[0, 0.95], [10, 1.05], [20, 1.35], [27, 0.6], [34, 0.8], [50, 1.1], [58, 0.8], [70, 1]], N), gr = cyc([[0, 0.95], [16, 0.75], [26, 1.15], [40, 0.9], [62, 1.35], [69, 0.6], [76, 0.8]], N), jaw = cyc([[0, 0.05], [20, 0.1], [34, 0.3], [44, 0.1], [64, 0.35], [76, 0.1]], N);
  return Array.from({ length: N + 1 }, (_, f) => {
    const u = f / N, br = 0.5 - 0.5 * Math.cos(u * 2 * TAU), w = Math.sin(u * TAU), w2 = Math.sin(u * TAU - 0.5), g = f % N;
    return { f, b: { px: PROWL.px + 1.5 * Math.sin(u * 2 * TAU), py: -3.2 * w, pz: PROWL.pz - 1 + 2.4 * br, yaw: 3 * w2, roll: 3.4 * w, pitch: PROWL.pitch - 1.5 * br, twist: -6 * w2, side: -3 * w, bend: PROWL.bend - 3 * br, hunch: PROWL.hunch + 3 - 7 * br, shrug: 0.8 + 0.16 * br, faceTurn: turn(g), faceUp: up(g), faceTilt: tilt(g), lfz: 0, rfz: 0, rfp: 6 + 4 * w, lfp: 0 },
      L: { w: [lx(g), 36 - 2.4 * w, lz(g)] }, R: { w: [rx(g), -40 - 2.4 * w, rz(g)] }, grip: [gl(g), gr(g)], jaw: jaw(g), wings: [0.86 + 0.07 * br, 0.84 + 0.12 * br, 8 - 3 * br], tail: 0.1 + 0.5 * Math.sin(u * TAU - 1.3), pL: IN_L, pR: IN_R, s: 0, glow: 1 } as Key;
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
  const R = limb(0, 64, 6, 8, [[7.6, 12, 19], [10, -2, 33], [13, 22, 42], [16, 58, 38], [18.4, 76, 22]]), L = limb(3, 70, 6, 8, [[7.6, 18, 19], [10, 4, 33], [13, 28, 42], [16, 64, 38], [18.4, 82, 22]]);
  const rf = limb(8, 30, 7, 0, [[8.5, -24, 8], [10.5, -38, 17], [13, -34, 20], [15.5, -8, 17], [18, 24, 10]]), lf = limb(10, 36, 7, 0, [[8.5, -18, 8], [10.5, -34, 17], [13, -30, 20], [15.5, -2, 17], [18, 30, 10]]);
  const lfp = cyc([[10, -8], [12, 0], [15, 12], [17, 34], [20, 52], [24, 46], [27, 14]].map(([p, v]) => [p % N, v] as const).sort((a, b) => a[0] - b[0]), N), rfp = (p: number): number => lfp(p + 2);
  // (bunched, his back a hoop over his own feet; then laid out long, nearly level from his rump to his claws)
  const px = cyc([[0, -12], [5, 4], [9, 9], [13, -1], [17, -19]], N), pz = cyc([[0, -17], [4, -13], [9, -25], [13, -28], [17, -22]], N), pitch = cyc([[0, 37], [4, 30], [9, 13], [14, 20], [18, 43]], N), bend = cyc([[0, 13], [4, 26], [8.5, 54], [12, 42], [17, 9]], N), hunch = cyc([[0, 14], [4, 40], [9, 62], [14, 32], [18, 5]], N);
  const open = cyc([[1, 0.95], [6, 0.5], [10, 0.42], [14, 0.85], [18, 1.15]], N), lift = cyc([[1, 0.9], [6, 0.35], [10, 0.5], [14, 1.35], [18, 1.5]], N), sweep = cyc([[0, 20], [8, 26], [15, 10]], N), up = cyc([[0, 2], [5, 6], [9, -4], [15, 6]], N), jaw = cyc([[0, 0.5], [9, 0.15], [16, 0.6]], N);
  return Array.from({ length: N + 1 }, (_, f) => {
    const g = f % N, a = (g / N) * TAU, l = L(g), r = R(g), q = lf(g), v = rf(g);
    const gripOf = (at: number): number => cyc([[0, 0.75], [4, 1], [6.5, 1.45], [10, 1.3], [14, 0.8], [18, 0.5]], N)(g - at);
    return { f, b: { px: px(g), py: 1.6 * Math.sin(a - 0.6), pz: pz(g), pitch: pitch(g), bend: bend(g), hunch: hunch(g), shrug: 0.8 + 0.15 * Math.cos(a), yaw: 4 * Math.sin(a - 0.4), twist: -7 * Math.sin(a - 0.4), roll: 3.5 * Math.sin(a + 0.5), faceUp: up(g), faceTurn: 1.5 * Math.sin(a), faceTilt: 2 * Math.sin(a + 1), lfx: q[0], lfy: 7, lfz: q[1], lfp: lfp(g), rfx: v[0], rfy: -7, rfz: v[1], rfp: rfp(g), lk: 20, rk: -20 },
      L: { w: [l[0], 23, l[1]] }, R: { w: [r[0], -23, r[1]] }, grip: [gripOf(3), gripOf(0)], jaw: jaw(g), wings: [open(g), lift(g), sweep(g)], tail: 0.35 * Math.sin(a + 1), pL: norm([-0.7, -0.2, -0.7]), pR: norm([-0.7, 0.2, -0.7]), s: 0, glow: 1 } as Key;
  });
})();
const run = beastOf('He runs', runKeys, { n: RUN_N, loops: true, free: true });
/** Off: he coils back on his haunches and is gone into the round at GO_INTO. */
export const GO_INTO = 17;
const go = beastOf('Off he goes', [
  { ...REST, f: 0 },
  { f: 2.6, b: { px: -16, pz: -30, pitch: 8, bend: 40, hunch: 58, faceUp: 4, lfx: 14, rfx: -4, lk: 30, rk: -30 }, L: { w: [46, 26, 15] }, R: { w: [38, -28, 15] }, wings: [0.5, 0.4, 20], jaw: 0.3, grip: [1.3, 1.3] },
  { ...(runKeys[GO_INTO] as Key), f: 7, hold: false },
], { n: 8, free: true });
/** And he stops, out of the picture his claws come down in: they dig in, his rump drops under him, he rocks over them and is low again. */
const halt = beastOf('He stops', [
  { f: 2.5, b: { px: 2, pz: -14, pitch: 24, bend: 30, hunch: 54, faceUp: 8, lfx: 10, lfz: 6, rfx: -6, rfz: 8, lk: 22, rk: -22 }, L: { w: [62, 27, 15] }, R: { w: [50, -29, 15] }, wings: [1.5, 1.5, -10], jaw: 0.6, grip: [1.3, 1.3], tail: 0.5 },
  { f: 5.5, b: { px: 4, pz: -27, pitch: 20, bend: 34, hunch: 54, faceUp: 4, lfx: 22, rfx: -8, lk: 30, rk: -30 }, L: { w: [60, 27, 17] }, R: { w: [48, -30, 17] }, wings: [1.2, 1.0, 2], jaw: 0.3, grip: [1.2, 1.2] },
  { f: 9, b: { px: -11, pz: -25, pitch: 13, bend: 17, hunch: 43, lfx: 16, rfx: -15 }, L: { w: [56, 27, 22] }, R: { w: [44, -31, 22] }, wings: [0.9, 0.8, 7] },
  { ...REST, f: 13, hold: true },
], { n: 14, after: () => run.snap(0), free: true });

// ---- CLAW RAKE. The first two land on picture 14 of 34, the third on THIRD.hit.
export const HIT = 14, NEXT = 21;
const OUT_L: V3 = [0.2, -1, -0.15], OUT_R: V3 = [0.2, 1, -0.15];
const one = beastOf('Tap, the first: his left, from above across', [
  { ...REST, f: 0 },
  // (down and back first, onto his hind foot; his right claw stays on the floor and holds him)
  { f: 3.5, b: { px: -18, py: 2, pz: -30, yaw: 8, twist: 8, pitch: 10, bend: 20, hunch: 50, faceTurn: 4, lfx: 13, rfx: -20, lk: 30, rk: -28 }, L: { a: [26, -40, 0.9] }, R: { w: [42, -40, 17] }, wings: [0.7, 0.55, 14], grip: [1.3, 0.8], pL: [-0.2, -0.8, -0.5], jaw: 0.1, tail: 0.5 },
  { f: 7.5, b: { px: -16, pz: -9, yaw: 27, twist: 42, pitch: -2, bend: 4, hunch: 24, roll: 5, faceTurn: 2, faceUp: -2, lfx: 12, lfz: 7, lfp: -10, rfx: -20, lk: 20 }, L: { a: [112, -8, 0.78] }, R: { a: [-16, -40, 0.8] }, wings: [1.1, 1.25, 4], grip: [1.25, 1.1], pL: [0.3, -0.9, -0.3], jaw: 0.3 },
  // (up over his hind foot, the other off the floor, the claw high behind him, his back a bow)
  { f: 10.7, b: { px: -25, pz: -4, yaw: 33, twist: 56, pitch: -11, bend: -8, hunch: 9, roll: 8, faceUp: -2, faceTilt: -7, lfx: 10, lfz: 15, lfp: -14, rfx: -20, lk: 14 }, L: { a: [178, 33, 0.93] }, R: { a: [4, -20, 0.66] }, wings: [1.25, 1.55, -4], grip: [1.3, 1.2], pL: [0.5, -0.3, -0.8], jaw: 0.45, tail: -0.4 },
  { f: 12.9, hold: true, b: { px: -26, pz: -3, yaw: 36, twist: 58, pitch: -13, bend: -10, hunch: 6, roll: 9, faceTurn: 0, faceUp: -2, faceTilt: -8, lfx: 10, lfz: 16, lfp: -14, rfx: -20, lk: 14 }, L: { a: [186, 38, 0.95] }, R: { a: [4, -18, 0.66] }, wings: [1.25, 1.6, -4], grip: [1.3, 1.2], pL: [0.5, -0.3, -0.8], jaw: 0.5, tail: -0.5 },
  { f: 13, b: { px: 8, pz: -12, yaw: 4, twist: 8, pitch: 10, bend: 8, hunch: 30, lfx: 25, lfz: 5, rfx: -20, rfz: 2, rfp: 20 }, L: { a: [78, 24, 1] }, R: { a: [-58, -22, 0.7] }, wings: [0.9, 1.0, 10], grip: [0.9, 0.9], pL: OUT_L },
  { f: HIT, b: { px: 36, pz: -27, yaw: -24, twist: -54, pitch: 27, bend: 17, hunch: 46, roll: -9, faceTurn: 0, faceUp: -4, faceTilt: 8, lfx: 44, lk: 26, rfx: -20, rfz: 6, rfp: 34 }, L: { a: [-32, -16, 1] }, R: { a: [-132, -20, 0.72] }, wings: [0.45, 0.4, 24], grip: [1.15, 1.2], pL: [-0.4, -0.85, -0.3], pR: [0.5, 0.6, -0.2], jaw: 0.8, tail: 0.7 },
  { f: 15.5, b: { px: 38, pz: -31, yaw: -29, twist: -62, pitch: 30, bend: 19, hunch: 50, roll: -10, faceTurn: 0, faceUp: -4, faceTilt: 9, lfx: 44, lk: 28, rfx: -19, rfz: 7, rfp: 38 }, L: { a: [-68, -34, 0.94] }, R: { a: [-140, -18, 0.72] }, wings: [0.7, 0.6, 22], jaw: 0.6 },
  // (it drags him on: low over the claw, his back turned to them, his right already behind him)
  { f: 21, b: { px: 27, pz: -30, yaw: -32, twist: -56, pitch: 24, bend: 20, hunch: 50, roll: -5, faceTurn: 4, faceUp: 0, faceTilt: 4, lfx: 42, rfx: -14, rfz: 2, rfp: 16, lk: 26 }, L: { a: [-86, -46, 0.8] }, R: { a: [-152, -22, 0.72] }, wings: [1.15, 1.05, 10], grip: [1.25, 0.8], jaw: 0.25, tail: 0.1 },
  { f: 27, b: { px: 9, pz: -27, yaw: -14, twist: -20, pitch: 20, bend: 21, hunch: 49, lfx: 26, rfx: -14 }, L: { a: [-28, -48, 0.78] }, R: { a: [-84, -46, 0.72] }, wings: [0.95, 0.9, 7], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.1 },
  { ...REST, f: 34, hold: true },
], { n: 35, lands: HIT, next: NEXT });
const two = beastOf('Tap, the second: his right, from the side', [
  // (out of the twist: he sinks, and the claw goes the whole way out behind him, flat over the floor)
  { f: 4, b: { px: 24, pz: -32, yaw: -24, twist: -40, pitch: 20, bend: 20, hunch: 46, roll: -3, faceTurn: 8, lfx: 40, rfx: -12, lk: 28, rk: -14 }, L: { a: [-60, -50, 0.72] }, R: { a: [-78, -40, 0.9] }, wings: [0.8, 0.7, 12], grip: [1.1, 1.3], pR: [0.7, 0.6, 0], tail: 0.6 },
  { f: 8, b: { px: 5, pz: -28, yaw: -40, twist: -64, pitch: 13, bend: 14, hunch: 40, roll: -6, faceTurn: 10, lfx: 40, rfx: -6, rfz: 5, rfp: 10, lk: 26, rk: -10 }, L: { a: [-26, -44, 0.76] }, R: { a: [-158, -18, 0.95] }, wings: [1.15, 1.2, 2], grip: [0.9, 1.2], jaw: 0.35 },
  { f: 10.8, b: { px: 1, pz: -25, yaw: -44, twist: -68, pitch: 9, bend: 11, hunch: 36, roll: -8, faceTurn: 12, faceTilt: 5, lfx: 40, rfx: 2, rfz: 11, rfp: -4, lk: 24, rk: -8 }, L: { a: [-10, -32, 0.72] }, R: { a: [-213, -18, 0.97] }, wings: [1.2, 1.45, -2], grip: [1, 1.1], jaw: 0.45, pR: [0.85, 0.4, 0.1], tail: 0.7 },
  { f: 12.9, hold: true, b: { px: -6, pz: -24, yaw: -46, twist: -70, pitch: 9, bend: 11, hunch: 36, roll: -9, faceTurn: 12, faceTilt: 6, lfx: 40, rfx: 6, rfz: 12, rfp: -6, lk: 24, rk: -8 }, L: { a: [-8, -30, 0.72] }, R: { a: [-222, -16, 0.98] }, wings: [1.2, 1.5, -2], grip: [1, 1.1], jaw: 0.5, pR: [0.85, 0.4, 0.1], tail: 0.8 },
  { f: 13, b: { px: 20, pz: -22, yaw: -6, twist: -10, pitch: 14, bend: 10, hunch: 34, lfx: 32, rfx: 34, rfz: 5 }, L: { a: [58, -20, 0.8] }, R: { a: [-103, -8, 1] }, wings: [0.9, 0.9, 10], grip: [0.8, 0.9], pR: OUT_R },
  // (a whole stride through with the other foot, his hips and his back all the way round after it)
  { f: HIT, b: { px: 33, pz: -25, yaw: 28, twist: 56, pitch: 20, bend: 12, hunch: 40, roll: 9, faceTurn: -2, faceUp: -2, faceTilt: -8, lfx: 26, lfz: 5, lfp: 34, rfx: 47, rk: -20 }, L: { a: [126, -24, 0.72] }, R: { a: [27, 5, 1] }, wings: [0.45, 0.4, 24], grip: [1.2, 1.15], pR: [-0.5, 0.8, -0.1], pL: [0.5, -0.6, -0.2], jaw: 0.85, tail: -0.7 },
  { f: 15.5, b: { px: 41, pz: -28, yaw: 33, twist: 64, pitch: 21, bend: 13, hunch: 42, roll: 10, faceTurn: -2, faceUp: -2, faceTilt: -9, lfx: 27, lfz: 7, lfp: 40, rfx: 47, rk: -22 }, L: { a: [136, -22, 0.72] }, R: { a: [58, 4, 0.9] }, wings: [0.7, 0.6, 22], jaw: 0.6 },
  { f: 21, b: { px: 33, pz: -27, yaw: 30, twist: 54, pitch: 17, bend: 15, hunch: 42, roll: 5, faceTurn: -4, faceTilt: -3, lfx: 28, lfz: 2, lfp: 18, rfx: 47, rk: -22 }, L: { a: [134, -26, 0.74] }, R: { a: [86, -18, 0.72] }, wings: [1.15, 1.1, 8], grip: [0.9, 1.25], jaw: 0.25, tail: -0.1 },
  { f: 27, b: { px: 15, pz: -26, yaw: 12, twist: 20, pitch: 18, bend: 20, hunch: 47, lfx: 22, rfx: 22, rfz: 5 }, L: { a: [76, -44, 0.74] }, R: { a: [20, -46, 0.78] }, wings: [0.95, 0.9, 7], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.1 },
  { ...REST, f: 34, hold: true },
], { n: 35, lands: HIT, next: NEXT, after: () => one.snap(NEXT) });
/** The third: both in at `dig`, torn apart at `hit`. */
export const THIRD = { top: 9, dig: 12, held: 17, hit: 19 };
const three = beastOf('Tap, the third: both in, and ripped apart', [
  { f: 4.5, b: { px: 26, pz: -25, yaw: 8, twist: 12, pitch: 6, bend: 6, hunch: 26, lfx: 30, rfx: 42, lk: 24, rk: -24 }, L: { a: [126, -22, 0.76] }, R: { a: [-66, -24, 0.8] }, wings: [1.3, 1.1, 0], grip: [1.2, 1.2], pL: [0.6, -0.5, -0.4], pR: [0.6, 0.5, -0.4], jaw: 0.5 },
  // (he rears: everything he has spread and high behind him)
  { f: THIRD.top, hold: true, b: { px: 4, pz: 2, pitch: -17, bend: -14, hunch: -4, faceUp: 4, lfx: 30, lfy: 8, rfx: 26, rfy: -8, rfz: 3, lfz: 3, lfp: 14, rfp: 14, lk: 20, rk: -20 }, L: { a: [146, -4, 0.82] }, R: { a: [-146, -6, 0.82] }, wings: [1.5, 1.7, -8], grip: [1.1, 1.1], pL: [0.3, -0.5, -0.8], pR: [0.3, 0.5, -0.8], jaw: 0.9, tail: 0 },
  { f: 10.5, b: { px: 24, pz: -10, pitch: 8, bend: 6, hunch: 28, faceUp: -2, lfx: 40, lfy: 9, lfz: 8, rfx: 20, rfy: -9, lk: 26, rk: -20 }, L: { a: [72, 6, 1] }, R: { a: [-72, 4, 1] }, wings: [1.0, 1.0, 8], grip: [1, 1], pL: [0.3, -0.8, -0.5], pR: [0.3, 0.8, -0.5], jaw: 0.7 },
  // (both together into the middle before him, past each other, sunk to the knuckles)
  { f: THIRD.dig, b: { px: 46, pz: -28, pitch: 34, bend: 28, hunch: 58, faceUp: -8, lfx: 44, lfy: 9, rfx: 16, rfy: -9, rfz: 5, rfp: 30, lk: 30, rk: -22 }, L: { a: [-16, -12, 0.96] }, R: { a: [16, -16, 0.96] }, wings: [0.4, 0.3, 24], grip: [0.9, 0.9], pL: [-0.1, -0.2, -0.95], pR: [-0.1, 0.2, -0.95], jaw: 0.4, tail: 0.3 },
  // (they hold: his elbows out, his back a hoop, all of him hauling)
  { f: 14.5, b: { px: 42, pz: -34, pitch: 32, bend: 32, hunch: 66, shrug: 1, faceUp: -6, lfx: 44, lfy: 11, rfx: 13, rfy: -11, rfz: 1, rfp: 8, lk: 36, rk: -34 }, L: { a: [-24, -20, 0.74] }, R: { a: [24, -24, 0.74] }, wings: [0.35, 0.25, 22], grip: [1.5, 1.5], pL: [0, 0.9, -0.3], pR: [0, -0.9, -0.3], jaw: 0.15 },
  { f: THIRD.held, hold: true, b: { px: 38, pz: -35, pitch: 30, bend: 32, hunch: 66, shrug: 1, faceUp: -4, lfx: 44, lfy: 12, rfx: 7, rfy: -12, lk: 40, rk: -40 }, L: { a: [-50, -26, 0.74] }, R: { a: [50, -30, 0.74] }, wings: [0.3, 0.2, 20], grip: [1.6, 1.6], jaw: 0.25 },
  { f: 18, b: { px: 30, pz: -22, pitch: 10, bend: 8, hunch: 24, faceUp: 6, lfx: 44, lfy: 13, rfx: 7, rfy: -13 }, L: { a: [34, -2, 1] }, R: { a: [-34, -4, 1] }, wings: [0.9, 0.9, 6], grip: [1.4, 1.4], jaw: 0.7 },
  // (open: to his whole height, chest out, wings flung after it)
  { f: THIRD.hit, b: { px: 12, pz: -11, yaw: -6, pitch: -18, bend: -18, hunch: -22, shrug: 0.1, faceUp: 12, lfx: 44, lfy: 16, rfx: 6, rfy: -16, lk: 44, rk: -44 }, L: { a: [112, 2, 1] }, R: { a: [-126, -2, 1] }, wings: [1.75, 1.7, -12], grip: [1.25, 1.25], pL: [-0.4, 0.5, -0.7], pR: [-0.4, -0.5, -0.7], jaw: 1, tail: 0 },
  { f: 21, b: { px: 8, pz: -8, yaw: -8, pitch: -20, bend: -20, hunch: -26, shrug: 0, faceUp: 15, lfx: 44, lfy: 14, rfx: 7, rfy: -14, lk: 32, rk: -32 }, L: { a: [126, 8, 0.94] }, R: { a: [-144, 6, 0.92] }, wings: [1.8, 1.8, -12], jaw: 1 },
  { f: 27, b: { px: 10, pz: -15, yaw: -5, pitch: -11, bend: -10, hunch: -8, shrug: 0.3, faceUp: 10, faceTurn: 8, lfx: 44, lfy: 13, rfx: 7, rfy: -13, lk: 32, rk: -32 }, L: { a: [108, -14, 0.84] }, R: { a: [-122, -16, 0.84] }, wings: [1.5, 1.35, -2], grip: [1, 1.1], jaw: 0.8 },
  { f: 34, b: { px: 12, pz: -20, pitch: 8, bend: 12, hunch: 34, faceUp: 4, faceTurn: -4, lfx: 36, lfy: 8, lfz: 5, rfx: 0, rfy: -8 }, L: { a: [72, -38, 0.78] }, R: { a: [-78, -40, 0.76] }, wings: [1.1, 1, 5], pL: IN_L, pR: IN_R, grip: [0.9, 0.9], jaw: 0.3, tail: 0.3 },
  { ...REST, f: 41, hold: true },
], { n: 42, lands: THIRD.hit, next: 34, after: () => two.snap(NEXT), tremble: (f) => (f > 13 && f < THIRD.held + 0.6 ? Math.sin(f * 2.9) * smooth((f - 13) / 2) : 0) });

// ---- DAMNATION. His fists are in the floor at DAMN.dig, it comes at DAMN.rip (the game's blow). Posed on a floor 30 over his own, that what of his fists is under it can be cut.
export const DAMN = { dig: 8, held: 22, rip: 24 };
const FIST = 27;
const hold = beastOf('Hold: Damnation, up out of the floor', [
  { ...REST, f: 0 },
  // (both fists drawn in to his chest: no swing, they go straight down by themselves)
  { f: 4, b: { px: -14, pz: -14, pitch: 8, bend: 10, hunch: 34, faceUp: -4, lfx: 13, rfx: -17 }, L: { a: [26, -30, 0.56] }, R: { a: [-26, -30, 0.56] }, wings: [1.2, 1.3, 0], grip: [1.6, 1.6], pL: [0, -0.3, -0.95], pR: [0, 0.3, -0.95], jaw: 0.3 },
  { f: DAMN.dig, b: { px: 10, pz: -33, pitch: 30, bend: 26, hunch: 60, faceUp: -14, lfx: 16, lfy: 9, rfx: -18, rfy: -9, lk: 34, rk: -34 }, L: { w: [66, FIST, -8] }, R: { w: [66, -FIST, -8] }, wings: [0.5, 0.4, 20], jaw: 0.1, tail: 0.5 },
  // (it will not come: he gets his feet under him and hauls, and sinks back)
  { f: 12.5, b: { px: -8, pz: -19, pitch: 20, bend: 34, hunch: 68, shrug: 1, faceUp: -4, lfx: 16, lfy: 10, rfx: -18, rfy: -10, lk: 32, rk: -32 }, L: { w: [64, FIST, -4] }, R: { w: [64, -FIST, -4] }, wings: [0.9, 1.1, 6], jaw: 0.45, tail: -0.3 },
  { f: 16.5, b: { px: 4, pz: -33, pitch: 32, bend: 34, hunch: 66, shrug: 0.9, faceUp: -12, lfx: 16, lfy: 11, rfx: -18, rfy: -11, lk: 40, rk: -40 }, L: { w: [64, FIST, -11] }, R: { w: [64, -FIST, -11] }, wings: [0.6, 0.5, 14], jaw: 0.15, tail: 0.3 },
  { f: DAMN.held, hold: true, b: { px: 9, pz: -38, pitch: 37, bend: 40, hunch: 74, shrug: 1, faceUp: -6, lfx: 16, lfy: 12, rfx: -18, rfy: -12, lk: 46, rk: -46 }, L: { w: [66, FIST, -13] }, R: { w: [66, -FIST, -13] }, wings: [0.35, 0.3, 18], grip: [1.6, 1.6], jaw: 0.3 },
  { f: 23, b: { px: 2, pz: -10, pitch: 4, bend: 6, hunch: 20, faceUp: 8, lfx: 16, lfy: 12, rfx: -18, rfy: -12 }, L: { a: [14, -15, 1] }, R: { a: [-14, -15, 1] }, wings: [0.8, 0.6, 12], jaw: 0.8 },
  // (up: his whole height, on his toes, his fists over his horns, his back bent the other way)
  { f: DAMN.rip, b: { px: -6, pz: 7, pitch: -24, bend: -23, hunch: -24, shrug: 0, faceUp: 20, lfx: 16, lfy: 12, lfz: 0, lfp: 0, rfx: -16, rfy: -12, rfz: 2, rfp: 18 }, L: { a: [66, 80, 1] }, R: { a: [-66, 80, 1] }, wings: [1.6, 1.9, -6], grip: [1.5, 1.5], pL: [-0.8, -0.2, 0.3], pR: [-0.8, 0.2, 0.3], jaw: 1, tail: -0.2 },
  { f: 26, b: { px: -9, pz: 8, pitch: -26, bend: -22, hunch: -32, shrug: 0, faceUp: 26, lfx: 16, lfy: 12, lfz: 0, lfp: 0, rfx: -16, rfy: -12, rfz: 2, rfp: 20 }, L: { a: [84, 68, 0.94] }, R: { a: [-84, 68, 0.94] }, wings: [1.75, 1.95, -10], jaw: 1 },
  { f: 32, b: { px: -2, pz: -3, pitch: -14, bend: -14, hunch: -14, shrug: 0.2, faceUp: 18, faceTurn: 6, lfx: 16, lfy: 12, rfx: -16, rfy: -12, lk: 34, rk: -34 }, L: { a: [84, 24, 0.74] }, R: { a: [-84, 20, 0.74] }, wings: [1.55, 1.45, -4], grip: [1.35, 1.35], pL: [-0.3, -0.6, -0.5], pR: [-0.3, 0.6, -0.5], jaw: 0.85 },
  { f: 39, b: { px: -3, pz: -15, pitch: 4, bend: 6, hunch: 24, faceUp: 6, faceTurn: -4, lfx: 15, lfy: 8, rfx: -17, rfy: -8 }, L: { a: [66, -28, 0.72] }, R: { a: [-70, -30, 0.72] }, wings: [1.15, 1.05, 4], grip: [1, 1], pL: IN_L, pR: IN_R, jaw: 0.35, tail: 0.3 },
  { ...REST, f: 48, hold: true },
], { n: 49, lands: DAMN.rip, cut: 30, digs: (f) => f > 4.5 && f < 23.2, tremble: (f) => (f > 9 && f < 22.4 ? Math.sin(f * 2.7) * smooth((f - 9) / 3) * (0.6 + (f - 9) * 0.06) : 0) });

// ---- HELLGATE. The floor splits under him, across the way he faces; he drops and hangs on its edge by his claws, a step deeper every 24 pictures; let go, his claws go last, it slams shut;
// it breaks open again where he was aimed and he tears out of it. `s` is how far down he is; RIM where its near edge is before him.
const WAIST = 34, CHEST = 60, EYES = 82, UNDER = 172, RIM = 47;
const onRim = (s: number, x = RIM, y = 35): { L: Claw; R: Claw } => ({ L: { w: [x, y, s + 7] }, R: { w: [x - 3, -y - 2, s + 7] } });
const DOWN: V3 = [0.25, 0, -1];
const HUNG: Record<'waist' | 'chest' | 'eyes', Omit<Key, 'f'>> = {
  waist: { s: WAIST, b: { px: 2, pz: -6, pitch: 14, bend: 16, hunch: 44, faceUp: 4, lfx: 4, rfx: -6 }, ...onRim(WAIST), wings: [1.25, 1.35, 2], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0.3, tail: 0 },
  chest: { s: CHEST, b: { px: 0, pz: -2, pitch: 10, bend: 12, hunch: 38, faceUp: 6, lfx: 4, rfx: -6 }, ...onRim(CHEST), wings: [1.1, 1.5, 2], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0.35, tail: 0 },
  eyes: { s: EYES, b: { px: 0, pz: 0, pitch: 10, bend: 12, hunch: 40, faceUp: 8, lfx: 4, rfx: -6 }, ...onRim(EYES), wings: [0.7, 0.8, 2], grip: [1.1, 1.1], pL: DOWN, pR: DOWN, jaw: 0, tail: 0 },
};
const bigIn = beastOf('Hellgate: the floor splits, he drops to the waist', [
  { ...REST, f: 0 },
  // (he hooks the floor before him and hauls it open)
  { f: 4, b: { px: -12, pz: -12, pitch: 4, bend: 6, hunch: 28, faceUp: -6, lfx: 13, rfx: -17 }, L: { a: [52, -16, 0.66] }, R: { a: [-52, -16, 0.66] }, wings: [1.3, 1.4, 0], grip: [1.3, 1.3], pL: DOWN, pR: DOWN, jaw: 0.4 },
  { f: 7, b: { px: 2, pz: -32, pitch: 28, bend: 28, hunch: 62, faceUp: -14, lfx: 14, lfy: 8, rfx: -18, rfy: -8, lk: 36, rk: -36 }, L: { w: [46, 14, 7] }, R: { w: [44, -14, 7] }, wings: [0.5, 0.5, 18], jaw: 0.15 },
  { f: 10.5, b: { px: -10, pz: -26, pitch: 14, bend: 26, hunch: 58, faceUp: 0, lfx: 16, lfy: 12, rfx: -20, rfy: -12, lk: 40, rk: -40 }, L: { w: [40, 40, 7] }, R: { w: [38, -42, 7] }, wings: [0.7, 0.9, 8], jaw: 0.6 },
  // (and there is none under him)
  { f: 13, s: 4, b: { px: -4, pz: -8, pitch: 2, bend: 4, hunch: 26, faceUp: 10, roll: 5, lfx: 10, rfx: -14 }, L: { a: [44, -6, 0.9] }, R: { a: [-50, 2, 0.84] }, wings: [1.6, 1.9, -8], grip: [0.9, 0.9], jaw: 0.8 },
  { ...HUNG.waist, f: 17, s: WAIST + 9, ...onRim(WAIST + 9), jaw: 0.6, b: { ...HUNG.waist.b, pitch: 22, hunch: 54, faceUp: -4 } },
  { ...HUNG.waist, f: 20, s: WAIST - 3, ...onRim(WAIST - 3) },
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
const big3 = beastOf('Hellgate, the third step: his eyes and his claws', Array.from({ length: 17 }, (_, f) => { const u = (f / 16) * TAU, s = EYES + 2 * Math.sin(u); return { ...HUNG.eyes, f, s, b: { ...HUNG.eyes.b, faceTurn: 9 * Math.sin(u), roll: 1.5 * Math.sin(u) }, ...onRim(s), wings: [0.7, 0.8 + 0.1 * Math.cos(u), 2] } as Key; }), { n: 16, loops: true, paws: () => true });
/** Let go: gone at GATE.shut, the floor breaks where he was aimed at GATE.burst (the game's blow), he is out at GATE.out. */
export const GATE = { slip: 3, shut: 5, burst: 8, out: 12 };
const bigGo = beastOf('Hellgate: his claws last; and out of it there', [
  { ...HUNG.eyes, f: 0 },
  // (his head goes; his two claws are still on the edge, and it closes on them)
  { ...HUNG.eyes, f: 1.6, s: 118, ...onRim(118, RIM - 4) },
  { ...HUNG.eyes, f: GATE.slip, s: 132, ...onRim(132, RIM - 20, 31) },
  { ...HUNG.eyes, f: 4.4, s: UNDER, L: { w: [22, 26, UNDER - 66] }, R: { w: [18, -28, UNDER - 66] }, hold: true },
  { f: 7.5, s: UNDER, hold: true, b: { px: 0, pz: 0, pitch: 16, bend: 22, hunch: 50, faceUp: 16, lfx: 6, rfx: -8 }, L: { w: [30, 16, UNDER - 60] }, R: { w: [30, -18, UNDER - 60] }, wings: [0.3, 0.3, 14], grip: [1.1, 1.1], jaw: 0.2 },
  // (claws first, on the edge; then his horns; then all of him, and his claws tear the edges apart behind him)
  { f: GATE.burst + 0.5, s: 112, b: { pitch: 14, bend: 16, hunch: 44, faceUp: 14, px: 0, pz: 0 }, ...onRim(112, 42, 30), wings: [0.4, 0.5, 14], jaw: 0.6 },
  { f: 10, s: 44, b: { px: 6, pz: -4, pitch: 20, bend: 18, hunch: 46, faceUp: 4, lfx: 10, rfx: -10 }, ...onRim(44, 44, 40), wings: [0.8, 1.0, 14], jaw: 0.9 },
  { f: GATE.out, hold: true, s: 42, b: { px: 8, pz: -4, pitch: -12, bend: -14, hunch: -16, shrug: 0.1, faceUp: 14, lfx: 22, lfy: 12, rfx: -12, rfy: -12, lk: 34, rk: -34 }, L: { a: [112, 4, 0.96] }, R: { a: [-112, 2, 0.96] }, wings: [1.7, 1.85, -8], grip: [1.25, 1.25], pL: [-0.4, 0.5, -0.7], pR: [-0.4, -0.5, -0.7], jaw: 1, tail: 0 },
  { f: 15, s: 38, b: { px: 6, pz: -4, pitch: -16, bend: -18, hunch: -24, shrug: 0, faceUp: 18, lfx: 22, lfy: 12, rfx: -12, rfy: -12, lk: 34, rk: -34 }, L: { a: [130, 10, 0.92] }, R: { a: [-130, 8, 0.92] }, wings: [1.8, 1.9, -12], jaw: 1 },
], { n: 16, lands: GATE.burst, paws: (f) => f < 3.6 || (f > 7.9 && f < 10.6), free: true });
const bigEnd = beastOf('Hellgate: he comes down off its edge', [
  { f: 5, s: 35, b: { px: 10, pz: -6, pitch: -4, bend: -4, hunch: 4, shrug: 0.3, faceUp: 10, faceTurn: 8, lfx: 34, lfy: 12, lfz: 24, rfx: -12, rfy: -12, lk: 34, rk: -34 }, L: { a: [118, -6, 0.84] }, R: { a: [-118, -10, 0.84] }, wings: [1.5, 1.4, -2], grip: [1.2, 1.2], jaw: 0.85, pL: [-0.4, 0.3, -0.8], pR: [-0.4, -0.3, -0.8] },
  // (one foot up on its edge, and all of him over it)
  { f: 9, s: 22, b: { px: 24, pz: -6, pitch: 16, bend: 12, hunch: 32, faceUp: 6, faceTurn: 2, lfx: 48, lfy: 12, lfz: 22, rfx: -14, rfy: -10, lk: 34, rk: -30 }, L: { a: [84, -24, 0.8] }, R: { a: [-70, -34, 0.84] }, wings: [1.3, 1.2, 4], jaw: 0.5, grip: [1.1, 1.1] },
  { f: 14, s: 0, b: { px: 20, pz: -22, pitch: 16, bend: 18, hunch: 44, faceUp: 4, faceTurn: -6, lfx: 46, lfy: 8, rfx: 6, rfy: -7, rfz: 9 }, L: { a: [52, -40, 0.78] }, R: { a: [-66, -36, 0.78] }, wings: [1.15, 1.0, 6], pL: IN_L, pR: IN_R, grip: [1, 1], jaw: 0.4, tail: 0.4 },
  { f: 20, b: { px: 2, pz: -23, lfx: 24, lfz: 4, rfx: -12 }, L: { a: [34, -42, 0.76] }, R: { a: [-38, -42, 0.74] }, wings: [0.95, 0.9, 7], jaw: 0.15 },
  { ...REST, f: 26, hold: true },
], { n: 27, after: () => bigGo.snap(15) });
/** THE CRACK: how wide it stands open (0 to 1), how far the floor over it is pushed up, and whether it is where he went in or where he comes out. */
export function crackAt(list: string, f: number): { open: number; bulge: number; there: boolean } {
  const k = (ks: readonly (readonly [number, number])[]): number => clamp(track(ks, f, new Set(ks.map((_, i) => i))), 0, 1.2);
  if (list === 'big_in') return { open: k([[7, 0], [8, 0.07], [10.5, 0.3], [13, 1.05], [16, 0.92], [23, 0.95]]), bulge: 0, there: false };
  if (list === 'big_1' || list === 'big_2' || list === 'big_3') return { open: 0.95 + 0.04 * Math.sin(f * 0.8), bulge: 0, there: false };
  if (list === 'big_go') return f < 6 ? { open: k([[0, 0.95], [1.6, 0.9], [3, 0.5], [4.4, 0.12], [5, 0]]), bulge: 0, there: false } : { open: k([[6, 0], [7, 0.05], [7.6, 0.1], [8.3, 1.15], [15, 1]]), bulge: k([[6, 0], [7.8, 1], [8.4, 0]]), there: true };
  if (list === 'big_end') return { open: k([[0, 1], [8, 0.9], [13, 0.2], [16, 0.05], [18, 0]]), bulge: 0, there: true };
  return { open: 0, bulge: 0, there: false };
}

export const DEMON_BEAST: Record<string, BeastMove> = { stand, run, go, halt, tap1: one, tap2: two, tap3: three, hold, big_in: bigIn, big_1: big1, big_2: big2, big_3: big3, big_go: bigGo, big_end: bigEnd };

/** HIM AT PICTURE `f` of a move, turned `turn`, on a canvas of 480 by 440 with his foot's point at 240, 296. */
export const BEAST_CANVAS = { w: 480, h: 440, ax: 240, ay: 296 };
export function drawBeast(m: BeastMove, f: number, turn: number): Drawn {
  const t = f / m.fps, s = m.sunk(t), was = { ...RIG_CANVAS };
  let d: Drawn;
  // (the painter lays 40 more rows under his feet itself: dev/demon_new.ts SHADOW_BELOW)
  Object.assign(RIG_CANVAS, { w: BEAST_CANVAS.w, h: BEAST_CANVAS.h - 40, ax: BEAST_CANVAS.ax, ay: BEAST_CANVAS.ay });
  try { d = drawShadowAt('front', m, m.loops ? t : Math.min(t, m.long), turn); } finally { Object.assign(RIG_CANVAS, was); }
  return s > 0.01 ? underFloor(d, s) : d;
}
/** Every dot of him lower than `s` is under the floor and goes, and he is let down by as much; no crumb of him is left by itself. */
export function underFloor(d: Drawn, s: number): Drawn {
  const { w, h } = d.px, P = d.px.d, [ox, oy] = d.st.at([0, 0, 0]), COS = Math.sqrt(3) / 2, keep = new Uint8Array(w * h);
  const solid = (k: number): boolean => k >= 0 && k < w * h && Number.isFinite(d.z[k]) && d.z[k] > -1e8;
  for (let k = 0; k < w * h; k++) if (solid(k) && 0.5 * d.z[k] - COS * ((Math.floor(k / w) - oy) / SEEN) >= s) keep[k] = 1;
  const mark = new Uint8Array(w * h), todo: number[] = [];
  for (let k0 = 0; k0 < w * h; k0++) {
    if (!keep[k0] || mark[k0]) continue;
    const own = [k0];
    mark[k0] = 1; todo.push(k0);
    while (todo.length) { const k = todo.pop() as number; for (const j of [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]) if (keep[j] && !mark[j]) { mark[j] = 1; todo.push(j); own.push(j); } }
    if (own.length < 30) for (const k of own) keep[k] = 0;
  }
  void ox;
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
