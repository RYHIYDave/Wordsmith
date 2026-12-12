// FLOORS 1 TO 4 FROM EVERY SIDE (the art rulebook's Monsters 9; render/monster_sides.ts): each figure's sides as the game bakes them
// (art/bestiary.ts `of`, every side art/sides.ts heroSides gives), standing and mid-attack, at the game's size and at 3x; and for a
// boss, a film of him turning through all eight while he stands, then one attack from three sides. Each row of a sheet one moment
// (standing; wound up; the blow; after it); each column one side, in the game's order (4: front, back, frontL, backL; 8: art/sides.ts
// EIGHT_ORDER).
//   node node_modules/tsx/dist/cli.mjs tools/facings_sheet_f01.ts <figure>[,<figure>...] [out folder] [--film]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { encodePng } from './png.mjs';
import { ALL_OF_IT, useAllOfIt } from '../src/game/all_of_it';
import { ENEMY_MOVES, useEnemyMoves } from '../src/game/enemy_moves';
import { FLOOR_LOOKS, useFloorLooks } from '../src/game/floor_looks';
import { makeBestiary } from '../src/art/bestiary';
import type { MonsterFigure } from '../src/art/bestiary';
import { heroSides } from '../src/art/sides';
import type { AnimSet } from '../src/art/actor_types';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
// (the monsters as the bake paints them: src/dev/bake_monsters_page.ts)
useEnemyMoves(ENEMY_MOVES.on);
useFloorLooks(FLOOR_LOOKS.on);
useAllOfIt(ALL_OF_IT.on);

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const film = process.argv.includes('--film');
const want = (args[0] ?? '').split(',').filter(Boolean);
const out = path.resolve(args[1] ?? 'docs/mockups/facings/f01-04');
fs.mkdirSync(out, { recursive: true });
const bestiary = makeBestiary();

const BG = [24, 22, 34];
const BG2 = [34, 31, 46];

/** A frame's picture as its pixels, and where its floor point is on them (picture pixels), and how many picture pixels a game pixel is. */
function pic(s: Sprite): { px: Px; ax: number; ay: number; d: number } {
  const d = s.density ?? 1;
  return { px: s.img as unknown as Px, ax: s.ax * d, ay: s.ay * d, d };
}

/** The moments shown of a side: standing, wound up, the blow, after it. */
function moments(set: AnimSet): Sprite[] {
  const a = set.clips?.attack;
  const fr = a?.frames ?? set.attack;
  const hit = a?.hit !== undefined ? Math.round(a.hit * (a.fps ?? 30)) : Math.floor(fr.length / 2);
  return [set.idle[0], fr[Math.max(0, Math.round(hit * 0.7))], fr[Math.min(fr.length - 1, hit)], fr[Math.min(fr.length - 1, hit + 4)]];
}

/** Lay out cells (rows of frames, each set on its floor point), `scale` screen pixels to a game pixel. */
function sheet(cells: Sprite[][], scale: number): { w: number; h: number; d: Uint8ClampedArray } {
  const rows = cells.length;
  const cols = Math.max(...cells.map((r) => r.length));
  // (in game pixels, about each floor point: how far the row reaches each way)
  const box = cells.map((r) => {
    let l = 0, rt = 0, up = 0, dn = 0;
    for (const s of r) {
      l = Math.max(l, s.ax); rt = Math.max(rt, s.w - s.ax); up = Math.max(up, s.ay); dn = Math.max(dn, s.h - s.ay);
    }
    return { l: Math.ceil(l) + 3, rt: Math.ceil(rt) + 3, up: Math.ceil(up) + 3, dn: Math.ceil(dn) + 3 };
  });
  const cw = Math.max(...box.map((b) => b.l + b.rt));
  const ch = box.map((b) => b.up + b.dn);
  const W = cols * cw * scale;
  const H = ch.reduce((a, b) => a + b, 0) * scale;
  const d = new Uint8ClampedArray(W * H * 4);
  let oy = 0;
  for (let r = 0; r < rows; r++) {
    const b = box[r];
    const fx = Math.floor((cw - (b.l + b.rt)) / 2) + b.l;
    for (let c = 0; c < cols; c++) {
      const s = cells[r][c];
      const p = s ? pic(s) : null;
      const bg = (r + c) % 2 ? BG : BG2;
      for (let y = 0; y < ch[r] * scale; y++) for (let x = 0; x < cw * scale; x++) {
        const X = c * cw * scale + x;
        const Y = oy * scale + y;
        const k = (Y * W + X) * 4;
        let col = bg;
        if (p) {
          // (the game pixel under this one, and the picture pixel under that)
          const gx = x / scale - fx;
          const gy = y / scale - b.up;
          const sx = Math.floor(p.ax + gx * p.d);
          const sy = Math.floor(p.ay + gy * p.d);
          if (sx >= 0 && sy >= 0 && sx < p.px.w && sy < p.px.h) {
            const i = (sy * p.px.w + sx) * 4;
            const a = p.px.d[i + 3] / 255;
            col = [p.px.d[i] * a + bg[0] * (1 - a), p.px.d[i + 1] * a + bg[1] * (1 - a), p.px.d[i + 2] * a + bg[2] * (1 - a)];
          }
        }
        d[k] = col[0]; d[k + 1] = col[1]; d[k + 2] = col[2]; d[k + 3] = 255;
      }
      // (the floor point: a mark under each figure)
      for (let dx = -2; dx <= 2; dx++) {
        const X = c * cw * scale + Math.round((fx + dx * 0.5) * scale);
        const Y = (oy + b.up) * scale;
        if (X >= 0 && X < W && Y < H) { const k = (Y * W + X) * 4; d[k] = 90; d[k + 1] = 84; d[k + 2] = 110; }
      }
    }
    oy += ch[r];
  }
  return { w: W, h: H, d };
}

