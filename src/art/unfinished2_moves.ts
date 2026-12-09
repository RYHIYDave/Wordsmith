// THE UNFINISHED MADE AGAIN, HIS MOVES (art/unfinished2_sculpt.ts is his body; docs/mockups/unfinished_redo/README.md his words).
// Each list a moment at a time, on the fight's own beats (godot/scripts/act1/unfinished.gd UF2): BIG WIND-UP, LIGHTNING STRIKE (his
// rulebook's Movement 9), as wild as it will go (Animations 1, and his word of 8 Dec 2026: “And animations being over the top, then
// reigned back if they are too crazy”). His opening, his word of the same day: “I want him to be in the wall as you walk up and tears
// himself out to start the fight.  And I want it to be cool and cinematic”, and “Anywhere the rough rock is on his body I want to be in
// the wall before he breaks out”: asleep in the wall, only his carved body out of it; the fire waking; his rock arm and legs torn out of
// the cliff; down onto the floor; his roar.
import { UF_STAND } from './unfinished2_sculpt';
import type { Rubble, UfPose } from './unfinished2_sculpt';
import type { V3 } from './skeleton';

type Ease = 'io' | 'in' | 'out' | 'lin';
type Key = [number, Partial<UfPose>, Ease?];
type Full = UfPose & { wallFire: number; fall: number; crack: number; swing: V3; elbowR: V3; elbowL: V3; wristR: number; wristL: number; rollR: number; rollL: number };

const ease = (e: Ease, k: number): number => {
  const t = Math.max(0, Math.min(1, k));
  if (e === 'in') return t * t * t;
  if (e === 'out') return 1 - (1 - t) ** 3;
  if (e === 'lin') return t;
  return t * t * (3 - 2 * t);
};
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** A tile, his own lengths (art/new_mobs3.ts TILE3). */
export const TILE = 39.191835884530846;
const ELB_R: V3 = [-0.45, -0.9, -0.1];
const ELB_L: V3 = [-0.45, 0.9, -0.1];
const BASE: Full = { ...UF_STAND, wallFire: 0, fall: 0, crack: 0, swing: [0, 0, 0], elbowR: ELB_R, elbowL: ELB_L, wristR: UF_STAND.wristR ?? 10, wristL: UF_STAND.wristL ?? 10, rollR: UF_STAND.rollR ?? 80, rollL: UF_STAND.rollL ?? 80 };
const NUMS = ['breath', 'lean', 'twist', 'tilt', 'headUp', 'headTurn', 'fistR', 'fistL', 'wristR', 'wristL', 'rollR', 'rollL', 'glow', 'wallFire', 'fall', 'crack'] as const;
const VECS = ['hip', 'handR', 'handL', 'footR', 'footL', 'swing', 'elbowR', 'elbowL'] as const;

/** Keys made whole: each states only what changes from the one before. */
function keys(list: Key[], from: Partial<UfPose> = {}): [number, Full, Ease][] {
  let cur: Full = { ...BASE, ...from } as Full;
  return list.map(([t, p, e]) => {
    cur = { ...cur, ...p } as Full;
    return [t, cur, e ?? 'io'];
  });
}

/** Between the keys at `t`. A foot moved along the floor between two keys is lifted on its way (FEET GRIP THE FLOOR: it steps). */
function tween(ks: [number, Full, Ease][], t: number): Full {
  if (t <= ks[0][0]) return { ...ks[0][1] };
  for (let i = 1; i < ks.length; i++) {
    const [t1, b, e] = ks[i];
    if (t > t1 && i < ks.length - 1) continue;
    const [t0, a] = ks[i - 1];
    const k = ease(e, (t - t0) / Math.max(1e-6, t1 - t0));
    const out: Full = { ...b };
    const o = out as unknown as Record<string, unknown>;
    for (const n of NUMS) o[n] = (a[n] as number) + ((b[n] as number) - (a[n] as number)) * k;
    for (const n of VECS) o[n] = lerpV(a[n] as V3, b[n] as V3, k);
    for (const f of ['footR', 'footL'] as const) {
      const fa = a[f];
      const fb = b[f];
      if (fa[2] === 0 && fb[2] === 0 && Math.hypot(fb[0] - fa[0], fb[1] - fa[1]) > 6) {
        const v = out[f];
        out[f] = [v[0], v[1], v[2] + 16 * Math.sin(Math.PI * k)];
      }
    }
    return out;
  }
  return { ...ks[ks.length - 1][1] };
}

/** A list: its name as the game knows it, its pace, how many pictures, and each picture's pose. */
export interface UfList {
  name: string;
  fps: number;
  n: number;
  at: (i: number) => Partial<UfPose>;
  /** Pictures from in front only (his wall's). */
  frontOnly?: boolean;
}

// =========================================================================================================================
// STANDING: he breathes, his weight shifting, the fire in him pulsing; his head turning a little
const idle = (i: number): Partial<UfPose> => {
  const ph = (i / 24) * Math.PI * 2;
  const br = 0.5 - 0.5 * Math.cos(ph);
  return {
    breath: br,
    hip: [0, Math.sin(ph) * 1.2, -1.4 * br],
    headTurn: 4 * Math.sin(ph),
    headUp: 1.5 * Math.sin(ph * 2),
    handR: addV(UF_STAND.handR, [0, -1.5 * br, -1.6 * br]),
    handL: addV(UF_STAND.handL, [0, 1.5 * br, -1.6 * br]),
    glow: 1 + 0.14 * Math.sin(ph * 2),
    swing: [Math.sin(ph) * 3, 0, 0],
  };
};

// WALKING: grinding and heavy, a statue made to walk; every step sinks and shudders; feet planted where they land
/** His walk's speed, his own lengths a second (1.45 tiles a second, the fight's pace; his word, 8 Dec 2026, of 0.9: “And his walk is
 * too slow”), his two steps 2 s round. */
