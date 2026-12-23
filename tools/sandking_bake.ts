// THE KING OF THE OPEN DUNES, BAKED FOR THE GAME: one byte a dot (its colour's place in one palette of his own, laid on by a shader),
// a sheet or more for each move from each side (so that the game holds one move of one side at a time), 15 pictures a second but for
// his strikes and landings; his thrown sand apart, once, for every side (its half behind him and its half before him).
//   npx tsx tools/sandking_bake.ts <out dir> <part> <parts>     the pictures (run the parts side by side): raw sheets and part<n>.json
//   npx tsx tools/sandking_bake.ts <out dir> join               then: sandking.json (baked_figure.gd's own form), sandking_fx.json, sandking_pal.png
import { deflateSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { paintSandking, skPalette, skStage } from '../src/art/sandking';
import type { SkPose, Spray } from '../src/art/sandking';
import { RIPPLE_PICS, SK_FIGHT, SK_MOVES, WALK, ripplePic } from '../src/art/sandking_moves';
import { EIGHT_ORDER } from '../src/art/sides';
import type { MoreSide } from '../src/art/sides_more';

const [out, what, of] = process.argv.slice(2);
const CAN = { w: 1500, h: 1060, ax: 750, ay: 600 };
const PAL = skPalette();
const INDEX = new Map(PAL.map((c, i) => [parseInt(c.slice(1), 16), i + 2]));
const SHEET = 2048;
interface Pic { x: number; y: number; w: number; h: number; d: Uint8Array; lights: { x: number; y: number; r: number; color: string; a: number }[] }
function indexed(px: { d: Uint8ClampedArray | Uint8Array; w: number; h: number }, keep?: (k: number) => boolean): Pic | null {
  let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  const d = px.d;
  for (let y = 0, k = 0; y < px.h; y++) for (let x = 0; x < px.w; x++, k++) if (d[k * 4 + 3] && (!keep || keep(k))) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  // (on whole game pixels, so that what stands still is laid down alike from picture to picture)
  x0 &= ~1; y0 &= ~1;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = (y + y0) * px.w + x + x0, i = k * 4;
    if (!d[i + 3] || (keep && !keep(k))) continue;
    if (d[i + 3] < 255) { o[y * w + x] = 1; continue; }
    const v = INDEX.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    if (v === undefined) throw new Error(`a colour not in his palette: ${d[i]},${d[i + 1]},${d[i + 2]}`);
    o[y * w + x] = v;
  }
  return { x: x0, y: y0, w, h, d: o, lights: [] };
}
/** Pictures laid on sheets, row by row, tallest first; [sheet, x, y] of each. */
function packed(pics: Pic[]): { sheets: { w: number; h: number; d: Uint8Array }[]; at: [number, number, number][] } {
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h);
  const at: [number, number, number][] = [], sizes: { w: number; h: number }[] = [];
  let s = 0, x = 0, y = 0, row = 0, wide = 0;
  const done = (): void => { sizes[s] = { w: wide, h: y + row }; };
  for (const i of order) {
    const q = pics[i];
    if (x + q.w + 1 > SHEET) { x = 0; y += row + 1; row = 0; }
    if (y + q.h > SHEET) { row = 0; y -= 1; done(); s++; x = 0; y = 0; wide = 0; }
    at[i] = [s, x, y];
    x += q.w + 1; row = Math.max(row, q.h); wide = Math.max(wide, x);
  }
  done();
  const sheets = sizes.map((z) => ({ ...z, d: new Uint8Array(z.w * z.h) }));
  pics.forEach((q, i) => { const [n, X, Y] = at[i], S = sheets[n]; for (let r = 0; r < q.h; r++) S.d.set(q.d.subarray(r * q.w, (r + 1) * q.w), (Y + r) * S.w + X); });
  return { sheets, at };
}
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
function png(w: number, h: number, d: Uint8Array, type: 0 | 6): Uint8Array {
  const bpp = type === 0 ? 1 : 4;
  const chunk = (t: string, b: Uint8Array): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); o.set(b, 8); let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o; };
  const raw = Buffer.alloc((w * bpp + 1) * h);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * w * bpp, (y + 1) * w * bpp), y * (w * bpp + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = type;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', new Uint8Array(0))]);
}

