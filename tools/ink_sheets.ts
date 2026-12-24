// PICTURES LAID ON SHEETS OF NUMBERS, a byte a dot, with their list of colours beside them (`<name>_ink.png`, 256 by 1; godot/scripts/fleshmancer_anew.gd
// `ink` gives them back): for figures of a scene, laid tallest first.
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const dir = 'godot/assets/monsters';
export interface Cell { px: Px; ax: number; ay: number; x0: number; y0: number; w: number; h: number; lights: unknown[] }
export const cellOf = (px: Px, ax: number, ay: number): Cell => {
  let x0 = px.w, x1 = -1, y0 = px.h, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log('CUT by its canvas');
  return { px, ax, ay, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, lights: [] };
};
/** `more`: what else its json says (lens, at, info, and what is its scene's own). */
export function writeInk(NAME: string, cells: Cell[], more: Record<string, unknown>): string {
  // --- its colours, its sheets
  const key = (d: Uint8ClampedArray, i: number): number => ((d[i + 3] << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]) >>> 0;
  const seen = new Map<number, number>();
  for (const c of cells) for (let i = 0; i < c.px.d.length; i += 4) if (c.px.d[i + 3]) { const k = key(c.px.d, i); seen.set(k, (seen.get(k) ?? 0) + 1); }
  const INK = [...seen].sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 255), no = new Map(INK.map((k, i) => [k, i + 1]));
  const far = (a: number, b: number): number => [0, 8, 16, 24].reduce((s, q) => s + (((a >>> q) & 255) - ((b >>> q) & 255)) ** 2, 0);
  for (const k of seen.keys()) if (!no.has(k)) no.set(k, INK.reduce((p, q, i) => (far(k, q) < far(k, INK[p]) ? i : p), 0) + 1);
  const order = cells.map((_, i) => i).sort((a, b) => cells[b].h - cells[a].h), pos: number[][] = [], sizes: number[][] = [[0, 0]];
  let x = 0, y = 0, row = 0, s = 0;
  for (const i of order) {
    const c = cells[i];
    if (x + c.w > 2040) { x = 0; y += row + 1; row = 0; }
    if (y + c.h > 2040) { s++; sizes.push([0, 0]); x = y = row = 0; }
    pos[i] = [s, x, y]; x += c.w + 1; row = Math.max(row, c.h);
    sizes[s] = [Math.max(sizes[s][0], x), Math.max(sizes[s][1], y + row)];
  }
  const data = sizes.map(([w, h]) => new Uint8Array(w * h));
  cells.forEach((c, n) => { const [q, X, Y] = pos[n], w = sizes[q][0]; for (let yy = 0; yy < c.h; yy++) for (let xx = 0; xx < c.w; xx++) { const i = ((c.y0 + yy) * c.px.w + c.x0 + xx) * 4; if (c.px.d[i + 3]) data[q][(Y + yy) * w + X + xx] = no.get(key(c.px.d, i))!; } });
  for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
  let mem = 0, disk = 0;
  const sheets = sizes.map(([w, h], q) => { const p = encodeGrey(w, h, data[q]); writeFileSync(path.join(dir, `${NAME}-${q}.png`), p); mem += w * h; disk += p.length; return `${NAME}-${q}.png`; });
  const ink = Buffer.alloc(1024);
  INK.forEach((k, i) => { ink[(i + 1) * 4] = (k >>> 16) & 255; ink[(i + 1) * 4 + 1] = (k >>> 8) & 255; ink[(i + 1) * 4 + 2] = k & 255; ink[(i + 1) * 4 + 3] = k >>> 24; });
  writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, ink));
  writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({
    figure: NAME, sheets, frames: cells.map((c, n) => [...pos[n], c.w, c.h, n]), parts: cells.map((c) => ({ w: c.w / 2, h: c.h / 2, ax: (c.ax - c.x0) / 2, ay: (c.ay - c.y0) / 2, density: 2, lights: c.lights })),
    ...more,
  }));
  return `${NAME}: ${cells.length} pictures, ${sheets.length} sheets, ${seen.size} colours; ${(mem / 1e6).toFixed(1)} MB in memory, ${(disk / 1e6).toFixed(2)} MB on disk`;
}
