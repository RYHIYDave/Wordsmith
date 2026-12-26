// THE RANGER'S SIX ANIMALS PAINTED ANEW, baked for Godot (art/companions_anew.ts):
//   node --import tsx tools/godot_companions_anew.ts [kind ...]
// godot/assets/companions/<kind>_anew.json + <kind>_anew-<n>.png: as godot/scripts/baked_figure.gd reads them, FOUR true sides (0 facing down the
// screen and to the right, 1 up and to the right, 2 down and to the left, 3 up and to the left), the lists, lengths and paces of October's
// (companions.json stays as it is and is read for both). companions_anew.json: how each one's shade lies on the floor, and where it is in every
// picture of its bite. companions_anew_icons.png: their six icons. Every picture is cut to its own dots, and the same picture is laid once.
// Drawn in the game only behind the switch (godot/scripts/companions.gd COMPANIONS_ANEW, off).
import fs from 'node:fs';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { ANEW_CANVAS, ANEW_ICON, ANEW_SIDES, animalIcon, animalList, animalShade, animalWound } from '../src/art/companions_anew';
import type { Kind } from '../src/art/companions_art_moves';
import { KINDS } from '../src/art/companions_art_moves';
import { encodePng } from './png.mjs';

const OUT = path.resolve('godot/assets/companions');
const want = process.argv.slice(2);
const kinds = want.length ? (want as Kind[]) : [...KINDS];
const info = JSON.parse(fs.readFileSync(path.join(OUT, 'companions.json'), 'utf8')) as { lists: Record<string, { lists: { name: string; fps: number; n: number }[] }> };
let mem = 0, disk = 0;
for (const kind of kinds) {
  const t0 = Date.now();
  const lists = info.lists[kind].lists;
  const parts: { w: number; h: number; ax: number; ay: number; density: number }[] = [], partsOf = new Map<string, number>();
  const uniq: { px: Px; part: number }[] = [], had = new Map<string, number>();
  const at: number[] = [], lens: number[][] = [];
  ANEW_SIDES.forEach((side, v) => {
    lens.push(lists.map((l) => l.n));
    lists.forEach((l, li) => {
      const frames = animalList(kind, l.name === 'idle' ? 'stand' : l.name, l.n, l.fps, side);
      frames.forEach((f, i) => {
        const b = f.bounds(1) as { x: number; y: number; w: number; h: number }, c = f.crop(b.x, b.y, b.w, b.h);
        const p = { w: b.w / 2, h: b.h / 2, ax: (ANEW_CANVAS.ax - b.x) / 2, ay: (ANEW_CANVAS.ay - b.y) / 2, density: 2 }, pj = JSON.stringify(p);
        let pi = partsOf.get(pj);
        if (pi === undefined) { pi = parts.length; parts.push(p); partsOf.set(pj, pi); }
        const key = `${pi}:${Buffer.from(c.d.buffer, c.d.byteOffset, c.d.byteLength).toString('latin1')}`;
        let u = had.get(key);
        if (u === undefined) { u = uniq.length; uniq.push({ px: c, part: pi }); had.set(key, u); }
        at.push(v, li, i, u);
      });
    });
  });
  // (laid on shelves, the tall ones first, on the width that wastes the least)
  const order = uniq.map((_, i) => i).sort((a, b) => uniq[b].px.h - uniq[a].px.h || uniq[b].px.w - uniq[a].px.w);
  const lay = (W: number): { H: number; w: number; pos: [number, number][] } => {
    const pos: [number, number][] = [];
    let x = 0, y = 0, row = 0, w = 0;
    for (const i of order) { const p = uniq[i].px; if (x + p.w > W) { y += row; x = 0; row = 0; } pos[i] = [x, y]; x += p.w; w = Math.max(w, x); row = Math.max(row, p.h); }
    return { H: y + row, w, pos };
  };
  let best = lay(1024);
  for (let W = 900; W <= 2048; W += 4) { const l = lay(W); if (l.w * l.H < best.w * best.H && l.H <= 2048) best = l; }
  const d = new Uint8ClampedArray(best.w * best.H * 4);
  uniq.forEach((q, i) => { const [x, y] = best.pos[i]; for (let j = 0; j < q.px.h; j++) d.set(q.px.d.subarray(j * q.px.w * 4, (j + 1) * q.px.w * 4), ((y + j) * best.w + x) * 4); });
  const png = encodePng(best.w, best.H, Buffer.from(d.buffer));
  fs.writeFileSync(path.join(OUT, `${kind}_anew-0.png`), png);
  const js = JSON.stringify({ figure: `${kind}_anew`, sheets: [`${kind}_anew-0.png`], frames: uniq.map((q, i) => [0, best.pos[i][0], best.pos[i][1], q.px.w, q.px.h, q.part]), parts, lens, at });
  fs.writeFileSync(path.join(OUT, `${kind}_anew.json`), js);
  mem += best.w * best.H * 4; disk += png.length + js.length;
  console.log(`${kind}: ${uniq.length} pictures of ${at.length / 4}, ${best.w} x ${best.H}, ${(best.w * best.H * 4 / 1e6).toFixed(2)} MB, ${(png.length / 1024).toFixed(0)} KB + ${(js.length / 1024).toFixed(0)} KB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
console.log(`together ${(mem / 1e6).toFixed(2)} MB, ${(disk / 1024).toFixed(0)} KB on disk`);
{
  const shade = Object.fromEntries(KINDS.map((k) => [k, animalShade(k, info.lists[k].lists.find((l) => l.name === 'attack')!)]));
  // (where a blow lands, in the floor's own measure in Godot: a dot of a picture is one of it, a tile 64 broad)
  const wound = Object.fromEntries(KINDS.filter((k) => animalWound(k, 'front')).map((k) => [k, ANEW_SIDES.map((s) => animalWound(k, s)!)]));
  fs.writeFileSync(path.join(OUT, 'companions_anew.json'), JSON.stringify({ shade, wound, icon: ANEW_ICON, icons: KINDS }) + '\n');
  const S = ANEW_ICON, sheet = new Uint8ClampedArray(S * KINDS.length * S * 4);
  KINDS.forEach((k, n) => { const p = animalIcon(k); for (let y = 0; y < S; y++) sheet.set(p.d.subarray(y * S * 4, (y + 1) * S * 4), (y * S * KINDS.length + n * S) * 4); });
  fs.writeFileSync(path.join(OUT, 'companions_anew_icons.png'), encodePng(S * KINDS.length, S, Buffer.from(sheet.buffer)));
}
