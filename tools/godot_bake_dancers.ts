// THE DANCERS AND THE SHADES ANEW BAKED FOR THE GAME, as the palace's small ones are (tools/godot_bake_palace.ts): one byte a dot, lists of colours
// beside it (godot/scripts/dunefolk/ink.gd gives them back), into godot/assets/dancers_small/: dance_<who>.json, its sheets, its colours.
//   node --import tsx tools/godot_bake_dancers.ts <hare|heron|moon|bull|shape|rime> ; ... refl<0..7> <folder of reflection*_anew> ; ... coils ; ... ice ; ... lists
// The Reflections are made of the pictures of the heroes' new bodies (feat/heroes-join 967ec2982, godot/assets/monsters/reflection*_anew: copied
// into a folder of their own, not into the game); the Warlock's of today's (godot/assets/monsters/reflection_3): src/art/reflections_broken.ts.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { DANCE_ALL, YAWS, coloursOfDance, drawDance, listsOfDance } from '../src/art/dancers_small';
import { BROKEN_CANVAS, BROKEN_COLOURS, RT, broken, splinters, stepsOut } from '../src/art/reflections_broken';
import type { Break, Src } from '../src/art/reflections_broken';
import { HUSH_COLOURS, drawnCoils } from '../src/art/hush_picked_art';
import { COIL_CANVAS, SHADE_COLOURS, ST2, paintIce } from '../src/art/shades_anew';
import { rgb, word3 } from '../src/art/cult_light';
import type { RGB } from '../src/art/cult_light';
import { Px } from '../src/engine/px';
import { encodePng } from './png.mjs';

const who = process.argv[2];
const dir = path.resolve('godot/assets/dancers_small');
fs.mkdirSync(dir, { recursive: true });
interface L { name: string; fps: number; frames: number }
interface Drawn { px: Px; C: { w: number; h: number; ax: number; ay: number }; eyes: readonly (readonly [number, number])[]; dead: boolean }

