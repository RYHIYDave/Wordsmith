// THE EYESPAWN REDRAWN: FILMS OF IT FOR HIS YES (art/eyespawn2_art.ts), made as the Brute's are (tools/brute2_film.ts).
//   node node_modules/tsx/dist/cli.mjs tools/eyespawn2_film.ts <folder> [lists, e.g. idle,attack] [scale]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import { EY_CANVAS as BR_CANVAS } from '../src/art/eyespawn2_sculpt';
import { EY_SIDES as BR_SIDES, eyPainted } from '../src/art/eyespawn2_art';
import { EY_CLIPS as CLIPS } from '../src/art/eyespawn2_moves';
import { encodePng } from './png.mjs';

const dir = path.resolve(process.argv[2] ?? 'shots/eyespawn2');
const SCALE = Number(process.argv[4] ?? 2);
fs.mkdirSync(dir, { recursive: true });
const W = BR_CANVAS.w;
const H = BR_CANVAS.h;
// (the cell: room for him carried two tiles on)
const CW = 300;
const CH = 300;
const BG = [22, 24, 38];
const TILE = [26, 28, 44];
const LINE = [34, 37, 56];

/** Where a length forward of him lands on the picture, from each side (from the sculpt's own camera). */
const fwdOf = (v: number): [number, number] => {
  // (its forward on the picture: the floor's own way, a tile along its facing)
  const a = ((45 + BR_SIDES[v].turn) * Math.PI) / 180;
  const F0 = [Math.SQRT1_2, -Math.SQRT1_2];
  const L0 = [Math.SQRT1_2, Math.SQRT1_2];
  const fx = F0[0] * Math.cos(a) + L0[0] * Math.sin(a);
  const fy = F0[1] * Math.cos(a) + L0[1] * Math.sin(a);
  // (the sculpt's camera: a length along its x is 0.816 across and 0.408 down; along its y, 0.816 across and 0.408 up)
  return [(fx + fy) * 0.8165, (fx - fy) * 0.4082];
};

/** A dark floor of diamond tiles (32 by 16 game pixels: 64 by 32 of the picture's). */
function floor(w0 = CW, h0 = CH, ox = 0, oy = 0): Px {
  const p = new Px(w0, h0);
  for (let y = 0; y < h0; y++) {
    for (let x = 0; x < w0; x++) {
      const X = x + ox + 6400;
      const Y = y + oy + 3200;
      const u = (X / 64 + Y / 32) % 1;
      const w = (X / 64 - Y / 32 + 1000) % 1;
      const edge = u < 0.03 || w < 0.03;
      const k = (Math.floor(X / 64 + Y / 32) + Math.floor(X / 64 - Y / 32 + 1000)) % 2;
      const c = edge ? LINE : k ? TILE : BG;
      const i = (y * w0 + x) * 4;
      p.d[i] = c[0];
      p.d[i + 1] = c[1];
      p.d[i + 2] = c[2];
      p.d[i + 3] = 255;
    }
  }
  return p;
}
const FLOOR = floor();
/** The close-up's picture. */
const KW = 300;
const KH = 260;

function lay(dst: Px, src: Px, ox: number, oy: number): void {
  for (let y = 0; y < src.h; y++) {
    const Y = y + oy;
    if (Y < 0 || Y >= dst.h) continue;
    for (let x = 0; x < src.w; x++) {
      const X = x + ox;
      if (X < 0 || X >= dst.w) continue;
      const s = (y * src.w + x) * 4;
      const a = src.d[s + 3] / 255;
      if (!a) continue;
      const o = (Y * dst.w + X) * 4;
      for (let c = 0; c < 3; c++) dst.d[o + c] = Math.round(dst.d[o + c] * (1 - a) + src.d[s + c] * a);
    }
  }
}

