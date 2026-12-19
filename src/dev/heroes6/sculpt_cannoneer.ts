// THE CANNONEER, 01 THE HARBOUR BRUTE, REDRAWN ON THE HEROES' BONES (heroes6, 10 Dec 2026). A MOCK-UP: STILL PICTURES FOR THE
// OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His pick of the Cannoneer's ten looks was the Harbour Brute (drawn first in Python: docs/mockups/heroes6_art/cannoneer/).
// His words, 10 Dec 2026: “Harbor brute, but he looks really bad.  You gotta fix his arms and get that cannon hold right”.
//
// SO HE IS SCULPTED AS THE BRAWLER IS (dev/sculpt_veteran.ts, the measure: his rulebook's How art is made 10), the way the
// Gladiator (dev/heroes6/sculpt_crestbearer.ts, on design/heroes6-art-c) was: one body of flesh on the heroes' bones
// (art/skeleton.ts), each muscle melted into the next, what he wears laid over it, lit from the upper left, the friend's crisp
// cyan edge round him. His ARMS are the Brawler's kind of arm (Heroes 6 clean bodies; How art is made 9 real shapes): a round
// shoulder cap, a peaked biceps and a horseshoe of triceps, the elbow, a thick forearm swelling below the elbow and narrowing to
// the wrist, a real hand (Movement 10, real fists and wrists): a fist of fingers, knuckles and a thumb round a grip, or an open
// hand cupped under the barrel, its fingers curled round it. The anchor tattoo on his right forearm.
//
// THE CANNON: a short, heavy iron carronade, fat at the breech, with dull bronze bands (never a gold glow), a cascabel knob at
// its back with a stout spade grip under it, a carrying loop on its top at the balance, trunnions at its sides, and a wide
// muzzle whose bore is plainly seen, the friend's cyan glowing deep inside it and a spark of it at the touch-hole. How he
// holds it (CANNON_HOLDS): A, cradled at his right hip; B, braced on his right shoulder; C, carried low in both hands. Each
// hold is solved on his bones: the gun is placed where his hands and body bear it, and each hand is put on it (`holdOf`).

import type { Ramp } from '../../art/kit';
import { CYAN } from '../../art/kit';
import type { GameView } from '../../art/skin';
import { about, add, buildOf, cross, dot, len, lerp3, mul, norm, solve, standing, sub, trunkOf, elbowFor } from '../../art/skeleton';
import type { Bones, Build, Posed, Skeleton, V3 } from '../../art/skeleton';
import { Sculpt, draw, onBall, onCone } from '../sculpt';
import type { Cone, Drawn, Ell, Prim } from '../sculpt';

// ---------------------------------------------------------------------------------------------
// His colours (none glows but the friend's cyan; nothing the enemy's pink, no gold that shines)

/** Skin: a sailor's, weathered by sun and salt. */
export const SKIN: Ramp = ['#341a22', '#663634', '#a0604a', '#cc8e68', '#ecbe96'];
/** The shirt's two stripes: an off-white and a deep navy. */
export const SHIRT_W: Ramp = ['#3c3852', '#6a6682', '#a4a0b4', '#d8d4d6', '#f4f0ea'];
export const SHIRT_N: Ramp = ['#0c1030', '#161c48', '#232c6a', '#33428e', '#5064b0'];
/** The red knit cap. */
export const CAP: Ramp = ['#2e0612', '#5e0e1e', '#a01c28', '#d43a36', '#f4705a'];
/** Trousers: faded slate-blue duck. */
export const TROUSERS: Ramp = ['#161c2c', '#283248', '#404e6a', '#5e7092', '#8496ba'];
/** Sea boots: black-brown leather. */
export const BOOT: Ramp = ['#0c0a10', '#1a141c', '#2c222c', '#443640', '#5e4c54'];
/** The belt. */
export const BELT: Ramp = ['#1e1010', '#3a2018', '#62402a', '#8a5e3c', '#ac8052'];
/** The cannon's iron: black, a little blue in the light. */
export const GUN_IRON: Ramp = ['#100e16', '#22202c', '#3a3848', '#5c5a6e', '#88869e'];
/** Its bands: dull bronze (never a gold glow). */
export const GUN_BRONZE: Ramp = ['#2a1608', '#4a2a10', '#7a4a1e', '#a8703a', '#c89660'];
/** The spade grip's leather wrap. */
const WRAP: Ramp = ['#100a0c', '#241614', '#3e281e', '#5c3e2c', '#7a583e'];
/** Hair, brows and his short black beard. */
const HAIR: Ramp = ['#08060c', '#141018', '#221a26', '#342836', '#4a3a4a'];
/** The anchor tattoo: old navy ink gone soft in the skin. */
const TATTOO = '#24406a';
const TATTOO_DK = '#1a2c4e';
const EYE = '#120a16';
/** The bore's dark, and the friend's cyan glowing deep in it. */
const BORE = '#06050a';

const sh = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];

// ---------------------------------------------------------------------------------------------
// His build

/** Floor to crown, standing straight (the frame's: his short neck and sloped shoulders bring his crown down a little). */
export const BRUTE_TALL = 64;
/**
 * HOW MUCH BIGGER HE IS DRAWN than he is built (`Sculpt.zoom`). 1: the game's own grain, as every hero. (On 18 Dec 2026 he was
 * drawn 1.45 times bigger; the owner, shown it beside 1.2 and 1.3, said: “Not scaled bigger.  Bigger, shaped like a power
 * lifter.” and “Like not some weird giant, but a guy that looks like he carries barrels of gunpowder all day”. So the zoom is
 * off and his BUILD is made bigger instead: `BRUTE_KIND`.)
 */
/** (A run's own settings, where node gives them.) */
const ENV: Record<string, string | undefined> = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
export const BRUTE_ZOOM = Number(ENV.BRUTE_ZOOM ?? 1);
/**
 * A POWER LIFTER'S BUILD, not a bodybuilder's (18 Dec 2026, the owner's words above): a man who has carried powder barrels all
 * his life. A huge thick trunk, chest and belly one barrel nearly as deep as it is wide, NO narrow waist; heavy traps sloping
 * from a short thick neck out to wide shoulders; a broad thick back; arms like hams; thick hips and thighs, legs like pillars;
 * planted wide. His height as before (a big man's, not a giant's); his head as before (the rulebook's third bigger than life).
 * `heavy` (`BRUTE_KIND`); `brute`: as he was built before. Against the brute: 67 tall (64), his head kept as big; shoulders
 * 1.9 wide (1.5), chest 1.66 round and 1.5 deep (1.44, 1.3), the waist as big as the chest (1.68), no taper; a big belly rounding
 * out in front (its ball 5.6 deep, 2.6) over a broad belt (2.8 deep, 1.55); hips 1.42 (1.2); legs 0.86 long (0.9); limbs 1.85
 * thick (1.5); the muscles' own measures a quarter bigger (`MU`); a neck nearly as wide as his head (4.4 to 4.0 round, 3.3 to
 * 2.8) under traps that start up under his ears (1.8 up the neck, 0.4) and slope 2.7 times a man's (2.2); feet set 1.3 wide
 * (1.15); chin down (his face 3 down, 3 up). THE OWNER'S REFERENCE, 18 Dec 2026 (“Like just a massive dude”), passed on as
 * proportions only: neck as wide as the head, traps from under the ears to the shoulders' points, upper arms as thick as the
 * head is wide, a slab chest and a big solid belly over a broad belt, the waist as wide as the chest, thick thighs, chin down.
 * (A heavier one, 1.84 round, was tried: its left forearm went 1.3 into his chest on the way to the loop, so it is not shown.)
 */
export const BRUTE_KIND = (ENV.BRUTE_KIND ?? 'heavy') as 'brute' | 'heavy';
/** The heavy build's height: a tall man's, a little taller than the brute (his head kept as big as the brute's). */
const HEAVY_TALL = 67;
/**
 * A HARBOUR BRUTE: a dock-hand's bulk, broad and deep through the chest and shoulders, a thick waist with a belly over his
 * belt, heavy legs, long heavy arms (a docker's, made for hauling), limbs thick with muscle; the head big enough to read.
 *
 * THE BIGGEST OF THE HEROES (the owner, 11 Dec 2026, asked what he is known by at a glance: “His sheer size”): taller than the
 * Brawler (the Veteran, 58), and the broadest and heaviest of them all. And A BODY OF HIS OWN (his order to every hero, 11 Dec:
 * “The stances, walks, and even bulk and wireframes need to be unique to each character”; his rulebook's Heroes 1, “A body
 * each”), not the Brawler's V of a man on his toes: a BARREL. Shoulders 1.5 wide and sloped (their drop 2.2 times a man's)
 * round a bull neck (0.72 of a man's) that sinks his head into them; a chest 1.44 round and 1.3 deep running straight down into
 * a waist and belly nearly as big (1.36) and wide hips (1.2); legs a little short for his height (0.9) and thick as posts; long
 * hauling arms (1.14); limbs 1.5 thick; his feet set wide (1.15). HIS WEIGHT SITS LOW, in his belly and hips. The head as big
 * for his height as before (the rulebook's: heads a third bigger than life, and his kept as picked).
 */
/**
 * HIS LEGS, TWO HEAVY LEGS AND NOT A BLOCK (the owner, 18 Dec 2026, of the massive picture: “His ass is huge”): the trousers
 * were one undivided block from his belt to 71 in 100 of his height, his legs stubs under it. His hip joints are set wider
 * (`hips`, 1.5 times), his thighs a little slimmer (`thigh`) and tapering more to the knee (`knee`), the seat shallower
 * (`seat`): his legs now part at about 61 in 100, under a seat 9 to 10 pixels tall; the belt, his height, his feet and
 * everything above the belt as they were. A knee that reads: a lit cap over a dark crease.
 */
