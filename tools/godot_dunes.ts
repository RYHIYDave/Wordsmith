// THE OPEN DUNES baked for Godot (art/dunes.ts; read by godot/scripts/desert.gd): godot/assets/dunes/ (a laying after the first:
// WS_DUNES=<n>, godot/assets/dunes_n<n>/)
//   layout.json, monsters.json      the floor's grid and what stands on it, as every floor's; land.json: what only the desert has
//   heights.bin.gz, shade.bin.gz    the land's height, HG to a tile (float32, picture pixels); 1 where the sand is in shade
//   g_<x>_<y>.png                   THE GROUND, in blocks of BLOCK picture pixels: the sand alone, whatever stands on it
//   giant.png, giant.json           THE FALLEN GIANT, a layer of his own: slices by depth, the shadows he throws, the tiles he lies on
//   chest.png                       the chests, shut and open
//   npx tsx tools/godot_dunes.ts            all of it, four hands at once (about four minutes)
//   ... --data | --giant | --ground         that part alone. The giant alone may be changed or taken away: nothing else is touched.
//   ... --look 0,5 --to <dir>               those of his pieces as they will lie, on their own sand: a picture each, nothing baked
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { BANK_END, GATES, GIANT, GR, LAND, LAYING, PANS, SAND, SOFT, SPOTS, STONES, WAY, WAY_LONG, ZPX, along, beyond, clearAt, crests, foldAt, giantHit, gridRows, heightAt, openAt, quickHeight, ridgeAt, sandAt, shadeAt, useGrid } from '../src/art/dunes';
import { Px } from '../src/engine/px';
import { trunk } from '../src/art/props';
import { encodePng } from './png.mjs';

