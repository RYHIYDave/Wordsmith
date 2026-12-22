// THE CHAINED ONE'S ENTRANCE: HE PULLS THE PILLARS DOWN (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). Nothing of the game imports
// this file: his entrance's pictures are painted from it alone (tools/bake_chained_entrance.ts), and his fight's Mob
// (art/chained_look.ts) is as it was.
//
// THE SCENE, in his hall: HUNG by the wrists before two pillars, his arms dragged up to their rings (`idle`: he waits so, one slow breath
// round and round). The gate falls: his cage flares and his head comes up; his feet are dragged under him; THE HAUL, down, as tall as he can
// be: his left fist dragged to its shoulder, his right, then both to his chest, and both pillars bent in over him; they go, and he is flung one long stride forward out of it as they come
// down BEHIND him; he throws both fists up and wide, roaring, his chains flying over him; he draws himself up through the dust, says his line dead still, and comes into his fight's own stand (`scene`, `settle`).
// NOTHING OF IT TOUCHES THE HERO. The pillars are pictures of their own (art/chained_pillars.ts).
//
// HIS CHAINS ARE HIS FIGHT'S, link for link and worked out as his fight's are (art/boss_chains.ts): each wrist's runs up through a ring and
// hangs its end back down from it (the right one's end his hook); the ring lets go and he has the chain he fights with. The ball drags after him.
//
// ONE FRAME FOR ALL OF IT: x toward where he hangs facing, y to his left, z up. His fight's facing is SCENE_TURN degrees round from it, to
// the side away from the eye (`awayOf`), so what is said of one side of him is said by `g`. The last frame of `settle` IS his stand's first.

import { CO_KIT, footOn, footwork, leaning, plantOf } from './bosses3';
import type { CoRope, FootMove, Plant } from './bosses3';
import { Chain, SIM_KEEP, SIM_STEP, closeLoop, stepChain } from './boss_chains';
import type { ChainHold, ChainSpec } from './boss_chains';
import { GAUNT, LOOK_K, chainedLookMob, collarOf, cuffOf, lookSolids } from './chained_look';
import { SCENE_TURN, awayOf, ringOf, sceneStage } from './chained_pillars';
import type { Lean, SceneView } from './chained_pillars';
import { along1 } from './headsman2_scene';
import { farSide, sphere } from './new_mobs3';
import type { Bit, Mob, MobMove, Moment, Ropes } from './new_mobs3';
import { FLAME } from './mkit';
import { add, cross, dot, elbowFor, len, mul, norm, solve, sub } from './skeleton';
import type { Bones, Build, Key3, Posed, Skeleton, V3 } from './skeleton';

type P = Partial<Bones>;
const BASE = chainedLookMob(0);
const B: Build = BASE.build;
const REST: Bones = BASE.stand.rest as Bones;
const K = LOOK_K;
const FR = 1 / 30;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (u: number): number => { const k = clamp01(u); return k * k * (3 - 2 * k); };

// ---------------------------------------------------------------------------------------------
// ITS TIMES (seconds from when his cage lights)

export const WAIT_LONG = 1.6;
/** His head up to you; held on you; his feet under him; the haul; they go; the crash; he draws himself up; his line. */
export const LOOK_UP = 0.35;
export const FEET = 0.65;
export const HAUL_AT = 0.9;
export const GO = 1.9;
export const CRASH_AT = GO + 0.44;
/** His stride done, his place goes on to where he stands: his pictures are hung from there, from this frame on. */
export const STRODE = 64 / 30;
export const RISE = 2.78;
export const RISEN = 3.3;
/** THE GREAT POSE, held between these: both fists flung up and wide, his head back, as the dust climbs behind him. */
export const ROAR = 2.31;
export const ROAR_END = 2.78;
/** (`scene`'s last frame: he stands so while he speaks) */
export const SCENE_LONG = 3.4;
export const SETTLE_LONG = 0.6;
/** His line's length, voiced ("Mmmph... FREE...": godot/assets/voices/real/chained_m1_1.ogg). */
export const VOICE = 2.28;

/**
 * THE HAUL: HE HAULS DOWN, and stays as tall as he can be. Three heaves: his left fist dragged down to its shoulder, that shoulder dropping;
 * the right the same, his whole trunk swinging over with it; then a short sink of his knees to take the weight, and both. At each the chain
 * runs out through its ring, link by link; at the third they catch, and what gives then is the stone.
 */
export const JERKS = [0.98, 1.22, 1.53] as const;
export const CAUGHT = 1.72;
/** How long a heave is, from its start to his fist at its shoulder. */
const HEAVE = 0.13;
/** How far he is into it, 0 to 1. */
export const strain = (t: number): number => along1([JERKS[0], JERKS[0] + HEAVE, JERKS[1], JERKS[1] + HEAVE, JERKS[2], CAUGHT, GO], [0, 0.25, 0.25, 0.5, 0.5, 0.85, 1], t);
const shake = (t: number): number => (t < HAUL_AT || t > GO ? 0 : Math.sin(t * 95) * (0.3 + 0.9 * strain(t)));
/** How each pillar stands at `t`: a start over toward him at its own heave, cracked and shedding; both bent in over him, split from the foot up, as the stone goes. */
export const leanAt = (side: 'L' | 'R', t: number): Lean => {
  const j = side === 'L' ? JERKS[0] : JERKS[1];
  const h = along1([j + 0.02, j + HEAVE, j + HEAVE + 0.07], [0, 1.2, 1], t);
  const b = along1([JERKS[2] + 0.03, CAUGHT, CAUGHT + 0.05, GO], [0, 0.6, 0.56, 1], t);
  const q = shake(t) * 0.3 * Math.min(1, h);
  return { fwd: 4.5 * h + 3 * b + q, inw: 3.4 * h + 2 * b + q * 0.6, crack: clamp01(0.42 * h + 0.6 * b), bend: 11 * b - q, slip: 5 * h, t: h > 0 ? t : 0 };
};
export const STANDING: Lean = leanAt('L', 0);
export const hauled = (side: 'L' | 'R'): Lean => leanAt(side, GO);

