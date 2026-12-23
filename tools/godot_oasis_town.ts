// THE OASIS TOWN'S FLOOR baked for Godot (art/oasis_town.ts; read by godot/scripts/oasis_town.gd): godot/assets/oasis_town/
//   layout.json, monsters.json    the floor's grid and what stands on it, as every floor's; land.json: what only this floor has
//   g_<x>_<y>.png                 THE GROUND, in blocks of BLOCK picture pixels, a byte a dot: which of the block's own 255 colours
//   s_<x>_<y>.png                 WHAT STANDS there, cut into slices by how far forward it is (blocks.json), a byte a dot, 0 nothing
//   tones.png                     every block's colours, a row for its ground and a row for what stands
//   kit.png, kit.json             THE STALLS, whole, smashed and burnt out, once each, set many times
//   cloth.png, flame.png          the cloth roofs' cloth, flat; the flames' loop, two sizes
//   life.png                      a cat, a dove
// Each laying after the first: WS_TOWN=<n>, godot/assets/oasis_town_n<n>/ (the kit, the cloth, the flames and what lives there are the first's).
//   npx tsx tools/godot_oasis_town.ts            all of it, four hands at once (about two minutes)
//   ... --data | --kit | --blocks [x,y ...]      that part alone
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { CLOTHS, LAYING, LIFE, LOOKS, PLAN, POOL, STALLS, TOWN, WEAVES, areaAt, cat, dove, lookOf, shut, stallAlone, town, underStall } from '../src/art/oasis_town';
import { World, look, rnd, under, vn } from '../src/art/oasis_trace';
import type { Dot, Stuff } from '../src/art/oasis_trace';
import { cloth } from '../src/art/oasis_pieces';
import { Px } from '../src/engine/px';
import { trunk } from '../src/art/props';
import { encodePng } from './png.mjs';
import { greyPng } from './grey_png';