export const WALK_V = 1.45 * TILE;
const CYCLE = 2.0;
const STRIDE = WALK_V * CYCLE;
export const walkPose = (ph: number): Full => {
  const foot = (p: number, base: V3, s: number): V3 => {
    const q = ((p % 1) + 1) % 1;
    if (q < 0.6) return [base[0] + STRIDE * (0.3 - q), base[1], 0];
    const k = (q - 0.6) / 0.4;
    const e = k * k * (3 - 2 * k);
    return [base[0] + STRIDE * (-0.3 + 0.6 * e), base[1] + s * 6 * Math.sin(Math.PI * k), 24 * Math.sin(Math.PI * Math.min(1, k * 1.15))];
  };
  const a = Math.PI * 2 * ph;
  const land = Math.abs(Math.sin(a));
  return {
    ...BASE,
    footR: foot(ph, [12, -36, 0], -1),
    footL: foot(ph + 0.5, [2, 40, 0], 1),
    hip: [2, -5 * Math.sin(a), -6 + 6 * land],
    lean: 10 + 2 * land,
    tilt: -5 * Math.sin(a),
    twist: -8 * Math.cos(a),
    headUp: -2,
    headTurn: 3 * Math.cos(a),
    handR: addV(UF_STAND.handR, [-24 * Math.cos(a), 0, 6 * Math.abs(Math.cos(a))]),
    handL: addV(UF_STAND.handL, [24 * Math.cos(a), 0, 6 * Math.abs(Math.cos(a))]),
    glow: 1 + 0.25 * Math.max(0, 1 - land * 4),
    swing: [-10 - 6 * Math.cos(a * 2), 0, 0],
  };
};
const walk = (i: number): Partial<UfPose> => walkPose(i / 24);

const SET_OFF = keys([[0, {}], [0.6, walkPose(0)]]);
const HALT = keys([[0, walkPose(0)], [0.6, {}]], {});

// THE FIST SLAM, his blow (2.4 s; it lands at 1.30): the statue's fist drawn up over and behind his head, his whole body wound back
// and held, trembling; then down in a flash into the floor before him, his weight thrown after it; held there; drawn back up.
export const SLAM_HIT = 1.3;
/** Where the fist comes down, tiles before him and to his left (his right is less than 0). */
export const SLAM_AT: [number, number] = [82 / TILE, -50 / TILE];
const SLAM = keys([
  [0, {}],
  [0.35, { lean: 12, twist: -12, hip: [0, 0, -5], handR: [-10, -92, 64], handL: [30, 92, 70], headUp: -4, wristR: 0, glow: 1.15 }],
  [1.1, { lean: -14, twist: -36, tilt: 7, hip: [-10, 4, -4], handR: [-36, -54, 274], handL: [52, 104, 124], headUp: 16, wristR: -48, rollR: 95, glow: 1.8 }, 'out'],
  [1.22, { lean: -16, twist: -38, hip: [-11, 4, -5], handR: [-40, -52, 278], headUp: 18, wristR: -52, glow: 1.95 }],
  // (HIS WORD, 8 Dec 2026: “He’s what, 30ft tall, weighs as much as a building, yet he throws these little baby punches into the
  // ground”: the fist DRIVEN INTO the terrace, all of him crashing down after it, a stamp forward under it, the other arm flung back)
  [1.3, { lean: 44, twist: 22, tilt: -6, hip: [18, -6, -34], handR: [82, -50, -4], handL: [-22, 104, 112], footR: [30, -44, 0], headUp: -16, wristR: 30, glow: 2.3 }, 'in'],
  [1.37, { hip: [19, -6, -40], lean: 46 }, 'out'],
  [1.72, { lean: 40, hip: [16, -5, -32], handR: [80, -50, -2], wristR: 22, glow: 1.6 }],
  [2.4, { ...BASE }],
]);

// THE STOMP (2.5 s; down at 1.30): his weight thrown onto his left leg, his right knee hauled up high, arms flung wide, held; then the
// foot driven down through the terrace, all of him dropping after it.
export const STOMP_HIT = 1.3;
export const STOMP_AT: [number, number] = [46 / TILE, -40 / TILE];
const STOMP = keys([
  [0, {}],
  [0.3, { hip: [0, 6, -6], tilt: 6, lean: 4, handR: [24, -104, 90], handL: [10, 100, 80] }],
  [1.1, { hip: [-6, 10, 10], tilt: 11, lean: -12, headUp: 12, footR: [34, -42, 88], handR: [20, -132, 178], handL: [4, 132, 168], wristR: -38, wristL: -38, glow: 1.8 }, 'out'],
  [1.22, { footR: [36, -42, 94], hip: [-7, 10, 12], glow: 1.95 }],
  // (the foot DRIVEN THROUGH the terrace, all of him dropping onto it, both fists slammed down with it)
  [1.3, { footR: [46, -40, -4], hip: [10, 0, -32], tilt: -4, lean: 26, headUp: -14, handR: [44, -104, 40], handL: [34, 108, 36], wristR: 25, wristL: 25, glow: 2.3 }, 'in'],
  [1.37, { hip: [11, 0, -38] }, 'out'],
  [1.8, { hip: [8, 0, -24], lean: 20, glow: 1.5 }],
  [2.5, { ...BASE }],
]);

// THE THROW (3.3 s), a THROW and not a blow (his word, 8 Dec 2026, of the first: “The block throw is bad.  It’s just the hammerfist
// with a stone in his hand.  This isn’t that difficult.”). Down onto his hands, fingers into the terrace; a block of it RIPPED UP
// (0.85) to his chest; swung onto his carved right hand and back past his shoulder, his whole body twisting away from the hero, his
// weight sunk onto his back leg, his left knee lifted and his left arm pointing at the hero, his head turned round to keep him in
// sight: COCKED, held, trembling (1.5). Then THE WHIP: the left foot stamped down a stride ahead, the hips and shoulders wrenched
// round, the arm flung round beside his head and out IN FRONT, the block let go at full stretch (2.0), high and forward; the arm
// FOLLOWING THROUGH across his body to his left hip, his back foot dragged after it; held in the throw; up again.
export const HURL_TEAR = 0.85;
export const HURL_GO = 2.0;
/** The block's half size, his own lengths (a tile across). */
export const HURL_HALF = 19;
/** Where his hand is as he lets go, his own lengths before him, to his left, up (the block's middle, just let go, is godot UF_2 hurl
 * "from", in tiles: [2.9, -1.1, 5.6]). */
