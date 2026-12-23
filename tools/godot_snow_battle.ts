// THE BATTLE THAT STOPPED baked for Godot (art/snow_land.ts, art/snow_battle.ts; read by godot/scripts/snow/battle.gd): godot/assets/battle/
//   layout.json, monsters.json    the floor's grid and who stands on it, as every floor's; land.json: what only this floor has
//   g_<x>_<y>.png                 the snow, in blocks of 512, one byte a dot (nothing over the ridge)
//   wet.png                       four measures of the thawed ground, tiling: its tone, its ragged edge, its islands, its frost
//   sky.png, far1.png .. far3.png the evening and the mountain; the far army in three depths, each tiling
//   things.png, shouts.png, arrow.png, chest.png
//   node --import tsx tools/godot_snow_battle.ts [--data|--ground|--back|--things]      (no name: all, about a minute)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { HORSES, HORSE_CANVAS, POSES, cart, horse, man, standard } from '../src/art/snow_army';
import type { Shot } from '../src/art/snow_army';
import { GLASS, SNOW, Scene, castOf, lay, paintFar, paintPlain, vn } from '../src/art/snow_battle';
import type { Mark, Placed, RGB } from '../src/art/snow_battle';
import { BOSS, CHESTS, FROM, GRID, LONG, PACKS, RISE, SWARMS, SX, THINGS, at, bankOf, open, pools, ridgeOf, toTile, wayY } from '../src/art/snow_land';
import { SHOUT_CANVAS, shout } from '../src/art/snow_shout';
import type { Word } from '../src/art/snow_shout';
import { hash } from '../src/art/snow_kit';
import { Px } from '../src/engine/px';
import { trunk } from '../src/art/props';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/battle';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const B = 512, HANDS = 4;
const grey = (w: number, h: number, d: Uint8Array): Buffer => {
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
};
const TONES: readonly RGB[] = [...SNOW, ...GLASS];
const STEP = 12;

// ---------------------------------------------------------------------------------------------------------------- WHO AND WHAT, WHERE
/** Each man's place, of every pack: on its ranks, the ranks along the way, one a little behind the other. */
interface Man { X: number; Y: number; pack: number; officer?: boolean }
const men: Man[] = [];
interface Cry { X: number; Y: number; word: Word; pack: number }
const cries: Cry[] = [];
const things = THINGS.map(([k, u, v]) => { const [X, Y] = at(u, v); return { k, X: Math.round(X), Y: Math.round(Y) }; });
const clear = (X: number, Y: number, r = 26): boolean => open(X, Y, r) && things.every((t) => Math.hypot(t.X - X, (t.Y - Y) * 2) > (t.k.startsWith('standard') ? 44 : 104)) && CHESTS.every(([u, v]) => { const [a, b] = at(u, v); return Math.hypot(a - X, (b - Y) * 2) > 60; });
PACKS.forEach((p, i) => {
  if (p.shout) {
    // (the officer behind his ranks, on their near side: his shout hangs over the open snow beside them)
    let [X, Y] = at(p.u - p.n * 48 - 30, p.v + p.ranks * 25 + 46);
    while (!open(X, Y, 34) || things.some((t) => Math.hypot((t.X - X - 100) / 190, (t.Y - Y) / 60) < 1)) { Y -= 6; if (Y < ridgeOf(X - SX) + 40) { [X, Y] = at(X - SX - 60, p.v + p.ranks * 25 + 46); } }
    men.push({ X, Y, pack: i, officer: true });
    cries.push({ X, Y, word: p.shout, pack: i });
  }
});
PACKS.forEach((p, i) => {
  for (let r = 0; r < p.ranks; r++) for (let n = 0; n < p.n; n++) {
    const u = p.u + (n - (p.n - 1) / 2) * 98 + (r % 2) * 46 + (hash(i * 7 + n, r, 1) - 0.5) * 18;
    const X = SX + u, Y = wayY(u) + p.v + (r - (p.ranks - 1) / 2) * 48 + (hash(i * 7 + n, r, 2) - 0.5) * 12;
    if (clear(X, Y) && cries.every((c) => Math.hypot((c.X + 120 - X) / 172, (c.Y - 24 - Y) / 62) > 1) && men.every((m) => Math.hypot(m.X - X, (m.Y - Y) * 2) > 58)) men.push({ X, Y, pack: i });
  }
});

