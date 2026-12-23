// THE BRUTE REDRAWN, SCULPTED (his card “Upgrade the ten dumbest-looking enemies to the new art rules”, the first of them; his
// words, 11 Dec 2026, by 09:31: “Find the 10 dumbest looking enemies and upgrade them using our new art ruleset”). A mock-up behind
// its switch, OFF (Godot: monster.gd BRUTE_REDRAW): the game's brute is as it was until his yes. Nothing of the game imports this
// file but its bake (tools/godot_bake_brute2.ts) and its check (tests/brute2.test.ts).
//
// WHAT WAS WRONG WITH HIM (art/monster_brute.ts): a body of balls and sticks, each ringed in ink (his rule of 24 Oct, “make sure
// the characters don’t just look like circles and squares slapped together”), a ball for a fist round a club that pivots in it
// (his rule of 8 Dec, real fists and wrists), seen from two sides and flipped for the other two (his rule of 8 Dec, four real
// paintings for a monster).
//
// THE BRUTE, as his brief has stood since October (the rulebook's Monsters 3: “Big ones are menacing. Brutes, guardians, the
// Warden: slow, looming, a wind-up you dread”; the game's own name for him, the troll): a mountain troll of the prison's deep
// cells, the cult's muscle. Bigger than the hero and three times as heavy: a great hunched back and a hump of muscle over his
// shoulders, his small head thrust forward and low under it, a barrel of a chest and a gut that hangs over his belt, long arms
// (his fists hang by his knees), short bowed legs on wide flat feet with three clawed toes. SLATE-BLUE HIDE (his colour of old),
// mottled darker over his back, paler on his belly; a heavy brow, a flat nose, an underbite with two yellowed tusks up out of it,
// small pointed ears laid back; his eyes the enemy's fire. A ragged hide round his loins on a rope belt, a leather strap across
// his chest, leather bound round his wrists. His CLUB a knotted tree-limb, its head studded with iron spikes and bound in an iron
// band, its haft wrapped where he holds it: held in his right fist as a club is held (his palm behind the haft, his four fingers
// round it, his thumb over them, the haft out of both ends of his fist), carried low by his side as he stands and walks (his
// words of 5 Oct 2026: “I feel like guardians and brutes should be dragging their clubs behind them. Or at least carrying them
// by their side”). Sculpted as the game's newest figures are (dev/sculpt.ts: solids melted into each other, each pixel's ray, lit
// and inked as the style asks), on no other figure's bones; his rig is his own lengths, the Foreman's way of building one.

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, graft, onCone, primDist as primDistOf } from '../dev/sculpt';
import type { Cone, Drawn, Hit } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** His canvas: room for the club raised over his head as he leaps, and swung wide round him. */
export const BR_CANVAS = { w: 280, h: 250, ax: 140, ay: 190 } as const;
/** THE RED TROLL'S CANVAS, bigger (FORCE, 19 Dec 2026: his slam's club raised higher than the old canvas's top, its burst wider than
 *  its sides): used for him wherever his pose is sculpted without a canvas of its own. */
export const GD_CANVAS = { w: 524, h: 430, ax: 190 + 72, ay: 230 + 80 } as const;
/** (CUT PICTURES, 23 Dec 2026: and wider again, his swing's red sweep cut flat at its top and its sides: so many dots more on the left
 *  and the top than the canvas his grain is measured from, 190 and 230 to his feet; by eights) */
export const GD_ROOM = { left: GD_CANVAS.ax - 190, top: GD_CANVAS.ay - 230 } as const;
/** Lengths to a tile (art/foreman_sculpt.ts TILE3: a figure's own lengths, the picture's pixels, to a tile). */
export const TILE3 = 39.191835884530846;

// HIS COLOURS (Colour 5, neon on dark: his slate blue against the dungeon's deep blues; nothing of him glows but his eyes)
/** His hide: slate blue, as he has always been. */
export const HIDE_SKIN: Ramp = ['#161b38', '#28325c', '#3f4f86', '#5f76b0', '#89a2d6'];
/** His belly and the insides of his arms: a paler, greyer blue. */
const BELLY: Ramp = ['#1c2140', '#323c66', '#4e5d8e', '#7487b4', '#9db0d8'];
/** The darker mottling over his back and shoulders. */
const MOTTLE: Ramp = ['#12152c', '#1f2748', '#323f6c', '#4b5e92', '#6d84b8'];
/** His tusks, his claws: old yellowed bone. */
const TUSK: Ramp = ['#4a3a3a', '#7a6458', '#b09c7e', '#d8c8a2', '#f2e6c4'];
/** THE RED TROLL'S HIDE: flushed red, dark in the shade (no glow: his eyes and his club's burning bands are his only fire). */
const RED_SKIN: Ramp = ['#24090e', '#441218', '#6c201e', '#94362a', '#ba553c'];
const RED_BELLY: Ramp = ['#2a0e10', '#4e1a1a', '#7a2e26', '#a24a36', '#c66c4c'];
const RED_MOTTLE: Ramp = ['#1c070b', '#340d12', '#561818', '#7a2a22', '#9c4030'];
/** The hide round his loins: plum-brown, worn (the old brute's PLUM). */
const LOIN: Ramp = ['#1c120e', '#30201a', '#4a3426', '#664a36', '#86644a'];
/** Its fur trim, and his rope belt. */
const FUR: Ramp = ['#1c1820', '#34303c', '#524c5c', '#746c7e', '#9a92a4'];
/** Leather: the strap across his chest, the bindings at his wrists and on the club's haft. */
const LEATHER: Ramp = ['#1a1210', '#2e201c', '#46322a', '#62483a', '#7e604c'];
/** The club's wood: a dark knotted limb. */
const WOOD: Ramp = ['#1e1410', '#3a2820', '#5a4030', '#7a5a42', '#9a7a58'];
/** Iron: the club's spikes and its band. */
const IRON: Ramp = ['#141226', '#2a2650', '#46427c', '#7470b0', '#b6b2e6'];
/** His eyes: the enemy's fire, pink burning to gold. */
const EYE: Ramp = FLAME;
/** The leader's war paint: a dried blood red (not a glow). */
const PAINT: Ramp = ['#3a0c18', '#5e1424', '#86202e', '#a8343a', '#c0504a'];
/** The leader's banner: the cult's red, torn (art/monster_brute.ts BANNER's). */
const CLOTH: Ramp = ['#2a0814', '#3a0a1c', '#5a1028', '#7a1430', '#9a2040'];
/** The inside of his mouth. */
const MAW = '#3a0a1c';

// =================================================================================================
// HIS LENGTHS (the picture's pixels; the knight stands 58)

/** His body's pivot (his pelvis), where his hips turn; his waist, where his chest turns on them; his neck, where his head turns. */
export const PIV: V3 = [0, 0, 24];
const WAIST: V3 = [0, 0, 31];
const NECK: V3 = [5, 0, 49];
/** Where the balls of his shoulders are set in his chest, as he stands (his own lengths: back, out, up). */
const SHOULDER: V3 = [-1.5, 17.5, 48.5];
/** His upper arm, his forearm to the middle of his fist (long: his fists hang by his knees), his hand. */
export const ARM_UP = 17;
export const ARM_FORE = 16;
export const HAND = 5.5;
/** His thigh and shin (short: his knees always bent, his weight low). */
export const THIGH = 12.5;
export const SHIN = 12;
/** His hips' joints, out from his middle. */
const HIP_OUT = 8.5;

/** THE CLUB: from the end of its haft to the tip of its head; where his right fist holds it as he carries it; the head's start. */
export const CLUB = 46;
export const GRIP0 = 7;
const HEAD_FROM = 26;
/** How far apart his fists are on the haft when he takes it in both hands. */
export const APART = 8;

// =================================================================================================
// HOW HE STANDS AT A MOMENT

/** His pose: his own lengths, `f` forward, `l` to his left, `u` up, from the floor under him. */
export interface BrPose {
  /** His chest's rise, 0 to 1. */
  breath: number;
  /** Where his pelvis has gone from where it stands (a crouch down, a lunge forward, a leap up). */
  hip: V3;
  /** His body pitched forward from the hips, turned to his left, leant over to his left (degrees). */
  lean: number;
  twist: number;
  roll: number;
  /** His hips' own turn, where a pose says (else a share of his body's). */
  hipLean?: number;
  hipTwist?: number;
  hipRoll?: number;
  /** His head thrown back, turned to his left (degrees); his jaw dropped, 0 to 1 (a roar). */
  headUp: number;
  headTurn: number;
  jaw: number;
  /** His fists, from his pelvis's own place (they go with `hip`): his right round the club, his left free. */
  handR: V3;
  handL: V3;
  /** Which way the club runs from his right fist to its head. */
  club: V3;
  /** Which way his right palm faces, round the haft (the club's own roll: square to it). */
  palm: V3;
  /** Where along the club his right fist is, from the end of its haft. */
  grip: number;
  /** HIS LEFT FIST ON THE HAFT TOO, 0 to 1: taken from where the pose puts it to the haft, APART below his right. */
  twoHand: number;
  /** His left hand: 0 a loose half-closed hand, 1 a fist. */
  fist: number;
  /** His ankles (`u` a foot off the floor); his toes' way down (a foot rocked onto its toes, 0 to 1). */
  footL: V3;
  footR: V3;
  toeL: number;
  toeR: number;
  /** Which way each knee and elbow bends, if not his own way. */
  kneeL?: V3;
  kneeR?: V3;
  elbowL?: V3;
  elbowR?: V3;
  /** How far what hangs off him (the hide round his loins) is left behind by his going (LOOSE THINGS FOLLOW). */
  swing: V3;
  /** His eyes lit, 0 to 1 (they go out as he dies). */
  eyes: number;
  /** No edge of light round him (dead). */
  rimless?: boolean;
  /** THE CLUB LET GO (his death): where the end of its haft is and which way it runs (his own lengths); not in his hand. */
  dropped?: { end: V3; dir: V3 };
  /** THE BRUTES' LEADER (figure `chieftain`, a pack's leader on floors 3 and 4): the same troll, bigger, an antlered crown of bone,
   *  his war-banner on a pole strapped to his back, a string of skulls' teeth round his neck, his face and chest striped in red. */
  chief?: boolean;
  /** THE RED TROLL (figure `guardian`, a lair's champion, floors 1 to 10): the same beast a third bigger, flushed red, in iron (a
   *  great spiked plate on his left shoulder, iron on his forearms), his club bound in iron whose edges burn, a tusk broken off,
   *  a scar across his chest (art/monster_brute.ts, the old drawing's own make). */
  guard?: boolean;
  /** HIS HIDE ROUND HIS LOINS MENDED (the clip sweep of 15 Dec 2026, rows 3 and 4: from behind a rigid block out from one hip, his
   *  legs through it): tongues of hide all round his waist, lying on him, kept off his legs. Always so for the red troll. */
  kilt2?: boolean;
  /** HIS HIDE LAID ALONG THE FLOOR (the main chat's mend of 19 Dec 2026, his charge's gather only: crouched so low that a tongue's
   *  end met the floor, it ended there, and in a frame it went from 9.5 long to 5.0): a tongue that meets the floor goes on lying
   *  along it, out from him or round to either side, wherever it lies clear of him, as cloth does, rather than end there. The cloth
   *  only: nothing of his body changes. */
  kiltOnFloor?: boolean;
  /** HIM TOPPLED (his death): pitched forward this many degrees about the floor under his toes (`fallAt` forward of his floor point). */
  fall?: number;
  fallAt?: number;
  /** All of him turned about the floor point under him, degrees to his left. */
  turn?: number;
}

