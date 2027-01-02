// HOW THE RANGER DRAWN LARGE SHOOTS (art/first/ranger.ts draws him; 27 December 2026). Behind the game's switch `heroesfirst`, off. His plain attack keeps its
// count, its times, its strength and its reach: three shots in turn, the arrow leaves at picture 10 of each, the next may begin at 20, he stands again at 28.
// THE PICTURES ARE NEW, and no shot is like the one before:
//   ONE, IN PASSING   upright and light, a half draw at the breast, almost careless, strolling into it
//   TWO, THE WHIRL    round on his front foot, cloak and feather flying out in a wheel, the bow laid over flat; low as a cat when the turn ends, and it is gone
//   THREE, THE MOON   he slides down on one knee, his whole back bent like the bow; it leaves, and he is thrown after it, back heel to bow hand one slanting line
// Each begins where the one before it ended. A move is written as a handful of moments and laid on smooth curves through them, a key to every picture.
import { about, add, bonesAt, dot, elbowFor, heading, mul, norm, solve, sub } from './../skeleton';
import type { Bones, Key3, Motion, Posed, Skeleton, V3 } from './../skeleton';
import { RF_BODY, RF_BOW } from './ranger_bones';
import { RF_GUARD, RF_RUN, runAt, runFoot } from './ranger_stand';
import { quiverOf } from './ranger';

export const FR = 1 / 30, HIT = 10, NEXT = 20, LONG = 28;
const B = RF_BODY, R = RF_GUARD, D = Math.PI / 180;
export type P = Partial<Bones>;
const cosd = (a: number): number => Math.cos(a * D), sind = (a: number): number => Math.sin(a * D);

/** One moment. `l`, `r`: where the bow hand and the string hand are; `el`, `er`: the way each elbow looks; `strung`: the string hand is on the string; `turn`: all of him turned round `pivot`, over and above the pose (degrees to his left). */
export interface At { f: number; p: P; l: V3; r: V3; el: V3; er: V3; strung: boolean; turn: number }
export const bones = (p: P): Bones => ({ ...R, ...p });
export const at0 = (p: P): Skeleton => solve(B, bones(p) as Posed);
export const ARM = (B.upperArm + B.foreArm) * 0.985;

/** A foot: its ankle from where it stands under him, how far up, on its toes by so many degrees (the ball where a flat foot's ball would be), turned, its knee. */
const onToes = (deg: number): number => (deg > 0 ? B.ball * sind(deg) + B.ankle * cosd(deg) - B.ankle : 0);
export const L = (x: number, y: number, z = 0, toes = 0, turn = 8, knee = 8): P => { const k = toes > 0 ? B.ball * (1 - cosd(toes)) : 0; return { lfx: x + k * cosd(turn), lfy: y + k * sind(turn), lfz: z + onToes(toes), lfp: toes, lft: turn, lk: knee, lkUp: 0 }; };
export const F = (x: number, y: number, z = 0, toes = 0, turn = -60, knee = -45): P => { const k = toes > 0 ? B.ball * (1 - cosd(toes)) : 0; return { rfx: x + k * cosd(turn), rfy: y + k * sind(turn), rfz: z + onToes(toes), rfp: toes, rft: turn, rk: knee, rkUp: 0 }; };

