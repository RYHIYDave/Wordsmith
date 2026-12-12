// THE EYESPAWN REDRAWN: ITS MOVES (art/eyespawn2_sculpt.ts), on the game's own moments (godot/scripts/act1/spawn.gd: its haul, 1.1
// tiles a second; its lash, list `attack`, 1.1 s, its arm whipped across before it at 0.533 s; its gold gaze, list `gaze`, 2.2 s, its
// beam burning along its forward from 1.0 to 1.65 s, running out from 0.4 tiles to 2.6, eased; hatching, list `hatch`, 1.3 s).
//
// HOW EACH WAS MADE (How art is made 11):
//   ITS STAND. Never still: its mantle breathing, its tentacles' tips curling and uncurling, its arms swaying; its eye darting about
//   and fixing back on you, a blink (his brief: “darting about and fixing on you”).
//   ITS HAUL (his pick, “Hauling on its tentacles”). THE REAL ACTION: an octopus hauling itself over rocks out of water: wet, quick
//   lurches, its arms planted and pulling (Movement 8: a planted tip stays where it is set, the floor carried off under it as the game
//   carries it), two heaves a round, its eye rolling to keep on you.
//   ITS LASH (his pick, “A tentacle lash”). THE REAL ACTION: a whip cracked sideways. THE TARGET: the hero across its front. THE KEY
//   POSES: ready; REAR (its body back, its left arm drawn high and back, uncoiling: the warning); STRIKE (two frames, whipped across its
//   front, let out to its reach); FOLLOW-THROUGH (wrapped round past its right); RECOVER, coiling.
//   ITS GOLD GAZE (his pick, “A gold gaze beam”). THE REAL ACTION: a heron's strike held: drawn up, then bowed over its line. THE KEY
//   POSES: ready; GATHER (reared, its arms flung wide, its eye narrowed to a slit, its iris blazing, trembling: the warning, a line of
//   light flickering on the floor where it will burn); BURN (its eye wide, bowed over its beam, the beam's point running out along the
//   line, its force rocking it back); SPENT (its eye squeezed shut, settling).
//   STRUCK: its eye slammed shut, flinching back, its tentacles curled tight. ITS DEATH (his pick, “Its eye bursts”): it swells and
//   shudders, its eye ruptures in a gush, it slumps into a slack heap of tentacles, its fire going out.
//   HATCHING (out of his egg): curled tight, slick; unfurling and growing, planting its tentacles; its eye opening.
import type { V3 } from './skeleton';
import { ARM_AT, EYE_TILT, EYE_UP, EY_STAND, LEG_AT, LEG_OUT, TILE3, restLegs } from './eyespawn2_sculpt';
import type { ArmPose, EyPose, LegPose } from './eyespawn2_sculpt';

const D = Math.PI / 180;
const TAU = Math.PI * 2;
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const smooth = (k: number): number => {
  const v = clamp01(k);
  return v * v * (3 - 2 * v);
};

export interface EyClip {
  long: number;
  frames: number;
  fps: number;
  loop?: boolean;
  fn: (t: number) => EyPose;
  /** Its arm's whip, from and to (for its smear). */
  strikes?: readonly (readonly [number, number])[];
  /** How far the floor has been carried off under it by `t` (its lengths). */
  carry?: (t: number) => number;
  /** Its gaze's beam (for its art: the line, the beam). */
  gaze?: boolean;
  /** What is flung off it, and when: ichor as it is struck, its eye's gush as it bursts, slime as it hatches. */
  splash?: readonly (readonly [number, 'ichor' | 'gush' | 'slime'])[];
}

