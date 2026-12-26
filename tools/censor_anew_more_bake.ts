// THE CENSOR'S MOVES WITH THE SCULPTURES, BAKED BESIDE HIS OTHERS (src/art/censor_anew_moves.ts CA_MORE):  npx tsx tools/censor_anew_more_bake.ts   (`lists=sweep,ride` some of them, `keep=<dir>`)
// What tools/censor_anew_bake.ts made stays as it is, byte for byte, and his list of colours with it: these moves are painted, each dot given the nearest of his colours, and laid on sheets of
// their own behind the last of his (censor_anew-80.png and on); his json and his lists only grow at their ends. Run again, the same again. `row` (his entrance) is seen from before alone.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { brushAt, paintCa } from '../src/art/censor_anew';
import { CA_LISTS, CA_MORE, CA_MOVES, frameOf } from '../src/art/censor_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, DIR = 'godot/assets/monsters', NAME = 'censor_anew', OWN = 80;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Meta { list: string; side: string; i: number; w: number; h: number; ax: number; ay: number; at: number; tip: number[] }
if (arg('worker')) {
  const [list, side, from, to, out] = (arg('worker') as string).split('|'), m = CA_MOVES[list], metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (let i = +from; i < +to; i++) {
    const fr = frameOf(m, i), p = paintCa(fr, EIGHT_VIEW[side as 'front']), { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    // (ink that is in the air is told by an alpha of 254: it is laid 128 numbers further on in his list, the same colours, and the game draws no edge of light round it: censor_anew_hall.gd LIT)
    if (p.thrown) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.thrown[(y0 + y) * W + x0 + x]) b[(y * w + x) * 4 + 3] = 254;
    const br = brushAt(fr.p), y3 = ((fr.p.turn ?? 0) * Math.PI) / 180, q = [0, 1, 2].map((k) => (br.base[k] + br.tip[k]) / 2), tp = p.at([q[0] * Math.cos(y3) - q[1] * Math.sin(y3), q[0] * Math.sin(y3) + q[1] * Math.cos(y3), q[2]]);
    metas.push({ list, side, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, tip: [Math.round(tp[0] - p.ax), Math.round(tp[1] - p.ay)] });
    bufs.push(b);
    at += b.length;
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}
const t0 = performance.now(), tmp = arg('keep') ?? mkdtempSync(path.join(tmpdir(), 'cam-')), lists = arg('lists')?.split(',') ?? [...CA_MORE];
const jobs: string[] = [];
for (const l of lists) for (const s of l === 'row' ? ['toward'] : ORDER) for (let a = 0; a < CA_MOVES[l].n; a += 24) jobs.push([l, s, a, Math.min(CA_MOVES[l].n, a + 24), path.join(tmp, `${l}_${s}_${a}`)].join('|'));
// (`keep=<dir>`: what is painted there already is laid as it is)
const queue = jobs.filter((j) => !existsSync(`${j.split('|')[4]}.json`));
await Promise.all([0, 1, 2, 3].map(async () => { for (let j = queue.shift(); j; j = queue.shift()) { const job = j; await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${job}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(job)) : ok())); }); } }));
console.log(`painted, ${Math.round((performance.now() - t0) / 1000)} s`);
// --- his colours as they are (a png 256 by 1, a palette's or plain colours)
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
const place = (c: number): number => { if (c >>> 24 === 254) return place(c | 0xff000000) + 128; let v = near.get(c); if (v === undefined) { v = 0; let q = 1e12; INK.forEach((k, i) => { const e = dist(c, k); if (e < q) (q = e), (v = i); }); far = Math.max(far, q); near.set(c, v!); } return v!; };
// --- what there is, without what this tool laid before
const J = JSON.parse(readFileSync(path.join(DIR, `${NAME}.json`), 'utf8')) as { sheets: string[]; frames: number[][]; parts: unknown[]; lens: number[][]; at: number[]; groups: Record<string, number[]> };
const LI = JSON.parse(readFileSync(path.join(DIR, `${NAME}_lists.json`), 'utf8')) as Record<string, { sides: number; lists: { name: string; fps: number }[] }>, B = JSON.parse(readFileSync(path.join(DIR, `${NAME}_brush.json`), 'utf8')) as Record<string, number[][]>;
const base = CA_LISTS.length, nF = J.frames.findIndex((f) => f[0] >= OWN), kept = nF < 0 ? J.frames.length : nF;
J.frames.length = kept; J.sheets.length = OWN; J.lens = J.lens.map((l) => l.slice(0, base));
const at: number[] = []; for (let i = 0; i < J.at.length; i += 4) if (J.at[i + 1] < base) at.push(...J.at.slice(i, i + 4)); J.at = at;
for (const k of Object.keys(J.groups)) if (+k.split(':')[1] >= base) delete J.groups[k];
J.parts.length = Math.max(...J.frames.map((f) => f[5])) + 1;
for (let k = OWN; existsSync(path.join(DIR, `${NAME}-${k}.png`)); k++) rmSync(path.join(DIR, `${NAME}-${k}.png`));
LI[NAME].lists = [...LI[NAME].lists.slice(0, base), ...CA_MORE.map((l) => ({ name: l, fps: CA_MOVES[l].fps }))];
J.lens = J.lens.map((l) => [...l, ...CA_MORE.map(() => 0)]);
for (const l of CA_MORE) B[l] = ORDER.map(() => []);
const partOf = new Map<string, number>();
let mem = 0;
for (const l of lists) for (const s of l === 'row' ? ['toward'] : ORDER) {
  const mine = jobs.filter((j) => j.startsWith(`${l}|${s}|`)).map((j) => j.split('|')[4]), si = ORDER.indexOf(s as 'front'), li = base + CA_MORE.indexOf(l as 'sweep');
  const all = mine.flatMap((f) => { const b = readFileSync(`${f}.bin`); return (JSON.parse(readFileSync(`${f}.json`, 'utf8')) as Meta[]).map((m) => ({ m, b })); });
  B[l][si] = [...all].sort((a, b) => a.m.i - b.m.i).flatMap(({ m }) => m.tip);
  const area = all.reduce((q, { m }) => q + (m.w + 1) * (m.h + 1), 0), n = Math.ceil(area / 3.3e6);
  for (let k = 0; k < n; k++) {
    const own = all.slice(Math.floor((all.length * k) / n), Math.floor((all.length * (k + 1)) / n)).sort((a, b) => b.m.h - a.m.h || a.m.i - b.m.i), ar = own.reduce((q, { m }) => q + (m.w + 1) * (m.h + 1), 0);
    let best: { w: number; h: number; pos: number[][] } | null = null;
    for (let w = Math.ceil(Math.sqrt(ar) * 0.8); w <= Math.min(2048, Math.sqrt(ar) * 1.6 + 300); w += 16) {
      let x = 0, y = 0, r = 0;
      const pos = own.map(({ m }) => { if (x + m.w > w) { x = 0; y += r + 1; r = 0; } const q = [x, y]; x += m.w + 1; r = Math.max(r, m.h); return q; }), h = y + r;
      if (own.every(({ m }) => m.w <= w) && h <= 2048 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
    }
    if (!best) throw new Error(`no room: ${s} ${l}`);
    const d = new Uint8Array(best.w * best.h), sheet = J.sheets.length;
    own.forEach(({ m, b }, q) => {
      const [X, Y] = best!.pos[q];
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const o = m.at + (y * m.w + x) * 4; if (b[o + 3]) d[(Y + y) * best!.w + X + x] = place(b.readInt32LE(o)); }
      const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: [] }, key = JSON.stringify(part);
      if (!partOf.has(key)) { partOf.set(key, J.parts.length); J.parts.push(part); }
      J.at.push(si, li, m.i, J.frames.length);
      J.frames.push([sheet, X, Y, m.w, m.h, partOf.get(key)!]);
      J.lens[si][li] = Math.max(J.lens[si][li], m.i + 1);
    });
    J.sheets.push(`${NAME}-${sheet}.png`);
    writeFileSync(path.join(DIR, `${NAME}-${sheet}.png`), encodeGrey(best.w, best.h, d));
    (J.groups[`${si}:${li}`] ??= []).push(sheet);
    mem += d.length;
  }
}
// (`row` is one picture whichever way he is said to face: the other seven sides are given the same)
{
  const li = base + CA_MORE.indexOf('row'), t = ORDER.indexOf('toward'), at: number[][] = [];
  for (let i = 0; i < J.at.length; i += 4) if (J.at[i] === t && J.at[i + 1] === li) at.push([J.at[i + 2], J.at[i + 3]]);
  ORDER.forEach((_, si) => { if (si === t) return; for (const [i, f] of at) J.at.push(si, li, i, f); J.lens[si][li] = J.lens[t][li]; J.groups[`${si}:${li}`] = J.groups[`${t}:${li}`]; B.row[si] = B.row[t]; });
}
writeFileSync(path.join(DIR, `${NAME}.json`), JSON.stringify(J));
writeFileSync(path.join(DIR, `${NAME}_lists.json`), JSON.stringify(LI));
writeFileSync(path.join(DIR, `${NAME}_brush.json`), JSON.stringify(B));
if (!arg('keep')) rmSync(tmp, { recursive: true });
console.log(`${J.frames.length - kept} pictures on ${J.sheets.length - OWN} sheets, ${(mem / 1e6).toFixed(1)} MB in memory if all were held; the furthest colour from one of his: ${Math.sqrt(far).toFixed(1)}; ${Math.round((performance.now() - t0) / 1000)} s`);
