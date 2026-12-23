// WHAT THE ONE-FLOOR QUESTS LAY ON THE FLOOR (godot/scripts/quests_one_floor.gd), sculpted as art/quest1115.ts's pieces are (40
// units to a tile, two picture pixels to a game pixel, lit from the upper left):
//   A CITY SEAL: one of the city's three old stamps, fallen on its side: a thick die of silver, its cut face to the eye, a turned
//     handle of dark oak behind it. What is cut in its face burns in the friend's cyan (it is the hero's to use: Colour 3).
//   A MUSTER ROLL: the cult's, a notched tally board: a long slat of black oak, two rows of cuts, a cord round it, the
//     cult's violet wax on the cord. No light in it: it is the enemy's.

import type { Sprite } from '../engine/px';
import { BLACK, BRASS, OAK, ROPE, SOFT_ID, checker, done, scene } from './act2_kit';
import { toneAt } from './floor4';
import type { V3 } from './floor4';
import type { Ramp } from './kit';
import { CYAN, hash } from './kit';

const SILVER: Ramp = ['#2c2e3a', '#50566a', '#828a9c', '#b8c0c8', '#eef2f0'];
const WAX: Ramp = ['#22102a', '#36183e', '#4e2456', '#6a3472', '#84468a'];
const SHADOW = '#08060c';

