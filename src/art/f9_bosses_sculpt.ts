// FLOOR 9'S TWO SIDE BOSSES, SCULPTED (docs/mockups/f9_side_bosses/README.md has every word of his). Their pictures in the game are
// made from these (art/f9_bosses_art.ts, behind game/f9_lairs.ts F9_LAIRS, off). Shown them first as the old figures made bigger and touched up, his word, 13 Nov 2026: “No draw them correctly”.
// So each is drawn new, sculpted as the game's newest figures are (dev/sculpt.ts: solids melted into each other, each pixel's ray,
// lit and inked as the style asks), on no other figure's bones.
//
// THE TROLL CHIEFTAIN (his pick, “Huge, crowned in bones (Recommended)”: half again the prison trolls' size, war paint, a crown of
// antlers and skulls, a tree-trunk club bound with iron). A troll of the prison's kind grown old and huge: a great hunched barrel of a
// body, a belly hanging over his belt, boulder shoulders and long arms down past his knees, forearms thicker than his upper arms, fists
// like anvils; a small head thrust forward and low between his shoulders, a heavy brow, an underbite with two tusks, little ears; short
// thick legs, wide flat feet. His slate-blue hide, darker down his back and in mottled patches; white war paint streaked down from his
// eyes and in a jagged band across his chest, a red handprint over his heart. A HIDE KILT, ragged at its hem, on a wide leather belt with
// an iron boss; a NECKLACE of teeth and finger bones. HIS CROWN: a circlet of bone round his head, two great antlers branching up and out
// of it, three skulls set along its front. HIS CLUB: a TREE'S TRUNK, bark ridged along it, two branch stumps near its head, bound with
// two bands of iron, held by its narrow end in his right fist and trailing on the floor behind him (his trolls carry theirs so). His eyes
// the enemy's pink burning to gold. Nothing cyan.
//
// THE MIST WOLF (his pick, “Giant mist wolf (Recommended)”: twice the size of the floor's fog wolves, pale and see-through, trailing mist,
// pink eyes): a great wolf of pale mist, standing a head over the knight at the shoulder: a deep chest under a heavy ruff, a lean waist,
// long legs, a long head low and forward, its ears laid back, its jaws a little open, white fangs; its mist streaked along it like fur,
// thinning to nothing at its legs, its belly and the end of its tail, and streaming off it; its eyes the enemy's pink burning to gold.

import type { Ramp } from './kit';
import { INK } from './kit';
import { ENEMY_RIM } from './mkit';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { Sculpt, draw, onCone } from '../dev/sculpt';
import type { Cone, Drawn, Ell, Hit, Mat } from '../dev/sculpt';

const D = Math.PI / 180;
/** A tone of a ramp, held to its five. */
const shadeOf = (r: Ramp, k: number): string => r[Math.max(0, Math.min(4, k))];
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Their canvases: room for the chieftain's antlers and his club behind him; for the wolf's length and its mist. */
/** (CUT PICTURES, 23 Dec 2026: `CHIEF9_ROOM` dots more over the chieftain, by eights: his club's top was cut flat as he raised it for
 *  his slam; and 64 more under him: its end was sawn off wherever he held it low before him. His grain is measured from the canvas
 *  as it was, so that everything of him in it is to the dot as it was.) */
export const CHIEF9_ROOM = 80;
export const CHIEF9_CANVAS = { w: 420, h: 500 + CHIEF9_ROOM + 64, ax: 210, ay: 420 + CHIEF9_ROOM } as const;
export const WOLF9_CANVAS = { w: 560, h: 420, ax: 280, ay: 340 } as const;

// THE TROLL'S COLOURS
const HIDE: Ramp = ['#1a2238', '#2c3a5e', '#465a8a', '#6a82b2', '#94acd6'];
const KILT: Ramp = ['#24140c', '#422818', '#664028', '#8a5c3a', '#ae7e56'];
const FUR9: Ramp = ['#22201e', '#3c3834', '#5e5852', '#867e74', '#aaa194'];
const LEATHER: Ramp = ['#1e120c', '#3a2416', '#5a3a22', '#7c5432', '#9c7046'];
const BONE9: Ramp = ['#4a4038', '#7a6c5c', '#b0a28a', '#d8ccb2', '#f2eadc'];
const BARK: Ramp = ['#1a120c', '#33241a', '#523a26', '#745236', '#946c46'];
const IRON9: Ramp = ['#14141c', '#2a2a36', '#46465a', '#6e6e86', '#a2a2b8'];
const PAINT_WHITE = '#e8e2d0';
const PAINT_RED = '#a42c26';
/** What he turns to as he dies (his death: TURNED TO STONE, as trolls are). */
const STONE: Ramp = ['#1c1c20', '#36363a', '#56544f', '#7a766e', '#9e988c'];
const EYE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];

/** Every solid of a sculpted figure made `k` times as big, about the floor point under it (its painters must measure by `/ k`). */
function grow(sc: Sculpt, k: number): void {
  const m = (v: V3): V3 => mul(v, k);
  for (const pr of sc.prims as unknown as Record<string, unknown>[]) {
    for (const key of ['a', 'b', 'c'] as const) if (Array.isArray(pr[key]) && typeof (pr[key] as unknown[])[0] === 'number') pr[key] = m(pr[key] as unknown as V3);
    if (pr.axes) pr.axes = (pr.axes as V3[]).map(m);
    for (const key of ['ra', 'rb', 'blend', 'round', 'thick'] as const) if (typeof pr[key] === 'number') pr[key] = (pr[key] as number) * k;
    if (pr.cuts) pr.cuts = (pr.cuts as { n: V3; o: number }[]).map((q) => ({ n: q.n, o: q.o * k }));
  }
}

/** The troll chieftain's size: half again his prison trolls' (his pick, “Huge, crowned in bones”). */
// (in the game, grown again: they fill the screen. His word, 14 Nov 2026, of them in play at 1.16 and 0.82: “That is some of the most
// uninspired shit I’ve seen so far.  I know you can do so much better than whatever this is”)
export const CK = 1.5;

/** A frame for the figure: forward, to its left, up, built facing the eye's lower right turned by `yaw` degrees. */
function frame(yaw: number): { F: V3; L: V3; U: V3; P: (f: number, l: number, u: number) => V3; X: (rf: number, rl: number, ru: number) => readonly [V3, V3, V3] } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const U: V3 = [0, 0, 1];
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), mul(U, u));
  const X = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => [mul(F, rf), mul(L, rl), mul(U, ru)];
  return { F, L, U, P, X };
}

/**
 * HOW THE TROLL CHIEFTAIN STANDS (dev/f9_bosses_moves.ts sets it a moment at a time for his moves). Lengths as his figure's own,
 * before he is grown (CK): `f` forward, `l` to his left, `u` up, from the floor under him.
 */
export interface ChiefPose {
  /** His chest's rise, 0 to 1. */
  breath: number;
  /** Where his pelvis has gone from where it stands (a crouch is down, a charge forward). */
  hip: V3;
  /** His body pitched forward from the hips, degrees (back, less than 0). */
  lean: number;
  /** His body turned to his left from the hips, degrees. */
  twist: number;
  /** His head thrown back, degrees. */
  headUp: number;
  /** His jaw open, 0 to 1. */
  jaw: number;
  /** His right fist (round the club's handle), and his left: where each is, as he stands (they go with his pelvis, `hip`). */
  fistR: V3;
  fistL: V3;
  /** Which way the club's head is from his fist: a point it points at, as he stands (it goes with `hip`; the club is as long as it is). */
  clubEnd: V3;
  /** His left fist on the handle too, under the right (both hands on it). */
  twoHand: boolean;
  /** Where his ankles are (`u` the foot off the floor). */
  footL: V3;
  footR: V3;
  /** How far what hangs off him (his kilt's strips, his necklace) has been left behind by his going (LOOSE THINGS FOLLOW). */
  swing: V3;
  /** (his kilt mended) How fast he whirls, -1 to 1 (a whole turn in 0.6 s, 1; to his left, more than 0): his kilt flung out by it. */
  fling?: number;
  /** (his death) How far he has TURNED TO STONE, 0 to 1: the stone creeping up him from the floor. */
  stone?: number;
  /** All of him turned about the floor point under him, degrees to his left (a whirl, his feet going round with him). */
  turn?: number;
  /** (his death) No edge of light round him: a dying thing has none (art/new_mobs3.ts mobSet). */
  rimless?: boolean;
  /** (his redraw, `ChiefLook.arm`) How much he carries his club as redrawn, 0 to 1 (not given, all of it). */
  carry?: number;
  /** (his redraw) His club arm already placed as redrawn (art/f9_bosses_moves.ts chiefRedrawn): his fist and club as they are. */
  armed?: boolean;
  /** (his redraw) Which way his right elbow bends, if not as his carry bends it (as he stands: forward, to his left, up). */
  elbowR?: V3;
}

/** HIM STANDING: his club over his right shoulder, his left arm hanging. */
export const CHIEF_STAND: ChiefPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 0,
  twist: 0,
  headUp: 0,
  jaw: 0,
  fistR: [20, -33, 82],
  fistL: [14, 34, 25],
  clubEnd: [-9, -60, 124],
  twoHand: false,
  footL: [1, 18, 5],
  footR: [1, -18, 5],
  swing: [0, 0, 0],
};

/** THE CLUB'S LENGTH, fist to head. */
export const CLUB_LONG = Math.hypot(CHIEF_STAND.clubEnd[0] - CHIEF_STAND.fistR[0], CHIEF_STAND.clubEnd[1] - CHIEF_STAND.fistR[1], CHIEF_STAND.clubEnd[2] - CHIEF_STAND.fistR[2]);

/** A joint between two ends `a` and `b` of limbs `la` and `lb` long, bent toward `hint`. */
function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
  const ab = sub(b, a);
  let d = Math.hypot(...ab);
  const dir = mul(ab, 1 / (d || 1));
  d = Math.min(d, la + lb - 0.5);
  const x = (la * la - lb * lb + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, la * la - x * x));
  const along = dot3(hint, dir);
  const perp = norm(sub(hint, mul(dir, along)));
  return add(add(a, mul(dir, x)), mul(perp, h));
}