// ---------------------------------------------------------------------------------------------
// HOW HE STANDS AT EACH MOMENT

const WRIST: ChainSpec = big(CO_KIT.spec.L);
export const WRIST_LONG = WRIST.long;
/** From his hand to the ring, his arm and his chain one line. */
const HUNG_LINK = 10;
const toRing = (): number => (WRIST.long / WRIST.n) * HUNG_LINK - 3.6 * K - 0.25;
function big(s: ChainSpec): ChainSpec {
  return { ...s, long: s.long * K, r: s.r * K, endR: s.endR * K, ...(s.endPad !== undefined ? { endPad: s.endPad * K } : {}) };
}

type Body = readonly [px: number, pz: number, lean: number, more: number, hunch: number, shrug: number, up: number, tilt: number];
/** His body, key by key: hips forward, hips up or down, how far he leans and his chest more, his upper back, his shoulders, his face up or down, his head laid over. */
const BODY: ReadonlyArray<readonly [number, Body]> = [
  [0, [-1, -31, 5, 10, 16, 0.95, -34, 12]],
  [0.1, [-1, -31, 5, 10, 16, 0.95, -34, 12]],
  [LOOK_UP, [-1, -31, 5, 7, 9, 0.95, 6, 0]],
  [FEET, [-1, -31.5, 5, 7, 9, 0.95, 6, 0]],
  [HAUL_AT, [-10, -5, 0, 2, 0, 0.6, 4, 0]],
  // THE HAUL: tall, his chest out and his cage up; `SWING` lays his trunk over to the side that pulls
  [JERKS[0], [-11, -3, 0, 0, 0, 0.5, 6, 0]],
  [JERKS[0] + HEAVE, [-12, -7, -2, -5, 0, 0, 10, 0]],
  [JERKS[1], [-12, -5, -2, -5, 0, 0, 8, 0]],
  [JERKS[1] + HEAVE, [-12, -7, -2, -5, 0, 0, 10, 0]],
  [JERKS[2] - 0.13, [-12, -6, -2, -5, 0, 0, 8, 0]],
  [JERKS[2] - 0.02, [-13, -17, 4, 0, 0, 0.2, 2, 0]],
  [CAUGHT, [-6, -4, -5, -8, 0, 0, 14, 0]],
  [GO, [-2, 1, -7, -13, 0, 0, 24, 0]],
  [GO + 0.12, [62, -14, 20, 0, 0, 0.1, 8, 0]],
  [GO + 0.26, [110, -17, 12, 2, 0, 0, 6, 0]],
  // (THE GREAT POSE: chest out, head back, held, a breath's movement in it)
  [ROAR, [117, -13, -2, -12, 0, 0.1, 26, 0]],
  [ROAR_END, [118, -11, -4, -14, 0, 0.1, 29, 0]],
  [RISEN, [118, -3, 0, -4, 0, 0, 0, 0]],
];
const bodyAt = (t: number, i: number): number => {
  const ts = BODY.map((k) => k[0]);
  return along1(ts, BODY.map((k) => k[1][i]), t) + (i === 1 ? shake(t) * 0.35 : i === 6 ? shake(t) : 0);
};
/** His trunk laid over (degrees, to his left), his hips with it, his shoulders round: to the left, to the right, straight for both. */
const SWING: ReadonlyArray<readonly [number, readonly [over: number, hips: number, round: number]]> = [
  [HAUL_AT, [0, 0, 0]], [JERKS[0], [-6, -2, -4]], [JERKS[0] + HEAVE, [17, 6, 12]], [JERKS[1] - 0.02, [15, 5, 10]], [JERKS[1] + HEAVE, [-19, -7, -13]], [JERKS[2] - 0.13, [-16, -6, -11]], [JERKS[2], [0, 0, 0]],
];
const swing = (t: number, i: number): number => along1(SWING.map((k) => k[0]), SWING.map((k) => k[1][i]), t);
/** Where each fist is dragged to (forward, out, up), and when: to its shoulder in its own heave, to his chest in the third. */
const DRAG = (side: 'L' | 'R'): readonly [readonly number[], readonly V3[]] => {
  const j = side === 'L' ? JERKS[0] : JERKS[1];
  return [[j, j + HEAVE, JERKS[2], CAUGHT, GO], [[-20, 36, 152], [-6, 38, 120], [-7, 36, 122], [4, 27, 118], [12, 24, 117]]];
};

