// THE CANNONEER MOVING: THE HARBOUR BRUTE STANDING, WALKING AND RUNNING, AT 30 A SECOND (heroes6, 11 Dec 2026). A MOCK-UP:
// FILMS FOR THE OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His order for the new heroes: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their
// idle stance in 30fps.  Then we'll start designing moves and traits”. His pick of the Cannoneer: the Harbour Brute, redrawn,
// with the cannon carried low (hold C: “Gotta be C”), after “Harbor brute, but he looks really bad.  You gotta fix his arms and
// get that cannon hold right”. To every hero, 11 Dec: “The stances, walks, and even bulk and wireframes need to be unique to
// each character”. And of the Cannoneer himself, 11 Dec, asked what he is known by at a glance: “His sheer size”; how he
// moves: “Heavy but quick”; his nature: “Gruff, loud dockhand (Recommended)”.
//
// HIS BODY (dev/heroes6/sculpt_cannoneer.ts BRUTE_BUILD): the biggest of the heroes, a barrel, taller and broader than the
// Brawler; his weight sits low, in his belly and hips. HOW HE MOVES (his rulebook's Movement 2, each its own way): HEAVY BUT
// QUICK, A CHARGING BULL. All his weight in every move, and every move snapped through, never drifting: he drops into his
// knees and drives up out of them; he goes hard off the floor and lands hard on it, sinking. Flat-footed and from the hips,
// never on his toes (that is the Brawler's); a gruff, loud dock-hand, restless with it.
//
// THE STANCE (`idleAt`, 90 frames, 3 s): hold C, sunk low, knees bent and out. He breathes hard, three times a round, chest
// and shoulders heaving, the gun a beat behind. HIS HABIT: HE HEFTS THE CANNON. He drops into his knees and snaps the gun up
// in both fists in three frames, elbows bent, shoulders shrugged, chin up; slams it back down into his hands in three more,
// knees and gun dipping past where they rest and bouncing back; the slam knocks a puff of the friend's cyan smoke out of the
// bore (a thin wisp always curls from it, as from a gun just fired); and he cracks his neck, snap one way, snap the other.
//
// THE WALK (`walkAt`, 28 frames, two steps) AND THE RUN (`runAt`, 20 frames, two strides at the game's hero pace): the same
// gait made two ways (`gaitAt`). Each foot comes down and stays where it lands while the game carries him on (Movement 8),
// rolls off its ball and is carried through to land again. WALKING, a dock-hand's rolling stride with drive: leaning into it,
// his hips swaying out over the foot he stands on, his trunk rolling with them, the gun hitched up and swinging a beat
// behind. RUNNING, a charging bull: leaning hard into it, head up, each stride a heavy bound, off the floor between strides
// and landing hard, sinking into the knee; his trunk wrenching side to side, the gun carried high across his belly and
// pumping with it.
//
// Everything is a smooth function round the loop (each `track` a closed curve through its keys), so every round joins with
// no jump.

import { BRUTE_BUILD, CANNON_HOLDS, GUN, gunPt, gunR, holdOf } from './sculpt_cannoneer';
import type { CannonHold, GunAt } from './sculpt_cannoneer';
import { add, dot, len, lerp3, mul, norm, sub } from '../../art/skeleton';
import type { Bones, Skeleton, V3 } from '../../art/skeleton';

/** Frames a second. */
export const CFPS = 30;
/** One tile of the floor in his own measure (art: VET_TILE). */
export const TILE = 32 / Math.sqrt(2 / 3);
/** The game's hero pace, tiles a second (art/moves3.ts GRIP_SPEED): his run's. */
export const HERO_PACE = 4.6;
/** His stance's round. */
export const IDLE_LONG = 90;

const C = CANNON_HOLDS.find((h) => h.id === 'C') as CannonHold;

/**
 * HOW HE CARRIES THE GUN in each (his right fist's place along his chest, from his shoulder, and the way the gun points): hold C
 * standing; hitched up to walk; high across his belly to run. Each found by measure so that his left fist is truly on the loop
 * with its elbow soft and his arms and legs stay clear of the gun in every frame (tools/heroes6_cannoneer_checks.ts).
 */
