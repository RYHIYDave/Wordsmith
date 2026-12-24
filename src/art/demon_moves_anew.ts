// THE DEMON MOVES ANEW (24 Dec 2026): his everyday blow three ways, his hold, his roll, HELLGATE, how he is struck and how the floor takes him back.
// Painted by art/demon_anew.ts, which paints any pose of his bones; baked by tools/demon_moves_bake.ts. Nothing of the game reads this file.
//
// His stance, his run and what stands in them are not touched (dev/shadow_moves.ts); a blow lands on the picture it has always landed on (RK.hit, DM.rip).
//   RAKE ONE    his left, from high behind him down across: a whole stride into it; it ends low at his right side, his back half turned
//   RAKE TWO    out of that twist, his right: from low behind him up and across, on his toes, both arms carried high
//   RAKE THREE  from up there both: he hangs, wings spread, then they come down and across each other, all his weight behind them
//   DAMNING     both claws driven into the floor, his back a bow; he tears up what burns in it, thrown back by it (the owner's pick: “Tear it up”)
//   THE ROLL    down on all fours and through under everything, long and flat as a cat, wings shut; up again
//   HELLGATE    the floor goes soft under him: to the knee, to the chest, to the eyes; gone; and out of the gate, horns first, both arms on its rim
//   HIS FALL    the floor takes him back
// HOW FAR HE IS IN THE FLOOR is `sunk` (his own measure): he is posed standing on a floor of his own that goes down, and what is under the hall's floor is not seen.
import { bonesAt, elbowFor, norm, solve } from './skeleton';
import type { Bones, Key3, Posed, V3 } from './skeleton';
import { SEEN } from './skin';
import type { Drawn } from '../dev/sculpt';
import { DM, RK, track } from '../dev/demon_moves';
import { WOLF_B, claws } from '../dev/demon_new';
import type { Built, Kit, WingsHeld } from '../dev/demon_new';
import { Sculpt } from '../dev/sculpt';
import { RIG_CANVAS } from '../dev/sculpt_demon_rig';
import { FR, SHADOW_STANCE, drawShadowAt, shadowMoves } from '../dev/shadow_moves';
import type { ShadowMove } from '../dev/shadow_moves';

const S0 = SHADOW_STANCE;
/** Where a claw is: `a` round its own shoulder (degrees to HIS LEFT of ahead, degrees up, how far out: 1 the whole arm), or `w` on the floor's measure (forward, his left, up). */
type Hand = { a: readonly [number, number, number] } | { w: V3 };
type Body = Partial<Record<'px' | 'py' | 'pz' | 'yaw' | 'pitch' | 'roll' | 'twist' | 'bend' | 'side' | 'hunch' | 'shrug' | 'faceUp' | 'faceTurn' | 'faceTilt' | 'lfx' | 'lfy' | 'lfz' | 'lfp' | 'lft' | 'rfx' | 'rfy' | 'rfz' | 'rfp' | 'rft' | 'lk' | 'rk', number>>;
/** A key: at picture `f`; his body, each number over and above his stance's; his claws; `wings` [open, lift, sweep]; `jaw`; `grip` his two claws'; `palm` the ways they face; `s` how far he is in the floor. */
export interface K {
  f: number;
  b?: Body;
  L?: Hand;
  R?: Hand;
  /** (still at it) */
  hold?: boolean;
  wings?: readonly [number, number, number];
  jaw?: number;
  grip?: readonly [number, number];
  pL?: V3;
  pR?: V3;
  s?: number;
  tail?: number;
  glow?: number;
}
export interface DemonMoveAnew extends ShadowMove {
  /** How many pictures; which of them lands the blow; which may be the next move's first; pictures a second. */
  n: number;
  lands?: number;
  next?: number;
  fps: number;
  sunk: (t: number) => number;
}
const REACH = WOLF_B.upperArm + WOLF_B.foreArm;
const D = Math.PI / 180;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const smooth = (u: number): number => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };
const STAND = solve(WOLF_B, S0 as Posed);
/** Its claws as they hang in his stance, round their shoulders. */
const round = (h: V3, s: V3): readonly [number, number, number] => { const d: V3 = [h[0] - s[0], h[1] - s[1], h[2] - s[2]], l = Math.hypot(...d); return [Math.atan2(d[1], d[0]) / D, Math.asin(d[2] / l) / D, l / REACH]; };
const HANG_L: Hand = { a: round(STAND.handL, STAND.shoulderL) }, HANG_R: Hand = { a: round(STAND.handR, STAND.shoulderR) };
const HUNG_L: V3 = norm([-0.8, -0.55, -0.15]), HUNG_R: V3 = norm([-0.8, 0.55, -0.15]);
/** A place out from a shoulder. */
const out = (s: V3, a: readonly [number, number, number]): V3 => { const r = a[2] * REACH; return [s[0] + r * Math.cos(a[1] * D) * Math.cos(a[0] * D), s[1] + r * Math.cos(a[1] * D) * Math.sin(a[0] * D), s[2] + r * Math.sin(a[1] * D)]; };

