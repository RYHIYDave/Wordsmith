// THE CROWD'S THREE WEAPONS, looked at by themselves, many times enlarged.   npx tsx tools/first/gladiator_arena_look.ts <out.png> <times> [side] [trident chain net fold ...]
import { things } from '../../src/art/first/gladiator_arena';
import type { Thing } from '../../src/art/first/gladiator_arena';
import { groupOf } from '../../src/art/first/gladiator';
import { GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { Form, camera, norm, paint } from '../../src/art/first/gladiator_paint';
import type { V3 } from '../../src/art/skeleton';
import { Board } from '../heroes6_gladiator_lib';
const [out, kk, side = 'frontL', ...which] = process.argv.slice(2), K = Number(kk), W = 300, H = 200;
export const ALONE: Record<string, () => Thing[]> = {
  trident: () => [{ what: 'trident', at: [0, 0, 40], way: norm([0.5, -0.85, 0.12]), flat: norm([0.3, 0.2, 0.9]) }],
  chain: () => [{ what: 'chain', line: Array.from({ length: 60 }, (_, i): V3 => { const u = i / 59; return [u * 34 - 17 + 6 * Math.sin(u * 9), -(u * 74 - 37), 40 + 10 * Math.sin(u * 7)]; }) }],
  net: () => [{ what: 'net', cords: 14, of: (r, a): V3 => [Math.cos(a) * r * 62, Math.sin(a) * r * 62, 34 - 16 * r * r + 2.5 * Math.sin(a * 5) * r * r] }],
};
const pics = (which.length ? which : Object.keys(ALONE)).map((n) => { const f = new Form(), cam = camera(GF_SIDES[side as GfSide], W / 2, H / 2 + 30, W, H); things(f, ALONE[n](), cam.eye); return paint(f, cam, { rim: '#123f58', group: groupOf }).px; });
const box = pics.map((p) => { let a = 1e9, b = 0, c = 1e9, d = 0; for (let i = 0; i < W * H; i++) if (p.d[i * 4 + 3]) { a = Math.min(a, i % W); b = Math.max(b, i % W); c = Math.min(c, Math.floor(i / W)); d = Math.max(d, Math.floor(i / W)); } return [a - 1, c - 1, b - a + 3, d - c + 3] as const; });
const b = new Board(Math.max(...box.map((q) => q[2])) * K, box.reduce((y, q) => y + q[3], 0) * K, [62, 60, 72]); let y = 0;
pics.forEach((p, i) => { b.lay(p as never, 0, y, K, undefined, box[i] as never); y += box[i][3] * K; });
b.save(out); console.log(b.w, b.h, box.map((q) => q.join(',')).join(' | '));