// HIS LISTS: which move, how many of its frames (30 to the second), which of them are painted (the others show the one before)
interface List { name: string; move: keyof typeof SK_MOVES; from: number; to: number; sides: MoreSide[]; step: number; fast: [number, number][]; sand?: boolean }
const ALL8 = EIGHT_ORDER as unknown as MoreSide[], TWO: MoreSide[] = ['front', 'frontL'];
const F = SK_FIGHT;
export const LISTS: List[] = [
  { name: 'idle', move: 'stand', from: 0, to: 59, sides: ALL8, step: 3, fast: [] },
  { name: 'walk', move: 'walk', from: 0, to: 32, sides: ALL8, step: 2, fast: [] },
  { name: 'tail', move: 'tail', from: 0, to: 92, sides: ALL8, step: 2, fast: [[F.tail.top, F.tail.hit + 2]] },
  { name: 'snap', move: 'snap', from: 0, to: 62, sides: ALL8, step: 2, fast: [[F.snap.top, F.snap.hit + 2]] },
  { name: 'thrust', move: 'thrust', from: 0, to: 55, sides: ALL8, step: 2, fast: [[F.thrust.top, F.thrust.hit + 3]] },
  { name: 'sweep', move: 'sweep', from: 0, to: 88, sides: ALL8, step: 2, fast: [[24, 36]] },
  { name: 'hurt', move: 'hurt', from: 0, to: 20, sides: ALL8, step: 2, fast: [[0, 2]] },
  { name: 'burrow', move: 'burrow', from: 0, to: 51, sides: TWO, step: 2, fast: [] },
  { name: 'comeup', move: 'comeup', from: F.comeup.out, to: 62, sides: TWO, step: 2, fast: [[F.comeup.out, F.comeup.hit + 3], [22, 30]] },
  { name: 'die', move: 'death', from: 0, to: F.death.cover, sides: TWO, step: 2, fast: [[19, 24], [51, 57]] },
  { name: 'sink', move: 'death', from: F.death.cover + 1, to: F.death.end, sides: TWO, step: 3, fast: [], sand: true },
];
const painted = (l: List, f: number): boolean => (f - l.from) % l.step === 0 || f === l.to || l.fast.some(([a, b]) => f >= a && f <= b);

// HIS SAND, once for every side: a move's thrown sand about a place of it, its half beyond that place and its half before it
interface Sand { name: string; frames: number; step: number; pose: (f: number) => SkPose; c: [number, number]; halves: boolean }
const only = (P: SkPose, c: [number, number]): SkPose => ({ ...P, curtain: [], pour: 0, x: c[0], y: c[1] });
const puff = (up: number, r: number, seed: number, grains: number): ((f: number) => SkPose) => (f) => ({ ...SK_MOVES.stand.pose(0), ground: undefined, heap: [], spray: [{ c: [0, 0, 0], r, up, front: up * 0.8, lean: 0.7, grains, seed, t: f / 30, life: 0.34 } as Spray] });
const strikePose = (f: number): SkPose => SK_MOVES.tail.pose(Math.min(92, F.tail.hit + f));
export const SANDS: Sand[] = [
  { name: 'strike', frames: 40, step: 2, pose: strikePose, c: [F.tail.at, 0], halves: true },
  { name: 'dive', frames: 56, step: 2, pose: (f) => SK_MOVES.burrow.pose(f + 1), c: [F.burrow.hole, 0], halves: true },
  { name: 'up', frames: 48, step: 3, pose: (f) => SK_MOVES.comeup.pose(F.comeup.out + 1 + f), c: [-14, 0], halves: true },
  { name: 'clamp', frames: 14, step: 2, pose: (f) => { const P = SK_MOVES.snap.pose(F.snap.hit + f); return { ...P, spray: P.spray!.slice(0, 1) }; }, c: [336, 0], halves: false },
  { name: 'gust0', frames: 12, step: 2, pose: puff(104, 24, 11, 12), c: [0, 0], halves: false },
  { name: 'gust1', frames: 12, step: 2, pose: puff(92, 30, 12, 12), c: [0, 0], halves: false },
  { name: 'gust2', frames: 12, step: 2, pose: puff(78, 26, 13, 12), c: [0, 0], halves: false },
  { name: 'foot', frames: 12, step: 2, pose: puff(40, 15, 14, 16), c: [0, 0], halves: false },
];
const sub = <T,>(a: T[], n: number, of: number): T[] => a.filter((_, i) => i % of === n);

