// THE DRUMMER baked for Godot (src/art/drummer_moves.ts; read by godot/scripts/snow/drummer.gd): godot/assets/drummer/
//   <move>.bin, <move>.json   its pictures at one byte a dot, cut in strips; inks.png the list of colours
//   npx tsx tools/godot_drummer.ts paint <cache> <move> <yaw> ...   paints them into the cache (minutes: several at a time side by side)
//   npx tsx tools/godot_drummer.ts pack <cache> [half]               packs what the cache holds
//   npx tsx tools/godot_drummer.ts pack <cache> only <move> ...      packs those alone, by the colours already in inks.png (new ones added)
// A picture he wears in more looks than one is held once: what is the same in all of them, and for each look what is its own.
import fs from 'node:fs';
import zlib from 'node:zlib';
import { beast, boxOf, slabs, wreck } from '../src/art/drummer_beast';
import { POSE } from '../src/art/drummer_beast';
import { CHANGES, MOVES, posed } from '../src/art/drummer_moves';
import { encodePng } from './png.mjs';

const OUT = 'godot/assets/drummer', K = 2.05 * 0.8;
const [, , job, CACHE, ...rest] = process.argv;
/** The moves he turns with to whoever he means are painted from eight sides. Those that mean the whole field are done with his face to the
 *  camera (left, down left, down right, right): so his drum, and his rearing, are never lost behind him. The lift and the sweep, which
 *  reaches far to either side of where he looks, from the four corners. */
const FACED = ['beat', 'stamp', 'shake', 'smash', 'pound', 'fall', 'frozen'];
const YAWS = (m: string): number[] => (m === 'wake' ? [-45] : FACED.includes(m) ? [-45, 270, 45, 90] : ['lift', 'sweep'].includes(m) ? [-45, 45, 135, 225] : [-45, 0, 45, 90, 135, 180, 225, 270]);
const looksOf = (m: string): readonly (1 | 2 | 3)[] => (m === 'frozen' ? [1] : MOVES[m].looks);
const picksOf = (m: string): readonly number[] => (m === 'frozen' ? [0] : MOVES[m].picks);
const CAN = { w: 1120, h: 860, ax: 560, ay: 500 };

