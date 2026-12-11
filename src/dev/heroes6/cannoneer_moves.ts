// THE CANNONEER MOVING: THE HARBOUR BRUTE'S STANCE AND HIS WALK, AT 30 A SECOND (heroes6, 11 Dec 2026). A MOCK-UP: FILMS FOR
// THE OWNER; NOTHING OF THE GAME IMPORTS IT.
//
// His order for the new heroes: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their
// idle stance in 30fps.  Then we'll start designing moves and traits”. His pick of the Cannoneer: the Harbour Brute, redrawn,
// with the cannon carried low (hold C: “Gotta be C”), after “Harbor brute, but he looks really bad.  You gotta fix his arms and
// get that cannon hold right”. And to every hero, 11 Dec: “The stances, walks, and even bulk and wireframes need to be unique
// to each character”.
//
// HIS BODY (dev/heroes6/sculpt_cannoneer.ts BRUTE_BUILD): a barrel built low, short thick legs, long hauling arms, a bull
// neck, sloped shoulders; his weight sits in his belly and hips, over flat feet set wide. HOW HE MOVES (his rulebook's
// Movement 2, each its own way): SLOW AND IMMOVABLE. A dock-hand under a load: flat-footed, everything from the hips and the
// knees, the gun's weight hanging off his arms and dragging behind every move of his body. Never on his toes (that is the
// Brawler's); never quick but for the snap of a heft.
//
// THE STANCE (`idleAt`, 90 frames, 3 s): hold C, sunk low, knees bent and out, leaning back against the gun. He breathes
// deep, twice a round, his chest and shoulders heaving and the gun a beat behind them; his weight rolls slowly from foot to
// foot. HIS HABIT: HE HEFTS THE CANNON. He sinks into his knees, drives up and snaps the gun up in both fists, elbows bent,
// shoulders shrugged; it drops back into his hands, heavy, his knees and the gun both dipping past where they rest and
// coming back; the jolt knocks a puff of the friend's cyan smoke out of the bore (a thin wisp of it rises from the bore all
// the time, as from a gun that has been fired); then he cracks his neck, one way and the other.
//
// THE WALK (`walkAt`, 40 frames, 1.33 s, two steps): A SAILOR'S ROLL. Each foot comes down heel first, flat, and rolls off
// its ball; it stays where it lands on the floor while the game carries him on (his rulebook's Movement 8). His hips sway out
// over the foot he stands on and the other hip drops; his whole trunk rolls with them, side to side, as a man's does who has
// walked decks; his hips turn with his legs and his chest turns back against them, so the gun in his fists stays before him.
// The gun is hitched up a little to walk (higher than he stands with it, so his thighs swing clear of it), and swings and
// bobs a beat behind his body.
//
// Everything is a smooth function round the loop (each `track` a closed curve through its keys), so the round joins with no
// jump.

import { BRUTE_BUILD, CANNON_HOLDS, GUN, gunPt, gunR, holdOf } from './sculpt_cannoneer';
import type { CannonHold, GunAt } from './sculpt_cannoneer';
import { add, dot, len, lerp3, mul, norm, sub } from '../../art/skeleton';
import type { Bones, Skeleton, V3 } from '../../art/skeleton';

/** Frames a second. */
export const CFPS = 30;
/** His stance's round, and his walk's (two steps). */
export const IDLE_LONG = 90;
export const WALK_LONG = 40;
/** One tile of the floor in his own measure (art: VET_TILE), and how fast he walks, tiles a second. */
export const TILE = 32 / Math.sqrt(2 / 3);
/** (Slow and heavy: under a tile a second. The game carries a hero at 4.6; a walk at that would be a run.) */
export const WALK_PACE = 0.62;
/** How far the floor goes by under him a frame, walking (his measure). */
export const WALK_STEP = (WALK_PACE * TILE) / CFPS;

const C = CANNON_HOLDS.find((h) => h.id === 'C') as CannonHold;
const C_AIM = C.aim as V3;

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

/** HIS HEFT (frames of the round): sinks 38-47, drives up 47-52, holds 52-56, drops 56-60, dips past and comes back 60-78. */
const HEFT = {
  pz: [[0, 0], [36, 0], [44, -1.5], [48, -2.1], [52, 1.0], [56, 0.9], [60, -2.0], [65, -0.2], [70, -0.8], [78, 0], [88, 0]] as const,
  rhz: [[0, 0], [36, 0], [44, -0.2], [48, -0.4], [52, 5.6], [56, 5.8], [60, -0.5], [65, 0.6], [70, -0.25], [78, 0], [88, 0]] as const,
  rhx: [[0, 0], [36, 0], [44, 0.9], [48, 1.4], [52, -1.4], [56, -1.4], [60, 0.3], [66, 0], [88, 0]] as const,
  bend: [[0, 0], [36, 0], [44, 3.5], [48, 5], [52, -9], [56, -9], [60, 4], [65, -1], [70, 1], [78, 0], [88, 0]] as const,
  shrug: [[0, 0], [36, 0], [48, 0], [52, 0.42], [56, 0.44], [60, 0.04], [66, 0], [88, 0]] as const,
  // (the muzzle: dips as he sinks, comes up level as it is hefted, drops past and swings back)
  aimZ: [[0, 0], [36, 0], [48, -0.06], [52, 0.16], [56, 0.16], [60, -0.1], [64, 0.04], [69, -0.014], [76, 0], [88, 0]] as const,
  faceUp: [[0, 0], [36, 0], [48, -4], [52, 6], [56, 6], [60, -5], [66, 0], [88, 0]] as const,
  // (his neck cracked, one way and the other, as the gun settles)
  faceTilt: [[0, 0], [64, 0], [70, 10], [75, 10], [80, -8], [84, -8], [89, 0]] as const,
};

