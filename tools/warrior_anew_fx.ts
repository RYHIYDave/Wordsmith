// THE WARRIOR PAINTED ANEW: HIS THROWN AXE AND ITS GLINT in the new light, as tools/godot_warrior_fx.ts keeps today's (the quaking ground is not of
// him and stays as it is): shown when godot/scripts/warrior_anew.gd is on.
//   npx tsx tools/warrior_anew_fx.ts   -> godot/assets/heroes/warrior_fx_anew-0.png + warrior_fx_anew.json
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { Buffer } from 'node:buffer';
// @ts-ignore
import { encodePng } from './png.mjs';
import type { Sprite } from '../src/engine/px';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { WARRIOR_ANEW } from '../src/art/warrior_anew';
import { AXE_FLY_FRAMES, AXE_GLINT_FRAMES, axeFlying, axeGlint } from '../src/art/warrior_up_axe_moves';

paintWithoutCanvas();
gameSwitches();
WARRIOR_ANEW.on = true;
const pics = new Map<string, Sprite>();
const fly = axeFlying(), glint = axeGlint();
for (let i = 0; i < AXE_FLY_FRAMES; i++) pics.set(`fly:${i}`, fly[i]);
for (let i = 0; i < AXE_GLINT_FRAMES; i++) pics.set(`glint:${i}`, glint[i]);
const png = (w: number, h: number, d: Uint8ClampedArray): Uint8Array => encodePng(w, h, Buffer.from(d.buffer));
/** Every picture trimmed to what is painted in it, laid on sheets SHEET_W wide and at most SHEET_H tall: [x, y, w, h, ax, ay, sheet]. */
const SHEET_W = 2048;
const SHEET_H = 4096;
function pack(all: Map<string, Sprite>, name: string): Record<string, number[]> {
  const placed: Record<string, number[]> = {};
  const trims = new Map<string, { x0: number; y0: number; w: number; h: number }>();
  const heights: number[] = [];
  let sheet = 0;
  let cx = 0;
  let cy = 0;
  let rowH = 0;
  for (const [key, s] of all) {
    const p = paintingOf(s);
    let x0 = p.w;
    let y0 = p.h;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3] > 0) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < 0) {
      placed[key] = [];
      continue;
    }
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    trims.set(key, { x0, y0, w, h });
    if (cx + w > SHEET_W) {
      cx = 0;
      cy += rowH + 1;
      rowH = 0;
    }
    if (cy + h > SHEET_H) {
      heights.push(cy);
      sheet++;
      cx = 0;
      cy = 0;
      rowH = 0;
    }
    const dn = s.density ?? 1;
    placed[key] = [cx, cy, w, h, s.ax * dn - x0, s.ay * dn - y0, sheet];
    cx += w + 1;
    rowH = Math.max(rowH, h);
  }
  heights.push(cy + rowH);
  const sheets = heights.map((H) => new Uint8ClampedArray(SHEET_W * Math.max(1, H) * 4));
  for (const [key, s] of all) {
    const at = placed[key];
    if (!at.length) continue;
    const [sx, sy, w, h, , , n] = at;
    const t = trims.get(key)!;
    const p = paintingOf(s);
    const out = sheets[n];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = ((t.y0 + j) * p.w + t.x0 + i) * 4;
      const d = ((sy + j) * SHEET_W + sx + i) * 4;
      for (let c = 0; c < 4; c++) out[d + c] = p.d[o + c];
    }
  }
  sheets.forEach((d, n) => writeFileSync(`godot/assets/heroes/${name}-${n}.png`, png(SHEET_W, Math.max(1, heights[n]), d)));
  console.log(`${name}: ${all.size} pictures on ${sheets.length} sheet(s) ${SHEET_W} wide, ${heights.join(', ')} tall`);
  return placed;
}
writeFileSync('godot/assets/heroes/warrior_fx_anew.json', JSON.stringify({ pics: pack(pics, 'warrior_fx_anew') }));