const LEGS = BRUTE_KIND === 'heavy' ? { hips: 1.5, thigh: 0.95, knee: 0.9, seat: 0.6, kneeMark: true } : { hips: 1, thigh: 1, knee: 1, seat: 1, kneeMark: false };
export const BRUTE_BUILD: Build = (() => {
  if (BRUTE_KIND === 'heavy') {
    const b = buildOf(HEAVY_TALL, ((1.6 * BRUTE_TALL) / HEAVY_TALL) * 1.18, { shoulders: 1.65, chest: 1.9, depth: 1.5, waist: 1.45, hips: 1.25, legs: 1.0, arms: 0.84, limbs: 1.85, trunk: 0.9, pad: 1.1 });
    return { ...b, hipHalf: b.hipHalf * LEGS.hips, neck: b.neck * 1.5, shoulderDrop: b.shoulderDrop * 5, stance: b.stance * 1.3, legR: [b.legR[0] * 0.76, b.legR[1] * 0.55, b.legR[2] * 0.55] as unknown as Build['legR'] };
  }
  const b = buildOf(BRUTE_TALL, 1.6, { shoulders: 1.5, chest: 1.44, depth: 1.3, waist: 1.36, hips: 1.2, legs: 0.9, arms: 1.14, limbs: 1.5, trunk: 1.04, pad: 1.1 });
  return { ...b, neck: b.neck * 0.72, shoulderDrop: b.shoulderDrop * 2.2, stance: b.stance * 1.15 };
})();
/** How much more muscle than the brute as first built (his arms', traps', chest's and back's own measures grow by it). */
export const MU = BRUTE_KIND === 'heavy' ? 1.24 : 1;
/**
 * HOW MUCH FURTHER OUT THE GUN IS CARRIED on the thicker builds: by how much deeper his chest is than the brute's, so his arms go round his barrel of a chest to the gun, never into it.
 */
export const GUN_OUT = BRUTE_KIND === 'brute' ? 0 : (BRUTE_BUILD.ribDeep - 0.064 * BRUTE_TALL * 1.44 * 1.3) * 1.3;
/** His hands, how big. */
const F = 1.28 * (BRUTE_KIND === 'brute' ? 1 : 1.12);

// ---------------------------------------------------------------------------------------------
// The cannon, in its own measure: `s` along it from the breech's face (toward the muzzle), radii

const GUN_DRAWN = {
  /** Where the knob of the cascabel is, behind the breech, and how big. */
  knobS: -3.6,
  knobR: 1.9,
  /** The breech's base ring, the reinforce (to the trunnions), the chase, the muzzle's swell. */
  baseR: 4.25,
  breechR: 4.0,
  trunS: 8.6,
  chaseR0: 3.5,
  chaseR1: 3.15,
  swellS: 17.6,
  muzzleS: 21.4,
  muzzleR: 3.8,
  boreR: 2.25,
  /** The spade grip under the cascabel: from just under its neck, down and a little back. */
  gripTop: [-2.7, -2.4] as const,
  gripBot: [-4.2, -9.2] as const,
  /** The carrying loop on its top, over the balance (from s0 to s1, standing `up` over the metal). */
  loopS0: 5.6,
  loopS1: 10.4,
  loopUp: 2.3,
};
/**
 * THE GUN MADE TO HIS SIZE (11 Dec 2026): he was made the biggest of the heroes, a ninth again as tall and broader, and the gun
 * with him, every measure of it an eighth bigger, so it is as heavy in his hands as it was drawn.
 */
const GUN_K = 1.12;
export const GUN = Object.fromEntries(Object.entries(GUN_DRAWN).map(([k, v]) => [k, typeof v === 'number' ? v * GUN_K : (v as readonly number[]).map((x) => x * GUN_K)])) as unknown as typeof GUN_DRAWN;
/** The way the gun lies: its breech's centre, along it toward the muzzle, and its own up. */
export interface GunAt {
  c: V3;
  P: V3;
  V: V3;
}
export const gunPt = (g: GunAt, s: number, up = 0, left = 0): V3 => add(g.c, add(mul(g.P, s), add(mul(g.V, up), mul(norm(cross(g.V, g.P)), left))));
/** The middle of the spade grip, and the way it runs (from its foot up to the gun). */
export const spadeOf = (g: GunAt): { a: V3; b: V3; mid: V3; dir: V3 } => {
  const a = gunPt(g, GUN.gripTop[0], GUN.gripTop[1]);
  const b = gunPt(g, GUN.gripBot[0], GUN.gripBot[1]);
  return { a, b, mid: lerp3(a, b, 0.55), dir: norm(sub(a, b)) };
};
/** The bar of the carrying loop. */
export const loopOf = (g: GunAt): { a: V3; b: V3; mid: V3 } => {
  const top = GUN.breechR - 0.2 + GUN.loopUp;
  const a = gunPt(g, GUN.loopS0 + 0.8, top);
  const b = gunPt(g, GUN.loopS1 - 0.8, top - 0.25);
  return { a, b, mid: lerp3(a, b, 0.5) };
};
/** The gun's radius at `s` along it. */
export const gunR = (s: number): number => (s < 0.9 ? GUN.baseR : s < GUN.trunS ? GUN.breechR - (s - 0.9) * 0.04 : s < GUN.swellS ? GUN.chaseR0 + ((GUN.chaseR1 - GUN.chaseR0) * (s - GUN.trunS)) / (GUN.swellS - GUN.trunS) : GUN.muzzleR);

// ---------------------------------------------------------------------------------------------
// His holds

/** How a hand is on the gun: a fist round a grip (the spade grip, the loop), or cupped under the barrel at `s`. */
export type HandOn = { kind: 'spade' } | { kind: 'loop' } | { kind: 'cradle'; s: number } | { kind: 'over'; s: number } | { kind: 'free' };

export interface CannonHold {
  id: string;
  /** Its name and its line, in plain words, for the owner. */
  name: string;
  line: string;
  bones: Partial<Bones>;
  /** Which hand bears the gun (its place is the pose's own), and where on it; the other hand is put on the gun where `other` says. */
  bearer: 'L' | 'R';
  bear: HandOn;
  other: HandOn;
  /** The gun from the bearer: along the bearer's forearm (`fore`), or as the hold says, along the figure's forward, left and up. */
  aim: V3 | 'fore';
  /** Where the gun's breech is put, from the bearing hand, along the gun (s), its up and its left; or on the shoulder (B). */
  shoulder?: boolean;
  /** The gun rolled about its own length, degrees (below 0: its top toward his left, its spade grip in toward his middle). */
  roll?: number;
}

/** His stance under the gun's weight: feet planted wide, knees soft, the hips sunk, the trunk leaning back a touch against it.
 * (The heavy build stands squarer to us, turned 8 to his right, not 22: so from behind his near shoulder is at the edge of his
 * back, not in the middle of it.) */
const STANCE: Partial<Bones> = {
  pz: -2.6, yaw: BRUTE_KIND === 'brute' ? -22 : -8, twist: 2, pitch: -4, bend: -5, hunch: 2, shrug: 0.12, faceTurn: -20, faceUp: BRUTE_KIND === 'brute' ? 3 : -3,
  lfx: 5.6, lfy: 3.6, lft: 14, lk: 20,
  rfx: -5.4, rfy: -4.4, rft: -30, rk: -26,
};

export const CANNON_HOLDS: CannonHold[] = [
  {
    id: 'A', name: 'A: cradled at the hip',
    line: 'Your pick, redone: his right fist on the spade grip at his hip, his left arm across, the hand cupped under the barrel. Leaning back, knees soft.',
    // (turned well round to his right, so his left hand reaches the barrel across his belly; his right elbow bent back at his side)
    bones: { ...STANCE, yaw: -28, twist: -6, pitch: -6, bend: -6, faceTurn: -16, rhIn: 0, rhx: 7.0, rhy: 2.5, rhz: -15.5, re: 0 },
    bearer: 'R', bear: { kind: 'spade' }, other: { kind: 'cradle', s: 6.5 }, aim: [0.97, 0, -0.24], roll: -25,
  },
  {
    id: 'B', name: 'B: braced on the shoulder',
    line: 'Laid on his left shoulder, muzzle out ahead and down, his left arm over it, the hand on the chase; his right fist on his hip.',
    bones: { ...STANCE, pitch: -2, bend: -3, faceTurn: -24, lhIn: 0, lhx: 9.5, lhy: -0.6, lhz: -2, le: 40, rhIn: 0, rhx: -1.5, rhy: 2.5, rhz: -16, re: -40 },
    bearer: 'L', bear: { kind: 'over', s: 12.0 }, other: { kind: 'free' }, aim: [0.95, 0.04, -0.3], shoulder: true,
  },
  {
    id: 'C', name: 'C: carried low',
    line: 'Carried low before his thighs in both fists, the right on the spade grip, the left on the loop; arms long, back leaning, knees bent.',
    // (HIS LEFT FIST TRULY ON THE LOOP, its elbow soft, 11 Dec 2026: measured, the hold as first drawn left his left arm locked
    // straight and four lengths short of the loop. On his bigger body, his right fist a little in toward his middle and the gun
    // pointed a little across him and less down bring the loop to his left hand, its elbow bent in every frame of his stance;
    // the gun low before his thighs. THE HEAVY BUILD, 18 Dec 2026: his left hand cupped under the chase instead, so from behind
    // that arm passes behind his trunk and never shows beside his head, and from in front it hangs down his side; his right
    // elbow carried back and out (re -25), so from behind his upper arm is seen along its length; his right fist a little more
    // across him and lower (rhy 7.3, rhz -21), so from behind it is wholly behind the breech, never a sliver.)
    bones: { ...STANCE, pz: -3.4, pitch: -6, bend: -6, lk: 22, rk: -28, rhIn: 0, rhx: 3.5 + GUN_OUT, rhy: BRUTE_KIND === 'brute' ? 6.0 : 7.3, rhz: BRUTE_KIND === 'brute' ? -19.7 : -21, re: BRUTE_KIND === 'brute' ? 0 : -25 },
    bearer: 'R', bear: { kind: 'spade' }, other: BRUTE_KIND === 'brute' ? { kind: 'loop' } : { kind: 'cradle', s: 18 }, aim: [0.93, 0.1, -0.18],
  },
];