/** What a key does not name is as the key before it has it (his body: as his stance has it). */
function filled(keys: readonly K[]): Required<K>[] {
  let was: Required<K> = { f: 0, b: {}, L: HANG_L, R: HANG_R, hold: false, wings: [1, 1, 0], jaw: 0, grip: [1, 1], pL: HUNG_L, pR: HUNG_R, s: 0, tail: 0.25, glow: 1 };
  return keys.map((k) => (was = { ...was, ...k, hold: k.hold ?? false, b: k.b ?? {} } as Required<K>));
}
/** How low each claw's talons hang in a pose. */
function lowest(q: Bones, palm: { L: V3; R: V3 }, grip: readonly [number, number]): [number, number] {
  const sc = new Sculpt(), s = solve(WOLF_B, q as Posed), k: Kit = { sc, s, far: () => false, tail: 0, paws: false, palm, grip: { L: grip[0], R: grip[1] } }, at = sc.mat({ ramp: ['#000000', '#000000', '#000000', '#000000', '#000000'] });
  const o: Built = { floor: [], flames: [], smoke: [], jaw: s.head };
  claws(k, at, at, 1.15, o);
  // (a wrist under 14 is drawn as a claw planted flat: a claw in the air is kept above that)
  return [1, -1].map((side) => { const at = o.tips?.find((c) => c.side === side)?.at, h = side > 0 ? s.handL : s.handR; return at ? Math.min(...at.map((p) => p[2])) : h[2] - 14.5; }) as [number, number];
}
export function moveOf(name: string, keys0: readonly K[], more: { n: number; fps?: number; lands?: number; next?: number; loops?: boolean; paws?: (f: number) => boolean; tremble?: (f: number) => number; elbows?: (f: number) => number; digs?: boolean; fine?: readonly [number, number]; legs?: (f: number) => Partial<Bones>; fire?: (f: number) => number }): DemonMoveAnew {
  const keys = filled(keys0), fps = more.fps ?? 30, fr = 1 / fps, holds = new Set(keys.flatMap((k, i) => (k.hold ? [i] : [])));
  const num = (of: (k: Required<K>) => number, f: number): number => track(keys.map((k) => [k.f, of(k)] as const), f, holds);
  const names = [...new Set(keys.flatMap((k) => Object.keys(k.b)))] as (keyof Body)[];
  const bodyAt = (f: number): Bones => {
    const q = { ...S0 } as Bones & Record<string, number>, sh = more.tremble?.(f) ?? 0;
    for (const n of names) (q as Record<string, number>)[n] = ((S0 as unknown as Record<string, number>)[n] ?? 0) + num((k) => k.b[n] ?? 0, f);
    // (made walking: his legs stride as his walking blows' always did, his hips keep over them)
    if (more.legs) { q.px = (q.px - S0.px) * 0.6 + S0.px; q.pz = S0.pz - 2 + Math.max(-10, Math.min(3, (q.pz - S0.pz) * 0.55)); Object.assign(q, more.legs(f)); }
    q.px += 0.7 * sh; q.roll += 1.3 * sh; q.faceTilt += 1.2 * sh;
    return q;
  };
  const hand = (side: 'L' | 'R', f: number, s: V3): V3 => {
    const isA = (h: Hand): h is { a: readonly [number, number, number] } => 'a' in h;
    let i = 0;
    while (i < keys.length - 2 && f >= keys[i + 1].f) i++;
    const a = keys[i][side], b = keys[Math.min(keys.length - 1, i + 1)][side];
    // (a stretch of keys all round the shoulder is one smooth way round it; between a place on the floor and one round the shoulder it goes across)
    if (isA(a) && isA(b)) {
      let i0 = i, i1 = i + 1;
      while (i0 > 0 && isA(keys[i0 - 1][side])) i0--;
      while (i1 < keys.length - 1 && isA(keys[i1 + 1][side])) i1++;
      const part = keys.slice(i0, i1 + 1), hs = new Set(part.flatMap((k, j) => (k.hold ? [j] : [])));
      return out(s, [0, 1, 2].map((c) => track(part.map((k) => [k.f, (k[side] as { a: readonly number[] }).a[c]] as const), f, hs)) as unknown as V3);
    }
    if (!isA(a) && !isA(b)) {
      const u = smooth((f - keys[i].f) / Math.max(1e-6, keys[i + 1].f - keys[i].f));
      const up = Math.hypot(a.w[0] - b.w[0], a.w[1] - b.w[1]) * 0.28 * Math.sin(Math.PI * u) * (a.w[2] < 12 && b.w[2] < 12 ? 1 : 0);
      return [a.w[0] + (b.w[0] - a.w[0]) * u, a.w[1] + (b.w[1] - a.w[1]) * u, a.w[2] + (b.w[2] - a.w[2]) * u + up];
    }
    const u = smooth((f - keys[i].f) / Math.max(1e-6, keys[i + 1].f - keys[i].f)), A = isA(a) ? out(s, a.a) : a.w, B = isA(b) ? out(s, b.a) : b.w;
    return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
  };
  const lift = [new Map<number, number>(), new Map<number, number>()];
  const poseAt = (f: number): Bones => {
    const q = bodyAt(f), s = solve(WOLF_B, q as Posed);
    let L = hand('L', f, s.shoulderL), R = hand('R', f, s.shoulderR);
    L = [L[0], L[1], L[2] + (lift[0].get(f) ?? 0)]; R = [R[0], R[1], R[2] + (lift[1].get(f) ?? 0)];
    Object.assign(q, { lhIn: 2, lhx: L[0], lhy: L[1], lhz: L[2], rhIn: 2, rhx: R[0], rhy: R[1], rhz: R[2] });
    // (his elbows back and a little out as he stands; out and up as the claw goes up, out over claws on the floor)
    const want = (side: 1 | -1, h: V3, sh: V3): V3 => {
      const k = more.elbows?.(f) ?? clamp((h[2] - sh[2] + 30) / 30, 0, 1), lo = h[2] < 26 ? 1 : 0;
      return [-10 + 5 * k, side * (8 + 5 * Math.max(k, lo)), 2 + 9 * Math.max(k, lo * 0.7)];
    };
    q.le = elbowFor(WOLF_B, q as Posed, true, want(1, L, s.shoulderL));
    q.re = elbowFor(WOLF_B, q as Posed, false, want(-1, R, s.shoulderR));
    return q;
  };
  const F = (t: number): number => t / fr;
  const wings = (t: number): WingsHeld => {
    const now = [0, 1, 2].map((c) => num((k) => k.wings[c], F(t))), was = [0, 1, 2].map((c) => num((k) => k.wings[c], Math.max(0, F(t) - 3)));
    return { open: now[0], lift: now[1], sweep: now[2], tip: clamp((now[2] - was[2]) * 1.2 + (now[1] - was[1]) * 26 + (now[0] - was[0]) * 14, -9, 12) };
  };
  const pw = (t: number): { L: V3; R: V3 } => ({ L: norm([0, 1, 2].map((c) => num((k) => k.pL[c], F(t))) as unknown as V3), R: norm([0, 1, 2].map((c) => num((k) => k.pR[c], F(t))) as unknown as V3) });
  // (no talon goes through the floor he is on: the whole arm is lifted by as much; not a claw that has gone under it with him)
  const grip = (f: number, side: 0 | 1): number => num((k) => k.grip[side], f);
  const build = (): Key3[] => {
  const steps: Key3[] = [];
  // (through a blow ten to a picture: it sweeps its arc)
  const when = Array.from({ length: (more.n - 1) * 2 + 1 }, (_, i) => i / 2);
  if (more.fine) for (let f = more.fine[0]; f < more.fine[1] - 0.05; f += 0.1) if (Math.abs(f * 2 - Math.round(f * 2)) > 0.05) when.push(f);
  for (const f of when.sort((a, b) => a - b)) {
    const floor = Math.max(0, num((k) => k.s, f));
    let q = poseAt(f);
    if (!more.paws?.(f)) for (let again = 0; again < 7; again++) {
      const low = lowest(q, pw(f * fr), [grip(f, 0), grip(f, 1)]), up = low.map((z, j) => (z < floor + 1 && (j ? q.rhz : q.lhz) > floor - 12 && z > floor - 40 ? floor + 1.2 - z : 0));
      if (up[0] <= 0.1 && up[1] <= 0.1) break;
      lift[0].set(f, (lift[0].get(f) ?? 0) + up[0]); lift[1].set(f, (lift[1].get(f) ?? 0) + up[1]);
      q = poseAt(f);
    }
    steps.push({ at: f * fr, ease: 'lin', pose: q });
  }
  return steps;
  };
  // (worked out when it is first asked for)
  let made: Key3[] | undefined;
  return {
    name, n: more.n, fps, lands: more.lands, next: more.next, loops: more.loops ?? false, motion: { get keys() { return (made ??= build()); }, ...(more.lands !== undefined ? { hit: more.lands * fr } : {}) },
    long: more.loops ? more.n * fr : (more.n - 1) * fr, rest: S0, wings, palms: pw,
    tail: (t) => num((k) => k.tail, F(t)),
    grip: (t, side) => num((k) => k.grip[side > 0 ? 0 : 1], F(t)),
    jaw: (t) => clamp(num((k) => k.jaw, F(t)), 0, 1),
    glow: (t) => clamp(num((k) => k.glow, F(t)), 0, 1),
    sunk: (t) => Math.max(0, num((k) => k.s, F(t))),
    fire: (t) => more.fire?.(F(t)) ?? 0,
    paws: (t) => more.paws?.(F(t)) ?? false,
  };
}

