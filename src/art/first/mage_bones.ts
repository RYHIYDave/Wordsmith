// THE MAGE, DRAWN FROM NOTHING (26 December 2026, "the heroes first"): HER BONES. Numbers only; nothing of art/mage_*.ts is taken over, not a length, not a stance.
//   The joints are named as in art/skeleton.ts and solved by it (`solve`), so everything that poses a hero poses her.
//   AXES: x the way she faces, y to her left, z up. One length is one dot of her picture (two to one of the game's). Angles are degrees.
//   Seventy tall from sole to crown (she was 54.5); her hat stands 24 above that. A grown woman: long legs, a small waist, a hip, square shoulders, seven heads tall.
// WHAT THE POSES SAY BESIDES BONES is `More`: her open hand, the light in it, how much power is in the crystal, her eyes, the wind. All of it goes smoothly from key to key.
import { bonesAt, norm, solve } from '../skeleton';
import type { Bones, Build, Key3, Posed, Skeleton, V3 } from '../skeleton';
import { easeOf } from '../clip';
import type { Ease } from '../clip';

export const MAGE_BUILD: Build = {
  tall: 70,
  ankle: 3, shank: 18.2, thigh: 17.4,
  hipHalf: 3.9, stance: 5,
  waist: 5, ribs: 5.4, chest: 8.8,
  shoulderHalf: 8.3, shoulderDrop: 0.9,
  neck: 4.4, headUp: 3, headFwd: 0.7,
  headR: [5.4, 4.6, 5.8],
  upperArm: 13, foreArm: 13.4,
  heel: 2.3, ball: 7,
  ribHalf: 5.7, ribDeep: 4.5, waistHalf: 4, waistDeep: 3.2, pelvisHalf: 6.2, pelvisDeep: 4.7,
  armR: [2.5, 2.1, 1.7], legR: [4.3, 3, 2.1],
  pad: 0.8, skirt: [1.2, 0.8],
};

/** THE STAFF, from the middle of her right hand's grip: to the tip of its crystal, to where the crystal's middle is, to its foot. It never slides in the hand but by `More.slide`. */
export const STAFF = { tip: 53, crystal: 42, fork: 30, foot: 37 } as const;

/** Everything of a pose that is no bone. */
export interface More {
  /** Her LEFT hand: 0 a fist (or closed round the staff), 1 wide open, the fingers spread. */
  open: number;
  /** The way its palm faces: degrees to her left of the way she faces, and above level (0, 0: at the foe; 0, 90: up). */
  palmAz: number;
  palmEl: number;
  /** The light between its fingers: 0 none, 1 as she stands, 2 and more: she holds a great deal. */
  light: number;
  /** The power in the crystal: 0 dark, 1 as it always burns, up to 3 at the cast. It lights her, her clothes and the floor. */
  power: number;
  /** Her eyes: 0 as anybody's, 1 burning cyan. Her mouth: 0 shut, 1 open (she cries the word out). */
  eyes: number;
  mouth: number;
  /** THE WIND on hair, hat and cloth: where it blows to, ahead and to her left and up (lengths a second; 60 a breeze, 400 the cast's own blast). */
  windX: number;
  windY: number;
  windZ: number;
  /** How light hair and robe tails hang: 0 as cloth hangs, 1 they float, 2 they stand up round her (as the power gathers). */
  rise: number;
  /** The staff pushed forward through the right hand (lengths). */
  slide: number;
}
export type MagePose = Bones & More;
export interface MageKey { at: number; pose: Partial<MagePose>; ease?: Ease }
export interface MageMove {
  name: string;
  /** What a key does not say is so. */
  rest: MagePose;
  keys: readonly MageKey[];
  /** Its length in seconds; `loops`: it goes round. */
  long: number;
  loops?: boolean;
  /** For an attack: when it goes off. */
  hit?: number;
  /** How fast she goes over the floor meanwhile, lengths a second (the air she runs into). */
  pace?: number;
}
export const MORE0: More = { open: 0, palmAz: 20, palmEl: 62, light: 0, power: 1, eyes: 0, mouth: 0, windX: -40, windY: 10, windZ: 0, rise: 0, slide: 0 };
const NAMES = Object.keys(MORE0) as (keyof More)[];

