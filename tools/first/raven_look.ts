// LOOKING AT HER: npx tsx tools/first/raven_look.ts <folder> <pose or move:picture>,... [sides] [--k=3] [--set=ere:30]: one sheet, `look.png`, a row for each pose, the sides across.
import { mkdirSync } from 'node:fs';
import { png } from '../queen_png';
import { CANVAS, SIDES, paintRaven } from '../../src/art/first/raven';
import { REST } from '../../src/art/first/raven_bones';
import type { Pose } from '../../src/art/first/raven_bones';
import { rgba } from '../../src/engine/px';

const [dir, what = 'rest', sides = 'frontL,sideL,backL,back'] = process.argv.slice(2).filter((a) => !a.startsWith('--')), opt = (n: string, d: string): string => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const k = Number(opt('k', '3')), [x0, y0, x1, y1] = opt('box', '60,45,300,262').split(',').map(Number), black = process.argv.includes('--black');
mkdirSync(dir, { recursive: true });
const moves = (await import('../../src/art/first/raven_moves').catch((e) => { if (!`${e}`.includes('Cannot find')) throw e; return null; })) as null | { shotOf: (m: string, i: number) => { q: Pose; around: object } };
const all = sides === 'all' ? SIDES : sides.split(','), rows = what.split(','), W = (x1 - x0) * k, H = (y1 - y0) * k, D = new Uint8Array(W * all.length * H * rows.length * 4), bg = rgba(opt('bg', '#5c5a64'));
for (let i = 0; i < D.length; i += 4) { D[i] = bg[0]; D[i + 1] = bg[1]; D[i + 2] = bg[2]; D[i + 3] = 255; }
const t0 = Date.now();
rows.forEach((r, j) => all.forEach((side, i) => {
  const [m, n] = r.split(':'), { q, around } = n === undefined || !moves ? { q: REST, around: {} } : moves.shotOf(m, Number(n)), f = paintRaven({ ...q, ...Object.fromEntries(opt('set', '').split(',').filter(Boolean).map((s) => { const [a, b] = s.split(':'); return [a, Number(b)]; })) }, side as string, around), d = f.drawn.px.d;
  if (i === 0 && f.s.miss > 0.3) console.log(`${r}: a hand is ${f.s.miss.toFixed(1)} from where it ought to be`);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((y0 + Math.floor(y / k)) * CANVAS.w + x0 + Math.floor(x / k)) * 4, o = ((j * H + y) * W * all.length + i * W + x) * 4; if (d[s + 3] > 0) { const a = d[s + 3] / 255; for (let c = 0; c < 3; c++) D[o + c] = black ? 12 : D[o + c] * (1 - a) + d[s + c] * a; } }
}));
png(`${dir}/look.png`, W * all.length, H * rows.length, D);
console.log(`${W * all.length} x ${H * rows.length}, ${Date.now() - t0} ms`);
