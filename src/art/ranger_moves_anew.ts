// THE RANGER MOVES ANEW: A LEAN MAN BENT WITH HIS BOW. Nothing of the game reads this file; it is baked by tools/ranger_moves_bake.ts into files of its own
// (godot/assets/heroes/ranger_moves*). His stance, his runs, his town stance, his lengths and WHEN each arrow leaves are today's (art/ranger_up_moves.ts):
// only the way he gets there is new. Painted by art/ranger_anew.ts.
//
//   SHOT ONE     a stride into it, drawn standing side on, all of him leaned back against the string; it leaves, and he goes after it
//   SHOT TWO     out of that stride he springs a step back, the bow laid flat, and shoots as he lands
//   SHOT THREE   out of the crouch down on one knee, and the arrow lifts him off it, up onto his toes
// Each begins where the one before it ended. The arrow leaves at 10 of each, as today.
//   VOLLEY       three arrows out of the quiver, the bow to the sky, his whole back drawn like the bow; it leaves at 12, as today
//   THE ROLL     over his bow shoulder, the bow going round beside him clear of the floor, and up with an arrow on the string
//   POWER DRAW   the bow's foot planted on the floor, he sits back into the string, deeper with each step, till the bow is a full moon; the BARRAGE
import { ARROW_LONG, BOW_BRACE, BOW_HALF, MOVES3 } from './moves3';
import type { Move3 } from './moves3';
import { about, add, aimFor, bonesAt, dot, elbowFor, heading, len, lerp3, mul, norm, solve, sub } from './skeleton';
import type { Bones, Key3, Motion, Posed, Skeleton, V3 } from './skeleton';
import { TUNE } from '../game/defs';
import { GRIP_SPEED } from './moves3';
import { RU_BATTLE, RU_BODY, RU_RUN3, ruRunWays } from './ranger_up_moves';
import { CYAN } from './kit';
import { WILD } from './moves3';
import { PLAIN_BOW } from './ranger_up';
import type { BowAt, BowDraw, BowSkin, RuFrame, RuSide } from './ranger_up';
import { RU_LINKS, paintRuMove } from './ranger_up_art';
import { RANGER_CALM, calmBlaze } from './ranger_calm';
import { turnedStage } from './warrior_up';
import type { Stage } from './skin';

const FR = 1 / 30, B = RU_BODY, R = RU_BATTLE, D = Math.PI / 180;
type P = Partial<Bones>;
const cosd = (a: number): number => Math.cos(a * D), sind = (a: number): number => Math.sin(a * D);

// ---------------------------------------------------------------------------------------------
// HOW A MOVE IS WRITTEN: his body, his feet, where each hand is on the floor's own measure, which way each elbow looks, and the bow.
/** One moment of a move. `l`, `r`: his bow hand and his string hand; `el`, `er`: the way each elbow looks; `strung`: the string hand is on the string. */
interface At { f: number; p: P; l: V3; r: V3; el: V3; er: V3; strung: boolean }
const bones = (p: P): Bones => ({ ...R, ...p });
const at0 = (p: P): Skeleton => solve(B, bones(p) as Posed);

/** A foot: its ankle from where it stands under him, how far up, on its toes by so many degrees (the ball where a flat foot's ball would be), turned, its knee. */
const onToes = (deg: number): number => (deg > 0 ? B.ball * sind(deg) + B.ankle * cosd(deg) - B.ankle : 0);
const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): P => { const k = toes > 0 ? B.ball * (1 - cosd(toes)) : 0; return { lfx: x + k * cosd(turn), lfy: y + k * sind(turn), lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee, lkUp: 0 }; };
const F = (x: number, y: number, z = 0, toes = 0, turn = -40, knee = -28): P => { const k = toes > 0 ? B.ball * (1 - cosd(toes)) : 0; return { rfx: x + k * cosd(turn), rfy: y + k * sind(turn), rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee, rkUp: 0 }; };

const ARM = (B.upperArm + B.foreArm) * 0.985;
/** THE STRING DRAWN: `el` the arrow's way up, `roll` how far the bow is laid over (0 upright, 90 flat), `pull` how bent the bow, the string hand at `from` (on
 * his own face: forward, left, up; or on the floor's measure), the bow hand on the arrow's line at the whole length of its arm. */
function drawn(f: number, el: number, roll: number, pull: number, from: V3 | { at: V3 }, p: P, o: { az?: number; far?: number; er?: V3; el?: V3 } = {}): At {
  const s = at0(p), aim = heading(o.az ?? 0, el);
  const hand: V3 = !Array.isArray(from) ? (from as { at: V3 }).at : add(s.head, add(add(mul(s.face[0], (from as V3)[0]), mul(s.face[1], (from as V3)[1])), mul(s.face[2], (from as V3)[2])));
  const w = sub(hand, s.shoulderL), a = dot(aim, w), disc = a * a - dot(w, w) + ARM * ARM;
  const grip = o.far !== undefined ? add(hand, mul(aim, o.far)) : add(hand, mul(aim, disc > 0 ? -a + Math.sqrt(disc) : 23));
  // (the drawing elbow behind the arrow, in its line, a little high; the bow arm's turned out of the string's way)
  return { f, p: { ...p, wAz: o.az ?? 0, wEl: el, wRoll: roll, draw: pull }, l: grip, r: hand, el: o.el ?? add(s.chest[0], [0, 0, -0.4]), er: o.er ?? add(mul(aim, -1), [0, 0, 0.35]), strung: true };
}
/** HIS HANDS APART: the bow's way told, each hand where it is from its own shoulder (on the floor's axes: forward, left, up). */
function loose(f: number, l: V3, r: V3, bow: [number, number, number], p: P, o: { el?: V3; er?: V3 } = {}): At {
  const s = at0(p);
  return { f, p: { ...p, wAz: bow[0], wEl: bow[1], wRoll: bow[2], draw: 0 }, l: add(s.shoulderL, l), r: add(s.shoulderR, r), el: o.el ?? [0, 0.6, -1], er: o.er ?? [-0.4, -0.7, -0.6], strung: false };
}
/** His guard as a moment of a move. */
function guard(f: number, p: P = {}): At {
  const s = at0(p), dirOf = (a: V3, m: V3, b: V3): V3 => sub(m, mul(add(a, b), 0.5));
  return { f, p: { ...R, ...p }, l: s.handL, r: s.handR, el: dirOf(s.shoulderL, s.elbowL, s.handL), er: dirOf(s.shoulderR, s.elbowR, s.handR), strung: true };
}
/** The same moment again, some of it changed; his hands go with his shoulders. */
function again(a: At, f: number, p: P, o: { l?: V3; r?: V3; bow?: [number, number, number] } = {}): At {
  const q = { ...a.p, ...p, ...(o.bow ? { wAz: o.bow[0], wEl: o.bow[1], wRoll: o.bow[2] } : {}) }, s = at0(a.p), t = at0(q);
  return { ...a, f, p: q, l: add(add(a.l, sub(t.shoulderL, s.shoulderL)), o.l ?? [0, 0, 0]), r: add(add(a.r, sub(t.shoulderR, s.shoulderR)), o.r ?? [0, 0, 0]) };
}

const NUM = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'draw', 'out', 'gale', 'pt', 'hunch', 'shrug'] as const;
/** Where the ball of a foot is on the floor, seen from its ankle. */
const ballOf = (toes: number, turn: number): [number, number] => { const v = B.ball * cosd(toes) - B.ankle * sind(toes); return [v * cosd(turn), v * sind(turn)]; };
/**
 * NO FOOT SLIDES: a foot that stands at two moments running, its ball less than a short hand from where it was, stays on that ball and turns on it; one that
 * goes further between them is lifted on its way (`steps`, how high). His guard and a round's first and last moment stay as they are.
 */
