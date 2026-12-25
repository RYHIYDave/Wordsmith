// THE PRISON'S DEAD BAKED FOR THE GAME, as the other monsters are (godot/scripts/baked_figure.gd): godot/assets/dead/dead_<who>_<look>.json,
// its sheets dead_<who>_<look>-<n>.png, and lists.json, pal.png beside them, from their four true sides.
//   node --import tsx tools/godot_bake_dead.ts [who look]        one of them (or all, one after another; `lists`: only lists.json, pal.png and the niche); prints what each takes in memory
// A SHEET IS A SHEET OF NUMBERS, one byte a dot: which colour of dead_solid.ts PALETTE each dot is (0: nothing); act1/dead2.gd's shader gives the
// colours back. A picture is cropped to what is drawn in it, laid tallest first, and held once however often it comes.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import zlib from 'node:zlib';
import { PALETTE, paint } from '../src/art/dead_solid';
import type { Picture } from '../src/art/dead_solid';
import { hole } from '../src/art/dead_moves';
import { ALL, LOOKS, drawn } from '../src/art/dead_all';
import type { Any } from '../src/art/dead_all';
import { CHAMPION_CLIPS, championFrame } from '../src/art/champion_picked';
import { GOLEM_CLIPS, golemFrame } from '../src/art/golem_picked';
import { encodePng } from './png.mjs';