// ---- THE THREE RAKES. All land on picture 14 and are 32 pictures long, as his rakes always were. The strike is two pictures.
const { hit: HIT } = RK;
/** Rake one ends here, and rake two begins here; two ends where three begins. */
const TWIST: Omit<K, 'f'> = { b: { px: 9, pz: -8, yaw: -16, twist: -44, pitch: 12, bend: 8, hunch: 8, faceTurn: 6, faceUp: -4, lfx: 14, rfx: -14, lk: 6 }, L: { a: [-62, -34, 0.86] }, R: { a: [-138, -30, 0.8] }, wings: [0.95, 0.9, 10], grip: [1.1, 0.9], pL: [-0.55, -0.75, -0.3], pR: [0.7, 0.6, 0.2] };
const HIGH: Omit<K, 'f'> = { b: { px: 6, pz: 3, yaw: 14, twist: 34, pitch: -4, bend: -8, hunch: -14, faceTurn: -4, faceUp: 6, lfx: 8, rfx: -2, rfz: 2, rfp: 14 }, L: { a: [118, 40, 0.86] }, R: { a: [44, 62, 0.94] }, wings: [1.25, 1.22, -4], grip: [0.7, 0.8], pL: [0.8, -0.4, -0.2], pR: [-0.2, 0.7, 0.6] };
const REST: Omit<K, 'f'> = { b: {}, L: HANG_L, R: HANG_R, wings: [1, 1, 0], grip: [1, 1], pL: HUNG_L, pR: HUNG_R, jaw: 0, s: 0, tail: 0.25 };
const ONE: readonly K[] = [
  { ...REST, f: 0 },
  { f: 4, b: { px: -5, pz: -6, yaw: 12, twist: 18, pitch: -2, lk: 6 }, L: { a: [96, -20, 0.86] }, R: { a: [-30, -34, 0.7] }, wings: [1.1, 1.1, -2], grip: [0.8, 1.1], pL: [0.4, -0.7, -0.3] },
  // (wound: all of him on the back foot, the front one off the floor, the claw high behind his shoulder)
  { f: 9, b: { px: -15, pz: -3, yaw: 26, twist: 46, pitch: -12, bend: -8, hunch: -20, roll: 7, faceTurn: 8, faceUp: 8, faceTilt: -6, lfx: 2, lfz: 9, lfp: -8 }, L: { a: [142, 32, 0.95] }, R: { a: [6, -4, 0.62] }, wings: [1.0, 1.5, 4], grip: [0.42, 1.2], pL: [0.9, -0.35, 0.15], tail: -0.4, jaw: 0.25 },
  { f: 12, hold: true, b: { px: -18, pz: -4, yaw: 29, twist: 52, pitch: -15, bend: -11, hunch: -24, roll: 9, faceTurn: 8, faceUp: 9, faceTilt: -8, lfx: 4, lfz: 11, lfp: -8 }, L: { a: [152, 36, 1] }, R: { a: [8, -2, 0.62] }, wings: [1.0, 1.62, 5], grip: [0.4, 1.2], jaw: 0.35 },
  { f: 13, b: { px: 6, pz: -6, yaw: 0, twist: 6, pitch: 6, bend: 2, hunch: -4, lfx: 20, lfz: 3 }, L: { a: [72, 14, 1] }, R: { a: [-60, -18, 0.7] }, wings: [1.2, 1.1, 6], grip: [0.8, 0.9], pL: [0.2, -1, -0.15] },
  // (landed: a whole stride in, the front foot stamped, the back heel off the floor)
  { f: HIT, b: { px: 24, pz: -15, yaw: -22, twist: -52, pitch: 21, bend: 12, hunch: 10, roll: -8, faceTurn: 2, faceUp: -8, faceTilt: 8, lfx: 27, rfx: -13, rfz: 5, rfp: 28 }, L: { a: [-9, -14, 1] }, R: { a: [-142, -8, 0.86] }, wings: [0.9, 0.8, 18], grip: [1.1, 0.7], pL: [-0.4, -0.85, -0.3], pR: [0.6, 0.6, 0.2], jaw: 0.6, tail: 0.6 },
  { f: 16, b: { px: 26, pz: -17, yaw: -25, twist: -58, pitch: 23, bend: 13, hunch: 12, roll: -8, faceTurn: 2, faceUp: -8, faceTilt: 8, lfx: 27, rfx: -13, rfz: 6, rfp: 30 }, L: { a: [-46, -26, 0.98] }, R: { a: [-146, -4, 0.86] }, wings: [0.88, 0.8, 19], jaw: 0.5 },
  { f: 19, hold: true, b: { px: 20, pz: -13, yaw: -22, twist: -54, pitch: 18, bend: 11, hunch: 11, roll: -5, faceTurn: 5, faceUp: -6, faceTilt: 5, lfx: 23, rfx: -14, rfz: 3, rfp: 18 }, L: { a: [-72, -34, 0.92] }, R: { a: [-142, -22, 0.82] }, wings: [0.92, 0.86, 14], jaw: 0.2 },
  { f: 22, ...TWIST, jaw: 0, tail: 0.3 },
  { f: 27, b: { px: 2, pz: -4, yaw: -7, twist: -18, pitch: 4, bend: 2 }, L: { a: [-8, -46, 0.82] }, R: { a: [-60, -46, 0.74] }, wings: [1, 0.98, 3], pL: HUNG_L, pR: HUNG_R, grip: [1, 1] },
  { ...REST, f: 31, hold: true },
];
const rakeOne = moveOf('Tap, the first: his left, down across', ONE, { n: 32, lands: HIT, next: 22, fine: [12, 16] });
const TWO: readonly K[] = [
  { f: 0, ...TWIST },
  // (the right one comes up past his ear and round behind him, a whole wheel of the arm)
  { f: 4, b: { px: 0, pz: -5, yaw: -20, twist: -48, pitch: 4, bend: 2, hunch: -4, faceTurn: 10, lfx: 14, rfx: -13, lk: 8 }, L: { a: [-40, -26, 0.7] }, R: { a: [-104, 26, 0.9] }, wings: [1, 1.05, 8], grip: [1.1, 0.6], pR: [0.6, 0.6, 0.1] },
  { f: 8, b: { px: -8, pz: -15, yaw: -24, twist: -56, pitch: 14, bend: 10, hunch: 10, faceTurn: 10, roll: -4, lfx: 14, rfx: -12, lk: 10 }, L: { a: [-30, -20, 0.6] }, R: { a: [-152, 4, 0.98] }, wings: [0.86, 0.8, 8], grip: [1.2, 0.6], pR: [0.85, 0.4, 0.3], tail: 0.5 },
  // (down in his knees, the right claw low behind him, his back to them)
  { f: 12, hold: true, b: { px: -17, pz: -21, yaw: -28, twist: -62, pitch: 15, bend: 14, hunch: 12, faceTurn: 14, faceUp: 2, roll: -7, lfx: 14, rfx: -12, lk: 14, rk: -8 }, L: { a: [-20, -14, 0.58] }, R: { a: [-158, -34, 1] }, wings: [0.78, 0.72, 6], grip: [1.25, 0.42], pR: [0.9, 0.3, 0.35], jaw: 0.3, tail: 0.6 },
  { f: 13, b: { px: 6, pz: -8, yaw: -2, twist: -6, pitch: 4, bend: 0, lfx: 15, rfx: -4, rfz: 4 }, L: { a: [40, -10, 0.7] }, R: { a: [-92, -34, 1] }, wings: [1.1, 1.1, -2], grip: [0.8, 0.8], pR: [0.2, 0.9, 0.3] },
  // (unwound: up through them on one foot, the claw across and up past his other shoulder)
  { f: HIT, b: { px: 19, pz: 3, yaw: 18, twist: 40, pitch: 5, bend: -4, hunch: -8, roll: 7, faceTurn: -4, faceUp: 4, faceTilt: -6, lfx: 16, lfz: 3, lfp: 20, rfx: 6, rfz: 11, rfp: 14 }, L: { a: [108, -28, 0.92] }, R: { a: [5, -3, 1] }, wings: [1.05, 1.6, 6], grip: [0.7, 1.05], pR: [-0.4, 0.8, 0.35], jaw: 0.75, tail: -0.5 },
  { f: 16, b: { px: 20, pz: 9, yaw: 27, twist: 58, pitch: 0, bend: -11, hunch: -18, roll: 10, faceTurn: -4, faceUp: 8, faceTilt: -8, lfx: 16, lfz: 5, lfp: 28, rfx: 14, rfz: 12, rfp: 8 }, L: { a: [126, -18, 0.92] }, R: { a: [34, 50, 1] }, wings: [1.08, 1.64, 6], jaw: 0.6 },
  { f: 19, hold: true, b: { px: 15, pz: 5, yaw: 22, twist: 50, pitch: -3, bend: -11, hunch: -18, roll: 6, faceTurn: -4, faceUp: 8, faceTilt: -5, lfx: 14, lfz: 2, lfp: 14, rfx: 6, rfz: 5, rfp: 10 }, L: { a: [122, 10, 0.88] }, R: { a: [54, 66, 0.98] }, wings: [1.08, 1.5, 4], jaw: 0.3 },
  { f: 22, ...HIGH, jaw: 0.1, tail: 0 },
  { f: 27, b: { px: 1, pz: 0, yaw: 4, twist: 10, bend: -1, hunch: -4 }, L: { a: [70, -36, 0.8] }, R: { a: [-14, -30, 0.8] }, wings: [1.08, 1.06, -1], pL: HUNG_L, pR: HUNG_R, grip: [1, 1] },
  { ...REST, f: 31, hold: true },
];
const rakeTwo = moveOf('Tap, the second: his right, up out of the twist', TWO, { n: 32, lands: HIT, next: 22, fine: [12, 16] });
const THREE: readonly K[] = [
  { f: 0, ...HIGH },
  // (down first: into his knees, both claws swung down and out past them; and that swing takes him up)
  { f: 5, b: { px: -2, pz: -17, yaw: 2, twist: 4, pitch: 14, bend: 10, hunch: 0, lfx: 6, rfx: -4, lk: 10, rk: -10 }, L: { a: [70, -26, 0.95] }, R: { a: [-66, -26, 0.95] }, wings: [1.2, 1.1, -4], grip: [0.55, 0.55], pL: [0.8, -0.4, -0.4], pR: [0.8, 0.4, -0.4] },
  // (off the floor: he hangs, chest open, everything he has spread behind him)
  { f: 9.5, b: { px: -6, pz: 16, pitch: -16, bend: -16, hunch: -30, faceUp: 14, lfx: -4, lfz: 20, lfp: 30, rfx: -12, rfz: 26, rfp: 36, lk: 8, rk: -8 }, L: { a: [128, 50, 1] }, R: { a: [-128, 52, 1] }, wings: [1.55, 1.5, -10], grip: [0.4, 0.4], jaw: 0.8, tail: 0 },
  { f: 12, hold: true, b: { px: -8, pz: 20, pitch: -20, bend: -19, hunch: -34, faceUp: 16, lfx: -6, lfz: 25, lfp: 34, rfx: -14, rfz: 31, rfp: 40, lk: 8, rk: -8 }, L: { a: [138, 54, 1] }, R: { a: [-138, 56, 1] }, wings: [1.62, 1.56, -12], grip: [0.4, 0.4], jaw: 1 },
  { f: 13, b: { px: 14, pz: 4, pitch: 6, bend: 0, hunch: -8, lfx: 14, lfz: 9, rfx: -6, rfz: 11 }, L: { a: [62, 30, 1] }, R: { a: [-62, 32, 1] }, wings: [1.3, 1.1, 6], grip: [0.8, 0.8], pL: [0.1, -1, -0.4], pR: [0.1, 1, -0.4] },
  // (down on both feet, his whole back over it; the claws have gone through each other's way, before his knees)
  { f: HIT, b: { px: 27, pz: -20, pitch: 30, bend: 20, hunch: 14, faceUp: -10, lfx: 28, rfx: 2, lk: 12, rk: -12 }, L: { a: [-3, -10, 1] }, R: { a: [6, -18, 0.96] }, wings: [0.84, 0.7, 22], grip: [1.1, 1.1], pL: [-0.35, -0.8, -0.45], pR: [-0.35, 0.8, -0.45], jaw: 0.6, tail: 0.7 },
  { f: 16, b: { px: 29, pz: -23, pitch: 33, bend: 22, hunch: 16, faceUp: -10, lfx: 28, rfx: 2, lk: 14, rk: -14 }, L: { a: [-44, -38, 0.98] }, R: { a: [44, -44, 0.94] }, wings: [0.82, 0.7, 23], jaw: 0.5 },
  { f: 19, hold: true, b: { px: 25, pz: -21, pitch: 28, bend: 20, hunch: 16, faceUp: -6, lfx: 26, rfx: 1, lk: 14, rk: -14 }, L: { a: [-82, -46, 0.94] }, R: { a: [84, -50, 0.9] }, wings: [0.86, 0.78, 16], jaw: 0.3 },
  { f: 24, b: { px: 12, pz: -11, pitch: 14, bend: 11, hunch: 9, lfx: 12, lfz: 2, rfx: 0 }, L: { a: [-24, -50, 0.86] }, R: { a: [30, -54, 0.84] }, wings: [0.95, 0.9, 6], pL: HUNG_L, pR: HUNG_R, grip: [1, 1], jaw: 0, tail: 0.3 },
  { ...REST, f: 31, hold: true },
];
const rakeThree = moveOf('Tap, the third: both, down and across each other', THREE, { n: 32, lands: HIT, next: 24, fine: [12, 16] });

