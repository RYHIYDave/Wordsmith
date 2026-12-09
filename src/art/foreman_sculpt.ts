// THE QUARRY'S FOREMAN, SCULPTED (docs/gameplay/quarry_foreman.md, part 2: his brief, as the art rulebook's “A new character” asks
// it). His words, 2 Dec 2026: “Did you create new attacks and animations following at the art rules to create a fun, engaging, and
// cool looking fight, or did you just take some premade stuff, add some red circles and call it a day?”, and his pick, “Yes, make his
// own fight (Recommended)”; and 7 Dec 2026, asked whether Art should draw him now: “Yes draw him, art rules and animation rules
// applied”. Drawn new, sculpted as the game's newest figures are (dev/sculpt.ts: solids melted into each other, each pixel's ray, lit
// and inked as the style asks), on no other figure's bones: not the quarry golem recoloured, not the Unfinished.
//
// THE FOREMAN: the first golem the master mason ever carved whole and finished. Twice the hero's height (116 of the picture's pixels
// to the top of his cap), DARK BLUE-GREY STONE finished smooth by the mason's tools (fine tooling lines across his faces, crisp edges
// where they meet), standing upright like a man: broad square shoulders, a deep chest, a narrow waist, long legs with real knees and
// calves, big feet set wide. A square jaw, a short beard cut in straight grooves, a flat mason's cap carved onto his head, a calm,
// blank face; his eyes two drill holes burning pink at the rim and gold at the heart. The cult's shrieking skull cut deep into his chest
// and burning. A MASON'S APRON carved in his stone from his belly to his knees, its hem chipped, a pocket on it bristling with the iron
// heads of wedges. A heavy iron collar, and from it a string of small cut TALLY STONES swinging (torn off at half his life). WHITE CHALK
// TALLY MARKS all over him, rows of four strokes and a slash: dull chalk, never a glow. His LEFT FIST clenched round an iron CHISEL set
// into it like a bolt, its point a forearm's length forward, its iron butt out of the back of his fist (where his mallet strikes it).
// In his right hand THE MASTER MASON'S GREAT MALLET (art/floor6.ts masonsMallet: its head of oak bound in iron at both ends, its haft
// long and worn dark where his hands held it), at rest head-down on the floor by his right foot, his hand on the haft's end. A line of
// drill holes runs down his middle, front and back (where he splits as he dies). The enemy's one-pixel pink edge. Nothing cyan.

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, graft, onBall, onCone } from '../dev/sculpt';
import type { Cone, Drawn, Hit, Mat } from '../dev/sculpt';

const D = Math.PI / 180;
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A tone of a ramp, held to its five. */
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, Math.round(k)))];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** His canvas: room for the mallet raised over his head and swung wide round him. */
export const FM_CANVAS = { w: 380, h: 330, ax: 190, ay: 250 } as const;
/** His size: his own lengths are the picture's (116 to the top of his cap); kept as a number to grow him by, should he be asked bigger. */
export const FK = 1;
/** Lengths to a tile (art/f9_bosses_moves.ts TILE3: a figure's own lengths to a tile, at its size 1). */
export const TILE3 = 39.191835884530846;

// HIS COLOURS
/** His stone: the quarry's dark seam, a blue-grey slate, finished smooth (the quarry's own stone is pale: art/floor6.ts STONE). */
export const SLATE: Ramp = ['#141824', '#232a3c', '#36405a', '#506079', '#71829e'];
/** His fists' stone: a step lighter than the rest of him. */
export const HAND_SLATE: Ramp = ['#1a2030', '#36405a', '#55657f', '#7486a2', '#9aabc4'];
/** His apron, carved in a darker vein of the same stone. */
const APRON: Ramp = ['#14131c', '#22212e', '#353447', '#4c4b62', '#67667e'];
/** Iron: his chisel, his collar, the mallet's bands, his wedges. */
export const IRON: Ramp = ['#12121a', '#262634', '#424256', '#6a6a82', '#a6a6be'];
/** The mallet's oak head, and its haft worn dark (art/floor6.ts TIMBER and the haft's own). */
export const OAK: Ramp = ['#3a2b28', '#55402f', '#765a42', '#937455', '#ad8e6c'];
const HAFT_WOOD: Ramp = ['#211915', '#33271f', '#4a3830', '#5f4838', '#755a44'];
/** The tally stones: the quarry's pale cut stone (art/floor6.ts FRESH). */
export const TALLY: Ramp = ['#746a7e', '#94899a', '#b7ab9e', '#d6cbbb', '#e8dfd1'];
/** The chalk: dull, never a glow. */
const CHALK = '#bdb8aa';
const CHALK_DIM = '#8f8c86';
/** His eyes and the cult's mark: the enemy's fire, pink burning to gold. */
const EYE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];

/** The great mallet: from the end of its haft (his grip) to the middle of its head; its head's half length and its faces' round. */
export const HAFT = 34;
export const HEAD_HALF = 10.5;
export const HEAD_R = 8.2;
/** The chisel: how far its point juts from his fist, and its butt out of the back. */
export const CHISEL = 34;
export const BUTT = 5;

/**
 * HOW THE FOREMAN STANDS AT A MOMENT (art/foreman_moves.ts sets it a moment at a time): his own lengths, `f` forward, `l` to his left,
 * `u` up, from the floor under him.
 */
export interface FmPose {
  /** His chest's rise, 0 to 1. */
  breath: number;
  /** Where his pelvis has gone from where it stands (a crouch is down, a lunge forward). */
  hip: V3;
  /** His body pitched forward from the hips, degrees (arched back, less than 0). */
  lean: number;
  /** His body turned to his left from the hips, degrees. */
  twist: number;
  /** His body leant over to his left, degrees. */
  roll: number;
  /**
   * HIS HIPS' OWN TURN (degrees: pitched forward, turned to his left, dropped to his left): where a pose does not say, a share of his
   * body's (his hips go a part of the way, his waist and chest the rest: hips and shoulders are never one plank). His walk turns them
   * against his shoulders; a blow turns them first.
   */
  hipLean?: number;
  hipTwist?: number;
  hipRoll?: number;
  /** How far his chisel's point is from his fist, where a pose holds it otherwise than `CHISEL` (the carver's blow holds a long one). */
  chiselLong?: number;
  /** His head thrown back, degrees; turned to his left, degrees. */
  headUp: number;
  headTurn: number;
  /** His right fist, round the mallet's haft (it goes with `hip`). */
  handR: V3;
  /** Which way the haft runs from his right fist to the mallet's head. */
  mallet: V3;
  /** Which way the mallet's striking face looks (the head's own line, square to the haft). */
  face: V3;
  /** Where along the haft his right fist is, from its end (0) toward the head. */
  grip: number;
  /** His left fist (it goes with `hip`), and which way the chisel points from it. */
  handL: V3;
  chisel: V3;
  /** Where his ankles are (`u` the foot off the floor); his toes' way down (a foot rocked onto its toes, kneeling: 0 to 1). */
  footL: V3;
  footR: V3;
  toeL: number;
  toeR: number;
  /** Which way each knee and elbow bends, if not his own way (as he stands: forward, to his left, up). */
  kneeL?: V3;
  kneeR?: V3;
  elbowL?: V3;
  elbowR?: V3;
  /**
   * AN ARM SET WHOLE BY ITS MOVE (his left, his right): where its elbow and its wrist are (from his pelvis, as his fists are), worked
   * out from his hand: the tool held fast in his fist, his hand turned only at his wrist, his forearm, his upper arm from his shoulder,
   * each its own length. Not given, his elbow is found from his fist and his wrist lies on his forearm's line.
   */
  armL?: { elbow: V3; wrist: V3 };
  armR?: { elbow: V3; wrist: V3 };
  /** How far what hangs off him (his apron's hem, his tally stones) is left behind by his going (LOOSE THINGS FOLLOW). */
  swing: V3;
  /** The string of tally stones still on his collar. */
  tally: boolean;
  /** HIS SECOND PHASE'S FIRE, 0 to 1: the skull on his chest brighter, his eyes gone gold, heat in the drill holes of his joints. */
  heat: number;
  /** His eyes lit, 0 to 1 (they go out last as he dies). */
  eyes: number;
  /** His chalk tallies smeared (the last count), 0 to 1. */
  smear: number;
  /** A fistful of wedges in his left fist (plug and feathers). */
  wedges: number;
  /** (his death) How far he has split down his middle, 0 to 1. */
  split: number;
  /** (his death) The mallet let go: where its head lies and which way its haft runs (it is not in his hand). */
  dropped?: { head: V3; haft: V3; face: V3 };
  /** (his death) How far each half has come apart in its courses, dressed blocks fallen in a heap, 0 to 1. */
  crumble?: number;
  /** (his death) No edge of light round him. */
  rimless?: boolean;
  /** All of him turned about the floor point under him, degrees to his left (roughing out's big one). */
  turn?: number;
  /** BOTH HANDS ON THE HAFT (roughing out's last blow), 0 to 1: his left fist taken from where the pose puts it to the haft's end below
   * his right, his right slid up the haft to make room. */
  twoHand?: number;
  /** His chisel tucked in his apron's band, out of his left fist (roughing out's last blow). */
  tucked?: boolean;
}

