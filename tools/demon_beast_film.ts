// THE BEAST'S BARE FILM (art/demon_beast.ts): him alone on a calm floor, no effect but the floor that opens; from the front right (left half) and from behind left (right half).
//   npx tsx tools/demon_beast_film.ts <all.raw> <part> <parts> [moves]    its pictures (of these moves only), raw RGB, 640 by 360, each written in its own place of the file   (tools/demon_beast_film.sh runs it)
import { closeSync, openSync, writeSync } from 'node:fs';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { MORE_TURN } from '../src/art/sides_more';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { BEAST_CANVAS, DEMON_BEAST, GATE, GO_INTO, NEXT, RUN_N, crackAt, drawBeast } from '../src/art/demon_beast';
import { CRACK_INK, crackTone } from '../src/art/demon_beast_floor';
import { stage } from '../src/art/skin';

paintWithoutCanvas(); gameSwitches(); DEMON_ANEW.on = true;
export interface Shot { id: string; f: number; x: number; cam: number; split?: { x: number; open: number; bulge: number }; t: number }
const GOES = 6, FAR = 165;
/** The film, picture by picture: what he does, where on the floor he is (ahead of where he began) and where the eye is. */
export function shots(): Shot[] {
  const out: Shot[] = [];
  let x = 0;
  const put = (id: string, a: number, b: number, go: (f: number) => number = () => 0): void => { for (let f = a; f <= b; f++) { x += go(f); out.push({ id, f: DEMON_BEAST[id].loops ? f % DEMON_BEAST[id].n : f, x, cam: x, t: out.length / 30 }); } };
  put('stand', 10, 52);
  put('go', 0, 6, (f) => GOES * Math.min(1, f / 5));
  put('run', GO_INTO, GO_INTO + 2 + RUN_N * 2, () => GOES);
  put('halt', 0, 12, (f) => (f < 7 ? GOES * (1 - f / 7) : 0));
  put('stand', 0, 9);
  put('tap1', 0, NEXT - 1); put('tap2', 0, NEXT - 1); put('tap3', 0, 40);
  put('stand', 0, 9);
  put('hold', 0, 47);
  put('stand', 0, 8);
  const from = out.length;
  put('big_in', 0, 22); put('big_1', 0, 22); put('big_2', 0, 22); put('big_3', 0, 7);
  const x0 = x;
  put('big_go', 0, 14); put('big_end', 0, 25);
  put('stand', 0, 6);
  const at = out.findIndex((s, i) => i > from && s.id === 'big_go');
  out.forEach((s, i) => {
    if (i < from) return;
    const c = crackAt(s.id, s.f), there = i >= at + 6, u = Math.max(0, Math.min(1, (i - at - 3) / 5.5)), e = u * u * (3 - 2 * u);
    s.x = there ? x0 + FAR : x0; s.cam = x0 + FAR * e;
    if (c.open > 0 || c.bulge > 0) s.split = { x: c.there ? x0 + FAR : x0, open: c.open, bulge: c.bulge };
  });
  // (the small ones after: the roll, struck from in front and from behind, let go early, his fall)
  const on = (id: string, a: number, b: number, go: (f: number) => number = () => 0): void => { for (let f = a; f <= b; f++) { x += go(f); const c = crackAt(id, f); out.push({ id, f: DEMON_BEAST[id].loops ? f % DEMON_BEAST[id].n : f, x, cam: x, t: out.length / 30, ...(c.open > 0 ? { split: { x, open: c.open, bulge: 0 } } : {}) }); } };
  x = x0 + FAR;
  on('roll', 0, 11, (f) => (f < 9 ? GOES : 0)); on('stand', 0, 5); on('struck_f', 0, 11); on('stand', 0, 3); on('struck_b', 0, 11); on('stand', 0, 5);
  on('big_in', 0, 22); on('big_drop_1', 0, 2); on('big_go', 2, 5);
  for (let i = 0; i < 5; i++) out.push({ id: 'big_go', f: 6, x, cam: x, t: out.length / 30 });
  for (let i = 0; i <= 50 * 1.5; i++) { const f = i / 1.5, c = crackAt('fall', f); out.push({ id: 'fall', f, x, cam: x, t: out.length / 30, ...(c.open > 0 ? { split: { x, open: c.open, bulge: 0 } } : {}) }); }
  void GATE;
  return out;
}
const W = 320, H = 360, CX = 134, CY = 244;
const hash = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const mod = (a: number, n: number): number => ((a % n) + n) % n;
function panel(s: Shot, side: 'front' | 'back', rgb: Uint8Array, left: number): void {
  const turn = MORE_TURN[side], A = (turn * Math.PI) / 180, st = stage('front', 0, 0);
  const on = (x: number, y: number): readonly number[] => st.at([x * Math.cos(A) - y * Math.sin(A), x * Math.sin(A) + y * Math.cos(A), 0]);
  const o = on(0, 0), ux = on(100, 0).map((v, i) => (v - o[i]) / 100), uy = on(0, 100).map((v, i) => (v - o[i]) / 100), det = ux[0] * uy[1] - uy[0] * ux[1];
  const floorAt = (sx: number, sy: number): [number, number] => [(sx * uy[1] - sy * uy[0]) / det, (sy * ux[0] - sx * ux[1]) / det];
  const a1 = floorAt(0, -10), al = Math.hypot(...a1), away: [number, number] = [a1[0] / al, a1[1] / al], d = drawBeast(DEMON_BEAST[s.id], s.f, turn), lag = s.x - s.cam;
  const gx = Math.round(ux[0] * lag), gy = Math.round(ux[1] * lag), sunk = DEMON_BEAST[s.id].sunk(s.f / DEMON_BEAST[s.id].fps) - DEMON_BEAST[s.id].cut;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = x - CX, sy = y - CY, k = (y * W * 2 + x + left) * 3;
    let [fx, fy] = floorAt(sx, sy);
    let lit = 1;
    if (s.split && s.split.bulge > 0) { const r = Math.hypot(fx + s.cam - s.split.x - 6, fy * 0.75) / 78; if (r < 1.3) { const up = s.split.bulge * 17 * Math.max(0, 1 - r * r) ** 1.5; [fx, fy] = floorAt(sx, sy + up); lit = 1 + 0.35 * s.split.bulge * Math.max(0, 1 - r) - (r > 0.55 ? 0.25 * s.split.bulge * (1.3 - r) : 0); } }
    // (calm flagstones)
    const wx = fx + s.cam, T = 39.2, row = Math.floor(wx / T), off = mod(row, 2) * T * 0.5, col = Math.floor((fy + off) / T), ex = mod(wx, T), ey = mod(fy + off, T), seam = ex < 1.3 || ey < 1.3;
    let v = (seam ? 0.72 : 0.94 + 0.12 * hash(row, col) + 0.05 * (hash(Math.floor(wx / 2.6), Math.floor(fy / 2.6)) - 0.5)) * lit;
    // (his shadow)
    if (sunk < 30) { const q = ((fx - lag - 16) / 48) ** 2 + (fy / 40) ** 2; if (q < 1) v *= q < 0.6 ? 0.66 : 0.8; }
    let c: readonly number[] = [151 * v, 146 * v, 140 * v];
    if (s.split) { const tone = crackTone(wx - s.split.x, fy, s.split.open, away, s.t); if (tone >= 0) c = CRACK_INK[tone]; }
    const dx = x - CX - gx + BEAST_CANVAS.ax, dy = y - CY - gy + BEAST_CANVAS.ay, j = (dy * d.px.w + dx) * 4;
    if (dx >= 0 && dy >= 0 && dx < d.px.w && dy < d.px.h && d.px.d[j + 3]) c = [d.px.d[j], d.px.d[j + 1], d.px.d[j + 2]];
    rgb[k] = Math.min(255, c[0]); rgb[k + 1] = Math.min(255, c[1]); rgb[k + 2] = Math.min(255, c[2]);
  }
}
const [file, part, parts, only] = process.argv.slice(2);
if (file) {
  const all = shots(), fd = openSync(file, 'r+'), S = W * 2 * H * 3, mine = all.flatMap((s, i) => (!only || only.split(',').includes(s.id) ? [i] : []));
  for (let q = Number(part); q < mine.length; q += Number(parts)) { const i = mine[q], rgb = new Uint8Array(S); panel(all[i], 'front', rgb, 0); panel(all[i], 'back', rgb, W); for (let y = 0; y < H; y++) rgb.fill(20, (y * W * 2 + W - 1) * 3, (y * W * 2 + W + 1) * 3); writeSync(fd, rgb, 0, S, i * S); }
  closeSync(fd);
}
