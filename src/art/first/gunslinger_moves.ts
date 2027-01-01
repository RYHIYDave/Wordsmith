// WHAT THE GUNSLINGER DOES (1 January 2027: his picks of 30 December 2026). A move is keys of `Pose` (art/first/gunslinger_arms.ts: both arms always straight out from the shoulder, the wand the
// arm's own straight end), 30 pictures a second, and the air he goes through; art/first/gunslinger_ways.ts `play` hangs his cloth along it.
//   QUICKDRAW   six shots, hands in turn, calm; every shot another shape: 1 the duellist, side on; 2 leaned back on his hind leg;
//               3 low and long, one line from muzzle to muzzle; 4 upright, in step, drawling; 5 down on one knee; 6 both swept together out of a great lunge, and it blows him back
//   RELOAD      both wands flicked down, whirled on the finger out at his sides, caught and snapped up as the ring goes out (on the run the same over running legs)
//   SCATTERSHOT both wands ahead in a deep stance, drumming by turns, a shot every third picture
//   THE DANCE   eight beats of six pictures: a step, a turn, and both arms snap out straight on the beat, crossing and opening. Each beat says where either wand looks (`BEATS`): the game turns him
//               so that it looks at somebody (godot/scripts/heroes/spellslinger.gd).
import { ARM, EASY, STANCE, STRAIGHT, aimed, living } from './gunslinger_arms';
import type { Pose } from './gunslinger_arms';
import { RUN, RUN_LONG, STAND, ease } from './gunslinger_ways';
import type { GfWay } from './gunslinger_ways';
import { add } from '../skeleton';
import type { Bones, V3 } from '../skeleton';
void ARM;

/** (`flow`: it sets off at once and goes faster and faster: nothing stands between two beats of a dance) */
export type Curve = 'soft' | 'snap' | 'in' | 'even' | 'flow';
export interface Key { f: number; e: Curve; p: Partial<Pose> }
export interface GfMove extends GfWay { /** the picture its blow lands on */ hit?: number; /** pictures a shot goes off in, and from which wand */ shots?: readonly { f: number; hand: 'r' | 'l' | 'both'; big?: boolean }[]; /** how far each wand is whirled on his finger (degrees), right and left */ spin?: (t: number) => readonly [number, number] }
const K = (f: number, p: Partial<Pose>, e: Curve = 'soft'): Key => ({ f, e, p });
const CURVE: Record<Curve, (k: number) => number> = { soft: ease, snap: (k) => 1 - (1 - k) ** 2.6, in: (k) => k * k, even: (k) => k, flow: (k) => 0.35 * k + 0.65 * k * k };

