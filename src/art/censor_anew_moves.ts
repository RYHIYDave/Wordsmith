// HOW THE CENSOR PAINTED ANEW MOVES (art/censor_anew.ts paints him): his lists, a move of his fight each (godot/scripts/act2/censor_fight.gd; those of today's kept: strike, redact)
// (art/censor2_moves.ts, godot/scripts/act2/censor.gd), what strikes landing where it strikes today.
// HE IS A MASTER OF ONE STROKE: a long stillness, one breath, the whole tall body into it, stillness again.
//   THE SLASH (`attack`)  sunk and wound right round to his right, the brush laid on the floor behind him, still; a breath; then FROM THE GROUND UP: hips,
//                         back, arm, and last the hair, low across before him from his right to his left and on up over his head; and still, tall, the ink falling
//   STRIKE-THROUGH        his whole body turned away from what he will strike, till he looks at it over his shoulder, the shaft drawn back through his
//                         hands across his breast; then feet, robe and back unwind and all of him is flung down the line after the brush
//   REDACTION             he winds down into his own robe, and goes up off the floor turning once round, the brush laid out wide, the ink wound round him
//                         after it, till it stands over his head; then down with him into the stone
//   THE HUSH              shut like a fan, sunk nearly to the floor, a finger to where his mouth would be; and with the finger still there he turns once
//                         round, the brush out at the end of his arm, and draws the ring himself
//   HIS DEATH             the brush falls; the strokes run down off the nine faces and off his own; they open their eyes; he dries, and cracks
// WHAT HANGS COMES AFTER (`extOf`): hem, knee, sleeves and the brush's hair each a weight on a spring in the hall's own space, stepped 120 times a
// second; the ink that leaves the brush goes the way the hair threw it, a rope that wears through into drops.
import { BRUSH_LONG } from './censor2_sculpt';
import type { CensorPose } from './censor2_sculpt';
import { HAIR, STILL, bodyOf, brushAt, clamp, mixn, sm } from './censor_anew';
import type { CaFrame, Ext } from './censor_anew';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
/** What a beat can say: his pose as art/censor2_sculpt.ts has it, but the brush by its way: `az` degrees to his left of the way he faces, `el` up (past
 * 90, on over his head); `on`: how far his left hand is on the shaft (1: closed round it, `two` along it, 30 a unit). */
export interface Pose {
  hx: number; hy: number; hz: number; lean: number; twist: number; headUp: number; headTurn: number; tilt: number;
  rx: number; ry: number; rz: number; lx: number; ly: number; lz: number; az: number; el: number; grip: number; two: number; on: number;
  finger: number; flare: number; ruff: number; breath: number; crack: number; slump: number; dropped: number; press: number; bare: number; open: number; pale: number; fall: number;
  /** All of him turned on the floor, degrees to his left. */
  spin: number;
  eRx: number; eRy: number; eRz: number; eLx: number; eLy: number; eLz: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2 };

/** HOW HE STANDS: a pillar; the brush in his right hand, its hair by the floor before him. */
export const REST: Pose = {
  hx: 0, hy: 0, hz: 0, lean: 0, twist: 0, headUp: 0, headTurn: 0, tilt: 0, rx: 14, ry: -30, rz: 65, lx: 6, ly: 22, lz: 44, az: -22, el: -66, grip: 0.42, two: -0.5, on: 0,
  finger: 0, flare: 0, ruff: 0.35, breath: 0, crack: 0, slump: 0, dropped: 0, press: 0, bare: 0, open: 0, pale: 0, fall: 0, spin: 0, eRx: -0.7, eRy: -0.12, eRz: -1, eLx: -0.7, eLy: 0.12, eLz: -1,
};
const KEYS = Object.keys(REST) as Key[];
function beats(long: number, list: readonly Beat[], more: Partial<Record<Key, (t: number) => number>> = {}, end: Partial<Pose> = {}): (t: number) => Pose {
  const all: Beat[] = [[0, { ...REST }], ...list, [long, { ...REST, ...end }]];
  const tr = KEYS.map((k) => { let v = REST[k]; return all.map(([t, p, e]): [number, number, Ease] => { if (p[k] !== undefined) v = p[k] as number; return [t, v, e ?? 'io']; }); });
  return (t) => {
    const out = {} as Record<Key, number>;
    KEYS.forEach((k, n) => {
      const pts = tr[n];
      let v = pts[pts.length - 1][1];
      for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, v0] = pts[i - 1], [t1, v1, e] = pts[i]; v = v0 + (v1 - v0) * EASE[e](clamp((t - t0) / Math.max(1e-9, t1 - t0))); break; }
      out[k] = v + (more[k]?.(t) ?? 0);
    });
    return out as Pose;
  };
}
const ramp = (t: number, a: number, b: number): number => sm((t - a) / (b - a));

/** A pose as his body takes it; NO ARM LONGER THAN IT IS: what he holds is brought in to him by as much as a hand is out of reach. */
const REACH = 43;
export function censorOf(q: Pose): CensorPose {
  const way: V3 = [Math.cos(q.az * D) * Math.cos(q.el * D), Math.sin(q.az * D) * Math.cos(q.el * D), Math.sin(q.el * D)];
  const p: CensorPose = {
    breath: q.breath, hip: [q.hx, q.hy, q.hz], lean: q.lean, twist: q.twist, headUp: q.headUp, headTurn: q.headTurn, headTilt: q.tilt, handR: [q.rx, q.ry, q.rz], handL: [q.lx, q.ly, q.lz], brushAt: [0, 0, 0],
    grip: q.grip, twoHand: q.on > 0.98 ? q.two : 0, finger: q.finger, swing: [0, 0, 0], flare: q.flare, ruff: q.ruff, crack: q.crack, slump: q.slump, dropped: q.dropped, rimless: q.fall > 0.35, turn: q.spin,
    elbowR: [q.eRx, q.eRy, q.eRz], elbowL: [q.eLx, q.eLy, q.eLz],
  };
  const { T } = bodyOf(p), sR = T([-0.5, -17.5, 83.5]), sL = T([-0.5, 17.5, 83.5]);
  let h = add(p.handR, p.hip);
  for (let i = 0; i < 30; i++) {
    const r = sub(sR, h), dr = len(r);
    if (dr > REACH) h = add(h, mul(r, (dr - REACH) / dr));
    if (p.twoHand !== 0) { const l = sub(sL, add(h, mul(way, p.twoHand * 30))), dl = len(l); if (dl > REACH) h = add(h, mul(l, (dl - REACH) / dl)); }
  }
  p.handR = sub(h, p.hip);
  p.brushAt = add(p.handR, mul(way, 60));
  let g = add(p.handL, p.hip);
  if (q.on > 0.001) g = lerp3(g, add(h, mul(way, q.two * 30)), sm(q.on));
  const l = sub(sL, g), dl = len(l);
  if (dl > REACH) g = add(g, mul(l, (dl - REACH) / dl));
  p.handL = sub(g, p.hip);
  return p;
}

export interface CaMove {
  long: number; fps: number; n: number; loop?: boolean;
  /** How fast he goes over the floor, his own lengths a second. */
  go?: number;
  /** When the hair throws ink (from, to). */
  throws?: readonly [number, number];
  /** When its point strikes the stone. */
  splash?: number;
  /** The ink it throws leaves the whole length of the hair, combed (censor_anew.ts Ext.strands). */
  combed?: true;
  pose: (t: number) => Pose;
}

