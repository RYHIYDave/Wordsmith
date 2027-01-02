// THE AXE GRINDER'S MOVES, LOOKED AT:  npx tsx tools/axe_grinder_motion.ts <out.png> <move> <pictures: 0,4,8 or 0-36/4> <side,...> [times]
//   COLS=n; FLAT=1 (black shapes); CROP=x0,x1,y0,y1 on AG_ROOM; FAULTS=1: what the numbers find wrong, no picture.
import { writeFileSync } from 'node:fs';
import { paintAg } from '../src/art/axe_grinder';
import { AG_ROOM, MOVES, faults } from '../src/art/axe_grinder_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, name, which, sides0 = 'frontL', k0 = '1'] = process.argv.slice(2), m = MOVES[name];
const fs = which.split(',').flatMap((w) => { const r = /^(\d+)-(\d+)(?:\/([\d.]+))?$/.exec(w); if (!r) return [Number(w)]; const o: number[] = []; for (let f = Number(r[1]); f <= Number(r[2]); f += Number(r[3] ?? 1)) o.push(f); return o; });
if (process.env.FAULTS) { const all = new Map<string, number[]>(); for (const f of fs) for (const s of faults(m.pose(f))) { const k = s.replace(/ [\d.]+$/, ''); all.set(k, [...(all.get(k) ?? []), f, Number(s.split(' ').pop())]); } for (const [k, v] of all) console.log(k, v.map((x, i) => (i % 2 ? `(${x})` : ` ${x}`)).join('')); process.exit(0); }
const K = Number(k0), C = AG_ROOM, cells = sides0.split(',').flatMap((s) => fs.map((f) => [s, f] as const)), COLS = Number(process.env.COLS ?? Math.min(cells.length, 8)), [x0, x1, y0, y1] = (process.env.CROP ?? `60,310,60,290`).split(',').map(Number);
const cw = (x1 - x0) * K, ch = (y1 - y0) * K, W = cw * COLS, H = ch * Math.ceil(cells.length / COLS), d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([168, 164, 156, 255], i * 4);
cells.forEach(([s, f], n) => {
  const p = paintAg(m.pose(f), EIGHT_VIEW[s as keyof typeof EIGHT_VIEW], C).px;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((Math.floor(y / K) + y0) * C.w + Math.floor(x / K) + x0) * 4, a = p.d[i + 3] / 255, o = ((Math.floor(n / COLS) * ch + y) * W + (n % COLS) * cw + x) * 4;
    if (a) for (let c = 0; c < 3; c++) d[o + c] = process.env.FLAT ? 24 : p.d[i + c] * a + d[o + c] * (1 - a);
  }
});
writeFileSync(out, encodePng(W, H, d));