const OUT = LAYING ? `godot/assets/dunes_n${LAYING}` : 'godot/assets/dunes';
fs.mkdirSync(OUT, { recursive: true });
const args = process.argv.slice(2);
const opt = (k: string): string => (args.includes(k) ? args[args.indexOf(k) + 1] : '');
const HG = 4;
const BLOCK = 512;
const HANDS = 4;
const TONE = 25;
const INK = 11;
function greyPng(w0: number, h0: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc((w0 + 1) * h0);
  for (let y = 0; y < h0; y++) Buffer.from(d.buffer, y * w0, w0).copy(raw, y * (w0 + 1) + 1);
  const chunk = (t: string, b: Buffer): Buffer => {
    const td = Buffer.concat([Buffer.from(t, 'ascii'), b]), n = Buffer.alloc(4), c = Buffer.alloc(4);
    n.writeUInt32BE(b.length);
    c.writeUInt32BE(zlib.crc32(td));
    return Buffer.concat([n, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w0, 0);
  ihdr.writeUInt32BE(h0, 4);
  ihdr[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const GRID = path.join(os.tmpdir(), `dunes_grid_${LAYING}`);
const part = opt('--part');
const [hand] = part ? [Number(opt('--hand'))] : [0];
const { w, h } = LAND;

const hands = (what: string, more: string[] = []): Promise<void> => Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => {
  spawn('npx', ['tsx', 'tools/godot_dunes.ts', '--part', what, '--hand', String(i), ...more], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${what} ${i}: ${c}`)) : ok()));
}))).then(() => undefined);
const readGrid = (): void => {
  const b = Buffer.concat(Array.from({ length: HANDS }, (_, i) => fs.readFileSync(`${GRID}_${i}`)));
  useGrid(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
};
const on = (x: number, y: number): [number, number] => [(x - y) * 32, (x + y) * 16 - quickHeight(x, y) * ZPX];
/** The blocks the phone's screen can show from anywhere he can stand. */
function blocks(): [number, number][] {
  const out = new Set<string>();
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    if (beyond(x, y) > 4) continue;
    const [sx, sy] = on(x, y);
    for (let by = Math.floor((sy - 420) / BLOCK); by <= Math.floor((sy + 400) / BLOCK); by++) for (let bx = Math.floor((sx - 740) / BLOCK); bx <= Math.floor((sx + 740) / BLOCK); bx++) out.add(`${bx},${by}`);
  }
  return [...out].map((k) => k.split(',').map(Number) as [number, number]);
}

type Slice = { d: number; x: number; y: number; w: number; h: number; px: Map<number, readonly number[]> };
const box = (list: { x: number; y: number; c: readonly number[] }[], d: number): Slice => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of list) (x0 = Math.min(x0, p.x)), (y0 = Math.min(y0, p.y)), (x1 = Math.max(x1, p.x)), (y1 = Math.max(y1, p.y));
  const W = x1 - x0 + 1;
  return { d, x: x0, y: y0, w: W, h: y1 - y0 + 1, px: new Map(list.map((p) => [(p.y - y0) * W + p.x - x0, p.c])) };
};

if (part === 'grid') {
  const H = h * GR;
  fs.writeFileSync(`${GRID}_${hand}`, Buffer.from(gridRows(Math.floor((H * hand) / HANDS), Math.floor((H * (hand + 1)) / HANDS)).buffer));
} else if (part === 'ground') {
  readGrid();
  blocks().forEach(([bx, by], n) => {
    if (n % HANDS !== hand) return;
    // (a byte a dot: which of the sand's tones it is, TONE apart; desert.gd's shader gives it its colour)
    const d = new Uint8Array(BLOCK * BLOCK);
    for (let j = 0; j < BLOCK; j++) for (let i = 0; i < BLOCK; i++) d[j * BLOCK + i] = SAND.indexOf(sandAt(bx * BLOCK + i, by * BLOCK + j)!.c) * TONE;
    fs.writeFileSync(`${OUT}/g_${bx}_${by}.png`, greyPng(BLOCK, BLOCK, d));
  });
} else if (part === 'giant') {
  readGrid();
  const out: object[] = [];
  GIANT.forEach((L, n) => {
    if (n % HANDS !== hand) return;
    const [gx, gy] = on(L.at[0], L.at[1]).map(Math.round);
    const R = 420;
    const hits = new Map<number, { d: number; c: readonly number[] }>();
    for (let y = -R; y < R; y++) for (let x = -R; x < R; x++) {
      const q = giantHit(gx + x, gy + y, [L]);
      if (q) hits.set((y + R) * R * 2 + x + R, { d: q.d, c: q.c });
    }
    const by = new Map<number, { x: number; y: number; c: readonly number[] }[]>();
    for (const [k, q] of hits) {
      // (the thin seam of ink where one part of it stands in front of another, or it ends in front of the sand in its own shade)
      const r = hits.get(k - 1), u = hits.get(k - R * 2);
      const c = (r && r.d < q.d - 1.1) || (u && u.d < q.d - 1.5) ? [42, 33, 56] : q.c;
      const b = Math.floor(q.d);
      if (!by.has(b)) by.set(b, []);
      by.get(b)!.push({ x: (k % (R * 2)) + gx - R, y: Math.floor(k / (R * 2)) + gy - R, c });
    }
    const slices = [...by].map(([b, l]) => box(l, b + 0.5));
    // its shadow on the sand (d -1): thrown to the lower right; where another's falls too, painted with the first of them
    const dark: { x: number; y: number; c: readonly number[] }[] = [];
    for (let y = gy - 200; y < gy + 330; y++) for (let x = gx - 260; x < gx + 640; x++) {
      const q = sandAt(x, y, true);
      if (q) dark.push({ x, y, c: q.c });
    }
    const near = GIANT.slice(0, n).filter((o) => Math.hypot(o.at[0] - L.at[0], o.at[1] - L.at[1]) < 26).map((o) => on(o.at[0], o.at[1]).map(Math.round));
    const mine = dark.filter((p) => !near.some(([ox, oy]) => p.x >= ox - 260 && p.x < ox + 640 && p.y >= oy - 200 && p.y < oy + 330));
    if (mine.length) slices.push(box(mine, -1));
    for (const s of slices) out.push({ ...s, px: [...s.px], id: L.id });
  });
  fs.writeFileSync(`${GRID}_giant_${hand}`, JSON.stringify(out));
}

if (part === 'look') {
  readGrid();
  opt('--of').split(',').map(Number).forEach((i, n) => {
    if (n % HANDS !== hand) return;
    const L = GIANT[i];
    const [gx, gy] = on(L.at[0], L.at[1]).map(Math.round);
    const W = 760, H = 600, d = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = gx - 330 + x, py = gy - 330 + y;
      const c = giantHit(px, py, [L])?.c ?? (sandAt(px, py, true) ?? sandAt(px, py)!).c;
      d.set([...c, 255], (y * W + x) * 4);
    }
    fs.writeFileSync(`${opt('--to')}/look_${LAYING}_${String(i).padStart(2, '0')}_${L.piece}.png`, encodePng(W, H, d));
  });
}

/** Whoever and whatever is laid on the floor already and stands where he lies now: set down on the nearest ground he can be reached on. Nobody else is touched. */
function roomFor(shut: Set<number>): number {
  const read = (f: string): any => JSON.parse(fs.readFileSync(`${OUT}/${f}.json`, 'utf8'));
  if (!['monsters', 'layout', 'land'].every((f) => fs.existsSync(`${OUT}/${f}.json`))) return 0;
  const who = read('monsters'), lay = read('layout'), land = read('land');
  const tile = (x: number, y: number): number => Math.floor(y) * w + Math.floor(x);
  const seen = new Set<number>([tile(lay.start.x, lay.start.y)]), todo = [...seen];
  while (todo.length) { const i = todo.pop()!; for (const k of [i - 1, i + 1, i - w, i + w]) if (!seen.has(k) && lay.walk[k] && !shut.has(k)) seen.add(k), todo.push(k); }
  const taken: [number, number][] = who.monsters.map((m: { x: number; y: number }) => [m.x, m.y]);
  let n = 0;
  const near = (x: number, y: number, room: number): [number, number] => {
    for (let k = 1; k < 4000; k++) {
      const a = k * 2.39996, r = 0.12 * Math.sqrt(k) * 1.6, p = Math.round((x + Math.cos(a) * r) * 100) / 100, q = Math.round((y + Math.sin(a) * r) * 100) / 100;
      if ([[0, 0], [0.45, 0], [-0.45, 0], [0, 0.45], [0, -0.45]].every(([u, v]) => seen.has(tile(p + u, q + v))) && beyond(p, q) < -1 && taken.every(([u, v]) => (u === x && v === y) || Math.hypot(u - p, v - q) > room)) return n++, taken.push([p, q]), [p, q];
    }
    throw new Error(`no room near ${x}, ${y}`);
  };
  for (const m of who.monsters) if (!seen.has(tile(m.x, m.y))) [m.x, m.y] = near(m.x, m.y, 1);
  for (const p of lay.props) if (shut.has(p.ty * w + p.tx) || ![-1, 1, -w, w].some((d) => seen.has(p.ty * w + p.tx + d))) {
    const [x, y] = near(p.x, p.y, 1);
    lay.walk[p.ty * w + p.tx] = 1;
    [p.tx, p.ty] = [Math.floor(x), Math.floor(y)];
    [p.x, p.y] = [p.tx + 0.5, p.ty + 0.5];
    lay.walk[p.ty * w + p.tx] = 0;
  }
  if (!seen.has(tile(land.word[0], land.word[1]))) land.word = near(land.word[0], land.word[1], 0.8);
  if (n) for (const [f, j] of [['monsters', who], ['layout', lay], ['land', land]] as const) fs.writeFileSync(`${OUT}/${f}.json`, JSON.stringify(j));
  return n;
}

/** HIS PIECES packed on one sheet, and the tiles they lie on. */
function packGiant(): void {
  const slices: (Slice & { id: string })[] = Array.from({ length: HANDS }, (_, i) => JSON.parse(fs.readFileSync(`${GRID}_giant_${i}`, 'utf8'))).flat().map((s) => ({ ...s, px: new Map(s.px) }));
  slices.sort((a, b) => b.h - a.h);
  const W = 2048;
  const shelves: { y: number; h: number; x: number }[] = [];
  let H = 0;
  const put = slices.map((s) => {
    let f = shelves.find((q) => q.x + s.w <= W && s.h <= q.h);
    if (!f) shelves.push((f = { y: H, h: s.h, x: 0 })), (H += s.h + 1);
    const p = { sx: f.x, sy: f.y };
    f.x += s.w + 1;
    return p;
  });
  if (H > 4096) throw new Error(`the giant's sheet is ${H} high`);
  // (a byte a dot, as the ground: 0 nothing, else which of `tones`, INK apart)
  const d = new Uint8Array(W * H);
  const tones: string[] = [];
  const hexOf = (c: readonly number[]): string => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  slices.forEach((s, n) => {
    for (const [k, c] of s.px) {
      let t = tones.indexOf(hexOf(c));
      if (t < 0) t = tones.push(hexOf(c)) - 1;
      d[(put[n].sy + Math.floor(k / s.w)) * W + put[n].sx + (k % s.w)] = (t + 1) * INK;
    }
  });
  if (tones.length * INK > 255) throw new Error(`${tones.length} tones in the giant`);
  fs.writeFileSync(`${OUT}/giant.png`, greyPng(W, H, d));
  const solid: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (![[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].every(([u, v]) => clearAt(x + u, y + v))) solid.push(y * w + x);
  // (NO PEN: open ground shut in by a piece is part of it)
  const shut = new Set(solid);
  const seen = new Uint8Array(w * h);
  const todo = [Math.floor(SPOTS.start[1]) * w + Math.floor(SPOTS.start[0])];
  seen[todo[0]] = 1;
  while (todo.length) {
    const i = todo.pop()!;
    for (const k of [i - 1, i + 1, i - w, i + w]) if (k > 0 && k < w * h && !seen[k] && !shut.has(k) && openAt((k % w) + 0.5, Math.floor(k / w) + 0.5)) (seen[k] = 1), todo.push(k);
  }
  let penned = 0;
  for (let i = 0; i < w * h; i++) if (!seen[i] && !shut.has(i) && openAt((i % w) + 0.5, Math.floor(i / w) + 0.5) && STONES.some((s) => Math.hypot(s[0] - (i % w), s[1] - Math.floor(i / w)) < 8)) solid.push(i), penned++;
  fs.writeFileSync(`${OUT}/giant.json`, JSON.stringify({ solid, tones, tone: INK, slices: slices.map((s, n) => ({ id: s.id, d: s.d, x: s.x, y: s.y, w: s.w, h: s.h, ...put[n] })) }));
  const moved = roomFor(new Set(solid));
  console.log(`giant: ${GIANT.map((L) => L.piece).join(' ')}: ${slices.length} slices on ${W} x ${H}; ${solid.length} tiles lain on, ${penned} of them pens closed; ${moved} that stood where he lies set down beside him`);
}

// ---------------------------------------------------------------------------------------------------------------------------
// WHO IS ON IT. THE SIX KINDS OF THE DESERT, and who stands in for each till it is in the game: change this table alone.

const KINDS: Record<string, { from: string; kind: string; name: string; life: number; dmg: number; speed: number; xp: number }> = {
  jackal: { from: 'floor11', kind: 'hound', name: 'Jackal', life: 52, dmg: 20, speed: 3.1, xp: 20 },
  dust_devil: { from: 'floor8v3', kind: 'devil', name: 'Dust Devil', life: 48, dmg: 20, speed: 2.6, xp: 20 },
  grub: { from: 'floor6v3', kind: 'rubbling', name: 'Beetle Grub', life: 38, dmg: 15, speed: 2.1, xp: 13 },
  raider: { from: 'floor10v3', kind: 'dagger', name: 'Raider', life: 70, dmg: 26, speed: 2.6, xp: 26 },
  raider_archer: { from: 'floor3v4', kind: 'archer', name: 'Raider Archer', life: 46, dmg: 19, speed: 2.4, xp: 22 },
  giant: { from: 'floor6v3', kind: 'qgolem', name: 'Sand Giant', life: 480, dmg: 58, speed: 1.1, xp: 150 },
};
type Mon = Record<string, unknown>;
const floorOf = (f: string): { monsters: Mon[]; defs: Record<string, unknown> } => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8'));
/** THE PACKS, along the way: [tiles along, tiles to the right, how it waits, who and how many, its rank]. `over`: beyond a crest, and
 * comes pouring over it; `under`: in the sand, till he is among them; `open`: in plain sight. */
type Pack = [number, number, 'open' | 'over' | 'under', Record<string, number>, ('leader' | 'blue')?];
const PACKS: Pack[] = [
  [11, 0, 'open', { grub: 14, raider: 2 }],
  [24, -6, 'over', { jackal: 16 }],
  [36, 4, 'open', { raider: 11, raider_archer: 5, giant: 1 }],
  [51, -3, 'under', { grub: 20 }],
  [63, 5, 'open', { dust_devil: 12, raider: 5 }, 'leader'],
  [66, -7, 'over', { jackal: 16 }],
  [74, 7, 'open', { dust_devil: 10, raider_archer: 5 }],
  [84, 4, 'open', { raider: 12, raider_archer: 6, giant: 1 }],
  [100, 7, 'open', { jackal: 17 }],
  [106, -8, 'over', { grub: 18, dust_devil: 4 }],
  [122, 7, 'open', { raider: 12, raider_archer: 5 }, 'blue'],
  [126, -7, 'over', { jackal: 18 }],
  [135, -6, 'open', { raider: 13, raider_archer: 4 }],
  [143, 2, 'under', { grub: 22 }],
  [151, 6, 'open', { grub: 15, giant: 1 }],
  [159, -4, 'open', { dust_devil: 14, giant: 1 }],
  [170, 8, 'open', { raider: 12, raider_archer: 6 }, 'leader'],
  [181, -3, 'over', { jackal: 17, giant: 1 }],
  [193, 4, 'under', { grub: 20 }],
  [207, 0, 'open', { raider: 12, raider_archer: 5, giant: 2 }],
  [200, -7, 'open', { jackal: 15 }],
  [214, -6, 'over', { dust_devil: 15 }],
  [220, 4, 'open', { grub: 14, raider: 3 }],
];
const dice = (n: number, k: number): number => { const v = Math.sin(n * 127.1 + k * 311.7 + LAYING * 74.7) * 43758.5453; return v - Math.floor(v); };

function data(): void {
  readGrid();
  const W = w * HG + 1;
  const hs = new Float32Array(W * (h * HG + 1));
  const sh = new Uint8Array(hs.length);
  let worst = 0;
  for (let j = 0; j <= h * HG; j++) for (let i = 0; i <= w * HG; i++) {
    const x = i / HG, y = j / HG, o = j * W + i;
    hs[o] = Math.round(quickHeight(x, y) * ZPX * 16) / 16;
    if (beyond(x, y) < BANK_END) {
      sh[o] = shadeAt(x, y, quickHeight(x, y) + 0.02) ? 1 : 0;
      worst = Math.max(worst, foldAt(x, y));
    }
  }
  fs.writeFileSync(`${OUT}/heights.bin.gz`, zlib.gzipSync(Buffer.from(hs.buffer), { level: 9 }));
  fs.writeFileSync(`${OUT}/shade.bin.gz`, zlib.gzipSync(sh, { level: 9 }));
  const solid = new Set<number>(JSON.parse(fs.readFileSync(`${OUT}/giant.json`, 'utf8')).solid);
  const tiles: number[] = [], walk: number[] = [], chart: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const open = x > 1 && y > 1 && x < w - 2 && y < h - 2 && openAt(x + 0.5, y + 0.5);
    tiles.push(open ? 1 : 0);
    walk.push(open ? 1 : 0);
    // (THE SMALL MAP's ground: 0 the bank, 1 shade, 2 sand, 3 lit, 4 a crest, 5 the bowl's floor)
    const [, u] = ridgeAt(x + 0.5, y + 0.5);
    const bowl = Math.hypot(x + 0.5 - SPOTS.boss[0], y + 0.5 - SPOTS.boss[1]);
    chart.push(beyond(x + 0.5, y + 0.5) > 1.5 && bowl > 15 ? 0 : bowl < 9 ? 5 : Math.abs(u - 0.72) < 0.045 || Math.abs(bowl - 14.6) < 0.6 ? 4 : shadeAt(x + 0.5, y + 0.5, quickHeight(x + 0.5, y + 0.5) + 0.02, undefined, false) ? 1 : u > 0.4 && u < 0.72 ? 3 : 2);
  }
  const free = (x: number, y: number, r = 0.6): boolean => [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => { const i = Math.floor(y + b) * w + Math.floor(x + a); return walk[i] === 1 && !solid.has(i); }) && beyond(x, y) < -1;

  // THE CHESTS, off the straight way: [tiles along, to the right]; the last two in the hollow, richer
  const chests: [number, number][] = [[20, 8], [55, -9], [78, 8], [112, 9], [137, -8], [168, -7], [186, 9], [205, 8]];
  const props: Mon[] = [];
  chests.forEach(([s, o], i) => {
    for (let k = 0; k < 60; k++) {
      const [x, y] = along(s + (dice(i, k) - 0.5) * k * 0.2, o * (1 - k / 80));
      const tx = Math.floor(x), ty = Math.floor(y);
      if (!free(tx + 0.5, ty + 0.5, 1.4)) continue;
      props.push({ i, kind: 'chest', x: tx + 0.5, y: ty + 0.5, tx, ty, state: 0, solid: true });
      walk[ty * w + tx] = 0;
      return;
    }
    throw new Error(`no room for chest ${i}`);
  });

  const src: Record<string, { monsters: Mon[]; defs: Record<string, unknown> }> = {};
  const model = (k: string): Mon => {
    const K = KINDS[k];
    src[K.from] ??= floorOf(K.from);
    const all = src[K.from].monsters.filter((m) => m.kind === K.kind);
    return { ...(all.find((m) => !m.elite && !m.champion && !m.rarity) ?? all[0]), elite: false, champion: false, rarity: undefined };
  };
  const monsters: Mon[] = [];
  const waits: Record<number, unknown> = {};
  const make = (k: string, x: number, y: number, pid: number, more: Mon = {}, big = 1): void => {
    const K = KINDS[k];
    const life = Math.round(K.life * big);
    monsters.push({ ...model(k), id: monsters.length + 1, name: K.name, x, y, packId: pid, life, maxLife: life, dmgMin: K.dmg * 0.8, dmgMax: K.dmg * 1.2, speed: K.speed, xp: Math.round(K.xp * (big > 1 ? 3 : 1)), state: 'sleep', words: [], half: [], carries: [], seed: dice(monsters.length, 5), ...more });
  };
  const WORDS = [['fire', 'swift'], ['frost'], ['lightning', 'power']];
  let ranked = 0;
  PACKS.forEach(([s0, o0, how, who, rank], pid) => {
    const s = s0 + (LAYING ? (dice(pid, 1) - 0.5) * 5 : 0), o = LAYING && dice(pid, 2) > 0.5 ? -o0 : o0;
    const [cx, cy] = along(s, o);
    const list = Object.entries(who).flatMap(([k, n]) => Array.from({ length: n }, () => k)).sort((a, b) => (a === 'giant' ? -1 : 0) - (b === 'giant' ? -1 : 0));
    const at: [number, number][] = [];
    for (let k = 0; at.length < list.length && k < 900; k++) {
      const a = k * 2.39996, r = 0.8 * Math.sqrt(k);
      const x = cx + Math.cos(a) * r + (dice(k, pid) - 0.5) * 0.5, y = cy + Math.sin(a) * r + (dice(k, pid + 50) - 0.5) * 0.5;
      const room = list[at.length] === 'giant' ? 1.8 : 1.36;
      if (free(x, y) && at.every(([p, q]) => Math.hypot(p - x, q - y) > room)) at.push([x, y]);
    }
    if (at.length < list.length) throw new Error(`pack ${pid}: room for ${at.length} of ${list.length}`);
    const words = rank ? WORDS[ranked++ % 3] : [];
    at.forEach(([x, y], i) => {
      const lead = rank === 'leader' && i === 0;
      const nm = words.map((v) => ({ fire: 'Flame', swift: 'Swift', frost: 'Frost', lightning: 'Lightning', power: 'Power' })[v]).join(' ');
      if (lead) make(list[i], x, y, pid, { rarity: 'leader', elite: true, words, carries: [words[0]], name: `${nm} ${KINDS[list[i]].name}` }, 4);
      else if (rank === 'leader') make(list[i], x, y, pid, { rarity: 'minion', words, half: words });
      else if (rank === 'blue' && i < 5) make(list[i], x, y, pid, { rarity: 'blue', champion: true, words, name: `${nm} ${KINDS[list[i]].name}`, carries: i === 0 ? words : [] }, 2);
      else make(list[i], x, y, pid);
    });
    waits[pid] = { how, x: cx, y: cy, n: list.length };
  });
  const count = monsters.length;
  // THE BOSS'S STAND-IN, till the desert's own is in: a Warden of the first floor, in the middle of the bowl
  const f1 = floorOf('floor1v4');
  const boss = f1.monsters.find((m) => m.boss)!;
  monsters.push({ ...boss, id: count + 1, x: SPOTS.boss[0], y: SPOTS.boss[1], packId: -1, life: 5200, maxLife: 5200, dmgMin: 40, dmgMax: 56, xp: 900, words: [], half: [], carries: ['power'], state: 'sleep' });
  const defs = Object.assign({}, f1.defs, ...Object.values(src).map((q) => q.defs));
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: SPOTS.start[0], y: SPOTS.start[1] }, monsters, defs }));

  const zero = walk.map(() => 0);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({
    depth: 10, seed: LAYING + 1, w, h, title: { name: 'The Open Dunes', level: '' }, ways: null, body: null, tiles, variant: zero, cut: null, height: null, walk, low: zero,
    stair: null, step: null, open: tiles, start: { x: SPOTS.start[0], y: SPOTS.start[1], fx: 0, fy: -1 }, boss: { x: SPOTS.boss[0], y: SPOTS.boss[1] },
    // (the rooms: where he comes in, the hollows the floor's encounters may stand in, the boss's ground)
    rooms: [
      { id: 0, x: Math.round(SPOTS.start[0]) - 6, y: Math.round(SPOTS.start[1]) - 6, w: 12, h: 12, kind: 'start', path: 0 },
      ...PANS.map((p, i) => ({ id: i + 1, x: Math.round(p[0]) - 4, y: Math.round(p[1]) - 4, w: 8, h: 8, kind: 'normal', path: i + 1 })),
      { id: 9, x: Math.round(SPOTS.boss[0]) - 9, y: Math.round(SPOTS.boss[1]) - 9, w: 18, h: 18, kind: 'boss', path: 9 },
    ],
    props, doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: Object.keys(waits).map(Number), arena: null,
  }));
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  // (a word lying in the shade in the shade of the hollow's first piece; the clear place kept in the bowl for the way home, on its far side)
  const under = STONES[5];
  let word: [number, number] = [under[0], under[1]];
  for (let k = 0; k < 300; k++) { const a = k * 2.4, r = 1.5 + k * 0.03; const x = under[0] + Math.cos(a) * r, y = under[1] + Math.sin(a) * r; if (free(x, y) && x > under[0]) { word = [r2(x), r2(y)]; break; } }
  const home = [SPOTS.boss[0] + 4.6, SPOTS.boss[1] - 5.2];
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({
    w, h, hg: HG, block: BLOCK, blocks: blocks().sort((a, b) => a[1] - b[1] || a[0] - b[0]), spots: SPOTS, way: WAY.map((p) => p.map(r2)), way_long: r2(WAY_LONG), bank_end: BANK_END, soft: SOFT.map((q) => q.map(r2)),
    pans: PANS.map((p) => p.map(r2)), stones: STONES.map((p) => p.map(r2)), gates: GATES, word, home, waits, chart: chart.join(''), tone: TONE, sand: SAND.map((c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`), edge: Array.from({ length: w * h }, (_, i) => Math.round(clampE(beyond((i % w) + 0.5, Math.floor(i / w) + 0.5)) * 10)),
    crests: crests().map((c) => [c[0], c[1], c[2] * ZPX, c[3]].map(r2)),
  }));
  // THE CHESTS: the game's own, in sun-bleached wood and brass
  const wood = ['#3a2438', '#5e3c44', '#8a5a4a', '#b07c5c', '#d3a163'] as never, brass = ['#4a3320', '#7a5528', '#b5822e', '#e0b040', '#ffe08a'] as never;
  const look = { a: 0.42, b: 0.27, rim: 14, rise: 8, wood, lid: wood, metal: brass, stone: null, planks: [7] };
  const both = new Px(112, 64);
  both.blit(trunk(56, 64, 28, 48, look as never, false), 0, 0);
  both.blit(trunk(56, 64, 28, 48, look as never, true), 56, 0);
  fs.writeFileSync(`${OUT}/chest.png`, encodePng(112, 64, new Uint8Array(both.d.buffer)));
  console.log(`data: way ${WAY_LONG.toFixed(0)} tiles; ${count} monsters in ${PACKS.length} packs; ${props.length} chests; ${blocks().length} blocks; the steepest ground falling away from the eye ${worst.toFixed(2)} of the line of sight (1: ground hidden)`);
}
const clampE = (v: number): number => Math.max(-9, Math.min(12, v));

if (!part) {
  const all = args.length === 0;
  const t0 = Date.now();
  if (!args.includes('--old')) await hands('grid');
  if (args.includes('--look')) await hands('look', ['--of', opt('--look'), '--to', opt('--to')]);
  if (all || args.includes('--giant')) await hands('giant').then(() => (readGrid(), packGiant()));
  if (args.includes('--pack')) readGrid(), packGiant();
  if (all || args.includes('--data')) data();
  if (all || args.includes('--ground')) {
    for (const f of fs.readdirSync(OUT)) if (/^g(round)?_.*\.png(\.import)?$/.test(f)) fs.rmSync(`${OUT}/${f}`);
    await hands('ground');
  }
  console.log(`made in ${Math.round((Date.now() - t0) / 1000)} s`);
}
