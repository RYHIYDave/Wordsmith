// WHAT GOES WITH THE GIANT AMALGAMATION, BAKED FOR GODOT AT ONE BYTE A DOT (src/art/amalgam_small.ts; read by godot/scripts/amalgam_small.gd, behind
// AMALGAM_GIANT).      npx tsx tools/bake_amalgam_small.ts      (after tools/bake_amalgam_giant.ts: it takes that one's colours, assets/amalgam_giant/fight.json)
// Makes in godot/assets/amalgam_giant/: `few.bin` (its mites, its beasts, their splinters: held in the fight), `loose.bin` (the heaps, the flood, the loose
// bones, the skull at the hero's feet: held while its entrance plays), as side0.bin is made; `small.json` where each picture is. The same bytes every time.
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, constants } from 'node:zlib';
import * as S from '../src/art/amalgam_small';
const DIR = 'godot/assets/amalgam_giant', ROUND = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as const;
const inks = (JSON.parse(readFileSync(`${DIR}/fight.json`, 'utf8')).inks as string[]).map((c) => parseInt(c, 16)), near = new Map<number, number>();
let worst = 0;
const inkOf = (c: number): number => {
  let n = near.get(c);
  if (n === undefined) { let best = 1e9; n = 0; inks.forEach((m, i) => { const d = 2 * ((c >> 16) - (m >> 16)) ** 2 + 4 * (((c >> 8) & 255) - ((m >> 8) & 255)) ** 2 + 3 * ((c & 255) - (m & 255)) ** 2; if (d < best) { best = d; n = i + 1; } }); near.set(c, n); worst = Math.max(worst, Math.sqrt(best / 9)); }
  return n;
};
type Pic = { keys: string[]; w: number; h: number; ax: number; ay: number; d: Uint8Array };
class Sheet {
  pics: Pic[] = [];
  private seen = new Map<string, Pic>();
  add(key: string, { px, ax, ay }: S.Drawn): void {
    let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
    else if (!x0 || !y0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`  ${key}: cut by its own edge`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * px.w + x + x0) * 4; if (px.d[i + 3]) d[y * w + x] = inkOf((px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]); }
    const id = `${w},${ax - x0},${ay - y0}:${Buffer.from(d).toString('base64')}`, was = this.seen.get(id);
    if (was) { was.keys.push(key); return; }
    const p = { keys: [key], w, h, ax: ax - x0, ay: ay - y0, d };
    this.pics.push(p); this.seen.set(id, p);
  }
  write(name: string, W = 1024): Record<string, number[]> {
    const order = [...this.pics].sort((a, b) => b.h - a.h || b.w - a.w), rows: { x: number; y: number; h: number }[] = [], at: Record<string, number[]> = {}, put: [Pic, number, number][] = [];
    let high = 0;
    for (const p of order) { let r = rows.find((q) => q.h >= p.h + 1 && q.x + p.w + 1 <= W); if (!r) { r = { x: 0, y: high, h: p.h + 1 }; rows.push(r); high += r.h; } put.push([p, r.x, r.y]); for (const k of p.keys) at[k] = [r.x, r.y, p.w, p.h, p.ax, p.ay]; r.x += p.w + 1; }
    const s = Buffer.alloc(W * high), pre = Buffer.alloc(8);
    for (const [p, x, y] of put) for (let j = 0; j < p.h; j++) s.set(p.d.subarray(j * p.w, (j + 1) * p.w), (y + j) * W + x);
    pre.writeUInt32LE(W, 0); pre.writeUInt32LE(high, 4);
    const z = brotliCompressSync(s, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_SIZE_HINT]: s.length } });
    writeFileSync(`${DIR}/${name}.bin`, Buffer.concat([pre, z]));
    console.log(`${name}: ${this.pics.length} pictures, ${W} x ${high}, ${(s.length / 1e6).toFixed(2)} MB held, ${(z.length / 1e6).toFixed(2)} MB on disk`);
    return at;
  }
}
const few = new Sheet(), loose = new Sheet(), lists: Record<string, Record<string, { fps: number; frames: number[] }>> = {};
for (const [who, paint] of [['mite', S.mitePainted], ['beast', S.beastPainted]] as const) {
  lists[who] = {};
  for (const [n, l] of Object.entries(S.SMALL_LISTS[who])) {
    // (a blow's own picture is always painted: a bite's, at half its frames, falls on an even one; the last of a list too)
    const on = Array.from({ length: l.n }, (_, i) => (i === l.n - 1 && n !== 'idle' ? i : i - (i % l.every)));
    lists[who][n] = { fps: l.fps, frames: on };
    for (const i of new Set(on)) S.SMALL_VIEWS.forEach((v, s) => few.add(`${who}:${s}:${n}:${i}`, paint(n, i / l.fps, v)));
  }
}
for (let k = 0; k < S.CHIPS; k++) for (let i = 0; i < S.CHIP_TURNS; i++) few.add(`chip${k}:${i}`, S.chipPainted(k, i));
for (let i = 0; i <= S.DROPS; i++) few.add(`drop:${i}`, S.dropMark(i));
for (let i = 0; i <= S.SPLITS; i++) few.add(`split:${i}`, S.splitMark(i));
few.add('skullshade:0', S.skullShade());
S.HEAP_FULL.forEach((f, i) => { for (const k of [0, 1] as const) { loose.add(`heap${k}:${i}`, S.heapPainted(k, f)); loose.add(`shade${k}:${i}`, S.heapShade(k, f)); } });
for (let k = 0; k < S.FLOODS; k++) for (let i = 0; i < S.FLOOD_TURNS; i++) loose.add(`flood${k}:${i}`, S.floodPainted(k, i));
S.LOOSE.forEach((k, n) => { for (let i = 0; i < S.LOOSE_TURNS; i++) loose.add(`${k}:${i}`, S.looseOne(k, i, n % 2)); });
ROUND.forEach((v, e) => { for (let i = 0; i < S.CRAWLS; i++) loose.add(`crawl${e}:${i}`, S.crawlPainted(i, v)); });
loose.add('skullshade:0', S.skullShade());
for (const v of ['front', 'frontL'] as const) {
  const n = v === 'front' ? 'a' : 'b';
  for (let i = 0; i < 16; i++) loose.add(`${n}roll:${i}`, S.skullPainted(v, i * 22.5, 0, 0));
  for (let i = 0; i < 11; i++) loose.add(`${n}rock:${i}`, S.skullPainted(v, -35 + 7 * i, 0, 0));
  [0.35, 0.7, 1].forEach((e, i) => loose.add(`${n}light:${i}`, S.skullPainted(v, 0, 0, e)));
  for (let i = 0; i < 9; i++) { const u = i / 8; loose.add(`${n}turn:${i}`, S.skullPainted(v, 0, u * u * (3 - 2 * u), 1)); }
  for (let i = 0; i < 8; i++) loose.add(`${n}back:${i}`, S.skullPainted(v, -45 * i, 1, 1));
}
writeFileSync(`${DIR}/small.json`, JSON.stringify({ lists, few: few.write('few'), loose: loose.write('loose') }));
console.log(`furthest colour from its own ${worst.toFixed(0)} of 255`);