const KINDS: Record<string, () => Shot> = {
  cart: () => cart(58, 3), cart2: () => cart(128, 8), fallen: () => horse(62, { ...HORSES.fallen, seed: 6, ice: 0.9, hair: 0 }), fallen2: () => horse(118, { ...HORSES.fallen, seed: 9, ice: 1, hair: 1 }),
  gallop: () => horse(100, { ...HORSES.gallop, rider: undefined, seed: 5, ice: 1.1, hair: 1 }), rearing: () => horse(78, { ...HORSES.rearing, rider: undefined, seed: 3, ice: 1.05, hair: 0 }), standard: () => standard(96, 2), standard2: () => standard(120, 5),
};

if (args[0] === '--hand') {
  const hand = Number(args[1]);
  const placed: Placed[] = [];
  const made = new Map<string, Shot>();
  for (const t of things) { if (!made.has(t.k)) made.set(t.k, KINDS[t.k]()); placed.push({ d: (made.get(t.k) as Shot).d, ax: HORSE_CANVAS.ax, ay: HORSE_CANVAS.ay, x: t.X, y: t.Y }); }
  const marks: Mark[] = [];
  for (const m of men) for (let i = 1; i < 7; i++) marks.push({ x: m.X - i * 15 - 8 + hash(i, m.X, 1) * 4, y: m.Y - i * 15 * RISE + (i % 2 ? 3.4 : -3.4), r: 3.6, turn: -0.4 });
  const P = pools();
  const cols = [...new Set(blocks().map(([x]) => x))].filter((_, n) => n % HANDS === hand);
  for (const bx of cols) for (const [, by] of blocks().filter(([x]) => x === bx)) {
    const S = new Scene(B, B, bx * B, by * B);
    for (const p of placed) if (Math.abs(p.x - bx * B - 256) < 720 && Math.abs(p.y - by * B - 256) < 640) castOf(S, p);
    const near = P.filter((p) => Math.abs(p.x - bx * B - 256) < 480 && Math.abs(p.y - by * B - 256) < 360);
    paintPlain(S, marks.filter((m) => Math.abs(m.x - bx * B - 256) < 280 && Math.abs(m.y - by * B - 256) < 280), near,
      // (light on the way; the bank falls away into the evening's shade)
      (x, y) => { const u = x - SX, e = y - bankOf(u); return 0.12 * Math.max(0, 1 - Math.abs(y - wayY(u)) / 200) - Math.max(0, e - 40) / 230; },
      (x, y) => { const e = y - bankOf(x - SX); return e < 0 ? 0 : e < 46 ? 30 * (e / 46) ** 2 * (3 - 2 * (e / 46)) : 30 + 5 * vn(x / 70, y / 40, 141); },
      // (past the bank all of it goes down into the dark)
      (x, y) => { const e = y - bankOf(x - SX) - 74 + (vn(x / 34, y / 14, 142) - 0.5) * 60; return e < 0 ? null : SNOW[Math.max(0, 4 - Math.floor(e / 78 + vn(x / 9, y / 4, 143) * 0.5))]; }, (x) => ridgeOf(x - SX));
    const d = new Uint8Array(B * B);
    for (let i = 0; i < B * B; i++) if (S.rgb[i * 4 + 3]) { const k = TONES.findIndex((c) => c[0] === S.rgb[i * 4] && c[1] === S.rgb[i * 4 + 1] && c[2] === S.rgb[i * 4 + 2]); d[i] = (k + 1) * STEP; }
    fs.writeFileSync(`${OUT}/g_${bx}_${by}.png`, grey(B, B, d));
  }
}
/** The blocks his screen can show. */
function blocks(): [number, number][] {
  const out = new Set<string>();
  for (let u = -760; u <= LONG + 760; u += 128) for (let Y = ridgeOf(u) - 20; Y < wayY(u) + 760; Y += 64) out.add(`${Math.floor((SX + u) / B)},${Math.floor(Y / B)}`);
  return [...out].map((k) => k.split(',').map(Number) as [number, number]);
}
async function ground(): Promise<void> {
  await Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => { spawn('node', ['--import', 'tsx', 'tools/godot_snow_battle.ts', '--hand', String(i)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`hand ${i}`)) : ok())); })));
}
const rgba = (name: string, w: number, h: number, d: Uint8ClampedArray | Uint8Array): void => fs.writeFileSync(`${OUT}/${name}`, encodePng(w, h, new Uint8Array(d.buffer, d.byteOffset, d.byteLength)));

