// THE PRINCESS'S ENTRANCE WITH THE FIGURE PAINTED ANEW, BAKED (src/art/princess_anew_entrance.ts):   npx tsx tools/princess_anew_entrance_bake.ts
// Makes godot/assets/monsters/princess_anew_entrance_far and _near, a byte a dot, holding what tools/bake_princess_entrance.ts puts in today's two under the
// same names (the swans, the wings that go by and the times are that one's). `look=<png>`: a few pictures, nothing baked. `worker=`: one share of them.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Px } from '../src/engine/px';
import { BIG, herAnew } from '../src/art/princess_anew_entrance';
import * as S from '../src/art/princess_scene';
import { cellOf, writeInk } from './ink_sheets';
import type { Cell } from './ink_sheets';
import { encodePng } from './png.mjs';
const run = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const canOf = (K: number, w: number, h: number, ax: number, ay: number): S.Can => ({ w: Math.round(w * K), h: Math.round(h * K), ax: Math.round(ax * K), ay: Math.round(ay * K) });
const HERS = (K: number): S.Can => canOf(K, 230, 220, 125, 160);
const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1);
const look = arg('look');
if (look) {
  const K = Number(arg('k') ?? 2), ts = (arg('t') ?? '0.2,2.0,2.7,3.1,3.6,4.2,4.9,5.8,6.3,6.9,7.5,8.05').split(',').map(Number), can = HERS(K), cols = 4, W = can.w * cols, H = can.h * Math.ceil(ts.length / cols), d = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([30, 36, 40, 255], i * 4);
  ts.forEach((t, n) => { const p = herAnew(t, K, can); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const q = (y * p.w + x) * 4; if (p.d[q + 3]) d.set(p.d.subarray(q, q + 4), ((Math.floor(n / cols) * can.h + y) * W + (n % cols) * can.w + x) * 4); } });
  writeFileSync(look, encodePng(W, H, d));
  process.exit(0);
}
type L = [string, number, number[]];
const list = (name: string, from: number, to: number, fps: number): L => [name, fps, run(Math.round((to - from) * fps), (i) => from + i / fps)];
const SETS: Record<string, { K: number; lists: L[] }> = {
  far: { K: 2, lists: [list('idle', 0, S.STITCH, 15), list('heard', S.STOP, S.NEAR_FROM, 15), list('wings', S.FAR_FROM, S.LONG, 20)] },
  near: { K: S.NEAR_K, lists: [list('rise', S.NEAR_FROM, S.SHAKE, 20), list('shake', S.SHAKE, S.HOLD, 30), list('fit', S.HOLD, S.LOWER, 12), list('lower', S.LOWER, S.HUSH, 20), list('hush', S.HUSH, S.FALL, 15), list('fall', S.FALL, S.FAR_FROM, 24)] },
};
const jobs = Object.entries(SETS).flatMap(([set, q]) => q.lists.flatMap((l) => l[2].map((t) => ({ set, t }))));
if (arg('worker')) {
  const [w, out] = (arg('worker') as string).split('|'), cells: unknown[] = [], bufs: Buffer[] = [];
  jobs.forEach((j, n) => { if (n % 4 !== Number(w)) return; const K = SETS[j.set].K, can = HERS(K), c = cellOf(herAnew(j.t, K, can), can.ax, can.ay), b = Buffer.alloc(c.w * c.h * 4); for (let y = 0; y < c.h; y++) Buffer.from(c.px.d.buffer, c.px.d.byteOffset + ((c.y0 + y) * c.px.w + c.x0) * 4, c.w * 4).copy(b, y * c.w * 4); cells.push({ n, w: c.w, h: c.h, ax: c.ax - c.x0, ay: c.ay - c.y0 }); bufs.push(b); });
  writeFileSync(`${out}.json`, JSON.stringify(cells)); writeFileSync(`${out}.bin`, Buffer.concat(bufs));
  process.exit(0);
}
const tmp = mkdtempSync(path.join(tmpdir(), 'pwe-'));
await Promise.all(run(4, (w) => new Promise<void>((ok, no) => spawn(process.execPath, ['--import', 'tsx', process.argv[1], `worker=${w}|${path.join(tmp, String(w))}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(String(c))) : ok())))));
const got: Cell[] = [];
for (let w = 0; w < 4; w++) {
  const b = readFileSync(path.join(tmp, `${w}.bin`)); let at = 0;
  for (const c of JSON.parse(readFileSync(path.join(tmp, `${w}.json`), 'utf8')) as { n: number; w: number; h: number; ax: number; ay: number }[]) { const px = new Px(c.w, c.h); px.d.set(b.subarray(at, at + c.w * c.h * 4)); at += c.w * c.h * 4; got[c.n] = { px, ax: c.ax, ay: c.ay, x0: 0, y0: 0, w: c.w, h: c.h, lights: [] }; }
}
rmSync(tmp, { recursive: true });
const old = JSON.parse(readFileSync('godot/assets/monsters/princess_entrance_far.json', 'utf8'));
for (const [set, { K, lists }] of Object.entries(SETS)) {
  const name = `princess_anew_entrance_${set}`, cells = got.filter((_, n) => jobs[n].set === set), at: number[] = [];
  let f = 0;
  lists.forEach(([, , fr], li) => fr.forEach((_, i) => at.push(0, li, i, f++)));
  const k = K * BIG, c0 = canOf(k, 90, 80, 45, 52), c1 = canOf(k, 52, 52, 26, 40);
  cells.push(cellOf(S.paintFine(() => S.seatBits(), k, S.DEG_KNIT, c0, [0, 0, 8], null).px, c0.ax, c0.ay)); const seat = cells.length - 1;
  const nettle = run(5, (n) => { cells.push(cellOf(S.paintFine(() => S.nettlePlant(n + 1), k, 0, c1, [0, 0, 10], null).px, c1.ax, c1.ay)); return cells.length - 1; });
  const more = set === 'far' ? { mark: old.mark, seat: (old.seat as number[]).map((v) => v * BIG), lie: old.lie, up: old.up, nettles: old.nettles } : {};
  console.log(writeInk(name, cells, { lens: run(8, (s) => (s ? [] : lists.map((l) => l[2].length))), at, info: { [name]: { sides: 8, lists: lists.map(([n, fps]) => ({ name: n, fps })) } }, pics: { seat: [seat], nettle }, ...more }));
  // (said at its own fineness: `K` dots to a length)
  const file = `godot/assets/monsters/${name}.json`, j = JSON.parse(readFileSync(file, 'utf8'));
  for (const p of j.parts) { for (const q of ['w', 'h', 'ax', 'ay']) p[q] /= K; p.density = 2 * K; }
  writeFileSync(file, JSON.stringify(j));
}
