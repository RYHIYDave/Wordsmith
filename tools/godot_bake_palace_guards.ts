// THE PALACE'S SOLDIERS ANEW BAKED FOR THE GAME (src/art/palace_soldiers.ts), as the city's are: one byte a dot, lists of colours beside it
// (godot/scripts/dunefolk/ink.gd gives them back), into godot/assets/palace_guards/: guard_<who>.json, its sheet(s), its colours.
//   node --import tsx tools/godot_bake_palace_guards.ts <partisan|sworder|drawn|bare|footman|mirror|bowman|knight|knightless|things> ; ... lists
// Lists of colours of each: -c0, -c1, -c2 (its clothes, or its fur, in other colours), each with -d1 and -d2 (fallen a moment ago, and for good).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import zlib from 'node:zlib';
import { SOLDIERS, drawList, isPickedSoldier, listsOf } from '../src/art/palace_soldiers_all';
import { GT, SOL_COLOURS, THINGS, THING_CANVAS, isKnight, paintThing, sidesOfSoldier, thingAnchor } from '../src/art/palace_soldiers';
import type { Soldier, Thing } from '../src/art/palace_soldiers';
import { CITY_RAMPS } from '../src/art/city_picked';
import { rgb, word3 } from '../src/art/cult_light';
import type { RGB } from '../src/art/cult_light';
import { encodePng } from './png.mjs';

