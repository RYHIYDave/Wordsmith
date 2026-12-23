// WHO LIVES ON THE WALKING HERD, baked for Godot (art/herd_folk.ts; read by godot/scripts/jungle/folk_art.gd): godot/assets/herdfolk/<kind>.bin
// (a size, then one byte a dot, packed), folk_<kind>_inks.png its list of colours, <kind>.json where each picture lies.
//   npx esbuild tools/herd_folk.ts --bundle --platform=node --format=esm --outfile=/tmp/folk.mjs && node /tmp/folk.mjs bake [louse,hornet,crab,herder,calf]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { FOLK } from '../src/art/herd_folk';
import { STRAW, slack } from '../src/art/herd_folk_herder';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/herdfolk', [cmd, what, n, of, tmp] = process.argv.slice(2);
interface Cut { name: string; w: number; h: number; x: number; y: number; d: Buffer }
const jobs = (kinds: string[]): [string, string, number, number][] => kinds.flatMap((k) => Object.entries(FOLK[k].clips).flatMap(([c, v]) => Array.from({ length: v.frames }, (_, f) => f).flatMap((f) => (v.sides ?? [0, 1, 2, 3, 4, 5, 6, 7]).map((s): [string, string, number, number] => [k, c, f, s]))));
if (cmd === 'part') {
  jobs(what.split(',')).forEach(([k, c, f, s], i) => {
    if (i % Number(of) !== Number(n)) return;
    const p = FOLK[k].paint(c, f, s, !!FOLK[k].clips[c].rim); let x0 = p.w, x1 = -1, y0 = p.h, y1 = -1;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    if (x0 === 0 || y0 === 0 || x1 === p.w - 1 || y1 === p.h - 1) console.log(`CUT: ${k} ${c} ${f} side ${s}`);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) Buffer.from(p.d.buffer, ((y + y0) * p.w + x0) * 4, w * 4).copy(d, y * w * 4);
    fs.writeFileSync(`${tmp}/${k}.${c}_${f}_${s}`, zlib.deflateSync(d, { level: 1 }));
    fs.writeFileSync(`${tmp}/${k}.${c}_${f}_${s}.json`, JSON.stringify({ w, h, x: x0 - p.ox, y: y0 - p.oy }));
  });
  if (slack.worst > 0.6) console.log(`HANDS OFF by ${slack.worst.toFixed(1)}: ${slack.where}`);
} else if (cmd === 'bake') {
  const kinds = what ? what.split(',') : Object.keys(FOLK), t0 = Date.now(), dir = fs.mkdtempSync('/tmp/folk-');
  await Promise.all([0, 1, 2, 3].map((i) => new Promise<void>((ok, no) => spawn(process.execPath, [process.argv[1], 'part', kinds.join(','), String(i), '4', dir], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error(`part ${i}`)) : ok())))));
  fs.mkdirSync(OUT, { recursive: true });
  for (const k of kinds) {
    const cuts: Cut[] = jobs([k]).map(([, c, f, s]) => { const q = `${dir}/${k}.${c}_${f}_${s}`; return { name: `${c}_${f}_${s}`, ...JSON.parse(fs.readFileSync(`${q}.json`, 'utf8')), d: zlib.inflateSync(fs.readFileSync(q)) }; });
    // ITS SHADE on the ground, one for each way it lies (0 to 3; the other four are the same)
    const [A, B] = FOLK[k].shade;
    for (let s = 0; s < 4; s++) {
      const a = (s * Math.PI) / 4, w = 2 * Math.ceil(A) + 4, h = Math.ceil(A) + 4, d = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x + 0.5 - w / 2, v = (y + 0.5 - h / 2) * 2, r = Math.hypot((u * Math.cos(a) + v * Math.sin(a)) / A, (v * Math.cos(a) - u * Math.sin(a)) / B); if (r < 1) d.set([10, 10, 30, r < 0.72 ? 120 : 72], (y * w + x) * 4); }
      cuts.push({ name: `shade_0_${s}`, w, h, x: -w / 2, y: -h / 2, d });
    }
    const inks = new Map<number, number>(), row = new Uint8Array(1024), at: Record<string, number[]> = {};
    const ink = (d: Buffer, i: number): number => { if (!d[i + 3]) return 0; const v = d[i] * 0x1000000 + d[i + 1] * 65536 + d[i + 2] * 256 + d[i + 3]; let m = inks.get(v); if (m === undefined) { m = inks.size + 1; inks.set(v, m); if (m > 255) throw new Error(`${k}: too many colours`); row.set([d[i], d[i + 1], d[i + 2], d[i + 3]], m * 4); } return m; };
    const total = cuts.reduce((v, c) => v + (c.w + 1) * (c.h + 1), 0), tall = [...cuts].sort((p, q) => q.h - p.h || q.w - p.w);
    const lay = (W: number): { spots: [Cut, number, number][]; H: number } => { let x = 0, y = 0, high = 0; const spots: [Cut, number, number][] = []; for (const c of tall) { if (x + c.w > W) (x = 0), (y += high + 1), (high = 0); spots.push([c, x, y]); x += c.w + 1; high = Math.max(high, c.h); } return { spots, H: y + high }; };
    // (as many sheets as it needs, none over 4,096 dots a side)
    const W = Math.min(4096, Math.max(tall[0].w, ...tall.map((c) => c.w), Math.ceil(Math.sqrt(total) * 1.05))), L = lay(W);
    const sheets: { y0: number; y1: number }[] = []; for (const [c, , y] of L.spots) { const s = sheets[sheets.length - 1]; if (!s || y + c.h - s.y0 > 4096) sheets.push({ y0: y, y1: y + c.h }); else s.y1 = Math.max(s.y1, y + c.h); }
    let held = 0, disk = 0;
    sheets.forEach((s, i) => {
      const H = s.y1 - s.y0, img = new Uint8Array(W * H);
      for (const [c, x, y] of L.spots) { if (sheets.findIndex((q) => y >= q.y0 && y + c.h <= q.y1) !== i) continue; for (let v = 0; v < c.h; v++) for (let u = 0; u < c.w; u++) img[(y - s.y0 + v) * W + x + u] = ink(c.d, (v * c.w + u) * 4); at[c.name] = [i, x, y - s.y0, c.w, c.h, c.x, c.y]; }
      const hd = Buffer.alloc(8); hd.writeUInt32LE(W, 0); hd.writeUInt32LE(H, 4); const f = `${OUT}/${k}${i ? i : ''}.bin`;
      fs.writeFileSync(f, Buffer.concat([hd, zlib.deflateSync(img, { level: 9 })])); held += W * H; disk += fs.statSync(f).size;
    });
    fs.writeFileSync(`${OUT}/${k}_inks.png`, encodePng(256, 1, row));
    // (the herders' other two hats: the same pictures, two more lists of colours)
    if (k === 'herder') for (const n of [1, 2]) {
      const q = row.slice(), rgb = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); let hits = 0;
      for (let i = 1; i < 256; i++) STRAW[0].forEach((c, t) => { const a = rgb(c); if (row[i * 4 + 3] === 255 && a.every((v, j) => v === row[i * 4 + j])) { q.set(rgb(STRAW[n][t]), i * 4); hits++; } });
      fs.writeFileSync(`${OUT}/herder${'bc'[n - 1]}_inks.png`, encodePng(256, 1, q)); console.log(`hat ${n + 1}: ${hits} colours changed`);
    }
    fs.writeFileSync(`${OUT}/${k}.json`, JSON.stringify({ sheets: sheets.length, clips: Object.fromEntries(Object.entries(FOLK[k].clips).map(([c, v]) => [c, { n: v.frames, fps: v.fps, loop: !!v.loop }])), at }));
    console.log(`${k}: ${cuts.length} pictures, ${sheets.length} of ${W} wide, ${inks.size} colours, ${(held / 1e6).toFixed(2)} MB held, ${(disk / 1e6).toFixed(2)} MB on disk`);
  }
  fs.rmSync(dir, { recursive: true }); console.log(`${Math.round((Date.now() - t0) / 1000)} s`);
}
