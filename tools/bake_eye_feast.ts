// THE DROWNED EYE'S FIGHT, "HE EATS THE FLOOR", BAKED FOR GODOT (its poses and things: src/art/eye_feast.ts, him: src/art/eye_bog.ts; drawn by
// godot/scripts/act1/eye_feast_draw.gd). One byte a dot, each group 256 colours of its own, as tools/bake_giant.ts packs them.
//   npx tsx tools/bake_eye_feast.ts [group ...]   all, or those alone (the manifest's others stay); four processes; what is painted is kept in WS_FEAST_CACHE
//   npx tsx tools/bake_eye_feast.ts --sheet <out.png> <group> [scale]   a look at one group's kept pictures side by side
// Makes godot/assets/eye_feast/<group>.bin and feast.json: each group's fps and pictures [sheet, x, y, w, h, its corner from its place]; a group in two
// layers has those before in `over`. And limb.bin: his arm's and his tongue's pieces, for the shader that bends them.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as zlib from 'node:zlib';
import { paintHeap, RAMP, Shade, type Heap } from '../src/art/eye_bog';
import { C30, h3, type V } from '../src/art/eye_eats';
import { BITES, EYES, GROUPS, IN, LIMB, limb, LOOKS, MUD, SEA, TEETH, UNIT, type Shot } from '../src/art/eye_feast';
import { BK, CAST, ground, stomach } from '../src/art/eye_feast_more';
import { LAND } from '../src/art/eye_belly_bits';
import { encodePng } from './png.mjs';

// HIS PICTURES ARE MADE BY tools/eye3d NOW (the look the owner picked, 24 Dec 2026): this one would lay the refused ones over them.
if (process.env.WS_OLD_EYE !== '1') { console.error('the Drowned Eye is painted by tools/eye3d (its README); nothing done'); process.exit(1); }
const OUT = 'godot/assets/eye_feast', TMP = process.env.WS_FEAST_CACHE ?? '/tmp/eye_feast';
mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
/** The game's dots to a length: a tile of the stone is 45.25 of them. */
export const K = 45.2548 / UNIT;
type Cut = { w: number; h: number; ox: number; oy: number; rgb: Uint8Array };
const EMPTY: Cut = { w: 1, h: 1, ox: 0, oy: 0, rgb: new Uint8Array(4) };

/** WHERE HIS PICTURES STAND from his stone's middle, lengths (eye_feast_draw.gd FRONT_V, SIDE_U), and the stone itself: half its width, half its depth, how thick.
 *  NOTHING THROUGH AN EDGE: what of him lies lower than the stone's top is not seen where the stone is before it; tools/eye_edges.ts asks it of every picture. */
export const STONE = { x: 320, z: 207, thick: 58 }, FAR_V = -4.5, SIDE_U = 5.0;
export const PLACE: Record<string, V> = Object.fromEntries([...['rise', 'shut', 'chew', 'split', 'gape', 'spit', 'looms', 'melt'].map((g) => [g, [0, 0, (FAR_V - 5.5) * UNIT]]), ['left', [-(8.5 + SIDE_U) * UNIT, 0, -0.1 * UNIT]], ['right', [(8.5 + SIDE_U) * UNIT, 0, -0.1 * UNIT]]] as [string, V][]);
/** Whether the stone is before a place (or it is in the stone). */
export const behind = (x: number, y: number, z: number): boolean => { const f = z - 2 * C30 * y; return y < -0.5 && Math.abs(x) < STONE.x && z < STONE.z && f > -STONE.z; };

