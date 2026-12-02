// HOW THE TROLL CHIEFTAIN'S CLUB HAND MOVES, MEASURED (his redraw: art/f9_bosses_sculpt.ts chiefArmR, art/f9_bosses_moves.ts
// chiefRedrawn), a frame at a time as the game shows him (30 a second): for tests/chieftain_redraw.test.ts. A helper of its own, so
// that a change to it does not pull in every test.
//   TRANSITIONS: every way he goes from one thing to the next: his stand and his walk into each move's wind-up (CHIEF_ARM_INTO) and
//     each move's wind-down back to his stand (CHIEF_ARM_OUT), struck, and his death's going down.
//   handTurn: how far his hand turns from one frame to the next (its knuckles, its back and the club through it together).
//   wristTurn: how far his hand has turned on his forearm (against his forearm and the bend of his elbow) from where it was at the
//     transition's start: his wrist's own turn, not his arm's swing.
//   clubTurn: how far the club's way from his fist turns from one frame to the next; `back`, whether it swings back the way it came.
//   clear: how far the club stays out of his head and his chest (1 is just touching; under it, through).
import { CLUB_LONG, chiefArmR } from '../src/art/f9_bosses_sculpt';
import type { ChiefPose } from '../src/art/f9_bosses_sculpt';
import { CHIEF_ARM_INTO, CHIEF_ARM_OUT, CHIEF_MOVES, CHIEF_PLAY, chiefRedrawn } from '../src/art/f9_bosses_moves';
import type { ChiefMove, ChiefShown } from '../src/art/f9_bosses_moves';