/** The pose at picture `f`. Each key goes on from the one before it; a foot that goes to another place is lifted on its way. */
export function along(from: Pose, keys: readonly Key[]): (f: number) => Pose {
  const full: Pose[] = []; let p = from;
  for (const k of keys) { p = { ...p, ...k.p }; full.push(p); }
  return (f) => {
    if (f <= keys[0].f) return full[0];
    let i = 0; while (i < keys.length - 1 && f >= keys[i + 1].f) i++;
    if (i === keys.length - 1) return full[i];
    const a = full[i] as unknown as Record<string, number>, b = full[i + 1] as unknown as Record<string, number>, u = (f - keys[i].f) / (keys[i + 1].f - keys[i].f), k = CURVE[keys[i + 1].e](u), out: Record<string, number> = { ...a };
    for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) if (typeof (b[n] ?? a[n]) === 'number') out[n] = (a[n] ?? 0) + ((b[n] ?? 0) - (a[n] ?? 0)) * k;
    for (const s of ['l', 'r']) { const far = Math.hypot(b[`${s}fx`] - a[`${s}fx`], b[`${s}fy`] - a[`${s}fy`]); if (far > 2.5) out[`${s}fz`] += Math.min(7, far * 0.28) * Math.sin(Math.PI * k); }
    return out as unknown as Pose;
  };
}
const AIR: V3 = [-50, 16, 0];
/** The air of a move: a light wind, and gusts [from, to (pictures), which way and how hard]. */
const gusts = (g: readonly (readonly [number, number, V3])[], base: V3 = AIR) => (t: number): V3 => { const f = t * 30; let w = base; for (const [a, b, v] of g) { const k = ease((f - a + 1) / 2) * ease((b + 7 - f) / 7); if (k > 0) w = add(w, [v[0] * k, v[1] * k, v[2] * k]); } return w; };
interface Made { name: string; n: number; from?: Pose; keys: readonly Key[]; hit?: number; shots?: GfMove['shots']; gust?: readonly (readonly [number, number, V3])[]; air?: V3; loop?: boolean; spin?: GfMove['spin']; spread?: number }
/** 1 at the instant of a shot, 0 three pictures off. */
const stillAt = (shots: GfMove['shots'] = []) => (f: number): number => Math.max(0, ...shots.map((s) => 1 - Math.abs(f - s.f) / 1.6));
const poses = new Map<string, (f: number) => Pose>();
const move = (m: Made): GfMove => { const at = along(m.from ?? STANCE, m.keys); poses.set(m.name, at); return { name: m.name, n: m.n, fps: 30, loop: m.loop ?? false, calm: 6, quick: 10, late: 0.5, waves: Math.max(1, Math.round(m.n / 16)), ...(m.spread ? { spread: m.spread } : {}), pose: (t): Bones => living(at, t * 30, stillAt(m.shots)), wind: gusts(m.gust ?? [], m.air), ...(m.hit === undefined ? {} : { hit: m.hit }), ...(m.shots ? { shots: m.shots } : {}), ...(m.spin ? { spin: m.spin } : {})  }; };
export const poseIn = (name: string, f: number): Pose => (poses.get(name) as (f: number) => Pose)(f);

// --- QUICKDRAW ------------------------------------------------------------------------------------------------------------------------------------
/** the picture each of the six goes off in, how many there are, and after which a next one may set off from the pose he is in then */
export const TAP_HIT = 8, TAP_N = 22, TAP_NEXT = 17;
/** AN ARM'S SHOT: it is out on the line a picture before the wand is; stretched at the instant; then the kick runs up it, the wrist first, then the elbow, which gives by a tenth of the arm, then the shoulder;
 * and it sinks back, loose. `body`: what his trunk does under it. */
const fire = (arm: 'r' | 'l', hit: number, strike: Partial<Pose>, body: Partial<Pose>, rest: Partial<Pose>, k = 1): Key[] => { const A = (az: number, el: number, r: number, wrist: number): Partial<Pose> => ({ [`${arm}Az`]: az, [`${arm}El`]: el, [`${arm}R`]: r, [`${arm}K`]: wrist });
  return [K(hit - 0.9, { ...strike, ...A(0, 0, STRAIGHT, 0) }, 'in'), K(hit, {}), K(hit + 1, { ...A(0, 2, 0.985, 15 * k) }, 'snap'), K(hit + 2.4, { ...A(0, 8 * k, 0.9945 - 0.1 * k, 12 * k), ...Object.fromEntries(Object.entries(body).filter(([n]) => n !== 'shrug')) }, 'snap'), K(hit + 4, { ...A(0, 17 * k, 0.93, 3), shrug: 0.35 * k }), K(TAP_NEXT + hit - TAP_HIT, { shrug: 0.1, ...A(0, 12, 0.955, -5), ...rest })]; };
const HOME = K(TAP_N - 1, STANCE);
const tap = (n: number, arm: 'r' | 'l', coil: Partial<Pose>, strike: Partial<Pose>, body: Partial<Pose>, rest: Partial<Pose>, gust: readonly (readonly [number, number, V3])[] = [[8, 11, [-80, 0, 0]]]): GfMove =>
  move({ name: `tap${n}`, n: TAP_N, ...(n > 1 ? { from: poseIn(`tap${n - 1}`, TAP_NEXT) } : {}), hit: TAP_HIT, shots: [{ f: TAP_HIT, hand: arm }], gust, keys: [K(0, n > 1 ? {} : STANCE), K(7.0, coil), ...fire(arm, TAP_HIT, strike, body, rest), HOME] });
