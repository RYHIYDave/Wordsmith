// HOW THE CENSOR PAINTED ANEW MOVES (art/censor_anew.ts paints him): his eight lists, each as long and each blow on the very frame as today's
// (art/censor2_moves.ts, godot/scripts/act2/censor.gd), what strikes landing where it strikes today.
// HE IS A MASTER OF ONE STROKE: a long stillness, one breath, the whole tall body into it, stillness again.
//   THE SLASH (`attack`)  sunk and wound right round to his right, the brush laid on the floor behind him, still; a breath; then FROM THE GROUND UP: hips,
//                         back, arm, and last the hair, low across before him from his right to his left and on up over his head; and still, tall, the ink falling
//   STRIKE-THROUGH        side on, drawn back behind the levelled brush, still; then all of him flung down the line after it
//   REDACTION             he goes up off the floor, the ink stretching from his hem, the brush over his head; then down with him into the stone
//   THE HUSH              shut like a fan, a finger to the bar where his mouth would be; then flung open
//   HIS DEATH             the brush falls; the strokes run down off the nine faces and off his own; they open their eyes; there is nobody in the robe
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
  eRx: number; eRy: number; eRz: number; eLx: number; eLy: number; eLz: number;
}
type Key = keyof Pose;
type Ease = 'io' | 'lin' | 'out' | 'in';
export type Beat = readonly [number, Partial<Pose>, Ease?];
const EASE: Record<Ease, (u: number) => number> = { io: (u) => u * u * (3 - 2 * u), lin: (u) => u, out: (u) => 1 - (1 - u) ** 2.4, in: (u) => u ** 2 };

/** HOW HE STANDS: a pillar; the brush in his right hand, its hair by the floor before him. */
export const REST: Pose = {
  hx: 0, hy: 0, hz: 0, lean: 0, twist: 0, headUp: 0, headTurn: 0, tilt: 0, rx: 14, ry: -30, rz: 65, lx: 6, ly: 22, lz: 44, az: -22, el: -66, grip: 0.42, two: -0.5, on: 0,
  finger: 0, flare: 0, ruff: 0.35, breath: 0, crack: 0, slump: 0, dropped: 0, press: 0, bare: 0, open: 0, pale: 0, fall: 0, eRx: -0.7, eRy: -0.12, eRz: -1, eLx: -0.7, eLy: 0.12, eLz: -1,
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
    grip: q.grip, twoHand: q.on > 0.98 ? q.two : 0, finger: q.finger, swing: [0, 0, 0], flare: q.flare, ruff: q.ruff, crack: q.crack, slump: q.slump, dropped: q.dropped, rimless: q.fall > 0.35,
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
  pose: (t: number) => Pose;
}

