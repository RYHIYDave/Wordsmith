// THE WALKING HERD baked for Godot (art/beasts_floor.ts; read by godot/scripts/jungle/herd.gd): godot/assets/herd/<sheet>.bin, one byte a dot,
// <sheet>_inks.png its list of colours, herd.json where each picture lies, land.json what the floor is (backs, ways, packs' places, the grid).
//   npx esbuild tools/godot_herd.ts --bundle --platform=node --format=esm --outfile=/tmp/herd.mjs && node /tmp/herd.mjs bake [only=back1,stand,leg,far,sky,turn]
//   node /tmp/herd.mjs land            the floor's own files (fast)
//   node /tmp/herd.mjs look back=3 out=<png> | stand=hut1 out=<png>
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { SUNSET, evening, farOne } from '../src/art/beasts_herd';
import { render, rng } from '../src/art/beasts_ink';
import type { Picture } from '../src/art/beasts_ink';
import { DEPTH, PERIOD, STRIDE, STRIPS, leg, legView, strip } from '../src/art/beasts_walk';
import { FL, HERD, K, OVER, STAND_V, WAYS, edge, floorBack, inside, laid, standing } from '../src/art/beasts_floor';
import { trunk, TRUNKS } from '../src/art/beasts_morning';
import { encodePng } from './png.mjs';