const CLIPS: typeof ALL = { ...ALL, champion: CHAMPION_CLIPS, golem: GOLEM_CLIPS };
const dir = path.resolve('godot/assets/dead');
fs.mkdirSync(dir, { recursive: true });
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
/** A grey picture, a byte a dot. */
function grey(w: number, h: number, d: Uint8Array): Buffer {
  const chunk = (t: string, b: Buffer): Buffer => {
    const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8);
    let c = 0xffffffff; for (let i = 4; i < 8 + b.length; i++) c = CRC[(c ^ o[i]) & 255] ^ (c >>> 8);
    o.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + b.length); return o;
  };
  const raw = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
  const H = Buffer.alloc(13); H.writeUInt32BE(w, 0); H.writeUInt32BE(h, 4); H[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', H), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
/** (the champion and the golem as he picked them, painted properly: src/art/champion_picked.ts, golem_picked.ts, their moves October's own) */
const picture = (who: Any, n: number, m: string, i: number, v: number): Picture => (who === 'champion' ? championFrame(m, i, v) : who === 'golem' ? golemFrame(m, i, v) : paint(drawn(who, n, m, i, v), v));
const crop = (p: Picture): Picture => {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[y * p.w + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, x: 0, y: 0, d: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) d.set(p.d.subarray((y0 + y) * p.w + x0, (y0 + y) * p.w + x0 + w), y * w);
  return { w, h, x: p.x + x0, y: p.y + y0, d, eyes: p.eyes, hearths: p.hearths };
};
const SHEET = 1024;
/** (a move the game has no use for yet is drawn, not baked) */
const baked = (w: Any): string[] => Object.keys(CLIPS[w]).filter((m) => !CLIPS[w][m].unused);
/** The pictures of one side of him that a bake asks for, by "list,picture" (the four sides are painted side by side, each by a process of its own). */
type Side = Record<string, { w: number; h: number; x: number; y: number; d: string; eyes?: Picture['eyes']; hearths?: Picture['hearths'] }>;
function side(K: { who: Any; n: number }, v: number): Side {
  const out: Side = {};
  for (const m of baked(K.who)) { const c = CLIPS[K.who][m]; for (let i = 0; i < c.frames; i++) if (!(c.hold && i % c.hold(i))) { const p = crop(picture(K.who, K.n, m, i, v)); out[`${m},${i}`] = { ...p, d: Buffer.from(p.d).toString('base64') }; } }
  return out;
}
async function sides(K: { who: Any; n: number }): Promise<Side[]> {
  return Promise.all([0, 1, 2, 3].map((v) => new Promise<Side>((ok, no) => {
    const f = path.join(os.tmpdir(), `bake_${process.pid}_${v}.json`);
    spawn(process.execPath, ['--import', 'tsx', process.argv[1], 'side', K.who, String(K.n), String(v), f], { stdio: 'inherit' }).on('exit', (e) => { if (e) return no(new Error(`side ${v} of ${K.who}: ${e}`)); const s = JSON.parse(fs.readFileSync(f, 'utf8')) as Side; fs.rmSync(f); ok(s); });
  })));
}
async function bake(K: { who: Any; n: number }): Promise<number> {
  const name = `dead_${K.who}_${K.n}`, clips = CLIPS[K.who], names = baked(K.who), t0 = Date.now(), made = await sides(K);
  for (const f of fs.readdirSync(dir)) if (new RegExp(`^${name}-\\d+\\.png(\\.import)?$`).test(f)) fs.rmSync(path.join(dir, f));
  const pics: Picture[] = [], had = new Map<string, number>(), at: number[] = [], lens: number[][] = [];
  const bytes: Record<string, number> = {};
  for (let v = 0; v < 4; v++) {
    lens.push(names.map((m) => (clips[m].sides !== undefined && !((clips[m].sides! >> v) & 1) ? 0 : clips[m].frames)));
    names.forEach((m, l) => {
      for (let i = 0; i < lens[v][l]; i++) {
        const c = clips[m];
        let n: number | undefined;
        if (c.hold && i % c.hold(i)) n = at[at.length - 1];
        else {
          const e = made[v][`${m},${i}`], p: Picture = { ...e, d: new Uint8Array(Buffer.from(e.d, 'base64')) }, k = `${p.w},${p.x},${p.y},${Buffer.from(p.d).toString('latin1')}`;
          n = had.get(k);
          if (n === undefined) { n = pics.length; had.set(k, n); pics.push(p); bytes[m] = (bytes[m] ?? 0) + p.w * p.h; }
        }
        at.push(v, l, i, n);
      }
    });
  }
  // (laid tallest first, row by row)
  const order = pics.map((_, i) => i).sort((a, b) => pics[b].h - pics[a].h || pics[b].w - pics[a].w);
  const frames: number[][] = [], sheets: string[] = [], parts: Record<string, unknown>[] = [], partOf = new Map<string, number>();
  let sheet = new Uint8Array(SHEET * SHEET), x = 0, y = 0, row = 0, mem = 0, disk = 0;
  const close = (): void => {
    const h = y + row; if (!h) return;
    const file = `${name}-${sheets.length}.png`, b = grey(SHEET, h, sheet);
    fs.writeFileSync(path.join(dir, file), b); sheets.push(file); mem += SHEET * h; disk += b.length; sheet = new Uint8Array(SHEET * SHEET); x = y = row = 0;
  };
  // (rows are filled up with whatever still fits at their end)
  const left = [...order];
  while (left.length) {
    let i = left.findIndex((n) => x + pics[n].w <= SHEET && (row === 0 || pics[n].h <= row));
    if (i < 0) { y += row; x = 0; row = 0; i = 0; }
    const n = left[i], p = pics[n];
    if (y + p.h > SHEET) { close(); continue; }
    left.splice(i, 1);
    if (!row) row = p.h;
    for (let j = 0; j < p.h; j++) sheet.set(p.d.subarray(j * p.w, (j + 1) * p.w), (y + j) * SHEET + x);
    // (the points of light in his sockets, over the place's dark: as today's skeleton has them)
    const lights = (p.eyes ?? []).map(([ex, ey, r]) => ({ x: Math.round((ex - p.x) * 2) / 4, y: Math.round((ey - p.y) * 2) / 4, r, color: '#ff4f8a', a: r > 3 ? 0.3 : r > 2 ? 0.67 : 0.42 }));
    // (a fire in him: today's golem's own light, as wide, on the floor before him too)
    for (const [ex, ey, r, a, c] of (p.hearths ?? []) as unknown as [number, number, number, number, string?][]) lights.push({ x: Math.round((ex - p.x) * 2) / 4, y: Math.round((ey - p.y) * 2) / 4, r: r / 2, color: (c as string) ?? '#ff8a4a', a: Math.round(a * 20) / 20 });
    const pk = JSON.stringify([p.x, p.y, lights]);
    if (!partOf.has(pk)) { partOf.set(pk, parts.length); parts.push({ ax: -p.x / 2, ay: -p.y / 2, density: 2, ...(lights.length ? { lights } : {}) }); }
    frames[n] = [sheets.length, x, y, p.w, p.h, partOf.get(pk)!];
    x += p.w;
  }
  close();
  fs.writeFileSync(path.join(dir, `${name}.json`), JSON.stringify({ mark: 'godot', figure: name, frames, parts, lens, at, sheets }));
  console.log(`${name}: ${pics.length} pictures, ${sheets.length} sheets, ${(mem / 1048576).toFixed(2)} MB in memory, ${(disk / 1024).toFixed(0)} KB on disk, ${((Date.now() - t0) / 1000).toFixed(0)} s; dots by move ${Object.entries(bytes).map(([k, b]) => `${k} ${(b / 1048576).toFixed(2)}`).join(', ')}`);
  return mem;
}
const WHO = Object.keys(CLIPS) as Any[], looks = (w: Any): readonly number[] => LOOKS[w];
const [who, n] = process.argv.slice(2);
if (who === 'side') { const [, w, i, v, f] = process.argv.slice(2); fs.writeFileSync(f, JSON.stringify(side({ who: w as Any, n: Number(i) }, Number(v)))); process.exit(0); }
if (who && who !== 'lists') await bake({ who: who as Any, n: Number(n) });
if (!who || who === 'lists' || (who === 'skeleton' && n === '0')) {
  // (the niche in the wall, from its two sides, as it looks: act1/dead2.gd lays it)
  const holes = [0, 2].map((v) => crop(paint(hole(), v, false)));
  holes.forEach((p, i) => fs.writeFileSync(path.join(dir, `niche_${i}.png`), encodePng(p.w, p.h, Buffer.from([...p.d].flatMap((c) => [...PALETTE[c]])))));
  fs.writeFileSync(path.join(dir, 'niche.json'), JSON.stringify(holes.map((p) => [p.x, p.y])));
  fs.writeFileSync(path.join(dir, 'pal.png'), encodePng(PALETTE.length, 1, Buffer.from(PALETTE.flatMap((c) => [...c]))));
  fs.writeFileSync(path.join(dir, 'lists.json'), JSON.stringify(Object.fromEntries(WHO.flatMap((w) => looks(w).map((i) => [`dead_${w}_${i}`, { sides: 4, lists: baked(w).map((k) => ({ name: k, fps: CLIPS[w][k].fps })) }])))));
}
if (!who) for (const w of WHO) for (const i of looks(w)) await bake({ who: w, n: i });
