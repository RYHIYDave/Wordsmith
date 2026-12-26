// THE TINKERER IN HER SALVO, MADE ANEW (25 Dec 2026, the owner: “The rockets look flat and the laser and targeting needs to be more interactive ... And she needs to be able to be move during the
// laser phase”): the rack stands over her shoulders by itself (art/tinkerer_dragon.ts), so both her hands are her own: her laser lamp in her left, held out before her, her goggles down on her eyes;
// her wrench low before her right hip. SHE WALKS ANY WAY WHILE SHE AIMS: her hips and her feet go the way she walks, her chest, her arm and her eyes stay on the lamp. Backward is the same walk run back.
// Numbers only, as art/tinkerer_moves_anew.ts; painted by art/tinkerer_moves_anew_paint.ts.
import { TINKERER_BODY as B } from '../dev/sculpt_tinkerer';
import { BR, D, FL, L, R, RC, W, at, move, toes } from './tinkerer_moves_anew';
import type { Move, P } from './tinkerer_moves_anew';

/** Her lamp hand: the arm out before her, the elbow a little bent, the fist as high as her breast. */
const LAMP: P = L(16.2, -2.2, -2.6, 18);
const BODY: P = { hunch: 4, faceTurn: 0, faceUp: 0, faceTilt: 5, gog: 1, wink: 0, ...LAMP, ...RC(7, 0, -9.5), ...W(0, 24) };
/** STANDING BEHIND IT: a fighter's stand, her weight low between her feet. */
const AIM = (b = 0): P => ({ ...FL(8, 3, 0, 0, 12, 14), ...BR(-9, -3.5, 0, 10, -40, -30), px: 0.5, py: 0, pz: -5.4 - b, yaw: -20, twist: -8, pitch: 4, bend: 8 + b * 1.4, side: 0, ...BODY });
/** OUT OF HER STAND: she ducks as the rack comes over her, snatches the lamp from her belt, and her arm comes up with it. */
const sv_in = move('sv_in', [
  at(0), at(2, { ...FL(4, 3, 0, 0, 20, 18), ...BR(-5, -3, 0, 6, -26, -22), px: -1, pz: -7.4, yaw: -8, twist: 6, pitch: 10, bend: 18, side: 0, hunch: 8, faceTurn: 0, faceUp: 2, faceTilt: 0, gog: 0.5, ...L(3, 5, -16, 0), ...RC(7, 0, -9), ...W(0, 30) }),
  at(5, { ...FL(8, 3, 1.5, 0, 14, 14), ...BR(-7, -3, 0, 8, -34, -28), px: 0, pz: -8.4, yaw: -20, twist: -10, pitch: 8, bend: 14, side: 0, ...BODY, ...L(12, 1, -9, 10) }), at(7.5, { ...AIM(-0.8), ...L(16.6, -2, -1, 18) }), at(10, AIM()),
], { lamp: [2, 99], lampUp: (f) => Math.max(0, 70 - Math.max(0, f - 2) * 16) });
const sv_aim = move('sv_aim', [at(0, AIM()), at(8, AIM(0.7)), at(15, AIM(0.1)), at(24, AIM())], { round: true, from: sv_in, lamp: [0, 99] });