// --- STANDING: a breath; the fan stirs; a drop gathers and falls ---------------------------------------------------------------------------------------
const IDLE = 2.4;
const idle: CaMove = {
  long: IDLE, fps: 10, n: 24, loop: true,
  pose: (t) => { const a = (t / IDLE) * Math.PI * 2; return { ...REST, breath: 0.5 + 0.5 * Math.sin(a), hz: 0.7 * Math.sin(a), ruff: 0.35 + 0.05 * Math.sin(a + 1), rz: REST.rz + 0.5 * Math.sin(a), headTurn: 3 * Math.sin(a), tilt: 1.5 * Math.sin(a) }; },
};
// --- HIS GLIDE: no step; leaning into it, the brush across him in both hands, his hem streaming after ---------------------------------------------------------
const WALK = 1.5;
/** How far he goes in a second of these pictures, his own lengths (godot/scripts/act2/censor_fight.gd PACE, in tiles). */
export const PACE = 2.6 * TILE3;
const GLIDE: Partial<Pose> = { lean: 22, hx: 5, headUp: 15, rx: 32, ry: -20, rz: 70, az: 62, el: 34, grip: 0.36, on: 1, two: 0.7, ruff: 0.15, flare: 0.25, eRy: -0.7, eLy: 0.7 };
const walk: CaMove = {
  long: WALK, fps: 12, n: 18, loop: true, go: PACE,
  pose: (t) => {
    const a = (t / WALK) * Math.PI * 2;
    return { ...REST, ...GLIDE, lean: 22 + 1.6 * Math.sin(a * 2), twist: 3 * Math.sin(a), hy: 1.2 * Math.sin(a), hz: 3 + 1.1 * Math.sin(a * 2), rz: 70 + 0.9 * Math.sin(a * 2 + 0.6), el: 34 + 2 * Math.sin(a), breath: 0.5 };
  },
};
const reel: CaMove = {
  long: 0.3, fps: 30, n: 9,
  pose: beats(0.3, [[0.07, { lean: -17, twist: 16, headUp: 14, headTurn: 24, tilt: -10, hx: -7, hz: 2, ruff: 0.8, rx: 18, ry: -34, rz: 62, lx: 16, ly: 32, lz: 60 }, 'out']]),
};
const attack: CaMove = {
  combed: true,
  long: 1.8, fps: 30, n: 54, throws: [0.735, 0.98],
  pose: beats(1.8, [
    // (wound round and down, the brush laid behind him; still)
    [0.36, { hx: -12, hy: -3, hz: -12, lean: 20, twist: -62, headTurn: 54, headUp: 10, rx: -8, ry: -34, rz: 62, az: -150, el: -39, grip: 0.3, two: -0.62, on: 1, ruff: 0.9, flare: 0.35, eRx: -0.3, eRy: -0.8, eRz: 0.3, eLx: 0.3, eLy: 0.2, eLz: -1 }, 'io'],
    // (one breath)
    [0.62, { hz: -13, breath: 0 }, 'lin'],
    [0.7, { hx: -15, hz: -17, lean: 24, twist: -68, headTurn: 58, breath: 1, ruff: 1 }, 'io'],
    // (the hips, then the back, the arm and the hair last: low before him, and up)
    [0.767, { hx: 2, hy: -2, hz: -12, lean: 24, twist: -24, headTurn: 20, rx: 24, ry: -38, rz: 60, az: -56, el: -35, eRx: -0.6, eRz: -0.6 }, 'in'],
    [0.8, { hx: 14, hy: 0, hz: -4, lean: 13, twist: 14, headTurn: -4, headUp: 0, rx: 34, ry: -26, rz: 72, az: 15, el: -25, flare: 1.5 }, 'lin'],
    [0.92, { hx: 21, hy: 3, hz: 6, lean: -2, twist: 44, headTurn: -26, rx: 30, ry: 12, rz: 98, az: 52, el: 24, flare: 2.1 }, 'lin'],
    [1.1, { hx: 20, hy: 5, hz: 13, lean: -14, twist: 62, headTurn: -46, headUp: 6, rx: 10, ry: 30, rz: 120, az: 112, el: 66, ruff: 0.75, flare: 1.7 }, 'out'],
    // (still: as tall as he goes)
    [1.32, { hx: 19, hz: 12, lean: -13, az: 118, el: 70, breath: 0, flare: 0.5 }, 'io'],
    [1.5, { hx: 12, hz: 3, twist: 26, headTurn: -20, lean: -2, rx: 26, ry: 2, rz: 92, az: 40, el: 40, on: 0, ruff: 0.5, two: -0.4 }, 'io'],
  ]),
};
const strike: CaMove = {
  long: 2.2, fps: 30, n: 66, throws: [0.85, 0.93],
  pose: beats(2.2, [
    // (turned away: the weight first, then the back, the head left behind on you)
    [0.34, { hx: -14, hz: -8, lean: 6, spin: -62, twist: -26, headTurn: 74, headUp: 4, rx: 31, ry: -20, rz: 80, az: 64, el: -2, grip: 0.4, two: 0.8, on: 1, ruff: 1, flare: 0.45, eRx: -0.6, eRy: -0.9, eRz: 0.5, eLx: 0.6, eLy: 0.6, eLz: -0.8 }, 'io'],
    [0.7, { hx: -20, hz: -10, breath: 0 }, 'lin'],
    [0.8, { hx: -70, hz: -8, lean: 4, spin: -80, twist: -34, headTurn: 80, rx: 32, ry: -30, rz: 92, az: 84, el: 12, grip: 0.58, two: 0.16, breath: 1 }, 'io'],
    // (everything down the line)
    [0.85, { hx: -8, hz: -10, lean: 20, spin: -30, twist: -16, headTurn: 40, rx: 30, ry: -27, rz: 82, az: 32, el: -7, grip: 0.42, on: 0.97, lx: 30, ly: 8, lz: 70 }, 'in'],
    [0.9, { hx: 22, hz: -10, lean: 36, spin: 6, twist: 26, headTurn: -26, headUp: 20, rx: 40, ry: -27, rz: 82, az: 2, el: -20, grip: 0.3, on: 0, lx: -26, ly: 42, lz: 82, flare: 0.8, ruff: 0.7, eLx: -1, eLy: 0.6, eLz: 0.4 }, 'lin'],
    [0.98, { hx: 28, lean: 39, twist: 36, headTurn: -32 }, 'out'],
    [1.42, { hx: 26, lean: 36, lz: 76, flare: 0.3 }, 'io'],
    [1.8, { hx: 16, hz: -2, lean: 10, spin: 0, twist: 6, headTurn: 0, headUp: 0, rx: 24, ry: -26, rz: 62, az: -10, el: -40, grip: 0.34, lx: 4, ly: 26, lz: 52, ruff: 0.5, flare: 0.1, eLx: -0.7, eLy: 0.12, eLz: -1 }, 'io'],
  ]),
};
const redact: CaMove = {
  long: 2.6, fps: 30, n: 78, throws: [0.36, 0.985], splash: 1.0,
  pose: beats(2.6, [
    // (wound down into his robe, the brush low out at his right)
    [0.2, { hz: -17, lean: 16, spin: -38, twist: -30, headTurn: 40, rx: 4, ry: -48, rz: 60, az: -108, el: -30, grip: 0.32, two: -0.6, on: 0, headUp: 6, flare: 0.5, lx: 20, ly: 10, lz: 72, ruff: 0.7 }, 'io'],
    // (up, off the floor, once round, the brush out wide and climbing)
    [0.45, { hx: 0, hz: 8, lean: -4, spin: 135, twist: 10, headTurn: 10, rx: 8, ry: -54, rz: 88, az: -84, el: 14, ruff: 1, flare: 1, headUp: 0 }, 'lin'],
    [0.72, { hx: -4, hz: 27, lean: -18, spin: 330, twist: 0, headTurn: 0, rx: 14, ry: -12, rz: 118, az: 0, el: 84, on: 1, breath: 0, flare: 0.8, eRx: 0.4, eRy: -1, eRz: 0, eLx: 0.4, eLy: 1, eLz: 0 }, 'lin'],
    [0.88, { hx: -8, hz: 31, lean: -26, spin: 360, headUp: -2, rx: 4, rz: 120, el: 122, breath: 1 }, 'io'],
    // (and down with all of him)
    [0.95, { hx: 6, hz: 14, lean: 14, rx: 38, ry: -14, rz: 104, az: 4, el: 44 }, 'in'],
    [1.0, { hx: 20, hz: -7, lean: 38, headUp: 30, rx: 38, ry: -20, rz: 60, az: 8, el: -42, flare: 1, press: 1, ruff: 0.85, eRz: -0.3, eLz: -0.3 }, 'lin'],
    [1.5, { hx: 18, hz: -8, lean: 39, headUp: 32, flare: 0.5, breath: 0 }, 'out'],
    [2.05, { hx: 6, hz: 2, lean: 10, headUp: 0, rx: 20, ry: -24, rz: 62, az: -16, el: -58, press: 0, ruff: 0.5, flare: 0.1, on: 0, grip: 0.4 }, 'io'],
  ], {}, { spin: 360 }),
};
const hush: CaMove = {
  combed: true,
  long: 2.6, fps: 30, n: 78, throws: [1.0, 1.36],
  pose: beats(2.6, [
    [0.36, { ruff: 0, headUp: -8, lean: 12, lx: 17, ly: 3, lz: 95, finger: 1, hz: -12, eLx: 0.1, eLy: 1, eLz: -0.7, rx: 2, ry: -44, rz: 66, az: -112, el: -34, grip: 0.34, flare: 0.3 }, 'io'],
    [0.84, { hz: -14, breath: 0, twist: -14 }, 'lin'],
    [0.97, { hz: -22, lean: 18, headUp: -12, twist: -40, spin: -24, breath: 1, flare: 0.6, headTurn: 24 }, 'io'],
    // (he draws the ring, all of him turning after the brush; the finger never leaves the bar)
    [1.06, { ruff: 1, hz: -6, lean: 0, headUp: 6, twist: 24, spin: 60, rx: 8, ry: -58, rz: 80, az: -86, el: -10, flare: 1, headTurn: -20 }, 'in'],
    [1.34, { hz: 8, lean: -8, headUp: 14, spin: 300, twist: 14, headTurn: 0, rz: 88, el: 6 }, 'lin'],
    [1.6, { hz: 11, lean: -11, headUp: 16, spin: 360, twist: 0, el: 16, flare: 0.6, breath: 0 }, 'out'],
    [2.0, { hz: 9, el: 12, flare: 0.3 }, 'io'],
    [2.3, { ruff: 0.6, lean: -2, headUp: 0, finger: 0, lx: 10, ly: 26, lz: 58, rx: 16, ry: -34, rz: 66, az: -40, el: -50, hz: 2, flare: 0.1, eLx: -0.7, eLy: 0.12 }, 'io'],
  ], {}, { spin: 360 }),
};
// --- TWO STROKES WITHOUT A STOP: from the ground up; across the floor; and down with all of him ----------------------------------------------------------------
const cross_: CaMove = {
  combed: true,
  long: 2.3, fps: 30, n: 69, throws: [0.555, 0.74], splash: 1.5,
  pose: beats(2.3, [
    [0.24, { hx: -12, hy: -3, hz: -12, lean: 20, twist: -62, headTurn: 54, headUp: 10, rx: -8, ry: -34, rz: 62, az: -150, el: -39, grip: 0.3, two: -0.62, on: 1, ruff: 0.9, flare: 0.35, eRx: -0.3, eRy: -0.8, eRz: 0.3, eLx: 0.3, eLy: 0.9, eLz: -0.2 }, 'io'],
    [0.5, { hx: -15, hz: -17, lean: 24, twist: -68, headTurn: 58, ruff: 1, breath: 1 }, 'out'],
    [0.567, { hx: 2, hy: -2, hz: -12, lean: 24, twist: -24, headTurn: 20, rx: 24, ry: -38, rz: 60, az: -56, el: -35, eRx: -0.6, eRz: -0.6 }, 'in'],
    [0.6, { hx: 14, hy: 0, hz: -4, lean: 13, twist: 14, headTurn: -4, headUp: 0, rx: 34, ry: -26, rz: 72, az: 15, el: -25 }, 'lin'],
    [0.7, { hx: 21, hy: 3, hz: 6, lean: -2, twist: 44, headTurn: -26, rx: 30, ry: 12, rz: 98, az: 52, el: 24, flare: 2.1 }, 'lin'],
    // (and on, in one breath: the swing itself turns him and takes him over the floor)
    [0.88, { ...GLIDE, hy: 0, twist: 10, headTurn: 0, lean: 28, hz: 6, flare: 1.3, ruff: 0.3 }, 'io'],
    [1.12, { lean: 24, hz: 9, twist: 0 }, 'lin'],
    [1.34, { hx: -8, hz: 26, lean: -24, headUp: -2, twist: 0, rx: 6, ry: -12, rz: 119, az: 0, el: 118, two: -0.6, ruff: 1, flare: 0.8, eRx: 0.4, eRy: -1, eRz: 0, eLx: 0.4, eLy: 1, eLz: 0 }, 'io'],
    [1.41, { hx: -10, hz: 29, lean: -28, el: 126 }, 'out'],
    [1.46, { hx: 6, hz: 14, lean: 14, rx: 38, ry: -14, rz: 104, az: 4, el: 44 }, 'in'],
    [1.5, { hx: 20, hz: -7, lean: 38, headUp: 30, rx: 38, ry: -20, rz: 60, az: 8, el: -42, flare: 2, press: 1, ruff: 0.85, eRz: -0.3, eLz: -0.3 }, 'lin'],
    [1.85, { hx: 18, hz: -8, lean: 38, headUp: 32, flare: 0.5 }, 'out'],
    [2.15, { hx: 6, hz: 2, lean: 10, headUp: 0, rx: 20, ry: -24, rz: 62, az: -16, el: -58, press: 0, ruff: 0.5, flare: 0.1, on: 0, grip: 0.4 }, 'io'],
  ]),
};
// --- HE TAKES A WORD: drawn up behind his own shoulder; the brush thrown out at you to the end of his arm, and held there; then up before his mask, and it drinks ---------
const take: CaMove = {
  long: 2.3, fps: 30, n: 69,
  pose: beats(2.3, [
    [0.3, { hx: -12, hz: -7, lean: -8, twist: -46, headTurn: 40, headUp: 4, rx: 6, ry: -40, rz: 92, az: 40, el: 22, grip: 0.36, lx: 26, ly: 20, lz: 84, ruff: 0.8, eLy: 1, eLz: -0.2, flare: 0.3 }, 'io'],
    [0.5, { hx: -15, hz: -9, twist: -52, breath: 1 }, 'lin'],
    [0.58, { hx: 13, hz: -4, lean: 14, twist: 30, headTurn: -20, headUp: 2, rx: 42, ry: -14, rz: 86, az: 0, el: -1, grip: 0.24, lx: -22, ly: 36, lz: 70, eLx: -0.8, eLy: 0.8, eLz: 0.2, ruff: 1, flare: 0.8 }, 'in'],
    [0.98, { hx: 14, lean: 15, flare: 0.25 }, 'out'],
    [1.22, { hx: -4, hz: 5, lean: -10, twist: -4, headUp: 14, headTurn: -14, rx: 24, ry: -28, rz: 94, az: 24, el: 76, grip: 0.4, lx: 22, ly: 30, lz: 88, eLx: 0, eLy: 1, eLz: -0.2 }, 'io'],
    [1.8, { hz: 8, lean: -15, headUp: 20, breath: 0 }, 'io'],
    [2.08, { hx: 0, hz: 1, lean: 0, headUp: 0, headTurn: 0, rx: 20, ry: -30, rz: 72, az: -20, el: -30, ruff: 0.5, lx: 10, ly: 26, lz: 58, eLx: -0.7, eLy: 0.12, eLz: -1 }, 'io'],
  ]),
};
// --- HE STRIKES HIMSELF OUT: the brush brought up across his own breast, and over his own eyes, once ----------------------------------------------------------------------
const SELF: Partial<Pose> = { rx: 36, ry: -24, rz: 96, el: 14, grip: 0.76, lx: 0, ly: 42, lz: 60, eRx: 0, eRy: -1, eRz: 0.2, eLx: -0.6, eLy: 0.8 };
const self_: CaMove = {
  long: 1.2, fps: 30, n: 36,
  pose: beats(1.2, [
    [0.34, { ...SELF, hx: -3, hz: -5, lean: 4, twist: -12, headUp: -8, headTurn: 6, rz: 88, az: 162, el: 10, ruff: 0.4, flare: 0.3 }, 'io'],
    [0.52, { hz: -7, breath: 1 }, 'lin'],
    // (across the mask from his one ear to the other, the head going with it)
    [0.72, { hx: 3, hz: 4, lean: -4, twist: 4, headUp: 4, headTurn: -8, rz: 97, az: 136, el: 14, ruff: 1, flare: 0.7 }, 'in'],
    [1.2, { hz: 5, lean: -7, headTurn: -12, az: 126 }, 'out'],
  ], {}, { ...SELF, hx: 3, hz: 5, lean: -7, twist: 4, headUp: 4, headTurn: -12, rz: 97, az: 126, el: 14, ruff: 1, flare: 0.5 }),
};
// --- BLIND: thrown back out of the light, his sleeve up before his mask; he cannot see where to go ------------------------------------------------------------------------------
const BLIND: Partial<Pose> = { lean: -13, hx: -6, headUp: -20, headTurn: -14, lx: 19, ly: 3, lz: 106, eLx: 0.7, eLy: 0.9, eLz: 0.2, rx: 0, ry: -44, rz: 66, az: -104, el: -24, ruff: 0, flare: 0.5, twist: 10 };
const cover: CaMove = {
  long: 2.8, fps: 15, n: 42,
  pose: beats(2.8, [
    [0.13, { ...BLIND, hx: -12, lean: -20, flare: 0.8 }, 'out'],
    [0.5, { hx: -5, lean: -12, flare: 0.3 }, 'io'],
    [1.1, { hy: 4, twist: 18, lean: -15, headTurn: -20 }, 'io'],
    [1.7, { hy: -3, twist: 2, lean: -10, headTurn: -8, hz: -4 }, 'io'],
    [2.2, { hy: 0, twist: 10, lean: -13, hz: -2 }, 'io'],
    [2.5, { headUp: 0, lz: 80, ly: 20, lean: 2, ruff: 0.6 }, 'io'],
  ]),
};
// --- HE PAINTS A FACE SHUT: his back to everything, up on his toes, one stroke up and one across ---------------------------------------------------------------------------------
const paint: CaMove = {
  long: 1.2, fps: 24, n: 29,
  pose: beats(1.2, [
    [0.26, { hx: -4, hz: -4, lean: 8, twist: -22, rx: 26, ry: -30, rz: 78, az: -34, el: 2, grip: 0.44, lx: 28, ly: 20, lz: 78, eLy: 0.8, eLz: -0.4, ruff: 0.4, flare: 0.2 }, 'io'],
    [0.42, { hx: 12, hz: 7, lean: 16, twist: 20, rx: 40, ry: -14, rz: 98, az: 26, el: 22 }, 'in'],
    [0.6, { hx: 8, hz: 3, twist: -10, rx: 34, ry: -26, rz: 96, az: -22, el: 16 }, 'io'],
    [0.74, { hx: 13, hz: 6, lean: 17, twist: 22, rx: 40, ry: -12, rz: 92, az: 30, el: 4 }, 'in'],
    [0.92, { hx: 12, hz: 4 }, 'out'],
  ]),
};
// --- THE FLOOD: sunk down, the brush set on the stone before his left hand and led round him, all the ink of the hall coming to it; and up with it, as tall as he goes ----------
const flood: CaMove = {
  combed: true,
  long: 3.6, fps: 20, n: 72, throws: [1.98, 2.3],
  pose: beats(3.6, [
    [0.4, { hx: 2, hz: -15, lean: 24, twist: 28, headTurn: -10, headUp: 12, rx: 32, ry: 4, rz: 58, az: 62, el: -40, grip: 0.32, on: 0, lx: -22, ly: 30, lz: 62, eLx: -0.9, eLy: 0.7, eLz: 0, ruff: 0.2, flare: 0.4 }, 'io'],
    [1.1, { hz: -17, spin: 170, flare: 0.7 }, 'lin'],
    [1.86, { hz: -20, lean: 28, spin: 356, flare: 0.8, ruff: 0, breath: 1 }, 'lin'],
    [2.1, { hx: 0, hz: 14, lean: -16, twist: 0, headTurn: 0, headUp: 12, spin: 360, rx: 10, ry: -34, rz: 122, az: -30, el: 74, lx: 10, ly: 40, lz: 112, eLx: 0, eLy: 1, eLz: 0.4, eRx: 0, eRy: -1, eRz: 0.4, ruff: 1, flare: 2 }, 'in'],
    [2.5, { hz: 18, lean: -19, breath: 0, flare: 1.6 }, 'out'],
    [3.0, { hz: 15, flare: 0.4 }, 'io'],
  ], {}, { spin: 360 }),
};
// --- HIS DEATH: every face he painted over is looking at him. The brush falls; the strokes run off the nine and off his own; dry, he cracks; and stands so, till he comes
// off in flakes like old paint (godot/scripts/censor_anew_hall.gd) ----------------------------------------------------------------------------------------------------------------
const DIE = 2.6;
const die: CaMove = {
  long: DIE, fps: 20, n: 52,
  pose: beats(DIE, [
    [0.2, { lean: -14, headUp: 12, headTurn: 14, hx: -6, rx: 20, ry: -36, rz: 58, lx: 18, ly: 30, lz: 66, ruff: 0.9 }, 'out'],
    [0.62, { dropped: 1, lean: -4, headTurn: 0, headUp: -6, bare: 0.25, rx: 18, ry: -30, rz: 62, lx: 20, ly: 22, lz: 64 }, 'in'],
    [1.15, { lean: 8, headUp: -12, bare: 1, open: 0.35, rx: 24, ry: -16, rz: 70, lx: 24, ly: 14, lz: 70, ruff: 0.8 }, 'lin'],
    [1.6, { hz: 8, lean: -22, headUp: 30, open: 1, crack: 0.3, pale: 0.5, rx: 6, ry: -44, rz: 78, lx: 16, ly: 42, lz: 80, eLy: 1, eLz: -0.4, eRy: -1, eRz: -0.4, ruff: 1, flare: 0.5 }, 'out'],
    [2.5, { crack: 1, pale: 1, hz: 9, lean: -24 }, 'lin'],
  ], {}, { bare: 1, open: 1, pale: 1, crack: 1, dropped: 1, ruff: 1, flare: 0.5, hz: 9, lean: -24, headUp: 30, rx: 6, ry: -44, rz: 78, lx: 16, ly: 42, lz: 80, eLy: 1, eLz: -0.4, eRy: -1, eRz: -0.4 }),
};
// --- WITH THE SCULPTURES (godot/scripts/act2/censor_busts.gd, off; baked by themselves: tools/censor_anew_more_bake.ts) ---------------------------------------------------------
// HEADS ROLL: sunk and wound right round behind a row of columns, the brush far back and low; then one flat sweep out of hips, back and arms, over them all, and it is so heavy that it
// drags him on once round before he has it again
const WOUND: Partial<Pose> = { hx: -12, hy: -4, hz: -15, lean: 22, spin: -46, twist: -56, headTurn: 70, headUp: 8, rx: -10, ry: -34, rz: 58, az: -146, el: -27, grip: 0.22, two: -0.6, on: 1, ruff: 1, flare: 0.4, eRx: -0.3, eRy: -0.8, eRz: 0.3, eLx: 0.3, eLy: 0.2, eLz: -1 };
const swept = (t0: number): Beat[] => [
  [t0, { hx: -19, hz: -23, spin: -66, twist: -68, headTurn: 86, lean: 27, breath: 1 }, 'io'],
  [t0 + 0.033, { hx: -6, hz: -16, spin: -34, twist: -30, headTurn: 44, rx: 22, ry: -40, rz: 62, az: -84, el: -16, eRx: -0.6, eRz: -0.6, flare: 1 }, 'in'],
  [t0 + 0.067, { hx: 14, hy: -1, hz: -10, spin: 6, twist: 10, headTurn: -4, rx: 40, ry: -14, rz: 68, az: 2, el: -4, lean: 22, flare: 1.8 }, 'lin'],
  [t0 + 0.1, { hx: 19, hy: 2, hz: -8, spin: 30, twist: 30, headTurn: -28, rx: 36, ry: 4, rz: 71, az: 28, el: 0, flare: 2.2 }, 'lin'],
  [t0 + 0.167, { hx: 20, hy: 6, hz: -3, spin: 84, twist: 48, headTurn: -56, rx: 26, ry: 24, rz: 78, az: 66, el: 8, lean: 10 }, 'lin'],
  // (it has him now: round after it, his heels dragging)
  [t0 + 0.43, { hx: 9, hy: 5, hz: 5, spin: 232, twist: 40, headTurn: -24, az: 98, el: 17, flare: 2.1, lean: -3, breath: 0 }, 'out'],
  [t0 + 0.78, { hx: 2, hy: 0, hz: -6, spin: 344, twist: 10, headTurn: 4, headUp: 4, lean: 12, rx: 24, ry: -20, rz: 68, az: 22, el: -18, flare: 1.1, ruff: 0.7 }, 'io'],
];
export const SWEEP_TOP = 0.967;
const sweep: CaMove = {
  combed: true,
  long: 2.4, fps: 30, n: 72, throws: [SWEEP_TOP + 0.02, SWEEP_TOP + 0.24],
  pose: beats(2.4, [
    [0.42, WOUND, 'io'],
    [0.82, { hx: -16, hz: -20, spin: -60, twist: -64, lean: 26, headTurn: 82, breath: 0 }, 'io'],
    ...swept(SWEEP_TOP),
    [2.08, { hx: 4, hz: -3, spin: 360, twist: 0, headTurn: 0, headUp: 2, lean: 6, rx: 20, ry: -28, rz: 64, az: -18, el: -52, on: 0, ruff: 0.45, flare: 0.3 }, 'io'],
  ], {}, { spin: 360 }),
};
// THE CROSS, OVER THE WHOLE FLOOR: the brush up over his head and driven down into the stone before him; and he goes after it, bent over it, his whole weight on it, the robe flat behind him
const brace: CaMove = {
  combed: true,
  long: 1.2, fps: 30, n: 36, splash: 0.7,
  pose: beats(1.2, [
    [0.34, { hx: -9, hz: 13, lean: -20, headUp: -2, rx: 6, ry: -12, rz: 118, az: 0, el: 114, two: -0.6, on: 1, ruff: 1, flare: 0.7, eRx: 0.4, eRy: -1, eRz: 0, eLx: 0.4, eLy: 1, eLz: 0 }, 'io'],
    [0.6, { hx: -12, hz: 17, lean: -27, el: 124, breath: 1 }, 'io'],
    [0.66, { hx: 6, hz: 4, lean: 16, rx: 38, ry: -14, rz: 100, az: 4, el: 40 }, 'in'],
    [0.7, { hx: 20, hz: -12, lean: 46, headUp: 40, rx: 40, ry: -18, rz: 56, az: 6, el: -40, press: 1, flare: 1.8, ruff: 0.8, eRz: -0.3, eLz: -0.3 }, 'lin'],
    // (and stays in the stone: he rides on it from here, `ride`)
    [0.86, { hx: 21, hz: -14, lean: 50, headUp: 43, rz: 54, az: 5, el: -38, flare: 1.4 }, 'out'],
  ], {}, { hx: 21, hz: -14, lean: 50, headUp: 43, rx: 40, ry: -18, rz: 54, az: 5, el: -36, press: 1, flare: 1.2, ruff: 0.5, two: -0.6, on: 1, eRx: 0.4, eRy: -1, eRz: -0.3, eLx: 0.4, eLy: 1, eLz: -0.3 }),
};
const RIDE = 0.5;
const ride: CaMove = {
  combed: true,
  long: RIDE, fps: 16, n: 8, loop: true, go: 9 * TILE3,
  pose: (t) => { const a = (t / RIDE) * Math.PI * 2; return { ...REST, hx: 22 + 1.5 * Math.sin(a), hy: 1.2 * Math.sin(a * 2), hz: -14 + 1.6 * Math.sin(a * 2), lean: 52 + 1.6 * Math.sin(a * 2 + 1), headUp: 45, twist: 3 * Math.sin(a), rx: 40, ry: -18, rz: 54 + Math.sin(a * 2), az: 5 + 3 * Math.sin(a), el: -35 + 1.5 * Math.sin(a * 2), grip: 0.42, two: -0.6, on: 1, press: 1, flare: 0.6, ruff: 0.25 + 0.06 * Math.sin(a * 2), eRx: 0.4, eRy: -1, eRz: -0.3, eLx: 0.4, eLy: 1, eLz: -0.3 }; },
};
// HE GIVES THEM BODIES: the brush whipped out over his left shoulder and over his right, a rope of ink off it each time; and then his hand comes up, and they come up with it
const fling: CaMove = {
  combed: true,
  long: 2.1, fps: 30, n: 63, throws: [0.36, 0.5],
  pose: beats(2.1, [
    [0.3, { hx: -8, hz: -10, lean: 6, spin: -34, twist: -48, headTurn: 50, rx: -4, ry: -46, rz: 78, az: -132, el: 8, grip: 0.22, on: 0, lx: 26, ly: 18, lz: 74, ruff: 0.8, flare: 0.4, eLy: 1, eLz: -0.2 }, 'io'],
    [0.38, { hx: 8, hz: -2, lean: 4, spin: 26, twist: 40, headTurn: -30, rx: 32, ry: 14, rz: 96, az: 74, el: 34, flare: 1.3, lx: -18, ly: 34, lz: 70 }, 'in'],
    [0.56, { spin: 36, twist: 50, az: 104, el: 46 }, 'out'],
    [0.74, { hx: -4, hz: -8, spin: 40, twist: 56, headTurn: -46, rx: 14, ry: 26, rz: 84, az: 128, el: 14 }, 'io'],
    [0.82, { hx: 8, hz: -1, lean: 2, spin: -24, twist: -30, headTurn: 24, rx: 26, ry: -40, rz: 96, az: -72, el: 32, flare: 1.4, lx: 22, ly: 26, lz: 76 }, 'in'],
    [1.0, { spin: -32, twist: -38, az: -98, el: 42 }, 'out'],
    // (up with them)
    [1.2, { hx: 0, hz: -12, lean: 16, spin: 0, twist: 0, headTurn: 0, headUp: -6, rx: 10, ry: -40, rz: 62, az: -70, el: -40, lx: 30, ly: 20, lz: 48, ruff: 0.4, flare: 0.3 }, 'io'],
    [1.62, { hz: 9, lean: -11, headUp: 10, lx: 24, ly: 34, lz: 108, eLx: 0, eLy: 1, eLz: 0.3, ruff: 1, flare: 0.8, breath: 1 }, 'io'],
    [1.85, { hz: 9, lean: -12 }, 'lin'],
  ]),
};
// HE ROLLS A COLOSSAL HEAD: the brush laid against its temple like a pole, and all of him behind it, slanting, his feet far back: he gives with it, and heaves; again; and the third time it goes, and he
// falls after it, nearly to the floor, and has to catch himself. (`LEAN_T`: it is set; the first heave, the second; it gives; it strikes the floor)
export const LEAN_T = { set: 0.34, one: 0.62, two: 0.98, gives: 1.3, floor: 1.62, long: 2.3 };
const LEANS: Partial<Pose> = { hx: 6, hz: -13, lean: 40, headUp: 34, twist: -8, rx: 34, ry: -16, rz: 70, az: 7, el: -4, grip: 0.74, two: -0.72, on: 1, ruff: 0.7, flare: 0.5, eRx: -0.2, eRy: -1, eRz: 0.1, eLx: -0.2, eLy: 1, eLz: 0.1 };
const lean: CaMove = {
  long: LEAN_T.long, fps: 30, n: Math.round(LEAN_T.long * 30),
  pose: beats(LEAN_T.long, [
    // (up with it, back, and it is set against the stone)
    [0.2, { hx: -8, hz: 2, lean: 2, twist: -20, headUp: 4, headTurn: 12, rx: 14, ry: -26, rz: 80, az: 10, el: 4, grip: 0.74, two: -0.72, on: 1, ruff: 0.9, flare: 0.3, eRx: -0.4, eRy: -1, eRz: 0, eLx: -0.2, eLy: 1, eLz: 0 }, 'io'],
    [LEAN_T.set, { ...LEANS, lean: 24, hx: -2, hz: -6, headTurn: 0 }, 'in'],
    // (he lets himself down behind it, and heaves)
    [LEAN_T.one - 0.12, { hx: -9, hz: -17, lean: 33, headUp: 24, rx: 30, rz: 72, breath: 1, ruff: 0.4 }, 'io'],
    [LEAN_T.one, { ...LEANS, hx: 13, hz: -18, lean: 54, headUp: 46, rz: 73, ruff: 1, flare: 1.1, breath: 0 }, 'in'],
    [LEAN_T.two - 0.14, { hx: -3, hz: -19, lean: 40, headUp: 30, rx: 28, rz: 74, breath: 1, ruff: 0.4, flare: 0.5 }, 'io'],
    [LEAN_T.two, { ...LEANS, hx: 17, hz: -21, lean: 61, headUp: 52, rz: 76, ruff: 1, flare: 1.4, breath: 0 }, 'in'],
    // (all he weighs, and he stays in it)
    [LEAN_T.gives - 0.05, { hx: 20, hz: -23, lean: 64, headUp: 54, rz: 78, twist: -14, flare: 1 }, 'lin'],
    // (it goes, and he after it)
    [LEAN_T.gives + 0.1, { hx: 29, hz: -22, lean: 68, headUp: 52, twist: 14, rx: 40, ry: -10, rz: 56, az: 4, el: -10, flare: 1.8, ruff: 0.8 }, 'in'],
    [LEAN_T.floor - 0.04, { hx: 32, hz: -25, lean: 72, headUp: 56, twist: 18, rz: 47, el: -16, flare: 1.4 }, 'out'],
    // (the floor shakes: he with it; and up)
    [LEAN_T.floor + 0.08, { hx: 24, hz: -17, lean: 58, headUp: 48 }, 'out'],
    [LEAN_T.long - 0.24, { hx: 8, hz: -2, lean: 14, twist: 4, headUp: 8, rx: 26, ry: -26, rz: 66, az: -10, el: -34, grip: 0.42, two: -0.4, on: 0, ruff: 0.5, flare: 0.3 }, 'io'],
  ]),
};
// HIS ENTRANCE (godot/scripts/boss_cines/censor_busts.gd): one more head in a row of heads: sunk down in his robe till the mask is as high as theirs, the fan shut behind it like a hand of
// cards, the slits dark (`fall`: no light in them). The mask turns, alone. He straightens up out of the row; and one stroke, all the way round
const STATUE: Partial<Pose> = { hz: -37, lean: 9, headUp: 3, rx: -10, ry: -21, rz: 60, az: -172, el: -14, grip: 0.3, lx: 6, ly: 19, lz: 58, ruff: 0, flare: 0, fall: 1, eRx: -0.6, eRy: -0.5, eRz: -1, eLx: -0.3, eLy: 0.4, eLz: -1 };
/** (seconds into it: the mask begins to turn; has turned; he begins to rise; stands; the stroke's top) */
export const ROW_T = { turn: 0.2, turned: 0.62, lit: 0.72, rise: 1.0, up: 2.05, top: 2.4, long: 4.0 };
const LOOKS = 46;
const row: CaMove = {
  combed: true,
  long: ROW_T.long, fps: 30, n: Math.round(ROW_T.long * 30), throws: [ROW_T.top + 0.02, ROW_T.top + 0.24],
  pose: ((): ((t: number) => Pose) => {
    const f = beats(ROW_T.long, [
      [0.001, STATUE, 'lin'],
      [ROW_T.turn, {}, 'lin'],
      [ROW_T.turned, { headTurn: LOOKS }, 'io'],
      [ROW_T.lit - 0.02, { fall: 1 }, 'lin'],
      [ROW_T.lit, { fall: 0 }, 'lin'],
      [ROW_T.rise, {}, 'lin'],
      // (slowly: first the back, then the whole length of him, the fan opening; the brush comes up out of the dark behind the columns and goes back)
      [ROW_T.rise + 0.55, { hz: -12, lean: 2, headTurn: 30, ruff: 0.5, headUp: 2 }, 'io'],
      [ROW_T.up, { ...WOUND, hz: 2, lean: 4, spin: -40, headTurn: 62, headUp: 6, el: -20, flare: 0.3 }, 'io'],
      [ROW_T.top - 0.12, { hx: -16, hz: -14, spin: -58, twist: -62, lean: 20, headTurn: 80 }, 'io'],
      ...swept(ROW_T.top),
      [ROW_T.top + 1.1, { hx: 4, hz: -3, spin: 360, twist: 0, headTurn: 0, headUp: 2, lean: 6, rx: 20, ry: -28, rz: 64, az: -18, el: -52, on: 0, ruff: 0.45, flare: 0.3 }, 'io'],
    ], {}, { spin: 360 });
    return (t) => { const p = f(Math.max(0.0011, t)); return p; };
  })(),
};
export const CA_MOVES: Record<string, CaMove> = { idle, walk, reel, attack, strike, redact, hush, die, cross: cross_, take, self: self_, cover, paint, flood, sweep, brace, ride, fling, row, lean };
/** (what came with the busts: baked beside the others, which stay byte for byte: tools/censor_anew_more_bake.ts; `row`, seen from one side only) */
export const CA_MORE = ['sweep', 'brace', 'ride', 'fling', 'row', 'lean'] as const;
export const CA_LISTS = ['idle', 'walk', 'reel', 'attack', 'cross', 'take', 'hush', 'self', 'cover', 'paint', 'flood', 'die'] as const;