export const CARRY: Record<'walk' | 'run', { rhx: number; rhy: number; rhz: number; re: number; aim: V3 }> = {
  walk: { rhx: 8, rhy: 6, rhz: -15, re: 6, aim: [0.93, 0.15, -0.12] },
  // (re: his right elbow kept in by the carry, 18 Dec 2026: at 10 the upper arm pressed into his side as he ran, up to 1.11 into
  // the vest and 0.49 into him, in every frame; at -3 it is clear, the gun and both fists where they were: heroes6_cannoneer_clip.ts)
  run: { rhx: 8.3, rhy: 4.5, rhz: -10, re: -3, aim: [0.93, 0.3, -0.22] },
};

/**
 * A CLOSED CURVE THROUGH KEYS (frame, value) round a loop of `n` frames: a Catmull-Rom spline, so it passes through every key
 * smoothly and its end runs into its start.
 */
export function track(f: number, keys: ReadonlyArray<readonly [number, number]>, n: number): number {
  const k = keys.length;
  const ff = ((f % n) + n) % n;
  // (key j of the keys laid round and round the loop)
  const key = (j: number): [number, number] => {
    const w = Math.floor(j / k);
    const kk = keys[j - w * k];
    return [kk[0] + w * n, kk[1]];
  };
  let i = -1;
  for (let j = 0; j < k; j++) if (keys[j][0] <= ff) i = j;
  const [t0, v0] = key(i - 1);
  const [t1, v1] = key(i);
  const [t2, v2] = key(i + 1);
  const [t3, v3] = key(i + 2);
  const u = (ff - t1) / Math.max(1e-6, t2 - t1);
  // (tangents scaled to the keys' own spacing, so an uneven spacing does not overshoot)
  const m1 = ((v2 - v0) / Math.max(1e-6, t2 - t0)) * (t2 - t1);
  const m2 = ((v3 - v1) / Math.max(1e-6, t3 - t1)) * (t2 - t1);
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * v2 + (u3 - u2) * m2;
}

/** A pose of his: hold C with this frame's bones and the way the gun points (the smoke out of it: `smokeAt`). */
export interface CannonFrame {
  hold: CannonHold;
}

const TAU = Math.PI * 2;
const D2R = Math.PI / 180;

// ---------------------------------------------------------------------------------------------
// THE STANCE

/**
 * HIS HEFT (frames of the round): he drops into his knees 34-41; heaves the gun up 41-47; holds it 47-49; slams it down 49-53;
 * dips past, bounces and settles 53-66; cracks his neck 66-86. (The heave was 44-47 until 18 Dec 2026: three frames from hip to
 * chest, a jump, not a heave with weight (the second check's fault 2, the rulebook's Movement 5); six frames now, and the slam
 * four, out of a shorter hold.)
 */
const HEFT = {
  pz: [[0, 0], [34, 0], [38, -1.8], [41, -2.6], [47, 1.3], [49, 1.1], [53, -2.6], [56, -0.1], [60, -0.8], [66, 0], [88, 0]] as const,
  rhz: [[0, 0], [34, 0], [38, -0.3], [41, -0.5], [47, 6.4], [49, 6.6], [53, -0.6], [56, 0.9], [60, -0.2], [66, 0], [88, 0]] as const,
  rhx: [[0, 0], [34, 0], [38, 0.9], [41, 1.4], [47, -1.6], [49, -1.6], [53, 0.4], [58, 0], [88, 0]] as const,
  bend: [[0, 0], [34, 0], [38, 3.5], [41, 5.5], [47, -10], [49, -10], [53, 5], [56, -1.5], [60, 1], [66, 0], [88, 0]] as const,
  shrug: [[0, 0], [34, 0], [41, 0], [47, 0.46], [49, 0.48], [53, 0.04], [58, 0], [88, 0]] as const,
  // (the muzzle: dips as he sinks, comes up level as it is hefted, slams down past and swings back)
  aimZ: [[0, 0], [34, 0], [41, -0.06], [47, 0.18], [49, 0.18], [53, -0.12], [56, 0.05], [60, -0.015], [65, 0], [88, 0]] as const,
  faceUp: [[0, 0], [34, 0], [41, -5], [47, 8], [49, 8], [53, -6], [58, 0], [88, 0]] as const,
  // (his neck cracked: snapped one way, held, snapped the other, held, and straight)
  faceTilt: [[0, 0], [66, 0], [69, 12], [72, 12], [75, -10], [79, -10], [85, 0]] as const,
  faceTurn: [[0, 0], [66, 0], [69, -5], [72, -5], [75, 6], [79, 6], [85, 0]] as const,
};