// (1: THE DUELLIST. Side on, as thin as he can make himself; the arm comes up from the floor to the line of the shot; the left one stays out, a hand lower)
export const TAP1 = tap(1, 'r', { px: -6, pz: -8, yaw: 52, twist: 22, pitch: -10, rAz: -6, rEl: -66, rR: 0.86, lAz: 4, lEl: -34, lR: 0.95, faceUp: -5 },
  { px: 2.5, pz: -5.5, yaw: 66, twist: 20, pitch: -3, bend: -4, side: 0, lAz: 0, lEl: -24, rfx: 22, rfy: 1, lfx: -19, lfy: 1 }, { px: 0, pitch: -10 }, { px: -1, pitch: -7, rEl: 22, lEl: -20, lR: 0.965, faceUp: 0 });
// (2: LEANED BACK. The left shoulder comes round before the right; the right wand sinks from its kick)
export const TAP2 = tap(2, 'l', { px: 1, pz: -8, yaw: 30, twist: 6, pitch: 2, lAz: 12, lEl: -70, lR: 0.84, rEl: 8, rR: 0.93 },
  { px: -8, pz: -9.5, yaw: -26, twist: -26, pitch: -19, bend: -6, rAz: -4, rEl: -22, rR: 0.95, rK: -4, rfx: 20, rfy: 1, lfx: -18, lfy: 1, lft: 30, lk: 26, faceUp: 2, faceTilt: 5 }, { px: -10, pitch: -23 }, { px: -7, pitch: -16, lEl: 12, rEl: -26, rR: 0.968 });
// (3: LOW AND LONG. Out of the lean into a long low lunge, the right arm swung in from his side onto the shot; the left behind him: one line from point to point)
export const TAP3 = tap(3, 'r', { px: -6, pz: -12, yaw: 20, twist: 10, pitch: -12, rAz: -84, rEl: 4, rR: 0.86, lAz: 70, lEl: -4, lR: 0.9, rfx: 24, rfy: -2 },
  { px: 8, pz: -19, yaw: 62, twist: 26, pitch: 10, bend: 4, lAz: 172, lEl: 4, lR: 0.97, rfx: 30, rk: -2, lfx: -21, lft: 62, lfp: 20, lk: 46, faceUp: 2 }, { px: 5.5, pz: -18, pitch: 5 }, { px: 5, pz: -17, rEl: 2, lEl: 0, lR: 0.955 }, [[5, 14, [0, -54, -10]]]);
// (4: IN STEP. He walks up out of it, one unhurried step, tall, his hat back; the left arm comes through from behind and up; the right one stays out, low)
export const TAP4 = tap(4, 'l', { px: 7, pz: -7, yaw: 10, twist: -4, pitch: 4, lAz: 70, lEl: -60, lR: 0.82, rEl: -20, rR: 0.94, rfx: 20, lfx: 2, lft: 20, lfp: 0, lk: 12 },
  { px: 6, pz: -1.6, yaw: -46, twist: -18, pitch: -9, bend: -5, rAz: -6, rEl: -32, rR: 0.955, rK: -4, lfx: 17, lfy: 1, lft: 0, lk: 2, rfx: -1, rfy: -1, rft: -42, rk: -30, faceUp: 6, faceTilt: -4 }, { px: 3, pitch: -14 }, { px: 4, pitch: -8, lEl: 20, rR: 0.968 });
// (5: ON ONE KNEE. His left knee drops under him, the right arm comes up onto the line, the left one sinks beside it)
export const TAP5 = tap(5, 'r', { px: 2, pz: -14, yaw: 6, twist: 6, pitch: 8, rEl: -74, rAz: -10, rR: 0.84, lAz: 4, lEl: 4, lR: 0.92, rfx: 14, rft: -6, rk: -6, lfx: -8, lfp: 40 },
  { px: 1, pz: -23.5, yaw: 34, twist: 20, pitch: 4, bend: 0, lAz: 0, lEl: -19, lR: 0.95, lK: -4, rfx: 22, rk: -3, lfx: -15, lfy: 3, lfp: 66, lft: 20, lk: 14, lkUp: -66, faceUp: 0, faceTilt: 2 }, { px: -1.5, pitch: -4 }, { px: 0, pitch: 0, rEl: 18, lEl: -14, lR: 0.965 });
