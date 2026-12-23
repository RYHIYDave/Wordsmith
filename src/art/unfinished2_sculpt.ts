// FLOOR 6'S BOSS, THE UNFINISHED, MADE AGAIN (docs/mockups/unfinished_redo/README.md has every word of his). His words, 8 Dec 2026:
// “I need the quarry boss redone.  He looks really bad and his attacks aren't very scary.  I do like him throwing the big blocks, and
// then rolling the boulders down and you have to use the blocks to shield yourself from the boulders.”, “Also following the rules in
// the art ruleset”, “And animations being over the top, then reigned back if they are too crazy”. Asked what his look should be, his
// pick: “Same idea, done right (Recommended)”; of his fight: “I want him to be in the wall as you walk up and tears himself out to start
// the fight.  And I want it to be cool and cinematic”.
//
// HIS BRIEF, as he gave it on 13 Oct 2026 (art/unfinished.ts has it whole): a stone colossus the cult half-carved out of the quarry's
// wall and woke with its chanting; “Twice the Warden (Recommended)”; known by “One and two”: HALF CARVED, HALF RAW ROCK, and THE
// CULT'S MARK BURNING on his chest; “Grinding and heavy (Recommended)”; he dies: “Topples and shatters”.
//
// DONE RIGHT: the first was a heap of balls and blocks, beige as the quarry he stood in. He is SCULPTED here as the game's newest
// figures are (dev/sculpt.ts: solids melted into each other, lit and inked as the style asks), and painted DARKER AND BOLDER THAN THE
// QUARRY (his rulebook: figures bold, places a step quieter): he was cut from the dark seam deep in the hill, and the quarry's pale
// stone is its weathered face. HIS RIGHT SIDE IS THE FINISHED STATUE: dark granite polished to a cold blue sheen, carved as a hero's
// statue is (the swell of a shoulder, a chest, the ridges of a belly, a carved fist, a knee, a foot and its toes; half a stern face,
// its one eye burning). HIS LEFT SIDE IS THE RAW ROCK it was coming out of: hewn in planes by the point and the claw, scored, drilled,
// warmer and rougher, bigger than the statue side where the stone was never taken off; a fist that is a boulder; the quarrymen's iron
// wedges still driven in a row along its shoulder; a hoist rope snapped and hanging from its wrist. Down his middle, where the carvers
// stopped, a seam and a row of drill holes. ON HIS CHEST, across that seam, the cult's shrieking skull (art/floor5.ts shriekAt) cut
// deep and burning pink to gold, and cracks of the same fire run from it through his raw side. Nothing on him is cyan.

import type { Ramp } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { toneOf, viewOf } from './skin';
import type { PaintView } from './skin';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { shriekAt } from './floor5';
import { Sculpt, draw } from '../dev/sculpt';
import { Px } from '../engine/px';
import type { Box, Cone, Drawn, Ell, Hit, Mat, Prim } from '../dev/sculpt';

const D = Math.PI / 180;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const hash3 = (a: number, b: number, c: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 191.3 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};

/** His canvas: room for him standing, his fists swung out, a block raised over his head. */
/** (CUT PICTURES, 23 Dec 2026: more room every way, by eights: the slabs and the dust of his `tearFree`, his heap as he shatters and
 *  the dust off his blows were cut flat at its edges. His grain is measured from the canvas as it was, 300 and 420 to his feet.) */
export const UF2_CANVAS = { w: 1120, h: 1000, ax: 300 + 240, ay: 420 + 64 } as const;

// HIS COLOURS: the statue's dark granite polished to a cold sheen; the raw rock warmer and rough; the quarrymen's iron and rope; the fire
const STATUE0: Ramp = ['#111420', '#222839', '#394256', '#5b677f', '#909cb4'];
const RAW0: Ramp = ['#1a1615', '#2f2926', '#4a423c', '#6b6157', '#8b8174'];
/** Where the rock that held him to the wall broke off: fresh stone, paler. */
const BREAK0: Ramp = ['#2c2629', '#4a423f', '#6e645c', '#93877a', '#b2a796'];
const IRON: Ramp = ['#0e0e14', '#1e1e28', '#34343f', '#555564', '#86869a'];
const ROPE: Ramp = ['#2a1e12', '#4a3620', '#715632', '#977a4a', '#b89c68'];
const EYE: Ramp = ['#7a1030', '#c0206a', '#ff3a78', '#ffb070', '#fff0c0'];
/** THE QUARRY'S WALL where he sleeps in it: its own lavender-grey stone, laid in courses (floor 6's cliff by his perch). */
const WALLROCK0: Ramp = ['#2a2632', '#463f52', '#625a6e', '#7e7489', '#a39bae'];
/** THE CLIFF BY HIS PERCH, as floor 6 draws it: its face, its ledges and the drill's marks, the hill's grass on its top, its pale lip. */
const CLIFF = {
  face: '#7e7489', shade: '#70677b', lit: '#958b9d', ledge: '#a39bae', dark: '#4e475d', drill: '#484258', under: '#3a3448',
  grass: '#5e7a48', grass2: '#516940', lip: '#d4cab6', course: 46,
};
/** The fire asleep (before he wakes, and as he dies): embers. */
const EMBER: Ramp = ['#1a0c14', '#2c1220', '#46182e', '#5e2038', '#742a44'];
export const UF2_INK = '#0a0812';

/** A frame for the figure: forward, to its left, up, built facing the eye's lower right turned by `yaw` degrees. */
function frame(yaw: number): { F: V3; L: V3; U: V3; P: (f: number, l: number, u: number) => V3 } {
  const F0 = norm([1, -1, 0]);
  const L0 = norm([1, 1, 0]);
  const a = yaw * D;
  const F = add(mul(F0, Math.cos(a)), mul(L0, Math.sin(a)));
  const L = add(mul(F0, -Math.sin(a)), mul(L0, Math.cos(a)));
  const U: V3 = [0, 0, 1];
  const P = (f: number, l: number, u: number): V3 => add(add(mul(F, f), mul(L, l)), mul(U, u));
  return { F, L, U, P };
}

