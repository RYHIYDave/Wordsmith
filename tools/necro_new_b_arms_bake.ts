// THE THREE SCYTHES THE NEW NECROMANCER FINDS (src/art/necro_new_arms.ts) BAKED: ONLY WHAT EACH CHANGES IN HER PICTURES. Her own sheets (tools/necro_new_b_bake.ts) hold her with her own blade;
// she is painted again whole with the other, laid beside her picture there, and what is not the same is kept, in small boxes, with where they go. The game lays a sheet together as it is first
// wanted: her own sheet's dots, the boxes over them (godot/scripts/heroes/necro_new_arms.gd). Haft and iron in other colours cost nothing: they are the same dots under another list of colours.
//   node --import tsx tools/necro_new_b_arms_bake.ts paint <arm> <side 0-7> <dir> [pack,pack]     arm: field, bone, grave
//   node --import tsx tools/necro_new_b_arms_bake.ts join <arm> <dir> [out dir]
//   node --import tsx tools/necro_new_b_arms_bake.ts check <arm> <dir> [out dir]     laid together again out of the files as the game does it, and held against what was painted, dot by dot;
//                                                                                   <dir>/<arm>.md5: each sheet's sum, for the game's own to be held against (check_necro_new.gd --part=sums)
// It writes necromancer_anew-<spine|moon|thorn>.json and .bin beside her sheets (not for her card: there she has her own). THE .bin, three streams, each packed by itself (zstd):
//   0  her tips (two numbers a picture, tenths of a game pixel, by list, side, picture), then for each of her own packs, in their order: frames, sheet w, h, uses, then a frame's x, y, w, h, ax, ay,
//      where in her own sheet: x, y, w, h, where that goes: dx, dy, uses (two bytes each)
//   1  for each pack its uses of boxes, frame by frame: all their w, then all their h, dx, dy (a byte each), then `back` (two bytes each): 0 a new box, the next of its width; else the box of the use
//      so many before this one
//   2  for each pack the boxes' dots, the narrowest first, those of one width one under another as they come
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { constants, gunzipSync, gzipSync, inflateSync, zstdCompressSync, zstdDecompressSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { NB_ROOM, lookOf, paintB, scytheOf } from '../src/art/necro_new_b';
import type { Pose } from '../src/art/necro_new_b';
import { QUEEN, armed, scytheAt } from '../src/art/necro_new_moves';
import type { MoveList } from '../src/art/necro_new_moves';
import type { Arm } from '../src/art/necro_new_arms';
import { stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const DIR = 'godot/assets/necro_new/', G = 'necromancer_anew', SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const SEEN: Record<WuSide, number> = { front: -45, side: -90, back: -135, away: 180, toward: 0, frontL: 45, sideL: 90, backL: 135 };
const FILE: Record<string, string> = { field: 'spine', bone: 'moon', grave: 'thorn' };
const SWEEP = { before: 1.5, step: 0.25, rows: 19 };
type Rect = [number, number, number, number];
interface Base { parts: { w: number; h: number; ax: number; ay: number }[]; packs: { name: string; sheet: string; frames: number[][]; at: number[] }[]; lists: Record<string, { n: number }>; inks: string[] }
interface Pic { p: number; f: number; x: number; y: number; w: number; h: number; d: string }
interface Painted { colours: number[]; pics: Pic[]; tips: Record<string, ([number, number] | null)[]>; sweep: Record<string, number[][]> }

/** One of her own sheets, a byte a dot (as tools/necro_new_b_bake.ts writes them: no filter, or the row above taken off). */
function dotsOf(file: string): { w: number; h: number; d: Uint8Array } {
  const b = readFileSync(DIR + file), w = b.readUInt32BE(16), h = b.readUInt32BE(20), parts: Buffer[] = [];
  for (let i = 8; i < b.length; ) { const n = b.readUInt32BE(i), t = b.toString('latin1', i + 4, i + 8); if (t === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + n)); i += n + 12; }
  const raw = inflateSync(Buffer.concat(parts)), d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) { const f = raw[y * (w + 1)]; if (f !== 0 && f !== 2) throw new Error(`${file}: filter ${f}`); for (let x = 0; x < w; x++) d[y * w + x] = (raw[y * (w + 1) + 1 + x] + (f === 2 && y ? d[(y - 1) * w + x] : 0)) & 255; }
  return { w, h, d };
}
const base = JSON.parse(readFileSync(`${DIR}${G}.json`, 'utf8')) as Base, NAMES = Object.keys(base.lists);
const list = (n: string): MoveList => (QUEEN as Record<string, MoveList>)[n], shownOf = (n: string, i: number): number => { const s = list(n).shown; return s ? s(i) : i; };
const one = (v: number): number => Math.round(v * 10) / 10;
const [mode, arm, a2, a3, a4] = process.argv.slice(2) as [string, Exclude<Arm, ''>, string, string, string];

