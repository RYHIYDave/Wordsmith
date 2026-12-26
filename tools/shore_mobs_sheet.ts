// THE SHORE'S FOUR AS THEY MOVE, to look at:  node <bundle> <out.png> <mob> <list>[:from-to[:every]][,<list>...] [side 0..3|0..7] [columns]     rows of its frames on wet sand, at one time
import fs from 'node:fs';
import { CLIPS } from '../src/art/shore_clips';
import { O, OY, colour, pic, ready, RIM } from './shore_mob_pic';
import type { Pic } from './shore_mob_pic';
import { RIM_CLEAR } from '../src/art/shore_mobs';
import { encodePng } from './png.mjs';
const [out, mob, lists, side = '0', cols = '8'] = process.argv.slice(2);
ready();
/** Its four true sides, as baked_figure.gd numbers them; and the eight. */
export const YAW4 = [0, -Math.PI / 2, Math.PI / 2, Math.PI], YAW8 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => k * Math.PI / 4);
const all: Pic[] = [];
for (const q of lists.split(',')) { const [l, span, ev] = q.split(':'), C = CLIPS[mob][l], [a, b] = span ? span.split('-').map(Number) : [0, C.n - 1]; for (let f = a; f <= (b ?? a); f += Number(ev ?? C.hold)) for (const sd of side.split('')) all.push(pic(C.at(f, (mob === 'hulkback' ? YAW8 : YAW4)[Number(sd)], O), mob === 'eel' ? 'all' : 'him')); }
let l = 0, t = 0, r = 0, b = 0;
for (const p of all) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.c[y * p.w + x]) { l = Math.min(l, p.x0 + x); r = Math.max(r, p.x0 + x); t = Math.min(t, p.y0 + y - OY); b = Math.max(b, p.y0 + y - OY); }
const w = r - l + 9, h = b - t + 9, n = Math.min(Number(cols), all.length), W = w * n, H = h * Math.ceil(all.length / n), d = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) d.set([107, 96, 124, 255], i * 4);
all.forEach((p, i) => { const X = (i % n) * w + 4 - l, Y = Math.floor(i / n) * h + 4 - t; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = p.c[y * p.w + x]; if (!k) continue; const o = ((Y + p.y0 + y - OY) * W + X + p.x0 + x) * 4, c = colour(k), a = k === RIM ? RIM_CLEAR / 255 : 1; for (let q = 0; q < 3; q++) d[o + q] = Math.round(d[o + q] * (1 - a) + c[q] * a); } });
fs.writeFileSync(out, encodePng(W, H, d)); console.log(mob, lists, all.length, 'pictures', w, 'by', h);