export const HURL_FROM: V3 = [128, -26, 198];
const HURL = keys([
  [0, {}],
  // (down onto the block cut in the terrace: both hands open, driven in at its foot, the fingers under it, the palms up)
  [0.45, { lean: 44, hip: [10, 0, -32], handR: [62, -27, 8], handL: [62, 27, 8], fistR: 0.1, fistL: 0.1, rollR: 0, rollL: 0, wristR: 0, wristL: 0, headUp: -16, glow: 1.2 }],
  // (the fingers curled up round its edges: gripped)
  [0.62, { lean: 46, hip: [10, 0, -35], handR: [62, -27, 6], handL: [62, 27, 6], fistR: 0.35, fistL: 0.35 }],
  // (RIPPED UP to his chest, resting on both palms)
  [0.85, { lean: 20, hip: [6, 0, -14], handR: [58, -27, 74], handL: [58, 27, 74], headUp: -2, glow: 1.4 }, 'out'],
  // (his left lets go and rises to point at the hero, nearly straight, its elbow under it (his word, 8 Dec 2026: “The off throwing
  // arm bends in a very weird way”); his right turns under the block, its weight on his palm, and swings it back)
  [1.0, { elbowL: [-0.2, 0.6, -0.8], lean: 12, twist: -14, hip: [0, -3, -10], handR: [36, -50, 110], handL: [70, 60, 110], fistL: 0.1, rollR: 0, rollL: 110, wristR: -10, glow: 1.45 }],
  [1.15, { elbowL: [0, 0.5, -0.85], lean: 4, twist: -32, hip: [-4, -6, -8], handR: [-20, -96, 150], handL: [118, 60, 130], elbowR: [-0.4, -0.8, -0.45], rollR: -60, wristR: -30, headTurn: 22, glow: 1.5, footR: [-8, -42, 0] }],
  // (COCKED: the block on his palm behind his shoulder, the wrist bent right back under it)
  [1.5, { lean: -14, twist: -64, tilt: -6, hip: [-12, -8, -10], handR: [-86, -98, 188], handL: [158, 40, 150], elbowR: [-0.45, -0.75, -0.5], elbowL: [0.1, 0.45, -0.9], rollR: -45, wristR: -55, headTurn: 50, headUp: 6, footL: [30, 44, 28], fistL: 0.15, glow: 1.9 }, 'out'],
  [1.8, { elbowL: [0.1, 0.45, -0.9], handL: [160, 40, 152], rollR: -45, handR: [-92, -100, 192], footL: [32, 44, 32], hip: [-13, -8, -11], wristR: -58, glow: 2.0 }],
  // (THE WHIP: round beside his head, the wrist still back)
  [1.92, { lean: 10, twist: 0, tilt: 0, hip: [10, 0, -14], handR: [22, -120, 232], handL: [44, 78, 122], footL: [62, 46, 0], headTurn: 10, headUp: 2, elbowR: [-0.1, -0.9, 0.3], elbowL: [-0.6, 0.5, -0.6], rollR: -60, wristR: -40, fistL: 0.8 }, 'in'],
  // (LET GO at full stretch, the wrist snapping through, the hand open after it)
  [2.0, { elbowL: [-0.7, 0.4, -0.6], lean: 24, twist: 34, hip: [18, 4, -20], handR: HURL_FROM, handL: [22, 86, 114], headTurn: -14, headUp: -2, rollR: 110, wristR: 35, fistR: 0.08, glow: 2.1 }, 'lin'],
  [2.14, { elbowL: [-0.7, 0.4, -0.6], lean: 34, twist: 50, hip: [20, 6, -24], handR: [98, 48, 80], elbowR: [0.3, -0.5, -0.8], handL: [12, 92, 102], footR: [-4, -40, 14], headUp: -8, rollR: 90, wristR: 50, fistR: 0.3, glow: 1.8 }, 'out'],
  [2.6, { elbowL: [-0.6, 0.5, -0.6], handL: [14, 94, 96], lean: 30, twist: 44, hip: [18, 6, -21], footR: [16, -34, 0], wristR: 35, fistR: 0.5, glow: 1.4 }],
  [3.3, { ...BASE }],
]);
/** (THE WHIP: the palm turned from under the block to behind it as the arm comes round, pushing it out: two frames) */
const hurlRoll = (t: number): Partial<UfPose> => {
  if (t <= 1.92 || t >= 2.0) return {};
  const R: [number, number][] = [[1.92, -60], [1.933, 90], [1.967, 118], [2.0, 110]];
  for (let k = 1; k < R.length; k++) if (t <= R[k][0]) return { rollR: R[k - 1][1] + ((R[k][1] - R[k - 1][1]) * (t - R[k - 1][0])) / (R[k][0] - R[k - 1][0]) };
  return {};
};
/** (cocked, trembling with the weight of it) */
const hurlTremble = (t: number, p: Full): Partial<UfPose> => {
  if (t < 1.5 || t > 1.84) return {};
  const k = Math.sin(((t - 1.5) / 0.34) * Math.PI);
  const j = (a: number): number => Math.sin(t * a) * k;
  return { hip: addV(p.hip, [j(83) * 1.0, j(97) * 1.2, j(71) * 1.0]), handR: addV(p.handR, [j(89) * 2, j(79) * 1.6, j(101) * 2.2]), headTurn: p.headTurn + j(61) * 2 };
};
const hurlBlock = (t: number): UfPose['block'] => {
  if (t < 0.48 || t >= HURL_GO) return undefined;
  // (cut in the terrace as his hands are driven under it, prised up out of it; then FIXED IN HIS RIGHT HAND, against its palm, turning only as his wrist
  // does: his rulebook's Movement 10, “What a hand holds is fixed in it and never slides or swings freely about it”)
  const k = Math.max(0, Math.min(1, (t - 0.6) / 0.25));
  return { c: [62, 0, 4], half: HURL_HALF, deg: 0, held: true, rise: k * k * (3 - 2 * k) };
};

