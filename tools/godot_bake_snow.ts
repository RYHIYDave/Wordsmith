// THE FROZEN ARMY'S SOLDIERS baked for Godot, from all eight sides, one byte a dot: godot/assets/snowfolk/snow_<a|b|c|d|o>.json and
// snow_<x>-<n>.png (grey); lists.json. Read by godot/scripts/snow/soldier.gd.
//   node --import tsx tools/godot_bake_snow.ts [a|b|c|d|o]      (no name: all five at once, then the lists)
// A DOT'S NUMBER: 0 nothing, 1 the seam of ink, 3 the living's edge of light, else 10 + slot * 14 + tone * 2 + (1 if it looks up): the game's
// shader gives each slot (coat, trim, fur, ...) the man's own colours, and lays ice over all of it: so one picture is a man alive, a man
// white with frost, and any of his coats.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { BRASS, BURN, COAT, DARK, FELT, FELT2, FURRY, HAIR, HIDE, ICE, IRON, LYING, MARK, SKINS, STEEL, WOOD, man } from '../src/art/snow_army';
import { INK } from '../src/art/kit';
import { seven } from '../src/art/snow_kit';
import { SOLDIERS } from '../src/art/snow_soldier';

const grey = (w: number, h: number, d: Uint8Array): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
const DIR = 'godot/assets/snowfolk';
fs.mkdirSync(DIR, { recursive: true });
export const SLOTS: Readonly<Record<string, readonly string[]>> = {
  coat: seven(COAT.red), trim: seven(COAT.gold), fur: seven(FURRY), felt: seven(FELT), hide: seven(HIDE), skin: seven(SKINS[0]), steel: seven(STEEL), wood: seven(WOOD), brass: seven(BRASS),
  ice: seven(ICE), dark: seven(DARK), lies: seven(LYING), hair: seven(HAIR), burn: seven(BURN), wine: seven(COAT.wine), iron: seven(IRON),
};
// (the way he faces on the game's floor, and the figure's own yaw: the heroes' eight, baked_figure.gd EIGHT_ORDER)
const EIGHT = [45, 135, 0, -45, -90, 225, 180, 90];
const name = process.argv[2];
if (!name) {
  const t0 = Date.now();
  await Promise.all(Object.keys(SOLDIERS).map((k) => new Promise<void>((ok, no) => { spawn('node', ['--import', 'tsx', 'tools/godot_bake_snow.ts', k], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(k)) : ok())); })));
  fs.writeFileSync(`${DIR}/lists.json`, JSON.stringify({ ...Object.fromEntries(Object.entries(SOLDIERS).map(([k, s]) => [`snow_${k}`, { sides: 8, lists: Object.keys(s.moves).map((n) => ({ name: n, fps: 30 })) }])), slots: SLOTS, skins: SKINS.map(seven), felt2: seven(FELT2) }));
  console.log(`all in ${Math.round((Date.now() - t0) / 1000)} s`);
} else {
  MARK.on = true;
  const of = new Map<number, number>();
  Object.values(SLOTS).forEach((r, s) => r.forEach((c, t) => { const v = parseInt(c.slice(1), 16) & ~1; if (!of.has(v)) of.set(v, 10 + s * 14 + t * 2); }));
  const ink = parseInt(INK.slice(1), 16);
  const { look, moves } = SOLDIERS[name];
  const C = { w: 420, h: 340, ax: 210, ay: 210 };
  interface Pic { d: Uint8Array; x: number; y: number; w: number; h: number; sheet: number; sx: number; sy: number }
  const pics: Pic[] = [], at: number[] = [];
  const strange = new Map<number, number>();
  const count: Record<string, number> = {};
  EIGHT.forEach((yaw, v) => Object.entries(moves).forEach(([n, m], l) => {
    const had = new Map<number, number>();
    for (let f = 0; f < m.frames; f++) {
      let q = f - (f % m.hold);
      if (m.sharp && f >= m.sharp[0] && f <= m.sharp[1]) q = f;
      if (n === 'die' && f === m.frames - 1) q = f;
      if (!had.has(q)) {
        const s = man(yaw, { ...m.pose(q), ...look, ice: 0, drips: m.pose(q).drips ?? false, plain: true, coat: 'red', eyes: n.startsWith('p') ? 'shut' : m.pose(q).eyes ?? 'awake' }, C).d.px;
        const d = new Uint8Array(s.w * s.h);
        let x0 = 999, y0 = 999, x1 = -1, y1 = -1;
        for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
          const o = (y * s.w + x) * 4;
          if (!s.d[o + 3]) continue;
          const c = (s.d[o] << 16) | (s.d[o + 1] << 8) | s.d[o + 2];
          let i = s.d[o + 3] < 255 ? 3 : c === ink ? 1 : of.get(c & ~1);
          if (i === undefined) { strange.set(c, (strange.get(c) ?? 0) + 1); i = 1; } else if (i >= 10 && ![5, 10, 13].includes(Math.floor((i - 10) / 14))) i += c & 1;
          d[y * s.w + x] = i;
          x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
        }
        if (x0 <= 0 || y0 <= 0 || x1 >= s.w - 1 || y1 >= s.h - 1) console.log(`CUT OFF ${name} ${n} ${q} side ${v}`);
        const w = x1 - x0 + 1, h = y1 - y0 + 1, e = new Uint8Array(w * h);
        for (let y = 0; y < h; y++) e.set(d.subarray((y0 + y) * s.w + x0, (y0 + y) * s.w + x0 + w), y * w);
        had.set(q, pics.length);
        pics.push({ d: e, x: x0, y: y0, w, h, sheet: 0, sx: 0, sy: 0 });
        count[n] = (count[n] ?? 0) + 1;
      }
      at.push(v, l, f, had.get(q) as number);
    }
  }));
  const SHEET = 2048, shelves: { sheet: number; y: number; h: number; x: number }[] = [], high: number[] = [];
  for (const p of [...pics].sort((a, b) => b.h - a.h || b.w - a.w)) {
    let s = shelves.find((q) => q.h >= p.h && q.x + p.w <= SHEET);
    if (!s) { let k = high.findIndex((h) => h + p.h <= SHEET); if (k < 0) k = high.push(0) - 1; s = { sheet: k, y: high[k], h: p.h, x: 0 }; high[k] += p.h + 1; shelves.push(s); }
    p.sheet = s.sheet; p.sx = s.x; p.sy = s.y; s.x += p.w + 1;
  }
  let mem = 0, disk = 0;
  const sheets = high.map((H, k) => {
    const d = Buffer.alloc(SHEET * H);
    for (const p of pics) if (p.sheet === k) for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w, (y + 1) * p.w), (p.sy + y) * SHEET + p.sx);
    const out = grey(SHEET, H, d);
    mem += d.length; disk += out.length;
    fs.writeFileSync(`${DIR}/snow_${name}-${k}.png`, out);
    return `snow_${name}-${k}.png`;
  });
  const parts: unknown[] = [], partOf = new Map<string, number>();
  const frames = pics.map((p) => { const q = { w: p.w / 2, h: p.h / 2, ax: (C.ax - p.x) / 2, ay: (C.ay - p.y) / 2, density: 2 }, key = JSON.stringify(q); if (!partOf.has(key)) partOf.set(key, parts.push(q) - 1); return [p.sheet, p.sx, p.sy, p.w, p.h, partOf.get(key)]; });
  fs.writeFileSync(`${DIR}/snow_${name}.json`, JSON.stringify({ mark: 'godot', figure: `snow_${name}`, frames, parts, lens: EIGHT.map(() => Object.values(moves).map((m) => m.frames)), at, sheets }));
  console.log(`snow_${name}: ${pics.length} pictures (${Object.entries(count).map(([k, n]) => `${k} ${n / 8}`).join(', ')} a side), ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(1)} MB, on disk ${(disk / 1048576).toFixed(1)} MB${strange.size ? `; STRANGE COLOURS ${[...strange].slice(0, 6).map(([c, n]) => `#${c.toString(16)} x${n}`).join(' ')}` : ''}`);
}