// --- WHAT HANGS, AND WHAT IS THROWN ---------------------------------------------------------------------------------------------------------------------------
interface Bit { p: V3; v: V3; t: number; k: number; drop: boolean; r: number; s?: number }
/** The strands of combed ink: where on the hair each leaves it (0: its point), how thick, how long it lasts, seconds. Unequal: two heavy tongues, what runs beside them, and threads. */
const COMB: readonly (readonly [number, number, number])[] = [[0, 1.5, 0.15], [0.12, 5.4, 0.25], [0.29, 2.3, 0.31], [0.37, 1.1, 0.2], [0.5, 4.4, 0.21], [0.66, 1.4, 0.27], [0.76, 2.4, 0.16]];
const EXTS = new Map<CaMove, Ext[]>();
const G = 520;
/** Turned on the floor by `deg`. */
const spun = (v: V3, deg: number): V3 => { const c = Math.cos(deg * D), s = Math.sin(deg * D); return deg ? [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]] : v; };
function extOf(m: CaMove): Ext[] {
  const have = EXTS.get(m);
  if (have) return have;
  // (combed ink runs on a round curve: his pose is asked for four times as often)
  const RATE = m.combed ? 480 : 120, dt = 1 / 240, out: Ext[] = [], lead = m.loop ? m.long * 2 : 0.6;
  const memo = new Map<number, { hip: V3; tip: V3; ax: V3; wr: V3; wl: V3; tw: number }>();
  const at0 = (k: number): { hip: V3; tip: V3; ax: V3; wr: V3; wl: V3; tw: number } => {
    let g = memo.get(k);
    if (!g) {
      const t = k / RATE, p = censorOf(m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long))), B = brushAt(p);
      memo.set(k, (g = { hip: p.hip, tip: B.tip, ax: B.axis, wr: add(p.handR, p.hip), wl: add(p.handL, p.hip), tw: p.twist * 0.55 }));
    }
    return g;
  };
  const at = (t: number): ReturnType<typeof at0> => {
    const a = Math.floor(t * RATE), k = t * RATE - a, g = at0(a), h = at0(a + 1);
    // (turned with him: what hangs is left behind by his turning too)
    const sp = m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long)).spin, q = (v: V3): V3 => spun(v, sp);
    return { hip: q(lerp3(g.hip, h.hip, k)), tip: q(lerp3(g.tip, h.tip, k)), ax: q(norm(lerp3(g.ax, h.ax, k))), wr: q(lerp3(g.wr, h.wr, k)), wl: q(lerp3(g.wl, h.wl, k)), tw: mixn(g.tw, h.tw, k) + sp };
  };
  /** A weight that goes after a place: `k` how hard it is drawn, `c` how the air holds it, `most` how far it may be from it. */
  const mass = (p0: V3, k: number, c: number, most: number): { to: (r: V3) => V3; v: V3 } => {
    let p = p0;
    const me = { v: [0, 0, 0] as V3, to: (r: V3): V3 => {
      me.v = add(me.v, mul(sub(mul(sub(r, p), k), mul(me.v, c)), dt));
      p = add(p, mul(me.v, dt));
      const o = sub(p, r), l = len(o);
      if (l > most) { p = add(r, mul(o, most / l)); const n = mul(o, 1 / l), out1 = dot(me.v, n); if (out1 > 0) me.v = sub(me.v, mul(n, out1 * 0.5)); }
      return sub(p, r);
    } };
    return me;
  };
  const g0 = at(-lead);
  const foot = (g: ReturnType<typeof at0>, k: number): V3 => [g.hip[0] * k, g.hip[1] * k, g.hip[2] * k];
  const X0 = -lead * (m.go ?? 0), w0 = (v: V3): V3 => add(v, [X0, 0, 0]);
  const knee = mass(w0(foot(g0, 0.8)), 150, 15, 12), hem = mass(w0(foot(g0, 0.62)), 62, 12, 24), slR = mass(w0(g0.wr), 130, 11, 13), slL = mass(w0(g0.wl), 130, 11, 13), hair = mass(w0(g0.tip), 900, 34, HAIR * 0.78);
  let a1 = g0.tw, a2 = g0.tw, v1 = 0, v2 = 0, past = g0.tip, press = 0;
  const bits: Bit[] = [], teeth: V3[] = COMB.map(() => g0.tip);
  let next = 0, kk = 0;
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = at(t), X = t * (m.go ?? 0), w = (v: V3): V3 => [v[0] + X, v[1], v[2]];
    const oK = knee.to(w(foot(g, 0.8))), oH = hem.to(w(foot(g, 0.62))), oR = slR.to(w(g.wr)), oL = slL.to(w(g.wl)), oB = hair.to(w(g.tip));
    v1 += ((g.tw - a1) * 160 - v1 * 13) * dt; a1 += v1 * dt;
    v2 += ((a1 - a2) * 60 - v2 * 7) * dt; a2 += v2 * dt;
    const perp = sub(oB, mul(g.ax, dot(oB, g.ax))), end = add(g.tip, perp), vel = mul(sub(end, past), 1 / dt);
    past = end;
    const pz = m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long));
    press += (Math.max(pz.press, clamp((3 - end[2]) / 14) * 0.5) - press) * 0.12;
    if (m.combed) {
      // (from each place of the hair, from its point up, a strand of its own; and drops between them)
      const flows = !!m.throws && t >= m.throws[0] && t <= m.throws[1];
      if (flows) kk++;
      for (let j = 0; j < COMB.length; j++) {
        const f = 1 - COMB[j][0], q = add(sub(g.tip, mul(g.ax, HAIR * (1 - f))), mul(perp, f * f)), go = mul(sub(q, teeth[j]), 1 / dt);
        teeth[j] = q;
        if (!flows) continue;
        const v = mul(go, Math.min(0.42, 330 / Math.max(1, len(go))));
        bits.push({ p: [q[0], q[1], Math.max(2, q[2])], v: add(v, [0, 0, 24]), t, k: kk, drop: false, r: 1, s: j });
        if ((kk + j) % 5 === 0) bits.push({ p: q, v: add(mul(v, 0.8 + 0.7 * hash(kk, j, 91)), [(hash(kk, j, 92) - 0.5) * 120, (hash(kk, j, 93) - 0.5) * 120, 80 * hash(kk, j, 94)]), t, k: kk, drop: true, r: 1.2 + 2.6 * hash(kk, j, 90) ** 2 });
      }
    } else if (m.throws && t >= m.throws[0] && t <= m.throws[1]) {
      const v = mul(vel, Math.min(0.5, 460 / Math.max(1, len(vel))));
      bits.push({ p: [end[0], end[1], Math.max(3, end[2])], v: add(v, [0, 0, 30]), t, k: kk++, drop: false, r: 6.2 });
      for (let z = 0; z < 2; z++) bits.push({ p: end, v: add(mul(v, 0.55 + 0.7 * hash(kk + 500 * z, 1, 91)), [(hash(kk + 500 * z, 2, 91) - 0.5) * 150, (hash(kk + 500 * z, 3, 91) - 0.5) * 150, 90 * hash(kk + 500 * z, 4, 91)]), t, k: kk, drop: true, r: 1.1 + 2.6 * hash(kk + 500 * z, 5, 91) ** 2 });
    }
    if (m.splash !== undefined && t >= m.splash && t < m.splash + dt) for (let i = 0; i < 46; i++) {
      const a = hash(i, 1, 93) * Math.PI * 2, s = 60 + 190 * hash(i, 2, 93);
      bits.push({ p: [end[0] - 6, end[1], 2], v: [Math.cos(a) * s, Math.sin(a) * s, 70 + 190 * hash(i, 3, 93)], t, k: i, drop: true, r: 1.1 + 2.3 * hash(i, 4, 93) ** 1.6 });
    }
    if (t < next / m.fps - 1e-9) continue;
    next++;
    const fly = (b: Bit, age: number): V3 => { const s = (1 - Math.exp(-1.6 * age)) / 1.6; return [b.p[0] + b.v[0] * s, b.p[1] + b.v[1] * s, b.p[2] + b.v[2] * s - 0.5 * G * age * age]; };
    const rope: Ext['rope'] = [], drops: Ext['drops'] = [], spill: Ext['spill'] = [], strands: { p: V3; r: number }[][] = Array.from({ length: m.combed ? COMB.length : 0 }, () => []);
    for (const b of bits) {
      const age = t - b.t, p = fly(b, age);
      // (far out it is no more than a dot: gone)
      if (Math.hypot(p[0], p[1]) > (m === redact || m === hush || m === flood ? 118 : 165) || p[2] > (m === redact ? 178 : 205)) { if (!b.drop) rope.push({ p, r: 0 }); continue; }
      if (b.drop) {
        if (p[2] > 1) drops.push({ p, r: b.r, v: [b.v[0], b.v[1], b.v[2] - G * age] });
        else { const f = Math.max(0, (b.v[2] + Math.sqrt(b.v[2] ** 2 + 2 * G * Math.max(0, b.p[2]))) / G), gone = age - f; if (gone < 0.42 && b.r > 1.2) spill.push({ p: fly(b, Math.min(age, f)), r: b.r * 1.7 * (1 - gone / 0.42) + 0.6 }); }
        continue;
      }
      if (b.s !== undefined) {
        // (each strand its own length; broad where it leaves, one wet band; then gaps between them, then threads, torn; the last of them drops)
        const j = b.s, life = COMB[j][2] * (0.85 + 0.3 * hash(b.k >> 3, j, 95)), u = age / life;
        const torn = p[2] < 0.8 || u >= 1 || hash(b.k >> 1, j, 97) < 0.75 * clamp((u - 0.45) / 0.55) ** 1.2;
        strands[j].push({ p, r: torn ? 0 : 0.45 + COMB[j][1] * (1 - u) ** 0.8 * (0.78 + 0.3 * hash(b.k >> 3, j, 96)) });
        if (torn && p[2] > 1 && age < life + 0.2 && (b.k + j * 3) % 6 === 0) drops.push({ p, r: 1.3 + 1.9 * hash(b.k, j, 98), v: [b.v[0], b.v[1], b.v[2] - G * age] });
        continue;
      }
      // (the rope: thinnest where it wears through, which it does more and more)
      const worn = hash(b.k >> 2, 3, 95), on = age < 0.05 + 0.2 * worn && p[2] > 0.8;
      rope.push({ p, r: on ? b.r * clamp(1 - age / 0.3) ** 0.8 * (0.25 + 0.95 * hash(b.k, 5, 95) ** 1.4) + 0.35 : 0 });
      if (!on && p[2] > 1 && b.k % 4 === 0) drops.push({ p, r: 3 * (0.6 + 0.7 * worn), v: [b.v[0], b.v[1], b.v[2] - G * age] });
    }
    // (standing: a drop gathers at the point and falls)
    if (m === idle || m === walk) {
      const u = ((t / m.long) * (m === idle ? 1 : 1) + 0.2) % 1, f = (u - 0.62) * m.long, z = end[2] + 0.5;
      if (u > 0.35 && u <= 0.62) drops.push({ p: [end[0], end[1], z - 1], r: 1.4 * ramp(u, 0.35, 0.6), v: [0, 0, 0] });
      else if (u > 0.62 && z - 0.5 * G * f * f > 0.8) drops.push({ p: [end[0], end[1], z - 0.5 * G * f * f], r: 1.4, v: [0, 0, -G * f] });
    }
    // (told as he himself has it: the solid is turned with him once more)
    const q = pz, un = (v: V3): V3 => spun(v, -q.spin), lagOf = (a: number): number => clamp(a - q.spin, -75, 75);
    for (const z of rope) z.p = un(z.p);
    for (const S of strands) for (const z of S) z.p = un(z.p);
    for (const z of drops) { z.p = un(z.p); z.v = un(z.v); }
    for (const z of spill) z.p = un(z.p);
    const oh = un(oH);
    const e: Ext = { ...STILL, knee: un(oK), hem: [oh[0], oh[1], clamp(oh[2], -3, 14)], kneeTurn: lagOf(a1), hemTurn: lagOf(a2), slR: un(oR), slL: un(oL), hair: un(perp), splay: clamp(0.75 * press + 0.5 * Math.max(0, len(perp) / HAIR - 0.12)), rope, drops, spill, bare: q.bare, open: q.open, pale: q.pale };
    if (m.combed) e.strands = strands;
    out.push(e);
  }
  EXTS.set(m, out);
  return out;
}