void SUNSET;
const OUT = 'godot/assets/herd';
const cmd = process.argv[2], a = Object.fromEntries(process.argv.slice(3).map((q) => q.split('=')));
interface Cut { name: string; sheet: string; x: number; y: number; w: number; h: number; d: Buffer }
const PXA = 45.255, PXB = 22.627, PXZ = 39.192, none = { z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) };
/** A back's picture, wide enough for its head and tail. */
function viewOf(i: number): { w: number; h: number; ox: number; oy: number } {
  const b = HERD[i], hl = b.lobes[0][2], left = b.head ? b.head.f + 17.5 * b.head.k + 2.5 : 17, right = Math.max(hl + 5 * (b.lobes[0][3] / 5.6), 16);
  const near = Math.max(...b.near.map((g) => g.end), ...b.lobes.map((l) => l[1] + l[3])) + 1.4, far = Math.max(...b.far.map((g) => -g.end), ...b.lobes.map((l) => l[3] - l[1])) + 1.6;
  const ox = Math.ceil((left * 0.99 + far * 0.14) * K * PXA), oy = Math.ceil((far + 2.6) * K * PXB + (b.id === 'great' || b.id === 'nests' ? 90 : 50) + 0.14 * hl * K * PXB);
  return { w: ox + Math.ceil((right + near * 0.14) * K * PXA), h: oy + Math.ceil(near * K * PXB + (b.id === 'cliff' ? 10 : b.id === 'great' ? 13 : 8) * K * PXZ), ox, oy };
}
function cut(name: string, sheet: string, p: Picture, v: { ox: number; oy: number }, pad = 0): Cut {
  const { w, h, d } = p; let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
  x0 = Math.max(0, x0 - pad); x1 = Math.min(w - 1, x1 + pad);
  const W = x1 - x0 + 1, H = y1 - y0 + 1, o = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) for (let i = 0; i < W * 4; i++) o[y * W * 4 + i] = d[((y + y0) * w + x0) * 4 + i];
  return { name, sheet, x: x0 - v.ox, y: y0 - v.oy, w: W, h: H, d: o };
}
const back = (i: number): Picture => { const b = floorBack(i); return render(b.s, { ...b.look, view: viewOf(i), keep: b.keep }); };
/** The head that turns (the mushrooms' beast): from looking on ahead round to him, `TURNS` pictures. */
const TURNS = 8;
function turned(i: number, q: number): { p: Picture; v: { w: number; h: number; ox: number; oy: number } } {
  const b = floorBack(i, 'head', q / (TURNS - 1)), v = viewOf(i); v.h += 120; v.oy += 60; v.ox += 60; v.w += 60; v.h += 60;
  return { p: render(b.s, { ...b.look, view: v, keep: b.keep }), v };
}
interface Job { name: string; sheet: string; make: () => Cut[] }
function jobs(): Job[] {
  const J: Job[] = [];
  HERD.forEach((b, i) => J.push({ name: `back_${i}`, sheet: `back${i}`, make: () => [cut(`back_${i}`, `back${i}`, back(i), viewOf(i))] }));
  const turner = HERD.findIndex((b) => b.head?.apart);
  for (let q = 0; q < TURNS; q++) J.push({ name: `turn_${q}`, sheet: 'turn', make: () => { const t = turned(turner, q); return [cut(`turn_${q}`, 'turn', t.p, t.v)]; } });
  for (const n of new Set([...HERD.flatMap((b) => b.things.map((t) => t[0])), 'chest1', 'chest2'])) J.push({ name: `st_${n}`, sheet: 'stand', make: () => [cut(`st_${n}`, 'stand', standing(n), STAND_V, 7)] });
  for (let q = 0; q < 6; q++) J.push({ name: `leg_${q}`, sheet: 'leg', make: () => Array.from({ length: STRIDE / 12 }, (_, i) => { const n = q * (STRIDE / 12) + i; return cut(`leg_${n}`, 'leg', leg(n / (STRIDE / 2)), legView()); }) });
  J.push({ name: 'far', sheet: 'far', make: () => [...Array.from({ length: STRIPS }, (_, i) => cut(`strip_${i}`, 'far', strip(i), { ox: 0, oy: 70 })), cut('sky', 'far', { w: 1400, h: 300, d: evening(1400, 300, 299, 420, 0, 1), ...none }, { ox: 0, oy: 299 })] });
  J.push({ name: 'trunk', sheet: 'trunk', make: () => Array.from({ length: TRUNKS }, (_, i) => { const t = trunk(i); return cut(`trunk_${i}`, 'trunk', t.p, t.v); }) });
  J.push({ name: 'herd', sheet: 'herd', make: () => Array.from({ length: 24 }, (_, i) => { const v = { w: 300, h: 130, ox: 180, oy: 40 }; return cut(`far_${i}`, 'herd', farOne(i / 24, v), v); }) });
  return J;
}
/** A LIST OF COLOURS for a set of pictures, brought down to `n` by the nearest. */
function inksOf(cuts: Cut[], n: number): number[][] {
  const count = new Map<number, number>();
  for (const c of cuts) for (let i = 0; i < c.d.length; i += 4) if (c.d[i + 3] === 255) { const k = (c.d[i] << 16) | (c.d[i + 1] << 8) | c.d[i + 2]; count.set(k, (count.get(k) ?? 0) + 1); }
  const P = [...count].map(([k, w]) => [k >> 16, (k >> 8) & 255, k & 255, Math.pow(w, 0.6)]);
  if (P.length <= n) return P.map((p) => p.slice(0, 3));
  P.sort((p, q) => q[3] - p[3]);
  let C = [P[0].slice(0, 3)];
  const dist = (p: number[], c: number[]): number => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2, near = P.map((p) => dist(p, C[0]));
  while (C.length < n) { let b = 0, v = -1; for (let i = 0; i < P.length; i++) { const q = near[i] * P[i][3]; if (q > v) (v = q), (b = i); } const c = P[b].slice(0, 3); C.push(c); for (let i = 0; i < P.length; i++) near[i] = Math.min(near[i], dist(P[i], c)); }
  for (let it = 0; it < 5; it++) {
    const S = C.map(() => [0, 0, 0, 0]);
    for (const p of P) { let b = 0, v = 1e9; for (let i = 0; i < C.length; i++) { const q = dist(p, C[i]); if (q < v) (v = q), (b = i); } const s = S[b]; for (let i = 0; i < 3; i++) s[i] += p[i] * p[3]; s[3] += p[3]; }
    C = C.map((c, i) => (S[i][3] ? S[i].slice(0, 3).map((v) => Math.round(v / S[i][3])) : c));
  }
  return C;
}
function pack(tmp: string): void {
  fs.mkdirSync(OUT, { recursive: true });
  const cuts: Cut[] = fs.readdirSync(tmp).filter((f) => f.endsWith('.json')).sort().flatMap((f) => (JSON.parse(fs.readFileSync(`${tmp}/${f}`, 'utf8')) as Cut[]).map((c, i) => ({ ...c, d: zlib.inflateSync(fs.readFileSync(`${tmp}/${f}.${i}`)) })));
  const J = `${OUT}/herd.json`, at: Record<string, unknown> = fs.existsSync(J) ? JSON.parse(fs.readFileSync(J, 'utf8')) : {};
  let all = 0, disk = 0;
  for (const sheet of [...new Set(cuts.map((c) => c.sheet))]) {
    const C = cuts.filter((c) => c.sheet === sheet), L = inksOf(C, 255), row = new Uint8Array(1024), memo = new Map<number, number>();
    L.forEach((c, i) => row.set([c[0], c[1], c[2], 255], (i + 1) * 4));
    const place = (d: Buffer, i: number): number => {
      if (d[i + 3] < 255) return 0;
      const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2], m = memo.get(k); if (m !== undefined) return m;
      let b = 0, v = 1e9; L.forEach((c, j) => { const q = (d[i] - c[0]) ** 2 + (d[i + 1] - c[1]) ** 2 + (d[i + 2] - c[2]) ** 2; if (q < v) (v = q), (b = j); });
      memo.set(k, b + 1); return b + 1;
    };
    const W = Math.max({ leg: 1400, stand: 1200, herd: 1200, turn: 2150 }[sheet] ?? 0, ...C.map((c) => c.w));
    let x = 0, y = 0, high = 0;
    const spots = [...C].sort((p, q) => q.h - p.h).map((c) => { if (x + c.w > W) (x = 0), (y += high + 1), (high = 0); const s = { c, x, y }; x += c.w + 1; high = Math.max(high, c.h); return s; });
    const H = y + high, img = new Uint8Array(W * H);
    if (W > 4096 || H > 4096) throw new Error(`${sheet}: ${W} x ${H}`);
    for (const s of spots) { for (let j = 0; j < s.c.h; j++) for (let i = 0; i < s.c.w; i++) img[(s.y + j) * W + s.x + i] = place(s.c.d, (j * s.c.w + i) * 4); at[s.c.name] = [sheet, s.x, s.y, s.c.w, s.c.h, s.c.x, s.c.y]; }
    const hd = Buffer.alloc(8); hd.writeUInt32LE(W, 0); hd.writeUInt32LE(H, 4);
    fs.writeFileSync(`${OUT}/${sheet}.bin`, Buffer.concat([hd, zlib.deflateSync(img, { level: 9 })]));
    fs.writeFileSync(`${OUT}/${sheet}_inks.png`, encodePng(256, 1, row));
    const b = fs.statSync(`${OUT}/${sheet}.bin`).size; all += W * H; disk += b;
    console.log(`${sheet}: ${C.length} pictures, ${W} x ${H}, ${((W * H) / 1e6).toFixed(2)} MB held, ${(b / 1e6).toFixed(2)} MB on disk`);
  }
  fs.writeFileSync(J, JSON.stringify(at));
  console.log(`all: ${(all / 1e6).toFixed(1)} MB held, ${(disk / 1e6).toFixed(1)} MB on disk`);
}
/** THE CHESTS: [back, f, l]. */
const CHESTS: readonly (readonly [number, number, number])[] = [[4, -11.0, 1.6], [8, -10.4, 1.2], [9, -13.4, -1.0]];
/** WHO LIVES HERE, one word a kind; the game's own monsters stand in till the jungle's are drawn: change a line here and bake `land`.
 *  [the stand-in's kind, the floor's file it is taken from, life, blow least and most]. `lousey`: the small lice, this floor's own. */