const COMMON = 'godot/assets/oasis_town', OUT = LAYING ? `${COMMON}_n${LAYING}` : COMMON, BLOCK = 512, HANDS = 4, EDGE = 2;
const TMP = path.join(os.tmpdir(), `oasis_town_${LAYING}`);
fs.mkdirSync(COMMON, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
const args = process.argv.slice(2);
const { w, h } = TOWN;
type Slice = [number, number, number, number, number, number, number];

/** What stands in a picture, cut by thing and by how far forward, packed on a sheet `W0` wide. `at` gives a dot's thing (0 none) and depth. */
function cut(W: number, H: number, x0: number, y0: number, at: (i: number) => [number, number], W0: number): { slices: Slice[]; high: number; put: (paint: (from: number, to: number) => void) => void } {
  const by = new Map<string, number[]>();
  for (let i = 0; i < W * H; i++) { const [id, d] = at(i); if (id < 1) continue; const k = `${id}:${Math.floor(d)}`, l = by.get(k); if (l) l.push(i); else by.set(k, [i]); }
  const all = [...by].map(([k, l]) => {
    let a = 1e9, b = 1e9, c = -1, d = -1;
    for (const i of l) { const x = i % W, y = (i / W) | 0; a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
    return { s: [Number(k.split(':')[1]) + 0.5, a + x0, b + y0, c - a + 1, d - b + 1, 0, 0] as Slice, l, a, b };
  }).sort((p, q) => q.s[4] - p.s[4]);
  const shelves: { y: number; h: number; x: number }[] = [];
  let high = 0;
  for (const { s } of all) {
    let q = shelves.find((o) => o.x + s[3] <= W0 && s[4] <= o.h);
    if (!q) shelves.push((q = { y: high, h: s[4], x: 0 })), (high += s[4] + 1);
    s[5] = q.x; s[6] = q.y; q.x += s[3] + 1;
  }
  return { slices: all.map((q) => q.s), high, put: (paint) => { for (const q of all) for (const i of q.l) paint(i, (q.s[6] + ((i / W) | 0) - q.b) * W0 + q.s[5] + (i % W) - q.a); } };
}
/** THE INK between a thing and what is far behind it, and the light along its upper edge. */
function ink(W: number, H: number, c: Uint8Array, t: Float32Array, id: Int32Array): void {
  const src = c.slice();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    let dark = false, edge = false;
    for (const k of [i - 1, i + 1, i - W, i + W]) {
      if (id[k] < 0) continue;
      const q = t[i] - t[k];
      if (q > 0.5 || (q > 0.12 && id[k] !== id[i])) dark = true;
      if ((k === i - 1 || k === i - W) && q < -0.7) edge = true;
    }
    if (dark) { c[i * 3] = src[i * 3] * 0.5 + 6; c[i * 3 + 1] = src[i * 3 + 1] * 0.46 + 4; c[i * 3 + 2] = src[i * 3 + 2] * 0.56 + 14; }
    else if (edge && id[i] > 0) for (let q = 0; q < 3; q++) c[i * 3 + q] = Math.min(255, src[i * 3 + q] * 1.22 + 8);
  }
}
/** At most `most` colours for these dots: the box with the most to lose cut in two till there are enough. */
function tones(list: Map<number, number>, most: number): { of: Map<number, number>; row: number[] } {
  type C = [number, number, number, number, number];
  let boxes: C[][] = [[...list].map(([k, n]) => [k >> 16, (k >> 8) & 255, k & 255, n, k])];
  const wide = (b: C[]): [number, number] => { let best = 0, ax = 0; for (let a = 0; a < 3; a++) { let lo = 255, hi = 0; for (const c of b) { lo = Math.min(lo, c[a]); hi = Math.max(hi, c[a]); } const v = (hi - lo) * [1, 1.25, 0.8][a]; if (v > best) (best = v), (ax = a); } return [best, ax]; };
  const cost = boxes.map((b) => wide(b)[0] * Math.sqrt(b.reduce((v, c) => v + c[3], 0)));
  while (boxes.length < most) {
    let i = 0;
    for (let k = 1; k < boxes.length; k++) if (cost[k] > cost[i]) i = k;
    if (cost[i] <= 0) break;
    const b = boxes[i], [, ax] = wide(b);
    b.sort((p, q) => p[ax] - q[ax]);
    const all = b.reduce((v, c) => v + c[3], 0);
    let n = 0, at = 1;
    for (let k = 0; k < b.length - 1; k++) { n += b[k][3]; at = k + 1; if (n * 2 >= all) break; }
    const parts = [b.slice(0, at), b.slice(at)];
    boxes.splice(i, 1, ...parts); cost.splice(i, 1, ...parts.map((q) => wide(q)[0] * Math.sqrt(q.reduce((v, c) => v + c[3], 0))));
  }
  boxes = boxes.filter((b) => b.length);
  const of = new Map<number, number>(), row: number[] = [];
  boxes.forEach((b, i) => { const n = b.reduce((v, c) => v + c[3], 0); row.push(...[0, 1, 2].map((a) => Math.round(b.reduce((v, c) => v + c[a] * c[3], 0) / n))); for (const c of b) of.set(c[4], i); });
  return { of, row };
}
/** The blocks the phone's screen can show from anywhere he can stand. */
function blocks(): [number, number][] {
  const out = new Set<string>();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!areaAt(x, y)) continue;
    const sx = (x - y) * 32, sy = (x + y) * 16 + 16;
    for (let by = Math.floor((sy - 350) / BLOCK); by <= Math.floor((sy + 330) / BLOCK); by++) for (let bx = Math.floor((sx - 680) / BLOCK); bx <= Math.floor((sx + 680) / BLOCK); bx++) out.add(`${bx},${by}`);
  }
  return [...out].map((k) => k.split(',').map(Number) as [number, number]);
}
const asked = (): [number, number][] => { const q = args.filter((a) => /^-?\d+,-?\d+$/.test(a)).map((a) => a.split(',').map(Number) as [number, number]); return q.length ? q : blocks(); };

