// The Fleshmancer's heart four times enlarged: slack, full, clenched: npx tsx tools/flesh_heart_look.ts <out.png>
import { writeFileSync } from 'node:fs';
import { HEART_LIGHT, cage, heart, heartStuffs } from '../src/art/fleshmancer_heart';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { stage } from '../src/art/skin';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { WARM } from '../src/art/fleshmancer_anew';
import { encodePng } from './png.mjs';
const S = [[0, 0, 0.1], [1.55, 0, 0.6], [0, 1.25, 1]], K = 4, W = 130, H = 150, out = Buffer.alloc(W * K * S.length * H * K * 4);
S.forEach(([s, c, h], n) => {
  const b = new Solid7(); b.fire = WARM; const m = heartStuffs(b), cv = { w: W, h: H, ax: 62, ay: 134 };
  cage(b, m, [0, 0, 42], 27, s - c); heart(b, m, [0, 0, 42], 27, s, c, h);
  const p = paint7(b, stage(EIGHT_VIEW.toward, 62, 134, cv), [], W, H, null, null, undefined, HEART_LIGHT).px;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const q = (Math.floor(y / K) * W + Math.floor(x / K)) * 4, o = (y * W * K * S.length + x + n * W * K) * 4, a = p.d[q + 3]; for (let i = 0; i < 3; i++) out[o + i] = a ? p.d[q + i] : [38, 32, 62][i]; out[o + 3] = 255; }
});
writeFileSync(process.argv[2], encodePng(W * K * S.length, H * K, out));
