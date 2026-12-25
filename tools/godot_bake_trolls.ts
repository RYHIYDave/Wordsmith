// THE TROLLS AND THE CULT'S TWO ANEW BAKED FOR THE GAME (src/art/troll_small.ts), as the palace's small ones are: one byte a dot, lists of colours beside it
// (godot/scripts/dunefolk/ink.gd gives them back), into godot/assets/small_trolls/: troll_<who>.json, its sheet(s), its colours.
//   node --import tsx tools/godot_bake_trolls.ts <brute|guard|chief|firepot|chanter> ; ... lists ; ... loose
// Lists of colours of each: -c0, -c1, -c2 (its clothes, or its fur, in other colours), each with -d1 and -d2 (fallen a moment ago, and for good).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { TROLL_ALL, TURN4, TURN8, drawTurned, isTroll, listsOf } from '../src/art/troll_small';
import { SLAM, SLAM_AT, STONES, paintSlam } from '../src/art/troll_slam';
import { TROLL_COLOURS, TT } from '../src/art/troll_folk';
import { KIN_COLOURS, KT, FIRE, FIRE_ROW, LOOSE, paintFire } from '../src/art/troll_cult';
import { CULT_RAMPS, onCanvas } from '../src/art/cult_picked';
import { potBroken, potInAir } from '../src/art/firepot_picked';
import type { Kin } from '../src/art/troll_cult';
import { rgb, word3 } from '../src/art/cult_light';
import type { RGB } from '../src/art/cult_light';
import type { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';

const who = process.argv[2];
const dir = path.resolve('godot/assets/small_trolls');
fs.mkdirSync(dir, { recursive: true });
const swapsOf = (w: string): readonly Record<string, string>[] => (isTroll(w) ? TROLL_COLOURS[w] : w === 'firepot' ? [{ violet: 'violet' }] : KIN_COLOURS[w as Kin]);
const turnsOf = (w: string): readonly number[] => (isTroll(w) ? TURN8 : TURN4);
if (who === 'lists') {
  const o: Record<string, object> = {};
  for (const w of TROLL_ALL) o[`troll_${w}`] = { sides: turnsOf(w).length, colours: swapsOf(w).length, lists: Object.entries(listsOf(w)).map(([name, c]) => ({ name, fps: c.fps })) };
  fs.writeFileSync(`${dir}/lists.json`, JSON.stringify(o));
  process.exit(0);
}
if (who === 'loose') {
  // (THE POT IN THE AIR, eight pictures of it round, and its shards, six bursting, the last lying: one row, plain colours)
  // (one of the six on his back: firepot_picked.ts)
  const all = [...Array.from({ length: 8 }, (_, i) => potInAir(i / 8)), ...Array.from({ length: 7 }, (_, i) => potBroken(i / 6))].map((p) => onCanvas(p, LOOSE.w, LOOSE.h, LOOSE.ax, LOOSE.ay)), W = LOOSE.w * all.length, d = Buffer.alloc(W * LOOSE.h * 4);
  all.forEach((p, i) => { for (let y = 0; y < LOOSE.h; y++) Buffer.from(p.d.buffer, p.d.byteOffset, p.d.byteLength).copy(d, (y * W + i * LOOSE.w) * 4, y * LOOSE.w * 4, (y + 1) * LOOSE.w * 4); });
  fs.writeFileSync(`${dir}/loose.png`, encodePng(W, LOOSE.h, d));
  // (THE FIRE where it bursts: one byte a dot; its back half in the upper row, its front half in the lower: burst 9, burning 8, dying down 8)
  // (WHERE A CLUB LANDS: one byte a dot, two layings of paving and two of ground one under the other, nine moments each; a list of colours a floor)
  const strip = (name: string, w: number, h: number, pics: (Px | null)[][], tones: readonly string[]): void => {
    const sw = w * pics[0].length, sh = h * pics.length, bytes1 = Buffer.alloc((sw + 1) * sh), of = new Map(tones.map((c, i) => { const v = parseInt(c.slice(1), 16); return [v, i + 1] as const; }));
    pics.forEach((r, y0) => r.forEach((p, x0) => { if (p) for (let k = 0; k < w * h; k++) if (p.d[k * 4 + 3]) bytes1[(y0 * h + Math.floor(k / w)) * (sw + 1) + 1 + x0 * w + (k % w)] = of.get((p.d[k * 4] << 16) | (p.d[k * 4 + 1] << 8) | p.d[k * 4 + 2]) ?? 1; }));
    const hd = Buffer.alloc(13); hd.writeUInt32BE(sw, 0); hd.writeUInt32BE(sh, 4); hd[8] = 8;
    fs.writeFileSync(`${dir}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk0('IHDR', hd), chunk0('IDAT', zlib.deflateSync(bytes1, { level: 9 })), chunk0('IEND', Buffer.alloc(0))]));
    console.log(`${name}: ${sw} x ${sh}, ${((sw * sh) / 1048576).toFixed(2)} MB`);
  };
  const chunk0 = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  for (const f of fs.readdirSync(dir)) if (/^slam_.*-pal\.png/.test(f)) fs.rmSync(path.join(dir, f));
  strip('slam', SLAM.w, SLAM.h, [0, 1, 2, 3].map((k) => SLAM_AT.map((_, i) => paintSlam(k, i))), STONES.prison);
  for (const [n, r] of Object.entries(STONES)) { const p = Buffer.alloc(1024); r.forEach((c, i) => { const v = parseInt(c.slice(1), 16); p.set([v >> 16, (v >> 8) & 255, v & 255, 255], (i + 1) * 4); }); fs.writeFileSync(`${dir}/slam_${n}-pal.png`, encodePng(256, 1, p)); }
  const F = FIRE_ROW.flatMap(([n, c]) => Array.from({ length: c }, (_, i) => [n, i] as const)), fw = FIRE.w * F.length, fh = FIRE.h * 2, raw = Buffer.alloc((fw + 1) * fh), list = new Map<number, number>([[0, 0]]);
  F.forEach(([n, i], x) => [false, true].forEach((front, r) => { const p = paintFire(n, i, front); for (let k = 0; k < p.w * p.h; k++) { const c = p.d[k * 4 + 3] ? ((p.d[k * 4] << 16) | (p.d[k * 4 + 1] << 8) | p.d[k * 4 + 2]) + 1 : 0; if (!list.has(c)) list.set(c, list.size); raw[(r * FIRE.h + Math.floor(k / p.w)) * (fw + 1) + 1 + x * FIRE.w + (k % p.w)] = list.get(c) as number; } }));
  const head = Buffer.alloc(13); head.writeUInt32BE(fw, 0); head.writeUInt32BE(fh, 4); head[8] = 8;
  fs.writeFileSync(`${dir}/fire.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk0('IHDR', head), chunk0('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk0('IEND', Buffer.alloc(0))]));
  const pal = Buffer.alloc(1024); for (const [c, i] of list) if (i) pal.set([((c - 1) >> 16) & 255, ((c - 1) >> 8) & 255, (c - 1) & 255, 255], i * 4);
  fs.writeFileSync(`${dir}/fire-pal.png`, encodePng(256, 1, pal));
  console.log(`fire: ${fw} x ${fh}, ${list.size - 1} colours, ${((fw * fh) / 1048576).toFixed(2)} MB`);
  process.exit(0);
}
const LISTS = Object.entries(listsOf(who));
const area: Record<string, number> = {};
interface Pic { d: Buffer; x: number; y: number; w: number; h: number; ax: number; ay: number; lights: object[]; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
const at: number[] = [];
const count: Record<string, number> = {};
const same = new Map<string, number>();
const R = (v: number): number => Math.round(v * 100) / 100;
const TURNS = turnsOf(who);
for (let v = 0; v < TURNS.length; v++) LISTS.forEach(([list, c], l) => {
  const had = new Map<number, number>();
  for (let f = 0; f < c.frames; f++) {
    let q = f - (f % c.step);
    if (c.sharp?.some(([a, b]) => f >= a && f <= b) || (!c.loop && f === c.frames - 1)) q = f;
    let i = had.get(q);
    if (i === undefined) {
      const p = drawTurned(who, list, q, TURNS[v]);
      const { C } = p;
      const r = p.px.bounds(1) ?? { x: C.ax, y: C.ay, w: 2, h: 2 };
      if (r.x <= 0 || r.y <= 0 || r.x + r.w >= C.w || r.y + r.h >= C.h) console.log(`CUT OFF: ${who} ${list} ${q} side ${v}`);
      const d = Buffer.alloc(r.w * r.h * 4);
      for (let y = 0; y < r.h; y++) Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength).copy(d, y * r.w * 4, ((r.y + y) * C.w + r.x) * 4, ((r.y + y) * C.w + r.x + r.w) * 4);
      const key = `${r.x},${r.y},${r.w}:${zlib.crc32(d)}`;
      i = same.get(key);
      if (i === undefined) {
        i = pics.length; same.set(key, i); area[list] = (area[list] ?? 0) + r.w * r.h;
        const lights = p.dead ? [] : p.eyes.map(([a, b]) => ({ x: R((a - r.x) / 2), y: R((b - r.y) / 2), r: 1.6, color: isTroll(who) ? '#ffb040' : '#ff4f8a', a: 0.3 }));
        if (p.glow && !p.dead) lights.push({ x: R((p.glow[0] - r.x) / 2), y: R((p.glow[1] - r.y) / 2), r: 6, color: '#ff4f8a', a: 0.3 });
        pics.push({ d, ...r, ax: C.ax, ay: C.ay, lights, sheet: 0, sx: 0, sy: 0 });
      }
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
const file = `troll_${who}`;
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-.*\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
// (what stuff each colour is a tone of, so that it can be another stuff's, or a tone darker and colder as one lies dead)
const from = new Map<number, readonly [string, number]>();
const RAMPS: Record<string, readonly string[]> = isTroll(who) ? TT : who === 'firepot' ? CULT_RAMPS : KT;
const swaps = swapsOf(who);
const first = [...new Set([...swaps.flatMap((s) => Object.keys(s)), ...Object.keys(RAMPS)])];
for (const n of first) RAMPS[n].forEach((c, i) => { const w = word3(rgb(c)); if (!from.has(w)) from.set(w, [n, i]); });
const COLD: RGB = [22, 18, 58];
const cold = (c: RGB, k: number): RGB => [0, 1, 2].map((i) => Math.round(c[i] * (1 - k) + COLD[i] * k)) as unknown as RGB;
swaps.forEach((sw, n) => {
  for (const [name, down] of [['', 0], ['-d1', 1], ['-d2', 2]] as const) {
    const b = Buffer.alloc(256 * 4);
    kept.forEach((c, i) => {
      const a = c & 255;
      if (a < 255 && down) return;
      const was: RGB = [(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255];
      const s = a === 255 ? from.get(word3(was)) : undefined;
      let q = was;
      if (s) { const ramp = RAMPS[sw[s[0]] ?? s[0]]; const t = rgb(ramp[Math.max(0, s[1] - down)]); q = down ? cold(t, down * 0.12) : t; } else if (down) q = cold([was[0] * (down === 1 ? 0.62 : 0.4), was[1] * (down === 1 ? 0.55 : 0.36), was[2] * (down === 1 ? 0.62 : 0.42)], down * 0.12);
      b.set([Math.round(q[0]), Math.round(q[1]), Math.round(q[2]), a], (i + 1) * 4);
    });
    fs.writeFileSync(path.join(dir, `${file}-c${n}${name}-pal.png`), encodePng(256, 1, b));
  }
});
const SHEET = 1536;
const shelves: { sheet: number; y: number; h: number; x: number }[] = [];
const high: number[] = [], wide: number[] = [];
for (const i of pics.map((_, k) => k).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w)) {
  const p = pics[i];
  let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
  if (!s) {
    let k = high.findIndex((h) => h + p.h <= 4096);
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
  const q = { w: p.w / 2, h: p.h / 2, ax: (p.ax - p.x) / 2, ay: (p.ay - p.y) / 2, density: 2, ...(p.lights.length ? { lights: p.lights } : {}) };
  const key = JSON.stringify(q);
  if (!partOf.has(key)) { partOf.set(key, parts.length); parts.push(q); }
  return [p.sheet, p.sx, p.sy, p.w, p.h, partOf.get(key)];
});
const js = JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens: TURNS.map(() => LISTS.map(([, c]) => c.frames)), at, sheets });
fs.writeFileSync(path.join(dir, `${file}.json`), js);
console.log(`${file}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / TURNS.length}`).join(', ')} a side), ${all.length} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(2)} MB, on disk ${((bytes + js.length) / 1048576).toFixed(2)} MB`);
console.log(Object.entries(area).map(([k, v]) => `${k} ${(v / 1048576).toFixed(2)}`).join(', '));
