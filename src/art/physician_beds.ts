// THE PHYSICIAN'S ENTRANCE (floor 14), THE NEXT BED: WHAT IS IN HIS THEATRE. The operating table of his floor (art/floor14.ts operatingTable) taken
// apart: the table empty, its straps undone and hanging; the same table with the dead man on it; the lamp alone, to hang on a chain the game
// draws. Measured and painted as that piece is, so that the lamp come to rest over the empty table is the picture his fight has.
// Nothing of the game imports this file; baked by tools/bake_physician_next.ts.
import type { Sprite } from '../engine/px';
import { toneAt } from './floor4';
import type { Scene, V3 } from './floor4';
import type { Ramp } from './kit';
import { BRASS, OAK, done, scene, slab } from './act2_kit';
import { LAMPLIT, LEATHER, LINEN } from './floor14';

export const BED = { w: 180, h: 230, ax: 90, ay: 160 } as const;
const fr = (t: number): number => t - Math.floor(t);
const L = 30;
const B = 12;
const I: readonly [V3, V3, V3] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const PALLID: Ramp = ['#4e403a', '#7a675c', '#a18c7c', '#bfa998', '#d2beac'];
const SHEET: Ramp = ['#66645c', '#8e8b82', '#b4b1a6', '#d2cfc2', '#e8e5d8'];
/** The straps, of pale webbing. */
const STRAP: Ramp = ['#4a3a26', '#6e5636', '#94764c', '#b69868', '#cdb284'];
const EBONY: Ramp = ['#0d0b0b', '#1a1614', '#2e2723', '#463c36', '#5c5049'];
const SILVER: Ramp = ['#3a3c44', '#5a5c66', '#868a94', '#c0c4cc', '#dfe2e8'];
const HAIR: Ramp = ['#1c1814', '#2a241e', '#3a3228', '#4a4034', '#5a5040'];

