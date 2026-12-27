// THE GLADIATOR DRAWN ANEW, BAKED FOR THE GAME: godot/assets/first/gladiator/gladiator_anew.json and its sheets, laid out as the new heroes' loader reads them (godot/scripts/heroes/six_art.gd), one byte a dot;
// and beside them what his blows leave on the air (gladiator_air.png and .json, in colours), which godot/scripts/first/gladiator.gd lays over the fight.
//   npx tsx tools/first/gladiator_bake.ts paint <sides, as 0,1> <dir>     (four of these at once: gladiator_bake.sh)     then     ... join <dir>
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { deserialize, serialize } from 'node:v8';
import { GF_CANVAS as C, GF_SIDES } from '../../src/art/first/gladiator_bones';
import type { GfPosed, GfSide } from '../../src/art/first/gladiator_bones';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { SEEN, airOf } from '../../src/art/first/gladiator_blows';
import { camera } from '../../src/art/first/gladiator_paint';
import { add, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { him } from './gladiator_him';
import { png } from '../heroes6_gladiator_lib';

const DIR = 'godot/assets/first/gladiator/', G = 'gladiator_anew', SIDES: GfSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** A list: the move, which of its pictures (thirty a second), how fast they are shown, where its blow lands, whether it goes round. */
interface L { mv: string; f: number[]; fps: number; hit?: number; loop?: number; what?: 'R' | 'S'; stride?: number }
const every = (n: number, st = 1): number[] => { const o: number[] = []; for (let f = 0; f < n; f += st) o.push(f); return o; };
const PACE = 4.6, LISTS: Record<string, L> = {};
for (const [name, mv, st, more] of [
  ['stand', 'stand', 3, { loop: 0 }], ['run', 'run', 1, { loop: 0 }], ['town_stand', 'town_stand', 3, { loop: 0 }], ['town_walk', 'town_walk', 1, { loop: 0 }],
  ['tap1', 'tap1', 1, {}], ['tap2', 'tap2', 1, { what: 'S' }], ['tap3', 'tap3', 1, {}], ['tap1_home', 'tap1_home', 1, {}], ['tap2_home', 'tap2_home', 1, {}],
] as const) {
  const m = MOVES[mv];
  // (its last picture is the first of what follows it, and is left to that)
  if (m) LISTS[name] = { mv, f: every(m.n, st), fps: 30 / st, hit: m.hit, ...(name === 'run' || name === 'town_walk' ? { stride: m.stride ?? (PACE * m.n) / 30 } : {}), ...more };
}
const NAMES = Object.keys(LISTS), BLOWS = Object.keys(SEEN);
interface Pic { w: number; h: number; ax: number; ay: number; d: Uint32Array; own: string }
interface Painted { list: string; side: number; pics: Pic[]; tip: number[][]; root: number[][]; crest: number[][]; air: Pic[] }
const [what, a, b] = process.argv.slice(2), r1 = (v: number): number => Math.round(v * 10) / 10;

function cut(px: { w: number; h: number; d: ArrayLike<number> }, say: string): Pic {
  let x0 = C.w, y0 = C.h, x1 = -1, y1 = -1;
  for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (px.d[(y * C.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = x1 = C.ax; y0 = y1 = C.ay; }
  if (x0 <= 0 || y0 <= 0 || x1 >= C.w - 1 || y1 >= C.h - 1) throw new Error(`${say}: cut by its own canvas`);
  // (two dots to one of the game's: its corner and its size are even)
  x0 -= (C.ax - x0) & 1; y0 -= (C.ay - y0) & 1;
  const w = (x1 - x0 + 2) & ~1, h = (y1 - y0 + 2) & ~1, d = new Uint32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * C.w + x + x0) * 4; d[y * w + x] = px.d[i + 3] ? ((px.d[i + 3] << 24) | (px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]) >>> 0 : 0; }
  return { w, h, ax: C.ax - x0, ay: C.ay - y0, d, own: createHash('md5').update(d).update(`${w}x${h}:${C.ax - x0}:${C.ay - y0}`).digest('hex') };
}
function paint(name: string, side: number): Painted {
  const l = LISTS[name], m = MOVES[l.mv], S = SIDES[side], cam = camera(GF_SIDES[S], 0, 0, C.w, C.h), out: Painted = { list: name, side, pics: [], tip: [], root: [], crest: [], air: [] };
  const at = (p: V3): number[] => { const [x, y] = cam.at(p); return [r1(x / 2), r1(y / 2)]; };
  const ends = (p: GfPosed): readonly [V3, V3] => (l.what === 'S' && p.shield ? [p.shield.c, add(p.shield.c, mul(p.shield.up, p.shield.r))] : p.swords.length ? [p.swords[0].guard, p.swords[0].tip] : [p.s.elbowR, p.s.handR]);
  for (const f of l.f) {
    const p = poseAt(m, f), d = him(m, f, S), [root, tip] = ends(p);
    out.pics.push(cut(d.px, `${name} ${S} ${f}`));
    out.tip.push(at(tip)); out.root.push(at(root)); out.crest.push(at(add(add(p.s.head, mul(p.s.face[2], 17)), mul(p.s.face[0], -4))));
    if (SEEN[name] && f >= (m.hit as number) && f < (m.hit as number) + SEEN[name]) out.air.push(cut(airOf(name, f, S, d.z), `${name} ${S} ${f}, the air`));
  }
  return out;
}
const TAB = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (q: Uint8Array): number => { let c = 0xffffffff; for (const x of q) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
/** Eight bits of grey a dot. */
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc(h * (w + 1)); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const chunk = (t: string, q: Buffer): Buffer => { const o = Buffer.alloc(q.length + 12); o.writeUInt32BE(q.length); o.write(t, 4, 'latin1'); q.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + q.length)), 8 + q.length); return o; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
/** Laid row under row, the tallest first, on sheets `wide` broad: [sheet, x, y] of each. */
function rows(pics: readonly Pic[], wide: number, most = 2048): { at: number[][]; tall: number[] } {
  const at: number[][] = [], tall: number[] = [];
  let x = 0, y = 0, row = 0;
  for (const i of pics.map((_, k) => k).sort((p, q) => pics[q].h - pics[p].h || p - q)) {
    const q = pics[i];
    if (x + q.w > wide) { x = 0; y += row; row = 0; }
    if (y + q.h > most) { tall.push(y + row); x = y = row = 0; }
    at[i] = [tall.length, x, y];
    x += q.w; row = Math.max(row, q.h);
  }
  tall.push(y + row);
  return { at, tall };
}
/** The same picture only once. */
function once(all: readonly Pic[]): { own: Pic[]; of: (p: Pic) => number } { const own: Pic[] = [], seen = new Map<string, number>(); for (const p of all) if (!seen.has(p.own)) seen.set(p.own, own.push(p) - 1); return { own, of: (p) => seen.get(p.own) as number }; }

