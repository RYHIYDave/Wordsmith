// A SCENE'S PICTURES LAID ON SHEETS (figures of their own for a boss's entrance: tools/bake_prince_entrance.ts, prince_anew_entrance_bake.ts).
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';

const DIR = 'godot/assets/monsters';
const SHEET = 2048;
/** A picture cut to what is painted of it, its anchor kept. */
export interface Pic { px: Px; ax: number; ay: number }
export function cut(px: Px, ax: number, ay: number): Pic {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { px: new Px(1, 1), ax: 0, ay: 0 };
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < out.h; y++) out.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x1 + 1) * 4), y * out.w * 4);
  return { px: out, ax: ax - x0, ay: ay - y0 };
}
export class Sheets {
  pics: Pic[] = [];
  private seen = new Map<string, number>();
  add(p: Pic): number {
    const key = `${p.ax},${p.ay},${p.px.w}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  save(name: string, lists: [string, number, number[]][], pics: Record<string, number[]>): void {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    const frames: number[][] = [];
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      for (let k = 0; ; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((r) => r.h >= h && r.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) { row = { y: sh.high, h, x: 0 }; sh.rows.push(row); sh.high += h; }
        if (!row) continue;
        frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        break;
      }
    }
    let raw = 0;
    const names = sheets.map((sh, k) => {
      const px = new Px(Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w)), sh.high);
      for (const [i, x, y] of sh.at) { const p = this.pics[i].px; for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * px.w + x) * 4); }
      raw += px.d.length;
      writeFileSync(`${DIR}/${name}-${k}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
      return `${name}-${k}.png`;
    });
    const parts = this.pics.map((p) => ({ w: p.px.w / 2, h: p.px.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, lights: [] }));
    const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
    const at: number[] = [];
    lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
    writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets: names, frames, parts, lens, at, info: { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } }, pics }));
    console.log(`${name}: ${this.pics.length} pictures on ${names.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw`);
  }
}