/** HIM STANDING: the mallet's head on the floor by his right foot, his hand on its haft's end; the chisel-fist before him. */
export const FM_STAND: FmPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 3,
  twist: 0,
  roll: 0,
  headUp: 0,
  headTurn: 0,
  handR: [7, -23, 57],
  mallet: norm([0.06, -0.04, -1]),
  face: [1, 0, 0],
  grip: 0,
  handL: [15, 18, 49],
  chisel: norm([0.85, 0.12, -0.45]),
  footL: [2, 13, 5],
  footR: [-1, -13, 5],
  toeL: 0,
  toeR: 0,
  swing: [0, 0, 0],
  tally: true,
  heat: 0,
  eyes: 1,
  smear: 0,
  wedges: 0,
  split: 0,
};

/** His body's pivot (his pelvis), where his hips turn about; his waist, where his chest turns on them; his neck, where his head turns. */
export const PIV: V3 = [0, 0, 58];
const WAIST: V3 = [0, 0, 69];
const NECK: V3 = [1, 0, 99];
/** His upper arm and forearm (to the middle of his fist), his thigh and shin (a little longer than his hip's height over his ankle as
 * he stands: his knees never locked, his weight in them). */
export const ARM_UP = 25;
export const ARM_FORE = 24;
const THIGH = 27.6;
const SHIN = 26.2;
/** How far the middle of his fist (where the haft runs through it) is from his wrist, along his hand; his forearm, elbow to wrist. */
export const HAND = 7;
export const FORE_W = ARM_FORE - HAND;
/**
 * HOW A TOOL SITS IN HIS FIST (a real fist round a haft): the haft runs across his palm along the crease of his closed fingers, so with
 * his wrist straight it leans this far from his hand's own line toward his knuckles (degrees, the thumb's end of it forward): the
 * mallet's head and the chisel's butt come out of the thumb's side of his fist, the haft's end and the chisel's point out of the little
 * finger's side.
 */
export const GRIP_ANGLE = 70;
/** HOW FAR HIS WRIST BENDS, in the line a hammer swings in (the dart-thrower's line: cocked back toward the thumb and up, snapped
 * forward toward the little finger and down), degrees; and how far across it (a little). */
export const WRIST_COCK = 40;
export const WRIST_SNAP = 50;
export const WRIST_SIDE = 15;
/** (the share of his body's lean, twist and roll his hips take where a pose does not say) */
const HIP_SHARE = { lean: 0.35, twist: 0.4, roll: 0.35 } as const;

/** A joint between two ends `a` and `b` of limbs `la` and `lb` long, bent toward `hint`. */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = len3(ab);
  const dir = mul(ab, 1 / (d || 1));
  // (never further than the limbs reach, nor nearer than they fold)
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
/** HIS BODY IN THREE: his hips (turned about his pelvis), his waist (half his chest's own turn on them) and his chest (turned about his
 * waist on his hips): each a point of him as he stands, where it is now. */
export function segsOf(Q: Pick<FmPose, 'lean' | 'twist' | 'roll' | 'hip' | 'hipLean' | 'hipTwist' | 'hipRoll'>): { hips: Seg; waist: Seg; chest: Seg } {
  const pl = Q.hipLean ?? Q.lean * HIP_SHARE.lean;
  const pt = Q.hipTwist ?? Q.twist * HIP_SHARE.twist;
  const pr = Q.hipRoll ?? Q.roll * HIP_SHARE.roll;
  const rp = rotor(pl, pr, pt);
  const rc = rotor(Q.lean - pl, Q.roll - pr, Q.twist - pt);
  const rw = rotor((Q.lean - pl) * 0.5, (Q.roll - pr) * 0.5, (Q.twist - pt) * 0.5);
  const hips: Seg = (q) => add(add(rp(sub(q, PIV)), PIV), Q.hip);
  return { hips, waist: (q) => hips(add(rw(sub(q, WAIST)), WAIST)), chest: (q) => hips(add(rc(sub(q, WAIST)), WAIST)) };
}
/** His chest's turn at a pose: a point of his chest as he stands, where it is now. */
export function trunkOf(Q: Pick<FmPose, 'lean' | 'twist' | 'roll' | 'hip' | 'hipLean' | 'hipTwist' | 'hipRoll'>): Seg {
  return segsOf(Q).chest;
}
/** A turn's own axes (where his forward, left and up have gone), and a point of the world back in the part's own lengths. */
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
/**
 * WHERE HIS SHOULDER IS AT A POSE (`s` 1 his left, -1 his right): the ball of his shoulder, set in the corner of his chest and going
 * with it as his body turns, never sliding about on it (STONE ARMS: his pick, 8 Dec 2026, “Stone arms, one swing first”).
 */
export function shoulderOf(Q: FmPose, s: number): V3 {
  return trunkOf(Q)([-2, s * SHOULDER_OUT, 90 + Q.breath * 1.2]);
}
/** How far out from his middle the balls of his shoulders are set. */
export const SHOULDER_OUT = 22.5;
/** His fist held within his arm's reach of his shoulder (never an arm stretched). */
export function inReach(Q: FmPose, s: number, at: V3): V3 {
  // (his fists are given from his pelvis's own place: his shoulder taken from it the same way)
  const sh = sub(shoulderOf(Q, s), Q.hip);
  const d = sub(at, sh);
  const L = len3(d);
  const most = ARM_UP + ARM_FORE - 1.5;
  return L <= most ? at : add(sh, mul(d, most / L));
}

/**
 * WHICH WAY HIS ELBOW GOES, as a man's does (his chest's own lengths; `d` the way from his shoulder to his fist, `s` his side): by his
 * arm hanging, back; reaching forward, down and out; raised over his head, forward and out; out to his side, back and down; across
 * him, out; reached behind him, up and out. Between those, the ways between: an arm never bent backward, never through his body.
 */
const ELBOW_WAYS: readonly (readonly [V3, V3])[] = [
  [[0, 0, -1], [-0.85, 0.45, 0]],
  [[1, 0, 0], [-0.1, 0.5, -0.86]],
  [[0, 0, 1], [0.72, 0.62, 0]],
  [[0, 1, 0], [-0.62, 0, -0.78]],
  [[0, -1, 0], [0.3, 0.72, -0.6]],
  [[-1, 0, 0], [-0.1, 0.72, 0.68]],
];
function elbowWay(d: V3, s: number): V3 {
  // (the way out his side is his left for his left arm, his right for his right: worked out as for his left)
  const m: V3 = [d[0], d[1] * s, d[2]];
  let w: V3 = [0, 0, 0];
  for (const [a, p] of ELBOW_WAYS) {
    const k = Math.max(0, dot3(m, a));
    w = add(w, mul(p, k * k));
  }
  return [w[0], w[1] * s, w[2]];
}

/** Which way an elbow goes for a fist at `fist` (his own lengths), as a man's does: the pose's own way if it says, else as above. */
export function elbowHint(Q: FmPose, s: 1 | -1, fist: V3): V3 {
  const C = axesOf(segsOf(Q).chest);
  const own = s > 0 ? Q.elbowL : Q.elbowR;
  if (own) return C.way(own);
  return C.way(elbowWay(norm(sub(C.back(fist), C.back(shoulderOf(Q, s))), [0, 0, -1]), s));
}
/** A point of the world in his chest's own lengths (forward, to his left, up, from his waist's turn as he stands). */
export function inChestAt(Q: FmPose, p: V3): V3 {
  return axesOf(segsOf(Q).chest).back(p);
}