const who = process.argv[2];
const dir = path.resolve('godot/assets/palace_guards');
fs.mkdirSync(dir, { recursive: true });
const swapsOf = (w: string): readonly Record<string, string>[] => (isPickedSoldier(w) ? [{}] : SOL_COLOURS[w as Soldier] ?? [{}]) as readonly Record<string, string>[];
if (who === 'lists') {
  const o: Record<string, object> = {};
  for (const w of SOLDIERS) o[`guard_${w}`] = { sides: sidesOfSoldier(w).length, colours: swapsOf(w).length, lists: Object.entries(listsOf(w)).map(([name, c]) => ({ name, fps: c.fps })) };
  o.guard_things = { sides: 8, colours: 1, lists: Object.keys(THINGS).map((name) => ({ name, fps: 30 })) };
  fs.writeFileSync(`${dir}/lists.json`, JSON.stringify(o));
  process.exit(0);
}
const things = who === 'things';
const big = !things && isKnight(who as Soldier);
const sides = things ? 8 : sidesOfSoldier(who as Soldier).length;
interface L1 { frames: number; fps: number; step: number; loop?: boolean; sharp?: readonly (readonly [number, number])[] }
const LISTS: [string, L1][] = things ? Object.entries(THINGS).map(([n, t]) => [n, { frames: t.frames, fps: 30, step: 1 }]) : Object.entries(listsOf(who as Soldier)) as [string, L1][];
// (drawn on every core at once: `--part=k` draws every fourth picture and leaves it in a folder of the machine's own for the bake to read)
const CORES = Math.max(1, Math.min(4, os.cpus().length));
const part = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7) ?? -1);
const tmp = path.join(os.tmpdir(), `guards_${who}_${part < 0 ? process.pid : process.argv.find((a) => a.startsWith('--of='))?.slice(5)}`);
interface Raw { w: number; h: number; d: Uint8Array | Uint8ClampedArray; eyes: readonly (readonly [number, number])[]; fires: readonly (readonly [number, number])[]; dead: boolean; r: { x: number; y: number; w: number; h: number } }
const wanted = (c: L1, f: number): number => {
  if (c.sharp?.some(([a, b]) => f >= a && f <= b) || (!c.loop && f === c.frames - 1)) return f;
  // (a picture held is never one from before the quick ones it comes after: as tools/godot_bake_city.ts has it)
  let q = f - (f % c.step);
  for (const [, b] of c.sharp ?? []) if (f > b && q < b) q = b;
  return q;
};
const jobs: [string, number, number][] = [];
if (!things) for (let v = 0; v < sides; v++) for (const [list, c] of LISTS) for (const q of new Set(Array.from({ length: c.frames }, (_, f) => wanted(c, f)))) jobs.push([list, q, v]);
const fileOf = (l: string, q: number, v: number): string => path.join(tmp, `${l}_${q}_${v}`);
if (part >= 0) {
  jobs.forEach(([l, q, v], i) => {
    if (i % CORES !== part) return;
    const p = drawList(who as Soldier, l, q, v), r = p.px.bounds(1) ?? { x: p.C.ax, y: p.C.ay, w: 2, h: 2 };
    const d = Buffer.alloc(r.w * r.h * 4);
    for (let y = 0; y < r.h; y++) Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength).copy(d, y * r.w * 4, ((r.y + y) * p.px.w + r.x) * 4, ((r.y + y) * p.px.w + r.x + r.w) * 4);
    fs.writeFileSync(fileOf(l, q, v), d);
    fs.writeFileSync(fileOf(l, q, v) + '.json', JSON.stringify({ r, C: p.C, eyes: p.eyes, fires: p.fires, dead: p.dead, W: p.px.w, H: p.px.h }));
  });
  process.exit(0);
}
if (!things) {
  fs.mkdirSync(tmp, { recursive: true });
  await Promise.all(Array.from({ length: CORES }, (_, k) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', 'tools/godot_bake_palace_guards.ts', who, `--part=${k}`, `--of=${process.pid}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${k}`)) : ok())))));
}
interface Pic { d: Buffer; x: number; y: number; w: number; h: number; ax: number; ay: number; lights: object[]; sheet: number; sx: number; sy: number; g: string }
const pics: Pic[] = [];
const at: number[] = [];
const count: Record<string, number> = {};
const same = new Map<string, number>();
/** (a thing seen from fewer ways than eight: its first again) */
const had0 = (l: number, f: number): number => { for (let i = 0; i < at.length; i += 4) if (at[i] === 0 && at[i + 1] === l && at[i + 2] === f) return at[i + 3]; return 0; };
const R = (v: number): number => Math.round(v * 100) / 100;
for (let v = 0; v < sides; v++) LISTS.forEach(([list, c], l) => {
  const had = new Map<number, number>();
  for (let f = 0; f < c.frames; f++) {
    const q = wanted(c, f);
    let i = had.get(q);
    if (i === undefined) {
      if (things && v >= THINGS[list as Thing].sides) { at.push(v, l, f, had0(l, f)); continue; }
      let r: Raw['r'], d: Buffer, C: { ax: number; ay: number }, eyes: Raw['eyes'] = [], fires: Raw['fires'] = [], dead = true, W = THING_CANVAS.w, HH = THING_CANVAS.h;
      if (things) {
        const px = paintThing(list as Thing, v, q);
        C = { ax: THING_CANVAS.ax, ay: Math.round(thingAnchor(list as Thing)) };
        r = px.bounds(1) ?? { x: C.ax, y: C.ay, w: 2, h: 2 };
        d = Buffer.alloc(r.w * r.h * 4);
        for (let y = 0; y < r.h; y++) Buffer.from(px.d.buffer, px.d.byteOffset, px.d.byteLength).copy(d, y * r.w * 4, ((r.y + y) * px.w + r.x) * 4, ((r.y + y) * px.w + r.x + r.w) * 4);
      } else { d = fs.readFileSync(fileOf(list, q, v)); const j = JSON.parse(fs.readFileSync(fileOf(list, q, v) + '.json', 'utf8')); ({ r, C, eyes, fires, dead } = j); W = j.W; HH = j.H; }
      if (r.x <= 0 || r.y <= 0 || r.x + r.w >= W || r.y + r.h >= HH) console.log(`CUT OFF: ${who} ${list} ${q} side ${v}`);
      const gk = big ? `${v}:${l}` : '';
      const key = `${gk}|${r.x},${r.y},${r.w}:${zlib.crc32(d)}`;
      i = same.get(key);
      if (i === undefined) {
        i = pics.length; same.set(key, i);
        const lights = dead ? [] : [...eyes.map(([a, b]) => ({ x: R((a - r.x) / 2), y: R((b - r.y) / 2), r: big ? 2.6 : 1.7, color: '#ff4f8a', a: 0.32 })), ...(fires.length ? [fires[1]].map(([a, b]) => ({ x: R((a - r.x) / 2), y: R((b - r.y) / 2), r: 13, color: '#ff9a40', a: 0.26 })) : [])];
        pics.push({ d, ...r, ax: C.ax, ay: C.ay, lights, sheet: 0, sx: 0, sy: 0, g: gk });
      }
      had.set(q, i);
      count[list] = (count[list] ?? 0) + 1;
    }
    at.push(v, l, f, i);
  }
});
if (!things) fs.rmSync(tmp, { recursive: true, force: true });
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
const file = `guard_${who}`;
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-.*\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
// (what stuff each colour is a tone of, so that it can be another stuff's, or a tone darker and colder as one lies dead)
const from = new Map<number, readonly [string, number]>();
const RAMPS: Record<string, readonly string[]> = isPickedSoldier(who) ? CITY_RAMPS : GT;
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
// (the knight, seen from eight sides and twice a man's height, is taken in a move at a time: each side's list on a sheet of its own)
const SHEET = big ? 1024 : 1536;
const shelves: { sheet: number; y: number; h: number; x: number; g: string }[] = [];
const whose: string[] = [];
const high: number[] = [], wide: number[] = [];
for (const i of pics.map((_, k) => k).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w)) {
  const p = pics[i];
  let s = shelves.find((q) => q.g === p.g && q.h >= p.h && q.x + p.w <= SHEET);
  if (!s) {
    let k = high.findIndex((h, i) => whose[i] === p.g && h + p.h <= 4096);
    if (k < 0) { k = high.length; high.push(0); wide.push(0); whose.push(p.g); }
    s = { sheet: k, y: high[k], h: p.h, x: 0, g: p.g };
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
const js = JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens: Array.from({ length: sides }, () => LISTS.map(([, c]) => c.frames)), at, sheets, ...(big ? { groups: Object.fromEntries([...new Set(whose)].map((g) => [g, whose.flatMap((w, i) => (w === g ? [i] : []))])) } : {}) });
fs.writeFileSync(path.join(dir, `${file}.json`), js);
const by: Record<string, number> = {};
for (const [i, [n]] of LISTS.entries()) by[n] = [...new Set(at.flatMap((v, k) => (k % 4 === 3 && at[k - 2] === i ? [v] : [])))].reduce((a, k) => a + pics[k].w * pics[k].h, 0) / 1048576;
console.log(Object.entries(by).map(([n, v]) => `${n} ${v.toFixed(2)}`).join(' '));
console.log(`${file}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v / sides}`).join(', ')} a side), ${all.length} colours, ${sheets.length} sheets, IN MEMORY${big ? ' (all of it; a move from a side at a time is held)' : ''} ${(mem / 1048576).toFixed(2)} MB, on disk ${((bytes + js.length) / 1048576).toFixed(2)} MB`);
