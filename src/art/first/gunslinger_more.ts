// WHAT BEFALLS THE GUNSLINGER, AND HOW HE GETS ABOUT: his plain roll, struck from before and behind, his fall (he lies flat), walking, running in town (art/first/gunslinger_moves.ts: what he does).
import { GF_BODY as B, GF_REST } from './gunslinger_bones';
import { EASY, STANCE, aimed, living } from './gunslinger_arms';
import { GF_MOVES, along } from './gunslinger_moves';
import type { GfMove, Key } from './gunslinger_moves';
import { ONRUN } from './gunslinger_onrun';
import { GF_WAYS, RUN, RUN_LONG, ease, footAt, onToes, overToes } from './gunslinger_ways';
import { add, dot, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Posed, V3 } from '../skeleton';

const D = Math.PI / 180, TAU = Math.PI * 2, HIP = B.ankle + B.shank + B.thigh;
/** Between two poses, each a whole one. */
const mixed = (a: Bones, b: Bones, k: number): Bones => { const A = a as unknown as Record<string, number>, Z = b as unknown as Record<string, number>, out: Record<string, number> = { ...A }; for (const n of Object.keys({ ...A, ...Z })) if (typeof (Z[n] ?? A[n]) === 'number') out[n] = (A[n] ?? 0) + ((Z[n] ?? 0) - (A[n] ?? 0)) * k; out.rhIn = k < 0.5 ? a.rhIn : b.rhIn; out.lhIn = k < 0.5 ? a.lhIn : b.lhIn; for (const n of ['wRoll', 'draw']) out[n] = k < 0.5 ? A[n] : Z[n]; return out as unknown as Bones; };
const over = (el: number): number => (Math.cos(el * D) < 0 ? 180 : 0);

// --- THE ROLL: over one shoulder as a ball, the wands tucked at his breast, and up with both of them straight out again
function ball(deg: number): Bones {
  const c = Math.cos(deg * D), s = Math.sin(deg * D), r = (x: number, z: number): [number, number] => [x * c + z * s, -x * s + z * c], M = 15.5;
  const pel = r(-7, -3), foot = (x: number, z: number): { x: number; z: number } => { const [a, b] = r(x, z); return { x: a, z: b + M - B.ankle }; }, l = foot(4, -11), q = foot(7, -9), h = r(12, -5), e = -118 - deg;
  return { ...GF_REST, px: pel[0], py: 0, pz: pel[1] + M - HIP, yaw: 8, twist: 8, roll: 0, side: 0, pitch: 30 + deg, bend: 46, hunch: 34, shrug: 0.5, faceTurn: 0, faceUp: -70 - deg, faceTilt: 0,
    lfx: l.x, lfy: 1, lfz: l.z, lfp: 10 + deg, lft: 6, rfx: q.x, rfy: -1, rfz: q.z, rfp: 10 + deg, rft: -6, lk: 10, rk: -10, lkUp: 50 - deg, rkUp: 50 - deg,
    rhIn: 1, rhx: h[0], rhy: 5, rhz: h[1], lhIn: 1, lhx: h[0], lhy: -4, lhz: h[1], re: -20, le: -20, wAz: 20, wEl: e, wRoll: over(e), pAz: -20, pEl: e, draw: over(e) };
}
const UP = aimed({ ...STANCE, px: 3, pz: -18, pitch: 14, bend: 8, yaw: 8, twist: 4, rfx: 17, lfx: -16, lfp: 24, lft: 30, lk: 24 });
export const ROLL: GfMove = { name: 'roll', n: 16, fps: 30, loop: false, calm: 6, quick: 10, late: 0.5, waves: 1, wind: () => [-90, 0, 0],
  pose: (t) => { const f = t * 30; if (f < 3.6) return mixed(aimed({ ...STANCE, px: 4, pz: -12, pitch: 26, bend: 12, yaw: 8 }), ball(20), ease(f / 3.6)); if (f < 11) return ball(20 + 340 * ((f - 3.6) / 7.4)); return mixed(ball(0), UP, ease((f - 11) / 5)); } };