const WHO: Record<string, readonly [string, string, number, number, number]> = {
  louse: ['lousey', 'louse', 24, 7, 10], crab: ['wolf', 'floor9', 40, 9, 14], herder: ['dagger', 'floor9', 48, 10, 16], slinger: ['chanter', 'floor9', 40, 9, 14],
  charger: ['brute', 'floor9', 150, 20, 30], hornet: ['bat', 'floor2', 22, 7, 11], vine: ['cultist', 'floor9', 48, 10, 17],
};
/** THE PACKS: [back, who, how many, f, l, how they come: `lie` in plain sight, `climb` up over its near side, `pop` out of the hide, `fly` in
 *  from the trees; which wave of that back: the next comes when the one before is thinned]. */
type Pack = readonly [number, string, number, number, number, 'lie' | 'climb' | 'pop' | 'fly', number];
const PACKS: readonly Pack[] = [
  [1, 'crab', 6, 2, -1.6, 'lie', 0], [1, 'hornet', 6, -4, -3, 'fly', 1], [1, 'crab', 8, -5, 5, 'climb', 1], [1, 'herder', 6, -8, 0, 'lie', 0],
  [2, 'slinger', 4, 1, -2.8, 'lie', 0], [2, 'herder', 8, 6, 0, 'lie', 0], [2, 'crab', 12, -2, 5, 'climb', 1], [2, 'hornet', 10, 3, -4, 'fly', 2],
  [3, 'louse', 12, -6, 0, 'lie', 0], [3, 'charger', 2, -1, 0, 'lie', 0], [3, 'louse', 14, 0, 3, 'climb', 1], [3, 'vine', 4, 5, 0, 'lie', 0], [3, 'crab', 6, 2, 3, 'climb', 2],
  [4, 'herder', 10, 5, 1, 'lie', 0], [4, 'slinger', 5, -5, -2, 'lie', 0], [4, 'crab', 12, 0, 5, 'climb', 1], [4, 'charger', 2, -8, 0, 'lie', 0], [4, 'herder', 10, -9, 2, 'lie', 0], [4, 'hornet', 10, -4, -4, 'fly', 2],
  [5, 'vine', 5, 2, -3, 'lie', 0], [5, 'crab', 10, 8, 0, 'lie', 0], [5, 'crab', 8, -9, 1, 'lie', 0], [5, 'louse', 14, 0, 5, 'climb', 1], [5, 'charger', 2, 0, 0, 'lie', 0], [5, 'hornet', 6, 4, -4, 'fly', 2],
  [6, 'louse', 14, 1, 0, 'lie', 0], [6, 'louse', 16, 2, 0.4, 'pop', 1], [6, 'herder', 6, 7, 2, 'lie', 0], [6, 'louse', 16, -2, 0.2, 'pop', 2],
  [7, 'hornet', 12, 0, -3, 'fly', 1], [7, 'charger', 2, 3, 0, 'lie', 0], [7, 'crab', 10, 1, 1, 'lie', 0], [7, 'louse', 12, 0, 4, 'climb', 2],
  [8, 'hornet', 12, 2, -2, 'lie', 0], [8, 'crab', 10, 5, 2, 'lie', 0], [8, 'slinger', 5, -6, -3, 'lie', 0], [8, 'charger', 2, -7, 1, 'lie', 0], [8, 'hornet', 14, -2, -4, 'fly', 1], [8, 'herder', 8, -4, 5, 'climb', 2],
  [9, 'herder', 12, 9, 1, 'lie', 0], [9, 'slinger', 6, 5, -4, 'lie', 0], [9, 'crab', 12, -6, 2, 'lie', 0], [9, 'charger', 3, 13, 0, 'lie', 0], [9, 'louse', 14, 9, 6, 'climb', 1], [9, 'hornet', 8, 12, -3, 'fly', 2], [9, 'vine', 6, 16, 0.6, 'lie', 0],
];
/** THE FLOOR: every back's place as they touch, its outline, ledges and things; the ways; the grid the monsters find their way on. */
function land(): void {
  const { at, miss } = laid(); if (miss.length) throw new Error(miss.join('; '));
  const O = at.map(([f, l]) => [(FL.F[0] * f + FL.L[0] * l) * K, (FL.F[1] * f + FL.L[1] * l) * K]);
  // (the map's own middle: all of it well away from its corner)
  const W = (q: number[]): [number, number] => [(q[0] + q[1]) / Math.SQRT2, (q[1] - q[0]) / Math.SQRT2], ends: [number, number][] = [];
  HERD.forEach((b, i) => { for (const [f, l] of [[b.lobes[0][2] + 4, 0], [-b.lobes[0][2] - 4, 0], [0, 11], [0, -14]]) ends.push(W([O[i][0] + (FL.F[0] * f + FL.L[0] * l) * K, O[i][1] + (FL.F[1] * f + FL.L[1] * l) * K])); });
  const x0 = Math.min(...ends.map((e) => e[0])), y0 = Math.min(...ends.map((e) => e[1])), PAD = 18, mx = Math.ceil(PAD - x0), my = Math.ceil(PAD - y0);
  const w = Math.ceil(Math.max(...ends.map((e) => e[0]))) + mx + 6, h = Math.ceil(Math.max(...ends.map((e) => e[1]))) + my + 6;
  const nav: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x + 0.5 - mx, Y = y + 0.5 - my, p = (X - Y) / Math.SQRT2, q = (X + Y) / Math.SQRT2; let on = 0;
    HERD.forEach((b, i) => {
      const d = [p - O[i][0], q - O[i][1]], f = (d[0] * FL.F[0] + d[1] * FL.F[1]) / K, l = (d[0] * FL.L[0] + d[1] * FL.L[1]) / K;
      if (Math.abs(f) > 30 || Math.abs(l) > 18) return;
      const ok = b.lobes.some(([cf, cl, x1, w1]) => Math.hypot((f - cf) / (x1 - 0.62), (l - cl) / (w1 - 0.62)) < 1) || [...b.near, ...b.far].some((g) => Math.abs(f - g.f) < Math.max(0.72, g.half - 1.05) && l * Math.sign(g.end) > 0 && Math.abs(l) < Math.abs(g.end) + 0.3);
      if (ok && !b.things.some((t) => t[3] > 0 && Math.hypot(f - t[1], (l - t[2]) * 1.1) < t[3] + 0.42)) on = 1;
    });
    nav.push(on);
  }
  const zero = nav.map(() => 0), one = nav.map(() => 1), spot = (i: number, f: number, l: number): { x: number; y: number } => { const v = W([O[i][0] + (FL.F[0] * f + FL.L[0] * l) * K, O[i][1] + (FL.F[1] * f + FL.L[1] * l) * K]); return { x: v[0] + mx, y: v[1] + my }; };
  const start = spot(0, 3, 4.4);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({ depth: 9, seed: 1, w, h, title: { name: 'The Walking Herd', level: '' }, ways: null, body: null, tiles: nav.map((v) => (v ? 1 : 3)), variant: zero, cut: null, height: null, walk: one, low: zero, stair: null, step: null, open: one, start: { ...start, fx: 0, fy: -1 }, boss: start, rooms: [{ id: 0, x: 2, y: 2, w: w - 4, h: h - 4, kind: 'start', path: 0 }], props: CHESTS.map(([i, f, l], j) => { const c = spot(i, f, l); return { i: j, kind: 'chest', ...c, tx: Math.floor(c.x), ty: Math.floor(c.y), state: 0, solid: false }; }), ...rest() }));
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ k: K, over: OVER, F: [FL.F[0], FL.F[1]], L: [FL.L[0], FL.L[1]], mid: [mx, my], at: O, ways: WAYS, depth: DEPTH, period: PERIOD, stride: STRIDE / 2, turns: TURNS,
    backs: HERD.map((b, i) => ({ id: b.id, lobes: b.lobes, near: b.near, far: b.far, legs: b.legs.map((f) => [f, edge(b, f, 1), edge(b, f, -1)]), things: b.things, pool: b.pool ?? null, head: b.head, turner: !!b.head?.apart, row: [0, 1, 2, 3, 3, 4, 5, 6, 6, 7][i] })), nav: nav.join('') }));
  // who stands where
  const files = new Map<string, { defs: Record<string, Record<string, unknown>>; monsters: Record<string, unknown>[] }>(), defs: Record<string, unknown> = {}, monsters: unknown[] = [], who: Record<string, unknown[]> = {}, r = rng(41);
  const open = (i: number, f: number, l: number): boolean => inside(HERD[i], f, l) > 0.13 && !HERD[i].things.some((t) => t[3] > 0 && Math.hypot(f - t[1], l - t[2]) < t[3] + 0.5);
  let id = 0, packId = 0;
  for (const [i, word, n, pf, pl, how, wave] of PACKS) {
    const [kind, file, life, lo, hi] = WHO[word];
    if (!files.has(file)) files.set(file, JSON.parse(fs.readFileSync(`godot/assets/${file}/monsters.json`, 'utf8')));
    const F = files.get(file)!, plain = F.monsters.find((m) => m.kind === kind && !m.elite && !m.champion && !(m.words as unknown[])?.length) ?? F.monsters.find((m) => m.kind === kind)!;
    defs[kind] = { ...F.defs[kind], life, dmgMin: lo, dmgMax: hi, minDepth: 99 };
    packId++;
    const put: [number, number][] = [];
    for (let j = 0; j < n; j++) {
      let f = pf, l = pl;
      for (let q = 0; q < 200; q++) { const s = 0.8 + q * 0.03, a = r() * 6.28, d = Math.sqrt(r()) * s * 1.6; f = pf + Math.cos(a) * d * 1.5; l = pl + Math.sin(a) * d; if (how === 'climb') { l = edge(HERD[i], f, 1) - 0.8; if (Math.abs(f) < HERD[i].lobes[0][2] - 2) break; } else if (open(i, f, l) && !put.some((p) => Math.hypot(p[0] - f, p[1] - l) < (kind === 'brute' ? 1.6 : 0.85))) break; }
      put.push([f, l]);
      const at = spot(i, f, l); id++;
      monsters.push({ ...plain, id, packId, ...at, r: Math.min(0.45, plain.r as number), life, maxLife: life, dmgMin: lo, dmgMax: hi, elite: false, champion: false, boss: false, rarity: undefined, words: [], half: [], carries: [], state: 'sleep', dead: false, seen: false, seed: r(), xp: kind === 'brute' ? 30 : 9 });
      who[id] = [i, wave, how, word];
    }
  }
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: start, defs, monsters }));
  fs.writeFileSync(`${OUT}/who.json`, JSON.stringify(who));
  const by = HERD.map((b, i) => `${b.id} ${PACKS.filter((p) => p[0] === i).reduce((v, p) => v + p[2], 0)}`);
  console.log(`packs: ${PACKS.length}, monsters ${id} (${by.join(', ')})`);
  console.log(`land: ${w} x ${h}, ${nav.filter((v) => v).length} tiles to walk on`);
}
/** (what a floor's file has besides: as the proof's had it) */
function rest(): Record<string, unknown> {
  const p = JSON.parse(fs.readFileSync('godot/assets/herdwalk/layout.json', 'utf8')) as Record<string, unknown>;
  for (const k of ['depth', 'seed', 'w', 'h', 'title', 'ways', 'body', 'tiles', 'variant', 'cut', 'height', 'walk', 'low', 'stair', 'step', 'open', 'start', 'boss', 'rooms', 'props']) delete p[k];
  return p;
}
if (cmd === 'land') land();
else if (cmd === 'look') {
  const t0 = Date.now(), p = a.back ? back(Number(a.back)) : a.turn ? turned(5, Number(a.turn)).p : a.trunk ? trunk(Number(a.trunk)).p : standing(a.stand);
  fs.writeFileSync(a.out, encodePng(p.w, p.h, p.d)); console.log(a.out, p.w, p.h, Date.now() - t0);
} else if (cmd === 'part') {
  jobs().filter((j) => !a.only || a.only.split(',').includes(j.sheet)).forEach((j, i) => {
    if (i % Number(a.of) !== Number(a.n)) return;
    const c = j.make();
    c.forEach((q, k) => fs.writeFileSync(`${a.tmp}/${j.name}.json.${k}`, zlib.deflateSync(q.d, { level: 1 })));
    fs.writeFileSync(`${a.tmp}/${j.name}.json`, JSON.stringify(c.map((q) => ({ ...q, d: null }))));
  });
} else if (cmd === 'bake') {
  const tmp = fs.mkdtempSync('/tmp/herd-'), of = 4, t0 = Date.now();
  await Promise.all(Array.from({ length: of }, (_, n) => new Promise<void>((ok, no) => spawn(process.execPath, [process.argv[1], 'part', `n=${n}`, `of=${of}`, `tmp=${tmp}`, ...(a.only ? [`only=${a.only}`] : [])], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${n}`)) : ok())))));
  pack(tmp); fs.rmSync(tmp, { recursive: true });
  console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
}
