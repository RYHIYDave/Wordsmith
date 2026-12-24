// HIS THINGS ROUND HIS SQUARE, BAKED FOR GODOT (src/art/crier_square.ts): node --import tsx tools/crier_square_bake.ts [look=<out.png>]
// Makes godot/assets/monsters/crier_square.json, its sheet (one byte a dot), its list of colours and its lists. Each thing is painted facing down either way of the paving.
import { writeFileSync } from 'node:fs';
import { SQUARE } from '../src/art/crier_square';
import { paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, C = { w: 640, h: 560, ax: 320, ay: 420 };
const NAMES = Object.keys(SQUARE), WAYS = (process.argv.find((a) => a.startsWith('ways='))?.slice(5).split(',') ?? ['front', 'frontL']) as (typeof ORDER)[number][];
interface P { n: string; s: string; w: number; h: number; ax: number; ay: number; d: Uint32Array; at?: number[] }
const pics: P[] = [];
for (const n of NAMES) for (const s of WAYS) {
  const px = paint7(SQUARE[n](), stage(EIGHT_VIEW[s], C.ax, C.ay, C), [], C.w, C.h, null).px, v = new Uint32Array(px.d.buffer, px.d.byteOffset, px.d.length / 4);
  let x0 = C.w, x1 = -1, y0 = C.h, y1 = -1; for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (v[y * C.w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!x0 || !y0 || x1 === C.w - 1 || y1 === C.h - 1) console.log(`CUT ${n} ${s}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h); for (let y = 0; y < h; y++) d.set(v.subarray((y0 + y) * C.w + x0, (y0 + y) * C.w + x1 + 1), y * w);
  pics.push({ n, s, w, h, ax: C.ax - x0, ay: C.ay - y0, d });
}
const W = 1024; let X = 0, Y = 0, row = 0; for (const p of [...pics].sort((a, b) => b.h - a.h)) { if (X + p.w > W) { X = 0; Y += row + 1; row = 0; } p.at = [X, Y]; X += p.w + 1; row = Math.max(row, p.h); }
const H = Y + row;
const look = process.argv.find((a) => a.startsWith('look='))?.slice(5);
if (look) { const o = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) o.set([84, 92, 118, 255], i * 4); for (const p of pics) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (c >>> 24) o.set([c & 255, (c >> 8) & 255, (c >> 16) & 255, 255], ((p.at![1] + y) * W + p.at![0] + x) * 4); } writeFileSync(look, encodePng(W, H, o)); console.log(W, H); process.exit(0); }
const n = new Map<number, number>(); for (const p of pics) for (const c of p.d) if (c >>> 24) n.set(c, (n.get(c) ?? 0) + 1);
const cols = [...n].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), far = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + ((a >> 8 & 255) - (b >> 8 & 255)) ** 2 * 1.4 + ((a >> 16 & 255) - (b >> 16 & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
const num = new Map(cols.map((c, i) => [c, (i < 255 ? i : INK.reduce((p, _q, j) => (far(c, INK[j]) < far(c, INK[p]) ? j : p), 0)) + 1]));
const d = new Uint8Array(W * H), at: number[] = [], frames: number[][] = [], parts: unknown[] = [];
pics.forEach((p, k) => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (c >>> 24) d[(p.at![1] + y) * W + p.at![0] + x] = num.get(c)!; } frames.push([0, p.at![0], p.at![1], p.w, p.h, k]); parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, lights: [] }); });
ORDER.forEach((s, si) => NAMES.forEach((q, li) => at.push(si, li, 0, pics.findIndex((p) => p.n === q && p.s === (WAYS.includes(s) ? s : WAYS[0])))));
const dir = 'godot/assets/monsters/crier_square', png = encodeGrey(W, H, d), ink = Buffer.alloc(1024); INK.forEach((c, i) => ink.set([c & 255, c >> 8 & 255, c >> 16 & 255, c >>> 24], (i + 1) * 4));
writeFileSync(`${dir}-0.png`, png); writeFileSync(`${dir}_ink.png`, encodePng(256, 1, ink));
writeFileSync(`${dir}.json`, JSON.stringify({ mark: 'square', figure: 'crier_square', sheets: ['crier_square-0.png'], frames, parts, lens: ORDER.map(() => NAMES.map(() => 1)), at }));
writeFileSync(`${dir}_lists.json`, JSON.stringify({ crier_square: { sides: 8, lists: NAMES.map((name) => ({ name, fps: 1 })) } }));
console.log(`${pics.length} pictures, ${cols.length} colours, ${W} x ${H}, ${png.length} bytes`);