const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** The cut in its face: a ring, and in it an open mouth of a horn over a bar (the city's crier), -1..1 across. */
function cut(x: number, y: number): boolean {
  const r = Math.hypot(x, y);
  if (r > 0.7 && r < 0.84) return true;
  if (r >= 0.62) return false;
  if (y > 0.34 && y < 0.5 && Math.abs(x) < 0.4) return true;
  return y <= 0.2 && y > -0.5 && Math.abs(x) < 0.08 + (0.2 - y) * 0.62 && Math.abs(x) > (0.2 - y) * 0.62 - 0.14;
}

export function sealSprite(): Sprite {
  const S = scene(88, 64, 48, 42);
  const az = -0.2;
  const R = 11;
  const tilt = 0.26;
  // (its axis: out of its face toward the eye, tipped up as its knob lies on the floor)
  const n: V3 = [Math.cos(az) * Math.cos(tilt), Math.sin(az) * Math.cos(tilt), Math.sin(tilt)];
  const side: V3 = [-Math.sin(az), Math.cos(az), 0];
  const up: V3 = [-Math.cos(az) * Math.sin(tilt), -Math.sin(az) * Math.sin(tilt), Math.cos(tilt)];
  const mid: V3 = [8, 0, R * Math.cos(tilt)];
  const back = add(mid, n, -5.5);
  S.quad([[-26, -22, 0.05], [22, -22, 0.05], [22, 22, 0.05], [-26, 22, 0.05]], (_u, _v, w) => {
    const a = (w[0] - mid[0]) * n[0] + (w[1] - mid[1]) * n[1];
    const b = (w[0] - mid[0]) * side[0] + (w[1] - mid[1]) * side[1];
    const die = Math.hypot((a + 2) / 6.5, (b - 1) / (R + 1.5)) < 1;
    const arm = a < 0 && a > -31 && Math.abs(b - 1) < 4.2;
    return (die || arm) && checker(S, w) ? SHADOW : null;
  }, SOFT_ID + 1);
  // the handle: a collar of brass, the turned oak, its knob
  S.rod(add(back, n, -1), add(back, n, -4), 4.6, 3.6, BRASS, 3);
  S.rod(add(back, n, -4), add(back, n, -9), 2.4, 3.6, OAK, 4);
  S.rod(add(back, n, -9), add(back, n, -16), 3.6, 2.2, OAK, 5);
  S.ball(add(back, n, -19), 4.2, OAK, 6);
  // the die: its rim, then its face
  const N = 48;
  const at = (k: number, r: number, c: V3): V3 => add(add(c, side, Math.cos((k / N) * Math.PI * 2) * r), up, Math.sin((k / N) * Math.PI * 2) * r);
  for (let i = 0; i < N; i++) {
    const am = ((i + 0.5) / N) * Math.PI * 2;
    const nn: V3 = [side[0] * Math.cos(am) + up[0] * Math.sin(am), side[1] * Math.cos(am) + up[1] * Math.sin(am), up[2] * Math.sin(am)];
    S.quad([at(i, R, back), at(i + 1, R, back), at(i + 1, R, mid), at(i, R, mid)], (_u, v) => toneAt(nn, SILVER, (v > 0.4 && v < 0.56 ? -0.8 : 0) + (v > 0.9 ? 0.5 : 0)), 7);
  }
  const q = (a: number, b: number): V3 => add(add(mid, side, a * R), up, b * R);
  S.quad([q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], (u, v) => {
    const x = u * 2 - 1;
    const y = v * 2 - 1;
    const r = Math.hypot(x, y);
    if (r > 1) return null;
    if (r > 0.9) return SILVER[4];
    if (cut(x, y)) return cut(x - 0.07, y + 0.07) ? CYAN[3] : CYAN[4];
    return toneAt(n, SILVER, -0.35 + (hash(Math.floor(x * 9), Math.floor(y * 9), 31) < 0.12 ? -0.4 : 0));
  }, 8);
  return done(S, 48, 42, [{ at: add(mid, n, 2), r: 14, color: CYAN[2], a: 0.34 }]);
}

export function tallySprite(): Sprite {
  const S = scene(76, 52, 38, 28);
  const turn = -0.35;
  const X: V3 = [Math.cos(turn), Math.sin(turn), 0];
  const Y: V3 = [-Math.sin(turn), Math.cos(turn), 0];
  const A = 22;
  const B = 5.6;
  S.quad([[-26, -20, 0.05], [28, -20, 0.05], [28, 24, 0.05], [-26, 24, 0.05]], (_u, _v, w) => {
    const a = w[0] * X[0] + w[1] * X[1];
    const b = w[0] * Y[0] + w[1] * Y[1];
    return Math.abs(a - 1.2) < A + 1 && Math.abs(b - 1.2) < B + 1 && checker(S, w) ? SHADOW : null;
  }, SOFT_ID + 1);
  // the slab, thick; its cuts in rows, every fifth a long one struck across
  S.box([0, 0, 2.2], [X, Y, [0, 0, 1]], [A, B, 2.2], (f, u, v, n) => {
    if (f !== 4) return toneAt(n, OAK, v > 0.8 ? 0.3 : -0.4);
    const a = (u * 2 - 1) * A;
    const b = (v * 2 - 1) * B;
    const row = (b + B) / 5.6;
    const k = Math.floor(row);
    const t = row - k;
    if (Math.abs(a) < A - 3 && t > 0.2 && t < 0.78) {
      const c = (a + A) / 2.3;
      const i = Math.floor(c);
      if (c - i < 0.42) return i % 5 === 4 ? BLACK[0] : OAK[0];
    }
    const grain = hash(Math.floor(b * 1.4), Math.floor(a / 7), 77) < 0.3 ? -0.5 : 0;
    return toneAt(n, OAK, -0.1 + grain + (Math.abs(a) > A - 0.9 || Math.abs(b) > B - 0.9 ? 0.6 : 0));
  }, 2);
  const P = (a: number, b: number, z: number): V3 => [X[0] * a + Y[0] * b, X[1] * a + Y[1] * b, z];
  // the cord round it, its end lying on the floor, its wax
  S.rod(P(13.5, -B - 0.3, 4.9), P(13.5, B + 0.3, 4.9), 0.9, 0.9, ROPE, 4);
  S.rod(P(13.5, B + 0.6, 4.6), P(16, B + 5.5, 0.8), 0.8, 0.8, ROPE, 5);
  S.egg(P(13.5, 2, 5.6), [X, Y, [0, 0, 1]], [4.2, 3.9, 1.6], (nn, w) => (Math.hypot(w[0] - P(13.5, 2, 0)[0], w[1] - P(13.5, 2, 0)[1]) < 1.5 ? WAX[1] : toneAt(nn, WAX, 0.2)), 6);
  return done(S, 38, 28);
}
