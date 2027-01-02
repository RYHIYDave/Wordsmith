// THE FURTHEST PICTURES OF HER MOVES FROM ALL EIGHT SIDES: npx tsx tools/first/raven_eight.ts <out.png> <how many times larger> <move:picture> ...: a row for each, the sides front, front right, right, behind right, behind, behind left, left, front left. ROWS=2: in two rows of four; OVER=1: with what her scythe leaves in the air; ARROW=1: on the floor before her a thin arrow the way she faces (her hips).
import { png } from '../queen_png';
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { strokeOf } from '../../src/art/first/raven_stroke';
import { VIEW } from '../../src/art/first/raven';
import { viewOf } from '../../src/art/skin';
import { dot } from '../../src/art/heroes6/queen_solid';
import type { V3 } from '../../src/art/heroes6/queen_solid';
import { Stage, seen, turned } from './raven_stage';
import { boneAt } from '../../src/art/first/raven_moves';
const [out, k, ...what] = process.argv.slice(2), K = Number(k), SIDES = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'], [X, Y, W, H] = (process.env.BOX ?? '52,46,226,216').split(',').map(Number);
const fold = Number(process.env.ROWS ?? 1), across = SIDES.length / fold, all = new Stage(W * across, H * what.length * fold);
all.floor([0, 0], 0, 0, true);
what.forEach((a, r) => SIDES.forEach((side, n) => {
  const [m, i] = a.split(':'), { q, around } = shotOf(m, Number(i)), f = paintRaven(q, side, around), air = process.env.OVER ? strokeOf(m, Number(i), side, () => ({ z: f.drawn.z, d: f.drawn.px.d, near: (p: V3) => dot(viewOf(VIEW[side]).rows[2], p) })) : null, d = f.drawn.px.d, x0 = (n % across) * W, y0 = (r * fold + Math.floor(n / across)) * H;
  const mid = around.hang.gown.reduce((o, l) => [o[0] + l[l.length - 1][0] / around.hang.gown.length, o[1] + l[l.length - 1][1] / around.hang.gown.length], [0, 0]), on = (u: number, v: number): readonly [number, number] => { const h = boneAt(m, Number(i)).hips[0], k = Math.hypot(h[0], h[1]), [x, y] = seen(turned([mid[0] + (h[0] * u - h[1] * v) / k, mid[1] + (h[1] * u + h[0] * v) / k], side)); return [x0 + CANVAS.ax - X + x, y0 + CANVAS.ay - Y + y]; };
  if (process.env.ARROW) { const line = (p: readonly [number, number], t: readonly [number, number]): void => { const l = Math.ceil(Math.max(Math.abs(t[0] - p[0]), Math.abs(t[1] - p[1]))); for (let k = 0; k <= l; k++) all.dot(p[0] + ((t[0] - p[0]) * k) / l, p[1] + ((t[1] - p[1]) * k) / l, [250, 214, 120]); }; line(on(0, 0), on(104, 0)); line(on(104, 0), on(92, 9)); line(on(104, 0), on(92, -9)); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((y + Y) * CANVAS.w + x + X) * 4; if (d[s + 3]) all.dot(x0 + x, y0 + y, [d[s], d[s + 1], d[s + 2]], d[s + 3] / 255); if (air?.[s + 3]) all.dot(x0 + x, y0 + y, [air[s], air[s + 1], air[s + 2]], 1); }
}));
png(out, all.w * K, all.h * K, all.large(K));
