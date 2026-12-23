// THE OPEN DUNES baked for Godot (art/dunes.ts; read by godot/scripts/desert.gd): godot/assets/dunes/ (a laying after the first:
// WS_DUNES=<n>, godot/assets/dunes_n<n>/)
//   layout.json, monsters.json      the floor's grid and what stands on it, as every floor's; land.json: what only the desert has
//   heights.bin.gz, shade.bin.gz    the land's height, HG to a tile (float32, picture pixels); 1 where the sand is in shade
//   g_<x>_<y>.png                   THE GROUND, in blocks of BLOCK picture pixels: the sand alone, whatever stands on it
//   letters.png, letters.json       THE LETTERS, a layer of their own: slices by depth, the shadows they throw, the tiles they stand on
//   chest.png                       the chests, shut and open
//   npx tsx tools/godot_dunes.ts            all of it, four hands at once (about four minutes)
//   ... --data | --letters | --ground       that part alone. The letters alone may be changed or taken away: nothing else is touched.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { BANK_END, GATES, GR, LAND, LAYING, LETTERS, PANS, SAND, SOFT, SPOTS, STONES, WAY, WAY_LONG, ZPX, along, beyond, clearAt, crests, foldAt, gridRows, heightAt, letterHit, openAt, quickHeight, ridgeAt, sandAt, shadeAt, useGrid, wordsOf } from '../src/art/dunes';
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

const hands = (what: string): Promise<void> => Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((ok, no) => {
  spawn('npx', ['tsx', 'tools/godot_dunes.ts', '--part', what, '--hand', String(i)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`${what} ${i}: ${c}`)) : ok()));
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
} else if (part === 'letters') {
  readGrid();
  const out: object[] = [];
  LETTERS.forEach((L, n) => {
    if (n % HANDS !== hand) return;
    const [gx, gy] = on(L.at[0], L.at[1]).map(Math.round);
    const R = 340;
    const hits = new Map<number, { d: number; c: readonly number[] }>();
    for (let y = -R; y < R; y++) for (let x = -R; x < R; x++) {
      const q = letterHit(gx + x, gy + y, [L]);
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
    const near = LETTERS.slice(0, n).filter((o) => Math.hypot(o.at[0] - L.at[0], o.at[1] - L.at[1]) < 26).map((o) => on(o.at[0], o.at[1]).map(Math.round));
    const mine = dark.filter((p) => !near.some(([ox, oy]) => p.x >= ox - 260 && p.x < ox + 640 && p.y >= oy - 200 && p.y < oy + 330));
    if (mine.length) slices.push(box(mine, -1));
    for (const s of slices) out.push({ ...s, px: [...s.px], id: L.id });
  });
  fs.writeFileSync(`${GRID}_letters_${hand}`, JSON.stringify(out));
}

/** THE LETTERS packed on one sheet, and the tiles they stand on. */
function packLetters(): void {
  const slices: (Slice & { id: string })[] = Array.from({ length: HANDS }, (_, i) => JSON.parse(fs.readFileSync(`${GRID}_letters_${i}`, 'utf8'))).flat().map((s) => ({ ...s, px: new Map(s.px) }));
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
  if (H > 4096) throw new Error(`the letters' sheet is ${H} high`);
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
  if (tones.length * INK > 255) throw new Error(`${tones.length} tones in the letters`);
  fs.writeFileSync(`${OUT}/letters.png`, greyPng(W, H, d));
  const solid: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (![[0.5, 0.5], [0.2, 0.5], [0.8, 0.5], [0.5, 0.2], [0.5, 0.8]].every(([u, v]) => clearAt(x + u, y + v))) solid.push(y * w + x);
  // (NO PEN: open ground shut in by a letter is part of it)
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
  fs.writeFileSync(`${OUT}/letters.json`, JSON.stringify({ solid, tones, tone: INK, slices: slices.map((s, n) => ({ id: s.id, d: s.d, x: s.x, y: s.y, w: s.w, h: s.h, ...put[n] })) }));
  const said = wordsOf(LETTERS.map((L) => L.ch));
  if (said.length) throw new Error(`the letters spell ${said.join(', ')}`);
  console.log(`letters: ${LETTERS.map((L) => L.ch).join(' ')} (no word of two or three among them), ${slices.length} slices on ${W} x ${H}; ${solid.length} tiles stood on, ${penned} of them pens closed`);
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
  const solid = new Set<number>(JSON.parse(fs.readFileSync(`${OUT}/letters.json`, 'utf8')).solid);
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
      const a = k * 2.39996, r = 0.62 * Math.sqrt(k);
      const x = cx + Math.cos(a) * r + (dice(k, pid) - 0.5) * 0.5, y = cy + Math.sin(a) * r + (dice(k, pid + 50) - 0.5) * 0.5;
      const room = list[at.length] === 'giant' ? 1.3 : 0.86;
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
  // (a word lying in the shade under the hollow's A; the clear place kept in the bowl for the way home, on its far side)
  const under = STONES[5];
  let word: [number, number] = [under[0], under[1]];
  for (let k = 0; k < 300; k++) { const a = k * 2.4, r = 1.5 + k * 0.03; const x = under[0] + Math.cos(a) * r, y = under[1] + Math.sin(a) * r; if (free(x, y) && x > under[0]) { word = [r2(x), r2(y)]; break; } }
  const home = [SPOTS.boss[0] + 4.6, SPOTS.boss[1] - 5.2];
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({
    w, h, hg: HG, block: BLOCK, blocks: blocks().sort((a, b) => a[1] - b[1] || a[0] - b[0]), spots: SPOTS, way: WAY.map((p) => p.map(r2)), way_long: r2(WAY_LONG), bank_end: BANK_END, soft: SOFT.map((q) => q.map(r2)),
    pans: PANS.map((p) => p.map(r2)), gates: GATES, word, home, waits, chart: chart.join(''), tone: TONE, sand: SAND.map((c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`), edge: Array.from({ length: w * h }, (_, i) => Math.round(clampE(beyond((i % w) + 0.5, Math.floor(i / w) + 0.5)) * 10)),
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
  await hands('grid');
  if (all || args.includes('--letters')) await hands('letters').then(() => (readGrid(), packLetters()));
  if (args.includes('--pack')) readGrid(), packLetters();
  if (all || args.includes('--data')) data();
  if (all || args.includes('--ground')) {
    for (const f of fs.readdirSync(OUT)) if (/^g(round)?_.*\.png(\.import)?$/.test(f)) fs.rmSync(`${OUT}/${f}`);
    await hands('ground');
  }
  console.log(`made in ${Math.round((Date.now() - t0) / 1000)} s`);
}
