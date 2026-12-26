// A LOOK AT THE WAY TO THE TROLL CHIEFTAIN before it is baked (src/art/troll_way.ts), on four hands:
//   npx esbuild tools/troll_way_look.ts --bundle --platform=node --format=esm --outfile=<tmp>/look.mjs
//   node <tmp>/look.mjs <out.png> <x,y | all> [step] [wide] [high] [bare]     round a place of the game (tiles), every `step`th dot; `bare`: no forest; `all`: the whole map
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import * as A from '../src/art/solid/world';
import * as C from '../src/art/troll_city';
import * as G from '../src/art/troll_way_grass';
import { cityJungle, cityLayout, cityWay } from './troll_city_files';
import { encodePng } from './png.mjs';

const [out, at, st = '1', wide = '1266', high = '584', how = '', hand] = process.argv.slice(2), HANDS = 4, STEP = Number(st);
/** (the high grass as Godot draws it, jungle/high_grass.gd, in still air: strip behind strip, ten dots apart) */
const hex = (q: string): number[][] => q.split(' ').map((c) => [0, 2, 4].map((k) => parseInt(c.slice(k, k + 2), 16))), PAL = [...hex(G.GREEN), ...hex(G.STRAW)];
let ST: Uint8Array | null = null, FD: ReturnType<typeof G.field> | null = null, ROWS: number[] = [];
function grass(X: number, Y: number, foot: number): number[] | null {
  const Q = G.FIELD;
  if (!ST) { ST = G.strips(); FD = G.field(); for (let y = (Q.x0 + Q.y0) * 16, n = 0; y < (Q.x0 + Q.w + Q.y0 + Q.h) * 16; ) { n++; y += 10; ROWS.push(Math.round(y + (((n * 0.618) % 1) - 0.5) * 4)); } }
  const n0 = Math.max(0, Math.floor((Y - (Q.x0 + Q.y0) * 16) / 10) - 2);
  for (let n = Math.min(ROWS.length - 1, n0 + 9); n >= n0; n--) {
    const y = ROWS[n], h = y - Y - 1; if (h < 0 || h >= G.SH || y < foot) continue;
    const q = h / G.SH, x = Math.floor(X - 3 * q * (0.35 + 0.65 * q)), i = Math.floor(((x / 32 + y / 16) / 2 - Q.x0) * Q.F), j = Math.floor(((y / 16 - x / 32) / 2 - Q.y0) * Q.F);
    if (i < 0 || j < 0 || i >= Q.w * Q.F || j >= Q.h * Q.F) continue;
    const f = FD!.high[j * Q.w * Q.F + i] / 255, up = Math.floor(h / Math.max(0.01, f)); if (f < 0.12 || up >= G.SH) continue;
    const v = ST[((n % 6) * G.SH + G.SH - 1 - up) * G.SW + ((((x + n * 679) % G.SW) + G.SW) % G.SW)]; if (!v) continue;
    const s = v > 9 ? 1 : 0; return PAL[Math.max(0, Math.min(8, Math.round(v - 1 - 9 * s + (FD!.tone[j * Q.w * Q.F + i] / 255 - 0.5) * 5 - 0.4))) + 9 * s];
  }
  return null;
}
export const ALL = { x0: -3900, y0: -640, x1: 1000, y1: 2360 };
const w = at === 'all' ? Math.floor((ALL.x1 - ALL.x0) / STEP) : Number(wide), h = at === 'all' ? Math.floor((ALL.y1 - ALL.y0) / STEP) : Number(high);
if (hand === undefined) {
  cityWay(); cityJungle();
  await Promise.all(Array.from({ length: HANDS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--max-old-space-size=3000', process.argv[1], out, at, st, String(w), String(h), how || 'full', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${k}`)) : ok())); })));
  const d = new Uint8Array(w * h * 4);
  for (let k = 0; k < HANDS; k++) { const a = fs.readFileSync(`${out}.${k}`); fs.rmSync(`${out}.${k}`); let r = 0; for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === k) { for (let i = 0; i < w; i++) d.set([a[(r * w + i) * 3], a[(r * w + i) * 3 + 1], a[(r * w + i) * 3 + 2], 255], (j * w + i) * 4); r++; } }
  fs.writeFileSync(out, encodePng(w, h, d));
} else {
  // (what is opened, broken or let go, at its first step; WS_LAST=1: at its last)
  for (const m of C.layCity(cityLayout(), cityJungle(), cityWay()).movers) if (m.kind !== 'camp') A.stood(m.steps[process.env.WS_LAST ? m.steps.length - 1 : 0]!);
  let X0 = ALL.x0, Y0 = ALL.y0;
  if (at !== 'all') { const [x, y] = at.split(',').map(Number); X0 = Math.round((x - y) * 32 - (w * STEP) / 2); Y0 = Math.round((x + y - 92) * 16 - (h * STEP) / 2); }
  const b: number[] = [];
  for (let j = 0; j < h; j++) if ((j >> 2) % HANDS === Number(hand)) for (let i = 0; i < w; i++) { const X = X0 + i * STEP, Y = Y0 + j * STEP + 92 * 16, o = how === 'bare' ? A.look(X, Y, false) : C.dot(X, Y, false), g = Y > 2900 && Y < 4100 ? grass(X, Y, o.stand ? o.d * 16 : -1e9) : null, c = g ?? (o.c ? A.NIGHT[o.c] : [14, 22, 34]); b.push(c[0], c[1], c[2]); }
  fs.writeFileSync(`${out}.${hand}`, Buffer.from(b));
}