/** How far behind the grip the string is, drawn so far (0 at rest, 1 full: art/first/ranger_bones.ts bowOf); and the other way about. */
const behind = (pull: number): number => RF_BOW.brace + (RF_BOW.draw - RF_BOW.brace) * pull, pulled = (d: number): number => (d - RF_BOW.brace) / (RF_BOW.draw - RF_BOW.brace);
/** THE STRING DRAWN: `el` the arrow's way up, `roll` how far the bow is laid over to his right (0 upright, 90 flat), `pull` how far drawn; the string hand `from` the middle of his head (forward, left, up on the floor's own measure) or `at` a place, the bow hand on the arrow's line before it: where his arm does not reach so far, both come back along the line. */
export function drawn(f: number, el: number, roll: number, pull: number, from: V3 | { at: V3 }, p: P, o: { er?: V3; el?: V3; turn?: number } = {}): At {
  const s = at0(p), aim = heading(0, el), want: V3 = Array.isArray(from) ? add(s.head, from as V3) : (from as { at: V3 }).at, d = behind(pull);
  const w = sub(want, s.shoulderL), a = dot(aim, w), disc = a * a - dot(w, w) + ARM * ARM, most = disc > 0 ? -a + Math.sqrt(disc) : 0, back = Math.max(0, d - most), hand = add(want, mul(aim, -back));
  return { f, p: { ...p, wAz: 0, wEl: el, wRoll: roll, draw: pull }, l: add(hand, mul(aim, d)), r: hand, el: o.el ?? [0.1, 0.5, -0.8], er: o.er ?? [-1, 0, 0.35], strung: true, turn: o.turn ?? 0 };
}
/** HIS HANDS APART: each from its own shoulder, a way (degrees to the left of ahead, degrees up) and how much of the arm; the bow's own way. */
export type Reach = readonly [number, number, number];
/** His string hand over his shoulder at the quiver, an arrow between its fingers. */
export const QUIVER: Reach = [150, 58, 0.52], AT_QUIVER: { el?: V3; er?: V3 } = { er: [0.5, -0.8, 0.8] };
const out = (r: Reach): V3 => mul(heading(r[0], r[1]), ARM * r[2]);
export function loose(f: number, l: Reach, r: Reach, bow: Reach, p: P, o: { el?: V3; er?: V3; turn?: number } = {}): At {
  const s = at0(p), q = quiverOf(s);
  return { f, p: { ...p, wAz: bow[0], wEl: bow[1], wRoll: bow[2], draw: 0 }, l: add(s.shoulderL, out(l)), r: r === QUIVER ? add(q.mouth, add(mul(q.way, 7), mul(s.chest[0], 1.5))) : add(s.shoulderR, out(r)), el: o.el ?? [0, 0.6, -1], er: o.er ?? [-0.4, -0.7, -0.6], strung: false, turn: o.turn ?? 0 };
}
/** His stand as a moment of a move. */
export function guard(f: number, turn = 0): At {
  const s = at0({}), look = (a: V3, m: V3, b: V3): V3 => sub(m, mul(add(a, b), 0.5));
  return { f, p: { ...R }, l: s.handL, r: s.handR, el: look(s.shoulderL, s.elbowL, s.handL), er: look(s.shoulderR, s.elbowR, s.handR), strung: R.draw >= 0.2, turn };
}