// THE ROCKSLIDE (3.4 s; his fists come down at 1.60, the hill's second wave of boulders at 2.16): a giant's DOUBLE HAMMERFIST, on the
// Brawler's own (dev/veteran_moves.ts HAMMERFIST; his word, 8 Dec 2026, of the first: “The two handed slam is really bad.  Use the
// hammerfist from the brawler as a reference”). THE GATHER: sunk deep, both arms flung down and back. THE HEAVE: up off his feet,
// the arms swung up past his face. THE HANG, HELD: both fists clasped together high over and behind his head, his back arched right
// back, his chest open, his knees drawn up, trembling. THE SLAM, in two frames: he jackknifes and drops, the clasped fists brought
// down in one great arc to the floor before his feet as he lands, deep. Held there in the wreck of it, the weight of it, as the hill
// answers; then risen.
export const SLIDE_HITS = [1.6, 2.16];
/** (his clasped fists: the carved one and the boulder of a fist side by side, touching) */
const CL = (f: number, u: number, spread = 1): [V3, V3] => [[f, -11 * spread, u], [f, 14 * spread, u]];
/**
 * THE ARC his clasped fists swing through (his word, 8 Dec 2026, of the first try: “Why don’t his go behind his head?  Are they not
 * allowed to?  The swing is an arc, not a straight up and down motion.”): round his shoulders from far behind his head, over the top,
 * out before him, and down into the floor. `a` degrees round from straight before him, up through over his head to behind it.
 */
export const ARC = { f: 5, u: 165, rf: 105, ru: 110 };
const onArc = (deg: number): [V3, V3] => {
  const a = (deg * Math.PI) / 180;
  return CL(ARC.f + ARC.rf * Math.cos(a), ARC.u + ARC.ru * Math.sin(a));
};
/** (elbows up by his ears, out to each side: his fists behind his head; out and back: his arms driven down) */
const UP_R: V3 = [0.35, -0.75, 0.9];
const UP_L: V3 = [0.35, 0.75, 0.9];
const DN_R: V3 = [-0.4, -0.9, 0.1];
const DN_L: V3 = [-0.4, 0.9, 0.1];
const SLIDE = keys([
  [0, {}],
  // (THE GATHER: sunk deep, his fists clasped low before him; his word: “Start in front, hands arc back behind his head, then arc
  // forward to the ground.”)
  [0.3, { hip: [-4, 0, -22], lean: 20, twist: 0, headUp: 14, handR: onArc(-40)[0], handL: onArc(-40)[1], fistR: 1, fistL: 1, rollR: 90, rollL: 90, wristR: 10, wristL: 10, glow: 1.2 }],
  [0.56, { hip: [-5, 0, -26], lean: 22, headUp: 16, handR: onArc(-44)[0], handL: onArc(-44)[1] }],
  // (THE BACKSWING, round the arc, up past his face and over his head to behind it, as he heaves up off his feet)
  [0.68, { hip: [-2, 0, -12], lean: 12, headUp: 14, handR: onArc(0)[0], handL: onArc(0)[1], elbowR: [0.1, -0.9, 0.2], elbowL: [0.1, 0.9, 0.2] }],
  [0.8, { hip: [2, 0, 4], lean: 2, headUp: 12, handR: onArc(48)[0], handL: onArc(48)[1], elbowR: [0.3, -0.85, 0.6], elbowL: [0.3, 0.85, 0.6], glow: 1.5, breath: 1 }],
  [0.92, { hip: [3, 0, 16], lean: -8, headUp: 14, handR: onArc(92)[0], handL: onArc(92)[1], elbowR: UP_R, elbowL: UP_L, footR: [12, -38, 8], footL: [-4, 42, 8], glow: 1.7 }],
  [1.05, { hip: [0, 0, 20], lean: -16, headUp: 18, handR: onArc(124)[0], handL: onArc(124)[1], footR: [10, -37, 13], footL: [-6, 41, 13] }],
  [1.18, { hip: [-2, 0, 22], lean: -22, headUp: 22, handR: onArc(144)[0], handL: onArc(144)[1], footR: [8, -36, 16], footL: [-8, 40, 16], wristR: -38, wristL: -38, glow: 2.0 }, 'out'],
  [1.46, { hip: [-3, 0, 23], lean: -27, headUp: 26, handR: onArc(152)[0], handL: onArc(152)[1], wristR: -42, wristL: -42, glow: 2.25 }],
  // (THE BLOW: round the arc in a flash, the body thrown after it, down as the fists land)
  [1.5, { hip: [4, 0, 20], lean: -12, headUp: 14, handR: onArc(96)[0], handL: onArc(96)[1], glow: 2.3 }, 'lin'],
  [1.533, { hip: [10, 0, 10], lean: 10, headUp: 0, handR: onArc(36)[0], handL: onArc(36)[1], elbowR: [0.2, -0.9, 0.4], elbowL: [0.2, 0.9, 0.4], footR: [12, -38, 8], footL: [-4, 42, 8] }, 'lin'],
  [1.567, { hip: [15, 0, -10], lean: 30, headUp: -8, handR: onArc(-24)[0], handL: onArc(-24)[1], elbowR: DN_R, elbowL: DN_L, footR: [13, -38, 3], footL: [-3, 42, 3], wristR: 26, wristL: 26 }, 'lin'],
  [1.6, { hip: [18, 0, -30], lean: 40, headUp: -10, handR: CL(92, 18, 1.1)[0], handL: CL(92, 18, 1.1)[1], footR: [14, -38, 0], footL: [-2, 42, 0], glow: 2.4, breath: 0 }, 'lin'],
  [1.7, { hip: [19, 0, -37], lean: 41 }, 'out'],
  [2.16, { hip: [18, 0, -33], lean: 39, glow: 1.9 }],
  [2.3, { hip: [18, 0, -34], lean: 39, wristR: 20, wristL: 20, glow: 1.6 }],
  [3.4, { ...BASE }],
]);
/** (the hang, trembling with the strain of it) */
const slideTremble = (t: number, p: Full): Partial<UfPose> => {
  if (t < 1.18 || t > 1.5) return {};
  const k = Math.sin(((t - 1.18) / 0.32) * Math.PI);
  const j = (a: number): number => Math.sin(t * a) * k;
  return { hip: addV(p.hip, [j(83) * 1.0, j(97) * 1.4, j(71) * 1.0]), handR: addV(p.handR, [j(89) * 1.6, j(79) * 1.2, j(101) * 2]), handL: addV(p.handL, [j(89) * 1.6, j(79) * 1.2, j(101) * 2]), headTurn: p.headTurn + j(61) * 3 };
};