/** The film's run: [list, frame, ground carried (lengths)], 30 a second. */
const run: [string, number, number][] = [];
const lists = (process.argv[3] ?? 'idle,attack').split(',');
const carryOf = (name: string, t: number): number => (CLIPS[name] as { carry?: (t: number) => number }).carry?.(t) ?? 0;
let ground = 0;
const addList = (name: string, secs?: number): void => {
  const c = CLIPS[name];
  const long = secs ?? c.frames / c.fps;
  const n = Math.round(long * 30);
  for (let k = 0; k < n; k++) {
    const t = k / 30;
    const i = c.loop ? Math.floor(t * c.fps) % c.frames : Math.min(c.frames - 1, Math.round(t * c.fps));
    run.push([name, i, ground + carryOf(name, c.loop ? t : i / c.fps)]);
  }
  ground += carryOf(name, long);
};
if (lists[0] === 'all') {
  // (all of it made so far, in the order the game would show them)
  addList('idle', 1.5);
  for (const l of ['hatch', 'idle', 'walk', 'attack', 'idle', 'gaze', 'idle', 'reel', 'idle', 'die']) if (CLIPS[l]) addList(l, l === 'idle' ? 1.2 : l === 'walk' ? 2.4 : l === 'die' ? 2.2 : undefined);
} else {
  addList('idle', 1.5);
  for (const l of lists) if (l !== 'idle') addList(l);
  addList('idle', 1.0);
}

const cache = new Map<string, Px>();
const frameOf = (name: string, i: number, v: number): Px => {
  const k = `${name}:${i}:${v}`;
  let p = cache.get(k);
  if (!p) {
    p = eyPainted(name, i, v).px;
    cache.set(k, p);
  }
  return p;
};
const t0 = Date.now();
const frames = path.join(dir, 'frames');
fs.rmSync(frames, { recursive: true, force: true });
fs.mkdirSync(frames, { recursive: true });
const ways = BR_SIDES.map((_, v) => fwdOf(v));
run.forEach(([name, i, g], n) => {
  const grid = new Px(CW * 2, CH * 2);
  const big = FLOOR.crop(0, 0, CW, CH);
  for (let v = 0; v < 4; v++) {
    const cell = FLOOR.crop(0, 0, CW, CH);
    const [wx, wy] = ways[v];
    // (where his floor point is: so placed that his carried way runs through the cell's middle)
    const sx = CW / 2 - wx * (ground / 2) + wx * g;
    const sy = CH * 0.62 - wy * (ground / 2) + wy * g;
    const f = frameOf(name, i, v);
    lay(cell, f, Math.round(sx - BR_CANVAS.ax), Math.round(sy - BR_CANVAS.ay));
    lay(grid, cell, (v % 2) * CW, Math.floor(v / 2) * CH);
    if (v === 0) lay(big, f, Math.round(sx - BR_CANVAS.ax), Math.round(sy - BR_CANVAS.ay));
  }
  fs.writeFileSync(path.join(frames, `four_${String(n).padStart(4, '0')}.png`), encodePng(grid.w, grid.h, Buffer.from(grid.d.buffer)));
  fs.writeFileSync(path.join(frames, `front_${String(n).padStart(4, '0')}.png`), encodePng(big.w, big.h, Buffer.from(big.d.buffer)));
  // (close up, from each side: the eye going with him, the floor going by under him; and the four of them together)
  const four = new Px(KW * 2, KH * 2);
  for (let v = 0; v < 4; v++) {
    const [wx, wy] = ways[v];
    const close = floor(KW, KH, Math.round(wx * g), Math.round(wy * g));
    lay(close, frameOf(name, i, v), Math.round(KW / 2 - BR_CANVAS.ax + 10), Math.round(KH * 0.74 - BR_CANVAS.ay));
    fs.writeFileSync(path.join(frames, `close${v}_${String(n).padStart(4, '0')}.png`), encodePng(close.w, close.h, Buffer.from(close.d.buffer)));
    lay(four, close, (v % 2) * KW, Math.floor(v / 2) * KH);
  }
  fs.writeFileSync(path.join(frames, `follow4_${String(n).padStart(4, '0')}.png`), encodePng(four.w, four.h, Buffer.from(four.d.buffer)));
});
console.log(`${run.length} frames, ${cache.size} pictures painted, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
for (const [name, w, k] of [['four', CW * 2, SCALE], ['front', CW, SCALE], ['follow4', KW * 2, 2], ['close0', KW, 4], ['close1', KW, 4], ['close2', KW, 4], ['close3', KW, 4]] as const) {
  const vf = `scale=${w * k}:-1:flags=neighbor`;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(frames, `${name}_%04d.png`), '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', path.join(dir, `eyespawn2_${name}.mp4`)]);
  if (process.env.GIF === '1' && name !== 'four' && name !== 'follow4') execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(frames, `${name}_%04d.png`), '-vf', `${vf},split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none`, path.join(dir, `eyespawn2_${name}.gif`)]);
}
console.log('films in', dir);
void W;
void H;
