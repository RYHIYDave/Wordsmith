// THE HERD'S PEOPLE LOOKED AT: npx esbuild tools/herd_folk_look.ts --bundle --platform=node --format=esm --outfile=<x>.mjs; node <x>.mjs <out.png> <times> <kind:clip:frame:side> ...  (`/` begins a new row; `flat=1` one colour; bg=#..)
import fs from 'node:fs';
import { encodePng } from './png.mjs';
import { FOLK } from '../src/art/herd_folk';
import { slack } from '../src/art/herd_folk_herder';
const [out, times, ...what] = process.argv.slice(2), K = Number(times), opt = Object.fromEntries(what.filter((w) => w.includes('=')).map((w) => w.split('=')));
const rows: string[][] = [[]];
for (const w of what) if (w === '/') rows.push([]); else if (!w.includes('=')) rows[rows.length - 1].push(w);
const t0 = Date.now();
const cuts = rows.map((r) => r.flatMap((w) => { const [k, c, f, s] = w.split(':'); return (s === '*' ? [0, 1, 2, 3, 4, 5, 6, 7] : s.split(',').map(Number)).flatMap((side) => (f === '*' ? Array.from({ length: FOLK[k].clips[c].frames }, (_, i) => i) : f.split(',').map(Number)).map((fr) => {
  const p = FOLK[k].paint(c, fr, side, !!FOLK[k].clips[c].rim); let x0 = p.w, x1 = 0, y0 = p.h, y1 = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log('CUT', w, fr, side);
  return { p, x0, x1, y0, y1 };
})); }));
const PAD = 5, rh = cuts.map((r) => Math.max(...r.map((c) => c.p.oy - c.y0)) + Math.max(...r.map((c) => c.y1 - c.p.oy)) + PAD * 2), W = Math.max(...cuts.map((r) => r.reduce((a, c) => a + c.x1 - c.x0 + 1 + PAD, PAD))), H = rh.reduce((a, b) => a + b, 0);
const hex = (s: string): number[] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), bg = hex(opt.bg ?? '#3f6a48'), img = Buffer.alloc(W * K * H * K * 4), flat = hex('#e8dcc0');
for (let i = 0; i < img.length; i += 4) img.set([...bg, 255], i);
let y0 = 0;
cuts.forEach((r, j) => { let x = PAD; const base = y0 + PAD + Math.max(...r.map((c) => c.p.oy - c.y0)); for (const c of r) { for (let v = c.y0; v <= c.y1; v++) for (let u = c.x0; u <= c.x1; u++) { const i = (v * c.p.w + u) * 4, a = c.p.d[i + 3] / 255; if (!a || (opt.flat && a < 0.9)) continue; const q = opt.flat ? flat : [c.p.d[i], c.p.d[i + 1], c.p.d[i + 2]]; for (let m = 0; m < K; m++) for (let n = 0; n < K; n++) { const o = (((base + v - c.p.oy) * K + m) * W * K + (x + u - c.x0) * K + n) * 4; for (let g = 0; g < 3; g++) img[o + g] = Math.round(q[g] * a + img[o + g] * (1 - a)); } } x += c.x1 - c.x0 + 1 + PAD; } y0 += rh[j]; });
fs.writeFileSync(out, encodePng(W * K, H * K, img));
console.log(out, W * K, H * K, `${Date.now() - t0} ms; hands off by ${slack.worst.toFixed(1)} ${slack.where}`);