/**
 * HIM STANDING at a frame of the round (0..89, fractions too): hold C, his breath, his weight rolled foot to foot, his heft.
 */
export function idleAt(f: number): CannonFrame {
  const n = IDLE_LONG;
  const th = (f / n) * TAU;
  // two deep breaths a round (0 out, 1 in); the gun a beat behind the chest
  const br = 0.5 - 0.5 * Math.cos(th * 2);
  const brLag = 0.5 - 0.5 * Math.cos(th * 2 - 0.9);
  const tr = (k: keyof typeof HEFT): number => track(f, HEFT[k], n);
  const b = C.bones;
  const bones: Partial<Bones> = {
    ...b,
    pz: (b.pz as number) + 0.45 * br + tr('pz'),
    py: 0.7 * Math.sin(th),
    roll: 1.6 * Math.sin(th),
    side: -1.0 * Math.sin(th),
    yaw: (b.yaw as number) + 1.5 * Math.sin(th + 0.6),
    bend: (b.bend as number) - 1.6 * br + tr('bend'),
    hunch: 2 - 2.2 * br,
    shrug: 0.12 + 0.12 * br + tr('shrug'),
    faceUp: (b.faceUp as number) + 2 * br + tr('faceUp'),
    faceTilt: tr('faceTilt') - 1.2 * Math.sin(th),
    faceTurn: (b.faceTurn as number) + 3 * Math.sin(th + 0.3),
    // (his knees take his weight as it rolls onto each foot)
    lk: (b.lk as number) + 2 * Math.sin(th),
    rk: (b.rk as number) + 2 * Math.sin(th),
    rhx: (b.rhx as number) + tr('rhx'),
    rhz: (b.rhz as number) - 0.55 * brLag + 0.35 * br + tr('rhz'),
  };
  const aim: V3 = norm([C_AIM[0], C_AIM[1] + 0.03 * Math.sin(th - 0.8), C_AIM[2] + tr('aimZ') - 0.025 * brLag]);
  return { hold: { ...C, id: 'C-idle', bones, aim } };
}

// ---------------------------------------------------------------------------------------------
// THE WALK

/** Each foot is on the floor this share of the round (a heavy walk: long on the floor, both feet down between steps). */
const ON = 0.62;
/** How far a foot goes back under him as it stands on the floor: the floor going by, frame for frame. */
const STRIDE = WALK_STEP * ON * WALK_LONG;
/** His feet set wide, turned out (a sailor's base), and how high a foot is carried (a heavy man's: low). */
const WIDE = 1.6;
const TOE_OUT = 11;
const LIFT = 3.4;
/** The foot tipped at the heel's strike (toes up) and at the toes' push off (heel up), degrees. */
const STRIKE = -16;
const PUSH = 30;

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

/** One foot, `u` of the way through its own round (0: its heel strikes): its ankle (forward, up) and how it is tipped. */
function footAt(u: number): { x: number; z: number; p: number } {
  const w = ((u % 1) + 1) % 1;
  if (w <= ON) {
    // ON THE FLOOR: going back under him at the floor's own speed; heel down, flat, rolled up onto its ball
    const x = STRIDE / 2 - STRIDE * (w / ON);
    const k = w / ON;
    const p = k < 0.14 ? STRIKE * (1 - smooth(k / 0.14)) : k > 0.62 ? PUSH * smooth((k - 0.62) / 0.38) : 0;
    const a = rolled(x, p);
    return { x: a.x, z: a.z, p };
  }
  // IN THE AIR: from where it pushed off to where its heel strikes next, leaving and landing at the floor's own speed
  const s = (w - ON) / (1 - ON);
  const from = rolled(-STRIDE / 2, PUSH);
  const to = rolled(STRIDE / 2, STRIKE);
  const T = (1 - ON) * WALK_LONG;
  const v = -WALK_STEP * T;
  const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
  const h10 = s ** 3 - 2 * s ** 2 + s;
  const h01 = -2 * s ** 3 + 3 * s ** 2;
  const h11 = s ** 3 - s ** 2;
  const x = h00 * from.x + h10 * v * 0.35 + h01 * to.x + h11 * v * 0.35;
  const z = from.z * (1 - s) + to.z * s + LIFT * Math.sin(Math.PI * Math.pow(s, 0.85));
  // (the toes come down from their push, level through the swing, and up for the heel's strike)
  const p = s < 0.45 ? PUSH * (1 - smooth(s / 0.45)) + 0 : STRIKE * smooth((s - 0.45) / 0.55);
  return { x, z, p };
}
const smooth = (k: number): number => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** HIS WALK STANCE: hold C hitched up to walk, his body turned to go where he faces, his knees out. */
const WALK_BONES: Partial<Bones> = {
  ...C.bones,
  pz: -3.0, yaw: -8, twist: 0, pitch: -4, bend: -3, hunch: 3, shrug: 0.16, faceTurn: -4, faceUp: 4,
  lk: 14, rk: -16, lft: TOE_OUT, rft: -TOE_OUT, lfy: WIDE, rfy: -WIDE,
  // (the gun carried higher and further out to walk, elbows bent: his thighs swing clear of it)
  rhIn: 0, rhx: 6.4, rhy: 6.0, rhz: -15.5, re: 6,
};
const WALK_AIM: V3 = norm([0.95, 0.02, -0.2]);