/**
 * HIS STANDING POSE, THE MASSIVE BUILD (18 Dec 2026). The owner, of the build crouched over the gun: “Jesus that's bad”; what
 * he asked for: “Like just a massive dude”, a huge man standing upright and square. So he stands as a strongman waiting for his
 * lift: legs near straight, feet about as wide as his shoulders, no crouch, no twist, shoulders level. Facing down-right as
 * the heroes do, his chest turned 8 more toward us (yaw -8: SQUARED, 18 Dec 2026, the dispatcher's YES, as the films' stance
 * is; at yaw -25, from behind his near shoulder sat in the middle of his outline). His shoulders' points sit low
 * (the build's drop 12 times a man's) and great traps carry the height from them to under his ears. His feet set square
 * under his turned hips (the feet are placed on the floor's own axes: turned with him here, 25), toes a little out, so facing
 * you both boots stand on one floor line. His chin up a little and his cap's brim tipped up at the front, so his face reads at
 * the game's size: two dark eyes under heavy brows, the nose, the moustache, a lit cheek. His arms hanging out from his
 * sides, elbows a little bent. Three ways:
 * no gun (`free`), the gun on his shoulder like a log (`log`), the gun hanging in one hand by its loop (`hang`).
 */
const UPRIGHT: Partial<Bones> = {
  pz: 0, yaw: -8, twist: 0, pitch: 0, bend: 0, hunch: 0, shrug: 0, faceTurn: 0, faceUp: 16,
  lfx: 2.8, lfy: 0.6, lft: -13, lk: 6,
  rfx: -2.8, rfy: -0.6, rft: -37, rk: -6,
};
/** Each hand where it hangs, from its own shoulder along the chest: out about 20 degrees, a little forward, the elbow soft. */
const HANG_L = { lhIn: 0 as const, lhx: 4, lhy: 4.5, lhz: -22.5 * 0.72, le: 10 };
// (his near arm, the right, HANGS: the elbow under his shoulder, a little out from his side, the fist carried a little ahead of
// it. With the fist 4 ahead the elbow was thrown 3.8 back, and from behind the arm read as bent behind him, a V, its elbow
// over the middle of his back: the dispatcher's look of 18 Dec. SQUARED (yaw -8, 18 Dec), the fist 8 ahead threw his forearm
// out across the picture from behind, and 16 down left its elbow 2.5 behind his shoulder; now it hangs as his arm does with
// the gun in it, near straight (bent 3.5 degrees, the elbow 1.4 ahead of the shoulder): 3.5 ahead, 19 down and held out from his side
// over his lats, so from behind it runs down the right edge of his outline, shoulder, upper arm, elbow, forearm, fist.)
const HANG_R = { rhIn: 0 as const, rhx: 3.5, rhy: -10, rhz: -19, re: -10 };
export const MASSIVE_HOLDS: CannonHold[] = [
  { id: 'free', name: 'no gun', line: 'Standing square, arms hanging out from his sides.', bones: { ...UPRIGHT, ...HANG_L, ...HANG_R }, bearer: 'R', bear: { kind: 'free' }, other: { kind: 'free' }, aim: [1, 0, 0] },
  // (FORE-AND-AFT, as a man carries a log: the owner, 18 Dec 2026, 12:51 Eastern by the dispatcher's account, “I think you
  // put things at weird angles so that the player will be able to see them clearly but it's not natural.” Laid along his
  // shoulder line it stuck out sideways for its length to show; now facing you it is seen nearly end-on, and short.)
  {
    id: 'log', name: 'the gun on his shoulder', line: 'Carried fore-and-aft on his left shoulder as a man carries a log, its muzzle ahead and a little down, its breech behind and higher, his left hand cupped under its chase before his shoulder, the elbow forward and down; his right arm hanging.',
    bones: { ...UPRIGHT, ...HANG_R, lhIn: 0, lhx: 6, lhy: 2, lhz: 4, le: 120 },
    bearer: 'L', bear: { kind: 'cradle', s: 12.0 }, other: { kind: 'free' }, aim: [0.87, -0.41, -0.25], shoulder: true,
  },
  {
    id: 'hang', name: 'the gun hanging in one hand', line: 'Hung from his right fist by its loop, muzzle forward and down, his left arm free.',
    bones: { ...UPRIGHT, ...HANG_L, rhIn: 0, rhx: 3.5, rhy: -10.5, rhz: -20.5, re: -10 },
    bearer: 'R', bear: { kind: 'loop' }, other: { kind: 'free' }, aim: [0.85, -0.12, -0.5],
  },
];

// ---------------------------------------------------------------------------------------------
// The figure

/** The eye of the game's camera, as the figure is built (before it is truly turned). */
function eyeFor(turn: number): V3 {
  const e: V3 = norm([0.612, -0.612, 0.5]);
  const a = (-turn * Math.PI) / 180;
  return [e[0] * Math.cos(a) - e[1] * Math.sin(a), e[0] * Math.sin(a) + e[1] * Math.cos(a), e[2]];
}
type Cut = { n: V3; o: number };
const keepBelow = (n: V3, through: V3): Cut => ({ n, o: dot(n, through) });
const FLOOR_CUT: Cut = { n: [0, 0, -1], o: 0 };
const UP: V3 = [0, 0, 1];

/** Where a fist's centre is from its hand point (the skeleton's hand: the middle of the grip), down the hand. */
const FIST_AHEAD = 1.5 * F;

/** The gun's own up, square to it (toward the sky). */
const upOf = (P: V3): V3 => norm(sub(UP, mul(P, dot(UP, P))), [-P[2], 0, P[0]]);

/**
 * THE HOLD SOLVED ON HIS BONES: the bearing hand where the pose puts it; the gun laid where that hand and his body bear it; the
 * other hand put on the gun (its place found again till it holds: the fist's middle on the grip, the hand under the barrel).
 */
/**
 * CLEAN BODIES (Heroes 6: arms never through anything): how far each arm keeps clear of the gun, along its upper arm and its
 * forearm up to the wrist (the hand itself is on the gun), the limb's own thickness and the gun's taken off: below 0, through it.
 */
export function armsClearOfGun(h: CannonHold, B: Build = BRUTE_BUILD): { L: number; R: number } {
  const { s, gun } = holdOf(h, B);
  const out = { L: Infinity, R: Infinity };
  for (const side of ['L', 'R'] as const) {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      // (the upper arm, then the forearm to three quarters of the way to the hand)
      const p = k < 0.5 ? lerp3(shd, el, k * 2) : lerp3(el, ha, (k - 0.5) * 2 * 0.72);
      const r = k < 0.5 ? 3.1 - k * 1.4 : 2.85 - (k - 0.5) * 1.6;
      const v = sub(p, gun.c);
      const along = dot(v, gun.P);
      const sAt = Math.max(GUN.knobS, Math.min(GUN.muzzleS, along));
      const rad = len(sub(v, mul(gun.P, along)));
      const gap = along < GUN.knobS - 1 || along > GUN.muzzleS + 0.5 ? len(sub(p, gunPt(gun, sAt))) - r : rad - gunR(sAt) - r;
      out[side] = Math.min(out[side], gap);
    }
  }
  return out;
}

export function holdOf(h: CannonHold, B: Build = BRUTE_BUILD): { q: Posed; s: Skeleton; gun: GunAt } {
  const q: Posed = { ...standing(B), ...h.bones } as Posed;
  let s = solve(B, q);
  let gun: GunAt = { c: [0, 0, 0], P: [1, 0, 0], V: UP };
  const place = (): void => {
    const bh = h.bearer === 'L' ? s.handL : s.handR;
    const be = h.bearer === 'L' ? s.elbowL : s.elbowR;
    const d = norm(sub(bh, be));
    const P = h.aim === 'fore' ? d : norm(h.aim);
    const V = h.roll ? about(upOf(P), P, h.roll) : upOf(P);
    if (h.shoulder) {
      // laid on the top of the bearing hand's shoulder: its underside on the cap of it, that hand under its chase ahead
      const sh0 = h.bearer === 'L' ? s.shoulderL : s.shoulderR;
      const sh1 = h.bearer === 'L' ? s.shoulderR : s.shoulderL;
      // (on the heavy build it sits higher, on the top of his great trap beside his neck)
      const top = add(sh0, add(mul(UP, (BRUTE_KIND === 'brute' ? 3.5 : 9) + gunR(3)), mul(norm(sub(sh1, sh0)), BRUTE_KIND === 'brute' ? 1.2 : 1)));
      // (along the gun, the shoulder is under s = 3.6: behind the trunnions, under the heavy breech)
      gun = { c: sub(top, mul(P, 3.6)), P, V };
      return;
    }
    if (h.bear.kind === 'loop') {
      // hung from his fist by the carrying loop: the loop's bar through the fist's middle
      const fc = add(bh, mul(d, FIST_AHEAD));
      const lp = loopOf({ c: [0, 0, 0], P, V });
      gun = { c: sub(fc, lp.mid), P, V };
      return;
    }
    if (h.bear.kind === 'cradle') {
      // the barrel lies in the cupped hand: its axis over the palm
      const sB = h.bear.s;
      const axis = add(bh, add(mul(upOf(P), gunR(sB) + 1.35), mul(d, 0.4)));
      gun = { c: sub(axis, mul(P, sB)), P, V };
    } else if (h.bear.kind === 'spade') {
      // the spade grip through the fist's middle
      const fc = add(bh, mul(d, FIST_AHEAD));
      const sp = spadeOf({ c: [0, 0, 0], P, V });
      gun = { c: sub(fc, sp.mid), P, V };
    }
  };
  /** Where a hand goes for its grip on the gun, from where its fist's middle (or its palm) must be. */
  const handAt = (o: 'L' | 'R', on: HandOn): V3 | null => {
    const oh = o === 'L' ? s.handL : s.handR;
    const oe = o === 'L' ? s.elbowL : s.elbowR;
    const d = norm(sub(oh, oe));
    if (on.kind === 'spade') return sub(spadeOf(gun).mid, mul(d, FIST_AHEAD));
    if (on.kind === 'loop') return sub(add(loopOf(gun).mid, mul(gun.V, -0.15)), mul(d, FIST_AHEAD));
    if (on.kind === 'cradle' || on.kind === 'over') {
      // (the wrist kept on the side of the barrel its forearm comes from, below it for a cupped hand, above it for one laid
      // over it, so the forearm meets the barrel and never passes into it; the palm itself is laid on the barrel: `cradle`)
      const ax = gunPt(gun, on.s);
      const W = upOf(gun.P);
      const toEl = sub(oe, ax);
      const side = norm(sub(sub(toEl, mul(gun.P, dot(toEl, gun.P))), mul(W, dot(toEl, W))), mul(W, -1));
      const way = norm(add(mul(W, on.kind === 'over' ? 0.55 : -0.8), mul(side, on.kind === 'over' ? 0.85 : 0.6)));
      return sub(add(ax, mul(way, gunR(on.s) + (on.kind === 'over' ? 1.9 : 2.2))), mul(d, 0.5));
    }
    return null;
  };
  const put = (o: 'L' | 'R', t: V3 | null): void => {
    if (!t) return;
    if (o === 'R') Object.assign(q, { rhIn: 2, rhx: t[0], rhy: t[1], rhz: t[2] });
    else Object.assign(q, { lhIn: 2, lhx: t[0], lhy: t[1], lhz: t[2] });
  };
  const oth: 'L' | 'R' = h.bearer === 'L' ? 'R' : 'L';
  for (let i = 0; i < 6; i++) {
    place();
    put(oth, handAt(oth, h.other));
    // (laid on his shoulder, the gun is borne there: the bearing hand is put on it too)
    if (h.shoulder) put(h.bearer, handAt(h.bearer, h.bear));
    s = solve(B, q);
  }
  place();
  return { q, s, gun };
}

