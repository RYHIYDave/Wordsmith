// THOSE OF THE CENSOR'S FIRST MOVES THAT THROW INK, PAINTED AGAIN with the ink combed (src/art/censor_anew_moves.ts CaMove.combed): a rope of it with a line of light round it hung in the air.
//   npx tsx tools/censor_anew_again_bake.ts   (`lists=attack,hush` some of them, `keep=<dir>`: what is painted there already is laid as it is)
// Laid on the sheets they had (godot/assets/monsters/censor_anew-<n>.png), each dot the nearest of his colours; everything else of his stays as it is, byte for byte.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { CA_LISTS, CA_MOVES } from '../src/art/censor_anew_moves';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, DIR = 'godot/assets/monsters', NAME = 'censor_anew';
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { i: number; w: number; h: number; ax: number; ay: number; at: number; tip: number[] }
const t0 = performance.now(), tmp = arg('keep') ?? mkdtempSync(path.join(tmpdir(), 'caa-')), lists = arg('lists')?.split(',') ?? CA_LISTS.filter((l) => CA_MOVES[l].combed);
const jobs: string[] = [];
for (const l of lists) for (const s of ORDER) for (let a = 0; a < CA_MOVES[l].n; a += 24) jobs.push([l, s, a, Math.min(CA_MOVES[l].n, a + 24), path.join(tmp, `${l}_${s}_${a}`)].join('|'));
const queue = jobs.filter((j) => !existsSync(`${j.split('|')[4]}.json`));
await Promise.all([0, 1, 2, 3].map(async () => { for (let j = queue.shift(); j; j = queue.shift()) { const job = j; await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', 'tools/censor_anew_more_bake.ts', `worker=${job}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${job}: ${c}`)) : ok())); }); } }));
console.log(`painted, ${Math.round((performance.now() - t0) / 1000)} s`);
// --- his colours as they are
const png = readFileSync(path.join(DIR, `${NAME}_ink.png`)), chunk: Record<string, Buffer[]> = {};
for (let o = 8; o < png.length;) { const n = png.readUInt32BE(o), k = png.toString('latin1', o + 4, o + 8); (chunk[k] ??= []).push(png.subarray(o + 8, o + 8 + n)); o += 12 + n; }
const sort = chunk.IHDR[0][9], raw = inflateSync(Buffer.concat(chunk.IDAT)), INK: number[] = [];
if (raw[0] !== 0 || chunk.IHDR[0][8] !== 8 || (sort !== 3 && sort !== 6)) throw new Error('his colours: a png I do not read');
for (let i = 1; i < 256; i++) {
  const p = raw[1 + i], P = chunk.PLTE?.[0], T = chunk.tRNS?.[0], c = sort === 3 ? [P[p * 3], P[p * 3 + 1], P[p * 3 + 2], T && p < T.length ? T[p] : 255] : [0, 1, 2, 3].map((q) => raw[1 + i * 4 + q]);
  if (c[3]) INK[i] = c[0] | (c[1] << 8) | (c[2] << 16) | (c[3] << 24);
}
const near = new Map<number, number>(), dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
let far = 0;
// (ink that is in the air: the same colours 128 numbers further on, so that the game knows it and draws no edge of light round it: censor_anew_hall.gd LIT; after this tools/censor_anew_night.ts)
const place = (c: number): number => { if (c >>> 24 === 254) return place(c | 0xff000000) + 128; let v = near.get(c); if (v === undefined) { v = 0; let q = 1e12; INK.forEach((k, i) => { const e = dist(c, k); if (e < q) (q = e), (v = i); }); far = Math.max(far, q); near.set(c, v!); } return v!; };
const J = JSON.parse(readFileSync(path.join(DIR, `${NAME}.json`), 'utf8')) as { sheets: string[]; frames: number[][]; parts: unknown[]; lens: number[][]; at: number[]; groups: Record<string, number[]> };
const partOf = new Map<string, number>(J.parts.map((p, i) => [JSON.stringify(p), i]));
let mem = 0, was = 0, n = 0;
for (const l of lists) for (const [si, s] of ORDER.entries()) {
  const li = CA_LISTS.indexOf(l as 'attack'), on = J.groups[`${si}:${li}`], frame = new Map<number, number>();
  for (let i = 0; i < J.at.length; i += 4) if (J.at[i] === si && J.at[i + 1] === li) frame.set(J.at[i + 2], J.at[i + 3]);
  const all = jobs.filter((j) => j.startsWith(`${l}|${s}|`)).map((j) => j.split('|')[4]).flatMap((f) => { const b = readFileSync(`${f}.bin`); return (JSON.parse(readFileSync(`${f}.json`, 'utf8')) as Meta[]).map((m) => ({ m, b })); });
  if (all.length !== frame.size) throw new Error(`${l} ${s}: ${all.length} painted, ${frame.size} laid`);
  on.forEach((sheet, k) => {
    const own = all.slice(Math.floor((all.length * k) / on.length), Math.floor((all.length * (k + 1)) / on.length)).sort((a, b) => b.m.h - a.m.h || a.m.i - b.m.i), ar = own.reduce((q, { m }) => q + (m.w + 1) * (m.h + 1), 0);
    let best: { w: number; h: number; pos: number[][] } | null = null;
    for (let w = Math.ceil(Math.sqrt(ar) * 0.8); w <= 2048; w += 16) {
      let x = 0, y = 0, r = 0;
      const pos = own.map(({ m }) => { if (x + m.w > w) { x = 0; y += r + 1; r = 0; } const q = [x, y]; x += m.w + 1; r = Math.max(r, m.h); return q; }), h = y + r;
      if (own.every(({ m }) => m.w <= w) && h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
    }
    if (!best) throw new Error(`no room: ${s} ${l}: ${(ar / 1e6).toFixed(1)} million dots`);
    const d = new Uint8Array(best.w * best.h);
    own.forEach(({ m, b }, q) => {
      const [X, Y] = best!.pos[q], F = J.frames[frame.get(m.i)!];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.at + (y * m.w + x) * 4; if (b[o + 3]) d[(Y + y) * best!.w + X + x] = place(b.readInt32LE(o)); }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: [] }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, J.parts.length); J.parts.push(part); }
      was += (F[3] + 1) * (F[4] + 1);
      F.splice(0, 6, sheet, X, Y, m.w, m.h, partOf.get(key)!);
      n++;
    });
    writeFileSync(path.join(DIR, `${NAME}-${sheet}.png`), encodeGrey(best.w, best.h, d));
    mem += d.length;
  });
}
// (the parts nothing names any more are left out)
const used = [...new Set(J.frames.map((f) => f[5]))].sort((a, b) => a - b), now = new Map(used.map((u, i) => [u, i]));
J.parts = used.map((u) => J.parts[u]);
for (const f of J.frames) f[5] = now.get(f[5])!;
writeFileSync(path.join(DIR, `${NAME}.json`), JSON.stringify(J));
{
  const list = Buffer.alloc(256 * 4);
  for (let i = 1; i < 128; i++) { if (INK[i + 128] !== undefined && INK[i + 128] !== INK[i]) throw new Error('his list of colours is too long for that'); if (INK[i] !== undefined) for (const k of [i, i + 128]) list.writeInt32LE(INK[i], k * 4); }
  writeFileSync(path.join(DIR, `${NAME}_ink.png`), encodePng(256, 1, list));
}
if (!arg('keep')) rmSync(tmp, { recursive: true });
console.log(`${n} pictures laid again, ${(mem / 1e6).toFixed(1)} MB in memory if all were held (they were ${(was / 1e6).toFixed(1)}); the furthest colour from one of his: ${Math.sqrt(far).toFixed(1)}; ${Math.round((performance.now() - t0) / 1000)} s`);
