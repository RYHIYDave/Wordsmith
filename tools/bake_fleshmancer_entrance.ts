// THE FLESHMANCER'S ENTRANCE, "YOUR BONES WILL SERVE", BAKED FOR GODOT (src/art/fleshmancer_bones.ts; played by
// godot/scripts/boss_cines/fleshmancer.gd). A FIGURE OF ITS OWN, let go of as his fight begins; nothing of his fight's files is opened.
//   npx tsx tools/bake_fleshmancer_entrance.ts            (run again, the same bytes)
// Makes godot/assets/monsters/fleshmancer_entrance_bones.json and its sheets: `lists` his own pictures (one of each moment, STILLS so far),
// `dead` [moment][which], `stream` what goes off them, `at` where each lies (picture dots from his place); and skeleton_bones.json with
// skeleton_bones-0.png: the game's own skeleton, dot for dot, its rag the violet of the robe it wore.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { TEAL, toSprite } from '../src/art/kit';
import * as S from '../src/art/fleshmancer_bones';
import { crc32, encodePng } from './png.mjs';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown {
  return this;
};
const DIR = 'godot/assets/monsters';
const SHEET = 2048;
type Pic = { px: Px; part: Record<string, unknown> };
/** A painting trimmed to what is painted, its anchor and its lights with it. */
const picOf = (p: S.Pic, dx = 0, dy = 0): Pic => {
  const s = toSprite({ px: p.px, lights: p.lights } as never, null as never, p.ax + dx, p.ay + dy) as unknown as { img: Px; w: number; h: number; ax: number; ay: number; density?: number; lights?: { x: number; y: number; r: number; a?: number }[] };
  const lights = (s.lights ?? []).map((l) => ({ ...l, x: +l.x.toFixed(2), y: +l.y.toFixed(2), r: +l.r.toFixed(2), a: +(l.a ?? 0.5).toFixed(3) }));
  return { px: s.img, part: { w: s.w, h: s.h, ax: s.ax, ay: s.ay, density: s.density ?? 1, lights } };
};
/** Pictures laid in rows on sheets, the tallest first; one the same as one before is laid once. */
class Sheets {
  frames: number[][] = [];
  parts: Record<string, unknown>[] = [];
  private pics: Pic[] = [];
  private seen = new Map<string, number>();
  add(p: Pic): number {
    const key = `${JSON.stringify(p.part)}:${Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.length).toString('base64')}`;
    const was = this.seen.get(key);
    if (was !== undefined) return was;
    this.pics.push(p);
    this.seen.set(key, this.pics.length - 1);
    return this.pics.length - 1;
  }
  write(name: string): { sheets: string[]; raw: number; disk: number } {
    const order = this.pics.map((_, i) => i).sort((a, b) => this.pics[b].px.h - this.pics[a].px.h || a - b);
    const sheets: { rows: { y: number; h: number; x: number }[]; at: [number, number, number][]; high: number }[] = [];
    this.frames = this.pics.map(() => []);
    this.parts = this.pics.map((p) => p.part);
    for (const i of order) {
      const { w, h } = this.pics[i].px;
      let done = false;
      for (let k = 0; k <= sheets.length && !done; k++) {
        if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
        const sh = sheets[k];
        let row = sh.rows.find((q) => q.h >= h && q.x + w <= SHEET);
        if (!row && sh.high + h <= SHEET) {
          row = { y: sh.high, h, x: 0 };
          sh.rows.push(row);
          sh.high += h;
        }
        if (!row) continue;
        this.frames[i] = [k, row.x, row.y, w, h, i];
        sh.at.push([i, row.x, row.y]);
        row.x += w;
        done = true;
      }
    }
    let raw = 0;
    let disk = 0;
    const names = sheets.map((sh, k) => {
      const wide = Math.max(...sh.at.map(([i, x]) => x + this.pics[i].px.w));
      const px = new Px(wide, sh.high);
      for (const [i, x, y] of sh.at) {
        const p = this.pics[i].px;
        for (let r = 0; r < p.h; r++) px.d.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((y + r) * wide + x) * 4);
      }
      raw += px.d.length;
      const png = Buffer.from(encodePng(px.w, px.h, px.d));
      disk += png.length;
      writeFileSync(`${DIR}/${name}-${k}.png`, png);
      return `${name}-${k}.png`;
    });
    for (let k = names.length; existsSync(`${DIR}/${name}-${k}.png`); k++) unlinkSync(`${DIR}/${name}-${k}.png`);
    return { sheets: names, raw, disk };
  }
}

const MOMENTS = ['lie', 'lift', 'torn'] as const;
const all = new Sheets();
const him = MOMENTS.map((m) => all.add(picOf(S.paintHim(m))));
const dead = MOMENTS.map((m) => S.DEAD.map((_, i) => all.add(picOf(S.paintDead(i, m)))));
const stream = [all.add(picOf({ px: S.paintStream(), lights: [], ax: S.STREAM.ax, ay: S.STREAM.ay }))];
const name = 'fleshmancer_entrance_bones';
const { sheets, raw, disk } = all.write(name);
const lists: [string, number, number[]][] = MOMENTS.map((m, i) => [i ? m : 'idle', 30, [him[i]]]);
const lens = Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2].length) : []));
const at: number[] = [];
lists.forEach(([, , fr], li) => fr.forEach((f, i) => at.push(0, li, i, f)));
const info = { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } };
writeFileSync(`${DIR}/${name}.json`, JSON.stringify({ figure: name, sheets, frames: all.frames, parts: all.parts, lens, at, info, dead, stream, places: S.DEAD.map((d) => d.at) }));
console.log(`${name}: ${all.frames.length} pictures on ${sheets.length} sheets, ${(raw / 1e6).toFixed(1)} MB raw, ${(disk / 1e6).toFixed(2)} MB on disk`);

// --- the skeleton, its rag of the robe ---
const own = JSON.parse(readFileSync(`${DIR}/skeleton.json`, 'utf8')) as { figure: string; sheets: string[] };
const png = Buffer.from(readFileSync(`${DIR}/${own.sheets[0]}`));
if (png[25] !== 3) throw new Error('the skeleton is no longer a picture of listed colours: change its rag another way');
const at0 = png.indexOf('PLTE');
const n = png.readUInt32BE(at0 - 4);
let found = 0;
for (let i = at0 + 4; i < at0 + 4 + n; i += 3) {
  const k = TEAL.findIndex((c) => parseInt(c.slice(1), 16) === png.readUIntBE(i, 3));
  if (k < 0) continue;
  png.writeUIntBE(parseInt(S.LAST_RAG[k].slice(1), 16), i, 3);
  found++;
}
if (found !== 3) throw new Error(`its rag has ${found} colours, not 3`);
png.writeUInt32BE(crc32(png.subarray(at0, at0 + 4 + n)) >>> 0, at0 + 4 + n);
writeFileSync(`${DIR}/skeleton_bones-0.png`, png);
writeFileSync(`${DIR}/skeleton_bones.json`, JSON.stringify({ ...own, figure: 'skeleton_bones', sheets: ['skeleton_bones-0.png'] }));
console.log(`skeleton_bones: its rag recoloured, ${(png.length / 1e3).toFixed(0)} KB`);