/** HIM WALKING at a frame of the round (0..39). */
export function walkAt(f: number): CannonFrame {
  const n = WALK_LONG;
  const u = f / n;
  const th = u * TAU;
  const L = footAt(u);
  const R = footAt(u + 0.5);
  // a step's own phase (0 at each heel's strike)
  const st = (u * 2) % 1;
  const b = WALK_BONES;
  // (lowest just after a heel strikes, as he takes his weight onto it; highest as he goes over the foot)
  const bob = -Math.cos(TAU * (st - 0.1));
  // (his weight over the foot he stands on: the left from its strike at 0 to its push at ON)
  const sway = Math.sin(th - 0.35);
  const bones: Partial<Bones> = {
    ...b,
    pz: (b.pz as number) + 0.85 * bob,
    py: 2.2 * sway,
    roll: 6.5 * sway,
    side: -2.8 * sway,
    yaw: (b.yaw as number) - 6 * Math.cos(th),
    twist: 5 * Math.cos(th),
    bend: (b.bend as number) + 1.2 * bob,
    faceTilt: -3.5 * sway,
    faceUp: (b.faceUp as number) - 0.8 * bob,
    lfx: L.x, lfz: L.z, lfp: L.p,
    rfx: R.x, rfz: R.z, rfp: R.p,
    // (his knees bend more as his foot is carried)
    lk: (b.lk as number) + 4 * Math.max(0, -Math.cos(th)),
    rk: (b.rk as number) - 4 * Math.max(0, Math.cos(th)),
    // the gun bobs and swings a beat behind his body
    rhz: (b.rhz as number) + 0.7 * -Math.cos(TAU * (st - 0.32)),
    rhy: (b.rhy as number) + 0.5 * Math.sin(th - 1.3),
  };
  const aim: V3 = norm([WALK_AIM[0], WALK_AIM[1] + 0.1 * Math.sin(th - 1.4), WALK_AIM[2] + 0.04 * Math.cos(TAU * (st - 0.35))]);
  return { hold: { ...C, id: 'C-walk', bones, aim } };
}

// ---------------------------------------------------------------------------------------------
// THE CYAN SMOKE OUT OF THE BORE

/** A puff of the smoke: where (his measure), how big, and how far gone (0 fresh, 1 gone). */
export interface Puff {
  p: V3;
  r: number;
  gone: number;
  /** How bright: 0 the thin wisp (dimmer), 1 the heft's puff (its fresh smoke at its lightest). */
  glow: number;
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
 * ribbon of small puffs let go every two frames, each rising from where the muzzle was when it was let go, swaying as it
 * goes (the sway's phase turning slowly round the loop, so the ribbon waves), thinning out and gone in 26 frames. And THE
 * PUFF THE HEFT'S JOLT KNOCKS OUT OF IT as the gun drops into his hands (frame 59): a burst of bigger puffs thrown out of the
 * bore and rolling up, gone by frame 86.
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
    const p: V3 = add(m, add(thrown, [-0.06 * age + sw * 0.55, 0.05 * age + sw * 0.85, up]));
    out.push({ p, r: r0 + (r1 - r0) * Math.sqrt(k), gone: k, glow });
  };
  for (let b = 0; b < n; b += 2) add1(b, 26, 1.1, 2.0, 0.34, 0.9, 2.3, (b / n) * TAU * 3, 0);
  // (the heft's puff, jolted out of the bore as the gun drops into his hands)
  for (let j = 0; j < 8; j++) add1(59 + j, 27 - j, 2.0 - j * 0.1, 4.8 - j * 0.3, 0.62 + j * 0.03, 4.4 - j * 0.45, 1.7, j * 1.3, 1);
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