function stood(from: At[], round: boolean): { ats: At[]; steps: [number, number][] } {
  const ats = from.map((a) => ({ ...a, p: { ...a.p } })), steps: [number, number][] = [];
  for (let i = 1; i < ats.length; i++) {
    const up: [number, number] = [0, 0];
    (['l', 'r'] as const).forEach((k, j) => {
      const A = bones(ats[i - 1].p) as unknown as Record<string, number>, b = bones(ats[i].p) as unknown as Record<string, number>, air = (o: Record<string, number>): number => o[`${k}fz`] - onToes(o[`${k}fp`]);
      if (air(A) > 0.5 || air(b) > 0.5) return;
      const was = ballOf(A[`${k}fp`], A[`${k}ft`]), is = ballOf(b[`${k}fp`], b[`${k}ft`]), dx = A[`${k}fx`] + was[0] - b[`${k}fx`] - is[0], dy = A[`${k}fy`] + was[1] - b[`${k}fy`] - is[1], far = Math.hypot(dx, dy);
      if (far < 4.6 && !round && i < ats.length - 1) { const q = ats[i].p as Record<string, number>; q[`${k}fx`] = b[`${k}fx`] + dx; q[`${k}fy`] = b[`${k}fy`] + dy; } else if (far > 1 && !round) up[j] = Math.min(3, 1.2 + far * 0.25);
    });
    steps.push(up);
  }
  return { ats, steps };
}
/**
 * THE MOVE, a key to every picture: each number laid on one smooth curve through its moments (a monotone cubic: never past a moment, never drifting while it
 * holds still), his hands from his shoulders on theirs, his elbows by the way they look; while the string hand is on the string it is on the arrow's line.
 * `track`: where his bow is at a picture, if the floor and not his hand has the say. `round`: a move that goes round and round, from its first moment to its last.
 */