if (args[0] === '--hand') {
  const W = town().seal(), hand = Number(args[1]), out: object[] = [], N = BLOCK + EDGE * 2;
  const dot: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 };
  asked().forEach(([bx, by], n) => {
    if (n % HANDS !== hand) return;
    const c = new Uint8Array(N * N * 3), t = new Float32Array(N * N), d = new Float32Array(N * N), id = new Int32Array(N * N).fill(-1), g = new Uint8Array(BLOCK * BLOCK * 3);
    const put = (a: Uint8Array, i: number): void => { a[i * 3] = Math.min(255, dot.r * 255); a[i * 3 + 1] = Math.min(255, dot.g * 255); a[i * 3 + 2] = Math.min(255, dot.b * 255); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; look(W, bx * BLOCK + x - EDGE, by * BLOCK + y - EDGE, 1, dot); put(c, i); t[i] = dot.t; d[i] = dot.d; id[i] = dot.id; }
    ink(N, N, c, t, id);
    const G = new Map<number, number>(), T = new Map<number, number>();
    const key = (a: Uint8Array, i: number): number => (a[i * 3] << 16) | (a[i * 3 + 1] << 8) | a[i * 3 + 2];
    for (let y = 0; y < BLOCK; y++) for (let x = 0; x < BLOCK; x++) {
      const i = (y + EDGE) * N + x + EDGE, j = y * BLOCK + x;
      if (id[i] < 1) for (let q = 0; q < 3; q++) g[j * 3 + q] = c[i * 3 + q];
      else {
        T.set(key(c, i), (T.get(key(c, i)) ?? 0) + 1);
        // (the ground behind what stands is seen as it turns clear round him)
        if (under(W, bx * BLOCK + x, by * BLOCK + y, (a, b) => areaAt(a, b) > 0, dot)) put(g, j); else (g[j * 3] = 14), (g[j * 3 + 1] = 11), (g[j * 3 + 2] = 32);
      }
      G.set(key(g, j), (G.get(key(g, j)) ?? 0) + 1);
    }
    const A = tones(G, 255), B = tones(T, 255), a = new Uint8Array(BLOCK * BLOCK);
    for (let j = 0; j < BLOCK * BLOCK; j++) a[j] = A.of.get(key(g, j))!;
    fs.writeFileSync(`${OUT}/g_${bx}_${by}.png`, greyPng(BLOCK, BLOCK, a));
    const C = cut(N, N, bx * BLOCK - EDGE, by * BLOCK - EDGE, (i) => { const x = i % N, y = (i / N) | 0; return x < EDGE || y < EDGE || x >= N - EDGE || y >= N - EDGE ? [0, 0] : [id[i], d[i]]; }, BLOCK);
    if (C.slices.length) {
      const s = new Uint8Array(BLOCK * C.high);
      C.put((i, o) => { s[o] = B.of.get(key(c, i))! + 1; });
      fs.writeFileSync(`${OUT}/s_${bx}_${by}.png`, greyPng(BLOCK, C.high, s));
    }
    out.push({ at: [bx, by], slices: C.slices, high: C.high, ground: A.row, stands: B.row, had: [G.size, T.size] });
  });
  fs.writeFileSync(`${TMP}/hand_${hand}.json`, JSON.stringify(out));
  process.exit(0);
}