/**
 * HIS REDRAW (the queue's redraw-the-troll-chieftain-arm-and-more-facings, 2 Dec 2026; behind Godot's warchief.gd CHIEFTAIN_REDRAW,
 * off). His words, 1 Dec 2026: “The chieftain in level 9 needs his arm placement adjusted, this club arm doesn't look right.  Also, he
 * needs more than 2 mirrored drawings.  Hes too big and his club switches hands.” Given (`look`), he is sculpted so; not given, to
 * the pixel as he has always been.
 *   `arm`: HIS CLUB ARM PLACED RIGHT, carried as `carry` (CHIEF_CARRIES; CHIEF_CARRY unless given), and HIS RIGHT HAND BUILT ON HIS
 *     FOREARM (chiefArmR): its knuckles carry on the line of his forearm, its back to the outside, the club through it, its head out by
 *     his thumb, as in every blow; so his wrist never folds back on itself, whichever way the club points. As he has stood, his fist was
 *     up at his shoulder and his elbow flung out and down to his belly, the arm folded tight into a lump, the club held out from his
 *     chest, up and away to his right, its handle through his chest. His words to the third try's pictures (2 Dec 2026): “It feels
 *     like you did the easiest possible job with the minimalist amount of effort.  Guaranteed if I pick trailing his wrist does a 180
 *     every time he attacks and it looks so stupid.” So the carry is made from his moves' grips (art/f9_bosses_moves.ts
 *     CHIEF_ARM_INTO, CHIEF_ARM_OUT): carried as each move's wind-up holds the club, so that his hand only travels and his arm swings.
 *   `k`: how big he is (CK, unless given; his pick, 2 Dec 2026: “Keep his size (Recommended)”).
 */
export interface ChiefLook {
  arm?: boolean;
  /** HIS BELT AND KILT MENDED (chiefKilt): given his redraw (`arm`), unless said not. */
  kilt?: boolean;
  k?: number;
  carry?: ChiefCarry;
  /** (his arrival, art/side_arrivals.ts) Things laid with him before he is grown: the bone he eats, what he pulls up. `W` puts a point of his own lengths on the sculpt; `bone`, his bone's stuff. */
  with?: (sc: Sculpt, W: (q: V3) => V3, mats: { bone: number; hide: number }) => void;
}
/** The ways he might carry his club, redrawn (one is his: CHIEF_CARRY; the others kept for the record of what was shown him). */
export type ChiefCarry = 'tucked' | 'trail' | 'shoulder' | 'low';
/**
 * EACH CARRY: his right fist and the club's far end (his own lengths, as CHIEF_STAND's), and which way his elbow bends (`elbow`, as
 * he stands: forward, to his left, up).
 *   `tucked`: the first try (2 Dec 2026): his fist before his chest at his shoulder's height, the club back over his shoulder. His
 *     words to its pictures: “It does read that it’s resting on his shoulder.  It looks weird.  All scrunched up.”
 *   `trail`: the second try: his arm hanging, the club trailing down behind him. Held so, the club's head is out by his little finger,
 *     where in every blow it is out by his thumb: going into a move his wrist would turn right over (his words, above).
 *   `shoulder`: shown beside it: the club on his shoulder, his arm reaching forward; the club's head up behind his head.
 *   `low`: HIS: held down at his side, his arm hanging long and open, his elbow back, his fist by his hip, the trunk slanting forward
 *     and out past his right foot, its head low over the ground before him; the club's head out by his thumb, the back of his hand to
 *     the outside, as he holds it in every blow. Every move begins from it with his hand only travelling: the bull rush's ram straight
 *     up from it, the slam's club across before him a swing in, the smash's club swung down and round behind him, the war cry's fist
 *     curled up to his chest; and every blow ends in it, the club before him on the ground, hauled back to his side.
 */
export const CHIEF_CARRIES: Readonly<Record<ChiefCarry, { fistR: V3; clubEnd: V3; elbow: V3 }>> = {
  tucked: { fistR: [20, -30, 79], clubEnd: [-24, -34, 116], elbow: [-0.8, -0.25, -1] },
  trail: { fistR: [9, -43, 33], clubEnd: [-30, -72, 9], elbow: [-1, -0.5, -0.35] },
  shoulder: { fistR: [30, -50, 54], clubEnd: [-18, -66, 96], elbow: [-0.3, -1, -0.4] },
  low: { fistR: [4, -44, 33], clubEnd: [43, -83, 15], elbow: [-1, -1, -0.2] },
};
/** HIS CARRY, redrawn. */
export const CHIEF_CARRY: ChiefCarry = 'low';
/** His fist and the club's far end as he carries it, redrawn (`arm`): his own lengths, as CHIEF_STAND's. */
export const CHIEF_CARRY2 = CHIEF_CARRIES[CHIEF_CARRY];
/** How much a pose is his carry, redrawn: its own `carry`, or all of it (his stand, his walk, struck). */
export function carryOf(p: ChiefPose): number {
  return Math.max(0, Math.min(1, p.carry ?? 1));
}
/** Which way the club points from his fist at a pose (a unit). */
export function clubDirOf(p: Pick<ChiefPose, 'fistR' | 'clubEnd'>): V3 {
  return norm(sub(p.clubEnd, p.fistR));
}
/**
 * A way `a` turned toward `b` by `k` (0 to 1) at an even pace round the great circle between them (never through its own fist, as
 * points slid from one to the other would be; so the club's length holds and it never flips end for end). `about`: the way round, if
 * the two are all but opposite.
 */
export function turnToward(a: V3, b: V3, k: number, about: V3 = [0, 0, 1]): V3 {
  const c = Math.max(-1, Math.min(1, dot3(a, b)));
  const th = Math.acos(c);
  if (th < 1e-6) return a;
  let ax = cross(a, b);
  if (Math.hypot(...ax) < 1e-6) ax = norm(cross(a, about));
  ax = norm(ax);
  const r = th * k;
  // (Rodrigues: a turned `r` about `ax`)
  return norm(add(add(mul(a, Math.cos(r)), mul(cross(ax, a), Math.sin(r))), mul(ax, dot3(ax, a) * (1 - Math.cos(r)))));
}
/** A pose with his club arm placed as redrawn (`as`), as far as it is his carry (a pose already placed so, `armed`, as it is). */
export function armRedrawn(p: ChiefPose, as: ChiefCarry = CHIEF_CARRY): ChiefPose {
  if (p.armed) return p;
  const w = carryOf(p);
  if (w <= 0) return p;
  const S = CHIEF_STAND;
  const C = CHIEF_CARRIES[as];
  // (the carry, moved as the pose moves his fist and club from his stand: his breath, his walk's bounce)
  const fistC: V3 = add(C.fistR, sub(p.fistR, S.fistR));
  const dirC = norm(sub(add(C.clubEnd, sub(p.clubEnd, S.clubEnd)), fistC));
  const fist: V3 = add(p.fistR, mul(sub(fistC, p.fistR), w));
  const dir = turnToward(clubDirOf(p), dirC, w);
  return { ...p, fistR: fist, clubEnd: add(fist, mul(dir, CLUB_LONG)) };
}
/** How his elbow bends at a pose, redrawn: as his carry bends it, as far as the pose is his carry; his own way otherwise. */
export function elbowHintOf(p: ChiefPose, as: ChiefCarry = CHIEF_CARRY): V3 {
  const t = carryOf(p);
  const e = CHIEF_CARRIES[as].elbow;
  return p.elbowR ?? [-0.3 + (e[0] + 0.3) * t, -0.8 + (e[1] + 0.8) * t, -1 + (e[2] + 1) * t];
}

/**
 * HIS RIGHT ARM AND HAND, REDRAWN (his own lengths, before he is grown: forward, to his left, up, from the floor under him, as his
 * sculpt places them): his shoulder (`top`), his elbow, his wrist and his fist; the club's way from his fist (`club`), and his hand
 * built on his forearm: its knuckles carrying on the line of his forearm (`knuckles`, square to the club), the back of his hand
 * (`back`), the club's head out by his thumb. Its one choice of a way round: where the club runs all but along his forearm, the
 * knuckles lean to the club's upper side (the way the game's own hand is built), so that it is never undecided.
 */
export interface ChiefArmR {
  top: V3;
  elbow: V3;
  wrist: V3;
  fist: V3;
  club: V3;
  knuckles: V3;
  back: V3;
}
export function chiefArmR(Q: ChiefPose, as: ChiefCarry = CHIEF_CARRY): ChiefArmR {
  const b = Q.breath * 1.2;
  const cl = Math.cos(Q.lean * D);
  const sl = Math.sin(Q.lean * D);
  const ct = Math.cos(Q.twist * D);
  const st = Math.sin(Q.twist * D);
  const rot = (q: V3): V3 => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    return [f1 * ct - q[1] * st, f1 * st + q[1] * ct, u1];
  };
  const PIV: V3 = [0, 0, 38];
  const top = add(add(rot(sub([1, -31, 78 + b], PIV)), PIV), Q.hip);
  const fist = add(Q.fistR, Q.hip);
  const wrist = add(fist, mul(norm(sub(top, fist)), 6));
  const elbow = bend(top, wrist, 24, 24, rot(elbowHintOf(Q, as)));
  const club = clubDirOf(Q);
  const fa = norm(sub(wrist, elbow));
  // (the forearm's line, square to the club; where the two all but run together, leant to the club's upper side)
  const on = sub(fa, mul(club, dot3(fa, club)));
  const up: V3 = Math.abs(club[2]) > 0.95 ? norm(cross(club, [1, 0, 0])) : [0, 0, 1];
  const upper = norm(sub(up, mul(club, dot3(up, club))));
  const m = Math.hypot(...on);
  const lean = Math.max(0, (0.35 - m) / 0.35);
  const knuckles = norm(add(mul(norm(on, upper), 1 - lean), mul(upper, lean)));
  return { top, elbow, wrist, fist, club, knuckles, back: cross(knuckles, club) };
}