const NUM = ['px', 'py', 'pz', 'yaw', 'pitch', 'roll', 'twist', 'bend', 'side', 'faceTurn', 'faceUp', 'faceTilt', 'lfx', 'lfy', 'lfz', 'lfp', 'lft', 'rfx', 'rfy', 'rfz', 'rfp', 'rft', 'lk', 'rk', 'lkUp', 'rkUp', 'wAz', 'wEl', 'wRoll', 'draw', 'hunch', 'shrug'] as const;
/** Where the ball of a foot is on the floor, seen from its ankle. */
const ballOf = (toes: number, turn: number): [number, number] => { const v = B.ball * cosd(toes) - B.ankle * sind(toes); return [v * cosd(turn), v * sind(turn)]; };
/** NO FOOT SLIDES: one that stands at two moments running, its ball less than a hand from where it was, stays on that ball and turns on it; one that goes further is lifted on its way. */
function stood(from: At[], slides: readonly [number, number] = [99, 99]): { ats: At[]; steps: [number, number][] } {
  const ats = from.map((a) => ({ ...a, p: { ...a.p } })), steps: [number, number][] = [];
  for (let i = 1; i < ats.length; i++) {
    const up: [number, number] = [0, 0];
    if (ats[i].turn === ats[i - 1].turn && !(ats[i].f > slides[0] && ats[i].f <= slides[1])) (['l', 'r'] as const).forEach((k, j) => {
      const A = bones(ats[i - 1].p) as unknown as Record<string, number>, b = bones(ats[i].p) as unknown as Record<string, number>, air = (o: Record<string, number>): number => o[`${k}fz`] - onToes(o[`${k}fp`]);
      if (air(A) > 0.6 || air(b) > 0.6) return;
      const was = ballOf(A[`${k}fp`], A[`${k}ft`]), is = ballOf(b[`${k}fp`], b[`${k}ft`]), dx = A[`${k}fx`] + was[0] - b[`${k}fx`] - is[0], dy = A[`${k}fy`] + was[1] - b[`${k}fy`] - is[1], far = Math.hypot(dx, dy);
      if (far < 5.5 && i < ats.length - 1) { const q = ats[i].p as Record<string, number>; q[`${k}fx`] = b[`${k}fx`] + dx; q[`${k}fy`] = b[`${k}fy`] + dy; } else if (far > 1) up[j] = Math.min(4.5, 1.4 + far * 0.25);
    });
    steps.push(up);
  }
  return { ats, steps };
}
/** A pose turned round a point of the floor, all of it (hands measured from the shoulders on the figure's axes turn with him; where he LOOKS does not: his neck lets go of the mark late and finds it again early, as a dancer's). */
function turned(p: Record<string, number>, hl: V3, hr: V3, deg: number, pivot: readonly [number, number]): { p: Record<string, number>; hl: V3; hr: V3 } {
  if (!deg) return { p, hl, hr };
  const c = cosd(deg), s = sind(deg), at = (x: number, y: number): [number, number] => [pivot[0] + (x - pivot[0]) * c - (y - pivot[1]) * s, pivot[1] + (x - pivot[0]) * s + (y - pivot[1]) * c], spin = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  const q = { ...p };
  // (tipped forward and to the right on the floor's axes: that tipping goes round with him too)
  const tilt = (f: string, r: string): void => { const a = p[f], b = p[r]; q[f] = a * c + b * s; q[r] = b * c - a * s; };
  tilt('pitch', 'roll'); tilt('bend', 'side');
  [q.px, q.py] = at(p.px, p.py);
  for (const [k, sg] of [['l', 1], ['r', -1]] as const) { const [x, y] = at(p[`${k}fx`], p[`${k}fy`] + sg * B.stance); q[`${k}fx`] = x; q[`${k}fy`] = y - sg * B.stance; q[`${k}ft`] += deg; q[`${k}k`] += deg; }
  q.yaw += deg; q.wAz += deg;
  return { p: q, hl: spin(hl), hr: spin(hr) };
}
/** NO LEG IS LONGER THAN IT IS: where a foot is out of reach of its hip, one that stands draws the hips to it, one in the air comes in to them. */
const LEG = (B.thigh + B.shank) * 0.988;
function reaching(p: Record<string, number>): void {
  for (let n = 0; n < 8; n++) {
    const s = at0(p as P);
    for (const [k, sg] of [['l', 1], ['r', -1]] as const) {
      const hip = sg > 0 ? s.hipL : s.hipR, to: V3 = [p[`${k}fx`], sg * B.stance + p[`${k}fy`], B.ankle + p[`${k}fz`]], d = sub(to, hip), far = Math.sqrt(dot(d, d)) - LEG;
      if (far <= 0) continue;
      const u = norm(d), air = p[`${k}fz`] - onToes(p[`${k}fp`]) > 0.6;
      if (air) { p[`${k}fx`] -= u[0] * far; p[`${k}fy`] -= u[1] * far; p[`${k}fz`] = Math.max(0, p[`${k}fz`] - u[2] * far); } else { p.px += u[0] * far * 0.6; p.py += u[1] * far * 0.6; p.pz += u[2] * far * 0.9; }
    }
  }
}
/** How far round he is at each picture of a move, over and above its poses (the whirl). */
const TURNS = new WeakMap<Motion, number[]>();
/** THE MOVE: each number on one smooth curve through its moments (a monotone cubic: never past a moment, never drifting while it holds), his hands from his shoulders on theirs, his elbows by the way they look; while the string hand is on the string it is on the arrow's line. */
export function flow(ats0: At[], more: Partial<Motion> & { pivot?: readonly [number, number]; /** from this moment to that his feet skid along the floor */ slides?: readonly [number, number] } = {}): Motion {
  const { pivot = [0, 0], slides, ...motion } = more, { ats, steps } = stood(ats0, slides), n = ats.length, T = ats.map((a) => a.f), cols: number[][] = [], S = ats.map((a) => at0(a.p));
  for (const k of NUM) cols.push(ats.map((a) => ((bones(a.p) as unknown as Record<string, number>)[k] ?? 0)));
  for (const i of [0, 1, 2]) cols.push(ats.map((a, j) => a.l[i] - S[j].shoulderL[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a, j) => a.r[i] - S[j].shoulderR[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a) => norm(a.el)[i]));
  for (const i of [0, 1, 2]) cols.push(ats.map((a) => norm(a.er)[i]));
  cols.push(ats.map((a) => a.turn));
  const slopes = cols.map((y) => {
    const d = Array.from({ length: n - 1 }, (_, i) => (y[i + 1] - y[i]) / Math.max(1e-9, T[i + 1] - T[i])), m = y.map((_, i) => (i === 0 || i === n - 1 || d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(d[i]) < 1e-9) { m[i] = 0; m[i + 1] = 0; continue; }
      const a = m[i] / d[i], b = m[i + 1] / d[i], r = a * a + b * b;
      if (r > 9) { const t = 3 / Math.sqrt(r); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
    }
    return m;
  });
  const keys: Key3[] = [], turns: number[] = [], last = T[n - 1], c0 = NUM.length;
  let le = R.le, re = R.re;
  for (let f = T[0]; f <= last + 1e-6; f++) {
    let i = 0;
    while (i < n - 2 && f >= T[i + 1] - 1e-6) i++;
    const h = T[i + 1] - T[i], u = (f - T[i]) / h;
    const val = (c: number): number => { const y = cols[c], m = slopes[c]; return (2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]; };
    const v3 = (c: number): V3 => [val(c), val(c + 1), val(c + 2)];
    let p: Record<string, number> = {};
    NUM.forEach((k, c) => { if ((k !== 'hunch' && k !== 'shrug') || Math.abs(val(c)) > 1e-6) p[k] = val(c); });
    (['lfz', 'rfz'] as const).forEach((k, j) => { if (steps[i][j] > 0) p[k] += steps[i][j] * Math.sin(Math.PI * u); });
    reaching(p);
    const s = at0(p as P), strung = ats[i].strung && (u < 1e-6 || ats[i + 1].strung);
    p.draw = 0;
    let hl = v3(c0), hr = v3(c0 + 3);
    if (strung) { const a = add(s.shoulderL, hl), b = add(s.shoulderR, hr), far = dot(sub(a, b), s.point); hr = sub(sub(a, mul(s.point, far)), s.shoulderR); p.draw = Math.max(0.2, Math.min(1.45, pulled(far))); }
    let el = v3(c0 + 6), er = v3(c0 + 9);
    const deg = val(c0 + 12); turns.push(deg);
    const t = turned(p, hl, hr, deg, pivot), sp = (v: V3): V3 => [v[0] * cosd(deg) - v[1] * sind(deg), v[0] * sind(deg) + v[1] * cosd(deg), v[2]];
    p = t.p; hl = t.hl; hr = t.hr; el = sp(el); er = sp(er);
    Object.assign(p, { lhIn: 1, lhx: hl[0], lhy: hl[1], lhz: hl[2], rhIn: 1, rhx: hr[0], rhy: hr[1], rhz: hr[2], stow: 0, prop: 0 });
    const q = bones(p as P) as Posed;
    p.le = le = elbowFor(B, q, true, el, le);
    p.re = re = elbowFor(B, q, false, er, re);
    keys.push({ at: (f - T[0]) * FR, pose: p as P, ease: 'lin' });
  }
  const m = { ...motion, keys };
  TURNS.set(m, turns);
  return m;
}
/** A picture of a move already made, as the first moment of the next. */
export function was(m: Motion, f: number): At {
  const q = { ...bonesAt(m.keys, R, f * FR) } as Posed & Record<string, unknown>, s = solve(B, q), look = (a: V3, k: V3, b: V3): V3 => sub(k, mul(add(a, b), 0.5));
  for (const k of ['from', 'to', 'mixK', 'lh2', 'rh2']) delete q[k];
  const near = (v: number): number => ((((v + 180) % 360) + 360) % 360) - 180;
  for (const k of ['yaw', 'lft', 'rft', 'lk', 'rk', 'wAz']) q[k] = near(q[k] as number);
  return { f: 0, p: q as P, l: s.handL, r: s.handR, el: look(s.shoulderL, s.elbowL, s.handL), er: look(s.shoulderR, s.elbowR, s.handR), strung: q.draw >= 0.2, turn: 0 };
}

// ---------------------------------------------------------------------------------------------
/** The string at his jaw: behind the middle of his head, on its right, a little under it (on the floor's axes). */
export const JAW: V3 = [-1.5, -4.6, -3.4], EAR: V3 = [-6.5, -5.4, -3.4];
// (AT HIS CHEEK, and not through it: the string hand stands two dots off it, the head a little away from the string, the bow nearly upright: so the string runs free from the bow's tip to his hand, past
// the brim, which stands folded up there: ranger.ts head)
export const ahead = { faceTurn: 0, faceUp: 0, faceTilt: 0 };

// (THE FORCE, docs/art/ATTACK_STANDARD.md: the draw is done by the sixth picture and only deepens after it, creeping; then all of it goes in one: the string hand
// is not let go of, it is THROWN, each time another way: down and back, up over his head, high behind him. tools/first/ranger_force.ts measures it.)
// ONE, IN PASSING: upright and light, a half draw at the breast, almost careless: he sways back, strolls into it, and it is gone.
function stride(): Motion {
  const easy: P = { ...L(13, 3, 0, 0, 10, 10), ...F(-21, -3, 0, 24, -40, -28), px: -5, py: -0.5, pz: -2.6, yaw: -54, twist: -12, pitch: -5, roll: 0, bend: -5, side: 3, ...ahead, faceTilt: 9 };
  const by: P = { ...L(20, 3, 0, 0, 10, 10), ...F(-15, -3, 0, 44, -34, -24), px: 11, py: -0.5, pz: -1.8, yaw: -50, twist: -26, pitch: 4, roll: 0, bend: -6, side: -2, ...ahead, faceTilt: 8 };
  const HIP: V3 = [6.5, -5.6, -10.5];
  return flow([
    guard(0),
    // (he rocks back, the front foot off the floor)
    drawn(3, -8, 34, 0.24, { at: [0, -6, 42] }, { ...easy, ...L(9, 3, 5, -20, 10, 10), ...F(-21, -3, 0, 0, -44, -32), px: -14, pz: -5, pitch: -8, bend: -4, faceTilt: 4 }, { er: [-0.8, -0.6, -0.5] }),
    drawn(6.4, 2, 40, 0.52, HIP, { ...easy, ...L(14, 3, 3, -10, 10, 10) }, { er: [-1, -0.5, -0.3] }),
    drawn(9, 1, 38, 0.58, add(HIP, [-1.4, 0, 0.4]), { ...easy, px: -2 }, { er: [-1, -0.5, -0.2] }),
    loose(10, [0, 2, 1], [176, 6, 1], [0, 2, 34], { ...by, px: 4, twist: -20 }, { er: [-0.5, -0.9, -0.3] }),
    loose(12, [2, -4, 1], [180, -6, 0.97], [4, -10, 36], by, { er: [-0.5, -0.9, -0.3] }),
    loose(15.5, [8, -16, 0.98], [-170, -34, 0.9], [14, -24, 44], { ...by, px: 12, pitch: 6 }, { er: [-0.6, -0.9, -0.2] }),
    loose(20, [10, -22, 0.95], [-158, -52, 0.82], [16, -30, 50], { ...by, px: 9, pz: -4, yaw: -48, pitch: 9, bend: 2 }, { er: [-0.7, -0.7, 0.1] }),
    ...home(0),
  ], { hit: HIT * FR });
}
/** Home: an arrow out of the quiver, on the string, and his stand. */
function home(T: number): At[] {
  return [
    loose(23.4, [6, -14, 0.94], QUIVER, [12, -26, 48], { ...L(19, 2, 2, 0, 7, 7), ...F(-19, -3, 0, 20, -34, -26), px: 5, pz: -8.5, yaw: -40, twist: -16, pitch: 12, bend: 8, side: -1, ...ahead }, { ...AT_QUIVER, turn: T }),
    drawn(26, -16, 28, 0.4, { at: add(at0({}).handR, [0, 0, 1]) }, { ...R, pz: -8 }, { turn: T }),
    guard(LONG, T),
  ];
}
export const ONE = stride();

// TWO, THE WHIRL: a whole turn to his right on the ball of the front foot, his back leg swung round wide, and down.
function whirl(): Motion {
  const low: P = { ...L(25, 7, 0, 0, 16, 20), ...F(-33, -8, 0, 0, -88, -74), px: -9, py: -1, pz: -23.6, yaw: -62, twist: -26, pitch: -4, roll: 2, bend: 5, side: 0, ...ahead, faceTilt: 14 };
  const off: P = { ...low, ...F(-33, -8, 0, 26, -76, -62), px: 2, pz: -25, twist: -46, pitch: 18, bend: 10, faceTilt: 4 };
  // (a hunter's draw, to the breast and not to the jaw: the arrow lies under his chin along the bow laid flat)
  const T = -360, BREAST: V3 = [3.5, -4.6, -11.5];
  return flow([
    was(ONE, NEXT),
    // (he winds up for a moment, then goes round, tall on one foot, the bow held far out, his other hand close at his quiver, where the turn is slow)
    loose(1.5, [-34, -6, 0.92], QUIVER, [-60, -10, 78], { ...L(27, 1, 0, 16, 6, 6), ...F(-12, -1, 3, 30, -40, -30), px: 19, py: 1, pz: -5, yaw: -40, twist: -30, pitch: 5, roll: 0, bend: 3, side: 0 }, { ...AT_QUIVER, turn: T * 0.16 }),
    loose(3.4, [30, 6, 0.98], QUIVER, [70, 0, 88], { ...L(27, 1, 0, 34, 6, 6), ...F(6, -8, 13, 40, -40, -40), px: 27, py: 4, pz: -2, yaw: -30, twist: 14, pitch: 0, roll: 0, bend: -2, side: 0 }, { ...AT_QUIVER, turn: T * 0.6 }),
    loose(4.9, [14, 4, 0.98], [-60, 10, 0.5], [30, 2, 84], { ...L(26, 3, 0, 14, 10, 10), ...F(-12, -8, 8, 24, -60, -56), px: 21, py: 2, pz: -9, yaw: -46, twist: -8, pitch: 2, roll: 0, bend: 2, side: 0 }, { er: [-0.4, -1, 0.4], turn: T * 0.93 }),
    drawn(6.6, 3, 72, 0.88, BREAST, { ...low, px: -3, pz: -21, ...F(-31, -8, 1, 0, -84, -72), pitch: 0 }, { er: [-1, -0.4, 0.3], turn: T }),
    drawn(9, 1, 62, 0.96, add(BREAST, [-1.6, -0.2, 0.2]), { ...low, px: -10, pz: -24, pitch: -5 }, { er: [-1, -0.2, 0.3], turn: T }),
    loose(10, [0, 1, 1], [176, 14, 1], [0, 1, 62], { ...off, px: -5, pz: -22.5, pitch: 3 }, { er: [-0.6, -0.9, 0.4], turn: T }),
    loose(12, [0, 1, 1], [-170, 8, 0.98], [0, -4, 52], off, { er: [-0.6, -0.9, 0.4], turn: T }),
    loose(15.5, [2, -2, 1], [-150, -8, 0.95], [2, -10, 48], { ...off, px: 3, pz: -25.5 }, { er: [-0.6, -0.9, 0.3], turn: T }),
    loose(20, [6, -8, 0.97], [-150, 0, 0.8], [6, -16, 50], { ...off, ...F(-33, -8, 0, 12, -80, -64), px: -2, pz: -21, twist: -26, pitch: 12 }, { er: [-0.8, -0.8, 0], turn: T }),
    ...home(T),
  ], { hit: HIT * FR, pivot: [31, B.stance + 1] });
}
export const TWO = whirl();

// THREE, THE MOON, and after it.
function moon(): Motion {
  const knee: P = { ...L(26, 0, 0, -12, 4, 4), ...F(-35, -3, 0, 68, -22, -18), px: -13, py: 0, pz: -25.4, yaw: -74, twist: -12, pitch: -23, roll: 2, bend: -22, side: 2, faceTurn: 0, faceUp: 13, faceTilt: -2 };
  const spear: P = { ...L(36, 0.5, 0, 0, 4, 4), ...F(-22, -3, 0, 64, -30, -22), px: 15, py: 0, pz: -22.5, yaw: -66, twist: -32, pitch: 31, roll: 0, bend: 8, side: 0, ...ahead };
  return flow([
    was(TWO, NEXT),
    loose(1.4, [2, 10, 0.96], QUIVER, [4, 6, 34], { ...L(20, 3, 2.5, 0, 8, 10), ...F(-24, -4, 0, 20, -70, -54), px: -3, pz: -12, yaw: -56, twist: -20, pitch: 4, roll: 0, bend: 0, side: 0, ...ahead, faceUp: 4 }, AT_QUIVER),
    // (up on his toes, the bow to the sky, before he drops)
    drawn(3.2, 34, 10, 0.5, { at: [8, -5, 57] }, { ...L(17, 1, 6, -10, 5, 5), ...F(-19, -2, 0, 30, -60, -46), px: -5, pz: -7, yaw: -60, twist: -14, pitch: -6, roll: 0, bend: -8, side: 0, ...ahead, faceUp: 12 }, { er: [-0.5, -0.8, 0.5] }),
    drawn(6.2, 11, 1, 1.06, [-3.5, -7.2, -4.8], { ...knee, px: -11.5, pz: -24.2, pitch: -20, bend: -19 }),
    drawn(9, 9, -1, 1.16, [-5, -7.4, -5.6], knee),
    // IT LEAVES, and takes him with it
    loose(10, [0, 7, 1], [-101, -24, 1], [0, 6, 6], { ...spear, px: 7, pz: -19, pitch: 12, bend: 2 }, { er: [-0.5, -0.8, 0.5] }),
    loose(12, [0, 9, 1], [-118, -10, 1], [0, 0, 38], spear, { er: [-0.2, -0.5, 1] }),
    loose(15.5, [0, 4, 1], [-132, -6, 0.98], [4, -8, 46], { ...spear, px: 18, pz: -22, pitch: 34 }, { er: [-0.2, -0.6, 0.9] }),
    loose(20.5, [3, -8, 0.97], [-166, -36, 0.88], [8, -22, 44], { ...spear, ...F(-32, -2, 0, 44, -40, -32), px: 8, pz: -17.5, yaw: -54, twist: -24, pitch: 22, bend: 6 }, { er: [-0.7, -0.7, 0] }),
    ...home(0),
  ], { hit: HIT * FR });
}
export const THREE = moon();
export const SHOTS: Readonly<Record<string, Motion>> = { tap1: ONE, tap2: TWO, tap3: THREE };
// ---------------------------------------------------------------------------------------------
// SHOOTING AS HE GOES: his shots' chest, arms and bow over his run's own legs, ahead, to his left, back and to his right (heroes/kit.gd _way_of), as far through their round as the game has
// carried him by then; each shot takes up the round where the one before it left it. From the waist up he is the archer of the shot; his hips give half way between the chest and the way
// he goes; where that would twist him in two he runs backward from the mark instead. THE WHIRL goes round on one foot, the other close over the floor, and he runs on.
/** How far through his run's round the game has carried him `t` seconds into a shot (it slows him as a shot begins: TUNE.attackSlow). */
const PACE = 4.6, roundsIn = (t: number): number => (PACE * (0.4 * Math.min(t, 0.18) + Math.max(0, t - 0.18)) * RF_RUN.tile) / RF_RUN.stride;
const wrap = (d: number): number => ((((d + 180) % 360) + 360) % 360) - 180, within = (v: number, most: number): number => Math.max(-most, Math.min(most, v));
export function going(m: Motion, way: number, f: number, from: number): Posed {
  const q = { ...posedAt(m, f) } as Posed & Record<string, number>, deg = TURNS.get(m)?.[Math.round(f)] ?? 0, a = way * 90, ph = from + roundsIn(f * FR);
  const chest = wrap(q.yaw + q.twist - deg), back = Math.abs(wrap(a - chest * 0.6)) > 105, toes = back ? wrap(a + 180) : a;
  // (hips between the chest and the way his feet go; no waist turns further than 62 degrees)
  const hips = chest + within(wrap(toes - chest) * 0.62, 62) * 1, hipYaw = Math.abs(wrap(toes - chest)) > 100 ? chest + Math.sign(wrap(toes - chest)) * 62 : hips, foot = hipYaw + within(wrap(toes - hipYaw), 40);
  // (round on one foot: from the first picture to the seventh)
  const spin = Math.abs(deg) > 0.5 && f < 7.2, k = spin ? Math.sin(Math.PI * Math.min(1, f / 7)) : 0, tuck = Math.min(1, k * 1.7);
  const put = (S: 'l' | 'r', sg: number, t: number): void => {
    const g = runFoot(back ? -t : t), c = cosd(a), s = sind(a), x = back ? -g.x * 0.95 : g.x, o = sg * (B.stance + (back ? 1.6 : -0.6)), run: V3 = [x * (back ? -1 : 1) * 1, 0, 0];
    // (along the way he goes, each foot a little to its own side of it; what a leg may reach under hips that are turned)
    let X = (back ? -1 : 1) * run[0] * c - o * sind(foot), Y = (back ? -1 : 1) * run[0] * s + o * cosd(foot), Z = back ? g.z * 0.62 : g.z, P = back ? Math.max(0, g.p * 0.6) : g.p;
    // (the left under him, on its toes, the right close behind it, a hand over the floor, both going round with him)
    const w = hipYaw + deg, ux = sg > 0 ? 1.5 : -9, uy = sg * 2.5;
    X += (ux * cosd(w) - uy * sind(w) - X) * tuck; Y += (ux * sind(w) + uy * cosd(w) - Y) * tuck; Z += ((sg > 0 ? onToes(26) : 7) - Z) * tuck; P += ((sg > 0 ? 26 : 40) - P) * tuck;
    q[`${S}fx`] = X; q[`${S}fy`] = Y - sg * B.stance; q[`${S}fz`] = Z; q[`${S}fp`] = P; q[`${S}ft`] = foot + deg; q[`${S}k`] = foot + deg; q[`${S}kUp`] = 0;
  };
  put('l', 1, ph); put('r', -1, ph + 0.5);
  const run = runAt(back ? -ph : ph), lean = back ? 0.35 : 1, tip: [number, number] = [cosd(a) * 9 * lean, sind(a) * 9 * lean];
  // (his trunk: a third of what the shot does with it, and he leans the way he goes)
  const keep = 0.45, over = { px: q.px * 0.12, py: 0, pz: run.pz + 0.25 * Math.max(-10, q.pz + 6) + 2.5 * k, pitch: q.pitch * keep + tip[0], roll: q.roll * keep - tip[1] };
  Object.assign(q, over, { yaw: hipYaw + deg, twist: chest - hipYaw, bend: q.bend * 0.7 + 3, side: q.side * 0.7 });
  q.le = elbowFor(B, q, true, [0, 0.5, -1], q.le); q.re = elbowFor(B, q, false, q.draw > 0 ? [-1, 0, 0.35] : [-0.3, -0.6, 0.6], q.re);
  // (the string hand on the string, wherever his shoulders are now)
  if (q.draw > 0) { const s = solve(B, q), hr = sub(sub(s.handL, mul(s.point, behind(q.draw))), s.shoulderR); q.rhIn = 1; q.rhx = hr[0]; q.rhy = hr[1]; q.rhz = hr[2]; }
  return q;
}
export const WALKED = NEXT + 1, walkFrom = (shot: number): number => shot * roundsIn(NEXT * FR);
/** When his hand is at the quiver and when that arrow is on the string: on the way home from each; at the beginning of the second and the third. */
export const FETCH = { home: [23.4, 26], tap2: [3.4, 6.6], tap3: [1.4, 3.2] } as const;
/** Him at a picture of a move. */
export const posedAt = (m: Motion, f: number): Posed => bonesAt(m.keys, R, f * FR);
void about;
