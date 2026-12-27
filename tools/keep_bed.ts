// THE KING'S BED FOR HIS HALL BY THE SEA (src/art/keep_bed.ts), BAKED: his entrance's own pictures (tools/bake_king_entrance.ts, KING_ANEW=1) with the bed, its posts, its curtains, the
// quilt and the bird in new ones, in the hall's own light and colours, each in the place and at the moment of the old; him and the thing on him as they are. Seconds.
//   npx esbuild tools/keep_bed.ts --bundle --platform=node --format=esm --outfile=<file>.mjs && node <file>.mjs [--look=<file>.png]
// Makes godot/assets/monsters/king_entrance_hall-0.png and king_entrance_hall.json (its other sheets are king_entrance_anew's own). Then: godot --headless --path godot --import
import { readFileSync, writeFileSync } from 'node:fs';
import * as A from '../src/art/solid/world';
import { painted } from '../src/art/keep_anew';
import * as BED from '../src/art/keep_bed';
import { T, drawn, sm } from '../src/art/king_scene';
import { PLACES } from './solid_places';
import { encodePng } from './png.mjs';

type Step = Parameters<typeof A.add>[0];
type Pic = { x: number; y: number; w: number; h: number; d: Uint8Array };
declare const process: { argv: string[] };
const DIR = 'godot/assets/monsters', X = 53.5, Y = 21.4;
PLACES.keep.lay('floor19v2');
painted(true);
// (nor any lamp's: it is painted for the whole of his scene, not for one brazier)
for (const l of A.lampList()) l.where = () => false;
const TONES: number[][] = A.NIGHT;
BED.stand(X, Y);
/** What a thing looks like alone, from the bed's own place on the floor (dots). */
function paint(L: Step[], at: [number, number] = [X, Y]): Pic {
  const cx = Math.round((at[0] - at[1]) * 32), cy = Math.round((at[0] + at[1]) * 16), b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const q of L) { const [x0, y0, z0, x1, y1, z1] = q.box; b[0] = Math.min(b[0], (x0 - y1) * 32 - 1); b[1] = Math.min(b[1], (x0 + y0) * 16 - z1 * A.ZPX - 1); b[2] = Math.max(b[2], (x1 - y0) * 32 + 1); b[3] = Math.max(b[3], (x1 + y1) * 16 - z0 * A.ZPX + 1); }
  const [x0, y0, x1, y1] = b.map(Math.floor), w = x1 - x0 + 1, h = y1 - y0 + 1, c = new Uint8Array(w * h);
  let l = w, r = -1, t = h, u = -1;
  A.withThings(L, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = A.look(x0 + i, y0 + j, false); if (o.c) { c[j * w + i] = o.c; l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); u = Math.max(u, j); } } }, true);
  const W = r - l + 1, H = u - t + 1, d = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = c[(j + t) * w + i + l]; if (q) d.set([...TONES[q].slice(0, 3), 255], (j * W + i) * 4); }
  return { x: x0 + l - cx, y: y0 + t - cy, w: W, h: H, d };
}
const J = JSON.parse(readFileSync(`${DIR}/king_entrance_anew.json`, 'utf8'));
const pics: Pic[] = [], put = (p: Pic): number => pics.push(p) - 1, base = J.frames.length;
const want: [number[], number][] = [];
const all = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const on = (n: string): boolean => !all || all.includes(n);
const bird = (t: number): Pic => {
  const lift = sm(T.BIRD + 0.03, T.BIRD + 0.24, t) - 0.8 * sm(T.SPRING + 0.08, T.SPRING + 0.3, t), key = (Math.PI / 2) * (sm(T.TK1, T.TK1 + 0.09, t) + sm(T.TK2, T.TK2 + 0.09, t)) + 0.5;
  const jump = sm(T.SPRING, T.SPRING + 0.07, t) * (1 + 0.35 * Math.exp(-(t - T.SPRING) * 7) * Math.sin((t - T.SPRING) * 34)), open = 0.75 * sm(T.TK2 + 0.1, T.TK2 + 0.24, t) + 0.25 * sm(T.SPRING, T.SPRING + 0.05, t);
  return paint(BED.bird(lift, open, t < T.SPRING ? 0 : jump, key));
};
const curtains = (t: number): Pic => {
  const k = drawn(t), pull = t < T.CURTAINS ? 0 : 0.25 + 0.75 * Math.abs(Math.sin(Math.max(0, Math.min(1, (t - T.CURTAINS) / (T.OPEN - T.CURTAINS))) * Math.PI * 3)) * (1 - sm(T.OPEN - 0.1, T.OPEN + 0.2, t));
  return paint(BED.curtains(k, t > T.OPEN + 0.2 ? 0 : pull * sm(T.CURTAINS - 0.05, T.CURTAINS + 0.1, t), t));
};
if (on('bed')) J.pics.bed = [put(paint(BED.bed(true))), put(paint(BED.bed(false)))].map((i) => base + i);
if (on('posts')) J.pics.posts = [base + put(paint(BED.posts()))];
if (on('heap')) J.pics.heap = [base + put(paint(BED.heap()))];
// (a picture asked for again is the one there is)
for (const [name, f] of [['curtains', curtains], ['bird', bird]] as const) if (on(name)) { const had = new Map<number, number>(); for (const q of process.argv.includes("--few") ? J.tracks[name].filter((_: unknown, i: number) => i % 12 === 0) : J.tracks[name]) { const was = q[1]; if (!had.has(was)) had.set(was, base + put(f(q[0]))); q[1] = had.get(was); } }
void want;
// laid in rows on one sheet, the tallest first
const order = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h), WIDE = 1024, at: number[][] = [];
let x = 0, y = 0, high = 0;
for (const i of order) { const p = pics[i]; if (x + p.w > WIDE) (x = 0), (y += high), (high = 0); at[i] = [x, y]; x += p.w; high = Math.max(high, p.h); }
const tall = y + high, sheet = new Uint8Array(WIDE * tall * 4), n = J.sheets.length;
pics.forEach((p, i) => { for (let j = 0; j < p.h; j++) sheet.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((at[i][1] + j) * WIDE + at[i][0]) * 4); J.parts[base + i] = { w: p.w / 2, h: p.h / 2, ax: -p.x / 2, ay: -p.y / 2, density: 2, lights: [] }; J.frames[base + i] = [n, at[i][0], at[i][1], p.w, p.h, base + i]; });
const look = process.argv.find((a) => a.startsWith('--look='))?.slice(7);
if (look) writeFileSync(look, encodePng(WIDE, tall, sheet));
else {
  J.sheets.push('king_entrance_hall-0.png');
  writeFileSync(`${DIR}/king_entrance_hall-0.png`, encodePng(WIDE, tall, sheet));
  writeFileSync(`${DIR}/king_entrance_hall.json`, JSON.stringify(J));
}
console.log(`the king's bed: ${pics.length} pictures, ${WIDE} x ${tall}`);