// ---- SHE WALKS: `way` degrees to her left of where she aims. One round is two steps.
export const ROUND = 20;
const UNIT = 32 / Math.sqrt(2 / 3);
const FAR = (way: number): number => 12.5 - 2.5 * Math.abs(Math.sin(way * D));
/** How far one round carries her, tiles. */
export const strideOf = (way: number): number => (4 * FAR(way)) / UNIT;
export const WAYS = { sv_go0: 0, sv_goL1: 45, sv_goL2: 90, sv_goR1: -45, sv_goR2: -90 } as const;
function walk(name: string, way: number): Move {
  const keys: { f: number; p: P }[] = [], hips = way * 0.72, A = FAR(way), half = B.stance, wx = Math.cos(way * D), wy = Math.sin(way * D), hx = Math.cos(hips * D), hy = Math.sin(hips * D);
  const foot = (u: number): { x: number; z: number; h: number } => {
    u = ((u % 1) + 1) % 1;
    if (u < 0.5) { const v = u / 0.5, h = Math.max(0, v - 0.55) * 78; return { x: A - 2 * A * v, z: toes(h), h }; }
    const v = (u - 0.5) / 0.5; return { x: -A + 2 * A * v * v * (3 - 2 * v), z: 5.2 * Math.sin(Math.PI * v) ** 0.9 + toes(35) * (1 - v), h: 35 * (1 - v) * (1 - v) - 10 * Math.sin(Math.PI * v) * v };
  };
  for (let i = 0; i <= ROUND; i++) {
    const u = i / ROUND, l = foot(u), r = foot(u + 0.5), b = Math.cos(u * 4 * Math.PI + 0.5), sw = Math.cos(u * 2 * Math.PI), wide = half + 0.8;
    // (each foot on its own side of the line she walks along, whichever way her hips look)
    const lx = -hy * wide + wx * l.x, ly = hx * wide + wy * l.x, rx = hy * wide + wx * r.x, ry = -hx * wide + wy * r.x;
    keys.push(at(i, { ...BODY, px: wx * 1.2, py: wy * 1.2, pz: -5.6 - 1.3 * b, yaw: hips - 7 * sw, twist: -20 - hips + 7 * sw, pitch: 3, bend: 9 + 0.8 * b, side: 1.5 * sw, ...L(16.2, -2.2, -2.6 + 0.5 * b, 18),
      lfx: lx, lfy: ly - half, lfz: l.z, lfp: l.h, lft: hips + 10, lk: hips + 10, rfx: rx, rfy: ry + half, rfz: r.z, rfp: r.h, rft: hips - 10, rk: hips - 10 }));
  }
  return move(name, keys, { round: true, lamp: [0, 99] });
}
const walks = Object.fromEntries(Object.entries(WAYS).map(([n, w]) => [n, walk(n, w)]));

/** LET GO: both feet down, knees deep under the rack; and each dragon that leaves kicks her down and back once more (two pictures apart: `KICKS`); she looks up after them. */
export const KICKS = 8, EVERY = 2;
const sv_kick = move('sv_kick', Array.from({ length: 24 }, (_, f) => {
  const k = Array.from({ length: KICKS }, (_, i) => f - 3 - i * EVERY).reduce((s, t) => s + (t >= 0 && t < 5 ? [1, 0.7, 0.35, 0.12, 0][t] : 0), 0) * 0.62, on = Math.min(1, f / 2), off = Math.max(0, Math.min(1, (f - 19) / 4)), q = on * (1 - off);
  return at(f, { ...AIM(), ...FL(8 + 2 * q, 3 + q, 0, 0, 12, 14), ...BR(-9 - 3 * q, -3.5 - q, 0, 10 * (1 - q), -40, -30), px: 0.5 - 1.6 * k, pz: -5.4 - 5 * q - 2.1 * k, pitch: 4 - 3.5 * k, bend: 8 - 3 * q + 4 * k, faceUp: 14 * q, side: (f % 4 < 2 ? 1 : -1) * k, ...L(15.4 - 1.2 * k, -1.4, -4 * q - 2 * k, 22) });
}), { from: sv_aim, lamp: [0, 99] });
/** AND HOME: the rack folds behind her, the lamp goes back to her belt, she pushes up her goggles. */
const sv_out = move('sv_out', [at(0, AIM()), at(3, { ...AIM(), pz: -6.4, ...L(9, 4, -10, 0), gog: 1 }), at(6, { ...FL(4, 3), ...BR(-4, -3, 0, 14), px: 0, pz: -4.4, yaw: -18, twist: -10, bend: 10, gog: 0.3, faceTurn: -14, faceUp: 6, ...L(4, 6, -15, 0) }), at(10)], { from: sv_aim, lamp: [0, 4], lampUp: (f) => f * 18 });
export const SALVO: Record<string, Move> = { sv_in, sv_aim, ...walks, sv_kick, sv_out };
void R;