const NUMS = ['pitch', 'roll', 'size', 'swell', 'lid', 'slit', 'flare', 'scowl', 'burst', 'slack', 'breath', 'dark'] as const;
function mixArm(a: ArmPose, b: ArmPose, k: number): ArmPose {
  return { yaw: lerp(a.yaw, b.yaw, k), rise: lerp(a.rise, b.rise, k), coil: lerp(a.coil, b.coil, k), lean: lerp(a.lean, b.lean, k), long: lerp(a.long, b.long, k) };
}
function mixLeg(a: LegPose, b: LegPose, k: number): LegPose {
  return { tip: lerp3(a.tip, b.tip, k), curl: lerp(a.curl, b.curl, k) };
}
export function mix(a: EyPose, b: EyPose, k: number): EyPose {
  const q = { ...a } as unknown as Record<string, unknown>;
  for (const n of NUMS) q[n] = lerp(a[n], b[n], k);
  q.body = lerp3(a.body, b.body, k);
  q.look = [lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k)];
  q.legs = a.legs.map((l, i) => mixLeg(l, b.legs[i], k));
  q.arms = [mixArm(a.arms[0], b.arms[0], k), mixArm(a.arms[1], b.arms[1], k)];
  return q as unknown as EyPose;
}
type Key = { t: number; p: Partial<EyPose>; e?: (k: number) => number };
function keyed(keys: readonly Key[], t: number, from: EyPose): EyPose {
  let q = from;
  const whole = keys.map((k) => {
    q = { ...q, ...k.p };
    return { t: k.t, q, e: k.e ?? smooth };
  });
  if (t <= whole[0].t) return whole[0].q;
  for (let i = 1; i < whole.length; i++) {
    if (t <= whole[i].t) return mix(whole[i - 1].q, whole[i].q, whole[i].e((t - whole[i - 1].t) / (whole[i].t - whole[i - 1].t || 1)));
  }
  return whole[whole.length - 1].q;
}
const REST = EY_STAND;
const arm = (s: 0 | 1, a: Partial<ArmPose>): ArmPose => {
  const r = REST.arms[s];
  const m = { ...r, ...a };
  // (its right arm the left's mirror)
  return s ? { ...m, yaw: a.yaw !== undefined ? a.yaw : r.yaw } : m;
};
const legsOut = (out: number, curl: number, lift = 0): LegPose[] => LEG_AT.map((a) => ({ tip: [Math.cos(a * D) * out, Math.sin(a * D) * out, lift] as V3, curl }));

// ITS STAND (the game's `idle`, 24 frames at 10 a second, 2.4 s): breathing, writhing, its eye darting and fixing back on you, a blink
export const EY_HABITS = { blink: [1.95, 2.25], dart: [0.6, 1.5] } as const;
const STAND_T = 2.4;
export const EY_IDLE: EyClip = {
  long: STAND_T,
  frames: 24,
  fps: 10,
  loop: true,
  fn: (t: number): EyPose => {
    const k = t / STAND_T;
    const w = Math.sin(TAU * k);
    const w2 = Math.sin(TAU * 2 * k + 0.7);
    // (its eye: darting off to one side and up, then back on you; blinking)
    const dart = t > EY_HABITS.dart[0] && t < EY_HABITS.dart[1] ? Math.sin(Math.PI * (t - EY_HABITS.dart[0]) / (EY_HABITS.dart[1] - EY_HABITS.dart[0])) : 0;
    const flick = t > 0.95 && t < 1.15 ? 1 : 0;
    const look: [number, number] = [dart * (flick ? -16 : 20), -6 + dart * 6];
    const blink = t > EY_HABITS.blink[0] && t < EY_HABITS.blink[1] ? Math.sin(Math.PI * (t - EY_HABITS.blink[0]) / (EY_HABITS.blink[1] - EY_HABITS.blink[0])) : 0;
    return {
      ...REST,
      body: [0.3 * w2, 0, 0.7 * w],
      pitch: 1.5 * w2,
      roll: 1.2 * Math.sin(TAU * k + 1.9),
      breath: w,
      look,
      lid: Math.max(REST.lid, blink),
      legs: restLegs().map((l, i) => ({ ...l, curl: l.curl + 0.35 * Math.sin(TAU * k + i * 1.3) })),
      arms: [
        arm(0, { yaw: ARM_AT + 6 * Math.sin(TAU * k + 0.4), rise: 62 + 5 * w2, coil: 1.2 + 0.12 * Math.sin(TAU * k + 1.1) }),
        arm(1, { yaw: -ARM_AT - 6 * Math.sin(TAU * k + 2.2), rise: 62 - 5 * w2, coil: 1.2 + 0.12 * Math.sin(TAU * k + 3.3) }),
      ],
    };
  },
};