/** EACH MADE WALKING, the four ways he may be going as he faces what he fights (0 ahead, 1 to his left, 2 back, 3 to his right: dev/shadow_moves.ts SLASH_WAYS): the same blow over the legs of
 *  the walking slashes there are, whose feet grip the floor. */
let OLD: ShadowMove[] | undefined;
function strides(second: boolean, way: number): (f: number) => Partial<Bones> {
  return (f) => {
    const m = (OLD ??= shadowMoves())[(second ? 17 : 13) + way], q = bonesAt(m.motion.keys, m.rest, f * FR) as unknown as Record<string, number>, out: Record<string, number> = {};
    for (const n of ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk']) out[n] = q[n];
    return out as Partial<Bones>;
  };
}
const walked: Record<string, DemonMoveAnew> = {};
([['tap1', ONE, rakeOne, false], ['tap2', TWO, rakeTwo, true], ['tap3', THREE, rakeThree, false]] as const).forEach(([id, keys, still, second]) => [0, 1, 2, 3].forEach((way) => {
  walked[`${id}_walk${way}`] = moveOf(`${still.name}, ${['ahead', 'to his left', 'backing away', 'to his right'][way]}`, keys, { n: 32, lands: HIT, next: still.next, fine: [12, 16], legs: strides(second, way) });
}));

// ---- HOLD: DAMNING, TORN UP. To its own pictures (DM): the claws bite at 8, the blow is 24.
const DIG = 34;
const quake = (a: number, b: number) => (f: number): number => (f > a && f < b ? Math.sin(f * 2.9) * smooth((f - a) / 4) : 0);
const damning = moveOf('Hold: Damning', [
  { ...REST, f: 0 },
  // (up on his toes, both claws high: and down with all of him)
  { f: 5, b: { px: -6, pz: 7, pitch: -12, bend: -10, hunch: -20, faceUp: 12, lfz: 4, lfp: 24, rfz: 4, rfp: 24 }, L: { a: [70, 56, 0.95] }, R: { a: [-130, 50, 0.95] }, wings: [1.2, 1.5, 2], grip: [0.45, 0.45], pL: [0.6, -0.2, -0.75], pR: [0.6, 0.2, -0.75], jaw: 0.4 },
  { f: DM.dig, hold: true, b: { px: 14, pz: -28, pitch: 22, bend: 12, hunch: 6, faceUp: 0, lfx: 10, rfx: -14, lk: 24, rk: -24 }, L: { w: [66, DIG, 3] }, R: { w: [66, -DIG, 3] }, wings: [0.9, 0.8, 16], grip: [0.7, 0.7], pL: [0.2, 0, -1], pR: [0.2, 0, -1], jaw: 0.1, tail: 0.5 },
  // (he hauls: hips back and up over his heels, his back a bow, his arms ropes; it will not come)
  { f: DM.strain, b: { px: -6, pz: -27, pitch: 16, bend: 18, hunch: 14, faceUp: 0, lfx: 8, rfx: -12, lk: 26, rk: -26 }, L: { w: [58, DIG, 5] }, R: { w: [58, -DIG, 5] }, wings: [1.2, 1.3, -8], jaw: 0.35, tail: 0.2 },
  { f: DM.held, hold: true, b: { px: -22, pz: -28, pitch: 6, bend: 26, hunch: 22, shrug: 0.2, faceUp: 4, lfx: 8, rfx: -10, lk: 30, rk: -30 }, L: { w: [54, DIG, 7] }, R: { w: [54, -DIG, 7] }, wings: [1.42, 1.5, -14], jaw: 0.5 },
  // (it comes: he is thrown up and back by it, both arms flung over and behind him, one foot off the floor)
  { f: DM.rip, hold: true, b: { px: -14, pz: 17, yaw: -14, twist: -18, pitch: -24, bend: -26, hunch: -40, shrug: -0.3, faceUp: 26, faceTurn: 0, lfx: 12, lfz: 22, lfp: -10, rfx: -12, rfz: 11, rfp: 30 }, L: { a: [34, 60, 1] }, R: { a: [-146, 54, 1] }, wings: [1.6, 1.7, 10], grip: [0.4, 0.4], pL: [0.75, -0.5, 0.3], pR: [0.75, 0.5, 0.3], jaw: 1, tail: -0.4 },
  { f: 27, hold: true, b: { px: -18, pz: 14, yaw: -16, twist: -22, pitch: -27, bend: -28, hunch: -42, shrug: -0.3, faceUp: 27, lfx: 12, lfz: 20, lfp: -10, rfx: -12, rfz: 7, rfp: 26 }, L: { a: [40, 66, 1] }, R: { a: [-150, 44, 1] }, wings: [1.58, 1.68, 12], jaw: 1 },
  { f: 35, b: { px: -7, pz: -6, pitch: -4, bend: -6, hunch: -12, faceUp: 8, lfx: 2, lfz: 0 }, L: { a: [84, -14, 0.84] }, R: { a: [-84, -14, 0.84] }, wings: [1.25, 1.12, 2], pL: HUNG_L, pR: HUNG_R, grip: [0.8, 0.8], jaw: 0.3, tail: 0.1 },
  { ...REST, f: 45, hold: true }, { ...REST, f: 47, hold: true },
], { n: 48, lands: DM.rip, fine: [DM.held, 25], tremble: quake(DM.dig + 2, DM.held), fire: (f) => (f >= DM.dig && f <= DM.held ? 0.6 + (f - DM.dig) * 0.1 : 0), paws: (f) => f >= DM.dig - 0.5 && f <= DM.held });

// ---- THE ROLL: nine pictures of way (0.30 s), four to come up. He goes flat: claws, back and tail one long low line, the wings shut on it.
const roll = moveOf('Swipe: the roll', [
  { f: 0, b: { px: 10, pz: -18, pitch: 16, bend: 8, hunch: 2, faceUp: 0, lfx: -2, rfx: -16 }, L: { w: [82, 22, 24] }, R: { w: [80, -22, 16] }, wings: [0.55, 0.4, 16], grip: [0.7, 0.7], pL: [0.2, 0, -1], pR: [0.2, 0, -1], tail: 0 },
  // (off his hind legs, laid out long and flat, over on one shoulder)
  { f: 2.5, b: { px: 14, pz: -31, pitch: 22, bend: 12, hunch: 2, faceUp: 0, lfx: -34, lfz: 6, lfp: 62, rfx: -42, rfz: 9, rfp: 66, roll: 16 }, L: { w: [100, 20, 14] }, R: { w: [94, -16, 7] }, wings: [0.3, 0.12, 26] },
  // (his claws are down and he comes over them, his back a hoop, his hind legs through between his arms)
  { f: 5, b: { px: 4, pz: -17, pitch: 18, bend: 26, hunch: 8, faceUp: -10, lfx: 16, lfz: 10, lfp: 24, rfx: 8, rfz: 14, rfp: 30, lk: 22, rk: -22, roll: 6 }, L: { w: [38, 24, 7] }, R: { w: [30, -24, 7] }, wings: [0.3, 0.14, 24], tail: -0.6 },
  { f: 6.5, b: { px: 6, pz: -25, pitch: 12, bend: 24, hunch: 6, faceUp: -4, lfx: 34, lfz: 1, rfx: 26, rfz: 3, lk: 28, rk: -28, roll: -10 }, L: { w: [30, 28, 7] }, R: { w: [22, -30, 7] }, wings: [0.34, 0.2, 20] },
  // (and out long again, skidding on all fours)
  { f: 9, b: { px: 14, pz: -30, pitch: 18, bend: 12, hunch: 2, faceUp: 2, lfx: 0, rfx: -26, lk: 24, rk: -24 }, L: { w: [82, 28, 7] }, R: { w: [66, -32, 7] }, wings: [0.6, 0.5, 18], tail: 0.5 },
  { f: 12, b: { px: 2, pz: -5, pitch: 5, bend: 4, hunch: 2 }, L: HANG_L, R: HANG_R, pL: HUNG_L, pR: HUNG_R, grip: [1, 1], wings: [0.95, 0.95, 3], tail: 0.25 },
], { n: 13, paws: (f) => f <= 10.5 });

// ---- HELLGATE. He stands where he stands; the floor lets him in, a step deeper every 24 pictures. His eyes never leave the place he will come up at.
const KNEE = 24, CHEST = 60, EYES = 80, UNDER = 158;
const SINK: Record<'knee' | 'chest' | 'eyes', Omit<K, 'f'>> = {
  knee: { s: KNEE, b: { px: 2, pz: -4, pitch: 12, bend: 12, hunch: 10, faceUp: -2, lk: 10, rk: -10, lfx: 6, rfx: -6 }, L: { a: [52, -38, 0.9] }, R: { a: [-52, -38, 0.9] }, wings: [1.15, 1.4, 6], grip: [0.6, 0.6], pL: [0.4, -0.2, -0.9], pR: [0.4, 0.2, -0.9], jaw: 0 },
  // (his claws laid flat on the floor to either side, his weight on them)
  chest: { s: CHEST, b: { px: 0, pz: 0, pitch: 12, bend: 12, hunch: 12, faceUp: 0 }, L: { w: [42, 46, CHEST + 5] }, R: { w: [42, -46, CHEST + 5] }, wings: [1.3, 1.25, 6], grip: [0.6, 0.6], pL: [0.2, 0, -1], pR: [0.2, 0, -1], jaw: 0.1 },
  // (only his eyes and his horns, and the talons hooked over the edge)
  eyes: { s: EYES, b: { px: 0, pz: -1, pitch: 12, bend: 12, hunch: 12, faceUp: 4 }, L: { w: [52, 34, EYES + 4] }, R: { w: [52, -34, EYES + 4] }, wings: [0.8, 0.5, 4], grip: [0.7, 0.7], jaw: 0 },
};
const breathed = (k: Omit<K, 'f'>, up: number): Omit<K, 'f'> => ({ ...k, s: (k.s ?? 0) - up });
const LEAVES = 9;
/** (his claws are flat on the floor once they are down on it) */
const bigIn = moveOf('Hellgate: he begins; to the knee', [
  { ...REST, f: 0 },
  // (a stamp: one claw flung out at the place, the wings up; and the floor is gone from under him)
  { f: 7, b: { px: 6, pz: 5, pitch: -6, bend: -6, hunch: -16, twist: -24, yaw: -8, faceUp: 6, lfx: 4, lfz: 8 }, L: { a: [-2, 14, 1] }, R: { a: [-104, 16, 0.86] }, wings: [1.3, 1.4, 4], grip: [0.45, 0.6], pL: [0.4, -0.1, -0.9], pR: [0.4, 0.5, -0.7], jaw: 0.5 },
  { f: 10, hold: true, b: { px: 8, pz: 4, pitch: -4, bend: -4, hunch: -14, twist: -28, yaw: -9, faceUp: 4 }, L: { a: [0, 10, 1] }, R: { a: [-108, 14, 0.86] }, jaw: 0.6 },
  { f: 15, s: 10, b: { px: 5, pz: -5, pitch: 8, bend: 8, twist: -10, hunch: 2, roll: 6, lk: 10, rk: -10 }, L: { a: [40, -8, 0.9] }, R: { a: [-80, 2, 0.86] }, jaw: 0.2 },
  { ...SINK.knee, f: 23, hold: true },
], { n: 24 });
const big1 = moveOf('Hellgate, the first step: to the knee, and down to the chest', [
  { ...SINK.knee, f: 0, hold: true },
  { ...breathed(SINK.knee, 2), f: 6 },
  { ...SINK.knee, f: 13, s: KNEE + 8, L: { a: [46, -28, 0.9] }, R: { a: [-46, -28, 0.9] } },
  { ...SINK.chest, f: 21 }, { ...SINK.chest, f: 24, hold: true },
], { n: 24, paws: (f) => f >= 19 });
const big2 = moveOf('Hellgate, the second step: to the chest, and down to the eyes', [
  { ...SINK.chest, f: 0, hold: true },
  { ...breathed(SINK.chest, 2), f: 6, L: { w: [42, 46, CHEST + 5] }, jaw: 0.35 },
  { ...SINK.chest, f: 13, s: CHEST + 8, L: { w: [46, 41, CHEST + 13] }, R: { w: [46, -41, CHEST + 13] } },
  { ...SINK.eyes, f: 21 }, { ...SINK.eyes, f: 24, hold: true },
], { n: 24, paws: () => true });
const big3 = moveOf('Hellgate, the third step: only his eyes', [
  { ...SINK.eyes, f: 0, hold: true },
  { ...breathed(SINK.eyes, 2.5), f: 6 },
  { ...breathed(SINK.eyes, -1), f: 11 },
  { ...SINK.eyes, f: 16, hold: true },
], { n: 16, loops: true, paws: () => true });
/** Let go: gone by picture 4; the gate goes off at 8 (half of `go`); then horns, then both arms on the rim, then all of him to the waist. */
const RISE = { horns: 9, rim: 11, out: 15 };
const bigGo = moveOf('Hellgate: gone, and there he rises', [
  { ...SINK.eyes, f: 0 },
  { ...SINK.eyes, f: 3, s: 118 },
  { ...SINK.eyes, f: 4, s: UNDER, hold: true },
  { f: 7.4, s: UNDER, hold: true, b: { pitch: -4, bend: -4, faceUp: 12 }, L: { w: [30, 44, UNDER + 5] }, R: { w: [30, -44, UNDER + 5] }, wings: [0.3, 0.3, 10], jaw: 0, grip: [0.6, 0.6] },
  { f: RISE.horns, s: 76, b: { pitch: -2, bend: -2, faceUp: 8 }, L: { w: [30, 46, 76 + 6] }, R: { w: [30, -46, 76 + 6] }, wings: [0.8, 1.2, 14], jaw: 0.4 },
  { f: RISE.rim, s: 52, b: { pitch: 0, bend: 0, hunch: 6, shrug: 0.2, faceUp: 6 }, L: { w: [34, 52, 52 + 5] }, R: { w: [34, -52, 52 + 5] }, wings: [1.4, 1.7, 14], jaw: 0.9, pL: [0.2, 0, -1], pR: [0.2, 0, -1] },
  { f: RISE.out, hold: true, s: 47, b: { yaw: -10, twist: -14, pitch: -14, bend: -14, hunch: -30, faceUp: 20 }, L: { a: [38, 50, 1] }, R: { a: [-134, 44, 1] }, wings: [1.6, 1.85, 12], jaw: 1, grip: [0.4, 0.4], pL: [0.8, -0.4, 0.2], pR: [0.8, 0.4, 0.2], tail: 0 },
], { n: 16, lands: 8, paws: (f) => f < 13 });
/** LET GO EARLY: three pictures from where he stands in the floor, in place of the first three of `big_go`, whose picture 3 (only the horns' tips) comes after them. */
const drop = (from: 'knee' | 'chest'): DemonMoveAnew => moveOf(`Hellgate, let go at the ${from}: he drops`, [
  { ...SINK[from], f: 0, s: (SINK[from].s ?? 0) + (from === 'knee' ? 14 : 10), hold: true, ...(from === 'knee' ? { L: { w: [44, 50, KNEE + 34] }, R: { w: [44, -50, KNEE + 34] } } : { L: { w: [42, 46, CHEST + 15] }, R: { w: [42, -46, CHEST + 15] } }), wings: [1.2, 1.7, 0], jaw: 0.3 },
  { ...SINK.eyes, f: 2, s: 100, hold: true, L: { w: [46, 36, 104] }, R: { w: [46, -36, 104] }, wings: [0.7, 1.2, 4] },
], { n: 3, paws: from === 'chest' ? () => true : (f) => f > 0.4 });
const bigEnd = moveOf('Hellgate: he climbs out of it', [
  { f: 0, hold: true, s: 47, b: { yaw: -10, twist: -14, pitch: -14, bend: -14, hunch: -30, faceUp: 20 }, L: { a: [38, 50, 1] }, R: { a: [-134, 44, 1] }, wings: [1.6, 1.85, 12], jaw: 1, grip: [0.4, 0.4], pL: [0.8, -0.4, 0.2], pR: [0.8, 0.4, 0.2], tail: 0 },
  { f: 6, hold: true, s: 43, b: { yaw: -11, twist: -17, pitch: -16, bend: -16, hunch: -33, faceUp: 22 }, L: { a: [42, 56, 1] }, R: { a: [-140, 40, 1] }, wings: [1.6, 1.8, 13], jaw: 1 },
  // (one foot up on the rim, and all of him after it)
  { f: 14, s: 20, b: { px: 6, pz: -4, pitch: 14, bend: 10, hunch: 6, lfx: 14, lfz: 18, lk: 20 }, L: { a: [70, -24, 0.86] }, R: { a: [-70, -24, 0.86] }, wings: [1.2, 1.3, 10], jaw: 0.3, pL: HUNG_L, pR: HUNG_R, grip: [0.9, 0.9] },
  { f: 21, s: 0, b: { px: 4, pz: -6, pitch: 8, bend: 4 }, L: HANG_L, R: HANG_R, wings: [1.05, 1, 3], jaw: 0, grip: [1, 1], tail: 0.4 },
  { ...REST, f: 27, hold: true },
], { n: 28 });

// ---- STRUCK. 13 pictures. From in front it goes through his chest and out at his back, the head last; from behind it throws his chest out ahead of him.
const struckF = moveOf('Struck from in front', [
  { f: 0, b: { px: -8, pitch: -8, bend: -10, hunch: 4, faceUp: -10 }, L: { a: [40, -30, 0.86] }, R: { a: [-36, -30, 0.86] }, wings: [1.1, 1.05, -6], grip: [0.6, 0.6] },
  { f: 2, hold: true, b: { px: -20, pz: -6, yaw: -10, twist: -26, pitch: -20, bend: -14, hunch: -14, faceUp: 16, faceTurn: 14, faceTilt: 10, rfx: -20, lfz: 5 }, L: { a: [28, -10, 0.92] }, R: { a: [-64, -6, 0.86] }, wings: [1.3, 1.2, -12], grip: [0.5, 0.5], jaw: 0.6, tail: -0.5 },
  { f: 6, b: { px: -14, pz: -12, yaw: -4, twist: -12, pitch: 4, bend: 8, hunch: 8, faceUp: -10, rfx: -20 }, L: { a: [44, -40, 0.8] }, R: { a: [-48, -38, 0.8] }, wings: [1, 0.95, 4], jaw: 0.3 },
  // (the shoulder comes forward again, angry)
  { f: 9, b: { px: 4, pz: -6, twist: 12, pitch: 9, bend: 6, faceUp: 0, rfx: -8 }, L: HANG_L, R: HANG_R, wings: [1.05, 1.05, 2], jaw: 0.45, grip: [1.2, 1.2] },
  { ...REST, f: 12, hold: true },
], { n: 13 });
const struckB = moveOf('Struck from behind', [
  { f: 0, b: { px: 8, pitch: 4, bend: -12, hunch: -14, faceUp: 10 }, L: { a: [100, -30, 0.86] }, R: { a: [-100, -30, 0.86] }, wings: [1.2, 1.1, 8], grip: [0.5, 0.5] },
  { f: 2, hold: true, b: { px: 22, pz: -8, pitch: 16, bend: -22, hunch: -26, faceUp: 26, faceTilt: -8, lfx: 20, rfz: 5, rfp: 20 }, L: { a: [128, -12, 0.9] }, R: { a: [-122, -6, 0.9] }, wings: [1.35, 1.1, 18], grip: [0.45, 0.45], jaw: 0.7, tail: 0.5 },
  { f: 6, b: { px: 20, pz: -15, pitch: 24, bend: 18, hunch: 12, faceUp: -14, lfx: 20 }, L: { a: [24, -42, 0.92] }, R: { a: [-30, -44, 0.92] }, wings: [0.95, 0.85, 8], jaw: 0.2 },
  { f: 9, b: { px: 8, pz: -6, pitch: 6, bend: 5, twist: -16, yaw: -5, faceTurn: -12, lfx: 8 }, L: HANG_L, R: HANG_R, wings: [1.05, 1, 2], jaw: 0.4, grip: [1.2, 1.2] },
  { ...REST, f: 12, hold: true },
], { n: 13 });

// ---- HIS FALL: THE FLOOR TAKES HIM BACK. Fifteen pictures a second. He is hit, turns half round, and finds that he stands in it; he fights it, both claws tearing at the
// floor; it has him to the chest; one arm goes up out of it as far as it will go, the claw shuts on nothing, and that goes under last.
const fall = moveOf('His fall: the floor takes him back', [
  { f: 0, b: { px: -6, pitch: -10, bend: -8, faceUp: 8 }, L: { a: [50, -20, 0.86] }, R: { a: [-50, -20, 0.86] }, wings: [1.2, 1.1, -8], jaw: 0.5, grip: [0.6, 0.6] },
  { f: 3, b: { px: -16, pz: -4, yaw: -20, twist: -30, pitch: -18, bend: -12, hunch: -14, faceUp: 14, faceTurn: 16 }, L: { a: [30, 12, 0.92] }, R: { a: [-96, 6, 0.9] }, wings: [1.4, 1.3, -12], jaw: 0.8, tail: -0.5 },
  { f: 8, s: 14, b: { px: -4, pz: -10, yaw: -8, twist: -10, pitch: 18, bend: 18, hunch: 14, faceUp: -30 }, L: { a: [56, -24, 0.84] }, R: { a: [-60, -20, 0.84] }, wings: [1.15, 1.2, 0], jaw: 0.1, tail: 0.2, glow: 0.9 },
  // (up, with everything: wings beating, one knee nearly out)
  { f: 13, s: 26, b: { px: 2, pz: 5, pitch: -14, bend: -12, hunch: -24, faceUp: 22, roll: 6 }, L: { a: [70, 48, 0.98] }, R: { a: [-80, 20, 0.92] }, wings: [1.7, 1.6, -4], jaw: 1, grip: [0.45, 0.45], pL: [0.6, -0.3, -0.5], pR: [0.6, 0.3, -0.5] },
  { f: 18, s: 50, b: { px: 14, pitch: 20, bend: 14, hunch: 6, faceUp: 8 }, L: { w: [80, 52, 55] }, R: { w: [66, -56, 55] }, wings: [1.3, 0.8, 12], jaw: 0.5, grip: [0.8, 0.8], pL: [0.2, 0, -1], pR: [0.2, 0, -1], glow: 0.85 },
  // (dragged back over the floor, his claws ploughing it)
  { f: 25, s: 68, b: { px: 2, pitch: 12, bend: 8, hunch: 4, faceUp: 14 }, L: { w: [60, 48, 73] }, R: { w: [46, -54, 73] }, wings: [1.1, 0.7, 10], jaw: 0.6, glow: 0.7 },
  { f: 31, s: 84, b: { px: 0, pitch: 8, bend: 4, hunch: 0, faceUp: 14, roll: -8 }, L: { a: [30, 82, 0.96] }, R: { w: [42, -50, 90] }, wings: [0.7, 0.4, 8], jaw: 0.4, grip: [0.4, 0.9], pL: [0.9, 0, 0.1], glow: 0.55 },
  { f: 37, s: 100, hold: true, b: { px: 0, roll: -12, faceUp: 10 }, L: { a: [10, 87, 1] }, R: { a: [-60, -40, 0.8] }, wings: [0.5, 0.3, 8], jaw: 0.1, grip: [0.35, 1], pL: [0.95, 0, 0.1], glow: 0.35 },
  { f: 41, s: 104, b: { roll: -12 }, L: { a: [10, 88, 1] }, grip: [1.5, 1], jaw: 0, glow: 0.25 },
  { f: 45, s: 122, b: { roll: -12 }, L: { a: [0, 89, 1] }, grip: [1.6, 1], glow: 0.15 },
  { f: 50, s: 190, hold: true, b: { roll: -12 }, L: { a: [0, 89, 1] } },
], { n: 52, fps: 20, digs: true });

export const DEMON_MOVES_ANEW: Record<string, DemonMoveAnew> = { tap1: rakeOne, tap2: rakeTwo, tap3: rakeThree, hold: damning, roll, big_in: bigIn, big_1: big1, big_2: big2, big_3: big3, big_go: bigGo, big_end: bigEnd, big_drop_1: drop('knee'), big_drop_2: drop('chest'), struck_f: struckF, struck_b: struckB, fall, ...walked };

/** WHICH PICTURES ARE PAINTED (the limit on what he may weigh): each picture round a blow, every second or third where he is slow. Picture `i` is shown as this one. */
const KEPT: Record<string, readonly number[]> = {
  tap: [0, 3, 6, 9, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 27, 30], walk: [0, 3, 6, 9, 12, 13, 14, 16, 19, 22, 26, 30], hold: [0, 2, 4, 5, 6, 7, 8, 11, 14, 17, 20, 22, 23, 24, 25, 27, 30, 33, 36, 40, 44],
  big_in: [0, 3, 5, 7, 11, 13, 15, 18, 21], big_1: [0, 4, 8, 12, 15, 17, 19, 21], big_2: [0, 4, 8, 12, 15, 17, 19, 21], big_3: [0, 4, 8, 12], big_go: [0, 1, 2, 3, 5, 8, 9, 10, 11, 12, 13, 14, 15], big_end: [0, 3, 6, 9, 11, 13, 16, 19, 22, 25], struck: [0, 1, 2, 4, 6, 8, 10],
  fall: [0, 1, 2, 3, 5, 7, 9, 11, 13, 15, 17, 19, 22, 25, 28, 30, 32, 35, 38, 40, 42, 44, 46, 48],
};
export function shownAs(list: string, i: number): number {
  if (list === 'roll' || list.startsWith('big_drop')) return i;
  const of = KEPT[list.includes('walk') ? 'walk' : list.startsWith('tap') ? 'tap' : list.startsWith('struck') ? 'struck' : list];
  return of.reduce((a, k) => (k <= i ? k : a), 0);
}
/** HIM AT PICTURE `f` of a move (half pictures too), turned `turn`: as art/demon_anew.ts paints him, on his whole canvas; what is under the floor gone, and he as far down it. */
export function drawDemonMove(m: DemonMoveAnew, f: number, turn: number): Drawn {
  const t = f / m.fps, s = m.sunk(t), { w, h, ax } = RIG_CANVAS;
  // (his arm flung out reaches further over his canvas than anything he did before: his foot's point at 220, 276 of 440 by 400)
  let d: Drawn;
  Object.assign(RIG_CANVAS, { w: w + 80, h: h + 40, ax: ax + 40 });
  try { d = drawShadowAt('front', m, m.loops ? t : Math.min(t, m.long), turn); } finally { Object.assign(RIG_CANVAS, { w, h, ax }); }
  return s > 0.01 ? sinkDrawn(d, s, turn) : d;
}
/** The floor at `s` over the one he stands on: every dot of him under it goes, and the picture is let down by as much. The eye looks down at half a right angle's two thirds: 30 degrees. */
export function sinkDrawn(d: Drawn, s: number, turn = 0): Drawn {
  const { w, h } = d.px, P = d.px.d, gone = new Uint8Array(w * h), [ox, oy] = d.st.at([0, 0, 0]), CA = Math.cos((turn - 45) * D), SA = Math.sin((turn - 45) * D), COS = Math.sqrt(3) / 2;
  const solid = (k: number): boolean => k >= 0 && k < w * h && Number.isFinite(d.z[k]) && d.z[k] > -1e8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (!solid(k)) continue;
    const X = (x - ox) / SEEN, Y = (y - oy) / SEEN, up = 0.5 * d.z[k] - COS * Y;
    gone[k] = up < s ? 1 : 0;
    // (his tail goes under by its root: its end, which curls up behind him, does not stand there alone)
    if (s > 44 && up < 86) { const deep = COS * d.z[k] + 0.5 * Y, a = X * CA - deep * SA, b = -X * SA - deep * CA; if ((a < -14 && Math.abs(b) < 19) || (a < -26 && Math.abs(b) < 34)) gone[k] = 1; }
  }
  // (no crumb of him left standing by itself)
  const mark = new Int32Array(w * h), todo: number[] = [];
  let nth = 0;
  for (let k0 = 0; k0 < w * h; k0++) {
    if (!solid(k0) || gone[k0] || mark[k0]) continue;
    const own: number[] = [k0];
    mark[k0] = ++nth; todo.push(k0);
    while (todo.length) { const k = todo.pop() as number; for (const j of [k - 1, k + 1, k - w, k + w, k - w - 1, k - w + 1, k + w - 1, k + w + 1]) if (solid(j) && !gone[j] && !mark[j]) { mark[j] = nth; todo.push(j); own.push(j); } }
    let back = 0;
    for (const k of own) { const X = ((k % w) - ox) / SEEN, Y = (Math.floor(k / w) - oy) / SEEN; back += X * CA - (COS * d.z[k] + 0.5 * Y) * SA; }
    if (own.length < 26 || (s > 20 && own.length < 900 && back / own.length < -6)) for (const k of own) gone[k] = 1;
  }
  // (what is only his edge stays with the dots it is the edge of)
  const down = Math.round(s * COS * SEEN), n = d.px.d.slice().fill(0), z = d.z.slice().fill(-Infinity), stuff = d.stuff.slice().fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x;
    if (!P[k * 4 + 3]) continue;
    const stays = solid(k) ? !gone[k] : [k - 1, k + 1, k - w, k + w].some((j) => solid(j) && !gone[j]);
    if (!stays || y + down >= h) continue;
    const j = k + down * w;
    n.set(P.subarray(k * 4, k * 4 + 4), j * 4); z[j] = d.z[k]; stuff[j] = d.stuff[k];
  }
  d.px.d.set(n);
  return { ...d, z, stuff };
}
