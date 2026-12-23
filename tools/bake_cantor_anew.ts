// THE CANTOR PAINTED AGAIN, BAKED FOR GODOT (src/art/cantor_anew.ts, cantor_anew_moves.ts; shown by godot/scripts/act1/cantor_anew.gd while
// CANTOR_ANEW is on). A figure as baked_figure.gd reads one, but each dot is ONE BYTE, its place in a list of colours (cantor_anew_inks.png: row 0 as
// he is, row 1 with one pipe cracked), and a list's pictures may stand twice in it (a held moment is painted fewer times a second).
//   npx tsx tools/bake_cantor_anew.ts        (four at a time; about two minutes) Then: godot --headless --path godot --import
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { ANEW_CANVAS, CRACKED, anewStage } from '../src/art/cantor_anew';
import { anewAt } from '../src/art/cantor_anew_moves';
import { EIGHT_ORDER } from '../src/art/sides';
import type { WuSide } from '../src/art/warrior_up';
import { crc32 } from './png.mjs';

declare const process: { argv: string[]; execPath: string; execArgv: string[] };
const DIR = 'godot/assets/monsters', NAME = 'cantor_anew', TMP = '.cantor_anew_tmp', SHEET = 2048;
/** Each list: its name, its move, how many pictures at how many a second (as today's figure has them), and how often it is painted, by from when. */
type Pace = readonly (readonly [number, number])[];
export const LISTS: readonly (readonly [string, string, number, number, Pace])[] = [
  ['idle', 'stand', 32, 10, [[0, 10]]], ['walk', 'walk', 24, 16, [[0, 16]]],
  ['attack', 'attack', 67, 30, [[0, 30], [0.45, 15], [0.9, 30], [1.23, 15], [1.45, 30]]], ['die', 'dying', 53, 20, [[0, 20]]], ['reel', 'reel', 22, 30, [[0, 30]]],
  ['shout', 'shout', 67, 30, [[0, 30], [0.6, 15], [0.9, 30], [1.8, 15]]], ['copies', 'copies', 67, 30, [[0, 30], [1.6, 15]]],
  ['rockfall', 'rockfall', 79, 30, [[0, 30], [0.8, 15], [1.9, 30]]],
];
/** The moment a list's picture is painted at. */
export function paintedAt(pace: Pace, t: number): number {
  let on = pace[0];
  for (const p of pace) if (t >= p[0] - 1e-6) on = p;
  return on[0] + Math.floor((t - on[0]) * on[1] + 1e-4) / on[1];
}
const [, , side] = process.argv;
if (side) {
  // ---- one side: every picture of it cut to its box, raw ----
  const out: Buffer[] = [], heads: unknown[] = [];
  let at = 0;
  const st = side as WuSide;
  LISTS.forEach(([, mv, n, fps, pace], li) => {
    const have = new Map<number, number>();
    for (let i = 0; i < n; i++) {
      const t = Math.round(paintedAt(pace, i / fps) * 1e4) / 1e4;
      const was = have.get(t);
      if (was !== undefined) { heads.push({ li, i, same: was }); continue; }
      const p = anewAt(mv, t, anewStage(st), st), d = p.px.d, W = p.px.w, H = p.px.h;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${side} ${mv} ${t}`);
      // (on whole game pixels, two dots each)
      x0 -= (x0 - ANEW_CANVAS.ax) & 1; y0 -= (y0 - ANEW_CANVAS.ay) & 1;
      const w = (x1 - x0 + 2) & ~1, h = (y1 - y0 + 2) & ~1;
      const b = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) b.set(d.subarray(((y0 + y) * W + x0) * 4, ((y0 + y) * W + x0 + w) * 4), y * w * 4);
      have.set(t, heads.length);
      heads.push({ li, i, w, h, at, ax: (ANEW_CANVAS.ax - x0) / 2, ay: (ANEW_CANVAS.ay - y0) / 2, lights: p.lights.map((l) => ({ ...l, x: +((l.x - x0) / 2).toFixed(1), y: +((l.y - y0) / 2).toFixed(1), r: +(l.r / 2).toFixed(1), a: +(l.a ?? 0.5).toFixed(2) })) });
      out.push(b);
      at += b.length;
    }
  });
  writeFileSync(`${TMP}/${side}.raw`, Buffer.concat(out));
  writeFileSync(`${TMP}/${side}.json`, JSON.stringify(heads));
} else {
  mkdirSync(TMP, { recursive: true });
  const todo = [...EIGHT_ORDER];
  const run = async (): Promise<void> => {
    for (let s = todo.shift(); s; s = todo.shift()) await new Promise<void>((ok, no) => execFile('npx', ['tsx', 'tools/bake_cantor_anew.ts', s as string], (e, o) => { if (o) console.log(o.trim()); if (e) no(e); else ok(); }));
  };
  Promise.all([run(), run(), run(), run()]).then(pack);
}

function grey(w: number, h: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(px.buffer, px.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const chunk = (type: string, data: Buffer): Buffer => { const l = Buffer.alloc(4), c = Buffer.alloc(4), td = Buffer.concat([Buffer.from(type, 'ascii'), data]); l.writeUInt32BE(data.length); c.writeUInt32BE(crc32(td)); return Buffer.concat([l, td, c]); };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 0, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
async function pack(): Promise<void> {
  const { encodePng } = await import('./png.mjs');
  type Head = { li: number; i: number; same?: number; w: number; h: number; at: number; ax: number; ay: number; lights: unknown[] };
  const pics: { side: number; h: Head; raw: Buffer }[] = [], at: number[] = [];
  const seen = new Map<string, number>();
  EIGHT_ORDER.forEach((s, si) => {
    const raw = readFileSync(`${TMP}/${s}.raw`), heads = JSON.parse(readFileSync(`${TMP}/${s}.json`, 'utf8')) as Head[], ids: number[] = [];
    heads.forEach((h) => {
      let id: number;
      if (h.same !== undefined) id = ids[h.same];
      else {
        const cut = raw.subarray(h.at, h.at + h.w * h.h * 4), key = `${h.w}:${h.ax}:${h.ay}:${cut.toString('latin1')}`;
        id = seen.get(key) ?? pics.push({ side: si, h, raw: cut }) - 1;
        seen.set(key, id);
      }
      ids.push(id);
      at.push(si, h.li, h.i, id);
    });
  });
  // ---- the list of colours: 0 nothing; the rarest beyond 254 go to their nearest ----
  const many = new Map<number, number>();
  for (const p of pics) for (let k = 0; k < p.raw.length; k += 4) if (p.raw[k + 3]) { const c = p.raw.readUInt32LE(k); many.set(c, (many.get(c) ?? 0) + 1); }
  const isCrack = (c: number): boolean => CRACKED.from.some(([r, g, b]) => (c >>> 0) === (((255 << 24) | (b << 16) | (g << 8) | r) >>> 0));
  const all = [...many.entries()].sort((a, b) => Number(isCrack(b[0])) - Number(isCrack(a[0])) || b[1] - a[1] || a[0] - b[0]).map(([c]) => c);
  const inks = all.slice(0, 254), place = new Map(inks.map((c, i) => [c, i + 1]));
  const part = (c: number, s: number): number => (c >>> s) & 255;
  for (const c of all.slice(254)) {
    let best = 0, d = 1e9;
    inks.forEach((q, i) => { if (isCrack(q) || part(q, 24) !== part(c, 24)) return; const e = [0, 8, 16].reduce((n, s) => n + (part(q, s) - part(c, s)) ** 2, 0); if (e < d) { d = e; best = i + 1; } });
    place.set(c, best);
  }
  const pal = new Uint8Array(256 * 2 * 4);
  inks.forEach((c, i) => [0, 1].forEach((row) => {
    const o = (row * 256 + i + 1) * 4, n = CRACKED.from.findIndex(([r, g, b]) => r === part(c, 0) && g === part(c, 8) && b === part(c, 16));
    pal.set(row && n >= 0 ? [...CRACKED.to[n], 255] : [part(c, 0), part(c, 8), part(c, 16), part(c, 24)], o);
  }));
  writeFileSync(`${DIR}/${NAME}_inks.png`, Buffer.from(encodePng(256, 2, pal)));
  // ---- laid on sheets, a side's together, the tallest first ----
  const frames: number[][] = [];
  const sheets: { rows: { y: number; h: number; x: number }[]; at: number[]; high: number }[] = [];
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].h.h - pics[a].h.h || pics[a].side - pics[b].side || a - b);
  for (const i of order) {
    const { w, h } = pics[i].h;
    for (let k = 0; ; k++) {
      if (k === sheets.length) sheets.push({ rows: [], at: [], high: 0 });
      const sh = sheets[k];
      let row = sh.rows.find((r) => r.h >= h && r.h <= h * 1.25 + 4 && r.x + w <= SHEET);
      if (!row && sh.high + h <= SHEET) { row = { y: sh.high, h, x: 0 }; sh.rows.push(row); sh.high += h; }
      if (!row) continue;
      frames[i] = [k, row.x, row.y, w, h, i];
      sh.at.push(i);
      row.x += w;
      break;
    }
  }
  let mem = 0, disk = 0;
  const names = sheets.map((sh, k) => {
    const W = Math.max(...sh.at.map((i) => frames[i][1] + frames[i][3])), px = new Uint8Array(W * sh.high);
    for (const i of sh.at) { const [, x, y, w, h] = frames[i], r = pics[i].raw; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const q = (v * w + u) * 4; if (r[q + 3]) px[(y + v) * W + x + u] = place.get(r.readUInt32LE(q)) as number; } }
    const b = grey(W, sh.high, px);
    mem += px.length; disk += b.length;
    writeFileSync(`${DIR}/${NAME}-${k}.png`, b);
    return `${NAME}-${k}.png`;
  });
  for (let k = names.length; existsSync(`${DIR}/${NAME}-${k}.png`); k++) unlinkSync(`${DIR}/${NAME}-${k}.png`);
  const info = { [NAME]: { sides: 8, lists: LISTS.map(([name, , , fps]) => ({ name, fps })) } };
  const json = JSON.stringify({ figure: NAME, sheets: names, frames, parts: pics.map(({ h }) => ({ w: h.w / 2, h: h.h / 2, ax: h.ax, ay: h.ay, density: 2, lights: h.lights })), lens: EIGHT_ORDER.map(() => LISTS.map((l) => l[2])), at, info });
  writeFileSync(`${DIR}/${NAME}.json`, json);
  rmSync(TMP, { recursive: true });
  console.log(`${NAME}: ${pics.length} pictures on ${names.length} sheets, ${all.length} colours, ${(mem / 1e6).toFixed(1)} MB in memory, ${(disk / 1e6).toFixed(1)} MB of sheets, ${(json.length / 1e6).toFixed(1)} MB of numbers`);
}