if (what !== 'join') {
  const part = Number(what), parts = Number(of);
  const res: Record<string, unknown>[] = [];
  // (the biggest first, dealt round)
  const jobs: ({ l: List; side: MoreSide } | { s: Sand } | { ripple: number })[] = [
    ...LISTS.flatMap((l) => l.sides.map((side) => ({ l, side }))).sort((a, b) => (b.l.to - b.l.from) / b.l.step - (a.l.to - a.l.from) / a.l.step),
    ...SANDS.map((s) => ({ s })), ...Array.from({ length: 4 }, (_, i) => ({ ripple: i })),
  ];
  for (const j of sub(jobs, part, parts)) {
    const pics: Pic[] = [], names: string[] = [];
    const st = skStage('l' in j ? j.side : 'front', CAN);
    let key = '';
    const extra: Record<string, unknown> = {};
    if ('l' in j) {
      const { l, side } = j, m = SK_MOVES[l.move], at: number[] = [];
      key = `${l.name}-${side}`;
      for (let f = l.from; f <= l.to; f++) {
        if (painted(l, f)) {
          const P = m.pose(f);
          const f1 = paintSandking({ ...P, spray: [], curtain: [], heap: l.sand ? P.heap : [] }, side, CAN);
          const q = indexed(f1.px) ?? { x: CAN.ax, y: CAN.ay, w: 1, h: 1, d: new Uint8Array(1), lights: [] };
          q.lights = f1.lights.filter((v) => v.r >= 24);
          pics.push(q);
        }
        at.push(pics.length - 1);
      }
      Object.assign(extra, { list: l.name, side, at });
    } else if ('s' in j) {
      const { s } = j;
      key = `sand-${s.name}`;
      const mid = st.near([s.c[0], s.c[1], 0]), C = st.at([s.c[0], s.c[1], 0]);
      const frames: number[][] = [];
      for (let f = 0; f < s.frames; f += s.step) {
        const P = s.pose(f);
        const g = paintSandking(only(P, s.c), 'front', CAN, false);
        const row: number[] = [];
        for (const half of s.halves ? [0, 1] : [0]) {
          const q = indexed(g.px, s.halves ? (k) => {
            // (which half: by where on the ground it was thrown from: a place's nearness less what its height adds)
            const y = Math.floor(k / CAN.w) + 0.5 - C[1];
            const z = g.near[k] - mid; // (near = 0.612 ahead + 0.5 up; down the screen = 0.408 ahead - up)
            return (z + 0.5 * y > 0) === (half === 1);
          } : undefined);
          if (q) { row.push(pics.length); pics.push(q); } else row.push(-1);
        }
        frames.push(row);
      }
      Object.assign(extra, { sand: s.name, step: s.step, frames, ax: Math.round(C[0]), ay: Math.round(C[1]) });
    } else {
      key = `sand-ripple${j.ripple}`;
      const frames: number[][] = [];
      for (let k = 0; k < 4; k++) for (let i = 0; i < RIPPLE_PICS; i++) {
        const g = paintSandking(ripplePic((j.ripple * 4 + k) * 22.5, i), 'front', CAN, 'took');
        frames.push([pics.length]); pics.push(indexed(g.px) as Pic);
      }
      Object.assign(extra, { sand: `ripple${j.ripple}`, step: 1, frames, ax: CAN.ax, ay: CAN.ay });
    }
    const { sheets, at } = packed(pics);
    sheets.forEach((z, n) => writeFileSync(`${out}/sandking-${key}-${n}.png`, png(z.w, z.h, z.d, 0)));
    res.push({ key, ...extra, sheets: sheets.map((z, n) => ({ file: `sandking-${key}-${n}.png`, w: z.w, h: z.h })), pics: pics.map((q, i) => ({ s: at[i][0], x: at[i][1], y: at[i][2], w: q.w, h: q.h, ox: q.x, oy: q.y, lights: q.lights.map((v) => ({ x: +((v.x - q.x) / 2).toFixed(1), y: +((v.y - q.y) / 2).toFixed(1), r: +(v.r / 2).toFixed(1), color: v.color, a: +(v.a * 0.6).toFixed(2) })) })) });
    void names;
  }
  writeFileSync(`${out}/part${part}.json`, JSON.stringify(res));
} else {
  const parts = Number(of);
  const all = Array.from({ length: parts }, (_, i) => JSON.parse(readFileSync(`${out}/part${i}.json`, 'utf8'))).flat() as any[];
  // his figure, in baked_figure.gd's own form (`groups`: the sheets each side's list lies on)
  const sheets: string[] = [], frames: number[][] = [], partsOut: unknown[] = [], groups: Record<string, number[]> = {}, at: number[] = [];
  const lens = Array.from({ length: 8 }, () => LISTS.map(() => 0));
  let raw = 0;
  for (const g of all.filter((q) => q.list)) {
    const li = LISTS.findIndex((l) => l.name === g.list), si = ALL8.indexOf(g.side), s0 = sheets.length, f0 = frames.length;
    groups[`${si}:${li}`] = g.sheets.map((z: any, n: number) => { sheets.push(z.file); raw += z.w * z.h; return s0 + n; });
    for (const q of g.pics) { frames.push([s0 + q.s, q.x, q.y, q.w, q.h, partsOut.length]); partsOut.push({ w: q.w / 2, h: q.h / 2, ax: (CAN.ax - q.ox) / 2, ay: (CAN.ay - q.oy) / 2, density: 2, ...(q.lights.length ? { lights: q.lights } : {}) }); }
    lens[si][li] = g.at.length;
    g.at.forEach((i: number, f: number) => at.push(si, li, f, f0 + i));
  }
  writeFileSync(`${out}/sandking.json`, JSON.stringify({ mark: 1, figure: 'sandking', sheets, frames, parts: partsOut, lens, at, groups }));
  const U = 32 / Math.sqrt(2 / 3);
  const fx = { tile: +U.toFixed(3), fight: F, walk: WALK, lists: LISTS.map((l) => ({ name: l.name, fps: 30, from: l.from, n: l.to - l.from + 1 })), sands: Object.fromEntries(all.filter((q) => q.sand).map((g) => [g.sand, { step: g.step, sheets: g.sheets.map((z: any) => z.file), frames: g.frames.map((r: number[]) => r.map((i) => (i < 0 ? null : [g.pics[i].s, g.pics[i].x, g.pics[i].y, g.pics[i].w, g.pics[i].h, g.pics[i].ox - g.ax, g.pics[i].oy - g.ay]))) }])) };
  writeFileSync(`${out}/sandking_fx.json`, JSON.stringify(fx));
  const p = new Uint8Array(256 * 4);
  PAL.forEach((c, i) => p.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)).concat([255]), (i + 2) * 4));
  p.set([255, 0x4f, 0x8a, 110], 4);
  writeFileSync(`${out}/sandking_pal.png`, png(256, 1, p, 6));
  // what it weighs: in memory (a byte a dot), each move of its biggest side
  const by: Record<string, number> = {};
  for (const g of all) { const n = g.sheets.reduce((a: number, z: any) => a + z.w * z.h, 0) / 1e6, k = g.list ?? `sand ${g.sand}`; by[k] = Math.max(by[k] ?? 0, +n.toFixed(2)); }
  console.log(PAL.length, 'colours;', all.length, 'groups;', sheets.length, 'sheets;', frames.length, 'pictures;', (raw / 1e6).toFixed(1), 'MB raw, him; MB in memory, a move of one side:', JSON.stringify(by));
}