// ---------------------------------------------------------------------------------------------------------------- THE BACKDROP
function back(): void {
  const S = new Scene(2048, 232, -400, 0);
  paintFar(S);
  rgba('sky.png', 2048, 232, S.rgb);
  // THE FAR ARMY IN THREE DEPTHS, each on a fold of snow of its own, gaps in it, snow blowing between
  const W = 1024;
  ([[0.15, 9, 34, 0.5], [0.25, 17, 48, 0.32], [0.4, 33, 74, 0.14]] as const).forEach(([k, gap, H, fog], n) => {
    const L = new Scene(W, H);
    const line = (x: number): number => H * 0.52 + 2.5 * Math.sin((x / W) * 6.2832 * 3 + n) + 1.5 * Math.sin((x / W) * 6.2832 * 11);
    for (let x = 0; x < W; x++) for (let y = Math.ceil(line(x)); y < H; y++) { const l = vn((x % W) / 40, y / 5, 31 + n) * 0.7 + vn(x / 11, y / 2.4, 32) * 0.3; L.put(x, y, SNOW[Math.max(4, Math.min(9, Math.round(6.4 + n * 0.3 + (l - 0.42) * 6)))]); }
    const C = { w: Math.round(330 * k) + 30, h: Math.round(250 * k) + 30, ax: Math.round(140 * k) + 15, ay: Math.round(190 * k) + 15 };
    const kinds = Array.from({ length: 10 }, (_, i) => man(104 + i * 2, { ...POSES[i === 9 ? 'bear' : (['level', 'drive', 'high', 'stoop', 'reach', 'gape'] as const)[i % 6]], seed: i + 3, coat: i % 3 === 1 ? 'gold' : i % 3 === 2 ? 'wine' : 'red', ice: 0.9 }, C, k));
    for (let i = 0; i * gap < W; i++) {
      const x = i * gap + hash(i, n, 1) * gap * 0.6;
      // (companies, and the snow between them)
      if (vn(x / (gap * 5), n * 3, 6) < 0.42) continue;
      const y = line(x) + 2 + hash(i, n, 3) * H * 0.2;
      const s = kinds[hash(i, n, 6) < 0.06 ? 9 : Math.floor(hash(i, n, 4) * 9)];
      for (const o of [0, -W, W]) lay(L, { d: s.d, ax: C.ax, ay: C.ay, x: Math.round(x) + o, y: Math.round(y), fog }, [224, 158, 160]);
    }
    for (let i = 0; i < 260; i++) { const x = hash(i, n, 8) * W, y = line(x) - 6 + hash(i, n, 9) * 14 * k * 3; if (vn(x / 60, n, 10) > 0.5) for (let q = 0; q < 2 + hash(i, n, 11) * 5; q++) L.put((x + q) % W, y, [248, 214, 200], 0.6); }
    rgba(`far${n + 1}.png`, W, H, L.rgb);
  });
  // THE THAWED GROUND'S MEASURES, tiling
  const T = 512, U = 256, d = new Uint8Array(T * U * 4);
  const tile = (x: number, y: number, w: number, h: number, s: number): number => { const a = vn(x / w, y / h, s), b = vn((x - T) / w, y / h, s), c = vn(x / w, (y - U) / h, s), e = vn((x - T) / w, (y - U) / h, s), i = Math.max(0, (x - T + 64) / 64), j = Math.max(0, (y - U + 40) / 40); return (a * (1 - i) + b * i) * (1 - j) + (c * (1 - i) + e * i) * j; };
  for (let y = 0; y < U; y++) for (let x = 0; x < T; x++) {
    const n = tile(x, y, 17, 8, 91) * 0.6 + tile(x, y, 6, 3, 92) * 0.4, pool = tile(x, y, 38, 13, 95) * 0.75 + tile(x, y, 9, 4, 96) * 0.25;
    let k = 1.4 + n * 2.2;
    if (pool > 0.57) k = pool < 0.585 ? 0.4 : 3.6 + tile(x, y, 30, 2.2, 97) * 3; else if (tile(x + y, y, 7, 1.6, 98) > 0.74) k += 1.2;
    const isle = tile(x, y, 13, 6, 93) * 0.65 + tile(x, y, 5, 2.6, 94) * 0.35, frost = tile(x, y, 11, 5, 99) * 0.5 + tile(x, y, 3.5, 2, 100) * 0.5, crack = Math.abs(tile(x, y, 21, 9, 101) - 0.5) < 0.014;
    d.set([Math.max(0, Math.min(6, Math.round(k))) * 32, Math.round(n * 255), Math.round(isle * 255), crack ? 255 : Math.min(250, Math.round(frost * 250))], (y * T + x) * 4);
  }
  // (kept as two grey sheets side by side: a picture's clear dots lose their colours on the way in)
  const two = new Uint8Array(T * 2 * U * 2);
  for (let c = 0; c < 4; c++) for (let y = 0; y < U; y++) for (let x = 0; x < T; x++) two[(y + (c > 1 ? U : 0)) * T * 2 + x + (c % 2) * T] = d[(y * T + x) * 4 + c];
  fs.writeFileSync(`${OUT}/wet.png`, grey(T * 2, U * 2, two));
}

