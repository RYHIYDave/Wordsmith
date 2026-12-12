// FLOORS 9 TO 12'S BOSSES TURNED ROUND (art Monsters 9): a short film for the owner, 1920x1080, about six seconds: the boss turning
// through all eight of his sides as he stands (half a second each, the game's order of turning round: front, toward, frontL, sideL,
// backL, away, back, side), then one attack seen from three sides at once (front, frontL, backL). Straight from his painter.
//   node_modules/.bin/tsx tools/facings_f09_12_film.ts <boss> [out.mp4]
import { spawn } from 'node:child_process';
import path from 'node:path';
import { F0912 } from '../src/art/facings_f09_12';
import type { PaintView } from '../src/art/skin';

const name = process.argv[2];
const fig = F0912[name];
if (!fig || fig.views.length !== 8) {
  console.error('which boss? ' + Object.keys(F0912).filter((k) => F0912[k].views.length === 8).join(', '));
  process.exit(1);
}
const out = path.resolve(process.argv[3] ?? `docs/mockups/facings/f09-12/${name}_turn.mp4`);
const W = 1920, H = 1080, FPS = 30;
const BG = [22, 20, 30];
// (the game's order of turning round, as indices into its sides: EIGHT_ORDER front, back, toward, frontL, sideL, backL, away, side)
const ROUND = [0, 2, 3, 4, 5, 6, 1, 7];
const V = fig.views;
const anchor = (which: string, px: { w: number; h: number }): [number, number] => fig.anchor?.(which) ?? [px.w / 2, px.h * 0.8];

type Pic = { w: number; h: number; d: ArrayLike<number> };
function box(p: Pic): [number, number, number, number] {
  let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return [x0, y0, x1, y1];
}
// (how big: the largest it is, standing and striking, from every side, fitted to the frame)
let up = 0, down = 0, half = 0;
const long = fig.long ?? 1.5;
for (const v of V) for (const [w, t] of [['stand', 0], ['attack', fig.mid], ['attack', long * 0.3], ['attack', long * 0.8]] as [string, number][]) {
  const p = fig.paint(w, t, v);
  const [ax, ay] = anchor(w, p);
  const [x0, y0, x1, y1] = box(p);
  up = Math.max(up, ay - y0); down = Math.max(down, y1 - ay); half = Math.max(half, ax - x0, x1 - ax);
}
const k1 = Math.max(1, Math.floor(Math.min((H - 120) / (up + down), (W - 200) / (2 * half))));
const k3 = Math.max(1, Math.floor(Math.min((H - 120) / (up + down), (W / 3 - 20) / (2 * half))));
const groundY = (k: number): number => Math.round((H - (up + down) * k) / 2 + up * k);

const frame = new Uint8Array(W * H * 4);
function clear(): void {
  for (let i = 0; i < W * H; i++) { frame[i * 4] = BG[0]; frame[i * 4 + 1] = BG[1]; frame[i * 4 + 2] = BG[2]; frame[i * 4 + 3] = 255; }
}
function lay(p: Pic, ax: number, ay: number, cx: number, cy: number, k: number): void {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const i = (y * p.w + x) * 4;
    const a = p.d[i + 3] / 255;
    if (!a) continue;
    const X0 = Math.round(cx + (x - ax) * k), Y0 = Math.round(cy + (y - ay) * k);
    for (let yy = 0; yy < k; yy++) for (let xx = 0; xx < k; xx++) {
      const X = X0 + xx, Y = Y0 + yy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const o = (Y * W + X) * 4;
      for (let c = 0; c < 3; c++) frame[o + c] = Math.round(frame[o + c] * (1 - a) + p.d[i + c] * a);
    }
  }
}
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const write = (): Promise<void> => new Promise((res) => (ff.stdin.write(Buffer.from(frame)) ? res() : ff.stdin.once('drain', () => res())));

let n = 0;
// (turning round: half a second a side, standing)
for (const s of ROUND) {
  for (let i = 0; i < FPS / 2; i++, n++) {
    clear();
    const p = fig.paint('stand', n / FPS, V[s] as PaintView);
    const [ax, ay] = anchor('stand', p);
    lay(p, ax, ay, W / 2, groundY(k1), k1);
    await write();
  }
}
// (one attack from three sides at once: front, frontL, backL)
const three = [0, 3, 5];
const m = Math.round(Math.max(2, long) * FPS);
for (let i = 0; i < m; i++) {
  clear();
  // (at its own speed; a short one held on its last frame to two seconds)
  const t = i / FPS;
  three.forEach((s, j) => {
    const p = fig.paint('attack', Math.min(t, long - 1e-3), V[s] as PaintView);
    const [ax, ay] = anchor('attack', p);
    lay(p, ax, ay, (W / 3) * (j + 0.5), groundY(k3), k3);
  });
  await write();
}
ff.stdin.end();
await new Promise((res) => ff.on('close', res));
console.log(`${name}: ${n + m} frames (${((n + m) / FPS).toFixed(1)} s), scale ${k1}x turning, ${k3}x striking -> ${out}`);
