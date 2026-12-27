// THE CULT ANEW BAKED FOR THE GAME (src/art/cult_anew.ts, cult_moves.ts), as the salt flat's three are: one byte a dot, a list of colours
// beside it (godot/scripts/dunefolk/ink.gd gives them back), into godot/assets/cult/: cult_<who><look>.json, its sheet(s), its colours.
//   node --import tsx tools/godot_bake_cult.ts <cultist|dagger|priest> <0|1|2> ; keyblade 3 ; keyflame 4 ; ... extra ; ... lists
// Each figure's lists of colours: -pal, as it lives; -d1-pal and -d2-pal, fallen a moment ago, and for good; the Flame's -low-pal, his fires low.
// `extra`: the tongues of the Flame's fires, and the great key as it flies.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { CULT_CANVAS, KIN_CANVAS, KIN_LOOK, SIZE, TONGUE, paintCult, tongue } from '../src/art/cult_anew';
import type { CuDrawn, Who } from '../src/art/cult_anew';
import { cultLists, poseOf } from '../src/art/cult_moves';
import { Fig } from '../src/art/desert_kit';
import { greatKey } from '../src/art/cult_keys';
import { light, shadeOf3 } from '../src/art/cult_light';
import type { RGB } from '../src/art/cult_light';
import { IRON_KEY } from '../src/art/cult_anew';
import { encodePng } from './png.mjs';