// ITS HAUL (the game's `walk`, 12 frames at 15 a second, 0.8 s): two lurches a round, its legs in two sets
export const EY_PACE = 1.1;
const ROUND = 12 / 15;
const STEP = EY_PACE * TILE3 * ROUND * 0.5;
const SET_A = [0, 2, 4];
export const EY_WALK: EyClip = {
  long: ROUND,
  frames: 12,
  fps: 15,
  loop: true,
  carry: (t: number): number => EY_PACE * TILE3 * t,
  fn: (t: number): EyPose => {
    const k = t / ROUND;
    const legs: LegPose[] = restLegs().map((l, i) => {
      const ph = (((k + (SET_A.includes(i) ? 0 : 0.5)) % 1) + 1) % 1;
      if (ph < 0.5) {
        // (planted: the floor carried back under it)
        return { tip: [l.tip[0] + STEP / 2 - STEP * (ph / 0.5), l.tip[1], 0], curl: l.curl };
      }
      const u = (ph - 0.5) / 0.5;
      return { tip: [l.tip[0] - STEP / 2 + STEP * smooth(u), l.tip[1] * (1 - 0.15 * Math.sin(Math.PI * u)), 6 * Math.sin(Math.PI * u)], curl: l.curl + 0.9 * Math.sin(Math.PI * u) };
    });
    // (a heave as each set plants: surging forward, up, leant into it)
    const heave = Math.sin(TAU * 2 * k);
    const pitch = 6 * heave;
    return {
      ...REST,
      body: [2.4 * heave, 0, 1.4 * Math.abs(Math.sin(TAU * 2 * k + 0.6))],
      pitch,
      roll: 2.5 * Math.sin(TAU * k),
      // (its eye rolling to keep on you)
      look: [0, -6 - pitch * 0.9],
      breath: heave,
      legs,
      arms: [arm(0, { rise: 55 - 10 * heave, yaw: ARM_AT + 10 * heave, coil: 1.3 }), arm(1, { rise: 55 - 10 * heave, yaw: -ARM_AT - 10 * heave, coil: 1.3 })],
    };
  },
};

// ITS LASH (the game's `attack`, 34 frames at 30 a second, 1.1 s; its arm across before it at 16/30 s)
export const LASH = { hit: 16 / 30, warn: [0.25, 0.42], long: 1.1 } as const;
export const EY_LASH: EyClip = {
  long: 34 / 30,
  frames: 34,
  fps: 30,
  strikes: [[LASH.warn[1], 0.64]],
  fn: (t: number): EyPose =>
    keyed(
      [
        { t: 0, p: {} },
        // REAR: its body back, its left arm drawn high and back, uncoiling (the warning)
        { t: LASH.warn[0], p: { body: [-2, 1, 1.5], pitch: -9, roll: -6, look: [0, -2], scowl: 0.9, lid: 0.25, arms: [arm(0, { yaw: 135, rise: 48, coil: 0.55, lean: 150, long: 34 }), arm(1, { rise: 48, coil: 1.35 })] } },
        { t: LASH.warn[1], p: { body: [-2.5, 1.5, 1.8], pitch: -11, roll: -8, arms: [arm(0, { yaw: 150, rise: 42, coil: 0.3, lean: 120, long: 36 }), arm(1, { rise: 45, coil: 1.4 })] } },
        // STRIKE: whipped across its front, let out to its reach, its tip trailing
        { t: LASH.hit, p: { body: [2.5, -1, 0], pitch: 8, roll: 5, look: [-4, -8], arms: [arm(0, { yaw: 2, rise: -9, coil: 0.22, lean: 90, long: 44 }), arm(1, { rise: 40, coil: 1.4 })] }, e: (k) => k * k },
        // FOLLOW-THROUGH: wrapped round past its right
        { t: 0.64, p: { body: [2, -1.5, 0], pitch: 6, roll: 7, arms: [arm(0, { yaw: -55, rise: -6, coil: 0.55, lean: 90, long: 40 }), arm(1, { rise: 40, coil: 1.4 })] }, e: (k) => 1 - (1 - k) * (1 - k) },
        // RECOVER, coiling
        { t: LASH.long, p: { body: [0, 0, 0], pitch: 0, roll: 0, look: REST.look, scowl: REST.scowl, lid: REST.lid, arms: REST.arms } },
      ],
      t,
      REST,
    ),
};