type V = readonly [number, number, number];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V, k: number): V => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a: V): V => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1));
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const deg = (c: number): number => (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;

/** The angle (degrees) that turns one frame of three unit axes into another. */
function turnOf(a: readonly V[], b: readonly V[]): number {
  const tr = dot(a[0], b[0]) + dot(a[1], b[1]) + dot(a[2], b[2]);
  return deg((tr - 1) / 2);
}
/** His hand's axes: the club through it, its knuckles, its back. */
export function handAxes(p: ChiefPose): V[] {
  const r = chiefArmR(p);
  return [r.club, r.knuckles, r.back];
}
/** His hand's axes as seen from his forearm (along it, the bend of his elbow, and square to both). */
export function handOnForearm(p: ChiefPose): V[] {
  const r = chiefArmR(p);
  const fa = unit(sub(r.wrist, r.elbow));
  const e0 = cross(sub(r.top, r.elbow), sub(r.wrist, r.elbow));
  const e = unit(sub(e0, mul(fa, dot(e0, fa))));
  const g = cross(fa, e);
  return [r.club, r.knuckles, r.back].map((v) => [dot(v, fa), dot(v, e), dot(v, g)] as V);
}

/**
 * HIS WRIST: how far the back of his hand is turned round his forearm (degrees, against the bend of his elbow: his forearm's own
 * turn, the one a wrist turned right over shows), and how far the club leans off his forearm's line (degrees: 90, straight across it).
 */
export function wristOf(p: ChiefPose): { roll: number; across: number } {
  const r = chiefArmR(p);
  const fa = unit(sub(r.wrist, r.elbow));
  const e0 = cross(sub(r.top, r.elbow), sub(r.wrist, r.elbow));
  const e = unit(sub(e0, mul(fa, dot(e0, fa))));
  const b = unit(sub(r.back, mul(fa, dot(r.back, fa))));
  const roll = (Math.atan2(dot(cross(e, b), fa), dot(e, b)) * 180) / Math.PI;
  return { roll, across: deg(Math.abs(dot(r.club, fa))) };
}
/** The least turn (degrees) from one roll to another. */
export const rollGap = (a: number, b: number): number => Math.abs((((b - a) % 360) + 540) % 360 - 180);

/** One way from one thing to the next: its name, and his poses through it a frame at a time. */
export interface Transition {
  name: string;
  poses: ChiefPose[];
  /** (the frames of it where he holds the carry, from: the start; the move's own pose, to: the end) */
}
const FPS = 30;
const run = (kind: ChiefShown, t0: number, t1: number): ChiefPose[] => {
  const out: ChiefPose[] = [];
  const n = Math.round((t1 - t0) * FPS);
  for (let i = 0; i <= n; i++) out.push(chiefRedrawn(kind, t0 + (i / n) * (t1 - t0)));
  return out;
};
/** EVERY TRANSITION: stand and walk into each move's wind-up; each wind-down back to his stand; struck; his death's going down. */
export function transitions(): Transition[] {
  const out: Transition[] = [];
  for (const move of Object.keys(CHIEF_MOVES) as ChiefMove[]) {
    const I = CHIEF_ARM_INTO[move];
    // (from his stand, and from his walk wherever in its stride: the game starts the move's first frame straight after)
    out.push({ name: `stand > ${move}`, poses: [chiefRedrawn('idle', 0), ...run(move, 0, I.at)] });
    for (const w of [0, 0.25, 0.5, 0.75]) out.push({ name: `walk ${w} > ${move}`, poses: [chiefRedrawn('walk', w), ...run(move, 0, I.at)] });
    const O = CHIEF_ARM_OUT[move];
    out.push({ name: `${move} > stand`, poses: [...run(move, O.at, CHIEF_MOVES[move].long), chiefRedrawn('idle', 0)] });
    out.push({ name: `${move} > walk`, poses: [...run(move, O.at, CHIEF_MOVES[move].long), chiefRedrawn('walk', 0)] });
  }
  out.push({ name: 'stand > struck > stand', poses: [chiefRedrawn('idle', 0), ...run('reel', 0, CHIEF_PLAY.reel), chiefRedrawn('idle', 0)] });
  out.push({ name: 'walk > struck', poses: [chiefRedrawn('walk', 0.5), ...run('reel', 0, CHIEF_PLAY.reel)] });
  out.push({ name: 'stand > death', poses: [chiefRedrawn('idle', 0), ...run('die', 0, CHIEF_ARM_INTO.die.at)] });
  out.push({ name: 'walk (a whole stride)', poses: run('walk', 0, 1) });
  out.push({ name: 'stand (a whole breath)', poses: run('idle', 0, 2) });
  return out;
}

/** Where the club is, a point `s` of its length out from his fist (his own lengths, with his hip). */
const clubAt = (p: ChiefPose, s: number): V => {
  const r = chiefArmR(p);
  return [r.fist[0] + r.club[0] * s * CLUB_LONG, r.fist[1] + r.club[1] * s * CLUB_LONG, r.fist[2] + r.club[2] * s * CLUB_LONG];
};
/** How far a point is out of an ellipsoid of his body (1 on its skin), its middle and radii (his own lengths), turned with his body. */
function outOf(p: ChiefPose, q: V, c: V, r: V, pad: number): number {
  const D = Math.PI / 180;
  const cl = Math.cos(p.lean * D);
  const sl = Math.sin(p.lean * D);
  const ct = Math.cos(p.twist * D);
  const st = Math.sin(p.twist * D);
  const PIV: V = [0, 0, 38];
  // (the point back where it is on him as he stands: his body's turn undone about its pivot)
  const d = sub(sub(q, p.hip), PIV);
  const f1 = d[0] * ct + d[1] * st;
  const l1 = -d[0] * st + d[1] * ct;
  const back: V = [f1 * cl - d[2] * sl + PIV[0], l1, f1 * sl + d[2] * cl + PIV[2]];
  const e = sub(back, c);
  return Math.hypot(e[0] / (r[0] + pad), e[1] / (r[1] + pad), e[2] / (r[2] + pad));
}
/** How far the club keeps out of his head and his chest at a pose: the least, over its length (1 just touching). */
export function clearOf(p: ChiefPose): number {
  let least = Infinity;
  for (let s = 0.12; s <= 1.0001; s += 0.04) {
    const q = clubAt(p, s);
    // (the club thickens toward its head: 3 at the handle, 10 at the head)
    const pad = 3 + 7 * s;
    least = Math.min(least, outOf(p, q, [25, 0, 90], [12, 11, 12], pad), outOf(p, q, [4, 0, 64], [17, 25, 17], pad), outOf(p, q, [-6, 0, 74], [16, 23, 15], pad));
  }
  return least;
}

/** A transition measured. */
export interface Measured {
  name: string;
  handTurn: number;
  wristTurn: number;
  rollStep: number;
  across: number;
  clubTurn: number;
  back: number;
  clear: number;
}
export function measure(tr: Transition): Measured {
  let handTurn = 0;
  let wristTurn = 0;
  let rollStep = 0;
  let across = 90;
  let clubTurn = 0;
  let back = 0;
  let clear = Infinity;
  const r0 = wristOf(tr.poses[0]).roll;
  for (let i = 0; i < tr.poses.length; i++) {
    const p = tr.poses[i];
    const w = wristOf(p);
    wristTurn = Math.max(wristTurn, rollGap(r0, w.roll));
    across = Math.min(across, w.across);
    if (i > 0) rollStep = Math.max(rollStep, rollGap(wristOf(tr.poses[i - 1]).roll, w.roll));
    clear = Math.min(clear, clearOf(p));
    if (i === 0) continue;
    const q = tr.poses[i - 1];
    handTurn = Math.max(handTurn, turnOf(handAxes(q), handAxes(p)));
    const a = handAxes(q)[0];
    const b = handAxes(p)[0];
    clubTurn = Math.max(clubTurn, deg(dot(a, b)));
    // (swinging back the way it came: this frame's turn against the last's)
    if (i >= 3) {
      const z = handAxes(tr.poses[i - 2])[0];
      const was = sub(a, z);
      const now = sub(b, a);
      if (Math.hypot(...was) > 0.03 && Math.hypot(...now) > 0.03) back = Math.max(back, deg(dot(unit(was), unit(now))));
    }
  }
  return { name: tr.name, handTurn, wristTurn, rollStep, across, clubTurn, back, clear };
}