const [who, lk] = process.argv.slice(2) as [Who, string];
const dir = path.resolve('godot/assets/cult');
fs.mkdirSync(dir, { recursive: true });
if ((who as string) === 'lists') {
  const o: Record<string, object> = {};
  for (const w of ['cultist', 'dagger', 'priest', 'keyblade', 'keyflame'] as Who[]) for (const l of KIN_LOOK[w] ? [KIN_LOOK[w]] : [0, 1, 2]) o[`cult_${w}${l}`] = { sides: KIN_LOOK[w] ? 8 : 4, lists: Object.entries(cultLists(w)).map(([name, c]) => ({ name, fps: c.fps })) };
  fs.writeFileSync(`${dir}/lists.json`, JSON.stringify(o));
  process.exit(0);
}
if ((who as string) === 'extra') {
  // (the tongues: a row a size, its kinds and their pictures along it)
  const { w, h, kinds, sizes, frames } = TONGUE;
  const W = w * kinds * frames, d = Buffer.alloc(W * h * sizes * 4);
  for (let s = 0; s < sizes; s++) for (let k = 0; k < kinds; k++) for (let f = 0; f < frames; f++) { const t = tongue(k, s, f); for (let y = 0; y < h; y++) Buffer.from(t.d.buffer, t.d.byteOffset, t.d.byteLength).copy(d, ((s * h + y) * W + (k * frames + f) * w) * 4, y * w * 4, (y + 1) * w * 4); }
  fs.writeFileSync(`${dir}/cult_tongues.png`, encodePng(W, h * sizes, d));
  // (the great key flying, its bit first, sixteen ways round on the floor, from facing down the screen on; its middle at the middle)
  const K = 72, k = Buffer.alloc(K * 16 * K * 4);
  for (let i = 0; i < 16; i++) {
    const g = new Fig(i * 22.5);
    const m = g.sc.mat({ ramp: ['#000', '#000', '#000', '#000', '#000'] });
    greatKey(g, m, [-20, 0, 24], [-10, 0, 24], false, [0, 1, 0]);
    const p = light(g.sc, [IRON_KEY], K / 2, K / 2 + 24 * SIZE.keyblade, K, K, null, { size: SIZE.keyblade }).px;
    for (let y = 0; y < K; y++) Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength).copy(k, (y * K * 16 + i * K) * 4, y * K * 4, (y + 1) * K * 4);
  }
  fs.writeFileSync(`${dir}/cult_key.png`, encodePng(K * 16, K, k));
  process.exit(0);
}
const kin = KIN_LOOK[who] !== undefined;
const C = kin ? KIN_CANVAS : CULT_CANVAS;
const YAWS = kin ? [45, 135, 0, -45, -90, 225, 180, 90] : [45, 135, -45, 225];
const look = Number(lk);
const LISTS = Object.entries(cultLists(who));
// (the frames of a blow that are pictures of their own, each one)
const SHARP: Record<string, readonly [number, number][]> = { 'cultist:attack': [[2, 8], [33, 37]], 'dagger:attack': [[14, 16], [21, 23], [28, 38]], 'priest:attack': [[19, 23]], 'priest:censer': [[20, 25]], 'keyblade:attack': [[14, 16], [21, 23], [28, 37]], 'keyblade:throw': [[17, 20]], 'keyblade:leap': [[15, 28]], 'keyflame:attack': [[33, 37]], 'keyflame:fan': [[21, 24]], 'keyflame:ring': [[37, 40]], 'x:die': [[0, 12]], 'x:reel': [[0, 4]] };
// (his slow frames are held longer: eight sides of him)
const HOLD: Record<string, number> = { 'keyblade:attack': 4, 'keyblade:leap': 3, 'keyblade:throw': 3, 'keyblade:die': 4, 'keyblade:idle': 3, 'keyflame:attack': 3, 'keyflame:ring': 3, 'keyflame:fan': 3, 'keyflame:idle': 3, 'keyflame:walk': 2, 'keyflame:die': 4 };
interface Pic { more: object; d: Buffer; x: number; y: number; w: number; h: number; lights: object[]; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
const at: number[] = [];
const count: Record<string, number> = {};
const same = new Map<string, number>();
const R = (v: number): number => Math.round(v * 100) / 100;
function lightsOf(p: CuDrawn, x: number, y: number, dead: boolean, burn: number, fire = 0): object[] {
  if (p.fires.length && fire > 0.3) {
    const up = p.fires.filter((q) => q.crown), low = p.fires.filter((q) => !q.crown && q.front);
    const mid = (l: typeof up, d: number, r: number, a: number): object => ({ x: R((l.reduce((s, q) => s + q.x, 0) / l.length - x) / 2), y: R((l.reduce((s, q) => s + q.y, 0) / l.length - y) / 2 - d), r, color: '#ffb070', a });
    return [mid(up, 4, 14, 0.5), ...(low.length ? [mid(low, 3, 15, 0.45)] : []), ...lightsOf({ ...p, fires: [] }, x, y, dead, burn, 0)];
  }
  if (dead) return burn > 0 && burn < 1.05 ? [{ x: R((C.ax - x) / 2), y: R((C.ay - 14 - y) / 2), r: 14, color: '#ffb070', a: 0.5 }] : [];
  const o: object[] = p.eyes.map(([a, b]) => ({ x: R((a - x) / 2), y: R((b - y) / 2), r: who === 'dagger' ? 1.5 : kin ? 3 : 2.5, color: '#ff4f8a', a: who === 'dagger' ? 0.28 : 0.45 }));
  if (p.bead) o.push({ x: R((p.bead[0] - x) / 2), y: R((p.bead[1] - y) / 2), r: 4, color: '#ffb070', a: 0.32 });
  if (p.flame) o.push({ x: R((p.flame[0] - x) / 2), y: R((p.flame[1] - y) / 2), r: R(7 + 4.4 * Math.min(3.4, p.flame[2])), color: '#ffb070', a: 0.55 });
  return o;
}
for (let v = 0; v < YAWS.length; v++) LISTS.forEach(([list, c], l) => {
  const had = new Map<number, number>();
  for (let f = 0; f < c.frames; f++) {
    const st = HOLD[`${who}:${list}`] ?? c.step;
    let q = f - (f % st);
    const sharp = SHARP[`${who}:${list}`] ?? SHARP[`x:${list}`];
    // (a picture held is never one from before the quick ones it comes after)
    for (const [, b] of sharp ?? []) if (f > b && q < b) q = b;
    if (sharp?.some(([a, b]) => f >= a && f <= b) || (!c.loop && f === c.frames - 1)) q = f;
    let i = had.get(q);
    if (i === undefined) {
      const pose = poseOf(who, look, list, q);
      const p = paintCult(who, look, YAWS[v], pose, C);
      const r = p.px.bounds(1) ?? { x: C.ax, y: C.ay, w: 2, h: 2 };
      if (r.x <= 0 || r.y <= 0 || r.x + r.w >= C.w || r.y + r.h >= C.h) console.log(`CUT OFF: ${who}${look} ${list} ${q} side ${v}`);
      const d = Buffer.alloc(r.w * r.h * 4);
      for (let y = 0; y < r.h; y++) Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength).copy(d, y * r.w * 4, ((r.y + y) * C.w + r.x) * 4, ((r.y + y) * C.w + r.x + r.w) * 4);
      const key = `${r.x},${r.y},${r.w}:${zlib.crc32(d)}`;
      i = same.get(key);
      if (i === undefined) { i = pics.length; same.set(key, i); pics.push({ more: { ...(p.fires.length && pose.crown + pose.hem > 0.2 ? { fire: [Math.round(pose.crown * 100), Math.round(pose.hem * 100), ...p.fires.flatMap((o) => [Math.round(o.x) - C.ax, Math.round(o.y) - C.ay, (o.front ? 1 : 0) + (o.crown ? 2 : 0) + o.kind * 4])] } : {}), ...(who === 'keyblade' && list === 'throw' ? { hand: [Math.round(p.fist[0]) - C.ax, Math.round(p.fist[1]) - C.ay] } : {}) }, d, ...r, lights: lightsOf(p, r.x, r.y, pose.dead > 0.5 || pose.burn > 0, pose.burn, (pose.crown + pose.hem) / 2), sheet: 0, sx: 0, sy: 0 }); }
      had.set(q, i);
      count[list] = (count[list] ?? 0) + 1;
    }
    at.push(v, l, f, i);
  }
});
// ITS COLOURS, 255 at most and none: the rarest given up for the nearest of the rest
const many = new Map<number, number>();
const word = (d: Buffer, k: number): number => (d[k + 3] === 0 ? 0 : d.readUInt32BE(k));
for (const p of pics) for (let k = 0; k < p.d.length; k += 4) { const c = word(p.d, k); if (c) many.set(c, (many.get(c) ?? 0) + 1); }
const all = [...many].sort((a, b) => b[1] - a[1]).map(([c]) => c);
const kept = all.slice(0, 255);
const pal = new Map<number, number>([[0, 0], ...kept.map((c, i) => [c, i + 1] as const)]);
for (const c of all.slice(255)) {
  let b = 0, bd = 1e9;
  kept.forEach((k, i) => { const d = [24, 16, 8, 0].reduce((s, n) => s + (((c >>> n) & 255) - ((k >>> n) & 255)) ** 2, 0); if (d < bd) { bd = d; b = i + 1; } });
  pal.set(c, b);
}
const strip = Buffer.alloc(256 * 4);
kept.forEach((c, i) => strip.writeUInt32BE(c, (i + 1) * 4));
const file = `cult_${who}${look}`;
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-\\d+\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
fs.writeFileSync(path.join(dir, `${file}-pal.png`), encodePng(256, 1, strip));
const other = (name: string, of: (c: RGB) => RGB, rim: boolean): void => {
  const b = Buffer.alloc(256 * 4);
  kept.forEach((c, i) => { const a = c & 255; if (a < 255 && !rim) return; const q = of([(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255]); b.set([q[0], q[1], q[2], a], (i + 1) * 4); });
  fs.writeFileSync(path.join(dir, `${file}-${name}-pal.png`), encodePng(256, 1, b));
};
other('d1', (c) => shadeOf3(c).d1, false);
other('d2', (c) => shadeOf3(c).d2, false);
if (who === 'keyflame') other('low', (c) => shadeOf3(c).low, true);
const SHEET = 2048;
const shelves: { sheet: number; y: number; h: number; x: number }[] = [];
const high: number[] = [], wide: number[] = [];
for (const i of pics.map((_, k) => k).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w)) {
  const p = pics[i];
  let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
  if (!s) {
    let k = high.findIndex((h) => h + p.h <= SHEET);
    if (k < 0) { k = high.length; high.push(0); wide.push(0); }
    s = { sheet: k, y: high[k], h: p.h, x: 0 };
    high[k] += p.h; shelves.push(s);
  }
  p.sheet = s.sheet; p.sx = s.x; p.sy = s.y; s.x += p.w; wide[s.sheet] = Math.max(wide[s.sheet], s.x);
}
const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
let bytes = 0, mem = 0;
const sheets = high.map((h, k) => {
  const w = wide[k], raw = Buffer.alloc((w + 1) * h);
  for (const p of pics) if (p.sheet === k) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) raw[(p.sy + y) * (w + 1) + 1 + p.sx + x] = pal.get(word(p.d, (y * p.w + x) * 4)) as number;
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8;
  const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  bytes += png.length; mem += w * h;
  fs.writeFileSync(path.join(dir, `${file}-${k}.png`), png);
  return `${file}-${k}.png`;
});
const parts: object[] = [];
const partOf = new Map<string, number>();
const frames = pics.map((p) => {
  const q = { w: p.w / 2, h: p.h / 2, ax: (C.ax - p.x) / 2, ay: (C.ay - p.y) / 2, density: 2, ...(p.lights.length ? { lights: p.lights } : {}), ...p.more };
  const key = JSON.stringify(q);
  if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(q); }
  return [p.sheet, p.sx, p.sy, p.w, p.h, partOf.get(key)];
});
const js = JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens: YAWS.map(() => LISTS.map(([, c]) => c.frames)), at, sheets });
fs.writeFileSync(path.join(dir, `${file}.json`), js);
console.log(`${file}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / YAWS.length}`).join(', ')} a side), ${all.length} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(2)} MB, on disk ${((bytes + js.length) / 1048576).toFixed(2)} MB`);