// --- STANDING: a breath; the fan stirs; a drop gathers and falls ---------------------------------------------------------------------------------------
const IDLE = 2.4;
const idle: CaMove = {
  long: IDLE, fps: 10, n: 24, loop: true,
  pose: (t) => { const a = (t / IDLE) * Math.PI * 2; return { ...REST, breath: 0.5 + 0.5 * Math.sin(a), hz: 0.7 * Math.sin(a), ruff: 0.35 + 0.05 * Math.sin(a + 1), rz: REST.rz + 0.5 * Math.sin(a), headTurn: 3 * Math.sin(a), tilt: 1.5 * Math.sin(a) }; },
};
// --- HIS GLIDE: no step; upright; the hem behind him; the brush's hair drawn along the floor at his side ----------------------------------------------------
const WALK = 1.5;
export const PACE = 0.8 * TILE3;
const walk: CaMove = {
  long: WALK, fps: 12, n: 18, loop: true, go: PACE,
  pose: (t) => {
    const a = (t / WALK) * Math.PI * 2;
    return { ...REST, lean: 6 + 1.2 * Math.sin(a * 2), twist: 4 * Math.sin(a), hy: 1.3 * Math.sin(a), hz: 1 + 0.9 * Math.sin(a * 2), headUp: -3, ruff: 0.4, rx: 4, rz: 65 + 0.8 * Math.sin(a * 2), az: -118, el: -58, lx: 4 + 2 * Math.sin(a), eRx: -1 };
  },
};
const reel: CaMove = {
  long: 0.3, fps: 30, n: 9,
  pose: beats(0.3, [[0.07, { lean: -17, twist: 16, headUp: 14, headTurn: 24, tilt: -10, hx: -7, hz: 2, ruff: 0.8, rx: 18, ry: -34, rz: 62, lx: 16, ly: 32, lz: 60 }, 'out']]),
};
const attack: CaMove = {
  long: 1.8, fps: 30, n: 54, throws: [0.735, 0.98],
  pose: beats(1.8, [
    // (wound round and down, the brush laid behind him; still)
    [0.36, { hx: -12, hy: -3, hz: -12, lean: 20, twist: -62, headTurn: 54, headUp: 10, rx: -8, ry: -34, rz: 62, az: -150, el: -39, grip: 0.3, two: -0.62, on: 1, ruff: 0.9, flare: 0.35, eRx: -0.3, eRy: -0.8, eRz: 0.3, eLx: 0.3, eLy: 0.2, eLz: -1 }, 'io'],
    // (one breath)
    [0.62, { hz: -13, breath: 0 }, 'lin'],
    [0.7, { hx: -15, hz: -17, lean: 24, twist: -68, headTurn: 58, breath: 1, ruff: 1 }, 'io'],
    // (the hips, then the back, the arm and the hair last: low before him, and up)
    [0.767, { hx: 2, hy: -2, hz: -12, lean: 24, twist: -24, headTurn: 20, rx: 24, ry: -38, rz: 60, az: -56, el: -35, eRx: -0.6, eRz: -0.6 }, 'in'],
    [0.8, { hx: 14, hy: 0, hz: -4, lean: 13, twist: 14, headTurn: -4, headUp: 0, rx: 34, ry: -26, rz: 72, az: 15, el: -25 }, 'lin'],
    [0.92, { hx: 21, hy: 3, hz: 6, lean: -2, twist: 44, headTurn: -26, rx: 30, ry: 12, rz: 98, az: 52, el: 24, flare: 0.7 }, 'lin'],
    [1.1, { hx: 20, hy: 5, hz: 13, lean: -14, twist: 62, headTurn: -46, headUp: 6, rx: 10, ry: 30, rz: 120, az: 112, el: 66, ruff: 0.75 }, 'out'],
    // (still: as tall as he goes)
    [1.32, { hx: 19, hz: 12, lean: -13, az: 118, el: 70, breath: 0, flare: 0.3 }, 'out'],
    [1.5, { hx: 12, hz: 3, twist: 26, headTurn: -20, lean: -2, rx: 26, ry: 2, rz: 92, az: 40, el: 40, on: 0, ruff: 0.5, two: -0.4 }, 'io'],
  ]),
};
const strike: CaMove = {
  long: 2.2, fps: 30, n: 66, throws: [0.85, 0.93],
  pose: beats(2.2, [
    [0.3, { hx: -16, hz: -7, lean: 8, twist: -66, headTurn: 62, rx: -20, ry: -28, rz: 84, az: 3, el: -3, grip: 0.36, two: 0.95, on: 1, ruff: 1, flare: 0.3, eRx: -0.8, eRy: -0.6, eRz: 0.5, eLx: 0.2, eLy: 0.5, eLz: -1 }, 'io'],
    [0.72, { hx: -24, hz: -9, breath: 0 }, 'lin'],
    [0.8, { hx: -45, hz: -13, lean: 4, twist: -76, headTurn: 70, grip: 0.5, two: 0.6, breath: 1 }, 'io'],
    // (everything down the line)
    [0.85, { hx: -6, hz: -8, lean: 20, twist: -32, headTurn: 30, rx: 12, ry: -27, rz: 84, az: 4, el: -7, grip: 0.4, on: 0.97, lx: 30, ly: 8, lz: 70 }, 'in'],
    [0.9, { hx: 20, hz: -10, lean: 36, twist: 30, headTurn: -26, headUp: 20, rx: 40, ry: -27, rz: 82, az: 8, el: -20, grip: 0.3, on: 0, lx: -26, ly: 42, lz: 82, flare: 0.8, ruff: 0.7, eLx: -1, eLy: 0.6, eLz: 0.4 }, 'lin'],
    [0.98, { hx: 24, lean: 39, twist: 36, headTurn: -32 }, 'out'],
    [1.42, { hx: 22, lean: 36, lz: 76, flare: 0.3 }, 'io'],
    [1.8, { hx: 16, hz: -2, lean: 10, twist: 6, headTurn: 0, headUp: 0, rx: 24, ry: -26, rz: 62, az: -10, el: -40, grip: 0.34, lx: 4, ly: 26, lz: 52, ruff: 0.5, flare: 0.1, eLx: -0.7, eLy: 0.12, eLz: -1 }, 'io'],
  ]),
};
const redact: CaMove = {
  long: 2.6, fps: 30, n: 78, throws: [0.88, 0.985], splash: 1.0,
  pose: beats(2.6, [
    [0.16, { hz: -12, lean: 14, rx: 22, ry: -18, rz: 56, az: -20, el: -20, grip: 0.36, two: -0.6, on: 1, headUp: 8, flare: 0.3 }, 'io'],
    // (up, off the floor)
    [0.5, { hx: -3, hz: 24, lean: -16, headUp: -8, rx: 14, ry: -9, rz: 118, az: 0, el: 84, ruff: 1, flare: 0.75, breath: 0, eRx: 0.4, eRy: -1, eRz: 0, eLx: 0.4, eLy: 1, eLz: 0 }, 'out'],
    [0.8, { hx: -5, hz: 28, lean: -20, el: 98 }, 'lin'],
    [0.88, { hx: -8, hz: 31, lean: -26, headUp: -2, rx: 4, rz: 120, el: 126, breath: 1 }, 'io'],
    // (and down with all of him)
    [0.95, { hx: 6, hz: 14, lean: 14, rx: 38, ry: -14, rz: 104, az: 4, el: 44 }, 'in'],
    [1.0, { hx: 20, hz: -7, lean: 38, headUp: 30, rx: 38, ry: -20, rz: 60, az: 8, el: -42, flare: 1, press: 1, ruff: 0.85, eRz: -0.3, eLz: -0.3 }, 'lin'],
    [1.5, { hx: 18, hz: -8, lean: 39, headUp: 32, flare: 0.5, breath: 0 }, 'out'],
    [2.05, { hx: 6, hz: 2, lean: 10, headUp: 0, rx: 20, ry: -24, rz: 62, az: -16, el: -58, press: 0, ruff: 0.5, flare: 0.1, on: 0, grip: 0.4 }, 'io'],
  ]),
};
const hush: CaMove = {
  long: 2.6, fps: 30, n: 78, throws: [1.0, 1.08],
  pose: beats(2.6, [
    [0.34, { ruff: 0, headUp: -10, lean: 9, lx: 17, ly: 3, lz: 92, finger: 1, hz: -3, eLx: 0.1, eLy: 1, eLz: -0.7, rx: 16, ry: -24 }, 'io'],
    [0.88, { hz: -4, breath: 0 }, 'lin'],
    [0.98, { hz: -9, lean: 15, headUp: -14, breath: 1 }, 'io'],
    // (the silence let go)
    [1.06, { ruff: 1, headUp: 22, lean: -18, lx: 20, ly: 38, lz: 128, finger: 0, rx: 4, ry: -56, rz: 78, az: -96, el: 2, hz: 12, flare: 1, eLy: 0.6, eLz: -1, eRy: -0.6 }, 'lin'],
    [1.62, { headUp: 17, lean: -13, lz: 122, rz: 74, el: -4, hz: 9, flare: 0.5, breath: 0 }, 'out'],
    [2.1, { ruff: 0.6, lean: -2, headUp: 0, lx: 10, ly: 34, lz: 62, rx: 16, ry: -34, rz: 66, az: -40, el: -45, hz: 2, flare: 0.1, eLx: -0.7, eLy: 0.12, eRy: -0.12 }, 'io'],
  ]),
};
const DIE = 3.0;
const die: CaMove = {
  long: DIE, fps: 20, n: 60,
  pose: beats(DIE, [
    // (struck; the brush out of his fingers)
    [0.2, { lean: -14, headUp: 12, headTurn: 14, hx: -6, rx: 20, ry: -36, rz: 58, lx: 18, ly: 30, lz: 66, ruff: 0.9 }, 'out'],
    [0.62, { dropped: 1, lean: -4, headTurn: 0, headUp: -6, bare: 0.25, rx: 18, ry: -30, rz: 62, lx: 20, ly: 22, lz: 64 }, 'in'],
    // (he looks at his hands: the ink is running off everything; behind him they open their eyes)
    [1.15, { lean: 8, headUp: -12, bare: 1, open: 0.35, rx: 24, ry: -16, rz: 70, lx: 24, ly: 14, lz: 70, ruff: 0.8 }, 'lin'],
    [1.55, { hz: 9, lean: -22, headUp: 34, open: 1, rx: 2, ry: -42, rz: 74, lx: 20, ly: 14, lz: 96, eLy: 0.8, eLz: -0.5, ruff: 1, flare: 0.5, fall: 0.3 }, 'out'],
    [1.75, { hz: 10, lean: -24, fall: 0.4 }, 'lin'],
    // (and there is nobody in it)
    [2.3, { hz: 0, lean: -6, headUp: 10, rx: 10, ry: -26, rz: 40, lx: 10, ly: 26, lz: 40, slump: 0.92, flare: 0.9, pale: 1, fall: 0.9 }, 'in'],
    [2.45, { slump: 1, fall: 1 }, 'out'],
  ], {}, { slump: 1, fall: 1, bare: 1, open: 1, pale: 1, dropped: 1, ruff: 1, flare: 0.9, hz: 0, lean: -6, headUp: 10, rx: 10, ry: -26, rz: 40, lx: 10, ly: 26, lz: 40 }),
};
export const CA_MOVES: Record<string, CaMove> = { idle, walk, reel, attack, strike, redact, hush, die };
export const CA_LISTS = ['idle', 'walk', 'reel', 'attack', 'strike', 'redact', 'hush', 'die'] as const;