function table(S: Scene): void {
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) S.rod([sx * (L - 3), sy * (B - 2), 0], [sx * (L - 3), sy * (B - 2), 18], 2, 2, OAK, 1);
  slab(S, -L + 2, -B + 2, L - 2, B - 2, 4, 6, OAK, 2, -0.1);
  slab(S, -L, -B, L, B, 18, 21, OAK, 3, 0.1);
  slab(S, -L + 1, -B + 1, L - 1, B - 1, 21, 23.6, LEATHER, 4, -0.2, (f, u, v) => (f === 4 && fr(u * 8) < 0.12 && fr(v * 3) < 0.25 ? -0.8 : 0));
  S.egg([-L + 4, 0, 25], I, [3, 6, 1.8], (n) => toneAt(n, LEATHER, 0.1), 5);
}
/** THE EMPTY TABLE, made ready: its three straps undone, their buckled ends hanging down its near side. */
export function emptyBed(): Sprite {
  const S = scene(BED.w, BED.h, BED.ax, BED.ay);
  table(S);
  // (a clean pillow, and a clean sheet folded at its foot: the next one's)
  S.egg([-L + 6, 0, 26.4], I, [5, 9.4, 3], (n) => toneAt(n, SHEET, 0.1), 5);
  for (let i = 0; i < 3; i++) slab(S, L - 14 + i * 0.4, -B + 2.2, L - 3 - i * 0.4, B - 2.2, 23.8 + i * 1.7, 25.3 + i * 1.7, SHEET, 8 + i, i === 2 ? 0.2 : -0.1);
  [-13, -3, 8].forEach((x, i) => {
    const lean = [2, -1.5, 2.5][i];
    const low = [5.5, 3, 6.5][i];
    // (lying open over the edge; hung down over the side, swung a little; the buckle at its end)
    S.quad([[x - 2, -3, 24.1], [x + 2, -3, 24.1], [x + 2, B + 0.9, 24], [x - 2, B + 0.9, 24]], () => STRAP[3], 16);
    S.quad([[x - 2, B + 1, 24], [x + 2, B + 1, 24], [x + lean + 2, B + 2.6, low], [x + lean - 2, B + 2.6, low]], (u) => (u < 0.25 ? STRAP[1] : STRAP[2]), 17 + i);
    S.box([x + lean, B + 2.9, low - 1], I, [2.6, 0.6, 1.8], (_f, _u, _v, n) => toneAt(n, BRASS, 0.6), 20 + i);
  });
  return done(S, BED.ax, BED.ay);
}
/** How the dead man lies: `held`: the near arm up, its wrist in the Physician's hand; else hanging off the table, `swing` out of the plumb. The sheet to the chest, or `over` the face (0 to 1). */
/** (`fall`: from the one to the other, 0 to 1; `cane`: his cane leaning at the table's head) */
export interface Dead { readonly held?: V3; readonly fall?: number; readonly swing?: number; readonly over: number; readonly cane?: { knob: V3; foot: V3 } }
export function deadBed(q: Dead): Sprite {
  const S = scene(BED.w, BED.h, BED.ax, BED.ay);
  table(S);
  const z = 24;
  // HIM: his head on the rest at the far end, his face up; bare shoulders
  const head: V3 = [-L + 6, 0, z + 5.6];
  const over = q.over;
  if (over < 0.7) {
    S.egg(head, I, [4.4, 3.7, 4.2], (n) => toneAt(n, PALLID, 0.15), 20);
    S.egg([head[0] - 1.6, 0, head[2] + 0.3], I, [3.9, 4, 4.2], (n) => (n[0] > 0.2 || n[2] < -0.3 ? null : toneAt(n, HAIR, 0)), 21);
    // (nose and chin to the ceiling; the shut eyes, the mouth a little open)
    S.ball([head[0] + 1, 0, head[2] + 4.4], 0.9, PALLID, 20, undefined, 0.5);
    S.egg([head[0] - 0.6, 1.8, head[2] + 3.3], I, [0.7, 1, 0.5], () => '#3a2c28', 22);
    S.egg([head[0] + 2.9, 0.4, head[2] + 2.9], I, [0.55, 1.2, 0.5], () => '#4c3f38', 22);
  }
  S.rod([-L + 9, 0, z + 3.5], [-L + 13, 0, z + 3.5], 2.2, 2.6, PALLID, 23);
  S.egg([-L + 16, 0, z + 3.2], I, [6, 8.6, 4], (n) => toneAt(n, PALLID, 0), 24);
  // THE NEAR ARM
  const sh: V3 = [-L + 13.5, 7.4, z + 3.4];
  const arm = (el: V3, wr: V3, tip: V3): void => {
    // (under the sheet drawn up: only what hangs out below its hem)
    if (over < 0.3) {
      S.ball(sh, 2.5, PALLID, 30);
      S.rod(sh, el, 2.2, 1.8, PALLID, 30);
    }
    S.rod(over < 0.3 ? el : [(el[0] + wr[0]) / 2, el[1] - 2, (el[2] + wr[2]) / 2], wr, 1.8, 1.3, PALLID, 31);
    const w = [tip[0] - wr[0], tip[1] - wr[1], tip[2] - wr[2]];
    const at = (k: number, s: number): V3 => [wr[0] + w[0] * k + s, wr[1] + w[1] * k, wr[2] + w[2] * k];
    S.ball(at(0.3, 0), 1.9, PALLID, 32, undefined, 0.1);
    for (const s of [-1, 0, 1]) S.rod(at(0.4, s * 0.9), at(1 - Math.abs(s) * 0.12, s * 1.3), 0.8, 0.65, PALLID, 33);
  };
  const hang = (): [V3, V3, V3] => {
    const a = ((q.swing ?? 0) * Math.PI) / 180;
    const edge: V3 = [-L + 17, B + 2.6, z - 5];
    const down = (n: number): V3 => [edge[0] + Math.sin(a) * n, edge[1] + 0.4, edge[2] - Math.cos(a) * n];
    return [edge, down(9.5), down(16)];
  };
  if (q.held && q.fall) {
    // (out over the table's edge and down: round its shoulder, not through the board)
    const w = q.held;
    const from: [V3, V3, V3] = [[-8, 10, z + 9], w, [w[0] + 4.5, w[1] + 4, w[2] - 3.4]];
    const to = hang();
    const k = q.fall;
    const bow = Math.sin(k * Math.PI) * 9;
    const m = (i: number): V3 => [from[i][0] + (to[i][0] - from[i][0]) * k, from[i][1] + (to[i][1] - from[i][1]) * Math.sqrt(k) + bow * [0.3, 1, 1.3][i], from[i][2] + (to[i][2] - from[i][2]) * k * k];
    arm(m(0), m(1), m(2));
  } else if (q.held) {
    const w = q.held;
    // (the hand fallen forward off the wrist, limp)
    arm([-8, 10, z + 9], w, [w[0] + 4.5, w[1] + 4, w[2] - 3.4]);
  } else {
    arm(...hang());
  }
  // THE SHEET: over him from the chest (or from over his crown) to his feet, its folds, its near edge hanging
  if (q.cane) {
    const { knob, foot } = q.cane;
    S.rod(knob, foot, 0.8, 0.65, EBONY, 60);
    S.ball(knob, 1.3, SILVER, 61);
    S.rod([foot[0] + (knob[0] - foot[0]) * 0.06, foot[1], 2], foot, 0.75, 0.65, SILVER, 61);
  }
  const from = -L + 18 - 18.5 * over;
  const top = (x: number): number => {
    const bump = (c: number, w: number, h: number): number => h * Math.exp(-(((x - c) / w) ** 2));
    return z + 2 + bump(-L + 6, 5, 7.6) + bump(-L + 18, 9, 5.4) + bump(-1, 12, 3) + bump(L - 4, 4, 6.8) + bump(L - 14, 10, 2);
  };
  const N = 40;
  const x = (i: number): number => from + ((L + 1 - from) * i) / N;
  const wide = (v: number): number => Math.min(B, 6 + 3.4 * Math.exp(-(((v + L - 16) / 8) ** 2)));
  for (let i = 0; i < N; i++) {
    const [x0, x1] = [x(i), x(i + 1)];
    const slope = (top(x1) - top(x0)) / (x1 - x0);
    const fold = Math.sin(x0 * 0.9) > 0.72 ? -0.7 : 0;
    const lit = (n: V3, more = 0): string => toneAt(n, SHEET, more + fold);
    const nt: V3 = [-slope * 0.7, 0.1, 0.8];
    for (const s of [-1, 1]) {
      const [w0, w1] = [wide(x0), wide(x1)];
      // (over the crown of him; down his side to the table; over its edge)
      S.quad([[x0, 0, top(x0)], [x1, 0, top(x1)], [x1, s * w1 * 0.62, top(x1) - 1.4], [x0, s * w0 * 0.62, top(x0) - 1.4]], () => lit(nt, 0.25), 40);
      S.quad([[x0, s * w0 * 0.62, top(x0) - 1.4], [x1, s * w1 * 0.62, top(x1) - 1.4], [x1, s * (B + 0.6), z + 0.6], [x0, s * (B + 0.6), z + 0.6]], () => lit([0, s * 0.8, 0.5], 0), 40);
    }
    const out = (_v: number): number => 1.6;
    const hem = (v: number): number => 12.5 + 1.8 * Math.sin(v * 0.33 + 1) + 0.8 * Math.sin(v * 0.9);
    S.quad([[x0, B + out(x0) - 0.8, z + 0.6], [x1, B + out(x1) - 0.8, z + 0.6], [x1, B + out(x1), hem(x1)], [x0, B + out(x0), hem(x0)]], (_u, v) => (v > 0.88 ? SHEET[1] : lit([0, 0.9, 0.2], Math.sin(x0 * 0.55) > 0.3 ? 0.2 : -0.35)), 41);
  }
  // (its folded edge)
  for (let k = -6; k < 6; k++) {
    const y0 = (k / 6) * (B - 0.5);
    const y1 = ((k + 1) / 6) * (B - 0.5);
    const h = (y: number): number => z + 1.4 + (top(from) - z - 1) * Math.max(0, 1 - (Math.abs(y) / B) ** 2);
    S.rod([from, y0, h(y0)], [from, y1, h(y1)], 1.2, 1.2, SHEET, 42);
  }
  return done(S, BED.ax, BED.ay);
}
/** THE LAMP alone, its point where the chain takes hold of it (as the floor's own, 65 over the boards), swung `tilt` degrees out of the plumb
 *  about that point (its mouth to the left, over 0). */
