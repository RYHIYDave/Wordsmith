// THE DROWNED EYE'S NEW BODY, BAKED FOR GODOT (src/art/eye_giant.ts; drawn by godot/scripts/act1/eye_giant.gd). His trunk, jaws and wreckage are pictures;
// his tentacles and his tongue are not (a shader paints them as they move: eye_giant.gdshader), nor how his small eyes look about (their places are here).
//   npx tsx tools/bake_giant.ts            all of it, four processes; run again, the same bytes
//   npx tsx tools/bake_giant.ts <group>..  those groups alone, the manifest's others left as they are
// Makes godot/assets/eye_giant/<group>.bin (tools/bake_colossus.ts packBytes's form: 256 colours, then its sheets, one byte a dot, zstd) and giant.json: each
// group's pictures [sheet, x, y, w, h, its corner from his middle at the water], its places (mouth, tongue's root, shoulders, small eyes) frame by frame.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as zlib from 'node:zlib';
import { LOOP, MAT, h3, paintGiant, type Pic, type Pose } from '../src/art/eye_giant';
import { giantBits } from '../src/art/eye_giant_bits';
import { DOES, LAND, ROOM, TURNS, bellyBits, land, room } from '../src/art/eye_belly_bits';
import { ISLES } from '../src/art/eye_inside';