const r2 = (v: number): number => Math.round(v * 100) / 100;
async function bake(): Promise<void> {
  const some = args.some((a) => /^-?\d+,-?\d+$/.test(a));
  if (!some) for (const f of fs.readdirSync(OUT)) if (/^[gs]_.*\.png(\.import)?$/.test(f)) fs.rmSync(`${OUT}/${f}`);
  await Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => { spawn(process.execPath, [...process.execArgv, process.argv[1], '--hand', String(i), ...args], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${i}: ${c}`)) : ok())); })));
  type B = { at: number[]; slices: Slice[]; high: number; ground: number[]; stands: number[]; had: number[]; };
  let all = Array.from({ length: HANDS }, (_, i) => JSON.parse(fs.readFileSync(`${TMP}/hand_${i}.json`, 'utf8')) as B[]).flat();
  if (some && fs.existsSync(`${TMP}/all.json`)) { const old = JSON.parse(fs.readFileSync(`${TMP}/all.json`, 'utf8')) as B[]; all = [...old.filter((o) => !all.some((n) => String(n.at) === String(o.at))), ...all]; }
  all.sort((a, b) => a.at[1] - b.at[1] || a.at[0] - b.at[0]);
  fs.writeFileSync(`${TMP}/all.json`, JSON.stringify(all));
  const p = new Uint8Array(256 * all.length * 2 * 4);
  all.forEach((b, i) => { for (const [k, row] of [[0, b.ground], [1, b.stands]] as const) for (let n = 0; n < row.length / 3; n++) { const o = ((i * 2 + k) * 256 + n + k) * 4; p[o] = row[n * 3]; p[o + 1] = row[n * 3 + 1]; p[o + 2] = row[n * 3 + 2]; p[o + 3] = 255; } });
  fs.writeFileSync(`${OUT}/tones.png`, encodePng(256, all.length * 2, p));
  fs.writeFileSync(`${OUT}/blocks.json`, JSON.stringify(all.map((b) => ({ at: b.at, high: b.high, slices: b.slices }))));
  console.log(`${all.length} blocks; ${all.reduce((n, b) => n + b.slices.length, 0)} slices; most colours in one ${Math.max(...all.map((b) => b.had[0]))} of ground, ${Math.max(...all.map((b) => b.had[1]))} of what stands`);
}

function kit(): void {
  const N = 300, X0 = -150, Y0 = -190, dot: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 }, SHEET = 2048;
  const pics: { px: Uint8Array; w: number; h: number }[] = [], info: { slices: Slice[]; flat: number[]; n: number }[][] = [], rows = new Uint8Array(256 * LOOKS.length * 4);
  LOOKS.forEach((s, row) => {
    // (each stall's three states share 252 colours; 1 and 2 are the shade it throws, thin and thick)
    const T = new Map<number, number>(), key = (a: Uint8Array, i: number, n: number): number => (a[i * n] << 16) | (a[i * n + 1] << 8) | a[i * n + 2];
    const made = [0, 1, 2].map((state) => {
      const W = stallAlone(s, state as 0 | 1 | 2).seal(), c = new Uint8Array(N * N * 3), t = new Float32Array(N * N), d = new Float32Array(N * N), id = new Int32Array(N * N).fill(-1), flat = new Uint8Array(N * N * 4);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const i = y * N + x;
        look(W, x + X0, y + Y0, 1, dot);
        const g: Dot = { ...dot };
        // (its cloth is painted with it: a stall is one thing)
        if (!(look(W, x + X0, y + Y0, 2, dot) && dot.t < g.t)) Object.assign(dot, g);
        c[i * 3] = Math.min(255, dot.r * 255); c[i * 3 + 1] = Math.min(255, dot.g * 255); c[i * 3 + 2] = Math.min(255, dot.b * 255);
        t[i] = dot.t; d[i] = dot.d; id[i] = dot.id;
        if (g.id) continue;
        if (g.g > 0.001) flat.set([Math.min(255, g.r * 255), Math.min(255, g.g * 255), Math.min(255, g.b * 255), 255], i * 4);
        else if (g.b < 0.92) flat[i * 4 + 3] = g.b < 0.7 ? 2 : 1;
      }
      ink(N, N, c, t, id);
      for (let i = 0; i < N * N; i++) { if (id[i] > 0) T.set(key(c, i, 3), (T.get(key(c, i, 3)) ?? 0) + 1); if (flat[i * 4 + 3] === 255) T.set(key(flat, i, 4), (T.get(key(flat, i, 4)) ?? 0) + 1); }
      return { c, d, id, flat };
    });
    const P = tones(T, 252);
    for (let n = 0; n < P.row.length / 3; n++) rows.set([P.row[n * 3], P.row[n * 3 + 1], P.row[n * 3 + 2], 255], (row * 256 + n + 3) * 4);
    rows.set([16, 13, 46, 90, 16, 13, 46, 150], (row * 256 + 1) * 4);
    info.push(made.map(({ c, d, id, flat }) => {
      const C = cut(N, N, X0, Y0, (i) => [id[i], d[i]], 512), px = new Uint8Array(512 * Math.max(1, C.high));
      C.put((i, o) => { px[o] = P.of.get(key(c, i, 3))! + 3; });
      let a = N, b = N, e = 0, f = 0;
      for (let i = 0; i < N * N; i++) if (flat[i * 4 + 3]) { a = Math.min(a, i % N); e = Math.max(e, i % N); b = Math.min(b, (i / N) | 0); f = Math.max(f, (i / N) | 0); }
      const fw = e - a + 1, fh = f - b + 1, fp = new Uint8Array(fw * fh);
      for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { const i = (y + b) * N + x + a, v = flat[i * 4 + 3]; fp[y * fw + x] = v === 255 ? P.of.get(key(flat, i, 4))! + 3 : v; }
      pics.push({ px, w: 512, h: Math.max(1, C.high) }, { px: fp, w: fw, h: fh });
      return { slices: C.slices, flat: [a + X0, b + Y0, fw, fh, 0, 0], n: pics.length - 2 };
    }));
  });
  const at: [number, number][] = [], cols = [0, 0, 0, 0];
  pics.forEach((p) => { const k = cols.indexOf(Math.min(...cols)); at.push([k * 512, cols[k]]); cols[k] += p.h + 1; });
  const H = Math.max(...cols);
  if (H > 4096) throw new Error(`the stalls' sheet is ${H} high`);
  const sheet = new Uint8Array(SHEET * H);
  pics.forEach((p, i) => { for (let y = 0; y < p.h; y++) sheet.set(p.px.subarray(y * p.w, (y + 1) * p.w), (at[i][1] + y) * SHEET + at[i][0]); });
  for (const q of info) for (const s of q) { for (const l of s.slices) (l[5] += at[s.n][0]), (l[6] += at[s.n][1]); s.flat[4] = at[s.n + 1][0]; s.flat[5] = at[s.n + 1][1]; }
  fs.writeFileSync(`${COMMON}/kit.png`, greyPng(SHEET, H, sheet));
  fs.writeFileSync(`${COMMON}/kit_tones.png`, encodePng(256, LOOKS.length, rows));
  fs.writeFileSync(`${COMMON}/kit.json`, JSON.stringify(info));
  // THE CLOTH, flat: 96 across, 384 along, one weave after another
  const cw = 96, ch = 384, cp = new Uint8Array(cw * WEAVES.length * ch * 4);
  WEAVES.forEach(([dye, to, seed, L], n) => {
    const W = new World(), w = 2.75;
    cloth(W, { a: [0, 0, 2], b: [L, 0, 2], w, sag: 0, dye, to, seed });
    const o: Stuff = { c: [0, 0, 0], e: null, fire: 0, metal: false, two: false, water: false, lift: 0 };
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { W.solids[0].m(o, ((j + 0.5) / ch) * L, ((i + 0.5) / cw - 0.5) * w, 2, 0, 0, 1); cp.set([...o.c.map((v) => Math.min(255, v * 255)), 255], (j * cw * WEAVES.length + n * cw + i) * 4); }
  });
  fs.writeFileSync(`${COMMON}/cloth.png`, encodePng(cw * WEAVES.length, ch, cp));
  // WHAT LIVES THERE: a row for each way it is turned (+x, +y, -x, -y); the cat 48 x 48 (two sitting, four running), the dove 32 x 32 after it (two pecking, four on the wing)
  const lw = 48 * 6 + 32 * 6, lh = 48 * 4, lp = new Uint8Array(lw * lh * 4);
  for (let way = 0; way < 4; way++) for (let n = 0; n < 12; n++) {
    const isCat = n < 6, m = n % 6, size = isCat ? 48 : 32, ox = isCat ? n * 48 : 288 + m * 32, W = (isCat ? cat : dove)(m < 2 ? 0 : 1, m < 2 ? m : m - 2, way).seal();
    const c = new Uint8Array(size * size * 3), t = new Float32Array(size * size), id = new Int32Array(size * size).fill(-1);
    W.ground = (o) => { o.c = [0, 0, 0]; };
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x; look(W, x - size / 2, y - size * 0.75, 1, dot); c[i * 3] = Math.min(255, dot.r * 255); c[i * 3 + 1] = Math.min(255, dot.g * 255); c[i * 3 + 2] = Math.min(255, dot.b * 255); t[i] = dot.t; id[i] = dot.id; }
    ink(size, size, c, t, id);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x; if (id[i] > 0) lp.set([c[i * 3], c[i * 3 + 1], c[i * 3 + 2], 255], ((way * 48 + y) * lw + ox + x) * 4); }
  }
  fs.writeFileSync(`${COMMON}/life.png`, encodePng(lw, lh, lp));
  // THE FLAMES: a loop of FRAMES, one sheet of two rows: the great ones 96 x 128, the small 48 x 64
  const FRAMES = 12, fw = 96, fh = 128, sheetF = new Uint8Array(fw * FRAMES * (fh + 64) * 4);
  const R = ['#7c2214', '#c43a14', '#f0761c', '#ffb83c', '#fff0b0'].map((s) => [1, 3, 5].map((k) => parseInt(s.slice(k, k + 2), 16)));
  const loop = (x: number, y: number, p: number, s: number, t: number): number => vn(x, y + t * p, s) * (1 - t) + vn(x, y + t * p - p, s) * t;
  for (let f = 0; f < FRAMES; f++) for (const [W, H, oy, n] of [[fw, fh, 0, 11], [48, 64, fh, 6]] as const) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = (H - y) / H, t = f / FRAMES, sway = 0.1 * Math.sin(v * 5 - t * Math.PI * 2) * v, u = (x + 0.5) / W - 0.5 + sway;
    const a = loop((x / W) * n, (y / H) * 4, 4, 5 + W, t), b = loop((x / W) * n * 2.1, (y / H) * 8, 8, 9 + W, t);
    const body = 1.12 - Math.abs(u) * (2.1 + 1.1 * v + 7 * Math.max(0, 0.13 - v) * 2) - v * 0.95, k = body + 0.95 * (a - 0.5) + 0.42 * (b - 0.5);
    if (k < 0.16 || y > H - 2 || Math.abs(u) > 0.47) continue;
    const c = R[k < 0.24 ? 0 : k < 0.36 ? 1 : k < 0.62 ? 2 : k < 0.94 ? 3 : 4];
    sheetF.set([...c, 255], ((oy + y) * fw * FRAMES + f * W + x) * 4);
  }
  fs.writeFileSync(`${COMMON}/flame.png`, encodePng(fw * FRAMES, fh + 64, sheetF));
  // THE CHESTS: the game's own, in dark cedar and brass
  const wood = ['#2a1830', '#4a2c38', '#74463c', '#9a6648', '#c08a58'] as never, metal = ['#4a3320', '#7a5528', '#b5822e', '#e0b040', '#ffe08a'] as never;
  const box = { a: 0.42, b: 0.27, rim: 14, rise: 8, wood, lid: wood, metal, stone: null, planks: [7] }, both = new Px(112, 64);
  both.blit(trunk(56, 64, 28, 48, box as never, false), 0, 0); both.blit(trunk(56, 64, 28, 48, box as never, true), 56, 0);
  fs.writeFileSync(`${COMMON}/chest.png`, encodePng(112, 64, new Uint8Array(both.d.buffer)));
  console.log(`kit: ${LOOKS.length} stalls in three states on 2048 x ${H}; ${WEAVES.length} weaves`);
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHO IS ON IT. The town's six kinds, and who stands in for each till it is in the game: change this table alone (as tools/godot_dunes.ts's).