/** A key's pose may name her weapon and hands as `Bones` does: `lhIn: 3` is her left hand on the staff, `lhx` along it from the right (toward the crystal). */
export function poseAt(m: MageMove, t: number): { q: Posed; more: More } {
  const T = m.loops ? ((t % m.long) + m.long) % m.long : Math.max(0, Math.min(m.long, t));
  const q = bonesAt(m.keys as readonly Key3[], m.rest, T), more = { ...MORE0 };
  const K = m.keys;
  let i = 0;
  while (i < K.length - 1 && T >= K[i + 1].at) i++;
  const a = K[i], b = K[Math.min(K.length - 1, i + 1)], span = b.at - a.at, k = span > 0 ? easeOf(b.ease, Math.max(0, Math.min(1, (T - a.at) / span))) : 0;
  for (const n of NAMES) { const x = a.pose[n] ?? m.rest[n], y = b.pose[n] ?? m.rest[n]; more[n] = x + (y - x) * k; }
  return { q, more };
}
/** Her joints at a moment of a move (art/skeleton.ts `Skeleton`: handL, handR, point, across, face ...). */
export const jointsAt = (m: MageMove, t: number): Skeleton => solve(MAGE_BUILD, poseAt(m, t).q);

/** THE EIGHT SIDES, by the way she faces on the screen, each the figure turned round for real: `stage(view, ...)` of art/skin.ts takes them. */
export const SIDES = { s: 'toward', sw: 'turn-90', w: 'sideL', nw: 'turn180', n: 'away', ne: 'turn90', e: 'sideR', se: 'front' } as const;
export type SideName = keyof typeof SIDES;

/**
 * HER LEFT ARM, TWO WAYS, for the owner to pick (MAGE_ARM=A or B; neither: as it was filmed last, which he turned down: "Looks really bad and unnatural").
 *   A  the light in her hand, as in the figure he said yes to: the upper arm easy by her side, the elbow bent, the palm up and a little cupped, the light over it; on the run carried before her like a full glass.
 *   B  both hands on the staff, slantwise before her, the left low, the right up.
 */
export const ARM: string = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.MAGE_ARM ?? '';
const A = ARM === 'A', B = ARM === 'B';

const flat: Bones = {
  px: 0, py: 0, pz: 0, yaw: 0, pitch: 0, roll: 0, twist: 0, bend: 0, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 0,
  lhIn: 0, lhx: 1.4, lhy: 1.6, lhz: -25.8, rhIn: 0, rhx: 1.4, rhy: -1.6, rhz: -25.8, le: 0, re: 0,
  lfx: 0, lfy: 0, lfz: 0, lfp: 0, lft: 8, rfx: 0, rfy: 0, rfz: 0, rfp: 0, rft: -8, lk: 6, rk: -6, lkUp: 0, rkUp: 0,
  wAz: 0, wEl: 0, wRoll: 0, draw: 0, out: 0, gale: 0, prop: 0, pt: 0, pAz: 0, pEl: 0, stow: 0,
};

/**
 * HER GUARD (his pick of 8 October stays: low, side-on, the staff level at her side, its crystal at the foe): her right foot ahead and her left shoulder ahead, hips and shoulders turned against each
 * other; her weight on the back leg; the staff couched low along her right side; her left arm easy, its elbow bent, the hand loosely closed near her hip; her chin up. (The left foot ahead was tried: from the front
 * left, from before and from behind one foot then hides the other.)
 */
export const GUARD: MagePose = {
  ...flat, ...MORE0,
  px: -4.5, py: 0, pz: -8.6, yaw: -4, pitch: 8, roll: 3, twist: -44, bend: 5, side: -4, faceTurn: 0, faceUp: 3, faceTilt: -4,
  lfx: -15, lfy: 2.5, lft: 48, lk: 30, rfx: 16, rfy: -3, rft: -6, rk: -8,
  rhIn: 1, rhx: 10, rhy: -4.5, rhz: -18.5, re: 10, wAz: 2, wEl: -7,
  lhIn: 1, lhx: 5, lhy: 5.5, lhz: -14.5, le: -30,
  open: 0, palmAz: 20, palmEl: 62, light: 0, power: 1, windX: -80,
  ...(A ? { lhIn: 2, lhx: 15, lhy: 15, lhz: 36.5, le: 8, open: 0.5, palmAz: -62, palmEl: 84, light: 1 } : {}),
  // (shoulders nearer square to the foe; `slide`: she has it a little nearer its foot)
  ...(B ? { twist: -20, yaw: -10, bend: 3, rhIn: 2, rhx: 14, rhy: -8, rhz: 43, re: 20, wAz: -91, wEl: 17, slide: 2, lhIn: 3, lhx: -21, lhy: 0, lhz: 0, le: 14 } : {}),
};

