// HIS END, looked at (src/art/chief_anew_moves.ts END): npx tsx tools/chief_anew_end_look.ts <out.png> <views, by comma> <seconds, by comma>
import { writeFileSync } from 'node:fs';
import { shotOf } from '../src/art/chief_anew_things';
import { CA_MOVES, frameOf } from '../src/art/chief_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [, , out, vs, ts] = process.argv, V = vs.split(','), T = ts.split(',').map(Number), CW = 440, CH = 400, X = 140, Y = 270, W = CW * T.length, H = CH * V.length, all = new Uint8ClampedArray(W * H * 4);
for (let i = 0; i < W * H; i++) all.set([96, 98, 58, 255], i * 4);
V.forEach((v, r) => T.forEach((t, c) => {
  const s = shotOf(frameOf(CA_MOVES[process.argv[5] ?? "end"], Math.round(t * 30)), EIGHT_VIEW[v as keyof typeof EIGHT_VIEW]);
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const q = ((y + Y) * s.px.w + x + X) * 4; if (s.px.d[q + 3]) all.set(s.px.d.subarray(q, q + 4), ((r * CH + y) * W + c * CW + x) * 4); }
}));
writeFileSync(out, encodePng(W, H, all));
