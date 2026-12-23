// THE FOREMAN'S CLEARING, at the forest's edge by the mill's stream, and ITS SIX GIANTS (godot/scripts/jungle/foreman_ground.gd), painted by jungle_camp.ts:
// godot/assets/foremanground/ ground.bin; tree.bin (the giant standing, its stump, and going over six ways, cut in upright strips), their colours, ground.json (where all lies,
// where the giants stand), layout.json, monsters.json.
//   npx esbuild tools/foreman_ground2.ts --bundle --platform=node --format=esm --outfile=$T/g.mjs && node $T/g.mjs [ground|trees|big]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as C from '../src/art/jungle_camp';
import type { Falling, Thing } from '../src/art/jungle_camp';
import { barky } from '../src/art/jungle_camp';
import { draw } from '../src/dev/sculpt';
import { Fig, TAU, dot3, hash, lerp, mod, shadeOf, vnoise } from '../src/art/jungle_kit';
import { add, cross, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
const OUT = 'godot/assets/foremanground', W = 2400, H = 1400, CX = W / 2, CY = H / 2 + 60, [cmd, a1, a2] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
/** Where he cuts (dots over the ground), how thick they are there, how long, and the six ways they go: right and toward the eye. */
const CUT = 58, R0 = 35, LONG = 640, WAYS: readonly (readonly [number, number])[] = [[1, 0], [0.7071, 0.7071], [-0.7071, 0.7071], [-1, 0], [-0.7071, -0.7071], [0.7071, -0.7071]], DEGS = [85, 78, 66, 49, 31, 14, 5, 0];
const GIANTS: readonly (readonly [number, number])[] = [[-515, 55], [-440, -110], [-50, -225], [235, -190], [480, -40], [745, 62]];
/** The last of them stands beyond the ring: he never goes to it. */
const FAR = 5;
type Px = { w: number; h: number; d: Uint8ClampedArray };
function list(ds: Px[]): { row: Uint8Array; of: (v: number) => number } {
  const n = new Map<number, number>(); for (const { w, h, d } of ds) for (let i = 0; i < w * h; i++) if (d[i * 4 + 3]) { const v = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; n.set(v, (n.get(v) ?? 0) + 1); }
  const top = [...n].sort((a, b) => b[1] - a[1]).slice(0, 255).map(([v]) => v), to = new Map(top.map((v, i) => [v, i + 1])), row = new Uint8Array(1024); top.forEach((v, i) => row.set([v >> 16, (v >> 8) & 255, v & 255, 255], (i + 1) * 4));
  return { row, of: (v) => { let q = to.get(v); if (q === undefined) { let m = 1e9; q = 1; top.forEach((t, i) => { const e = ((v >> 16) - (t >> 16)) ** 2 + (((v >> 8) & 255) - ((t >> 8) & 255)) ** 2 + ((v & 255) - (t & 255)) ** 2; if (e < m) { m = e; q = i + 1; } }); to.set(v, q); } return q; } };
}
function save(name: string, w: number, h: number, img: Uint8Array, row: Uint8Array): void {
  const hd = Buffer.alloc(8); hd.writeUInt32LE(w, 0); hd.writeUInt32LE(h, 4); fs.writeFileSync(`${OUT}/${name}.bin`, Buffer.concat([hd, zlib.deflateSync(img, { level: 9 })])); fs.writeFileSync(`${OUT}/${name}_inks.png`, encodePng(256, 1, row));
  console.log(name, w, h, `${((w * h) / 1e6).toFixed(2)} MB held, ${(fs.statSync(`${OUT}/${name}.bin`).size / 1e6).toFixed(2)} on disk`);
}
/** The stumps round about: x, y, how thick, which. */
const STUMPS = [[600, 330, 30, 6], [860, 420, 36, 7], [-120, 372, 30, 9], [260, 390, 34, 21], [1080, 80, 30, 22]] as const;
/** THE GIANT GOING OVER, any way: jungle_camp.ts falling(), its foot at (0, 0). */
function over(way: readonly [number, number], deg: number, seed: number, R0 = 35, LONG = 640): Falling {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), k = 1 - deg / 90, foot = R0 * 1.5 * k, r = (t: number): number => R0 * (1 - 0.3 * t), low = lerp(CUT + 6, R0 * 0.62, Math.min(1, k * 1.15) ** 2);
  const at = (t: number): V3 => [way[0] * (foot + LONG * c * t), -way[1] * (foot + LONG * c * t), low + LONG * Math.sin(a) * t];
  const g = new Fig(90), m = g.sc.mat({ ramp: C.BARK, paint: barky(1.35, 0.4, seed) }), raw = g.sc.mat({ ramp: C.RAW, crease: 0.2, paint: (h) => (vnoise([h.p[0] * 0.25, h.p[1] * 0.25, h.p[2] * 1.6], 3, seed) < 0.36 ? shadeOf(C.RAW, h.tone - 1) : null) }), v = g.sc.mat({ ramp: C.BARKG, paint: (h) => (mod(h.p[2] * 0.5 + h.p[0], 7) < 1.2 ? shadeOf(C.BARKG, h.tone - 1) : null) });
  g.floor = false;
  { const A = g.W(at(0)), B = g.W(at(0.2)), w = norm(sub(B, A)); g.sc.cone(m, 'trunk', sub(A, mul(w, R0)), B, r(0), r(0.2), 14, { cuts: [{ n: mul(w, -1), o: -dot3(w, A) }] }); }
  for (let i = 1; i < 5.5; i++) g.cone(m, 'trunk', at(i / 5.7), at((i + 1) / 5.7), r(i / 5.7), r((i + 1) / 5.7), 14);
  const ax = norm(sub(at(1), at(0))), S0 = norm(cross(ax, Math.abs(ax[2]) > 0.98 ? [way[0], -way[1], 0] : [0, 0, 1])), U = norm(cross(S0, ax));
  // (sawn through, its last hand's breadth torn: a pale round face, splinters on its under side)
  g.ell(raw, 'heart', at(0.003), [R0 * 0.24, R0 * 0.93, R0 * 0.93], 2);
  for (let i = 0; i < 9; i++) { const h = (n: number): number => hash(seed, i, n), q = add(mul(S0, (h(1) - 0.5) * 1.5), mul(U, -0.7 - 0.2 * h(2))), b = add(at(0.01), mul(q, R0 * 0.9)), l = R0 * (0.4 + 1.1 * h(3) ** 2), w = R0 * (0.08 + 0.14 * h(4)); g.tri(raw, 'spl' + i, add(b, mul(S0, w)), add(b, mul(S0, -w)), add(add(b, mul(ax, -l)), mul(U, -l * 0.2)), R0 * 0.04, 0.5); }
  for (let i = 0; i < 3; i++) { const a0 = 0.5 + i * 1.3; g.rod(v, 'cr' + i, Array.from({ length: 13 }, (_, j) => { const t = 0.05 + (j / 12) * 0.8, q = a0 + Math.sin(j * 0.9 + i) * 0.5; return add(at(t), mul(add(mul(S0, Math.cos(q)), mul(U, Math.sin(q))), r(t) + 1)); }), Array.from({ length: 13 }, () => 2.6), 1); }
  const boughs: V3[][] = [];
  ([[0.64, 1, 0.4, 84], [0.74, 0.4, -0.9, 92], [0.82, 0.9, 0.7, 104], [0.9, -0.3, 0.9, 88], [0.95, 0.9, -0.5, 104], [1, 0.3, 0.7, 92], [0.98, -0.3, -0.7, 84]] as const).forEach(([t, u, s, l], i) => {
    const d = norm(add(add(mul(U, u), mul(S0, s)), mul(ax, 0.5))), b = add(at(t), mul(d, r(t) * 0.6)), Q = [b, add(b, mul(d, l * 0.45)), add(add(b, mul(d, l * 0.8)), add(mul(ax, -l * 0.12), mul(U, l * 0.1))), add(add(b, mul(d, l)), add(mul(ax, -l * 0.34), mul(U, l * 0.24)))].map((p): V3 => [p[0], p[1], Math.max(p[2], 6)]);
    boughs.push(Q); g.rod(m, 'bough' + i, Q, [R0 * 0.28, R0 * 0.19, R0 * 0.12, 2], 4);
  });
  const cv = { w: 1700, h: 1300, ax: 850, ay: 900 };
  return { t: { d: draw(g.sc, 'front', cv.ax, cv.ay, cv), C: cv, g } as Thing, at, r, boughs };
}
const cutOut = (d: Uint8ClampedArray, w: number, h: number, ax: number, ay: number): { w: number; h: number; x: number; y: number; d: Uint8ClampedArray } => { let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const W2 = x1 - x0 + 1, H2 = y1 - y0 + 1, o = new Uint8ClampedArray(W2 * H2 * 4); for (let y = 0; y < H2; y++) o.set(d.subarray(((y + y0) * w + x0) * 4, ((y + y0) * w + x0 + W2) * 4), y * W2 * 4); return { w: W2, h: H2, x: x0 - ax, y: y0 - ay, d: o }; };
type Cut = { name: string; w: number; h: number; x: number; y: number; d: Uint8ClampedArray };
/** Pictures cut in upright strips into one sheet; where each lies (`key`: written into ground.json at once). */
function pack(name: string, cuts: Cut[], key?: string): Record<string, number[]> {
  const L = list(cuts), S: { c: Cut; u: number; w: number; v: number; h: number; x: number; y: number }[] = [];
  // (the strips stand on lines of the picture's own, so that a lying trunk is the same strips on any day)
  for (const c of cuts) for (let u = -mod(c.x, 32); u < c.w; u += 32) { const p = Math.max(0, u), w = Math.min(c.w, u + 32) - p; let a = c.h, b = -1; for (let y = 0; y < c.h; y++) for (let x = p; x < p + w; x++) if (c.d[(y * c.w + x) * 4 + 3]) { a = Math.min(a, y); b = y; break; } if (b >= a) S.push({ c, u: p, w, v: a, h: b - a + 1, x: 0, y: 0 }); }
  const tw = Math.min(4092, Math.ceil(Math.sqrt(S.reduce((n, s) => n + (s.w + 1) * (s.h + 1), 0)) / 33 * 1.04) * 33); let x = 0, y = 0, high = 0; for (const s of [...S].sort((p, q) => q.h - p.h)) { if (x + s.w > tw) { x = 0; y += high + 1; high = 0; } s.x = x; s.y = y; x += s.w + 1; high = Math.max(high, s.h); }
  const th = y + high, img = new Uint8Array(tw * th), at: Record<string, number[]> = {}; if (th > 4096) throw new Error('trees too high');
  for (const s of S) { for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) { const o = ((v + s.v) * s.c.w + u + s.u) * 4; if (s.c.d[o + 3]) img[(s.y + v) * tw + s.x + u] = L.of((s.c.d[o] << 16) | (s.c.d[o + 1] << 8) | s.c.d[o + 2]); } (at[s.c.name] ??= []).push(s.x, s.y, s.w, s.h, s.c.x + s.u, s.c.y + s.v); }
  save(name, tw, th, img, L.row);
  if (key) { const J = JSON.parse(fs.readFileSync(`${OUT}/ground.json`, 'utf8')); J[key] = at; J.big = BIG; fs.writeFileSync(`${OUT}/ground.json`, JSON.stringify(J)); }
  return at;
}
/** THE HOUSE-THICK ONE he comes in behind (his entrance only): its radius; it goes over up and right, across the stream. */
const BIG = 62;
if (cmd === 'big') {
  // (its own sheet, held only while he comes)
  const cuts: { name: string; w: number; h: number; x: number; y: number; d: Uint8ClampedArray }[] = [], one = (name: string, t: Thing): void => { cuts.push({ name, ...cutOut(t.d.px.d as Uint8ClampedArray, t.d.px.w, t.d.px.h, t.C.ax, t.C.ay) }); };
  one('big', C.giant(BIG * 1.02, 700, 12)); one('bigstump', C.stump(BIG * 1.06, CUT, 12, 0.4));
  for (const [j, deg] of DEGS.entries()) if (j < Number(a1 ?? 99)) { const F = over(WAYS[5], deg, 12, BIG, 760), S = new C.Scene(1700, 1300); C.lay(S, { d: F.t.d, ax: F.t.C.ax, ay: F.t.C.ay, x: 850, y: 900 }); C.crown(S, F, 850, 900, 5); cuts.push({ name: `big_5_${j}`, ...cutOut(S.rgb, 1700, 1300, 850, 900) }); }
  pack('bigtree', cuts, 'at_big');
} else if (cmd === 'part') {
  const n = Number(a1); WAYS.forEach((way, i) => DEGS.forEach((deg, j) => { if ((i * DEGS.length + j) % 4 !== n) return; const F = over(way, deg, 7), S = new C.Scene(1700, 1300); C.lay(S, { d: F.t.d, ax: F.t.C.ax, ay: F.t.C.ay, x: 850, y: 900 }); C.crown(S, F, 850, 900, 5); const c = cutOut(S.rgb, 1700, 1300, 850, 900); fs.writeFileSync(`${a2}/${i}_${j}`, c.d); fs.writeFileSync(`${a2}/${i}_${j}.json`, JSON.stringify({ w: c.w, h: c.h, x: c.x, y: c.y })); }));
} else {
  const J: Record<string, unknown> = fs.existsSync(`${OUT}/ground.json`) ? JSON.parse(fs.readFileSync(`${OUT}/ground.json`, 'utf8')) : {};
  Object.assign(J, { ground: [W, H, CX, CY], cut: CUT, r: R0, long: LONG, ways: WAYS, giants: GIANTS, far: FAR });
  if (cmd !== 'ground') {
    const dir = fs.mkdtempSync('/tmp/fgiants-'); await Promise.all([0, 1, 2, 3].map((i) => new Promise<void>((ok, no) => spawn(process.execPath, [process.argv[1], 'part', String(i), dir], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${i}`)) : ok())))));
    const cuts: Cut[] = [], one = (name: string, t: Thing): void => { cuts.push({ name, ...cutOut(t.d.px.d as Uint8ClampedArray, t.d.px.w, t.d.px.h, t.C.ax, t.C.ay) }); };
    one('stands', C.giant(R0 * 1.02, 700, 7)); one('stump', C.stump(R0 * 1.06, CUT, 7, 0.4));
    WAYS.forEach((_, i) => DEGS.forEach((_d, j) => cuts.push({ name: `go_${i}_${j}`, ...JSON.parse(fs.readFileSync(`${dir}/${i}_${j}.json`, 'utf8')), d: new Uint8ClampedArray(fs.readFileSync(`${dir}/${i}_${j}`)) })));
    J.at = pack('tree', cuts); J.moments = DEGS.length; fs.rmSync(dir, { recursive: true });
  }
  // ---- the ground: the forest round its left and its far side, the mill's stream along the right of the far side, the camp's logs beyond the right
  const oval = (x: number, y: number): number => Math.hypot((x - CX) / 640, (y - CY) / 318), slope = (x: number): number => CY - 372 + 0.5 * (x - CX - 90) + 5 * Math.sin(x / 70);
  const out = (x: number, y: number): number => (1.0 - oval(x, y)) * 560 + 34 + Math.max(0, x - CX - 60) * 1.4 + Math.max(0, y - CY - 230) * (x > CX - 200 ? 2.2 : 0), bank = (x: number, y: number): number => (x < CX - 240 ? 999 : Math.abs(y - slope(x)) - 38 - 5 * C.vn(x / 40, 2, 9));
  if (cmd !== 'trees') {
    const S = new C.Scene(W, H), at = (x: number, y: number): [number, number] => [CX + x, CY + y];
    const land: C.Land = { out, bank, ruts: [[at(1250, 330), at(700, 250), at(300, 120), at(-60, 90), at(-380, 250), at(-700, 520)], [at(820, 760), at(520, 420), at(300, 120), at(330, -60), at(700, -40), at(1250, 210)]], dust: [...GIANTS.map(([x, y], i): [number, number, number] => [CX + x + (x < 0 ? 40 : -40), CY + y + 20, [96, 140, 0, 120, 84, 110][i]]), [CX - 60, CY + 60, 120], [CX + 120, CY + 230, 110], [CX + 760, CY + 60, 200], [CX + 420, CY - 330, 180]], pools: [[CX + 60, CY + 150, 60], [CX - 240, CY + 60, 48], [CX + 640, CY + 170, 74]],
      drifts: [...GIANTS.map(([x, y]): [number, number, number] => [CX + x + 12, CY + y + 26, 118]), ...STUMPS.map(([x, y, r]): [number, number, number] => [CX + x - 8, CY + y + 12, r * 2.6]), [CX - 60, CY + 60, 70], [CX + 120, CY + 230, 64]] };
    const stand: C.Placed[] = [], put = (t: C.Thing, x: number, y: number, m: Partial<C.Placed> = {}): void => { stand.push({ d: t.d, ax: t.C.ax, ay: t.C.ay, x, y, cast: true, ...m }); }, trees: [number, number, number][] = [];
    for (const [x, y, r, s, fog] of [[-690, 90, 76, 3, 0], [-560, -215, 64, 5, 0], [-330, -345, 58, 8, 0.05], [-90, -420, 50, 11, 0.12], [-870, -80, 60, 13, 0.3], [-760, -330, 48, 14, 0.4], [-500, -440, 42, 15, 0.45], [-230, -520, 40, 16, 0.5], [-820, 300, 70, 17, 0.1], [-1010, 110, 56, 18, 0.45], [-1010, 380, 60, 19, 0.35], [60, -540, 38, 20, 0.45]] as const) { put(C.giant(r, Math.max(160, CY + y + 40), s), CX + x, CY + y, { cast: false, fog }); trees.push([CX + x, CY + y, r]); }
    put(C.mill(7, 0.5), CX + 430, CY - 330); put(C.stack(7, 7, 13, 120, 4), CX + 900, CY - 20); put(C.stack(6, 7, 13, 120, 14), CX + 1000, CY + 260); put(C.stack(5, 6, 13, 110, 15), CX + 760, CY - 180);
    for (const [x, y, r, s] of STUMPS) put(C.stump(r, 18, s, 0.35), CX + x, CY + y, { sink: 1.5 });
    for (const p of stand) if (p.cast) C.castOf(S, p);
    C.paintGround(S, land); for (const p of stand) C.lay(S, p);
    let i = 0; for (let y = -10; y < H + 30; y += 12) for (let x = -20; x < W; x += 25) { i++; const X = x + (hash(i, 1, 71) - 0.5) * 24, Y = y + (hash(i, 2, 71) - 0.5) * 13, o = out(X, Y), q = oval(X, Y), low = Y > CY + 300 && q > 1.1 && hash(i, 7, 71) < 0.55 * C.step(CY + 300, CY + 420, Y); if ((o > -4 && !low) || bank(X, Y) < 14 || q < 1.07 || hash(i, 3, 71) < 0.28) continue; if (trees.some(([a, b, r]) => Math.hypot((X - a) / r, (Y - b - r * 0.35) / (r * 0.6)) < 0.9 + hash(i, 6, 71) * 0.35)) continue; const d = low ? 30 : -o; C.bush(S, X, Y, 15 + hash(i, 5, 71) * 18, 3.1 + 1.2 * C.step(110, 0, d) - 1.5 * C.step(60, 330, d) + (hash(i, 4, 71) - 0.5) * 0.8, i); }
    C.liana(S, C.sag([CX - 640, CY - 250], [CX - 480, CY - 290], 62), 3, 2.6, 5000, 41, 0.4); C.liana(S, C.sag([CX - 420, CY - 420], [CX - 260, CY - 440], 60), 2.6, 3, 5000, 42, 0.5);
    for (const [x, y, w, h] of [[318, -340, 40, 10], [350, -322, 26, 8]] as const) C.splash(S, CX + x, CY + y, w, h, 7);
    C.shafts(S, [[CX - 430, CY + 40, 62, 470, 0.7], [CX - 180, CY - 60, 50, 420, 0.6], [CX + 90, CY - 40, 44, 380, 0.5]]);
    const L = list([{ w: W, h: H, d: S.rgb }]), img = new Uint8Array(W * H); for (let k = 0; k < W * H; k++) img[k] = L.of((S.rgb[k * 4] << 16) | (S.rgb[k * 4 + 1] << 8) | S.rgb[k * 4 + 2]); save('ground', W, H, img, L.row);
    if (a1) fs.writeFileSync(a1, encodePng(W, H, Buffer.from(S.rgb.buffer)));
  }
  // ---- where one walks: 60 by 60 tiles, their middle the clearing's
  const N = 60, tiles: number[] = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = CX + (x - y) * 32, Y = CY + (x + y + 1 - N) * 16; tiles.push(oval(X, Y) < 0.97 && out(X, Y) > 26 && bank(X, Y) > 26 ? 1 : 3); }
  const flat = (v: number): number[] => tiles.map(() => v), back = (X: number, Y: number): [number, number] => [(X / 32 + Y / 16) / 2 + N / 2, (Y / 16 - X / 32) / 2 + N / 2], s0 = back(120, 250), start = { x: s0[0], y: s0[1], fx: -0.7, fy: -0.7 }, b0 = back(-120, -60);
  fs.writeFileSync(`${OUT}/layout.json`, JSON.stringify({ depth: 9, seed: 1, w: N, h: N, title: { name: 'The Logging Camp', level: '' }, ways: null, body: null, tiles, variant: flat(0), cut: null, height: null, walk: tiles.map((t) => (t === 1 ? 1 : 0)), low: flat(0), stair: null, step: null, open: flat(1), start, boss: { x: b0[0], y: b0[1] }, rooms: [{ id: 0, x: 2, y: 2, w: N - 4, h: N - 4, kind: 'start', path: 0 }], props: [], doors: [], stairs: [], waypoint: null, hazards: [], levers: [], packs: [], arena: null }));
  fs.writeFileSync(`${OUT}/ground.json`, JSON.stringify(J));
  const camp = JSON.parse(fs.readFileSync('godot/assets/logcamp/monsters.json', 'utf8')), def = (name: string, life: number, lo: number, hi: number, r: number, xp: number, size: string): object => ({ kind: 'foreman_camp', name, life, dmgMin: lo, dmgMax: hi, speed: 2.4, radius: r, range: 2, windup: 0.8, cooldown: 2, xp, ranged: false, projSpeed: 0, keepMax: 0, element: 'phys', aoe: 0, minDepth: 99, weight: 0, size });
  const LIFE = 12500, LO = 140, HI = 176, defs = { ...camp.defs, camp_foreman: { ...def('The Foreman', LIFE, LO, HI, 1.0, 900, 'boss'), kind: 'camp_foreman' }, camp_root: { ...def('The Forest\'s Hold', 400, 1, 1, 0.7, 0, 'medium'), kind: 'camp_root' } };
  fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: start.x, y: start.y }, defs, monsters: [{ id: 1, kind: 'camp_foreman', name: 'The Foreman', x: b0[0], y: b0[1], r: 1.0, fx: 0.7, fy: 0.7, life: LIFE, maxLife: LIFE, dmgMin: LO, dmgMax: HI, speed: 2.4, elite: false, champion: false, boss: true, packId: -1, xp: 5400, seed: 0.5, figure: 'skeleton', words: [], half: [], carries: [], state: 'sleep', dead: false, seen: false }] }));
}
void TAU;
