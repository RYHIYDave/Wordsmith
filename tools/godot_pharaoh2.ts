// THE PHARAOH baked for Godot (art/pharaoh2_*.ts; read by godot/scripts/pharaoh2.gd): godot/assets/pharaoh2/
//   <name>.bin   one picture: its width, its height, then one byte a dot (deflate): the dot's place in inks.png
//   pharaoh2.json   where each picture hangs from its own (0, 0) on the floor
//   npx tsx tools/godot_pharaoh2.ts [name ...]   (nothing given: all of it, on four hands)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { INKS, RIM, RIM_A, Solid, paint, shadow } from '../src/art/pharaoh2_solid';
import type { Look, Picture } from '../src/art/pharaoh2_solid';
import { MOMENTS, SIZE, moment } from '../src/art/pharaoh2_poses';
import { FLOORS, carpet, coffin, fallen, maskDown, rings, tools } from '../src/art/pharaoh2_props';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/pharaoh2';
fs.mkdirSync(OUT, { recursive: true });
const rgba: number[][] = [...INKS.flat().map((c) => [...c, 255]), [...RIM, RIM_A]];
const row = new Uint8Array(256 * 4), place = new Map<number, number>();
rgba.forEach((c, i) => { row.set(c, (i + 1) * 4); const k = ((c[0] << 16) | (c[1] << 8) | c[2]) * 256 + c[3]; if (!place.has(k)) place.set(k, i + 1); });
const inks = (d: Uint8Array): Uint8Array => {
  const o = new Uint8Array(d.length / 4);
  for (let i = 0; i < o.length; i++) if (d[i * 4 + 3]) { const v = place.get(((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) * 256 + d[i * 4 + 3]); if (v === undefined) throw new Error('a colour that is not in the list'); o[i] = v; }
  return o;
};
type Job = () => [Solid, Look, boolean?];
const V = Math.PI / 4, W = { y: -V, x: V } as const;
const jobs: Record<string, Job> = {};
for (const m of MOMENTS) jobs[m.name] = () => { const q = moment(m.name); return [q.o, { rim: true, ...q.L }, true]; };
const plain = (f: (o: Solid) => void | Look, yaw = 0, look: Look = {}, sh = false): Job => () => { const o = new Solid(), L = f(o) ?? {}; o.yaw(yaw); return [o, { ...look, ...L }, sh]; };
for (const [k, F] of Object.entries(FLOORS)) jobs[`floor_${k}`] = () => { const o = new Solid(); F.make(o); o.size(SIZE); o.yaw(F.yaw); return [o, { seam: 0.5, dim: 0.16 }]; };
for (const w of ['y', 'x'] as const) {
  for (let n = 0; n < 5; n++) jobs[`coffin_${w}${n}`] = plain((o) => coffin(o, n, false), W[w]);
  for (let n = 0; n < 2; n++) jobs[`open_${w}${n}`] = plain((o) => coffin(o, n, true), W[w]);
  for (let n = 0; n < 3; n++) jobs[`lid_${w}${n}`] = plain((o) => fallen(o, n + 1), W[w] + (n - 1) * 0.3);
}
jobs.tools = plain(tools, -0.1);
jobs.mask = plain(maskDown, -0.2, {}, true);
jobs.rings = plain(rings, 0, {}, true);
// (three lanes out of him, low: where they go is the picture's; in the fight each scarab will be laid by itself)
jobs.carpet = () => { const o = new Solid(); const G = carpet(o, [[[-1.2, 0.8, 0], [-3.6, 2.6, 0], [-6.4, 3.0, 0], [-9.0, 4.4, 0]], [[-0.6, 1.4, 0], [-1.6, 4.2, 0], [-1.0, 7.0, 0], [-2.0, 9.8, 0]], [[0.4, 1.0, 0], [2.6, 3.0, 0], [5.4, 3.8, 0], [7.6, 6.0, 0]]], 74, 41); return [o, { glows: G }]; };

const names = process.argv.slice(2);
if (!names.length) {
  const all = Object.keys(jobs);
  await Promise.all([0, 1, 2, 3].map((k) => new Promise<void>((ok, no) => { spawn('npx', ['tsx', 'tools/godot_pharaoh2.ts', ...all.filter((_, i) => i % 4 === k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('bake')) : ok())); })));
  const at: Record<string, unknown> = {};
  let disk = 0, mem = 0;
  for (const f of fs.readdirSync(OUT).filter((q) => q.endsWith('.part'))) { const p = JSON.parse(fs.readFileSync(`${OUT}/${f}`, 'utf8')); Object.assign(at, p); fs.unlinkSync(`${OUT}/${f}`); }
  for (const f of fs.readdirSync(OUT).filter((q) => q.endsWith('.bin'))) { const b = fs.readFileSync(`${OUT}/${f}`); disk += b.length; mem += b.readUInt32LE(0) * b.readUInt32LE(4); }
  fs.writeFileSync(`${OUT}/pharaoh2.json`, JSON.stringify(Object.fromEntries(Object.entries(at).sort())));
  fs.writeFileSync(`${OUT}/inks.png`, encodePng(256, 1, row));
  console.log(`${Object.keys(at).length} pictures, ${(disk / 1e6).toFixed(2)} MB on disk, ${(mem / 1e6).toFixed(2)} MB in memory`);
} else for (const n of names) {
  const [o, L, sh] = jobs[n](), part: Record<string, number[]> = {};
  const save = (k: string, p: Picture, d: Uint8Array): void => {
    const head = Buffer.alloc(8);
    head.writeUInt32LE(p.w, 0); head.writeUInt32LE(p.h, 4);
    fs.writeFileSync(`${OUT}/${k}.bin`, Buffer.concat([head, zlib.deflateSync(d, { level: 9 })]));
    part[k] = [p.x, p.y, p.w, p.h];
  };
  const p = paint(o, L);
  save(n, p, inks(p.d));
  if (sh) { const q = shadow(o); save(`${n}_shade`, q, q.d); }
  fs.writeFileSync(`${OUT}/${n}.part`, JSON.stringify(part));
}