// --- STRUCK, from before and from behind: thrown off his line, the wands out, and back onto it
const thrown = (name: string, keys: readonly Key[], gust: V3): GfMove => { const at = along(STANCE, keys); return { name, n: 20, fps: 30, loop: false, calm: 6, quick: 10, late: 0.5, waves: 1, pose: (t) => living(at, t * 30, () => 0), wind: (t) => add([-66, 14, 0], t < 0.2 ? gust : [0, 0, 0]) }; };
const home: Key = { f: 19, e: 'soft', p: STANCE };
export const STRUCK_F = thrown('struck_f', [{ f: 0, e: 'soft', p: { px: -6, pitch: -14 } }, { f: 2, e: 'snap', p: { px: -11, pz: -8, yaw: 30, pitch: -27, bend: -12, twist: 26, roll: 6, rAz: -38, rEl: 26, lAz: 46, lEl: -14, faceUp: 12, faceTilt: 9, rfx: 15, rfp: -16, lfx: -23, shrug: 0.5 } }, { f: 8, e: 'soft', p: { px: -9, pitch: -18, rEl: 4, lEl: -26 } }, home], [40, 0, 20]);
export const STRUCK_B = thrown('struck_b', [{ f: 0, e: 'soft', p: { px: 4, pitch: 10 } }, { f: 2, e: 'snap', p: { px: 9, pz: -12, yaw: 4, pitch: 26, bend: -8, twist: -16, rAz: -24, rEl: 30, lAz: 30, lEl: -30, faceUp: 16, faceTilt: -8, rfx: 24, lfx: -17, lfp: 30, shrug: 0.5 } }, { f: 8, e: 'soft', p: { px: 7, pitch: 18, rEl: 2, lEl: -36 } }, home], [-60, 0, 20]);

// --- THE FALL: rocked back, one last look down, his knees go, and he lies on his back, arms out, the wands still in his hands
const FLAT = { px: -18, py: 0, pz: 5.4 - HIP, yaw: 0, twist: 0, roll: 0, side: 0, pitch: -87, bend: -1, hunch: 0, shrug: 0, faceTurn: 24, faceUp: 74, faceTilt: 0, rfx: 17, rfy: -5, rfz: 1.6, rfp: -66, rft: -22, lfx: 9, lfy: 7, lfz: 1.2, lfp: -40, lft: 34, rk: -40, lk: 40, lkUp: 46, rkUp: 50, rAz: -112, rEl: -4, lAz: 78, lEl: -4, rR: 0.97, lR: 0.95 };
const falls = along(STANCE, [{ f: 0, e: 'soft', p: {} }, { f: 4, e: 'snap', p: { px: -12, pz: -8, pitch: -24, bend: -10, rAz: -40, rEl: 40, lAz: 50, lEl: 20, faceUp: 20, rfx: 14, lfx: -24 } },
  { f: 15, e: 'soft', p: { px: -8, pz: -13, pitch: 4, bend: 14, hunch: 12, rAz: -34, rEl: -62, lAz: 34, lEl: -66, faceUp: -34, yaw: 6, twist: 0, rfx: 12, lfx: -16, lfp: 20 } },
  { f: 23, e: 'in', p: { px: -14, pz: -23, pitch: -18, bend: 4, hunch: 0, rAz: -60, rEl: -40, lAz: 60, lEl: -36, faceUp: 6, rfx: 14, lfx: 2, lfp: 0, lk: 20, rk: -14, lkUp: 20, rkUp: 20 } },
  { f: 32, e: 'flow', p: FLAT }, { f: 34, e: 'snap', p: { pitch: -82, bend: 6, lkUp: 50 } }, { f: 38, e: 'soft', p: { pitch: -87, bend: -1 } }, { f: 46, e: 'soft', p: { faceTurn: 44, rAz: -100, rEl: -5, lAz: 90, bend: 1 } }]);
export const FALL: GfMove = { name: 'fall', n: 44, fps: 24, loop: false, calm: 6, quick: 8, late: 0.5, waves: 1, pose: (t) => { const f = t * 24, q = f < 24 ? living(falls, f, () => 0) : aimed(falls(f)), k = ease((f - 24) / 6); return { ...q, wRoll: q.wRoll + 88 * k, draw: q.draw - 88 * k, wEl: q.wEl + 2 * k, pEl: q.pEl + 2 * k }; }, wind: (t) => (t < 0.9 ? [-70, 14, 0] : [-4, 0, -30]) };