const OUT = 'godot/assets/eye_giant';
const TMP = process.env.WS_GIANT_CACHE ?? '/tmp/eye_giant';
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });
const W = 500, H = 350, AX = 250, AY = 288;
const sm = (a: number, b: number, v: number): number => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
const body = (p: Partial<Pose>): Pose => ({ open: 1, tubes: [], small: 0, lidsOnly: false, ...p });
const loop = (n: number, f: (k: number, t: number) => Partial<Pose>): Pose[] => Array.from({ length: n }, (_, i) => body({ t: (i / n) * LOOP, ...f(i / n, (i / n) * LOOP) }));
/** His groups: `fps`, and each picture's pose. */
export const GROUPS: Record<string, { fps: number; poses: Pose[] }> = {
  // HE RISES, shut: his crown is out of the water already; then the rest of him; he leans back under his own weight and hangs forward again
  rise: { fps: 12, poses: Array.from({ length: 26 }, (_, i) => { const k = i / 25; const up = 1 - (1 - sm(0, 0.86, k)) ** 1.4; return body({ open: 0, t: k * LOOP * 0.99, sink: lerp(214, 0, up), throat: 0.3, belly: sm(0.4, 1, k), lean: [0, 26 * Math.sin(k * Math.PI * 1.5) * (1 - k * 0.6)] }); }) },
  // he splits: a tear, then all at once, over his measure and back
  split: { fps: 15, poses: Array.from({ length: 18 }, (_, i) => { const k = i / 17; const o = k < 0.35 ? 0.1 * sm(0, 0.35, k) : k < 0.62 ? lerp(0.1, 1.2, sm(0.35, 0.62, k)) : lerp(1.2, 1, sm(0.62, 1, k)); return body({ open: o, t: 0, throat: 0.3 + 0.9 * sm(0.3, 0.6, k), lean: [0, -20 * sm(0.3, 0.6, k) * (1 - sm(0.6, 1, k))] }); }) },
  // his stand, two rounds of his breath laid as one; in it a face presses out against his skin
  stand: { fps: 12.5, poses: loop(40, (k) => ({ bulge: sm(0.3, 0.42, k) * (1 - sm(0.66, 0.78, k)) })) },
  // he retches: his whole body gathers, the light goes sick, his throat fills; out it comes
  retch: { fps: 15, poses: Array.from({ length: 32 }, (_, i) => { const t = i / 15; const g = sm(0, 0.72, t) * (1 - sm(0.86, 1, t)); const o = sm(0.84, 0.98, t) * (1 - sm(1.4, 2.05, t)); return body({ t: (i / 32) * LOOP, open: 1 - 0.22 * g + 0.22 * o, sick: sm(0.1, 0.7, t) * (1 - sm(1.5, 2.1, t)), throat: 0.8 + 0.8 * g + 0.8 * o, belly: 1 + 0.4 * g - 0.4 * o, lean: [0, -22 * g + 46 * o] }); }) },
  // the end of the stone: he bursts up turned to it, gapes, snaps, goes down
  burst: { fps: 15, poses: Array.from({ length: 14 }, (_, i) => { const k = i / 13; const u = sm(0, 0.5, k); return body({ yaw: 0.72, t: 0, open: lerp(0.5, 1.22, sm(0.1, 0.55, k)) - 0.12 * sm(0.6, 1, k), sink: lerp(210, 18, u) + 10 * sm(0.55, 1, k), lean: [lerp(10, 66, sm(0.2, 0.7, k)) - 16 * sm(0.75, 1, k), 14], throat: 1.4, belly: 1.25 }); }) },
  gape: { fps: 12.5, poses: loop(32, (k) => ({ yaw: 0.72, open: 1.1 + 0.05 * Math.sin(k * Math.PI * 4), sink: 28 + 4 * Math.sin(k * Math.PI * 2), lean: [50 + 5 * Math.sin(k * Math.PI * 2 + 1), 14], throat: 1.4, belly: 1.25 })) },
  snap: { fps: 30, poses: Array.from({ length: 14 }, (_, i) => { const t = i / 30; const s = sm(0.06, 0.2, t); const b = sm(0.27, 0.46, t); return body({ yaw: 0.72, t: 0, open: Math.max(0.12, lerp(1.1 + 0.12 * sm(0, 0.07, t), 0.12, s) + 0.98 * b), sink: 28 - 14 * s * (1 - b), lean: [50 + 38 * s * (1 - b), 14], throat: 1.4, belly: 1.25 }); }) },
  down: { fps: 15, poses: Array.from({ length: 12 }, (_, i) => { const k = i / 11; return body({ yaw: 0.72, t: 0, open: lerp(1.1, 0.3, sm(0, 0.6, k)), sink: lerp(28, 250, k * k), lean: [lerp(50, 20, k), 14], throat: 1.4, belly: 1.25 }); }) },
  // he goes down where he stands (played back, he comes up again there)
  dive: { fps: 15, poses: Array.from({ length: 13 }, (_, i) => { const k = i / 12; return body({ t: 0, open: lerp(1, 0.55, sm(0, 0.7, k)), sink: 262 * k * k, lean: [0, -10 * Math.sin(k * Math.PI)] }); }) },
  // HIS LAST STAND: he hauls himself forward over the stone's edge; torn wider, his light hotter, his breath quicker
  haul: { fps: 15, poses: Array.from({ length: 16 }, (_, i) => { const k = i / 15; return body({ t: 0, open: lerp(1, 1.16, sm(0, 1, k)), lean: [8 * Math.sin(k * Math.PI * 2), lerp(0, 52, sm(0.1, 0.8, k)) + 14 * Math.sin(k * Math.PI)], throat: lerp(0.8, 1.5, k), belly: lerp(1, 1.35, k) }); }) },
  last: { fps: 15, poses: loop(36, (k) => ({ open: 1.16, lean: [6 * Math.sin(k * Math.PI * 2), 52 + 5 * Math.sin(k * Math.PI * 4)], throat: 1.5, belly: 1.35, bulge: sm(0.1, 0.2, k) * (1 - sm(0.36, 0.5, k)) })) },
  // THE LAST STRETCH, what is left when he has thrown up all he had: he hangs over the stone, slack, his light low; the wreck still stands on his back
  droop: { fps: 12, poses: loop(32, (k) => ({ open: 1.02 + 0.05 * Math.sin(k * Math.PI * 2), sink: 26 + 4 * Math.sin(k * Math.PI * 2 + 0.6), lean: [-10 + 4 * Math.sin(k * Math.PI * 2), 84 + 6 * Math.sin(k * Math.PI * 2)], throat: 0.7, belly: 0.42 })) },
  // he throws up all he has: gathered back, then thrown forward over the stone, and he stays down
  heave: { fps: 15, poses: Array.from({ length: 30 }, (_, i) => { const t = i / 15; const g = sm(0, 0.35, t) * (1 - sm(0.35, 0.6, t)), o = sm(0.38, 0.62, t) * (1 - sm(1.3, 1.9, t)), d = sm(0.5, 1.9, t); return body({ t: (i / 30) * LOOP, open: 1.05 + 0.27 * o - 0.2 * g, sink: 26 * d, sick: sm(0, 0.3, t) * (1 - sm(1.1, 1.8, t)), throat: lerp(1.5, 0.7, d) + o, belly: lerp(1.35, 0.42, d) + 0.5 * g, lean: [-10 * d, lerp(20, 84, d) - 34 * g + 40 * o] }); }) },
  // his end: the light runs out of him, he runs down into himself
  end: { fps: 10, poses: Array.from({ length: 44 }, (_, i) => { const k = i / 43; return body({ t: k * LOOP, open: 1.02 + 0.2 * sm(0, 0.12, k) - 0.2 * sm(0.3, 0.9, k), lean: [-10, 84 - 30 * sm(0, 0.12, k) + 12 * sm(0.2, 0.5, k)], throat: 0.7 * (1 - sm(0.05, 0.4, k)), belly: 0.42 * (1 - sm(0.12, 0.6, k)), melt: sm(0.18, 1, k) * 0.92, sink: 26 + 24 * sm(0.45, 1, k) }); }) },
};

