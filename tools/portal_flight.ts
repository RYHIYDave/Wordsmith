// THROWN HOME, HIS OWN TWO PICTURES (godot/scripts/portal.gd `_flight`): out of the light on his back, arms and legs all ways; then heels over head, his skirt and his scarf over his helm.
//   npx tsx tools/portal_flight.ts look <out.png> [side,side,...]     what is being made, three times as large, by both his painters
//   npx tsx tools/portal_flight.ts bake                               godot/assets/portal/flight_warrior.png and .json: both poses by today's painter (row 0) and the new one (row 1)
// @ts-ignore - node typings are not part of this project
import fs from 'node:fs';
// @ts-ignore
import { encodePng } from './png.mjs';
import { CANVAS3, stage } from '../src/art/skin';
import { WARRIOR_ANEW, paintWarriorAnew } from '../src/art/warrior_anew';
import { WU_RIM, WU_SPIN, paintWarriorUp, turnedStage } from '../src/art/warrior_up';
import type { WuFrame, WuSide } from '../src/art/warrior_up';
import { BODY, L, Rf, TOWN_REST, at, k, left, paintBig, posed, wider } from '../src/art/warrior_moves_anew_kit';
import { BIG } from '../src/art/warrior_moves_anew_big';
import type { BigMove } from '../src/art/warrior_moves_anew_kit';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array };
paintWithoutCanvas(); wider();

/** A pose that is no way to fly: each held for a picture before it and after (his cloth asks where he was). */
const pose = (name: string, a: ReturnType<typeof k>, b: ReturnType<typeof k>): BigMove => ({ name, arm: 'sword', rest: TOWN_REST, n: 8, keys: [a, b], sabatons: true, lift: () => 0 });
/** ON HIS BACK: thrown out feet first, the back bent the wrong way, one leg up, one out, the sword at the end of a long arm, the other hand after something to hold. */
const BACK = pose('back', k(0,
  { px: 0, py: 0, pz: 6, yaw: -10, pitch: -58, roll: 12, twist: 24, bend: -20, side: 8, faceTurn: 16, faceUp: 26, faceTilt: 10 },
  L(30, 10, 34, -20, 20, 30), Rf(22, -14, 8, 30, -40, -40), at(-8, -30, 50, -128, 16), left(6, 34, 58, 40)),
k(8, { px: 0, py: 0, pz: 6, yaw: -14, pitch: -62, roll: 14, twist: 26, bend: -22, side: 8, faceTurn: 16, faceUp: 26, faceTilt: 10 },
  L(30, 10, 36, -20, 20, 30), Rf(22, -14, 10, 30, -40, -40), at(-10, -30, 52, -132, 20), left(4, 34, 60, 40)));
/** HEELS OVER HEAD: his head is where his feet were. */
const OVER = pose('over', k(0,
  { px: 0, py: 0, pz: 10, yaw: 14, pitch: 142, roll: -10, twist: -20, bend: 14, side: -6, faceTurn: -10, faceUp: -30, faceTilt: 0 },
  L(-14, 14, 62, 30, 30, 40), Rf(16, -10, 58, -30, -20, -60), at(14, -32, 24, -96, -14), left(-8, 30, 16, 30)),
k(8, { px: 0, py: 0, pz: 10, yaw: 14, pitch: 150, roll: -10, twist: -20, bend: 14, side: -6, faceTurn: -10, faceUp: -30, faceTilt: 0 },
  L(-14, 14, 64, 30, 30, 40), Rf(16, -10, 60, -30, -20, -60), at(14, -32, 26, -100, -10), left(-8, 30, 18, 30)));
/** Then, down: his own roll in town (art/warrior_moves_anew_big.ts), from where he has gone over to where he stands. */
const ROLL = BIG.sword.town_roll, ROLLS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const POSES: [BigMove, number][] = [[BACK, 4], [OVER, 4], ...ROLLS.map((f): [BigMove, number] => [ROLL, f])];

