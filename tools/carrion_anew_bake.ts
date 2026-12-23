// THE CARRION QUEEN PAINTED ANEW, BAKED FOR GODOT (src/art/carrion_anew.ts, _moves.ts):
//   npx tsx tools/carrion_anew_bake.ts            all of her: her fight, and her entrance's two fronts (about ten minutes on four cores)
//   ... fight | front | frontL                    one of the three
// Makes godot/assets/monsters/queen_anew, queen_anew_entrance_front and _frontL (.json, sheets, _ink.png), ONE BYTE A DOT: each a place in its list of colours
// (godot/scripts/anew.gd ink); her fight's held a move and a side at a time (`groups`).
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { CQ_LISTS, carrionPicture, sceneLists, scenePicture, shownAs } from '../src/art/carrion_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'] as const, NAMES = Object.keys(CQ_LISTS);
interface Meta { si: number; li: number; i: number; w: number; h: number; ax: number; ay: number; at: number; lights: unknown[] }
interface Drawn { px: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }; ax: number; ay: number; lights: { x: number; y: number; r: number; color: string; a: number }[] }
/** SHE FALLS SEEN FROM FOUR SIDES ONLY (act1/queen.gd died, VIEWS): the other four show the nearest. */
const FELL = [0, 1, 0, 3, 3, 5, 5, 1];
const DIR = 'godot/assets/monsters', job = process.argv.find((a) => a.startsWith('worker='))?.slice(7);
if (job) {
  // --- a list from one side (or one of the entrance's) painted, cut to size, into one file
  const [what, si, li, out] = job.split('|'), metas: Meta[] = [], bufs: Buffer[] = [];
  let at = 0;
  const own = what === 'fight' ? CQ_LISTS[NAMES[+li]].own : sceneLists()[+li][2].map((_, i) => i);
  for (const i of own) {
    const s = what === 'fight' ? 0 : sceneLists()[+li][2][i];
    if (s < 0) { metas.push({ si: +si, li: +li, i, w: 1, h: 1, ax: 0, ay: 0, at, lights: [] }); bufs.push(Buffer.alloc(4)); at += 4; continue; }
    const p = (what === 'fight' ? carrionPicture(NAMES[+li], i, EIGHT_VIEW[ORDER[+si]]) : scenePicture(s, what === 'frontL')) as Drawn, { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = p.ax; x1 = x0; y0 = p.ay; y1 = y0; }
    if (x0 <= 1 || y0 <= 1 || x1 >= W - 2 || y1 >= H - 2) console.log(`CUT by its canvas: ${what} ${si} ${li} ${i}: ${x0} ${x1} ${y0} ${y1}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    // (`r2`: to game pixels, two dots each)
    const r2 = (v: number): number => Math.round(v * 50) / 100, dim = what === 'fight' ? 1 : 0.28 + 0.72 * Math.max(0, Math.min(1, (s - 4.23) / 0.5));
    metas.push({ si: +si, li: +li, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: p.lights.map((q) => ({ x: r2(q.x - x0), y: r2(q.y - y0), r: r2(q.r), color: q.color, a: Math.round(q.a * dim * 100) / 100 })) });
    bufs.push(b); at += b.length;
  }
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}
const t0 = performance.now(), only = process.argv[2];
for (const what of ['fight', 'front', 'frontL']) {
  if (only && only !== what) continue;
  const fight = what === 'fight', NAME = fight ? 'queen_anew' : `queen_anew_entrance_${what}`;
  const lists = fight ? NAMES.map((name) => ({ name, fps: CQ_LISTS[name].fps })) : sceneLists().map(([name, fps]) => ({ name, fps }));
  const tmp = mkdtempSync(path.join(tmpdir(), 'cq-')), jobs: [number, number][] = [];
  for (let l = 0; l < lists.length; l++) for (let s = 0; s < (fight ? 8 : 1); s++) if (!fight || NAMES[l] !== 'fall' || FELL[s] === s) jobs.push([s, l]);
  const queue = [...jobs];
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (let j = queue.shift(); j; j = queue.shift()) {
      const [s, l] = j;
      await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${what}|${s}|${l}|${path.join(tmp, `${s}_${l}`)}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${s} ${l}: ${c}`)) : ok())); });
    }
  }));
  console.log(`${what} painted, ${Math.round((performance.now() - t0) / 1000)} s`);
  const got = Array.from({ length: fight ? 8 : 1 }, (_, s) => { const ms: Meta[] = [], bs: Buffer[] = []; let at = 0; for (let l = 0; l < lists.length; l++) { if (fight && lists[l].name === 'fall' && FELL[s] !== s) continue; const m = JSON.parse(readFileSync(path.join(tmp, `${s}_${l}.json`), 'utf8')) as Meta[], q = readFileSync(path.join(tmp, `${s}_${l}.bin`)); m.forEach((x) => ms.push({ ...x, at: x.at + at })); bs.push(q); at += q.length; } return { s, m: ms, b: Buffer.concat(bs) }; });
  const count = new Map<number, number>();
  for (const g of got) {
    const v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
    let last = -1, n = 0;
    for (let i = 0; i < v.length; i++) { if (v[i] === last) { n++; continue; } if (n) count.set(last, (count.get(last) ?? 0) + n); last = v[i]; n = 1; }
    if (n) count.set(last, (count.get(last) ?? 0) + n);
  }
  const clear = (c: number): boolean => c >>> 24 === 0;
  const cols = [...count].filter(([c]) => !clear(c)).sort((a, b) => b[1] - a[1]).map(([c]) => c);
  const INK = cols.slice(0, 255);
  const near = new Map<number, number>();
  const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
  INK.forEach((c, i) => near.set(c, i + 1));
  for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
  // --- the sheets: a side's quiet lists together, each of its moves by itself
  for (const q of readdirSync(DIR)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(q)) rmSync(path.join(DIR, q));
  const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], sheets: string[] = [], groups: Record<string, number[]> = {}, partOf = new Map<string, number>(), size: string[] = [];
  let mem = 0, disk = 0;
  for (const g of got) {
    const v = new Uint32Array(g.b.buffer.slice(g.b.byteOffset, g.b.byteOffset + g.b.length));
    const heaps = fight ? [['idle'], ['walk', 'reel'], ...NAMES.filter((l) => !['idle', 'walk', 'reel'].includes(l)).map((l) => [l])] : [lists.map((l) => l.name)];
    for (const heap of heaps) {
      const mine = g.m.filter((m) => heap.includes(lists[m.li].name)).sort((p, q) => q.h - p.h || p.at - q.at);
      if (!mine.length) continue;
      const whole = mine.reduce((q, m) => q + (m.w + 1) * (m.h + 1), 0), cut = Math.ceil(whole / 9e6);
      for (let c = 0; c < cut; c++) {
        const ms = mine.filter((_, k) => k % cut === c), area = whole / cut;
        let best: { w: number; h: number; pos: number[][] } | null = null;
        for (let w = Math.max(...ms.map((m) => m.w)); w <= Math.min(4096, Math.sqrt(area) * 1.9 + 400); w += 16) {
          // (each in the first row that is high enough and has room)
          const rows: { y: number; h: number; x: number }[] = []; let h = 0;
          const pos = ms.map((m) => { let r = rows.find((q) => q.h >= m.h && q.x + m.w <= w); if (!r) { r = { y: h, h: m.h, x: 0 }; rows.push(r); h += m.h + 1; } const q = [r.x, r.y]; r.x += m.w + 1; return q; });
          if (h <= 4096 && (!best || w * h < best.w * best.h)) best = { w, h, pos };
        }
        if (!best) throw new Error(`no room: ${g.s} ${heap}`);
        const d = new Uint8Array(best.w * best.h), n = sheets.length;
        ms.forEach((m, k) => {
          const [X, Y] = best!.pos[k];
          for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const q = v[m.at / 4 + y * m.w + x]; if (!clear(q)) d[(Y + y) * best!.w + X + x] = near.get(q)!; }
          const part = { w: m.w / 2, h: m.h / 2, ax: m.ax / 2, ay: m.ay / 2, density: 2, lights: m.lights }, key = JSON.stringify(part);
          if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(part); }
          const name = lists[m.li].name, N = fight ? CQ_LISTS[name].n : sceneLists()[m.li][2].length;
          for (let i = 0; i < N; i++) if ((fight ? shownAs(name, i) : i) === m.i) at.push(g.s, m.li, i, frames.length);
          frames.push([n, X, Y, m.w, m.h, partOf.get(key)!]);
        });
        const png = encodeGrey(best.w, best.h, d);
        sheets.push(`${NAME}-${n}.png`);
        writeFileSync(path.join(DIR, `${NAME}-${n}.png`), png);
        for (const l of heap) (groups[`${g.s}:${lists.findIndex((q) => q.name === l)}`] ??= []).push(n);
        mem += best.w * best.h; disk += png.length;
        if (g.s === 0) size.push(`${heap[0]} ${(best.w * best.h / 1e6).toFixed(1)}`);
      }
    }
  }
  if (fight) {
    const l = NAMES.indexOf('fall'), had = at.slice();
    for (let s = 0; s < 8; s++) if (FELL[s] !== s) { groups[`${s}:${l}`] = groups[`${FELL[s]}:${l}`]; for (let k = 0; k < had.length; k += 4) if (had[k] === FELL[s] && had[k + 1] === l) at.push(s, l, had[k + 2], had[k + 3]); }
  }
  const lens = Array.from({ length: 8 }, (_, s) => (fight || s === 0 ? lists.map((l, i) => (fight ? CQ_LISTS[l.name].n : sceneLists()[i][2].length)) : []));
  const info = { [NAME]: { sides: 8, lists } };
  writeFileSync(path.join(DIR, `${NAME}.json`), JSON.stringify({ mark: 'anew', figure: NAME, sheets, frames, parts, lens, at, ...(fight ? { groups } : { info, pics: {} }) }));
  if (fight) writeFileSync(path.join(DIR, `${NAME}_lists.json`), JSON.stringify(info));
  const ink = new Uint8Array(256 * 4);
  INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
  writeFileSync(path.join(DIR, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
  rmSync(tmp, { recursive: true });
  console.log(`${NAME}: ${frames.length} pictures, ${sheets.length} sheets, ${cols.length} colours; ${(mem / 1e6).toFixed(1)} MB in memory if all were held (from in front, MB: ${size.join(', ')}); ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((performance.now() - t0) / 1000)} s`);
}