export const SHADE = { w: 64, h: 52, ax: 32, ay: 14 } as const;
export function lampAlone(tilt = 0): Sprite {
  const S = scene(SHADE.w, SHADE.h, SHADE.ax, SHADE.ay);
  const [c, n] = [Math.cos((tilt * Math.PI) / 180), Math.sin((tilt * Math.PI) / 180)];
  // (across the picture is along x and against y)
  const P = (x: number, y: number, z: number): V3 => {
    const o = (x - y) * 0.8 * c + z * n;
    const down = z * c - (x - y) * 0.8 * n;
    const depth = (x + y) / 2;
    return [depth + o / 1.6, depth - o / 1.6, down];
  };
  const N = 40;
  // (its floor is far under it: lifted for the painter, who draws nothing under the boards)
  const up = 60;
  const H = (x: number, y: number, z: number): V3 => { const q = P(x, y, z); return [q[0] + up, q[1] + up, q[2] + up * 0.8]; };
  for (let i = 0; i < N; i++) {
    const [a, b] = [(i / N) * Math.PI * 2, ((i + 1) / N) * Math.PI * 2];
    const toward = Math.cos((a + b) / 2 - Math.PI / 4);
    const ramp = toward > 0.4 ? LAMPLIT[2] : toward > -0.2 ? LAMPLIT[1] : LAMPLIT[0];
    S.quad([H(Math.cos(a) * 13, Math.sin(a) * 13, -13), H(Math.cos(b) * 13, Math.sin(b) * 13, -13), H(Math.cos(b) * 3, Math.sin(b) * 3, -3), H(Math.cos(a) * 3, Math.sin(a) * 3, -3)], () => ramp, 9);
  }
  // (its mouth, seen into as it swings up toward us or away)
  const rim: V3[] = Array.from({ length: N }, (_, i) => H(Math.cos((i / N) * Math.PI * 2) * 12.4, Math.sin((i / N) * Math.PI * 2) * 12.4, -13.2));
  const mid = H(0, 0, -13.2);
  if (Math.abs(tilt) > 8) for (let i = 0; i < N; i++) S.quad([mid, mid, rim[i], rim[(i + 1) % N]], () => LAMPLIT[4], 10);
  S.rod(H(0, 0, -3), H(0, 0, 0), 1.6, 1.6, BRASS, 9);
  return done(S, SHADE.ax, SHADE.ay);
}
