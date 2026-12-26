// THE ROLLER LOOKED AT: chosen pictures from the eight sides, as large as asked, and as flat dark shapes; and his two fists measured.
//   npx tsx tools/tinkerer_roller_look.ts <out.png> <times> <list> <pictures, by commas> [flat]      npx tsx tools/tinkerer_roller_look.ts measure
import { writeFileSync } from 'node:fs';
import { paintShop, roller, roomStage } from '../src/art/tinkerer_machines';
import { LISTS, rollerAt } from '../src/art/tinkerer_roller_lists';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
import { pngRGBA } from './mage_up_sheet';
paintWithoutCanvas();
const EIGHT: MoreSide[] = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'], ROOM = { w: 150, h: 130, ax: 75, ay: 100 }, A = process.argv.slice(2);
type L = keyof typeof LISTS;
const turn = (p: V3, yaw: number): V3 => { const c = Math.cos((yaw * Math.PI) / 180), w = Math.sin((yaw * Math.PI) / 180); return [p[0] * c - p[1] * w, p[0] * w + p[1] * c, p[2]]; };
if (A[0] === 'measure') {
  // (from each side: the least gap between the two fists on the screen, edge to edge, and the least difference of their heights there; the lists' pictures in which he is on guard)
  const st = roomStage(ROOM), on: [L, number[]][] = [['stand', [...Array(LISTS.stand).keys()]], ['punch', [0, 28]], ['open', [7]]], R = 8.8;
  for (const sd of EIGHT) { let gap = 99, high = 99, at = '', hat = ''; for (const [l, n] of on) for (const i of n) { const q = rollerAt(l, i, 0, sd), [a, b] = [q.fistL as V3, q.fistR as V3].map((p) => st.at(turn(p, MORE_TURN[sd] - 45))), k = Math.hypot(...([0, 1] as const).map((j) => { const o = st.at([0, 0, 0]), z = st.at([0, 0, 10]); return (z[j] - o[j]) / 10; })), g = Math.hypot(a[0] - b[0], a[1] - b[1]) - 2 * R * k * 1.15, h = Math.abs(a[1] - b[1]); if (g < gap) { gap = g; at = `${l} ${i}`; } if (h < high && !(l === 'stand' && i % 28 >= 22)) { high = h; hat = `${l} ${i}`; } } console.log(sd.padEnd(8), 'least gap', gap.toFixed(1), 'dots', `(${at})`, '  least height apart on guard', high.toFixed(1), `(${hat})`); }
} else {
  const [out, times, list, which, flat] = A, k = Number(times), pics = which.split(',').map(Number), W = ROOM.w * pics.length, H = ROOM.h * EIGHT.length, big = new Uint8ClampedArray(W * k * H * k * 4);
  EIGHT.forEach((sd, r) => pics.forEach((i, c) => {
    const yaw = MORE_TURN[sd] - 45, [s] = roller(rollerAt(list as L, i, 0, sd)), back = (p: V3): V3 => turn(p, -yaw);
    for (const t of s.b.tris) { const m = t as { p: readonly [V3, V3, V3]; n: V3 }; m.p = [turn(m.p[0], yaw), turn(m.p[1], yaw), turn(m.p[2], yaw)]; m.n = turn(m.n, yaw); }
    for (const f of s.b.stuffs) if (f.paint) { const g = f.paint; f.paint = (u, v, t, p) => g(u, v, t, back(p)); }
    const px = paintShop(s, [0, 0, 0], ROOM).px;
    for (let y = 0; y < ROOM.h * k; y++) for (let x = 0; x < ROOM.w * k; x++) { const f = (Math.floor(y / k) * ROOM.w + Math.floor(x / k)) * 4, o = ((r * ROOM.h * k + y) * W * k + c * ROOM.w * k + x) * 4, a = px.d[f + 3] / 255, bg = flat ? [214, 218, 230] : [92, 100, 128]; for (let j = 0; j < 3; j++) big[o + j] = flat ? (a > 0.5 ? [24, 22, 44][j] : bg[j]) : px.d[f + j] * a + bg[j] * (1 - a); big[o + 3] = 255; }
  }));
  writeFileSync(out, pngRGBA({ w: W * k, h: H * k, d: big } as never)); console.log(out, W * k, H * k);
}
