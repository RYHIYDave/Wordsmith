// THE PAGE OF HER POSES: every move, its key pictures bare, each cut to its own box, two dots to a dot; the last of a row from behind.   npx tsx tools/first/cleric_poses.ts <out.png>
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
import fs from 'node:fs';
import { CF_CANVAS as C } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { frame } from '../../src/art/first/cleric_frames';
const ROWS = ['stand:frontL:0 run:frontL:0 run:frontL:4 run:frontL:8 run:frontL:12 town:frontL:0 roll:frontL:3 roll:frontL:7 fall:frontL:20 fall:frontL:45', 'tap1:frontL:3 tap1:frontL:7 tap1:frontL:9 tap1:frontL:10 tap1:frontL:12 tap1:frontL:17 tap1:backL:10', 'tap2:frontL:3 tap2:frontL:7 tap2:frontL:9 tap2:frontL:10 tap2:frontL:14 tap2:side:10 tap2:backL:10',
  'tap3:frontL:6 tap3:frontL:9 tap3:frontL:10 tap3:frontL:11 tap3:frontL:12 tap3:frontL:14 tap3:frontL:17 tap3:backL:10', 'hold:frontL:2 hold:frontL:5 hold_on:frontL:8 hold_walk:frontL:4 hold_end:frontL:2 hold_end:frontL:5 hold_end:side:2 hold_end:backL:2', 'big_in:frontL:6 big_1:frontL:2 big_2:frontL:15 big_3:frontL:12 big_walk_3:frontL:21', 'big_go1:frontL:3 big_go1:frontL:6 big_go1:frontL:8 big_go1:frontL:9 big_go1:frontL:14 big_end:frontL:5 big_go1:backL:9'];
const K = 2, W = 1000, BG = [88, 86, 96], rows = ROWS.map((r) => r.split(' ').map((c) => { const [m, s, i] = c.split(':'), d = frame(m, Number(i), s as CfSide).px.d; let [a, b, e, f] = [1e9, 1e9, 0, 0]; for (let k = 0; k < C.w * C.h; k++) if (d[k * 4 + 3]) { const x = k % C.w, y = (k / C.w) | 0; a = Math.min(a, x); e = Math.max(e, x + 1); b = Math.min(b, y); f = Math.max(f, y + 1); } return { d, a, b, e, f }; }));
const tall = rows.map((r) => [Math.max(...r.map((c) => C.ay - c.b)), Math.max(...r.map((c) => c.f - C.ay))]), H = tall.reduce((v, [u, l]) => v + u + l + 8, 6), buf = Buffer.alloc(W * H * K * K * 4, 255);
for (let i = 0; i < W * H * K * K; i++) buf.set(BG, i * 4);
let y0 = 6;
rows.forEach((r, n) => { const sum = r.reduce((v, c) => v + c.e - c.a, 0), gap = Math.min(26, (W - sum) / (r.length + 1)); let x0 = gap; if (gap < 0) console.log('ROW TOO WIDE', n, sum); for (const c of r) { for (let y = c.b; y < c.f; y++) for (let x = c.a; x < c.e; x++) { const j = (y * C.w + x) * 4, al = c.d[j + 3] / 255; if (!al) continue; const X = Math.round(x0) + x - c.a, Y = y0 + tall[n][0] + y - C.ay; for (let q = 0; q < K * K; q++) { const o = ((Y * K + ((q / K) | 0)) * W * K + X * K + (q % K)) * 4; if (o >= 0 && X >= 0 && X < W) for (let e = 0; e < 3; e++) buf[o + e] = Math.round(BG[e] * (1 - al) + c.d[j + e] * al); } } x0 += c.e - c.a + gap; } y0 += tall[n][0] + tall[n][1] + 8; });
fs.writeFileSync(process.argv[2], encodePng(W * K, H * K, buf)); console.log(W * K, H * K);
