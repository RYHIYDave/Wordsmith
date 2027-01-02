// THE FURTHEST PICTURES OF HER MOVES FROM ALL EIGHT SIDES: npx tsx tools/first/raven_eight.ts <out.png> <how many times larger> <move:picture> ...: a row for each, the sides front, front right, right, behind right, behind, behind left, left, front left.
import { png } from '../queen_png';
import { CANVAS, paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { Stage } from './raven_stage';
const [out, k, ...what] = process.argv.slice(2), K = Number(k), SIDES = ['toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL'], [X, Y, W, H] = (process.env.BOX ?? '52,46,226,216').split(',').map(Number);
const all = new Stage(W * SIDES.length, H * what.length);
all.floor([0, 0], 0, 0, true);
what.forEach((a, r) => SIDES.forEach((side, c) => { const [m, i] = a.split(':'), { q, around } = shotOf(m, Number(i)), f = paintRaven(q, side, around), d = f.drawn.px.d; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((y + Y) * CANVAS.w + x + X) * 4; if (d[s + 3]) all.dot(c * W + x, r * H + y, [d[s], d[s + 1], d[s + 2]], d[s + 3] / 255); } }));
png(out, all.w * K, all.h * K, all.large(K));