/** HIM STANDING: hunched, his knees bent, his weight low; THE CLUB OVER HIS RIGHT SHOULDER, his fist before it, its head behind his
 *  back (his pick, 11 Dec 2026, “Over his shoulder (Recommended)”, after the club dragged behind him: “to attack he has to rotate his
 *  wrist a full 180 which is just not realistic enough.  It doesn’t work”); his left arm hanging, its hand by his knee. */
export const BR_STAND: BrPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 18,
  twist: 0,
  roll: 0,
  headUp: 14,
  headTurn: 0,
  jaw: 0,
  handR: [18, -19, 53],
  handL: [8, 19, -7],
  club: norm([-0.93, -0.1, 0.2]),
  palm: norm([0, 1, 0]),
  grip: GRIP0,
  twoHand: 0,
  fist: 0.35,
  footL: [2, 12, 4],
  footR: [-3, -11.5, 4],
  toeL: 0,
  toeR: 0,
  swing: [0, 0, 0],
  eyes: 1,
};

/** A joint between two ends `a` and `b` of limbs `la` and `lb` long, bent toward `hint`. */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len3(ab);
  const dir = mul(ab, 1 / (d || 1));
  d = Math.max(Math.abs(la - lb) + 0.5, Math.min(d, la + lb - 0.5));
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  const along = dot3(hint, dir);
  const perp = norm(sub(hint, mul(dir, along)));
  return add(add(a, mul(dir, x)), mul(perp, h));
}

/** A turn: pitched forward `lean` about his left, leant over `roll` about his forward, turned `twist` about up (degrees). */
function rotor(lean: number, roll: number, twist: number): (q: V3) => V3 {
  const cl = Math.cos(lean * D);
  const sl = Math.sin(lean * D);
  const cr = Math.cos(roll * D);
  const sr = Math.sin(roll * D);
  const ct = Math.cos(twist * D);
  const st = Math.sin(twist * D);
  return (q: V3): V3 => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    const l2 = q[1] * cr - u1 * sr;
    const u2 = q[1] * sr + u1 * cr;
    return [f1 * ct - l2 * st, f1 * st + l2 * ct, u2];
  };
}
type Seg = (q: V3) => V3;
const HIP_SHARE = { lean: 0.3, twist: 0.4, roll: 0.35 } as const;
type Trunk = Pick<BrPose, 'lean' | 'twist' | 'roll' | 'hip' | 'hipLean' | 'hipTwist' | 'hipRoll'>;
/** HIS BODY IN THREE: his hips (turned about his pelvis), his waist (half his chest's own turn) and his chest (turned about his waist
 *  on his hips): each a point of him as he stands, where it is now. */
export function segsOf(Q: Trunk): { hips: Seg; waist: Seg; chest: Seg } {
  const pl = Q.hipLean ?? Q.lean * HIP_SHARE.lean;
  const pt = Q.hipTwist ?? Q.twist * HIP_SHARE.twist;
  const pr = Q.hipRoll ?? Q.roll * HIP_SHARE.roll;
  const rp = rotor(pl, pr, pt);
  const rc = rotor(Q.lean - pl, Q.roll - pr, Q.twist - pt);
  const rw = rotor((Q.lean - pl) * 0.5, (Q.roll - pr) * 0.5, (Q.twist - pt) * 0.5);
  const hips: Seg = (q) => add(add(rp(sub(q, PIV)), PIV), Q.hip);
  return { hips, waist: (q) => hips(add(rw(sub(q, WAIST)), WAIST)), chest: (q) => hips(add(rc(sub(q, WAIST)), WAIST)) };
}
export function trunkOf(Q: Trunk): Seg {
  return segsOf(Q).chest;
}
function axesOf(seg: Seg): { o: V3; f: V3; l: V3; u: V3; back: (p: V3) => V3; way: (v: V3) => V3 } {
  const o = seg([0, 0, 0]);
  const f = sub(seg([1, 0, 0]), o);
  const l = sub(seg([0, 1, 0]), o);
  const u = sub(seg([0, 0, 1]), o);
  return { o, f, l, u, back: (p) => {
    const q = sub(p, o);
    return [dot3(q, f), dot3(q, l), dot3(q, u)];
  }, way: (v) => add(add(mul(f, v[0]), mul(l, v[1])), mul(u, v[2])) };
}
/** The ball of his shoulder at a pose (`s` 1 his left, -1 his right), set in his chest and going with it. */
export function shoulderOf(Q: BrPose, s: number): V3 {
  return trunkOf(Q)([SHOULDER[0], s * SHOULDER[1], SHOULDER[2] + Q.breath * 0.8]);
}
/** His fist held within his arm's reach of his shoulder (never an arm stretched). */
export function inReach(Q: BrPose, s: number, at: V3): V3 {
  const sh = sub(shoulderOf(Q, s), Q.hip);
  const d = sub(at, sh);
  const L = len3(d);
  const most = ARM_UP + ARM_FORE - 1.2;
  return L <= most ? at : add(sh, mul(d, most / L));
}
/** Which way an elbow goes, as a man's does (his chest's own lengths; `d` the way from his shoulder to his fist). */
const ELBOW_WAYS: readonly (readonly [V3, V3])[] = [
  [[0, 0, -1], [-0.7, 0.6, 0]],
  [[1, 0, 0], [-0.1, 0.55, -0.83]],
  [[0, 0, 1], [0.7, 0.65, 0]],
  [[0, 1, 0], [-0.62, 0, -0.78]],
  [[0, -1, 0], [0.3, 0.72, -0.6]],
  [[-1, 0, 0], [-0.1, 0.72, 0.68]],
];
function elbowWay(d: V3, s: number): V3 {
  const m: V3 = [d[0], d[1] * s, d[2]];
  let w: V3 = [0, 0, 0];
  for (const [a, p] of ELBOW_WAYS) {
    const k = Math.max(0, dot3(m, a));
    w = add(w, mul(p, k * k));
  }
  return [w[0], w[1] * s, w[2]];
}

/** His left fist where it is: where the pose puts it, or (both hands) on the haft below his right. */
export function leftFist(Q: BrPose): V3 {
  if (Q.twoHand <= 0) return Q.handL;
  const r = inReach(Q, -1, Q.handR);
  const onHaft = sub(r, mul(norm(Q.club), APART));
  const k = Math.min(1, Q.twoHand);
  return [Q.handL[0] + (onHaft[0] - Q.handL[0]) * k, Q.handL[1] + (onHaft[1] - Q.handL[1]) * k, Q.handL[2] + (onHaft[2] - Q.handL[2]) * k];
}

/** HIS JOINTS AT A POSE (his own lengths): each arm's shoulder, elbow, wrist and fist; each leg's hip, knee and ankle. */
export interface BrJoints {
  arm: Record<1 | -1, { top: V3; elbow: V3; wrist: V3; fist: V3 }>;
  leg: Record<1 | -1, { hip: V3; knee: V3; ankle: V3 }>;
}
/** Which way an elbow is told to bend at a pose, in his chest's own frame: its own way if the pose gives one, else the way he bends it
 *  of himself (as jointsOf takes it). A clip that gives an elbow its way at one key gives it at every key: this, where it would not
 *  change him. */
export function elbowHint(Q: BrPose, s: 1 | -1): V3 {
  const own = s > 0 ? Q.elbowL : Q.elbowR;
  if (own) return own;
  const C = axesOf(segsOf(Q).chest);
  const top = shoulderOf(Q, s);
  const want = s > 0 ? leftFist(Q) : Q.handR;
  const fist = add(inReach(Q, s, want), Q.hip);
  return elbowWay(norm(sub(C.back(fist), C.back(top)), [0, 0, -1]), s);
}
export function jointsOf(Q: BrPose): BrJoints {
  const segs = segsOf(Q);
  const C = axesOf(segs.chest);
  const arm = {} as BrJoints['arm'];
  for (const s of [1, -1] as const) {
    const top = shoulderOf(Q, s);
    const want = s > 0 ? leftFist(Q) : Q.handR;
    const fist = add(inReach(Q, s, want), Q.hip);
    const own = s > 0 ? Q.elbowL : Q.elbowR;
    let way = own ? C.way(own) : C.way(elbowWay(norm(sub(C.back(fist), C.back(top)), [0, 0, -1]), s));
    let elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    // (never through his body: an elbow come inside his chest is turned out of it)
    for (let k = 0; k < 4; k++) {
      const e = C.back(elbow);
      if (s * e[1] > 13 || e[2] < 22 || e[2] > 56 || e[0] > 13 || e[0] < -12) break;
      way = add(norm(way), C.way([0, s * 0.7, 0]));
      elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    }
    const wrist = add(fist, mul(norm(sub(elbow, fist)), HAND));
    arm[s] = { top, elbow, wrist, fist };
  }
  const leg = {} as BrJoints['leg'];
  for (const s of [1, -1] as const) {
    const hip = segs.hips([0, s * HIP_OUT, 22.5]);
    const ankle = s > 0 ? Q.footL : Q.footR;
    // (his knees bowed out, a troll's)
    const hint = (s > 0 ? Q.kneeL : Q.kneeR) ?? [1, s * 0.45, 0];
    leg[s] = { hip, knee: bend(hip, ankle, THIGH, SHIN, hint), ankle };
  }
  return { arm, leg };
}

/** HOW A HAFT SITS IN HIS FIST: across his palm along the crease of his closed fingers, so with his wrist straight the club runs this
 *  far from his forearm's line (degrees: its head out of his thumb's side, leaning toward his knuckles; art/foreman_sculpt.ts's own). */
export const GRIP_ANGLE = 72;
/** How far a real wrist takes it from there: cocked back toward the thumb, snapped through toward the little finger (degrees). */
export const WRIST_COCK = 35;
export const WRIST_SNAP = 45;

/** HIS RIGHT HAND ROUND THE HAFT, as a real hand is (Movement 10, real fists and wrists): the haft out of his thumb's side at an
 *  angle `A` from his forearm's line (GRIP_ANGLE, as far as his wrist cocks or snaps it), leaning toward `p`, a way square to his
 *  forearm (where his thumb is turned to). Given his forearm, the club's way; and the other way round. */
export function clubFrom(fa: V3, p: V3, A: number): V3 {
  return norm(add(mul(fa, Math.cos(A * D)), mul(p, Math.sin(A * D))));
}
export function gripOf(fa: V3, club: V3): { A: number; p: V3 } {
  const c = norm(club);
  const A = Math.acos(Math.max(-1, Math.min(1, dot3(c, fa)))) / D;
  const p = sub(c, mul(fa, dot3(c, fa)));
  return { A, p: len3(p) < 1e-4 ? norm(cross(fa, [0, 0, 1]), [1, 0, 0]) : norm(p) };
}
/** A way turned with a forearm as it goes from `from` to `to` by the shortest turn (the hand carried round with the arm, not turned
 *  on it). */
