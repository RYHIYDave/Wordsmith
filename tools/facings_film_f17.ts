// FLOORS 17 TO 20'S BOSSES TURNED ROUND (art Monsters 9; art/facings_f17.ts): a short film of each, 1920 by 1080: standing as it
// breathes, turned round through all eight sides (0.4 s each, the way a figure turns: front, toward, frontL, sideL, backL,
// away, back, side), then its attack from two sides (front, frontL). From the game's own frames (art/bestiary.ts `of`),
// each game pixel a square of pixels, on its floor point.
//   node node_modules/tsx/dist/cli.mjs tools/facings_film_f17.ts [boss,boss...] [out folder]
import './facings_f17_pre';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { makeBestiary } from '../src/art/bestiary';
import type { MonsterFigure } from '../src/art/bestiary';
import { heroSides } from '../src/art/sides';
import { F17_BOSSES } from './facings_f17_list';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const want = (process.argv[2] ?? F17_BOSSES.join(',')).split(',').filter(Boolean);
const out = path.resolve(process.argv[3] ?? 'docs/mockups/facings/f17-20');
const W = 1920;
const H = 1080;
const FPS = 30;
/** The eight as a figure turns round (art/sides.ts EIGHT_ORDER's indices). */
const TURN = [0, 2, 3, 4, 5, 6, 1, 7];
/** The sides its attack is shown from: front and frontL (the same blow, the figure truly turned). */
const ATTACK_FROM = [0, 3];
const bestiary = makeBestiary();

function frameOf(cells: { s: Sprite; scale: number }, ax: number, ay: number, buf: Uint8ClampedArray): void {
  // (the floor: dark, a little lighter in a band where it stands)
  for (let y = 0; y < H; y++) {
    const lift = Math.max(0, 1 - Math.abs(y - ay) / 260) * 10;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      buf[i] = 20 + lift;
      buf[i + 1] = 18 + lift;
      buf[i + 2] = 30 + lift;
      buf[i + 3] = 255;
    }
  }
  const { s, scale } = cells;
  const img = s.img as unknown as Px;
  const k = s.density ?? 1;
  const x0 = Math.round(ax - s.ax * scale);
  const y0 = Math.round(ay - s.ay * scale);
  const pw = (img.w / k) * scale;
  const ph = (img.h / k) * scale;
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + ph); y++) {
    for (let x = Math.max(0, x0); x < Math.min(W, x0 + pw); x++) {
      const sx = Math.floor(((x - x0) / scale) * k);
      const sy = Math.floor(((y - y0) / scale) * k);
      const j = (sy * img.w + sx) * 4;
      const a = img.d[j + 3] / 255;
      if (!a) continue;
      const i = (y * W + x) * 4;
      buf[i] = img.d[j] * a + buf[i] * (1 - a);
      buf[i + 1] = img.d[j + 1] * a + buf[i + 1] * (1 - a);
      buf[i + 2] = img.d[j + 2] * a + buf[i + 2] * (1 - a);
    }
  }
}

for (const name of want) {
  const t0 = Date.now();
  const sides = heroSides(bestiary.of(name as MonsterFigure));
  if (sides.length !== 8) throw new Error(`${name} has ${sides.length} sides, not eight`);
  const shots: Sprite[] = [];
  // (the turn: 0.4 s a side, standing as it breathes)
  const idleFps = sides[0].idleFps ?? 10;
  for (let f = 0; f < 8 * FPS * 0.4; f++) {
    const side = sides[TURN[Math.floor(f / (FPS * 0.4))]];
    shots.push(side.idle[Math.floor((f / FPS) * idleFps) % side.idle.length]);
  }
  // (its attack, whole, from two sides, a breath standing between)
  for (const v of ATTACK_FROM) {
    const atk = sides[v].clips!.attack;
    const n = Math.round((atk.frames.length / atk.fps) * FPS);
    for (let f = 0; f < n; f++) shots.push(atk.frames[Math.min(atk.frames.length - 1, Math.floor((f / FPS) * atk.fps))]);
    for (let f = 0; f < FPS * 0.15; f++) shots.push(sides[v].idle[Math.floor((f / FPS) * idleFps) % sides[v].idle.length]);
  }
  // (as big as fits: the standing figure's height and the attack's reach on the screen, whole game pixels)
  let up = 0;
  let down = 0;
  let wide = 0;
  for (const s of shots) {
    up = Math.max(up, s.ay);
    down = Math.max(down, s.h - s.ay);
    wide = Math.max(wide, 2 * Math.max(s.ax, s.w - s.ax));
  }
  const scale = Math.max(1, Math.min(Math.floor((H - 60) / (up + down)), Math.floor((W - 60) / wide)));
  const ax = W / 2;
  const ay = Math.round(30 + up * scale + (H - 60 - (up + down) * scale) / 2);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `film_${name.replace(':', '_')}_`));
  const buf = new Uint8ClampedArray(W * H * 4);
  shots.forEach((s, i) => {
    frameOf({ s, scale }, ax, ay, buf);
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, '0')}.png`), encodePng(W, H, buf));
  });
  const file = path.join(out, `${name.replace(':', '_')}_turn.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', file]);
  // (a still from the turn, for looking at without playing it)
  fs.copyFileSync(path.join(tmp, `f${String(Math.round(FPS * 0.4 * 2.5)).padStart(4, '0')}.png`), path.join(out, `${name.replace(':', '_')}_turn_still.png`));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`${name}: ${shots.length} frames, ${(shots.length / FPS).toFixed(1)} s, ${scale}x (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