type Cut = { w: number; h: number; ox: number; oy: number; rgba: Uint8Array; at?: Record<string, [number, number]>; eyes?: number[][] };
const cut = (p: Pic): Cut => {
  let [x0, y0, x1, y1] = [p.w, p.h, -1, -1];
  for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (p.d[(j * p.w + i) * 4 + 3] > 25) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
  if (x1 < 0) return { w: 1, h: 1, ox: 0, oy: 0, rgba: new Uint8Array(4) };
  const [w, h] = [x1 - x0 + 1, y1 - y0 + 1];
  const rgba = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) rgba.set(p.d.subarray(((j + y0) * p.w + x0) * 4, ((j + y0) * p.w + x0 + w) * 4), j * w * 4);
  return { w, h, ox: x0 - p.ax, oy: y0 - p.ay, rgba };
};
const keep = (f: string, c: Cut): void => { writeFileSync(`${f}.json`, JSON.stringify({ w: c.w, h: c.h, ox: c.ox, oy: c.oy, at: c.at, eyes: c.eyes })); writeFileSync(`${f}.raw`, c.rgba); };
const kept = (f: string): Cut => ({ ...JSON.parse(readFileSync(`${f}.json`, 'utf8')), rgba: new Uint8Array(readFileSync(`${f}.raw`)) });