// STRUCK: jolted back, the fire flaring
const REEL = keys([
  [0, {}],
  [0.08, { lean: -6, hip: [-6, 0, 2], headUp: 8, glow: 1.6, twist: 6 }, 'out'],
  [0.43, { ...BASE }],
]);

// =========================================================================================================================
// IN THE WALL, ASLEEP, AND TEARING OUT. The wall he is in: rough rock of the cliff over all of him that is still raw (his belly, his
// legs, his left arm), his carved body out of it. Pieces of it, his own lengths: where each lies, its half size, when it breaks off and
// which way it is thrown.
interface Piece { c: V3; half: V3; at: number; v: V3; spin: number }
/** A slab's own angle and its slanted cuts (his word, 8 Dec 2026, of the wall he sleeps in: “Im being told the blocks are too square.  And they don’t need grass on top”). */
function rough(i: number, p: Piece): { yaw: number; chamfer: { n: V3; d: number }[] } {
  const r = (n: number): number => hash(i, n, 131);
  const yaw = (r(1) - 0.5) * 26;
  const sx = (r(2) - 0.5) * 0.6;
  const sy = (r(3) - 0.5) * 0.6;
  const top = { n: [sx, sy, 1] as V3, d: p.half[2] * (0.78 + r(4) * 0.18) };
  const cx = r(5) < 0.5 ? 1 : -1;
  const cy = r(6) < 0.5 ? 1 : -1;
  const corner = { n: [cx, cy, 0.25] as V3, d: Math.min(p.half[0], p.half[1]) * (1.05 + r(8) * 0.25) };
  return { yaw, chamfer: [top, corner] };
}
const WALL: Piece[] = [
  // (THE CLIFF'S FACE bulging out round him, in its courses, square to the cliff as its blocks are: the lowest over his feet and shins)
  { c: [8, -60, 23], half: [36, 36, 23], at: 0, v: [160, -150, 200], spin: 160 },
  { c: [10, 0, 23], half: [40, 26, 23], at: 0, v: [170, 10, 180], spin: -150 },
  { c: [6, 56, 23], half: [38, 32, 23], at: 0, v: [150, 150, 200], spin: -170 },
  { c: [-10, 116, 23], half: [24, 30, 23], at: 0, v: [40, 160, 150], spin: 120 },
  { c: [-10, -116, 23], half: [24, 28, 23], at: 0, v: [60, -160, 140], spin: -110 },
  // (the next, over his knees and thighs, and his rock arm's hand)
  { c: [4, -44, 69], half: [32, 34, 23], at: 0, v: [170, -130, 260], spin: 200 },
  { c: [8, 14, 69], half: [36, 30, 23], at: 0, v: [160, 60, 240], spin: -190 },
  { c: [0, 74, 69], half: [32, 30, 23], at: 0, v: [120, 170, 220], spin: 170 },
  { c: [-14, 120, 69], half: [18, 22, 23], at: 0, v: [60, 170, 200], spin: -140 },
  // (the third, over his belly and his rock arm; his carved fist resting on it)
  { c: [2, -20, 119], half: [30, 42, 27], at: 0, v: [140, -40, 300], spin: 150 },
  { c: [-2, 52, 119], half: [30, 28, 27], at: 0, v: [100, 150, 280], spin: -160 },
  { c: [-12, 90, 115], half: [22, 18, 23], at: 0, v: [60, 170, 260], spin: 130 },
  // (behind him, higher: over his rock shoulder, behind his carved one, behind his head)
  { c: [-30, 50, 161], half: [16, 40, 23], at: 0, v: [20, 90, 240], spin: -120 },
  { c: [-34, -30, 161], half: [12, 24, 23], at: 0, v: [-10, -60, 80], spin: 60 },
  { c: [-38, 40, 200], half: [10, 30, 16], at: 0, v: [10, 80, 200], spin: -90 },
  // (the pile's foot, spread wider: low slabs out in front and to either side)
  { c: [40, -30, 12], half: [22, 40, 12], at: 0, v: [150, -60, 120], spin: 110 },
  { c: [40, 44, 12], half: [22, 38, 12], at: 0, v: [140, 80, 120], spin: -110 },
  { c: [16, -150, 14], half: [26, 22, 14], at: 0, v: [60, -150, 100], spin: 90 },
  { c: [16, 156, 14], half: [26, 22, 14], at: 0, v: [50, 150, 100], spin: -90 },
];
/** THE SCREE AT ITS FOOT: offcuts and crumbs, as if the quarrymen had been cutting it already; kicked away as he tears out. */
const SCREE: { c: V3; half: V3; at: number; v: V3; kind: 'wall' | 'brk' }[] = [];
for (let i = 0; i < 22; i++) {
  const r = (n: number): number => hash(i, n, 211);
  const a = -2.2 + (i / 21) * 4.4 + (r(1) - 0.5) * 0.18;
  const out = 62 + r(2) * 26;
  const big = r(3) < 0.3 ? 7 + r(4) * 5 : 3 + r(4) * 3.5;
  const c: V3 = [Math.cos(a) * out * 0.85 + 6, Math.sin(a) * out * 1.9, big * 0.9];
  SCREE.push({ c, half: [big * (0.9 + r(5) * 0.4), big * (0.8 + r(6) * 0.5), big * 0.85], at: 2.95 + r(7) * 0.75, v: [80 + r(8) * 120, Math.sin(a) * 120, 60 + r(9) * 120], kind: r(10) < 0.35 ? 'brk' : 'wall' });
}
const G = 1150;
/** When each piece of the wall breaks off (its order in WALL), on his beats: his arm (2.42), his right leg (3.0), his left (3.62). */
const BREAK_AT = [3.0, 3.62, 3.58, 2.48, 3.04, 2.98, 3.6, 2.4, 2.46, 2.92, 2.38, 2.42, 2.36, 3.72, 2.5, 3.06, 3.66, 3.1, 2.52];
/** How much harder than first drawn the pieces are thrown (his word: “Bigger, more over the top, and less stiff”). */
const THROW = 1.45;
/** Where a piece thrown from `c` at `v` is `dt` after (its middle never under `low`), and how long it flies. */
function flight(c: V3, v: V3, dt: number, low: number): { at: V3; hitT: number } {
  const hitT = (v[2] + Math.sqrt(v[2] * v[2] + 2 * G * Math.max(0, c[2] - low))) / G;
  const fly = Math.min(dt, hitT);
  return { at: [c[0] + v[0] * fly, c[1] + v[1] * fly, Math.max(low, c[2] + v[2] * fly - 0.5 * G * fly * fly)], hitT };
}
/** The wall at `t` seconds into his tearing out (-1: asleep in it). */
function wallAt(t: number): Rubble[] {
  const out: Rubble[] = [];
  WALL.forEach((p, i) => {
    const seed = 300 + i;
    const at = BREAK_AT[i] ?? p.at;
    const axis: V3 = [hash(i, 1, 9) - 0.5, hash(i, 2, 9) - 0.5, hash(i, 3, 9) - 0.5];
    const tilt0 = 0;
    if (t < at) {
      // (shuddering as he strains in it, harder at each heave)
      const heave = t > 0.7 ? Math.min(2.4, (t - 0.7) * 1.6) * (1 + 0.8 * Math.max(0, Math.sin((t - 0.7) * Math.PI / 0.3))) : 0;
      const sh = Math.sin(t * 70 + i * 3) * heave;
      out.push({ c: addV(p.c, [sh, sh * 0.5, 0]), half: p.half, axis, deg: tilt0, kind: 'wall', seed, ...rough(i, p) });
      return;
    }
    // (broken off: flung, falling, rolling to a stop on the floor; then crumbling away)
    const dt = t - at;
    const v: V3 = [p.v[0] * THROW, p.v[1] * THROW, p.v[2] * THROW];
    const low = Math.min(...p.half) * 0.8;
    const fl = flight(p.c, v, dt, low);
    let c = fl.at;
    let k = 1;
    if (dt > fl.hitT) {
      const after = dt - fl.hitT;
      const slide = Math.min(after, 0.25);
      c = [c[0] + v[0] * 0.3 * slide, c[1] + v[1] * 0.3 * slide, low];
      k = Math.max(0, 1 - Math.max(0, after - 0.2) / 0.45);
    }
    if (k > 0.05) {
      const half: V3 = [p.half[0] * k, p.half[1] * k * (dt > fl.hitT ? 0.6 : 1), p.half[2] * k];
      out.push({ c: [c[0], c[1], Math.max(half[2] * 0.8, c[2] * k)], half, axis, deg: tilt0 + p.spin * THROW * Math.min(dt, fl.hitT + 0.1), kind: 'wall', seed, ...rough(i, p) });
      if (dt > fl.hitT) {
        const off = p.half[1] * 0.55 * k;
        out.push({ c: [c[0] + 6, c[1] + off * 1.5, half[2] * 0.8], half: [half[0] * 0.7, half[1] * 0.8, half[2] * 0.8], axis: [axis[1], axis[2], axis[0]], deg: tilt0 + 40, kind: 'brk', seed: seed + 50 });
      }
    }
    // (and the shards it bursts into as it breaks off: flung every way, gone as they hit the floor)
    for (let f = 0; f < 4; f++) {
      const h = (n: number): number => hash(i * 7 + f, n, 77);
      const fv: V3 = [v[0] * 0.6 + (h(1) - 0.3) * 320, v[1] * 0.6 + (h(2) - 0.5) * 360, 120 + h(3) * 320];
      const half0 = 3 + h(4) * 4.5;
      const start: V3 = addV(p.c, [(h(5) - 0.5) * p.half[0], (h(6) - 0.5) * p.half[1], (h(7) - 0.2) * p.half[2]]);
      const ff = flight(start, fv, dt, half0 * 0.8);
      if (dt > ff.hitT + 0.08) continue;
      out.push({ c: ff.at, half: [half0, half0 * (0.7 + h(8) * 0.6), half0 * 0.8], axis: [h(9) - 0.5, h(10) - 0.5, 0.3], deg: 400 * dt * (f % 2 ? 1 : -1), kind: f % 3 ? 'wall' : 'brk', seed: seed * 10 + f });
    }
  });
  // (the scree at its foot: lying; kicked away rolling as his legs come out, gone as it comes down again)
  SCREE.forEach((p, i) => {
    const axis: V3 = [0, 0, 1];
    const yaw = (hash(i, 12, 211) - 0.5) * 70;
    if (t < p.at) {
      out.push({ c: p.c, half: p.half, axis, deg: 0, yaw, kind: p.kind, seed: 700 + i });
      return;
    }
    const ff = flight(p.c, p.v, t - p.at, Math.min(...p.half) * 0.8);
    if (t - p.at > ff.hitT + 0.25) return;
    out.push({ c: ff.at, half: p.half, axis: [hash(i, 13, 211) - 0.5, hash(i, 14, 211) - 0.5, 0.4], deg: 360 * (t - p.at), yaw, kind: p.kind, seed: 700 + i });
  });
  // (grit trickling off the top of the wall as he strains in it)
  if (t > 0) {
    for (let g = 0; g < 12; g++) {
      const h = (n: number): number => hash(g, n, 91);
      const t0 = 0.75 + h(1) * 1.6;
      if (t < t0) continue;
      const start: V3 = [-24 + h(2) * 50, -70 + h(3) * 190, 150 + h(4) * 40];
      const half0 = 2.2 + h(5) * 3;
      const ff = flight(start, [(h(6) - 0.3) * 40, (h(7) - 0.5) * 40, 20], t - t0, half0 * 0.8);
      if (t - t0 > ff.hitT + 0.05) continue;
      out.push({ c: ff.at, half: [half0, half0, half0 * 0.8], axis: [h(8), 0.3, h(9)], deg: 300 * (t - t0), kind: 'wall', seed: 900 + g });
    }
  }
  return out;
}

