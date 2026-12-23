// THE HOLLOW STAG PAINTED ANEW IN HIS ENTRANCE, BAKED FOR GODOT (src/art/stag_anew_scene.ts; played by godot/scripts/boss_cines/stag.gd, class Painted): he alone; the
// tree, the light, the mist and what is thrown up are those of tools/bake_stag_rear.ts. One side only: the other is its mirror. Each picture cut close and deflated.
//   npx tsx tools/stag_anew_scene_bake.ts        (four at a time)
// Makes godot/assets/monsters/stag_rear/anew.bin and anew.json: {him: {from, fps, k, pics: [[at, bytes, w, h, x, y]]}}, as scene.json has it.
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import type { Px } from '../src/engine/px';
import { BULL_CANVAS as SA_CANVAS } from '../src/art/stag_bull';
import { himAnew } from '../src/art/stag_anew_scene';
import * as M from '../src/art/stag_rear_move';
import { T } from '../src/art/stag_scene_move';

declare const process: { argv: string[]; execPath: string; exit(n: number): never };
const DIR = 'godot/assets/monsters/stag_rear';
const FPS = 30;
type Shot = { px: () => Px; ax: number; ay: number; x?: number; y?: number; key: string };
type Film = { from: number; fps: number; k: number; shots: Shot[] };
const run = (n: number, f: (i: number) => Shot): Shot[] => Array.from({ length: n }, (_, i) => f(i));
const trees = new Map<number, Px>();
const treeOf = (t: number): Px => { const q = Math.min(Math.floor(t * 15 + 1e-6), Math.ceil(T.opened * 15)); let p = trees.get(q); if (!p) { p = M.treeAt(q / 15); trees.set(q, p); } return p; };
const N = Math.round(T.end * FPS) + 1;
// (still, and slow, fifteen a second, till the tree gives)
const timeOf = (i: number): number => { const t0 = i / FPS; return t0 >= T.open ? t0 : t0 < T.eyes ? 0 : Math.floor(t0 * 15 + 1e-6) / 15; };
const TIMES = [...new Set(Array.from({ length: N }, (_, i) => timeOf(i)))];
const him = (i: number): Shot => {
  const t = timeOf(i);
  const [x, y] = M.drawnAt(M.rootAt(t));
  return { key: `him${t}`, px: () => himAnew(t, TIMES, treeOf(t)).px, ax: SA_CANVAS.ax, ay: SA_CANVAS.ay, x: Math.round(x), y: Math.round(y) };
};
const films: Record<string, Film> = {
  him: { from: 0, fps: FPS, k: 1, shots: run(Math.round(T.end * FPS) + 1, him) },
};
const all: [string, Shot, number][] = [];
const seen = new Set<string>();
for (const [n, f] of Object.entries(films)) for (const s of f.shots) if (!seen.has(s.key)) { seen.add(s.key); all.push([n, s, f.k]); }

const part = process.argv[2] === '--part' ? Number(process.argv[3]) : -1;
const JOBS = 4;
if (part >= 0) {
  const out: Record<string, unknown> = {};
  const blobs: Buffer[] = [];
  let at = 0;
  all.forEach(([, s], n) => {
    if (n % JOBS !== part) return;
    const p = s.px();
    let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = y0 = x1 = y1 = 0; }
    if (s.key.startsWith('him') && (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1)) throw new Error(`${s.key} is cut off by its picture`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(p.d.buffer, p.d.byteOffset + ((y0 + y) * p.w + x0) * 4, w * 4).copy(d, y * w * 4);
    const z = deflateSync(d, { level: 9 });
    blobs.push(z);
    out[s.key] = [at, z.length, w, h, x0 - s.ax, y0 - s.ay];
    at += z.length;
  });
  writeFileSync(`${DIR}/anew${part}.tmp`, Buffer.concat(blobs));
  writeFileSync(`${DIR}/anew${part}.json.tmp`, JSON.stringify(out));
} else {
  mkdirSync(DIR, { recursive: true });
  await Promise.all(Array.from({ length: JOBS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', 'tools/stag_anew_scene_bake.ts', '--part', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${k}`)) : ok())); })));
  const pics = new Map<string, number[]>();
  const blobs: Buffer[] = [];
  let base = 0;
  for (let k = 0; k < JOBS; k++) {
    const b = readFileSync(`${DIR}/anew${k}.tmp`);
    for (const [key, q] of Object.entries(JSON.parse(readFileSync(`${DIR}/anew${k}.json.tmp`, 'utf8')) as Record<string, number[]>)) pics.set(key, [q[0] + base, ...q.slice(1)]);
    blobs.push(b);
    base += b.length;
    unlinkSync(`${DIR}/anew${k}.tmp`);
    unlinkSync(`${DIR}/anew${k}.json.tmp`);
  }
  let most = 0;
  const out = Object.fromEntries(Object.entries(films).map(([n, f]) => {
    let big = 0;
    const list = f.shots.map((s) => { const q = pics.get(s.key) as number[]; big = Math.max(big, q[2] * q[3] * 4); return [q[0], q[1], q[2], q[3], q[4] + (s.x ?? 0), q[5] + (s.y ?? 0)]; });
    most += big;
    return [n, { from: f.from, fps: f.fps, k: f.k, pics: list }];
  }));
  writeFileSync(`${DIR}/anew.bin`, Buffer.concat(blobs));
  writeFileSync(`${DIR}/anew.json`, JSON.stringify(out));
  console.log(`stag_anew scene: ${pics.size} pictures, ${(base / 1e6).toFixed(2)} MB kept, ${(most / 1e6).toFixed(2)} MB open at once at the most`);
}