const args = process.argv.slice(2);
if (args[0] === '--part') {
  const [, n, of, ...gs] = args;
  let k = 0;
  for (const g of gs) for (let i = 0; i < GROUPS[g].poses.length; i++) {
    if (k++ % +of !== +n) continue;
    const f = `${TMP}/${g}.${i}`;
    if (existsSync(`${f}.raw`) && process.env.WS_GIANT_FRESH !== '1') continue;
    const p = paintGiant(GROUPS[g].poses[i], W, H, AX, AY);
    const c = cut(p);
    c.at = p.at;
    // (his small eyes: his own ones that are to be seen in this picture; which it is stays the same from picture to picture)
    c.eyes = (p.anchors ?? []).map((a) => a.map((v) => Math.round(v * 100) / 100));
    keep(f, c);
  }
  process.exit(0);
}
const all = [...Object.keys(GROUPS), ...Object.keys(giantBits()), ...Object.keys(bellyBits())];
const want = args.length ? args : all;
const paint = want.filter((g) => GROUPS[g]);
const t0 = Date.now();
await Promise.all(Array.from({ length: 4 }, (_, n) => new Promise<void>((ok, no) => {
  if (!paint.length) return ok();
  spawn(process.execPath, [...process.execArgv, process.argv[1], '--part', String(n), '4', ...paint], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${n}`)) : ok()));
})));

/** 256 colours of `pics`, and them laid on sheets, a byte a dot. */
function pack(name: string, pics: Cut[]): { file: string; sheets: number[][]; pics: number[][] } {
  const seen = new Map<number, number>();
  const code = (d: Uint8Array, o: number): number => d[o] * 16777216 + d[o + 1] * 65536 + d[o + 2] * 256 + Math.round(d[o + 3] / 51) * 51;
  for (const p of pics) for (let o = 0; o < p.rgba.length; o += 4) if (p.rgba[o + 3] > 25) { const c = code(p.rgba, o); seen.set(c, (seen.get(c) ?? 0) + 1); }
  type C = [number, number, number, number, number, number];
  const every: C[] = [...seen].map(([c, n]) => [Math.floor(c / 16777216), Math.floor(c / 65536) % 256, Math.floor(c / 256) % 256, c % 256, n, c]);
  const W4 = [1, 1.2, 0.7, 1.6];
  type B = { cs: C[]; ax: number; cost: number };
  const boxed = (cs: C[]): B => {
    let n = 0; const m = [0, 0, 0, 0], q = [0, 0, 0, 0];
    for (const c of cs) { const w = c[4] ** 0.6; n += w; for (let k = 0; k < 4; k++) { m[k] += c[k] * w; q[k] += c[k] * c[k] * w; } }
    let ax = 0, cost = -1;
    for (let k = 0; k < 4; k++) { const v = (q[k] - (m[k] * m[k]) / n) * W4[k]; if (v > cost) { cost = v; ax = k; } }
    return { cs, ax, cost: cs.length > 1 ? cost : 0 };
  };
  const boxes: B[] = every.length ? [boxed(every)] : [];
  while (boxes.length < 255) {
    let b = 0;
    for (let k = 1; k < boxes.length; k++) if (boxes[k].cost > boxes[b].cost) b = k;
    if (!boxes.length || boxes[b].cost <= 0) break;
    const { cs, ax } = boxes[b];
    cs.sort((p, q) => p[ax] - q[ax]);
    let n = 0, m = 0;
    for (const c of cs) { const w = c[4] ** 0.6; n += w; m += c[ax] * w; }
    m /= n;
    let i = cs.findIndex((c) => c[ax] > m);
    if (i <= 0) i = Math.max(1, cs.length >> 1);
    boxes.splice(b, 1, boxed(cs.slice(0, i)), boxed(cs.slice(i)));
  }
  const inks = new Uint8Array(1024);
  const of = new Map<number, number>();
  boxes.forEach((b, k) => { const m = [0, 0, 0, 0]; let n = 0; for (const c of b.cs) { n += c[4]; for (let q = 0; q < 4; q++) m[q] += c[q] * c[4]; of.set(c[5], k + 1); } for (let q = 0; q < 4; q++) inks[(k + 1) * 4 + q] = Math.round(m[q] / n); });
  const list = pics.map((c, id) => ({ c, id })).sort((a, b) => b.c.h - a.c.h || a.id - b.id);
  const S0 = 2048;
  type Sheet = { items: { c: Cut; id: number; x: number; y: number }[]; w: number; h: number; rows: { x: number; y: number; h: number }[] };
  const sheets: Sheet[] = [{ items: [], w: 0, h: 0, rows: [] }];
  for (const q of list) {
    let S = sheets[sheets.length - 1];
    let row = S.rows.find((r) => r.x + q.c.w <= S0 && q.c.h <= r.h);
    if (!row) { if (S.h + q.c.h > S0) sheets.push(S = { items: [], w: 0, h: 0, rows: [] }); S.rows.push(row = { x: 0, y: S.h, h: q.c.h }); S.h += q.c.h; }
    S.items.push({ ...q, x: row.x, y: row.y });
    row.x += q.c.w;
    S.w = Math.max(S.w, row.x);
  }
  const parts: Uint8Array[] = [inks];
  let at = 1024;
  const where: number[][] = [], places: number[][] = [];
  sheets.forEach((S, s) => {
    const [w, h] = [Math.max(4, S.w), Math.max(4, S.h)];
    const px = new Uint8Array(w * h);
    for (const it of S.items) {
      for (let j = 0; j < it.c.h; j++) for (let i = 0; i < it.c.w; i++) { const o = (j * it.c.w + i) * 4; if (it.c.rgba[o + 3] > 25) px[(it.y + j) * w + it.x + i] = of.get(code(it.c.rgba, o)) as number; }
      places[it.id] = [s, it.x, it.y, it.c.w, it.c.h, it.c.ox, it.c.oy];
    }
    const z = zlib as unknown as { zstdCompressSync(b: Uint8Array, o: unknown): Uint8Array; constants: Record<string, number> };
    const p = z.zstdCompressSync(px, { params: { [z.constants.ZSTD_c_compressionLevel]: 19, [z.constants.ZSTD_c_windowLog]: 23 } });
    where.push([at, p.length, w, h]);
    parts.push(p);
    at += p.length;
  });
  writeFileSync(`${OUT}/${name}.bin`, Buffer.concat(parts));
  console.log(`  ${name}: ${pics.length} pictures, ${(where.reduce((n, q) => n + q[2] * q[3], 0) / 1048576).toFixed(1)} MB held, ${(at / 1048576).toFixed(2)} MB on disk`);
  return { file: `${name}.bin`, sheets: where, pics: places };
}
const file = `${OUT}/giant.json`;
const man = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { groups: {} };
for (const g of paint) {
  const cs = GROUPS[g].poses.map((_, i) => kept(`${TMP}/${g}.${i}`));
  const r1 = (v: number): number => Math.round(v * 10) / 10;
  man.groups[g] = { ...pack(g, cs), fps: GROUPS[g].fps, at: cs.map((c) => Object.fromEntries(Object.entries(c.at ?? {}).map(([k, v]) => [k, [r1(v[0]), r1(v[1])]]))), eyes: cs.map((c) => (c.eyes ?? []).map((e) => [r1(e[0]), r1(e[1]), r1(e[2]), Math.round(e[3] * 100) / 100, e[4]])) };
}
const bits = giantBits();
for (const g of want) if (bits[g]) man.groups[g] = { ...pack(g, bits[g].map((p) => cut(p))), fps: 0 };
const inner = bellyBits();
for (const g of want) if (inner[g]) man.groups[g] = { ...pack(g, inner[g]().map((p) => cut(p))), fps: 0 };
if (want.includes('room')) {
  // (what the belly's shader wants of each dot, then how high its floor lies)
  const z = zlib as unknown as { zstdCompressSync(b: Uint8Array, o: unknown): Uint8Array; constants: Record<string, number> };
  const pk = (b: Uint8Array): Uint8Array => z.zstdCompressSync(b, { params: { [z.constants.ZSTD_c_compressionLevel]: 19 } });
  const [a, b] = [pk(room().data), pk(land())];
  writeFileSync(`${OUT}/belly.bin`, Buffer.concat([a, b]));
  man.belly = { file: 'belly.bin', room: ROOM, data: [0, a.length], land: { ...LAND, at: [a.length, b.length] }, isles: ISLES, does: DOES, turns: TURNS.length };
}
writeFileSync(file, JSON.stringify(man));
console.log(`${Object.keys(man.groups).length} groups, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
void MAT; void h3;