/** HIM ASLEEP IN THE WALL: his head bowed, his carved fist resting on the rock, the fire in him embers. */
export const DORMANT: Partial<UfPose> = {
  lean: 4,
  headUp: -14,
  handR: [38, -56, 158],
  handL: [-4, 96, 70],
  footR: [4, -32, 0],
  footL: [-4, 36, 0],
  glow: 0.04,
  wallFire: 0,
};
const dormant = (i: number): Partial<UfPose> => {
  const ph = (i / 24) * Math.PI * 2;
  return { ...BASE, ...DORMANT, breath: 0.15 + 0.15 * Math.sin(ph), glow: 0.04 + 0.03 * Math.sin(ph), rubble: wallAt(-1), asleep: true };
};

/** How far forward of where he slept he stands once torn out: a tile and a half (the game puts him there as his tearing out ends). */
export const TEAR_STEP = 1.5 * TILE;
const S = TEAR_STEP;
/**
 * His tearing out, its beats (5.7 s): the fire waking (0.5); three heaves against the rock (0.85, 1.15, 1.45); his first roar (1.85,
 * held, trembling); his rock arm whipped out of the cliff (2.42); his right leg wrenched up out of it (3.0) and stamped down before
 * him (3.22); his left torn out (3.62) and all of him crashing down onto his right fist (3.86); risen; his roar, arms up, fists clenched
 * (4.85, held); settled into his stand a tile and a half out from the wall (5.7).
 */