/**
 * HIM STANDING at a frame of the round (0..89, fractions too): hold C, his hard breathing, his weight shifted foot to foot, his
 * heft.
 */
export function idleAt(f: number): CannonFrame {
  const n = IDLE_LONG;
  const th = (f / n) * TAU;
  // three hard breaths a round (0 out, 1 in): quick in, slow out; the gun a beat behind the chest
  const ph = ((((f / n) * 3) % 1) + 1) % 1;
  const br = ph < 0.35 ? 0.5 - 0.5 * Math.cos((ph / 0.35) * Math.PI) : 0.5 + 0.5 * Math.cos(((ph - 0.35) / 0.65) * Math.PI);
  const ph2 = ((((f - 3) / n) * 3 % 1) + 1) % 1;
  const brLag = ph2 < 0.35 ? 0.5 - 0.5 * Math.cos((ph2 / 0.35) * Math.PI) : 0.5 + 0.5 * Math.cos(((ph2 - 0.35) / 0.65) * Math.PI);
  const tr = (k: keyof typeof HEFT): number => track(f, HEFT[k], n);
  const b = C.bones;
  // (his weight shifted onto one foot and the other: quick across, then held)
  const shift = Math.tanh(2.2 * Math.sin(th)) / Math.tanh(2.2);
  const bones: Partial<Bones> = {
    ...b,
    pz: (b.pz as number) + 0.55 * br + tr('pz'),
    py: 0.9 * shift,
    roll: 2.2 * shift,
    side: -1.3 * shift,
    yaw: (b.yaw as number) + 2 * Math.sin(th + 0.6),
    bend: (b.bend as number) - 2.2 * br + tr('bend'),
    hunch: 2 - 2.8 * br,
    shrug: 0.12 + 0.16 * br + tr('shrug'),
    faceUp: (b.faceUp as number) + 2.5 * br + tr('faceUp'),
    faceTilt: tr('faceTilt') - 1.5 * shift,
    faceTurn: (b.faceTurn as number) + 3 * Math.sin(th + 0.3) + tr('faceTurn'),
    // (his knees take his weight as it goes onto each foot)
    lk: (b.lk as number) + 2.5 * shift,
    rk: (b.rk as number) + 2.5 * shift,
    rhx: (b.rhx as number) + tr('rhx'),
    rhz: (b.rhz as number) - 0.6 * brLag + 0.35 * br + tr('rhz'),
  };
  const A = C.aim as V3;
  const aim: V3 = norm([A[0], A[1] + 0.03 * Math.sin(th - 0.8), A[2] + tr('aimZ') - 0.03 * brLag]);
  return { hold: { ...C, id: 'C-idle', bones, aim } };
}

// ---------------------------------------------------------------------------------------------
// THE WALK AND THE RUN

/** A gait of his: how long a round (two steps), how fast, how each foot goes, and how his body and the gun go with them. */
export interface Gait {
  id: 'walk' | 'run';
  long: number;
  /** Tiles a second. */
  pace: number;
  /** The share of the round each foot is on the floor (over a half: both down between steps; under: both off). */
  on: number;
  /** Feet set out wider, and turned out (degrees); how high a foot is carried; tipped at the strike (toes up) and the push. */
  wide: number;
  toeOut: number;
  lift: number;
  strike: number;
  push: number;
  /** How much a landing foot paws back to meet the floor's speed (0 none, 1 all of it). */
  paw: number;
  /** His bones as he goes (the carry of the gun laid over them: CARRY). */
  bones: Partial<Bones>;
  /** His hips: how far they rise and sink (and where in a step they are lowest), sway out over the foot down, roll. */
  bob: number;
  low: number;
  sway: number;
  roll: number;
  /** His hips turned with his legs, his chest turned back against them; the gun's bob and swing a beat behind. */
  yaw: number;
  twist: number;
  gunBob: number;
  gunSwing: number;
}

