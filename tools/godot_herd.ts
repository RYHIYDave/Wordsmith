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
/** WHO LIVES HERE, one word a kind (art/herd_folk.ts paints them, godot/scripts/jungle/folk_<word>.gd is what they do): [name, life, blow least
 *  and most, how broad, what it is worth]. The vine spirits come from the logging camp's painter: their places are left empty. */
const WHO: Record<string, readonly [string, number, number, number, number, number]> = {
  louse: ['Small Louse', 18, 5, 7, 0.2, 2], hornet: ['Hide Hornet', 40, 12, 17, 0.3, 9], crab: ['Moss Crab', 60, 17, 24, 0.42, 12], herder: ['Herder', 120, 19, 27, 0.34, 16], calf: ['The Young Beast', 1500, 62, 78, 1.1, 160],
};
/** One of a pack: where, how it is found, the way it looks (from its head's way, turned to its left, degrees), the rib it is tied to. */
interface One { f: number; l: number; post?: string; look?: number; tie?: readonly [number, number] }
interface Pack { b: number; who: string; wave: number; /** `lie` in plain sight, `climb` up over its near side, `pop` out of the hide, `fly` in from the trees */ how: 'lie' | 'climb' | 'pop' | 'fly'; ones: One[] }
const pr = rng(41);
/** A LINE along a seam of the hide, from `f0` to `f1`, the head of it first. */
const seam = (f0: number, f1: number, l: (f: number) => number): One[] => { const n = Math.round(Math.abs(f1 - f0) / 0.56), out: One[] = []; for (let i = 0; i <= n; i++) { const f = f1 + ((f0 - f1) * i) / n; out.push({ f, l: l(f) }); } return out; };
/** The two lips of the old wound. */
const lip = (e: number) => (f: number): number => { const u = (f - 0.6) / 9.4; return 0.2 + 0.55 * Math.sin(f * 0.42 + 1) + e * (0.45 + 1.9 * Math.pow(Math.max(0, 1 - u * u), 0.7)); };
const some = (n: number, f: number, l: number, wf: number, wl: number, post = ''): One[] => Array.from({ length: n }, () => ({ f: f + (pr() - 0.5) * 2 * wf, l: l + (pr() - 0.5) * 2 * wl, post, look: pr() * 360 }));
const at1 = (f: number, l: number, post: string, look: number, tie?: readonly [number, number]): One => ({ f, l, post, look, tie });
const PACKS: readonly Pack[] = [
  // 1 the spring: his first crabs among cushions, one herder on watch and one sitting by the water
  { b: 1, who: 'crab', wave: 0, how: 'lie', ones: some(3, 2.4, -2.2, 4, 1.4) }, { b: 1, who: 'crab', wave: 0, how: 'lie', ones: some(3, -5.6, 2.8, 3.4, 1.6) },
  { b: 1, who: 'herder', wave: 0, how: 'lie', ones: [at1(-7.4, -2.0, 'watch', -60, [-8.6, -3.0]), at1(-9.2, 0.6, 'sit', 40, [-10.6, 0.2])] }, { b: 1, who: 'hornet', wave: 1, how: 'fly', ones: some(3, -4, -2, 2, 1) }, { b: 1, who: 'louse', wave: 1, how: 'climb', ones: some(8, -3, 0, 1.4, 0) },
  // 2 the stair
  { b: 2, who: 'herder', wave: 0, how: 'lie', ones: [at1(6.4, -2.6, 'watch', -70, [7.4, -3.8]), at1(-0.6, -2.6, 'sit', 90, [-1.9, -3.2]), at1(1.4, -1.6, 'sit', 180, [2.6, -3.0]), at1(-8.4, -2.2, 'watch', 100, [-9.8, -2.2])] },
  { b: 2, who: 'louse', wave: 0, how: 'lie', ones: seam(-2.5, 4.4, (f) => 2.4 + 0.5 * Math.sin(f * 1.1)) }, { b: 2, who: 'crab', wave: 0, how: 'lie', ones: some(4, -9, 2.4, 2.6, 1.6) }, { b: 2, who: 'crab', wave: 1, how: 'climb', ones: some(4, -3, 0, 4, 0) }, { b: 2, who: 'hornet', wave: 2, how: 'fly', ones: some(5, 1, -2, 3, 1.4) },
  // 3 the thin one: lice, along its spine, and more of them over its side
  { b: 3, who: 'louse', wave: 0, how: 'lie', ones: seam(-8.4, -1.6, (f) => 0.9 + 0.5 * Math.sin(f)) }, { b: 3, who: 'louse', wave: 0, how: 'lie', ones: seam(8.8, 2.0, (f) => -0.7 + 0.5 * Math.sin(f)) }, { b: 3, who: 'louse', wave: 1, how: 'climb', ones: some(10, 0, 0, 3, 0) }, { b: 3, who: 'crab', wave: 2, how: 'climb', ones: some(3, 1, 0, 3, 0) },
  // 4 the village: round its fire, two on watch at the edge, one asleep by the hut
  { b: 4, who: 'herder', wave: 0, how: 'lie', ones: [at1(-4.6, -1.3, 'sit', 30), at1(-2.8, 1.0, 'sit', -90), at1(-1.4, -1.0, 'sit', 180), at1(-8.8, -1.8, 'sleep', 70, [-9.4, -0.6])] }, { b: 4, who: 'herder', wave: 0, how: 'lie', ones: [at1(9.0, -2.4, 'watch', -80, [10.2, -3.0]), at1(8.2, 2.8, 'watch', 70, [7.0, 3.8])] },
  { b: 4, who: 'crab', wave: 0, how: 'lie', ones: some(4, -10.6, 2.2, 2.4, 1.8) }, { b: 4, who: 'herder', wave: 1, how: 'climb', ones: some(3, 2, 0, 3, 0) }, { b: 4, who: 'hornet', wave: 2, how: 'fly', ones: some(5, -2, -2, 3, 1.4) },
  // 5 mushrooms: which of the cushions is one
  { b: 5, who: 'crab', wave: 0, how: 'lie', ones: some(5, 8.4, 0.6, 3.4, 2.6) }, { b: 5, who: 'crab', wave: 0, how: 'lie', ones: some(5, -8.4, 0.8, 3.6, 3.0) }, { b: 5, who: 'louse', wave: 1, how: 'climb', ones: some(12, 1, 0, 2, 0) }, { b: 5, who: 'hornet', wave: 2, how: 'fly', ones: some(4, 3, -2, 3, 1.4) },
  // 6 the wound: a stream along each of its lips, and out of it
  { b: 6, who: 'louse', wave: 0, how: 'lie', ones: seam(-7.0, 2.4, lip(-1)) }, { b: 6, who: 'louse', wave: 0, how: 'lie', ones: seam(7.4, -1.6, lip(1)) }, { b: 6, who: 'louse', wave: 1, how: 'pop', ones: some(12, 1, 0.3, 4, 0.5) }, { b: 6, who: 'herder', wave: 0, how: 'lie', ones: [at1(8.6, 2.8, 'watch', 150, [9.8, 3.4]), at1(8.8, -2.6, 'sit', -140, [10.0, -3.0]), at1(-8.6, -2.6, 'watch', 20, [-9.8, -1.8])] }, { b: 6, who: 'louse', wave: 2, how: 'pop', ones: some(12, -1, 0.2, 4, 0.5) },
  // 7 the young one: the calf, alone
  { b: 7, who: 'calf', wave: 0, how: 'lie', ones: [at1(0.6, -0.4, '', 180)] },
  // 8 the nests
  { b: 8, who: 'hornet', wave: 0, how: 'lie', ones: some(4, 0.4, -1.3, 1.4, 0.3) }, { b: 8, who: 'hornet', wave: 0, how: 'lie', ones: some(4, -8.4, -1.0, 0.8, 1.4) }, { b: 8, who: 'hornet', wave: 0, how: 'lie', ones: some(3, 1.0, 1.6, 1.6, 0.2) }, { b: 8, who: 'crab', wave: 0, how: 'lie', ones: some(5, 7.6, 1.6, 2.6, 2.2) }, { b: 8, who: 'herder', wave: 1, how: 'climb', ones: some(3, -4, 0, 3, 0) }, { b: 8, who: 'louse', wave: 2, how: 'climb', ones: some(12, -1, 0, 2, 0) },
  // 9 the greatest: its road kept by herders
  { b: 9, who: 'crab', wave: 0, how: 'lie', ones: some(5, -8.4, 2.4, 3.6, 2.6) }, { b: 9, who: 'louse', wave: 0, how: 'lie', ones: seam(-3.0, 4.2, (f) => 2.9 + 0.5 * Math.sin(f)) }, { b: 9, who: 'herder', wave: 0, how: 'lie', ones: [at1(-1.4, -2.2, 'sit', 90, [-2.6, -3.0]), at1(-3.4, -1.2, 'sleep', 20, [-4.8, -1.8]), at1(0.8, -2.8, 'watch', 0, [1.6, -4.0])] },
  // (THE CALF everybody meets: on the long road to her neck, alone there; the greatest is its mother)
  { b: 9, who: 'calf', wave: 0, how: 'lie', ones: [at1(12.6, 0.2, '', 180)] },
  { b: 9, who: 'hornet', wave: 1, how: 'fly', ones: some(5, 4, -1, 3, 1.4) }, { b: 9, who: 'herder', wave: 2, how: 'climb', ones: some(3, 2, 0, 3, 0) },
];
/** WHAT ELSE LIES THERE of theirs: cushions of moss that are only that, among the crabs; the ribs their ropes are tied to. [what, f, l, room] */
const roomy = (i: number, f: number, l: number, m: number, more: readonly (readonly [string, number, number, number])[]): boolean => inside(HERD[i], f, l) > 0.12 && ![...HERD[i].things, ...more].some((t) => t[3] > 0 && Math.hypot(f - t[1], l - t[2]) < t[3] + m) && !(HERD[i].pool && Math.hypot((f - HERD[i].pool![0]) / HERD[i].pool![2], (l - HERD[i].pool![1]) / HERD[i].pool![3]) < 1.15);
const THINGS: (readonly [string, number, number, number])[][] = HERD.map((b, i) => {
  const own: [string, number, number, number][] = [];
  for (const p of PACKS) if (p.b === i) for (const o of p.ones) if (o.tie) own.push(['stake', o.tie[0], o.tie[1], 0.2]);
  const crabs = PACKS.filter((p) => p.b === i && p.who === 'crab' && p.how === 'lie').flatMap((p) => p.ones), ways = [...b.near, ...b.far];
  crabs.forEach((c, j) => { for (let q = 0; q < 60; q++) { const f = c.f + (pr() - 0.5) * 7, l = c.l + (pr() - 0.5) * 6; if (roomy(i, f, l, 1.0, own) && !crabs.some((d) => Math.hypot(d.f - f, d.l - l) < 1.3) && !ways.some((g) => Math.abs(f - g.f) < 1.7 && l * Math.sign(g.end) > 1)) { own.push([`cushion_${j % 3}`, f, l, 0.42]); break; } } });
  return [...b.things, ...own];
});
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
      const ok = b.lobes.some(([cf, cl, x1, w1]) => Math.hypot((f - cf) / (x1 - 0.62), (l - cl) / (w1 - 0.62)) < 1) || [...b.near, ...b.far].some((g) => Math.abs(f - g.f) < Math.max(1.0, g.half - 1.05) && l * Math.sign(g.end) > 0 && Math.abs(l) < Math.abs(g.end) + 0.3);
      if (ok && !THINGS[i].some((t) => t[3] > 0 && Math.hypot(f - t[1], (l - t[2]) * 1.1) < t[3] + 0.42)) on = 1;
    });
    nav.push(on);
  }
  const zero = nav.map(() => 0), one = nav.map(() => 1), spot = (i: number, f: number, l: number): { x: number; y: number } => { const v = W([O[i][0] + (FL.F[0] * f + FL.L[0] * l) * K, O[i][1] + (FL.F[1] * f + FL.L[1] * l) * K]); return { x: v[0] + mx, y: v[1] + my }; };
  const start = spot(0, 3, 4.4);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({ depth: 9, seed: 1, w, h, title: { name: 'The Walking Herd', level: '' }, ways: null, body: null, tiles: nav.map((v) => (v ? 1 : 3)), variant: zero, cut: null, height: null, walk: one, low: zero, stair: null, step: null, open: one, start: { ...start, fx: 0, fy: -1 }, boss: start, rooms: [{ id: 0, x: 2, y: 2, w: w - 4, h: h - 4, kind: 'start', path: 0 }], props: CHESTS.map(([i, f, l], j) => { const c = spot(i, f, l); return { i: j, kind: 'chest', ...c, tx: Math.floor(c.x), ty: Math.floor(c.y), state: 0, solid: false }; }), ...rest() }));
  fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ k: K, over: OVER, F: [FL.F[0], FL.F[1]], L: [FL.L[0], FL.L[1]], mid: [mx, my], at: O, ways: WAYS, depth: DEPTH, period: PERIOD, stride: STRIDE / 2, turns: TURNS,
    backs: HERD.map((b, i) => ({ id: b.id, lobes: b.lobes, near: b.near, far: b.far, legs: b.legs.map((f) => [f, edge(b, f, 1), edge(b, f, -1)]), things: THINGS[i], pool: b.pool ?? null, head: b.head, turner: !!b.head?.apart, row: [0, 1, 2, 3, 3, 4, 5, 6, 6, 7][i] })), nav: nav.join('') }));
  // who stands where
  const plain = (JSON.parse(fs.readFileSync('godot/assets/louse/monsters.json', 'utf8')) as { defs: Record<string, Record<string, unknown>>; monsters: Record<string, unknown>[] }), P0 = plain.monsters.find((m) => m.kind === 'lousey')!, D0 = plain.defs.lousey;
  const defs: Record<string, unknown> = {}, monsters: unknown[] = [], who: Record<string, unknown[]> = {}, r = rng(41);
  let id = 0, packId = 0;
  for (const p of PACKS) {
    const [name, life, lo, hi, rad, xp] = WHO[p.who], kind = `herd_${p.who}`, i = p.b, line = p.ones.length > 4 && p.who === 'louse' && p.how === 'lie', put: [number, number][] = [];
    defs[kind] = { ...D0, kind, name, life, dmgMin: lo, dmgMax: hi, minDepth: 99, radius: rad, xp };
    packId++;
    p.ones.forEach((o) => {
      let { f, l } = o;
      if (p.how === 'climb') { f = p.ones.reduce((v, q) => v + q.f, 0) / p.ones.length + (put.length - (p.ones.length - 1) / 2) * (p.who === 'louse' ? 0.6 : 1.7); l = edge(HERD[i], f, 1) - 0.8; }
      else if (!line && !o.post) for (let q = 0; q < 300 && !(roomy(i, f, l, 0.55, THINGS[i]) && !put.some((q1) => Math.hypot(q1[0] - f, q1[1] - l) < 1.1)); q++) { const s = 0.4 + q * 0.02, a = r() * 6.28; f = o.f + Math.cos(a) * s * 1.4; l = o.l + Math.sin(a) * s; }
      put.push([f, l]);
    });
    p.ones.forEach((o, j) => {
      const [f, l] = put[j], at = spot(i, f, l), a = ((o.look ?? 0) * Math.PI) / 180, to = spot(i, f + Math.cos(a), l + Math.sin(a)), q = line ? (j ? put[j - 1] : [2 * put[0][0] - put[1][0], 2 * put[0][1] - put[1][1]]) : null, nx = q ? spot(i, q[0], q[1]) : at, tie = o.tie ? spot(i, o.tie[0], o.tie[1]) : null;
      const L = Math.hypot(to.x - at.x, to.y - at.y); id++;
      monsters.push({ ...P0, kind, name, id, packId, ...at, r: rad, fx: (to.x - at.x) / L, fy: (to.y - at.y) / L, life, maxLife: life, dmgMin: lo, dmgMax: hi, elite: false, champion: false, boss: false, words: [], half: [], carries: [], state: 'sleep', dead: false, seen: false, seed: r(), xp });
      who[id] = [i, p.wave, p.how, p.who, j, line && j === p.ones.length - 1 ? 'last' : o.post ?? '', nx.x - at.x, nx.y - at.y, tie ? tie.x - at.x : 0, tie ? tie.y - at.y : 0];
    });
  }
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: start, defs, monsters }));
  fs.writeFileSync(`${OUT}/who.json`, JSON.stringify(who));
  const by = HERD.map((b, i) => `${b.id} ${PACKS.filter((p) => p.b === i).reduce((v, p) => v + p.ones.length, 0)}`);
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