if (what === 'paint') {
  mkdirSync(b, { recursive: true });
  for (const v of a.split(',').map(Number)) { const t0 = Date.now(), all = NAMES.map((n) => paint(n, v)); writeFileSync(`${b}/${v}`, serialize(all)); console.log(`${SIDES[v]}: ${all.reduce((s, p) => s + p.pics.length + p.air.length, 0)} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`); }
} else {
  const sides = SIDES.map((_, v) => deserialize(readFileSync(`${a}/${v}`)) as Painted[]);
  const count = new Map<number, number>();
  for (const s of sides) for (const p of s) for (const q of p.pics) for (const c of q.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
  const order = [...count].sort((p, q) => q[1] - p[1]).map((p) => p[0]);
  if (order.length > 255) throw new Error(`${order.length} colours: more than a byte holds`);
  const place = new Map(order.map((c, i) => [c, i + 1])), inks = new Uint8Array(1024);
  order.forEach((c, i) => inks.set([(c >>> 16) & 255, (c >>> 8) & 255, c & 255, c >>> 24], (i + 1) * 4));
  mkdirSync(DIR, { recursive: true });
  for (const f of readdirSync(DIR)) if (f.startsWith('gladiator') && !f.endsWith('.import')) rmSync(DIR + f);
  const { own, of } = once(sides.flatMap((s) => s.flatMap((p) => p.pics))), lay = rows(own, 2048), parts: object[] = [], partAt = new Map<string, number>();
  const partOf = (q: Pic): number => { const ax = q.ax / 2, ay = q.ay / 2, p = { w: q.w / 2, h: q.h / 2, ax, ay, density: 2, aura: { x: ax, y: ay - 19, r: 28, color: '#28dcf0', a: 0.2 } }, k = JSON.stringify(p); if (!partAt.has(k)) partAt.set(k, parts.push(p) - 1); return partAt.get(k) as number; };
  let disk = 0, held = 0;
  const sheets = lay.tall.map((h, s) => { const d = new Uint8Array(2048 * h); own.forEach((q, i) => { if (lay.at[i][0] === s) for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.d[y * q.w + x]; if (c) d[(lay.at[i][2] + y) * 2048 + lay.at[i][1] + x] = place.get(c) as number; } }); const o = grey(2048, h, d), f = `${G}-${s}.png`; writeFileSync(DIR + f, o); disk += o.length; held += 2048 * h; return f; });
  writeFileSync(`${DIR}${G}-inks.png`, png(256, 1, inks));
  const at: number[] = [], lists: Record<string, Record<string, unknown>> = {}, r3 = (v: number): number => Math.round(v * 1000) / 1000;
  sides.forEach((s, v) => s.forEach((p, l) => {
    const q = LISTS[p.list], o = (lists[p.list] ??= { at: l, n: q.f.length, fps: q.fps, secs: r3(q.f.length / q.fps), hit: q.hit === undefined ? null : r3(q.hit / 30), loop: q.loop ?? null, ...(q.stride ? { stride: r3(q.stride) } : {}), tip: [], root: [], crest: [] });
    (o.tip as unknown[]).push(p.tip); (o.root as unknown[]).push(p.root); (o.crest as unknown[]).push(p.crest);
    p.pics.forEach((x, i) => at.push(v, l, i, of(x)));
  }));
  const lens = SIDES.map(() => NAMES.map((n) => LISTS[n].f.length)), old = JSON.parse(readFileSync('godot/assets/heroes/gladiator_anew.json', 'utf8'));
  const frames = own.map((q, i) => [...lay.at[i], q.w, q.h, partOf(q)]);
  writeFileSync(`${DIR}${G}.json`, JSON.stringify({ mark: 'anew', group: G, sheets, frames, parts, names: Object.fromEntries(NAMES.map((n, i) => [n, i])), keys: [{ cls: 'gladiator', place: 'dungeon', vet: false, lens, at }], packs: [], lists, things: old.things }));
  // --- THE AIR: each blow, side, picture from the landing on: [x, y, w, h, how far his foot is right of its corner and under it]
  const air = once(sides.flatMap((s) => s.flatMap((p) => p.air))), al = rows(air.own, 2048, 4096), T = { w: 2048, h: al.tall[0], d: new Uint8ClampedArray(2048 * al.tall[0] * 4) };
  air.own.forEach((q, i) => { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.d[y * q.w + x]; if (c) T.d.set([(c >>> 16) & 255, (c >>> 8) & 255, c & 255, 255], ((al.at[i][2] + y) * T.w + al.at[i][1] + x) * 4); } });
  const ap = png(T.w, T.h, T.d); writeFileSync(`${DIR}gladiator_air.png`, ap); disk += ap.length;
  writeFileSync(`${DIR}gladiator_air.json`, JSON.stringify(Object.fromEntries(BLOWS.map((n) => [n, { hit: MOVES[n].hit, at: sides.map((s) => (s.find((p) => p.list === n) as Painted).air.map((q) => { const i = air.of(q); return [al.at[i][1], al.at[i][2], q.w, q.h, q.ax, q.ay]; })) }]))));
  console.log(`BAKED: ${order.length} colours, ${own.length} pictures on ${sheets.length} sheets (${(held / 1e6).toFixed(1)} MB held at a byte a dot), the air ${air.own.length} pictures, ${((T.w * T.h * 4) / 1e6).toFixed(1)} MB; ${(disk / 1e6).toFixed(2)} MB on disk`);
}