type P2 = [number, number];
const hex = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const RED = ['#3a0c34', '#74152f', '#ac1f30', '#dc302c', '#f8543e'].map(hex), WINE = ['#1a0422', '#3f0b32', '#64113a', '#8a1c42', '#b43050'].map(hex), SEAM = hex('#0e0c24');
/** CLOTH laid over him: along `L` (x, y, half its width there), folds along it, its end cut in points; a dark seam round it, and the hero's own edge of light outside that. */
function cloth(d: Uint8ClampedArray, L: [number, number, number][], ink: number[][], folds: number, points: number, seed: number, under = false): void {
  const air = under ? new Uint8Array(CANVAS3.w * CANVAS3.h).map((_, i) => (d[i * 4 + 3] === 0 || (d[i * 4] === 0x22 && d[i * 4 + 1] === 0xd0 && d[i * 4 + 2] === 0xe0) ? 1 : 0)) : null;
  const W = CANVAS3.w, H = CANVAS3.h, on = new Int8Array(W * H).fill(-1), N = L.length - 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let best = 9, tone = -1;
    for (let i = 0; i < N; i++) {
      const [ax, ay, aw] = L[i], [bx, by, bw] = L[i + 1], u = bx - ax, v = by - ay, l2 = u * u + v * v, t = Math.min(1.0, Math.max(0, ((x + 0.5 - ax) * u + (y + 0.5 - ay) * v) / l2)), ex = x + 0.5 - ax - u * t, ey = y + 0.5 - ay - v * t, w = aw + (bw - aw) * t, l = Math.sqrt(l2), side = (ex * -v + ey * u) / l, off = Math.hypot(ex, ey), a = side / w, along = (i + t) / N;
      if (off > w || off - w > best) continue;
      // (its end: cut in points)
      const end = 1 - 0.13 * Math.abs((((a * points) / 2 + seed + 10) % 1) * 2 - 1);
      if (along > end || (i === N - 1 && t >= 1)) continue;
      const f = Math.sin(a * folds + along * 3.2 + seed * 5) + 0.35 * Math.sin(a * folds * 2.3 - along * 6);
      best = off - w; tone = f > 0.75 ? 4 : f > 0.1 ? 3 : f > -0.55 ? 2 : 1; if (a > 0.62) tone = Math.max(1, tone - 1);
    }
    on[y * W + x] = tone;
  }
  const at = (x: number, y: number): number => (x < 0 || y < 0 || x >= W || y >= H ? -1 : on[y * W + x]), NB = [[1, 0], [-1, 0], [0, 1], [0, -1]], rim = hex(WU_RIM);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 4, k = at(x, y); if (air && !air[y * W + x]) continue; if (k >= 0) d.set([...ink[k], 255], o); else if (NB.some(([a, b]) => at(x + a, y + b) >= 0)) d.set([...SEAM, 255], o); }
  // (what was his edge of light and now lies within goes; where the cloth meets the air it has one of its own)
  const seam = (x: number, y: number): boolean => at(x, y) < 0 && NB.some(([a, b]) => at(x + a, y + b) >= 0);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const o = (y * W + x) * 4; if (d[o + 3] === 0 && NB.some(([a, b]) => seam(x + a, y + b))) d.set([...rim, 255], o); }
}
function paint([m, f]: [BigMove, number], side: WuSide, anew: boolean): WuFrame {
  WARRIOR_ANEW.on = anew;
  if (m === ROLL && anew) return paintBig(m, f, side, undefined, false, false);
  const p = posed(m, f), was = posed(m, Math.max(0, f - (m === ROLL ? 1 : 4))).s, g = (anew ? paintWarriorAnew : paintWarriorUp)(p.s, p.q, side, BODY, { prev: was, past: was, wind: 0.3, sabatons: true, sway: { off: [0, 0, 6], turn: 0, out: 0.4 } });
  if (m === ROLL) return g;
  const st = turnedStage(stage(WU_SPIN[side].camera, WU_SPIN[side].ax), WU_SPIN[side].spin), [hx, hy] = st.at(p.s.head) as unknown as P2, [nx, ny] = st.at(p.s.neck) as unknown as P2, [bx, by] = st.at(p.s.pelvis) as unknown as P2, d = g.px.d as unknown as Uint8ClampedArray;
  if (m === BACK) {
    // (his scarf's two ends stand out behind him, the way he came from)
    cloth(d, [[nx + 1, ny, 3], [nx + 8, ny - 9, 3.4], [nx + 13, ny - 19, 3], [nx + 22, ny - 25, 2.2], [nx + 29, ny - 33, 1.4]], WINE, 2.2, 1, 0.1, true);
    cloth(d, [[nx, ny - 1, 3.2], [nx + 2, ny - 11, 3.8], [nx + 8, ny - 20, 3.4], [nx + 9, ny - 31, 2.6], [nx + 16, ny - 40, 1.6]], WINE, 2.2, 1, 0.4, true);
  } else {
    // (his tabard hangs the wrong way up: from his belt down over his back and his helm; under its points one still sees the helm's own; his scarf below that)
    const u = hx - bx, v = hy - by, l = Math.hypot(u, v), k = (l + 5) / l;
    cloth(d, [[hx + 5, hy - 3, 2.8], [hx + 15, hy + 3, 3], [hx + 24, hy + 1, 2.6], [hx + 34, hy + 8, 1.5]], WINE, 2.2, 1, 0.3, true);
    cloth(d, [[bx + u * 0.12, by + v * 0.12, 7], [bx + u * 0.4, by + v * 0.4, 9], [bx + u * 0.75 + 0.5, by + v * 0.75, 11], [bx + u * k, by + v * k, 12.5]], RED, 5.2, 5, 0.2);
  }
  return g;
}
const [what, out, sides] = process.argv.slice(2);
if (what === 'look') {
  const S = (sides ?? 'toward').split(',') as WuSide[], K = 2, W = 110, H = 130, X0 = 70, Y0 = 60, w = S.length * POSES.length * W * K, h = 2 * H * K, d = new Uint8ClampedArray(w * h * 4);
  S.forEach((side, i) => POSES.forEach((m, j) => [false, true].forEach((anew, n) => {
    const g = paint(m, side, anew);
    for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const c = ((Math.floor(y / K) + Y0) * CANVAS3.w + Math.floor(x / K) + X0) * 4, on = g.px.d[c + 3] > 0, o = ((n * H * K + y) * w + (i * POSES.length + j) * W * K + x) * 4; d.set(on ? [g.px.d[c], g.px.d[c + 1], g.px.d[c + 2], 255] : [70, 72, 110, 255], o); }
  })));
  fs.writeFileSync(out, encodePng(w, h, Buffer.from(d.buffer)));
}
if (what === 'bake') {
  const W = 110, H = 130, X0 = 70, Y0 = 60, N = POSES.length, d = new Uint8ClampedArray(W * N * H * 2 * 4); let off = [0, 0];
  [false, true].forEach((anew, n) => POSES.forEach((m, j) => {
    const g = paint(m, 'toward', anew); off = [X0 - g.ax, Y0 - g.ay];
    for (let y = 0; y < CANVAS3.h; y++) for (let x = 0; x < CANVAS3.w; x++) { const c = (y * CANVAS3.w + x) * 4; if (!g.px.d[c + 3]) continue; if (x < X0 || y < Y0 || x >= X0 + W || y >= Y0 + H) throw new Error('cut off'); d.set([g.px.d[c], g.px.d[c + 1], g.px.d[c + 2], 255], (((n * H) + y - Y0) * W * N + j * W + x - X0) * 4); }
  }));
  fs.writeFileSync('godot/assets/portal/flight_warrior.png', encodePng(W * N, H * 2, Buffer.from(d.buffer)));
  fs.writeFileSync('godot/assets/portal/flight_warrior.json', JSON.stringify({ w: W, h: H, off, rolls: ROLLS.length }));
  console.log('flight_warrior', W * N, H * 2, off);
}