/** A film: him turning through all his sides while he stands (half a second each), then his attack from three of them. 1920 x 1080, 30 a second. */
function makeFilm(name: string, sides: AnimSet[]): void {
  const W = 1920, H = 1080, FPS = 30;
  const shots: { s: Sprite; side: number }[] = [];
  const per = Math.round(FPS * 0.5);
  for (let k = 0; k < sides.length; k++) {
    const set = sides[k];
    for (let i = 0; i < per; i++) {
      const t = (k * per + i) / FPS;
      shots.push({ s: set.idle[Math.floor(t * (set.idleFps ?? 10)) % set.idle.length], side: k });
    }
  }
  // (his attack from the front, the frontL and the backL as the game numbers them: whichever three of his sides those are)
  for (const k of [0, sides.length === 8 ? 3 : 2, sides.length === 8 ? 5 : 3]) {
    const a = sides[k].clips?.attack;
    const fr = a?.frames ?? sides[k].attack;
    const step = (a?.fps ?? 30) / FPS;
    for (let i = 0; i * step < fr.length && i < FPS * 1.2; i++) shots.push({ s: fr[Math.floor(i * step)], side: k });
  }
  // (one size for the whole film: the biggest of him fits the frame's height with room)
  let up = 0, dn = 0, half = 0;
  for (const { s } of shots) { up = Math.max(up, s.ay); dn = Math.max(dn, s.h - s.ay); half = Math.max(half, s.ax, s.w - s.ax); }
  const scale = Math.max(1, Math.floor(Math.min((H * 0.86) / (up + dn), (W * 0.9) / (2 * half))));
  const floorY = Math.round(H / 2 + ((up - dn) * scale) / 2);
  const tmp = path.join(out, `.${name}_film`);
  fs.mkdirSync(tmp, { recursive: true });
  const raw = path.join(tmp, 'frames.rgb');
  const fd = fs.openSync(raw, 'w');
  const buf = Buffer.alloc(W * H * 3);
  for (const { s } of shots) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const k = (y * W + x) * 3;
      const g = ((x >> 6) + (y >> 6)) % 2 ? BG : BG2;
      buf[k] = g[0]; buf[k + 1] = g[1]; buf[k + 2] = g[2];
    }
    const p = pic(s);
    const ox = W / 2;
    for (let sy = 0; sy < p.px.h; sy++) for (let sx = 0; sx < p.px.w; sx++) {
      const i = (sy * p.px.w + sx) * 4;
      const a = p.px.d[i + 3] / 255;
      if (!a) continue;
      const X0 = Math.round(ox + ((sx - p.ax) / p.d) * scale);
      const Y0 = Math.round(floorY + ((sy - p.ay) / p.d) * scale);
      const n = Math.ceil(scale / p.d);
      for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) {
        const X = X0 + xx, Y = Y0 + yy;
        if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const k = (Y * W + X) * 3;
        buf[k] = p.px.d[i] * a + buf[k] * (1 - a); buf[k + 1] = p.px.d[i + 1] * a + buf[k + 1] * (1 - a); buf[k + 2] = p.px.d[i + 2] * a + buf[k + 2] * (1 - a);
      }
    }
    fs.writeSync(fd, buf);
  }
  fs.closeSync(fd);
  const mp4 = path.join(out, `${name}_turn.mp4`);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', raw, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', mp4], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status !== 0) throw new Error(`ffmpeg failed for ${name}`);
  console.log(`${name}: film ${shots.length} frames (${(shots.length / FPS).toFixed(1)} s) -> ${mp4}`);
}

for (const name of want) {
  const t0 = Date.now();
  const art = bestiary.of(name as MonsterFigure);
  const sides = heroSides(art);
  const cells: Sprite[][] = [[], [], [], []];
  for (const set of sides) moments(set).forEach((s, r) => cells[r].push(s));
  for (const scale of [1, 3]) {
    const s = sheet(cells, scale);
    fs.writeFileSync(path.join(out, `${name}${scale === 1 ? '' : '_3x'}.png`), encodePng(s.w, s.h, Buffer.from(s.d.buffer)));
  }
  console.log(`${name}: ${sides.length} sides (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (film && sides.length === 8) makeFilm(name, sides);
}
