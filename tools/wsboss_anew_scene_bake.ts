// THE WARPED WORDSMITH'S ENTRANCE WITH HIM PAINTED ANEW, BAKED FOR GODOT: as tools/bake_wordsmith_entrance.ts bakes it with today's (the same files, names and places in
// scene.json), out of src/art/wsboss_anew_scene.ts, into godot/assets/ws_entrance_anew/:  npx tsx tools/wsboss_anew_scene_bake.ts   (four clips at a time)
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { headAt } from '../src/art/endless_boss';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { IRON7 } from '../src/art/wsboss_anew';
import { boarHead } from '../src/art/wsboss_anew_moves';
import { carried, headOfHammerN, paintWorkN, shortTongs, workN } from '../src/art/wsboss_anew_scene';
import { stage } from '../src/art/skin';
import { BLOW, BRAND, CLIPS, REACH, STAMP, TAP_AT, WORK_LONG, forefeet } from '../src/art/wordsmith_scene';
import { burst, dust, smoke } from '../src/art/wordsmith_fx';
import { add } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { rnd } from '../src/art/endless_splash';
import { chunk } from '../src/art/queen_perch';
import { crc32, encodePng } from './png.mjs';

const DIR = 'godot/assets/ws_entrance_anew';
mkdirSync(DIR, { recursive: true });
const WIDE = 2048;
let raw = 0;
/** A grey picture: one byte a dot, in the file and in the phone's memory. */
function grey(w: number, h: number, v: Uint8Array): Buffer {
  const part = (type: string, data: Buffer): Buffer => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head[8] = 8;
  const rows = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) rows.set(v.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', head), part('IDAT', deflateSync(rows, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
interface Cut { px: Px; lit?: Px; x: number; y: number; w: number; h: number }
/** What is painted of a picture, cut to its edges. */
function cut(px: Px, lit?: Px): Cut | null {
  let [x0, y0, x1, y1] = [px.w, px.h, 0, 0];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  if (x1 <= x0) return null;
  if (x0 === 0 || y0 === 0 || x1 === px.w || y1 === px.h) throw new Error(`cut by its canvas: ${x0} ${y0} ${x1} ${y1} of ${px.w} ${px.h}`);
  return { px, lit, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}
/** Laid in rows on one sheet, the tallest first. */
function lay(file: string, cuts: (Cut | null)[], lit: boolean): number[][] {
  const at: number[][] = cuts.map(() => [0, 0]);
  let [x, y, row, wide] = [0, 0, 0, 0];
  for (const i of cuts.map((_, k) => k).filter((k) => cuts[k]).sort((a, b) => cuts[b]!.h - cuts[a]!.h || a - b)) {
    const c = cuts[i]!;
    if (x + c.w > WIDE) { y += row; x = 0; row = 0; }
    at[i] = [x, y];
    x += c.w;
    row = Math.max(row, c.h);
    wide = Math.max(wide, x);
  }
  const high = y + row;
  if (high > 4096) throw new Error(`${file}: ${high} high`);
  const px = new Px(wide, high);
  const g = new Uint8Array(wide * high);
  cuts.forEach((c, i) => {
    if (!c) return;
    for (let r = 0; r < c.h; r++) for (let q = 0; q < c.w; q++) {
      const a = ((c.y + r) * c.px.w + c.x + q) * 4, b = (at[i][1] + r) * wide + at[i][0] + q;
      px.d.set(c.px.d.subarray(a, a + 4), b * 4);
      if (c.lit) g[b] = c.lit.d[a];
    }
  });
  writeFileSync(`${DIR}/${file}.png`, Buffer.from(encodePng(wide, high, px.d)));
  raw += wide * high * 4;
  if (lit) { writeFileSync(`${DIR}/${file}_lit.png`, grey(wide, high, g)); raw += wide * high; }
  console.log(`${file}: ${cuts.filter((c) => c).length} pictures, ${wide} x ${high}, ${((wide * high * (lit ? 5 : 4)) / 1048576).toFixed(1)} MB`);
  return at;
}
const r2 = (v: readonly number[]): number[] => v.map((n) => Math.round(n * 100) / 100);
/** How close each clip is painted: it is seen no closer (boss_cines/wsboss.gd cam, on the greater pair a sixth further off). */
const CLOSE: Record<string, number> = { close: 1.85, blow1: 1.5, blow2: 1.5, blow3: 1.5, brand: 1.6 };
const only = process.argv.find((q) => q.startsWith('clip='))?.slice(5);
if (only) {
  const name = only, c = { ...CLIPS[name], K: CLOSE[name] ?? 1 };
  const can = { w: Math.round(420 * c.K), h: Math.round(400 * c.K), ax: Math.round(210 * c.K), ay: Math.round(320 * c.K) };
  const cuts: (Cut | null)[] = [], points: number[][] = [];
  for (const t of c.at) {
    const w = c.pose(t), W = workN(w), B = W.M.boar!, wd0 = c.word(w), brow = name === 'brand' || name === 'stamp', wd = { ...wd0, at: carried(w, B, wd0.at, brow) }, H = boarHead(B);
    const p = paintWorkN(name, c, t, can, add(wd.at, name.startsWith('blow') ? [0, 0, 6] : [0, 0, 0]));
    cuts.push(cut(p.px, c.lit ? p.glow : undefined), c.near ? cut(p.near) : null);
    const spot = (v: V3): number[] => { const q = p.at(v); return [q[0] - can.ax, q[1] - can.ay]; }, o = p.at(wd.at), ac = p.at(add(wd.at, wd.across)), up = p.at(add(wd.at, wd.up)), ff = forefeet(w.boar);
    points.push(r2([...spot(wd.at), ac[0] - o[0], ac[1] - o[1], up[0] - o[0], up[1] - o[1], ...spot(w.armed || w.both ? wd.at : headOfHammerN(W, wd.at)), ...spot(H.at(7.9, -5.6, -0.6)), ...spot(H.at(7.9, 5.6, -0.6)), ...spot([ff[0] * 1.25, ff[1] * 1.25, 0]), ...spot(w.jaws ? carried(w, B, w.jaws, brow) : wd.at)]));
  }
  void headAt;
  const at = lay(name, cuts, !!c.lit), box = (i: number): number[] => { const q = cuts[i]; return q ? [...at[i], q.w, q.h, q.x - can.ax, q.y - can.ay] : []; };
  writeFileSync(`${DIR}/_${name}.json`, JSON.stringify({ mem: raw, clip: { t: r2(c.at.map((t) => t * 10)).map((t) => t / 10), long: c.long, K: c.K, frames: c.at.map((_, i) => box(i * 2)), near: c.near ? c.at.map((_, i) => box(i * 2 + 1)) : [], points } }));
  process.exit(0);
}
const names = Object.keys(CLIPS), queue = [...names];
await Promise.all(Array.from({ length: 4 }, async () => { for (let n = queue.pop(); n; n = queue.pop()) { const q = n; await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `clip=${q}`], { stdio: 'inherit' }).on('exit', (e) => (e ? no(new Error(q)) : ok())); }); } }));
const clips: Record<string, unknown> = {};
for (const n of names) { const f = `${DIR}/_${n}.json`, j = JSON.parse(readFileSync(f, 'utf8')); clips[n] = j.clip; raw += j.mem; rmSync(f); }
// THE FIRE, THE SMOKE, THE DUST, AND THE STONE BROKEN OUT OF THE FLOOR (a mountain's piece, art/queen_perch.ts, in this place's dark)
const things: [string, { px: Px; ax: number; ay: number }][] = [];
[0.4, 0.7, 1].forEach((s, n) => [0, 1].forEach((f) => things.push([`burst${n}`, burst(f, s, 31 + n * 7)])));
for (let i = 0; i < 9; i++) things.push(['smoke', smoke((i + 0.6) / 9)]);
for (let i = 0; i < 7; i++) things.push(['dustFar', dust(false, (i + 0.4) / 7)]);
for (let i = 0; i < 7; i++) things.push(['dustNear', dust(true, (i + 0.4) / 7)]);
[17, 12, 9, 6].forEach((r, k) => {
  const c = chunk(k + 1, r);
  for (let i = 0; i < c.px.d.length; i += 4) { c.px.d[i] *= 0.62; c.px.d[i + 1] *= 0.58; c.px.d[i + 2] *= 0.72; }
  things.push(['stone', c]);
});
// (his tongs, let go of as the boar comes down: turning over in the air)
for (let i = 0; i < 8; i++) {
  const can = { w: 100, h: 100, ax: 50, ay: 50 }, st = stage('front', 50, 50, can), b = new Solid7(), a = (i / 8) * Math.PI * 2, [c, s] = [Math.cos(a), Math.sin(a)];
  // (flat to the eye: along the screen is (1, 1, 0), up it is z)
  const way = (r: number): V3 => [0.61 * c * r, 0.61 * c * r, s * r];
  shortTongs(b, b.stuff({ ramp: IRON7, gain: 1.6, lift: 0, edge: true }), { g: way(-13), j: way(13), open: 0.7, tail: 10 }, st.eye, null);
  things.push(['tongs', { px: paint7(b, st, [], 100, 100, null).px, ax: 50, ay: 50 }]);
}
const pad = (q: Px): Px => { const o = new Px(q.w + 2, q.h + 2); for (let y = 0; y < q.h; y++) o.d.set(q.d.subarray(y * q.w * 4, (y + 1) * q.w * 4), ((y + 1) * o.w + 1) * 4); return o; };
const fc = things.map(([, h]) => cut(pad(h.px)));
const fa = lay('fx', fc, false);
const fx: Record<string, number[][]> = {};
things.forEach(([name, h], i) => { const q = fc[i]!; (fx[name] ??= []).push(r2([...fa[i], q.w, q.h, q.x - 1 - h.ax, q.y - 1 - h.ay])); });
// (THE FLOOR'S FLAGS, as art/final_arena.ts flagAt lays them: so many to a ring, and how far round the first begins; so that whole stones jump)
const flags = Array.from({ length: 7 }, (_, ring) => { const n = 16 + ring * 5; return [n, Math.round(rnd(ring, 1, 512) * n * 1e4) / 1e4]; });
writeFileSync(`${DIR}/scene.json`, JSON.stringify({ clips, fx, flags, times: { BLOW, BRAND, REACH, STAMP, TAP_AT, WORK_LONG } }));
console.log(`${(raw / 1048576).toFixed(1)} MB in memory`);
