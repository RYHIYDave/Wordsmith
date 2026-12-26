// THE LAST OF THE FLESHMANCER, HIS GREAT HAND (src/art/fleshmancer_last_hand.ts; godot/scripts/flesh_last_hand.gd), painted and laid on a sheet of its own, which is held only when he dies:
//   npx tsx tools/flesh_last_hand.ts                 -> godot/assets/fx/lasthand.png (one byte a dot), lasthand_ink.png, lasthand.json {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its place to its
//     corner x, y]...], times: {name: when each picture of it is, seconds}, slides: how long its flesh takes}, all of it seen from in front, as his arm lets it go; and one of its knuckles rolling
//   npx tsx tools/flesh_last_hand.ts look <out.png>     a picture of them all, to look at
import { writeFileSync } from 'node:fs';
import type { Solid7 } from '../src/art/anew_solid';
import type { Px } from '../src/engine/px';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { BIG } from '../src/art/fleshmancer_fight_moves';
import { paintProp } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { asFlesh } from '../src/art/fleshmancer_hand';
import { SLIDES, drops, gives, heap, knuckle, lastHand, slides, stands } from '../src/art/fleshmancer_last_hand';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { shade } from './flesh_shade';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const C = { w: 560, h: 460, ax: 280, ay: 300 };
type Pic = { px: Px; ax: number; ay: number };
/** One picture: its shade with it, no dark line round it (art/anew_solid.ts `parted`). */
const pic = (side: 'toward' | 'side', make: (b: Solid7, m: PropStuffs) => void): Pic => {
  let b0: Solid7 | null = null; const p = paintProp(C, EIGHT_VIEW[side], (b, m) => { b0 = b; b.parted = true; asFlesh(b); make(b, m); }, true, BIG).px, sh = shade(b0!, stage(EIGHT_VIEW[side], C.ax, C.ay, C).at as never, C, BIG);
  for (let k = 0; k < C.w * C.h; k++) if (!p.d[k * 4 + 3] && sh[k * 4 + 3]) p.d.set([18, 10, 40, 120], k * 4);
  return { px: p, ax: C.ax, ay: C.ay };
};
/** When each picture of a film is, seconds: it comes down; stands, the fire in its stitches; its fingers give way, the stitches black; its flesh slides; its bones, bare; and they fall. */
export const TIMES = { drop: [0, 0.05, 0.1, 0.16], stand: [0, 0.4, 0.8, 1.2], gives: [0, 0.05, 0.1, 0.145, 0.19, 0.24, 0.3], slide: [0.02, 0.06, 0.1, 0.14, 0.18, 0.225, 0.275, 0.33, 0.4], bare: [0], fall: [0.04, 0.085, 0.13, 0.175, 0.22, 0.27, 0.33, 0.42] };
export const GIVES = 0.34;
const SEEN: V3 = [1, 0, 0], G = gives(1), HEAP = heap(G, TIMES.fall), films: Record<string, Pic[]> = {};
films.drop = TIMES.drop.map((t, i) => pic('toward', (b, m) => lastHand(b, m, drops(t / 0.18), i ? 0.1 + 0.4 * i : -1, i)));
films.stand = TIMES.stand.map((_, i) => pic('toward', (b, m) => lastHand(b, m, stands(i), 1.3, i)));
films.gives = TIMES.gives.map((t) => pic('toward', (b, m) => lastHand(b, m, gives(t / TIMES.gives[TIMES.gives.length - 1]))));
films.slide = TIMES.slide.map((t) => pic('toward', (b, m) => slides(b, m, G, t, SEEN)));
films.bare = [pic('toward', (b, m) => slides(b, m, G, SLIDES + 0.04, SEEN))];
films.fall = TIMES.fall.map((t, i) => pic('toward', (b, m) => slides(b, m, G, SLIDES + 0.2, SEEN, HEAP[i], 1 - 0.7 * Math.min(1, t / 0.42))));
films.knuckle = Array.from({ length: 8 }, (_, k) => pic('side', (b, m) => knuckle(b, m, (-k / 8) * Math.PI * 2)));
if (process.argv[2] === 'look') {
  const W = 190, H = 170, cols = 9, L = ['drop', 'stand', 'gives', 'slide', 'bare', 'fall'].flatMap((n) => films[n]), rows = Math.ceil(L.length / cols), d = Buffer.alloc(W * cols * H * rows * 4); for (let i = 0; i < W * cols * H * rows; i++) d.set([84, 64, 128, 255], i * 4);
  L.forEach((p, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = p.ax - W / 2 + x, Y = p.ay - H + 50 + y, s = (Y * p.px.w + X) * 4; if (X >= 0 && Y >= 0 && X < p.px.w && Y < p.px.h && p.px.d[s + 3]) { const a = p.px.d[s + 3] / 255, e = ((Math.floor(i / cols) * H + y) * W * cols + (i % cols) * W + x) * 4; for (let c = 0; c < 3; c++) d[e + c] = d[e + c] * (1 - a) + p.px.d[s + c] * a; } } });
  writeFileSync(process.argv[3], encodePng(W * cols, H * rows, d)); process.exit(0);
}

const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const order = all.map((_, i) => i).sort((a, b) => all[b].h - all[a].h), W = 1024, pics: number[][] = []; let x = 0, y = 0, row = 0;
for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
const H = y + row, sheet = new Uint8Array(W * H), D = 'godot/assets/fx/lasthand';
for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } }
writeFileSync(`${D}.png`, encodeGrey(W, H, sheet));
const ink = new Uint8Array(1024); INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
writeFileSync(`${D}_ink.png`, encodePng(256, 1, Buffer.from(ink)));
writeFileSync(`${D}.json`, JSON.stringify({ films: out, pics, times: TIMES, gives: GIVES, slides: SLIDES }));
console.log(`${all.length} pictures, ${cols.length} colours, ${W} by ${H}: ${((W * H) / 1e6).toFixed(2)} MB held`);
if (H > 4096) throw new Error('too high');
