// WHAT IS WORN AND HELD IN THE OTHER HAND, by kind and quality, as art/items_anew.ts paints them: robe, cowl, slippers, shield, quiver, focus.
import { frame, poly, ramp7, V } from './items_bench';
import type { P2, Ramp7, Smith } from './items_bench';
import { BLUE, BRASS, CORD, IRON, LEATHER, LIGHT, LINING, OAK, RED, STEEL, STONE, STRAP, TRIM } from './items_inks';

export const flip = (p: readonly P2[], g: number): P2[] => p.map(([u, v]) => [u * g, v] as P2);
export const FELT = ramp7('#1d1240', '#301a62', '#4b2894', '#6d3cc0', '#9462ea', '#b88ef6', '#e2c4fa');
const DEEP = ramp7('#101440', '#182064', '#26348c', '#3a50b8', '#5e7cdc', '#98b4f4', '#dce8fe'), PLUM = ramp7('#1c0a2c', '#341040', '#561858', '#7e2470', '#aa3c86', '#d06aa0', '#f4b0c4');
export const CLOTHS = [FELT, DEEP, PLUM, ramp7('#0c0a1e', '#17142f', '#262145', '#393160', '#524880', '#7c70a8', '#b4aad4')] as const;

/** A ROBE: a long bell of cloth in five great folds, wide sleeves that hang, a sash. */
export function robe(s: Smith, q: number, dye: Ramp7 = CLOTHS[q]): void {
  const f = frame(0), cloth = s.mat(dye, { gain: 1.6, lift: -0.09 }), trim = s.metal(TRIM[q]), sash = s.mat(q === 1 ? STEEL : q ? BRASS : CORD), inside = s.mat(LINING);
  for (const g of [-1, 1]) { s.plate(f, cloth, flip([[5, 14], [11, 11.6], [15, 2], [18.6, -9], [9.6, -7], [7, 4]], g), 2.2, 6, 0, g > 0 ? -0.1 : 0.02); s.plate(f, inside, flip([[18.6, -8.6], [9.8, -6.8], [11, -10.4], [17.4, -11.4]], g), 0.8, 4, 0); }
  const X = [-6, -3, 0, 3, 6], T = [-7, -3.6, 0, 3.6, 7], B = [-13, -6.6, 0.4, 6.8, 13];
  for (let i = 0; i < 4; i++) { s.face(cloth, [V(X[i], 15, 5), V(T[i], -1, 7), V(T[i + 1], -1, 8), V(X[i + 1], 15, 6)], [0.02, -0.02, -0.12, -0.18][i], `up${i}`); s.face(cloth, [V(T[i], -1, 8), V(B[i], -19 + (i % 2), 6 + (i % 2) * 5), V(B[i + 1], -18 - (i % 2), 11 - (i % 2) * 5), V(T[i + 1], -1, 8.4)], [0.04, -0.14, 0.02, -0.18][i], `low${i}`); }
  s.plate(f, cloth, [[-7, 17], [-3, 18.4], [0, 13], [3, 18.4], [7, 17], [5, 10.4], [0, 6], [-5, 10.4]], 1.2, 9.6, 5);
  s.tone(f, s.told(LINING), [[-2.6, 17.8], [2.6, 17.8], [0, 12.6]], 1, 8);
  s.plate(f, sash, [[-7.6, 1.6], [7.6, 0.6], [7.8, -3.6], [-7.8, -2.4]], 1, 11, 7);
  s.plate(f, sash, [[1.4, -2.4], [4.8, -2.8], [6, -12], [2.4, -11]], 0.8, 13.4, 10);
  if (q) { s.plate(f, trim, poly(6, 3.4, 3.2, 2.6, -1.2), 1.1, 13.6, 10); s.gem(f, s.told(STONE[q]), poly(6, 2, 2, 2.6, -1.2), 0.7, 0.8, 13.6); }
  if (q > 1) for (let i = 0; i < 4; i++) s.plate(f, trim, [[B[i], -19 + (i % 2)], [B[i + 1], -18 - (i % 2)], [B[i + 1] * 0.97, -15.6 - (i % 2)], [B[i] * 0.97, -16.4 + (i % 2)]], 0.6, 12.6, 11);
}

