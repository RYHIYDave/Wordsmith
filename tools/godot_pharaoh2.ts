// THE PHARAOH baked for Godot (art/pharaoh2_*.ts; read by godot/scripts/pharaoh2.gd): godot/assets/pharaoh2/
//   <name>.bin   one picture: its width, its height, then one byte a dot (deflate): the dot's place in inks.png
//   pharaoh2.json   where each picture hangs from its own (0, 0) on the floor
//   npx tsx tools/godot_pharaoh2.ts [name ...]   (nothing given: all of it, on four hands)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { INKS, Mat, RIM, RIM_A, Solid, paint, shadow } from '../src/art/pharaoh2_solid';
import type { Look, Picture } from '../src/art/pharaoh2_solid';
import { SIZE } from '../src/art/pharaoh2_poses';
import { CLIPS, laidTools, shot, standingCrook, yawOf } from '../src/art/pharaoh2_moves';
import { scarab } from '../src/art/pharaoh2_king';
import { FLOORS, coffin, fallen, maskDown, rings, whole } from '../src/art/pharaoh2_props';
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
const plain = (f: (o: Solid) => void | Look, yaw = 0, look: Look = {}, sh = false): Job => () => { const o = new Solid(), L = f(o) ?? {}; o.yaw(yaw); return [o, { ...look, ...L }, sh]; };
for (const [k, F] of Object.entries(FLOORS)) for (let q = 0; q < 8; q++) jobs[`floor_${k}_${q}`] = () => { const o = new Solid(); F(o); o.size(SIZE); o.yaw(yawOf(q)); return [o, { seam: 0.5, dim: 0.16 }]; };
// (his crook left standing by itself, each side as he holds it; a coffin turning over as it flies; one scarab, eight ways, two steps)
for (let q = 0; q < 8; q++) jobs[`crook_${q}`] = () => { const o = new Solid(); standingCrook(o); o.size(SIZE); o.yaw(yawOf(q)); return [o, { rim: true }]; };
for (let q = 0; q < 8; q++) jobs[`box_${q}`] = () => { const o = new Solid(), a = (q / 8) * Math.PI * 2; whole(o, { o: [0, 0, 3], y: [0.25, 0.8, 0.545], x: [Math.cos(a) * 0.968 , -0.25 * 0.8 / 0.968 * Math.cos(a) + 0.563 * Math.sin(a), -0.25 * 0.545 / 0.968 * Math.cos(a) - 0.826 * Math.sin(a)], z: [Math.sin(a) * 0.968, -0.25 * 0.8 / 0.968 * Math.sin(a) - 0.563 * Math.cos(a), -0.25 * 0.545 / 0.968 * Math.sin(a) + 0.826 * Math.cos(a)] }, 1); return [o, { rim: true }]; };
for (let q = 0; q < 8; q++) for (const w of [0, 1]) jobs[`bug_${q}${w}`] = () => { const o = new Solid(), a = yawOf(q); scarab(o, [0, 0, 0.03], [Math.sin(a) + 0.16 * (w - 0.5) * Math.cos(a), Math.cos(a) - 0.16 * (w - 0.5) * Math.sin(a), 0], [0, 0, 1], 0.42, Mat.Beetle, 1); return [o, { glows: [{ p: [0, 0.3, 0.8], r: 0.5, k: 0.3 }] }]; };
jobs.laid = () => { const o = new Solid(); laidTools(o); o.size(SIZE); o.yaw(yawOf(100)); return [o, {}]; };
for (const w of ['y', 'x'] as const) {
  for (let n = 0; n < 5; n++) jobs[`coffin_${w}${n}`] = plain((o) => coffin(o, n, false), W[w]);
  for (let n = 0; n < 2; n++) jobs[`open_${w}${n}`] = plain((o) => coffin(o, n, true), W[w]);
  for (let n = 0; n < 3; n++) jobs[`lid_${w}${n}`] = plain((o) => fallen(o, n + 1), W[w] + (n - 1) * 0.3);
}
jobs.mask = plain(maskDown, -0.2, {}, true);
jobs.rings = plain(rings, 0, {}, true);