export const WALK: Gait = {
  id: 'walk', long: 28, pace: 1.25, on: 0.56, wide: 1.8, toeOut: 11, lift: 4.6, strike: -14, push: 32, paw: 0.35,
  bones: { ...C.bones, pz: -3.9, yaw: -8, twist: 0, pitch: 3, bend: 1, hunch: 4, shrug: 0.18, faceTurn: -4, faceUp: 5, lk: 14, rk: -16 },
  bob: 1.0, low: 0.1, sway: 2.2, roll: 6.5, yaw: 7, twist: 6, gunBob: 0.8, gunSwing: 0.1,
};
export const RUN: Gait = {
  id: 'run', long: 20, pace: HERO_PACE, on: 0.25, wide: 0.6, toeOut: 6, lift: 9.5, strike: -6, push: 36, paw: 0.25,
  bones: { ...C.bones, pz: -3.6, yaw: -6, twist: 0, pitch: 11, bend: 5, hunch: 5, shrug: 0.24, faceTurn: -2, faceUp: 14, lk: 8, rk: -10 },
  bob: 1.7, low: 0.22, sway: 1.4, roll: 5, yaw: 10, twist: 9, gunBob: 1.4, gunSwing: 0.12,
};
export const WALK_LONG = WALK.long;
export const RUN_LONG = RUN.long;
/** How far the floor goes by under him a frame (his measure). */
export const stepOf = (g: Gait): number => (g.pace * TILE) / CFPS;

/**
 * THE ANKLE THAT PUTS A FOOT FLAT AT `x` (along his forward, measured from where it is standing), TIPPED `p` degrees about the
 * part of it on the floor: about the heel while the toes are up, about the ball while the heel is up; so the part on the floor
 * stays where it is (no slide). Returns the ankle's forward and up, from where it is standing.
 */
function rolled(x: number, p: number): { x: number; z: number } {
  const B = BRUTE_BUILD;
  const r = p * D2R;
  // the foot's own points from the ankle, tipped toes-down by r (skeleton.ts: ry): heel (-heel, -ankle), ball (ball, -ankle)
  const tip = (vx: number, vz: number): [number, number] => [vx * Math.cos(r) + vz * Math.sin(r), -vx * Math.sin(r) + vz * Math.cos(r)];
  if (p < 0) {
    const [hx, hz] = tip(-B.heel, -B.ankle);
    return { x: x - B.heel - hx, z: -B.ankle - hz };
  }
  const [bx, bz] = tip(B.ball, -B.ankle);
  return { x: x + B.ball - bx, z: -B.ankle - bz };
}
const smooth = (k: number): number => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** One foot, `u` of the way through its own round (0: it strikes the floor): its ankle (forward, up) and how it is tipped. */
function footAt(g: Gait, u: number): { x: number; z: number; p: number } {
  const w = ((u % 1) + 1) % 1;
  const step = stepOf(g);
  const S = step * g.on * g.long;
  if (w <= g.on) {
    // ON THE FLOOR: going back under him at the floor's own speed; struck, flat, rolled up onto its ball
    const k = w / g.on;
    const x = S / 2 - S * k;
    const p = k < 0.14 ? g.strike * (1 - smooth(k / 0.14)) : k > 0.6 ? g.push * smooth((k - 0.6) / 0.4) : 0;
    const a = rolled(x, p);
    return { x: a.x, z: a.z, p };
  }
  // IN THE AIR: from where it pushed off to where it strikes next, pawing back to meet the floor as it comes down
  const s = (w - g.on) / (1 - g.on);
  const from = rolled(-S / 2, g.push);
  const to = rolled(S / 2, g.strike);
  const T = (1 - g.on) * g.long;
  const v = -step * T * g.paw;
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;
  const x = h00 * from.x + h10 * v + h01 * to.x + h11 * v;
  // (carried up highest early, the heel kicked up behind, and brought down to the floor)
  const z = from.z * (1 - s) + to.z * s + g.lift * Math.sin(Math.PI * Math.pow(s, 0.75));
  const p = s < 0.45 ? g.push * (1 - smooth(s / 0.45)) : g.strike * smooth((s - 0.45) / 0.55);
  return { x, z, p };
}