// ------------------------------------------------------------------------------------------------ THE REFLECTIONS
/** A picture as it is written: 8 bits, colours or places in a list of them. */
function readPng(file: string): { w: number; h: number; d: Uint8Array } {
  const b = fs.readFileSync(file);
  let o = 8, w = 0, h = 0, kind = 6, pal = Buffer.alloc(0), clear = Buffer.alloc(0);
  const parts: Buffer[] = [];
  while (o < b.length) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), q = b.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = q.readUInt32BE(0); h = q.readUInt32BE(4); kind = q[9]; if (q[8] !== 8 || q[12]) throw new Error(`${file}: not 8 bits`); } else if (t === 'PLTE') pal = q; else if (t === 'tRNS') clear = q; else if (t === 'IDAT') parts.push(q); o += 12 + n; }
  const raw = zlib.inflateSync(Buffer.concat(parts)), s = kind === 6 ? 4 : kind === 2 ? 3 : 1, d = new Uint8Array(w * h * 4);
  let up = new Uint8Array(w * s);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (w * s + 1)], r = Uint8Array.from(raw.subarray(y * (w * s + 1) + 1, (y + 1) * (w * s + 1)));
    for (let i = 0; i < r.length; i++) {
      const a = i >= s ? r[i - s] : 0, u = up[i], c = i >= s ? up[i - s] : 0;
      const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c);
      r[i] = (r[i] + (f === 0 ? 0 : f === 1 ? a : f === 2 ? u : f === 3 ? (a + u) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? u : c)) & 255;
    }
    for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (kind === 3) { const i = r[x]; d.set([pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], i < clear.length ? clear[i] : 255], k); } else d.set([r[x * s], r[x * s + 1], r[x * s + 2], s === 4 ? r[x * s + 3] : 255], k); }
    up = r;
  }
  return { w, h, d };
}
const OLD = JSON.parse(fs.readFileSync('godot/assets/monsters/lists.json', 'utf8')) as Record<string, { lists: { name: string; fps: number }[] }>;
const refKey = (n: number): string => (n ? `reflection_${n}` : 'reflection');
const lensOf = (n: number): number[] => (JSON.parse(fs.readFileSync(`godot/assets/monsters/${refKey(n)}.json`, 'utf8')) as { lens: number[][] }).lens[0];
/** Its lists: the old one's, each as long as it was; and those of its own. (`struck`, not `reel`: the old had no such list, and the rules ask after it.) */
const reflLists = (n: number): L[] => { const l = lensOf(n); return [...OLD[refKey(n)].lists.map((q, i) => ({ name: q.name, fps: q.fps, frames: l[i] })), { name: 'struck', fps: 30, frames: 13 }, { name: 'doze', fps: 10, frames: 1 }, { name: 'wake', fps: 30, frames: 13 }, { name: 'fly', fps: 30, frames: 24 }]; };
/** (reflection.gd UP: where the tap's blow lands, the hold's, seconds) */
const HITS: readonly (readonly [number, number])[] = [[0.333, 0.5], [0.333, 0.4], [0.167, 0.267], [0.533, 0.8], [0.5, 0.5], [0.4, 0.533], [0.333, 0.367], [0.433, 0.633]];
function reflections(n: number, from: string): { lists: L[]; sides: number; draw: (l: string, f: number, s: number) => { q: number; make: () => Drawn } | null } {
  const at = n === 3 ? 'godot/assets/monsters/reflection_3' : path.join(from, `${refKey(n)}_anew`);
  const J = JSON.parse(fs.readFileSync(`${at}.json`, 'utf8')) as { sheets: string[]; frames: number[][]; parts: { ax: number; ay: number; density: number }[]; lens: number[][]; at: number[] };
  const S = J.sheets.map((s) => readPng(path.join(path.dirname(at), s)));
  const M = new Map<string, number>();
  for (let i = 0; i < J.at.length; i += 4) M.set(`${J.at[i]},${J.at[i + 1]},${J.at[i + 2]}`, J.at[i + 3]);
  const lists = reflLists(n);
  const src = (s: number, l: number, f: number): Src => {
    const have = J.lens[0][l], want = lists[l].frames;
    // (a list of the new body's with fewer or more pictures than the old one's is laid over its length)
    const q = J.frames[M.get(`${s},${l},${Math.min(have - 1, Math.floor(have === want ? f : (f * have) / want))}`) as number], p = J.parts[q[5]], im = S[q[0]], d = new Uint8Array(q[3] * q[4] * 4);
    for (let y = 0; y < q[4]; y++) d.set(im.d.subarray(((q[2] + y) * im.w + q[1]) * 4, ((q[2] + y) * im.w + q[1] + q[3]) * 4), y * q[3] * 4);
    return { w: q[3], h: q[4], d, ax: p.ax * p.density, ay: p.ay * p.density };
  };
  const STEP: Record<string, number> = { idle: Math.ceil(lists[0].frames / 6), walk: Math.ceil(lists[1].frames / 8), attack: Math.max(3, Math.ceil(lists[2].frames / 9)), heavy: Math.max(3, Math.ceil(lists[3].frames / 9)), die: 3, stepOut: 3, struck: 4, doze: 1, wake: 4, fly: 4 };
  return { lists, sides: 8, draw: (l, f, s) => {
    const i = lists.findIndex((x) => x.name === l);
    if (l === 'stepOut' && s > 0) return null;
    let q = f - (f % STEP[l]);
    const hit = l === 'attack' || l === 'heavy' ? Math.round(HITS[n][l === 'attack' ? 0 : 1] * 30) : -1;
    if (hit >= 0 && f >= hit - 1 && f <= hit + 1) q = f;
    if (l === 'die' && f < 6) q = f;
    // (in pieces it has no sides: two of them serve all eight)
    const side = l === 'die' || l === 'fly' ? s % 2 : s;
    const o: Break = i < 6 ? { apart: 1, dead: l === 'die' || l === 'stepOut' } : l === 'struck' ? { apart: q === 0 ? 3.4 : q === 4 ? 4.6 : q === 8 ? 2.4 : 1.4, flash: q === 0 ? 0.6 : 0 } : l === 'doze' ? { apart: 0, dim: 1.7, dull: true } : l === 'wake' ? { apart: q === 0 ? 0 : q === 4 ? 3 : q === 8 ? 2 : 1, flash: q === 4 ? 0.8 : q === 8 ? 0.4 : 0 } : { apart: 1.5 + q * 0.2, fly: Math.min(1, (q + 3) / 21), dead: true };
    return { q: q + side * 1000, make: () => ({ px: l === 'die' ? splinters(src(side, 0, 0), q) : l === 'stepOut' ? stepsOut(src(0, 5, 0), src(0, 0, 0), q) : broken(src(side, i < 6 ? i : 0, i < 6 ? q : 0), o), C: BROKEN_CANVAS, eyes: [], dead: o.dead === true }) };
  } };
}