// (6: BOTH TOGETHER. Up off the knee, both arms flung open to his sides, and both swept together onto the line as he throws himself into the lunge; the two shots as one blow him back on his heels)
const both = fire('r', 11, { px: 9, pz: -13, yaw: 0, twist: 0, pitch: 15, bend: 6, rfx: 27, rfy: -3, rft: -8, lfx: -20, lfy: 4, lft: 30, lfp: 16, lk: 22, faceUp: 4, faceTilt: 0 }, { px: -9, pz: -9, pitch: -24, bend: -12, rfx: 15, rfp: -14, lfx: -21, faceUp: 8 }, { px: -11, pz: -10, pitch: -16, rfp: 0, rAz: -12 }, 1.35)
  .map((k): Key => ({ ...k, p: { ...k.p, ...Object.fromEntries(Object.entries(k.p).filter(([n]) => /^r(Az|El|R|K)$/.test(n)).map(([n, v]) => [`l${n.slice(1)}`, n === 'rAz' ? -(v as number) : v])) } }));
export const TAP6 = move({ name: 'tap6', n: 29, from: poseIn('tap5', TAP_NEXT), hit: 11, shots: [{ f: 11, hand: 'both', big: true }], gust: [[11, 16, [-120, 0, 0]]], keys: [
  K(0, {}), K(4, { rAz: -40, rEl: -30, rR: 0.78, lAz: 40, lEl: -30, lR: 0.78, px: -3, pz: -10, lkUp: 0, lfp: 20 }),
  K(9, { px: -7, pz: -4, yaw: 6, twist: 0, pitch: -14, bend: -10, rAz: -96, rEl: 2, rR: 0.93, lAz: 96, lEl: 2, lR: 0.93, rK: 0, lK: 0, lfp: 0, lfx: -12, lft: 34, rfx: 15, faceUp: 4 }), ...both, K(28, STANCE)] });
export const TAPS = [TAP1, TAP2, TAP3, TAP4, TAP5, TAP6] as const;

// --- THE RELOAD -----------------------------------------------------------------------------------------------------------------------------------
export const RELOAD_SNAP = 45;
const turns = (f: number): number => 360 * 4 * ease((f - 7) / 31);
/** The arms of it at picture `f`: shared by the standing one and the one on the run. */
const RELOAD_KEYS: readonly Key[] = [
  K(0, { rEl: 14, lEl: 14, rR: 0.95, lR: 0.94 }),
  K(5, { px: 0, pz: -6, yaw: 8, twist: 0, pitch: 8, bend: 4, rAz: -40, rEl: -62, rR: 0.985, lAz: 40, lEl: -62, lR: 0.98, rK: -18, lK: -18, faceUp: -12, rfx: 12, rft: -14, lfx: -9, lft: 30, lk: 20 }, 'snap'),
  K(10, { px: -3, pz: -2.5, pitch: -4, bend: -3, rAz: -60, rEl: -34, rR: 0.88, lAz: 60, lEl: -34, lR: 0.9, rK: 0, lK: 0, faceUp: 10 }),
  K(22, { px: -3, py: 2.5, pz: -3, roll: 5, side: -8, yaw: 16, rAz: -70, rEl: -18, rR: 0.93, lAz: 62, lEl: -40, lR: 0.84, faceUp: 14, faceTilt: -5 }),
  K(34, { py: -2.5, roll: -5, side: 8, yaw: 0, rAz: -56, rEl: -40, rR: 0.84, lAz: 72, lEl: -18, lR: 0.93, faceTilt: 5 }),
  K(41, { px: -5, py: 0, pz: -9, roll: 0, side: 0, yaw: 10, pitch: 4, rAz: -18, rEl: -60, rR: 0.8, lAz: 18, lEl: -60, lR: 0.8, faceUp: -4, faceTilt: 0 }),
  K(RELOAD_SNAP - 0.6, { px: 2, pz: -7, yaw: 4, twist: 0, pitch: -4, bend: -4, rAz: 0, rEl: 2, rR: 0.99, lAz: 0, lEl: 2, lR: 0.985, rfx: 18, lfx: -14, lft: 40, lk: 30, faceUp: 2 }, 'in'),
  K(48, { px: -1, pz: -9, rEl: 9, lEl: 9, rR: 0.92, lR: 0.92, rK: 6, lK: 6 }, 'snap'), K(56, STANCE)];