// --- WHAT HANGS, AND WHAT IS THROWN ---------------------------------------------------------------------------------------------------------------------------
interface Bit { p: V3; v: V3; t: number; k: number; drop: boolean; r: number }
const EXTS = new Map<CaMove, Ext[]>();
const G = 520;
function extOf(m: CaMove): Ext[] {
  const have = EXTS.get(m);
  if (have) return have;
  const dt = 1 / 240, out: Ext[] = [], lead = m.loop ? m.long * 2 : 0.6;
  const memo = new Map<number, { hip: V3; tip: V3; ax: V3; wr: V3; wl: V3; tw: number }>();
  const at0 = (k: number): { hip: V3; tip: V3; ax: V3; wr: V3; wl: V3; tw: number } => {
    let g = memo.get(k);
    if (!g) {
      const t = k / 120, p = censorOf(m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long))), B = brushAt(p);
      memo.set(k, (g = { hip: p.hip, tip: B.tip, ax: B.axis, wr: add(p.handR, p.hip), wl: add(p.handL, p.hip), tw: p.twist * 0.55 }));
    }
    return g;
  };
  const at = (t: number): ReturnType<typeof at0> => {
    const a = Math.floor(t * 120), k = t * 120 - a, g = at0(a), h = at0(a + 1);
    return { hip: lerp3(g.hip, h.hip, k), tip: lerp3(g.tip, h.tip, k), ax: norm(lerp3(g.ax, h.ax, k)), wr: lerp3(g.wr, h.wr, k), wl: lerp3(g.wl, h.wl, k), tw: mixn(g.tw, h.tw, k) };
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
  const bits: Bit[] = [];
  let next = 0, kk = 0;
  const steps = Math.round((lead + m.long) / dt) + 2;
  for (let n = 0; n <= steps && out.length < m.n; n++) {
    const t = -lead + n * dt, g = at(t), X = t * (m.go ?? 0), w = (v: V3): V3 => [v[0] + X, v[1], v[2]];
    const oK = knee.to(w(foot(g, 0.8))), oH = hem.to(w(foot(g, 0.62))), oR = slR.to(w(g.wr)), oL = slL.to(w(g.wl)), oB = hair.to(w(g.tip));
    v1 += ((g.tw - a1) * 160 - v1 * 13) * dt; a1 += v1 * dt;
    v2 += ((a1 * 0.7 - a2) * 60 - v2 * 7) * dt; a2 += v2 * dt;
    const perp = sub(oB, mul(g.ax, dot(oB, g.ax))), end = add(g.tip, perp), vel = mul(sub(end, past), 1 / dt);
    past = end;
    const pz = m.pose(m.loop ? ((t % m.long) + m.long) % m.long : clamp(t, 0, m.long));
    press += (Math.max(pz.press, clamp((3 - end[2]) / 14) * 0.5) - press) * 0.12;
    if (m.throws && t >= m.throws[0] && t <= m.throws[1]) {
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
    const rope: Ext['rope'] = [], drops: Ext['drops'] = [], spill: Ext['spill'] = [];
    for (const b of bits) {
      const age = t - b.t, p = fly(b, age);
      // (far out it is no more than a dot: gone)
      if (Math.hypot(p[0], p[1]) > 165 || p[2] > 205) { if (!b.drop) rope.push({ p, r: 0 }); continue; }
      if (b.drop) {
        if (p[2] > 1) drops.push({ p, r: b.r, v: [b.v[0], b.v[1], b.v[2] - G * age] });
        else { const f = Math.max(0, (b.v[2] + Math.sqrt(b.v[2] ** 2 + 2 * G * Math.max(0, b.p[2]))) / G), gone = age - f; if (gone < 0.42 && b.r > 1.2) spill.push({ p: fly(b, Math.min(age, f)), r: b.r * 1.7 * (1 - gone / 0.42) + 0.6 }); }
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
    const q = pz;
    const e: Ext = { ...STILL, knee: oK, hem: [oH[0], oH[1], clamp(oH[2], -3, 14)], kneeTurn: a1, hemTurn: a2, slR: oR, slL: oL, hair: perp, splay: clamp(0.75 * press + 0.5 * Math.max(0, len(perp) / HAIR - 0.12)), rope, drops, spill, bare: q.bare, open: q.open, pale: q.pale };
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
