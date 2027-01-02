// THE CANNONEER DRAWN ANEW: HOW HE STANDS (three tries, the strongest kept), told on his bones (cannoneer_bones.ts).
import { toes } from './cannoneer_bones';
import type { CfMove, K, Pose } from './cannoneer_bones';

const L = (x: number, y: number, z = 0, up = 0, turn = 26, knee = 34): Pose => ({ lfx: x, lfy: y, lfz: z, lfp: up, lft: turn, lk: knee });
const R = (x: number, y: number, z = 0, up = 0, turn = -30, knee = -36): Pose => ({ rfx: x, rfy: y, rfz: z, rfp: up, rft: turn, rk: knee });
const G = (gx: number, gy: number, gz: number, gaz: number, gel: number, grl = 0): Pose => ({ gx, gy, gz, gaz, gel, grl, gf: 0, gl: 0 });

/** ONE, THE LIFT: feet wide as at the bar, knees out over them, the gun at his right hip and out before him, his left shoulder pushed to the eye with the arm that bears it, his head low in front of his shoulders. */
export const LIFT: Pose = {
  ...L(9, 7.5), ...R(-1, -5), pz: -4.8, px: -1.5, py: 1.6, yaw: -15, twist: -24, pitch: 1, bend: 6, side: 1, hunch: 8, shrug: 0.2, faceTurn: 0, faceUp: -1,
  ...G(-1.5, -18, -16, 4, 8), l: 'over', ou: 28, oa: 118, r: 'gun', le: 45, re: 0, em: 0.35,
};
/** TWO, THE HAUL: the iron drags him forward: a long step, both arms long, the mouth low before his front foot, his back a hump over it. */
export const HAUL: Pose = {
  ...L(12, 2), ...R(-14, -4), pz: -7, px: 1, py: 0, yaw: -20, twist: -39, pitch: 10, bend: 20, side: 4, hunch: 20, shrug: 0.6, faceTurn: 0, faceUp: 0,
  ...G(4, -17, -24, 8, -14), l: 'over', ou: 24, oa: 150, r: 'gun', le: 0, re: 0, em: 0.35,
};
/** THREE, ON THE SHOULDER: the gun along his right shoulder as a man carries a beam, his left hand up under it, his hip out the other way. */
export const BEAM: Pose = {
  ...L(4, 3), ...R(-5, -3), pz: -3.6, px: 0, py: 3, yaw: -30, twist: -16, pitch: -2, bend: 4, side: -6, hunch: 4, shrug: 0, faceTurn: 6, faceUp: 0,
  ...G(-4, -20, 7, 2, 10), l: 'over', ou: 26, oa: 180, r: 'gun', le: 0, re: 0, em: 0.35,
};
/** HOW HE STANDS: the first of the three. Every key of a move that does not say a number has this one's. */
export const CF_REST: Pose = LIFT;
const P = (...p: Pose[]): Pose => Object.assign({}, ...p) as Pose, k = (f: number, ...p: Pose[]): K => ({ f, p: P(...p) });
const S0 = CF_REST as Required<Pick<Pose, 'gx' | 'gy' | 'gz' | 'gaz' | 'gel' | 'pz' | 'px' | 'py' | 'yaw' | 'twist' | 'bend' | 'side' | 'le'>>;
/** The gun at his hip, moved from there: forward, to his left, up; its mouth to his left and up. */
const HIP = (x = 0, y = 0, z = 0, az = 0, el = 0): Pose => G(S0.gx + x, S0.gy + y, S0.gz + z, S0.gaz + az, S0.gel + el);

/** HE STANDS: the iron sinks with his breath and he lifts it again, first with his knees; his weight goes over to one foot and back; the wind has his scarf. */
export const STAND: CfMove = { name: 'stand', loop: true, n: 60, swings: true, flow: { breath: 0.8 }, keys: [
  k(0, { wv: 0 }), k(15, { pz: S0.pz - 1.5, bend: S0.bend + 2.6, ...HIP(0, 0, -0.8, 0, -1.8), wv: 0.5 }), k(30, { pz: S0.pz + 0.2, py: S0.py + 1.4, px: S0.px + 0.6, bend: S0.bend - 1.6, side: S0.side + 1.6, faceTurn: 7, ...HIP(0, 0, 0.5, 0, 0.8), wv: 1 }),
  k(45, { pz: S0.pz - 1.6, py: S0.py + 1, bend: S0.bend + 2.8, faceTurn: -5, ...HIP(0, 0, -0.9, 0, -2), wv: 1.5 }), k(60, { wv: 2 }),
] };