/** Where his hands go once the rings have let go: over his head, flung forward and down, then to his sides as he rises (forward, out, up). */
const HANDS: ReadonlyArray<readonly [number, V3]> = [
  // (never below his shoulders till the great pose is done: up and forward over his head, and there they stop)
  [GO + 0.12, [80, 42, 180]],
  [GO + 0.26, [134, 62, 174]],
  [ROAR, [106, 70, 176]],
  [ROAR_END, [103, 69, 178]],
  [ROAR_END + 0.22, [112, 90, 104]],
  [RISEN - 0.04, [136, 54, 64]],
  [RISEN, [136, 52, 62]],
];
/** The breath as he waits: 0 at its foot. */
const breath = (t: number): number => 0.5 - 0.5 * Math.cos((t / WAIT_LONG) * Math.PI * 2);

/** Everything of the scene as one of his halls sees it. */
export function sceneOf(view: SceneView): { mob: Mob; ropesAt: (move: string, t: number) => Ropes; shift: { fwd: number; left: number }; dots: readonly [number, number] } {
  const g = awayOf(view);
  const turn = g * SCENE_TURN;
  const rot = (q: V3, deg = turn): V3 => {
    const c = Math.cos((deg * Math.PI) / 180);
    const n = Math.sin((deg * Math.PI) / 180);
    return [q[0] * c - q[1] * n, q[0] * n + q[1] * c, q[2]];
  };
  // WHERE HIS FIGHT TAKES HIM UP: as near 118 before where he hung as puts him a whole number of picture dots from there, so that his stand's pictures are these
  const st = sceneStage(view, { w: 4, h: 4, ax: 0, ay: 0 });
  const w0 = st.at([118, 0, 0]);
  const [ax, ay] = [st.at([1, 0, 0]), st.at([0, 1, 0])];
  const det = ax[0] * ay[1] - ax[1] * ay[0];
  // (a move is baked at two dots to the game's one)
  const want = [Math.round(w0[0] / 2) * 2, Math.round(w0[1] / 2) * 2];
  const T: V3 = [(want[0] * ay[1] - want[1] * ay[0]) / det, (ax[0] * want[1] - ax[1] * want[0]) / det, 0];

  /** (and in the great pose, turned to the eye: both his arms and his chest seen broad) */
  const BROAD = -g * (30 - SCENE_TURN);

  // --- his feet ---
  const at = (x: number, y: number, tn: number, pitch = 0): Plant => ({ at: [x, y], turn: tn, pitch, on: 'toe' });
  const standPlant = (side: 'L' | 'R'): Plant => {
    const p = plantOf(B, side, {}, REST);
    const q = rot([p.at[0], p.at[1], 0]);
    return { ...p, at: [q[0] + T[0], q[1] + T[1]], turn: p.turn + turn };
  };
  // (the foot he strides with is the one toward the eye, `N`; the other, `A`, is before him in the haul)
  const A: 'L' | 'R' = g > 0 ? 'L' : 'R';
  const free = (side: 'L' | 'R'): Plant => {
    const s = side === 'L' ? 1 : -1;
    const q = rot([side === A ? 14 : 2, s * 24, 0]);
    return { at: [118 + q[0], q[1]], turn: turn + s * 20, on: 'toe' };
  };
  const s0 = (side: 'L' | 'R'): number => (side === 'L' ? 1 : -1);
  const track = (side: 'L' | 'R'): { start: Plant; moves: FootMove[] } => {
    const s = s0(side);
    return side === A
      ? { start: at(-18, s * 11, s * 10, 58), moves: [{ t0: FEET, t1: HAUL_AT - 0.03, to: at(-2, s * 25, s * 26), lift: 6 }, { t0: JERKS[2], t1: GO - 0.02, to: at(-2, s * 25, s * 26, 34) }, { t0: GO + 0.02, t1: GO + 0.1, to: at(-2, s * 25, s * 26, 58) }, { t0: GO + 0.1, t1: GO + 0.36, to: at(84, s * 27, s * 20, 10), lift: 6 }, { t0: RISE + 0.03, t1: RISE + 0.27, to: free(side), lift: 7 }] }
      : { start: at(-36, s * 12, s * 10, 66), moves: [{ t0: FEET + 0.03, t1: HAUL_AT, to: at(-10, s * 25, s * 26), lift: 6 }, { t0: JERKS[2], t1: GO - 0.02, to: at(-10, s * 25, s * 26, 34) }, { t0: GO, t1: GO + 0.2, to: at(152, s * 27, s * 12 + BROAD * 0.7), lift: 12 }, { t0: RISE + 0.26, t1: RISE + 0.5, to: free(side), lift: 7 }] };
  };
  const feet = footwork(B, { L: track('L'), R: track('R') });
  const feetSettle = footwork(B, {
    [A]: { start: free(A), moves: [{ t0: 0.02, t1: 0.26, to: standPlant(A), lift: 6 }] },
    [A === 'L' ? 'R' : 'L']: { start: free(A === 'L' ? 'R' : 'L'), moves: [{ t0: 0.22, t1: 0.46, to: standPlant(A === 'L' ? 'R' : 'L'), lift: 6 }] },
  } as Parameters<typeof footwork>[1]);

  // --- his bones ---
  /** How far from its ring his fist is, all of it told by where he drags it to: never less than it has been. */
  const letOut = (side: 'L' | 'R', t: number): number => {
    const [ts, ps] = DRAG(side);
    const far: number[] = [];
    ts.forEach((u, i) => far.push(Math.max(far[i - 1] ?? 0, Math.min(WRIST.long - 3.6 * K - 1.2, len(sub([ps[i][0], ps[i][1] * s0(side), ps[i][2]], ringOf(side, leanAt(side, u))))))));
    return along1(ts, far, t);
  };
  /** How far round toward his fight's facing he is. */
  const round = (t: number): number => BROAD * (0.6 * smooth((t - FEET) / (HAUL_AT - FEET)) + 0.4 * smooth((t - GO) / 0.3)) * (1 - smooth((t - ROAR_END) / 0.4)) + turn * smooth((t - RISE) / (RISEN - RISE - 0.05));
  const poseOf = (t: number, br: number, foot: P): P => {
    const yaw = round(t);
    const lean = bodyAt(t, 2) + br * -1.5;
    const body: P = {
      px: bodyAt(t, 0), py: swing(t, 1), pz: bodyAt(t, 1) + br * 1.1, yaw, twist: -swing(t, 2), ...leaning(yaw, lean, bodyAt(t, 3) - br * 3, -swing(t, 2), -swing(t, 0)), hunch: bodyAt(t, 4) - br * 2, shrug: bodyAt(t, 5),
      // (his eyes on the hero from the moment his head comes up: round to them, as the hero stands off to that side)
      faceTurn: 3 * g + (g * 40 - 3 * g) * smooth((t - 0.08) / (LOOK_UP - 0.08)) * (1 - 0.7 * smooth((t - FEET) / 0.3) + 0.9 * smooth((t - RISE) / (RISEN - RISE - 0.05))),
      faceUp: bodyAt(t, 6), faceTilt: bodyAt(t, 7) * g,
      lk: yaw + 16 + 10 * smooth((t - FEET) / 0.25), rk: yaw - 16 - 10 * smooth((t - FEET) / 0.25), lkUp: 0, rkUp: 0,
      out: 1 - smooth(t / 0.1), pt: Math.max(0.9 * smooth((t - 1.0) / 0.5) * (1 - smooth((t - ROAR_END) / 0.3)), 0) + 0.1 * smooth((t - GO) / 0.3) * (1 - smooth((t - ROAR_END) / 0.2)), gale: 0, draw: 0, prop: 0,
    };
    const l = { L: leanAt('L', t), R: leanAt('R', t) };
    let s = solve(B, { ...REST, ...body, ...foot } as Posed);
    if (t <= HAUL_AT) {
      // (no further from the rings than his arms and his chains let him)
      const far = (): number => len(sub(ringOf('L', l.L), s.shoulderL)) - (B.upperArm + B.foreArm - 0.4 + toRing());
      for (let i = 0; i < 12; i++) {
        const e = far();
        if (Math.abs(e) < 0.02) break;
        body.px = (body.px as number) - e * 0.9 * (e > 0 ? 1 : 0);
        s = solve(B, { ...REST, ...body, ...foot } as Posed);
      }
    }
    const hand = (side: 'L' | 'R'): V3 => {
      const sh = side === 'L' ? s.shoulderL : s.shoulderR;
      const ring = ringOf(side, l[side]);
      const d = sub(ring, sh);
      const L = len(d);
      const arm = B.upperArm + B.foreArm - 0.4;
      // (his arm and his chain one straight line to the ring; nearer than that, his elbow gives, the chain straight still)
      return add(ring, mul(d, -Math.max(toRing(), L - arm) / L));
    };
    /** THE HAUL: his fist where its chain, a straight line, lets it be toward where he drags it: so much let out at each heave, none of it back. */
    const dragged = (side: 'L' | 'R', u: number): V3 => {
      const [ts, ps] = DRAG(side);
      const p = [0, 1, 2].map((i) => along1(ts, ps.map((q) => q[i]), u) * (i === 1 ? s0(side) : 1)) as unknown as V3;
      const ring = ringOf(side, leanAt(side, u));
      const d = sub(p, ring);
      return add(ring, mul(d, letOut(side, u) / len(d)));
    };
    const freeHand = (side: 'L' | 'R'): V3 => {
      const n = s0(side);
      const tt = HANDS.map((h) => h[0]);
      const p = [0, 1, 2].map((i) => along1(tt, HANDS.map((h) => h[1][i]), t)) as unknown as V3;
      const q = rot([p[0] - 118, p[1] * n, 0], round(t));
      return [118 + q[0], q[1], p[2] + (side === 'R' ? 3 : 0)];
    };
    const mix = (side: 'L' | 'R'): V3 => {
      if (t <= HAUL_AT) return hand(side);
      if (t <= GO) {
        const k = smooth((t - HAUL_AT) / (JERKS[0] - HAUL_AT));
        const b = dragged(side, t);
        if (k >= 1) return b;
        return add(mul(hand(side), 1 - k), mul(b, k));
      }
      // (one path, from his chest straight up)
      const k = smooth((t - GO) / 0.12);
      if (k >= 1) return freeHand(side);
      const a = add(side === 'L' ? s.shoulderL : s.shoulderR, rot([4, s0(side) * 4, -9], round(t)));
      const b = freeHand(side);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    };
    const hands = { L: mix('L'), R: mix('R') };
    const q: P = { ...body, lhIn: 2, lhx: hands.L[0], lhy: hands.L[1], lhz: hands.L[2], rhIn: 2, rhx: hands.R[0], rhy: hands.R[1], rhz: hands.R[2] };
    const whole = { ...REST, ...q, ...foot } as Posed;
    const down = smooth((t - GO - 0.12) / 0.2);
    const wide = smooth((t - HAUL_AT + 0.12) / 0.14) * (1 - down);
    // (his left elbow, as his trunk swings to his right, kept before the pillar and not carried back into it)
    const back = 1.5 * smooth((t - JERKS[1] + 0.1) / 0.1) * (1 - smooth((t - JERKS[2] + 0.06) / 0.1));
    const pole = (n: number): V3 => norm(rot([(-0.5 - 0.3 * down) * (1 - 1.3 * wide) + (n > 0 ? back : 0), n * (0.5 + 0.2 * down + 0.6 * wide) - (n > 0 ? 0.5 * back : 0), -0.6 + 0.3 * down + 0.1 * wide + (n > 0 ? 0.1 * back : 0)], round(t)));
    return { ...q, le: elbowFor(B, whole, true, pole(1)), re: elbowFor(B, whole, false, pole(-1)) };
  };
  /** His fight's stand, as it begins, where his fight takes him up. */
  const standPose: P = (() => {
    const q = { ...REST } as Bones;
    const h = rot([q.px, q.py, 0]);
    const s = solve(B, { ...REST } as Posed);
    const hl = add(rot(s.handL), T);
    const hr = add(rot(s.handR), T);
    const body: P = { ...q, px: h[0] + T[0], py: h[1] + T[1], ...leanAs(q, turn), faceTurn: q.faceTurn + turn, lk: q.lk + turn, rk: q.rk + turn, lhIn: 2, lhx: hl[0], lhy: hl[1], lhz: hl[2], rhIn: 2, rhx: hr[0], rhy: hr[1], rhz: hr[2], hunch: 0, shrug: 0 };
    const f = { ...footOn(B, 'L', standPlant('L')), ...footOn(B, 'R', standPlant('R')) };
    const whole = { ...body, ...f } as Posed;
    return { ...body, le: elbowFor(B, whole, true, norm(rot(sub(s.elbowL, mul(add(s.shoulderL, s.handL), 0.5))))), re: elbowFor(B, whole, false, norm(rot(sub(s.elbowR, mul(add(s.shoulderR, s.handR), 0.5))))) };
  })();
  const stoodUp = poseOf(SCENE_LONG, 0, feet(SCENE_LONG));
  const settlePose = (t: number): P => {
    const k = smooth(t / (SETTLE_LONG - 0.08));
    const o: Record<string, unknown> = {};
    const a = { ...REST, hunch: 0, shrug: 0, ...stoodUp } as unknown as Record<string, number>;
    const b = { ...REST, hunch: 0, shrug: 0, ...standPose } as unknown as Record<string, number>;
    for (const f of Object.keys(b)) if (typeof b[f] === 'number' && !/^[lr]f[xyzpt]$/.test(f)) o[f] = a[f] + (b[f] - a[f]) * k;
    o.lhIn = 2;
    o.rhIn = 2;
    return o as P;
  };
  const keysOf = (long: number, fps: number, pose: (t: number) => P): Key3[] => Array.from({ length: Math.round(long * fps) + 1 }, (_, i) => ({ at: i / fps, pose: pose(i / fps), ease: 'lin' as const }));
  const feet0 = feet(0);
  const boneAt = (move: string, t: number): Posed =>
    move === 'idle' ? ({ ...REST, ...poseOf(0, breath(t), feet0), ...feet0 } as Posed) : move === 'scene' ? ({ ...REST, ...poseOf(t, 0, feet(t)), ...feet(t) } as Posed) : ({ ...REST, ...settlePose(t), ...feetSettle(t) } as Posed);

  // --- his chains, worked out through all of it ---
  const BALL_Z = CO_KIT.ballR * K;
  const standRopes = (BASE.stand.ropes as (t: number) => Ropes)(0);
  const goal: Record<CoRope, V3[]> = { L: [], R: [], ball: [] };
  for (const n of ['L', 'R', 'ball'] as const) goal[n] = standRopes[n].map((p) => add(rot(p), T));
  const ballEnd = goal.ball[goal.ball.length - 1];
  const ballStart: V3 = [-20, -g * 42, BALL_Z];
  const ballFree: V3 = [58, -g * 30, BALL_Z];
  /** (dragged a little after him as he leans out: his collar has all of its chain) */
  const i0 = (t: number): number => 6 * strain(t);
  const ballPos = (T0: number): V3 => {
    const t = T0;
    const k1 = smooth((t - (GO + 0.06)) / 0.3);
    const k2 = smooth((t - SCENE_LONG - 0.08) / (SETTLE_LONG - 0.2));
    const k0 = i0(t);
    return [0, 1, 2].map((i) => ballStart[i] + (i === 0 ? k0 * (1 - k1) : 0) + (ballFree[i] - ballStart[i]) * k1 + (ballEnd[i] - ballFree[i]) * k2 * (k1 >= 1 ? 1 : 0)) as unknown as V3;
  };
  const SPEC: Record<CoRope, ChainSpec> = { L: big(CO_KIT.spec.L), R: big(CO_KIT.spec.R), ball: big(CO_KIT.spec.ball) };
  type Kept = Record<CoRope, V3[][]>;
  let worked: { idle: Kept; run: Kept } | null = null;
  const work = (): { idle: Kept; run: Kept } => {
    if (worked) return worked;
    // (`u`: seconds of the scene, below 0 his waiting)
    const posed = (u: number): Skeleton => solve(B, u < 0 ? boneAt('idle', ((u % WAIT_LONG) + WAIT_LONG) % WAIT_LONG) : u <= SCENE_LONG ? boneAt('scene', u) : boneAt('settle', u - SCENE_LONG));
    const LETS = GO + 0.03;
    /** The links from his fist up to the ring, one straight line; and the first past it, just through. */
    const inRing = (c: V3, ring: V3, link: number): (readonly [number, V3])[] => {
      const n = Math.floor(link + 1e-9);
      const out: (readonly [number, V3])[] = [];
      for (let i = 1; i <= n; i++) out.push([i, add(c, mul(sub(ring, c), i / link))]);
      out.push([n + 1, add(ring, [1.2, 0, -(n + 1 - link) * (WRIST.long / WRIST.n)])]);
      return out;
    };
    /** Which link of it is in the ring: ten as he hangs; hauled, as many as lie between his wrist and the ring. */
    const linkOf = (n: 'L' | 'R', s: Skeleton, u: number): number => (u <= HAUL_AT ? HUNG_LINK : Math.min(WRIST.n - 0.5, len(sub(ringOf(n, leanAt(n, u)), cuffOf(s, n))) / (WRIST.long / WRIST.n)));
    const holdOf = (n: CoRope, s: Skeleton, u: number): ChainHold => {
      if (n === 'ball') return { from: collarOf(s), held: [[SPEC.ball.n, ballPos(u)]] };
      if (u >= LETS) return { from: cuffOf(s, n), held: [] };
      return { from: cuffOf(s, n), held: inRing(cuffOf(s, n), ringOf(n, leanAt(n, Math.max(0, u))), linkOf(n, s, u)) };
    };
    const s00 = posed(-WAIT_LONG * 3);
    const chains = {} as Record<CoRope, Chain>;
    for (const n of ['L', 'R'] as const) {
      const ring = ringOf(n, STANDING);
      const c = cuffOf(s00, n);
      const rest = WRIST.long - len(sub(ring, c));
      chains[n] = new Chain(SPEC[n], [c, ring, add(ring, [3, 0, -rest])]);
    }
    {
      const c = collarOf(s00);
      const b = ballStart;
      chains.ball = new Chain(SPEC.ball, [c, add(s00.pelvis, [-16, -g * 14, -4]), [-24, -g * 22, 2], [-34, -g * 32, 2], b]);
    }
    /** A wrist's chain as it is drawn: pulled between his fist and the ring, a line; let go, no link further from the last than a link is long. */
    const trued = (n: CoRope, u: number): V3[] => {
      const c = chains[n].now();
      if (n === 'ball') return c;
      const seg = SPEC[n].long / SPEC[n].n;
      if (u >= LETS) for (let i = 1; i < c.length; i++) {
        const d = sub(c[i], c[i - 1]);
        const L = len(d);
        if (L > seg) c[i] = add(c[i - 1], mul(d, seg / L));
      }
      return c;
    };
    const idle: Kept = { L: [], R: [], ball: [] };
    const run: Kept = { L: [], R: [], ball: [] };
    const N0 = Math.round((3 * WAIT_LONG) / SIM_KEEP);
    const N1 = Math.round((SCENE_LONG + SETTLE_LONG) / SIM_KEEP);
    const NL = Math.round(WAIT_LONG / SIM_KEEP);
    let sA = s00;
    const SUB = Math.round(SIM_KEEP / SIM_STEP);
    for (let k = -N0; k <= N1; k++) {
      const u = k * SIM_KEEP;
      const sB = posed(u);
      if (k > -N0) {
        const body = lookSolids(sB);
        for (const n of ['L', 'R', 'ball'] as const) {
          const h0 = holdOf(n, sA, u - SIM_KEEP);
          const h1 = holdOf(n, sB, u);
          // (a wrist's chain is not kept off the arm it hangs from)
          const limbs = n === 'ball' ? body.limbs : body.limbs.filter((l) => l.name !== `upper${n}` && l.name !== `fore${n}`);
          for (let j = 1; j <= SUB; j++) {
            const f = j / SUB;
            const mixV = (a: V3, b: V3): V3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
            const held = h1.held.map(([i, q], m) => [i, h0.held[m] && h0.held[m][0] === i ? mixV(h0.held[m][1], q) : q] as const);
            const c = chains[n];
            // (his last moments before his fight: drawn on to lie as his stand takes them up)
            const left = SCENE_LONG + SETTLE_LONG - (u - SIM_KEEP * (1 - f));
            if (left < 0.42) {
              const w = smooth((0.42 - left) / 0.42) * 0.045;
              for (let i = 0; i < c.x.length; i++) for (let d = 0; d < 3; d++) {
                const dv = (goal[n][i][d] - c.x[i][d]) * w;
                c.x[i][d] += dv;
                c.p[i][d] += dv;
              }
            }
            // (his wrists' chains come to hang plumb by the time he speaks, and are still while he does)
            if (n !== 'ball' && u > RISEN - 0.45 && u <= SCENE_LONG) {
              const w = 0.05 * smooth((u - RISEN + 0.45) / 0.35);
              const top = c.x[0];
              for (let i = 1; i < c.x.length; i++) for (let d = 0; d < 3; d++) {
                const want = d < 2 ? top[d] : Math.max(1.5, top[2] - i * c.seg);
                const dv = (want - c.x[i][d]) * w;
                c.x[i][d] += dv;
                c.p[i][d] += dv;
              }
            }
            // (its loose end hangs plumb from its ring while it is hauled through it)
            if (n !== 'ball' && u > HAUL_AT && u < LETS) {
              const ring = ringOf(n, leanAt(n, u));
              const i0 = Math.floor(linkOf(n, sB, u)) + 2;
              for (let i = i0; i < c.x.length; i++) for (let d = 0; d < 3; d++) {
                const dv = ((d < 2 ? ring[d] + (d ? 0 : 1.2) : ring[2] - (i - i0 + 1.5) * c.seg) - c.x[i][d]) * 0.03;
                c.x[i][d] += dv;
                c.p[i][d] += dv;
              }
            }
            stepChain(c, { from: mixV(h0.from as V3, h1.from as V3), held }, limbs, body.lumps, 0, SIM_STEP, u < 0 ? 0.996 : u > ROAR_END + 0.06 ? 0.9955 : CO_KIT.spec[n].air);
          }
        }
      }
      sA = sB;
      for (const n of ['L', 'R', 'ball'] as const) {
        if (k >= -NL && k <= 0) idle[n].push(trued(n, u));
        if (k >= 0) {
          const c = trued(n, u);
          const w = smooth((k - (N1 - 8)) / 8);
          run[n].push(w > 0 ? c.map((q, i) => add(q, mul(sub(goal[n][i], q), w))) : c);
        }
      }
    }
    for (const n of ['L', 'R', 'ball'] as const) idle[n] = closeLoop(idle[n]).map((f) => [...f]);
    worked = { idle, run };
    return worked;
  };
  const ropesAt = (move: string, t: number): Ropes => {
    const w = work();
    const u = move === 'settle' ? SCENE_LONG + t : t;
    const from = move === 'idle' ? w.idle : w.run;
    const i = Math.max(0, Math.min(from.L.length - 1, Math.round(u / SIM_KEEP)));
    return { L: from.L[i], R: from.R[i], ball: from.ball[i] };
  };

  const glint = (t: number): number => Math.max(smooth(t / 0.08) * (1 - 0.35 * smooth((t - 0.3) / 0.3)), t > HAUL_AT ? 0.65 + 0.35 * strain(t) : 0);
  const move = (name: string, keys: Key3[], ft: (t: number) => P, gl: (t: number) => number, loop = false, period?: number): MobMove =>
    ({ name: `entrance: ${name}`, rest: REST, motion: { keys, ...(loop ? { loop: 0 } : {}) }, feet: ft, glint: gl, ...(period ? { period } : {}), ropes: (t: number) => ropesAt(name, t) }) as MobMove;
  const mob: Mob = {
    ...BASE,
    more: {
      ...BASE.more,
      idle: move('idle', keysOf(WAIT_LONG, 30, (t) => poseOf(0, breath(t), feet0)), () => feet0, () => 0, true),
      scene: move('scene', keysOf(SCENE_LONG, 30, (t) => poseOf(t, 0, feet(t))), feet, glint),
      settle: move('settle', keysOf(SETTLE_LONG, 30, settlePose), feetSettle, (t) => 1 - smooth(t / SETTLE_LONG), false, SETTLE_LONG),
    },
    bits: (stg, m) => sceneBits(stg, m),
  };
  // (the way he has come, tiles, said by his fight's facing: what the stage's `move` puts his place on by)
  const back = rot(T, -turn);
  return { mob, ropesAt, shift: { fwd: (back[0] * 0.8164965809) / 32, left: (back[1] * 0.8164965809) / 32 }, dots: [want[0], want[1]] };
}
/** His hips and his chest as `q` has them, all of him turned `deg` further round: the bones' own turns for it, found (they are said on the floor's axes, and do not add). */
function leanAs(q: Bones, deg: number): P {
  const c = Math.cos((deg * Math.PI) / 180);
  const n = Math.sin((deg * Math.PI) / 180);
  const f = ['yaw', 'pitch', 'roll', 'twist', 'bend', 'side'] as const;
  const flat = (r: Skeleton): number[] => [...r.hips, ...r.chest].flat() as number[];
  const was = solve(B, q as Posed);
  const want = [...was.hips, ...was.chest].flatMap((v) => [v[0] * c - v[1] * n, v[0] * n + v[1] * c, v[2]]);
  const x = f.map((k) => q[k] + (k === 'yaw' ? deg : 0));
  const errOf = (y: readonly number[]): number[] => flat(solve(B, { ...q, ...Object.fromEntries(f.map((k, i) => [k, y[i]])) } as Posed)).map((v, i) => v - want[i]);
  for (let it = 0; it < 30; it++) {
    const e = errOf(x);
    // (Gauss and Newton: six turns, eighteen numbers)
    const J = f.map((_, i) => errOf(x.map((v, m) => (m === i ? v + 0.01 : v))).map((v, m) => (v - e[m]) / 0.01));
    const M = J.map((a, i) => [...J.map((b, m) => a.reduce((sum, v, l) => sum + v * b[l], i === m ? 1e-12 : 0)), -a.reduce((sum, v, l) => sum + v * e[l], 0)]);
    for (let i = 0; i < 6; i++) {
      const p = M[i][i];
      for (let m = 0; m < 6; m++) if (m !== i) { const k = M[m][i] / p; for (let l = i; l < 7; l++) M[m][l] -= k * M[i][l]; }
    }
    for (let i = 0; i < 6; i++) x[i] += Math.max(-10, Math.min(10, M[i][6] / M[i][i]));
  }
  return Object.fromEntries(f.map((k, i) => [k, x[i]])) as P;
}