// --- SLOWED, HE WALKS: both wands on the line, his heels first, unhurried
export const WALK_LONG = 1, WALK_FAR = 40;
export const GLIDE: GfMove = { name: 'glide', flare: 1, n: 30, fps: 30, loop: true, waves: 2, wind: (t) => [-92, 14 * Math.sin(t * TAU), 0],
  pose: (t) => { const q = t / WALK_LONG, W = q * TAU, l = footAt(q, WALK_FAR, 0.6, 6, 34), r = footAt(q + 0.5, WALK_FAR, 0.6, 6, 34), turn = Math.cos(W - 0.3);
    return aimed({ ...STANCE, px: 0, py: 1.4 * Math.cos(W - 1.9), pz: -3.2 - 1.1 * Math.cos(2 * W - 0.5), yaw: 8 - 6 * turn, pitch: -3, roll: -3 * Math.cos(W - 1.9), side: 3 * Math.cos(W - 1.9), twist: 8 + 9 * turn, bend: 2, faceUp: 0, lfx: l.x, lfy: 1.4, lfz: l.z, lfp: l.p, lft: 10, lk: 9, rfx: r.x, rfy: -1.4, rfz: r.z, rfp: r.p, rft: -10, rk: -9, rEl: -17, lEl: -18, rR: EASY - 0.016 + 0.014 * Math.cos(W), lR: EASY - 0.016 - 0.014 * Math.cos(W), rK: 3 * Math.cos(2 * W), lK: 3 * Math.cos(2 * W + 1) }); } };

// --- IN TOWN HE RUNS with the wands put away: easy, upright, his hands loose
const S0 = standing(B);
export const TOWN_RUN: GfMove = { name: 'town_run', flare: 1, n: 16, fps: 30, loop: true, waves: 1, wind: RUN.wind,
  pose: (t) => { const q = RUN.pose(t), W = (t / RUN_LONG) * TAU, turn = Math.cos(W - 0.2);
    // (an arm goes ahead as its own leg goes back; the elbows bent as a runner's are)
    return { ...S0, ...q, stow: 1, pitch: 9, hunch: 3, twist: 14 * turn, yaw: -9 * turn, rhIn: 1, rhx: 5 + 11 * turn, rhy: -3 + 2 * turn, rhz: -19 + 5 * Math.max(0, turn), re: -14, lhIn: 1, lhx: 5 - 11 * turn, lhy: 3 - 2 * turn * -1, lhz: -19 + 5 * Math.max(0, -turn), le: -14, wRoll: 0, draw: 0 } as Bones; } };

/** HIS FEET (1 January 2027: “the feet are getting weird”, said of another): a foot that pushes off stands on its ball, never in the floor; and off the floor it bends at the ankle by 18 degrees at most: where his shin leans
 * further over it, its heel comes up. A sole flat on the floor stays flat. `free`: he is in the air or a ball, there is no floor. */
function feet(q: Bones, free = false): Bones {
  const o = { ...q } as Bones & Record<string, number>, deg = 180 / Math.PI;
  const floor = (s: string): void => { const p = o[`${s}fp`], least = onToes(p); if (free || o[`${s}fz`] >= least) return; o[`${s}fx`] += overToes(p) * ((least - o[`${s}fz`]) / least); o[`${s}fz`] = least; };
  for (const s of ['l', 'r']) floor(s);
  for (let round = 0; round < 7; round++) { const k = solve(B, o as Posed) as unknown as Record<string, V3>;
    for (const s of ['l', 'r']) { const S = s.toUpperCase(), leg = norm(sub(k[`ankle${S}`], k[`knee${S}`])), foot = norm(sub(k[`toe${S}`], k[`heel${S}`])), up = Math.acos(Math.max(-1, Math.min(1, dot(leg, foot)))) * deg - 90, w = free ? 1 : ease((Math.abs(o[`${s}fp`]) + 4 * o[`${s}fz`]) / 6);
      if (up > 16 && w > 0) { o[`${s}fp`] += (up - 16) * w; floor(s); } if (free && up < -45) o[`${s}fp`] += up + 45; } }
  return o;
}
const sure = (m: GfMove): GfMove => ({ ...m, pose: (t) => feet(m.pose(t), m.name === 'roll') });
export const GF_ALL: Record<string, GfMove> = Object.fromEntries(Object.entries({ ...GF_WAYS, ...GF_MOVES, roll: ROLL, struck_f: STRUCK_F, struck_b: STRUCK_B, fall: FALL, glide: GLIDE, town_run: TOWN_RUN, ...ONRUN(GF_MOVES.reload.hit as number, GF_MOVES.reload.spin) } as Record<string, GfMove>).map(([n, m]) => [n, sure(m)]));
