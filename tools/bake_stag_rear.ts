// THE HOLLOW STAG'S ENTRANCE IN THE PAINTING OF HIS REAR, BAKED FOR GODOT (src/art/stag_rear.ts, stag_rear_move.ts; played by godot/scripts/boss_cines/stag.gd,
// `REAR`). One side only: the other is its mirror. Every picture by itself, cut close and deflated: the game keeps them so and opens one as it is shown.
//   npx tsx tools/bake_stag_rear.ts        (four at a time; run again, the same bytes)
// Makes godot/assets/monsters/stag_rear/scene.bin and scene.json: films = {name: {from, fps, k (floor dots to one of its dots), pics: [[at, bytes, w, h, x, y]]}},
// x and y from the film's own point to the picture's top left; a picture shown twice stands once. And his empty figure, for as long as the scene is on.
import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import * as A from '../src/art/stag_rear';
import * as M from '../src/art/stag_rear_move';
import { CANVAS, T } from '../src/art/stag_scene_move';
import { encodePng } from './png.mjs';

declare const process: { argv: string[]; execPath: string; exit(n: number): never };
const DIR = 'godot/assets/monsters/stag_rear';
const FPS = 30;
type Shot = { px: () => Px; ax: number; ay: number; x?: number; y?: number; key: string };
type Film = { from: number; fps: number; k: number; shots: Shot[] };
const run = (n: number, f: (i: number) => Shot): Shot[] => Array.from({ length: n }, (_, i) => f(i));
const trees = new Map<number, Px>();
const treeOf = (t: number): Px => { const q = Math.min(Math.floor(t * 15 + 1e-6), Math.ceil(T.opened * 15)); let p = trees.get(q); if (!p) { p = M.treeAt(q / 15); trees.set(q, p); } return p; };
const him = (i: number): Shot => {
  // (still, and slow, fifteen a second, till the tree gives)
  const t0 = i / FPS;
  const t = t0 >= T.open ? t0 : t0 < T.eyes ? 0 : Math.floor(t0 * 15 + 1e-6) / 15;
  const [x, y] = M.drawnAt(M.rootAt(t));
  return { key: `him${t}`, px: () => M.himAt(t, treeOf(t)), ax: A.REAR.ax, ay: A.REAR.ay, x: Math.round(x), y: Math.round(y) };
};
const f0 = Math.floor(T.open * 15), f1 = Math.ceil(T.opened * 15);
const films: Record<string, Film> = {
  him: { from: 0, fps: FPS, k: 1, shots: run(Math.round(T.end * FPS) + 1, him) },
  tree: { from: f0 / 15, fps: 15, k: 1, shots: run(f1 - f0 + 1, (i) => ({ key: `tree${i}`, px: () => treeOf((f0 + i) / 15), ax: CANVAS.ax, ay: CANVAS.ay })) },
  light: { from: M.R.go, fps: FPS, k: 2, shots: run(Math.round((T.stand - M.R.go) * FPS), (i) => ({ key: `light${i}`, px: () => M.lightAt(M.R.go + i / FPS), ax: A.LIGHT.ax, ay: A.LIGHT.ay })) },
  mist: { from: 0, fps: 1, k: 2, shots: M.PUSHES.map((p) => ({ key: `mist${p}`, px: () => A.mistPainted(p), ax: A.MIST.ax, ay: A.MIST.ay })) },
  spring: { from: M.R.go + 0.03, fps: FPS, k: 2, shots: run(16, (i) => ({ key: `spring${i}`, px: () => M.burstPainted((i + 1) / FPS, 40, 0.5), ax: M.BURST.ax, ay: M.BURST.ay })) },
  burst: { from: T.hit, fps: FPS, k: 2, shots: run(24, (i) => ({ key: `burst${i}`, px: () => M.burstPainted((i + 0.8) / FPS), ax: M.BURST.ax, ay: M.BURST.ay })) },
  veil: { from: T.end - 0.2, fps: FPS, k: 2, shots: run(17, (i) => ({ key: `veil${i}`, px: () => M.veilPainted((i + 0.5) / 16), ax: M.VEIL.ax, ay: M.VEIL.ay })) },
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
  writeFileSync(`${DIR}/part${part}.tmp`, Buffer.concat(blobs));
  writeFileSync(`${DIR}/part${part}.json.tmp`, JSON.stringify(out));
} else {
  mkdirSync(DIR, { recursive: true });
  await Promise.all(Array.from({ length: JOBS }, (_, k) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', 'tools/bake_stag_rear.ts', '--part', String(k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${k}`)) : ok())); })));
  const pics = new Map<string, number[]>();
  const blobs: Buffer[] = [];
  let base = 0;
  for (let k = 0; k < JOBS; k++) {
    const b = readFileSync(`${DIR}/part${k}.tmp`);
    for (const [key, q] of Object.entries(JSON.parse(readFileSync(`${DIR}/part${k}.json.tmp`, 'utf8')) as Record<string, number[]>)) pics.set(key, [q[0] + base, ...q.slice(1)]);
    blobs.push(b);
    base += b.length;
    unlinkSync(`${DIR}/part${k}.tmp`);
    unlinkSync(`${DIR}/part${k}.json.tmp`);
  }
  let most = 0;
  const out = Object.fromEntries(Object.entries(films).map(([n, f]) => {
    let big = 0;
    const list = f.shots.map((s) => { const q = pics.get(s.key) as number[]; big = Math.max(big, q[2] * q[3] * 4); return [q[0], q[1], q[2], q[3], q[4] + (s.x ?? 0), q[5] + (s.y ?? 0)]; });
    most += big;
    return [n, { from: f.from, fps: f.fps, k: f.k, pics: list }];
  }));
  const N = Math.round(T.end * FPS) + 1;
  writeFileSync(`${DIR}/scene.bin`, Buffer.concat(blobs));
  writeFileSync(`${DIR}/scene.json`, JSON.stringify({ films: out, stands: M.drawnAt({ x: M.STANDS[0], near: M.STANDS[1], yaw: 0 }), lands: M.LANDS, light: Array.from({ length: N }, (_, i) => Math.round(M.thrown(i / FPS) * 100) / 100), push: Array.from({ length: N }, (_, i) => M.pushed(i / FPS)), times: M.R }));
  // his empty figure: the scene's three lists, nothing in them
  const blank = 'stag_rear_blank';
  const E = new Px(4, 4);
  writeFileSync(`godot/assets/monsters/${blank}-0.png`, Buffer.from(encodePng(4, 4, E.d)));
  const lists: [string, number, number][] = [['idle', 10, 1], ['scene', 30, Math.round(T.out * 30)], ['rear', 30, Math.round((T.end - T.out) * 30) + 1]];
  const at: number[] = [];
  lists.forEach(([, , n], li) => { for (let i = 0; i < n; i++) at.push(0, li, i, 0); });
  writeFileSync(`godot/assets/monsters/${blank}.json`, JSON.stringify({ figure: blank, sheets: [`${blank}-0.png`], frames: [[0, 0, 0, 4, 4, 0]], parts: [{ w: 2, h: 2, ax: 1, ay: 1, density: 2, lights: [] }], lens: Array.from({ length: 8 }, (_, s) => (s === 0 ? lists.map((l) => l[2]) : [])), at, info: { [blank]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } } }));
  console.log(`stag_rear: ${pics.size} pictures, ${(base / 1e6).toFixed(2)} MB kept, ${(most / 1e6).toFixed(2)} MB open at once at the most`);
}