/** Painted, cut off at the water, its waterline lit, in one layer or two. */
export let cutAway = 0, pierced = 0;
export function take(s: Shot, k = K, box?: [number, number, number, number], place?: V): Cut[] {
  const sea = s.sea === undefined ? SEA : s.sea; let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  const see = (p: V): [number, number] => [p[0] * k, (p[2] * 0.5 - p[1] * C30) * k];
  for (const t of s.H.tris) for (const p of [t.a, t.b, t.c]) { if (sea !== null && t.a[1] < sea && t.b[1] < sea && t.c[1] < sea) continue; const [x, y] = see(p); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < x0) return s.front === undefined ? [EMPTY] : [EMPTY, EMPTY];
  if (box) [x0, y0, x1, y1] = box;
  x0 = Math.floor(x0) - 2; y0 = Math.floor(y0) - 2; const w = Math.ceil(x1) + 3 - x0, h = Math.ceil(y1) + 3 - y0;
  // (the painter's middle: that place on the ground whose picture is the middle of ours)
  const mx = x0 + w / 2, my = y0 + h / 2, P = paintHeap(s.H, { w, h, k, mid: [mx / k, 0, (my / k) * 2], lamps: s.lamps }, new Shade(s.H));
  const out = Array.from({ length: s.front === undefined ? 1 : 2 }, () => new Uint8Array(w * h * 4));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = y * w + x; if (P.t[o] > 1e8) continue;
    const D = -P.t[o], U = -(y0 + y + 0.5) / k, Y = C30 * U + 0.5 * D, Z = -0.5 * U + C30 * D, X = (x0 + x + 0.5) / k; let c = [P.c[o * 3], P.c[o * 3 + 1], P.c[o * 3 + 2]];
    if (sea !== null) {
      const edge = sea + 2.2 * (h3(Math.floor(X / 5), 3, 1) - 0.4); if (Y < edge) continue;
      if (place && behind(X + place[0], Y, Z + place[2])) { cutAway++; if (Math.abs(X + place[0]) < STONE.x - 2 && Math.abs(Z + place[2]) < STONE.z - 2) pierced++; continue; }
      if (s.hole && Y < 0 && Math.hypot(X / s.hole.rx, Z / s.hole.rz) > 1) continue;
      if (sea === SEA && s.lamps.length) { const v = Y - edge, n = h3(Math.floor(X / 7), Math.floor(Z / 9), 2); if (v < 2.4 && n > 0.25) c = n > 0.8 ? [255, 224, 122] : [207, 140, 34]; else if (v < 9) c = c.map((q, i) => q * 0.72 + [40, 24, 6][i]); }
    }
    out[s.front !== undefined && Z > s.front ? 0 : out.length - 1].set([c[0], c[1], c[2], 255], o * 4);
  }
  return out.map((d) => { let [a, b, e, f] = [w, h, -1, -1]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); } if (e < 0) return EMPTY; const W = e - a + 1, Hh = f - b + 1, rgb = new Uint8Array(W * Hh * 4); for (let y = 0; y < Hh; y++) rgb.set(d.subarray(((y + b) * w + a) * 4, ((y + b) * w + a + W) * 4), y * W * 4); return { w: W, h: Hh, ox: x0 + a, oy: y0 + b, rgb }; });
}
const keep = (f: string, cs: Cut[]): void => cs.forEach((c, l) => { writeFileSync(`${f}.${l}.raw`, c.rgb); writeFileSync(`${f}.${l}.json`, JSON.stringify({ w: c.w, h: c.h, ox: c.ox, oy: c.oy })); });
const kept = (f: string, l: number): Cut => ({ ...JSON.parse(readFileSync(`${f}.${l}.json`, 'utf8')), rgb: new Uint8Array(readFileSync(`${f}.${l}.raw`)) });
const layers = (g: string): number => (existsSync(`${TMP}/${g}.0.1.raw`) ? 2 : 1);

