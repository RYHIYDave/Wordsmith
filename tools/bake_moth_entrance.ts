// THE MOTH'S ENTRANCE, PAINTED (src/art/moth_scene.ts; shown by godot/scripts/boss_cines/moth.gd). STEP 1, STILLS: the pictures go to a
// folder outside the game, nothing baked for good:
//   npx tsx tools/bake_moth_entrance.ts <out dir>
// Makes <out dir>/*.png and moth_scene.json: each picture's anchor, its dots to a game pixel, its bytes in memory.
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as S from '../src/art/moth_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const out = process.argv[2];
if (!out) throw new Error('where to? npx tsx tools/bake_moth_entrance.ts <out dir>');
mkdirSync(out, { recursive: true });
const info: Record<string, Record<string, number>> = {};
/** Cut to what is painted; its anchor kept. */
const save = (name: string, px: Px, ax: number, ay: number, density: number, more: Record<string, number> = {}): void => {
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  if (x1 < 0) throw new Error(`${name}: nothing painted`);
  const cut = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = 0; y < cut.h; y++) cut.d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x0 + cut.w) * 4), y * cut.w * 4);
  writeFileSync(`${out}/${name}.png`, Buffer.from(encodePng(cut.w, cut.h, cut.d)));
  info[name] = { w: cut.w, h: cut.h, ax: ax - x0, ay: ay - y0, density, ...more };
};
const only = process.argv[3];
const want = (n: string): boolean => !only || n.startsWith(only);
// (two dots to a game pixel, as the tower's stones are)
if (want('body')) for (const w of ['fore', 'aft'] as const) save(`body_${w}`, S.paintBody(S.CLUNG, S.CLUNG_AT, w), S.BODY_CANVAS.ax, S.BODY_CANVAS.ay, 2);
if (want('body')) save('body_lifted', S.paintBody(S.LIFTED, null, 'fore'), S.BODY_CANVAS.ax, S.BODY_CANVAS.ay, 2);
if (want('body')) save('body_lifted_aft', S.paintBody(S.LIFTED, null, 'aft'), S.BODY_CANVAS.ax, S.BODY_CANVAS.ay, 2);
if (want('wing')) for (const hind of [false, true]) {
  const p = S.plate(hind, hind ? 276 * 2.6 : 372 * 2.6);
  save(hind ? 'wing_hind' : 'wing_fore', p.px, p.ox, p.oy, 2, { len: p.len });
}
if (want('book')) {
  const b = S.bookOpen();
  save('book_open', b.px, b.ax, b.ay, 2);
  for (let k = 0; k < S.LINES; k++) {
    const l = S.bookLine(k);
    save(`book_line${k}`, l.px, l.ax, l.ay, 2);
  }
  const f = S.bookFlung(118, -24);
  save('book_flung', f.px, f.ax, f.ay, 2);
  for (let k = 0; k < 5; k++) {
    const l = S.leafLoose(k);
    save(`book_leaf${k}`, l.px, l.ax, l.ay, 2);
  }
}
writeFileSync(`${out}/moth_scene.json`, JSON.stringify(info));
const raw = Object.values(info).reduce((n, i) => n + i.w * i.h * 4, 0);
console.log(`${Object.keys(info).length} pictures, ${(raw / 1e6).toFixed(1)} MB in memory`);
