// THE INK BODIES, BAKED FOR GODOT (src/art/censor_bodies.ts paints them; godot/scripts/act2/censor_bodies.gd plays them):  npx tsx tools/censor_bodies_bake.ts   (`hands=2`)
// Makes godot/assets/fx/censor_bodies.png (a number a dot, the busts' numbers and their colours: censor_busts_tones.png) and censor_bodies.json: how many pictures each list has, and where
// each is, `<list>_<way>_<i>`: [x, y, wide, high, its foot's place in it (2), where the neck ends from the foot (2)]; `way` in eighths of a turn over the floor, 0 along x.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { bodyShot, LISTS } from '../src/art/censor_bodies';
import type { ListName } from '../src/art/censor_bodies';
import { encodeGrey } from './png_grey';

const arg = (k: string): string | undefined => process.argv.find((a) => a.startsWith(`${k}=`))?.slice(k.length + 1), OUT = 'godot/assets/fx';
type Pic = { key: string; w: number; h: number; ax: number; ay: number; nx: number; ny: number; n: string };
if (arg('job')) {
  const [out, list, way] = (arg('job') as string).split('|'), pics: Pic[] = [];
  for (let i = 0; i < LISTS[list as ListName]; i++) {
    const { s, neck } = bodyShot(list as ListName, i, +way);
    let x0 = s.w, x1 = -1, y0 = s.h, y1 = -1;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.n[y * s.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) o.set(s.n.subarray((y0 + y) * s.w + x0, (y0 + y) * s.w + x1 + 1), y * w);
    pics.push({ key: `${list}_${way}_${i}`, w, h, ax: s.ax - x0, ay: s.ay - y0, nx: neck[0], ny: neck[1], n: Buffer.from(o).toString('base64') });
  }
  writeFileSync(out, JSON.stringify(pics));
  process.exit(0);
}
const t0 = performance.now(), tmp = mkdtempSync(path.join(tmpdir(), 'cbo-')), jobs: string[] = [];
for (const l of Object.keys(LISTS)) for (let w = 0; w < 8; w++) jobs.push(`${path.join(tmp, `${l}_${w}.json`)}|${l}|${w}`);
const queue = [...jobs];
await Promise.all(Array.from({ length: +(arg('hands') ?? 4) }, async () => { for (let j = queue.shift(); j; j = queue.shift()) { const job = j; await new Promise<void>((ok, no) => { spawn(process.execPath, ['--import', 'tsx', process.argv[1], `job=${job}`], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(job)) : ok())); }); } }));
const pics = jobs.flatMap((j) => JSON.parse(readFileSync(j.split('|')[0], 'utf8')) as Pic[]);
rmSync(tmp, { recursive: true });
let x = 0, y = 0, row = 0;
const W = 1536, pos = [...pics].sort((a, b) => b.h - a.h || a.key.localeCompare(b.key)).map((p) => { if (x + p.w > W) { x = 0; y += row + 1; row = 0; } const q = [x, y]; x += p.w + 1; row = Math.max(row, p.h); return { p, q }; }), H = y + row, d = new Uint8Array(W * H), where: Record<string, number[]> = {};
for (const { p, q } of pos) { const n = Buffer.from(p.n, 'base64'); for (let v = 0; v < p.h; v++) for (let u = 0; u < p.w; u++) d[(q[1] + v) * W + q[0] + u] = n[v * p.w + u]; where[p.key] = [q[0], q[1], p.w, p.h, p.ax, p.ay, p.nx, p.ny]; }
writeFileSync(path.join(OUT, 'censor_bodies.png'), encodeGrey(W, H, d));
writeFileSync(path.join(OUT, 'censor_bodies.json'), JSON.stringify({ lists: LISTS, pics: where }));
console.log(`censor_bodies.png ${W}x${H} (${((W * H) / 1e6).toFixed(1)} MB in memory), ${pics.length} pictures, ${Math.round((performance.now() - t0) / 1000)} s`);