/** HIS LEGS at a pose (his own lengths, before he is grown, his `hip` in them): each side's hip joint, knee and ankle, as sculpted. */
export function chiefLegs(Q: Pick<ChiefPose, 'hip' | 'footL' | 'footR'>): { s: number; hipJ: V3; knee: V3; ankle: V3 }[] {
  return [1, -1].map((s) => {
    const hipJ: V3 = add([-2, s * 15, 36], Q.hip);
    const ankle = s > 0 ? Q.footL : Q.footR;
    return { s, hipJ, knee: bend(hipJ, ankle, 19, 13.4, [1, s * 0.15, 0]), ankle };
  });
}

/**
 * WHAT HIS KILT MUST KEEP OUT OF (his own lengths, before he is grown): his hips and rump, his belly (pitched and turned with his
 * body), each thigh, shin and foot: solids as his sculpt lays them (`primDist` measures from them).
 */
export interface ChiefKiltSolids {
  hips: Ell;
  belly: Ell;
  thighs: Cone[];
  shins: Cone[];
  feet: Ell[];
}
export function chiefKiltSolids(Q: ChiefPose): ChiefKiltSolids {
  const b = Q.breath * 1.2;
  const cl = Math.cos(Q.lean * D);
  const sl = Math.sin(Q.lean * D);
  const ct = Math.cos(Q.twist * D);
  const st = Math.sin(Q.twist * D);
  const rot = (q: V3): V3 => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    return [f1 * ct - q[1] * st, f1 * st + q[1] * ct, u1];
  };
  const PIV: V3 = [0, 0, 38];
  const T = (q: V3): V3 => add(add(rot(sub(q, PIV)), PIV), Q.hip);
  const ell = (c: V3, axes: readonly [V3, V3, V3]): Ell => ({ k: 'ell', mat: 0, piece: '', blend: 0, c, axes });
  const cone = (a: V3, c: V3, ra: number, rb: number): Cone => ({ k: 'cone', mat: 0, piece: '', blend: 0, a, b: c, ra, rb });
  const legs = chiefLegs(Q);
  return {
    hips: ell(add([-2, 0, 40], Q.hip), [[16, 0, 0], [0, 22, 0], [0, 0, 13]]),
    belly: ell(T([8, 0, 48 + b * 0.5]), [mul(rot([1, 0, 0]), 17), mul(rot([0, 1, 0]), 21), mul(rot([0, 0, 1]), 15)]),
    thighs: legs.map((g) => cone(g.hipJ, g.knee, 12, 10)),
    shins: legs.map((g) => cone(g.knee, g.ankle, 10, 8.5)),
    feet: legs.map((g) => ell(add(g.ankle, [5, g.s * 0.5, -1.4]), [[12, 0, 0], [0, 8, 0], [0, 0, 4]])),
  };
}

/** HIS BELT: how high its middle is over his hips' floor point, how high and how thick it is (half), how far out of him it sits. */
export const KILT_BELT = { at: 36.5, high: 3.6, thick: 1.9, out: 0.8 } as const;
/** HIS KILT'S HIDE: how thick (half), how far each flap is kept clear of him (its own thickness and more), how far off the floor. */
export const KILT_THICK = 0.7;
export const KILT_CLEAR = 2.3;
export const KILT_FLOOR = 1.6;
/** How many flaps, how far down each row of a flap hangs, how much it lies in onto him where he is under it. */
const KILT_FLAPS = 14;
const KILT_ROWS = 5;
const KILT_COLS = 4;
const KILT_CLING = 0.8;

/** His belt and his kilt at a pose (his own lengths, before he is grown; `hip` in them). */
export interface ChiefKilt {
  /** The belt: each piece of it round him, where, along it (`t`), out from him (`n`), how long (half). */
  belt: { c: V3; t: V3; n: V3; len: number }[];
  boss: { c: V3; t: V3; n: V3 };
  /** The flaps: each a sheet of rows (from the belt down) of points across it (its left edge, its middle, its right edge); its hem. */
  flaps: { rows: V3[][]; hem: [V3, V3, V3][]; fur: boolean; piece: string }[];
}

// (fast distances for the kilt's own laying: an egg's as the sculpt measures it, a rod's as a tapering capsule)
function eggDist(e: Ell, q: V3): number {
  const v = sub(q, e.c);
  let k0 = 0;
  let k1 = 0;
  for (const a of e.axes) {
    const l2 = a[0] * a[0] + a[1] * a[1] + a[2] * a[2];
    const x = (v[0] * a[0] + v[1] * a[1] + v[2] * a[2]) / l2;
    k0 += x * x;
    k1 += (x * x) / l2;
  }
  k0 = Math.sqrt(k0);
  k1 = Math.sqrt(k1);
  return k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -10;
}
function rodDist(c: Cone, q: V3): number {
  const ab = sub(c.b, c.a);
  const l2 = dot3(ab, ab) || 1e-9;
  const t = Math.max(0, Math.min(1, dot3(sub(q, c.a), ab) / l2));
  const p = add(c.a, mul(ab, t));
  return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) - (c.ra + (c.rb - c.ra) * t);
}

/**
 * HIS BELT AND KILT, MENDED. The belt laid snug round what is under it (his hips, his belly, the tops of his thighs), all the way
 * round, its inside sunk into him so that no gap shows; the kilt fourteen flaps of hide and fur hung from under it, each a sheet three
 * points across, hanging down a row at a time: lying in onto his rump and his thighs where they are under it (KILT_CLING), riding
 * over a thigh that comes forward and parting round it, left behind by his going (`swing`), flung out as he whirls (`fling`); every
 * point kept KILT_CLEAR out of his hips, belly, thighs, shins and feet and KILT_FLOOR off the floor.
 */
export function chiefKilt(Q: ChiefPose): ChiefKilt {
  const S = chiefKiltSolids(Q);
  const h = Q.hip;
  const cx = -2 + h[0];
  const cy = h[1];
  const UP: V3 = [0, 0, 1];
  // (what the belt goes round: his hips, his belly, his thighs, and his shins where a deep crouch brings them up to it)
  const under = (q: V3): number => {
    let d = Math.min(eggDist(S.hips, q), eggDist(S.belly, q));
    for (const c of S.thighs) d = Math.min(d, rodDist(c, q));
    for (const c of S.shins) d = Math.min(d, rodDist(c, q));
    return d;
  };
  // (what the flaps keep out of)
  const body = (q: V3): number => {
    let d = Math.min(eggDist(S.hips, q), eggDist(S.belly, q));
    for (const c of S.thighs) d = Math.min(d, rodDist(c, q));
    for (const c of S.shins) d = Math.min(d, rodDist(c, q));
    for (const e of S.feet) d = Math.min(d, eggDist(e, q));
    return d;
  };
  const at = (th: number, r: number, z: number): V3 => [cx + Math.cos(th) * r, cy + Math.sin(th) * r, z];
  // (how far out along a level line from his middle, at a height, the first of him is met coming in: `clear` from it; none, -1)
  const reach = (f: (q: V3) => number, th: number, z: number, clear: number, from = 60): number => {
    let r = from;
    for (let k = 0; k < 80 && r > 0; k++) {
      const d = f(at(th, r, z)) - clear;
      if (d <= 0.05) return r;
      r -= Math.max(0.3, d * 0.9);
    }
    return -1;
  };
  // THE BELT: round him where he is widest over its height
  const B = KILT_BELT;
  const zb = B.at + h[2];
  const N = 48;
  const ringR: number[] = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * Math.PI * 2;
    let r = 0;
    for (const dz of [-B.high * 0.7, 0, B.high * 0.7]) r = Math.max(r, reach(under, th, zb + dz, 0.3));
    ringR.push(r + B.out);
  }
  const ringAt = (th: number): number => {
    const x = (((th / (Math.PI * 2)) * N) % N + N) % N;
    const i = Math.floor(x);
    const k = x - i;
    return ringR[i] * (1 - k) + ringR[(i + 1) % N] * k;
  };
  const ring = ringR.map((r, i) => at((i / N) * Math.PI * 2, r, zb));
  const belt = ring.map((c, i) => {
    const t = norm(sub(ring[(i + 1) % N], ring[(i + N - 1) % N]));
    return { c, t, n: norm(cross(t, UP)), len: (Math.hypot(...sub(ring[(i + 1) % N], c)) + 0.6) * 0.75 };
  });
  const boss = { c: add(at(0, ringAt(0), zb + 0.4), [B.thick + 0.4, 0, 0] as V3), t: belt[0].t, n: belt[0].n };
  // THE FLAPS: each a stiff sheet of hide hung a row at a time. Each row hangs straight down from the one above (left behind by his
  // going, flung out as he whirls); where he is close under it, it lies in onto him; where any of it would be in him or under the
  // floor (its points, the middles of its edges and of its faces), it swings out from him, the whole row together, till none is.
  const fl = Q.fling ?? 0;
  const a = Math.min(1, Math.abs(fl));
  const sw = Q.swing;
  const flaps: ChiefKilt['flaps'] = [];
  const clearOf = (q: V3): number => Math.min(body(q) - KILT_CLEAR, q[2] - KILT_FLOOR);
  const COLS = KILT_COLS;
  for (let j = 0; j < KILT_FLAPS; j++) {
    const th0 = ((j + 0.5) / KILT_FLAPS) * Math.PI * 2;
    const half = (Math.PI / KILT_FLAPS) * 1.12;
    const long = 11 + 4.5 * Math.abs(Math.cos(th0)) + hash(j, 1, 43) * 3;
    const seg = long / KILT_ROWS;
    const loose = 0.7 + hash(j, 3, 43) * 0.6;
    const out = j % 2 ? 0.5 : 0;
    const nOut: V3 = [Math.cos(th0), Math.sin(th0), 0];
    const tan: V3 = [-Math.sin(th0), Math.cos(th0), 0];
    // (which way it hangs: down; left behind by his going; flung out and trailing as he whirls)
    const base = norm(add(add(add(mul([0, 0, -1], 1 - a * 0.45), mul(nOut, a * 0.9)), mul(tan, -Math.sign(fl) * a * 0.4)), mul([sw[0] * loose, sw[1] * loose, 0], 1 / long)));
    const side = norm(sub(nOut, mul(base, dot3(nOut, base))));
    const ways = (phi: number): V3 => add(mul(base, Math.cos(phi)), mul(side, Math.sin(phi)));
    // (its top tucked up under the belt)
    const top: V3[] = [];
    for (let c = 0; c < COLS; c++) {
      const th = th0 + (c / (COLS - 1) * 2 - 1) * half;
      top.push(at(th, Math.max(ringAt(th) + 1.2 + out, reach(body, th, zb - 1.2, KILT_CLEAR + 0.4) + 0.2), zb - 1.2));
    }
    const rows: V3[][] = [top];
    // (a row hung from `from`, each point `lens[c]` down `way`: how clear of him it is, and whether it rests on him)
    const tryRow = (from: V3[], lens: number[], way: V3, mids: boolean, hemOf?: V3[]): { row: V3[]; clear: number; rests: boolean } => {
      const row = from.map((p, c) => add(p, mul(way, lens[c])));
      let clear = Infinity;
      let near = Infinity;
      const see = (q: V3): void => {
        const d = clearOf(q);
        clear = Math.min(clear, d);
        near = Math.min(near, body(q) - KILT_CLEAR);
      };
      for (let c = 0; c < row.length; c++) {
        see(row[c]);
        for (const k of [0.25, 0.5, 0.75]) see(add(from[c], mul(sub(row[c], from[c]), k)));
        if (hemOf) {
          see(mul(add(hemOf[c], row[c]), 0.5));
          see(mul(add(hemOf[c + 1], row[c]), 0.5));
          see(mul(add(add(hemOf[c], hemOf[c + 1]), row[c]), 1 / 3));
        }
        if (mids && c + 1 < row.length) {
          see(mul(add(row[c], row[c + 1]), 0.5));
          see(mul(add(from[c], row[c + 1]), 0.5));
          see(mul(add(add(from[c], from[c + 1]), row[c + 1]), 1 / 3));
          see(mul(add(add(from[c], row[c + 1]), row[c]), 1 / 3));
        }
      }
      return { row, clear, rests: near < 1.2 };
    };
    const hang = (from: V3[], lens: number[], mids: boolean, hemOf?: V3[]): V3[] => {
      let best: { row: V3[]; clear: number } | null = null;
      for (let deg = -40; deg <= 175; deg += 5) {
        const t = tryRow(from, lens, ways(deg * D), mids, hemOf);
        if (t.clear >= 0 && (deg >= 0 || t.rests)) return t.row;
        if (!best || t.clear > best.clear) best = t;
      }
      return (best as { row: V3[] }).row;
    };
    for (let r = 1; r <= KILT_ROWS; r++) {
      const lens = top.map((_, c) => (r === KILT_ROWS ? seg * (0.6 + hash(j, 9 + c, 43) * 0.8) : seg));
      rows.push(hang(rows[r - 1], lens, true));
    }
    // (its hem ragged: a point hanging under each pair of the last row's, longer or shorter)
    const last = rows[KILT_ROWS];
    const mid: V3[] = [];
    for (let c = 0; c + 1 < COLS; c++) mid.push(mul(add(last[c], last[c + 1]), 0.5));
    const tips = hang(mid, mid.map((_, c) => seg * (0.4 + hash(j, 6 + c, 43) * 0.6)), false, last);
    const hem: [V3, V3, V3][] = mid.map((_, c) => [last[c], last[c + 1], tips[c]]);
    flaps.push({ rows, hem, fur: j % 3 === 1, piece: `kilt${j % 2}` });
  }
  return { belt, boss, flaps };
}

