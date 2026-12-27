// THE CENSOR AMONG THE MARBLE HEADS, FOUR TIMES AS LARGE (his entrance, godot/scripts/boss_cines/censor_anew.gd; src/art/censor_anew_moves.ts `row`): what the picture comes near to.
//   npx tsx tools/censor_row_him_bake.ts
// The same solid as in his sheets, every length times K, painted once more by the same painter; the same list of colours. AND EACH A SECOND TIME AS ONE MORE MARBLE OF THE ROW (censor_anew.ts carved): the
// same picture in the busts' stone, dot for dot over the first, so that the grey can run off him. Makes godot/assets/fx/censor_row_him.png (a number a dot; his own: censor_anew_ink.png, the stone's:
// censor_busts_tones.png) and censor_row_him.json {frames: [x, y, wide, high, foot x, foot y, K, the stone's x, y], far: one more, still, as large as the hall is seen from the door}.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { carved, solidOf } from '../src/art/censor_anew';
import { CA_MOVES, frameOf, ROW_T } from '../src/art/censor_anew_moves';
import { paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { encodeGrey } from './png_grey';

const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1), OUT = 'godot/assets/fx';
/** Till here four times as large, till there twice (he straightens up, the picture draws back). */
const NEAR = Math.round((ROW_T.rise + 0.24) * 30), LAST = Math.round((ROW_T.rise + 0.86) * 30), C = { w: 330, h: 300, ax: 165, ay: 250 };
/** (-1: how he kneels there, one dot a dot) */
const sizeOf = (i: number): number => (i < 0 ? 1 : i < NEAR ? 4 : 2);
if (arg('job')) {
  const [out, list] = (arg('job') as string).split('|'), metas: object[] = [], bufs: Buffer[] = [];
  let at = 0;
  const drawn = (i: number, stone: boolean): { d: Uint8ClampedArray | Uint8Array; W: number; H: number } => {
    const K = sizeOf(i), b = solidOf(frameOf(CA_MOVES.row, Math.max(0, i))), big = (p: readonly number[]): number[] => [p[0] * K, p[1] * K, p[2] * K];
    if (stone) carved(b, K);
    for (const t of b.tris as unknown as { p: number[][] }[]) t.p = t.p.map(big);
    for (const g of b.ghosts as unknown as number[][][]) for (let k = 0; k < 3; k++) g[k] = big(g[k]);
    for (const d of b.dots as unknown as { p: number[]; dx: number; dy: number; through: number }[]) { d.p = big(d.p); d.dx *= K; d.dy *= K; d.through *= K; }
    for (const s of b.skins as unknown as { p: number[] }[]) s.p = big(s.p);
    for (const g of b.glows as unknown as { a: number[]; b: number[]; r: number }[]) { g.a = big(g.a); g.b = big(g.b); g.r *= K; }
    const W = C.w * K, H = C.h * K, st = stage(EIGHT_VIEW.toward, C.ax * K, C.ay * K, { w: W, h: H }), { px } = paint7(b, st, [], W, H, null);
    return { d: px.d, W, H };
  };
  for (const i of list.split(',').map(Number)) {
    const K = sizeOf(i), { d, W, H } = drawn(i, false), g = drawn(i, true).d;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] || g[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    // (four of a dot his own colour; then a byte a dot, the number of its stone, 0 where he is what he is)
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = Buffer.alloc(w * h * 5);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = ((y0 + y) * W + x0 + x) * 4, to = y * w + x;
      for (let c = 0; c < 4; c++) o[to * 4 + c] = d[q + c];
      o[w * h * 4 + to] = g[q + 3] && g[q + 1] === 255 && g[q + 2] === 1 ? g[q] : 0;
    }
    metas.push({ i, w, h, ax: C.ax * K - x0, ay: C.ay * K - y0, K, at });
    bufs.push(o);
    at += o.length;
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}
type Meta = { i: number; w: number; h: number; ax: number; ay: number; K: number; at: number };
const t0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'crh-')), first = Math.round(ROW_T.turn * 30);
// (he is stone till his mask turns: one picture for all of that)
const own = [-1, 0, ...Array.from({ length: LAST - first }, (_, k) => first + 1 + k)], jobs = [0, 1, 2, 3].map((k) => `${path.join(tmp, String(k))}|${own.filter((_, n) => n % 4 === k).join(',')}`);
await Promise.all(jobs.map((j) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `job=${j}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(j)) : ok())); })));
const png = readFileSync('godot/assets/monsters/censor_anew_ink.png'), chunk: Record<string, Buffer[]> = {};
for (let o = 8; o < png.length;) { const n = png.readUInt32BE(o), k = png.toString('latin1', o + 4, o + 8); (chunk[k] ??= []).push(png.subarray(o + 8, o + 8 + n)); o += 12 + n; }
const raw = inflateSync(Buffer.concat(chunk.IDAT)), P = chunk.PLTE[0], T = chunk.tRNS?.[0], INK: number[][] = [];
for (let i = 1; i < 256; i++) { const p = raw[1 + i], a = T && p < T.length ? T[p] : 255; if (a) INK[i] = [P[p * 3], P[p * 3 + 1], P[p * 3 + 2], a]; }
const near = new Map<number, number>();
let far = 0;
const place = (r: number, g: number, b: number, a: number): number => { const c = (r << 16) | (g << 8) | b; let v = near.get(c); if (v === undefined) { v = 0; let q = 1e12; INK.forEach((k, i) => { const e = (r - k[0]) ** 2 + (g - k[1]) ** 2 * 1.4 + (b - k[2]) ** 2 + (a - k[3]) ** 2; if (e < q) (q = e), (v = i); }); far = Math.max(far, q); near.set(c, v); } return v; };
const all = jobs.flatMap((j) => { const f = j.split('|')[0], b = readFileSync(`${f}.bin`); return (JSON.parse(readFileSync(`${f}.json`, 'utf8')) as Meta[]).map((m) => ({ m, b })); });
rmSync(tmp, { recursive: true });
let best: { w: number; h: number; pos: [number, number][] } | null = null;
// (each lies there twice: himself, his stone)
const row = [...all].sort((a, b) => b.m.h - a.m.h).flatMap((q) => [{ ...q, stone: false }, { ...q, stone: true }]);
for (let W = 1200; W <= 4096; W += 64) { let x = 0, y = 0, r = 0; const pos = row.map(({ m }) => { if (x + m.w > W) { x = 0; y += r + 1; r = 0; } const q: [number, number] = [x, y]; x += m.w + 1; r = Math.max(r, m.h); return q; }), h = y + r; if (h <= 4096 && (!best || W * h < best.w * best.h)) best = { w: W, h, pos }; }
if (!best) throw new Error('no sheet of 4096 holds them');
const d = new Uint8Array(best.w * best.h), where: number[][] = [];
let farOne: number[] = [];
row.forEach(({ m, b, stone }, q) => {
  const [X, Y] = best!.pos[q];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const n = y * m.w + x, o = m.at + n * 4;
    d[(Y + y) * best!.w + X + x] = stone ? b[m.at + m.w * m.h * 4 + n] : b[o + 3] ? place(b[o], b[o + 1], b[o + 2], b[o + 3]) : 0;
  }
  const to = m.i < 0 ? farOne : (where[m.i] ??= []);
  if (stone) to.push(X, Y); else to.unshift(X, Y, m.w, m.h, m.ax, m.ay, m.K);
});
for (let i = 1; i <= first; i++) where[i] = where[0];
writeFileSync(path.join(OUT, 'censor_row_him.png'), encodeGrey(best.w, best.h, d));
writeFileSync(path.join(OUT, 'censor_row_him.json'), JSON.stringify({ frames: where, far: farOne }));
console.log(`censor_row_him.png ${best!.w}x${best!.h} (${((best!.w * best!.h) / 1e6).toFixed(1)} MB in memory), ${all.length} pictures for ${where.length}; the furthest colour from one of his: ${Math.sqrt(far).toFixed(1)}; ${Math.round((performance.now() - t0) / 1000)} s`);