/** A SLIPPER of felt, its toe curled up and over, a soft collar turned back. */
export function slippers(s: Smith, q: number): void {
  const f = frame(0), cloth = s.mat(CLOTHS[q], { gain: 1.6, lift: -0.08 }), turn = s.mat(q === 1 ? STEEL : q ? BRASS : CORD), sole = s.mat(STRAP);
  s.plate(f, sole, [[-13, -12.6], [-9, -15.6], [15, -15.6], [16.4, -11], [-10, -10.6]], 0.9, 5, 0);
  // (the ankle, soft and high; the foot; the toe that curls up and back)
  s.plate(f, cloth, [[-2, 12], [13, 13.4], [14, 4], [16.4, -4], [16, -12.6], [-8, -13], [-2.6, -4], [-1.4, 4]], 2.6, 7, 0.4);
  s.plate(f, cloth, [[4, -1.4], [-2, -1], [-8, -4.4], [-11.4, -5], [-13, -2], [-11, 0.6], [-9, -0.4], [-8.4, 2.6], [-12, 4.6], [-16.6, 2], [-17.6, -4.4], [-15.4, -10], [-9.6, -13], [6, -13]], 2.4, 8.4, 1, -0.03);
  s.plate(f, turn, [[-4, 15.6], [15, 17.4], [15.8, 11.4], [9.6, 8.6], [5.4, 11.4], [0, 8], [-4.4, 10]], 1.4, 9.6, 3);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.8, 2.6, -1.6, -6), 0.9, 1, 8.6);
  if (q > 1) s.plate(f, turn, [[-9, -11.4], [15, -11], [15, -13.2], [-8, -13.4]], 0.6, 9, 6);
}

/** A SHIELD: a broad heater, its rim, its field in two planes, a boss. */
export function shield(s: Smith, q: number): void {
  const f = frame(0), rim = s.metal(TRIM[q]), field = s.mat([OAK, BLUE, RED, IRON][q], { gain: 1.6 }), band = s.metal([IRON, STEEL, BRASS, BRASS][q]);
  const O: P2[] = [[-15, 14], [-8, 16.6], [0, 17.6], [8, 16.6], [15, 14], [15.4, 2], [11, -9], [0, -19], [-11, -9], [-15.4, 2]], k = (m: number): P2[] => O.map(([x, y]) => [x * m, y * m - (1 - m) * 0.4] as P2);
  s.plate(f, rim, O, 2, 5, 0);
  const I = k(0.82), at = (i: number, z: number): ReturnType<typeof V> => V(I[i][0], I[i][1], z);
  s.face(field, [at(2, 6.4), at(1, 6.4), at(0, 6.4), at(9, 6.4), at(8, 6.4), at(7, 6.4), V(0, 0, 10)], 0.02, 'left'); s.face(field, [at(7, 6.4), at(6, 6.4), at(5, 6.4), at(4, 6.4), at(3, 6.4), at(2, 6.4), V(0, 0, 10)], -0.12, 'right');
  if (q === 0) for (const x of [-6, 6]) s.tone(f, s.told(OAK), [[x - 0.5, 13.4], [x + 0.5, 13.4], [x + 0.5, -9.4], [x - 0.5, -9.4]], 1, 11);
  else s.plate(f, band, [[-12, 6.4], [0, -2.6], [12, 6.4], [12, 0.6], [0, -9], [-12, 0.6]], 1.2, 12.4, 8);
  s.plate(f, band, poly(8, 5.2, 5.2, 0, q ? 1.6 : 2, 22), 2.2, 15, 10);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.8, 2.8, 0, 1.6), 0.9, 1.2, 15);
}

