// THE FACES OF THE HUSHED, pictures to look at, whoever paints them: node --import tsx tools/hushed_look.ts <out.png> <who:pose,...> ...
// [--sides=0,1,2,3] [--z=7] [--crop=x,y,w,h] [--bg=5a4e62] [--shade=1 as in the dark of a hall] [--head=1 the crop follows the head]
// [--hush=0 without the breath]. A pose: `rest`, or <list>/<frame>.
import fs from 'node:fs';
import { drawCity, restDraw } from '../src/art/city_small';
import { REST } from '../src/art/city_folk';
import { drawPalace, restPalace } from '../src/art/palace_small';
import { drawTwo, restTwo } from '../src/art/city_two_small';
import { TREST } from '../src/art/city_two';
import { restOf } from '../src/art/palace_folk';
import { drawList, restDraw as restSoldier } from '../src/art/palace_soldiers_all';
import { restOfSoldier } from '../src/art/palace_soldiers';
import type { Px } from '../src/engine/px';
import type { Canvas } from '../src/art/desert_kit';
import { encodePng } from './png.mjs';
const args = process.argv.slice(2);
const opt = (n: string, d: string): string => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const [out, ...rows] = args.filter((a) => !a.startsWith('--'));
const sides = opt('sides', '0,1,2,3').split(',').map(Number), z = Number(opt('z', '7'));
const [cx, cy, cw, ch] = opt('crop', opt('head', '0') === '1' ? '-17,-20,34,34' : '-34,-90,68,102').split(',').map(Number);
const bg = parseInt(opt('bg', '5a4e62'), 16), shade = opt('shade', '0') === '1', head = opt('head', '0') === '1';
/** How high the head's middle is over the foot, and how far before it, in dots: by who he is. */
const HEAD: Record<string, readonly [number, number]> = { porter: [9, -50], goodwife: [9, -50], baker: [9, -50], reaper: [8, -50], gleaner: [9, -50], patient: [7, -51], patientw: [7, -51], watchman: [6, -64], sergeant: [4, -65], groom: [4, -54], gardener: [13, -44], lady: [2, -58], footman: [2, -76], partisan: [2, -72], sworder: [2, -72], drawn: [2, -72], bare: [2, -72] };
if (opt('hush', '1') === '0') for (const r of [REST, TREST] as unknown as Record<string, { hush: number }>[]) for (const w of Object.keys(r)) r[w].hush = 0;
const draw = (w: string, p: string, s: number): { px: Px; C: Canvas } => {
  const [l, f] = p.split('/'), rest = p === 'rest', n = Number(f), h0 = opt('hush', '1') === '0';
  if (['porter', 'goodwife', 'baker', 'scribe', 'reaper', 'gleaner', 'patient', 'patientw'].includes(w)) return rest ? restDraw(w, s) : drawCity(w, l, n, s);
  if (['watchman', 'sergeant', 'dredger', 'carter', 'orderly', 'keeper', 'hound'].includes(w)) return rest ? restTwo(w, s) : drawTwo(w, l, n, s);
  if (['groom', 'gardener', 'lady', 'guest', 'armed'].includes(w)) { if (h0) restOf(w as never).hush = 0; return rest ? restPalace(w, s) : drawPalace(w, l, n, s); }
  if (h0) restOfSoldier(w as never).hush = 0;
  return rest ? restSoldier(w as never, s) : drawList(w as never, l, n, s);
};
const cells = rows.map((r) => { const [w, ps] = r.split(':'); return ps.split(',').flatMap((p) => sides.map((s) => ({ w, p, s }))); });
const W = Math.max(...cells.map((c) => c.length)) * cw * z, H = rows.length * ch * z, d = new Uint8Array(W * H * 4);
const B = [bg >> 16, (bg >> 8) & 255, bg & 255], dim = (v: number, n: number): number => (shade ? v * [0.42, 0.42, 0.56][n] : v);
for (let k = 0; k < W * H; k++) d.set([dim(B[0], 0), dim(B[1], 1), dim(B[2], 2), 255], k * 4);
cells.forEach((row, j) => row.forEach((c, i) => {
  const q = draw(c.w, c.p, c.s), [hx, hy] = head ? HEAD[c.w] ?? [4, -56] : [0, 0], left = c.s >= 2 ? -1 : 1;
  const down = head ? (c.s === 0 || c.s === 2 ? Math.abs(hx) * 0.5 : -Math.abs(hx) * 0.5) : 0;
  for (let y = 0; y < ch * z; y++) for (let x = 0; x < cw * z; x++) {
    const X = q.C.ax + cx + Math.round(hx * left) + Math.floor(x / z), Y = q.C.ay + cy + Math.round(hy + down) + Math.floor(y / z);
    if (X < 0 || Y < 0 || X >= q.px.w || Y >= q.px.h) continue;
    const k = (Y * q.px.w + X) * 4, a = q.px.d[k + 3] / 255, o = ((j * ch * z + y) * W + i * cw * z + x) * 4;
    if (a) for (let n = 0; n < 3; n++) d[o + n] = d[o + n] * (1 - a) + dim(q.px.d[k + n], n) * a;
  }
}));
fs.writeFileSync(out, encodePng(W, H, Buffer.from(d.buffer)));