/** 255 colours of `pics`, and them laid on sheets. */
function pack(name: string, pics: Cut[]): { file: string; sheets: number[][]; pics: number[][] } {
  const seen = new Map<number, number>(), code = (d: Uint8Array, o: number): number => d[o] * 65536 + d[o + 1] * 256 + d[o + 2];
  for (const p of pics) for (let o = 0; o < p.rgb.length; o += 4) if (p.rgb[o + 3]) { const c = code(p.rgb, o); seen.set(c, (seen.get(c) ?? 0) + 1); }
  type C = [number, number, number, number, number]; type B = { cs: C[]; ax: number; cost: number };
  const boxed = (cs: C[]): B => { let n = 0; const m = [0, 0, 0], q = [0, 0, 0]; for (const c of cs) { const w = c[3] ** 0.6; n += w; for (let k = 0; k < 3; k++) { m[k] += c[k] * w; q[k] += c[k] * c[k] * w; } } let ax = 0, cost = -1; for (let k = 0; k < 3; k++) { const v = (q[k] - (m[k] * m[k]) / n) * [1, 1.2, 0.7][k]; if (v > cost) { cost = v; ax = k; } } return { cs, ax, cost: cs.length > 1 ? cost : 0 }; };
  const boxes: B[] = seen.size ? [boxed([...seen].map(([c, n]) => [c >> 16, (c >> 8) & 255, c & 255, n, c]))] : [];
  while (boxes.length && boxes.length < 255) { let b = 0; for (let k = 1; k < boxes.length; k++) if (boxes[k].cost > boxes[b].cost) b = k; if (boxes[b].cost <= 0) break; const { cs, ax } = boxes[b]; cs.sort((p, q) => p[ax] - q[ax]); let n = 0, m = 0; for (const c of cs) { const w = c[3] ** 0.6; n += w; m += c[ax] * w; } m /= n; let i = cs.findIndex((c) => c[ax] > m); if (i <= 0) i = Math.max(1, cs.length >> 1); boxes.splice(b, 1, boxed(cs.slice(0, i)), boxed(cs.slice(i))); }
  const inks = new Uint8Array(1024), of = new Map<number, number>();
  boxes.forEach((b, k) => { const m = [0, 0, 0]; let n = 0; for (const c of b.cs) { n += c[3]; for (let q = 0; q < 3; q++) m[q] += c[q] * c[3]; of.set(c[4], k + 1); } inks.set([...m.map((v) => Math.round(v / n)), 255], (k + 1) * 4); });
  const list = pics.map((c, id) => ({ c, id })).sort((a, b) => b.c.h - a.c.h || a.id - b.id), S0 = 2400; type Sheet = { items: { c: Cut; id: number; x: number; y: number }[]; w: number; h: number; rows: { x: number; y: number; h: number }[] };
  const sheets: Sheet[] = [{ items: [], w: 0, h: 0, rows: [] }];
  for (const q of list) { let S = sheets[sheets.length - 1], row = S.rows.find((r) => r.x + q.c.w <= S0 && q.c.h <= r.h); if (!row) { if (S.h + q.c.h > 1024 && S.items.length) sheets.push(S = { items: [], w: 0, h: 0, rows: [] }); S.rows.push(row = { x: 0, y: S.h, h: q.c.h }); S.h += q.c.h; } S.items.push({ ...q, x: row.x, y: row.y }); row.x += q.c.w; S.w = Math.max(S.w, row.x); }
  const parts: Uint8Array[] = [inks], where: number[][] = [], places: number[][] = []; let at = 1024; const z = zlib as unknown as { zstdCompressSync(b: Uint8Array, o: unknown): Uint8Array; constants: Record<string, number> };
  sheets.forEach((S, s) => { const [w, h] = [Math.max(4, S.w), Math.max(4, S.h)], px = new Uint8Array(w * h); for (const it of S.items) { for (let j = 0; j < it.c.h; j++) for (let i = 0; i < it.c.w; i++) { const o = (j * it.c.w + i) * 4; if (it.c.rgb[o + 3]) px[(it.y + j) * w + it.x + i] = of.get(code(it.c.rgb, o)) as number; } places[it.id] = [s, it.x, it.y, it.c.w, it.c.h, it.c.ox, it.c.oy]; } const p = z.zstdCompressSync(px, { params: { [z.constants.ZSTD_c_compressionLevel]: 19, [z.constants.ZSTD_c_windowLog]: 23 } }); where.push([at, p.length, w, h]); parts.push(p); at += p.length; });
  writeFileSync(`${OUT}/${name}.bin`, Buffer.concat(parts)); console.log(`  ${name}: ${pics.length} pictures, ${(where.reduce((n, q) => n + q[2] * q[3], 0) / 1048576).toFixed(2)} MB held, ${(at / 1048576).toFixed(2)} MB on disk`);
  return { file: `${name}.bin`, sheets: where, pics: places };
}