// ---------------------------------------------------------------------------------------------------------------- WHAT STANDS AND HANGS
interface Cut { x: number; y: number; w: number; h: number; ax: number; ay: number }
function pack(list: { name: string; d: Uint8ClampedArray; w: number; h: number; ax: number; ay: number }[], W: number, file: string): Record<string, Cut> {
  const cut = list.map((p) => { let x0 = 1e4, y0 = 1e4, x1 = -1, y1 = -1; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { ...p, x0, y0, W: x1 - x0 + 1, H: y1 - y0 + 1 }; }).sort((a, b) => b.H - a.H);
  const out: Record<string, Cut> = {}, at2: [number, number][] = [];
  let x = 0, y = 0, high = 0;
  for (const p of cut) { if (x + p.W > W) { x = 0; y += high + 1; high = 0; } at2.push([x, y]); out[p.name] = { x, y, w: p.W, h: p.H, ax: p.ax - p.x0, ay: p.ay - p.y0 }; x += p.W + 1; high = Math.max(high, p.H); }
  const H = y + high, d = new Uint8Array(W * H * 4);
  cut.forEach((p, n) => { for (let j = 0; j < p.H; j++) for (let i = 0; i < p.W; i++) { const o = ((p.y0 + j) * p.w + p.x0 + i) * 4; d.set(p.d.subarray(o, o + 4), ((at2[n][1] + j) * W + at2[n][0] + i) * 4); } });
  rgba(file, W, H, d);
  console.log(`${file}: ${W} x ${H}, ${((W * H * 4) / 1048576).toFixed(1)} MB in memory`);
  return out;
}
function thingsAndShouts(): void {
  const T = Object.entries(KINDS).map(([name, f]) => { const s = f().d.px; return { name, d: s.d, w: s.w, h: s.h, ax: HORSE_CANVAS.ax, ay: HORSE_CANVAS.ay }; });
  const a = pack(T, 640, 'things.png');
  const cs = (['CHARGE', 'SHOOT', 'HALT'] as const).flatMap((w) => (['word', 'voice'] as const).map((k) => { const s = shout(k, 104, 50, SHOUT_CANVAS, w).d.px; return { name: `${w}_${k}`, d: s.d, w: s.w, h: s.h, ax: SHOUT_CANVAS.ax, ay: SHOUT_CANVAS.ay }; }));
  const c = pack(cs, 640, 'shouts.png');
  // AN ARROW, lying to the right: its shaft, its head, its feathers, frost along it
  const A = new Uint8Array(42 * 7 * 4), dot = (x: number, y: number, h: string): void => { const v = parseInt(h.slice(1), 16); A.set([v >> 16, (v >> 8) & 255, v & 255, 255], (y * 42 + x) * 4); };
  for (let x = 2; x < 36; x++) { dot(x, 3, '#2a1a28'); dot(x, 2, hash(Math.floor(x / 5), 3, 5) < 0.3 ? '#e8c4c0' : '#7a4a3a'); }
  for (let x = 0; x < 6; x++) for (let y = -2; y <= 2; y++) if (Math.abs(y) <= (6 - x) * 0.45) dot(35 + x, 3 + y, y > 0 ? '#6c6a9c' : '#fff0dc');
  for (let x = 0; x < 7; x++) for (const y of [-2, -1, 1, 2]) if (Math.abs(y) < 2 || x < 5) dot(Math.max(0, x + 2 - Math.abs(y)), 3 + y, '#a82a34');
  rgba('arrow.png', 42, 7, A);
  const wood = ['#3a2438', '#5e3c44', '#8a5a4a', '#b07c5c', '#d3a163'] as never, brass = ['#4a3320', '#7a5528', '#b5822e', '#e0b040', '#ffe08a'] as never;
  const look = { a: 0.42, b: 0.27, rim: 14, rise: 8, wood, lid: wood, metal: brass, stone: null, planks: [7] };
  const both = new Px(112, 64);
  both.blit(trunk(56, 64, 28, 48, look as never, false), 0, 0);
  both.blit(trunk(56, 64, 28, 48, look as never, true), 56, 0);
  rgba('chest.png', 112, 64, both.d);
  fs.writeFileSync(`${OUT}/cuts.json`, JSON.stringify({ things: a, shouts: c }));
}

