// THE FLESHMANCER'S ENTRANCE, ITS MOMENTS LOOKED AT (src/art/fleshmancer_sewing.ts), side by side in one picture:
//   npx tsx tools/fleshmancer_sewing_look.ts <file.png> <side|sideL> <across> <times as big> <moment> ...      (a moment: i0.5 of his waiting, s2.4 of the scene, end)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as S from '../src/art/fleshmancer_sewing';
import { encodePng } from './png.mjs';
declare const process: { argv: string[] };
const [file, v, across, big, ...ts] = process.argv.slice(2);
const view = v as S.SewView;
const K = Number(big);
const N = Number(across);
const [X0, Y0, W, H] = view === 'side' ? [36, 42, 236, 168] : [68, 42, 236, 168];
const out = new Px(W * K * N, H * K * Math.ceil(ts.length / N));
const ax = view === 'side' ? S.SEW_CANVAS.ax : S.SEW_CANVAS.w - S.SEW_CANVAS.ax;
ts.forEach((m, n) => {
  const layers: { px: Px; dx: number; dy: number }[] = [];
  if (m === 'end') {
    const p = S.paintStood(view);
    layers.push({ px: p.px, dx: ax + (view === 'side' ? 50 : -50) - p.ax, dy: S.SEW_CANVAS.ay - 18 - p.ay });
  } else {
    const move = m[0] === 'i' ? 'idle' : 'scene';
    const t = Number(m.slice(1));
    const d = S.paintDead(move, t, view);
    if (d) layers.push({ px: d.px, dx: 0, dy: 0 });
    layers.push({ px: S.paintHim(move, t, view).px, dx: 0, dy: 0 });
  }
  const ox = (n % N) * W * K;
  const oy = Math.floor(n / N) * H * K;
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) {
    let c = [38, 32, 46];
    for (const l of layers) {
      const lx = Math.floor(x / K) + X0 - l.dx;
      const ly = Math.floor(y / K) + Y0 - l.dy;
      if (lx < 0 || ly < 0 || lx >= l.px.w || ly >= l.px.h) continue;
      const i = (ly * l.px.w + lx) * 4;
      const a = l.px.d[i + 3] / 255;
      c = c.map((q, j) => q * (1 - a) + l.px.d[i + j] * a);
    }
    if (x === 0 || y === 0) c = [90, 80, 100];
    out.d.set([...c, 255], ((oy + y) * out.w + ox + x) * 4);
  }
});
writeFileSync(file, Buffer.from(encodePng(out.w, out.h, out.d)));
