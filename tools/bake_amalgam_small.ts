// WHAT GOES WITH THE GIANT AMALGAMATION, BAKED FOR GODOT AT ONE BYTE A DOT (src/art/amalgam_small.ts; read by godot/scripts/amalgam_small.gd, behind
// AMALGAM_GIANT).      npx tsx tools/bake_amalgam_small.ts      (after tools/bake_amalgam_giant.ts: it takes that one's colours, assets/amalgam_giant/fight.json)
// Makes in godot/assets/amalgam_giant/: `few.bin` (its mites, its beasts, their splinters: held in the fight), `loose.bin` (the heaps, the flood, the loose
// bones, the skull at the hero's feet: held while its entrance plays), as side0.bin is made; `small.json` where each picture is. The same bytes every time.
import { readFileSync, writeFileSync } from 'node:fs';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import * as S from '../src/art/amalgam_small';
const DIR = "godot/assets/amalgam_giant", ROUND = ['front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL', 'toward'] as const;
const fight = JSON.parse(readFileSync(`${DIR}/fight.json`, 'utf8')) as { inks: string[]; shared: Record<string, number[]> };
const inks = fight.inks.map((c) => parseInt(c, 16)), near = new Map<number, number>();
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
  /** Laid each where it comes to lie highest, on the width that leaves least empty. */
  write(name: string): Record<string, number[]> {
    const at: Record<string, number[]> = {};
    let W = 0, high = 0, put: [Pic, number, number][] = [];
    for (const sort of [(a: Pic, b: Pic): number => b.h - a.h || b.w - a.w, (a: Pic, b: Pic): number => b.w * b.h - a.w * a.h]) for (let w1 = Math.max(512, ...this.pics.map((p) => p.w + 1)); w1 <= 4096; w1 += 64) {
      const sky = new Int32Array(w1), laid: [Pic, number, number][] = [];
      let h1 = 0;
      for (const p of [...this.pics].sort(sort)) {
        const w = p.w + 1, dq: number[] = [];
        let bx = 0, by = 1e9;
        for (let x = 0; x < w1; x++) { while (dq.length && sky[dq[dq.length - 1]] <= sky[x]) dq.pop(); dq.push(x); if (dq[0] <= x - w) dq.shift(); if (x >= w - 1 && sky[dq[0]] < by) { by = sky[dq[0]]; bx = x - w + 1; } }
        laid.push([p, bx, by]); sky.fill(by + p.h + 1, bx, bx + w); h1 = Math.max(h1, by + p.h + 1);
      }
      if (h1 <= 4096 && (!W || w1 * h1 < W * high)) (W = w1), (high = h1), (put = laid);
    }
    for (const [p, x, y] of put) for (const k of p.keys) at[k] = [x, y, p.w, p.h, p.ax, p.ay];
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
    const on = Array.from({ length: l.n }, (_, i) => l.at.filter((q) => q <= i).pop() as number);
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
// (and the giant's own sheet of loose things, the same pictures laid closer in the same way: his fight has 110 MB and no more)
{
  const b = readFileSync(`${DIR}/shared.bin`), w0 = b.readUInt32LE(0), a = brotliDecompressSync(b.subarray(8)), shared = new Sheet();
  for (const [key, [x, y, w, h, ax, ay]] of Object.entries(fight.shared)) { const d = new Uint8Array(w * h); for (let j = 0; j < h; j++) d.set(a.subarray((y + j) * w0 + x, (y + j) * w0 + x + w), j * w); shared.pics.push({ keys: [key], w, h, ax, ay, d }); }
  fight.shared = shared.write('shared');
  writeFileSync(`${DIR}/fight.json`, JSON.stringify(fight));
}
writeFileSync(`${DIR}/small.json`, JSON.stringify({ lists, few: few.write('few'), loose: loose.write('loose') }));
console.log(`furthest colour from its own ${worst.toFixed(0)} of 255`);