// --- HIS MOVES (art/pharaoh2_moves.ts): `moves`: every picture of every side, cut into strips STRIP wide, each strip to what is painted in
// it, laid on a sheet a move: m_<move>.bin; moves.json: {move: {len, loop, hit, pics, sides: {side: [[sheet x, y, width, height, place x, y] ...]}}}
const names = process.argv.slice(2);
const STRIP = 48, TMP = `${process.env.TMPDIR ?? '/tmp'}/pharaoh2_moves`;
if (names[0] === 'moves') {
  const only = names.slice(1), sidesOf = (c: (typeof CLIPS)[number]): number[] => (typeof c.sides === 'number' ? Array.from({ length: c.sides }, (_, i) => i) : c.sides);
  if (only[0] === 'paint') {
    for (const job of only.slice(1)) {
      const [cn, side] = job.split(':'), c = CLIPS.find((q) => q.name === cn)!;
      const out = c.pics.map((t) => { const s = shot(c, t, yawOf(Number(side))), p = paint(s.o, { rim: true, ...s.L }); return { x: p.x, y: p.y, w: p.w, h: p.h, d: Buffer.from(inks(p.d)).toString('base64') }; });
      fs.writeFileSync(`${TMP}/${cn}_${side}.json`, JSON.stringify(out));
    }
  } else {
    fs.mkdirSync(TMP, { recursive: true });
    // (`pack`: only laid on its sheet again from what was painted last)
    const packed = only[0] === 'pack' ? only.shift() : '', clips = CLIPS.filter((c) => !only.length || only.includes(c.name)), list = packed ? [] : clips.flatMap((c) => sidesOf(c).map((q) => `${c.name}:${q}`)), t0 = Date.now();
    const hand = async (): Promise<void> => { for (let j = list.shift(); j; j = list.shift()) await new Promise<void>((ok, no) => { spawn('npx', ['tsx', 'tools/godot_pharaoh2.ts', 'moves', 'paint', j!], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(j)) : ok())); }); };
    await Promise.all([0, 1, 2, 3].map(hand));
    const J = fs.existsSync(`${OUT}/moves.json`) ? JSON.parse(fs.readFileSync(`${OUT}/moves.json`, 'utf8')) : {};
    for (const c of clips) {
      type Q = { d: Uint8Array; w: number; h: number; sx: number; sy: number };
      const strips: Q[] = [], sides: Record<string, [Q, number, number][][]> = {};
      for (const side of sidesOf(c)) sides[side] = (JSON.parse(fs.readFileSync(`${TMP}/${c.name}_${side}.json`, 'utf8')) as { x: number; y: number; w: number; h: number; d: string }[]).map((p) => {
        const d = Buffer.from(p.d, 'base64'), cut: [Q, number, number][] = [];
        for (let X = Math.floor(p.x / STRIP) * STRIP; X < p.x + p.w; X += STRIP) {
          const a = Math.max(0, X - p.x), b = Math.min(p.w, X - p.x + STRIP);
          // (and each strip where it is empty for more than a hand's breadth is two)
          let y0 = -1, last = -1;
          const put1 = (y: number, z: number): void => {
            let x0 = b, x1 = a - 1;
            for (let j = y; j <= z; j++) for (let i = a; i < b; i++) if (d[j * p.w + i]) (x0 = Math.min(x0, i)), (x1 = Math.max(x1, i));
            const w = x1 - x0 + 1, h = z - y + 1, e = new Uint8Array(w * h);
            for (let j = 0; j < h; j++) e.set(d.subarray((y + j) * p.w + x0, (y + j) * p.w + x0 + w), j * w);
            const q: Q = { d: e, w, h, sx: 0, sy: 0 };
            strips.push(q); cut.push([q, p.x + x0, p.y + y]);
          };
          for (let y = 0; y < p.h; y++) { let any = false; for (let i = a; i < b && !any; i++) any = d[y * p.w + i] !== 0; if (!any) continue; if (y0 >= 0 && y - last > 24) (put1(y0, last), (y0 = y)); if (y0 < 0) y0 = y; last = y; }
          if (y0 >= 0) put1(y0, last);
        }
        return cut;
      });
      // (each where it can lie highest up on what lies there already, the tallest first)
      const S = [...strips].sort((a, b) => b.h - a.h || b.w - a.w), W = strips.reduce((a, q) => a + q.w * q.h, 0) > 6.5e6 ? 4096 : 2048, sky = new Int32Array(W);
      let H = 0;
      for (const q of S) {
        const w = Math.min(W, q.w + 1), dq: number[] = [];
        let best = 1e9, bx = 0;
        for (let x = 0; x < W; x++) {
          while (dq.length && sky[dq[dq.length - 1]] <= sky[x]) dq.pop();
          dq.push(x);
          if (dq[0] <= x - w) dq.shift();
          if (x >= w - 1 && sky[dq[0]] < best) (best = sky[dq[0]]), (bx = x - w + 1);
        }
        q.sx = bx; q.sy = best;
        sky.fill(best + q.h + 1, bx, bx + w);
        H = Math.max(H, best + q.h);
      }
      if (H > 4096) throw new Error(`${c.name}: ${H} rows`);
      const sheet = new Uint8Array(W * H);
      for (const q of strips) for (let j = 0; j < q.h; j++) sheet.set(q.d.subarray(j * q.w, (j + 1) * q.w), (q.sy + j) * W + q.sx);
      const head = Buffer.alloc(8); head.writeUInt32LE(W, 0); head.writeUInt32LE(H, 4);
      const z = zlib.deflateSync(sheet, { level: 9 });
      fs.writeFileSync(`${OUT}/m_${c.name}.bin`, Buffer.concat([head, z]));
      J[c.name] = { len: c.len, loop: !!c.loop, hit: c.hit ?? -1, pics: c.pics, sides: Object.fromEntries(Object.entries(sides).map(([k, v]) => [k, v.map((p) => p.flatMap(([q, x, y]) => [q.sx, q.sy, q.w, q.h, x, y]))])) };
      console.log(`${c.name}: ${c.pics.length} x ${sidesOf(c).length}; ${((W * H) / 1e6).toFixed(1)} MB in memory, ${(z.length / 1e6).toFixed(2)} on disk`);
    }
    fs.writeFileSync(`${OUT}/moves.json`, JSON.stringify(J));
    console.log(`moves: ${Math.round((Date.now() - t0) / 1000)} s`);
  }
} else if (!names.length) {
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