/** HIM GOING (walking or running) at a frame of the gait's round. */
export function gaitAt(g: Gait, f: number): CannonFrame {
  const n = g.long;
  const u = f / n;
  const th = u * TAU;
  const L = footAt(g, u);
  const R = footAt(g, u + 0.5);
  // a step's own phase (0 at each foot's strike)
  const st = (u * 2) % 1;
  const b = g.bones;
  const carry = CARRY[g.id];
  // (his hips lowest as he takes his weight on the foot that struck, highest as he goes over it, or flies off it)
  const bob = -Math.cos(TAU * (st - g.low));
  // (his weight out over the foot he stands on: the left from its strike at 0)
  const sway = Math.sin(th - 0.35);
  const bones: Partial<Bones> = {
    ...b,
    pz: (b.pz as number) + g.bob * bob,
    py: g.sway * sway,
    roll: g.roll * sway,
    side: -0.45 * g.roll * sway,
    yaw: (b.yaw as number) - g.yaw * Math.cos(th),
    twist: g.twist * Math.cos(th),
    bend: (b.bend as number) + 1.2 * bob,
    faceTilt: -0.55 * g.roll * sway,
    faceUp: (b.faceUp as number) - 0.8 * bob,
    lfx: L.x, lfz: L.z, lfp: L.p, lfy: g.wide, lft: g.toeOut,
    rfx: R.x, rfz: R.z, rfp: R.p, rfy: -g.wide, rft: -g.toeOut,
    // (each knee bends more as its foot is carried)
    lk: (b.lk as number) + 4 * Math.max(0, -Math.cos(th)),
    rk: (b.rk as number) - 4 * Math.max(0, Math.cos(th)),
    // the gun, carried as he carries it going, bobs and swings a beat behind his body
    rhIn: 0, rhx: carry.rhx, rhy: carry.rhy + 0.5 * Math.sin(th - 1.3), rhz: carry.rhz + g.gunBob * -Math.cos(TAU * (st - g.low - 0.22)), re: carry.re,
  };
  const A = carry.aim;
  const aim: V3 = norm([A[0], A[1] + g.gunSwing * Math.sin(th - 1.4), A[2] + 0.04 * Math.cos(TAU * (st - g.low - 0.25))]);
  return { hold: { ...C, id: `C-${g.id}`, bones, aim } };
}
export const walkAt = (f: number): CannonFrame => gaitAt(WALK, f);
export const runAt = (f: number): CannonFrame => gaitAt(RUN, f);

// ---------------------------------------------------------------------------------------------
// THE CYAN SMOKE OUT OF THE BORE

/** A puff of the smoke: where (his measure), how big, and how far gone (0 fresh, 1 gone). */
export interface Puff {
  p: V3;
  r: number;
  gone: number;
  /** How bright: 0 the thin wisp (dimmer), 1 the heft's puff (its fresh smoke at its lightest). */
  glow: number;
  /** Its own number, so its clump's lobes lie their own way (and the same way every frame of its life). */
  seed: number;
}

/** The muzzle's middle and the way the gun points, at a frame of the stance (each frame's found once). */
const muzzles = new Map<number, { m: V3; P: V3 }>();
function muzzleOf(f: number): { m: V3; P: V3 } {
  let got = muzzles.get(f);
  if (!got) {
    const { gun } = holdOf(idleAt(f).hold);
    muzzles.set(f, (got = { m: gunPt(gun, GUN.muzzleS - 0.4), P: gun.P }));
  }
  return got;
}

/**
 * THE SMOKE at a frame of the stance. A THIN WISP always curling up out of the bore, as from a gun that has been fired: a
 * ribbon of small round puffs let go every two frames, each swelling and breaking up as it rises, each rising from where the muzzle was when it was let go, swaying as it
 * goes (the sway's phase turning slowly round the loop, so the ribbon waves), thinning out and gone in 26 frames. And THE
 * PUFF THE HEFT'S SLAM KNOCKS OUT OF IT as the gun drops into his hands (frame 53): a burst of bigger puffs thrown out of the
 * bore and rolling up, gone by frame 83.
 */
