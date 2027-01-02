// HER CHAIN, BARE: one cell of a film, close to, on a calm floor that goes by under her, nothing over her.   npx tsx tools/first/cleric_chain_film.ts <out.rgb> <side> <was|now> <slow> <move:from-to> ...    (cleric_chain_film.sh lays four together)
import fs from 'node:fs';
import { CF_CANVAS as C, sideCam } from '../../src/art/first/cleric';
import type { CfSide } from '../../src/art/first/cleric';
import { MOVES, STEPS } from '../../src/art/first/cleric_blows';
import { frame } from '../../src/art/first/cleric_frames';
import { CF_STANDING } from '../../src/art/first/cleric_stand';
const [out, side, which, slow, ...rows] = process.argv.slice(2), K = 1, W = 200, H = 160, DX = 100, DY = 60, cam = sideCam(side as CfSide), fd = fs.openSync(out, 'w'), T = 39.19;
// (a point of the floor for a dot of the picture)
const O = cam.at([0, 0, 0]), X = cam.at([1, 0, 0]), Y = cam.at([0, 1, 0]), a = X[0] - O[0], b = Y[0] - O[0], c = X[1] - O[1], d = Y[1] - O[1], det = a * d - b * c;
let went = 0;
for (const r of rows) {
  const [n, span] = r.split(':'), [f0, f1] = span.split('-').map(Number), m = MOVES[n], w = CF_STANDING[n];
  for (let f = f0; f <= f1; f++) {
    const many = w ? w.frames : m.frames, i = w?.loop || m?.loop !== undefined ? f % many : f, on = went + (w?.stride ? (w.stride * f) / many : (m?.gone?.(i) ?? 0)), d0 = frame(n, i, side as CfSide, { keyed: which === 'was' }).px.d, buf = Buffer.alloc(W * H * 3 * K * K);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = x - DX, py = y - (H - DY), j = ((py + C.ay) * C.w + px + C.ax) * 4, al = d0[j + 3] / 255, u = (px * d - b * py) / det + on, v = (a * py - c * px) / det, near = Math.min(Math.abs(u - Math.round(u / T) * T), Math.abs(v - Math.round(v / T) * T)), g = near < 0.9 ? 8 : (Math.round(u / T - 0.5) + Math.round(v / T - 0.5)) & 1 ? 3 : 0, q = [74 + g, 72 + g, 84 + g].map((e, z) => Math.round(e * (1 - al) + d0[j + z] * al));
      for (let yy = 0; yy < K; yy++) for (let xx = 0; xx < K; xx++) { const o = ((y * K + yy) * W * K + x * K + xx) * 3; buf[o] = q[0]; buf[o + 1] = q[1]; buf[o + 2] = q[2]; }
    }
    for (let k = 0; k < Number(slow); k++) fs.writeSync(fd, buf);
  }
  went += w?.stride ? (w.stride * (f1 + 1 - f0)) / w.frames : m?.gone ? m.gone(f1) : 0;
}
void STEPS; fs.closeSync(fd);