/** How far he goes in a picture at a run (dots; thirty pictures a second): his pace in the game, as it is. */
export const GOES = (4.6 * 32) / (2 / Math.sqrt(3)) / 30;
/** HE GOES: a wide rolling gait, all of him over the foot that bears him; a foot on the floor stays on its stone. The iron comes a beat after him. */
export function going(name: string, n: number, pace: number, base: Pose, o: { wide: number; lift: number; heel: number; lean: number; hunch: number; sink: number; bob: number; sway: number; swing: number; bears: number }, more: (step: number, roll: number, u: number) => Pose): CfMove {
  const keys: K[] = [], reach = (pace * n * o.bears) / 2, TOE = 9.6;
  const foot = (u0: number, left: boolean): Pose => {
    const u = ((u0 % 1) + 1) % 1, y = left ? -o.wide : o.wide, t = left ? 13 : -15, kn = left ? 16 : -18;
    // (the ball of his foot is what stays where it is; the heel comes up behind it)
    let ball: number, up: number, off = 0;
    if (u < o.bears) { const q = u / o.bears; ball = reach - 2 * reach * q; up = q < 0.14 ? -16 * (1 - q / 0.14) : q > 0.52 ? o.heel * Math.pow((q - 0.52) / 0.48, 1.4) : 0; }
    else { const q = (u - o.bears) / (1 - o.bears), s = q * q * (3 - 2 * q); ball = -reach + 2 * reach * s + Math.sin(Math.PI * Math.min(1, Math.max(0, (q - 0.45) / 0.55))) * o.wide; up = o.heel * (1 + 0.5 * Math.sin(Math.PI * Math.min(1, q * 2.4))) * (1 - Math.min(1, q * 1.15)) - 16 * Math.max(0, (q - 0.6) / 0.4); off = Math.sin(Math.PI * Math.pow(q, 0.82)) * o.lift; }
    const a = (up * Math.PI) / 180, x = ball - TOE * Math.cos(a) + 3.6 * Math.sin(a) + 7, z = (up > 0 ? toes(up) : up < 0 ? 4 * Math.sin(-a) : 0) + off;
    return left ? { lfx: x, lfy: y, lfz: z, lfp: up, lft: t, lk: kn } : { rfx: x, rfy: y, rfz: z, rfp: up, rft: t, rk: kn };
  };
  for (let f = 0; f <= n; f++) {
    const u = f / n, step = Math.cos((u - o.bears * 0.42) * 4 * Math.PI), roll = Math.sin((u + 0.04) * 2 * Math.PI), turn = Math.cos((u + 0.02) * 2 * Math.PI);
    keys.push(k(f, base, foot(u, true), foot(u + 0.5, false), {
      px: 0, py: 0.8 + roll * o.sway * 0.42, pz: -o.sink - step * o.bob, pitch: o.lean, bend: o.hunch + step * 2.2, roll: -roll * o.sway * 0.6, side: roll * o.sway * 0.9,
      yaw: (base.yaw ?? 0) + turn * o.swing, twist: (base.twist ?? 0) - turn * (o.swing + 1), faceTurn: 0, faceUp: 2, vx: pace, wv: u * 2,
    }, more(Math.cos((u - o.bears * 0.42 - 0.075) * 4 * Math.PI), roll, u)));
  }
  return { name, n, loop: true, swings: true, keys };
}
export const RUN: CfMove = going('run', 20, GOES, P(CF_REST, { yaw: -17, twist: -24 }), { wide: 5, lift: 8.5, heel: 58, lean: 13, hunch: 7, sink: 3.4, bob: 2.6, sway: 8, swing: 9, bears: 0.37 },
  (st, ro) => HIP(-1 - st * 0.4, -ro * 0.5, 0.6 - st * 2.0, ro * 2, 1.5 - st * 4));

/** IN TOWN nobody is about to be shot at: the gun over his right shoulder as he carries a beam off a ship, his fist round its tiller before it, the other on his belt; one hip out. (Its way is told past upright, so that it goes over his shoulder on its way there and is never swung before him.) */
export const TOWN: Pose = P(CF_REST, {
  ...L(3, 1, 0, 0, 24, 24), ...R(-1, 0, 0, 0, -30, -26), pz: -2.2, px: -1, py: 2.4, yaw: -6, twist: 4, roll: -3, pitch: -2, bend: 3, side: 5, hunch: 5, shrug: 0.05, faceTurn: 4, faceUp: 0,
  ...G(13.5, -14.5, 13.5, 22, 150, 180), r: 'gun', ru: -1.8, l: 'free', lx: 11.5, ly: 17.5, lz: -21, lp: null, le: 10, re: 0,
});
export const TOWN_STAND: CfMove = { name: 'town_stand', loop: true, n: 60, swings: true, flow: { breath: 0.8 }, keys: [
  k(0, TOWN, { wv: 0 }), k(16, TOWN, { pz: -3.2, bend: 5, faceTurn: 10, gz: 13, wv: 0.5 }), k(31, TOWN, { py: 1.6, side: 4, bend: 2.4, faceTurn: 16, wv: 1 }), k(46, TOWN, { pz: -3.2, bend: 5, faceTurn: -6, gz: 13, wv: 1.5 }), k(60, TOWN, { wv: 2 }),
] };
export const TOWN_WALK: CfMove = going('town_walk', 24, GOES * 0.62, TOWN, { wide: 6, lift: 4, heel: 36, lean: 3, hunch: 4, sink: 4, bob: 1.3, sway: 6, swing: 5, bears: 0.56 }, (st, ro) => ({ gz: 13.5 - st * 0.8, gel: 150 + st * 1.6, gy: -15 - ro * 0.3 }));
export const CF_MOVES: Record<string, CfMove> = Object.fromEntries([STAND, RUN, TOWN_STAND, TOWN_WALK].map((m) => [m.name, m]));
export const still = (name: string, p: Pose): CfMove => ({ name, n: 1, keys: [{ f: 0, p }] });
export const TRIES: Record<string, Pose> = { lift: LIFT, haul: HAUL, beam: BEAM };
