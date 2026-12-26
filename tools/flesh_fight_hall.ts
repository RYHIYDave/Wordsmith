// THE FLESHMANCER'S WORKSHOP, BAKED (src/art/flesh_workshop.ts) for godot/scripts/flesh_workshop.gd:
//   npx tsx tools/flesh_fight_hall.ts            -> godot/assets/fx/fleshhall.png (one byte a dot), fleshhall_ink.png, fleshhall.json
//   npx tsx tools/flesh_fight_hall.ts look=<out.png> [only=name,name] [k=2]   a sheet to look at, nothing written to the game
//   ... flesh=1   his giants in the one skin of his great arm: godot/assets/fx/onehall.*, those pictures only (godot/scripts/flesh_onearm.gd, off)
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintProp, sewn } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { fleshOf } from '../src/art/fleshmancer_flesh';
import { candles, folded, giant, needles, rail, skinFrame, spool, table, wares } from '../src/art/flesh_workshop';
import type { Solid7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const flesh = arg('flesh') === '1', only = arg('only')?.split(',') ?? (flesh ? ['whole', 'armless', 'legless', 'open', 'begun'] : undefined), C = { w: 420, h: 340, ax: 210, ay: 230 };
type Pic = { px: Px; ax: number; ay: number };
const films: Record<string, Pic[]> = {};
// (R: from the wall on the left of the screen, facing right and down; L: from the wall on the right, facing left and down)
const VIEWS = { R: 'front', L: 'frontL' } as const;
const both = (name: string, n: number, make: (b: Solid7, m: PropStuffs, i: number) => void, seams = false): void => {
  if (only && !only.includes(name)) return;
  for (const v of ['R', 'L'] as const) {
    films[name + v] = Array.from({ length: n }, (_, i) => ({ px: paintProp(C, EIGHT_VIEW[VIEWS[v]], (b, m) => make(b, m, i), false).px, ax: C.ax, ay: C.ay }));
    if (!seams) continue;
    // (its threads alone, as they are seen: painted twice, once with a thread no other stuff has the colour of)
    films[`${name}${v}s`] = Array.from({ length: n }, (_, i) => {
      const p = paintProp(C, EIGHT_VIEW[VIEWS[v]], (b, m) => { make(b, m, i); const s = b.stuffs[flesh ? fleshOf(b).thread : sewn(b).thread]; s.ramp = s.ramp.map(() => [1, 254, 3] as never); }, false).px, d = new Uint8ClampedArray(p.d.length);
      for (let k = 0; k < p.d.length; k += 4) if (p.d[k + 3] && p.d[k] === 1 && p.d[k + 1] === 254) d.set([232, 122, 66, 255], k);
      // (and a dull red round each)
      for (let k = 0; k < p.d.length; k += 4) if (!d[k + 3] && [4, -4, 4 * p.w, -4 * p.w].some((o) => d[k + o + 3] === 255)) d.set([196, 58, 44, 96], k);
      return { px: { w: p.w, h: p.h, d } as unknown as Px, ax: C.ax, ay: C.ay };
    });
  }
};
// (one of them lifts its hand and lets it fall: slowly up, held, down at once; ten a second)
const LIFT = [0, 0.05, 0.15, 0.3, 0.48, 0.66, 0.82, 0.94, 1, 1, 0.98, 1, 0.7, 0.2, -0.04, 0];
both('whole', LIFT.length, (b, m, i) => giant(b, m, wares(b), 'whole', LIFT[i], 1, flesh), true);
for (const [k, n] of [['armless', 2], ['legless', 3], ['open', 4], ['begun', 5]] as const) both(k, 1, (b, m) => giant(b, m, wares(b), k, 0, n, flesh), true);
both('frame', 1, (b) => skinFrame(b, wares(b)));
both('spool', 1, (b) => spool(b, wares(b), 66, 22));
both('spoollie', 1, (b) => spool(b, wares(b), 34, 13, true, 2));
both('needles', 1, (b) => needles(b, wares(b)));
both('rail', 1, (b, m) => rail(b, m, wares(b)));
both('table', 4, (b, m, i) => table(b, m, wares(b), i / 4));
both('candles', 4, (b, _m, i) => candles(b, wares(b), [0, 0, 0], 6, 5, i / 4));
both('folded', 1, (b) => folded(b, wares(b), 2));
if (arg('look')) {
  const K = Number(arg('k') ?? 2), L = Object.entries(films).filter(([n]) => !n.endsWith('s')).map(([, f]) => f[0]), cols = 4, cw = 210, ch = 190, W = cols * cw * K, H = Math.ceil(L.length / cols) * ch * K, d = Buffer.alloc(W * H * 4, 255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = Math.floor(y / K / ch) * cols + Math.floor(x / K / cw), o = (y * W + x) * 4, p = L[n]?.px, X = Math.floor(x / K) % cw + C.ax - cw / 2, Y = Math.floor(y / K) % ch + C.ay - ch + 45, i = (Y * C.w + X) * 4; for (let c = 0; c < 3; c++) d[o + c] = p && Y < C.h && p.d[i + 3] ? p.d[i + c] : [40, 37, 54][c]; }
  writeFileSync(arg('look') as string, encodePng(W, H, d));
  process.exit(0);
}
// --- laid on one sheet, in one list of colours
const all: { w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 <= 0 || y0 <= 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16, 24].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const order = all.map((_, i) => i).sort((a, b) => all[b].h - all[a].h), W = 1024, pics: number[][] = [];
let x = 0, y = 0, row = 0;
for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
const H = y + row, sheet = new Uint8Array(W * H);
all.forEach((p, i) => { const [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } });
const D = 'godot/assets/fx/', png = encodeGrey(W, H, sheet), ink = new Uint8Array(1024);
INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
const N = flesh ? 'onehall' : 'fleshhall';
writeFileSync(`${D}${N}.png`, png); writeFileSync(`${D}${N}_ink.png`, encodePng(256, 1, Buffer.from(ink))); writeFileSync(`${D}${N}.json`, JSON.stringify({ films: out, pics }));
console.log(`${all.length} pictures, ${cols.length} colours, ${W} x ${H}, ${(W * H / 1e6).toFixed(1)} MB held, ${(png.length / 1e6).toFixed(2)} MB on disk`);