/** IN TOWN: at ease, her weight on her left leg and that hip out, the staff stood on the floor beside her and her hand high on it, the other hand on her hip. */
export const TOWN: MagePose = {
  ...flat, ...MORE0,
  px: 0, py: 1.6, pz: -0.7, yaw: -12, roll: -5, twist: 4, side: 7, bend: -3, faceTurn: 4, faceUp: 4, faceTilt: 3,
  lfx: -1.5, lfy: -1.4, lft: 10, lk: 6, rfx: 5, rfy: -2, rft: -26, rk: -18,
  rhIn: 2, rhx: -3, rhy: -24.5, rhz: STAFF.foot + 4.4, slide: -4, wAz: 180, wEl: 90, wRoll: 90, re: 14,
  lhIn: 0, lhx: 1.6, lhy: 2.2, lhz: -16.4, le: -34,
  open: 0.35, palmAz: -70, palmEl: -8, power: 0.6, light: 0, windX: -30,
};

const FR = 1 / 30;
/** Her guard, alive: two breaths, her weight going over and back; twice the power in the crystal swells and she holds it down. Two and four tenths of a second round. */
export const STAND: MageMove = {
  name: 'stands in her guard', rest: GUARD, long: 2.4, loops: true,
  keys: A || B ? breathing() : [
    { at: 0, pose: {} },
    { at: 0.6, pose: { px: -3.8, pz: -9.1, bend: 6.4, lhz: -14, power: 1.5, windX: -130, windZ: 40, rise: 0.12 }, ease: 'io' },
    { at: 1.2, pose: { px: -3, py: 0.4, pz: -8.6, roll: 2, side: -3, lhx: 5.6, lhz: -14.3, wEl: -5 }, ease: 'io' },
    { at: 1.8, pose: { px: -3.9, pz: -9.2, bend: 6.6, lhz: -13.8, power: 1.7, windX: -150, windZ: 60, rise: 0.2 }, ease: 'io' },
    { at: 2.4, pose: {}, ease: 'io' },
  ],
};
/** The same breaths, her arm after her body by two pictures, no two pictures alike: (A) the hand rides on her breath and gives a little under the light; (B) the staff rocks in her hands. */
function breathing(): MageKey[] {
  const n = 24, W = Math.PI * 2, LAG = (2 / 30) / 2.4;
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n, v = u - LAG, breath = (x: number): number => 0.5 - 0.5 * Math.cos(2 * W * x), sway = (x: number): number => 0.5 - 0.5 * Math.cos(W * x);
    return { at: u * 2.4, ease: 'lin' as Ease, pose: {
      px: GUARD.px + 1.5 * sway(u), py: 0.4 * sway(u), pz: GUARD.pz - 0.55 * breath(u), bend: GUARD.bend + 1.5 * breath(u), roll: GUARD.roll - sway(u), side: GUARD.side + sway(u), power: 1 + 0.6 * breath(u), windX: -80 - 60 * breath(u), windZ: 50 * breath(u), rise: 0.18 * breath(u),
      ...(A ? { lhx: GUARD.lhx + 1.3 * sway(v), lhy: GUARD.lhy + 0.5 * Math.sin(W * v), lhz: GUARD.lhz - 0.9 * breath(v) + 0.7 * sway(v), light: 1 + 0.3 * breath(u) } : {}),
      ...(B ? { rhx: GUARD.rhx + 1.3 * sway(v), rhy: GUARD.rhy + 0.3 * sway(v), rhz: GUARD.rhz - 0.9 * breath(v), wAz: GUARD.wAz + 1.6 * Math.sin(W * v), wEl: GUARD.wEl + 2.2 * breath(v) - 1.4 * sway(v) } : {}),
    } };
  });
}
export const STAND_TOWN: MageMove = {
  name: 'stands in town', rest: TOWN, long: 3.2, loops: true,
  keys: [
    { at: 0, pose: {} },
    { at: 0.8, pose: { bend: -1.8, pz: -0.9, windX: -60 }, ease: 'io' },
    { at: 1.6, pose: { py: 1.1, roll: -4, side: 5.6, faceTurn: -4 }, ease: 'io' },
    { at: 2.4, pose: { bend: -1.6, pz: -0.9, windX: -50, windY: 30 }, ease: 'io' },
    { at: 3.2, pose: {}, ease: 'io' },
  ],
};

