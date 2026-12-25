// A look at his end: npx tsx tools/flesh_end_look.ts <out.png> <side> t,t,t
import { writeFileSync } from 'node:fs';
import { endFrame } from '../src/art/fleshmancer_end';
import { paintFa } from '../src/art/fleshmancer_anew';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, side, ts] = process.argv.slice(2), T = ts.split(',').map(Number), W = 170, H = 170, K = 3, C = 6, R = Math.ceil(T.length / C), o = Buffer.alloc(W * K * C * H * K * R * 4, 255);
T.forEach((t, n) => { const { fr, o: q } = endFrame(Math.round(t * 15)), p = paintFa(fr, EIGHT_VIEW[side as 'front'], { ...q, canvas: { w: 640, h: 600, ax: 320, ay: 420 } }).px;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const s = ((y / K | 0) + 290) * 640 + (x / K | 0) + 235, d = (((n / C | 0) * H * K + y) * W * K * C + (n % C) * W * K + x) * 4, a = p.d[s * 4 + 3]; for (let i = 0; i < 3; i++) o[d + i] = a ? p.d[s * 4 + i] : [50, 42, 80][i]; } });
writeFileSync(out, encodePng(W * K * C, H * K * R, o));
