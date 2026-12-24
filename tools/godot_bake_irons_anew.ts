// THE DEAD IN IRONS AND THE TURNKEY ANEW (src/art/irons_anew.ts), baked as tools/godot_bake_cell_row_figs.ts bakes the old ones: the same lists, the same numbers
// of pictures, the same moments (read out of the old figures' own files), in godot/assets/things/<irons_anew8|turnkey_anew8>.json and sheets:
//   npx tsx tools/godot_bake_irons_anew.ts [irons] [turnkey]        (both; four hands)
//   npx tsx tools/godot_bake_irons_anew.ts look <out.png>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { PALETTE, paint } from '../src/art/dead_solid';
import type { Picture } from '../src/art/dead_solid';
import { EIGHT, flying, ironsAt, lying, onAnkles, turnkeyAt } from '../src/art/irons_anew';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/things', TMP = process.env.WS_TMP ?? 'node_modules/.cache/irons';
fs.mkdirSync(TMP, { recursive: true });
const WHO = { irons: { old: 'irons8', name: 'irons_anew8', at: ironsAt, lists: ['idle', 'walk', 'attack', 'die', 'reel', 'out'] }, turnkey: { old: 'turnkey8', name: 'turnkey_anew8', at: turnkeyAt, lists: ['idle', 'walk', 'attack', 'die', 'reel', 'irons'] } } as const;
type Who = keyof typeof WHO;
const lens = (w: Who): number[] => JSON.parse(fs.readFileSync(`godot/assets/monsters/${WHO[w].old}.json`, 'utf8')).lens[0];
const rgba = (p: Picture): Uint8Array => { const d = new Uint8Array(p.w * p.h * 4); for (let i = 0; i < p.w * p.h; i++) d.set(PALETTE[p.d[i]], i * 4); return d; };
const args = process.argv.slice(2);
if (args[0] === 'look') {
  const W = 1800, H = 1160, o = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) o.set([74, 84, 104, 255], i * 4);
  const put = (p: Picture, X: number, Y: number, k: number): void => { const d = rgba(p); for (let y = 0; y < p.h * k; y++) for (let x = 0; x < p.w * k; x++) { const q = (Math.floor(y / k) * p.w + Math.floor(x / k)) * 4, a = d[q + 3] / 255, j = ((Y + p.y * k + y) * W + X + p.x * k + x) * 4; if (a && j >= 0 && j + 3 < o.length) for (let c = 0; c < 3; c++) o[j + c] = o[j + c] * (1 - a) + d[q + c] * a; } };
  for (const [r, who, shots] of [[0, 'irons', [['idle', 0, 0], ['idle', 0, 2], ['idle', 0, 5], ['walk', 2, 0], ['walk', 7, 7], ['attack', 9, 0], ['attack', 12, 0], ['attack', 12, 4], ['die', 6, 0], ['die', 31, 0], ['out', 5, 0]]], [1, 'turnkey', [['idle', 0, 0], ['idle', 0, 2], ['idle', 0, 1], ['walk', 2, 0], ['walk', 6, 4], ['attack', 20, 0], ['attack', 25, 0], ['irons', 24, 0], ['irons', 34, 2], ['die', 16, 0], ['die', 48, 0]]]] as const)
    shots.forEach(([m, f, v], i) => { const p = paint(WHO[who].at(m, f, EIGHT[v]), EIGHT[v]); put(p, 90 + i * 162, 210 + r * 290, 3); put(p, 60 + i * 162, 700 + r * 110, 1); });
  // (the turnkey's four true ways large)
  for (let v = 0; v < 8; v++) put(paint(turnkeyAt('walk', v, EIGHT[v]), EIGHT[v]), 100 + v * 200, 1110, 3);
  fs.writeFileSync(args[1], encodePng(W, H, o));
} else if (args[0] === 'hand') {
  const who = args[1] as Who, k = Number(args[2]), L = lens(who), out: object[] = [];
  let n = 0;
  for (let v = 0; v < 8; v++) for (let l = 0; l < L.length; l++) for (let i = 0; i < L[l]; i++) if (n++ % 4 === k) { const p = paint(WHO[who].at(WHO[who].lists[l], i, EIGHT[v]), EIGHT[v]); out.push({ v, l, i, w: p.w, h: p.h, x: p.x, y: p.y, d: Buffer.from(p.d).toString('base64') }); }
  fs.writeFileSync(`${TMP}/${who}_${k}.json`, JSON.stringify(out));
} else for (const who of (args.length ? args.filter((a) => a !== 'fx') : ['irons', 'turnkey']) as Who[]) {
  const t = Date.now(), q = WHO[who], L = lens(who);
  await Promise.all([0, 1, 2, 3].map((k) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', 'tools/godot_bake_irons_anew.ts', 'hand', who, String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())); })));
  const all = [0, 1, 2, 3].flatMap((k) => JSON.parse(fs.readFileSync(`${TMP}/${who}_${k}.json`, 'utf8'))) as { v: number; l: number; i: number; w: number; h: number; x: number; y: number; d: string }[];
  // (one that comes twice lies there once; the sheet's columns filled row by row, the tallest first)
  const had = new Map<string, number>(), pics: typeof all = [], at: number[] = [];
  all.sort((a, b) => a.v - b.v || a.l - b.l || a.i - b.i);
  for (const p of all) { const key = `${p.w},${p.x},${p.y},${p.d}`; let n = had.get(key); if (n === undefined) { n = pics.length; pics.push(p); had.set(key, n); } at.push(p.v, p.l, p.i, n); }
  // (a sheet for what it does facing any way, one for each move of its own: only what it plays is held, as the old ones were)
  const SHEET = 2048, sheetOf = (l: number): number => ([0, 1, 4].includes(l) ? 0 : l === 5 ? 3 : l - 1), place: number[][] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, of: number[] = [];
  for (let i = 0; i < at.length; i += 4) of[at[i + 3]] ??= sheetOf(at[i + 1]);
  for (let i = 0; i < at.length; i += 4) { const g = (groups[`${at[i]}:${at[i + 1]}`] ??= []), n = of[at[i + 3]]; if (!g.includes(n)) g.push(n); }
  let held = '';
  for (let n = 0; n < 4; n++) {
    const order = pics.map((_, i) => i).filter((i) => of[i] === n).sort((a, b) => pics[b].h - pics[a].h);
    let x = 0, y = 0, row = 0;
    for (const i of order) { const p = pics[i]; if (x + p.w > SHEET) (x = 0), (y += row + 1), (row = 0); place[i] = [x, y]; x += p.w + 1; row = Math.max(row, p.h); }
    const HH = y + row, s = new Uint8Array(SHEET * HH * 4);
    for (const i of order) { const p = pics[i], d = rgba({ ...p, d: new Uint8Array(Buffer.from(p.d, 'base64')) }); for (let j = 0; j < p.h; j++) s.set(d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((place[i][1] + j) * SHEET + place[i][0]) * 4); }
    fs.writeFileSync(`${OUT}/${q.name}-${n}.png`, encodePng(SHEET, HH, s)); sheets.push(`${q.name}-${n}.png`); held += ` ${((SHEET * HH * 4) / 1048576).toFixed(1)}`;
  }
  const parts = pics.map((p) => ({ w: p.w / 2, h: p.h / 2, ax: -p.x / 2, ay: -p.y / 2, density: 2 }));
  const cell = JSON.parse(fs.readFileSync(`godot/assets/monsters/${q.old}.json`, 'utf8')).cell_row;
  fs.writeFileSync(`${OUT}/${q.name}.json`, JSON.stringify({ mark: 'godot', figure: q.name, frames: pics.map((p, i) => [of[i], ...place[i], p.w, p.h, i]), parts, lens: Array(8).fill(L), at, sheets, groups, cell_row: cell }));
  console.log(who, pics.length, 'pictures; MB by sheet:', held, ((Date.now() - t) / 1000).toFixed(0), 's');
}
if (!args.length || args[0] === 'fx') {
  // (the irons off his hook, twice as fine as the old ones were, which were shown at twice their size: cell_row.gd)
  const W = 168, H = 120, strip = (name: string, ps: Picture[]): void => { const d = new Uint8Array(W * ps.length * H * 4); ps.forEach((p, n) => { const c = rgba(p); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const X = 84 + p.x + x, Y = 80 + p.y + y; if (X >= 0 && Y >= 0 && X < W && Y < H) d.set(c.subarray((y * p.w + x) * 4, (y * p.w + x) * 4 + 4), (Y * W * ps.length + n * W + X) * 4); } }); fs.writeFileSync(`${OUT}/${name}.png`, encodePng(W * ps.length, H, d)); };
  strip('irons_fly', Array.from({ length: 16 }, (_, i) => paint(flying(i), 0, false))); strip('irons_lie', [paint(lying(), 0, false)]); strip('irons_ankles', [0, 1, 2, 3].map((i) => paint(onAnkles(i), 0, false)));
}