const args = process.argv.slice(2);
if (args[0] === '--part') {
  const [, n, of, ...gs] = args; let k = 0;
  for (const g of gs) for (let i = 0; i < GROUPS[g].n; i++) { if (k++ % +of !== +n) continue; const f = `${TMP}/${g}.${i}`; if (existsSync(`${f}.0.raw`) && process.env.WS_FEAST_FRESH !== '1') continue; keep(f, g === 'bed' ? take(GROUPS[g].shot(i), K, [-1000, -760, 1000, 470]) : take(GROUPS[g].shot(i), K, undefined, PLACE[g])); }
  process.exit(0);
}
if (args[0] === '--edges') {
  // how many dots of him, in every picture, lie in the stone (he goes through it) and how many only behind it (hidden by it): the first must be 0
  let all = 0; for (const g of args.length > 1 ? args.slice(1) : Object.keys(PLACE)) { let worst = 0, at = 0, hid = 0; for (let i = 0; i < GROUPS[g].n; i++) { pierced = 0; cutAway = 0; take(GROUPS[g].shot(i), K, undefined, PLACE[g]); hid += cutAway; all += pierced; if (pierced > worst) { worst = pierced; at = i; } } console.log(`EDGES ${g}: ${GROUPS[g].n} pictures, most in the stone ${worst} (picture ${at}), hidden behind it ${hid}`); }
  console.log(`EDGES ${all} dots of him in the stone`); process.exit(all ? 1 : 0);
}
if (args[0] === '--sheet') {
  const [, out, g, sc] = args, L = layers(g), cs = Array.from({ length: GROUPS[g].n }, (_, i) => Array.from({ length: L }, (_, l) => kept(`${TMP}/${g}.${i}`, l)).reverse()), q = +(sc ?? 0.4), all = cs.flat().filter((c) => c.w > 1), x0 = Math.min(...all.map((c) => c.ox)), y0 = Math.min(...all.map((c) => c.oy)), w = Math.max(...all.map((c) => c.ox + c.w)) - x0, h = Math.max(...all.map((c) => c.oy + c.h)) - y0, cw = Math.ceil(w * q) + 4, ch = Math.ceil(h * q) + 4, n = Math.max(1, Math.min(cs.length, Math.floor(1900 / cw))), W = cw * n, H = ch * Math.ceil(cs.length / n), d = new Uint8Array(W * H * 4);
  for (let o = 0; o < d.length; o += 4) d.set([54, 50, 84, 255], o);
  cs.forEach((ls, i) => { for (const c of ls) for (let y = 0; y < ch - 4; y++) for (let x = 0; x < cw - 4; x++) { const X = Math.floor(x / q) + x0 - c.ox, Y = Math.floor(y / q) + y0 - c.oy; if (X < 0 || Y < 0 || X >= c.w || Y >= c.h) continue; const o = (Y * c.w + X) * 4; if (c.rgb[o + 3]) d.set(c.rgb.subarray(o, o + 4), ((Math.floor(i / n) * ch + y) * W + (i % n) * cw + x) * 4); } });
  writeFileSync(out, encodePng(W, H, d)); console.log(out, W, H); process.exit(0);
}
const want = args.length ? args.filter((g) => GROUPS[g] || g === 'limb' || g === 'room') : [...Object.keys(GROUPS), 'limb', 'room'], paint = want.filter((g) => GROUPS[g]), t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, (_, n) => new Promise<void>((ok, no) => { if (!paint.length) return ok(); spawn(process.execPath, [...process.execArgv, process.argv[1], '--part', String(n), '4', ...paint], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${n}`)) : ok())); })));
const file = `${OUT}/feast.json`, man = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { groups: {} };
for (const g of paint) { const L = layers(g), n = GROUPS[g].n, all = Array.from({ length: L }, (_, l) => Array.from({ length: n }, (_, i) => kept(`${TMP}/${g}.${i}`, l))).reverse().flat(), P = pack(g, all); man.groups[g] = { file: P.file, sheets: P.sheets, pics: P.pics.slice(0, n), fps: GROUPS[g].fps, ...(L > 1 ? { over: P.pics.slice(n) } : {}) }; }
if (want.includes('limb')) {
  // (each a run of pieces in CHUNKS along it, once from its tip and once from its root; a corner: how far along, across and down in its own thickness, how
  //  near its piece's middle, its way out, its stuff and tone)
  const CHUNKS = 10, STUFFS = ['peat', 'bark', 'weed', 'flesh', 'bone', 'wood', 'pale', 'iron', 'slime', 'stone', 'moss', 'water', 'mud', 'gold'], parts: Buffer[] = []; let at = 0; man.limbs = {};
  for (const n of ['arm', 'tongue'] as const) {
    const H = limb(n), L = LIMB[n], late = H.last ?? 1e9, rad = (u: number): number => { const f = Math.max(0, Math.min(0.9999, u)) * (L.r.length - 1), i = Math.floor(f); return L.r[i] + (L.r[i + 1] - L.r[i]) * (f - i); }, runs: number[][] = [];
    const T = H.tris.map((t) => { const z = (t.a[2] + t.b[2] + t.c[2]) / 3 / L.len, v = [t.a, t.b, t.c].map((p, i) => { const u = p[2] / L.len, r = rad(u); return [u, -p[1] / r, p[0] / r, t.u.some((q) => q !== 0) || t.dk > -1 ? (i === 0 ? 1 : 0) : 0.5, -t.n[1], t.n[0], t.n[2], STUFFS.indexOf(t.m) * 6 + Math.max(0, Math.min(5, t.dk + 3))]; }); return { z, id: t.id, v }; });
    for (let c = 0; c < CHUNKS; c++) for (const way of [1, -1]) { const q = T.filter((t) => Math.min(CHUNKS - 1, Math.max(0, Math.floor(t.z * CHUNKS))) === c), of = new Map<number, number>(); for (const t of q) of.set(t.id, Math.max(of.get(t.id) ?? -9, t.z)); q.sort((a, b) => (a.id === 1 ? -1 : 0) - (b.id === 1 ? -1 : 0) || (a.id > late ? 1 : 0) - (b.id > late ? 1 : 0) || (a.id > late ? a.id - b.id : 0) || way * ((of.get(a.id) as number) - (of.get(b.id) as number)) || a.id - b.id); const f = new Float32Array(q.flatMap((t) => t.v.flat())), b = Buffer.from(f.buffer); runs.push([at, q.length * 3]); at += b.length; parts.push(b); }
    man.limbs[n] = { r: L.r.map((r) => r * K), len: L.len * K, runs };
  }
  const z = zlib as unknown as { zstdCompressSync(b: Uint8Array): Uint8Array }; const raw = Buffer.concat(parts); writeFileSync(`${OUT}/limb.bin`, z.zstdCompressSync(raw)); man.limbs.bytes = raw.length; man.limbs.chunks = CHUNKS; man.ramps = STUFFS.map((m) => RAMP[m as keyof typeof RAMP].map((c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')).join(' ')); console.log(`  limb: ${raw.length / 32 / 3} triangles (twice over)`);
}
if (want.includes('room')) {
  // (his stomach: its picture; what its shader wants of each dot: how high it lies (as eye_belly.gd measures, `BK` lengths to one) and what it is, 1 floor,
  //  2 wall, 3 a rib or what stands there; and how high its floor lies, for the rules)
  const z = zlib as unknown as { zstdCompressSync(b: Uint8Array, o: unknown): Uint8Array; constants: Record<string, number> }, pk = (b: Uint8Array): Uint8Array => z.zstdCompressSync(b, { params: { [z.constants.ZSTD_c_compressionLevel]: 19 } });
  const w = 1720, h = 1000, ax = 860, ay = 524, H = stomach(), p = paintHeap(H, { w, h, k: K, mid: [0, 0, ((h / 2 - ay) / K) * 2], lamps: [] }, new Shade(CAST)), rgb = new Uint8Array(w * h * 4), data = new Uint8Array(w * h * 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (p.t[o] > 1e8) continue; const D = -p.t[o], U = -(y + 0.5 - ay) / K, Y = (C30 * U + 0.5 * D) / BK, Z = (-0.5 * U + C30 * D) / BK, X = (x + 0.5 - ax) / K / BK; rgb.set([p.c[o * 3], p.c[o * 3 + 1], p.c[o * 3 + 2], 255], o * 4); const m = H.tris[p.id[o]].m; data[o * 2] = Y < 44 ? Math.max(0, Math.min(191, Math.round((Y + 20) * 3))) : Math.min(255, Math.round(192 + (Y - 44) / 3.4)); data[o * 2 + 1] = Math.abs(Y - ground(X, Z)) < 9 && Math.hypot(X / 372, Z / 262) < 1.0 ? 1 : Math.hypot(X / 372, Z / 262) > 1.005 && Z > 0 ? 255 : m === 'flesh' || m === 'bark' || m === 'peat' ? 2 : 3; }
  const P = pack('room', [{ w, h, ox: -ax, oy: -ay, rgb }]); man.groups.room = { file: P.file, sheets: P.sheets, pics: P.pics, fps: 0 };
  const L = new Uint8Array(LAND.w * LAND.h); for (let j = 0; j < LAND.h; j++) for (let i = 0; i < LAND.w; i++) L[j * LAND.w + i] = Math.max(0, Math.min(255, Math.round((ground(i * LAND.cell - LAND.left, j * LAND.cell - LAND.top) - LAND.low) / LAND.step)));
  const [a, b] = [pk(data), pk(L)]; writeFileSync(`${OUT}/belly.bin`, Buffer.concat([a, b])); man.belly = { file: 'belly.bin', room: { w, h, ax, ay }, data: [0, a.length], land: { ...LAND, at: [a.length, b.length] }, isles: [] };
}
man.bites = BITES; man.teeth = TEETH; man.in = IN; man.looks = { ...LOOKS, n: EYES.length }; man.mud = MUD.deep; delete man.wave;
writeFileSync(file, JSON.stringify(man)); console.log(`${Object.keys(man.groups).length} groups, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
void (0 as unknown as Heap);