export const RELOAD = move({ name: 'reload', n: 57, hit: RELOAD_SNAP, gust: [[45, 50, [-40, 0, 130]]], keys: RELOAD_KEYS, spin: (t) => [turns(t * 30), turns(t * 30)] });
const runs = (t: number): Bones => RUN.pose(t % RUN_LONG);
export const RELOAD_RUN: GfMove = { name: 'reload_run', flare: 1, n: 55, fps: 30, loop: false, hit: RELOAD_SNAP, spin: RELOAD.spin, wind: RUN.wind, waves: 3,
  pose: (t) => { const a = aimed(poseIn('reload', t * 30)), r = runs(t); return { ...r, faceUp: a.faceUp * 0.6, rhx: a.rhx, rhy: a.rhy, rhz: a.rhz, lhx: a.lhx, lhy: a.lhy, lhz: a.lhz, wAz: a.wAz, wEl: a.wEl, wRoll: a.wRoll, pAz: a.pAz, pEl: a.pEl, draw: a.draw }; } };

// --- SCATTERSHOT ----------------------------------------------------------------------------------------------------------------------------------
const DEEP: Partial<Pose> = { px: 1, pz: -14, yaw: 0, twist: 0, pitch: 8, bend: 6, hunch: 5, rfx: 19, rfy: -3.5, rft: -12, rk: -10, lfx: -17, lfy: 5, lft: 34, lk: 26, faceUp: 2, faceTilt: 0 };
export const HOLD = move({ name: 'hold', n: 8, keys: [K(0, STANCE), K(6, { px: -6, pz: -10, pitch: -8, yaw: 0, twist: 0, rAz: 34, rEl: -28, rR: 0.86, lAz: -34, lEl: -20, lR: 0.88, lfx: -17, rfx: 14 }), K(7, { ...DEEP, rAz: 0, rEl: 0, rR: STRAIGHT, lAz: 0, lEl: 16, lR: 0.9, lK: 8 }, 'in')] });
/** (right, left, right: a shot every third picture; whoever does not shoot just now comes down from his kick) */
export const HOLD_ON: GfMove = { name: 'hold_on', flare: 1, n: 12, fps: 30, loop: true, calm: 6, quick: 10, late: 0.5, waves: 1, wind: (t) => [-110 - 24 * Math.cos((t * 30 / 3) * Math.PI * 2), 24, 0],
  shots: [0, 1, 2, 3].map((i) => ({ f: i * 3, hand: i % 2 ? 'l' : 'r' } as const)),
  pose: (t) => {
    // (`g`: pictures since the arm's own shot. Out at the shot; the wrist is thrown up, a picture later the elbow gives, then the shoulder; and it drives out again, the wand last)
    const f = ((t * 30) % 12 + 12) % 12, hump = (g: number, at: number, wide: number): number => { let d = Math.abs((((g - at) % 6) + 6) % 6); d = Math.min(d, 6 - d); return Math.max(0, 1 - d / wide) ** 1.3; }, slow = Math.sin((f / 12) * Math.PI * 2);
    const arm = (g: number): [number, number, number] => [15 * hump(g, 2.9, 2.4), STRAIGHT - 0.1 * hump(g, 2.3, 1.9) - 0.02 * hump(g, 4, 1.5), 17 * hump(g, 1.3, 1.6) - 13 * hump(g, 4.8, 1.3)], [re, rr, rk] = arm(f), [le, lr, lk] = arm(f - 3), push = Math.cos((f / 6) * Math.PI * 2);
    return aimed({ ...STANCE, ...DEEP, twist: 19 * push, yaw: 5 * slow, px: 0.4 + 1.3 * Math.abs(push), pz: -13.6 - 0.9 * Math.abs(push), py: 1.6 * slow, side: 4 * Math.sin((f / 6) * Math.PI * 2 + 0.6), rAz: -3 - 4 * slow, lAz: 3 - 4 * slow, rEl: re, rR: rr, rK: rk, lEl: le, lR: lr, lK: lk } as Pose);
  } };