function flow(ats0: At[], more: Partial<Motion> & { round?: boolean; track?: (f: number) => { l: V3; point: V3; across: V3 } | null } = {}): Motion {
  const { round, track, ...motion } = more, { ats, steps } = stood(ats0, !!round), n = ats.length, T = ats.map((a) => a.f);
  const cols: number[][] = [];
  const S = ats.map((a) => at0(a.p));
  for (const k of NUM) cols.push(ats.map((a) => ((bones(a.p) as unknown as Record<string, number>)[k] ?? 0)));
  for (const i of [0, 1, 2]) cols.push(ats.map((a, j) => a.l[i] - S[j].shoulderL[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a, j) => a.r[i] - S[j].shoulderR[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a) => norm(a.el)[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a) => norm(a.er)[i]));
  const slopes = cols.map((y) => {
    const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i]));
    const mid = (a: number, b: number): number => (a * b <= 0 ? 0 : (a + b) / 2);
    const m = y.map((_, i) => (i === 0 || i === n - 1 ? (round ? mid(d[n - 2], d[0]) : 0) : mid(d[i - 1], d[i])));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const t = 3 / Math.sqrt(r); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return m;
  });
  const keys: Key3[] = [], last = T[n - 1];
  let le = R.le, re = R.re;
  for (let f = T[0]; f <= last + 1e-6; f++) {
    let i = 0;
    while (i < n - 2 && f >= T[i + 1] - 1e-6) i++;
    const h = T[i + 1] - T[i], u = (f - T[i]) / h;
    const val = (c: number): number => { const y = cols[c], m = slopes[c]; return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]; };
    const p: Record<string, number> = {};
    NUM.forEach((k, c) => { if (k !== 'hunch' && k !== 'shrug') p[k] = val(c); else if (Math.abs(val(c)) > 1e-6) p[k] = val(c); });
    const v3 = (c: number): V3 => [val(c), val(c + 1), val(c + 2)], c0 = NUM.length;
    (['lfz', 'rfz'] as const).forEach((k, j) => { if (steps[i][j] > 0) p[k] += steps[i][j] * Math.sin(Math.PI * u); });
    const T0 = track?.(f);
    if (T0) Object.assign(p, aimFor(T0.point, T0.across));
    const s = at0(p as P), strung = ats[i].strung && (u < 1e-6 || ats[i + 1].strung);
    p.draw = strung ? Math.max(0.2, p.draw) : 0;
    let hr = add(s.shoulderR, v3(c0 + 3));
    const hl = T0 ? T0.l : add(s.shoulderL, v3(c0));
    const s1 = solve(B, { ...bones(p as P) } as Posed), pt = s1.point;
    if (strung) { const far = dot(sub(hl, hr), pt); hr = sub(hl, mul(pt, far)); }
    Object.assign(p, { lhIn: 1, lhx: hl[0] - s.shoulderL[0], lhy: hl[1] - s.shoulderL[1], lhz: hl[2] - s.shoulderL[2], rhIn: 1, rhx: hr[0] - s.shoulderR[0], rhy: hr[1] - s.shoulderR[1], rhz: hr[2] - s.shoulderR[2], stow: 0, prop: 0 });
    const q = bones(p as P) as Posed;
    p.le = le = elbowFor(B, q, true, v3(c0 + 6), le);
    p.re = re = elbowFor(B, q, false, v3(c0 + 9), re);
    keys.push({ at: (f - T[0]) * FR, pose: p as P, ease: 'lin' });
  }
  return { ...motion, keys, ...(round ? { loop: 0 } : {}) };
}
/** Where his bow hand is when the bow's lower end stands on `foot` (art/ranger_anew.ts tipOf and its curl). */
export function gripOn(foot: V3, pt: V3, ac: V3, pull: number): V3 {
  return add(foot, add(mul(ac, BOW_HALF * (1 - 0.13 * pull) + 1.1), mul(pt, BOW_BRACE + 0.05 * B.tall * pull - 1.5)));
}
/** A picture of a move already made, as a moment of the next. */
function was(m: Motion, f: number, to = 0): At {
  const q = bonesAt(m.keys, R, f * FR) as Posed & Record<string, unknown>, s = solve(B, q), p: Record<string, unknown> = { ...q };
  for (const k of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete p[k];
  const look = (a: V3, k: V3, b: V3): V3 => sub(k, mul(add(a, b), 0.5));
  return { f: to, p: p as P, l: s.handL, r: s.handR, el: look(s.shoulderL, s.elbowL, s.handL), er: look(s.shoulderR, s.elbowR, s.handR), strung: q.draw >= 0.2 };
}
void len;

// ---------------------------------------------------------------------------------------------
// THE THREE SHOTS. The arrow leaves at 10; the next may begin at 20; nothing follows: he is in his guard at 28.
export const RM_HIT = 10, RM_NEXT = 20, RM_LONG = 28;
/** The string at the corner of his mouth, clear of his cheek (forward, left, up from the middle of his head). */
const CHEEK: V3 = [2.6, -3.2, -2.4];

function shotOne(): Motion {
  // (side on, the front leg long, all of him leaned back against the string)
  const full: P = { ...L(12.5, -0.5, 0, 0, 6, 4), ...F(-13, -1, 0, 0, -74, -62), px: -5, py: -0.5, pz: -5.2, yaw: -58, twist: -34, pitch: 2, roll: 17, bend: -2, side: 12, faceTurn: 0, faceUp: 0, faceTilt: 2 };
  const off: P = { ...L(18, -0.5, 0, 0, 6, 6), ...F(-13, -1, 0, 48, -60, -46), px: 9, py: 0, pz: -9, yaw: -56, twist: -50, pitch: 4, roll: -11, bend: 0, side: -9, faceTurn: 0, faceUp: 0, faceTilt: 0 };
  return flow([
    guard(0),
    drawn(3, -14, 40, 0.3, { at: [15, -1, 38] }, { ...L(12, 0, 3.2, -6, 8, 10), ...F(-9, -1.4, 0, 0, -50, -36), px: -2, pz: -7.5, yaw: -42, twist: -20, pitch: 8, roll: 5, bend: 5, side: 2 }, { er: [-0.6, -0.6, -0.2] }),
    drawn(6.5, 2, 14, 0.95, CHEEK, full),
    drawn(9, 0, 12, 1.12, [1.0, -3.6, -2.2], full, { }),
  ].concat([
    // IT LEAVES: the string hand torn back to the length of its arm, the chest open, the bow arm thrown after the arrow, the back heel up
    loose(10, [21, 0, 3], [-18.5, -6, 7], [0, -30, 22], { ...off, ...L(17, -0.5, 1.8, -8, 6, 6) }, { er: [-0.3, -0.3, 1] }),
    loose(12, [21, 1, 0], [-19.5, -6, 3], [2, -44, 26], { ...off, px: 11, pz: -10.4, roll: -14 }, { er: [-0.3, -0.3, 1] }),
    loose(15, [21, 1.5, -1.5], [-18.5, -7, -2], [4, -48, 30], { ...off, px: 11, pz: -11, roll: -14, twist: -46 }, { er: [-0.3, -0.5, 0.8] }),
    loose(20, [20, 2, -4], [-13, -8, -9], [6, -46, 40], { ...off, px: 10, pz: -10, yaw: -50, twist: -36, roll: -10 }, { er: [-0.6, -0.8, 0.2] }),
    loose(24, [19.5, -3, -5], [8, -7, -13], [2, -38, 60], { ...L(12, 0.3, 2.2, 0, 8, 10), ...F(-9, -1.4, 0, 20, -38, -26), px: 2.5, pz: -6.6, yaw: -36, twist: -18, pitch: 9, roll: -2, bend: 5, side: -4 }, { er: [-0.4, -0.8, -0.5] }),
    guard(28),
  ]), { hit: RM_HIT * FR });
}
const ONE = shotOne();

function shotTwo(): Motion {
  // (he lands on the back leg, deep, the front leg out long before him, the bow laid flat under his chin)
  const land: P = { ...L(12, 0, 0, -16, 4, 4), ...F(-21, -2, 0, 0, -64, -54), px: -15, py: -1, pz: -13.5, yaw: -58, twist: -30, pitch: 2, roll: 17, bend: 6, side: 6, faceTurn: 0, faceUp: 2, faceTilt: 4 };
  const off: P = { ...L(13, 0, 3.4, -26, 4, 4), ...F(-21, -2, 0, 0, -58, -50), px: -17.5, py: -1, pz: -14, yaw: -60, twist: -46, pitch: 0, roll: 25, bend: 0, side: 13, faceTurn: 0, faceUp: 4, faceTilt: 4 };
  return flow([
    was(ONE, RM_NEXT),
    // (the front foot shoves him off the floor)
    drawn(2, -20, 66, 0.25, { at: [14, -6, 33] }, { ...L(18, -0.5, 0, 34, 6, 8), ...F(-12, -1.6, 2, 30, -50, -40), px: 1, pz: -9.5, yaw: -46, twist: -24, pitch: 10, roll: 2, bend: 9, side: 2 }, { er: [-0.5, -0.7, -0.4] }),
    drawn(4.2, -8, 82, 0.5, { at: [0, -5, 40] }, { ...L(11, -0.3, 7, 14, 6, 10), ...F(-18, -2, 5.5, 6, -58, -48), px: -8, pz: -3.5, yaw: -52, twist: -28, pitch: 8, roll: 9, bend: 6, side: 4 }, { er: [-0.7, -0.5, 0.2] }),
    drawn(6.6, 2, 84, 0.95, [3.4, -3.4, -6.4], land),
    drawn(9, 0, 84, 1.12, [1.8, -3.8, -6.4], { ...land, px: -16, pz: -15 }),
    // IT LEAVES: thrown further back by it, the front heel cut loose from the floor, the string arm flung wide
    loose(10, [20.5, 1, 6], [-11.5, -14, 9.5], [0, 26, 84], off, { er: [-0.2, -0.6, 1] }),
    loose(12, [19, 2, 9], [-15.5, -13, 3.5], [2, 42, 80], { ...off, ...L(13, 0, 5, -30, 4, 4), px: -18.5, pz: -13.5, roll: 27 }, { er: [-0.2, -0.6, 1] }),
    loose(15, [19, 2, 8.5], [-15, -13, -2], [3, 44, 76], { ...off, ...L(13, 0, 2.6, -20, 4, 4), px: -18, pz: -13.5 }, { er: [-0.2, -0.6, 0.8] }),
    loose(20, [20, 1, 2], [-6, -13, -10], [2, 14, 66], { ...off, ...L(12, 0, 0, 0, 4, 4), px: -14, pz: -12.5, roll: 16, side: 6, twist: -34 }, { er: [-0.6, -0.8, -0.2] }),
    loose(24.5, [20, -4, -4], [10, -5, -12], [0, -18, 68], { ...L(9, 0.6, 0, 0, 8, 10), ...F(-12, -1.8, 2, 4, -44, -32), px: -5, pz: -8.5, yaw: -40, twist: -18, pitch: 9, roll: 6, bend: 6, side: 1 }, { er: [-0.4, -0.8, -0.5] }),
    guard(28),
  ], { hit: RM_HIT * FR });
}
const TWO = shotTwo();

function shotThree(): Motion {
  // (down on his back knee, all his weight on the front foot, his head beside the string)
  const knee: P = { ...L(11.5, 0, 0, 0, 4, 6), ...F(-15, -1, 0, 46, -10, -6), px: -2, py: 0, pz: -16.8, yaw: -46, twist: -40, pitch: 8, roll: 4, bend: 10, side: 2, faceTurn: 0, faceUp: 0, faceTilt: 3 };
  const up: P = { ...L(12, 0, 0, 26, 4, 6), ...F(-11, -1, 0, 62, -14, -10), px: 8, py: 0, pz: -1.4, yaw: -40, twist: -46, pitch: 4, roll: -6, bend: -10, side: -6, faceTurn: 0, faceUp: 4, faceTilt: 0 };
  return flow([
    was(TWO, RM_NEXT),
    drawn(2.5, -8, 26, 0.3, { at: [2, -5, 33] }, { ...L(12, 0, 0, 0, 4, 5), ...F(-18, -1.6, 0, 26, -34, -26), px: -8, pz: -14, yaw: -46, twist: -24, pitch: 12, roll: 8, bend: 10, side: 3 }, { er: [-0.5, -0.7, -0.3] }),
    drawn(6, 3, -14, 0.95, CHEEK, knee),
    drawn(9, 1, -16, 1.12, [1.2, -3.6, -2.4], { ...knee, pz: -17.6, px: -3.5, roll: 7, bend: 12 }),
    // IT LEAVES, and takes him with it: up off the knee along its line, the bow arm swept up after it
    loose(10, [21, 0, 3.5], [-14, -11, -5], [0, 34, -8], { ...up, pz: -8, px: 5, bend: 0, ...F(-13, -1, 1.6, 56, -12, -8), ...L(12, 0, 0, 0, 4, 6) }, { er: [-0.6, -0.5, 0.6] }),
    loose(12, [17, 1, 13], [-17.5, -7, -10], [2, 60, -4], up, { er: [-0.8, -0.5, 0.3] }),
    loose(14.5, [15, 2, 15.5], [-14, -8, -14], [3, 68, 0], { ...up, pz: -0.6, bend: -13 }, { er: [-0.8, -0.5, 0.2] }),
    loose(20, [18.5, 1, 6], [-3, -9, -16], [3, 26, 40], { ...up, ...L(10, 0.4, 0, 6, 7, 9), ...F(-9, -1.2, 0, 30, -26, -18), px: 4, pz: -4, bend: 0, yaw: -36, twist: -28, roll: -2, side: -3 }, { er: [-0.7, -0.7, -0.2] }),
    loose(24, [20, -4, -3], [13, 0, -12], [1, -14, 62], { ...L(8, 0.8, 1.2, 0, 9, 11), ...F(-7, -1.4, 0, 10, -30, -20), px: 1.5, pz: -5.5, yaw: -32, twist: -16, pitch: 10, bend: 5 }, { er: [-0.4, -0.8, -0.5] }),
    guard(28),
  ], { hit: RM_HIT * FR });
}
const THREE = shotThree();

// ---------------------------------------------------------------------------------------------
// THE VOLLEY: the arrows go up at 12, he is in his guard at 32.
export const RM_VOLLEY_HIT = 12;
function volley(): Motion {
  // (his hips thrust forward under the bow, his back bent like it, his face to the sky)
  const sky: P = { ...L(12, 0, 0, 0, 6, 8), ...F(-15, -1, 0, 40, -30, -22), px: 7, py: 0, pz: -3.4, yaw: -26, twist: -32, pitch: -15, roll: 9, bend: -27, side: 14, faceTurn: -8, faceUp: 48, faceTilt: 0 };
  const off: P = { ...sky, ...L(13, 0, 0, 0, 6, 8), ...F(-12, -1, 0, 58, -24, -16), px: 7, pz: -1, bend: 6, pitch: 6, roll: 0, side: 0, twist: -34, faceUp: 54 };
  return flow([
    guard(0),
    // (down and round, his string hand over his shoulder to the quiver)
    loose(3, [18, 2, -8], [-5.5, -7, 7.5], [4, -34, 50], { ...L(10, 0.4, 2.4, 0, 8, 10), ...F(-10, -1.4, 0, 0, -48, -36), px: -1, pz: -11, yaw: -44, twist: -12, pitch: 16, bend: 16, roll: 3, side: 0, faceUp: 0 }, { er: [0.3, -0.7, 0.9] }),
    loose(5, [18, 1, -2], [-2, -8, 12.5], [2, 6, 40], { ...L(13, 0, 0, 0, 6, 8), ...F(-13, -1, 0, 0, -56, -44), px: 0, pz: -12, yaw: -48, twist: -20, pitch: 8, bend: 4, roll: 6, side: 4, faceUp: 22 }, { er: [0.2, -0.8, 0.9] }),
    drawn(7.5, 48, 20, 0.5, [7, -3.4, 2], { ...sky, px: 3, pz: -10, yaw: -26, pitch: 0, bend: -10, faceUp: 44 }, { er: [-0.6, -0.6, 0.2] }),
    drawn(9.8, 58, 8, 1.05, [3.6, -4.2, -7.6], sky, { er: [-0.8, -0.6, -0.5] }),
    drawn(11, 60, 8, 1.35, [2.2, -4.6, -9.4], { ...sky, pz: -3.8, bend: -33, px: 9, pitch: -18, roll: 11, side: 17 }, { er: [-0.8, -0.6, -0.5] }),
    // THEY LEAVE: his back springs straight, the string hand torn down past his hip side and out behind him
    loose(12, [8, 1, 19.5], [-13, -10, -13], [0, 78, 14], off, { er: [-0.9, -0.4, 0.2] }),
    loose(14, [6, 2, 20], [-17.5, -8, -8], [4, 84, 16], { ...off, pz: 0.2, bend: 0 }, { er: [-0.9, -0.4, 0.3] }),
    loose(20, [7, 2, 19.5], [-10, -11, -14], [4, 80, 18], { ...off, ...F(-12, -1, 0, 44, -28, -20), pz: -4, bend: -4 }, { er: [-0.9, -0.5, 0.1] }),
    loose(27, [19, -3, 2], [10, -5, -13], [2, 10, 56], { ...L(9, 0.6, 1.6, 0, 8, 10), ...F(-8, -1.4, 0, 14, -34, -24), px: 1, pz: -6.5, yaw: -36, twist: -18, pitch: 8, bend: 4, roll: 1, side: -1, faceUp: 14 }, { er: [-0.4, -0.8, -0.5] }),
    guard(32),
  ], { hit: RM_VOLLEY_HIT * FR });
}

// ---------------------------------------------------------------------------------------------
// THE ROLL: thirteen pictures; the rules carry him for nine of them, and in the other four he comes up. A dive off the front foot, over the shoulder in a
// tight ball, down on both feet at the ninth, up with the arrow on the string. The bow turns with him, at the length of his arm beside him, clear of the floor.
export const RM_ROLL = 13;
function rolling(): Motion {
  /** Him folded, turned `th` degrees forward about the middle of the fold, that middle `r` over the floor and `x` before him; `open`: how far unfolded. */
  const ball = (th: number, r: number, x: number, open: number, over: number): P => {
    const a = th * D, on = (f: number, u: number): [number, number] => [Math.cos(a) * f + Math.sin(a) * u, -Math.sin(a) * f + Math.cos(a) * u];
    const [hx, hz] = on(-4.5 - open * 2, -7.5 + open), [fx, fz] = on(4.5 - open * 13, -7 - open * 5), z = r + hz, hip = B.ankle + B.shank + B.thigh;
    const p: Record<string, number> = { px: x + hx, py: 0, pz: z - hip, pitch: th, yaw: -over, roll: over * 0.8, twist: -over * 0.5, bend: 78 - open * 50, side: 0, faceTurn: 0, faceUp: -th - 70 - (1 - open) * 34, faceTilt: 0,
      lfx: x + hx + fx + 1.5, lfy: -1, lfz: z + fz - B.ankle, lfp: th + 30, lft: 0, lk: 4, lkUp: 55 - th, rfx: x + hx + fx - 1.5, rfy: 1, rfz: z + fz - B.ankle, rfp: th + 34, rft: 0, rk: -4, rkUp: 55 - th };
    for (let i = 0; i < 5; i++) { const s = at0(p as P), l = 1 - Math.min(s.toeL[2], s.heelL[2]), k = 1 - Math.min(s.toeR[2], s.heelR[2]); if (l > 0) p.lfz += l; if (k > 0) p.rfz += k; }
    return p as P;
  };
  const go = (f: number, p: P, l: V3, r: V3, turned: number, o: { el?: V3; er?: V3 } = {}): At => {
    // (the bow gone over with him: past straight down its upper limb is the other one, so its lean is told half a turn on)
    const t = ((turned % 360) + 360) % 360, back = t > 90 && t < 270;
    return { f, p: { ...p, wAz: 0, wEl: -t, wRoll: back ? 180 : 0, draw: 0 }, l, r, el: o.el ?? [0, 0.3, 1], er: o.er ?? [0, -1, 0.3], strung: false };
  };
  const low: P = { ...L(12, 0.4, 0, 0, 6, 8), ...F(-9, -1, 0, 40, -16, -10), px: 0, pz: -16, yaw: -20, twist: -14, pitch: 24, roll: 0, bend: 20, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 0 };
  const s = (p: P): Skeleton => at0(p);
  const m = (f: number, th: number, r: number, x: number, open: number, over: number, l: V3, rr: 'floor' | 'shin', turned: number): At => {
    const p = ball(th, r, x, open, over), k = s(p);
    const R0: V3 = rr === 'floor' ? [k.shoulderR[0] + 9, k.shoulderR[1] - 3, 2.2] : add(lerp3(k.kneeR, k.ankleR, 0.35), [0, -2.4, 0]);
    return go(f, p, [k.shoulderL[0] + l[0], k.shoulderL[1] + l[1], Math.max(19.5, k.shoulderL[2] + l[2])], R0, turned);
  };
  const dive: P = { ...L(3, 0, 5, 40, 4, 4), ...F(-17, -1, 1.5, 62, -8, -6), px: -1, py: 0, pz: -9, yaw: -14, twist: -10, pitch: 62, roll: 4, bend: 24, side: 0, faceTurn: 0, faceUp: -34, faceTilt: 0 };
  const ds = s(dive);
  const ats: At[] = [
    go(0, dive, add(ds.shoulderL, [6, 17, 3]), add(ds.shoulderR, [14, -2, -13]), 24, { el: [0, 0, 1], er: [0, -1, 0.2] }),
    m(1, 92, 15.5, 5, 0.75, 18, [4, 18, 8], 'floor', 62),
    m(2, 134, 14.5, 7, 0.35, 26, [2, 16.5, 12], 'floor', 108),
    m(3, 184, 14, 6, 0.06, 26, [-2, 16.5, 12], 'shin', 158),
    m(4, 232, 14, 4, 0, 20, [-4, 18, 12], 'shin', 206),
    m(5, 276, 14, 3, 0, 12, [0, 18, 8], 'shin', 252),
    m(6, 316, 14.4, 2, 0.04, 4, [6, 17, 4], 'shin', 296),
  ];
  // (his turn counted from nothing again: his feet find the floor, the string hand already has an arrow)
  const land: P = { ...low, ...L(8, 0.4, 0, 0, 6, 8), ...F(-3, -1, 0, 24, -10, -6), px: -5, pz: -18.6, pitch: 24, bend: 34, yaw: -8, twist: -6 };
  const w = flow([
    drawn(7, -4, 46, 0.3, { at: [8.5, -4.5, 25] }, land, { er: [-0.6, -0.7, -0.2] }),
    drawn(8, -6, 38, 0.35, { at: [11, -4.5, 27] }, { ...low, pz: -18, px: -2, bend: 26 }, { er: [-0.6, -0.7, -0.2] }),
    drawn(9, -6, 32, 0.6, { at: [10, -4.5, 30] }, low, { er: [-0.8, -0.5, 0] }),
    drawn(10.4, -10, 40, 0.5, { at: [12, -4, 32] }, { ...low, ...L(10, 0.7, 0, 0, 8, 10), ...F(-8, -1.2, 0, 26, -22, -16), pz: -11, yaw: -26, twist: -14, pitch: 17, bend: 12 }, { er: [-0.7, -0.6, -0.2] }),
    drawn(12, -24, 62, 0.35, { at: [15, -2.6, 35] }, { ...R, pz: -6.8 }, { er: [-0.6, -0.7, -0.3] }),
  ]);
  const first = ats.map((a) => ({ ...flow([a, { ...a, f: a.f + 1 }]).keys[0], at: a.f * FR }));
  return { keys: [...first, ...w.keys.map((k) => ({ ...k, at: k.at + 7 * FR }))] };
}

// ---------------------------------------------------------------------------------------------
// THE POWER DRAW. He stamps the bow's foot on the floor as a man plants a pole, takes the arrow, and swings the bow up; then he sits back into the string, a step
// deeper each time, his front leg a prop before him, till he hangs from the bow and the bow is a full moon.
// (NOT DRAWN OVER THE PLANTED BOW: it is 35 long and he is 57 tall, so its grip would be at his knee, and arrow and string hand before his hips from every side:
// it was drawn so and thrown away.)
const FOOT: V3 = [15, 2.5, 0.4];
const face = { faceTurn: 0, faceUp: 0 };
const SIT1: P = { ...L(16, 0, 0, 0, 6, 6), ...F(-14, -1, 0, 0, -74, -62), px: -4, py: -0.5, pz: -8.5, yaw: -58, twist: -32, pitch: 2, roll: 14, bend: 0, side: 9, ...face, faceTilt: 2 };
const SIT2: P = { ...L(18, 0, 0, -8, 6, 6), ...F(-17, -1, 0, 0, -78, -64), px: -9.5, py: -0.5, pz: -13.2, yaw: -60, twist: -32, pitch: 0, roll: 25, bend: -2, side: 15, ...face, faceTilt: 4 };
const SIT3: P = { ...L(20.5, 0, 0, -20, 6, 6), ...F(-20, -1, 0, 0, -82, -66), px: -14, py: -0.5, pz: -14.6, yaw: -62, twist: -32, pitch: -4, roll: 33, bend: -8, side: 13, faceTurn: 0, faceUp: 6, faceTilt: 0 };
const STEPS = [[1.05, 0, 6, SIT1], [1.75, 3, 0, SIT2], [2.5, 7, -6, SIT3]] as const;
/** He at a step of it: the string at the corner of his mouth and past it, his elbow high behind him. */
const sat = (f: number, pull: number, el: number, roll: number, p: P, shake: V3 = [0, 0, 0]): At => drawn(f, el, roll, pull, add([2.0 - 2.2 * Math.max(0, pull - 1.7), -3.8, -4.4], shake), p, { er: [-1, -0.1, 0.45 + 0.55 * Math.max(0, pull - 1)] });
function bigIn(): Motion {
  const up = heading(0, 0), post = gripOn(FOOT, up, [0, 0, 1], 0);
  const stamp = (f: number, z: number, p: P, r: V3): At => { const s = at0(p); return { f, p: { ...p, wAz: 0, wEl: 0, wRoll: 0, draw: 0 }, l: add(post, [0, 0, z]), r: add(s.shoulderR, r), el: [0, 0.9, 0.2], er: [0.2, -0.7, 0.9], strung: false }; };
  const lean: P = { ...L(9, 0.6, 0, 0, 8, 10), ...F(-11, -1.4, 0, 0, -52, -40), px: 0, py: 0, pz: -8, yaw: -36, twist: -12, pitch: 14, roll: 0, bend: 12, side: 0, ...face, faceTilt: 0 };
  return flow([
    guard(0),
    stamp(2, 13, { ...lean, ...L(9, 0.6, 4, 10, 8, 10), pz: -3.5, pitch: 4, bend: 0 }, [6, -7, 2]),
    // (down: the floor feels it; his other hand is already at the quiver)
    stamp(4, 0, lean, [-4, -7, 8]),
    stamp(5.4, 0, { ...lean, pz: -8.6, bend: 14 }, [-3, -8, 11]),
    drawn(8, 14, 30, 0.45, { at: [2, -5, 44] }, { ...SIT1, px: 0, pz: -6, roll: 5, side: 3, ...L(13, 0.2, 2.6, 0, 8, 8) }, { er: [-0.6, -0.6, 0.4] }),
    sat(11, STEPS[0][0], STEPS[0][1], STEPS[0][2], SIT1),
  ]);
}
/** A step held: he is not still: the string works at him, more at each step; at the last his arms shake. Round and round. */
function held(n: 0 | 1 | 2): Motion {
  const [pull, el, roll, p] = STEPS[n], N = [16, 12, 12][n];
  return { loop: 0, keys: flow(Array.from({ length: N + 1 }, (_, i) => {
    const k = Math.sin((i / N) * Math.PI * 2), j = n === 2 ? [0.7, -0.6, 0.5, -0.8, 0.8, -0.5, 0.6, -0.7, 0.5, -0.6, 0.8, -0.7][i % 12] : n === 1 ? [0, 0.35, 0, -0.35][i % 4] : 0;
    return sat(i, pull + 0.05 * k + 0.08 * j, el + 0.5 * j, roll + j * 2, { ...p, pz: (p.pz as number) - 0.5 * k, px: (p.px as number) - 0.5 * k + 0.4 * j, side: (p.side as number) + 1.2 * k + j }, [0, 0.2 * j, 0.3 * j]);
  })).keys };
}
function bigGo(): Motion {
  // (as it leaves: the bow springs straight and leaps out of the floor, he is flung back off his seat, both heels off the floor)
  const fly: P = { ...L(6, 3, 9, -34, 10, 8), ...F(-13, -1.5, 5, -10, -50, -34), px: -21, py: -2, pz: -13, yaw: -50, twist: -30, pitch: -6, roll: 38, bend: -6, side: 14, faceTurn: 0, faceUp: 6, faceTilt: 0 };
  return flow([
    loose(0, [19.5, 2, 5], [-17, -10, 6], [0, 30, 4], { ...fly, px: -17.5, pz: -17, ...L(19, 2.8, 4, -30, 10, 10), ...F(-15, -1.5, 0, 0, -70, -50), roll: 32 }, { er: [-0.3, -0.5, 1] }),
    loose(1, [17, 3, 11], [-17, -10, 8], [2, 52, 6], { ...fly, px: -21, pz: -12.5 }, { er: [-0.3, -0.5, 1] }),
    loose(3, [14, 4, 15], [-16, -11, 9], [4, 74, 8], { ...fly, ...L(2, 3, 10, -36, 10, 8), ...F(-23, -1.5, 6, -6, -50, -34), px: -27, pz: -10 }, { er: [-0.3, -0.5, 1] }),
  ]);
}
const GO = bigGo();
function bigEnd(): Motion {
  const skid: P = { ...L(-4, 3, 0, -20, 10, 8), ...F(-32, -1.5, 0, 0, -64, -50), px: -30, py: -1, pz: -15, yaw: -50, twist: -28, pitch: 12, roll: 12, bend: 16, side: 4, faceTurn: 0, faceUp: 0, faceTilt: 0 };
  return flow([
    was(GO, 3),
    loose(2.5, [16, 4, 13], [-14, -12, 2], [5, 66, 10], { ...skid, pz: -13, px: -29, roll: 20, bend: 6 }, { er: [-0.3, -0.7, 0.8] }),
    loose(5, [19, 4, 5], [-9, -12, -13], [6, 24, 20], { ...skid, px: -31.5, pz: -17.4 }, { er: [-0.7, -0.8, 0] }),
    loose(9, [19, 3, 2], [-8, -11, -14], [6, 12, 24], { ...skid, ...L(-4, 3, 0, 0, 10, 8), px: -29, pz: -15, roll: 9 }, { er: [-0.7, -0.8, 0] }),
    loose(13, [19.5, 0, -2], [2, -9, -14], [3, -10, 40], { ...skid, ...L(-4, 2.4, 0, 0, 10, 10), ...F(-20, -1.4, 3, 8, -46, -34), px: -16, pz: -8, yaw: -40, twist: -20, roll: 3, bend: 9 }, { er: [-0.6, -0.8, -0.3] }),
    loose(17, [19.5, -3, -4], [10, -5, -13], [1, -20, 56], { ...L(3, 1.6, 2.6, 0, 10, 11), ...F(-6, -1.4, 0.8, 0, -36, -26), px: -5, pz: -6, yaw: -34, twist: -14, pitch: 11, roll: 1, bend: 8, side: -1 }, { er: [-0.4, -0.8, -0.5] }),
    guard(21),
  ]);
}

// THE BARRAGE: a fan of arrows in the string hand; a shot to every three pictures, each out of another line; four of them round and round.
const BARR: P = { ...L(14, 0.4, 0, 0, 8, 10), ...F(-14, -1.2, 0, 14, -52, -40), px: 1, pz: -12, yaw: -50, twist: -32, pitch: 9, roll: 2, bend: 10, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 3 };
export const RM_SHOT_EVERY = 3;
function barrageOn(): Motion {
  const ats: At[] = [], S = [[10, 2, 0, 4], [58, -3, 3, -4], [-22, 3, -2, 7], [82, -1, 2, -7]] as const;
  for (let i = 0; i <= 4; i++) {
    const [roll, el, up, lean] = S[i % 4], p: P = { ...BARR, px: 1 - lean * 0.35, pz: -12 + up, roll: 2 + lean, side: lean * 0.7, twist: -32 - lean * 0.5 };
    // (gone, torn back, and the next is on the string before it is seen)
    ats.push(loose(i * 3, [21, 0, 1.5 + el * 0.3], [-12, -7, 5 - i % 2 * 5], [0, el - 12, roll], { ...p, px: 5 - lean * 0.35, roll: -5 + lean }, { er: [-0.4, -0.4, 0.8] }));
    if (i < 4) { ats.push(drawn(i * 3 + 1, el, roll + 14, 0.5, { at: [13, -2, 36] }, p, { er: [-0.6, -0.7, 0] })); ats.push(drawn(i * 3 + 2, el, roll, 1.1, [2.2, -3.4, -2.6], p)); }
  }
  return { keys: flow(ats).keys, loop: 0 };
}
const BON = barrageOn();
function barrageIn(): Motion {
  return flow([
    guard(0),
    loose(3, [18, 2, -8], [-5.5, -7, 7.5], [2, -20, 40], { ...BARR, ...L(11, 0.4, 2.6, 0, 8, 10), px: -1, pz: -10, pitch: 14, bend: 12 }, { er: [0.3, -0.7, 0.9] }),
    loose(5, [19, 1, 0], [-1, -8, 12], [0, 0, 20], BARR, { er: [0.2, -0.8, 0.9] }),
    { ...was(BON, 2), f: 8 },
  ]);
}
function barrageEnd(): Motion {
  return flow([
    was(BON, 0),
    loose(2, [20, 1, 4], [-17, -9, 4], [2, 10, 20], { ...BARR, px: 6, pz: -11, roll: -10, side: -8, twist: -46 }, { er: [-0.3, -0.4, 1] }),
    loose(6, [20, 1, 0], [-15, -9, -6], [4, -12, 34], { ...BARR, px: 6, pz: -11.6, roll: -9, side: -7, twist: -42 }, { er: [-0.6, -0.7, 0.4] }),
    loose(11, [19.5, -3, -5], [8, -7, -13], [2, -30, 58], { ...L(11, 0.4, 2, 0, 9, 11), ...F(-9, -1.4, 0, 16, -38, -28), px: 2, pz: -7, yaw: -36, twist: -18, pitch: 10, bend: 6 }, { er: [-0.4, -0.8, -0.5] }),
    guard(15),
  ]);
}

// ---------------------------------------------------------------------------------------------
// STRUCK: the blow goes through him, his head the last of him; a step he has to catch himself with; then the shoulder comes forward again. Ten pictures.
function struck(behind: boolean): Motion {
  return behind ? flow([
    guard(0),
    loose(1.6, [17, 5, 3], [4, -13, 3], [14, 14, 40], { ...L(9.5, 1, 2.6, -4, 10, 12), ...F(-6, -1.4, 0, 34, -26, -18), px: 5, pz: -5.6, yaw: -10, twist: 12, pitch: 20, bend: -20, roll: 3, side: -3, faceUp: 34, faceTilt: -6 }),
    loose(4, [18, 6, -8], [12, -8, -9], [16, -24, 48], { ...L(14, 1.4, 0, 0, 10, 12), ...F(-6, -1.4, 0, 52, -20, -14), px: 9, pz: -11, yaw: -14, twist: 0, pitch: 20, bend: 18, roll: -2, side: 0, faceUp: -26, faceTilt: 4 }),
    loose(6.5, [18.5, 0, -8], [13, 0, -10], [8, -26, 56], { ...L(14, 1.2, 0, 0, 10, 12), ...F(-6, -1.4, 0, 30, -26, -18), px: 6, pz: -9, yaw: -20, twist: -4, pitch: 16, bend: 12, faceUp: -4 }),
    guard(9),
  ]) : flow([
    guard(0),
    loose(1.6, [15, 9, 5], [2, -14, 6], [26, 22, 30], { ...L(8, 1, 2.4, -18, 10, 12), ...F(-5.2, -1.4, 0, 0, -36, -26), px: -5, pz: -6.5, yaw: -46, twist: -20, pitch: -8, bend: -8, roll: 12, side: 14, faceUp: -26, faceTilt: 12 }),
    loose(4, [16, 8, -2], [-4, -13, -6], [22, 0, 40], { ...L(6.8, 1, 0, 0, 10, 12), ...F(-15, -1.8, 0, 0, -48, -38), px: -9, pz: -10, yaw: -50, twist: -24, pitch: 2, bend: 4, roll: 16, side: 12, faceUp: 22, faceTilt: 16 }),
    loose(6.5, [19, -2, -5], [12, -3, -10], [4, -22, 60], { ...L(6.8, 1, 0, 0, 10, 12), ...F(-12, -1.8, 2, 0, -40, -30), px: -1, pz: -8.5, yaw: -20, twist: 2, pitch: 20, bend: 14, roll: -3, side: -3, faceUp: -2, faceTilt: 0 }),
    guard(9),
  ]);
}

// ---------------------------------------------------------------------------------------------
// HIS FALL: shot through his own strength. He stands the bow on the floor and leans on it with all he has left; it slides away from under his hand; he turns
// on it, and sits down against nothing: his back comes to rest on air, the head sinks, the cap over his eyes, the light goes out last.
export const RM_FALL_LONG = 48;
function falling(): Motion {
  // THE BOW: where its lower end is on the floor, how far it leans back along his left side (degrees), how far round it has turned to lie flat
  const TRACK: [number, V3, number, number][] = [[7, [13, 11, 0.4], 6, 0], [15, [13, 12, 0.4], 3, 0], [18, [16, 14.8, 0.4], 12, 6], [21, [18, 15, 0.5], 46, 40], [24, [15.5, 15.6, 0.9], 78, 80], [26, [14.5, 15.6, 1.4], 88, 90], [48, [14.5, 15.6, 1.4], 88, 90]];
  const track = (f: number): { l: V3; point: V3; across: V3 } | null => {
    if (f < TRACK[0][0]) return null;
    let i = 0;
    while (i < TRACK.length - 2 && f > TRACK[i + 1][0]) i++;
    const [f0, a0, l0, r0] = TRACK[i], [f1, a1, l1, r1] = TRACK[i + 1], u = Math.min(1, (f - f0) / (f1 - f0)), k = u * u * (3 - 2 * u) * 0.5 + u * 0.5, lean = l0 + (l1 - l0) * k;
    const across: V3 = [-sind(lean), 0, cosd(lean)], point = about([cosd(lean), 0, sind(lean)], across, r0 + (r1 - r0) * k);
    return { l: gripOn(lerp3(a0, a1, k), point, across, 0), point, across };
  };
  const on = (f: number, p: P, r: V3, o: { er?: V3; el?: V3 } = {}): At => {
    const b = track(f)!, s = at0(p);
    return { f, p: { ...p, ...aimFor(b.point, b.across), draw: 0 }, l: b.l, r: add(s.shoulderR, r), el: o.el ?? [0, 0.9, 0.3], er: o.er ?? [-0.4, -0.7, -0.6], strung: false };
  };
  // (he sits, turned toward it, leaned back on nothing, one knee up)
  const seat: P = { ...L(12, 1, 0, -14, 16, 14), ...F(6, -3, 0, 0, -8, -4), px: -9, py: -1, pz: -26.6, yaw: 16, twist: 4, pitch: -22, roll: -5, bend: 12, side: -4, faceTurn: 8, faceUp: -4, faceTilt: 4 };
  const reel: P = { ...L(6.8, 1, 0, 0, 10, 12), ...F(-13, -1.6, 0, 0, -44, -32) };
  return flow([
    guard(0),
    loose(2, [14, 9, 6], [0, -14, 5], [26, 24, 24], { ...reel, ...F(-9, -1.4, 2.4, 0, -40, -30), px: -5, pz: -5.5, yaw: -44, twist: -16, pitch: -8, bend: -10, roll: 12, side: 12, faceUp: 20, faceTilt: 10 }),
    // (a stagger back, the bow set down before him like a stick)
    on(8, { ...reel, px: -4, pz: -8, yaw: -20, twist: 0, pitch: 14, bend: 18, roll: 2, side: 2, faceUp: -10, faceTilt: 4 }, [6, -2, -15], { er: [-0.6, -0.7, 0] }),
    // (all his weight on it)
    on(15, { ...reel, ...F(-13, -1.6, 0, 20, -44, -32), px: 0, pz: -11, yaw: -14, twist: 0, pitch: 18, bend: 24, roll: -2, side: 0, faceUp: -30, faceTilt: 6, out: 0.05 }, [8, 1, -15], { er: [-0.5, -0.8, 0] }),
    on(18, { ...reel, ...F(-13, -1.6, 0, 26, -44, -32), px: 2, pz: -12, yaw: -8, twist: 4, pitch: 20, bend: 24, roll: -4, side: -3, faceUp: -22, faceTilt: 2, out: 0.08 }, [7, -2, -15], { er: [-0.5, -0.8, 0] }),
    // (its foot goes out from under his hand; he swings round after it)
    on(21, { ...L(8, 1, 0, 0, 14, 14), ...F(-5, -2.4, 3, 10, -28, -20), px: 0, pz: -16, yaw: 18, twist: 12, pitch: 14, bend: 16, roll: -8, side: -10, faceUp: 4, faceTilt: -8, out: 0.1 }, [6, -14, -4], { er: [-0.2, -0.9, 0.3] }),
    on(25, { ...L(10, 1, 0, -8, 16, 14), ...F(5, -3, 0, 0, -10, -6), px: -6, pz: -22, yaw: 20, twist: 8, pitch: -8, bend: 8, roll: -6, side: -6, faceUp: 14, faceTilt: -8, out: 0.15 }, [0, -13, -12], { er: [-0.5, -0.8, 0.2] }),
    on(28, seat, [3, -9, -14], { er: [-0.6, -0.8, 0] }),
    on(30, { ...seat, pz: -25.6, pitch: -27, bend: 6, faceUp: 18, out: 0.2 }, [2, -10, -12], { er: [-0.6, -0.8, 0] }),
    on(38, { ...seat, pitch: -28, bend: 18, faceUp: -10, out: 0.45 }, [5, -6, -16], { er: [-0.6, -0.8, 0] }),
    on(48, { ...seat, pitch: -29, bend: 27, faceUp: -36, faceTilt: 12, out: 1 }, [6, -5, -17], { er: [-0.6, -0.8, 0] }),
  ], { track });
}

// ---------------------------------------------------------------------------------------------
// SHOOTING AS HE WALKS: the legs his run's own, under the new shots: ahead, to his left, back, to his right (moves3.ts WALKS), as far through their turn as the game
// has carried him by then. Shot two takes up the turn where shot one leaves it at its twentieth picture, and shot three where shot two does.
/** How far through the run's turn the game has carried him `t` seconds into a shot (slowed at its beginning). */
const carriedBy = (t: number): number => (GRIP_SPEED * (TUNE.attackSlow * Math.min(t, TUNE.attackSlowTime) + Math.max(0, t - TUNE.attackSlowTime))) / (RU_RUN3.stride as number);
const FEET = ['lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp'] as const;
/** `m` as he makes it walking the way `way`, `n` pictures of it, the turn begun `from`. */
function walked(m: Motion, way: number, n: number, from: number): Motion {
  const run = way === 0 ? RU_RUN3 : ruRunWays()[way - 1], keys = run.motion.keys, span = keys[keys.length - 1].at;
  return { ...m, keys: Array.from({ length: n }, (_, i) => {
    const p = { ...(m.keys[i].pose as Record<string, number>) }, legs = bonesAt(keys, run.rest, span * ((from + carriedBy(i * FR)) % 1)) as unknown as Record<string, number>;
    // (his hips ride as they do in the run, and give a third of what the shot has them do; whatever hangs on his shoulders goes with them)
    const dip = Math.max(-5, Math.min(1, (p.pz - R.pz) * 0.33)), on = Math.max(-3, Math.min(3, (p.px - R.px) * 0.25));
    for (const k of FEET) p[k] = legs[k];
    p.px = legs.px + on; p.py = legs.py; p.pz = legs.pz + dip;
    return { at: i * FR, pose: p as P, ease: 'lin' as const };
  }) };
}
export const RM_WALK_LONG = RM_NEXT + 1, RM_WALK_VOLLEY = 25;

// ---------------------------------------------------------------------------------------------
// WHAT IS DRAWN WITH HIM that his painter does not know: the Volley's other two arrows, the Barrage's fan of them in his string hand, the light that fills the
// arrow of the Power Draw. He is painted as ever (art/ranger_up_art.ts paintRuMove); the glint of the old shots, a white cross, is left out.
type Extra = (st: Stage, at: BowAt, d: BowDraw) => void;
const fanned = (at: BowAt, d: BowDraw, from: V3, way: V3, side: V3, degs: readonly number[], long = ARROW_LONG): void => { for (const g of degs) d.arrowAt(from, add(from, mul(add(mul(way, cosd(g)), mul(side, sind(g))), long * B.tall))); };
const EXTRA = new Map<string, Extra>();
let busy = false;
/** A picture of one of these moves, painted. */
export function paintRm(name: string, t: number, side: RuSide, bow?: BowSkin): RuFrame {
  const m = RM_MOVES[name], skin = bow ?? PLAIN_BOW, was0 = skin.extras, wild = WILD.on, x = EXTRA.get(name.replace(/_walk\d$/, ''));
  if (busy) throw new Error('one at a time');
  busy = true;
  WILD.on = false;
  if (x) skin.extras = (st, at, lights, d) => { was0?.(st, at, lights, d); x(st, at, d); };
  try {
    const f = paintRuMove(m, t, side, undefined, bow ?? PLAIN_BOW), n = ['big_1', 'big_2', 'big_3'].indexOf(name);
    if (n >= 0) { const [x, y] = turnedStage(f.drawn.st, f.spin).at(add(f.s.handR, mul(f.s.point, ARROW_LONG * B.tall))); f.lights.push({ x, y, r: 9 + n * 7, color: CYAN[3], a: 0.25 + 0.15 * n }); }
    return f;
  } finally { skin.extras = was0; WILD.on = wild; busy = false; }
}
export const RM_FPS = 30;
export const longOf = (name: string): number => Math.round(RM_MOVES[name].motion.keys[RM_MOVES[name].motion.keys.length - 1].at * 30) + (RM_MOVES[name].motion.loop !== undefined ? 0 : 1);
/** The arrow filled with light by the step of the draw (his painter's `prop` 8). */
const lit = (m: Motion, from: number, to: number): Motion => { const n = m.keys.length - 1; return { ...m, keys: m.keys.map((k, i) => ({ ...k, pose: { ...k.pose, prop: 8, pt: from + ((to - from) * i) / n } })) }; };
EXTRA.set('hold', (_st, at, d) => {
  const f = at.t * 30;
  if (f > 2.9 && f < 7.2 && !d.strung) fanned(at, d, add(at.s.handR, [2, -1, -5]), norm([-0.5, -0.3, 0.85]), norm([0.86, 0, 0.5]), [-20, 0, 20]);
  else if (d.strung && f > 5 && f < 12) fanned(at, d, at.s.handR, at.p3, at.ac, [-17, 17]);
});
/** THE LIGHT ON THE ARROW: thin torn sheets of it lying along the shaft and out past the head, longer and hotter with each step; never a tube, never a star. */
function blaze(n: number): Extra {
  return (st, at, d) => {
    if (!d.strung) return;
    // (in the paint of the other ten it is one flame in three tones: art/ranger_calm.ts, behind its switch)
    if (RANGER_CALM.on) { calmBlaze(st, at, n); return; }
    const s = at.s, tip = add(s.handR, mul(at.p3, ARROW_LONG * B.tall)), f = Math.round(at.t * 30), sd = norm([-at.p3[1], at.p3[0], 0]), up = at.ac;
    const past = [3, 7, 12][n], rows = [2, 4, 6][n];
    for (let i = 0; i < rows; i++) {
      const h = Math.abs(Math.sin((i * 7 + f * 3.1 + n) * 12.9898) * 43758.5453) % 1, h2 = Math.abs(Math.sin((i * 3 + f * 1.7) * 78.233) * 12543.123) % 1;
      const o = add(mul(up, (i % 2 ? 1 : -1) * (0.5 + (i >> 1) * 0.55)), mul(sd, (i % 3 - 1) * 0.5));
      const a = add(tip, add(mul(at.p3, -4 - h * 9), mul(o, 1.3))), b = add(tip, add(mul(at.p3, past * (0.35 + 0.65 * h2) * (1 - (i >> 1) * 0.22)), mul(o, 0.2)));
      d.thread(a, b, CYAN[i < 2 ? 3 : 2], 1.6);
    }
    if (n > 0) d.thread(add(tip, mul(at.p3, -6)), add(tip, mul(at.p3, past * 0.7)), '#ffffff', 1.9);
  };
}
EXTRA.set('big_1', blaze(0));
EXTRA.set('big_2', blaze(1));
EXTRA.set('big_3', blaze(2));
EXTRA.set('bar_in', (_st, at, d) => { if (at.t * 30 > 2.9) held3(at, d); });
EXTRA.set('bar_on', (_st, at, d) => held3(at, d));
EXTRA.set('bar_end', (_st, at, d) => { if (at.t * 30 < 8) held3(at, d); });
/** The fan of arrows in his string hand, feathers up, points down behind his wrist. */
function held3(at: BowAt, d: BowDraw): void {
  const s = at.s, fa = norm(sub(s.handR, s.elbowR));
  const way = norm(add([0, 0, -1], add(mul(fa, -0.25), [-0.35, -0.5, 0]))), sideways = norm(sub(at.p3, mul(way, dot(at.p3, way))));
  fanned(at, d, add(s.handR, mul(way, -7)), way, sideways, [-24, -8, 8, 24], 0.36);
}

const move = (name: string, motion: Motion, more: Partial<Move3> = {}): Move3 => ({ ...MOVES3.shot, name, build: B, rest: R, motion, ...more });
export const RM_MOVES: Record<string, Move3> = {
  tap1: move('Ranger anew: shot one', ONE), tap2: move('Ranger anew: shot two', TWO), tap3: move('Ranger anew: shot three', THREE),
  hold: move('Ranger anew: volley', volley()), roll: move('Ranger anew: roll', rolling()),
  big_in: move('Ranger anew: power draw, begun', lit(bigIn(), 0, 0.2)), big_1: move('Ranger anew: power draw, one', lit(held(0), 0.34, 0.6)), big_2: move('Ranger anew: power draw, two', lit(held(1), 0.67, 0.95)), big_3: move('Ranger anew: power draw, three', lit(held(2), 1, 1)),
  big_go: move('Ranger anew: power draw, let go', GO), big_end: move('Ranger anew: power draw, over', bigEnd()),
  bar_in: move('Ranger anew: barrage, begun', barrageIn()), bar_on: move('Ranger anew: barrage', BON), bar_end: move('Ranger anew: barrage, over', barrageEnd()),
  ...Object.fromEntries([0, 1, 2, 3].flatMap((w) => [
    ...[ONE, TWO, THREE].map((m, k) => [`tap${k + 1}_walk${w}`, move(`Ranger anew: shot ${k + 1}, walking ${w}`, walked(m, w, RM_WALK_LONG, k * carriedBy(RM_NEXT * FR)))] as const),
    [`hold_walk${w}`, move(`Ranger anew: volley, walking ${w}`, walked(volley(), w, RM_WALK_VOLLEY, 0))] as const,
  ])),
  struck_f: move('Ranger anew: struck', struck(false)), struck_b: move('Ranger anew: struck from behind', struck(true)), fall: move('Ranger anew: fall', falling()),
};
// (what comes out of what: so that the light of the one goes over into that of the next, art/calm_light.ts)
{
  const endOf = (m: Move3): number => m.motion.keys[m.motion.keys.length - 1].at, M = RM_MOVES, into = (a: string, b: string): void => { RU_LINKS.set(M[a], [{ at: endOf(M[a]) + FR, of: M[b], when: 0 }]); }, outOf = (a: string, b: string, when = endOf(M[b])): void => { RU_LINKS.set(M[a], [{ at: -FR, of: M[b], when }]); };
  outOf('tap2', 'tap1', (RM_NEXT - 1) * FR); outOf('tap3', 'tap2', (RM_NEXT - 1) * FR);
  for (const w of [0, 1, 2, 3]) { outOf(`tap2_walk${w}`, `tap1_walk${w}`); outOf(`tap3_walk${w}`, `tap2_walk${w}`); }
  into('big_in', 'big_1'); outOf('big_go', 'big_3', 0); outOf('big_end', 'big_go'); into('bar_in', 'bar_on'); outOf('bar_end', 'bar_on', 0);
}
