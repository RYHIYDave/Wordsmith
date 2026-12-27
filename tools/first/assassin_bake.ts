// THE ASSASSIN DRAWN ANEW, BAKED: laid out as every new hero's (godot/scripts/baked_hero.gd and heroes/six_art.gd read it): one byte a dot, his eight true sides, the lists by their names.
//   godot/assets/first/assassin/assassin_anew.json      sheets, frames, parts, inks, names, keys, lists {at, n, fps, secs, hit, loop, stride, tip, tip2, root, root2}
//   ..._anew-<n>.png                                    the sheets
//   npx tsx tools/first/assassin_bake.ts paint <side 0-7,...> <dir>     (a side at a time; as many at once as there are hands)
//   npx tsx tools/first/assassin_bake.ts join <dir>                     laid together, read back, held to what was painted
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { crc32, deflateSync, inflateSync } from 'node:zlib';
import { sideCam } from '../../src/art/first/assassin';
import { AF_CANVAS } from '../../src/art/first/assassin_bones';
import type { AfSide } from '../../src/art/first/assassin_bones';
import { LISTS, frame } from '../../src/art/first/assassin_frames';

const DIR = 'godot/assets/first/assassin/', G = 'assassin_anew', PACE = 4.6;
/** The bake's own order of the eight sides (art/sides.ts EIGHT_ORDER), every hero's. */
const SIDES: AfSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const NAMES = Object.keys(LISTS);
interface Pic { w: number; h: number; ax: number; ay: number; at: number }
type Pts = Record<'tip' | 'tip2' | 'root' | 'root2', number[][]>;
interface Painted extends Pts { list: string; pics: Pic[] }
const r1 = (v: number): number => Math.round(v * 10) / 10, [what, a, b] = process.argv.slice(2);
if (what === 'paint') for (const v of a.split(',').map(Number)) {
  const side = SIDES[v], t0 = Date.now(), raw: Uint32Array[] = [], cam = sideCam(side), { w: W, h: H, ax: AX, ay: AY } = AF_CANVAS;
  let at = 0, cutOff = 0;
  const all = NAMES.map((name): Painted => {
    const o: Painted = { list: name, pics: [], tip: [], tip2: [], root: [], root2: [] };
    for (let i = 0; i < LISTS[name].frames; i++) {
      const { px, ends } = frame(name, i, side), u = new Uint32Array(px.d.buffer, px.d.byteOffset, W * H);
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px.d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) cutOff++;
      const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y + y0) * W + x + x0; d[y * w + x] = px.d[k * 4 + 3] ? u[k] : 0; }
      o.pics.push({ w, h, ax: AX - x0, ay: AY - y0, at }); raw.push(d); at += d.length;
      for (const k of ['tip', 'tip2', 'root', 'root2'] as const) { const [x, y] = cam.at(ends[k]); o[k].push([r1((x - AX) / 2), r1((y - AY) / 2)]); }
    }
    return o;
  });
  mkdirSync(b, { recursive: true });
  const d = new Uint32Array(at);
  let k = 0;
  for (const u of raw) { d.set(u, k); k += u.length; }
  writeFileSync(`${b}/${v}.json`, JSON.stringify(all)); writeFileSync(`${b}/${v}.raw`, new Uint8Array(d.buffer));
  console.log(`${side}: ${raw.length} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s${cutOff ? `; ${cutOff} CUT OFF AT THE CANVAS'S EDGE` : ''}`);
} else if (what === 'join') {
  type Own = Pic & { d: Uint32Array; own: string };
  const png = (w: number, h: number, d: Uint8Array): Buffer => {
    const raw = Buffer.alloc((w + 1) * h);
    for (let y = 0; y < h; y++) raw.set(d.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
    const part = (t: string, data: Buffer): Buffer => { const o = Buffer.alloc(data.length + 12); o.writeUInt32BE(data.length, 0); o.write(t, 4, 'latin1'); data.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + data.length)), 8 + data.length); return o; };
    const hd = Buffer.alloc(13);
    hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', hd), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
  };
  const back = (f: string): { w: number; d: Uint8Array } => {
    const p = readFileSync(f), w = p.readUInt32BE(16), h = p.readUInt32BE(20), data: Buffer[] = [];
    for (let i = 8; i < p.length; ) { const n = p.readUInt32BE(i); if (p.toString('latin1', i + 4, i + 8) === 'IDAT') data.push(p.subarray(i + 8, i + 8 + n)); i += n + 12; }
    const r = inflateSync(Buffer.concat(data)), o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) o.set(r.subarray(y * (w + 1) + 1, (y + 1) * (w + 1)), y * w);
    return { w, d: o };
  };
  const sides = SIDES.map((_, v) => {
    const f = readFileSync(`${a}/${v}.raw`), u = new Uint32Array(f.buffer.slice(f.byteOffset, f.byteOffset + f.length));
    return (JSON.parse(readFileSync(`${a}/${v}.json`, 'utf8')) as Painted[]).map((p) => ({ ...p, pics: p.pics.map((q): Own => { const d = u.subarray(q.at, q.at + q.w * q.h); return { ...q, d, own: `${q.w}x${q.h}:${q.ax},${q.ay}:${Buffer.from(d.buffer, d.byteOffset, d.byteLength).toString('latin1')}` }; }) }));
  });
  const count = new Map<number, number>();
  for (const s of sides) for (const p of s) for (const q of p.pics) for (const c of q.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
  const keep = [...count].sort((p, q) => q[1] - p[1]).map((p) => p[0]), no = new Map(keep.map((c, i) => [c, i + 1]));
  if (keep.length > 255) throw new Error(`${keep.length} colours: more than there is room for`);
  const hex = (c: number): string => { const v = [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24]; return '#' + (v[3] < 255 ? v : v.slice(0, 3)).map((x) => x.toString(16).padStart(2, '0')).join(''); };
  mkdirSync(DIR, { recursive: true });
  for (const f of readdirSync(DIR)) if (f.startsWith(G) && !f.endsWith('.import')) rmSync(DIR + f);
  const parts: object[] = [], partAt = new Map<string, number>(), partOf = (q: Pic): number => {
    const ax = q.ax / 2, ay = q.ay / 2, p = { w: q.w / 2, h: q.h / 2, ax, ay, density: 2, aura: { x: ax, y: ay - 18, r: 28, color: '#28dcf0', a: 0.2 } }, k = JSON.stringify(p);
    if (!partAt.has(k)) partAt.set(k, parts.push(p) - 1);
    return partAt.get(k) as number;
  };
  // (each picture once, the tall ones first, in rows)
  const seen = new Map<string, number>(), list: Own[] = [], at: number[] = [], lens = SIDES.map(() => NAMES.map((n) => LISTS[n].frames));
  sides.forEach((s, v) => s.forEach((p, l) => p.pics.forEach((q, i) => { let n = seen.get(q.own); if (n === undefined) seen.set(q.own, (n = list.push(q) - 1)); at.push(v, l, i, n); })));
  const wide = 2048, tall = 2048, order = list.map((_, i) => i).sort((p, q) => list[q].h - list[p].h || list[q].w - list[p].w || p - q), frames: number[][] = [], sheets: string[] = [];
  let d = new Uint8Array(wide * tall), x = 0, y = 0, row = 0, disk = 0, held = 0;
  const close = (): void => { const f = `${G}-${sheets.length}.png`, o = png(wide, y + row, d.subarray(0, wide * (y + row))); writeFileSync(DIR + f, o); disk += o.length; held += wide * (y + row); sheets.push(f); d = new Uint8Array(wide * tall); x = y = row = 0; };
  for (const i of order) {
    const q = list[i];
    if (x + q.w > wide) { x = 0; y += row; row = 0; }
    if (y + q.h > tall) close();
    for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) { const c = q.d[j * q.w + k]; if (c) d[(y + j) * wide + x + k] = no.get(c) as number; }
    frames[i] = [sheets.length, x, y, q.w, q.h, partOf(q)];
    x += q.w; row = Math.max(row, q.h);
  }
  close();
  const lists: Record<string, object> = {}, sec = (n: number, f: number): number => Math.round((n / f) * 1e4) / 1e4;
  NAMES.forEach((n, l) => {
    const m = LISTS[n];
    lists[n] = { at: l, n: m.frames, fps: m.fps, secs: sec(m.frames, m.fps), hit: m.hit === undefined ? null : sec(m.hit, m.fps), loop: m.loop ? 0 : null, ...(n === 'run' ? { stride: Math.round((PACE * m.frames) / m.fps * 1000) / 1000 } : {}), tip: sides.map((s) => s[l].tip), tip2: sides.map((s) => s[l].tip2), root: sides.map((s) => s[l].root), root2: sides.map((s) => s[l].root2) };
  });
  const doc = { mark: 'first', group: G, sheets, frames, parts, inks: ['#00000000', ...keep.map(hex)], names: Object.fromEntries(NAMES.map((n, i) => [n, i])), keys: [{ cls: 'assassin', vet: false, place: 'dungeon', lens, at }], packs: [], lists };
  writeFileSync(`${DIR}${G}.json`, JSON.stringify(doc));
  // --- read back as the game reads it, dot by dot
  const D = JSON.parse(readFileSync(`${DIR}${G}.json`, 'utf8')) as typeof doc, S = D.sheets.map((f) => back(DIR + f)), A = D.keys[0].at;
  let wrong = 0;
  for (let i = 0; i < A.length; i += 4) {
    const q = sides[A[i]][A[i + 1]].pics[A[i + 2]], [f, X, Y, w, h, p] = D.frames[A[i + 3]], P = D.parts[p] as { ax: number; ay: number };
    if (w !== q.w || h !== q.h || P.ax * 2 !== q.ax || P.ay * 2 !== q.ay) { wrong++; continue; }
    for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) { const c = q.d[j * w + k]; if (S[f].d[(Y + j) * S[f].w + X + k] !== (c ? no.get(c) : 0)) wrong++; }
  }
  if (wrong) throw new Error(`${wrong} dots or places are not as painted`);
  console.log(`THE ASSASSIN BAKED: ${A.length / 4} places, ${list.length} pictures on ${sheets.length} sheets, ${(held / 1048576).toFixed(1)} MB held, ${(disk / 1048576).toFixed(2)} MB on disk, ${keep.length} colours; read back, every dot as painted`);
}
