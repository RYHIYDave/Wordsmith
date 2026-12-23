// THE FOREMAN'S FIGHT, BAKED: godot/assets/herdfolk/foreman*.bin (a size, then one byte a dot, packed), foreman_inks.png their colours, foreman.json where each picture
// lies, cut in upright strips so that nothing empty is held, and his saw's numbers for every thirtieth of a second (src/art/foreman_moves2.ts).
//   npx esbuild tools/foreman_fight2.ts --bundle --platform=node --format=esm --outfile=$T/f.mjs && node $T/f.mjs bake [a folder to keep the parts in: only what has changed is painted again] | look <out.png> <times> <move>@<frame>@<yaw>,.. ..
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { BODYC, K, at2, foremanBody } from '../src/art/foreman_body2';
import { MOVES, at, blade } from '../src/art/foreman_moves2';
import { gear } from '../src/art/foreman_gear2';
import { RIM, stage } from '../src/art/herd_folk_kit';
import { paint7 } from '../src/art/anew_solid';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/herdfolk', [cmd, a1, a2, ...rest] = process.argv.slice(2);
interface Cut { name: string; g: string; w: number; h: number; x: number; y: number; d: Buffer }
/** Which of his sheets a move lies in: '' and the first three held through his fight; 'half' from three fifths of his life on; 'end' only at his end; 'come' only as he comes. */
const GROUP: Record<string, string> = { hoop: 'whip', lash: 'whip', curl: 'whip', flat: 'flat', out: 'flat', home: 'flat', unflat: 'flat', set: 'cut', saw: 'cut', tear: 'cut', bind: 'cut', whistle: 'cut', dragged: 'half', drags: 'half', over: 'half', rip: 'half', haul: 'end', jerked: 'end', taken: 'end', gone: 'end', behind: 'come', shoulder: 'come' };
const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
const jobs = Object.entries(MOVES).flatMap(([m, v]) => v.pics.flatMap((f, i) => (v.sides ?? ALL).map((s): [string, number, number, number] => [m, i, f, s])));
const shot = (m: string, f: number, side: number) => paint7(foremanBody(at(m, f)), stage(side, BODYC.w, BODYC.h, BODYC.ax, BODYC.ay), [], BODYC.w, BODYC.h, RIM).px.d as Uint8ClampedArray;
if (cmd === 'part') {
  const [n, of, tmp] = [Number(a1), Number(a2), rest[0]];
  jobs.forEach(([m, i, f, s], j) => {
    if (j % of !== n) return;
    // (one painted already from the same numbers is not painted again)
    const key = JSON.stringify(at(m, f)), q0 = `${tmp}/${m}_${i}_${s}`; if (fs.existsSync(`${q0}.key`) && fs.readFileSync(`${q0}.key`, 'utf8') === key) return; fs.writeFileSync(`${q0}.key`, key);
    const { w: W, h: H } = BODYC, d = shot(m, f, s); let x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (!x0 || !y0 || x1 === W - 1 || y1 === H - 1) console.log('CUT', m, f, s);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((y + y0) * W + x0) * 4, w * 4).copy(o, y * w * 4);
    const q = `${tmp}/${m}_${i}_${s}`; fs.writeFileSync(q, zlib.deflateSync(o, { level: 1 })); fs.writeFileSync(`${q}.json`, JSON.stringify({ w, h, x: x0 - BODYC.ax, y: y0 - BODYC.ay }));
  });
} else if (cmd === 'bake') {
  const t0 = Date.now(), dir = a1 || fs.mkdtempSync('/tmp/foreman-'); fs.mkdirSync(dir, { recursive: true });
  await Promise.all([0, 1, 2, 3].map((i) => new Promise<void>((ok, no) => spawn(process.execPath, [process.argv[1], 'part', String(i), '4', dir], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${i}`)) : ok())))));
  const cuts: Cut[] = jobs.map(([m, i, , s]) => { const q = `${dir}/${m}_${i}_${s}`; return { name: `${m}_${i}_${s}`, g: GROUP[m] ?? '', ...JSON.parse(fs.readFileSync(`${q}.json`, 'utf8')), d: zlib.inflateSync(fs.readFileSync(q)) }; });
  for (const p of gear()) cuts.push({ ...p, g: 'gear', d: Buffer.from(p.d.buffer) });
  const inks = new Map<number, number>([[0x120f2cff, 1], [0xff4f8aff, 2]]), row = new Uint8Array(1024); row.set([0x12, 0x0f, 0x2c, 255], 4); row.set([0xff, 0x4f, 0x8a, 255], 8);
  const ink = (d: Buffer, i: number): number => { if (!d[i + 3]) return 0; const v = d.readUInt32BE(i); let m = inks.get(v); if (m === undefined) { m = inks.size + 1; inks.set(v, m); if (m > 255) throw new Error('too many colours'); row.set(d.subarray(i, i + 4), m * 4); } return m; };
  const where: Record<string, unknown> = {}, files: Record<string, [number, number]> = {}; let held = 0, disk = 0;
  for (const g of ['', 'whip', 'flat', 'cut', 'half', 'end', 'come', 'gear']) {
    // (strips of 32 across, each as high as what is in it; what is bent along a line stays whole)
    const S: { c: Cut; u: number; w: number; v: number; h: number; x: number; y: number }[] = [];
    for (const c of cuts.filter((q) => q.g === g)) for (let u = 0; u < c.w; u += g === 'gear' ? c.w : 32) {
      const w = g === 'gear' ? c.w : Math.min(32, c.w - u); let a = c.h, b = -1; for (let y = 0; y < c.h; y++) for (let x = u; x < u + w; x++) if (c.d[(y * c.w + x) * 4 + 3]) { a = Math.min(a, y); b = y; break; }
      if (g === 'gear') { a = 0; b = c.h - 1; } if (b >= a) S.push({ c, u, w, v: a, h: b - a + 1, x: 0, y: 0 });
    }
    const tall = [...S].sort((p, q) => q.h - p.h || q.w - p.w), W = Math.min(4096, Math.max(320, Math.ceil(Math.sqrt(S.reduce((n, s) => n + (s.w + 1) * (s.h + 1), 0)) / 33 * 1.03) * 33)); let x = 0, y = 0, high = 0;
    for (const s of tall) { if (x + s.w > W) { x = 0; y += high + 1; high = 0; } s.x = x; s.y = y; x += s.w + 1; high = Math.max(high, s.h); }
    const H = y + high, img = new Uint8Array(W * H); if (H > 4096) throw new Error(`${g} too high`);
    for (const s of S) { for (let v = 0; v < s.h; v++) for (let u = 0; u < s.w; u++) img[(s.y + v) * W + s.x + u] = ink(s.c.d, ((v + s.v) * s.c.w + u + s.u) * 4); ((where[s.c.name] ??= []) as number[]).push(s.x, s.y, s.w, s.h, s.c.x + s.u, s.c.y + s.v); }
    const hd = Buffer.alloc(8); hd.writeUInt32LE(W, 0); hd.writeUInt32LE(H, 4); const f = `${OUT}/foreman${g ? '_' + g : ''}.bin`; fs.writeFileSync(f, Buffer.concat([hd, zlib.deflateSync(img, { level: 9 })])); held += W * H; disk += fs.statSync(f).size; files[g] = [W, H];
    console.log(g || 'fight', W, H, `${(W * H / 1e6).toFixed(2)} MB held`);
  }
  fs.writeFileSync(`${OUT}/foreman_inks.png`, encodePng(256, 1, row));
  const r2 = (v: number): number => Math.round(v * 100) / 100;
  const clips = Object.fromEntries(Object.entries(MOVES).map(([m, v]) => [m, { long: v.long / 30, loop: !!v.loop, g: GROUP[m] ? '_' + GROUP[m] : '', sides: v.sides ?? ALL, pics: v.pics.map((f) => f / 30), grip: v.pics.map((f) => { foremanBody(at(m, f), 1); return at2.grip.map((n) => r2(n * K)); }), held: v.pics.map((f) => (at(m, f).held > 0.5 ? 1 : 0)), saw: Array.from({ length: v.long + 1 }, (_, i) => { const q = at(m, i); return [q.yaw, q.up, q.by, q.bu, q.roll, q.tw, q.ring].map(r2); }) }]));
  fs.writeFileSync(`${OUT}/foreman.json`, JSON.stringify({ k: K, sheets: files, clips, at: where }));
  if (!a1) fs.rmSync(dir, { recursive: true }); console.log(`THE FOREMAN BAKED: ${cuts.length} pictures, ${inks.size} colours, ${(held / 1e6).toFixed(2)} MB held if all, ${(disk / 1e6).toFixed(2)} MB on disk, ${Math.round((Date.now() - t0) / 1000)} s`);
} else if (cmd === 'look') {
  // (his blade only as a line of dots: how the game paints it is seen in the game)
  const z = Number(a2), W = 800, H = 520, rows = rest.map((r) => r.split(',').map((c) => { const [m, f, y] = c.split('@'), q = at(m, Number(f)), s = Number(y), d = new Uint8ClampedArray(W * H * 4), b = shot(m, Number(f), s), st = stage(s, W, H, 400, 330);
    const dot = (p: readonly number[], c2: number[], n: number): void => { const [x, y2] = st.at(p.map((v) => v * K) as never) as unknown as number[]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const o = ((Math.round(y2) + j) * W + Math.round(x) + i) * 4; if (o >= 0 && o < d.length) d.set([...c2, 255], o); } };
    foremanBody(q, 1); const g = at2.grip, L = blade(q, g, 90), near = (i: number): number => st.near(L[i].p) as number; const lay = (front: boolean): void => L.forEach((l, i) => { if ((near(i) > (st.near([0, 0, l.p[2]]) as number)) === front) { for (let o = -6; o <= 6; o += 0.4) dot(l.p.map((v, k) => v + l.up[k] * o), o > 5 ? [255, 255, 240] : [150, 160, 176], 2); if (i > 86) dot(l.p, [250, 182, 68], 9); } });
    if (q.held > 0.5) lay(false); for (let j = 0; j < BODYC.h; j++) for (let i = 0; i < BODYC.w; i++) { const o = (j * BODYC.w + i) * 4, k = ((j + 330 - BODYC.ay) * W + i + 400 - BODYC.ax) * 4; if (b[o + 3]) d.set(b.subarray(o, o + 4), k); } if (q.held > 0.5) lay(true);
    let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let y3 = 0; y3 < H; y3++) for (let x = 0; x < W; x++) if (d[(y3 * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y3); y1 = Math.max(y1, y3); } return { d, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }; }));
  const w = Math.max(...rows.map((r) => r.reduce((s, c) => s + c.w + 8, 8))) * z, h = rows.reduce((s, r) => s + Math.max(...r.map((c) => c.h)) + 8, 8) * z, o = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) o.set([112, 82, 72, 255], i * 4); let y = 8;
  for (const r of rows) { let x = 8; const hh = Math.max(...r.map((c) => c.y0 + c.h)); const top = Math.min(...r.map((c) => c.y0)); void hh; for (const c of r) { for (let j = 0; j < c.h * z; j++) for (let i = 0; i < c.w * z; i++) { const s = ((c.y0 + Math.floor(j / z)) * W + c.x0 + Math.floor(i / z)) * 4; if (c.d[s + 3]) { const k = (((y + c.y0 - top) * z + j) * w + x * z + i) * 4; if (k < o.length) o.set(c.d.subarray(s, s + 4), k); } } x += c.w + 8; } y += Math.max(...r.map((c) => c.h)) + 8; }
  fs.writeFileSync(a1, encodePng(w, h, o)); console.log(w, h);
}