const KINDS: Record<string, { from: string; kind: string; name: string; life: number; dmg: number; speed: number; xp: number }> = {
  fire_imp: { from: 'floor6v3', kind: 'rubbling', name: 'Fire Imp', life: 100, dmg: 15, speed: 2.5, xp: 15 },
  snake: { from: 'floor10v3', kind: 'leech', name: 'Street Snake', life: 115, dmg: 17, speed: 2.4, xp: 17 },
  ember_lizard: { from: 'floor7v3', kind: 'crawler', name: 'Ember Lizard', life: 165, dmg: 20, speed: 2.7, xp: 22 },
  cursed_guard: { from: 'floor3v4', kind: 'boneward', name: 'Cursed Guard', life: 300, dmg: 26, speed: 1.9, xp: 34 },
  guard_archer: { from: 'floor3v4', kind: 'archer', name: 'Cursed Archer', life: 130, dmg: 19, speed: 2.4, xp: 25 },
  vulture: { from: 'floor7v3', kind: 'vulture', name: 'Smoke Vulture', life: 125, dmg: 19, speed: 3.0, xp: 20 },
  camel_raider: { from: 'floor9', kind: 'deer', name: 'Camel Raider', life: 240, dmg: 28, speed: 2.9, xp: 32 },
};
type Mon = Record<string, unknown>;
const floorOf = (f: string): { monsters: Mon[]; defs: Record<string, unknown> } => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8'));
const dice = (n: number, k: number): number => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