/** A QUIVER across its square: a stiff case of hide, three great fletchings out of its mouth. */
export function quiver(s: Smith, q: number): void {
  const f = frame(58, -5.6, -9), hide = s.mat([LEATHER, BLUE, ramp7('#2c0a22', '#50102e', '#7e1c34', '#ac3036', '#d2503c', '#f08858', '#fccc9c'), IRON][q]), trim = s.metal(TRIM[q]), strap = s.mat(STRAP);
  const vane = s.told(ramp7('#0c4a6c', '#0c6a80', '#1494ac', '#22d0e0', '#6ce8ee', '#b8fff8', '#dcfffa')), shaft = s.mat(OAK);
  for (const [v, L, z] of [[4, 27, 1], [-4, 27.6, 1.4], [0, 32, 3]] as const) {
    s.plate(f, shaft, [[12, v + 0.8], [L, v + 0.8], [L, v - 0.8], [12, v - 0.8]], 0.4, z + 1, z);
    s.tone(f, vane, [[18.4, v + 0.6], [20.4, v + 3.6], [L + 0.4, v + 3.6], [L - 2, v + 0.6]], 5, z + 1.4); s.tone(f, vane, [[18.4, v - 0.6], [20.4, v - 3.4], [L + 0.4, v - 3.4], [L - 2, v - 0.6]], 2, z + 1.4);
  }
  s.stack(hide, (a, h, c) => f.P(h, a, c), [[-12, 4, 3.4], [-9, 5.4, 4.6], [13, 7.2, 6]], 8, { turn: 0 });
  s.stack(trim, (a, h, c) => f.P(h, a, c), [[12.4, 7.8, 6.6], [16.6, 8.2, 7]], 8, { turn: 0 });
  s.stack(trim, (a, h, c) => f.P(h, a, c), [[-13, 4.4, 4], [-9, 6, 5]], 8, { turn: 0 });
  s.plate(f, strap, [[2, 7.4], [6, 7.8], [2, -7.6], [-2, -7]], 1, 7.4, 4);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.6, 2.6, 2, 0), 0.9, 1, 7.6);
}

/** A FOCUS: a great cut crystal stood in a three-toed cradle. */
export function focus(s: Smith, q: number): void {
  const f = frame(0), metal = s.metal(TRIM[q]), gem = s.told([LIGHT, ramp7('#101c58', '#1c3490', '#3058c8', '#5488f0', '#90b8fc', '#cce4ff', '#ffffff'), ramp7('#0b4a4c', '#0f7870', '#18a894', '#34d8b8', '#86f2d4', '#d2fff0', '#ffffff'), LIGHT][q], true);
  const P: P2[] = [[0, 19], [6.4, 11], [6, -4], [0, -9], [-6, -4], [-6.4, 11]], a: P2 = [-1.4, 9.6], b: P2 = [-1.4, -4];
  s.tone(f, gem, [P[0], P[5], a], 6, 4, 'g'); s.tone(f, gem, [P[0], a, P[1]], 4, 4, 'g'); s.tone(f, gem, [P[5], P[4], b, a], 5, 4, 'g'); s.tone(f, gem, [a, b, P[2], P[1]], 2, 4, 'g'); s.tone(f, gem, [P[4], P[3], b], 3, 4, 'g'); s.tone(f, gem, [b, P[3], P[2]], 1, 4, 'g');
  for (const g of [-1, 1]) s.plate(f, metal, flip([[1, -7], [5, -9], [11, -5.4], [11.6, 3.4], [8.4, 9.6], [8, 1], [5.4, -2.6]], g), 1.3, 6.4, 1);
  s.plate(f, metal, [[-4, -6], [4, -6], [3, -13], [-3, -13]], 1.2, 7, 2);
  s.plate(f, metal, [[-9, -18.4], [-6, -14], [0, -12.4], [6, -14], [9, -18.4], [3, -16.4], [-3, -16.4]], 1.1, 6, 1);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 2.4, 2.4, 0, -9.4), 0.8, 0.8, 7.2);
}