// ---------------------------------------------------------------------------------------------
// WHAT IS HIS IN IT

/** HIS RAGS TORN SHORT all through the scene; his fight's own length again by the last frame of it, as he moves into his stand. */
const ragOf = (m: Moment): number => (m.move === 'entrance: settle' ? 0.34 + 0.66 * smooth((m.t - 0.12) / (SETTLE_LONG - 0.12)) : 0.34);
function sceneBits(st: Parameters<Mob['bits']>[0], m: Moment): Bit[] {
  const known = m.move?.startsWith('entrance: ');
  const bits = BASE.bits(st, m);
  if (!known) return bits;
  const k = ragOf(m);
  const out = k >= 0.999 ? bits : bits.map((b): Bit => {
    if (!/^rag\d$/.test(b.part) || b.shape.k !== 'cloth') return b;
    const top = b.shape.rings[0].c;
    return { ...b, shape: { ...b.shape, rings: b.shape.rings.map((r) => ({ ...r, c: add(top, mul(sub(r.c, top), k)) })) } };
  });
  if (m.move === 'entrance: idle' || (m.move === 'entrance: scene' && m.t < 0.05)) {
    // THE EMBER in his dark cage as he hangs: one low coal of it and no eyes
    const f = m.s.face;
    const p = add(m.s.head, add(mul(f[0], B.headR[0] * 0.95), mul(f[2], -B.headR[2] * 0.3)));
    out.push({ part: 'head', piece: 'head', shape: { k: 'dot', p, c: FLAME[2], facing: f[0], c2: FLAME[1] } }, { part: 'head', piece: 'head', shape: { k: 'glow', p, c: FLAME[2], r: 8, a: 0.45 } });
  }
  if (m.move === 'entrance: scene' && m.t > FEET + 0.05 && m.t < RISEN - 0.12) fists(st, m, out);
  return out;
}