function data(): void {
  const W = town();
  const tiles: number[] = [], walk: number[] = [], chart: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = areaAt(x, y);
    let by = false;
    if (!a) for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) by ||= areaAt(x + i, y + j) > 0;
    tiles.push(a ? 1 : by ? 2 : 0);
    walk.push(a && !shut.has(y * w + x) ? 1 : 0);
    const p = Math.pow(Math.abs((x + 0.5 - POOL.x) / POOL.a), 3.2) + Math.pow(Math.abs((y + 0.5 - POOL.y) / POOL.b), 3.2);
    chart.push(!a ? 0 : p < 1 ? 7 : STALLS.some((s) => underStall(s).some(([i, j]) => i === x && j === y)) ? 8 : a);
  }
  // (a lamp behind a wall shows no glow)
  W.seal();
  const eye: Dot = { r: 0, g: 0, b: 0, d: 0, t: 0, id: 0, fire: 0 };
  const shown = W.glows.filter(([x, y, z]) => { look(W, Math.round((x - y) * 32), Math.round((x + y) * 16 - z * 39.2), 1, eye); return eye.d < x + y + 0.9; });
  const start = PLAN.start, reach = new Uint8Array(w * h), todo = [Math.floor(start[1]) * w + Math.floor(start[0])];
  reach[todo[0]] = 1;
  while (todo.length) { const i = todo.pop()!; for (const k of [i - 1, i + 1, i - w, i + w]) if (walk[k] && !reach[k]) (reach[k] = 1), todo.push(k); }
  // (a tile shut in by what lies about is no ground)
  let penned = 0;
  for (let i = 0; i < w * h; i++) if (walk[i] && !reach[i]) (walk[i] = 0), penned++;
  const free = (x: number, y: number, r = 0.6): boolean => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r], [r * 0.8, r * 0.8], [-r * 0.8, r * 0.8], [r * 0.8, -r * 0.8], [-r * 0.8, -r * 0.8]].every(([a, b]) => walk[Math.floor(y + b) * w + Math.floor(x + a)] === 1);
  const props: Mon[] = [];
  for (const [x, y] of PLAN.chests) {
    if (!walk[y * w + x]) throw new Error(`a chest at ${x}, ${y} stands on something`);
    props.push({ i: props.length, kind: 'chest', x: x + 0.5, y: y + 0.5, tx: x, ty: y, state: 0, solid: true }); walk[y * w + x] = 0;
  }
  // (THE STALLS break as a barrel does, by any blow that reaches one of their three tiles: props.gd strike)
  const stalls = STALLS.map((s) => ({ x: s.x + 0.5, y: s.y + 0.5, along: s.along, look: lookOf(s), props: underStall(s).map(([x, y]) => { props.push({ i: props.length, kind: 'barrel', x: x + 0.5, y: y + 0.5, tx: x, ty: y, state: 0, solid: true }); return props.length - 1; }), market: s.x >= PLAN.bazaar[0] && s.x < PLAN.bazaar[2] && s.y >= PLAN.bazaar[1] && s.y < PLAN.bazaar[3] }));
  const src: Record<string, ReturnType<typeof floorOf>> = {};
  const model = (k: string): Mon => { const K = KINDS[k]; src[K.from] ??= floorOf(K.from); const all = src[K.from].monsters.filter((m) => m.kind === K.kind); if (!all.length) throw new Error(`no ${K.kind} on ${K.from}`); return { ...(all.find((m) => !m.elite && !m.champion && !m.rarity) ?? all[0]), elite: false, champion: false, rarity: undefined }; };
  const monsters: Mon[] = [], waits: Record<number, unknown> = {};
  const make = (k: string, x: number, y: number, pid: number, more: Mon = {}, big = 1): void => {
    const K = KINDS[k], life = Math.round(K.life * big);
    monsters.push({ ...model(k), id: monsters.length + 1, name: K.name, x, y, packId: pid, life, maxLife: life, dmgMin: K.dmg * 0.8, dmgMax: K.dmg * 1.2, speed: K.speed, xp: Math.round(K.xp * (big > 1 ? 3 : 1)), state: 'sleep', words: [], carries: [], half: [], ...more });
  };
  const WORDS = [['fire', 'swift'], ['frost'], ['lightning', 'power']], NM: Record<string, string> = { fire: 'Flame', swift: 'Swift', frost: 'Frost', lightning: 'Lightning', power: 'Power' };
  let ranked = 0;
  PLAN.packs.forEach(([cx, cy, how, who, rank], pid) => {
    const list = Object.entries(who).flatMap(([k, n]) => Array.from({ length: n }, () => k)), at: [number, number][] = [];
    for (let k = 0; at.length < list.length && k < 1400; k++) {
      const a = k * 2.39996, r = 0.62 * Math.sqrt(k), x = cx + Math.cos(a) * r + (dice(k, pid) - 0.5) * 0.5, y = cy + Math.sin(a) * r + (dice(k, pid + 50) - 0.5) * 0.5;
      if (free(x, y) && at.every(([p, q]) => Math.hypot(p - x, q - y) > 0.86)) at.push([x, y]);
    }
    if (at.length < list.length) throw new Error(`pack ${pid}: room for ${at.length} of ${list.length}`);
    const words = rank ? WORDS[ranked++ % 3] : [], nm = words.map((v) => NM[v]).join(' ');
    at.forEach(([x, y], i) => {
      if (rank === 'leader' && i === 0) make(list[i], x, y, pid, { rarity: 'leader', elite: true, words, carries: [words[0]], name: `${nm} ${KINDS[list[i]].name}` }, 4);
      else if (rank === 'leader') make(list[i], x, y, pid, { rarity: 'minion', words, half: words });
      else if (rank === 'blue' && i < 5) make(list[i], x, y, pid, { rarity: 'blue', champion: true, words, name: `${nm} ${KINDS[list[i]].name}`, carries: i === 0 ? words : [] }, 2);
      else make(list[i], x, y, pid);
    });
    waits[pid] = { how, x: cx, y: cy, n: list.length };
  });
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: start[0], y: start[1] }, monsters, defs: Object.assign({}, ...Object.values(src).map((q) => q.defs)) }));
  const zero = walk.map(() => 0);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 10, seed: LAYING + 1, w, h, title: { name: 'The Oasis Town', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: tiles.map((t) => (t === 1 ? 1 : 0)), start: { x: start[0], y: start[1], fx: PLAN.gate.f === 'y' ? 0 : -1, fy: PLAN.gate.f === 'y' ? -1 : 0 }, boss: { x: PLAN.lamp[0], y: PLAN.lamp[1] },
    rooms: PLAN.open.map(([x0, y0, x1, y1, k], i) => ({ id: i, x: x0, y: y0, w: x1 - x0, h: y1 - y0, kind: i === 0 ? 'start' : k === 6 ? 'boss' : 'normal', path: i })),
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: Object.keys(waits).map(Number), arena: null,
  }));
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({
    w, h, block: BLOCK, spots: { start, lamp: PLAN.lamp }, way: PLAN.way, roll: PLAN.roll, round: PLAN.round, pigeons: PLAN.pigeons, cats: LIFE.cats.map((q) => q.map(r2)), wash: LIFE.wash.map((q) => q.map(r2)), chart: chart.join(''), waits, stalls, bazaar: PLAN.bazaar,
    cloths: CLOTHS.map((c) => ({ a: c.a, b: c.b, w: c.w, sag: c.sag, seed: c.seed, weave: c.weave })), glows: shown.map((q) => q.map(r2)),
    glow_stalls: stalls.map((s) => [r2(s.x + (s.along === 'x' ? 0.84 : 0.475)), r2(s.y + (s.along === 'x' ? 0.475 : 0.84)), 1.57]),
  }));
  console.log(`data: ${monsters.length} monsters in ${PLAN.packs.length} packs; ${STALLS.length} stalls, ${CLOTHS.length} cloths, ${LIFE.cats.length} cats, ${LIFE.wash.length} lines of washing; ${penned} tiles penned in and closed; ${W.solids.length} solids, ${W.lamps.length} lights, ${shown.length} of ${W.glows.length} glows in sight; ${blocks().length} blocks`);
}

const t0 = Date.now(), all = !args.some((a) => ['--data', '--kit', '--blocks'].includes(a));
if (all || args.includes('--data')) data();
if ((all && !LAYING) || args.includes('--kit')) kit();
if (all || args.includes('--blocks')) await bake();
console.log(`made in ${Math.round((Date.now() - t0) / 1000)} s`);
void rnd;
