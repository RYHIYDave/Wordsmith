// HIS LISTS FROM ALL EIGHT SIDES, a row a side: node --import tsx tools/golem_right_eight.ts <out.png> <zoom> <list:f,f,..> ... (black=1: flat dark shapes, nothing of the paint)
import fs from 'node:fs';
import { PALETTE, show } from '../src/art/golem_right';
import { GOLEM } from '../src/art/golem_right_poses';
import { encodePng } from './png.mjs';
const [out, z0, ...what] = process.argv.slice(2), Z = Number(z0), black = process.env.black === '1', F = what.flatMap((w) => { const [l, f] = w.split(':'); return f.split(',').map((q) => [l, Number(q)] as const); });
// (flat: himself alone, without what lies loose round him)
const at = (l: string, f: number, v: number) => { const o = GOLEM[l].draw(f, v); if (black) { const keep = o.pieces.map((p) => p.bone !== 'loose'), go = o.go; const I = o.pieces.map((_, i) => i).filter((i) => keep[i]); const P = o.pieces; o.pieces = I.map((i) => P[i]); o.go = (p, i) => go(p, I[i]); } return show(o, v); };
const R = Array.from({ length: 8 }, (_, v) => F.map(([l, f]) => at(l, f, v))), all = R.flat(), l = Math.max(...all.map((p) => -p.x)) + 2, r = Math.max(...all.map((p) => p.x + p.w)) + 2, t = Math.max(...all.map((p) => -p.y)) + 2, b = Math.max(...all.map((p) => p.y + p.h)) + 2;
// (flat shapes lie the other way: a row a moment, eight across)
const G = black ? F.map((_, i) => R.map((q) => q[i])) : R, W = (l + r) * G[0].length * Z, H = (t + b) * G.length * Z, d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([205, 184, 150, 255], i * 4);
G.forEach((q, j) => q.forEach((p, i) => { for (let y = 0; y < p.h * Z; y++) for (let x = 0; x < p.w * Z; x++) { const c = p.d[Math.floor(y / Z) * p.w + Math.floor(x / Z)]; if (!c || (black && c < 3)) continue; const [R0, G0, B0, A] = black ? [18, 18, 26, 255] : PALETTE[c], k = A / 255, n = (((j * (t + b) + t + p.y) * Z + y) * W + (i * (l + r) + l + p.x) * Z + x) * 4; d[n] = R0 * k + d[n] * (1 - k); d[n + 1] = G0 * k + d[n + 1] * (1 - k); d[n + 2] = B0 * k + d[n + 2] * (1 - k); } }));
fs.writeFileSync(out, encodePng(W, H, d)); console.log(W, H);