/** (out of it with both arms flung open to his sides, level) */
export const HOLD_END = move({ name: 'hold_end', n: 20, from: { ...STANCE, ...DEEP }, gust: [[0, 4, [-80, 0, 0]]], keys: [K(0, { rEl: 14, lEl: 20, rR: 0.9, lR: 0.9, rK: 8, lK: 10 }), K(5, { px: -3, pz: -10, pitch: -6, bend: -6, hunch: 0, rEl: 2, lEl: 2, rAz: -88, lAz: 88, rR: 0.985, lR: 0.98, rK: 0, lK: 0, faceUp: 4 }, 'snap'), K(9, { px: -3, pz: -9, rR: 0.94, lR: 0.945, rEl: -6, lEl: -8 }), K(19, STANCE)] });

// --- THE DANCE ------------------------------------------------------------------------------------------------------------------------------------
export const BEAT = 6;
/** Its eight beats: where either wand looks as it goes off (degrees to his left of the way he faces), and how he stands there. */
export const BEATS: readonly (Partial<Pose> & { rAz: number; lAz: number })[] = [
  // before him and behind him: a long lunge, one line
  { rAz: 0, lAz: 180, rEl: 0, lEl: 0, px: 5, py: 0, pz: -13, yaw: 74, twist: 16, pitch: 4, side: 0, rfx: 25, rfy: -1, lfx: -18, lfy: 2, rft: -2, lft: 76, lk: 66, rk: 0 },
  // both sides at once, deep, his knees wide
  { rAz: -90, lAz: 90, rEl: 0, lEl: 0, px: 0, pz: -17, yaw: 0, twist: 0, pitch: 2, bend: 2, rfx: 2, rfy: -13, lfx: 0, lfy: 13, rft: -50, lft: 50, rk: -48, lk: 48, lfp: 0 },
  // crossed before him at the full length of both arms, tall, his feet together
  { rAz: 45, lAz: -45, rEl: 2, lEl: -12, px: 2, pz: -1.5, yaw: 0, twist: 0, pitch: 5, rfx: 5, rfy: 2, lfx: -3, lfy: -1, rft: 6, lft: 20, rk: 4, lk: 14 },
  // on one knee, both the one way
  { rAz: 0, lAz: 0, rEl: 0, lEl: 0, px: 0, pz: -22, yaw: 10, twist: 6, pitch: 8, rfx: 19, rfy: -3, lfx: -13, lfy: 3, rft: -5, lft: 12, rk: -4, lk: 10, lfp: 62, lkUp: -62 },
  // leaned far back off the front foot: the left before him, the right behind
  { rAz: -180, lAz: 0, rEl: 0, lEl: 0, px: -7, pz: -8, yaw: -72, twist: -16, pitch: -10, lfx: 17, lfy: 1, rfx: -14, rfy: -2, lft: 0, rft: -70, lk: 2, rk: -60, lfp: -12, lkUp: 0 },
  // a slanting line through him, off one leg, the other swung out
  { rAz: -45, lAz: 135, rEl: 0, lEl: 0, px: 2, pz: -4, yaw: 10, twist: 8, pitch: 0, side: 10, rfx: 6, rfy: -3, lfx: -18, lfy: 14, lfz: 9, lfp: 30, rft: -40, lft: 60, rk: -30, lk: 60 },
  // crossed the other way over, low
  { rAz: 45, lAz: -45, rEl: -12, lEl: 2, px: 4, pz: -14, yaw: 0, twist: 0, pitch: 12, side: 0, rfx: 18, rfy: 1, lfx: -14, lfy: -2, lfz: 0, lfp: 26, rft: 4, lft: 24, rk: 2, lk: 20 },
  // open again, tall and proud, both sides, on his toes
  { rAz: -90, lAz: 90, rEl: 4, lEl: 4, px: 0, pz: 0.5, yaw: 0, twist: 0, pitch: -8, bend: -6, rfx: 4, rfy: -3, lfx: -4, lfy: 3, lfp: 30, rft: -30, lft: 30, rk: -20, lk: 24, rfp: 0 },
];
const near = (a: number, to: number): number => a + 360 * Math.round((to - a) / 360);
const danced: Key[] = []; { let r = BEATS[7].rAz, l = BEATS[7].lAz; const all = [BEATS[7], ...BEATS];
  all.forEach((b, i) => { void near; r = b.rAz; l = b.lAz; const q = { lfz: 0, lkUp: 0, rfp: 0, lfp: 0, bend: 0, side: 0, faceUp: 0, faceTilt: 0, rK: 0, lK: 0, roll: 0, py: 0, ...b, rAz: r, lAz: l };
    const f = (i - 1) * BEAT; danced.push(K(f - 0.7, { ...q, rR: STRAIGHT, lR: STRAIGHT }, 'flow'), K(f + 0.3, {}), K(f + 1.3, { rEl: (q.rEl ?? 0) + 4, lEl: (q.lEl ?? 0) + 4, rR: 0.95, lR: 0.95, rK: 13, lK: 13 }, 'snap'), K(f + 2.3, { rEl: (q.rEl ?? 0) + 9, lEl: (q.lEl ?? 0) + 9, rR: 0.895, lR: 0.895, rK: 4, lK: 4, pz: (q.pz ?? 0) + 1.4, px: (q.px ?? 0) * 0.7 })); }); }
