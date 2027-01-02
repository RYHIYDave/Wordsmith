// THE BRAWLER AS A FLAT BLACK SHAPE and as a jointed figure, from the sides asked for: is he known, and what is he about to do, before a dot of him is painted?
//   npx tsx tools/first/brawler_wire.ts <out.png> [stances, by name] [sides, in degrees or by name] [times]
import fs from 'node:fs';
import { posed, jointed } from '../../src/art/first/brawler_bones';
import { POSES } from '../../src/art/first/brawler_stand';
import { Form, camera, paint, tones, sub, norm, cross, dot, mul } from '../../src/art/first/brawler_paint';
import type { V3 } from '../../src/art/first/brawler_paint';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';
export const SPIN: Record<string, number> = { front: 0, sideR: 45, back: 90, away: 135, rearL: 180, sideL: -135, frontL: -90, toward: -45 };
const [out = 'wire.png', names = 'guard', sides = 'frontL,front,toward,rearL', times = '3'] = process.argv.slice(2);
const k = Number(times), W = 130, H = 120, ns = names.split(','), sd = sides.split(',');
const cols = sd.length * 2, buf = Buffer.alloc(W * k * cols * H * k * ns.length * 4, 255);
const flesh = { tones: tones('#402838', '#7a4a48', '#b0745c', '#dca880', '#ffe0b8'), shade: (d: { nl: number }) => d.nl * 4.4 }, far = { tones: tones('#20283c', '#3a4866', '#5a7098', '#88a4c8', '#c0dcf4'), shade: (d: { nl: number }) => d.nl * 4.4 };
ns.forEach((n, r) => sd.forEach((side, c) => {
  const q = POSES[n], s = posed(q), F = new Form();
  jointed(s, q, (name, a, b, ra, rb) => {
    F.begin(name, name.endsWith('L') && name !== 'L' ? far : flesh);
    const t = norm(sub(b, a), [0, 0, 1]), x = norm(cross(t, Math.abs(t[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), y = cross(t, x);
    F.tube([sub(a, mul(t, ra * 0.8)), a, b, sub(b, mul(t, -rb * 0.8))], [ra * 0.55, ra, rb, rb * 0.55], x as V3, 10); void y; void dot;
  });
  const d = paint(F, camera(SPIN[side] ?? Number(side), W / 2, H - 26, W, H));
  for (let y = 0; y < H * k; y++) for (let x = 0; x < W * k; x++) for (const flat of [0, 1]) {
    const i = (Math.floor(y / k) * W + Math.floor(x / k)) * 4, o = ((r * H * k + y) * W * k * cols + (c * 2 + flat) * W * k + x) * 4, on = d.px.d[i + 3] > 0;
    const bg = [196, 190, 184];
    for (let e = 0; e < 3; e++) buf[o + e] = on ? (flat ? 12 : d.px.d[i + e]) : bg[e];
  }
}));
fs.writeFileSync(out, encodePng(W * k * cols, H * k * ns.length, buf));
