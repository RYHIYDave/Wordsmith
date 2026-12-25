// HIS HOOD, ten times, from eight sides:  npx tsx tools/flesh_fight_face.ts <out.png> <list:frame> [times]
import { writeFileSync } from 'node:fs';
import { paintFa } from '../src/art/fleshmancer_anew';
import { FF_MOVES, fightFrame } from '../src/art/fleshmancer_fight_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { mul } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const [out, w, k] = process.argv.slice(2), K = Number(k ?? 10), [l, i] = w.split(':'), C = { w: 620, h: 560, ax: 310, ay: 400 }, R = 22, D = R * 2 * K;
const d = Buffer.alloc(D * 4 * D * 2 * 4);
(['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'] as const).forEach((side, n) => {
  const { fr, o } = fightFrame(FF_MOVES[l], Number(i)), p = paintFa(fr, EIGHT_VIEW[side], { ...o, canvas: C }).px, [cx, cy] = stage(EIGHT_VIEW[side], C.ax, C.ay, C).at(mul(fr.s.head, o.k ?? 1)).map(Math.round);
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const s = ((cy - R + Math.floor(y / K)) * C.w + cx - R + Math.floor(x / K)) * 4, t = (((n >> 2) * D + y) * D * 4 + (n % 4) * D + x) * 4; for (let c = 0; c < 3; c++) d[t + c] = p.d[s + 3] ? p.d[s + c] : [40, 37, 54][c]; d[t + 3] = 255; }
});
writeFileSync(out, encodePng(D * 4, D * 2, d));