if (who === 'lists') {
  const o: Record<string, object> = {};
  for (const w of DANCE_ALL) o[`dance_${w}`] = { sides: 4, colours: coloursOfDance(w).swaps.length, lists: Object.entries(listsOfDance(w)).map(([name, c]) => ({ name, fps: c.fps })) };
  for (let n = 0; n < 8; n++) o[`dance_refl${n}`] = { sides: 8, colours: BROKEN_COLOURS.length, lists: reflLists(n).map(({ name, fps }) => ({ name, fps })) };
  o.dance_coils = { sides: 1, colours: SHADE_COLOURS.length, lists: [{ name: 'far', fps: 30 }, { name: 'near', fps: 30 }] };
  o.dance_ice = o.dance_coils;
  fs.writeFileSync(`${dir}/lists.json`, JSON.stringify(o));
  process.exit(0);
}
const refl = who.startsWith('refl');
// (the Hush's own fog round whoever it has: dancers_anew.gd coils; art/hush_picked.ts)
const coils = { lists: [{ name: 'far', fps: 30, frames: 24 }, { name: 'near', fps: 30, frames: 24 }], sides: 1, draw: (l: string, f: number) => { const q = f > 3 ? f - (f % 2) : f; return { q, make: (): Drawn => drawnCoils(q, l as 'far' | 'near') as Drawn }; } };
// (and the ice that closes over the hero's legs: dancers_anew.gd ice)
const ice = { lists: [{ name: 'far', fps: 30, frames: 34 }, { name: 'near', fps: 30, frames: 34 }], sides: 1, draw: (l: string, f: number) => { const q = f < 4 ? f : f < 24 ? 4 : f; return { q, make: (): Drawn => ({ px: paintIce(q, l as 'far' | 'near'), C: COIL_CANVAS, eyes: [], dead: true }) }; } };
const kept0 = refl ? reflections(Number(who.slice(4)), process.argv[3] ?? '') : who === 'coils' ? coils : who === 'ice' ? ice : null;
const { ramps: RAMPS, swaps } = refl ? { ramps: RT as unknown as Record<string, readonly string[]>, swaps: BROKEN_COLOURS } : who === 'coils' ? HUSH_COLOURS : who === 'ice' ? { ramps: ST2 as unknown as Record<string, readonly string[]>, swaps: SHADE_COLOURS as readonly Record<string, string>[] } : coloursOfDance(who);
const LISTS: L[] = kept0 ? kept0.lists : Object.entries(listsOfDance(who)).map(([name, c]) => ({ name, fps: c.fps, frames: c.frames }));
const SIDES = kept0 ? kept0.sides : YAWS.length;
const pick = kept0 ? kept0.draw : (l: string, f: number, s: number): { q: number; make: () => Drawn } => {
  const c = listsOfDance(who)[l];
  let q = f - (f % c.step);
  if (c.sharp?.some(([a, b]) => f >= a && f <= b) || (!c.loop && f === c.frames - 1)) q = f;
  return { q, make: () => shared(l, q, s) };
};
// (its four sides painted at once, each by a process of its own, into a folder that is thrown away: DANCE_PART is which)
const part = process.env.DANCE_PART;
const shelf = process.env.DANCE_SHELF ?? fs.mkdtempSync(path.join(os.tmpdir(), 'dance-'));
function shared(l: string, q: number, s: number): Drawn {
  const f = path.join(shelf, `${l}-${q}-${s}`);
  if (!part && fs.existsSync(f)) { const b = zlib.inflateRawSync(fs.readFileSync(f)), n = b.readUInt32LE(0), h = JSON.parse(b.toString('utf8', 4, 4 + n)) as Omit<Drawn, 'px'>; const px = new Px(h.C.w, h.C.h); px.d.set(b.subarray(4 + n)); return { ...h, px }; }
  const p = drawDance(who, l, q, s);
  if (part) { const h = Buffer.from(JSON.stringify({ C: p.C, eyes: p.eyes, dead: p.dead })), n = Buffer.alloc(4); n.writeUInt32LE(h.length, 0); fs.writeFileSync(f, zlib.deflateRawSync(Buffer.concat([n, h, Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength)]), { level: 1 })); }
  return p;
}
if (!kept0 && part) {
  const done = new Set<string>();
  for (const c of LISTS) for (let f = 0; f < c.frames; f++) { const g = pick(c.name, f, Number(part)); if (!done.has(`${c.name}${g.q}`)) { done.add(`${c.name}${g.q}`); g.make(); } }
  process.exit(0);
}
if (!kept0) await Promise.all(YAWS.map((_, v) => new Promise<void>((ok, no) => { spawn(process.execPath, [...process.execArgv, process.argv[1], who], { env: { ...process.env, DANCE_PART: String(v), DANCE_SHELF: shelf }, stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`side ${v}`)) : ok())); })));

