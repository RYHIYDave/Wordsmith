// Her pictures with their stroke on them, as the bake lays them: npx tsx tools/first/mage_over.ts <out.png> <lists> <sides> <pictures> [enlarged]
import { paintedMage, strokeFor } from './mage_paint';
import type { Side } from './mage_paint';
import { png } from './mage_kit';
const [file, names, sides, pics, kk = '1'] = process.argv.slice(2), F = pics.split(',').map(Number), S = names.split(',').flatMap((n) => sides.split(',').map((s) => [n, s as Side] as const)), cw = 250, ch = 180, W = cw * F.length, d = new Uint8Array(W * ch * S.length * 4);
for (let i = 0; i < d.length / 4; i++) d.set([90, 88, 102, 255], i * 4);
S.forEach(([n, sd], r) => F.forEach((f, c) => { for (const s of [paintedMage(n, f, sd), strokeFor(n, f, sd)]) if (s) for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const u = x - 125 + s.ax, v = y - 130 + s.ay, i = (v * s.w + u) * 4, a = s.d[i + 3] / 255, o = ((r * ch + y) * W + c * cw + x) * 4; if (a) for (let q = 0; q < 3; q++) d[o + q] = d[o + q] * (1 - a) + s.d[i + q] * a; } }));
png({ w: W, h: ch * S.length, d }, file, Number(kk));