/** HIS JOINTS AT A POSE, where they are (his own lengths): each arm's shoulder, elbow, wrist and fist; each leg's hip, knee and ankle. */
export interface FmJoints {
  arm: Record<1 | -1, { top: V3; elbow: V3; wrist: V3; fist: V3; asked: V3 }>;
  leg: Record<1 | -1, { hip: V3; knee: V3; ankle: V3 }>;
}
export function jointsOf(Q: FmPose): FmJoints {
  const segs = segsOf(Q);
  const C = axesOf(segs.chest);
  const arm = {} as FmJoints['arm'];
  for (const s of [1, -1] as const) {
    const top = shoulderOf(Q, s);
    const set = s > 0 ? Q.armL : Q.armR;
    if (set) {
      const hand = add(s > 0 ? Q.handL : Q.handR, Q.hip);
      arm[s] = { top, elbow: add(set.elbow, Q.hip), wrist: add(set.wrist, Q.hip), fist: hand, asked: hand };
      continue;
    }
    const want = s > 0 ? Q.handL : Q.handR;
    const asked = add(want, Q.hip);
    const fist = add(inReach(Q, s, want), Q.hip);
    const own = s > 0 ? Q.elbowL : Q.elbowR;
    let way = own ? C.way(own) : C.way(elbowWay(norm(sub(C.back(fist), C.back(top)), [0, 0, -1]), s));
    let elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    // (never through his body: an elbow come inside his chest is turned out of it)
    for (let k = 0; k < 4; k++) {
      const e = C.back(elbow);
      if (s * e[1] > 15 || e[2] < 52 || e[2] > 100 || e[0] > 14 || e[0] < -12) break;
      way = add(norm(way), C.way([0, s * 0.7, 0]));
      elbow = bend(top, fist, ARM_UP, ARM_FORE, way);
    }
    const wrist = add(fist, mul(norm(sub(elbow, fist)), HAND));
    arm[s] = { top, elbow, wrist, fist, asked };
  }
  const leg = {} as FmJoints['leg'];
  for (const s of [1, -1] as const) {
    const hip = segs.hips([0, s * 9.5, 57]);
    const ankle = s > 0 ? Q.footL : Q.footR;
    const hint = (s > 0 ? Q.kneeL : Q.kneeR) ?? [1, s * 0.12, 0];
    leg[s] = { hip, knee: bend(hip, ankle, THIGH, SHIN, hint), ankle };
  }
  return { arm, leg };
}
/** The mallet's head's middle, and the butt of the chisel, at a pose (the fists as reached). */
export function malletHead(Q: FmPose): V3 {
  const g = add(inReach(Q, -1, Q.handR), Q.hip);
  return add(g, mul(norm(Q.mallet), HAFT - Q.grip));
}
/** HIS CHISEL TUCKED IN HIS APRON'S BAND: the top of its butt, and the way it points (down, a little out to his right). */
export function tuckOf(Q: FmPose): { butt: V3; way: V3 } {
  const segs = segsOf(Q);
  const top: V3 = segs.hips([10, 0, 60]);
  const hl0 = sub(segs.hips([0, 1, 0]), segs.hips([0, 0, 0]));
  const hl = norm([hl0[0], hl0[1], 0], [0, 1, 0]);
  const hf: V3 = [hl[1], -hl[0], 0];
  const A = (v: V3): V3 => add(add(mul(hf, v[0]), mul(hl, v[1])), [0, 0, v[2]]);
  return { butt: add(top, A([2.6, -2.5, 9])), way: norm(A([-0.02, -0.07, -1])) };
}
export function chiselButt(Q: FmPose): V3 {
  const g = add(inReach(Q, 1, Q.handL), Q.hip);
  return add(g, mul(norm(Q.chisel), -BUTT - 3));
}
export function chiselPoint(Q: FmPose): V3 {
  const g = add(inReach(Q, 1, Q.handL), Q.hip);
  return add(g, mul(norm(Q.chisel), Q.chiselLong ?? CHISEL));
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

// THE CULT'S SHRIEKING SKULL, cut into his chest: its burning stone (#), its holes (o), a pixel to a length
const SKULL = [
  '..#####..',
  '.#######.',
  '#########',
  '##oo#oo##',
  '##oo#oo##',
  '####o####',
  '.##ooo##.',
  '..#ooo#..',
  '..#ooo#..',
  '...###...',
];

/** A chalk tally group: rows of four strokes and a slash across them, `x`, `y` across and down it (its own pixels, 0 to 9 by 0 to 6). */
function tallyAt(x: number, y: number): boolean {
  if (y < 0 || y > 5 || x < 0 || x > 9) return false;
  if (x % 2 === 0 && x <= 6) return true;
  // (the slash, down from the right across the four)
  return Math.abs(x - (8.5 - y * 1.45)) < 0.55;
}

/** THE FOREMAN as he stands at `pose`, seen `view`, turned `yaw` (and `spin` more, truly turned); on his canvas. */
export function sculptForeman(view: PaintView, pose: Partial<FmPose> = {}, yaw = 45, size: { w: number; h: number; ax: number; ay: number } = FM_CANVAS, spin = 0): Drawn {
  const Q: FmPose = { ...FM_STAND, ...pose };
  const sc = new Sculpt();
  if (Q.split > 0) {
    // HIS DEATH'S SPLIT: each half of him sculpted whole, cut down his middle, and fallen apart from the other; then (`crumble`) each
    // half come apart in its courses, dressed blocks fallen in a heap
    const { F, L } = frameOf(yaw + (Q.turn ?? 0));
    const cr = Q.crumble ?? 0;
    const COURSES: readonly (readonly [number, number])[] = cr > 0 ? [[-5, 28], [28, 50], [50, 70], [70, 92], [92, 140]] : [[-5, 200]];
    for (const s of [1, -1]) {
      const a = s * Q.split * 40 * D;
      // (each half tipped out over its own side, about the floor under its outer foot: a turn, and where it leaves the pivot)
      const pivot = mul(L, s * 13);
      const R = (v: V3): V3 => {
        const along = dot3(v, F);
        const side = dot3(v, L);
        const up = v[2];
        const side2 = side * Math.cos(a) - up * Math.sin(a);
        const up2 = side * Math.sin(a) + up * Math.cos(a);
        return add(add(mul(F, along), mul(L, side2)), [0, 0, up2]);
      };
      const by = add(mul(L, s * Q.split * 15), sub(pivot, R(pivot)));
      COURSES.forEach(([u0, u1], k) => {
        const h = new Sculpt();
        body(h, Q, yaw, s, cr > 0 ? [{ n: [0, 0, -1], o: -u0 }, { n: [0, 0, 1], o: u1 }] : []);
        // (the courses fallen: each down toward the floor, the higher the further out, a little turned)
        const drop = cr * Math.max(0, u0 - k * 8) * 0.95;
        const out = add(mul(L, s * cr * (3 + k * 6 + hash(k, s, 3) * 4)), mul(F, cr * (hash(k, s, 7) - 0.5) * 16));
        const moved = add(add(by, out), [0, 0, -drop]);
        const n0 = sc.prims.length;
        graft(sc, h, R, moved);
        // (each piece knows where it was on him, so that his chalk and his skull stay painted where they were cut on him)
        const back = (v: V3): V3 => {
          const q = sub(v, moved);
          const along = dot3(q, F);
          const side = dot3(q, L);
          return add(add(mul(F, along), mul(L, side * Math.cos(a) + q[2] * Math.sin(a))), [0, 0, -side * Math.sin(a) + q[2] * Math.cos(a)]);
        };
        for (let i = n0; i < sc.prims.length; i++) (sc.prims[i] as unknown as { inv: (v: V3) => V3 }).inv = back;
      });
    }
    if (Q.dropped) mallet(sc, Q, yaw);
  } else {
    body(sc, Q, yaw, 0);
    mallet(sc, Q, yaw);
  }
  sc.spin = spin;
  return draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
}

/**
 * HIS BODY sculpted into `sc` at pose `Q` (all but the mallet): whole (`half` 0), or one half of him cut down his middle (1 his left,
 * -1 his right: his death's split).
 */
function body(sc: Sculpt, Q: FmPose, yaw: number, half: number, extra: readonly { n: V3; o: number }[] = []): void {
  const { F, L, P, X } = frameOf(yaw + (Q.turn ?? 0));
  const b = Q.breath * 1.2;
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
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const TP = (f: number, l: number, u: number): V3 => W(T([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(H([f, l, u]));
  const PP = (f: number, l: number, u: number): V3 => W(segs.hips([f, l, u]));
  const MP = (f: number, l: number, u: number): V3 => W(segs.waist([f, l, u]));
  const rotOf = (r: (q: V3) => V3): ((v: V3) => V3) => {
    const o = r([0, 0, 0]);
    return (v: V3): V3 => sub(r(v), o);
  };
  const axes = (r: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const R = rotOf(r);
    return [mul(W(R([1, 0, 0])), rf), mul(W(R([0, 1, 0])), rl), mul(W(R([0, 0, 1])), ru)];
  };
  const TX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(T, rf, rl, ru);
  const HX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(H, rf, rl, ru);
  const PX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(segs.hips, rf, rl, ru);
  const MX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(segs.waist, rf, rl, ru);
  // (a point of him as painted, back where it is on him as he stands, so that his marks stay on him as he moves: by the part of him it
  // is on; and a piece of him fallen away as he dies, back where it was on him first)
  const Rt = rotOf(T);
  const tL = Rt([0, 1, 0]);
  const loc = (p: V3): V3 => [dot3(p, F), dot3(p, L), p[2]];
  const SEGS = { chest: axesOf(T), waist: axesOf(segs.waist), hips: axesOf(segs.hips) };
  const unfall = (h: Hit, p: V3): V3 => {
    const inv = (h.prim as unknown as { inv?: (v: V3) => V3 }).inv;
    return inv ? inv(p) : p;
  };
  const onBody = (h: Hit): V3 => {
    const seg = (h.prim as unknown as { seg?: 'waist' | 'hips' }).seg ?? 'chest';
    return SEGS[seg].back(loc(unfall(h, h.p)));
  };
  // (his middle line, where he splits: cut each half of him by it, in his trunk's own frame)
  const midN = W(tL);
  const midO = dot3(midN, W(add(PIV, Q.hip)));
  // (and nothing of him under the floor: a knee or a toe pressed to it is cut off at it)
  const floorCut = { n: [0, 0, -1] as V3, o: 0 };
  const cuts = [...(half === 0 ? [floorCut] : half > 0 ? [{ n: mul(midN, -1), o: -midO }, floorCut] : [{ n: midN, o: midO }, floorCut]), ...extra];
  const more = (m: Record<string, unknown> = {}): Record<string, unknown> => ({ ...m, cuts });
  const anchor = (h: Hit): V3 => {
    const pr = h.prim as unknown as { c?: V3; a?: V3 };
    return sub(unfall(h, h.p), unfall(h, pr.c ?? pr.a ?? [0, 0, 0]));
  };
  const heat = Q.heat;
  const fire = (k: number): string => EYE[Math.max(0, Math.min(4, Math.round(k)))];

  // HIS STONE: tooling lines across his faces, chalk tallies where they are on him, the skull burning in his chest, his drill holes
  const stone = sc.mat({
    ramp: SLATE,
    paint: (h) => {
      const tag = h.prim.tag ?? '';
      const [f, l, u] = onBody(h);
      // THE SKULL, cut deep into his chest and burning (brighter in his second phase)
      if (tag === 'chest' && f > 6) {
        const x = Math.round((l + 5.2) / 1.25 - 0.08);
        const y = Math.floor((83 + b - u) / 1.25);
        if (y >= 0 && y < SKULL.length && x >= 0 && x < 9) {
          const c = SKULL[y][8 - x];
          if (c === '#') {
            const rim = y === 0 || y === SKULL.length - 1 || x === 0 || x === 8 || SKULL[y][8 - x + 1] !== '#' || SKULL[y][8 - x - 1] !== '#';
            return fire((rim ? 2 : 2.8) + heat * 1.2 + (h.tone >= 3 ? 0.4 : 0));
          }
          if (c === 'o') return INK;
        }
      }
      // THE DRILL HOLES down his middle, front and back (glowing in his second phase), and in his joints
      if ((tag === 'chest' || tag === 'belly' || tag === 'back') && Math.abs(l) < 0.7) {
        const k = (u + 200) % 4.5;
        if (k < 1.1 && !(tag === 'chest' && f > 6 && u > 69 && u < 85)) return heat > 0.2 ? fire(heat * 2.4 + 0.3) : INK;
      }
      if (tag === 'joint') return heat > 0.2 ? fire(heat * 2.6 + 0.4) : INK;
      // THE CHALK TALLIES: rows of four strokes and a slash, by where they are on him (smeared at the last count)
      const chalkAt = (x: number, y: number): string | null => {
        if (!tallyAt(x, y)) return null;
        if (Q.smear > 0 && hash(Math.floor(x), Math.floor(y), 77) < Q.smear * 0.7) return CHALK_DIM;
        return h.tone >= 2 ? CHALK : CHALK_DIM;
      };
      if (tag === 'chest' && f > 4) {
        // (two groups high on his chest, beside the skull's top)
        for (const [cx, cy] of [[-15, 90], [7, 92]] as const) {
          const c = chalkAt(l - cx, cy + b - u);
          if (c) return c;
        }
      }
      if (tag === 'back' && f < -4) {
        for (const [cx, cy] of [[-16, 90], [-5, 92], [6, 90], [-12, 80], [2, 81], [-9, 70], [4, 71]] as const) {
          const c = chalkAt(-(l - cx) - 4, cy + b - u);
          if (c) return c;
        }
      }
      if ((tag === 'thigh' || tag === 'armUp' || tag === 'fore') && h.prim.k === 'cone') {
        const pr = h.prim as Cone;
        const { t, around } = onCone(pr, h.p, [0, 0, 1]);
        const L0 = len3(sub(pr.b, pr.a));
        // (round the limb's outer face: a group at its middle)
        const x = Math.round((around + 1.7) * (pr.ra + pr.rb) * 0.5);
        const y = Math.round((t - 0.25) * L0);
        const c = chalkAt(x, y);
        if (c && around > -1.7 && around < 1.0) return c;
      }
      // (the claw chisel's dressing: fine lines across his faces, a step darker where the light is on them)
      const m = anchor(h);
      const lineK = tag === 'thigh' || tag === 'armUp' || tag === 'fore' || tag === 'shin' ? m[2] * 0.9 + m[0] * 0.3 : u * 0.85 + f * 0.25;
      if (h.tone >= 2 && ((lineK % 3.2) + 3.2) % 3.2 < 0.55) return shadeOf(SLATE, h.tone - 1);
      // (a chip knocked out here and there)
      const n = hash(Math.floor(m[0] / 3), Math.floor(m[1] / 3) + Math.floor(m[2] / 3) * 7, h.prim.piece.length);
      if (n < 0.04) return shadeOf(SLATE, h.tone - 1);
      return null;
    },
  });
  const apron = sc.mat({
    ramp: APRON,
    paint: (h) => {
      const m = anchor(h);
      // (its stone grained like leather; its hem chipped)
      if (h.prim.tag === 'skirt' && hash(Math.floor(m[1] / 2), 3, 9) < 0.3 && m[2] < -13) return shadeOf(APRON, h.tone - 1);
      if (((m[2] * 1.3 + m[1] * 0.2) % 4 + 4) % 4 < 0.6 && h.tone >= 2) return shadeOf(APRON, h.tone - 1);
      return null;
    },
  });
  const beard = sc.mat({
    ramp: SLATE,
    meld: true,
    paint: (h) => {
      const [, l] = onBody(h);
      // (cut in straight grooves)
      return Math.floor((l + 20) * 0.9) % 2 === 0 ? shadeOf(SLATE, h.tone - 1) : null;
    },
  });
  const iron = sc.mat({ ramp: IRON });
  const ironGlow = sc.mat({ ramp: IRON, paint: (h) => (h.tone >= 3 ? fire(2.2 + heat) : null) });
  const eye = sc.mat({
    ramp: EYE,
    paint: (h) => {
      if (Q.eyes <= 0.02) return shadeOf(SLATE, 0);
      // (a drill hole: its rim pink, its heart gold; gold all through in his second phase; dimmer as they go out)
      const k = (h.tone >= 2 ? 3.4 : 1.6) + heat * 0.9 - (1 - Q.eyes) * 3;
      return k < 0.6 ? INK : fire(k);
    },
  });
  const tally = sc.mat({
    ramp: TALLY,
    paint: (h) => {
      const m = anchor(h);
      // (each scored with its count)
      return Math.abs(m[0]) < 0.5 && h.tone >= 2 ? shadeOf(TALLY, 1) : null;
    },
  });
  const cord = sc.mat({ ramp: ['#1c1612', '#2e241c', '#46382a', '#5e4c38', '#766248'] });

  // HIS LEGS: long, real knees and calves, big feet set wide; each foot a dressed block, toes cut square
  for (const s of [1, -1]) {
    const piece = s > 0 ? 'legL' : 'legR';
    const { hip: hipJ, knee, ankle } = J.leg[s as 1 | -1];
    const toe = s > 0 ? Q.toeL : Q.toeR;
    sc.cone(stone, piece, W(hipJ), W(knee), 10, 7.4, 2.2, more({ tag: 'thigh' }));
    sc.cone(stone, piece, W(knee), W(ankle), 6.8, 5, 2.0, more({ tag: 'shin' }));
    // (his calf's swell behind the shin, his knee's cap)
    const sd = norm(sub(ankle, knee));
    const kf = norm(sub(knee, add(mul(hipJ, 0.5), mul(ankle, 0.5))));
    sc.ell(stone, piece, W(add(add(knee, mul(sd, 8)), mul(kf, -2.6))), X(6, 6, 7.5), 2.0, more({ tag: 'shin' }));
    sc.ell(stone, piece, W(add(knee, mul(kf, 4))), X(3.8, 4.2, 4.2), 1.2, more({ tag: 'shin' }));
    // (a drill hole in his knee's side)
    sc.ell(stone, piece, W(add(add(knee, [0, s * 6.2, 0]), mul(kf, 0.5))), X(1.1, 0.6, 1.1), 0.1, more({ tag: 'joint' }));
    // (the foot: a dressed block from the heel forward, rocked onto its toes as it pushes off or kneels)
    const pitch = toe * 55 * D;
    const fwd: V3 = [Math.cos(pitch), 0, -Math.sin(pitch)];
    const upF: V3 = [Math.sin(pitch), 0, Math.cos(pitch)];
    const heel = add(ankle, [-3, 0, -3]);
    const mid = add(heel, add(mul(fwd, 9), mul(upF, 1)));
    sc.box(stone, piece, W(mid), [mul(W(fwd), 9.5), mul(L, 6), mul(W(upF), 3.4)], 1.6, 1.4, more({ tag: 'foot' }));
    sc.box(stone, piece, W(add(mid, add(mul(fwd, 9), mul(upF, -0.6)))), [mul(W(fwd), 3), mul(L, 5.6), mul(W(upF), 2.6)], 1.0, 0.8, more({ tag: 'foot' }));
  }
  // HIS PELVIS AND WAIST: narrow
  sc.box(stone, 'body', PP(0, 0, 58), PX(8.5, 12, 6.5), 4, 2.4, more({ tag: 'belly', seg: 'hips' }));
  sc.ell(stone, 'body', MP(1, 0, 66), MX(8.5, 11, 7), 2.6, more({ tag: 'belly', seg: 'waist' }));
  // HIS CHEST: deep, a V to broad square shoulders; his pectorals cut square; his back broad
  sc.box(stone, 'body', TP(1.5, 0, 82 + b), TX(10.5, 17, 10), 5, 3.0, more({ tag: 'chest' }));
  sc.ell(stone, 'body', TP(-3, 0, 84 + b), TX(8.5, 18, 10), 3.0, more({ tag: 'back' }));
  for (const s of [1, -1]) sc.box(stone, 'body', TP(7.5, s * 8.5, 85 + b), TX(4.5, 8, 5.5), 2.6, 2.0, more({ tag: 'chest' }));
  // (his belly's dressed courses)
  sc.box(stone, 'body', MP(5, 0, 72 + b * 0.4), MX(6, 10.5, 5), 3, 2.2, more({ tag: 'belly', seg: 'waist' }));
  // HIS ARMS, STONE (his pick, 8 Dec 2026, “Stone arms, one swing first”): a thick dressed block of an upper arm, a thick block of a
  // forearm, each rigid (never bent, stretched or shrunk), turning on ROUND STONE BALLS set between them, at his shoulder, his elbow
  // and his wrist; the ball of his shoulder set in the corner of his chest, going with it.
  const C3 = axesOf(T);
  const ball = sc.mat({ ramp: SLATE, paint: (h) => (h.tone >= 3 && anchor(h)[2] < -1 ? shadeOf(SLATE, h.tone - 1) : null) });
  // (his hands' own stone: a dark groove cut between each finger and the next, the light caught on the row of his knuckles)
  // (his fists a step lighter than the rest of him, their tops lighter still, so a fist reads as a fist against his own stone; the
  // grooves between his fingers dark)
  const handStone = sc.mat({
    ramp: HAND_SLATE,
    paint: (h) => {
      const hf = (h.prim as unknown as { hf?: { o: V3; y: V3; w: number } }).hf;
      if (hf && Math.abs(dot3(sub(h.p, hf.o), hf.y)) > hf.w - 0.5) return shadeOf(HAND_SLATE, Math.min(h.tone - 1, 1));
      if (h.prim.tag === 'knuckle' && h.tone >= 2) return HAND_SLATE[4];
      if (h.n[2] > 0.45 && h.tone >= 2) return HAND_SLATE[4];
      return null;
    },
  });
  for (const s of [1, -1]) {
    const sd = s > 0 ? 'L' : 'R';
    const { top, elbow, wrist, fist } = J.arm[s as 1 | -1];
    // (the way his tool runs through his fist: the mallet's haft toward its head; the chisel toward its point)
    const tool = s > 0 ? norm(Q.chisel) : norm(Q.mallet);
    // (the corner of his chest the ball of his shoulder sits in)
    sc.box(stone, 'body', TP(-0.5, s * 15.5, 91 + b), TX(7.5, 6.5, 6.2), 3.0, 2.4, more({ tag: 'chest' }));
    /** A limb's block from `a` to `c`, `ga` short of `a` and `gc` short of `c` (the balls between), `w` by `d` thick. */
    const limb = (piece: string, a: V3, c: V3, ga: number, gc: number, w: number, d: number, tag: string): void => {
      const along = norm(sub(c, a));
      const L0 = len3(sub(c, a));
      // (its sides: his chest's left made square to it, or his chest's forward for a limb along his left)
      let side = sub(C3.l, mul(along, dot3(C3.l, along)));
      if (len3(side) < 0.35) side = sub(C3.f, mul(along, dot3(C3.f, along)));
      side = norm(side);
      const fr = norm(cross(side, along));
      const mid = add(a, mul(along, (ga + L0 - gc) / 2));
      const half = Math.max(1, (L0 - ga - gc) / 2);
      sc.box(stone, piece, W(mid), [mul(W(along), half), mul(W(side), w), mul(W(fr), d)], 2.0, 0.3, more({ tag, out: s }));
    };
    // (the balls: his shoulder's, his elbow's, his wrist's; a drill hole in the shoulder's outer side)
    sc.ell(ball, 'ball' + sd, W(top), X(5.9, 5.9, 5.9), 0.2, more({ tag: 'ball' }));
    sc.ell(ball, 'ball' + sd, W(elbow), X(4.8, 4.8, 4.8), 0.2, more({ tag: 'ball' }));
    sc.ell(ball, 'ball' + sd, W(wrist), X(3.0, 3.0, 3.0), 0.2, more({ tag: 'ball' }));
    sc.ell(stone, 'ball' + sd, W(add(top, mul(C3.l, s * 5.7))), X(1.1, 1.1, 1.1), 0.1, more({ tag: 'joint' }));
    // (the upper arm the thickest block; the forearm a little less, a heavy cuff at its wrist)
    limb('arm' + sd, top, elbow, 4.2, 3.8, 5.5, 5.2, 'armUp');
    limb('fore' + sd, elbow, wrist, 3.6, 2.4, 4.8, 4.6, 'fore');
    limb('cuff' + sd, elbow, wrist, FORE_W - 7.5, 1.6, 5.4, 5.2, 'fore');
    // HIS HAND, CLOSED ROUND WHAT IT HOLDS (his words, 9 Dec 2026, “You're just giving his a circle as a hand and pivoting the mallet as
    // opposed to a hand and a wrist”): the haft runs through his fist across his palm, the back of his hand and the row of his knuckles
    // behind it, his four fingers curled round in front of it, each its own, his thumb wrapped over them; the haft comes out of both
    // ends of his fist. Laid out across the haft (`ax`, from his wrist's side), along it (`hy`, toward his thumb) and the way his palm
    // faces (`qz`); `rs` the haft's round.
    const hy = s > 0 ? mul(tool, -1) : tool;
    const rs = s > 0 ? 2.2 : 2.1;
    const dW = sub(fist, wrist);
    const ah = norm(dW, norm(sub(fist, elbow)));
    let ax = sub(dW, mul(hy, dot3(dW, hy)));
    ax = len3(ax) < 0.6 ? norm(cross(hy, C3.l), C3.f) : norm(ax);
    const qz = s > 0 ? norm(cross(ax, hy)) : norm(cross(hy, ax));
    const at = (x: number, y: number, z: number): V3 => add(add(add(fist, mul(ax, x)), mul(hy, y)), mul(qz, z));
    const wy = norm(sub(hy, mul(ah, dot3(hy, ah))), hy);
    // (the back of his hand: a block from his wrist to his knuckles, behind the haft; the pad of his palm before it)
    sc.box(handStone, 'hand' + sd, W(add(add(add(wrist, mul(ah, 3.6)), mul(qz, -2.4)), mul(wy, 1.0))), [mul(W(ah), 4.0), mul(W(wy), 4.6), mul(W(qz), 2.3)], 1.6, 0.6, more({ tag: 'hand' }));
    sc.box(handStone, 'hand' + sd, W(at(-3.4, 0.2, 0.4)), [mul(W(ax), 2.6), mul(W(hy), 4.1), mul(W(qz), 1.5)], 1.2, 0.8, more({ tag: 'hand' }));
    // (his knuckles: a row of square lumps along the haft, at the back of his fist)
    const ROWS = [-3.45, -1.15, 1.15, 3.45];
    for (const y of ROWS) sc.box(handStone, 'hand' + sd, W(at(1.1, y, -(rs + 1.5))), [mul(W(ax), 1.3), mul(W(hy), 1.0), mul(W(qz), 1.2)], 0.5, 0.4, more({ tag: 'knuckle' }));
    // (his fingers, each curled round the haft from his knuckle over its far side to his palm: three joints, the little finger the least)
    ROWS.forEach((y, k) => {
      const rf = k === 0 ? 1.0 : 1.18;
      const R = rs + rf + 0.15;
      const tipA = k === 0 ? 125 : 140;
      const p = [-72, 4, 84, tipA].map((a) => at(R * Math.cos(a * D), y, R * Math.sin(a * D)));
      const hf = { hf: { o: W(at(0, y, 0)), y: W(hy), w: rf } };
      sc.cone(handStone, 'finger' + sd + k, W(p[0]), W(p[1]), rf, rf, 0.3, more({ tag: 'finger', ...hf }));
      sc.cone(handStone, 'finger' + sd + k, W(p[1]), W(p[2]), rf, rf * 0.95, 0.3, more({ tag: 'finger', ...hf }));
      sc.cone(handStone, 'finger' + sd + k, W(p[2]), W(p[3]), rf * 0.95, rf * 0.85, 0.3, more({ tag: 'finger', ...hf }));
    });
    // (his thumb: from the root of it at his palm's thumb side, wrapped round the haft over his first two fingers)
    sc.ell(handStone, 'thumb' + sd, W(at(-4.0, 3.4, 0.4)), [mul(W(ax), 2.6), mul(W(hy), 1.9), mul(W(qz), 2.2)], 0.8, more({ tag: 'hand' }));
    const t0 = at(-3.2, 4.3, 1.8);
    const t1 = at(-0.6, 3.6, rs + 2.4);
    const t2 = at(1.9, 1.7, rs + 2.6);
    sc.cone(handStone, 'thumb' + sd, W(t0), W(t1), 1.45, 1.35, 0.4, more({ tag: 'thumb' }));
    sc.cone(handStone, 'thumb' + sd, W(t1), W(t2), 1.35, 1.1, 0.3, more({ tag: 'thumb' }));
    if (s > 0 && !Q.tucked) {
      // THE CHISEL, held fast in his fist: its iron butt out of the thumb's end of it, its bar out of the other, tapering to its point
      const CL = Q.chiselLong ?? CHISEL;
      const tip = add(fist, mul(tool, CL));
      sc.cone(iron, 'chisel', W(add(fist, mul(tool, -BUTT - 3))), W(add(fist, mul(tool, -4.2))), 2.5, 2.3, 0.3, more({ tag: 'butt' }));
      sc.cone(iron, 'chisel', W(add(fist, mul(tool, -4.2))), W(add(fist, mul(tool, CL - 6))), 2.0, 1.7, 0.4, more());
      sc.cone(ironGlow, 'chisel', W(add(fist, mul(tool, CL - 6.5))), W(tip), 1.8, 0.35, 0.3, more());
      // (a fistful of wedges, plug and feathers, bristling from it)
      for (let k = 0; k < Q.wedges; k++) {
        const a = (k - (Q.wedges - 1) / 2) * 0.55;
        const way = norm(add(add(mul(ax, Math.cos(a)), mul(qz, Math.sin(a))), mul(tool, -0.3)));
        // (as big as the ones he throws are seen: art/foreman_sculpt WEDGE_K)
        const w0 = add(fist, mul(way, 5));
        sc.cone(iron, 'wedges', W(w0), W(add(w0, mul(way, 15))), 3.2, 1.0, 0.2, more());
        for (const f of [1, -1]) sc.cone(iron, 'wedges', W(add(w0, mul(qz, f * 2.6))), W(add(add(w0, mul(way, 12.5)), mul(qz, f * 1.6))), 1.4, 1.0, 0.2, more());
        sc.ell(ironGlow, 'wedges', W(add(w0, mul(way, -0.4))), X(2.9, 2.9, 2.9), 0.2, more());
      }
    }
  }
  // HIS NECK and HEAD: square-jawed; a short beard cut in straight grooves; a flat mason's cap; a calm, blank face
  sc.cone(stone, 'body', TP(0.5, 0, 92 + b), HP(1.5, 0, 101), 6.6, 5.6, 2.2, more({ tag: 'neck' }));
  sc.box(stone, 'head', HP(2.5, 0, 107), HX(6.4, 6.2, 6.8), 3.2, 2.0, more({ tag: 'head' }));
  // (his jaw: a square block, wider than his brow)
  sc.box(stone, 'head', HP(3.8, 0, 102.2), HX(5.6, 6.6, 3.2), 2.0, 1.8, more({ tag: 'head' }));
  // (his brow ridge; his nose, a short wedge)
  sc.box(stone, 'head', HP(7.8, 0, 109.6), HX(1.2, 5.4, 1.0), 0.8, 1.0, more({ tag: 'head' }));
  sc.box(stone, 'head', HP(9.2, 0, 106.4), HX(1.6, 1.2, 2.2), 0.6, 0.8, more({ tag: 'head' }));
  sc.box(beard, 'beard', HP(7, 0, 100.6), HX(2.6, 5.6, 3.4), 1.6, 1.2, more());
  for (const s of [1, -1]) {
    sc.ell(eye, 'eye', HP(9.0, s * 2.9, 107.2), HX(1.1, 1.4, 1.1), 0.1, more());
    if (Q.eyes > 0.3 && half === 0) sc.mark(HP(9.6, s * 2.9, 107.2), Q.eyes > 0.7 ? (heat > 0.5 ? EYE[4] : EYE[3]) : EYE[2], 1, 1, 0, 0, 2.5);
    // (his ears: plain blocks)
    sc.box(stone, 'head', HP(1.5, s * 6.4, 106), HX(1.6, 0.9, 2.4), 0.6, 0.8, more({ tag: 'head' }));
  }
  // (the cap: flat, carved on, its brim over his brow)
  sc.box(stone, 'cap', HP(1.6, 0, 113.6), HX(7.6, 7.2, 2.2), 1.8, 1.0, more({ tag: 'cap' }));
  sc.box(stone, 'cap', HP(7.5, 0, 112.4), HX(3, 6.8, 0.9), 0.6, 0.6, more({ tag: 'cap' }));
  // HIS COLLAR: heavy iron round the root of his neck
  for (let i = 0; i < 14; i++) {
    const a0 = (i / 14) * Math.PI * 2;
    const a1 = ((i + 1) / 14) * Math.PI * 2;
    const at = (a: number): V3 => [Math.cos(a) * 9.6 - 0.5, Math.sin(a) * 10.8, 94.5 + b - Math.cos(a) * 1.4];
    sc.cone(iron, 'collar', W(T(at(a0))), W(T(at(a1))), 2.4, 2.4, 0.6, more());
  }
  // THE TALLY STONES: a cord from his collar's sides, low across his chest, seven little cut stones on it, swinging as he goes
  if (Q.tally) {
    const sw = Q.swing;
    const pts: V3[] = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      const a = (k - 0.5) * Math.PI * 0.95;
      const sag = Math.cos(a);
      const lag = Math.sin(Math.PI * k);
      pts.push([Math.cos(a) * 10.5 + 1.2 + sag * 1.6 + sw[0] * lag * 0.6, Math.sin(a) * 15.5 + sw[1] * lag * 0.6, 94 + b - sag * 5 + Math.max(0, sw[2]) * lag * 0.5]);
    }
    for (let i = 1; i < pts.length; i++) sc.cone(cord, 'cord', W(T(pts[i - 1])), W(T(pts[i])), 0.55, 0.55, 0.2, more());
    for (const i of [1, 2, 3, 5, 6, 7]) {
      const c = pts[i];
      const dn = add(c, [sw[0] * 0.3 + 0.6, sw[1] * 0.3, -2.2]);
      sc.box(tally, 'tally', W(T(dn)), TX(1.2, 1.2, 1.7), 0.4, 0.2, more());
    }
  }
  // HIS APRON: carved in his stone from his belly to his knees, a pocket on it bristling with the iron heads of wedges
  const sw = Q.swing;
  const thighF = Math.max(0, (Q.footL[0] + Q.footR[0]) * 0.1);
  sc.box(apron, 'apron', MP(10.2, 0, 66.5), MX(1.4, 11, 6), 1.0, 0.6, more({ tag: 'bib' }));
  {
    // (it hangs from his hips, turned as they turn)
    const top: V3 = segs.hips([10, 0, 60]);
    const hl0 = sub(segs.hips([0, 1, 0]), segs.hips([0, 0, 0]));
    const hl = norm([hl0[0], hl0[1], 0], [0, 1, 0]);
    const hf: V3 = [hl[1], -hl[0], 0];
    const A = (v: V3): V3 => add(add(mul(hf, v[0]), mul(hl, v[1])), [0, 0, v[2]]);
    const hang = norm(A([Math.tanh(sw[0] * 0.18) * 0.75 - 0.15 + thighF * 0.04, Math.tanh(sw[1] * 0.18) * 0.7, -1]));
    const fwdA = norm(cross(hl, hang));
    const c = add(top, mul(hang, 12));
    sc.box(apron, 'apron', W(c), [mul(W(fwdA), 1.4), mul(W(hl), 13), mul(W(hang), 12.5)], 1.0, 0.6, more({ tag: 'skirt' }));
    // (its hem chipped)
    for (const k of [-10, -4, 3, 9]) sc.ell(apron, 'apron', W(add(add(c, mul(hang, 12.5)), mul(hl, k))), X(2.6, 1.6, 1.6), 0.4, more({ carve: true }));
    // (HIS CHISEL TUCKED IN ITS BAND, point down, its iron butt standing up out of it before his belly: roughing out's last blow)
    if (Q.tucked) {
      const { butt: b0, way } = tuckOf(Q);
      const b1 = add(b0, mul(way, BUTT + 3 - 4.2));
      const p1 = add(b0, mul(way, BUTT + 3 + CHISEL - 8));
      sc.cone(iron, 'chisel', W(b0), W(b1), 2.5, 2.3, 0.3, more({ tag: 'butt' }));
      sc.cone(iron, 'chisel', W(b1), W(p1), 2.0, 1.6, 0.4, more());
      sc.box(apron, 'apron', W(add(top, A([2.4, -3.1, 1.2]))), [mul(W(hf), 1.0), mul(W(hl), 3.2), mul(W([0, 0, 1]), 1.3)], 0.5, 0.3, more({ tag: 'bib' }));
    }
    // (the pocket, and the wedges' heads out of it)
    const pk = add(add(c, mul(hang, -2)), add(mul(fwdA, 1.8), mul(hl, 5.5)));
    sc.box(apron, 'pocket', W(pk), [mul(W(fwdA), 1.1), mul(W(hl), 4.6), mul(W(hang), 4.2)], 0.6, 0.3, more());
    if (Q.wedges === 0) {
      for (const k of [-2.6, 0, 2.6]) {
        const w0 = add(add(pk, mul(hang, -4.2)), A([0.6, k, 0]));
        sc.cone(iron, 'wedgeHeads', W(w0), W(add(w0, A([0.4, k * 0.12, 3.2]))), 1.1, 0.8, 0.2, more());
        sc.ell(ironGlow, 'wedgeHeads', W(add(w0, A([0.6, k * 0.15, 3.4]))), X(0.9, 0.9, 0.9), 0.1, more());
      }
    }
  }
}

/** THE GREAT MALLET (art/floor6.ts masonsMallet, at his size): in his right fist, or let go and lying (`Q.dropped`). */
function mallet(sc: Sculpt, Q: FmPose, yaw: number): void {
  const { P } = frameOf(yaw + (Q.turn ?? 0));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const wood = sc.mat({
    ramp: OAK,
    paint: (h) => {
      if (h.prim.k !== 'box') return null;
      const [x, y, z] = onBall(h.prim, h.p);
      // (its faces battered; its grain along it)
      if (h.prim.tag === 'face' && Math.abs(x) > 0.9) return hash(Math.floor(h.x / 2), Math.floor(h.y / 2), 31) < 0.4 ? shadeOf(OAK, h.tone - 1) : null;
      if (Math.floor((y * 3 + z * 2 + 9) * 2) % 3 === 0) return shadeOf(OAK, h.tone - 1);
      return null;
    },
  });
  const haft = sc.mat({
    ramp: HAFT_WOOD,
    paint: (h) => {
      if (h.prim.k !== 'cone') return null;
      const { t } = onCone(h.prim as Cone, h.p, [0, 0, 1]);
      // (worn dark where his hands held it)
      return t < 0.3 ? shadeOf(HAFT_WOOD, h.tone - 1) : null;
    },
  });
  const iron = sc.mat({ ramp: IRON });
  let end: V3;
  let dir: V3;
  let face: V3;
  if (Q.dropped) {
    dir = norm(Q.dropped.haft);
    face = Q.dropped.face;
    end = sub(Q.dropped.head, mul(dir, HAFT));
  } else {
    dir = norm(Q.mallet);
    const g = add(inReach(Q, -1, Q.handR), Q.hip);
    end = sub(g, mul(dir, Q.grip));
    face = Q.face;
  }
  const head = add(end, mul(dir, HAFT));
  // (nothing of it under the floor: its head driven into it at the end of a sweep is cut off there)
  const fl = { cuts: [{ n: [0, 0, -1] as V3, o: 0 }] };
  // (the head's line: its face's way, square to the haft)
  const ax = norm(sub(face, mul(dir, dot3(face, dir))), norm(cross(dir, [0, 0, 1])));
  sc.cone(haft, 'haft', W(add(end, mul(dir, -1))), W(add(head, mul(dir, 3))), 1.9, 2.3, 0.4, fl);
  sc.ell(haft, 'haft', W(add(end, mul(dir, -1.2))), [W([2.3, 0, 0]), W([0, 2.3, 0]), W([0, 0, 2.3])], 0.4, fl);
  // (its head: an oak block, its faces belled out a little, bound in iron at both ends, as the piece that lies is drawn)
  const up = norm(cross(ax, dir));
  const blk = (_c: V3, h: number, r: number): readonly [V3, V3, V3] => [W(mul(ax, h)), W(mul(up, r)), W(mul(dir, r))];
  sc.box(wood, 'mallet', W(head), blk(head, HEAD_HALF - 1.2, HEAD_R - 1.2), 2.4, 0.6, { tag: 'head', ...fl });
  for (const s of [1, -1]) {
    sc.box(wood, 'mallet', W(add(head, mul(ax, s * (HEAD_HALF - 2.4)))), blk(head, 2.4, HEAD_R - 0.4), 2.2, 0.8, { tag: 'face', ...fl });
    sc.box(iron, 'bands', W(add(head, mul(ax, s * (HEAD_HALF - 3.4)))), blk(head, 1.1, HEAD_R + 0.3), 1.6, 0.1, fl);
  }
  // (a wedge through the head's top where the haft comes through)
  sc.box(iron, 'bands', W(add(head, mul(dir, HEAD_R - 2.6))), [W(mul(ax, 1.6)), W(mul(norm(cross(ax, dir)), 1.2)), W(mul(dir, 2.4))], 0.3, 0.2, fl);
}

// =================================================================================================
// WHAT HE CUTS OUT OF THE FLOOR: THE SLAB, THE BLOCK, THE WEDGES (laid by the game where his moves lay them; foreman_marks.gd)

/** The floor's stone, cut: its top as the floor's (art/floor6.ts FLAG), its cut faces fresh and pale (FRESH). */
const FLOOR_TOP: Ramp = ['#5f5868', '#8a8290', '#9c94a1', '#aea6b1', '#c4bcc4'];
const CUT_FACE: Ramp = ['#746a7e', '#94899a', '#b7ab9e', '#d6cbbb', '#e8dfd1'];
/** The slab: 2.2 tiles across, 3.6 long, half a tile thick (his own lengths). */
export const SLAB = { wide: 2.2 * TILE3, long: 3.6 * TILE3, thick: 0.5 * TILE3 } as const;
/** The block: 3 tiles a side, half a tile proud once it has fallen back. */
export const BLOCK = { side: 3.0 * TILE3, proud: 0.5 * TILE3 } as const;
/** The canvas of the floor's pieces: big enough for the slab stood up at its tallest. */
export const PIECE_CANVAS = { w: 520, h: 420, ax: 260, ay: 250 } as const;

function floorStone(sc: Sculpt, seed: number): { top: number; side: number } {
  const top = sc.mat({
    ramp: FLOOR_TOP,
    paint: (h) => {
      const n = hash(Math.floor(h.x / 3), Math.floor(h.y / 3), seed);
      return n < 0.12 ? shadeOf(FLOOR_TOP, h.tone - 1) : n > 0.94 ? shadeOf(FLOOR_TOP, h.tone + 1) : null;
    },
  });
  const side = sc.mat({
    ramp: CUT_FACE,
    paint: (h) => {
      // (fresh cut: the drill holes' half-rounds down its faces, a scatter of tool marks)
      const n = hash(Math.floor(h.x / 2), Math.floor(h.y / 2), seed + 1);
      return n < 0.1 ? shadeOf(CUT_FACE, h.tone - 1) : null;
    },
  });
  return { top, side };
}

/**
 * THE SLAB, prised up and turned over. Its far edge on the floor point under it (`f` 0), its body back toward him (`f` from
 * -long to 0) as it lies in its bed, turned `deg` up about that edge (0 in its bed; 35 at the top of his heave; 180 face-down beyond);
 * `shake` its shudder; `cracked` 0 to 1 how far it has cracked apart and crumbled into the floor at the last.
 */
export function sculptSlab(view: PaintView, deg: number, shake = 0, cracked = 0, yaw = 45): Drawn {
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const { top, side } = floorStone(sc, 51);
  const S = SLAB;
  const a = deg * D;
  // (turned about its far edge, a little off the floor as it lands: its middle thickness the hinge, lifted onto the floor as it lands)
  const lift = deg > 90 ? Math.min(1, (deg - 90) / 90) * S.thick : 0;
  const turn = (q: V3): V3 => {
    const f = q[0];
    const u = q[2] + S.thick / 2;
    return [f * Math.cos(a) + u * Math.sin(a), q[1], -f * Math.sin(a) + u * Math.cos(a) - S.thick / 2 + lift];
  };
  const pieces = cracked > 0 ? 6 : 1;
  for (let k = 0; k < pieces; k++) {
    // (cracked: six pieces, each sinking and tipping into the floor)
    const f0 = -S.long + (k * S.long) / pieces;
    const f1 = -S.long + ((k + 1) * S.long) / pieces;
    const gap = cracked > 0 ? 1.5 : 0;
    const c: V3 = [(f0 + f1) / 2 + shake * (hash(k, 1, 3) - 0.5), 0, -S.thick / 2];
    const sink = cracked * (8 + hash(k, 2, 5) * 16);
    const tip = (cracked * (hash(k, 3, 7) - 0.5) * 30) * D;
    const ax0: V3 = [(f1 - f0) / 2 - gap, 0, 0];
    const ax1: V3 = [0, S.wide / 2 - (cracked > 0 ? hash(k, 4, 9) * 6 : 0), 0];
    const ax2: V3 = [0, 0, S.thick / 2];
    const tl = (v: V3): V3 => [v[0] * Math.cos(tip) + v[2] * Math.sin(tip), v[1], -v[0] * Math.sin(tip) + v[2] * Math.cos(tip)];
    const cc = add(turn(c), [0, 0, -sink]);
    const A = (v: V3): V3 => {
      const r = sub(turn(tl(v)), turn([0, 0, 0]));
      return add(add(mul(F, r[0]), mul(L, r[1])), [0, 0, r[2]]);
    };
    const W = P(cc[0], cc[1], cc[2]);
    // (the stone: its top the floor's, its cut sides pale; under the floor's level nothing is seen)
    sc.box(side, 'slab', W, [A(ax0), A(ax1), A(ax2)], 1.2, 0.2, { cuts: [{ n: [0, 0, -1], o: 0 }] });
    const skin = (deg < 90 ? 1 : -1) * 0.6;
    sc.box(top, 'slab', add(W, A([0, 0, (S.thick / 2) * Math.sign(skin) * 0.97])), [A(mul(ax0, 0.985)), A(mul(ax1, 0.985)), A([0, 0, 0.7])], 0.6, 0.0, { cuts: [{ n: [0, 0, -1], o: 0 }] });
  }
  return draw(sc, view, PIECE_CANVAS.ax, PIECE_CANVAS.ay, PIECE_CANVAS, undefined, null);
}

/** THE BLOCK the square cuts round the hero: its middle on the floor point, `up` how far its top stands over the floor (less than 0: sunk). */
export function sculptBlock(view: PaintView, up: number, tilt = 0, yaw = 45): Drawn {
  const sc = new Sculpt();
  const { F, L, P } = frameOf(yaw);
  const { top, side } = floorStone(sc, 61);
  const s = BLOCK.side / 2;
  const deep = 24;
  const c: V3 = [0, 0, up - deep / 2];
  const tl = tilt * D;
  const A = (v: V3): V3 => {
    const r: V3 = [v[0] * Math.cos(tl) + v[2] * Math.sin(tl), v[1], -v[0] * Math.sin(tl) + v[2] * Math.cos(tl)];
    return add(add(mul(F, r[0]), mul(L, r[1])), [0, 0, r[2]]);
  };
  sc.box(side, 'block', P(c[0], c[1], c[2]), [A([s, 0, 0]), A([0, s, 0]), A([0, 0, deep / 2])], 1.4, 0.2, { cuts: [{ n: [0, 0, -1], o: 0 }] });
  sc.box(top, 'block', add(P(c[0], c[1], c[2]), A([0, 0, deep / 2 - 0.3])), [A([s * 0.99, 0, 0]), A([0, s * 0.99, 0]), A([0, 0, 0.7])], 0.6, 0.0, { cuts: [{ n: [0, 0, -1], o: 0 }] });
  return draw(sc, view, PIECE_CANVAS.ax, PIECE_CANVAS.ay, PIECE_CANVAS, undefined, null);
}

/** How much bigger than life the wedges are drawn, and their own canvas. */
export const WEDGE_K = 1.9;
export const WEDGE_CANVAS = { w: 120, h: 110, ax: 60, ay: 70 } as const;

/** A WEDGE, plug and feathers: a tapered iron wedge between two half-round feathers, its head glowing (`glow` 0 to 1); turned `roll` end over end (in flight), or stuck in the floor (`stuck`). */
export function sculptWedge(view: PaintView, roll: number, glow: number, stuck: boolean, yaw = 45): Drawn {
  const sc = new Sculpt();
  const { P } = frameOf(yaw);
  const ironM = sc.mat({ ramp: IRON });
  const hot = sc.mat({ ramp: IRON, paint: (h) => (glow > 0.05 ? EYE[Math.max(1, Math.min(4, Math.round(1 + glow * 2.6 + (h.tone >= 3 ? 0.6 : 0))))] : null) });
  const a = roll * D;
  const R = (v: V3): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
  // (big enough to be read on the phone, the eight of them round the square: WEDGE_K his own lengths to each of the wedge's)
  const K = WEDGE_K;
  const base: V3 = stuck ? [0, 0, -3 * K] : [0, 0, 6 * K];
  const p = (v: V3): V3 => {
    const r = add(R(mul(v, K)), base);
    return P(r[0], r[1], r[2]);
  };
  sc.cone(ironM, 'wedge', p([0, 0, -6]), p([0, 0, 6]), 0.6 * K, 1.9 * K, 0.3, stuck ? { cuts: [{ n: [0, 0, -1], o: 0 }] } : {});
  for (const s of [1, -1]) sc.cone(ironM, 'feather', p([0, s * 2.1, -5]), p([0, s * 2.1, 4.5]), 0.9 * K, 1.2 * K, 0.2, stuck ? { cuts: [{ n: [0, 0, -1], o: 0 }] } : {});
  sc.ell(hot, 'head', p([0, 0, 6.6]), [P(2.2 * K, 0, 0), P(0, 2.2 * K, 0), P(0, 0, 1.2 * K)], 0.3);
  return draw(sc, view, WEDGE_CANVAS.ax, WEDGE_CANVAS.ay, WEDGE_CANVAS, undefined, null);
}

/** (for the floor's pieces: a pixel of the floor's stone, for the rubble the slab cracks into) */
export const FLOOR_RUBBLE = FLOOR_TOP;
export const CUT_RUBBLE = CUT_FACE;
export { FLAME, lerp };
