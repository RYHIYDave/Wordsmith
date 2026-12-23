// THE WARDEN'S ENTRANCE BAKED (src/art/warden2_key.ts KEY_MOVES; played by godot/scripts/boss_cines/warden.gd): each move from the side it is
// seen from, a sheet of its own, as godot/assets/monsters/warden_key_<name>.png, and warden_key.json: for each picture its place on its
// sheet, his floor point in it, and where in it his runes, eyes, the lock and the great key are (picture pixels, from his floor point).
//   npx tsx tools/bake_warden2_entrance.ts [folder]      (paints on four cores, about half a minute; then godot --import)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import os from 'node:os';
import { deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { KEY_MOVES, LOCK } from '../src/art/warden2_key';
import { WD_CANVAS, WD_TURN, sculptWarden } from '../src/art/warden2_sculpt';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
/** Each sheet: which move, turned how far. */
const SHEETS: readonly (readonly [string, string, number])[] = [
  ['work', 'work', 40], ['turn', 'turn', 40], ['lift_front', 'lift', 40], ['lift_frontL', 'liftL', 40],
  ['rise_front', 'rise', WD_TURN.front], ['rise_frontL', 'rise', WD_TURN.frontL],
];
interface Pic { w: number; h: number; ox: number; oy: number; at: Record<string, number[] | number[][]> }

function paint(s: number, f: number): { d: Uint8ClampedArray } & Pic {
  const [, move, yaw] = SHEETS[s];
  const M = KEY_MOVES.find((m) => m.name === move);
  if (!M) throw new Error(move);
  const d = sculptWarden(M.at(f), yaw);
  const P = d.px;
  let [x0, y0, x1, y1] = [P.w, P.h, 0, 0];
  for (let j = 0; j < P.h; j++) for (let i = 0; i < P.w; i++) if (P.d[(j * P.w + i) * 4 + 3]) { x0 = Math.min(x0, i); x1 = Math.max(x1, i + 1); y0 = Math.min(y0, j); y1 = Math.max(y1, j + 1); }
  if (x0 === 0 || y0 === 0 || x1 === P.w || y1 === P.h) throw new Error(`${move} ${f}: cut off by his canvas`);
  const [w, h] = [x1 - x0, y1 - y0];
  const cut = new Uint8ClampedArray(w * h * 4);
  for (let j = 0; j < h; j++) cut.set(P.d.subarray(((y0 + j) * P.w + x0) * 4, ((y0 + j) * P.w + x1) * 4), j * w * 4);
  const p = (v: readonly number[]): number[] => { const q = d.at(v as [number, number, number]); return [Math.round(q[0]) - WD_CANVAS.ax, Math.round(q[1]) - WD_CANVAS.ay]; };
  return { d: cut, w, h, ox: x0 - WD_CANVAS.ax, oy: y0 - WD_CANVAS.ay, at: { rune: p(d.rune), eyes: d.eyes.map((e) => p(e)), lock: p(LOCK), great: p(d.great), head: p(d.joints.head.at([10, 0, 104])), chest: p(d.joints.chest.at([10, 0, 74])) } };
}

const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer): number => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t: string, d: Buffer): Buffer => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
function png(w: number, h: number, d: Uint8ClampedArray): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

if (process.argv[2] === '--paint') {
  for (const j of process.argv.slice(4)) { const [s, f] = j.split(':').map(Number); const p = paint(s, f); fs.writeFileSync(path.join(process.argv[3], `${s}_${f}.bin`), Buffer.from(p.d.buffer)); fs.writeFileSync(path.join(process.argv[3], `${s}_${f}.json`), JSON.stringify({ ...p, d: 0 })); }
} else {
  const dir = process.argv[2] ?? 'godot/assets/monsters';
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wdkey-'));
  const jobs = SHEETS.flatMap(([, m], s) => Array.from({ length: KEY_MOVES.find((x) => x.name === m)?.n ?? 0 }, (_, f) => `${s}:${f}`));
  await Promise.all([0, 1, 2, 3].map((k) => new Promise<void>((ok, no) => spawn('npx', ['tsx', 'tools/bake_warden2_entrance.ts', '--paint', tmp, ...jobs.filter((_, i) => i % 4 === k)], { stdio: 'inherit' }).on('exit', (c) => (c ? no(new Error('painting failed')) : ok())))));
  const got = SHEETS.map(([, m], s) => Array.from({ length: KEY_MOVES.find((x) => x.name === m)?.n ?? 0 }, (_, f) => ({ ...(JSON.parse(fs.readFileSync(path.join(tmp, `${s}_${f}.json`), 'utf8')) as Pic), d: new Uint8ClampedArray(fs.readFileSync(path.join(tmp, `${s}_${f}.bin`))) })));
  fs.rmSync(tmp, { recursive: true });
  const told: Record<string, unknown> = {};
  let mem = 0;
  SHEETS.forEach(([name, m], s) => {
    // (in rows, 1700 across at the most)
    const at: number[][] = [];
    let [x, y, tall, wide] = [0, 0, 0, 0];
    for (const p of got[s]) { if (x + p.w > 1700) { x = 0; y += tall; tall = 0; } at.push([x, y]); x += p.w; tall = Math.max(tall, p.h); wide = Math.max(wide, x); }
    const H = y + tall;
    const all = new Uint8ClampedArray(wide * H * 4);
    got[s].forEach((p, i) => { for (let j = 0; j < p.h; j++) all.set(p.d.subarray(j * p.w * 4, (j + 1) * p.w * 4), ((at[i][1] + j) * wide + at[i][0]) * 4); });
    fs.writeFileSync(path.join(dir, `warden_key_${name}.png`), png(wide, H, all));
    mem += (wide * H * 4) / 1048576;
    told[name] = { fps: KEY_MOVES.find((q) => q.name === m)?.fps, pics: got[s].map((p, i) => ({ r: [at[i][0], at[i][1], p.w, p.h], o: [p.ox, p.oy], ...p.at })) };
    console.log(`${name}: ${got[s].length} pictures, ${wide} x ${H}, ${((wide * H * 4) / 1048576).toFixed(1)} MB in memory`);
  });
  fs.writeFileSync(path.join(dir, 'warden_key.json'), JSON.stringify(told));
  console.log(`all of it ${mem.toFixed(1)} MB; one side of his rising is held at a time`);
}