export function carried(v: V3, from: V3, to: V3): V3 {
  const k = cross(from, to);
  const sn = len3(k);
  const cs = dot3(from, to);
  if (sn < 1e-6) return cs > 0 ? v : mul(v, -1);
  const u = mul(k, 1 / sn);
  // (Rodrigues)
  return add(add(mul(v, cs), mul(cross(u, v), sn)), mul(u, dot3(u, v) * (1 - cs)));
}
/** His right forearm's way at a pose (elbow to fist). */
export function foreOf(Q: BrPose): V3 {
  const { elbow, fist } = jointsOf(Q).arm[-1];
  return norm(sub(fist, elbow));
}
/** The club's ends at a pose: the end of its haft, the tip of its head, its way (his right fist as reached). */
export function clubOf(Q: BrPose): { end: V3; tip: V3; dir: V3 } {
  if (Q.dropped) {
    const d = norm(Q.dropped.dir);
    return { end: Q.dropped.end, tip: add(Q.dropped.end, mul(d, CLUB)), dir: d };
  }
  const dir = norm(Q.club);
  const g = add(inReach(Q, -1, Q.handR), Q.hip);
  const end = sub(g, mul(dir, Q.grip));
  return { end, tip: add(end, mul(dir, CLUB)), dir };
}
/** The middle of the club's head (where it strikes). */
export function clubHead(Q: BrPose): V3 {
  const { end, dir } = clubOf(Q);
  return add(end, mul(dir, (HEAD_FROM + CLUB) / 2 + 2));
}

/** A frame for the figure: forward, to its left, up, built facing the eye's lower right turned by `yaw` degrees. */
export function frameOf(yaw: number): { F: V3; L: V3; P: (f: number, l: number, u: number) => V3; X: (rf: number, rl: number, ru: number) => readonly [V3, V3, V3] } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const U: V3 = [0, 0, 1];
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), mul(U, u));
  const X = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf), mul(L, rl), mul(U, ru)];
  return { F, L, P, X };
}

// =================================================================================================
// HIM, SCULPTED

/** FOR THE FACE CHECK ONLY (tools/guardian_head_clear.ts): when set, sculptBrute draws only the parts it keeps (by piece and tag). */
export const BR_ONLY: { keep: ((piece: string, tag?: string) => boolean) | null } = { keep: null };
/** THE BRUTE at `pose`, turned `yaw` degrees to his left of facing the eye's lower right; on his canvas. Also where a point of him
 *  falls on the picture (`at`), for what is drawn beside him. */
export function sculptBrute(view: PaintView, pose: Partial<BrPose> = {}, yaw = 0, size: { w: number; h: number; ax: number; ay: number } = BR_CANVAS): Drawn & { at: (p: V3) => [number, number]; eyes: V3[] } {
  const Q: BrPose = { ...BR_STAND, ...pose };
  if (Q.guard && size === BR_CANVAS) size = GD_CANVAS;
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw + (Q.turn ?? 0));
  let eyes: V3[];
  let toWorld = (p: V3): V3 => p;
  if (Q.fall) {
    // HIM TOPPLED: sculpted standing (nothing cut at the floor), then pitched forward about the floor under his toes, and lifted
    // where he would go into it; the floor cuts what is pressed to it
    const h = new Sculpt();
    eyes = body(h, Q, yaw, true);
    club(h, Q, yaw, true);
    const th = Q.fall * D;
    const turn = (v: V3): V3 => {
      // (about his left: his up tipped toward his forward)
      const f = dot3(v, F);
      const l = dot3(v, L);
      const u = v[2];
      const f2 = f * Math.cos(th) + u * Math.sin(th);
      const u2 = -f * Math.sin(th) + u * Math.cos(th);
      return add(add(mul(F, f2), mul(L, l)), [0, 0, u2]);
    };
    const piv = P(Q.fallAt ?? 9, 0, 0);
    const by0 = sub(piv, turn(piv));
    // (the club let go is not his: it lies where it lies)
    const clubN = h.prims.filter((p) => p.piece === 'club' || p.piece === 'band' || p.piece === 'spike').length;
    const bodyN = h.prims.length - (Q.dropped ? clubN : 0);
    let low = Infinity;
    h.prims.forEach((p, i) => {
      if (i >= bodyN) return;
      const r = p.k === 'cone' ? Math.min(turn(p.a)[2] - p.ra, turn(p.b)[2] - p.rb) : p.k === 'tri' ? Math.min(turn(p.a)[2], turn(p.b)[2], turn(p.c)[2]) : turn(p.c)[2] - Math.max(len3(p.axes[0]), len3(p.axes[1]), len3(p.axes[2])) * 0.8;
      low = Math.min(low, r + by0[2]);
    });
    const by: V3 = [by0[0], by0[1], by0[2] + Math.max(0, -low - 1.2)];
    const bodyOnly = new Sculpt();
    const clubOnly = new Sculpt();
    bodyOnly.mats.push(...h.mats);
    clubOnly.mats.push(...h.mats);
    h.prims.forEach((p, i) => (i < bodyN ? bodyOnly : clubOnly).prims.push(p));
    const n0 = sc.prims.length;
    graft(sc, bodyOnly, turn, by);
    const n1 = sc.prims.length;
    // (the club's materials laid in again, its prims pointing at them)
    graft(sc, clubOnly, (v) => v, [0, 0, 0]);
    const inv = (q: V3): V3 => {
      const v = sub(q, by);
      const f = dot3(v, F);
      const l = dot3(v, L);
      const u = v[2];
      return add(add(mul(F, f * Math.cos(th) - u * Math.sin(th)), mul(L, l)), [0, 0, f * Math.sin(th) + u * Math.cos(th)]);
    };
    for (let i = n0; i < sc.prims.length; i++) {
      const p = sc.prims[i] as unknown as { cuts?: { n: V3; o: number }[]; inv?: (v: V3) => V3 };
      p.cuts = [...(p.cuts ?? []), { n: [0, 0, -1], o: 0 }];
      if (i < n1) p.inv = inv;
    }
    toWorld = (p: V3): V3 => add(turn(P(p[0], p[1], p[2])), by);
    eyes = eyes.map((e) => {
      const w = toWorld(e);
      return [dot3(w, F), dot3(w, L), w[2]];
    });
  } else {
    eyes = body(sc, Q, yaw);
    club(sc, Q, yaw);
  }
  // THE BRUTES' LEADER: all of him a size up, about the floor under him
  const K = Q.guard ? GUARD_K : Q.chief ? CHIEF_K : 1;
  if (K !== 1) {
    for (const p of sc.prims as unknown as Record<string, unknown>[]) {
      for (const k of ['a', 'b', 'c']) if (p[k]) p[k] = mul(p[k] as V3, K);
      for (const k of ['ra', 'rb', 'blend', 'round', 'thick']) if (typeof p[k] === 'number') p[k] = (p[k] as number) * K;
      if (p.axes) p.axes = (p.axes as V3[]).map((v) => mul(v, K));
      if (p.cuts) p.cuts = (p.cuts as { n: V3; o: number }[]).map((c) => ({ n: c.n, o: c.o * K }));
      const was = p.inv as ((v: V3) => V3) | undefined;
      p.inv = was ? (v: V3): V3 => was(mul(v, 1 / K)) : (v: V3): V3 => mul(v, 1 / K);
    }
    for (const m of sc.marks) m.p = mul(m.p, K);
  }
  // (FOR THE FACE CHECK ONLY, tools/guardian_head_clear.ts: only the parts asked for are drawn, each where it is)
  if (BR_ONLY.keep) {
    const keep = BR_ONLY.keep;
    const kept = sc.prims.filter((p) => keep(p.piece, p.tag));
    sc.prims.splice(0, sc.prims.length, ...kept);
  }
  const d = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const at = (p: V3): [number, number] => {
    const q = d.st.at(mul(P(p[0], p[1], p[2]), K));
    return [q[0], q[1]];
  };
  void toWorld;
  return { ...d, at, eyes };
}
/** How much bigger the brutes' leader is than his trolls (art/monster_brute.ts CHIEF's own, near enough: he was 1.45 their size). */
export const CHIEF_K = 1.3;
/** How much bigger the red troll is than the green (art/monster_brute.ts GUARDIAN: a third). */
export const GUARD_K = 1.33;
/** THE KILT MENDED for the green troll and his leader too (the bake's KILT=1; their switch in the game, act1/brute2.gd KILT_MEND). */
export const KILT_MEND = { on: false };