export const TEAR_LONG = 5.7;
export const TEAR_BEATS = { wake: 0.5, heaves: [0.85, 1.15, 1.45], roar: 1.85, arm: 2.42, legR: 3.0, stomp: 3.22, legL: 3.62, lands: 3.86, roar2: 4.85 };
const TEAR = keys([
  [0, { ...DORMANT }],
  [0.5, { glow: 1.0, wallFire: 0.2 }, 'in'],
  [0.6, { glow: 1.5, headUp: -4 }, 'out'],
  [0.85, { glow: 1.15, wallFire: 0.35, twist: 14, lean: 0, headUp: 6, tilt: 4, breath: 1 }, 'out'],
  [1.15, { twist: -12, tilt: -4, lean: 8, headUp: 2, wallFire: 0.5, breath: 0.2 }],
  [1.45, { twist: 16, tilt: 5, lean: -2, headUp: 12, wallFire: 0.65, breath: 1, glow: 1.4 }],
  [1.62, { twist: 4, lean: 7, headUp: -2, breath: 0.4 }],
  [1.85, { lean: -16, headUp: 34, twist: 0, tilt: 0, glow: 2.0, wallFire: 0.85, breath: 1, handR: [44, -62, 142] }, 'out'],
  [2.15, { lean: -14, headUp: 32, glow: 2.1 }],
  [2.28, { twist: -12, lean: 4, headUp: 10, handL: [-12, 98, 76], glow: 1.7, breath: 0.3 }],
  [2.42, { twist: 30, tilt: 8, handL: [72, 136, 186], fistL: 1, headUp: 2, swing: [-24, -30, 0] }, 'out'],
  [2.62, { twist: 22, tilt: 6, handL: [66, 124, 150], swing: [20, 12, 0] }],
  [2.8, { twist: 6, tilt: -6, lean: 20, hip: [8, -6, -4], handL: [58, 110, 96], handR: [58, -74, 60], headUp: -6, swing: [0, 0, 0] }],
  [3.0, { footR: [30, -40, 58], hip: [10, 8, 2], tilt: 8, lean: 14 }, 'out'],
  [3.22, { footR: [62, -40, 0], hip: [26, 0, -14], lean: 24, tilt: -2, headUp: -8, handR: [76, -84, 50] }, 'in'],
  [3.3, { hip: [27, 0, -18] }, 'out'],
  [3.48, { hip: [30, -8, -6], tilt: -8, lean: 26, twist: -10, handL: [70, 108, 90] }],
  [3.62, { footL: [30, 44, 62], hip: [40, -6, 6], lean: 30, twist: -14 }, 'out'],
  [3.86, { footL: [S - 2, 44, 0], footR: [S + 14, -38, 0], hip: [S + 6, 0, -36], lean: 38, tilt: 0, twist: 4, handR: [S + 58, -62, 14], handL: [S + 40, 108, 50], headUp: -18, glow: 1.6, swing: [10, 0, -10] }, 'in'],
  [3.95, { hip: [S + 7, 0, -40], swing: [-6, 0, 6] }, 'out'],
  [4.45, { hip: [S + 2, 0, -14], lean: 12, headUp: 6, handR: [S + 40, -90, 70], handL: [S + 30, 104, 70], glow: 1.5, swing: [0, 0, 0] }],
  [4.62, { hip: [S, 0, -12], lean: 18, headUp: -6, handR: [S + 22, -100, 88], handL: [S + 22, 104, 88], breath: 0 }],
  [4.85, { hip: [S, 0, 4], lean: -18, headUp: 36, handR: [S + 22, -126, 214], handL: [S + 22, 126, 214], fistR: 1, fistL: 1, glow: 2.5, breath: 1 }, 'out'],
  [5.28, { hip: [S, 0, 2], lean: -16, headUp: 34, glow: 2.4 }],
  [5.7, { ...BASE, hip: [S, 0, 0], footR: [UF_STAND.footR[0] + S, UF_STAND.footR[1], 0], footL: [UF_STAND.footL[0] + S, UF_STAND.footL[1], 0], handR: [UF_STAND.handR[0] + S, UF_STAND.handR[1], UF_STAND.handR[2]], handL: [UF_STAND.handL[0] + S, UF_STAND.handL[1], UF_STAND.handL[2]] }],
]);
/** Trembling with the strain of a roar: what is added to him at `t`. */
const tremble = (t: number, p: Full): Partial<UfPose> => {
  const k = (t > 1.85 && t < 2.2 ? Math.sin(((t - 1.85) / 0.35) * Math.PI) : 0) + (t > 4.85 && t < 5.32 ? Math.sin(((t - 4.85) / 0.47) * Math.PI) : 0);
  if (k <= 0) return {};
  const j = (a: number): number => Math.sin(t * a) * k;
  return {
    hip: addV(p.hip, [j(83) * 1.2, j(97) * 1.6, j(71) * 1.2]),
    headTurn: p.headTurn + j(61) * 4,
    handR: addV(p.handR, [j(89) * 2, j(79) * 2, j(101) * 2.5]),
    handL: addV(p.handL, [j(93) * 2, j(87) * 2, j(73) * 2.5]),
    glow: p.glow + j(41) * 0.2,
  };
};
const tear = (i: number): Partial<UfPose> => {
  const t = i / 30;
  const p = tween(TEAR, t);
  return { ...p, ...tremble(t, p), rubble: wallAt(t), asleep: t < TEAR_BEATS.arm };
};