/** HIS FISTS SHUT, from the moment he takes the strain till he stands free: his own hands' fingers folded into the palm, the thumb over them. */
function fists(st: Parameters<Mob['bits']>[0], m: Moment, out: Bit[]): void {
  for (const side of ['L', 'R'] as const) {
    const part = `hand${side}`;
    for (let i = out.length - 1; i >= 0; i--) if (out[i].part === part && out[i].shape.k !== 'cloth') out.splice(i, 1);
    const [hand, el] = side === 'L' ? [m.s.handL, m.s.elbowL] : [m.s.handR, m.s.elbowR];
    const fore = norm(sub(hand, el), [0, 0, -1]);
    const cf = m.s.chest[0];
    const up = norm(sub(cf, mul(fore, dot(cf, fore))), m.s.chest[2]);
    const across = norm(cross(fore, up), m.s.chest[1]);
    const ramp = farSide(st, m.s.pelvis, GAUNT, hand);
    const at = (f: number, a: number, u: number): V3 => add(hand, add(mul(fore, f), add(mul(across, a), mul(up, u))));
    const put = (shape: Bit['shape']): number => out.push({ part, piece: part, shape });
    for (let i = 0; i < 4; i++) {
      const a = (i - 1.5) * 2.35;
      put({ k: 'ball', c: at(7.2, a, 0.4), ax: sphere(1.95), skin: ramp });
      put({ k: 'rod', a: at(7.4, a, 0.2), b: at(6.9, a, -3.4), ra: 1.55, rb: 1.5, ramp });
      put({ k: 'rod', a: at(6.9, a, -3.4), b: at(3.4, a, -3.7), ra: 1.5, rb: 1.35, ramp });
    }
    const n = side === 'L' ? 1 : -1;
    put({ k: 'rod', a: at(2.0, n * -4.2, -0.6), b: at(5.4, n * -4.0, -4.0), ra: 1.6, rb: 1.4, ramp });
    put({ k: 'rod', a: at(5.4, n * -4.0, -4.0), b: at(5.6, n * -0.4, -5.2), ra: 1.35, rb: 1.05, ramp });
  }
}

/** Each of his two fronts, worked out once. */
const MADE: Partial<Record<SceneView, ReturnType<typeof sceneOf>>> = {};
export const chainedEntrance = (view: SceneView): ReturnType<typeof sceneOf> => (MADE[view] ??= sceneOf(view));
void FR;