// ---------------------------------------------------------------------------------------------------------------- THE FLOOR'S FILES
type Mon = Record<string, unknown>;
function data(): void {
  const { w, h } = GRID;
  const tiles: number[] = [], walk: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = (x - y) * 32, Y = (x + y + 1) * 16; const o = open(X, Y) ? 1 : 0; tiles.push(o); walk.push(o); }
  for (const t of things) {
    // (what lies there: the tiles under it shut; a standard's pole alone)
    const R = t.k.startsWith('standard') ? 0.3 : t.k.startsWith('fallen') ? 1.1 : 0.9;
    const [cx, cy] = toTile(t.X, t.Y);
    for (let y = Math.floor(cy - 2); y <= cy + 2; y++) for (let x = Math.floor(cx - 2); x <= cx + 2; x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < R + 0.35) { tiles[y * w + x] = 2; walk[y * w + x] = 0; }
  }
  const src = JSON.parse(fs.readFileSync('godot/assets/floor10v3/monsters.json', 'utf8')) as { monsters: Mon[]; defs: Record<string, Mon> };
  const model = src.monsters.find((m) => m.kind === 'dagger' && !m.elite && !m.champion && !(m.words as unknown[]).length) as Mon;
  const def = src.defs.dagger;
  const charge = [1 / Math.SQRT2 + 0.1, -1 / Math.SQRT2 + 0.1 - 0.28];
  const l = Math.hypot(charge[0], charge[1]);
  // WHO STANDS BY WHOM: his head (four), his pose (ten: the last four stand out: shielding his eyes, on a knee, leaning, struck by an arrow; about one
  // in six and a half) and his coat (seven) are read off his figure and his seed (soldier.gd spawned): each is chosen unlike his neighbours'
  const who: { f: number; seed: number }[] = [];
  men.forEach((m, i) => {
    const by = who.map((q, j) => ({ q, d: Math.hypot(men[j].X - m.X, (men[j].Y - m.Y) * 2) })).filter((o) => o.d < 210), odd = hash(i, 9, 21) < 1 / 6.5;
    let best = { f: 0, seed: 0 }, least = Infinity;
    for (let t = 0; t < 90; t++) {
      const f = Math.floor(hash(i, t, 31) * 4), seed = Math.round(hash(i, t, 32) * 1e9) / 1e9, pose = Math.floor(seed * 997) % 10, coat = Math.floor(seed * 7919) % 7;
      let bad = hash(i, t, 33) * 0.5 + (pose > 5 !== odd ? 9 : 0);
      for (const { q, d } of by) { const p = Math.floor(q.seed * 997) % 10; bad += (120 / (d + 60)) * ((q.f === f ? 2 : 0) + (p === pose ? 2.4 : 0) + (p > 5 && pose > 5 ? 2 : 0) + (Math.floor(q.seed * 7919) % 7 === coat ? 0.7 : 0)); }
      if (bad < least) { least = bad; best = { f, seed }; }
    }
    who.push(best);
  });
  const monsters: Mon[] = men.map((m, i) => {
    const [x, y] = toTile(m.X, m.Y);
    const fig = m.officer ? 'snow_o' : `snow_${'abcd'[who[i].f]}`;
    if (!m.officer && i === men.length - 1) { let same = 0; const P = who.map((q) => Math.floor(q.seed * 997) % 10); men.forEach((a, j) => { const near = men.map((b, n) => ({ n, d: Math.hypot(b.X - a.X, (b.Y - a.Y) * 2) })).filter((o) => o.n !== j).sort((p, q) => p.d - q.d).slice(0, 2); if (near.every((o) => who[o.n].f === who[j].f && P[o.n] === P[j])) same++; }); console.log(`men: ${P.filter((p) => p > 5).length} of ${men.length} stand out; three neighbours the same: ${same}`); }
    const life = m.officer ? 310 : 104, dmg = m.officer ? 42 : 29, turn = (hash(i, 2, 21) - 0.5) * 0.5;
    const fx = (charge[0] * Math.cos(turn) - charge[1] * Math.sin(turn)) / l, fy = (charge[0] * Math.sin(turn) + charge[1] * Math.cos(turn)) / l;
    return { ...model, id: i + 1, kind: m.officer ? 'snow_officer' : 'snow_spear', figure: fig, name: m.officer ? 'Frozen Officer' : 'Frozen Spearman', x, y, r: 0.3, fx, fy, packId: m.pack, life, maxLife: life, dmgMin: dmg * 0.8, dmgMax: dmg * 1.2, speed: m.officer ? 3.0 : 3.5, xp: m.officer ? 60 : 20, seed: m.officer ? hash(i, 3, 21) : who[i].seed, animT: 0, state: 'sleep' };
  });
  const own = (name: string, kind: string): Mon => ({ ...def, kind, name, speed: 3.5, radius: 0.3 });
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: toTile(...at(150))[0], y: toTile(...at(150))[1] }, monsters, defs: { snow_spear: own('Frozen Spearman', 'snow_spear'), snow_officer: own('Frozen Officer', 'snow_officer') } }));
  const props: Mon[] = CHESTS.map(([u, v], i) => { const [x, y] = toTile(...at(u, v)); const tx = Math.floor(x), ty = Math.floor(y); if (!walk[ty * w + tx]) throw new Error(`chest ${i} stands on no open snow`); walk[ty * w + tx] = 0; return { i, kind: 'chest', x: tx + 0.5, y: ty + 0.5, tx, ty, state: 0, solid: true }; });
  const S0 = toTile(...at(150)), E0 = toTile(...at(BOSS.u, BOSS.v)), zero = walk.map(() => 0);
  // (nothing open is shut in: every open tile is reached from the start)
  const seen = new Uint8Array(w * h), todo = [Math.floor(S0[1]) * w + Math.floor(S0[0])];
  seen[todo[0]] = 1;
  while (todo.length) { const i = todo.pop() as number; for (const k of [i - 1, i + 1, i - w, i + w]) if (walk[k] && !seen[k]) { seen[k] = 1; todo.push(k); } }
  let lost = 0;
  walk.forEach((v, i) => { if (v && !seen[i]) { walk[i] = 0; tiles[i] = 0; lost++; } });
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  const room = (id: number, [x, y]: readonly number[], r: number, kind: string): Mon => ({ id, x: Math.round(x) - r, y: Math.round(y) - r, w: r * 2, h: r * 2, kind, path: id });
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 10, seed: 1, w, h, title: { name: 'The Battle That Stopped', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero, stair: null, step: null, open: tiles.map((t) => (t === 1 ? 1 : 0)),
    start: { x: S0[0], y: S0[1], fx: 0.6, fy: -0.8 }, boss: { x: E0[0], y: E0[1] }, rooms: [room(0, S0, 5, 'start'), ...[2600, 5200, 7800].map((u, i) => room(i + 1, toTile(...at(u)), 4, 'normal')), room(9, E0, 7, 'boss')],
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: PACKS.map((_, i) => i), arena: null,
  }));
  const way: number[][] = [], ridge: number[] = [];
  for (let u = 60; u <= LONG - 60; u += 90) way.push(toTile(...at(u)).map(r2));
  for (let u = -800; u <= LONG + 800; u += 50) ridge.push(Math.round(ridgeOf(u)));
  const hexOf = (c: RGB): string => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({
    w, h, block: B, blocks: blocks(), snow: TONES.map(hexOf), tone: STEP, way, sx: SX, ridge, ridge_from: -800, ridge_step: 50, long: LONG,
    spots: { start: S0.map(r2), boss: E0.map(r2), views: [2600, 5200, 7800].map((u) => toTile(...at(u, -40)).map(r2)) }, things: things.map((t) => ({ k: t.k, x: t.X, y: t.Y })),
    shouts: cries.map((c) => ({ word: c.word, x: r2(toTile(c.X, c.Y)[0]), y: r2(toTile(c.X, c.Y)[1]), pack: c.pack })), swarms: SWARMS.map((s) => ({ x: Math.round(at(s.u, s.v)[0]), y: Math.round(at(s.u, s.v)[1]), n: s.n })),
    word: toTile(...at(2140, 90)).map(r2),
  }));
  const wide = Array.from({ length: Math.floor(LONG / 100) }, (_, i) => (bankOf(i * 100) - ridgeOf(i * 100) - 17) / 22.6);
  console.log(`data: ${way.length} points of way, ${Math.round(LONG / 45.25)} tiles; ${Math.min(...wide).toFixed(1)} to ${Math.max(...wide).toFixed(1)} tiles wide; ${monsters.length} men in ${PACKS.length} packs, ${cries.length} shouts, ${SWARMS.length} swarms, ${lost} tiles shut in and closed; start ${S0.map(r2)}, end ${E0.map(r2)}, from ${FROM.x},${FROM.y}`);
}
if (args[0] !== '--hand') {
  const all = !args.length, t0 = Date.now();
  if (all || args.includes('--back')) back();
  if (all || args.includes('--things')) thingsAndShouts();
  if (all || args.includes('--ground')) await ground();
  if (all || args.includes('--data')) data();
  console.log(`made in ${Math.round((Date.now() - t0) / 1000)} s`);
}
