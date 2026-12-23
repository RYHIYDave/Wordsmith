// PICTURES LAID ON SHEETS for a boss's entrance's figures (as tools/bake_queen_entrance.ts lays its own; its file untouched): in rows, the
// tallest first, one the same as one before laid once; written as godot/scripts/baked_figure.gd reads them.
import { existsSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
export class Sheets {
  private pics: Pic[] = [];
  private seen = new Map<string, number>();
  /** A picture, its point at (ax, ay), and the lights it gives off; its place in the figure. */
  add(px0: Px, ax: number, ay: number, lights: unknown[] = []): number {
    const s = toSprite({ px: px0, lights } as never, null as never, ax, ay) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: unknown[] };
    const p: Pic = { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights: s.lights ?? [] } };
    const key = `${JSON.stringify(p.part)}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  /** The figure written: its sheets and its file (`lists`: name, frames a second, its pictures; `more`: what else its file says). Its size held. */
  write(name: string, lists: readonly (readonly [string, number, number[]])[], more: Record<string, unknown> = {}): number {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    const frames: number[][] = this.pics.map(() => []);
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      for (let k = 0; ; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) {
          row = { y: sh.high, h, x: 0 };
          sh.rows.push(row);
          sh.high += h;
        }
        if (!row) continue;
        frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        break;
      }
    }
    let raw = 0;
    const names = sheets.map((sh, k) => {
      const wide = Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w));
      const px = new Px(wide, sh.high);
      for (const [i, x, y] of sh.at) {
        const p = this.pics[i].px;
        for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4);
      }
      raw += px.d.length;
      writeFileSync(`${DIR}/${name}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
      return `${name}-${k}.png`;
    });
    for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
    const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
    const at = lists.flatMap(([, , fr], li) => fr.flatMap((f, i) => [0, li, i, f]));
    const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
    writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets: names, frames, parts: this.pics.map((p) => p.part), lens, at, info, ...more }));
    console.log(`${name}: ${this.pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
    return raw;
  }
}
