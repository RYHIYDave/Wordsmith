// THE CRIER PAINTED ANEW, HIS ENTRANCE'S FIGURE BAKED FOR GODOT (src/art/crier_anew_scene.ts):  npx tsx tools/crier_anew_scene_bake.ts
// Makes godot/assets/monsters/crier_anew_entrance.json (a figure as baked_figure.gd reads one: `idle` he waits, `march`, `act`, all from the scene's one
// side), its sheets, one byte a dot, its list of colours (crier_anew_entrance_ink.png), and godot/scripts/crier_anew_entrance_at.gd.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import * as S from '../src/art/crier_anew_scene';
import { ACT, FULL, SHOUT_AT } from '../src/art/crier_scene';
import { rimOf } from '../src/art/crier_anew';
import { CN_MOVES } from '../src/art/crier_anew_moves';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const LISTS = [['idle', CN_MOVES.idle], ['march', S.march], ['act', S.act]] as const;
type Pic = { l: number; i: number; w: number; h: number; ax: number; ay: number; lights: unknown[]; at: number };
const JOBS = LISTS.flatMap(([, m], l) => Array.from({ length: m.n }, (_, i) => [l, i] as const));
const wk = process.argv.find((a) => a.startsWith('worker='))?.slice(7);
if (wk) {
  const [n, out] = wk.split('|'), metas: Pic[] = [], bufs: Buffer[] = [];
  let at = 0;
  JOBS.forEach(([l, i], j) => {
    if (j % 4 !== Number(n)) return;
    const fr = S.sceneFrame(LISTS[l][1], i), p = S.paintScene(fr), { w: W, h: H, d } = p.px;
    let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${LISTS[l][0]} ${i}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, b = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y0 + y) * W + x0) * 4, w * 4).copy(b, y * w * 4);
    const q = rimOf(fr.x), [gx, gy] = p.at([q[0] - fr.x.way[0] * 6, q[1] - fr.x.way[1] * 6, q[2] - fr.x.way[2] * 6]), r2 = (v: number): number => Math.round(v * 50) / 100;
    metas.push({ l, i, w, h, ax: p.ax - x0, ay: p.ay - y0, at, lights: [{ x: r2(gx - x0), y: r2(gy - y0), r: Math.round((6 + 5 * fr.x.burn) * 10) / 10, color: '#ff5a86', a: Math.round((0.07 + 0.07 * Math.min(1, fr.x.burn)) * 100) / 100 }] });
    bufs.push(b); at += b.length;
  });
  writeFileSync(`${out}.bin`, Buffer.concat(bufs)); writeFileSync(`${out}.json`, JSON.stringify(metas));
  process.exit(0);
}
const tmp = mkdtempSync(path.join(tmpdir(), 'cs-'));
await Promise.all([0, 1, 2, 3].map((n) => new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${n}|${path.join(tmp, String(n))}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(String(c))) : ok())); })));
const pics = [0, 1, 2, 3].flatMap((n) => { const b = readFileSync(path.join(tmp, `${n}.bin`)); return (JSON.parse(readFileSync(path.join(tmp, `${n}.json`), 'utf8')) as Pic[]).map((m) => ({ ...m, v: new Uint32Array(b.buffer.slice(b.byteOffset + m.at, b.byteOffset + m.at + m.w * m.h * 4)) })); });
const count = new Map<number, number>();
for (const p of pics) for (const c of p.v) if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1);
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => ((a & 255) - (b & 255)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 * 1.4 + (((a >> 16) & 255) - ((b >> 16) & 255)) ** 2 + ((a >>> 24) - (b >>> 24)) ** 2 * 4;
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const dir = 'godot/assets/monsters', NAME = 'crier_anew_entrance';
for (const f of readdirSync(dir)) if (new RegExp(`^${NAME}-\\d+\\.png`).test(f)) rmSync(path.join(dir, f));
pics.sort((a, b) => b.h - a.h || a.l - b.l || a.i - b.i);
const SIZE = 2048, sheets: { d: Uint8Array; x: number; y: number; row: number }[] = [], frames: number[][] = [], parts: unknown[] = [], at: number[] = [], lens = Array.from({ length: 8 }, () => [] as number[]);
for (const p of pics) {
  let s = sheets[sheets.length - 1];
  if (s && s.x + p.w > SIZE) { s.x = 0; s.y += s.row + 1; s.row = 0; }
  if (!s || s.y + p.h > SIZE) sheets.push((s = { d: new Uint8Array(SIZE * SIZE), x: 0, y: 0, row: 0 }));
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.v[y * p.w + x]; if (c >>> 24) s.d[(s.y + y) * SIZE + s.x + x] = near.get(c)!; }
  at.push(0, p.l, p.i, frames.length);
  frames.push([sheets.length - 1, s.x, s.y, p.w, p.h, parts.length]);
  parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, lights: p.lights });
  s.x += p.w + 1; s.row = Math.max(s.row, p.h);
}
lens[0] = LISTS.map(([, m]) => m.n);
const names = sheets.map((s, i) => { const h = Math.min(SIZE, s.y + s.row); writeFileSync(path.join(dir, `${NAME}-${i}.png`), encodeGrey(SIZE, h, s.d.slice(0, SIZE * h))); return `${NAME}-${i}.png`; });
const info = { [NAME]: { sides: 8, lists: LISTS.map(([n, m]) => ({ name: n, fps: m.fps })) } };
writeFileSync(path.join(dir, `${NAME}.json`), JSON.stringify({ figure: NAME, sheets: names, frames, parts, lens, at, info }));
const ink = new Uint8Array(1024);
INK.forEach((c, i) => { ink[(i + 1) * 4] = c & 255; ink[(i + 1) * 4 + 1] = (c >> 8) & 255; ink[(i + 1) * 4 + 2] = (c >> 16) & 255; ink[(i + 1) * 4 + 3] = c >>> 24; });
writeFileSync(path.join(dir, `${NAME}_ink.png`), encodePng(256, 1, Buffer.from(ink)));
const v = (c: readonly number[]): string => `Vector3(${c.map((q) => q.toFixed(2)).join(', ')})`;
writeFileSync('godot/scripts/crier_anew_entrance_at.gd', `## WRITTEN BY tools/crier_anew_scene_bake.ts, never by hand: the Crier painted anew in his entrance (his lengths: toward the hero, to his left, up).\nextends RefCounted\n\n## his trumpet's mouth as his breath is fullest; as he shouts; where the button goes from\nconst BELL_FULL := ${v(S.rimAt(FULL - ACT))}\nconst BELL := ${v(S.rimAt(SHOUT_AT - ACT))}\nconst BUTTON := ${v(S.buttonFrom())}\n`);
rmSync(tmp, { recursive: true });
console.log(`${frames.length} pictures, ${names.length} sheets, ${cols.length} colours, ${sheets.reduce((q, s) => q + SIZE * Math.min(SIZE, s.y + s.row), 0) / 1e6} MB held`);