export interface BruteFigure {
  sc: Sculpt;
  s: Skeleton;
  gun: GunAt;
}

/** THE HARBOUR BRUTE, sculpted in a hold; `turn`: truly turned, degrees to his left (90: from behind). */
export function sculptBrute(hold: CannonHold, turn = 0): BruteFigure {
  const B = BRUTE_BUILD;
  const { s, gun, q } = holdOf(hold, B);
  void q;
  const sc = new Sculpt();
  sc.spin = turn;
  sc.zoom = BRUTE_ZOOM;
  const [f, l, u] = s.upper;
  const [ribs, belly, pel] = trunkOf(B, s);
  const [rf, rl, ru] = ribs.r;
  const eye = eyeFor(turn);
  const far = (pt: V3): boolean => dot(sub(pt, s.pelvis), eye) < -2.2;
  const farPiece = (piece: string): boolean => (piece === 'armL' ? far(s.elbowL) : piece === 'armR' ? far(s.elbowR) : piece === 'legL' ? far(s.kneeL) : piece === 'legR' ? far(s.kneeR) : false);
  const dk = (piece: string): number => (farPiece(piece) ? 1 : 0);

  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const at = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  const onHead = (pt: V3): V3 => {
    const v = sub(pt, s.head);
    return [dot(v, hf) / R[0], dot(v, hl) / R[1], dot(v, hu) / R[2]];
  };

  // Each arm's own measure (as the Brawler's)
  const armOf = (side: 'L' | 'R') => {
    const shd = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const out = mul(l, side === 'L' ? 1 : -1);
    const ud = norm(sub(el, shd));
    const uo = norm(sub(out, mul(ud, dot(out, ud))), f);
    const ufr0 = norm(sub(f, mul(ud, dot(f, ud))), u);
    const ufr = norm(sub(ufr0, mul(uo, dot(ufr0, uo))), norm(cross(ud, uo)));
    const dOut = norm(sub(uo, mul(f, dot(uo, f))), out);
    const dUp0 = norm(cross(f, dOut), u);
    const dUp = dot(dUp0, u) < 0 ? mul(dUp0, -1) : dUp0;
    const fd = norm(sub(ha, el));
    const fo = norm(sub(out, mul(fd, dot(out, fd))), f);
    return { shd, el, ha, out, ud, uo, ufr, dOut, dUp, fd, fo, wrist: lerp3(el, ha, 0.8) };
  };
  const AL = armOf('L');
  const AR = armOf('R');

  // ---- SKIN: the muscles' cuts drawn so they read; the anchor on his right forearm ----
  const tatRef = eye;
  const skin = sc.mat({
    ramp: SKIN,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const k = dk(h.prim.piece);
      if (h.prim.piece === 'head') {
        const [fw, lf, up] = onHead(h.p);
        if (tg === 'nose' && h.tone >= 2) return sh(SKIN, h.tone + 1);
        if (tg === 'ear' && Math.abs(up + 0.05) < 0.2) return sh(SKIN, 1);
        if (tg !== 'neck' && fw > 0.38 && up < 0.32 && up > -0.8) return sh(SKIN, Math.max(2, h.tone + 1) - (Math.abs(lf) > 0.62 ? 1 : 0));
        return null;
      }
      if (h.prim.piece === 'armR' && tg === 'fore') {
        // THE ANCHOR: on the outside of his right forearm, its ring toward the elbow
        const c = h.prim as Cone;
        const { t, around } = onCone(c, h.p, tatRef);
        const L = len(sub(c.b, c.a));
        // (drawn a third bigger than life, so it reads on a phone)
        const y = (t * L - L * 0.48) / 1.3;
        const x = (around * (c.ra + c.rb) * 0.5) / 1.3;
        const ring = Math.hypot(x, y + 2.5);
        const shank = Math.abs(x) < 0.42 && y > -2.0 && y < 2.2;
        const stock = Math.abs(y + 1.25) < 0.36 && Math.abs(x) < 1.3;
        const crown = Math.abs(x) < 1.65 && Math.abs(y - (2.25 - 0.55 * x * x)) < 0.4;
        const fluke = Math.abs(x) > 1.2 && Math.abs(x) < 1.75 && y > 0.4 && y < 1.4;
        if ((ring > 0.38 && ring < 0.85) || shank || stock || crown || fluke) return h.tone >= 3 ? TATTOO : TATTOO_DK;
      }
      if (BRUTE_KIND !== 'brute' && h.prim.piece.startsWith('arm') && tg === 'delt') {
        // THE CAP PARTED FROM THE ARM (19 Dec 2026): a shade along the bottom of each shoulder's round, so that from behind the
        // cap reads as a shoulder with the upper arm hanging from it, not one bare ball
        const pb = onBall(h.prim as Ell, h.p);
        if (pb[2] < -0.5) return sh(SKIN, h.tone - 1 - k);
      }
      if (h.prim.piece === 'torso' && tg === 'pec') {
        const pb = onBall(h.prim as Ell, h.p);
        if (pb[2] < -0.68 && pb[0] > 0.15) return sh(SKIN, h.tone - 1 - k);
      }
      if (BRUTE_KIND === 'brute' && h.prim.piece.startsWith('arm') && (tg === 'fore' || tg === 'foreBulge' || tg === 'bicep')) {
        // a vein down the forearm and over the biceps, a lit pixel on its crest
        const along = tg === 'fore' ? onCone(h.prim as Cone, h.p, u) : null;
        const ob = tg !== 'fore' ? onBall(h.prim as Ell, h.p) : null;
        const t = along ? along.t : ((ob as V3)[0] + 1) / 2;
        const ar = along ? along.around : Math.atan2((ob as V3)[2], (ob as V3)[1]);
        const vein = ar - (0.5 + 0.35 * Math.sin(t * 9.0));
        if (t > 0.1 && t < 0.88 && Math.abs(vein) < 0.12) return sh(SKIN, h.tone - 1 - k);
      }
      return k ? sh(SKIN, h.tone - 1) : null;
    },
  });

  // THE TRUNK: a docker's barrel of a chest, broad shoulders, a thick waist and a little belly
  const T0 = sc.prims.length;
  // THE TOP OF HIS CHEST SLOPES BACK (the heavy build, 19 Dec 2026): a heavy man's chest is deepest at his nipples and slopes
  // back to his collarbones, its muscle ending inside his shoulders. Built as one barrel, its upper outer front stood higher
  // and further forward than his shoulders at their own place, so from behind the vest's front showed above and past his near
  // shoulder. So the chest's top is cut by three planes sloping back, one across his breastbone and one over each upper outer
  // corner (the vest, laid over the chest, follows them); his shoulders are a little bigger, higher and further forward (below)
  // and lap over it.
  const slope: Cut[] = [];
  if (BRUTE_KIND !== 'brute') {
    for (const sd of [0, 1, -1]) {
      const n = norm(add(mul(rf, 0.5), add(mul(ru, 0.6), mul(rl, sd * 0.6))));
      slope.push({ n, o: dot(ribs.c, n) + (sd === 0 ? 4 : 5.5) });
    }
  }
  const sloped = slope.length ? slope : undefined;
  sc.ell(skin, 'torso', ribs.c, [mul(rf, ribs.h[0] * 0.95), mul(rl, ribs.h[1] * 0.98), mul(ru, ribs.h[2] * 1.0)], 2.2, { tag: 'ribs', cuts: sloped });
  sc.ell(skin, 'torso', add(ribs.c, mul(ru, ribs.h[2] * 0.42)), [mul(rf, ribs.h[0] * 0.86), mul(rl, ribs.h[1] * 1.08), mul(ru, ribs.h[2] * 0.55)], 2.2, { tag: 'ribs', cuts: sloped });
  sc.ell(skin, 'torso', add(belly.c, mul(belly.r[0], 0.5)), [mul(belly.r[0], belly.h[0] * 1.05), mul(belly.r[1], belly.h[1] * 1.0), mul(belly.r[2], belly.h[2] * 1.05)], 2.2, { tag: 'belly' });
  sc.ell(skin, 'torso', add(belly.c, add(mul(belly.r[0], belly.h[0] * (BRUTE_KIND === 'brute' ? 0.5 : 0.6)), mul(belly.r[2], -0.6))), [mul(belly.r[0], BRUTE_KIND === 'brute' ? 2.6 : 2.6), mul(belly.r[1], belly.h[1] * (BRUTE_KIND === 'brute' ? 0.8 : 0.8)), mul(belly.r[2], belly.h[2] * 0.85)], 1.8, { tag: 'paunch' });
  sc.ell(skin, 'torso', add(s.neck, add(mul(u, -2.5), mul(f, -0.8))), [mul(f, ribs.h[0] * 0.7), mul(l, B.shoulderHalf * 0.86), mul(u, 3.0)], 2.2, { tag: 'yoke', cuts: sloped });
  for (const side of [1, -1]) {
    const shd = side > 0 ? s.shoulderL : s.shoulderR;
    sc.cone(skin, 'torso', add(s.neck, add(mul(u, BRUTE_KIND === 'brute' ? 0.4 : 0.4), mul(f, -1.0))), add(BRUTE_KIND === 'brute' ? shd : lerp3(s.neck, shd, 0.75), add(mul(u, 0.9), mul(f, -0.6))), BRUTE_KIND === 'brute' ? 2.7 : 3.6, 1.9 * MU * (BRUTE_KIND === 'brute' ? 1 : 1.7), 1.8, { tag: 'trap' });
    const pc = add(ribs.c, add(mul(rf, ribs.h[0] * 0.62), add(mul(rl, side * ribs.h[1] * 0.44), mul(ru, ribs.h[2] * 0.4))));
    sc.ell(skin, 'torso', pc, [mul(rf, 2.7 * MU), mul(rl, 4.0 / Math.sqrt(MU)), mul(ru, 2.9 * MU)], 1.0, { tag: 'pec', cuts: sloped });
    const lat = add(ribs.c, add(mul(rf, -ribs.h[0] * 0.2), add(mul(rl, side * ribs.h[1] * 0.86), mul(ru, -ribs.h[2] * 0.12))));
    sc.ell(skin, 'torso', lat, [mul(rf, 3.0 * MU), mul(rl, 2.4 * MU), mul(ru, 4.6 * MU)], 1.6, { tag: 'lat' });
  }
  const trunkPrims: Prim[] = sc.prims.slice(T0);
  sc.cone(skin, 'head', add(s.neck, mul(u, -1.6)), s.skull, BRUTE_KIND === 'brute' ? 3.3 : 4.4, BRUTE_KIND === 'brute' ? 2.8 : 4.0, 1.6, { tag: 'neck' });

  // THE ARMS: shoulders like cannonballs, a peaked biceps, a horseshoe of triceps, the elbow, a forearm thick below it
  for (const A of [AL, AR]) {
    const piece = A === AL ? 'armL' : 'armR';
    // (THE SHOULDER'S CAP, the heavy build, 19 Dec 2026: the owner, of the shoulders grown bigger and higher, “No why is there
    // a giant lump on the back of his shoulders?” From behind, cap and upper arm ran together into one bare ball across his back.
    // Each cap is now 0.9 as big and 0.4 lower than it had been, a rounded cap at the corner of his back with the upper arm
    // hanging below it, taller than wide)
    const DK = BRUTE_KIND === 'brute' ? { up: 0, fw: 0, k: 1 } : { up: -0.4, fw: 0, k: 0.9 };
    sc.ell(skin, piece, add(A.shd, add(mul(u, -0.2 + DK.up), add(mul(A.uo, 1.2), mul(f, DK.fw)))), [mul(f, 3.6 * MU * DK.k), mul(A.dOut, 3.4 * MU * DK.k), mul(A.dUp, 3.5 * MU * DK.k)], 1.2, { tag: 'delt' });
    if (BRUTE_KIND !== 'brute') {
      // (THE BACK OF HIS SHOULDER, a second round ball behind the cap (18 Dec), is gone: from behind it was the lump on his
      // back, 19 Dec 2026)
    }
    sc.cone(skin, piece, A.shd, A.el, 3.1 * MU, 2.35 * MU, 1.4, { tag: 'upper' });
    sc.ell(skin, piece, add(lerp3(A.shd, A.el, 0.54), mul(A.ufr, 1.25 * MU)), [mul(A.ud, 3.5 * MU), mul(A.uo, 2.55 * MU), mul(A.ufr, 2.5 * MU)], 0.9, { tag: 'bicep' });
    sc.ell(skin, piece, add(lerp3(A.shd, A.el, 0.42), mul(A.ufr, -1.0 * MU)), [mul(A.ud, 3.8 * MU), mul(A.uo, 2.45 * MU), mul(A.ufr, 2.35 * MU)], 0.9, { tag: 'tricep' });
    // the elbow's point, behind
    sc.ell(skin, piece, add(A.el, mul(norm(sub(sub(A.el, A.shd), mul(A.fd, dot(sub(A.el, A.shd), A.fd))), A.ufr), 0.6)), [mul(A.fd, 1.7 * MU), mul(A.fo, 1.9 * MU), mul(norm(cross(A.fd, A.fo)), 1.9 * MU)], 0.9, { tag: 'elbow' });
    sc.cone(skin, piece, A.el, A.wrist, 2.85 * MU, 1.95 * Math.sqrt(MU), 1.2, { tag: 'fore' });
    sc.ell(skin, piece, add(lerp3(A.el, A.ha, 0.24), mul(A.fo, 0.6 * MU)), [mul(A.fd, 3.2 * MU), mul(A.fo, 2.65 * MU), mul(norm(cross(A.fd, A.fo)), 2.45 * MU)], 1.0, { tag: 'foreBulge' });
  }

  // THE LEGS (thick; in trousers, so only their shape is laid here)
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const piece = `leg${side}`;
    const [lH, lK, lA] = B.legR;
    sc.cone(skin, piece, hip, knee, lH * 1.08 * LEGS.thigh, lK * 1.02 * LEGS.knee, 1.5, { tag: 'thigh' });
    sc.cone(skin, piece, knee, ankle, lK * 0.98, lA * 0.95, 1.2, { tag: 'shin' });
  }

  // THE HEAD: a broad skull, a heavy square jaw, a jutting brow, a broken nose, cauliflower ears
  const skullC = at(-0.14, 0, 0.06);
  sc.ell(skin, 'head', skullC, [mul(hf, R[0] * 0.86), mul(hl, R[1] * 0.96), mul(hu, R[2] * 0.8)], 1.2, { tag: 'skull' });
  sc.box(skin, 'head', at(0.26, 0, -0.44), [mul(hf, R[0] * 0.66), mul(hl, R[1] * 0.82), mul(hu, R[2] * 0.44)], 1.6, 1.6, { tag: 'jaw' });
  sc.ell(skin, 'head', at(0.68, 0, 0.24), [mul(hf, R[0] * 0.34), mul(hl, R[1] * 0.88), mul(hu, R[2] * 0.2)], 0.9, { tag: 'brow' });
  for (const side of [1, -1]) sc.ell(skin, 'head', at(0.6, side * 0.5, -0.1), [mul(hf, 1.1), mul(hl, 1.2), mul(hu, 0.9)], 0.8, { tag: 'cheek' });
  sc.cone(skin, 'head', at(0.84, 0.04, 0.12), at(1.08, -0.06, -0.16), 0.85, 1.1, 0.6, { tag: 'nose' });
  sc.ell(skin, 'head', at(1.06, -0.06, -0.2), [mul(hf, 0.85), mul(hl, 1.15), mul(hu, 0.8)], 0.5, { tag: 'nose' });
  sc.ell(skin, 'head', at(-0.12, 0.94, -0.04), [mul(hf, 0.85), mul(hl, 0.45), mul(hu, 1.05)], 0.4, { tag: 'ear' });
  sc.ell(skin, 'head', at(-0.12, -0.96, -0.02), [mul(hf, 1.0), mul(hl, 0.62), mul(hu, 1.15)], 0.4, { tag: 'ear' });

  // HIS SHORT BLACK BEARD AND BROWS (grown out of the skin: no ink where they meet it)
  const hair = sc.mat({
    ramp: HAIR,
    meld: true,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const lit = Math.max(2, h.tone + 1);
      if (tg === 'beard' || tg === 'jowl' || tg === 'tash') return (h.x + Math.floor(h.y / 2)) % 3 === 0 ? sh(HAIR, lit - 1) : sh(HAIR, lit);
      if (tg === 'brow') return sh(HAIR, lit);
      return null;
    },
  });
  const BI = BRUTE_KIND === 'brute' ? 0.12 : 0.3;
  for (const side of [1, -1]) sc.cone(hair, 'head', at(0.93, side * BI, 0.28), at(0.82, side * 0.7, 0.24), 0.62, 0.5, 0.3, { tag: 'brow' });
  sc.ell(hair, 'head', at(0.52, 0, -0.86), [mul(hf, R[0] * 0.5), mul(hl, R[1] * 0.7), mul(hu, R[2] * 0.3)], 0.8, { tag: 'beard' });
  for (const side of [1, -1]) sc.cone(hair, 'head', at(-0.05, side * 0.86, -0.25), at(0.4, side * 0.66, -0.82), 0.55, 0.85, 0.6, { tag: 'jowl' });
  sc.ell(hair, 'head', at(1.0, -0.02, -0.44), [mul(hf, 0.6), mul(hl, R[1] * 0.4), mul(hu, 0.6)], 0.4, { tag: 'tash' });
  // his eyes under the brow, deep set
  if (BRUTE_KIND === 'brute') for (const side of [1, -1]) sc.mark(at(0.82, side * 0.38, 0.1), sh(SKIN, 0), 2, 1, side > 0 ? 0 : -1);
  sc.mark(at(0.86, -0.36, 0.02), EYE);
  sc.mark(at(0.86, 0.36, 0.02), EYE);

  // ---- THE RED KNIT CAP: a watch cap, ribbed, its brim turned up ----
  const capM = sc.mat({
    ramp: CAP,
    paint: (h) => {
      const [fw, lf, up] = onHead(h.p);
      const ang = Math.atan2(lf, fw);
      if (h.prim.tag === 'cuff') return Math.floor(ang * 7) % 2 === 0 ? sh(CAP, h.tone - 1) : null;
      if (Math.abs(((ang * 9) / Math.PI + 10) % 1 - 0.5) < 0.12 && up < 0.95) return sh(CAP, h.tone - 1);
      return null;
    },
  });
  {
    const m = norm(sub(hu, mul(hf, BRUTE_KIND === 'brute' ? 0.22 : -1.0)));
    sc.ell(capM, 'cap', add(skullC, mul(hu, 0.6)), [mul(hf, R[0] * 0.88 + 0.55), mul(hl, R[1] * 0.98 + 0.55), mul(hu, R[2] * 0.86 + 0.6 - (BRUTE_KIND === 'brute' ? 0 : 0.8))], 0.6, { tag: 'cap', cuts: [{ n: mul(m, -1), o: -dot(m, s.head) - 0.16 * R[2] }] });
    sc.ell(capM, 'cap', skullC, [mul(hf, R[0] * 0.88 + 1.05), mul(hl, R[1] * 0.98 + 1.05), mul(hu, R[2] * 0.8 + 1.0)], 0.4, {
      tag: 'cuff',
      cuts: [{ n: mul(m, -1), o: -dot(m, s.head) - 0.08 * R[2] }, { n: m, o: dot(m, s.head) + 0.42 * R[2] }],
    });
  }

  // ---- THE STRIPED SHIRT: a sleeveless sailor's shirt, white and navy, scooped at the neck ----
  const shirtM = sc.mat({
    ramp: SHIRT_W,
    paint: (h) => {
      // (on the heavy build the stripes curve round his barrel: lower at his sides than down his middle)
      const lat = dot(sub(h.p, ribs.c), rl);
      const v = dot(sub(h.p, ribs.c), ru) + 40 + (BRUTE_KIND === 'brute' ? 0 : 0.03 * lat * lat);
      const k = far(h.p) ? 1 : 0;
      const band = ((v / 2.7) % 1 + 1) % 1;
      if (band < 0.46) return sh(SHIRT_N, Math.min(3, h.tone) - k);
      return sh(SHIRT_W, h.tone - k);
    },
  });
  {
    const pad = 0.6;
    const hem = keepBelow(mul(belly.r[2], -1), add(belly.c, mul(belly.r[2], -belly.h[2] * 0.55)));
    for (const pr of trunkPrims) {
      const cuts = [hem, ...(pr.cuts ?? []).map((c) => ({ n: c.n, o: c.o + pad }))];
      if (pr.k === 'ell') {
        const ax = pr.axes.map((a) => mul(a, (len(a) + pad) / Math.max(1e-6, len(a)))) as unknown as readonly [V3, V3, V3];
        sc.ell(shirtM, 'torso', pr.c, ax, Math.max(1.6, pr.blend), { cuts, tag: 'shirt' });
      } else if (pr.k === 'cone') {
        sc.cone(shirtM, 'torso', pr.a, pr.b, pr.ra + pad, pr.rb + pad, Math.max(1.6, pr.blend), { cuts, tag: 'shirt' });
      }
    }
    // the scoop of its neck, low in front, and its armholes cut deep (a docker's vest: his shoulders bare). ITS STRAPS AND ITS
    // HIGH BACK (18 Dec 2026): it covers his trapezius too, neck to armhole, as a vest's straps do, and its back comes up to his
    // neck (no scoop behind). Bare, the trap let the vest's back stand up behind it, cut off from the front: a fleck of stripes
    // on top of his near shoulder in every frame of his walk and run, the owner's “The shire is clipping.” With its straps the
    // vest is one piece, front and back; his deltoids stay bare. (With straps, a scoop behind is ringed by them: from behind,
    // past his cap, a hole in the vest.)
    sc.ell(shirtM, 'torso', add(s.neck, add(mul(rf, ribs.h[0] * 0.75), mul(ru, BRUTE_KIND === 'brute' ? -0.6 : 3))), [mul(rf, 3.6), mul(rl, 3.9 * (BRUTE_KIND === 'brute' ? 1 : 0.6)), mul(ru, 3.4 * (BRUTE_KIND === 'brute' ? 1 : 0.6))], 0.6, { tag: 'scoop', carve: true });
    for (const shd of [s.shoulderL, s.shoulderR]) {
      const inw = norm(sub(s.neck, shd));
      {
        // (THE HEAVY BUILD'S TANK TOP: deep armholes, his whole shoulder bare; the cloth's edge from the strap down his chest's side)
        const k = BRUTE_KIND === 'brute' ? 1 : 1.6;
        const i0 = BRUTE_KIND === 'brute' ? -0.6 : 1.8;
        // (behind, the armhole reaches 0.6 as far back (19 Dec 2026): the vest's back covers his shoulder blade, one broad striped
        // back out to the shoulder's cap; in front it is cut as before)
        const AB = BRUTE_KIND === 'brute' ? 1 : 0.6;
        if (AB === 1) sc.ell(shirtM, 'torso', add(shd, add(mul(inw, i0), mul(ru, -1.2))), [mul(rf, 4.6 * k), mul(inw, 3.6 * k), mul(ru, 5.6 * k)], 0.6, { tag: 'armhole', carve: true });
        else {
          sc.ell(shirtM, 'torso', add(shd, add(mul(inw, i0), mul(ru, -1.2))), [mul(rf, 4.6 * k), mul(inw, 3.6 * k), mul(ru, 5.6 * k)], 0.6, { tag: 'armhole', carve: true, cuts: [{ n: mul(rf, -1), o: -dot(shd, rf) }] });
          sc.ell(shirtM, 'torso', add(shd, add(mul(inw, i0), mul(ru, -1.2))), [mul(rf, 4.6 * k * AB), mul(inw, 3.6 * k), mul(ru, 5.6 * k)], 0.6, { tag: 'armhole', carve: true, cuts: [{ n: rf, o: dot(shd, rf) }] });
        }
      }
      if (BRUTE_KIND !== 'brute') {
        // ITS BACK CUT AWAY ROUND THE SHOULDER (the dispatcher's look from behind, 18 Dec 2026): behind, the vest is a strap
        // over the muscle between his neck and his shoulder, and the back of his shoulder and the outer part of his shoulder
        // blade are bare, the cloth's edge a curve well inside the shoulder; so from behind there is skin round the top of his
        // arm. Only behind the line through his shoulders: the vest's front is as it was.
        // (19 Dec 2026: smaller and higher, baring only the top of the shoulder, not his shoulder blade)
        const bc = add(shd, add(mul(inw, -1), add(mul(rf, -3), mul(ru, 3))));
        sc.ell(shirtM, 'torso', bc, [mul(inw, 4), mul(rf, 5), mul(ru, 4)], 0.6, { tag: 'backcut', carve: true, cuts: [{ n: rf, o: dot(shd, rf) }] });
      }
    }
  }

  // ---- TROUSERS, BELT, SEA BOOTS ----
  const legOf = (side: 'L' | 'R') => {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const td = norm(sub(knee, hip));
    const d = norm(sub(ankle, knee));
    const crook = sub(d, td);
    return { hip, knee, ankle, td, d, crook: len(crook) > 0.2 ? norm(crook) : null, bend: Math.acos(Math.max(-1, Math.min(1, dot(td, d)))) };
  };
  const legs = { L: legOf('L'), R: legOf('R') };
  const clothM = sc.mat({
    ramp: TROUSERS,
    paint: (h) => {
      const tg = h.prim.tag ?? '';
      const lg = h.prim.piece === 'legL' ? legs.L : h.prim.piece === 'legR' ? legs.R : null;
      if (lg) {
        const v = sub(h.p, lg.knee);
        if (lg.crook && lg.bend > 0.4 && dot(v, lg.crook) > 0.6 && len(v) < B.legR[1] * 1.06 + 2.6) {
          const ang = Math.atan2(dot(v, lg.d), -dot(v, lg.td));
          const w = Math.sin(ang * 7 + 0.6);
          if (w > 0.62) return sh(TROUSERS, h.tone - 1);
          if (w < -0.85) return sh(TROUSERS, h.tone + 1);
        }
        if (LEGS.kneeMark && (tg === 'leg' || tg === 'kneeBag' || tg === 'shank')) {
          // THE KNEE: a lit cap over a dark crease across the front of the leg, just below the joint
          const along = dot(v, lg.td);
          const fr = sub(f, mul(lg.td, dot(f, lg.td)));
          const front = dot(v, fr) / Math.max(0.01, len(fr));
          if (front > 0.4 && along > 0.2 && along < 1.1) return sh(TROUSERS, h.tone - 1);
          if (front > 0.4 && along > -1.4 && along <= 0.2 && h.tone >= 1) return sh(TROUSERS, h.tone + 1);
        }
        if (h.prim.k === 'cone' && tg === 'leg') {
          const { t, around } = onCone(h.prim as Cone, h.p, f);
          const c = Math.sin(around * 3 + t * 2.6);
          if (c > 0.84) return sh(TROUSERS, h.tone - 1);
        }
      }
      if ((h.x * 7 + h.y * 3) % 17 === 0) return sh(TROUSERS, h.tone - 1);
      return farPiece(h.prim.piece) ? sh(TROUSERS, h.tone - 1) : null;
    },
  });
  sc.ell(clothM, 'hips', pel.c, [mul(pel.r[0], pel.h[0] + 1.0), mul(pel.r[1], pel.h[1] + 0.9), mul(pel.r[2], (pel.h[2] + 0.5) * LEGS.seat)], 1.6, { tag: 'seat' });
  sc.ell(clothM, 'hips', add(belly.c, mul(belly.r[2], -belly.h[2] * 0.6)), [mul(belly.r[0], belly.h[0] * 1.0 + 0.9), mul(belly.r[1], belly.h[1] * 0.98 + 0.7), mul(belly.r[2], belly.h[2] * 0.45)], 1.2, { tag: 'seat' });
  const bootTop: Record<'L' | 'R', V3> = { L: [0, 0, 0], R: [0, 0, 0] };
  for (const side of ['L', 'R'] as const) {
    const { hip, knee, ankle, td, d } = legs[side];
    const piece = `leg${side}`;
    const [lH, lK] = B.legR;
    const top = add(hip, mul(s.hips[2], 1.0));
    const atKnee = keepBelow(td, knee);
    const TK = LEGS.thigh, KK = LEGS.knee;
    sc.cone(clothM, piece, top, knee, (lH * 1.08 + 1.0) * TK, (lK * 1.02 + 1.1) * KK, 1.4, { tag: 'leg', cuts: [atKnee] });
    sc.cone(clothM, piece, hip, knee, (lH * 1.08 + 1.0) * TK, (lK * 1.02 + 1.1) * KK, 1.4, { tag: 'leg', cuts: [atKnee] });
    const kneeR = (lK * 1.06 + 1.3) * KK;
    const k2 = norm(sub(d, mul(td, dot(d, td))), norm(sub(f, mul(td, dot(f, td))), [1, 0, 0]));
    const k3 = norm(cross(td, k2), l);
    sc.ell(clothM, piece, knee, [mul(td, kneeR), mul(k2, kneeR), mul(k3, kneeR * 0.96)], 1.2, { tag: 'kneeBag' });
    bootTop[side] = lerp3(knee, ankle, 0.42);
    sc.cone(clothM, piece, knee, add(bootTop[side], mul(d, 0.6)), lK * 1.06 + 1.15, lK * 1.0 + 1.0, 1.4, { tag: 'shank' });
  }
  const beltC = add(belly.c, mul(belly.r[2], -belly.h[2] * (BRUTE_KIND === 'brute' ? 0.62 : 0.95)));
  const beltM = sc.mat({
    ramp: BELT,
    paint: (h) => {
      const v = dot(sub(h.p, beltC), belly.r[2]);
      if (Math.abs(v) > 1.25) return sh(BELT, h.tone - 1);
      if (Math.abs(v) > 1.0 && h.tone >= 2) return sh(BELT, h.tone + 1);
      return null;
    },
  });
  sc.ell(beltM, 'hips', beltC, [mul(belly.r[0], belly.h[0] * 1.0 + (BRUTE_KIND === 'brute' ? 1.45 : 2)), mul(belly.r[1], belly.h[1] * 0.98 + 1.25), mul(belly.r[2], BRUTE_KIND === 'brute' ? 1.55 : 1.8)], 0.3, { tag: 'belt' });
  const buckleM = sc.mat({ ramp: GUN_IRON });
  sc.box(buckleM, 'hips', add(beltC, add(mul(belly.r[0], belly.h[0] * 1.0 + (BRUTE_KIND === 'brute' ? 2.6 : 2 + 1.15)), mul(belly.r[1], -0.6))), [mul(belly.r[0], 0.45), mul(belly.r[1], 1.25), mul(belly.r[2], 1.15)], 0.3, 0.2, { tag: 'buckle' });

  // sea boots: tall, black-brown, a rolled top, broad toes flat on the floor
  const bootM = sc.mat({
    ramp: BOOT,
    paint: (h) => {
      if (h.prim.tag === 'bootTop' && h.y % 2 === 0) return sh(BOOT, h.tone + 1);
      if (h.prim.tag === 'sole') return sh(BOOT, 0);
      return farPiece(h.prim.piece) ? sh(BOOT, h.tone - 1) : null;
    },
  });
  for (const side of ['L', 'R'] as const) {
    const heel = side === 'L' ? s.heelL : s.heelR;
    const ball = side === 'L' ? s.toeL : s.toeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const piece = `leg${side}`;
    const [, lK, lA] = B.legR;
    // (THE BOOT GOES WITH THE FOOT: along it from heel to ball, and up from its sole, however the foot is tipped or lifted, so
    // a foot in the air as he walks, or rolled up onto its ball, is drawn so; a foot flat on the floor is as it always was)
    const fh = norm(sub(ball, heel), [1, 0, 0]);
    const fs = norm(cross([0, 0, 1], fh), [0, 1, 0]);
    const fu = norm(cross(fh, fs), [0, 0, 1]);
    const half = len(sub(ball, heel)) * 0.5 + 0.6;
    const c: V3 = add(lerp3(heel, ball, 0.52), mul(fu, 1.35));
    const sd = legs[side].d;
    const topCut = keepBelow(mul(sd, -1), add(bootTop[side], mul(sd, -0.3)));
    sc.cone(bootM, piece, add(bootTop[side], mul(sd, -3)), ankle, lK * 1.0 + 1.25, lA + 1.35, 1.0, { tag: 'shaft', cuts: [topCut] });
    // (its rolled top: a ring cut flat both ends)
    sc.cone(bootM, piece, add(bootTop[side], mul(sd, -5)), add(bootTop[side], mul(sd, 6)), lK * 1.0 + 1.75, lK * 1.0 + 1.65, 0.3, { tag: 'bootTop', cuts: [topCut, keepBelow(sd, add(bootTop[side], mul(sd, 1.0)))] });
    sc.box(bootM, piece, add(c, mul(fh, 0.3)), [mul(fh, half + 0.4), mul(fs, 2.05), mul(fu, 1.4)], 1.0, 1.4, { tag: 'foot', cuts: [FLOOR_CUT] });
    sc.cone(bootM, piece, ankle, add(c, mul(fh, -half * 0.4)), lA + 1.3, 2.0, 1.2, { tag: 'foot', cuts: [FLOOR_CUT] });
    sc.box(bootM, piece, add(c, mul(fu, -1.05)), [mul(fh, half + 0.6), mul(fs, 2.2), mul(fu, 0.35)], 0.3, 0.2, { tag: 'sole', cuts: [FLOOR_CUT] });
  }

  // ---- THE CANNON ----
  const { P, V } = gun;
  const A = norm(cross(V, P));
  const sOf = (p: V3): number => dot(sub(p, gun.c), P);
  const radial = (p: V3): number => {
    const v = sub(p, gun.c);
    return len(sub(v, mul(P, dot(v, P))));
  };
  /** THE BORE: black down its throat, the friend's cyan glowing deep inside (null: not in it). */
  const boreAt = (p: V3): string | null => {
    const sp = sOf(p);
    const rr = radial(p);
    if (sp < GUN.muzzleS - 4.6 || rr > GUN.boreR + 0.15) return null;
    const deep = GUN.muzzleS - sp;
    if (deep > 1.3) return rr < GUN.boreR * 0.6 ? CYAN[3] : CYAN[2];
    if (deep > 0.6) return rr < GUN.boreR * 0.7 ? CYAN[2] : BORE;
    return BORE;
  };
  const ironM = sc.mat({
    ramp: GUN_IRON,
    crease: 0.45,
    paint: (h) => {
      const b = boreAt(h.p);
      if (b) return b;
      // its muzzle's face: a lit ring
      if (sOf(h.p) > GUN.muzzleS - 0.25 && radial(h.p) < GUN.muzzleR) return sh(GUN_IRON, Math.max(2, h.tone));
      return null;
    },
  });
  const bronzeM = sc.mat({ ramp: GUN_BRONZE, crease: 0.4, paint: (h) => boreAt(h.p) });
  const wrapM = sc.mat({
    ramp: WRAP,
    paint: (h) => {
      if (h.prim.k === 'cone') {
        const { t, around } = onCone(h.prim as Cone, h.p, V);
        if (Math.floor(t * 7 + around / 1.5) % 2 === 0) return sh(WRAP, h.tone - 1);
      }
      return null;
    },
  });
  const G = (sv: number, up = 0, left = 0): V3 => gunPt(gun, sv, up, left);
  // the breech, the reinforce, the chase, the muzzle's swell: one piece of iron
  sc.cone(ironM, 'gun', G(-0.4), G(0.9), GUN.baseR - 0.35, GUN.baseR, 0.5, { tag: 'breech' });
  sc.cone(ironM, 'gun', G(0.9), G(GUN.trunS), GUN.breechR, GUN.breechR - 0.25, 0.8, { tag: 'reinforce' });
  sc.cone(ironM, 'gun', G(GUN.trunS), G(GUN.swellS), GUN.chaseR0, GUN.chaseR1, 0.9, { tag: 'chase' });
  sc.cone(ironM, 'gun', G(GUN.swellS - 0.6), G(GUN.muzzleS), GUN.chaseR1 + 0.1, GUN.muzzleR, 1.0, { tag: 'swell', cuts: [keepBelow(P, G(GUN.muzzleS))] });
  // the bore, carved into it
  sc.cone(ironM, 'gun', G(GUN.muzzleS - 4.2), G(GUN.muzzleS + 1.0), GUN.boreR, GUN.boreR, 0.2, { tag: 'bore', carve: true });
  // (and out of the bronze lip round the muzzle, so the bore is open right through it)
  sc.cone(bronzeM, 'gun', G(GUN.muzzleS - 4.2), G(GUN.muzzleS + 1.0), GUN.boreR, GUN.boreR, 0.2, { tag: 'bore', carve: true });
  // the cascabel: its neck and knob
  sc.cone(ironM, 'gun', G(-0.4), G(GUN.knobS + 0.8), 1.25, 1.0, 0.6, { tag: 'neck' });
  sc.ell(ironM, 'gun', G(GUN.knobS), [mul(P, GUN.knobR), mul(V, GUN.knobR), mul(A, GUN.knobR)], 0.5, { tag: 'knob' });
  // the trunnions, each side at the balance
  for (const side of [1, -1]) sc.cone(ironM, 'gun', G(GUN.trunS, -0.3, side * (GUN.breechR - 0.6)), G(GUN.trunS, -0.3, side * (GUN.breechR + 1.0)), 1.1, 1.0, 0.3, { tag: 'trunnion' });
  // the bronze bands: the base ring, at the trunnions, mid-chase, the muzzle's lip
  for (const [b0, b1, r] of [
    [0.05, 0.85, GUN.baseR + 0.25],
    [GUN.trunS - 0.55, GUN.trunS + 0.25, GUN.breechR + 0.1],
    [13.0, 13.8, GUN.chaseR0 + 0.2],
    [GUN.muzzleS - 0.9, GUN.muzzleS - 0.1, GUN.muzzleR + 0.3],
  ] as const) {
    // (a ring: a short rod cut flat at both ends, so its round ends never swell into a ball)
    sc.cone(bronzeM, 'gun', G(b0 - r), G(b1 + r), r, r, 0.2, { tag: 'band', cuts: [keepBelow(P, G(Math.min(b1, GUN.muzzleS - 0.1))), keepBelow(mul(P, -1), G(b0))] });
  }
  // the touch-hole's bronze vent, on top at the breech
  sc.cone(bronzeM, 'gun', G(1.6, GUN.breechR - 0.3), G(1.6, GUN.breechR + 0.35), 0.75, 0.65, 0.2, { tag: 'vent' });
  // the spade grip: a bronze arm down from the cascabel, its handle wrapped in leather
  const sp = spadeOf(gun);
  sc.cone(bronzeM, 'gun', G(-0.8, -0.4), sp.a, 0.85, 0.8, 0.3, { tag: 'spadeArm' });
  sc.cone(wrapM, 'gun', sp.a, sp.b, 0.95, 1.05, 0.2, { tag: 'spade' });
  sc.ell(bronzeM, 'gun', add(sp.b, mul(sp.dir, -0.4)), [mul(sp.dir, 0.7), mul(P, 1.25), mul(A, 1.25)], 0.2, { tag: 'spadeFoot' });
  // the carrying loop on top over the balance: two posts and a bar
  const lp = loopOf(gun);
  sc.cone(bronzeM, 'gun', G(GUN.loopS0, GUN.breechR - 0.6), lp.a, 0.65, 0.62, 0.3, { tag: 'loop' });
  sc.cone(bronzeM, 'gun', G(GUN.loopS1, GUN.chaseR0 - 0.4), lp.b, 0.65, 0.62, 0.3, { tag: 'loop' });
  sc.cone(bronzeM, 'gun', lp.a, lp.b, 0.62, 0.62, 0.3, { tag: 'loop' });
  // the spark of the friend's cyan at the touch-hole
  sc.mark(G(1.6, GUN.breechR + 0.55), CYAN[3], 1, 1, 0, 0, 1.5);

  // ---- THE HANDS ----
  const handM = sc.mat({
    ramp: SKIN,
    paint: (h) => {
      const k = dk(h.prim.piece);
      if (h.prim.tag === 'knuckle' && h.tone >= 3) return sh(SKIN, 4);
      if (h.prim.tag === 'nail') return sh(SKIN, Math.max(3, h.tone + 1));
      // (18 Dec 2026, the ruling on hands at a hero's size: the curled fingers a darker band under the lit row of knuckles, not a
      // speckle; the thumb a lit mark of its own over the grip)
      if (h.prim.tag === 'fingers') return sh(SKIN, Math.min(2, h.tone - 1) - k);
      if (h.prim.tag === 'thumb') return sh(SKIN, Math.max(3, h.tone + 1) - k);
      return k ? sh(SKIN, h.tone - 1) : null;
    },
  });
  /** A fist round a grip that runs along `grip` through its middle (the hand's own: d down it, top its thumb's side, inw its palm's). */
  const fist = (side: 'L' | 'R', grip: V3): void => {
    const Am = side === 'L' ? AL : AR;
    const { el, ha } = Am;
    const d = norm(sub(ha, el));
    const top = norm(sub(grip, mul(d, dot(grip, d))), u);
    const inw = side === 'R' ? norm(cross(top, d)) : norm(cross(d, top));
    const piece = `arm${side}`;
    const centre = add(ha, mul(d, FIST_AHEAD));
    sc.cone(handM, piece, Am.wrist, add(ha, mul(d, 0.6 * F)), 2.0, 2.15 * F, 0.9, { tag: 'wrist' });
    sc.box(handM, piece, add(centre, mul(inw, -0.35)), [mul(d, 1.9 * F), mul(top, 2.25 * F), mul(inw, 1.6 * F)], 1.1 * F, 1.0, { tag: 'fist' });
    // the fingers, rolled round the grip on its far side, and the ridge of the knuckles
    sc.cone(handM, piece, add(ha, add(mul(d, 2.75 * F), add(mul(inw, 0.85 * F), mul(top, 1.75 * F)))), add(ha, add(mul(d, 2.75 * F), add(mul(inw, 0.85 * F), mul(top, -1.85 * F)))), 1.1 * F, 1.0 * F, 0.6, { tag: 'fingers' });
    for (let i = 0; i < 4; i++) {
      const kk = 1.65 - i * 1.12;
      sc.ell(handM, piece, add(ha, add(mul(d, 3.0 * F), add(mul(inw, -0.45 * F), mul(top, kk * F)))), [mul(d, 0.62 * F), mul(top, 0.6 * F), mul(inw, 0.78 * F)], 0.45, { tag: 'knuckle' });
    }
    // the thumb, locked over the fingers
    sc.cone(handM, piece, add(ha, add(mul(d, 0.8 * F), add(mul(top, 2.0 * F), mul(inw, 0.6 * F)))), add(ha, add(mul(d, 2.4 * F), add(mul(top, 1.55 * F), mul(inw, 1.75 * F)))), 0.9 * F, 0.78 * F, 0.5, { tag: 'thumb' });
  };
  /** An open hand cupped under the barrel at `sv`: the palm under it, the four fingers curled up round its side, the thumb up the other. */
  const cradle = (side: 'L' | 'R', sv: number, over = false): void => {
    const Am = side === 'L' ? AL : AR;
    const { el, ha } = Am;
    const piece = `arm${side}`;
    const d = norm(sub(ha, el));
    const C = G(sv);
    const rg = gunR(sv) + 0.15;
    // (under the barrel as the world has it, however the gun is rolled)
    // (over: the palm laid on its top, the fingers curled down its side, as a hand steadies it from above)
    const W = over ? mul(upOf(P), -1) : upOf(P);
    // the way the fingers go round: the forearm's way, square to the barrel and to its up
    let H = sub(d, mul(P, dot(d, P)));
    H = sub(H, mul(W, dot(H, W)));
    H = norm(H, A);
    const ring = (th: number, rho: number, along = 0): V3 => add(C, add(mul(P, along), mul(add(mul(W, -Math.cos(th)), mul(H, Math.sin(th))), rg + rho)));
    const tang = (th: number): V3 => norm(add(mul(W, Math.sin(th)), mul(H, Math.cos(th))));
    const rad = (th: number): V3 => norm(add(mul(W, -Math.cos(th)), mul(H, Math.sin(th))));
    const D2R = Math.PI / 180;
    // (the heel of the hand and the wrist, from the forearm)
    const heel = ring(-38 * D2R, 0.75 * F);
    sc.cone(handM, piece, Am.wrist, heel, 2.0, 1.75 * F, 0.9, { tag: 'wrist' });
    // the palm, laid round the barrel's underside
    const pc = ring(-6 * D2R, 0.7 * F);
    sc.box(handM, piece, pc, [mul(tang(-6 * D2R), 1.9 * F), mul(P, 1.85 * F), mul(rad(-6 * D2R), 0.72 * F)], 0.6 * F, 1.0, { tag: 'palm' });
    // four fingers, side by side along the barrel, each curled up round its side in three joints
    for (let i = 0; i < 4; i++) {
      const al = (1.35 - i * 0.9) * F * 0.95;
      const rf2 = (i === 3 ? 0.46 : 0.54) * F;
      const pts = [22, 58, 92, 118].map((deg) => ring(deg * D2R, 0.55 * F, al));
      for (let j = 0; j < 3; j++) sc.cone(handM, piece, pts[j], pts[j + 1], rf2, rf2 * 0.92, 0.5, { tag: 'fingers' });
      sc.ell(handM, piece, ring(30 * D2R, 0.85 * F, al), [mul(tang(30 * D2R), 0.7 * F), mul(P, 0.55 * F), mul(rad(30 * D2R), 0.6 * F)], 0.4, { tag: 'knuckle' });
      sc.ell(handM, piece, ring(118 * D2R, 0.62 * F, al), [mul(tang(118 * D2R), 0.4 * F), mul(P, 0.42 * F), mul(rad(118 * D2R), 0.32 * F)], 0.3, { tag: 'nail' });
    }
    // the thumb: from the heel up the near side of the barrel
    const tb = [ring(-40 * D2R, 0.9 * F, -1.5 * F), ring(-70 * D2R, 0.6 * F, -1.2 * F), ring(-96 * D2R, 0.5 * F, -0.6 * F)];
    sc.cone(handM, piece, tb[0], tb[1], 0.85 * F, 0.72 * F, 0.5, { tag: 'thumb' });
    sc.cone(handM, piece, tb[1], tb[2], 0.72 * F, 0.62 * F, 0.4, { tag: 'thumb' });
  };
  const handFor = (side: 'L' | 'R', on: HandOn): void => {
    if (on.kind === 'cradle') cradle(side, on.s);
    else if (on.kind === 'over') cradle(side, on.s, true);
    else if (on.kind === 'spade') fist(side, sp.dir);
    else if (on.kind === 'loop') fist(side, norm(sub(lp.b, lp.a)));
    else {
      const Am = side === 'L' ? AL : AR;
      fist(side, norm(cross(Am.fd, side === 'L' ? l : mul(l, -1))));
    }
  };
  const other: 'L' | 'R' = hold.bearer === 'L' ? 'R' : 'L';
  handFor(hold.bearer, hold.bear);
  handFor(other, hold.other);

  return { sc, s, gun };
}

/** The canvas he is painted on (the Brawler's own, VET_CANVAS). */
export const BRUTE_CANVAS = { w: 220, h: 196, ax: 110, ay: 160 };

/** THE HARBOUR BRUTE, painted from in front as the game shows heroes (truly turned by `turn`), with the friend's crisp cyan edge. */
export function paintBrute(hold: CannonHold, turn = 0, view: GameView = 'front'): Drawn {
  const fig = sculptBrute(hold, turn);
  return draw(fig.sc, view, BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, CYAN[2]);
}

void elbowFor;