export interface MageGait { reach: number; kick: number; lean: number; bend: number; sink: number; bob: number; hips: number; counter: number; yaw: number; twist: number; look: number; wide: number; more: (swing: number, step: number) => Partial<MagePose> }
/** How high a foot on its toes has its ankle, tipped by `deg`. */
export const onToes = (deg: number): number => { const a = (deg * Math.PI) / 180, B = MAGE_BUILD; return B.ball * Math.sin(a) - B.ankle * (1 - Math.cos(a)); };
/** THE GAME'S OWN SPEED for a hero, 4.6 tiles a second, in her lengths; her foot on the floor goes back exactly so fast, so it grips. */
export const PACE = 4.6 * (32 / Math.sqrt(2 / 3));
/** How much of a turn of the run each foot is on the floor; how long such a turn takes; how far she comes in it, in tiles (the game chooses her picture by the way she has gone). */
const ON_FLOOR = 0.38, TURN = 32 / 60;
export const STRIDE = 4.6 * TURN;
/** Two steps of a run: the left foot comes down at 0, the right half way. `reach`: how far ahead of her a foot comes down (it leaves the floor as far behind as the pace asks). */
export function runOf(name: string, rest: MagePose, g0: MageGait, period = TURN, pace = PACE): MageMove {
  const ST = ON_FLOOR, n = 20, g = { ...g0, push: pace * ST * period - g0.reach };
  const foot = (phase: number): { x: number; z: number; p: number } => {
    const ph = ((phase % 1) + 1) % 1;
    if (ph < ST) { const u = ph / ST, p = u < 0.22 ? -10 * (1 - u / 0.22) : 42 * ((u - 0.22) / 0.78) ** 2; return { x: g.reach - (g.reach + g.push) * u, z: p > 0 ? onToes(p) : 0, p }; }
    const v = (ph - ST) / (1 - ST), go = v * v * (3 - 2 * v), p = v < 0.25 ? 42 + 26 * (v / 0.25) : Math.max(-10, 68 - 78 * ((v - 0.25) / 0.6));
    return { x: -g.push + (g.reach + g.push) * go, z: g.kick * Math.sin(Math.PI * v ** 0.72) + onToes(42) * Math.max(0, 1 - v * 3), p };
  };
  const keys: MageKey[] = Array.from({ length: n + 1 }, (_, i) => {
    const ph = i / n, turn = Math.cos(ph * Math.PI * 2), l = foot(ph), r = foot(ph + 0.5);
    return { at: ph * period, ease: 'lin' as Ease, pose: {
      px: 0, py: 0, pz: -g.sink - g.bob * Math.cos((2 * ph - ST) * Math.PI * 2), yaw: g.yaw - g.hips * turn, pitch: g.lean, roll: 2.4 * Math.cos((ph - ST / 2) * Math.PI * 2),
      twist: g.twist + (1 + g.counter) * g.hips * turn, bend: g.bend + 1.4 * Math.cos(ph * Math.PI * 4), side: 0, faceTurn: 0, faceUp: g.look, faceTilt: 0,
      lfx: l.x, lfy: -MAGE_BUILD.stance + g.wide, lfz: l.z, lfp: l.p, lft: 2, lk: 4, rfx: r.x, rfy: MAGE_BUILD.stance - g.wide, rfz: r.z, rfp: r.p, rft: -4, rk: -4,
      ...g.more(turn, (ph * 2) % 1),
    } };
  });
  return { name, rest, keys, long: period, loops: true, pace };
}
/** HOW SHE RUNS: long strides, leaning into it, the staff level at her right side with its crystal ahead, her left arm swinging easily and close, the hand loosely closed: everything loose on her streams. */
export const RUN: MageMove = runOf('runs', GUARD, {
  reach: 17, kick: 11, lean: 13, bend: 6, sink: 4.6, bob: 1.5, hips: 9, counter: 0.6, yaw: -14, twist: -4, look: 2, wide: 2.2,
  more: (swing, step) => ({
    rhIn: 0, rhx: 1.5, rhy: -4.5, rhz: -19 + 0.9 * Math.cos(step * Math.PI * 2), re: 4, wAz: 4, wEl: 4 + swing * 2.5,
    lhIn: 0, lhx: 3.5 - 7.5 * swing, lhy: 3.2, lhz: -17.5 + 1.8 * swing * swing - 1.2 * swing, le: -6, open: 0, palmAz: 90, palmEl: 0,
    light: 0, power: 1.3, windX: 0, windY: 0, windZ: 20,
    // (A: the hand keeps its height and its way while she goes up and down under it: the elbow takes the steps)
    ...(A ? { lhIn: 2, lhx: 18 + 0.5 * swing, lhy: 12.5, lhz: 38 + 0.35 * Math.cos((step - 0.15) * Math.PI * 2), le: 10, open: 0.5, palmAz: -62, palmEl: 86, light: 1.15 } : {}),
    // (B: held before her chest, rocking with her shoulders two pictures after them)
    ...(B ? { rhIn: 2, rhx: 17 + 0.8 * swing, rhy: -7.5 + 0.8 * swing, rhz: 44 + 1.1 * Math.cos((step - 0.3) * Math.PI * 2), re: 22, wAz: -90 + 4 * swing, wEl: 17 + 2.5 * Math.cos((step - 0.25) * Math.PI * 2), slide: 2, lhIn: 3, lhx: -21, lhy: 0, lhz: 0, le: 16 } : {}),
  }),
});
/** THE SAME RUN WITH BOTH HANDS ON THE STAFF, low across her: between two casts she makes as she goes she never lets go of it (godot/scripts/first/mage.gd). */
export const RUN_HOLD: MageMove = runOf('runs, both hands on it', GUARD, {
  reach: 17, kick: 11, lean: 13, bend: 7, sink: 4.6, bob: 1.5, hips: 7, counter: 0.5, yaw: -12, twist: -16, look: 2, wide: 2.2,
  more: (swing, step) => ({
    rhIn: 0, rhx: 4, rhy: 0.5, rhz: -18 + 0.9 * Math.cos(step * Math.PI * 2), re: 8, wAz: 24 + 2 * swing, wEl: 10 + swing * 2, slide: 4,
    lhIn: 3, lhx: 12, lhy: 0, lhz: 0, le: -10, open: 0, light: 0, power: 1.5, windX: 0, windY: 0, windZ: 20,
  }),
});
/** In town she goes at the same pace, upright, the staff carried at her side, its head up a little. */
export const RUN_TOWN: MageMove = runOf('runs in town', TOWN, {
  reach: 17, kick: 9, lean: 7, bend: 2, sink: 4.4, bob: 1.3, hips: 8, counter: 0.5, yaw: -6, twist: 0, look: 2, wide: 2.2,
  more: (swing, step) => ({
    rhIn: 0, rhx: 4, rhy: -7, rhz: -17 + 0.8 * Math.cos(step * Math.PI * 2), re: 0, wAz: -3, wEl: 24 + swing * 3, wRoll: 0, slide: 0,
    lhIn: 0, lhx: 1 - 8 * swing, lhy: 3, lhz: -21 + 2.5 * Math.abs(swing), le: 0, open: 0, palmAz: 90, palmEl: 0,
    light: 0, power: 0.7, windX: 0, windY: 0, windZ: 10,
  }),
});

/** Where the staff is: its foot, the grip, the fork its crystal sits in, the crystal's middle and its tip. */
export function staffOf(s: Skeleton, slide = 0): { foot: V3; grip: V3; fork: V3; crystal: V3; tip: V3; way: V3 } {
  const w = norm(s.point), at = (k: number): V3 => [s.handR[0] + w[0] * k, s.handR[1] + w[1] * k, s.handR[2] + w[2] * k];
  return { foot: at(-STAFF.foot + slide), grip: s.handR, fork: at(STAFF.fork + slide), crystal: at(STAFF.crystal + slide), tip: at(STAFF.tip + slide), way: w };
}
void FR;