/** THE TROLL CHIEFTAIN as he stands at `pose` (standing, unless given), seen `view`, turned `yaw`; on a canvas of `size` (his). */
export function sculptChief9(view: PaintView, pose: Partial<ChiefPose> = {}, yaw = -10, size: { w: number; h: number; ax: number; ay: number } = CHIEF9_CANVAS, look: ChiefLook = {}): Drawn {
  const Q0: ChiefPose = { ...CHIEF_STAND, ...pose };
  const Q: ChiefPose = look.arm ? armRedrawn(Q0, look.carry) : Q0;
  // (his club arm and hand, redrawn: his hand built on his forearm, his elbow bent as his carry bends it, as far as he carries it so)
  const armR = look.arm ? chiefArmR(Q, look.carry) : null;
  const sc = new Sculpt();
  const { F, L, U, P, X } = frame(yaw + (Q.turn ?? 0));
  const b = Q.breath * 1.2;
  // (his body's turn: pitched forward `lean` about his pelvis, turned `twist`, moved `hip`; his head thrown back about his neck)
  const PIV: V3 = [0, 0, 38];
  const NECK: V3 = [10, 0, 84];
  const cl = Math.cos(Q.lean * D);
  const sl = Math.sin(Q.lean * D);
  const ct = Math.cos(Q.twist * D);
  const st = Math.sin(Q.twist * D);
  const ch = Math.cos(-Q.headUp * D);
  const sh = Math.sin(-Q.headUp * D);
  const rot = (q: V3): V3 => {
    const f1 = q[0] * cl + q[2] * sl;
    const u1 = -q[0] * sl + q[2] * cl;
    return [f1 * ct - q[1] * st, f1 * st + q[1] * ct, u1];
  };
  const unrot = (q: V3): V3 => {
    const f1 = q[0] * ct + q[1] * st;
    const l1 = -q[0] * st + q[1] * ct;
    return [f1 * cl - q[2] * sl, l1, f1 * sl + q[2] * cl];
  };
  const headRot = (q: V3): V3 => [q[0] * ch + q[2] * sh, q[1], -q[0] * sh + q[2] * ch];
  const headUnrot = (q: V3): V3 => [q[0] * ch - q[2] * sh, q[1], q[0] * sh + q[2] * ch];
  const T = (q: V3): V3 => add(add(rot(sub(q, PIV)), PIV), Q.hip);
  const H = (q: V3): V3 => T(add(headRot(sub(q, NECK)), NECK));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const TP = (f: number, l: number, u: number): V3 => W(T([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(H([f, l, u]));
  const PP = (f: number, l: number, u: number): V3 => W(add([f, l, u], Q.hip));
  const axes = (r: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const [a, c, e] = [r([1, 0, 0]), r([0, 1, 0]), r([0, 0, 1])];
    return [mul(W(a), rf), mul(W(c), rl), mul(W(e), ru)];
  };
  const TX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(rot, rf, rl, ru);
  const HX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes((q) => rot(headRot(q)), rf, rl, ru);
  // (a point of him as painted, back where it is on him as he stands: his paint stays where it is on him as he moves)
  const loc = (p: V3): V3 => [dot3(p, F) / CK, dot3(p, L) / CK, p[2] / CK];
  const onBody = (p: V3): V3 => add(unrot(sub(sub(loc(p), Q.hip), PIV)), PIV);
  const onHead = (p: V3): V3 => add(headUnrot(sub(onBody(p), NECK)), NECK);
  // (HIS DEATH: the stone creeping up him from the floor, everything of him under its line grey stone, cracked; its edge ragged)
  const line = Q.stone ? -14 + Q.stone * 164 : -Infinity;
  const room = size.ay === CHIEF9_CANVAS.ay ? CHIEF9_ROOM : 0;
  const stoneOf = (h: Hit): string | null => {
    if (line === -Infinity) return null;
    const u = h.p[2] / CK + (hash(Math.floor(h.x / 3), Math.floor((h.y - room) / 3), 61) - 0.5) * 8;
    if (u > line) return null;
    if (u > line - 2.5) return shadeOf(STONE, h.tone + 1);
    const c = hash(Math.floor(h.x / 2), Math.floor((h.y - room) / 2), 63);
    return c < 0.08 ? shadeOf(STONE, h.tone - 2) : c > 0.9 ? shadeOf(STONE, h.tone + 1) : shadeOf(STONE, h.tone);
  };
  const mat = (m: Mat): number => sc.mat({ ...m, paint: (h) => stoneOf(h) ?? (m.paint ? m.paint(h) : null) });
  // (the hide's mottle by where it is on its own part, so it does not crawl as he moves)
  const anchor = (h: { p: V3; prim: { k: string } }): V3 => {
    const pr = h.prim as unknown as { c?: V3; a?: V3 };
    return sub(h.p, pr.c ?? pr.a ?? [0, 0, 0]);
  };
  // HIS HIDE: mottled; darker down his back; his war paint where it is on him
  const hide = mat({
    ramp: HIDE,
    paint: (h) => {
      const tag = h.prim.tag;
      const [f, l, u] = tag === 'face' ? onHead(h.p) : onBody(h.p);
      const m = anchor(h);
      const n = hash(Math.floor(m[0] / 5) + h.prim.piece.length * 3, Math.floor(m[1] / 5) + Math.floor(m[2] / 5) * 7, 3);
      // (war paint, on his front only: a jagged white band across his chest, a red handprint over his heart)
      if (f > 8 && tag === 'chest') {
        const zig = 64 + b + 2.2 * Math.abs(((l + 40) % 8) - 4) - 4;
        if (Math.abs(u - zig) < 1.3) return PAINT_WHITE;
        const hx = l - 9;
        const hy = u - 56 - b;
        if (hx > -4 && hx < 4 && hy > -4 && hy < 3) {
          const finger = hy > 0 && Math.abs(((hx + 4) % 2) - 1) < 0.5;
          if (hy <= 0 || finger) return PAINT_RED;
        }
      }
      if (tag === 'face') {
        // (a band of red across his eyes, like a mask; two white streaks down from under each eye)
        if (u > 87.6 + b && u < 91.6 + b && f > 28 && Math.abs(l) > 1.6) return PAINT_RED;
        if (f > 28 && u > 82 + b && u < 87.6 + b && (Math.abs(l - 4.4) < 0.8 || Math.abs(l + 4.4) < 0.8)) return PAINT_WHITE;
      }
      // (three white slashes of war paint down his back)
      if (tag !== 'face' && h.prim.piece === 'body' && f < -10 && u > 58 && u < 84) for (const k of [-9, 0, 9]) if (Math.abs(l - k - (u - 70) * 0.35) < 1.2) return PAINT_WHITE;
      const back = h.prim.piece === 'body' && f < -4 ? 1 : 0;
      if (n < 0.18) return shadeOf(HIDE, h.tone - 1 - back);
      return back ? shadeOf(HIDE, h.tone - 1) : null;
    },
  });
  const kilt = mat({
    ramp: KILT,
    paint: (h) => {
      // (its hide spotted; its fur ragged at the hem)
      const m = anchor(h);
      const n = hash(Math.floor(m[0] / 2.5), Math.floor(m[1] / 2.5) + Math.floor(m[2] / 2.5) * 13, 9);
      if (n < 0.16) return shadeOf(KILT, h.tone - 1);
      if (n > 0.92) return shadeOf(KILT, h.tone + 1);
      return null;
    },
  });
  const leather = mat({ ramp: LEATHER });
  const fur = mat({ ramp: FUR9, paint: (h) => {
    const m = anchor(h);
    return hash(Math.floor(m[0] / 1.5), Math.floor(m[2] / 1.2), 19) < 0.3 ? shadeOf(FUR9, h.tone - 1) : null;
  } });
  const bone = mat({
    ramp: BONE9,
    paint: (h) => {
      // (a skull's sockets and its nose, dark)
      if (h.prim.tag === 'skull') {
        const [f, l, u] = onHead(h.p);
        const c = onHead((h.prim as { c: V3 }).c);
        const dl = l - c[1];
        const du = u - c[2];
        if (f > c[0] + 0.8 && Math.abs(Math.abs(dl) - 1.1) < 0.6 && du > -0.2 && du < 1.0) return INK;
        if (f > c[0] + 0.8 && Math.abs(dl) < 0.4 && du < -0.5 && du > -1.2) return BONE9[0];
      }
      return null;
    },
  });
  const bark = mat({
    ramp: BARK,
    paint: (h) => {
      if (h.prim.k === 'cone' && h.prim.tag === 'handle') {
        // (its handle worn smooth and bound in a strip of leather, wound round it)
        const { t, around } = onCone(h.prim as Cone, h.p, U);
        return Math.floor((t * 8 + around / (Math.PI * 2)) * 2) % 2 === 0 ? shadeOf(LEATHER, h.tone) : shadeOf(BARK, h.tone + 1);
      }
      if (h.prim.k !== 'cone' || h.prim.tag !== 'trunk') return null;
      const { t, around } = onCone(h.prim as Cone, h.p, U);
      // (two bands of iron round it; its bark ridged along it)
      if (Math.abs(t - 0.6) < 0.045 || Math.abs(t - 0.9) < 0.045) return shadeOf(IRON9, h.tone + (Math.abs(t - 0.6) < 0.012 || Math.abs(t - 0.9) < 0.012 ? 1 : 0));
      if (Math.floor((around + 4) * 5) % 3 === 0) return shadeOf(BARK, h.tone - 1);
      return null;
    },
  });
  const iron = mat({ ramp: IRON9 });
  const eye = mat({ ramp: EYE, paint: (h) => (h.tone >= 2 ? EYE[4] : EYE[2]) });
  const maw = mat({ ramp: ['#14060e', '#220a16', '#3a1226', '#541c36', '#6e2846'] });

  // HIS LEGS: short and thick, his knees bent under his weight (toward where he faces), his feet wide and flat
  for (const { s, hipJ, knee, ankle } of chiefLegs(Q)) {
    const piece = s > 0 ? 'legL' : 'legR';
    sc.cone(hide, piece, W(hipJ), W(knee), 12, 10, 2.4);
    sc.cone(hide, piece, W(knee), W(ankle), 10, 8.5, 2.4);
    sc.ell(hide, piece, W(add(ankle, [5, s * 0.5, -1.4])), X(12, 8, 4), 1.6, { tag: 'foot' });
    // (his toes: three blunt lumps)
    for (const k of [-1, 0, 1]) sc.ell(hide, piece, W(add(ankle, [15, s * 0.5 + k * 3.6, -2.6])), X(3, 2, 2.2), 0.6);
  }
  // HIS HIPS AND BELLY: the belly hanging over his belt
  sc.ell(hide, 'body', PP(-2, 0, 40), X(16, 22, 13), 3.0);
  sc.ell(hide, 'body', TP(8, 0, 48 + b * 0.5), TX(17, 21, 15), 3.0, { tag: 'chest' });
  // HIS CHEST: a great barrel, hunched forward
  sc.ell(hide, 'body', TP(4, 0, 64 + b), TX(17, 27, 17), 3.4, { tag: 'chest' });
  sc.ell(hide, 'body', TP(-6, 0, 72 + b), TX(16, 25, 15), 3.4);
  // (his hump: the top of his back thrust up behind his head)
  sc.ell(hide, 'body', TP(-4, 0, 82 + b), TX(13, 18, 9), 3.0);
  // HIS SHOULDERS, boulders; his arms long, each to its fist (his elbows out and back)
  for (const s of [1, -1]) {
    const piece = s > 0 ? 'armL' : 'armR';
    const sh0: V3 = T([0, s * 29, 80 + b]);
    sc.ell(hide, piece, W(sh0), TX(13, 12, 12), 2.8);
    const top = s < 0 && armR ? armR.top : T([1, s * 31, 78 + b]);
    const fist = add(s > 0 ? Q.fistL : Q.fistR, Q.hip);
    // (the wrist a little back from the fist, along the forearm)
    const wrist = s < 0 && armR ? armR.wrist : add(fist, mul(norm(sub(top, fist)), 6));
    const elbow = s < 0 && armR ? armR.elbow : bend(top, wrist, 24, 24, rot([-0.3, s * 0.8, -1]));
    sc.cone(hide, piece, W(top), W(elbow), 10, 8.5, 2.6);
    sc.cone(hide, piece, W(elbow), W(wrist), 10.5, 8, 2.6);
    // (his forearm thicker than his upper arm: the swell of it)
    sc.ell(hide, piece, W(add(mul(elbow, 0.55), mul(wrist, 0.45))), X(10, 10, 11), 2.0);
    // (an iron cuff round his wrist)
    const fa = norm(sub(wrist, elbow));
    sc.cone(iron, s > 0 ? 'cuffL' : 'cuffR', W(sub(wrist, mul(fa, 4.5))), W(add(wrist, mul(fa, -0.5))), 8.6, 8.5, 0.4);
  }
  // HIS LEFT FIST, if not on the club: half shut, its knuckles a ridge across it, its thumb along its side
  if (!Q.twoHand) {
    const c = add(Q.fistL, Q.hip);
    sc.ell(hide, 'fistL', W(c), X(6.5, 6, 7.5), 2.0, { tag: 'fist' });
    for (let k = 0; k < 4; k++) sc.ell(hide, 'fistL', W(add(c, [5.5, 3.5 - k * 2.4, -4 - k * 0.3])), X(2.4, 1.6, 2.6), 1.0);
    sc.cone(hide, 'fistL', W(add(c, [3, -4, 2])), W(add(c, [6.5, -2.5, -3])), 2.4, 1.8, 1.0);
  }
  // HIS HEAD: thrust forward and low between his shoulders; a heavy brow, an underbite, two tusks, little ears; his jaw drops open
  const HF = 6;
  const jd = Q.jaw;
  sc.cone(hide, 'body', TP(6, 0, 82 + b), HP(15 + HF, 0, 85 + b), 12, 10, 3.0);
  sc.ell(hide, 'head', HP(19 + HF, 0, 88 + b), HX(10.5, 10.5, 10), 2.4, { tag: 'face' });
  sc.ell(hide, 'head', HP(26 + HF, 0, 93 + b), HX(3.4, 9.5, 2.6), 1.6, { tag: 'face' });
  sc.ell(hide, 'jaw', HP(26.5 + HF - jd * 1.5, 0, 81 + b - jd * 6), HX(7, 9.5, 5), 1.8, { tag: 'face' });
  if (jd > 0.05) sc.ell(maw, 'maw', HP(27 + HF, 0, 84.5 + b - jd * 3), HX(4.5, 7, 1 + jd * 4), 0.4);
  // (his nose: broad and flat)
  sc.ell(hide, 'head', HP(29 + HF, 0, 87 + b), HX(2.6, 3.2, 2.8), 1.0, { tag: 'face' });
  for (const s of [1, -1]) sc.cone(hide, 'ear', HP(16 + HF, s * 9.5, 90 + b), HP(13 + HF, s * 15.5, 93 + b), 2.8, 0.8, 1.0);
  for (const s of [1, -1]) sc.ell(eye, 'eye', HP(29.2 + HF, s * 4.4, 89.6 + b), HX(1.6, 2.1, 1.5), 0.2);
  for (const s of [1, -1]) sc.cone(bone, 'tusk', HP(32 + HF - jd * 1.5, s * 6, 81.5 + b - jd * 6), HP(34 + HF - jd * 1.5, s * 7.6, 90 + b - jd * 6), 2.2, 0.5, 0.3);
  // HIS NECKLACE: teeth and finger bones on a thong, hanging over his chest
  for (let i = 0; i < 9; i++) {
    const a = ((i - 4) / 4) * 62 * D;
    const at: V3 = [19 * Math.cos(a) + 2, 23 * Math.sin(a), 74 + b - 6 * Math.cos(a)];
    sc.cone(bone, 'neck', W(T(at)), add(W(T(at)), P(1.2 + Q.swing[0] * 0.5, Q.swing[1] * 0.5, -4.4 - (i % 2) * 1.6 + Math.max(0, Q.swing[2]) * 0.4)), 1.2, 0.4, 0.3);
  }
  // HIS BELT, wide leather, an iron boss on it; HIS KILT of hide in ragged flaps, the front and back ones longest
  if (look.kilt ?? !!look.arm) {
    // (MENDED: the belt snug round his hips and the tops of his thighs; the kilt flaps of hide hung from it, lying on his rump and
    // over his thighs, kept out of him and off the floor: chiefKilt)
    const K = chiefKilt(Q);
    for (const g of K.belt) sc.ell(leather, 'belt', W(g.c), [mul(W(g.t), g.len), mul(W(g.n), KILT_BELT.thick), mul(U, KILT_BELT.high)], 0.8, { tag: 'belt' });
    const bo = K.boss;
    sc.ell(iron, 'boss', W(bo.c), [mul(W(bo.n), 2), mul(W(bo.t), 4.2), mul(U, 4.2)], 0.4);
    for (const fl of K.flaps) {
      const m = fl.fur ? fur : kilt;
      const R = fl.rows;
      for (let r = 0; r + 1 < R.length; r++) {
        for (let c = 0; c + 1 < R[r].length; c++) {
          sc.tri(m, fl.piece, W(R[r][c]), W(R[r][c + 1]), W(R[r + 1][c + 1]), KILT_THICK, 0.5);
          sc.tri(m, fl.piece, W(R[r][c]), W(R[r + 1][c + 1]), W(R[r + 1][c]), KILT_THICK, 0.5);
        }
      }
      // (its ragged hem: a point or two hanging below the last row)
      for (const [a, b, tip] of fl.hem) sc.tri(m, fl.piece, W(a), W(b), W(tip), KILT_THICK, 0.5);
    }
  } else {
    sc.ell(leather, 'belt', PP(-0.5, 0, 37), X(21.5, 25.2, 4.2), 0.6, { tag: 'belt' });
    sc.ell(iron, 'boss', PP(21.2, 0, 37.4), X(2, 4.2, 4.2), 0.4);
    // (the flaps swing back as he goes forward)
    const swing = Math.max(-6, Math.min(6, Q.lean * 0.12));
    const sw = Q.swing;
    for (let i = 0; i < 18; i++) {
      const a = ((i + 0.5) / 18) * 360 * D;
      const rad = (k: number): V3 => [Math.cos(a) * (17 + k), Math.sin(a) * (21.5 + k), 0];
      const long = 9 + 5 * Math.abs(Math.cos(a)) + hash(i, 1, 41) * 4;
      const lift = Math.max(0, sw[2]) * (0.6 + hash(i, 2, 41) * 0.6);
      const tip = add(rad(3.5 + Math.max(0, sw[0] * Math.cos(a) + sw[1] * Math.sin(a)) * 0.4), [-swing + sw[0] * (0.7 + hash(i, 3, 41) * 0.6), sw[1] * (0.7 + hash(i, 4, 41) * 0.6), 36 - long * (i % 3 === 1 ? 0.75 : 1) + lift]);
      sc.cone(i % 3 === 1 ? fur : kilt, `kilt${i % 2}`, W(add(add(rad(0), [0, 0, 36]), Q.hip)), W(add(tip, Q.hip)), 4.6, 1.2, 0.3);
    }
  }
  // (his spine: a ridge of knobs down from his hump)
  for (let i = 0; i < 4; i++) sc.ell(hide, 'body', TP(-17.5 + i * 0.6, 0, 86 - i * 6.5 + b), TX(3.4, 4.2, 3.2), 1.4);
  // HIS CROWN: a circlet of bone round his head, two great antlers branching up and out of it, three skulls along its front
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 360 * D;
    sc.ell(bone, 'crown', HP(21 + 9.2 * Math.cos(a), 9.2 * Math.sin(a), 97.5 - 1.5 * Math.cos(a) + b), HX(2.4, 2.4, 1.7), 0.6);
  }
  for (const s of [1, -1]) {
    const pts: V3[] = [HP(18, s * 8, 98.5 + b), HP(16, s * 13, 105 + b), HP(14, s * 19, 113 + b), HP(12, s * 22, 123 + b), HP(9, s * 21, 132 + b)];
    for (let i = 1; i < pts.length; i++) sc.cone(bone, `antler${s > 0 ? 'L' : 'R'}`, pts[i - 1], pts[i], 2.6 - i * 0.35, 2.6 - (i + 1) * 0.35, 0.8);
    const lp = [[18, 8, 98.5], [16, 13, 105], [14, 19, 113], [12, 22, 123]];
    for (const [j, df, dl, du] of [[1, 3, 1, 7], [2, -4, 3, 6], [3, 3, -2, 7], [2, 5, 4, 3]] as const) sc.cone(bone, `antler${s > 0 ? 'L' : 'R'}`, pts[j], HP(lp[j][0] + df, s * (lp[j][1] + dl), lp[j][2] + du + b), 1.4, 0.4, 0.5);
  }
  for (const [l, u] of [[-6.4, 100.5], [0, 102], [6.4, 100.5]] as const) sc.ell(bone, 'crown', HP(25 + (l === 0 ? 1 : 0), l, u + b), HX(2.8, 2.6, 3), 0.4, { tag: 'skull' });
  // HIS CLUB: A TREE'S TRUNK, its handle in his right fist (and his left under it, with both hands); knots on it, two bands of iron
  // round its head, its end flaring to root stubs
  const grip = W(add(Q.fistR, Q.hip));
  const A = norm(sub(W(add(Q.clubEnd, Q.hip)), grip));
  const at = (d: number): V3 => add(grip, mul(A, d));
  const len = CLUB_LONG * 1;
  const end = at(len);
  sc.cone(bark, 'club', at(Q.twoHand ? -16 : -8), at(6), 2.9, 3.2, 0.6, { tag: 'handle' });
  sc.ell(bark, 'club', at(Q.twoHand ? -16.5 : -8.5), X(2.6, 2.6, 2.6), 0.6, { tag: 'handle' });
  sc.cone(bark, 'club', at(5), end, 3.3, 10, 1.0, { tag: 'trunk' });
  for (const [d, k, r] of [[0.38, 0, 2.2], [0.55, 1, 2.6], [0.74, 2, 2.4]] as const) {
    const ang = k * 2.1 + 0.6;
    const side = norm(cross(A, [Math.cos(ang), Math.sin(ang), 0.4]));
    sc.ell(bark, 'club', add(at(len * d), mul(side, 3.6 + d * 6.5)), X(r, r, r), 1.2, { tag: 'knot' });
  }
  // (its end flaring to root stubs)
  for (let k = 0; k < 5; k++) {
    const ang = (k / 5) * Math.PI * 2;
    const side = norm(cross(A, [Math.cos(ang), Math.sin(ang), 0.7]));
    sc.cone(bark, 'club', add(at(len - 4), mul(side, 7)), add(add(at(len + 1.5), mul(side, 11.5)), mul(A, 0.5)), 3.2, 1.2, 1.2, { tag: 'root' });
  }
  // HIS FISTS round the handle: the back of each hand outside it, the knuckles a ridge over it, the fingers wrapped round it in front,
  // the thumb across them
  const up: V3 = Math.abs(A[2]) > 0.95 ? norm(cross(A, F)) : [0, 0, 1];
  // (redrawn: the hand on his forearm, its knuckles carrying on its line: chiefArmR)
  const fwd = armR ? norm(W(armR.knuckles)) : norm(cross(norm(cross(A, up)), A));
  const out = armR ? norm(cross(A, fwd)) : norm(cross(A, up));
  for (const [piece, d0] of Q.twoHand ? ([['fistR', 0], ['fistL', -9]] as const) : ([['fistR', 0]] as const)) {
    const g = at(d0);
    sc.ell(hide, piece, add(g, mul(out, -2.4)), [mul(A, 6), mul(out, 4.6), mul(fwd, 5.4)], 1.6, { tag: 'fist' });
    for (let k = 0; k < 4; k++) {
      const c = at(d0 - 4.2 + k * 2.7);
      sc.ell(hide, piece, add(add(c, mul(out, -3.6)), mul(fwd, 3.2)), X(1.9, 1.9, 1.9), 0.8);
      sc.cone(hide, piece, add(add(c, mul(out, -2.6)), mul(fwd, 4.2)), add(add(c, mul(out, 2.2)), mul(fwd, 3.6)), 1.5, 1.35, 0.6);
    }
    sc.cone(hide, piece, add(at(d0 - 5), mul(out, -1)), add(add(at(d0 + 0.5), mul(out, 2.4)), mul(fwd, 3.4)), 1.9, 1.5, 0.8);
  }
  look.with?.(sc, W, { bone, hide });
  grow(sc, look.k ?? CK);
  return draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
}

/** Where a point of the chieftain's (his own lengths, before he is grown) is on his canvas, seen `view` at `yaw`. */
export function chiefAt(d: Drawn, yaw: number, q: V3): readonly number[] {
  const { P } = frame(yaw);
  return d.st.at(mul(P(q[0], q[1], q[2]), CK));
}

// THE WOLF'S COLOURS: a pale mist, a ghost's: near white at its brightest, a cold violet in its shadow
const MIST: Ramp = ['#4a4664', '#6c688a', '#9692b2', '#c6c2da', '#eeecf8'];
const FANG: Ramp = ['#6a6458', '#9a9284', '#c4baa8', '#e2dac8', '#f6f0e4'];
const MOUTH: Ramp = ['#1a0a18', '#2c1028', '#4a1a3a', '#6a2a50', '#8a3a66'];
/** Its size: twice a fog wolf's (his pick), and in the game grown again to fill the screen (with the chieftain's, CK). */
export const WK = 1.1;
const WOLF_K = WK;

/**
 * HOW THE MIST WOLF STANDS (dev/f9_bosses_moves.ts sets it a moment at a time for its moves): its own lengths, before it is made its
 * size (WK); `f` forward, `l` to its left, `u` up, from the floor under it.
 */
export interface WolfPose {
  /** Seconds into it (its mist drifts by it). */
  t: number;
  /** Where its body has gone from where it stands. */
  root: V3;
  /** Its body pitched nose down, degrees (up, less than 0). */
  pitch: number;
  /** Its whole body turned to its left about its middle, degrees (a thrash, a spin); and rolled over onto its right side, degrees (a twist). */
  turn?: number;
  roll?: number;
  /** How much of its turn its paws go round with it (1: spinning in the air or on the spot, its feet with it; 0: planted). */
  pawsTurn?: number;
  /** Its head raised, degrees; turned to its left, degrees. */
  headUp: number;
  headTurn: number;
  /** Its jaws open, 0 to 1. */
  jaw: number;
  /** Where its paws are: front left and right, hind left and right. */
  pawFL: V3;
  pawFR: V3;
  pawHL: V3;
  pawHR: V3;
  /** Its tail raised, degrees. */
  tailUp: number;
  /** How far gone to mist it is, 0 to 1 (its lunge passes through you). */
  ghost: number;
  /** How far its loose mist (its belly's fringe, its tail) is left behind by its going (LOOSE THINGS FOLLOW). */
  swing: V3;
  /** (its death) How far it has come apart into nothing, 0 to 1: its mist blown away, its eyes last. */
  gone?: number;
  /** (its death) No edge of light round it. */
  rimless?: boolean;
}

/** IT STANDING. */
export const WOLF_STAND: WolfPose = {
  t: 0,
  root: [0, 0, 0],
  pitch: 0,
  headUp: 0,
  headTurn: 0,
  jaw: 0.25,
  pawFL: [25, 8.5, 3],
  pawFR: [30, -8.5, 3],
  pawHL: [-16.5, 8.5, 3],
  pawHR: [-21.5, -8.5, 3],
  tailUp: 0,
  ghost: 0,
  swing: [0, 0, 0],
};

/** THE MIST WOLF as it stands at `pose` (standing, unless given), seen `view`, turned `yaw`; on a canvas of `size` (its own). */
export function sculptWolf9(view: PaintView, pose: Partial<WolfPose> = {}, yaw = 42, size: { w: number; h: number; ax: number; ay: number } = WOLF9_CANVAS, WK: number = WOLF_K): Drawn {
  const Q: WolfPose = { ...WOLF_STAND, ...pose };
  const sc = new Sculpt();
  const fr = frame(yaw);
  const P = (f: number, l: number, u: number): V3 => fr.P(f * WK, l * WK, u * WK);
  const X = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => fr.X(rf * WK, rl * WK, ru * WK);
  const cone = (m: number, pc: string, a: V3, b2: V3, ra: number, rb: number, bl: number): void => {
    sc.cone(m, pc, a, b2, ra * WK, rb * WK, bl * WK);
  };
  const ell = (m: number, pc: string, c: V3, ax: readonly [V3, V3, V3], bl: number): void => {
    sc.ell(m, pc, c, ax, bl * WK);
  };
  // (its body pitched about its middle and moved; its head raised and turned about the base of its neck)
  const MID: V3 = [0, 0, 62];
  const NECK: V3 = [36, 0, 72];
  const cp = Math.cos(Q.pitch * D);
  const sp = Math.sin(Q.pitch * D);
  const cu = Math.cos(-Q.headUp * D);
  const su = Math.sin(-Q.headUp * D);
  const cn = Math.cos(Q.headTurn * D);
  const sn = Math.sin(Q.headTurn * D);
  const cy = Math.cos((Q.turn ?? 0) * D);
  const sy = Math.sin((Q.turn ?? 0) * D);
  const cr = Math.cos((Q.roll ?? 0) * D);
  const sr = Math.sin((Q.roll ?? 0) * D);
  // (rolled about its length, pitched, then turned about the upright: the whole body together)
  const rotB = (q0: V3): V3 => {
    const q: V3 = [q0[0], q0[1] * cr - q0[2] * sr, q0[1] * sr + q0[2] * cr];
    const p: V3 = [q[0] * cp + q[2] * sp, q[1], -q[0] * sp + q[2] * cp];
    return [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]];
  };
  // (its paws carried round with its turn as far as `pawsTurn` says, about the point under its middle)
  const pk = Q.pawsTurn ?? 0;
  const pawAt = (p0: V3): V3 => {
    if (!pk || !(Q.turn ?? 0)) return p0;
    const a = (Q.turn ?? 0) * D * pk;
    const dx = p0[0] - Q.root[0];
    const dy = p0[1] - Q.root[1];
    return [Q.root[0] + dx * Math.cos(a) - dy * Math.sin(a), Q.root[1] + dx * Math.sin(a) + dy * Math.cos(a), p0[2]];
  };
  const rotH = (q: V3): V3 => {
    const f1 = q[0] * cu + q[2] * su;
    const u1 = -q[0] * su + q[2] * cu;
    return [f1 * cn - q[1] * sn, f1 * sn + q[1] * cn, u1];
  };
  const B = (q: V3): V3 => add(add(rotB(sub(q, MID)), MID), Q.root);
  const Hd = (q: V3): V3 => B(add(rotH(sub(q, NECK)), NECK));
  const W = (q: V3): V3 => P(q[0], q[1], q[2]);
  const BP = (f: number, l: number, u: number): V3 => W(B([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(Hd([f, l, u]));
  const axes = (r: (q: V3) => V3, rf: number, rl: number, ru: number): readonly [V3, V3, V3] => {
    const [a1, c1, e1] = [r([1, 0, 0]), r([0, 1, 0]), r([0, 0, 1])];
    return [mul(W(a1), rf), mul(W(c1), rl), mul(W(e1), ru)];
  };
  const BX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes(rotB, rf, rl, ru);
  const HX = (rf: number, rl: number, ru: number): readonly [V3, V3, V3] => axes((q) => rotB(rotH(q)), rf, rl, ru);
  void X;
  // ITS MIST: streaked along it like fur, back from its head (long thin streaks); darker under. The streaks go with it as it moves.
  const mist = sc.mat({
    ramp: MIST,
    paint: (h) => {
      const pr = h.prim as unknown as { c?: V3; a?: V3 };
      const o = pr.c ?? pr.a ?? [0, 0, 0];
      const q: V3 = [dot3(sub(h.p, o), fr.F) / WK, dot3(sub(h.p, o), fr.L) / WK, (h.p[2] - o[2]) / WK];
      const lowU = h.p[2] / WK - Q.root[2];
      const row = Math.floor((q[2] + 200) / 1.1) + Math.floor((q[1] + 200) / 2.5) * 37 + h.prim.piece.length * 11;
      const streak = hash(row, Math.floor((q[0] + 200 + hash(row, 0, 2) * 6) / 6), 5);
      if (lowU < 46 && streak < 0.45) return shadeOf(MIST, h.tone - 1);
      if (streak < 0.14) return shadeOf(MIST, h.tone - 1);
      if (streak > 0.86) return shadeOf(MIST, h.tone + 1);
      return null;
    },
  });
  const fang = sc.mat({ ramp: FANG });
  const mouth = sc.mat({ ramp: MOUTH });
  const eye = sc.mat({ ramp: EYE, paint: (h) => (h.tone >= 3 ? EYE[4] : EYE[2]) });
  // ITS BODY: a deep chest under a heavy ruff, a lean waist tucked up, its haunch
  ell(mist, 'body', BP(23, 0, 59), BX(16, 13, 20), 4.6);
  ell(mist, 'body', BP(2, 0, 65), BX(17, 9.5, 10), 3.6);
  ell(mist, 'body', BP(-20, 0, 63), BX(14, 12, 13.5), 3.2);
  // (its ruff: the mist piled up round its neck and shoulders, in tufts, melted into it)
  for (let i = 0; i < 7; i++) {
    const a = ((i - 3) / 3) * 80 * D;
    ell(mist, 'body', BP(30 + 2 * Math.cos(a), 12 * Math.sin(a), 71 + 5 * Math.cos(a)), BX(7, 5.5, 8), 4.4);
  }
  // ITS NECK AND HEAD: long, low and forward; a broad skull, a long snout
  cone(mist, 'body', BP(34, 0, 70), HP(45, 0, 77), 10.5, 8.5, 3.0);
  ell(mist, 'head', HP(50, 0, 79), HX(10, 9.5, 9), 2.6);
  // (its cheeks: tufts of mist swept back)
  for (const s of [1, -1]) ell(mist, 'head', HP(46, s * 7.5, 74), HX(6.5, 3.6, 5.5), 1.6);
  // (its snout, long; its nose; its jaws open as far as `jaw`, white fangs)
  const jw = Q.jaw;
  cone(mist, 'head', HP(55, 0, 79), HP(72, 0, 74.5), 6.6, 3.8, 2.4);
  ell(mouth, 'nose', HP(73.2, 0, 75.8), HX(2.4, 2.6, 2.0), 0.6);
  const jt: V3 = [53 + 16 * Math.cos((5 + jw * 30) * D), 0, 72 - 16 * Math.sin((5 + jw * 30) * D) - 2];
  cone(mist, 'jaw', HP(53, 0, 72), HP(jt[0], 0, jt[2]), 4.6, 2.4, 1.6);
  cone(mouth, 'mouth', HP(56, 0, 73.4), HP((70 + jt[0]) / 2 + 1, 0, (71.4 + jt[2] + 2) / 2), 3.0 + jw * 2, 1.4 + jw, 0.6);
  for (const s of [1, -1]) {
    cone(fang, 'fang', HP(69, s * 2.3, 73.8), HP(69.8, s * 2.3, 70.2), 1.1, 0.3, 0.2);
    const lf: V3 = [jt[0] - 2.5, s * 2.0, jt[2] + 0.8];
    cone(fang, 'fang', HP(lf[0], lf[1], lf[2]), HP(lf[0] + 0.5, lf[1], lf[2] + 3.2), 1.0, 0.3, 0.2);
  }
  // (its ears laid back, flat to its skull)
  for (const s of [1, -1]) cone(mist, 'ear', HP(47, s * 5.5, 86), HP(37, s * 9, 90), 4.4, 0.6, 1.0);
  // (its brow, heavy; its eyes burning under it)
  ell(mist, 'head', HP(55, 0, 83), HX(4, 7.5, 2.4), 1.4);
  for (const s of [1, -1]) ell(eye, 'eye', HP(57.4, s * 4.8, 81.4), HX(1.9, 1.7, 1.4), 0.2);
  // ITS LEGS: long and lean, each to its paw; its elbows back, its knees forward, its hocks back
  for (const s of [1, -1]) {
    const k = s > 0 ? -5 : 0;
    const pf = s > 0 ? 'legFL' : 'legFR';
    const paw = pawAt(s > 0 ? Q.pawFL : Q.pawFR);
    const sh0 = B([26 + k, s * 8, 52]);
    const wrist = add(paw, [-5, 0, 6]);
    const elbow = bend(sh0, wrist, 21.4, 22.2, [-1, 0, 0]);
    cone(mist, pf, W(sh0), W(elbow), 7, 4.2, 2.4);
    cone(mist, pf, W(elbow), W(wrist), 4.0, 2.8, 1.6);
    cone(mist, pf, W(wrist), W(add(paw, [-2, 0, 1])), 2.8, 2.8, 1.2);
    ell(mist, pf, W(paw), X(4.8, 3.2, 2.8), 1.2);
    const ph = s > 0 ? 'legHL' : 'legHR';
    const hp = pawAt(s > 0 ? Q.pawHL : Q.pawHR);
    const hip = B([-21 - k, s * 8.5, 58]);
    const hock = add(hp, [-6.5, 0, 14]);
    const knee = bend(hip, hock, 24.4, 25, [1, 0, 0]);
    cone(mist, ph, W(hip), W(knee), 9, 5, 2.6);
    cone(mist, ph, W(knee), W(hock), 4.8, 3.2, 1.8);
    cone(mist, ph, W(hock), W(add(hp, [-3.5, 0, 2])), 3.0, 2.8, 1.2);
    ell(mist, ph, W(hp), X(4.8, 3.2, 2.8), 1.2);
  }
  // (its mist hanging from under its chest and belly in a ragged fringe, thinning to nothing)
  for (let i = 0; i < 9; i++) {
    const f = 30 - i * 5.5;
    const u = i < 3 ? 42 + i * 3 : 54;
    for (const s of [1, -1]) cone(mist, 'body', BP(f, s * 5, u + 2), W(add(B([f, s * 6, u - 4]), [-4 + Q.swing[0] * 0.8, Q.swing[1] * 0.8, -6 - (i % 3) * 3 + Math.max(0, Q.swing[2]) * 0.6])), 3.4, 0.7, 1.6);
  }
  // ITS TAIL: long and heavy, hanging in a curve, bushy, its end fraying into mist; raised as far as `tailUp`
  const TB: V3 = [-31, 0, 68];
  const ct = Math.cos(Q.tailUp * D);
  const stt = Math.sin(Q.tailUp * D);
  const tailL: V3[] = [[-31, 0, 68], [-43, 0, 64], [-53, 0, 56], [-59, 0, 46], [-61, 0, 36]].map((q, i) => {
    const d = sub(q as unknown as V3, TB);
    // (the tail trails the body: its far end left furthest behind)
    return add(B(add(TB, [d[0] * ct - d[2] * stt, d[1], d[0] * stt + d[2] * ct])), mul(Q.swing, i * 0.35));
  });
  const tail = tailL.map(W);
  const tr = [4.5, 6.5, 7.5, 6.5, 3.5];
  for (let i = 1; i < tail.length; i++) cone(mist, 'tail', tail[i - 1], tail[i], tr[i - 1], tr[i], 2.4);
  const drawn = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless ? null : ENEMY_RIM);
  const tailEnd = drawn.st.at(tail[tail.length - 1]);
  const back = drawn.st.at(BP(-30, 0, 72));
  const head = drawn.st.at(BP(40, 0, 80));
  const floor = drawn.st.at(W([Q.root[0], Q.root[1], 0]));
  seeThrough(drawn, Q.t, tailEnd, back, head, floor[1], Q.ghost, Q.gone ?? 0);
  return drawn;
}

/** Where a point of the wolf's (its own lengths) is on its canvas, seen at `yaw`. */
export function wolfAt(d: Drawn, yaw: number, q: V3): readonly number[] {
  const { P } = frame(yaw);
  return d.st.at(P(q[0] * WK, q[1] * WK, q[2] * WK));
}

/**
 * ITS MIST, SEE-THROUGH AND STREAMING: its edges, its lower legs and its tail's end thinned to a mist (in drifting patches, every
 * other pixel and then none) so the floor shows through; wisps streaming off its back and tail, away from its head; its mist lying
 * on the floor round its feet.
 */
function seeThrough(d: Drawn, t: number, tailEnd: readonly number[], back: readonly number[], head: readonly number[], floorY: number, ghost: number, gone = 0): void {
  const px = d.px;
  const W = px.w;
  const H = px.h;
  const a = (x: number, y: number): number => (x >= 0 && y >= 0 && x < W && y < H ? px.d[(y * W + x) * 4 + 3] : 0);
  // (how near each pixel is to the figure's edge)
  const edge = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (!a(x, y)) continue;
      let e = 0;
      for (let r = 1; r <= 3 && !e; r++) if (!a(x - r, y) || !a(x + r, y) || !a(x, y - r) || !a(x, y + r)) e = 4 - r;
      edge[y * W + x] = e;
    }
  }
  const keep = new Set<string>([...EYE, ...FANG, ...MOUTH]);
  const pale = MIST[4];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (px.d[i + 3] === 0) continue;
      const c = '#' + [px.d[i], px.d[i + 1], px.d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('');
      if (keep.has(c)) continue;
      // (thinner the lower it is: its lower legs; thinner toward its tail's end; and in patches that drift back along it)
      const low = Math.max(0, Math.min(1, (y - (floorY - 44)) / 44));
      const dt = Math.hypot(x - tailEnd[0], y - tailEnd[1]);
      const tip = Math.max(0, Math.min(1, 1 - dt / 26));
      const n = hash(Math.floor((x - (head[0] < back[0] ? -1 : 1) * t * 10) / 4), Math.floor(y / 3), 11) * 0.65 + hash(x, y, 13) * 0.35;
      const thin = Math.min(0.97, 0.34 * low * low + 0.45 * tip + 0.1 * edge[y * W + x] / 3 + ghost * 0.85);
      if (n < thin * 0.7) px.d[i + 3] = 0;
      else if (n < thin && (x + y) % 2 === 1) px.d[i + 3] = 0;
      else if (n < thin * 1.4) px.set(x, y, (x + y) % 2 ? pale : MIST[3]);
    }
  }
  const set = (x: number, y: number, c: string): void => {
    if (x >= 0 && y >= 0 && x < W && y < H && !a(x, y)) px.set(x, y, c);
  };
  // (its mist on the floor round its feet: a pale haze, thinning out)
  const fx = (back[0] + head[0]) / 2;
  const HZ = WK / 0.82;
  for (let y = Math.round(floorY - 10 * HZ); y <= floorY + 12 * HZ; y++) {
    for (let x = Math.round(fx - 90 * HZ); x <= fx + 90 * HZ; x++) {
      const r = Math.hypot((x - fx) / (80 * HZ), (y - floorY) / (11 * HZ));
      if (r > 1) continue;
      const n = hash(Math.floor((x + t * 6) / 3), Math.floor(y / 2), 17);
      if (n > 1 - r * 0.9 || (x + y) % 2) continue;
      set(x, y, r < 0.5 ? MIST[2] : MIST[1]);
    }
  }
  // (wisps streaming off its back and tail, away from its head, rising and spreading: little puffs of mist, thinning as they go)
  const away = head[0] < back[0] ? 1 : -1;
  for (let j = 0; j < 22; j++) {
    const age = (t * 0.5 + hash(j, 1, 21)) % 1;
    const from = hash(j, 2, 21);
    const sx = back[0] + (tailEnd[0] - back[0]) * from + (hash(j, 3, 21) - 0.5) * 14;
    const sy = back[1] + (tailEnd[1] - back[1]) * from - 3 + (hash(j, 4, 21) - 0.5) * 10;
    const cx = sx + away * age * 34;
    const cy = sy - age * 18 - Math.sin(age * 5 + j) * 2;
    const r = 1.4 + age * 3.2;
    const col = age < 0.3 ? MIST[4] : age < 0.65 ? MIST[3] : MIST[2];
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      for (let x = Math.floor(cx - r * 1.4); x <= cx + r * 1.4; x++) {
        const q = Math.hypot((x - cx) / 1.4, y - cy) / r;
        if (q > 1) continue;
        if (age > 0.3 && (x + y) % 2) continue;
        if (q > 0.6 && hash(x, y, 29 + j) < 0.5 + age * 0.4) continue;
        set(x, y, col);
      }
    }
  }
  // (COMING APART INTO NOTHING, as it dies: blown away in drifting patches from its tail to its head, its eyes last)
  if (gone > 0) {
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        if (px.d[i + 3] === 0) continue;
        const toward = Math.max(0, Math.min(1, (x - tailEnd[0]) / ((head[0] - tailEnd[0]) || 1)));
        const n = hash(Math.floor((x - t * 14 * away) / 3), Math.floor(y / 3), 37) * 0.7 + hash(x, y, 39) * 0.3;
        if (n < gone * 1.5 - toward * 0.5) px.d[i + 3] = 0;
      }
    }
  }
}
