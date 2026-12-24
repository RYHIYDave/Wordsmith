// THE WARDEN COMES IN, BAKED FOR GODOT (src/art/warden_prison_entrance.ts):   npx tsx tools/warden_entrance_bake.ts
// Makes godot/assets/monsters/warden_comes_<list>.png, one byte a dot, each a place in his fight's own list of colours (warden_anew_ink.png: the same
// paint), and warden_comes.json: of each list its pace and its pictures: where on the sheet (r), from his foot (o), and in dots from his foot his lamp,
// his door's window and lock, his great key's bow and its tip, the stone's foot.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import type { V3 } from '../src/art/skeleton';
import { add, mul, norm } from '../src/art/skeleton';
import { GREAT_KEY, paintPrison } from '../src/art/warden_prison';
import { PRISON_STAND } from '../src/art/warden_prison_poses';
import { AHEAD, WE_MOVES, YAW } from '../src/art/warden_prison_entrance';
import { encodeGrey } from './png_grey';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const DIR = 'godot/assets/monsters', C = { w: 640, h: 480, ax: 300, ay: 300 }, TWO = 2;
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
interface Pic { r: number[]; o: number[]; at: number; marks: Record<string, number[]> }
if (arg('worker')) {
  const [list, part, out] = (arg('worker') as string).split('|'), m = WE_MOVES[list], pics: (Pic & { f: number })[] = [], bufs: Buffer[] = [];
  let at = 0;
  for (let f = 0; f < m.n; f++) {
    if ((m.hold ? m.hold(f) : f) !== f || (f >> 1) % TWO !== Number(part)) continue;
    const p = paintPrison(m.at[f], PRISON_STAND, m.yaw(f), C), { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${list} ${f}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    const on = (q: V3): number[] => { const [x, y] = p.at(q); return [Math.round(x) - C.ax, Math.round(y) - C.ay]; }, Q = m.at[f], marks: Record<string, number[]> = { lamp: on(p.lamp), lock: on(p.lock), win: on(add(p.door, [0, 0, 18])) };
    const haft = norm(Q.haft), stone = add(Q.grip, mul(haft, 64 - Q.gripR));
    marks.stone = on([stone[0], stone[1], 0]);
    marks.lift = [Math.round(stone[2])];
    if (Q.keyR) { const g = p.J.arm[-1].fist, k = norm(Q.keyR); marks.bow = on(add(g, mul(k, 8))); marks.tip = on(add(g, mul(k, GREAT_KEY - (Q.keyIn ?? 0)))); }
    pics.push({ f, r: [0, 0, w, h], o: [x0 - C.ax, y0 - C.ay], at, marks });
    bufs.push(b);
    at += b.length;
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  writeFileSync(`${out}.json`, JSON.stringify(pics));
  process.exit(0);
}
/** (a picture of ours read back: eight bits, no lace) */
function colours(file: string): number[][] {
  const b = readFileSync(file), idat: Buffer[] = [];
  let w = 0, ch = 4, pal: Buffer | null = null;
  for (let i = 8; i < b.length;) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8), d = b.subarray(i + 8, i + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); ch = d[9] === 6 ? 4 : d[9] === 3 ? 1 : 3; } else if (t === 'PLTE') pal = d; else if (t === 'IDAT') idat.push(d); i += 12 + n; }
  const r = inflateSync(Buffer.concat(idat)), row = Buffer.from(r.subarray(1, 1 + w * ch));
  if (r[0] === 1) for (let i = ch; i < row.length; i++) row[i] = (row[i] + row[i - ch]) & 255; else if (r[0] > 2) throw new Error(`filter ${r[0]}`);
  if (pal) return Array.from({ length: w }, (_, i) => [...pal!.subarray(row[i] * 3, row[i] * 3 + 3)]);
  return Array.from({ length: w }, (_, i) => [...row.subarray(i * ch, i * ch + 3)]);
}
const t0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'we-')), lists = arg('lists')?.split(',') ?? Object.keys(WE_MOVES);
const jobs = lists.flatMap((l) => Array.from({ length: TWO }, (_, k) => [l, k] as const));
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) { const [l, k] = j; await new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${l}|${k}|${path.join(tmp, `${l}${k}`)}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${l} ${c}`)) : ok()))); } }));
const INK = colours(`${DIR}/warden_anew_ink.png`), near = new Map<number, number>(), all: Record<string, unknown> = {};
let mem = 0, off = 0;
for (const l of lists) {
  const m = WE_MOVES[l], got = Array.from({ length: TWO }, (_, k) => ({ b: readFileSync(path.join(tmp, `${l}${k}.bin`)), p: JSON.parse(readFileSync(path.join(tmp, `${l}${k}.json`), 'utf8')) as (Pic & { f: number })[] })), pics = got.flatMap((g) => g.p.map((p) => ({ ...p, b: g.b }))).sort((a, b) => b.r[3] - a.r[3]);
  const W = Math.min(2048, Math.ceil(Math.sqrt(pics.reduce((q, p) => q + (p.r[2] + 1) * (p.r[3] + 1), 0)) * 1.1 / 4) * 4);
  let x = 0, y = 0, row = 0;
  for (const p of pics) { if (x + p.r[2] > W) { x = 0; y += row + 1; row = 0; } p.r[0] = x; p.r[1] = y; x += p.r[2] + 1; row = Math.max(row, p.r[3]); }
  const H = y + row, d = new Uint8Array(W * H);
  for (const p of pics) for (let j = 0; j < p.r[3]; j++) for (let i = 0; i < p.r[2]; i++) {
    const s = p.at + (j * p.r[2] + i) * 4;
    if (!p.b[s + 3]) continue;
    const c = p.b[s] | (p.b[s + 1] << 8) | (p.b[s + 2] << 16);
    let n = near.get(c);
    if (n === undefined) { let best = 1e9; n = 1; for (let k = 1; k < 256; k++) { const q = INK[k], e = (q[0] - p.b[s]) ** 2 + 1.4 * (q[1] - p.b[s + 1]) ** 2 + (q[2] - p.b[s + 2]) ** 2; if (e < best) { best = e; n = k; } } near.set(c, n); if (best > 500) off++; }
    d[(p.r[1] + j) * W + p.r[0] + i] = n;
  }
  writeFileSync(`${DIR}/warden_comes_${l}.png`, encodeGrey(W, H, d));
  mem += W * H;
  const byF = new Map(pics.map((p) => [p.f, p]));
  all[l] = { fps: m.fps, pics: Array.from({ length: m.n }, (_, f) => { const p = byF.get(m.hold ? m.hold(f) : f); if (!p) throw new Error(`${l} ${f}`); return { r: p.r, o: p.o, ...p.marks }; }) };
}
// (from the hole to where he stands, in dots: the way he is turned, so many of his lengths)

const a = paintPrison(PRISON_STAND, PRISON_STAND, YAW, C), z = a.at([0, 0, 0]), e = a.at([AHEAD, 0, 0]);
all.ahead = [Math.round(e[0] - z[0]), Math.round(e[1] - z[1])];
writeFileSync(`${DIR}/warden_comes.json`, JSON.stringify(all));
rmSync(tmp, { recursive: true });
console.log(`${lists.length} lists, ${(mem / 1e6).toFixed(1)} MB in memory; ${near.size} colours, ${off} of them far from his own list's; ahead ${all.ahead}; ${Math.round((performance.now() - t0) / 1000)} s`);
