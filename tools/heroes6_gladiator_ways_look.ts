// npx tsx tools/heroes6_gladiator_ways_look.ts <out.png> <scale> <flat 0|1> <per row> <way:move:frame:side[:sweep][:fire]> ...
import { Board } from './heroes6_gladiator_lib';
import { WC, wayShot } from './heroes6_gladiator_ways_lib';
import type { Way } from './heroes6_gladiator_ways_lib';
import type { GSide } from '../src/art/heroes6/gladiator';
import { HAFT } from '../src/art/heroes6/gladiator';
import { add, len, mul, sub } from '../src/art/skeleton';
const [out, k0, flat, per, ...asks] = process.argv.slice(2), k = Number(k0), N = Number(per);
const P = asks.map((a) => { const [w, m, f, s, sw, fi] = a.split(':'); return wayShot(w as Way, m, Number(f), s as GSide, { fire: fi ? Number(fi) : undefined, sweeps: sw ? (w === 'two' ? [['R', Number(sw)], ['L', Number(sw)]] : [['R', Number(sw)]]) : [] }); });
P.forEach((p, i) => { if (p.p.haftL) { const g = len(sub(p.p.s.handL, add(p.p.s.handR, mul(p.p.s.point, -HAFT)))); if (g > 0.6) console.log(asks[i], 'left hand off the haft by', g.toFixed(1)); } });
let x0 = 999, y0 = 999, x1 = 0, y1 = 0;
for (const p of P) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
const w = (x1 - x0 + 5) * k, h = (y1 - y0 + 5) * k, b = new Board(w * Math.min(N, P.length), h * Math.ceil(P.length / N));
P.forEach((p, i) => { const X = (i % N) * w, Y = Math.floor(i / N) * h; for (let x = 0; x < w; x += 6) { const t = ((Y + (WC.ay - y0 + 2) * k) * b.w + X + x) * 4; b.d[t] = 120; } b.lay(p, X, Y, k, flat === '1' ? [240, 232, 214] : undefined, [x0 - 2, y0 - 2, x1 - x0 + 5, y1 - y0 + 5]); });
b.save(out); console.log(b.w, b.h);
