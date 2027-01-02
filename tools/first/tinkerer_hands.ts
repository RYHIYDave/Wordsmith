// HER HANDS, CLOSE: the right one and the left one under it, eight dots to one, from ahead, front right, front left and from the side the hand is on (the other side hides it); standing, then running.
//   node --import tsx tools/first/tinkerer_hands.ts <out.png> [picture of the run, of 12]
import fs from 'node:fs';
import { TF_CANVAS as C, paintTinkerer } from '../../src/art/first/tinkerer';
import type { TfSide } from '../../src/art/first/tinkerer';
import { HOLDS, holdRun, holdStand } from '../../src/art/first/tinkerer_holds';
import { lerp3 } from '../../src/art/first/tinkerer_paint';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, run = '11'] = process.argv.slice(2), K = 8, w = 42, h = 36, gap = 1, SIDES: TfSide[] = ['toward', 'front', 'frontL', 'side'], rows = [holdStand(HOLDS.B, 12)[0], holdRun(HOLDS.B, 12)[Number(run)]].flatMap((b) => [{ b, left: false }, { b, left: true }]);
const W = (w + gap) * SIDES.length - gap, H = (h + gap) * rows.length - gap, px = Buffer.alloc(W * K * H * K * 4, 255), ground = [96, 92, 104], line = [58, 54, 66];
const put = (x: number, y: number, c: readonly number[]): void => { for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const o = ((y * K + j) * W * K + x * K + i) * 4; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; } };
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) put(x, y, line);
rows.forEach(({ b, left }, r) => SIDES.forEach((view, c) => {
  const side: TfSide = left && view === 'side' ? 'sideL' : view;
  const f = paintTinkerer(b.s, side, { ...b, steam: [] }), d = f.drawn.px.d, s = b.s, [mx, my] = f.cam.at(left ? lerp3(s.elbowL, s.handL, 0.6) : lerp3(s.elbowR, s.handR, 0.7)), x0 = Math.round(mx - w / 2), y0 = Math.round(my - h / 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y0 + y) * C.w + x0 + x) * 4, a = d[i + 3] / 255; put(c * (w + gap) + x, r * (h + gap) + y, ground.map((g, u) => d[i + u] * a + g * (1 - a))); }
}));
fs.writeFileSync(out, encodePng(W * K, H * K, px));
console.log(out, W * K, H * K);
