// FLOORS 17 TO 20 FROM EVERY SIDE (art Monsters 9; art/facings_f17.ts): a sheet of each figure's sides as the game and its bake
// have them (art/bestiary.ts `of`, art/sides.ts heroSides: the very frames baked), in node (the figures are sculpted: every pixel
// worked out here). Each column one side, in the game's order (4: front, back, frontL, backL; 8: art/sides.ts EIGHT_ORDER); each
// row one moment: standing, the attack's wind-up, the attack's blow, half through its death. Each frame laid on its floor point.
// Two files a figure: <name>.png at the game's own size (one pixel a game pixel), <name>_3x.png three times that.
//   node node_modules/tsx/dist/cli.mjs tools/facings_sheet_f17.ts [figure,figure...] [out folder]
import './facings_f17_pre';
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import type { Sprite } from '../src/engine/px';
import { makeBestiary } from '../src/art/bestiary';
import type { MonsterFigure } from '../src/art/bestiary';
import { heroSides } from '../src/art/sides';
import type { AnimSet } from '../src/art/actor_types';
import { MONSTER_SIDES } from '../src/render/monster_sides';
import { F17_SIDES } from './facings_f17_list';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};

const want = (process.argv[2] ?? F17_SIDES.join(',')).split(',').filter(Boolean);
const out = path.resolve(process.argv[3] ?? 'docs/mockups/facings/f17-20');
fs.mkdirSync(out, { recursive: true });
const bestiary = makeBestiary();

const BG = [24, 22, 34];
const BG2 = [34, 31, 46];

/** The moments shown, from one side's lists. */
function moments(set: AnimSet): Sprite[] {
  const atk = set.clips?.attack;
  const die = set.clips?.die;
  const at = (k: number): Sprite => atk!.frames[Math.max(0, Math.min(atk!.frames.length - 1, Math.round(k)))];
  const hit = (atk?.hit ?? 0) * (atk?.fps ?? 30);
  return [set.idle[0], at(hit * 0.6), at(hit), die ? die.frames[Math.floor(die.frames.length / 2)] : set.idle[0]];
}

/** A sheet of sprites (rows of columns), each on its floor point, `scale` pixels a game pixel. */
function sheet(cells: Sprite[][], scale: number): { w: number; h: number; d: Uint8ClampedArray } {
  const PAD = 3;
  const cols = Math.max(...cells.map((r) => r.length));
  let left = 0;
  let right = 0;
  const ups: number[] = [];
  const downs: number[] = [];
  for (const r of cells) {
    let up = 0;
    let down = 0;
    for (const s of r) {
      left = Math.max(left, s.ax);
      right = Math.max(right, s.w - s.ax);
      up = Math.max(up, s.ay);
      down = Math.max(down, s.h - s.ay);
    }
    ups.push(Math.ceil(up) + PAD);
    downs.push(Math.ceil(down) + PAD);
  }
  const cw = Math.ceil(left + right) + 2 * PAD;
  const W = cols * cw * scale;
  const H = ups.reduce((a, u, i) => a + u + downs[i], 0) * scale;
  const d = new Uint8ClampedArray(W * H * 4);
  let oy = 0;
  cells.forEach((r, ri) => {
    const ch = ups[ri] + downs[ri];
    for (let c = 0; c < cols; c++) {
      const s = r[c];
      const img = s?.img as unknown as Px | undefined;
      const k = s?.density ?? 1;
      const bg = (ri + c) % 2 ? BG : BG2;
      for (let y = 0; y < ch * scale; y++) {
        for (let x = 0; x < cw * scale; x++) {
          const X = c * cw * scale + x;
          const Y = oy * scale + y;
          const i = (Y * W + X) * 4;
          let col = bg;
          if (s && img) {
            // (the game pixel under this one, read from the picture at its own density)
            const gx = x / scale - (PAD + left - s.ax);
            const gy = y / scale - (ups[ri] - s.ay);
            const sx = Math.floor(gx * k);
            const sy = Math.floor(gy * k);
            if (sx >= 0 && sy >= 0 && sx < img.w && sy < img.h) {
              const j = (sy * img.w + sx) * 4;
              const a = img.d[j + 3] / 255;
              if (a) col = [img.d[j] * a + bg[0] * (1 - a), img.d[j + 1] * a + bg[1] * (1 - a), img.d[j + 2] * a + bg[2] * (1 - a)];
            }
          }
          d[i] = col[0];
          d[i + 1] = col[1];
          d[i + 2] = col[2];
          d[i + 3] = 255;
        }
      }
    }
    oy += ch;
  });
  return { w: W, h: H, d };
}

for (const name of want) {
  if (!MONSTER_SIDES[name]) throw new Error(`${name} is not declared in render/monster_sides.ts`);
  const t0 = Date.now();
  const sides = heroSides(bestiary.of(name as MonsterFigure));
  const cols = sides.map(moments);
  const rows = cols[0].map((_, r) => cols.map((c) => c[r]));
  const file = name.replace(':', '_');
  for (const scale of [1, 3]) {
    const s = sheet(rows, scale);
    fs.writeFileSync(path.join(out, `${file}${scale === 1 ? '' : '_3x'}.png`), encodePng(s.w, s.h, s.d));
  }
  console.log(`${name}: ${sides.length} sides (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
