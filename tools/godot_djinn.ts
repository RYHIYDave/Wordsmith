// THE FIRE DJINN baked for Godot (art/djinn_body.ts, djinn_moves.ts, djinn_fire.ts; read by godot/scripts/djinn.gd): godot/assets/djinn/
//   body_<n>.png   his pictures, a byte a dot (grey: the byte is what the dot is, djinn.gd gives the colour)
//   flame.png, tongue.png, crack.png   the fires, in the same bytes; things.png  the stall and the rest, in their own colours
//   tones.png      what colour each byte is, a row for each: his fire, the market's, ash, steam; djinn.json  where all of it is
//   npx tsx tools/godot_djinn.ts [move ...]     (named moves only are painted again, --pack: none; the rest from the last run's scratch)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { HEAT, SMOKE, colours, draw, project, turn } from '../src/art/djinn_body';
import type { V } from '../src/art/djinn_body';
import { MOVES, shots } from '../src/art/djinn_moves';
import { CRACK, FLAME, PUFF, TONGUE, crack, flame, puff, tongue, paintThing, placed } from '../src/art/djinn_fire';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/djinn', TMP = path.join(os.tmpdir(), 'djinn'), HANDS = 4, YAW = 0.45;
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
interface Pic { move: string; i: number; at: number; w: number; h: number; x: number; y: number; sheet: number; sx: number; sy: number; /** hands, head, breast: from his foot, dots */ J: number[]; stall: { w: number; h: number; x: number; y: number } | null }
const jobs = (names: string[]): [string, number][] => names.flatMap((m) => MOVES[m].show.map((_, i): [string, number] => [m, i]));

if (process.argv[2] === '--hand') {
  const list = process.argv[4].split(',').filter(Boolean).map((s) => s.split(':')).filter((_, k) => k % HANDS === Number(process.argv[3]));
  const S = new Map<string, ReturnType<typeof shots>>();
  for (const [m, n] of list) {
    if (!S.has(m)) S.set(m, shots(m));
    const s = S.get(m)![Number(n)], st = s.stall ? placed('stall', s.stall) : null;
    const D = draw(s.pose, { yaw: YAW, boil: s.boil, horns: s.horns, hold: st?.f, holdBall: st?.ball });
    if (D.J.short > 0.3) console.log(`${m} ${n}: a hand ${D.J.short.toFixed(2)} short of its place`);
    const dots = (v: V): number[] => project(v, YAW).slice(0, 2).map(Math.round);
    const face: V = D.J.H[1], mouth: V = [D.J.head[0] + face[0] * 0.95, D.J.head[1] + face[1] * 0.95, D.J.head[2] - 0.6];
    let stall = null;
    if (s.stall) { const q = paintThing('stall', s.stall, YAW); stall = { w: q.w, h: q.h, x: q.x, y: q.y }; fs.writeFileSync(`${TMP}/${m}_${n}.stall`, q.px); }
    fs.writeFileSync(`${TMP}/${m}_${n}.dots`, D.px);
    fs.writeFileSync(`${TMP}/${m}_${n}.json`, JSON.stringify({ move: m, i: Number(n), at: s.at, w: D.w, h: D.h, x: D.x, y: D.y, sheet: 0, sx: 0, sy: 0, J: [...dots(D.J.kn[0]), ...dots(D.J.kn[1]), ...dots(D.J.head), ...dots(D.J.chest), ...dots(mouth)], stall }));
  }
  process.exit(0);
}