// =========================================================================================================================
// FALLEN: struck through, the fire flares and cracks run all through him; his last roar; the fire gutters out and he is stone again,
// stiff; he goes over like a felled statue and shatters into great blocks along the floor.
const DIE = keys([
  [0, {}],
  [0.25, { lean: -10, hip: [-8, 0, 0], headUp: 14, glow: 2.4, crack: 0.15, twist: 8 }, 'out'],
  [0.9, { lean: -4, headUp: 24, handR: [30, -120, 150], handL: [20, 120, 140], glow: 2.4, crack: 0.5, breath: 1 }],
  [1.5, { glow: 0.6, crack: 0.8, headUp: 4, handR: [40, -96, 80], handL: [30, 96, 74], lean: 6 }],
  [1.9, { glow: 0.08, crack: 1 }],
  [2.25, { fall: 4 }],
  [3.05, { fall: 70 }, 'in'],
]);
const DIE_SHATTER = 3.05;
interface Shard { at: V3; half: V3; v: V3; kind: 'raw' | 'statue' }
const SHARDS: Shard[] = [];
for (let i = 0; i < 16; i++) {
  const along = 20 + i * 13.5 + (hash(i, 1, 21) - 0.5) * 8;
  const side = (hash(i, 2, 21) - 0.5) * 70;
  const big = 10 + hash(i, 3, 21) * 10 - (i > 12 ? 4 : 0);
  SHARDS.push({ at: [along, side, big * 0.9], half: [big, big * (0.8 + hash(i, 4, 21) * 0.5), big * 0.85], v: [40 + hash(i, 5, 21) * 120, side * 2.2, 120 + hash(i, 6, 21) * 200], kind: along > 90 ? 'statue' : 'raw' });
}
const die = (i: number): Partial<UfPose> => {
  const t = i / 20;
  const p = tween(DIE, t);
  if (t < DIE_SHATTER) return { ...p, rimless: t > 1.9 };
  const dt = t - DIE_SHATTER;
  const rubble: Rubble[] = SHARDS.map((s, k) => {
    const low = Math.min(...s.half) * 0.8;
    const hitT = (s.v[2] + Math.sqrt(s.v[2] * s.v[2] + 2 * G * Math.max(0, s.at[2] - low))) / G;
    const fly = Math.min(dt, hitT);
    const after = Math.max(0, dt - hitT);
    const roll = Math.min(after, 0.3) * 0.4;
    const c: V3 = [s.at[0] + s.v[0] * (fly + roll), s.at[1] + s.v[1] * (fly + roll), Math.max(low, s.at[2] + s.v[2] * fly - 0.5 * G * fly * fly)];
    return { c, half: s.half, axis: [hash(k, 1, 5) - 0.5, hash(k, 2, 5) - 0.5, hash(k, 3, 5) - 0.5], deg: (hash(k, 4, 5) - 0.5) * 60 + 220 * Math.min(dt, hitT + 0.15) * (k % 2 ? 1 : -1), kind: s.kind, seed: 500 + k };
  });
  return { ...p, gone: true, rimless: true, rubble };
};

// =========================================================================================================================
/**
 * HIS OWN TIMES (his word, 8 Dec 2026: “Redo means redo, not reuse”): each move's clock in the fight, laid on its keys (`warp`:
 * pairs of [the fight's second, the keys' second], straight between): a giant's, each wind-up longer than the old boss's, each blow as
 * quick, the weight after it held longer.
 */
const warped = (warp: [number, number][], t: number): number => {
  for (let k = 1; k < warp.length; k++) {
    const [a0, b0] = warp[k - 1];
    const [a1, b1] = warp[k];
    if (t <= a1 || k === warp.length - 1) return b0 + ((b1 - b0) * (t - a0)) / Math.max(1e-6, a1 - a0);
  }
  return t;
};
export const SLAM_WARP: [number, number][] = [[0, 0], [1.42, 1.22], [1.5, 1.3], [1.95, 1.72], [2.75, 2.4]];
export const STOMP_WARP: [number, number][] = [[0, 0], [1.42, 1.22], [1.5, 1.3], [2.0, 1.8], [2.85, 2.5]];
export const SLIDE_WARP: [number, number][] = [[0, 0], [1.71, 1.46], [1.85, 1.6], [2.5, 2.16], [3.85, 3.4]];
const fromKeys = (ks: [number, Full, Ease][], fps: number, extra?: (t: number, p: Full) => Partial<UfPose>, warp?: [number, number][]): ((i: number) => Partial<UfPose>) => (i) => {
  const t = warp ? warped(warp, i / fps) : i / fps;
  const p = tween(ks, t);
  return extra ? { ...p, ...extra(t, p) } : p;
};

/** HIS LISTS, as the game plays them (godot/assets/monsters/lists.json `unfinished2`). */
export const UF2_LISTS: UfList[] = [
  { name: 'idle', fps: 10, n: 24, at: idle },
  { name: 'walk', fps: 12, n: 24, at: walk },
  { name: 'attack', fps: 30, n: 83, at: fromKeys(SLAM, 30, undefined, SLAM_WARP) },
  { name: 'die', fps: 20, n: 100, at: die },
  { name: 'reel', fps: 30, n: 13, at: fromKeys(REEL, 30) },
  { name: 'setOff', fps: 30, n: 18, at: fromKeys(SET_OFF, 30) },
  { name: 'halt', fps: 30, n: 18, at: fromKeys(HALT, 30) },
  { name: 'stomp', fps: 30, n: 86, at: fromKeys(STOMP, 30, undefined, STOMP_WARP) },
  { name: 'hurl', fps: 30, n: 99, at: fromKeys(HURL, 30, (t, p) => ({ ...hurlTremble(t, p), ...hurlRoll(t), block: hurlBlock(t) })) },
  { name: 'rockslide', fps: 30, n: 116, at: fromKeys(SLIDE, 30, (t, p) => slideTremble(t, p), SLIDE_WARP) },
  { name: 'fusedStand', fps: 10, n: 24, at: dormant, frontOnly: true },
  { name: 'tearFree', fps: 30, n: 171, at: tear, frontOnly: true },
];