/** HIS BODY sculpted into `sc` at pose `Q` (all but the club); the middles of his eyes (his own lengths), for their light. */
function body(sc: Sculpt, Q: BrPose, yaw: number, noFloor = false): V3[] {
  const { L, P, X } = frameOf(yaw + (Q.turn ?? 0));
  const b = Q.breath;
  const segs = segsOf(Q);
  const T = segs.chest;
  const J = jointsOf(Q);
  // (his head thrown back and turned about his neck)
  const ch = Math.cos(-Q.headUp * D);
  const sh = Math.sin(-Q.headUp * D);
  const cht = Math.cos(Q.headTurn * D);
  const sht = Math.sin(Q.headTurn * D);
  const headRot = (q: V3): V3 => {
    const f1 = q[0] * ch + q[2] * sh;
    const u1 = -q[0] * sh + q[2] * ch;
    return [f1 * cht - q[1] * sht, f1 * sht + q[1] * cht, u1];
  };
  const H = (q: V3): V3 => T(add(headRot(sub(q, NECK)), NECK));
  // (his jaw dropped about its hinge below his ears)
  const JAW_HINGE: V3 = [9.5, 0, 48.5];
  const ja = Q.jaw * 26 * D;
  const jawRot = (q: V3): V3 => {
    const v = sub(q, JAW_HINGE);
    return add([v[0] * Math.cos(ja) + v[2] * Math.sin(ja), v[1], -v[0] * Math.sin(ja) + v[2] * Math.cos(ja)], JAW_HINGE);
  };
  const HJ = (q: V3): V3 => H(jawRot(q));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const TP = (f: number, l: number, u: number): V3 => W(T([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(H([f, l, u]));
  const JP = (f: number, l: number, u: number): V3 => W(HJ([f, l, u]));
  const PP = (f: number, l: number, u: number): V3 => W(segs.hips([f, l, u]));
  const MP = (f: number, l: number, u: number): V3 => W(segs.waist([f, l, u]));
  const rotOf = (r: (q: V3) => V3): ((v: V3) => V3) => {
    const o = r([0, 0, 0]);
    return (v: V3): V3 => sub(r(v), o);
  };
  const axes = (r: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const R = rotOf(r);
    return [W(R([rf, 0, 0])), W(R([0, rl, 0])), W(R([0, 0, ru]))];
  };
  const TX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(T, rf, rl, ru);
  const HX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(H, rf, rl, ru);
  const JX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(HJ, rf, rl, ru);
  const PX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(segs.hips, rf, rl, ru);
  const MX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(segs.waist, rf, rl, ru);
  // (a point of him as painted, back where it is on his chest as he stands: so that his strap and his mottling stay on him)
  const Fw = frameOf(yaw + (Q.turn ?? 0));
  const loc = (p: V3): V3 => [dot3(p, Fw.F), dot3(p, Fw.L), p[2]];
  const SEGS = { chest: axesOf(T), waist: axesOf(segs.waist), hips: axesOf(segs.hips) };
  // (a point of him as painted back where it was on him before he toppled, if he has)
  const unfall = (h: Hit, p: V3): V3 => {
    const inv = (h.prim as unknown as { inv?: (v: V3) => V3 }).inv;
    return inv ? inv(p) : p;
  };
  const onBody = (h: Hit): V3 => {
    const seg = (h.prim as unknown as { seg?: 'waist' | 'hips' }).seg ?? 'chest';
    return SEGS[seg].back(loc(unfall(h, h.p)));
  };
  const anchor = (h: Hit): V3 => {
    const pr = h.prim as unknown as { c?: V3; a?: V3 };
    return sub(unfall(h, h.p), unfall(h, pr.c ?? pr.a ?? [0, 0, 0]));
  };
  // (nothing of him under the floor: a knee or a toe pressed to it is cut off at it; toppled, the floor cuts him where he lies)
  const more = (m: Record<string, unknown> = {}): Record<string, unknown> => (noFloor ? { ...m } : { ...m, cuts: [{ n: [0, 0, -1] as V3, o: 0 }] });

  // HIS HIDE: mottled darker over his back and shoulders, paler on his belly; the strap across his chest; old scars
  const STRAP_A: readonly [number, number] = [15, 52];
  const STRAP_N = norm([0, 26, -27]);
  const SKN = Q.guard ? RED_SKIN : HIDE_SKIN;
  const BEL = Q.guard ? RED_BELLY : BELLY;
  const MOT = Q.guard ? RED_MOTTLE : MOTTLE;
  const skin = sc.mat({
    ramp: SKN,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const [f, l, u] = onBody(h);
      // THE STRAP: from over his left shoulder, across his chest and back, to his right hip
      if (tag === 'chest' || tag === 'belly' || tag === 'back' || tag === 'hump' || tag === 'pec') {
        const k = (l - STRAP_A[0]) * STRAP_N[1] + (u - STRAP_A[1]) * STRAP_N[2];
        if (Math.abs(k) < 1.9) {
          // (a stud of iron where it crosses his breastbone and his spine)
          if (Math.abs(l) < 1.6 && Math.abs(k) < 1.1) return shadeOf(IRON, h.tone);
          return Math.abs(k) > 1.45 ? shadeOf(LEATHER, h.tone - 1) : shadeOf(LEATHER, h.tone);
        }
      }
      // (old scars across his chest and his left arm: a pale seam)
      if (tag === 'pec' && f > 3) {
        const sk = Math.abs((u - 45) + (l - 4) * 0.55);
        if (sk < 0.5 && l > -2 && l < 9) return shadeOf(BEL, h.tone + 1);
      }
      // (the red troll's great scar: a pale seam right across his chest, from his left shoulder down to his right ribs)
      if (Q.guard && (tag === 'pec' || tag === 'chest') && f > 2) {
        const sk = Math.abs((u - 44) - (l - 0) * 0.62);
        if (sk < 0.7 && l > -14 && l < 14) return shadeOf(BEL, h.tone + 2);
      }
      // (his belly, the insides of his arms: paler)
      if (tag === 'belly' && f > 2) {
        const n = hash(Math.floor(l / 2), Math.floor(u / 2), 5);
        return shadeOf(BEL, h.tone - (n < 0.08 ? 1 : 0));
      }
      // (the mottling over his back and his shoulders: a few broad blots of a darker blue, by where they are on him)
      if ((tag === 'hump' || tag === 'back') && h.tone >= 1) {
        const n = hash(Math.floor((f + 40) / 5), Math.floor((l + 40) / 5) + Math.floor((u + 40) / 5) * 13, 7);
        if (n < 0.2) return shadeOf(MOT, h.tone);
      }
      // (a darker knuckle-line, a crease, where the light is on his hands)
      if (tag === 'knuckle' && h.tone >= 2) return SKN[4];
      // (the leader's war paint: three red stripes across his chest, two down his face)
      if (Q.chief && (tag === 'pec' || tag === 'chest') && f > 4) {
        const k = (u + l * 0.35 + 200) % 5;
        if (k < 1.3 && u > 37 && u < 50) return shadeOf(PAINT, h.tone);
      }
      if (Q.chief && tag === 'brow' && Math.abs(Math.abs(l) - 2.6) < 0.8) return shadeOf(PAINT, h.tone);
      return null;
    },
  });
  const tusk = sc.mat({ ramp: TUSK });
  const claw = sc.mat({ ramp: TUSK, shade: 0.12 });
  const eye = sc.mat({
    ramp: EYE,
    paint: (h) => {
      if (Q.eyes <= 0.02) return shadeOf(HIDE_SKIN, 0);
      const k = (h.tone >= 2 ? 2.6 : 1.6) - (1 - Q.eyes) * 3;
      return k < 0.6 ? INK : shadeOf(EYE, k);
    },
  });
  const maw = sc.mat({ ramp: [MAW, MAW, '#5a1430', '#5a1430', '#7a2040'] });
  const loin = sc.mat({
    ramp: LOIN,
    paint: (h) => {
      const m = anchor(h);
      // (scuffed and stitched: a seam down it, darker blots)
      if (Math.abs(m[1] + 2) < 0.45 && h.tone >= 2) return shadeOf(LOIN, h.tone - 1);
      return hash(Math.floor(m[1] / 2.5), Math.floor(m[2] / 2.5), 31) < 0.14 ? shadeOf(LOIN, h.tone - 1) : null;
    },
  });
  // (his grain measured from the canvas as it was: GD_ROOM)
  const room = Q.guard ? GD_ROOM : { left: 0, top: 0 };
  const fur = sc.mat({ ramp: FUR, paint: (h) => (hash(Math.floor(h.x) - room.left, Math.floor((h.y - room.top) / 2), 17) < 0.3 ? shadeOf(FUR, h.tone - 1) : null) });
  const leather = sc.mat({
    ramp: LEATHER,
    paint: (h) => {
      const m = anchor(h);
      // (bound round and round: a dark line between each turn)
      return ((m[0] * 0.6 + m[1] * 0.6 + m[2] * 1.3) % 2.2 + 2.2) % 2.2 < 0.5 ? shadeOf(LEATHER, h.tone - 1) : null;
    },
  });

  // HIS LEGS: short, thick, bowed; real knees and calves; wide flat feet, three clawed toes each
  for (const s of [1, -1] as const) {
    const piece = s > 0 ? 'legL' : 'legR';
    const { hip: hipJ, knee, ankle } = J.leg[s];
    const toe = s > 0 ? Q.toeL : Q.toeR;
    sc.cone(skin, piece, W(hipJ), W(knee), 7.6, 6.2, 2.4, more({ tag: 'thigh' }));
    sc.cone(skin, piece, W(knee), W(ankle), 6.0, 4.4, 2.2, more({ tag: 'shin' }));
    const sd = norm(sub(ankle, knee));
    const kf = norm(sub(knee, add(mul(hipJ, 0.5), mul(ankle, 0.5))), [1, 0, 0]);
    // (his calf's swell behind the shin; his knee's cap)
    sc.ell(skin, piece, W(add(add(knee, mul(sd, 5)), mul(kf, -2.6))), X(5.4, 5.6, 5.6), 2.0, more({ tag: 'shin' }));
    sc.ell(skin, piece, W(add(knee, mul(kf, 3.2))), X(3.4, 3.8, 3.4), 1.4, more({ tag: 'shin' }));
    // (his foot: a broad flat block from the heel forward, splayed a little out, rocked onto its toes as it pushes off)
    const pitch = toe * 50 * D;
    const out = s * 0.22;
    const fx = norm([Math.cos(pitch), out, -Math.sin(pitch)]);
    const fu: V3 = norm([Math.sin(pitch), 0, Math.cos(pitch)]);
    const fl = norm(cross(fu, fx));
    const heel = add(ankle, [-2.6, 0, -2.6]);
    const mid = add(heel, add(mul(fx, 6), mul(fu, 0.6)));
    sc.box(skin, piece, W(mid), [mul(W(fx), 7), mul(W(fl), 4.8), mul(W(fu), 2.6)], 2.2, 1.6, more({ tag: 'foot' }));
    sc.ell(skin, piece, W(add(heel, mul(fu, 1.2))), [mul(W(fx), 3.4), mul(W(fl), 3.8), mul(W(fu), 3)], 1.2, more({ tag: 'foot' }));
    // (three toes, each a thick stub with a yellowed claw)
    for (const k of [-1, 0, 1]) {
      const root = add(add(mid, mul(fx, 5.4)), mul(fl, k * 3));
      const tip = add(add(root, mul(fx, 4 - Math.abs(k) * 0.8)), mul(fu, -0.8));
      sc.cone(skin, piece, W(root), W(tip), 2.0, 1.6, 1.0, more({ tag: 'foot' }));
      sc.cone(claw, 'claw' + piece, W(add(tip, mul(fx, 0.4))), W(add(add(tip, mul(fx, 2.4)), mul(fu, -1.0))), 1.15, 0.35, 0.2, more());
    }
  }

  // HIS PELVIS AND GUT: a gut that hangs over his belt
  sc.box(skin, 'body', PP(0, 0, 24), PX(7.5, 10.5, 6), 4, 2.4, more({ tag: 'belly', seg: 'hips' }));
  sc.ell(skin, 'body', MP(4.5, 0, 31 + b * 0.4), MX(10.5, 13, 10), 3.0, more({ tag: 'belly', seg: 'waist' }));
  // (its lower swell, sagging forward over the belt)
  sc.ell(skin, 'body', MP(7, 0, 27.5 + b * 0.3), MX(6.5, 10, 5.5), 2.4, more({ tag: 'belly', seg: 'waist' }));
  // HIS CHEST: a barrel; his back broad; the hump of muscle over his shoulders, his neck sunk in it
  sc.ell(skin, 'body', TP(1.5, 0, 42 + b * 0.8), TX(10.5, 15.5, 10), 3.2, more({ tag: 'chest' }));
  sc.ell(skin, 'body', TP(-4.5, 0, 41 + b * 0.6), TX(8, 15, 11.5), 3.0, more({ tag: 'back' }));
  for (const s of [1, -1]) sc.ell(skin, 'body', TP(7.5, s * 7, 44.5 + b), TX(4, 7.6, 5.4), 2.4, more({ tag: 'pec' }));
  // (the hump over his shoulders, his neck sunk in it; the slopes of it down to the balls of his shoulders; the wings of his back)
  sc.ell(skin, 'body', TP(-5, 0, 50 + b), TX(7.5, 11, 6.5), 3.4, more({ tag: 'hump' }));
  for (const s of [1, -1]) sc.cone(skin, 'body', TP(-2, s * 3.5, 53 + b), TP(-1.5, s * 15.5, 49.5 + b), 5.4, 4.6, 2.8, more({ tag: 'hump' }));
  for (const s of [1, -1]) sc.ell(skin, 'body', TP(-3.5, s * 11.5, 40 + b * 0.6), TX(6, 5, 9), 2.6, more({ tag: 'back' }));
  // (a few warts over his hump and his back)
  for (const [f, l, u] of [[-8, 6, 53], [-10, -4, 49], [-7, -10, 52], [-11, 2, 44]] as const) sc.ell(skin, 'body', TP(f, l, u + b), TX(1.1, 1.1, 1.1), 0.5, more({ tag: 'hump' }));
  // (the rope belt under his gut, its knot at his left hip)
  const mended = Q.guard || Q.kilt2 || KILT_MEND.on;
  // (mended: the skin he has here, for the belt and the hide to lie on; the kilt's own measure, kiltTongues)
  const skinHere = sc.prims.filter((p) => KILT_ON(p.piece) && !p.carve);
  const skinD = (q: V3): number => {
    const w = W(q);
    let d = Infinity;
    for (const p of skinHere) d = Math.min(d, primDistOf(p, w));
    return d;
  };
  for (let i = 0; i < 16; i++) {
    const a0 = (i / 16) * Math.PI * 2;
    const a1 = ((i + 1) / 16) * Math.PI * 2;
    const ring = (a: number): V3 => (mended ? beltAt(a, segs, skinD) : segs.hips([Math.cos(a) * 9.6 + 1.2, Math.sin(a) * 11.6, 25.5 + (Math.cos(a) > 0 ? -1.2 * Math.cos(a) : 0)]));
    sc.cone(fur, 'belt', W(ring(a0)), W(ring(a1)), 1.25, 1.25, 0.4, more({ seg: 'hips' }));
  }
  sc.ell(fur, 'belt', PP(4.5, 9.5, 24.5), PX(1.8, 1.6, 1.6), 0.4, more({ seg: 'hips' }));
  sc.cone(fur, 'belt', PP(5, 9.8, 23.5), PP(6, 10.6, 18), 0.9, 0.7, 0.3, more({ seg: 'hips' }));
  // THE HIDE ROUND HIS LOINS MENDED: tongues of hide all round his waist, lying on him, kept off his legs (kiltTongues)
  if (mended && !KILT_PROBE.on) {
    for (const g of kiltTongues(Q, segs, J, skinD).tongues) {
      // (a tongue in a few flat pieces, each from one bend of it to the next: over his rump or a thigh, then straight down)
      for (let n = 0; n + 1 < g.path.length; n++) {
        const a = g.path[n];
        const z = g.path[n + 1];
        const d = norm(sub(z, a));
        const acr = norm(cross(d, g.out), g.acr);
        const out = norm(cross(acr, d), g.out);
        const piece = len3(sub(z, a));
        sc.box(loin, 'loin' + (g.k % 2), W(mul(add(a, z), 0.5)), [mul(W(out), KILT2.thick), mul(W(acr), g.wide / 2), mul(W(d), piece / 2 + 0.35)], 0.45, 0.3, more());
      }
      // (its tip torn: a notch carved out of one corner of its hem)
      const tip = g.path[g.path.length - 1];
      sc.ell(loin, 'loin', W(add(add(tip, mul(g.hang, 0.4)), mul(g.acr, (hash(g.k, 2, 9) - 0.5) * g.wide * 0.7))), [mul(W(g.out), 1.2), mul(W(g.acr), 1.1), mul(W(g.hang), 1.8)], 0.3, more({ carve: true }));
    }
    for (const l of [-9, -6, -3, 0, 3, 6, 9]) sc.ell(fur, 'belt', PP(9.4 - Math.abs(l) * 0.12, l, 24.6 + hash(l, 1, 3) * 0.8), PX(1.6, 1.9, 1.7), 0.6, more({ seg: 'hips' }));
  } else {
  // THE HIDE ROUND HIS LOINS: a flap before and one behind, hanging from the belt and swinging as he goes, their hems ragged
    const sw = Q.swing;
    const hl0 = sub(segs.hips([0, 1, 0]), segs.hips([0, 0, 0]));
    const hl = norm([hl0[0], hl0[1], 0], [0, 1, 0]);
    const hf: V3 = [hl[1], -hl[0], 0];
    const A = (v: V3): V3 => add(add(mul(hf, v[0]), mul(hl, v[1])), [0, 0, v[2]]);
    // (each flap a hide cut in tongues of different lengths, each hanging from the belt round his hips, each swung a little its own way)
    const FLAPS: readonly (readonly [number, number, number, number])[] = [
      // [before (1) or behind (-1), across him, how long, how wide]
      [1, -7.0, 10, 2.6], [1, -2.6, 15.5, 3.4], [1, 2.4, 13, 3.0], [1, 7.2, 8.5, 2.4],
      [-1, -9.0, 9, 2.6], [-1, -4.4, 13, 3.0], [-1, 0.6, 15, 3.4], [-1, 5.8, 11.5, 3.0], [-1, 9.6, 8, 2.2],
    ];
    FLAPS.forEach(([side, across, long, wide], k) => {
      const round = Math.sqrt(Math.max(0, 1 - (across / 12.5) ** 2));
      const top = segs.hips([side * (8.2 * round + 1.2) + 1.0, across, 25]);
      const thigh = Math.max(0, side * (Q.footL[0] + Q.footR[0]) * 0.05);
      const own = (hash(k, side, 5) - 0.5) * 0.25;
      const th = (Q.fall ?? 0) * D;
      // (toppled, they hang to the floor as he lies: the way down, before he was pitched over)
      const hang0 = norm(A([Math.tanh(sw[0] * 0.15) * 0.8 + side * (0.26 + thigh) + own, Math.tanh(sw[1] * 0.15) * 0.7 + across * 0.03, -1]));
      const hang = th > 0 ? norm(add(mul(hang0, Math.cos(th)), mul([Math.sin(th), 0, -Math.cos(th)], 1 - Math.cos(th) + 0.4 * Math.sin(th)))) : hang0;
      const out = norm(A([side * round, (1 - round) * Math.sign(across || 1), 0]));
      const acr = norm(cross(hang, out));
      const c = add(top, mul(hang, long / 2));
      sc.box(loin, 'loin' + (k % 2), W(c), [mul(W(out), 0.75), mul(W(acr), wide / 2), mul(W(hang), long / 2)], 0.7, 0.3, more());
      // (its tip torn to a point)
      sc.ell(loin, 'loin', W(add(add(c, mul(hang, long / 2 + 0.5)), mul(acr, (hash(k, 2, 9) - 0.5) * wide * 0.6))), [mul(W(out), 1.4), mul(W(acr), 1.3), mul(W(hang), 2.2)], 0.3, more({ carve: true }));
    });
    // (the fur trim along the belt over both)
    for (const l of [-9, -6, -3, 0, 3, 6, 9]) sc.ell(fur, 'belt', PP(9.4 - Math.abs(l) * 0.12, l, 24.6 + hash(l, 1, 3) * 0.8), PX(1.6, 1.9, 1.7), 0.6, more({ seg: 'hips' }));
  }

  // HIS ARMS: long and thick; the swell of his shoulder, his upper arm, a forearm as thick as his calf, bound at the wrist
  const C3 = axesOf(T);
  for (const s of [1, -1] as const) {
    const sd = s > 0 ? 'L' : 'R';
    const { top, elbow, wrist, fist } = J.arm[s];
    // (the swell of his shoulder over the ball of it, in the corner of his chest, going with it)
    const ua = norm(sub(elbow, top));
    const across = (v: V3): readonly [V3, V3] => {
      const a = norm(cross(v, Math.abs(v[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
      return [a, norm(cross(v, a))];
    };
    const [ua1, ua2] = across(ua);
    // (the swell of his shoulder, long down his arm from the ball of it, going with his arm)
    sc.ell(skin, 'arm' + sd, W(add(add(top, mul(ua, 2.4)), C3.way([0, s * 0.8, 0.8]))), [mul(W(ua), 7.2), mul(W(ua1), 5.8), mul(W(ua2), 5.8)], 2.6, more({ tag: 'delt' }));
    sc.cone(skin, 'arm' + sd, W(top), W(elbow), 5.4, 4.2, 2.2, more({ tag: 'armUp' }));
    // (the bulge of his upper arm)
    sc.ell(skin, 'arm' + sd, W(add(top, mul(ua, ARM_UP * 0.58))), [mul(W(ua), 5.2), mul(W(ua1), 4.6), mul(W(ua2), 4.6)], 2.0, more({ tag: 'armUp' }));
    // (the forearm: thick under the elbow, narrowing to the wrist)
    const fa = norm(sub(wrist, elbow));
    const [fa1, fa2] = across(fa);
    sc.cone(skin, 'fore' + sd, W(elbow), W(wrist), 4.2, 3.1, 1.6, more({ tag: 'fore' }));
    sc.ell(skin, 'fore' + sd, W(add(elbow, mul(fa, 4.2))), [mul(W(fa), 5.6), mul(W(fa1), 4.8), mul(W(fa2), 4.5)], 1.6, more({ tag: 'fore' }));
    // (leather bound round his wrist)
    sc.cone(leather, 'wrap' + sd, W(add(wrist, mul(fa, -3.4))), W(add(wrist, mul(fa, 0.2))), 3.5, 3.3, 0.3, more());
    // HIS HAND
    const holds = (s < 0 && !Q.dropped) || (s > 0 && Q.twoHand >= 0.5 && !Q.dropped);
    if (holds) {
      // CLOSED ROUND THE HAFT (Movement 10, real fists and wrists): the haft across his palm along the crease of his closed fingers,
      // the back of his hand and the row of his knuckles behind it, his four fingers curled round in front of it, his thumb over them
      const tool = norm(Q.club);
      const hy = tool;
      const rs = 2.6;
      const dW = sub(fist, wrist);
      const ah = norm(dW, norm(sub(fist, elbow)));
      let ax = sub(dW, mul(hy, dot3(dW, hy)));
      ax = len3(ax) < 0.6 ? norm(cross(hy, C3.l), C3.f) : norm(ax);
      const qz = s > 0 ? norm(cross(ax, hy)) : norm(cross(hy, ax));
      const at = (x: number, y: number, z: number): V3 => add(add(add(fist, mul(ax, x)), mul(hy, y)), mul(qz, z));
      const wy = norm(sub(hy, mul(ah, dot3(hy, ah))), hy);
      sc.box(skin, 'hand' + sd, W(add(add(add(wrist, mul(ah, 3.2)), mul(qz, -2.6)), mul(wy, 1.0))), [mul(W(ah), 3.8), mul(W(wy), 5.2), mul(W(qz), 2.5)], 1.8, 0.8, more({ tag: 'hand' }));
      sc.box(skin, 'hand' + sd, W(at(-3.6, 0.3, 0.5)), [mul(W(ax), 2.8), mul(W(hy), 4.6), mul(W(qz), 1.7)], 1.4, 0.9, more({ tag: 'hand' }));
      const ROWS = [-3.9, -1.3, 1.3, 3.9];
      for (const y of ROWS) sc.ell(skin, 'hand' + sd, W(at(1.2, y, -(rs + 1.7))), [mul(W(ax), 1.5), mul(W(hy), 1.25), mul(W(qz), 1.35)], 0.5, more({ tag: 'knuckle' }));
      ROWS.forEach((y, k) => {
        const rf = k === 0 ? 1.15 : 1.35;
        const R = rs + rf + 0.1;
        const p = [-72, 4, 84, k === 0 ? 125 : 140].map((a) => at(R * Math.cos(a * D), y, R * Math.sin(a * D)));
        sc.cone(skin, 'finger' + sd + k, W(p[0]), W(p[1]), rf, rf, 0.3, more({ tag: 'hand' }));
        sc.cone(skin, 'finger' + sd + k, W(p[1]), W(p[2]), rf, rf * 0.95, 0.3, more({ tag: 'hand' }));
        sc.cone(skin, 'finger' + sd + k, W(p[2]), W(p[3]), rf * 0.95, rf * 0.85, 0.3, more({ tag: 'hand' }));
      });
      sc.ell(skin, 'thumb' + sd, W(at(-4.2, 3.8, 0.5)), [mul(W(ax), 2.8), mul(W(hy), 2.1), mul(W(qz), 2.4)], 0.8, more({ tag: 'hand' }));
      const t0 = at(-3.4, 4.8, 2.0);
      const t1 = at(-0.6, 4.0, rs + 2.6);
      const t2 = at(2.0, 1.9, rs + 2.8);
      sc.cone(skin, 'thumb' + sd, W(t0), W(t1), 1.6, 1.5, 0.4, more({ tag: 'hand' }));
      sc.cone(skin, 'thumb' + sd, W(t1), W(t2), 1.5, 1.2, 0.3, more({ tag: 'hand' }));
    } else {
      // HIS FREE HAND, loose and heavy: the back of his hand on from his wrist, four thick fingers curled under (`fist` how far),
      // his thumb across; yellowed nails at their ends
      const ah = norm(sub(fist, wrist), [0, 0, -1]);
      // (his palm turned in toward his thigh as it hangs, toward the hero as it reaches)
      let side = sub(C3.l, mul(ah, dot3(C3.l, ah)));
      if (len3(side) < 0.3) side = sub(C3.f, mul(ah, dot3(C3.f, ah)));
      side = norm(side);
      const palmIn = mul(side, -s);
      const across = norm(cross(ah, palmIn));
      const knuck = add(wrist, mul(ah, 6.2));
      sc.box(skin, 'hand' + sd, W(add(wrist, mul(ah, 3.4))), [mul(W(ah), 3.6), mul(W(across), 4.6), mul(W(palmIn), 2.2)], 1.8, 0.8, more({ tag: 'hand' }));
      const curl = 0.35 + Q.fist * 0.6;
      [-3.4, -1.15, 1.15, 3.4].forEach((y, k) => {
        const rf = k === 3 ? 1.15 : 1.35;
        const base = add(knuck, mul(across, y));
        const a1 = (25 + curl * 55) * D;
        const a2 = (40 + curl * 70) * D;
        const seg1 = norm(add(mul(ah, Math.cos(a1)), mul(palmIn, Math.sin(a1))));
        const p1 = add(base, mul(seg1, 3.6));
        const seg2 = norm(add(mul(ah, Math.cos(a1 + a2)), mul(palmIn, Math.sin(a1 + a2))));
        const p2 = add(p1, mul(seg2, 3.0));
        sc.cone(skin, 'finger' + sd + k, W(base), W(p1), rf, rf * 0.95, 0.4, more({ tag: 'hand' }));
        sc.cone(skin, 'finger' + sd + k, W(p1), W(p2), rf * 0.95, rf * 0.8, 0.3, more({ tag: 'hand' }));
        sc.cone(claw, 'nail' + sd + k, W(p2), W(add(p2, mul(seg2, 1.2))), rf * 0.7, 0.3, 0.2, more());
      });
      const tb = add(add(wrist, mul(ah, 2.4)), mul(across, s * 0 + 4.2));
      const tt = add(add(tb, mul(ah, 3.6)), mul(palmIn, 2.6 + Q.fist * 1.2));
      sc.cone(skin, 'thumb' + sd, W(add(tb, mul(palmIn, 0.8))), W(tt), 1.7, 1.3, 0.6, more({ tag: 'hand' }));
    }
  }

  // THE RED TROLL'S IRON: a great plate over his left shoulder, its lip along its lower edge and three spikes up off it; two bands of
  // iron round each forearm (art/monster_brute.ts pauldron, the old drawing's own)
  if (Q.guard) {
    const iron = sc.mat({ ramp: IRON, paint: (h) => (h.prim.tag === 'lip' && h.tone >= 2 ? shadeOf(IRON, h.tone - 1) : null) });
    const top = J.arm[1].top;
    const C = axesOf(T);
    const o = (f: number, l: number, u: number): V3 => add(top, C.way([f, l, u]));
    const ax = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [W(C.way([rf, 0, 0])), W(C.way([0, rl, 0])), W(C.way([0, 0, ru]))];
    sc.ell(iron, 'plate', W(o(-0.5, 1.2, 2.6)), ax(8.2, 7.4, 5.6), 0.6, more({ tag: 'plate' }));
    sc.cone(iron, 'plate', W(o(-0.5, 5.0, -1.6)), W(o(-0.5, 7.6, -3.8)), 6.6, 4.2, 0.4, more({ tag: 'lip' }));
    for (const [f, l, u] of [[-5.5, 0, 6.0], [0.5, 1.6, 7.4], [5.5, 0.4, 5.6]] as const) {
      const root = o(f, l, u);
      const tip = add(root, C.way(norm([f * 0.08, 0.35, 1])).map((v) => v * 7.0) as unknown as V3);
      sc.cone(iron, 'plate', W(root), W(tip), 1.8, 0.3, 0.2, more({ tag: 'spike' }));
    }
    for (const sd of [1, -1] as const) {
      const { elbow, wrist } = J.arm[sd];
      for (const [a, b] of [[0.3, 0.44], [0.62, 0.76]] as const) sc.cone(iron, 'fore' + (sd > 0 ? 'L' : 'R'), W(add(elbow, mul(sub(wrist, elbow), a))), W(add(elbow, mul(sub(wrist, elbow), b))), 5.4, 5.0, 0.3, more({ tag: 'bracer' }));
    }
  }

  // HIS NECK AND HEAD: thrust forward and low under his hump; a heavy brow, a flat nose, an underbite and two tusks, small ears laid back
  sc.cone(skin, 'body', TP(1, 0, 48 + b), HP(9.5, 0, 51), 6.6, 5.6, 2.8, more({ tag: 'hump' }));
  // (his skull, low and broad, long from his brow back)
  sc.ell(skin, 'head', HP(11.5, 0, 53.6), HX(6.4, 6.0, 5.2), 2.0, more({ tag: 'head' }));
  // (his brow: a heavy ledge over his eyes, a furrow down its middle)
  sc.box(skin, 'head', HP(16.6, 0, 55.4), HX(2.0, 6.0, 1.6), 1.5, 1.4, more({ tag: 'brow' }));
  sc.ell(skin, 'head', HP(18.2, 0, 56.2), HX(1.0, 0.6, 1.4), 0.3, more({ carve: true }));
  // (his cheekbones)
  for (const s of [1, -1]) sc.ell(skin, 'head', HP(15.6, s * 4.3, 52.2), HX(3.0, 2.4, 2.1), 1.2, more({ tag: 'head' }));
  // (his nose: flat and broad, its nostrils flared)
  sc.ell(skin, 'head', HP(18.4, 0, 52.2), HX(2.4, 2.7, 2.0), 1.0, more({ tag: 'head' }));
  for (const s of [1, -1]) sc.ell(maw, 'nostril', HP(20.0, s * 1.2, 51.4), HX(0.6, 0.6, 0.5), 0.1, more());
  // (his upper lip and the dark of his mouth)
  sc.box(skin, 'head', HP(16.6, 0, 49.9), HX(2.6, 4.6, 1.3), 1.0, 1.0, more({ tag: 'head' }));
  sc.ell(maw, 'maw', HP(15.4, 0, 48.6 - Q.jaw * 1.4), HX(2.8, 3.8, 0.8 + Q.jaw * 2.6), 0.2, more());
  // (his jaw: jutting forward past his lip, wider than his skull; dropped as he roars)
  sc.box(skin, 'jaw', JP(15.4, 0, 46.4), JX(4.4, 6.4, 2.8), 2.2, 1.2, more({ tag: 'head' }));
  sc.ell(skin, 'jaw', JP(13.8, 0, 45.2), JX(4.0, 5.6, 2.6), 1.6, more({ tag: 'head' }));
  // (two tusks up out of his jaw, past his lip, yellowed; a row of small teeth between)
  // (the red troll's right tusk broken off short, its end jagged)
  for (const s of [1, -1]) sc.cone(tusk, 'tusk', JP(18.0, s * 4.1, 47.8), Q.guard && s < 0 ? JP(18.6, s * 4.4, 50.2) : JP(19.4, s * 4.9, 53.2), 1.4, Q.guard && s < 0 ? 0.9 : 0.4, 0.2, more());
  if (Q.jaw > 0.25) for (const l of [-1.8, 0, 1.8]) sc.cone(tusk, 'teeth', JP(17.8, l, 48.4), JP(18.0, l, 49.6), 0.6, 0.3, 0.1, more());
  // (his ears: small, pointed, laid back along his skull)
  for (const s of [1, -1]) {
    sc.cone(skin, 'ear', HP(11, s * 5.6, 54.2), HP(6.2, s * 9.6, 57), 1.8, 0.4, 0.6, more({ tag: 'head' }));
  }
  // (his eyes: deep under his brow, burning)
  const eyePts: V3[] = [];
  for (const s of [1, -1]) {
    const e: V3 = [17.0, s * 3.0, 53.4];
    sc.ell(eye, 'eye', HP(e[0], e[1], e[2]), HX(1.0, 1.3, 0.9), 0.1, more());
    eyePts.push(H(e));
    if (Q.eyes > 0.3) sc.mark(HP(e[0] + 0.8, e[1], e[2]), Q.eyes > 0.7 ? EYE[3] : EYE[2], 1, 1, 0, 0, 2.5);
  }
  void L;
  void cross;
  if (Q.chief) {
    const bone = sc.mat({ ramp: TUSK });
    const pole = sc.mat({ ramp: WOOD });
    const cloth = sc.mat({
      ramp: CLOTH,
      paint: (h) => {
        // (the cult's mark on it: a pale skull's eyes and jaw, by where on the cloth)
        const m = anchor(h);
        const x = Math.abs(m[1]);
        if (x < 3.2 && m[2] > -2 && m[2] < 3.2 && !(x > 0.6 && x < 2.2 && m[2] > 0.4 && m[2] < 1.8)) return h.tone >= 2 ? TUSK[3] : TUSK[2];
        return null;
      },
    });
    // AN ANTLERED CROWN OF BONE: a band round his skull, two great antlers branching back and up from it
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 1) / 12) * Math.PI * 2;
      const at = (a: number): V3 => [11.2 + Math.cos(a) * 6.3, Math.sin(a) * 6.1, 57.2 - Math.cos(a) * 0.6];
      sc.cone(bone, 'crown', HP(...at(a0)), HP(...at(a1)), 1.1, 1.1, 0.3, more());
    }
    for (const s2 of [1, -1]) {
      const root: V3 = [12, s2 * 5.2, 58];
      const mid: V3 = [8, s2 * 10, 66];
      const tip: V3 = [3, s2 * 12, 74];
      sc.cone(bone, 'antler', HP(...root), HP(...mid), 1.5, 1.1, 0.4, more());
      sc.cone(bone, 'antler', HP(...mid), HP(...tip), 1.1, 0.5, 0.3, more());
      sc.cone(bone, 'antler', HP(...mid), HP(10, s2 * 14.5, 70), 0.9, 0.4, 0.3, more());
      sc.cone(bone, 'antler', HP(6, s2 * 11, 70), HP(9, s2 * 9, 76), 0.8, 0.35, 0.3, more());
    }
    // HIS WAR-BANNER on a pole strapped to his back, the cloth hanging from a crossbar, torn, swung behind him as he goes
    const sw = Q.swing;
    const p0: V3 = [-11, -6, 34];
    const p1: V3 = [-14, -8, 84];
    sc.cone(pole, 'pole', TP(...p0), TP(...p1), 1.1, 0.9, 0.3, more());
    sc.cone(pole, 'pole', TP(-14, -14, 80), TP(-14, -2, 80), 0.8, 0.8, 0.3, more());
    sc.ell(bone, 'pole', TP(-14.2, -8.2, 86), TX(1.9, 1.9, 2.0), 0.3, more());
    const lag: V3 = [-1 + Math.tanh(sw[0] * 0.1) * 0.6, Math.tanh(sw[1] * 0.1) * 0.4, 0];
    const top = TP(-15, -8, 79);
    const hang = norm(W([lag[0], lag[1], -1]));
    const acrossB = norm(sub(TP(-14, 1, 80), TP(-14, -17, 80)));
    const fwdB = norm(cross(acrossB, hang));
    const c = add(top, mul(hang, 8));
    sc.box(cloth, 'banner', c, [mul(fwdB, 0.5), mul(acrossB, 5.6), mul(hang, 8)], 0.4, 0.2, more());
    for (const k of [-0.6, 0, 0.6]) sc.ell(cloth, 'banner', add(add(c, mul(hang, 8.5)), mul(acrossB, k * 5.6)), [mul(fwdB, 1.2), mul(acrossB, 1.6), mul(hang, 2.2)], 0.2, more({ carve: true }));
    // A STRING OF TEETH round his neck
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8 - 0.5) * Math.PI * 1.1;
      const at: V3 = [Math.cos(a) * 9 + 3, Math.sin(a) * 11, 48 + b - Math.cos(a) * 3];
      sc.cone(bone, 'teethS', TP(...at), TP(at[0] + 0.6, at[1], at[2] - 2.4), 0.8, 0.3, 0.2, more());
    }
  }
  return eyePts;
}

/** THE CLUB in his right fist: a knotted limb, its haft bound where he holds it, its head thick, studded with iron spikes and bound in
 *  an iron band. */
function club(sc: Sculpt, Q: BrPose, yaw: number, noFloor = false): void {
  const { P } = frameOf(yaw + (Q.turn ?? 0));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const { end, dir } = clubOf(Q);
  // (let go, it lies where it lies, cut by the floor; toppled with him in his hand, the floor's cut is laid on after)
  const fl = noFloor && !Q.dropped ? {} : { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  const wood = sc.mat({
    ramp: WOOD,
    paint: (h) => {
      if (h.prim.k !== 'cone') return null;
      const { t, around } = onCone(h.prim as Cone, h.p, [0, 0, 1]);
      // (its grain along it, twisting; its knots darker)
      const g = ((around * 3.2 + t * 9) % 2 + 2) % 2;
      return g < 0.45 ? shadeOf(WOOD, h.tone - 1) : null;
    },
  });
  const iron = sc.mat({ ramp: IRON });
  const wrap = sc.mat({
    ramp: LEATHER,
    paint: (h) => {
      if (h.prim.k !== 'cone') return null;
      const { t } = onCone(h.prim as Cone, h.p, [0, 0, 1]);
      return (t * 9) % 1 < 0.28 ? shadeOf(LEATHER, h.tone - 1) : null;
    },
  });
  // (a side square to it, for its knots and spikes)
  const s1 = norm(cross(dir, Math.abs(dir[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
  const s2 = norm(cross(dir, s1));
  const at = (k: number, a: number, r: number): V3 => add(add(end, mul(dir, k)), add(mul(s1, Math.cos(a) * r), mul(s2, Math.sin(a) * r)));
  // (the haft: the butt's knob, the bound grip, the limb swelling to its head)
  sc.ell(wood, 'club', W(add(end, mul(dir, 0.6))), [W(mul(dir, 2.0)), W(mul(s1, 3.0)), W(mul(s2, 3.0))], 0.4, fl);
  sc.cone(wrap, 'club', W(add(end, mul(dir, 1.2))), W(add(end, mul(dir, GRIP0 + 7))), 2.5, 2.6, 0.3, fl);
  sc.cone(wood, 'club', W(add(end, mul(dir, GRIP0 + 6))), W(add(end, mul(dir, HEAD_FROM))), 2.6, 4.2, 0.8, fl);
  sc.cone(wood, 'club', W(add(end, mul(dir, HEAD_FROM - 1))), W(add(end, mul(dir, CLUB - 5))), 5.0, 7.4, 1.6, fl);
  sc.ell(wood, 'club', W(add(end, mul(dir, CLUB - 4.6))), [W(mul(dir, 4.6)), W(mul(s1, 7.4)), W(mul(s2, 7.4))], 1.4, fl);
  // (its knots: lumps where branches were)
  for (const [k, a, r] of [[19, 0.4, 2.6], [31, 2.6, 4.6], [37, 4.6, 5.4], [24, 4.0, 3.4]] as const) sc.ell(wood, 'club', W(at(k, a, r)), [W(mul(dir, 2.0)), W(mul(s1, 1.8)), W(mul(s2, 1.8))], 1.0, fl);
  // (the iron band round its neck, and its spikes driven in, out all round its head)
  sc.cone(iron, 'band', W(add(end, mul(dir, HEAD_FROM + 1))), W(add(end, mul(dir, HEAD_FROM + 3.4))), 5.5, 5.8, 0.2, fl);
  const SPIKES: readonly (readonly [number, number])[] = [[32, 0.3], [32, 2.4], [32, 4.5], [37, 1.35], [37, 3.45], [37, 5.55], [42, 0.3], [42, 2.4], [42, 4.5]];
  for (const [k, a] of SPIKES) {
    const r = k < 35 ? 6.0 : 7.2;
    const root = at(k, a, r - 1.2);
    const out = norm(sub(at(k, a, r + 1), at(k, a, 0)));
    sc.cone(iron, 'spike', W(root), W(add(root, add(mul(out, 4.4), mul(dir, 0.6)))), 1.25, 0.25, 0.2, fl);
  }
  // (the red troll's: his club bound in two more bands of iron round its head, each a thin ring proud of the wood, its two faces'
  // edges burning with the enemy's fire)
  if (Q.guard) {
    const wd = norm(sub(W(dir), W([0, 0, 0])));
    for (const k of [34.5, 40.0]) {
      const c0 = W(add(end, mul(dir, k)));
      const band = sc.mat({
        ramp: IRON,
        paint: (h) => (Math.abs(dot3(sub(h.p, c0), wd)) > 0.55 ? FLAME[Math.min(4, Math.max(2, h.tone + 1))] : null),
      });
      const r = (k < CLUB - 5 ? 5.0 + ((k - (HEAD_FROM - 1)) / (CLUB - 5 - (HEAD_FROM - 1))) * 2.4 : 7.4) + 0.9;
      sc.ell(band, 'band', c0, [W(mul(dir, 1.1)).map((v, i) => v - W([0, 0, 0])[i]) as unknown as V3, sub(W(mul(s1, r)), W([0, 0, 0])), sub(W(mul(s2, r)), W([0, 0, 0]))], 0.2, fl);
    }
  }
  // (a spike driven through its end)
  sc.cone(iron, 'spike', W(add(end, mul(dir, CLUB - 1.2))), W(add(end, mul(dir, CLUB + 3.4))), 1.3, 0.3, 0.2, fl);
}

export { EYE as BR_EYE };

/**
 * THE KILT MENDED, LAID (the clip sweep of 15 Dec 2026, rows 3 and 4; mended again 18 Dec 2026, the dispatcher's look from behind:
 * the tongues showed only as a cluster at one hip, the rump bare, for they hung inside his rump's bulk): a hide tied round his waist
 * goes all the way round him. Its belt sits high on his hips, above the widest of his rump (beltAt); each of its twelve tongues hangs
 * from the belt on the OUTSIDE of him, lying on his rump and thighs a little off their skin and falling straight down where he bends
 * away from it, swung after his going (LOOSE THINGS FOLLOW); a leg that comes forward lifts the tongues before it, and none goes
 * through (the legs' measure kept: a tongue is kept KILT2.clear off each leg's rod).
 * `into`: how far the worst point of any tongue is still inside a leg after (lengths; 0 or less: clear), for the checks.
 */
export const KILT2 = { thick: 0.45, clear: 0.6, n: 12, lie: 0.5, pull: 0.8, ends: 0.6, corner: 2, ease: 3, fall: 0.92, thigh: [7.9, 7.0] as readonly [number, number] } as const;
/** A tongue of the mended kilt (his own lengths): its path down him (from the belt to its hem), which way out from him at the belt,
 *  across it, down it at its hem; how long and wide. */
export interface KiltTongue {
  k: number;
  c: V3;
  top: V3;
  path: V3[];
  out: V3;
  acr: V3;
  hang: V3;
  long: number;
  wide: number;
  /** (why it ends where it does: its full length, or blocked, or stood out, for the checks) */
  why?: string;
}
/** (the pieces of his skin a hide round his waist lies on: his trunk and his legs) */
const KILT_ON = (piece: string): boolean => piece === 'body' || piece === 'legL' || piece === 'legR';
export const KILT_PROBE = { on: false };
/** (his skin's distance at a pose, sculpted bare for the measure: for the checks, which call kiltTongues with the pose alone) */
export function skinOf(Q: BrPose): (q: V3) => number {
  const sc = new Sculpt();
  KILT_PROBE.on = true;
  try {
    body(sc, Q, 45);
  } finally {
    KILT_PROBE.on = false;
  }
  const { P } = frameOf(45 + (Q.turn ?? 0));
  const ps = sc.prims.filter((p) => KILT_ON(p.piece) && !p.carve);
  return (q) => {
    const w = P(q[0], q[1], q[2]);
    let d = Infinity;
    for (const p of ps) d = Math.min(d, primDistOf(p, w));
    return d;
  };
}
/** THE MENDED BELT at angle `a` round him (0 before him, a quarter his left): high on his lower back behind, above the widest of his
 *  rump, under his gut before; drawn tight, sunk a little into his skin, never inside it. */
export function beltAt(a: number, segs: { hips: Seg }, skinD: (q: V3) => number): V3 {
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const z = 25.5 + (ca > 0 ? -1.2 * ca : -2.2 * ca);
  let p = segs.hips([1.2 + ca * 9.6, sa * 11.6, z]);
  const c = segs.hips([1.2, 0, z]);
  const out = norm([p[0] - c[0], p[1] - c[1], 0], [1, 0, 0]);
  for (let it = 0; it < 40 && skinD(p) < 0.6; it++) p = add(p, mul(out, 0.3));
  return p;
}
export function kiltTongues(Q: BrPose, segs = segsOf(Q), J = jointsOf(Q), skinD: (q: V3) => number = skinOf(Q)): { tongues: KiltTongue[]; into: number } {
  const sw = Q.swing;
  const N = KILT2.n;
  const legs = [J.leg[1], J.leg[-1]];
  const near = (q: V3, a: V3, b: V3): { d: number; c: V3; t: number } => {
    const ab = sub(b, a);
    const t = Math.max(0, Math.min(1, dot3(sub(q, a), ab) / Math.max(1e-6, dot3(ab, ab))));
    const c = add(a, mul(ab, t));
    return { d: len3(sub(q, c)), c, t };
  };
  // (each leg as its skin is seen: the thigh's round and the swell its blend puts on it, the shin's; the thigh from a third of the
  // way down it: above that it is grown into his hips, under the belt the kilt hangs from)
  // (the thigh tapers to the knee as its cone does, so that an end tongue can lie on the side of it and not stand off it in the air:
  // the dispatcher's look at 0db5fea1)
  const rods = legs.flatMap((L) => [[add(L.hip, mul(sub(L.knee, L.hip), 0.33)), L.knee, KILT2.thigh[0], KILT2.thigh[1]] as const, [L.knee, L.ankle, 6.8, 6.8] as const]);
  const legPen = (q: V3): number => {
    let pen = -Infinity;
    for (const [a0, b0, r0, r1] of rods) {
      const n = near(q, a0, b0);
      pen = Math.max(pen, r0 + (r1 - r0) * n.t + KILT2.thick + KILT2.clear - n.d);
    }
    return pen;
  };
  // (how far a point of the hide is inside what it must lie on: his skin, a little off it; his legs, clear of them)
  // (just under the belt, where his thigh grows into his hips, the thigh's rod stands wider than his skin: there the hide is let lie
  // on his skin itself, so that an end tongue hangs from the belt and not from a point out beside it; the dispatcher's look at
  // 0db5fea1. His skin, his legs' skin among it, still keeps it out of him)
  let beltZ = -Infinity;
  const ease = (q: V3): number => KILT2.ease * Math.max(0, Math.min(1, (q[2] - (beltZ - 5)) / 4));
  const field = (q: V3): number => Math.max(KILT2.thick + KILT2.lie - skinD(q), legPen(q) - ease(q));
  const away = (q: V3): V3 => {
    const h = 0.3;
    const g = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const a = [q[0], q[1], q[2]];
      const b = [q[0], q[1], q[2]];
      a[i] += h;
      b[i] -= h;
      g[i] = field(b as unknown as V3) - field(a as unknown as V3);
    }
    return g as unknown as V3;
  };
  const free = norm([Math.tanh(sw[0] * 0.15) * 0.6, Math.tanh(sw[1] * 0.15) * 0.5, -1]);
  const tongues: KiltTongue[] = [];
  let into = -Infinity;
  for (let k = 0; k < N; k++) {
    const a = ((k + 0.5) / N) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const belt = beltAt(a, segs, skinD);
    const c0 = segs.hips([1.2, 0, belt[2]]);
    const out = norm([belt[0] - c0[0], belt[1] - c0[1], 0], [1, 0, 0]);
    // (hung from under the belt, on the outside of him)
    beltZ = belt[2];
    let top = add(belt, [0, 0, -1.0]);
    for (let it = 0; it < 30 && field(top) > 0; it++) top = add(top, mul(out, 0.3));
    // (a thigh flung up under the belt as he runs: hung from the belt on his skin there all the same, and laid down off the thigh
    // below, so that no tongue vanishes for a frame)
    if (field(top) > 0 && Q.guard) {
      top = add(belt, [0, 0, -1.0]);
      for (let it = 0; it < 60 && KILT2.thick + KILT2.lie - skinD(top) > 0; it++) top = add(top, mul(out, 0.3));
    }
    if (Q.guard ? KILT2.thick + KILT2.lie - skinD(top) > 0 : field(top) > 0) continue;
    const behind = ca < 0;
    const long = (behind ? 14 : 11) + (hash(k, 3, 7) - 0.5) * 3 - (Math.abs(sa) > 0.8 ? 2.5 : 0);
    const wide = ((2 * Math.PI * 10.5) / N) * 0.74;
    // (laid down him a step at a time: falling as it would, pushed back out onto him where it would go into him or a leg)
    const acr0 = norm(cross([0, 0, -1], out), [0, 1, 0]);
    // (the end ones, at his hips' sides, where a leg swings away from under them)
    const endOne = Math.abs(sa) > KILT2.ends;
    // (at the corners of his rump, only a little: drawn in further they slide round under his rump toward his middle)
    const pullMost = Math.abs(sa) > 0.85 ? 6 : KILT2.corner;
    const pts: V3[] = [top];
    let p = top;
    let gone = 0;
    let why = 'long';
    // (how far it has fallen, not how far it has gone: drawn in, pushed round him, it hangs as low in every frame, so that its hem
    // never jumps up or down from one frame to the next)
    for (let steps = 0; gone < long * KILT2.fall && steps < 80; steps++) {
      let q = add(p, free);
      let ok = false;
      // (it hangs: never rises back up toward the belt. Caught, between a thigh and his rump, it is let ride over what caught it,
      // as a leg coming forward lifts the hide before it, rather than end short there for a frame: no tongue pops shorter)
      for (const [rise, its] of [[-0.25, 30], [0.4, 60]] as const) {
        q = add(p, free);
        for (let it = 0; it < its; it++) {
          const f = field(q);
          if (f <= 0) {
            ok = true;
            break;
          }
          const g = away(q);
          q = add(q, mul(norm(g, out), Math.min(0.6, f + 0.05)));
          if (q[2] > p[2] + rise) q = [q[0], q[1], p[2] + rise];
        }
        if (ok) break;
      }
      // (LYING ON HIM, the dispatcher's look at 0db5fea1: an end tongue left in the air as a leg swings away read as a loose strip
      // beside him. Where it has fallen off his skin it is drawn back in onto it, along its own way in and out and down, never
      // sideways (so that it cannot jump from one leg to the other), and never into him or a leg)
      const q0 = q;
      if (ok && endOne) for (let it = 0; it < 14; it++) {
        const gap = skinD(q) - KILT2.thick - KILT2.lie;
        if (gap <= KILT2.pull) break;
        const h = 0.3;
        const g = [0, 0, 0];
        for (let i = 0; i < 3; i++) {
          const a = [q[0], q[1], q[2]];
          const b = [q[0], q[1], q[2]];
          a[i] += h;
          b[i] -= h;
          g[i] = skinD(b as unknown as V3) - skinD(a as unknown as V3);
        }
        const gv = g as unknown as V3;
        const gs0 = sub(gv, mul(acr0, dot3(gv, acr0)));
        // (at the corners only across him, toward his middle: drawn forward too they tuck under his rump and hang short)
        const gs: V3 = Math.abs(sa) > 0.85 ? [gs0[0], gs0[1], 0] : [0, g[1], 0];
        if (len3(gs) < 1e-4) break;
        let n2 = add(q, mul(norm(gs), Math.min(0.8, gap - KILT2.pull + 0.1)));
        if (n2[2] > p[2] - 0.25) n2 = [n2[0], n2[1], p[2] - 0.25];
        if (field(n2) > 0 || skinD(n2) >= skinD(q) || len3(sub(n2, q0)) > pullMost) break;
        q = n2;
      }
      // (one that cannot go on without going into him, or that would stand out from his hips: ends here)
      let offTop = Math.hypot(q[0] - top[0], q[1] - top[1]);
      // (gone too far out from under its top, round him: held there, straight under where it got to, if it lies clear so, rather
      // than ending short for a frame)
      if (ok && offTop > 7) {
        const k7 = 6.9 / offTop;
        const q2: V3 = [top[0] + (q[0] - top[0]) * k7, top[1] + (q[1] - top[1]) * k7, q[2]];
        if (field(q2) <= 0) {
          q = q2;
          offTop = 6.9;
        }
      }
      // (a step pushed or drawn far is drawn as one straight piece, not the end of it: no tongue pops short for a frame)
      // (the red troll crouched so low that it meets the floor: it lies along the floor out from him, as long as it is, rather than
      // ending there at once)
      let onFloor = false;
      if (ok && Q.guard && !Q.fall && q[2] < 1.4) {
        // (out from him; and, laid along the floor, round to either side of that where out is not clear)
        for (const turn of Q.kiltOnFloor ? [0, 45, -45, 90, -90] : [0]) {
          const c0 = Math.cos(turn * D);
          const s0 = Math.sin(turn * D);
          const w: V3 = [out[0] * c0 - out[1] * s0, out[0] * s0 + out[1] * c0, 0];
          const q2: V3 = [q[0] + w[0] * 0.9, q[1] + w[1] * 0.9, 1.4];
          if (field(q2) <= 0) {
            q = q2;
            onFloor = true;
            break;
          }
        }
      }
      if (!ok || offTop > 18 || (q[2] < 1.4 && !Q.fall)) {
        why = !ok ? 'blocked' : offTop > 18 ? 'out' : 'floor';
        break;
      }
      gone += onFloor ? len3(sub(q, p)) : Math.max(0.02, p[2] - q[2]);
      pts.push(q);
      p = q;
    }
    if (gone < 3) continue;
    // (its bends: where it turns, a new flat piece)
    const path: V3[] = [pts[0]];
    for (let n = 1; n < pts.length - 1; n++) {
      const a0 = path[path.length - 1];
      const d0 = norm(sub(pts[n], a0));
      const d1 = norm(sub(pts[n + 1], pts[n]));
      if (dot3(d0, d1) < Math.cos(10 * D)) path.push(pts[n]);
    }
    path.push(pts[pts.length - 1]);
    for (let n = 0; n + 1 < path.length; n++) for (let t = 0; t <= 1; t += 0.2) into = Math.max(into, legPen(add(path[n], mul(sub(path[n + 1], path[n]), t))) - ease(add(path[n], mul(sub(path[n + 1], path[n]), t))) - KILT2.clear);
    const hang = norm(sub(path[path.length - 1], path[path.length - 2]), [0, 0, -1]);
    const acr = norm(cross(hang, out), [0, 1, 0]);
    tongues.push({ k, top, path, c: pts[Math.floor(pts.length / 2)], out, acr, hang, long: gone, wide, why });
  }
  return { tongues, into };
}

/**
 * HIS RIGHT WRIST AT A POSE, MEASURED (his words, 11 Dec 2026, of the club dragged behind him and swung: “to attack he has to rotate
 * his wrist a full 180 which is just not realistic enough.  It doesn’t work”): how far the club's haft is from square across his
 * forearm (`dev`, degrees: 0 square, as a fist holds a haft; a real wrist cocks and snaps it some 50 either way), and how far it is
 * turned round his forearm (`roll`, degrees: about the line of his forearm, from the plane his elbow bends in; a forearm turns some
 * 170 in all, palm up to palm down). For the checks (tests/brute2.test.ts) and the moves' own look before he sees them.
 */
export function wristOf(Q: BrPose): { dev: number; roll: number } {
  const J = jointsOf(Q);
  const { top, elbow, fist } = J.arm[-1];
  const fa = norm(sub(fist, elbow));
  const ua = norm(sub(elbow, top));
  const c = norm(Q.club);
  const dev = Math.acos(Math.max(-1, Math.min(1, dot3(c, fa)))) / D - GRIP_ANGLE;
  // (the plane his elbow bends in; a straight arm's, his chest's up)
  let n = cross(ua, fa);
  if (len3(n) < 0.25) n = cross(trunkOf(Q)([0, 0, 1]).map((v, i) => v - trunkOf(Q)([0, 0, 0])[i]) as unknown as V3, fa);
  n = norm(n);
  const m = norm(cross(fa, n));
  const cp = sub(c, mul(fa, dot3(c, fa)));
  const roll = Math.atan2(dot3(cp, m), dot3(cp, n)) / D;
  return { dev, roll };
}

/**
 * THE CLUB THROUGH HIM, MEASURED (for the checks, tests/brute2.test.ts; the helper's review of 11 Dec 2026 found the haft through his
 * head as he raised it): how far into his body (his trunk, his head, his legs; not the hand round the haft, nor the arm it is on) the
 * club's haft or head goes at a pose, at its deepest (lengths; 0 or less: clear of him). The club let go is not measured.
 */
export function clubInto(Q: BrPose): number {
  if (Q.dropped) return 0;
  const sc = new Sculpt();
  body(sc, Q, 45);
  const own = (piece: string): boolean => /^(hand|finger|thumb|wrap|fore|arm|nail)/.test(piece);
  const solids = sc.prims.filter((p) => !own(p.piece) && !p.carve && p.piece !== 'loin0' && p.piece !== 'loin1' && p.piece !== 'belt');
  const { end, dir } = clubOf(Q);
  const { P } = frameOf(45 + (Q.turn ?? 0));
  const fists = [add(inReach(Q, -1, Q.handR), Q.hip), ...(Q.twoHand >= 0.5 ? [add(leftFist(Q), Q.hip)] : [])];
  let worst = -Infinity;
  for (let k = 0; k <= CLUB; k += 1.5) {
    const at = add(end, mul(dir, k));
    // (where a fist holds it, the fist's own)
    if (fists.some((f) => len3(sub(f, at)) < 5.5)) continue;
    const r = k < HEAD_FROM ? 2.6 : 5 + (k - HEAD_FROM) * 0.12;
    const w = P(at[0], at[1], at[2]);
    for (const p of solids) {
      const d = r - primDistOf(p, w);
      if (d > worst) {
        worst = d;
        CLUB_INTO.at = `${p.piece}/${p.tag ?? ''} at ${k.toFixed(0)} along`;
      }
    }
  }
  return worst;
}
/** (for looking into it: what the club went deepest into, last measured) */
export const CLUB_INTO = { at: '' };