/** (the first beat lands on picture 0; picture 48 is picture 0 again. Between two beats the coat is thrown out round him by the turn: `flare`) */
export const BIG_ON = move({ name: 'big_on', n: 8 * BEAT, shots: BEATS.map((_, i) => ({ f: i * BEAT, hand: 'both' as const })), loop: true, spread: 120, air: [-46, 10, -52], keys: [...danced, K(8 * BEAT - 0.7, { ...danced[4].p }, 'flow'), K(8 * BEAT + 0.3, {})] });
export const BIG_IN = move({ name: 'big_in', n: 10, gust: [], keys: [K(0, STANCE), K(5, { px: -3, pz: -8, yaw: 20, twist: -10, pitch: 6, rAz: 30, rEl: -50, lAz: -30, lEl: -50, faceUp: -10, rfx: 9, lfx: -6 }), K(10, { ...danced[4].p }, 'in')] });
export const BIG_END = move({ name: 'big_end', n: 34, from: { ...STANCE, ...danced[4].p } as Pose, gust: [], keys: [K(0, {}), K(7, { ...BEATS[2], rEl: 20, lEl: 20, bend: 0, lfp: 0, lkUp: 0 }, 'in'), K(13, { rAz: -50, lAz: 50, rEl: -50, lEl: -50, px: 0, pz: -3, pitch: -5, faceUp: -10 }, 'snap'), K(33, STANCE)], spin: (t) => { const a = 720 * ease((t * 30 - 10) / 18); return [a, a]; } });

export const GF_MOVES = { tap1: TAP1, tap2: TAP2, tap3: TAP3, tap4: TAP4, tap5: TAP5, tap6: TAP6, reload: RELOAD, reload_run: RELOAD_RUN, hold: HOLD, hold_on: HOLD_ON, hold_end: HOLD_END, big_in: BIG_IN, big_on: BIG_ON, big_end: BIG_END } as const;
void STRAIGHT; void STAND;