export function smokeAt(f: number): Puff[] {
  const n = IDLE_LONG;
  const out: Puff[] = [];
  const add1 = (born: number, life: number, r0: number, r1: number, rise: number, push: number, curl: number, phase: number, glow: number): void => {
    // (its age round the loop, so a puff let go near the end of the round goes on at the start of the next)
    const age = (((f - born) % n) + n) % n;
    if (age >= life) return;
    const k = age / life;
    const { m, P } = muzzleOf(((born % n) + n) % n);
    // (thrown out along the bore, slowing; rising, faster as it goes; swaying across)
    const thrown = mul(P, push * (1 - Math.exp(-age / 3.5)));
    const up = rise * age + 0.012 * age * age;
    const sw = curl * Math.sin(age * 0.3 + phase) * Math.min(1, age / 8);
    // (swaying along his x, so the curl shows facing you and facing away alike)
    const p: V3 = add(m, add(thrown, [-0.06 * age + sw * 1.0, 0.05 * age + sw * 0.1, up]));
    out.push({ p, r: r0 + (r1 - r0) * Math.sqrt(k), gone: k, glow, seed: born * 7 + glow * 101 });
  };
  for (let b = 0; b < n; b += 2) add1(b, 26, 1.3, 2.9, 0.34, 0.9, 2.0, (b / n) * TAU * 3, 0);
  // (the heft's puff, knocked out of the bore as he slams the gun down into his hands)
  for (let j = 0; j < 5; j++) add1(53 + j, 30 - j * 2, 2.6 - j * 0.15, 6.6 - j * 0.45, 0.55 + j * 0.04, 4.4 - j * 0.7, 1.7, j * 1.3, 1);
  return out;
}

// ---------------------------------------------------------------------------------------------
// THE CHECKS (measured, not judged by eye: his rulebook's How art is made 11)

/**
 * HOW CLEAR HIS LEGS ARE OF THE GUN at a pose (the thigh and the shin, their own thickness and the trousers' and the gun's
 * taken off; below 0, through it).
 */
export function legsClearOfGun(s: Skeleton, gun: GunAt): number {
  const B = BRUTE_BUILD;
  let worst = Infinity;
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    for (let i = 0; i <= 40; i++) {
      const k = i / 40;
      const p = k < 0.5 ? lerp3(hip, knee, k * 2) : lerp3(knee, ankle, (k - 0.5) * 2);
      // (the trousers' own thickness over the leg)
      const r = (k < 0.5 ? B.legR[0] + (B.legR[1] - B.legR[0]) * k * 2 : B.legR[1] + (B.legR[2] - B.legR[1]) * (k - 0.5) * 2) * 1.05 + 1.0;
      const v = sub(p, gun.c);
      const al = dot(v, gun.P);
      const sAt = Math.max(GUN.knobS, Math.min(GUN.muzzleS, al));
      const rad = len(sub(v, mul(gun.P, al)));
      const gap = al < GUN.knobS - 1 || al > GUN.muzzleS + 0.5 ? len(sub(p, gunPt(gun, sAt))) - r : rad - gunR(sAt) - r;
      worst = Math.min(worst, gap);
    }
  }
  return worst;
}

/** THE LIMITS AT A FRAME: each knee's bend and that it bends forward, each elbow's, the feet on the floor. */
export function limitsOf(hold: CannonHold): { kneeL: number; kneeR: number; elbowL: number; elbowR: number; kneeFwdL: number; kneeFwdR: number; floor: number; s: Skeleton; gun: GunAt } {
  const { s, gun } = holdOf(hold);
  const ang = (a: V3, b: V3, c: V3): number => Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(a, b)), norm(sub(c, b)))))) / D2R;
  const fwd = s.hips[0];
  // (a knee bends the real way: its point is ahead of the line from hip to ankle)
  const kf = (hip: V3, knee: V3, ankle: V3): number => {
    const mid = lerp3(hip, ankle, 0.5);
    return dot(sub(knee, mid), fwd);
  };
  return {
    kneeL: 180 - ang(s.hipL, s.kneeL, s.ankleL),
    kneeR: 180 - ang(s.hipR, s.kneeR, s.ankleR),
    elbowL: 180 - ang(s.shoulderL, s.elbowL, s.handL),
    elbowR: 180 - ang(s.shoulderR, s.elbowR, s.handR),
    kneeFwdL: kf(s.hipL, s.kneeL, s.ankleL),
    kneeFwdR: kf(s.hipR, s.kneeR, s.ankleR),
    floor: Math.min(s.heelL[2], s.toeL[2], s.heelR[2], s.toeR[2]),
    s,
    gun,
  };
}

