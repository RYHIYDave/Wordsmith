// LOOKING AT THE ASSASSIN DRAWN LARGE while he is being drawn: poses across, sides down (or the other way), on a floor, large.
//   npx tsx tools/first/assassin_look.ts out=<png> poses=cat,coil sides=frontL,away k=4 floor=dark|pale|red|grey|clear [flat=1] [parts=1] [crop=x0,y0,x1,y1] [across=sides]
import fs from 'node:fs';
import { AF_BODY, AF_CANVAS, STANDS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { cloakThrough, paintAssassin, settled } from '../../src/art/first/assassin';
import type { Hang } from '../../src/art/first/assassin_cloth';
import { STAND, WAYS } from '../../src/art/first/assassin_ways';
import { solve } from '../../src/art/skeleton';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

const arg: Record<string, string> = Object.fromEntries(process.argv.slice(2).map((a) => a.split('=') as [string, string]));
const FLOOR: Record<string, [number, number, number] | null> = { clear: null, dark: [38, 34, 52], pale: [150, 144, 140], red: [104, 40, 44], grey: [88, 86, 96] };
const k = Number(arg.k ?? 4), b = FLOOR[arg.floor ?? 'grey'], poses = (arg.poses ?? 'cat').split(','), sides = (arg.sides ?? 'frontL').split(',') as AfSide[], { w: W, h: H } = AF_CANVAS;
const t0 = Date.now();
// (a move: `poses=run:0,run:4`: its pictures by their numbers)
const cloaks = new Map<string, Hang[]>();
if (arg.breeze) { const v = arg.breeze.split(',').map(Number); STAND.air = (t) => { const g = 1 + 0.3 * Math.sin((t / 2.4) * Math.PI * 2); return [v[0] * g, v[1], v[2] * g]; }; }
const cells = poses.map((p) => { const [name, n] = p.split(':'), m = WAYS.find((w) => w.name === name); if (!m) return still(p); if (!cloaks.has(name)) cloaks.set(name, cloakThrough(m)); const i = Number(n ?? 0), q = m.pose(i / m.fps), s = solve(AF_BODY, q); return sides.map((side) => paintAssassin(q, s, side, { cloak: (cloaks.get(name) as Hang[])[i], ...(m.town ? { empty: [true, true] as const, town: true } : {}) }).drawn); });
function still(p: string) { const q = STANDS[p], s = solve(AF_BODY, q), cloak = settled(s, (arg.wind ?? '-38,0,0').split(',').map(Number) as unknown as [number, number, number]); return sides.map((side) => paintAssassin(q, s, side, { cloak }).drawn); }
if (arg.parts) for (const d of cells.flat()) {
  const n = new Map<number, number>();
  for (let i = 0; i < W * H; i++) { const a = d.part[i]; if (a < 0) continue; n.set(a, (n.get(a) ?? 0) + 1); const h = (a * 137.5) % 360, f = (q: number): number => { const c = (q + h / 30) % 12; return Math.round(255 * (0.55 - 0.4 * Math.max(-1, Math.min(c - 3, 9 - c, 1)))); }; d.px.d.set([f(0), f(8), f(4), 255], i * 4); }
  console.log([...n].sort((a, c) => c[1] - a[1]).map(([a, c]) => `${d.names[a]} ${c}`).join(', '));
}
if (arg.flat) for (const d of cells.flat()) for (let i = 0; i < W * H; i++) if (d.px.d[i * 4 + 3]) d.px.d.set(d.part[i] < 0 ? [0, 0, 0, 0] : [0, 0, 0, 255], i * 4);
let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
for (const d of cells.flat()) for (let i = 0; i < W * H; i++) if (d.px.d[i * 4 + 3]) { const x = i % W, y = Math.floor(i / W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
if (arg.crop) [x0, y0, x1, y1] = arg.crop.split(',').map(Number).map((v, i) => v + (i % 2 ? AF_CANVAS.ay : AF_CANVAS.ax));
const grid = arg.across === 'sides' ? cells : sides.map((_, c) => cells.map((r) => r[c])), w = x1 - x0, h = y1 - y0, C = grid[0].length, R = grid.length, OW = w * k * C, OH = h * k * R, buf = Buffer.alloc(OW * OH * 4);
grid.forEach((row, r) => row.forEach((d, c) => {
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) {
    const i = ((y0 + Math.floor(y / k)) * W + x0 + Math.floor(x / k)) * 4, a = d.px.d[i + 3] / 255, o = ((r * h * k + y) * OW + c * w * k + x) * 4;
    for (let n = 0; n < 3; n++) buf[o + n] = b ? Math.round(d.px.d[i + n] * a + b[n] * (1 - a)) : d.px.d[i + n];
    buf[o + 3] = b ? 255 : d.px.d[i + 3];
  }
}));
fs.writeFileSync(arg.out ?? 'look.png', encodePng(OW, OH, buf));
console.log(`${OW} x ${OH}, ${Date.now() - t0} ms, box ${w} x ${h}`);