if (mode === 'paint') {
  const s = Number(a2), side = SIDES[s], look = lookOf(SEEN[side]), only = a4 ? a4.split(',') : null, colours: number[] = [], at = new Map<number, number>(), pics: Pic[] = [], tips: Painted['tips'] = {}, sweep: Painted['sweep'] = {}, t0 = Date.now();
  const { spin, camera } = WU_SPIN[side], st = turnedStage(stage(camera, NB_ROOM.ax, NB_ROOM.ay, NB_ROOM), spin), pt = (p: readonly [number, number, number]): [number, number] => { const [x, y] = st.at(p); return [one((x - NB_ROOM.ax) / 2), one((y - NB_ROOM.ay) / 2)]; };
  base.packs.forEach((pk, p) => {
    const [pn, ps] = pk.name.split(':');
    // (on her card she always has her own)
    if (Number(ps) !== s || pn === 'card' || (only && !only.includes(pn))) return;
    const seen = new Set<number>();
    for (let q = 0; q < pk.at.length; q += 5) {
      const n = NAMES[pk.at[q + 2]], i = pk.at[q + 3], f = pk.at[q + 4];
      if (seen.has(f)) continue;
      seen.add(f);
      const l = list(n), pose: Pose = armed(l, shownOf(n, i), look, arm);
      if (pose.gone) continue;
      const { px } = paintB(side, { canvas: NB_ROOM, pose, still: l.still !== undefined ? armed(l, l.still, look, arm) : undefined }), b = px.bounds(1)!, d = px.d;
      if (b.x <= 1 || b.y <= 1 || b.x + b.w >= px.w - 1 || b.y + b.h >= px.h - 1) console.log(`CUT ${arm} ${side} ${n} ${i}: ${b.x},${b.y} ${b.w}x${b.h} of ${px.w}x${px.h}`);
      const o = new Uint16Array(b.w * b.h);
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
        const j = ((y + b.y) * px.w + x + b.x) * 4;
        if (!d[j + 3]) continue;
        const c = ((d[j + 3] << 24) | (d[j] << 16) | (d[j + 1] << 8) | d[j + 2]) >>> 0;
        let v = at.get(c);
        if (v === undefined) { at.set(c, (v = colours.length)); colours.push(c); }
        o[y * b.w + x] = v + 1;
      }
      pics.push({ p, f, x: b.x - NB_ROOM.ax, y: b.y - NB_ROOM.ay, w: b.w, h: b.h, d: Buffer.from(o.buffer).toString('base64') });
    }
  });
  for (const n of NAMES) {
    const l = list(n);
    if (l.card) continue;
    tips[n] = Array.from({ length: l.n }, (_, i) => { const p = l.pose(shownOf(n, i), look); return p.gone ? null : pt(scytheOf(p.scythe, arm, st.eye).edge(1)); });
    if (/^tap\d$/.test(n) && l.hit !== undefined) sweep[n] = Array.from({ length: SWEEP.rows }, (_, r) => { const e = scytheOf(scytheAt(n, l.hit! - SWEEP.before + r * SWEEP.step), arm).edge; return [0.04, 0.36, 0.68, 1].flatMap((k) => pt(e(k))); });
  }
  mkdirSync(a3, { recursive: true });
  writeFileSync(`${a3}/${arm}-${s}.json.gz`, gzipSync(JSON.stringify({ colours, pics, tips, sweep } as Painted)));
  console.log(`${arm} ${side}: ${pics.length} pictures, ${colours.length} colours, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} else if (mode === 'check') {
  const out = a3 ?? DIR, name = `${G}-${FILE[arm]}`, j = JSON.parse(readFileSync(`${out}/${name}.json`, 'utf8')) as { streams: number[][]; at: number[][]; inks: string[]; tips: Record<string, number[]> }, bin = readFileSync(`${out}/${name}.bin`);
  let o = 0; const S = j.streams.map(([z]) => { const b = zstdDecompressSync(bin.subarray(o, o + z)); o += z; return b; }), colour = j.inks.map((h) => { const v = h.slice(1).padEnd(8, 'f'); return ((parseInt(v.slice(6), 16) * 2 ** 24) + parseInt(v.slice(0, 6), 16)) >>> 0; });
  const painted = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a2}/${arm}-${s}.json.gz`)).toString()) as Painted), sums: string[] = []; let wrong = 0, pics = 0, dots = 0;
  base.packs.forEach((pk, p) => {
    const [a, u, d0] = j.at[p], u16 = (i: number): number => S[0].readUInt16LE(i), many = u16(a), W = u16(a + 2), H = u16(a + 4), n = u16(a + 6), sheet = new Uint8Array(W * H), hers = many ? dotsOf(pk.sheet) : null;
    if (!many || !hers) { sums.push('-'); return; }
    const back = (k: number): number => S[1].readUInt16LE(u + 4 * n + 2 * k), tall = new Array<number>(256).fill(0), from = new Array<number>(256).fill(0), next = new Array<number>(256).fill(0), ys: number[] = [];
    for (let k = 0; k < n; k++) if (!back(k)) tall[S[1][u + k]] += S[1][u + n + k];
    let d = d0; for (let w = 0; w < 256; w++) { from[w] = d; d += w * tall[w]; }
    const g = painted[Number(pk.name.split(':')[1])], here = new Map(g.pics.filter((q) => q.p === p).map((q) => [q.f, q])); let k = 0;
    for (let f = 0; f < many; f++) {
      const [x, y, w, h, ax, ay, sx, sy, sw, sh, dx, dy, m] = Array.from({ length: 13 }, (_, i) => u16(a + 8 + f * 26 + i * 2));
      for (let r = 0; r < sh; r++) sheet.set(hers.d.subarray((sy + r) * hers.w + sx, (sy + r) * hers.w + sx + sw), (y + dy + r) * W + x + dx);
      for (let q = 0; q < m; q++, k++) {
        const bw = S[1][u + k], bh = S[1][u + n + k], ago = back(k);
        if (ago) ys[k] = ys[k - ago]; else { ys[k] = next[bw]; next[bw] += bh; }
        for (let r = 0; r < bh; r++) sheet.set(S[2].subarray(from[bw] + (ys[k] + r) * bw, from[bw] + (ys[k] + r + 1) * bw), (y + S[1][u + 3 * n + k] + r) * W + x + S[1][u + 2 * n + k]);
      }
      const t = here.get(f); if (!t) continue;
      pics++;
      const b = Buffer.from(t.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2);
      for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const X = c - ax - t.x, Y = r - ay - t.y, i = X < 0 || Y < 0 || X >= t.w || Y >= t.h ? 0 : v[Y * t.w + X], is = sheet[(y + r) * W + x + c]; dots++; if ((i ? g.colours[i - 1] : 0) !== (is ? colour[is] : 0)) wrong++; }
    }
    sums.push(createHash('md5').update(sheet).digest('hex'));
  });
  writeFileSync(`${a2}/${arm}.md5`, sums.join('\n'));
  console.log(`${name}: ${pics} pictures laid together again, ${dots} dots looked at, ${wrong} not as painted`);
} else {
  const out = a3 ?? DIR, got = SIDES.map((_, s) => (existsSync(`${a2}/${arm}-${s}.json.gz`) ? (JSON.parse(gunzipSync(readFileSync(`${a2}/${arm}-${s}.json.gz`)).toString()) as Painted) : null));
  const hexOf = (h: string): number => { const v = h.replace('#', ''), a = v.length > 6 ? parseInt(v.slice(6), 16) : 255; return (((a << 24) >>> 0) + parseInt(v.slice(0, 6), 16)) >>> 0; };
  const own = base.inks.map((h, i) => (h === '#00000000' ? (i ? -1 : 0) : hexOf(h)));
  // --- each picture beside her own: her own dots by where they lie from her foot ---
  const sheets = new Map<string, ReturnType<typeof dotsOf>>(), sheetOf = (p: number): ReturnType<typeof dotsOf> => { const f = base.packs[p].sheet; let r = sheets.get(f); if (!r) sheets.set(f, (r = dotsOf(f))); return r; };
  interface Two { pic: Pic; c: Uint32Array; frame: number[]; ax: number; ay: number }
  const all: Two[][] = base.packs.map(() => []);
  for (const g of got) if (g) for (const pic of g.pics) {
    const b = Buffer.from(pic.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2), frame = base.packs[pic.p].frames[pic.f], part = base.parts[frame[4]];
    all[pic.p][pic.f] = { pic, c: Uint32Array.from(v, (n) => (n ? g.colours[n - 1] : 0)), frame, ax: part.ax * 2, ay: part.ay * 2 };
  }
  /** Her own dot at a place told from her foot (its number in her list). */
  const hers = (t: Two, x: number, y: number): number => { const X = x + t.ax, Y = y + t.ay, S = sheetOf(t.pic.p); return X < 0 || Y < 0 || X >= t.frame[2] || Y >= t.frame[3] ? 0 : S.d[(t.frame[1] + Y) * S.w + t.frame[0] + X]; };
  // --- THE LIST: what colour each of her own dots has now, by far the most of the time (the haft, its shoe, its collar); what is new gets a place of its own ---
  const votes = own.map(() => new Map<number, number>());
  for (const pk of all) for (const t of pk) if (t) for (let y = 0; y < t.pic.h; y++) for (let x = 0; x < t.pic.w; x++) { const c = t.c[y * t.pic.w + x], h = hers(t, x + t.pic.x, y + t.pic.y); if (c && h) votes[h].set(c, (votes[h].get(c) ?? 0) + 1); }
  const inks = own.map((c, i) => { if (c <= 0) return c; const v = [...votes[i].entries()].sort((a, b) => b[1] - a[1]), sum = v.reduce((q, e) => q + e[1], 0); return v.length && v[0][1] > 0.5 * sum ? v[0][0] : c; });
  const lum = (c: number): number => 0.3 * ((c >>> 16) & 255) + 0.59 * ((c >>> 8) & 255) + 0.11 * (c & 255), place = new Map<number, number>(), many = new Map<number, number>();
  inks.forEach((c, i) => { if (c > 0 && !place.has(c)) place.set(c, i); });
  for (const pk of all) for (const t of pk) if (t) for (const c of t.c) if (c) many.set(c, (many.get(c) ?? 0) + 1);
  const fresh = [...many.entries()].filter((e) => !place.has(e[0])).sort((a, b) => b[1] - a[1]);
  let moved = 0;
  for (const [c, n] of fresh) {
    let best = -1;
    for (let i = 1; i < 256; i++) if (inks[i] === -1 && (best < 0 || Math.abs(i - lum(c)) < Math.abs(best - lum(c)))) best = i;
    if (best < 0) { let d = Infinity; for (const [k, i] of place) { const e = [16, 8, 0].reduce((q, r) => q + (((k >>> r) & 255) - ((c >>> r) & 255)) ** 2, 9 * ((k >>> 24) - (c >>> 24)) ** 2); if (e < d) { d = e; best = i; } } moved += n; place.set(c, best); continue; }
    inks[best] = c; place.set(c, best);
  }
  // --- THE BOXES: round what is not the same, cut in two wherever that leaves fewer dots ---
  const COST = 24, boxes = (m: Uint8Array, w: number, r: Rect): Rect[] => {
    const tight = ([x0, y0, x1, y1]: Rect): Rect | null => { let a = 1e9, b = 1e9, c = -1, d = -1; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (m[y * w + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return c < 0 ? null : [a, b, c + 1, d + 1]; };
    const area = (q: Rect | null): number => (q ? (q[2] - q[0]) * (q[3] - q[1]) + COST : 0), t = tight(r);
    if (!t) return [];
    let best = area(t), cut: [Rect, Rect] | null = null;
    // (a cut may gain only after the next one: so each half is looked at cut once more)
    const half = (q: Rect | null, deep: number): number => { if (!q || !deep) return area(q); let v = area(q); for (let x = q[0] + 2; x < q[2] - 1; x += 2) v = Math.min(v, area(tight([q[0], q[1], x, q[3]])) + area(tight([x, q[1], q[2], q[3]]))); for (let y = q[1] + 2; y < q[3] - 1; y += 2) v = Math.min(v, area(tight([q[0], q[1], q[2], y])) + area(tight([q[0], y, q[2], q[3]]))); return v; };
    for (let x = t[0] + 1; x < t[2]; x++) { const a: Rect = [t[0], t[1], x, t[3]], b: Rect = [x, t[1], t[2], t[3]], v = area(tight(a)) + area(tight(b)); if (v < best) { best = v; cut = [a, b]; } }
    for (let y = t[1] + 1; y < t[3]; y++) { const a: Rect = [t[0], t[1], t[2], y], b: Rect = [t[0], y, t[2], t[3]], v = area(tight(a)) + area(tight(b)); if (v < best) { best = v; cut = [a, b]; } }
    if (!cut && t[2] - t[0] > 6 && t[3] - t[1] > 6) for (let x = t[0] + 2; x < t[2] - 1; x += 2) { const a = tight([t[0], t[1], x, t[3]]), b = tight([x, t[1], t[2], t[3]]), v = half(a, 1) + half(b, 1); if (v < best) { best = v; cut = [a as Rect, b as Rect]; } }
    return cut ? cut.flatMap((q) => boxes(m, w, q)) : [t];
  };
  let dots = 0, uses = 0, held = 0, nPics = 0, differ = 0, most = 0;
  const S0: Buffer[] = [], S1: Buffer[] = [], S2: Buffer[] = [], at: number[][] = [], u16 = (v: readonly number[]): Buffer => { const b = Buffer.alloc(v.length * 2); v.forEach((q, i) => b.writeUInt16LE(q, i * 2)); return b; };
  const size = (q: readonly Buffer[]): number => q.reduce((n, b) => n + b.length, 0);
  const tips: Record<string, [number, number]> = {}, v: number[] = [];
  for (const n of NAMES) if (!list(n).card) { tips[n] = [v.length * 2, list(n).n]; SIDES.forEach((_, s) => { for (let i = 0; i < list(n).n; i++) { const t = got[s]?.tips[n]?.[i]; v.push(...(t ? [Math.round(t[0] * 10), Math.round(t[1] * 10)] : [-32768, 0])); } }); }
  S0.push(u16(v.map((q) => q & 65535)));
  base.packs.forEach((pk, p) => {
    at.push([size(S0), size(S1), size(S2)]);
    if (pk.name.startsWith('card')) { S0.push(u16([0, 0, 0, 0])); return; }
    interface Fr { w: number; h: number; ax: number; ay: number; from: Rect; to: [number, number]; box: { r: Rect; k: string; d: Uint8Array }[]; x: number; y: number }
    const frames: Fr[] = pk.frames.map((f, i) => {
      const t = all[p][i], part = base.parts[f[4]], ax = part.ax * 2, ay = part.ay * 2;
      if (!t) return { w: f[2], h: f[3], ax, ay, from: [f[0], f[1], f[2], f[3]], to: [0, 0], box: [], x: 0, y: 0 };
      nPics++;
      // (its own box on a grid of four, as hers)
      const q = t.pic, x0 = q.x - (((q.x % 4) + 4) % 4), y0 = q.y - (((q.y % 4) + 4) % 4), w = Math.ceil((q.x + q.w - x0) / 4) * 4, h = Math.ceil((q.y + q.h - y0) / 4) * 4, now = new Uint8Array(w * h), m = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x + x0 - q.x, Y = y + y0 - q.y, c = X < 0 || Y < 0 || X >= q.w || Y >= q.h ? 0 : t.c[Y * q.w + X], hs = hers(t, x + x0, y + y0), v = c === 0 ? 0 : inks[hs] === c ? hs : (place.get(c) as number);
        now[y * w + x] = v;
        if (v !== hs) { m[y * w + x] = 1; differ++; }
      }
      const box = boxes(m, w, [0, 0, w, h]).map((r) => { const bw = r[2] - r[0], bh = r[3] - r[1], d = new Uint8Array(bw * bh); for (let y = 0; y < bh; y++) d.set(now.subarray((r[1] + y) * w + r[0], (r[1] + y) * w + r[2]), y * bw); return { r, d, k: `${bw}x${bh}:${Buffer.from(d).toString('latin1')}` }; });
      // (what of hers lies in it)
      const l = Math.max(x0, -ax), u = Math.max(y0, -ay), r = Math.min(x0 + w, f[2] - ax), d = Math.min(y0 + h, f[3] - ay);
      return { w, h, ax: -x0, ay: -y0, from: [f[0] + l + ax, f[1] + u + ay, r - l, d - u], to: [l - x0, u - y0], box, x: 0, y: 0 };
    });
    // --- the sheet as the game lays it together: rows, the tallest first ---
    const WIDE = Math.max(1024, Math.min(2048, Math.ceil(Math.sqrt(frames.reduce((q, f) => q + f.w * f.h, 0)) / 256) * 256)), rows: { y: number; h: number; x: number }[] = [];
    let H = 0, W = 0;
    for (const f of [...frames].sort((a, b) => b.h - a.h || b.w - a.w)) { let r = rows.find((q) => q.x + f.w <= WIDE && q.h >= f.h); if (!r) { r = { y: H, h: f.h, x: 0 }; rows.push(r); H += f.h; } f.x = r.x; f.y = r.y; r.x += f.w; W = Math.max(W, r.x); }
    if (H > 4096) throw new Error(`${pk.name}: ${W}x${H}`);
    const use = frames.flatMap((f) => f.box), n = use.length, first = new Map<string, number>(), cols = [0, 1, 2, 3].map(() => Buffer.alloc(n)), back: number[] = [], wide: Uint8Array[][] = Array.from({ length: 256 }, () => []);
    use.forEach((b, i) => {
      const w = b.r[2] - b.r[0], h = b.r[3] - b.r[1], was = first.get(b.k);
      [w, h, b.r[0], b.r[1]].forEach((v, c) => cols[c].writeUInt8(v, i));
      if (was === undefined || i - was > 65535) { first.set(b.k, i); back.push(0); wide[w].push(b.d); dots += w * h; } else back.push(i - was);
    });
    S0.push(u16([frames.length, W, H, n, ...frames.flatMap((f) => [f.x, f.y, f.w, f.h, f.ax, f.ay, ...f.from, ...f.to, f.box.length])]));
    S1.push(...cols, u16(back));
    for (const l of wide) for (const d of l) S2.push(Buffer.from(d));
    uses += n; held += W * H; most = Math.max(most, W * H);
  });
  const hex = (c: number): string => (c <= 0 ? '#00000000' : '#' + [(c >>> 16) & 255, (c >>> 8) & 255, c & 255, c >>> 24].map((v) => v.toString(16).padStart(2, '0')).join('').replace(/ff$/, ''));
  const sweep = Object.fromEntries(NAMES.filter((n) => got[0]?.sweep[n]).map((n) => [n, SIDES.map((_, s) => got[s]?.sweep[n] ?? [])]));
  const raw = [S0, S1, S2].map((q) => Buffer.concat(q)), z = raw.map((b) => zstdCompressSync(b, { params: { [constants.ZSTD_c_compressionLevel]: 22, [constants.ZSTD_c_windowLog]: 24 } }));
  mkdirSync(out, { recursive: true });
  const name = `${G}-${FILE[arm]}`, bin = Buffer.concat(z), json = JSON.stringify({ group: name, of: G, dots: `${name}.bin`, streams: z.map((b, i) => [b.length, raw[i].length]), tips, at, sweep, inks: inks.map((c) => hex(c)) });
  writeFileSync(`${out}/${name}.bin`, bin); writeFileSync(`${out}/${name}.json`, json);
  const other = inks.filter((c, i) => own[i] > 0 && c !== own[i]).length;
  console.log(`${name}: ${nPics} pictures, ${(differ / nPics).toFixed(0)} dots a picture not hers, ${(uses / nPics).toFixed(1)} boxes; ${other} of her colours other, ${inks.filter((c, i) => c > 0 && own[i] <= 0).length} new, ${moved} dots moved; ${(dots / 1048576).toFixed(2)} MB of dots (${(raw.reduce((q, b) => q + b.length, 0) / 1048576).toFixed(2)} MB in hand with where they go); her sheets laid together with them ${(held / 1048576).toFixed(2)} MB (the largest ${(most / 1048576).toFixed(2)}); ${((bin.length + json.length) / 1048576).toFixed(2)} MB on disk (${z.map((b) => (b.length / 1024).toFixed(0)).join(' + ')} KB)`);
}
