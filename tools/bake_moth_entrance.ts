// THE MOTH'S ENTRANCE, BAKED FOR GODOT (src/art/moth_scene.ts; played by godot/scripts/boss_cines/moth.gd). Pictures of its own, read only as he
// climbs to her and let go of as her fight begins; nothing of her fight's files is opened.
//   npx tsx tools/bake_moth_entrance.ts          (run again, the same bytes)
//   python3 tools/moth_tower_shape.py godot/assets/act3/moth_entrance      (the tower's own shape, and her fight's open wings: after it)
//   godot --headless --path godot --import
// Makes godot/assets/act3/moth_entrance/: body-<n>.png (her body, frame by frame), wing_fore.png, wing_hind.png, book.png, and scene.json (each
// picture: its sheet, where on it, its anchor; two dots to a game pixel).
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as S from '../src/art/moth_scene';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/act3/moth_entrance';
mkdirSync(OUT, { recursive: true });
interface Cut { px: Px; ax: number; ay: number }
/** Cut to what is painted; its anchor kept. */
const cut = (px: Px, ax: number, ay: number): Cut => {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  if (x1 < 0) throw new Error('nothing painted');
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) throw new Error('cut off by its canvas');
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < out.h; y++) out.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x0 + out.w) * 4), y * out.w * 4);
  return { px: out, ax: ax - x0, ay: ay - y0 };
};
let raw = 0;
const write = (file: string, px: Px): void => {
  writeFileSync(`${OUT}/${file}`, Buffer.from(encodePng(px.w, px.h, px.d)));
  raw += px.w * px.h * 4;
};
const pics: Record<string, (string | number)[]> = {};
/** Laid in rows on sheets no wider than `wide` and no higher than 2048, the tallest first. */
const lay = (sheet: string, wide: number, all: [string, Cut][]): void => {
  let n = 0;
  let row: [string, Cut, number, number][] = [];
  let [x, y, h, w] = [0, 0, 0, 0];
  const done = (): void => {
    const px = new Px(w, y + h);
    for (const [name, c, cx, cy] of row) {
      for (let r = 0; r < c.px.h; r++) px.d.set(c.px.d.subarray(r * c.px.w * 4, (r + 1) * c.px.w * 4), ((cy + r) * w + cx) * 4);
      pics[name] = [`${sheet}-${n}`, cx, cy, c.px.w, c.px.h, c.ax, c.ay];
    }
    write(`${sheet}-${n}.png`, px);
    n++;
    row = [];
    [x, y, h, w] = [0, 0, 0, 0];
  };
  for (const [name, c] of [...all].sort((a, b) => b[1].px.h - a[1].px.h)) {
    if (x + c.px.w > wide) [x, y, h] = [0, y + h + 2, 0];
    if (y + c.px.h > 2048) done();
    row.push([name, c, x, y]);
    x += c.px.w + 2;
    h = Math.max(h, c.px.h);
    w = Math.max(w, x);
  }
  done();
};
const body: [string, Cut][] = [];
for (const list of Object.keys(S.BODY_LISTS) as (keyof typeof S.BODY_LISTS)[])
  for (let i = 0; i < S.BODY_LISTS[list]; i++) body.push([`${list}${i}`, cut(S.bodyFrame(list, i), S.BODY_CANVAS.ax, S.BODY_CANVAS.ay)]);
lay('body', 2048, body);
const wings: Record<string, number[]> = {};
for (const hind of [false, true]) {
  const p = S.plate(hind, hind ? 276 * 2.6 : 372 * 2.6);
  write(hind ? 'wing_hind.png' : 'wing_fore.png', p.px);
  wings[hind ? 'hind' : 'fore'] = [p.ox, p.oy, p.len];
}
const held = (h: S.Held): Cut => cut(h.px, h.ax, h.ay);
const book: [string, Cut][] = [['bookOpen', held(S.bookOpen())]];
for (let k = 0; k < S.LINES; k++) book.push([`line${k}`, held(S.bookLine(k))]);
S.FLUNG.forEach(([open, deg], k) => book.push([`flung${k}`, held(S.bookFlung(open, deg))]));
for (let k = 0; k < 5; k++) book.push([`leaf${k}`, held(S.leafLoose(k))]);
lay('book', 1024, book);
writeFileSync(`${OUT}/scene.json`, JSON.stringify({ pics, wings, lists: S.BODY_LISTS, lines: S.LINES }));
console.log(`${Object.keys(pics).length + 2} pictures, ${(raw / 1e6).toFixed(1)} MB in memory (the tower's own not counted)`);