interface Pic { d: Buffer; x: number; y: number; w: number; h: number; ax: number; ay: number; lights: object[]; sheet: number; sx: number; sy: number }
const pics: Pic[] = [];
const at: number[] = [];
const count: Record<string, number> = {};
const same = new Map<string, number>();
const lens: number[][] = [];
const R = (v: number): number => Math.round(v * 100) / 100;
const had = new Map<string, number>();
for (let v = 0; v < SIDES; v++) {
  lens.push(LISTS.map(() => 0));
  LISTS.forEach((c, l) => {
    for (let f = 0; f < c.frames; f++) {
      const got = pick(c.name, f, v);
      if (!got) continue;
      lens[v][l] = c.frames;
      const k0 = refl ? `${c.name}:${got.q}` : `${c.name}:${got.q}:${v}`;
      let i = had.get(k0);
      if (i === undefined) {
        const p = got.make();
        const { C } = p;
        const r = p.px.bounds(1) ?? { x: C.ax, y: C.ay, w: 2, h: 2 };
        if (r.x <= 0 || r.y <= 0 || r.x + r.w >= C.w || r.y + r.h >= C.h) console.log(`CUT OFF: ${who} ${c.name} ${got.q} side ${v}`);
        const d = Buffer.alloc(r.w * r.h * 4);
        for (let y = 0; y < r.h; y++) Buffer.from(p.px.d.buffer, p.px.d.byteOffset, p.px.d.byteLength).copy(d, y * r.w * 4, ((r.y + y) * C.w + r.x) * 4, ((r.y + y) * C.w + r.x + r.w) * 4);
        const key = `${r.x},${r.y},${r.w}:${zlib.crc32(d)}`;
        i = same.get(key);
        if (i === undefined) {
          i = pics.length; same.set(key, i);
          const lights = p.dead ? [] : p.eyes.map(([a, b]) => ({ x: R((a - r.x) / 2), y: R((b - r.y) / 2), ...(who === 'rime' || who === 'shape' ? { r: 1.4, color: '#ff4f8a', a: 0.14 } : { r: 1.7, color: '#ff4f8a', a: 0.3 }) }));
          pics.push({ d, ...r, ax: C.ax, ay: C.ay, lights, sheet: 0, sx: 0, sy: 0 });
          count[c.name] = (count[c.name] ?? 0) + 1;
        }
        had.set(k0, i);
      }
      at.push(v, l, f, i);
    }
  });
}
// ITS COLOURS, 255 at most and none: the rarest given up for the nearest of the rest
const many = new Map<number, number>();
const word = (d: Buffer, k: number): number => (d[k + 3] === 0 ? 0 : d.readUInt32BE(k));
for (const p of pics) for (let k = 0; k < p.d.length; k += 4) { const c = word(p.d, k); if (c) many.set(c, (many.get(c) ?? 0) + 1); }
const all = [...many].sort((a, b) => b[1] - a[1]).map(([c]) => c);
const kept = all.slice(0, 255);
const pal = new Map<number, number>([[0, 0], ...kept.map((c, i) => [c, i + 1] as const)]);
for (const c of all.slice(255)) { let b = 0, bd = 1e9; kept.forEach((k, i) => { const d = [24, 16, 8, 0].reduce((s, n) => s + (((c >>> n) & 255) - ((k >>> n) & 255)) ** 2, 0); if (d < bd) { bd = d; b = i + 1; } }); pal.set(c, b); }
const file = `dance_${who}`;
for (const f of fs.readdirSync(dir)) if (new RegExp(`^${file}-.*\\.png$`).test(f)) fs.rmSync(path.join(dir, f));
// (what stuff each colour is a tone of, so that it can be another stuff's, or a tone darker and colder as one lies dead)
const from = new Map<number, readonly [string, number]>();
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
  if (!s) { let k = high.findIndex((h) => h + p.h <= 4096); if (k < 0) { k = high.length; high.push(0); wide.push(0); } s = { sheet: k, y: high[k], h: p.h, x: 0 }; high[k] += p.h; shelves.push(s); }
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
const js = JSON.stringify({ mark: 'godot', figure: file, frames, parts, lens, at, sheets });
fs.writeFileSync(path.join(dir, `${file}.json`), js);
console.log(`${file}: ${pics.length} pictures (${Object.entries(count).map(([k, v]) => `${k} ${v}`).join(', ')}), ${all.length} colours, ${sheets.length} sheets, IN MEMORY ${(mem / 1048576).toFixed(2)} MB, on disk ${((bytes + js.length) / 1048576).toFixed(2)} MB`);
fs.rmSync(shelf, { recursive: true, force: true });