/** Frame `i` of a move: his pose, and what hangs on him there. */
export function frameOf(m: CaMove, i: number): CaFrame {
  const t = i / m.fps, q = m.pose(t), p = censorOf(q), x = { ...extOf(m)[Math.min(i, m.n - 1)] };
  if (m === die && q.slump > 0) {
    // (THE MASK comes down after the robe, turns over once, and lies on it, looking up)
    const { T, F } = bodyOf(p), f = clamp((t - 1.8) / 0.62), h0 = add(T([1, 0, 91]), [4, 0, 15]), a = sm(f) * 74 * D, z = mixn(h0[2], 13, f * f) + (f >= 1 ? 2.2 * Math.max(0, Math.sin(clamp((t - 2.42) / 0.16) * Math.PI)) : 0);
    const fw = F(91);
    x.mask = { c: [mixn(h0[0], 13, f), mixn(h0[1], 3, f), z], f: norm([fw[0] * Math.cos(a), 0.12 * f, Math.sin(a)]), u: norm([-Math.sin(a), 0.25 * f, Math.cos(a)]) };
    // (what ran out of it, on the floor)
    for (let k = 0; k < 7; k++) { const g = ramp(t, 1.5 + 0.1 * k, 2.5); if (g > 0) x.spill = [...x.spill, { p: [Math.cos(k * 0.9) * 34 * (0.7 + 0.4 * hash(k, 1, 97)), Math.sin(k * 0.9) * 40 * (0.7 + 0.4 * hash(k, 2, 97)), 0], r: 15 * g * (0.7 + 0.5 * hash(k, 3, 97)) }]; }
  }
  return { p, x };
}
void cross; void BRUSH_LONG;