/** A joint between two ends `a` and `b` of limbs `la` and `lb` long, bent toward `hint`. */
export function bend(a: V3, b: V3, la: number, lb: number, hint: V3): V3 {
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
 * HOW HE STANDS (art/unfinished2_moves.ts sets it a moment at a time). Lengths his own, picture pixels: `f` forward, `l` to his left,
 * `u` up, from the floor under him. His RIGHT (l < 0) is the statue, his LEFT (l > 0) the raw rock.
 */
export interface UfPose {
  /** His chest's rise, 0 to 1. */
  breath: number;
  /** Where his body has gone from where it stands (his hips; his feet stay where they are planted). */
  hip: V3;
  /** His body pitched forward from the waist, degrees; turned to his left, degrees; tipped over to his left, degrees. */
  lean: number;
  twist: number;
  tilt: number;
  /** His head thrown back, degrees; turned to his left, degrees. */
  headUp: number;
  headTurn: number;
  /** His fists (their middles), where they are, his own lengths from the floor under him (not moved by `hip`). */
  handR: V3;
  handL: V3;
  /** Which way each elbow points, his body's own lines (forward, to his left, up): out and back as he stands; up by his ears, his fists behind his head. */
  elbowR?: V3;
  elbowL?: V3;
  /** Each hand closed to a fist (1) or open and spread (0). */
  fistR: number;
  fistL: number;
  /**
   * REAL WRISTS (his rulebook's Movement 10): each hand bent at its wrist, degrees, toward its palm (more than 0) or cocked back
   * (less than 0), within what a wrist can do (-70 to 80); and turned about its forearm, degrees: 0 its palm to the inside of the
   * elbow's bend, 90 to his middle (thumb up), 180 away from it. Standing: 10, and 80.
   */
  wristR?: number;
  wristL?: number;
  rollR?: number;
  rollL?: number;
  /** His feet, where each is planted (a foot lifted has u above 0). */
  footR: V3;
  footL: V3;
  /** The fire in him: 0 asleep (embers), 1 burning, above 1 flaring (his roar, a slam's wind-up). */
  glow: number;
  /** All of him turned about the floor point under him, degrees to his left. */
  turn?: number;
  /** His rope's end left behind by his going (LOOSE THINGS FOLLOW), his own lengths. */
  swing?: V3;
  /** (his death) Cracks through all of him, 0 to 1; no edge of light. */
  crack?: number;
  rimless?: boolean;
  /** (his death) All of him pitched forward about the floor under his feet, degrees: a felled statue going over. */
  fall?: number;
  /** (his death) His body gone (shattered): only `rubble` is drawn. */
  gone?: boolean;
  /** Pieces of rock about him, his own lengths from the floor under him: the wall he is in, what he tears out of it, what he breaks into. */
  rubble?: Rubble[];
  /** Still in the wall: what broke off his back when he tore free (his spurs) is the wall's own stone yet. */
  asleep?: boolean;
  /** Fire running through the cracks of the wall he is in, 0 to 1. */
  wallFire?: number;
  /**
   * The block he tears up out of the floor and hurls: its middle, its half size, turned about his left (degrees), while it lies in
   * the floor; once `held`, fixed in his right hand against its palm (REAL FISTS AND WRISTS: it turns only as his wrist does), `c`
   * and `deg` unused.
   */
  block?: { c: V3; half: number; deg: number; held?: boolean; rise?: number };
}

/** A piece of rock: its middle, its half sizes, turned `deg` about `axis`; the stone it is (`wall`: the wall he is in, its cracks on fire). */
export interface Rubble {
  c: V3;
  half: V3;
  axis: V3;
  deg: number;
  kind: 'raw' | 'brk' | 'statue' | 'wall';
  seed: number;
  /** Turned about the up first, degrees (a slab of the cliff set at its own angle). */
  yaw?: number;
  /** A boulder: round, not a block (rough-hewn in planes as his raw rock is). */
  ball?: boolean;
  /** Its corners and top cut off at a slant: kept only where dot(p, n) <= d, its own lengths from its middle, turned with it. */
  chamfer?: { n: V3; d: number }[];
}

/** HIM STANDING: hunched, heavy, his fists hanging by his knees, his feet planted wide. */
export const UF_STAND: UfPose = {
  breath: 0,
  hip: [0, 0, 0],
  lean: 6,
  twist: 0,
  tilt: 0,
  headUp: 0,
  headTurn: 0,
  handR: [30, -98, 70],
  handL: [12, 94, 54],
  fistR: 1,
  fistL: 1,
  footR: [10, -38, 0],
  footL: [-6, 42, 0],
  wristR: 10,
  wristL: 10,
  rollR: 80,
  rollL: 80,
  glow: 1,
};

// HIS BODY'S MEASURES (his own lengths)
const PIV: V3 = [0, 0, 98];
const NECK: V3 = [10, 0, 188];
const UPPER = 60;
const FORE = 58;
const THIGH = 46;
const SHIN = 44;
/** The chest's mark: its middle and how big a unit of it is (art/floor5.ts shriekAt is drawn about ±1). */
const MARK_U0 = 134;
const MARK_K = 22;
/**
 * HOW HE IS SPLIT, for his pick (8 Dec 2026, “Eh try again”): `side`, down his middle (his right the statue, his left raw rock);
 * `rise`, his carved king's body rising out of the raw block (head, chest and right arm finished; belly, legs and left arm still raw,
 * as an unfinished statue is). And the statue's stone: `slate`, or `basalt` (near black, polished).
 */
export const UF2_STYLE: { split: 'side' | 'rise'; stone: 'slate' | 'basalt' | 'cliff' | 'black' } = { split: 'rise', stone: 'cliff' };
/**
 * HIS STONE. His word, 8 Dec 2026, shown him tearing out of the cliff (black carving, ochre rock, the cliff's grey): “I don’t like the
 * different colors of stone”. So `cliff` and `black` are ONE stone each, all of him and the wall he sleeps in: the carving the same
 * stone polished (deeper, with a sheen), the raw rough, the wall the raw's, its broken faces fresh. `cliff` is the quarry's own
 * lavender-grey (the cliff by his perch); `black`, a seam of black basalt in it. (`slate`, `basalt`: the first takes, two stones.)
 */
const STONES: Record<string, { statue: Ramp; sheen: string; raw: Ramp; wall?: Ramp; brk?: Ramp }> = {
  cliff: {
    statue: ['#1c1824', '#322c3e', '#4c4560', '#736a86', '#a19ab2'],
    sheen: '#d2cce0',
    raw: ['#2a2632', '#463f52', '#625a6e', '#7e7489', '#a39bae'],
    wall: ['#2a2632', '#463f52', '#625a6e', '#7e7489', '#a39bae'],
    brk: ['#463f52', '#625a6e', '#80778c', '#a39bae', '#c6bfce'],
  },
  black: {
    statue: ['#0c0b13', '#1a1924', '#2c2b3c', '#47475f', '#787b98'],
    sheen: '#b4bad6',
    raw: ['#15141b', '#262531', '#3b3a4a', '#565568', '#78778c'],
    wall: ['#15141b', '#262531', '#3b3a4a', '#565568', '#78778c'],
    brk: ['#262531', '#3b3a4a', '#565568', '#78778c', '#9c9bae'],
  },
  slate: { statue: ['#111420', '#222839', '#394256', '#5b677f', '#909cb4'], sheen: '#c8d2e6', raw: ['#1a1615', '#2f2926', '#4a423c', '#6b6157', '#8b8174'] },
  basalt: { statue: ['#0c0b13', '#1a1924', '#2c2b3c', '#47475f', '#787b98'], sheen: '#b4bad6', raw: ['#1d1814', '#372e27', '#56483c', '#7a6753', '#9c8670'] },
};
/** How the statue's curves are cut in planes (0: smooth). */
export const PLANE = { k: 2.4 };

/** (how far out along his fingers the middle of the block he holds sits, his own lengths: it rests across his palm and fingers) */
export const GRIP_ALONG = 14;

/** A rotation about an axis (a unit), as a function on points. */
function spinAbout(ax: V3, deg: number): (v: V3) => V3 {
  const a = deg * D;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return (v: V3): V3 => {
    const k = dot3(ax, v);
    const cr = cross(ax, v);
    return [v[0] * c + cr[0] * s + ax[0] * k * (1 - c), v[1] * c + cr[1] * s + ax[1] * k * (1 - c), v[2] * c + cr[2] * s + ax[2] * k * (1 - c)];
  };
}

/** Where the solids of his are, for the checks (art/unfinished2_checks.ts): the last one drawn. */
export const UF2_LAST: { prims: Prim[]; piece: Map<Prim, string>; mark: V3 | null; eye: V3 | null; block?: V3; hands?: ({ d: V3; palm: V3; side: V3; wrist: V3 } | null)[] } = { prims: [], piece: new Map(), mark: null, eye: null };

/** THE UNFINISHED at `pose`, seen `view`, turned `yaw`, on a canvas of `size`. */
export function sculptUnfinished2(view: PaintView, pose: Partial<UfPose> = {}, yaw = 45, size: { w: number; h: number; ax: number; ay: number } = UF2_CANVAS): Drawn {
  const Q: UfPose = { ...UF_STAND, ...pose };
  const PLANE_K = PLANE.k;
  const rise = UF2_STYLE.split === 'rise';
  const STATUE = STONES[UF2_STYLE.stone].statue;
  const SHEEN = STONES[UF2_STYLE.stone].sheen;
  const RAW = STONES[UF2_STYLE.stone].raw;
  const WALLROCK = STONES[UF2_STYLE.stone].wall ?? WALLROCK0;
  const BREAK = STONES[UF2_STYLE.stone].brk ?? BREAK0;
  const MARK_U = rise ? 133 : MARK_U0;
  const sc = new Sculpt();
  const { P } = frame(yaw + (Q.turn ?? 0));
  const b = Q.breath * 2.2;
  const glow = Q.glow;
  const crack = Q.crack ?? 0;
  const swing = Q.swing ?? [0, 0, 0];

  // (his body's turn about his waist: pitched forward, turned, tipped; his head's about his neck)
  const cl = Math.cos(Q.lean * D);
  const sl = Math.sin(Q.lean * D);
  const ct = Math.cos(Q.twist * D);
  const st = Math.sin(Q.twist * D);
  const cti = Math.cos(Q.tilt * D);
  const sti = Math.sin(Q.tilt * D);
  const rot = (q: V3): V3 => {
    // tip to his left (about his forward line), pitch forward (about his left line), then turn (about up)
    const l0 = q[1] * cti - q[2] * sti;
    const u0 = q[1] * sti + q[2] * cti;
    const f1 = q[0] * cl + u0 * sl;
    const u1 = -q[0] * sl + u0 * cl;
    return [f1 * ct - l0 * st, f1 * st + l0 * ct, u1];
  };
  const ch = Math.cos(-Q.headUp * D);
  const sh = Math.sin(-Q.headUp * D);
  const cy = Math.cos(Q.headTurn * D);
  const sy = Math.sin(Q.headTurn * D);
  const headRot = (q: V3): V3 => {
    const p: V3 = [q[0] * ch + q[2] * sh, q[1], -q[0] * sh + q[2] * ch];
    return [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]];
  };
  /** A point of his body (his own lengths) where it is now; of his head. */
  const T = (q: V3): V3 => add(add(rot(sub(q, PIV)), PIV), Q.hip);
  const H = (q: V3): V3 => T(add(headRot(sub(q, NECK)), NECK));
  // (his death: all of him pitched forward about the floor under his feet, stiff, a felled statue)
  const fa = (Q.fall ?? 0) * D;
  const cf = Math.cos(fa);
  const sf = Math.sin(fa);
  const W = (q: V3): V3 => P(q[0] * cf + q[2] * sf, q[1], -q[0] * sf + q[2] * cf);
  const TP = (f: number, l: number, u: number): V3 => W(T([f, l, u]));
  const HP = (f: number, l: number, u: number): V3 => W(H([f, l, u]));
  const axesBy = (r: (q: V3) => V3, rf: number, rl: number, ru: number, extra?: (v: V3) => V3): readonly [V3, V3, V3] => {
    const e = extra ?? ((v: V3): V3 => v);
    return [mul(W(r(e([1, 0, 0]))), rf), mul(W(r(e([0, 1, 0]))), rl), mul(W(r(e([0, 0, 1]))), ru)];
  };
  const TX = (rf: number, rl: number, ru: number, extra?: (v: V3) => V3): readonly [V3, V3, V3] => axesBy(rot, rf, rl, ru, extra);
  const HX = (rf: number, rl: number, ru: number, extra?: (v: V3) => V3): readonly [V3, V3, V3] => axesBy((q) => rot(headRot(q)), rf, rl, ru, extra);
  /** (a point of the world back in his body's own lengths: for his painters) */
  const { F: Fw, L: Lw } = frame(yaw + (Q.turn ?? 0));
  const loc = (p: V3): V3 => {
    const f = dot3(p, Fw);
    return [f * cf - p[2] * sf, dot3(p, Lw), f * sf + p[2] * cf];
  };
  const unrot = (q: V3): V3 => {
    const f1 = q[0] * ct + q[1] * st;
    const l0 = -q[0] * st + q[1] * ct;
    const f0 = f1 * cl - q[2] * sl;
    const u0 = f1 * sl + q[2] * cl;
    return [f0, l0 * cti + u0 * sti, -l0 * sti + u0 * cti];
  };
  const onBody = (p: V3): V3 => add(unrot(sub(sub(loc(p), Q.hip), PIV)), PIV);

  // THE TWO HALVES: what is kept of a solid down his middle (his statue's right, his raw left)
  const mid = W(rot([0, 1, 0]));
  const midO = dot3(mid, W(T([0, 0, 0])));
  const midH = W(rot(headRot([0, 1, 0])));
  const midHO = dot3(midH, W(H([0, 0, 0])));
  const rightHalf = [{ n: mid, o: midO }];
  const leftHalf = [{ n: mul(mid, -1) as V3, o: -midO }];
  const rightHead = [{ n: midH, o: midHO }];
  const leftHead = [{ n: mul(midH, -1) as V3, o: -midHO }];

  // WHERE ON A SOLID A POINT IS, in its own lengths and turned with it (a chisel's facet stays on the stone as he moves)
  const frameOf = new Map<Prim, { o: V3; a: V3; b: V3; c: V3; seed: number; half?: V3 }>();
  let seeds = 0;
  const own = (pr: Prim): Prim => {
    let o: V3;
    let a: V3;
    let bb: V3;
    if (pr.k === 'cone') {
      o = pr.a;
      a = norm(sub(pr.b, pr.a));
      bb = norm(cross(a, Math.abs(a[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
    } else if (pr.k === 'tri') {
      o = pr.a;
      a = norm(sub(pr.b, pr.a));
      bb = norm(sub(pr.c, pr.a));
    } else {
      o = pr.c;
      a = norm(pr.axes[0]);
      bb = norm(pr.axes[1]);
    }
    const half: V3 | undefined = pr.k === 'box' ? [Math.hypot(...pr.axes[0]), Math.hypot(...pr.axes[1]), Math.hypot(...pr.axes[2])] : undefined;
    frameOf.set(pr, { o, a, b: bb, c: norm(cross(a, bb)), seed: ++seeds, half });
    return pr;
  };
  const ownAt = (h: Hit): { q: V3; seed: number } => {
    const fr = frameOf.get(h.prim);
    if (!fr) return { q: h.p, seed: 0 };
    const v = sub(h.p, fr.o);
    return { q: [dot3(v, fr.a), dot3(v, fr.b), dot3(v, fr.c)], seed: fr.seed };
  };

  // THE LIGHT ON A WAY THE SKIN FACES (as dev/sculpt.ts lights it): for a plane the carver cut, its own way and not the curve's
  const VR = viewOf(view).rows;
  const nlOf = (n: V3): number => {
    const a = VR[0][0] * n[0] + VR[0][1] * n[1] + VR[0][2] * n[2];
    const c = VR[1][0] * n[0] + VR[1][1] * n[1] + VR[1][2] * n[2];
    const e = VR[2][0] * n[0] + VR[2][1] * n[1] + VR[2][2] * n[2];
    return (a * -0.52 + c * -0.62 + e * 0.59) / (Math.hypot(a, c, e) || 1);
  };
  /** The skin's way made one of a few, on the solid's own lines: the curve cut in planes. */
  const planed = (h: Hit, k: number): number => {
    const fr = frameOf.get(h.prim);
    if (!fr) return h.tone;
    const n = h.n;
    const x = Math.round(dot3(n, fr.a) * k) / k;
    const y = Math.round(dot3(n, fr.b) * k) / k;
    const z = Math.round(dot3(n, fr.c) * k) / k;
    const nq = norm(add(add(mul(fr.a, x), mul(fr.b, y)), mul(fr.c, z)), n);
    return clamp(h.tone + toneOf(nlOf(nq)) - toneOf(h.nl), 0, 4);
  };
  // A CHISEL'S FACETS: the nearest of a scatter of points, a cell `s` across; its number and how near the next is
  const facet = (q: V3, s: number, seed: number): { id: number; edge: number } => {
    const x = q[0] / s;
    const y = q[1] / s;
    const z = q[2] / s;
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    let d1 = 9;
    let d2 = 9;
    let id = 0;
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const cx = xi + i;
      const cy2 = yi + j;
      const cz = zi + k;
      const px = cx + hash3(cx, cy2, cz, seed + 1);
      const py = cy2 + hash3(cx, cy2, cz, seed + 2);
      const pz = cz + hash3(cx, cy2, cz, seed + 3);
      const d = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
      if (d < d1) {
        d2 = d1;
        d1 = d;
        id = cx * 73 + cy2 * 151 + cz * 283 + seed * 17;
      } else if (d < d2) d2 = d;
    }
    return { id, edge: Math.sqrt(d2) - Math.sqrt(d1) };
  };

  // THE CULT'S MARK on his chest, burning: its core (sockets, nose, mouth), its outline, the skull's face cut back
  const markAt = (l: number, u: number): 'core' | 'edge' | 'face' | null => {
    const x = l / MARK_K;
    const y = (u - MARK_U) / MARK_K;
    const at = shriekAt(x, y);
    if (at === 'dark') return 'core';
    const e = 0.075;
    if (at === 'bone') {
      for (const [dx, dy] of [[e, 0], [-e, 0], [0, e], [0, -e]]) if (shriekAt(x + dx, y + dy) === null) return 'edge';
      return 'face';
    }
    return null;
  };
  const FIRE = glow > 0.15 ? EYE : EMBER;
  const fire = (k: number): string => FIRE[clamp(Math.round(k + (glow > 1 ? 1 : 0)), 0, 4)];
  // (the cracks of the fire through his raw side: lines out from the mark, wandering)
  const veinPaths: V3[][] = [];
  {
    const seedsV: [number, number, number, number][] = [
      // from (l, u), heading (dl, du), its length
      [10, 160, 0.9, 0.5],
      [12, 140, 1, -0.35],
      [8, 132, 0.4, -1],
      [12, 166, 0.7, 0.9],
    ];
    seedsV.forEach(([l0, u0, dl, du], i) => {
      const pts: V3[] = [[0, l0, u0]];
      let l = l0;
      let u = u0;
      let a = Math.atan2(du, dl);
      for (let k = 0; k < 9; k++) {
        a += (hash(i, k, 41) - 0.5) * 0.9;
        l += Math.cos(a) * 6;
        u += Math.sin(a) * 6;
        pts.push([0, l, u]);
      }
      veinPaths.push(pts);
    });
  }
  const veinAt = (l: number, u: number): number => {
    let best = 99;
    for (const pts of veinPaths) {
      for (let k = 1; k < pts.length; k++) {
        const a = pts[k - 1];
        const c = pts[k];
        const dl = c[1] - a[1];
        const du = c[2] - a[2];
        const L2 = dl * dl + du * du;
        const t = clamp(((l - a[1]) * dl + (u - a[2]) * du) / L2, 0, 1);
        const d = Math.hypot(l - a[1] - dl * t, u - a[2] - du * t) / (1 - k / (pts.length + 2));
        if (d < best) best = d;
      }
    }
    return best;
  };

  // HIS MATERIALS
  const mat = (m: Mat): number => sc.mat(m);
  const chestPaint = (h: Hit, isRaw: boolean): string | null => {
    const tag = h.prim.tag ?? '';
    if (!tag.startsWith('chest') && !tag.startsWith('belly')) return null;
    const [f, l, u] = onBody(h.p);
    if (f < 16) return null;
    const m = markAt(l, u);
    if (m === 'core') return fire(u > MARK_U - 4 ? 4 : 3);
    if (m === 'edge') return fire(2);
    if (m === 'face') return glow > 0.15 ? (h.tone >= 2 ? EYE[0] : '#4e0c26') : (isRaw ? RAW : STATUE)[clamp(h.tone - 1, 0, 4)];
    // (the fire's own light on the stone about the mark)
    if (glow > 0.15 && Math.abs(l) < MARK_K * 1.15 && u > MARK_U - MARK_K * 1.5 && u < MARK_U + MARK_K * 1.3) {
      const d = Math.hypot(l / (MARK_K * 1.15), (u - MARK_U + 2) / (MARK_K * 1.45));
      if (d < 1 && d > 0.72 && hash(Math.floor((h.x - (size.ax - 300)) / 2), Math.floor((h.y - (size.ay - 420)) / 2), 5) < 0.4) return EYE[0];
    }
    return null;
  };
  // (the seam down his middle where the carvers stopped, and its row of drill holes on the raw side)
  const seamPaint = (h: Hit): string | null => {
    const tag = h.prim.tag ?? '';
    if (!tag.startsWith('chest') && !tag.startsWith('belly') && !tag.startsWith('pelvis')) return null;
    const [f, l, u] = onBody(h.p);
    if (f < 10 || l < 0 || rise) return null;
    if (l > 2.2 && l < 5.4 && u > 90 && u < 182 && Math.abs(((u + 2) % 8) - 4) < 1.4 && markAt(l, u) === null) return UF2_INK;
    return null;
  };
  const statue = mat({
    ramp: STATUE,
    crease: 0.36,
    paint: (h) => {
      const c = chestPaint(h, false);
      if (c) return c;
      if (crack > 0) {
        const { q, seed } = ownAt(h);
        const fc = facet(q, 9, seed + 300);
        if (fc.edge < 0.08 && hash(fc.id, 1, 3) < crack) return glow > 0.5 ? EYE[2] : UF2_INK;
      }
      const tag = h.prim.tag ?? '';
      if (tag === 'chestR' || tag === 'bellyR' || tag === 'backR') {
        // (the carver's lines: the chest's lower edge, the ridges of the belly, the flank's line, the edge of the back's wing)
        const [f, l, u] = onBody(h.p);
        const pecEdge = 150 - (l + 2) * 0.22 - ((l + 22) / 20) ** 2 * 4;
        const grooves =
          (l < -1 && l > -44 && f > 8 && Math.abs(u - pecEdge) < 1.1) ||
          (l < -2 && l > -19 && f > 18 && (Math.abs(u - 110) < 0.9 || Math.abs(u - 122) < 0.9)) ||
          (u > 98 && u < 134 && f > 14 && Math.abs(l + 19 + (u - 98) * 0.08) < 0.9) ||
          (u > 104 && u < 146 && f > -4 && f < 22 && Math.abs(l + 34 + (u - 104) * 0.18) < 1.0) ||
          // (the spine's groove down the back, the shoulder blade's edge)
          (f < -8 && l < -0.5 && l > -3.2 && u > 104 && u < 176) ||
          (f < -12 && l < -8 && Math.abs(Math.hypot((l + 24) / 15, (u - 160) / 17) - 1) < 0.07);
        if (grooves) return STATUE[clamp(h.tone - 2, 0, 4)];
      }
      if (tag === 'beard') {
        // (stiff carved ringlets: rows of curls down it)
        const { q } = ownAt(h);
        const row = Math.floor((q[2] + 20) / 4.2);
        const x = q[1] + (row % 2) * 2.2;
        if (((x % 4.4) + 4.4) % 4.4 < 1.0 || ((q[2] + 20) % 4.2) < 0.9) return STATUE[clamp(h.tone - 1, 0, 4)];
      }
      if (tag === 'kilt') {
        // (stiff pleats: a dark cut every few degrees round)
        const [f, l] = onBody(h.p);
        const ang = Math.atan2(l, f) / D;
        if (Math.abs(((ang + 360) % 11) - 5.5) > 4.4) return STATUE[clamp(h.tone - 1, 0, 4)];
      }
      if (tag === 'belt' || tag === 'crown' || tag === 'bracer') {
        // (a carved band: its edges cut, a row of studs along it)
        const { q } = ownAt(h);
        const along = tag === 'bracer' ? q[0] : Math.atan2(q[1], q[0]) * 30;
        if (Math.abs(q[tag === 'bracer' ? 1 : 2]) > (tag === 'bracer' ? 99 : 2.4)) return STATUE[clamp(h.tone - 1, 0, 4)];
        if (((along % 7) + 7) % 7 < 1.3) return STATUE[clamp(h.tone - 1, 0, 4)];
      }
      if (tag === 'panel') {
        const { q } = ownAt(h);
        if (Math.abs(q[1]) > 7 || Math.abs(q[2]) > 15) return STATUE[clamp(h.tone - 1, 0, 4)];
      }
      // (carved in broad planes and polished: each plane its own tone, crisp where two meet; a fine grain in the granite)
      const { q, seed } = ownAt(h);
      let tone = PLANE_K > 0 ? planed(h, PLANE_K) : h.tone;
      if (hash(Math.floor(q[0] / 1.3), Math.floor(q[1] / 1.3) * 7 + Math.floor(q[2] / 1.3) * 13, seed + 9) < 0.04) tone = clamp(tone + (tone > 2 ? -1 : 1), 0, 4);
      if (tone === 4 && h.nl > 0.985) return SHEEN;
      return STATUE[tone];
    },
  });
  const raw = mat({
    ramp: RAW,
    crease: 0.3,
    paint: (h) => {
      const c = chestPaint(h, true) ?? seamPaint(h);
      if (c) return c;
      const tag = h.prim.tag ?? '';
      // (cracks of the fire through the raw side of his body)
      if (tag.startsWith('chest') || tag.startsWith('belly') || tag.startsWith('back')) {
        const [f, l, u] = onBody(h.p);
        if (f > -6 && (rise ? Math.abs(l) > 4 : l > 4)) {
          const d = veinAt(rise ? Math.abs(l) : l, u);
          const wob = Math.sin(u * 0.9 + l * 0.6) * 0.4;
          if (d + wob < 0.9) return fire(d < 0.45 ? 3 : 2);
          if (d + wob < 1.6 && glow > 0.15) return EYE[0];
        }
      }
      // (HEWN IN CLEAN PLANES, as the quarry's own stone is cut: each plane one tone; on some, the drill's marks in a row, as on the
      // cliff's face; his word, 8 Dec 2026: “I don’t like that the rocks are kinda lumpy and don’t match the wall behind him.”)
      const { q, seed } = ownAt(h);
      if (crack > 0) {
        const fc = facet(q, 9, seed + 300);
        if (fc.edge < 0.08 && hash(fc.id, 1, 3) < crack) return glow > 0.5 ? EYE[2] : UF2_INK;
      }
      const tone = planed(h, 1.7);
      const n = h.n;
      const plane = Math.round(n[0] * 1.7) * 7 + Math.round(n[1] * 1.7) * 3 + Math.round(n[2] * 1.7);
      if (tone > 0 && hash(plane, seed, 13) < 0.45) {
        const along = q[0] + q[1] * 0.3;
        const k = ((along % 9) + 9) % 9;
        if (k < 1.1 && ((q[2] % 14) + 14) % 14 < 8) return RAW[tone - 1];
      }
      return RAW[tone];
    },
  });
  const brk = mat({
    ramp: BREAK,
    crease: 0.25,
    paint: (h) => {
      // (a broken face: sharp little planes, no chisel's marks)
      return BREAK[planed(h, 1.7)];
    },
  });
  const wallPaint = (h: Hit): string | null => {
    const fr = frameOf.get(h.prim);
    const { q, seed } = ownAt(h);
    const wf = Q.wallFire ?? 0;
    if (wf > 0) {
      const fc = facet(q, 15, seed + 400);
      if (fc.edge < 0.05 && hash(fc.id, 5, 1) < wf * 0.6) return fire(fc.edge < 0.02 ? 3 : 2);
      if (wf > 0.3 && fc.edge < 0.1 && hash(fc.id, 5, 1) < wf * 0.6) return EYE[0];
    }
    // (which way it looks, his own lengths: up, down, or a face; a slab flung and tumbling keeps its courses on its own lines)
    const n = h.n;
    const nf = dot3(n, Fw);
    const nl = dot3(n, Lw);
    const nu = n[2];
    if (nu > 0.55) {
      // (its top: the cliff's bare stone, lit, a few chips in it)
      return hash(Math.floor(q[0] / 2), Math.floor(q[1] / 2), seed) < 0.12 ? CLIFF.face : nu > 0.8 ? CLIFF.ledge : CLIFF.lit;
    }
    if (nu < -0.5) return CLIFF.under;
    // (a face: the cliff's flat stone, lighter turned to the light; its courses' ledges; the drill's marks hanging from each)
    const up = fr ? dot3(sub(h.p, fr.o), fr.c) * 0 + loc(h.p)[2] : loc(h.p)[2];
    const u = up;
    const c = ((u % CLIFF.course) + CLIFF.course) % CLIFF.course;
    if (c > CLIFF.course - 1.6) return CLIFF.ledge;
    if (c > CLIFF.course - 3.4) return CLIFF.dark;
    const tl = Math.hypot(nf, nl) || 1;
    const p0 = loc(h.p);
    const across = (p0[0] * -nl + p0[1] * nf) / tl;
    const k = Math.floor((across + 400) / 11);
    const dx = (((across + 400) % 11) + 11) % 11;
    const drop = 8 + hash(k, Math.floor(u / CLIFF.course), 7) * 14;
    if (dx < 1.2 && c > CLIFF.course - 3.4 - drop && hash(k, 3, 7) < 0.75) return CLIFF.drill;
    if (h.tone <= 0) return CLIFF.dark;
    return h.nl > 0.35 ? CLIFF.lit : nf > 0.5 ? CLIFF.face : CLIFF.shade;
  };

  const iron = mat({ ramp: IRON, crease: 0.2 });
  const rope = mat({
    ramp: ROPE,
    paint: (h) => {
      // (its twist: a stripe winding round it)
      const { q } = ownAt(h);
      const s = (q[0] * 0.9 + Math.atan2(q[2], q[1]) * 2.2) / 3;
      return s - Math.floor(s) < 0.3 ? ROPE[clamp(h.tone - 1, 0, 4)] : null;
    },
  });
  const eye = mat({ ramp: FIRE, paint: (h) => (h.tone >= 2 ? fire(4) : fire(2)) });
  const keep = (pr: Prim, piece: string): Prim => {
    UF2_LAST.piece.set(pr, piece);
    return own(pr);
  };
  UF2_LAST.prims = sc.prims;
  UF2_LAST.piece = new Map();
  UF2_LAST.mark = null;
  UF2_LAST.eye = null;
  UF2_LAST.block = undefined;

  // A RAW BLOCK: a box, its edges a little rounded, turned a touch off true (hewn, not built)
  const hewn = (m: number, piece: string, c: V3, axes0: readonly [V3, V3, V3], half: V3, round: number, blend: number, tag: string, cuts?: { n: V3; o: number }[]): Box => {
    const pr = sc.box(m, piece, c, [mul(norm(axes0[0]), half[0]), mul(norm(axes0[1]), half[1]), mul(norm(axes0[2]), half[2])], round, blend, { tag, cuts });
    keep(pr, piece);
    return pr;
  };
  const jig = (i: number, deg: number): ((v: V3) => V3) => {
    const ax = norm([hash(i, 1, 51) - 0.5, hash(i, 2, 51) - 0.5, hash(i, 3, 51) - 0.5]);
    return spinAbout(ax, (hash(i, 4, 51) - 0.5) * 2 * deg);
  };

  /** (each hand's lines and wrist as drawn, right then left: what he holds is fixed in them) */
  const HANDS: ({ d: V3; palm: V3; side: V3; wrist: V3 } | null)[] = [null, null];
  UF2_LAST.hands = HANDS;
  if (!Q.gone) {
  // =========================================================================================================================
  // HIS BODY: the trunk in two halves. Its masses: the pelvis, the belly, the great chest, the hump of his back and shoulders.
  const trunk: [string, V3, V3, number][] = [
    ['pelvis', [0, 0, 96], [24, 36, 18], 6],
    ['belly', [5, 0, 118], [24, 30, 20], 8],
    ['chest', [5, 0, 152 + b * 0.5], [33, 52, 32], 9],
    ['back', [-16, 0, 164 + b * 0.5], [26, 48, 17], 9],
    ['back', [-9, 0, 177 + b * 0.6], [16, 22, 10], 7],
  ];
  for (const [tag, c, r, bl] of trunk) {
    if (rise) {
      // (RISING FROM THE BLOCK: the chest and the back carved, whole; the belly and the hips still the raw block, bigger)
      if (tag === 'chest' || tag === 'back') keep(sc.ell(statue, 'trunk', TP(...c), TX(r[0], r[1], r[2]), bl, { tag: `${tag}R` }), 'trunk');
      else keep(sc.ell(raw, 'trunk', TP(c[0] + 1, c[1], c[2] - 2), TX(r[0] * 1.12, r[1] * 1.12, r[2] * 1.1), bl, { tag: `${tag}L` }), 'trunk');
      continue;
    }
    keep(sc.ell(statue, 'trunk', TP(...c), TX(r[0], r[1], r[2]), bl, { tag: `${tag}R`, cuts: rightHalf }), 'trunk');
    // (the raw side bigger: the stone the carvers never took off)
    keep(sc.ell(raw, 'trunk', TP(c[0] + 1, c[1], c[2]), TX(r[0] * 1.05, r[1] * 1.04, r[2] * 1.04), bl, { tag: `${tag}L`, cuts: leftHalf }), 'trunk');
  }
  if (rise) {
    // THE CARVED KING'S BODY: both sides of the chest's slab, the backs' wings
    for (const sd of [-1, 1]) {
      keep(sc.ell(statue, 'trunk', TP(31, sd * 22, 158 + b), TX(8.5, 25, 13, spinAbout([1, 0, 0], sd * 10)), 4, { tag: 'chestR' }), 'trunk');
      keep(sc.ell(statue, 'trunk', TP(-8, sd * 42, 152 + b * 0.4), TX(17, 14, 25, spinAbout([1, 0, 0], -sd * 14)), 6, { tag: 'backR' }), 'trunk');
    }
    // (WHERE THE CHISEL STOPPED: the raw block's edge, ragged round his waist, lumps of it standing proud of the carved chest)
    for (let i = 0; i < 9; i++) {
      const a0 = (-150 + i * 37.5) * D;
      const c: V3 = [5 + Math.cos(a0) * 27, Math.sin(a0) * 40, 131 + (hash(i, 3, 61) - 0.5) * 10];
      hewn(raw, 'trunk', TP(...c), TX(1, 1, 1, jig(100 + i, 24)), [9 + hash(i, 1, 61) * 5, 10 + hash(i, 2, 61) * 6, 7 + hash(i, 4, 61) * 5], 3, 4, 'bellyL');
    }
    for (const sd of [-1, 1]) hewn(raw, 'trunk', TP(6, sd * 22, 110), TX(1, 1, 1, jig(sd > 0 ? 2 : 5, 9)), [25, 19, 19], 7, 6, 'bellyL');
    hewn(raw, 'trunk', TP(0, 0, 92), TX(1, 1, 1, jig(6, 7)), [27, 40, 17], 8, 6, 'pelvisL');
  } else {
    // THE STATUE'S SIDE: carved as a hero is: the chest's slab, the shoulder, the ridges of the belly, the flank, the back's wing
    keep(sc.ell(statue, 'trunk', TP(31, -22, 158 + b), TX(8.5, 25, 13, spinAbout([1, 0, 0], -10)), 4, { tag: 'chestR', cuts: rightHalf }), 'trunk');
    for (const [k, u] of [[0, 104], [1, 116], [2, 128]] as const) {
      keep(sc.ell(statue, 'trunk', TP(28.5 - k * 0.8, -9.5, u + b * 0.3), TX(6.4, 8.6, 5.4), 1.2, { tag: 'bellyR', cuts: rightHalf }), 'trunk');
    }
    keep(sc.ell(statue, 'trunk', TP(12, -31, 118), TX(13, 9, 17), 2.5, { tag: 'bellyR' }), 'trunk');
    keep(sc.ell(statue, 'trunk', TP(-8, -42, 150 + b * 0.4), TX(17, 14, 27, spinAbout([1, 0, 0], 14)), 6, { tag: 'backR' }), 'trunk');
    // (THE BELT AND THE KILT, carved on the finished half: a broad belt, a kilt of stiff pleats to the thigh, a panel down the front)
    keep(sc.ell(statue, 'kilt', TP(3, 0, 105), TX(28, 34.5, 5.2), 0.8, { tag: 'belt', cuts: rightHalf }), 'kilt');
    keep(sc.cone(statue, 'kilt', TP(2, 0, 102), TP(2, 0, 80), 34, 38, 1.0, { tag: 'kilt', cuts: rightHalf }), 'kilt');
    keep(sc.box(statue, 'kilt', TP(30, -7, 84), TX(2.2, 9, 17), 1.2, 0.6, { tag: 'panel' }), 'kilt');
    // THE RAW SIDE: hewn blocks, some never cut back at all
    hewn(raw, 'trunk', TP(8, 30, 152 + b * 0.5), TX(1, 1, 1, jig(1, 10)), [29, 25, 30], 7, 7, 'chestL', leftHalf);
    hewn(raw, 'trunk', TP(6, 24, 118), TX(1, 1, 1, jig(2, 9)), [24, 18, 18], 6, 6, 'bellyL', leftHalf);
    keep(sc.ell(raw, 'trunk', TP(-16, 36, 182 + b * 0.5), TX(21, 26, 17, jig(3, 14)), 7, { tag: 'backL' }), 'trunk');
    hewn(raw, 'trunk', TP(-6, 50, 168 + b * 0.5), TX(1, 1, 1, jig(4, 16)), [16, 15, 19], 9, 6, 'backL');
  }
  // (THE ROCK THAT HELD HIM TO THE WALL, broken off: jagged spurs out of his back and his raw shoulder, their broken faces fresh and pale)
  const spurs: [V3, V3, number, number][] = [
    [[-30, 26, 206], [9, 11, 18], 90, 30],
    [[-26, 46, 200], [8, 9, 14], 91, 34],
    [[-36, 8, 196], [7, 9, 12], 92, 30],
    [[-20, 58, 192], [7, 8, 11], 93, 40],
  ];
  for (const [c, hf, i, deg] of spurs) {
    const lean0 = (v: V3): V3 => spinAbout([0, 1, 0], -28)(jig(i, deg)(v));
    hewn(brk, 'trunk', TP(c[0], c[1], c[2] + b * 0.5), TX(1, 1, 1, lean0), hf, 1.2, 1.6, 'spur');
  }
  // (the quarrymen's wedges: iron, driven in a row along the raw shoulder where they meant to split it off)
  for (let i = 0; i < 5; i++) {
    const at: V3 = [-14 + i * 5.5, 40 + i * 4.2, 199 + b * 0.5 - i * 1.6];
    const lean0 = spinAbout([1, 0, 0], 18 + (hash(i, 9, 3) - 0.5) * 14);
    const c = TP(at[0], at[1], at[2]);
    const ax = TX(1, 1, 1, lean0);
    keep(sc.box(iron, 'wedges', add(c, mul(ax[2], 4)), [mul(ax[0], 2.4), mul(ax[1], 1.1), mul(ax[2], 5.5)], 0.6, 0.4, { tag: 'wedge' }), 'wedges');
  }

  // HIS HEAD: sunk low and forward between his shoulders, made big enough to read (a third bigger than his bulk would give it, as
  // the heroes' are). The neck, short and thick.
  const HK = 1.35;
  const hp = (f: number, l: number, u: number): V3 => HP(NECK[0] + (f - NECK[0]) * HK, l * HK, NECK[2] + (u - NECK[2]) * HK);
  const hx = (rf: number, rl: number, ru: number, extra?: (v: V3) => V3): readonly [V3, V3, V3] => HX(rf * HK, rl * HK, ru * HK, extra);
  if (rise) keep(sc.cone(statue, 'trunk', TP(8, 0, 180 + b * 0.6), hp(20, 0, 192), 16.5, 15.5, 5, { tag: 'neck' }), 'trunk');
  else {
    keep(sc.cone(statue, 'trunk', TP(8, 0, 180 + b * 0.6), hp(20, 0, 192), 16, 15, 5, { tag: 'neck', cuts: rightHalf }), 'trunk');
    keep(sc.cone(raw, 'trunk', TP(8, 0, 180 + b * 0.6), hp(20, 0, 192), 17, 16, 5, { tag: 'neck', cuts: leftHalf }), 'trunk');
  }
  // (the carved face: the skull, the heavy brow, the eyes' deep sockets and their fire, the cheeks, the nose, the hard jaw, the mouth
  // turned down, the beard carved in stiff ringlets; rising from the block it is whole, split down the middle it is half)
  const cutH = rise ? undefined : rightHead;
  const sides = rise ? [-1, 1] : [-1];
  keep(sc.ell(statue, 'head', hp(26, 0, 199), hx(15, 13.5, 16.5), 3, { tag: 'skull', cuts: cutH }), 'head');
  for (const sd of sides) {
    keep(sc.cone(statue, 'head', hp(37.5, sd * 0.5, 204.5), hp(35, sd * 13.5, 206.5), 4.2 * HK, 3.0 * HK, 2.2, { tag: 'brow', cuts: cutH }), 'head');
    keep(sc.ell(statue, 'head', hp(36, sd * 10, 193), hx(6, 5, 5), 2.4, { tag: 'cheek', cuts: cutH }), 'head');
    keep(sc.ell(statue, 'head', hp(39.8, sd * 7.2, 199.4), hx(3.4, 4.2, 2.8), 0.8, { carve: true, cuts: cutH }), 'head');
    keep(sc.ell(eye, 'eye', hp(38.2, sd * 7.2, 199.4), hx(1.9, 3.0, 1.7), 0.2), 'eye');
  }
  keep(sc.cone(statue, 'head', hp(40.5, rise ? 0 : -1.2, 202), hp(43.5, rise ? 0 : -1.2, 193.5), 1.9 * HK, 3.2 * HK, 1.6, { tag: 'nose', cuts: cutH }), 'head');
  keep(sc.box(statue, 'head', hp(33.5, rise ? 0 : -6, 185.5), hx(9.5, rise ? 12 : 7.5, 5.2, spinAbout([0, 1, 0], -10)), 3, 3, { tag: 'jaw', cuts: cutH }), 'head');
  keep(sc.box(statue, 'head', hp(42, rise ? 0 : -4.5, 188.6), hx(3, rise ? 6 : 4.6, 0.7, spinAbout([1, 0, 0], rise ? 0 : 8)), 0.3, 0.4, { carve: true, cuts: cutH }), 'head');
  // (the beard: a carved block of ringlets from the jaw down onto the chest, squared at its end)
  keep(sc.box(statue, 'head', hp(37, 0, 181), hx(5.5, 10.5, 7, spinAbout([0, 1, 0], -18)), 2.4, 1.6, { tag: 'beard', cuts: cutH }), 'head');
  // (THE CROWN, carved: a band at the brow and its points standing up; half of it where he is half carved)
  keep(sc.ell(statue, 'head', hp(25, 0, 207.5), hx(16.2, 14.8, 3.0), 0.6, { tag: 'crown', cuts: cutH }), 'head');
  for (const deg of rise ? [-156, -120, -84, -48, -12, 24, 60, 96, 132] : [-12, -48, -84, -120, -156]) {
    const a0 = deg * D;
    const base = hp(25 + 15 * Math.cos(a0), 13.6 * Math.sin(a0), 209);
    const tall = Math.abs(((deg + 12) / 72) % 1) < 0.01;
    const tip = hp(25 + 16.4 * Math.cos(a0), 15 * Math.sin(a0), tall ? 223 : 218);
    keep(sc.cone(statue, 'head', base, tip, 3.0 * HK, 0.5, 0.6, { tag: 'crown' }), 'head');
  }
  // (where the fire in him shows: his mark and his eye, for the game's lights on the floor about him)
  UF2_LAST.mark = W(T([36, 0, MARK_U]));
  UF2_LAST.eye = hp(38.2, -7.2, 199.4);
  if (!rise) {
    // (the raw half: a lump of the hill, roughed out; a crack where the other eye would be, burning)
    hewn(raw, 'head', hp(27, 2, 198), hx(1, 1, 1, jig(7, 8)), [15 * HK, 13 * HK, 16.5 * HK], 5, 3, 'skullL', leftHead);
    hewn(raw, 'head', hp(32, 6, 186), hx(1, 1, 1, jig(8, 10)), [11 * HK, 10 * HK, 6 * HK], 3, 3, 'jawL', leftHead);
    hewn(raw, 'head', hp(36, 7, 204), hx(1, 1, 1, jig(9, 12)), [6 * HK, 9 * HK, 3.5 * HK], 2, 2, 'skullL', leftHead);
    keep(sc.box(eye, 'eye', hp(39.8, 6.5, 199.2), hx(1.4, 4.4, 0.9, spinAbout([1, 0, 0], 22)), 0.3, 0.2), 'eye');
  }

  // =========================================================================================================================
  // HIS ARMS: long, thick as pillars; the statue's carved, the raw's hewn, each to its hand
  const shoulder = (s: number): V3 => T([2, s * (s > 0 ? 64 : 62), (s > 0 ? 172 : 169) + b * 0.6]);
  const arm = (s: number): void => {
    const hand: V3 = s > 0 ? Q.handL : Q.handR;
    const top = shoulder(s);
    const toHand = norm(sub(hand, top));
    // REAL ARMS (his rulebook's Movement 10, 8 Dec 2026): bent only at the shoulder, the elbow and the wrist, never stretched: a hand
    // set beyond the arm's reach is drawn at the end of the arm reached straight out toward it
    let wrist = sub(hand, mul(toHand, s > 0 ? 13 : 11));
    const most = UPPER + FORE - 0.5;
    if (Math.hypot(...sub(wrist, top)) > most) wrist = add(top, mul(norm(sub(wrist, top)), most));
    const hint: V3 = (s > 0 ? Q.elbowL : Q.elbowR) ?? [-0.45, s * 0.9, -0.1];
    const elbow = bend(top, wrist, UPPER, FORE, rot(hint));
    const piece = s > 0 ? 'armL' : 'armR';
    const fistK = s > 0 ? Q.fistL : Q.fistR;
    const upDir = norm(sub(elbow, top));
    const foDir = norm(sub(wrist, elbow));
    const HF = handFrame(s, upDir, foDir, (s > 0 ? Q.rollL : Q.rollR) ?? 80, (s > 0 ? Q.wristL : Q.wristR) ?? 10);
    HANDS[s > 0 ? 1 : 0] = { ...HF, wrist };
    if (s < 0) {
      // THE STATUE'S ARM: the shoulder's cap, the upper arm, the bicep and its back, the forearm's swell to the wrist
      keep(sc.ell(statue, piece, W(add(top, [0, 0, 2])), [mul(W(upDir), 17), mul(W(norm(cross(upDir, [0, 0, 1]))), 16.5), mul(W(norm(cross(cross(upDir, [0, 0, 1]), upDir))), 16)], 3, { tag: 'delt' }), piece);
      keep(sc.cone(statue, piece, W(top), W(elbow), 16, 12, 5, { tag: 'upper' }), piece);
      const midU = add(top, mul(sub(elbow, top), 0.5));
      const fwd = norm(sub(rot([1, 0, 0]), mul(upDir, dot3(rot([1, 0, 0]), upDir))));
      keep(sc.ell(statue, piece, W(add(midU, mul(fwd, 8))), [mul(W(upDir), 18), mul(W(fwd), 9), mul(W(norm(cross(upDir, fwd))), 11)], 2, { tag: 'bicep' }), piece);
      keep(sc.ell(statue, piece, W(add(midU, mul(fwd, -8))), [mul(W(upDir), 20), mul(W(fwd), 9), mul(W(norm(cross(upDir, fwd))), 11)], 4, { tag: 'tricep' }), piece);
      keep(sc.cone(statue, piece, W(elbow), W(wrist), 13.5, 9.5, 4, { tag: 'fore' }), piece);
      keep(sc.ell(statue, piece, W(add(elbow, mul(foDir, 14))), [mul(W(foDir), 17), mul(W(norm(cross(foDir, [0, 0, 1]))), 13), mul(W(norm(cross(cross(foDir, [0, 0, 1]), foDir))), 12)], 2.5, { tag: 'fore' }), piece);
      keep(sc.cone(statue, piece, W(add(elbow, mul(foDir, FORE * 0.55))), W(add(elbow, mul(foDir, FORE * 0.86))), 13.6, 12.2, 0.6, { tag: 'bracer' }), piece);
      handOf(s, piece, wrist, HF, fistK, false);
    } else {
      // THE RAW ARM: hewn blocks down to a boulder of a fist; the rope snapped and hanging from its wrist
      keep(sc.ell(raw, piece, W(add(top, [-2, 4, 3])), TX(22, 21, 21, jig(11, 20)), 6, { tag: 'delt' }), piece);
      keep(sc.cone(raw, piece, W(top), W(elbow), 18.5, 15.5, 6, { tag: 'upper' }), piece);
      keep(sc.cone(raw, piece, W(elbow), W(wrist), 16.5, 13.5, 5, { tag: 'fore' }), piece);
      // (stone the carvers never took off: a slab jutting from the elbow, a lump along the forearm)
      const upSide = norm(cross(upDir, [0, 0, 1]));
      const foSide = norm(cross(foDir, [0, 0, 1]));
      const foThird = norm(cross(foSide, foDir));
      hewn(raw, piece, W(add(elbow, add(mul(upDir, 2), rot([-9, 4, 0])))), [W(jig(21, 18)(upDir)), W(jig(21, 18)(upSide)), W(jig(21, 18)(norm(cross(upSide, upDir))))], [11, 12, 12], 4, 5, 'upper');
      hewn(raw, piece, W(add(add(elbow, mul(sub(wrist, elbow), 0.5)), mul(foThird, 9))), [W(jig(31, 16)(foDir)), W(jig(31, 16)(foSide)), W(jig(31, 16)(foThird))], [15, 9, 7], 4, 5, 'fore');
      handOf(s, piece, wrist, HF, fistK, true);
      // (the rope: two turns round the wrist, its snapped end hanging and swinging)
      for (let k = 0; k < 2; k++) {
        const c = add(wrist, mul(foDir, -6 - k * 5));
        const r1 = norm(cross(foDir, [0, 0, 1]));
        const r2 = norm(cross(foDir, r1));
        for (let a = 0; a < 8; a++) {
          const a0 = (a / 8) * Math.PI * 2;
          const a1 = ((a + 1) / 8) * Math.PI * 2;
          const p0 = add(c, add(mul(r1, Math.cos(a0) * 13), mul(r2, Math.sin(a0) * 13)));
          const p1 = add(add(c, add(mul(r1, Math.cos(a1) * 13), mul(r2, Math.sin(a1) * 13))), mul(foDir, 1.2));
          keep(sc.cone(rope, 'rope', W(p0), W(p1), 1.9, 1.9, 0.6, { tag: 'rope' }), 'rope');
        }
      }
      let at = add(wrist, add(mul(foDir, -8), [0, 0, -12]));
      let dir = norm(add([0, 0, -1], mul(swing, 0.02)));
      for (let k = 0; k < 6; k++) {
        const next = add(at, mul(norm(add(dir, [hash(k, 1, 77) * 0.2 - 0.1, 0.05, 0])), 7));
        keep(sc.cone(rope, 'rope', W(at), W(next), 1.9, k === 5 ? 1.2 : 1.8, 0.6, { tag: 'rope' }), 'rope');
        at = next;
        dir = norm(add(dir, mul(swing, 0.01 * (k + 1))));
      }
    }
  };
  /**
   * A HAND'S LINES (his rulebook's Movement 10, “Real fists and wrists”): which way its fingers run (`d`), which way its palm faces
   * (`palm`), and across it (`side`), from the forearm, turned about it (`roll`) and bent at the wrist (`flex`, toward the palm).
   */
  function handFrame(s: number, upDir: V3, foDir: V3, roll: number, flex: number): { d: V3; palm: V3; side: V3 } {
    // (the inside of the elbow's bend, square to the forearm; the elbow is never quite straight, so it is always there)
    let inner = sub(mul(upDir, -1), mul(foDir, dot3(mul(upDir, -1), foDir)));
    if (Math.hypot(...inner) < 1e-3) inner = sub(rot([1, 0, 0]), mul(foDir, dot3(rot([1, 0, 0]), foDir)));
    inner = norm(inner);
    const hinge = norm(cross(foDir, inner));
    const r = roll * D;
    let palm = norm(add(mul(inner, Math.cos(r)), mul(hinge, Math.sin(r) * s)));
    const f = Math.max(-70, Math.min(80, flex)) * D;
    const d = norm(add(mul(foDir, Math.cos(f)), mul(palm, Math.sin(f))));
    palm = norm(sub(mul(palm, Math.cos(f)), mul(foDir, Math.sin(f))));
    return { d, palm, side: norm(cross(d, palm)) };
  }
  /**
   * A HAND, never a ball (his rulebook's Movement 10, 8 Dec 2026: “You’re just giving his a circle as a hand and pivoting the mallet
   * as opposed to a hand and a wrist and actually moving like a real arm.”): its palm, four fingers in three joints each curled toward
   * the palm as far as `k` closes it (a fist at 1, spread at 0), the thumb across their front when closed. The statue's carved and
   * smooth; the raw's the same hand roughed out of the block, its fingers hewn square, bigger.
   */
  function handOf(s: number, piece: string, wrist: V3, F: { d: V3; palm: V3; side: V3 }, k: number, rawHand: boolean): void {
    const { d, palm, side } = F;
    const back = mul(palm, -1);
    const z = rawHand ? 1.4 : 1.25;
    // (the thumb's side: away from his middle, the palm turned forward)
    const th = mul(side, -s);
    const r = jig(60 + s, rawHand ? 10 : 0);
    const pc = add(wrist, mul(d, 10 * z));
    if (rawHand) hewn(raw, piece, W(pc), [W(r(d)), W(r(side)), W(r(back))], [10 * z, 11 * z, 6.5 * z], 3, 2, 'fist');
    else keep(sc.box(statue, piece, W(pc), [mul(W(d), 10 * z), mul(W(side), 10.5 * z), mul(W(back), 5 * z)], 3.5, 3, { tag: 'fist' }), piece);
    const seg = (a: V3, b: V3, ra: number, rb: number, i: number): void => {
      // (the raw hand's fingers roughed out as the carvers block in a hand: thick and square-ended; the statue's carved round)
      keep(sc.cone(rawHand ? raw : statue, piece, W(a), W(b), ra, rb, rawHand ? 0.6 : 1.0, { tag: 'finger' }), piece);
      void i;
    };
    // FOUR FINGERS, the index by the thumb to the little one; each joint bent toward the palm, the fingers spread a little when open
    const CURL = [82, 96, 66];
    for (let j = 0; j < 4; j++) {
      const off = (1.5 - j) * 5.4 * z;
      const lenK = j === 3 ? 0.8 : j === 0 ? 0.94 : j === 1 ? 1 : 0.96;
      const spread = (j - 1.5) * -0.1 * (1 - k);
      let at = add(add(wrist, mul(d, 19.5 * z)), mul(th, off));
      let ang = 8 + 4 * (1 - k);
      const lens = [8.5, 6.5, 5];
      const rad = rawHand ? [3.3, 3.1, 2.8] : [3.1, 2.9, 2.5];
      for (let q = 0; q < 3; q++) {
        ang += q === 0 ? CURL[0] * k : CURL[q] * (0.12 + 0.88 * k);
        const a = ang * D;
        const dir = norm(add(add(mul(d, Math.cos(a)), mul(palm, Math.sin(a))), mul(th, spread)));
        const to = add(at, mul(dir, lens[q] * z * lenK));
        seg(at, to, rad[q] * z, rad[Math.min(2, q + 1)] * z * 0.95, j);
        at = to;
      }
    }
    // (closed, the knuckles stand out in a row across the back of the fist)
    if (k > 0.5) {
      for (let j = 0; j < 4; j++) {
        const kn = add(add(add(wrist, mul(d, 19 * z)), mul(th, (1.5 - j) * 5.4 * z)), mul(back, 3.5 * z));
        keep(sc.ell(rawHand ? raw : statue, piece, W(kn), [mul(W(d), 3.4 * z), mul(W(side), 2.8 * z), mul(W(back), 2.8 * z)], 1.0, { tag: 'finger' }), piece);
      }
    }
    // THE THUMB: out from the heel of the palm; spread when open, laid across the front of the curled fingers when closed
    const t0 = add(add(add(wrist, mul(d, 6 * z)), mul(th, 9.5 * z)), mul(palm, 2.5 * z));
    const o1 = norm(add(add(mul(d, 0.65), mul(th, 0.62)), mul(palm, 0.42)));
    const c1 = norm(add(add(mul(d, 0.7), mul(palm, 0.7)), mul(th, 0.1)));
    const o2 = norm(add(add(mul(d, 0.85), mul(th, 0.3)), mul(palm, 0.4)));
    const c2 = norm(add(add(mul(th, -0.92), mul(palm, 0.32)), mul(d, 0.2)));
    const t1 = add(t0, mul(norm(add(mul(o1, 1 - k), mul(c1, k))), 8.5 * z));
    const t2 = add(t1, mul(norm(add(mul(o2, 1 - k), mul(c2, k))), 7 * z));
    seg(t0, t1, (rawHand ? 4.2 : 4) * z, 3.4 * z, 4);
    seg(t1, t2, 3.4 * z, 2.9 * z, 4);
  }
  arm(-1);
  arm(1);

  // =========================================================================================================================
  // HIS LEGS: short and thick, knees bent under his weight; the statue's to a carved foot and its toes, the raw's to a block
  const leg = (s: number): void => {
    const foot: V3 = s > 0 ? Q.footL : Q.footR;
    const hipJ = T([0, s * 30, 92]);
    const ankle: V3 = add(foot, [-2, 0, 17]);
    const knee = bend(hipJ, ankle, THIGH, SHIN, rot([1, s * 0.3, 0]));
    const piece = s > 0 ? 'legL' : 'legR';
    const thDir = norm(sub(knee, hipJ));
    const shDir = norm(sub(ankle, knee));
    if (s < 0 && !rise) {
      keep(sc.cone(statue, piece, W(hipJ), W(knee), 19, 14, 5, { tag: 'thigh' }), piece);
      const midT = add(hipJ, mul(sub(knee, hipJ), 0.45));
      keep(sc.ell(statue, piece, W(add(midT, [8, 0, 0])), [mul(W(thDir), 22), mul(W([1, 0, 0]), 11), mul(W(norm(cross(thDir, [1, 0, 0]))), 15)], 5, { tag: 'quad' }), piece);
      keep(sc.ell(statue, piece, W(add(knee, [5, 0, 0])), [mul(W(shDir), 9), mul(W([1, 0, 0]), 8), mul(W(norm(cross(shDir, [1, 0, 0]))), 10)], 3, { tag: 'knee' }), piece);
      keep(sc.cone(statue, piece, W(knee), W(ankle), 14, 10, 4, { tag: 'shin' }), piece);
      keep(sc.ell(statue, piece, W(add(add(knee, mul(shDir, 15)), [-7, 0, 0])), [mul(W(shDir), 16), mul(W([1, 0, 0]), 9), mul(W(norm(cross(shDir, [1, 0, 0]))), 11)], 4, { tag: 'calf' }), piece);
      // (the foot: its heel, its arch, five toes)
      keep(sc.box(statue, piece, W(add(foot, [6, 0, 6])), [mul(W([1, 0, 0]), 15), mul(W([0, 1, 0]), 10), mul(W([0, 0, 1]), 6)], 4, 3, { tag: 'foot' }), piece);
      keep(sc.ell(statue, piece, W(add(foot, [-6, 0, 7])), [mul(W([1, 0, 0]), 8), mul(W([0, 1, 0]), 9), mul(W([0, 0, 1]), 8)], 3, { tag: 'foot' }), piece);
      for (let i = 0; i < 5; i++) {
        const t0 = add(foot, [19, -8 + i * 4, 3.4]);
        keep(sc.cone(statue, piece, W(t0), W(add(t0, [5 - Math.abs(i - 1) * 0.6, 0, -0.6])), 2.4 - i * 0.18, 2.1 - i * 0.15, 0.8, { tag: 'toe' }), piece);
      }
    } else {
      keep(sc.cone(raw, piece, W(hipJ), W(knee), 23, 18, 6, { tag: 'thigh' }), piece);
      keep(sc.cone(raw, piece, W(knee), W(ankle), 17.5, 14, 5, { tag: 'shin' }), piece);
      hewn(raw, piece, W(add(knee, [7, 2, 1])), [W(jig(61, 14)(thDir)), W(jig(61, 14)([0, 1, 0])), W(jig(61, 14)(norm(cross(thDir, [0, 1, 0]))))], [12, 12, 11], 4, 5, 'thigh');
      const r = jig(80, 6);
      hewn(raw, piece, W(add(foot, [4, 0, 8])), [W(r([1, 0, 0])), W(r([0, 1, 0])), W([0, 0, 1])], [20, 15, 8], 4, 4, 'foot');
    }
  };
  leg(-1);
  leg(1);
  }

  // THE ROCK ABOUT HIM: what he breaks into (his own stone); the wall he is in and what he tears out of it, the cliff's own, on a
  // sculpture of its own (below); and the block he holds
  const scW = new Sculpt();
  const cliff = scW.mat({ ramp: WALLROCK, crease: 0.2, paint: wallPaint });
  /** (an offcut, its faces fresh-cut and paler) */
  const cut = scW.mat({ ramp: BREAK, crease: 0.2, paint: (h) => BREAK[planed(h, 1.7)] });
  let walls = 0;
  for (const r of Q.rubble ?? []) {
    const tumble = spinAbout(norm(r.axis), r.deg);
    const turn0 = spinAbout([0, 0, 1], r.yaw ?? 0);
    const sp = (v: V3): V3 => tumble(turn0(v));
    const ax3: [V3, V3, V3] = [P(...sp([1, 0, 0])), P(...sp([0, 1, 0])), P(...sp([0, 0, 1]))];
    if (r.kind === 'wall' || r.kind === 'brk') {
      const mid = P(r.c[0], r.c[1], r.c[2]);
      const cuts = (r.chamfer ?? []).map((c) => {
        const n = norm(P(...sp(norm(c.n))));
        return { n, o: dot3(n, mid) + c.d };
      });
      const pr = scW.box(r.kind === 'brk' ? cut : cliff, `wall${walls++}`, mid, [mul(ax3[0], r.half[0]), mul(ax3[1], r.half[1]), mul(ax3[2], r.half[2])], 0.8, 0.2, { tag: 'wall', cuts });
      own(pr);
      continue;
    }
    const m = r.kind === 'statue' ? statue : raw;
    if (r.ball) {
      // (rough-hewn: a rounded stone cut flat in many planes, not a ball; the planes turned with it as it rolls)
      const mid = P(r.c[0], r.c[1], r.c[2]);
      const cuts: { n: V3; o: number }[] = [];
      for (let k = 0; k < 9; k++) {
        const a = k * 2.399 + r.seed;
        const z = -0.9 + (k / 8) * 1.8;
        const rr = Math.sqrt(1 - z * z);
        const nl: V3 = [Math.cos(a) * rr, Math.sin(a) * rr, z];
        const n = norm(add(add(mul(ax3[0], nl[0]), mul(ax3[1], nl[1])), mul(ax3[2], nl[2])));
        cuts.push({ n, o: dot3(n, mid) + Math.min(...r.half) * (0.78 + 0.1 * ((k * 7) % 3)) });
      }
      keep(sc.ell(m, 'rubble', mid, [mul(ax3[0], r.half[0]), mul(ax3[1], r.half[1]), mul(ax3[2], r.half[2])], 0.4, { tag: 'rubble', cuts }), 'rubble');
      // (lumps on it, so that it is a rock and not a ball)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.256 + r.seed;
        const d: V3 = [Math.cos(a) * 0.52, Math.sin(a) * 0.52, (k % 2 ? 0.45 : -0.42)];
        const c = add(P(r.c[0], r.c[1], r.c[2]), add(add(mul(ax3[0], d[0] * r.half[0]), mul(ax3[1], d[1] * r.half[1])), mul(ax3[2], d[2] * r.half[2])));
        keep(sc.box(m, 'rubble', c, [mul(ax3[0], r.half[0] * 0.34), mul(ax3[1], r.half[1] * 0.34), mul(ax3[2], r.half[2] * 0.3)], 3, 5, { tag: 'rubble' }), 'rubble');
      }
      continue;
    }
    hewn(m, 'rubble', P(r.c[0], r.c[1], r.c[2]), ax3, r.half, Math.min(2, Math.min(...r.half) * 0.2), 0.4, 'rubble');
  }
  if (Q.block) {
    const h0 = Q.block.half;
    const HR = HANDS[0];
    if (Q.block.held && HR) {
      // (REAL FISTS AND WRISTS: resting on his right palm, out along its fingers; it goes where his hand goes, turned as his wrist is;
      // `rise` short of 1 while it is still being prised up out of the terrace from `c`)
      const inHand = add(add(HR.wrist, mul(HR.d, 12 * 1.25 + GRIP_ALONG)), mul(HR.palm, 5 * 1.25 + h0 * 0.95));
      const k = Q.block.rise ?? 1;
      const c = k >= 1 ? inHand : add(mul(Q.block.c, 1 - k), mul(inHand, k));
      hewn(brk, 'block', W(c), [W(HR.d), W(HR.side), W(HR.palm)], [h0, h0 * 1.05, h0 * 0.95], 2.5, 0.8, 'block');
      UF2_LAST.block = c;
    } else {
      const sp = spinAbout([0, 1, 0], Q.block.deg);
      hewn(brk, 'block', P(...Q.block.c), [P(...sp([1, 0, 0])), P(...sp([0, 1, 0])), P(...sp([0, 0, 1]))], [h0, h0 * 1.05, h0 * 0.95], 2.5, 0.8, 'block');
    }
  }

  const body = draw(sc, view, size.ax, size.ay, size, undefined, Q.rimless || Q.asleep ? null : ENEMY_RIM);
  if (!scW.prims.length) return body;
  // (his pictures kept before the wall's is drawn on the same sheets; then the nearer of the two at each pixel)
  const px = new Px(size.w, size.h);
  px.d.set(body.px.d);
  const z = new Float32Array(body.z);
  const stuff = new Int32Array(body.stuff);
  const wall = draw(scW, view, size.ax, size.ay, size, undefined, null);
  for (let i = 0; i < z.length; i++) {
    if (wall.px.d[i * 4 + 3] === 0) continue;
    if (wall.z[i] > z[i] || px.d[i * 4 + 3] === 0) {
      px.d[i * 4] = wall.px.d[i * 4];
      px.d[i * 4 + 1] = wall.px.d[i * 4 + 1];
      px.d[i * 4 + 2] = wall.px.d[i * 4 + 2];
      px.d[i * 4 + 3] = wall.px.d[i * 4 + 3];
      z[i] = wall.z[i];
      stuff[i] = -2;
    }
  }
  return { px, z, stuff, st: body.st };
}

/** Where a point of his (his own lengths) is on his canvas, seen `view` at `yaw`. */
export function unfinishedAt(d: Drawn, yaw: number, q: V3): readonly number[] {
  const { P } = frame(yaw);
  return d.st.at(P(q[0], q[1], q[2]));
}

/** (for the painters) his ramps. */
export const UF2_RAMPS = { statue: STATUE0, raw: RAW0, iron: IRON, rope: ROPE, eye: EYE, ember: EMBER, flame: FLAME, ink: UF2_INK } as const;
export type { Cone, Ell };
