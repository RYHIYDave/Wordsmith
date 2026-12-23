// THE RANGER PAINTED ANEW, A FEW OF HIS LISTS LAID IN BESIDE TODAY'S, for looking at him in the running game (not the bake of him:
// tools/bake_heroes.mjs, later). A copy of godot/assets/heroes/ranger.json, `ranger_anew.json`: his standing, his run and its ways and
// his shots, in the dungeon, from all eight sides, painted anew on sheets of their own; everything else as it is, on today's sheets.
//   node --import tsx tools/ranger_anew_bake.ts part <n> <of> <dir>     (a share of the pictures, painted; run the shares at once)
//   node --import tsx tools/ranger_anew_bake.ts lay <of> <dir>          (the shares laid on sheets; godot/assets/heroes/ranger_anew*)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { bakeLists } from '../src/art/heroes3';
import { heroSides } from '../src/render/baked';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { makeRangerUpArt } from '../src/art/ranger_up_art';
import { paintingOf, paintWithoutCanvas } from '../tests/helpers';
import { pngOf } from './ranger_anew_pics';

declare const process: { argv: string[] };
const LISTS = [0, 2, 3, 4, 5, 14, 15, 16, 17, 18, 20];
const OUT = 'godot/assets/heroes', SHEET = 2048;
type Cell = { v: number; l: number; i: number; w: number; h: number; at: number; part: object };
const [what, a, b, c] = process.argv.slice(2);
if (what === 'part') {
  paintWithoutCanvas();
  RANGER_ANEW.on = true;
  const sides = heroSides(makeRangerUpArt('dungeon'));
  mkdirSync(c, { recursive: true });
  const cells: Cell[] = [], bytes: Uint8Array[] = [];
  let at = 0, n = 0;
  const t0 = performance.now();
  sides.forEach((s, v) => {
    const lists = bakeLists(s);
    for (const l of LISTS) for (let i = 0; i < (lists[l]?.length ?? 0); i++) {
      if (n++ % +b !== +a) continue;
      const sp = lists[l][i], px = paintingOf(sp), { img: _img, ...part } = sp;
      cells.push({ v, l, i, w: px.w, h: px.h, at, part });
      bytes.push(new Uint8Array(px.d));
      at += px.d.length;
    }
  });
  const all = new Uint8Array(at);
  cells.forEach((k, j) => all.set(bytes[j], k.at));
  writeFileSync(`${c}/${a}.json`, JSON.stringify(cells));
  writeFileSync(`${c}/${a}.raw`, all);
  console.log(`share ${a}: ${cells.length} pictures, ${((performance.now() - t0) / cells.length).toFixed(0)} ms each`);
} else if (what === 'lay') {
  const f = JSON.parse(readFileSync(`${OUT}/ranger.json`, 'utf8'));
  const got: (Cell & { d: Uint8Array })[] = [];
  for (let k = 0; k < +a; k++) {
    const raw = new Uint8Array(readFileSync(`${b}/${k}.raw`));
    for (const x of JSON.parse(readFileSync(`${b}/${k}.json`, 'utf8')) as Cell[]) got.push({ ...x, d: raw.subarray(x.at, x.at + x.w * x.h * 4) });
  }
  got.sort((p, q) => p.v - q.v || p.l - q.l || p.i - q.i);
  const key = f.keys.find((k: { place: string }) => k.place === 'dungeon');
  const spot = new Map<string, number>();
  for (let i = 0; i < key.at.length; i += 4) spot.set(`${key.at[i]}:${key.at[i + 1]}:${key.at[i + 2]}`, i + 3);
  let sheet = new Uint8Array(SHEET * SHEET * 4), x = 0, y = 0, row = 0, made = 0, bytes = 0;
  const base = f.sheets.length;
  const close = (): void => {
    const png = pngOf(SHEET, y + row, sheet.subarray(0, SHEET * (y + row) * 4));
    writeFileSync(`${OUT}/ranger_anew-${made}.png`, png);
    bytes += png.length;
    f.sheets.push(`ranger_anew-${made++}.png`);
    sheet = new Uint8Array(SHEET * SHEET * 4);
    x = y = row = 0;
  };
  let lost = 0;
  for (const k of got) {
    const s = spot.get(`${k.v}:${k.l}:${k.i}`);
    if (s === undefined) { lost++; continue; }
    if (x + k.w > SHEET) { x = 0; y += row; row = 0; }
    if (y + k.h > SHEET) close();
    for (let r = 0; r < k.h; r++) sheet.set(k.d.subarray(r * k.w * 4, (r + 1) * k.w * 4), ((y + r) * SHEET + x) * 4);
    key.at[s] = f.frames.length;
    f.frames.push([base + made, x, y, k.w, k.h, f.parts.length]);
    f.parts.push(k.part);
    x += k.w;
    row = Math.max(row, k.h);
  }
  close();
  f.group = 'ranger_anew';
  writeFileSync(`${OUT}/ranger_anew.json`, JSON.stringify(f));
  console.log(`${got.length} pictures (${lost} with no place), ${made} sheets, ${(bytes / 1e6).toFixed(2)} MB on disk, ${(got.reduce((n, k) => n + k.w * k.h * 4, 0) / 1048576).toFixed(1)} MB in memory`);
}