/** A grey picture, a byte a dot, as it is. */
function grey(w: number, h: number, px: Uint8Array): Buffer {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const chunk = (t: string, d: Buffer): Buffer => { const b = Buffer.concat([Buffer.from(t, 'ascii'), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); let c = -1; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE((c ^ -1) >>> 0, b.length + 4); return o; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head[8] = 8;
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
interface Box { w: number; h: number; sheet: number; sx: number; sy: number }
/** Boxes on shelves, on sheets no higher than 4096. */
function pack(b: Box[], w: number, most = 4096): number[] {
  const highs: number[] = [], shelves: { s: number; y: number; h: number; x: number }[] = [];
  for (const q of [...b].sort((a, c) => c.h - a.h)) {
    let f = shelves.find((o) => o.x + q.w <= w && q.h <= o.h);
    if (!f) { let s = highs.findIndex((h) => h + q.h <= most); if (s < 0) { s = highs.length; highs.push(0); } f = { s, y: highs[s], h: q.h, x: 0 }; highs[s] += q.h + 1; shelves.push(f); }
    q.sheet = f.s; q.sx = f.x; q.sy = f.y; f.x += q.w + 1;
  }
  return highs;
}

const t0 = Date.now(), all = Object.keys(MOVES), named = process.argv.slice(2).filter((a) => MOVES[a]);
const todo = jobs(all.filter((m) => named.includes(m) || (!named.length && !process.argv.includes("--pack")) || !MOVES[m].show.every((_, i) => fs.existsSync(`${TMP}/${m}_${i}.json`))));
await Promise.all(Array.from({ length: HANDS }, (_, h) => new Promise<void>((ok, no) => { spawn(process.execPath, [...process.execArgv, process.argv[1], '--hand', String(h), todo.map((q) => q.join(':')).join(',')], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${h}`)) : ok())); })));
const pics = jobs(all).map(([m, i]): Pic => JSON.parse(fs.readFileSync(`${TMP}/${m}_${i}.json`, 'utf8')));
for (const f of fs.readdirSync(OUT)) if (/^body_\d+\.png$/.test(f)) fs.rmSync(`${OUT}/${f}`);
let bytes = 0;
// (his death lies on sheets of its own, fetched when he dies: not in memory while he fights)
const LAST = ['swell', 'torn'], FIRST = ['hat'], BW = 2048, highs = pack(pics.filter((p) => !LAST.includes(p.move) && !FIRST.includes(p.move)), BW), fight = highs.length, dying = pics.filter((p) => LAST.includes(p.move));
highs.push(...pack(dying, BW)); for (const p of dying) p.sheet += fight;
// (and his hat, of his entrance alone, on one of its own, the last)
const all_ = highs.length, hats = pics.filter((p) => FIRST.includes(p.move)); highs.push(...pack(hats, BW)); for (const p of hats) p.sheet += all_;
let late = 0, early = 0;
highs.forEach((h, s) => {
  const px = new Uint8Array(BW * h);
  for (const p of pics) if (p.sheet === s) { const d = fs.readFileSync(`${TMP}/${p.move}_${p.i}.dots`); for (let y = 0; y < p.h; y++) px.set(d.subarray(y * p.w, (y + 1) * p.w), (p.sy + y) * BW + p.sx); }
  fs.writeFileSync(`${OUT}/body_${s}.png`, grey(BW, h, px)); if (s < fight) bytes += BW * h; else if (s < all_) late += BW * h; else early += BW * h;
});
// THE FIRES
const strip = (file: string, w: number, h: number, n: number, cols: number, f: (i: number) => Uint8Array): void => {
  const rows = Math.ceil(n / cols), px = new Uint8Array(w * cols * h * rows);
  for (let i = 0; i < n; i++) { const d = f(i); for (let y = 0; y < h; y++) px.set(d.subarray(y * w, (y + 1) * w), ((Math.floor(i / cols) * h + y) * cols + (i % cols)) * w); }
  fs.writeFileSync(`${OUT}/${file}`, grey(w * cols, h * rows, px)); bytes += px.length;
};
strip('flame.png', FLAME.w, FLAME.h, FLAME.n * 3, 12, (i) => flame(Math.floor(i / FLAME.n), (i % FLAME.n) / FLAME.n));
strip('tongue.png', TONGUE.w, TONGUE.h, TONGUE.n * TONGUE.kinds, TONGUE.n, (i) => tongue(Math.floor(i / TONGUE.n), (i % TONGUE.n) / (TONGUE.n - 1)));
strip('puff.png', PUFF.w, PUFF.h, PUFF.n * PUFF.kinds, PUFF.n, (i) => puff(Math.floor(i / PUFF.n), (i % PUFF.n) / (PUFF.n - 0.4)));
strip('crack.png', CRACK.w, CRACK.h, 1, 1, () => crack());
// THE THINGS: in his hands as he holds it; in the air, over and over; round him, turning; the lamp, spinning
interface Thing extends Box { name: string; x: number; y: number; px: Uint8Array }
const things: Thing[] = [];
const thing = (name: string, q: { w: number; h: number; x: number; y: number; px: Uint8Array }): void => void things.push({ name, ...q, sheet: 0, sx: 0, sy: 0 });
for (const p of pics) if (p.stall) thing(`${p.move}_${p.i}`, { ...p.stall, px: new Uint8Array(fs.readFileSync(`${TMP}/${p.move}_${p.i}.stall`)) });
for (let i = 0; i < 8; i++) thing(`fly_${i}`, paintThing('stall', { at: [0, 0, 0], F: turn(0.3, -0.5 + (i / 8) * Math.PI * 2, 0.12) }, YAW));
for (const [n, tip, roll, k] of [['stall', 0.12, 0.16, 0.72], ['kettle', 0.2, 0.22, 1.15], ['rug', 0.1, 0.3, 1], ['cage', 0.1, 0.2, 1.1]] as const) for (let i = 0; i < 8; i++) thing(`${n}_${i}`, paintThing(n, { at: [0, 0, 0], F: turn((i / 8) * Math.PI * 2, tip, roll), k }, YAW));
for (let i = 0; i < 12; i++) thing(`lamp_${i}`, paintThing('lamp', { at: [0, 0, 0], F: turn((i / 12) * Math.PI * 2, 0, 0), k: 0.72 }, 0));
for (let i = 0; i < 8; i++) thing(`lid_${i}`, paintThing('lid', { at: [0, 0, 0], F: turn(0.4 + (i / 8) * 2, (i / 8) * Math.PI * 2, 0.35), k: 1.015 }, 0));
for (const [i, a] of [0.3, 1.5, 4.1].entries()) { thing(`jar_${i}`, paintThing('jar', { at: [0, 0, 0], F: turn(a, 0, 0), k: 1.24 }, 0)); thing(`shard_${i}`, paintThing('shard', { at: [0, 0, 0], F: turn(a, 0, 0), k: 1.24 }, 0)); }
{
  const TW = 1024, [h] = pack(things, TW), px = new Uint8Array(TW * h * 4);
  for (const q of things) for (let y = 0; y < q.h; y++) px.set(q.px.subarray(y * q.w * 4, (y + 1) * q.w * 4), ((q.sy + y) * TW + q.sx) * 4);
  fs.writeFileSync(`${OUT}/things.png`, encodePng(TW, h, px)); bytes += px.length;
}
// THE TONES: his fire, the market's, ash
{
  const C = (s: string): number[] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), base = colours(), t = new Uint8Array(256 * 4 * 4);
  const ramps = [HEAT, ['#2a1014', '#4a1a14', '#7c2214', '#a32e14', '#c43a14', '#dc5418', '#f0761c', '#f89828', '#ffb83c', '#fff0b0', '#fffce4'], ['#241c24', '#342028', '#4c2430', '#642a38', '#7c3040', '#903a48', '#a44a50', '#b4605c', '#c4806c', '#d8a888', '#ecd0b0'], HEAT];
  // (steam: water gone to cloud, lit by the evening and by what burns under it)
  const steam = ['#37416a', '#445079', '#536088', '#647298', '#7785a8', '#8b99b8', '#9fabc7', '#b3bdd4'];
  const ash = ['#18151c', '#221e27', '#2e2933', '#3b3540', '#4b444f', '#5e5661', '#746b75', '#8d838c'];
  ramps.forEach((r, k) => {
    for (let i = 0; i < 256; i++) { t.set(base.subarray(i * 3, i * 3 + 3), (k * 256 + i) * 4); t[(k * 256 + i) * 4 + 3] = 255; }
    for (let h = 0; h < 16; h++) for (let s = 0; s < 8; s++) t.set(h < 5 ? C(k === 2 ? ash[s] : k === 3 ? steam[s] : SMOKE[s]) : C(k === 3 ? steam[Math.min(7, 3 + ((h - 5) >> 1))] : r[h - 5]), (k * 256 + 1 + h * 8 + s) * 4);
    if (k === 2) ['#642a38', '#7c3040', '#a44a50', '#c4806c', '#d8a888', '#f4dcc0'].forEach((c, i) => t.set(C(c), (k * 256 + 200 + i) * 4));
  });
  fs.writeFileSync(`${OUT}/tones.png`, encodePng(256, 4, t));
}
const moves: Record<string, unknown> = {};
for (const m of all) moves[m] = { end: MOVES[m].end, loop: !!MOVES[m].loop, marks: MOVES[m].marks ?? {}, pics: pics.filter((p) => p.move === m).map((p) => [p.at, p.sheet, p.sx, p.sy, p.w, p.h, p.x, p.y, ...p.J]) };
fs.writeFileSync(`${OUT}/djinn.json`, JSON.stringify({ sheets: all_, fight, moves, things: Object.fromEntries(things.map((q) => [q.name, [q.sx, q.sy, q.w, q.h, q.x, q.y]])) }));
const disk = fs.readdirSync(OUT).filter((f) => !f.endsWith('.import')).reduce((a, f) => a + fs.statSync(`${OUT}/${f}`).size, 0);
console.log(`DJINN BAKED: ${pics.length} pictures on ${highs.length} sheets, ${things.length} things; ${(bytes / 1e6).toFixed(1)} MB in memory as he fights, ${(late / 1e6).toFixed(1)} MB more for his death, ${(early / 1e6).toFixed(1)} for his entrance, ${(disk / 1e6).toFixed(1)} MB on disk; ${Math.round((Date.now() - t0) / 1000)} s`);