// ITS GOLD GAZE (the game's `gaze`, 67 frames at 30 a second, 2.2 s; its beam burning from 1.0 to 1.65 s)
export const GAZE = { long: 2.2, warn: [0.15, 0.95], beam: [1.0, 1.65], near: 0.4, reach: 2.6, clear: 2.2 } as const;
/** How far along its line its beam strikes the floor `t` seconds in (tiles); less than 0 while it does not burn (spawn.gd beam_far). */
export function beamFar(t: number): number {
  if (t < GAZE.beam[0] || t > GAZE.beam[1]) return -1;
  const u = clamp01((t - GAZE.beam[0]) / (GAZE.beam[1] - GAZE.beam[0]));
  return GAZE.near + (GAZE.reach - GAZE.near) * u * u * (3 - 2 * u);
}
/** Bowed over the floor `far` tiles out along its forward, its iris on it: its lean and its iris's turn. */
function aimAt(far: number, up: number): { pitch: number; look: [number, number] } {
  const a = -Math.atan2(EYE_UP + up, far * TILE3) / D;
  const pitch = Math.max(-6, Math.min(26, (EYE_TILT - a) * 0.45));
  return { pitch, look: [0, Math.max(-42, a - EYE_TILT + pitch)] };
}
const GATHER: Partial<EyPose> = {
  body: [-2.5, 0, 4],
  lid: 0.36,
  slit: 0.07,
  flare: 2.2,
  scowl: 1,
  legs: legsOut(LEG_OUT * 1.12, 0.3),
  arms: [arm(0, { yaw: ARM_AT + 18, rise: 72, coil: 0.9, lean: 200 }), arm(1, { yaw: -ARM_AT - 18, rise: 72, coil: 0.9, lean: 200 })],
};
export const EY_GAZE: EyClip = {
  long: 67 / 30,
  frames: 67,
  fps: 30,
  gaze: true,
  fn: (t: number): EyPose => {
    const G = GAZE;
    // (reared back, staring at you along its line)
    const reared = { ...REST, ...GATHER, pitch: -5, look: [0, -8] } as EyPose;
    if (t < G.warn[0]) return mix(REST, reared, smooth(t / G.warn[0]));
    if (t < G.beam[0]) {
      // (gathering: trembling harder and harder, its arms writhing, its iris blazing up)
      const k = (t - G.warn[0]) / (G.beam[0] - G.warn[0]);
      const q = Math.sin(t * TAU * (9 + 9 * k)) * (0.25 + 0.8 * k);
      return {
        ...reared,
        body: [reared.body[0] + 0.4 * q, 0.3 * q, reared.body[2] + 0.3 * q],
        flare: 2.2 + 1.3 * k,
        lid: 0.36 + 0.1 * k,
        arms: [arm(0, { ...reared.arms[0], coil: 0.9 + 0.2 * Math.sin(t * 9), rise: 72 + 4 * q }), arm(1, { ...reared.arms[1], coil: 0.9 + 0.2 * Math.sin(t * 9 + 1), rise: 72 - 4 * q })],
      };
    }
    if (t < G.beam[1]) {
      // (BURNING: its eye wide, bowed over its beam, following its point out along the line, rocked back by its force)
      const far = beamFar(t);
      const q = Math.sin(t * TAU * 22);
      const aim = aimAt(far, 4);
      // (bowed down over its line in two frames as it burns, then following its point out)
      const into = smooth((t - G.beam[0]) / 0.07);
      return { ...reared, pitch: reared.pitch + (aim.pitch - reared.pitch) * into, look: [0, reared.look[1] + (aim.look[1] - reared.look[1]) * into], body: [reared.body[0] - 1.5 + 0.4 * q, 0, reared.body[2] + 0.3 * q], lid: 0, slit: 0.05, flare: 3.6, scowl: 0.6 };
    }
    // (SPENT: its eye squeezed shut hard, then open; settling back)
    const u = (t - G.beam[1]) / (G.long - G.beam[1]);
    const shut = u < 0.5 ? Math.sin(Math.PI * Math.min(1, u / 0.5)) : 0;
    const end = { ...reared, ...aimAt(G.reach, 4), lid: 0, flare: 1.4, slit: 0.12 } as EyPose;
    const m = mix(end, REST, smooth(u));
    return { ...m, lid: Math.max(m.lid, shut) };
  },
};

export const EY_CLIPS: Record<string, EyClip> = { idle: EY_IDLE, walk: EY_WALK, attack: EY_LASH, gaze: EY_GAZE };
export const EY_LISTS = ['idle', 'walk', 'attack', 'die', 'reel', 'gaze', 'hatch'] as const;
export function poseAt(c: EyClip, t: number): EyPose {
  return c.fn(c.loop ? ((t % c.long) + c.long) % c.long : Math.min(t, c.long));
}