if (job === "list") { const near = [-45, 270, 45, 0, 90, 135, 225, 180]; console.log(["frozen", ...Object.keys(MOVES)].flatMap((m) => YAWS(m).map((y) => [near.indexOf(y), `${m} ${y}`] as const)).sort((a, b) => a[0] - b[0]).map((v) => v[1]).join("\n")); }
if (job === 'paint') {
  fs.mkdirSync(CACHE, { recursive: true });
  for (let a = 0; a + 1 < rest.length; a += 2) {
    const [m, yaw] = [rest[a], Number(rest[a + 1])], t0 = Date.now(), out: unknown[] = [], blobs: Buffer[] = [];
    if (fs.existsSync(`${CACHE}/${m}_${yaw}.json`)) continue;
    let at = 0;
    for (const f of picksOf(m)) {
     // (the whole of him once, in the second look or the one he has; for another look only the box where it differs is painted again)
     const looks = [...looksOf(m)].sort((p, q) => (p === 2 ? -1 : q === 2 ? 1 : p - q));
     let whole: { d: Uint8ClampedArray; w: number; h: number } | null = null;
     for (const l of looks) {
      const at2 = (k: 1 | 2 | 3) => (m === 'frozen' ? { ...POSE.frozen, ice: 1 } : posed(m, f, k));
      let b = null as unknown as ReturnType<typeof beast>, px: { d: Uint8ClampedArray; w: number; h: number };
      if (!whole) { b = beast(yaw, K, at2(l), CAN); px = whole = b.d.px as unknown as typeof px; }
      else {
        const what = l === 1 ? 'back' : 'drum', A = boxOf(yaw, K, at2(l), what), Z = boxOf(yaw, K, at2(2), what), E = 4;
        const X0 = Math.min(A[0], Z[0]) - E, Y0 = Math.min(A[1], Z[1]) - E, X1 = Math.max(A[2], Z[2]) + E, Y1 = Math.max(A[3], Z[3]) + E, w = X1 - X0, h = Y1 - Y0;
        b = beast(yaw, K, at2(l), { w, h, ax: -X0, ay: -Y0 });
        px = { d: new Uint8ClampedArray(whole.d), w: whole.w, h: whole.h };
        for (let y = E; y < h - E; y++) for (let x = E; x < w - E; x++) { const o = ((y + Y0 + CAN.ay) * px.w + x + X0 + CAN.ax) * 4, q = (y * w + x) * 4; for (let i = 0; i < 4; i++) px.d[o + i] = b.d.px.d[q + i]; }
      }
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, d = Buffer.alloc(w * h * 4);
      for (let y = 0; y < h; y++) Buffer.from(px.d.buffer, px.d.byteOffset + ((y + y0) * px.w + x0) * 4, w * 4).copy(d, y * w * 4);
      const z = zlib.deflateSync(d, { level: 3 });
      if (x0 === 0 || y0 === 0 || x1 === px.w - 1) console.log('CUT OFF', m, yaw, f);
      // (where things are, his own lengths: the club, the middle of what the trunk holds, the drum's skin, the trunk's root)
      const r = (v: readonly number[]): number[] => v.map((q) => Math.round(q * 10) / 10), mid = b.hold;
      out.push({ f, l, w, h, x: x0 - CAN.ax, y: y0 - CAN.ay, at, n: z.length, club: r(b.club), hold: r(mid), drum: r(b.drum), root: r(b.root) });
      blobs.push(z); at += z.length;
     }
    }
    fs.writeFileSync(`${CACHE}/${m}_${yaw}.dat`, Buffer.concat(blobs));
    fs.writeFileSync(`${CACHE}/${m}_${yaw}.json`, JSON.stringify(out));
    console.log(m, yaw, out.length, 'pictures', Math.round((Date.now() - t0) / 100) / 10, 's');
  }
}
/** The colours packed before, by their numbers. */
function INKS(inks: Map<number, number>, row: Uint8Array): void {
  const b = fs.readFileSync(`${OUT}/inks.png`), part: Record<string, Buffer> = {};
  for (let o = 8; o < b.length;) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8); part[t] = Buffer.concat([part[t] ?? Buffer.alloc(0), b.subarray(o + 8, o + 8 + n)]); o += n + 12; }
  const raw = zlib.inflateSync(part.IDAT);
  if (part.IHDR[9] !== 3 || part.IHDR[8] !== 8 || raw[0] !== 0) throw new Error('inks.png is not a picture of 256 colours');
  for (let i = 0; i < 256; i++) { const q = raw[i + 1]; row.set([...part.PLTE.subarray(q * 3, q * 3 + 3), part.tRNS && q < part.tRNS.length ? part.tRNS[q] : 255], i * 4); }
  for (let i = 1; i < 256; i++) if (row[i * 4 + 3]) inks.set(((row[i * 4] << 16) | (row[i * 4 + 1] << 8) | row[i * 4 + 2]) * 256 + row[i * 4 + 3], i);
}
if (job === 'pack') {
  fs.mkdirSync(OUT, { recursive: true });
  interface P { f: number; l: number; w: number; h: number; x: number; y: number; at: number; n: number; club: number[]; hold: number[]; drum: number[]; root: number[]; d: Uint8Array }
  const inks = new Map<number, number>(), row = new Uint8Array(256 * 4);
  const ink = (d: Uint8Array): Uint8Array => { const o = new Uint8Array(d.length / 4); for (let i = 0; i < o.length; i++) { if (!d[i * 4 + 3]) continue; const k = ((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) * 256 + d[i * 4 + 3]; let v = inks.get(k); if (v === undefined) { v = inks.size + 1; if (v > 255) throw new Error('more than 255 colours'); inks.set(k, v); row.set(d.subarray(i * 4, i * 4 + 4), v * 4); } o[i] = v; } return o; };
  const GS = ['same', 'back1', 'back2', 'drum1', 'drum3'];
  let total = 0, disk = 0;
  const held: Record<number, number> = {}, per1: Record<string, number> = {};
  const ONLY = rest[0] === 'only' ? rest.slice(1) : null;
  if (ONLY) INKS(inks, row);
  for (const m of ONLY ?? ['frozen', ...Object.keys(MOVES)]) {
    const W = 2048, STRIP = 24, strips: { d: Uint8Array; w: number; h: number; sx: number; sy: number; key: number; g: string }[] = [], lists: Record<string, unknown> = {}, where: Record<string, unknown> = {};
    let count = 0;
    for (const yaw of YAWS(m)) {
      if (!fs.existsSync(`${CACHE}/${m}_${yaw}.json`)) continue;
      const dat = fs.readFileSync(`${CACHE}/${m}_${yaw}.dat`), all: P[] = JSON.parse(fs.readFileSync(`${CACHE}/${m}_${yaw}.json`, 'utf8'));
      const per: Record<string, unknown>[] = [];
      for (const f of picksOf(m)) {
        const ps = all.filter((p) => p.f === f);
        for (const p of ps) p.d = ink(zlib.inflateSync(dat.subarray(p.at, p.at + p.n)));
        const x0 = Math.min(...ps.map((p) => p.x)), y0 = Math.min(...ps.map((p) => p.y)), x1 = Math.max(...ps.map((p) => p.x + p.w)), y1 = Math.max(...ps.map((p) => p.y + p.h)), w = x1 - x0, h = y1 - y0;
        const on = ps.map((p) => { const o = new Uint8Array(w * h); for (let y = 0; y < p.h; y++) o.set(p.d.subarray(y * p.w, (y + 1) * p.w), (y + p.y - y0) * w + p.x - x0); return o; });
        // (what differs between the first look and the second is his back; between the second and the third the drum)
        const by = (l: number): Uint8Array | undefined => on[ps.findIndex((p) => p.l === l)], one = by(1), two = by(2), three = by(3), same = new Uint8Array(on[0]), layer: Record<string, Uint8Array> = {};
        const part = (n: string, from: Uint8Array | undefined, other: Uint8Array | undefined, skip?: Uint8Array, skip2?: Uint8Array): void => { if (!from || !other) return; const o = layer[n] = new Uint8Array(w * h); for (let i = 0; i < o.length; i++) if (from[i] !== other[i] && !(skip && skip2 && skip[i] !== skip2[i])) { o[i] = from[i]; same[i] = 0; } };
        part('back1', one, two); part('back2', two, one); part('drum1', two, three, one, two); part('drum3', three, two);
        // (where the drum's change falls on his back's own ground, the drum's layer lies over it)
        const cut = (d: Uint8Array, g: string): number[][] => {
          const list: number[][] = [];
          for (let X = 0; X < w; X += STRIP) {
            // (each strip cut again where it is empty for a while)
            const wide = Math.min(STRIP, w - X), full: boolean[] = [];
            for (let y = 0; y < h; y++) { let any = false; for (let x = X; x < X + wide && !any; x++) any = d[y * w + x] !== 0; full.push(any); }
            for (let y = 0; y < h;) {
              if (!full[y]) { y++; continue; }
              let e = y, gap = 0, last = y;
              while (e < h && gap < 6) { if (full[e]) { last = e; gap = 0; } else gap++; e++; }
              let a = 1e9, b = -1;
              for (let v = y; v <= last; v++) for (let x = X; x < X + wide; x++) if (d[v * w + x]) { a = Math.min(a, x); b = Math.max(b, x); }
              const sw = b - a + 1, sh = last - y + 1, sd = new Uint8Array(sw * sh);
              for (let v = 0; v < sh; v++) sd.set(d.subarray((v + y) * w + a, (v + y) * w + a + sw), v * sw);
              list.push([strips.length, x0 + a, y0 + y]);
              strips.push({ d: sd, w: sw, h: sh, sx: 0, sy: 0, key: yaw * 1000 + Math.floor((x0 + X + 600) / STRIP), g });
              y = last + 1;
            }
          }
          return list;
        };
        const p = ps[0];
        per.push({ all: cut(same, 'same'), own: Object.fromEntries(Object.entries(layer).map(([n, d]) => [n, cut(d, n)])), club: p.club, hold: p.hold, drum: p.drum, root: p.root });
        count++;
      }
      lists[yaw] = per;
    }
    if (!strips.length) continue;
    // (shelves, the tallest first; more sheets than one where it must)
    // (his back and his drum in each look on sheets of their own: only those of the look he has are held)
    const sheets: number[] = [], groups: string[] = [], on: number[] = [];
    for (const g of GS) {
      const order = strips.map((_, i) => i).filter((i) => strips[i].g === g).sort((a, b) => strips[b].h - strips[a].h);
      if (!order.length) continue;
      const area = order.reduce((a, i) => a + (strips[i].w + 1) * (strips[i].h + 1), 0), wide = Math.min(W, Math.max(256, Math.ceil(Math.sqrt(area) / 128) * 128));
      let x = 0, y = 0, tall = 0;
      for (const i of order) {
        const s = strips[i];
        // (x runs down the sheet and y across it: the strips lie on their sides, so that a strip's column is a row of the sheet)
        if (x + s.w > wide) { x = 0; y += tall + 1; tall = 0; }
        if (y + s.h > 4096) { sheets.push(y, wide); groups.push(g); x = 0; y = 0; tall = 0; }
        s.sx = y; s.sy = x; on[i] = groups.length; x += s.w + 1; tall = Math.max(tall, s.h);
      }
      sheets.push(y + tall, wide); groups.push(g);
    }
    // (on disk the strips lie one after another, each down its columns, the same place of one picture after another: that packs best)
    const ord = strips.map((_, i) => i).sort((a, b) => GS.indexOf(strips[a].g) - GS.indexOf(strips[b].g) || strips[a].key - strips[b].key || a - b), size = ord.reduce((a, i) => a + strips[i].d.length, 0), all = new Uint8Array(size), dir: number[] = [];
    let o = 0;
    for (const i of ord) { const s = strips[i]; for (let u = 0; u < s.w; u++) for (let v = 0; v < s.h; v++) all[o++] = s.d[v * s.w + u]; dir.push(on[i], s.sx, s.sy, s.w, s.h); }
    const z = zlib.brotliCompressSync(all, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_LGWIN]: 24, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: size } });
    const dz = zlib.brotliCompressSync(Buffer.from(new Uint16Array(dir).buffer)), hd = Buffer.alloc(16 + sheets.length * 4);
    [size, dir.length, dz.length, groups.length, ...sheets].forEach((v, i) => hd.writeUInt32LE(v, i * 4));
    fs.writeFileSync(`${OUT}/${m}.bin`, Buffer.concat([hd, dz, z])); const mb = (is: (g: string) => boolean): number => groups.reduce((a, g, i) => a + (is(g) ? sheets[i * 2] * sheets[i * 2 + 1] : 0), 0); total += mb(() => true); for (const l of looksOf(m)) held[l] = (held[l] ?? 0) + mb((g) => g === 'same' || g === (l === 1 ? 'back1' : 'back2') || g === (l === 3 ? 'drum3' : 'drum1')); per1[m] = mb((g) => g === 'same' || g === 'back1' || g === 'drum1'); disk += z.length + dz.length;
    // (a strip: [sheet, sheet x, y, width, height, place x, y] one after another)
    const flat = (l: number[][]): number[] => l.flatMap(([i, X, Y]) => [on[i], strips[i].sx, strips[i].sy, strips[i].w, strips[i].h, X, Y]);
    for (const k of Object.keys(lists)) lists[k] = (lists[k] as { all: number[][]; own: Record<string, number[][]> }[]).map((p) => ({ ...p, all: flat(p.all), own: Object.fromEntries(Object.entries(p.own).map(([l, v]) => [l, flat(v)])) }));
    const mv = MOVES[m], json = JSON.stringify({ frames: mv?.frames ?? 1, loop: mv?.loop ?? false, hit: mv?.hit ?? -1, looks: looksOf(m), change: CHANGES[m] ?? null, picks: picksOf(m), groups, carry: mv?.carry ? Array.from({ length: mv.frames + 1 }, (_, f) => Math.round(mv.carry!(f) * 10) / 10) : null, sides: lists, ...where });
    const jz = zlib.brotliCompressSync(json), jh = Buffer.alloc(4); jh.writeUInt32LE(Buffer.byteLength(json), 0); fs.writeFileSync(`${OUT}/${m}.list`, Buffer.concat([jh, jz])); disk += jz.length;
    console.log(`${m}: ${count} pictures, ${(per1[m] / 1048576).toFixed(1)} MB held in one look, ${(z.length / 1048576).toFixed(2)} MB on disk`);
  }
  // THE FIELD'S OWN: slabs of ice, what is left of the drum and the tower (their own colours, a picture each)
  fs.writeFileSync(`${OUT}/inks.png`, encodePng(256, 1, row));
  console.log(`DRUMMER PACKED: held at once ${Object.entries(held).map(([l, v]) => `${(v / 1048576).toFixed(1)} MB in look ${l}`).join(', ')}; ${(disk / 1048576).toFixed(1)} MB on disk, ${inks.size} colours`);
}
void slabs; void wreck;
