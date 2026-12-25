// npx tsx tools/heroes6_gladiator_look.ts <out.png> <move> <frames: a,b,c or a-b/step> <sides: front,back,... or all> [scale 3] [flat] [arms]
import * as M from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import type { Arms, GSide } from '../src/art/heroes6/gladiator';
import { Board, C, shot } from './heroes6_gladiator_lib';
const [out, name, fr, sd, k0, flat, arms] = process.argv.slice(2);
const all = M as unknown as { MOVES?: Record<string, GMove>; still: typeof M.still };
const m = name === 'rest' ? M.still() : (all.MOVES as Record<string, GMove>)[name];
const fs = fr.includes('-') ? (() => { const [r, st] = fr.split('/'), [a, b] = r.split('-').map(Number), l: number[] = []; for (let f = a; f <= b; f += Number(st ?? 1)) l.push(f); return l; })() : fr.split(',').map(Number);
const sides = (sd === 'all' ? ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] : sd.split(',')) as GSide[];
const k = Number(k0 ?? 3), rows = sides.length > 1 && fs.length > 1 ? sides.flatMap((s) => { const o = []; for (let i = 0; i < fs.length; i += 10) o.push(fs.slice(i, i + 10).map((f) => [f, s] as const)); return o; }) : (() => { const l = fs.flatMap((f) => sides.map((s) => [f, s] as const)), n = 8, r = []; for (let i = 0; i < l.length; i += n) r.push(l.slice(i, i + n)); return r; })();
const pics = rows.map((r) => r.map(([f, s]) => shot(m, f, s, { arms: (arms as Arms) || 'shield' })));
let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
for (const p of pics.flat()) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const w = (x1 - x0 + 5) * k, h = (y1 - y0 + 5) * k, b = new Board(w * Math.max(...pics.map((r) => r.length)), h * pics.length);
pics.forEach((r, j) => r.forEach((p, i) => { for (let x = 0; x < w; x += 6) { const Y = j * h + (C.ay - y0 + 2) * k, t = (Y * b.w + i * w + x) * 4; b.d[t] = 110; } b.lay(p, i * w, j * h, k, flat === 'flat' ? [240, 232, 214] : undefined, [x0 - 2, y0 - 2, x1 - x0 + 5, y1 - y0 + 5]); }));
b.save(out);
console.log(b.w, b.h, 'tall', y1 - y0 + 1);
