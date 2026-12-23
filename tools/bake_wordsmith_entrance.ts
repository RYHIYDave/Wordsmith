// THE WARPED WORDSMITH'S ENTRANCE, BAKED FOR GODOT (src/art/wordsmith_scene.ts, wordsmith_entrance.ts, wordsmith_fx.ts; played by
// godot/scripts/boss_cines/wsboss.gd). Pictures of its own, read as his arena is laid and let go of as the fight begins; nothing of his fight's files is opened.
//   npx tsx tools/bake_wordsmith_entrance.ts      (run again, the same bytes)
// Makes godot/assets/ws_entrance/<clip>.png (them), <clip>_lit.png (what the word's light falls on: grey, one byte a dot, laid out as <clip>.png is), fx.png, and
// scene.json: each clip's moments, each frame's place on its sheet and on the floor, and where the word, the hammer's head and the boar's eyes are in it.
// Then: godot --headless --path godot --import
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { headOfHammer, paintWork, tongs } from '../src/art/wordsmith_entrance';
import { paintBits } from '../src/art/new_mobs3';
import type { Bit } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { BLOW, BRAND, CLIPS, REACH, STAMP, TAP_AT, WORK_LONG, eyeOf, forefeet } from '../src/art/wordsmith_scene';
import { burst, dust, smoke } from '../src/art/wordsmith_fx';
import { add } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { rnd } from '../src/art/endless_splash';
import { chunk } from '../src/art/queen_perch';
import { crc32, encodePng } from './png.mjs';

const DIR = 'godot/assets/ws_entrance';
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
  console.log(`${file}: ${cuts.filter((c) => c).length} pictures, ${wide} x ${high}`);
  return at;
}
const r2 = (v: readonly number[]): number[] => v.map((n) => Math.round(n * 100) / 100);
const clips: Record<string, unknown> = {};
for (const [name, c] of Object.entries(CLIPS)) {
  const can = { w: Math.round(250 * c.K), h: Math.round(270 * c.K), ax: Math.round(125 * c.K), ay: Math.round(205 * c.K) };
  const cuts: (Cut | null)[] = [];
  const points: number[][] = [];
  for (const t of c.at) {
    const w = c.pose(t);
    const wd = c.word(w);
    const p = paintWork(w, c.view(t), c.K, can, add(wd.at, name.startsWith('blow') ? [0, 0, 6] : [0, 0, 0]), c.reach);
    cuts.push(cut(p.px, c.lit ? p.glow : undefined), c.near ? cut(p.near) : null);
    const spot = (v: V3): number[] => { const q = p.at(v); return [q[0] - can.ax, q[1] - can.ay]; };
    const o = p.at(wd.at), ac = p.at(add(wd.at, wd.across)), up = p.at(add(wd.at, wd.up));
    points.push(r2([...spot(wd.at), ac[0] - o[0], ac[1] - o[1], up[0] - o[0], up[1] - o[1], ...spot(w.armed || w.both ? wd.at : headOfHammer(w)), ...spot(eyeOf(w.boar, -1)), ...spot(eyeOf(w.boar, 1)), ...spot(forefeet(w.boar)), ...spot(w.waved ? w.jaws! : forefeet(w.boar))]));
  }
  const at = lay(name, cuts, !!c.lit);
  const box = (i: number): number[] => { const q = cuts[i]; return q ? [...at[i], q.w, q.h, q.x - can.ax, q.y - can.ay] : []; };
  clips[name] = { t: r2(c.at.map((t) => t * 10)).map((t) => t / 10), long: c.long, K: c.K, frames: c.at.map((_, i) => box(i * 2)), near: c.near ? c.at.map((_, i) => box(i * 2 + 1)) : [], points };
}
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
  const st = stage('front', 40, 40, { w: 80, h: 80 });
  const bits: Bit[] = [];
  const a = (i / 8) * Math.PI * 2;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  // (flat to the eye: along the screen is (1, 1, 0), up it is z)
  const way = (r: number): V3 => [0.61 * c * r, 0.61 * c * r, s * r];
  tongs((part, piece, shape) => bits.push({ part, piece, shape }), way(-11), way(11), st.eye, 0.7, 9);
  paintBits(st, bits, [0, 0, 0]);
  things.push(['tongs', { px: st.whole(null), ax: 40, ay: 40 }]);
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
