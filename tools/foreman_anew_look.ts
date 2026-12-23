// THE FOREMAN ANEW, LOOKED AT (src/art/jungle_foreman_anew.ts): npx tsx tools/foreman_anew_look.ts <out.png> <times> <pose>@<yaw>[,<pose>@<yaw>..] ... (each word a row)
import { writeFileSync } from 'node:fs';
import { FORE, FOREC, foremanAnew } from '../src/art/jungle_foreman_anew';
import { shown } from '../src/art/jungle_who';
import { encodePng } from './png.mjs';
const [out, z0, ...rows] = process.argv.slice(2), z = Number(z0);
const R = rows.map((r) => r.split(',').map((c) => { const [n, y] = c.split('@'), t = shown(foremanAnew(FORE[n]), Number(y), FOREC), { w, h, d } = t.d.px; let a = w, b = h, e = 0, f = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3]) { a = Math.min(a, i); e = Math.max(e, i); b = Math.min(b, j); f = Math.max(f, j); } if (!a || !b || e === w - 1 || f === h - 1) console.log('CUT', c); return { d, w, a, b, cw: e - a + 1, ch: f - b + 1, foot: FOREC.ay - b }; }));
const W = Math.round(Math.max(...R.map((r) => r.reduce((s, c) => s + c.cw + 10, 10))) * z), hs = R.map((r) => [Math.max(...r.map((c) => c.foot)), Math.max(...r.map((c) => c.ch - c.foot))]), H = Math.round(hs.reduce((s, [u, d]) => s + u + d + 10, 10) * z), o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) o.set([112, 82, 72, 255], i * 4);
let Y = 10; R.forEach((r, n) => { let X = 10; for (const c of r) { const y0 = Y + hs[n][0] - c.foot; for (let j = 0; j < c.ch * z; j++) for (let i = 0; i < c.cw * z; i++) { const s = ((c.b + Math.floor(j / z)) * c.w + c.a + Math.floor(i / z)) * 4; if (c.d[s + 3]) o.set([c.d[s], c.d[s + 1], c.d[s + 2], 255], ((Math.round(y0 * z) + j) * W + Math.round(X * z) + i) * 4); } X += c.cw + 10; } Y += hs[n][0] + hs[n][1] + 10; });
writeFileSync(out, encodePng(W, H, o)); console.log(W, H);
