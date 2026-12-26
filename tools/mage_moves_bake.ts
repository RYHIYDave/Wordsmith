// THE MAGE'S NEW MOVES, BAKED, laid out as godot/scripts/baked_hero.gd reads a hero in packs, her lists by `names`, in godot/assets/heroes:
//   mage_moves                                 she with her own staff, whole
//   mage-bare_moves                            she with nothing in her hands
//   mage-crook_moves, -ebb, -icicle, -resonance, -rod, -walkingstick     what that staff adds to mage-bare_moves: the same side, list and picture laid over it at the
//                                              same foot (only what is seen of the staff, the light it throws on her, its streak): together they are she, dot for dot
//   npx tsx tools/mage_moves_bake.ts paint <group> <side 0-7> <dir>     one side of one staff, painted
//   npx tsx tools/mage_moves_bake.ts clean - <dir>                      the bare pictures made ready to have any staff laid over them (once, when all are painted)
//   npx tsx tools/mage_moves_bake.ts join <group> <dir>                 the eight laid together
//   tools/mage_moves_bake.sh <dir>                                      all of it
// ONE BYTE A DOT: a staff's sheets are PNGs with one list of at most 255 colours for all of them, so tools/pack_pictures.py makes each dot one byte as the game is
// built, and the reader needs nothing new. Her taps, roll and blows struck are held; the rest are packs, one to a side, that are let go of (PACK_KEEP).
// Where she hardly moves, two pictures of a list are one (`thin`): the list is as long as it was.
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { createHash } from 'node:crypto';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { BIG_ROUND, MM_MOVES, MM_ROLL_TOWN, WALK_STRIDE, mageAt } from '../src/art/mage_moves_anew';
import type { MageMove } from '../src/art/mage_moves_anew';
import { mmFrame } from '../src/art/mage_moves_anew_art';
import type { MuSide } from '../src/art/mage_up';
import { MAGE_ANEW } from '../src/art/mage_anew';
import { MAGE_CALM } from '../src/art/mage_calm';
import { STAFF_SKIN_OF } from '../src/art/staff_skins';
import { STAFF_UP } from '../src/art/moves3';
import { add, mul } from '../src/art/skeleton';
import { WU_SPIN } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: any;
const DIR = 'godot/assets/heroes/', SIDES: MuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
interface List { name: string; m: MageMove; n: number; pack: string; thin?: number; hit?: number; next?: number; loop?: number; streak?: boolean; town?: boolean; no: number }
const one = (no: number, name: string, move: string, pack: string, more: Partial<List> = {}): List => { const m = MM_MOVES[move]; return { no, name, m, pack, n: Math.round(m.long * m.fps) + (m.round ? 0 : 1), hit: m.hit, next: m.next, ...more }; };
/** Her lists, in the order of the numbers. */
export const LISTS: List[] = [
  one(0, 'tap1', 'wave1', '', { thin: 8, streak: true }), one(1, 'tap2', 'wave2', '', { thin: 9, streak: true }), one(2, 'tap3', 'wave3', '', { thin: 10, streak: true }),
  one(3, 'hold', 'orb', 'hold', { thin: 12 }), one(4, 'roll', 'roll', ''), one(5, 'big_in', 'big_in', 'big'), one(6, 'big_on', 'big_on', 'big', { n: 45 }), one(7, 'big_walk', 'big_walk', 'big', { loop: 0 }), one(8, 'big_end', 'big_end', 'big', { thin: 10 }),
  one(9, 'struck_f', 'struck_f', ''), one(10, 'struck_b', 'struck_b', ''), one(11, 'fall', 'fall', 'fall'), one(12, 'hat', 'hat', 'hat', { thin: 0 }),
];
/** (the roll in town begins and ends in her town stance: the same number, the town's own pictures) */
const TOWN: List = { ...LISTS[4], m: MM_ROLL_TOWN, pack: 'town', town: true };
const ALL = [...LISTS, TOWN];
const seen = (l: List, i: number): number => (l.thin !== undefined && i > l.thin ? Math.min(l.n - 1, l.thin + 2 * Math.ceil((i - l.thin) / 2)) : i);
const r1 = (v: number): number => Math.round(v * 10) / 10;

interface Pic { l: number; i: number; w: number; h: number; ax: number; ay: number; part: Record<string, unknown>; tip: number[]; palm: number[]; d: string }
interface Side { colours: string[]; pics: Pic[] }
function png(w: number, h: number, d: Uint8Array, inks: number[][]): Uint8Array {
  const pack = (f: number): Uint8Array => { const raw = new Uint8Array((w + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w + 1)] = f; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = (d[y * w + x] - (f && y ? d[(y - 1) * w + x] : 0)) & 255; } return deflateSync(raw, { level: 9, memLevel: 9 }); };
  const body = [pack(0), pack(2)].sort((a, b) => a.length - b.length)[0];
  const part = (t: string, b: Uint8Array): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); Buffer.from(b).copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('PLTE', Uint8Array.from(inks.flatMap((c) => c.slice(0, 3)))), part('tRNS', Uint8Array.from(inks.map((c) => c[3]))), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
}

const [mode, group, a1, a2] = process.argv.slice(2);
paintWithoutCanvas();
// (in the paint of the other ten: src/art/mage_calm.ts; PAINT=anew: as she was before that)
MAGE_CALM.on = process.env.PAINT !== 'anew';
// (the pictures a move shares with her stand are the stand's own, painted anew: src/art/mage_up_art.ts muFirst)
MAGE_ANEW.on = MAGE_CALM.on;
if (mode === 'paint') {
  const nth = Number(a1), side = SIDES[nth], skin = group === 'mage' ? undefined : group === 'mage-bare' ? null : STAFF_SKIN_OF[group.slice(5) as keyof typeof STAFF_SKIN_OF], colours: string[] = [], at = new Map<string, number>(), pics: Pic[] = [];
  mkdirSync(a2, { recursive: true });
  // (ONLY=hold,roll: those lists painted again, the others kept as they were painted into the same folder)
  const only = process.env.ONLY ? process.env.ONLY.split(',') : null, old = only ? (JSON.parse(gunzipSync(readFileSync(`${a2}/${group}.${nth}.gz`)).toString()) as Side) : null;
  if (old) old.colours.forEach((c, i) => { at.set(c, i); colours.push(c); });
  ALL.forEach((l, li) => {
    if (old && only && !only.includes(l.name)) { pics.push(...old.pics.filter((p) => p.l === li)); return; }
    for (let i = 0; i < l.n; i++) {
      if (seen(l, i) !== i) continue;
      const f = mmFrame(l.m, i / l.m.fps, side, skin, !l.streak), W = f.px.w, H = f.px.h, out = mageAt(l.m, i / l.m.fps).q.out;
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f.px.d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x0 <= 0 || y0 <= 0 || x1 >= W - 1 || y1 >= H - 1) throw new Error(`${l.name} ${i} ${side}: she reaches the edge of her canvas`);
      x0 -= (((f.ax - x0) % 2) + 2) % 2; y0 -= (((f.ay - y0) % 2) + 2) % 2;
      const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (x + x0 >= W || y + y0 >= H) continue;
        const k = ((y + y0) * W + x + x0) * 4; if (!f.px.d[k + 3]) continue;
        const c = `${f.px.d[k]},${f.px.d[k + 1]},${f.px.d[k + 2]},${f.px.d[k + 3]}`; let n = at.get(c); if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); }
        d[y * w + x] = n + 1;
      }
      const X = (v: number): number => r1((v - x0) / 2), Y = (v: number): number => r1((v - y0) / 2), ax = (f.ax - x0) / 2, ay = (f.ay - y0) / 2, left = WU_SPIN[side].ax !== WU_SPIN.front.ax;
      // (her part as today's: her lights, her pool of light, her braids' roots, where her stone burns)
      const part: Record<string, unknown> = { w: w / 2, h: h / 2, ax, ay, density: 2 };
      if (f.lights.length) part.lights = f.lights.map((v) => ({ ...v, x: X(v.x), y: Y(v.y), r: r1(v.r / 2), a: Math.round((v.a ?? 1) * 100) / 100 }));
      if (out < 0.98) part.aura = { x: ax + (left ? 2 : -2), y: ay - 15, r: 23, color: '#28dcf0', a: Math.round(20 * (1 - out)) / 100 };
      part.tails = f.tails.map((v) => ({ id: v.id, x: X(v.x), y: Y(v.y), over: v.over, ...(v.blast ? { blast: r1(v.blast) } : {}) }));
      if (skin !== null) part.charge = { x: X(f.charge.x), y: Y(f.charge.y), heat: r1(f.charge.heat) };
      const g = (v: readonly number[]): number[] => [r1(v[0] / 2), r1(v[1] / 2)];
      pics.push({ l: li, i, w, h, ax, ay, part, tip: [...g(f.head), f.head[2] > 0 ? 1 : 0], palm: g(f.palm), d: Buffer.from(d.buffer).toString('base64') });
    }
  });
  writeFileSync(`${a2}/${group}.${nth}.gz`, gzipSync(JSON.stringify({ colours, pics } as Side), { level: 3 }));
} else if (mode === 'clean') {
  // A dot she has with nothing in her hands, which with some staff is none or half clear, is taken out of the bare picture (every other staff's then brings it itself)
  const dir = a1, load = (g: string, s: number): Side => JSON.parse(gunzipSync(readFileSync(`${dir}/${g}.${s}.gz`)).toString()) as Side, dots = (p: Pic): Uint16Array => new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer);
  let out = 0;
  SIDES.forEach((_, s) => {
    const bare = load('mage-bare', s), own = bare.pics.map(dots);
    for (const g of Object.keys(STAFF_SKIN_OF)) {
      const sd = load(`mage-${g}`, s), soft = sd.colours.map((c) => !c.endsWith(',255'));
      sd.pics.forEach((p, n) => {
        const b = bare.pics[n], d = dots(p), e = own[n], dx = p.ax * 2 - b.ax * 2, dy = p.ay * 2 - b.ay * 2;
        for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const v = e[y * b.w + x]; if (!v) continue; const X = x + dx, Y = y + dy, w = X < 0 || Y < 0 || X >= p.w || Y >= p.h ? 0 : d[Y * p.w + X]; if (!w || (soft[w - 1] && sd.colours[w - 1] !== bare.colours[v - 1])) { e[y * b.w + x] = 0; out++; } }
      });
    }
    bare.pics.forEach((p, n) => { p.d = Buffer.from(own[n].buffer).toString('base64'); });
    writeFileSync(`${dir}/mage-bare.${s}.gz`, gzipSync(JSON.stringify(bare), { level: 3 }));
  });
  console.log(`CLEAN: ${out} dots taken out of the bare pictures`);
} else {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${group}.${s}.gz`)).toString()) as Side), count = new Map<string, number>();
  const OVER = group !== 'mage' && group !== 'mage-bare', BARE = OVER ? SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/mage-bare.${s}.gz`)).toString()) as Side) : [];
  const dotsOf = (p: Pic): Uint16Array => new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer), rgb = (c: string): number[] => c.split(',').map(Number);
  // (`lost`: she has a dot there without the staff and none with it; `soft`: a half clear dot of the staff's would lie over one of hers and mix with it: neither may be)
  let lost = 0, soft = 0;
  if (OVER) sides.forEach((s, side) => s.pics.forEach((p, at) => {
    // (what of her is another colour than she is with nothing in her hands)
    const b = BARE[side].pics[at], d = dotsOf(p), e = dotsOf(b), dx = b.ax * 2 - p.ax * 2, dy = b.ay * 2 - p.ay * 2, of = (x: number, y: number): string => { const X = x + dx, Y = y + dy; const v = X < 0 || Y < 0 || X >= b.w || Y >= b.h ? 0 : e[Y * b.w + X]; return v ? BARE[side].colours[v - 1] : ''; };
    if (b.l !== p.l || b.i !== p.i) throw new Error('not the same pictures');
    let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = d[y * p.w + x], had = of(x, y); if (v === 0) { if (had) lost++; continue; } if (s.colours[v - 1] === had) { d[y * p.w + x] = 0; continue; } if (had && !s.colours[v - 1].endsWith(',255')) soft++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= x0 % 2; y0 -= y0 % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, o = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x + x0 < p.w && y + y0 < p.h) o[y * w + x] = d[(y + y0) * p.w + x + x0];
    // (the staff's lights are told from the new corner; what is the same for every staff, her braids, her pool of light, where the stone burns, stands in the other files)
    const q = p.part as { ax: number; ay: number; w: number; h: number; lights?: { x: number; y: number }[]; tails?: object[]; aura?: object; charge?: object };
    for (const v of q.lights ?? []) { v.x = r1(v.x - x0 / 2); v.y = r1(v.y - y0 / 2); }
    q.ax -= x0 / 2; q.ay -= y0 / 2; q.w = w / 2; q.h = h / 2; delete q.tails; delete q.aura; delete q.charge;
    Object.assign(p, { w, h, ax: q.ax, ay: q.ay, d: Buffer.from(o.buffer).toString('base64') });
  }));
  if (lost || soft) throw new Error(`${group}: ${lost} dots of hers without a staff are not there with it, ${soft} would mix`);
  for (const s of sides) for (const p of s.pics) for (const n of dotsOf(p)) if (n) { const c = s.colours[n - 1]; count.set(c, (count.get(c) ?? 0) + 1); }
  // ONE LIST OF 255 COLOURS: the two nearest to one another that are seldomest are made one, till no more are left
  const kept = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => ({ c, v: rgb(c) })), far = (a: number[], b: number[]): number => 3 * (a[0] - b[0]) ** 2 + 5 * (a[1] - b[1]) ** 2 + 2 * (a[2] - b[2]) ** 2 + 9 * (a[3] - b[3]) ** 2;
  let lim = 0; let list: typeof kept = [];
  for (lim = 0; ; lim += 6) { list = []; for (const k of kept) if (!list.some((q) => far(q.v, k.v) <= lim)) { list.push(k); if (list.length > 255) break; } if (list.length <= 255) break; }
  const to = new Map<string, number>(); let moved = 0, all = 0, worst = 0;
  for (const k of kept) { let b = 0; list.forEach((q, i) => { if (far(q.v, k.v) < far(list[b].v, k.v)) b = i; }); to.set(k.c, b + 1); const n = count.get(k.c) as number; all += n; if (list[b].c !== k.c) { moved += n; worst = Math.max(worst, ...k.v.map((v, i) => Math.abs(v - list[b].v[i]))); } }
  const inks = [[0, 0, 0, 0], ...list.map((q) => q.v)], name = `${group}_moves`;
  for (const f of readdirSync(DIR)) if (new RegExp(`^${name}-.*\\.png$`).test(f)) unlinkSync(DIR + f);
  const parts: unknown[] = [], partNo = new Map<string, number>(), lens = (town: boolean): number[][] => SIDES.map(() => LISTS.map((l) => (!town || l.no === 4 ? l.n : 0)));
  const keys = [{ cls: 'mage', place: 'dungeon', vet: false, lens: lens(false), at: [] as number[] }, { cls: 'mage', place: 'town', vet: false, lens: lens(true), at: [] as number[] }];
  const sheets: string[] = [], frames: number[][] = [], packs: object[] = [], info: Record<string, { tip: number[][][]; palm?: number[][][] }> = {};
  for (const l of LISTS) info[l.name] = { tip: SIDES.map(() => []), ...(l.name === 'hold' ? { palm: SIDES.map(() => []) } : {}) };
  let bytes = 0, held = 0, packed = 0; const packOf: Record<string, number> = {};
  const lay = (own: Pic[], colours: (p: Pic) => string[], file: string): { pos: number[][]; area: number } => {
    const area = own.reduce((a, p) => a + p.w * p.h, 0), WIDE = Math.min(2048, Math.max(...own.map((p) => p.w), Math.ceil(Math.sqrt(area * 1.04) / 8) * 8)), pos: number[][] = own.map(() => []), rows: { y: number; h: number; x: number }[] = [];
    let H = 0;
    for (const { p, n } of own.map((p, n) => ({ p, n })).sort((a, b) => b.p.h - a.p.h || b.p.w - a.p.w)) { let r = rows.find((q) => q.x + p.w <= WIDE && q.h >= p.h); if (!r) rows.push((r = { y: H, h: p.h, x: 0 })), (H += p.h); pos[n] = [r.x, r.y]; r.x += p.w; }
    const W = Math.max(...rows.map((r) => r.x)), sheet = new Uint8Array(W * H);
    if (H > 4096) throw new Error(`${file}: ${H} high`);
    own.forEach((p, n) => { const d = dotsOf(p), cs = colours(p).map((c) => to.get(c) as number); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const v = d[y * p.w + x]; if (v) sheet[(pos[n][1] + y) * W + pos[n][0] + x] = cs[v - 1]; } });
    const b = png(W, H, sheet, inks); writeFileSync(DIR + file, b); bytes += b.length;
    return { pos, area: W * H };
  };
  const partOf = (p: Pic): number => { const j = JSON.stringify(p.part); let n = partNo.get(j); if (n === undefined) { partNo.set(j, (n = parts.length)); parts.push(p.part); } return n; };
  sides.forEach((s, side) => {
    for (const pack of [...new Set(ALL.map((l) => l.pack))]) {
      const own = s.pics.filter((p) => ALL[p.l].pack === pack), file = pack ? `${name}-${pack}-${side}.png` : `${name}-${side}.png`, { pos, area } = lay(own, () => s.colours, file), at: number[] = [], fr: number[][] = [];
      own.forEach((p, n) => {
        const l = ALL[p.l], base = pack ? n : frames.length;
        if (pack) fr.push([...pos[n], p.w, p.h, partOf(p)]); else frames.push([sheets.length, ...pos[n], p.w, p.h, partOf(p)]);
        for (let i = 0; i < l.n; i++) if (seen(l, i) === p.i) {
          if (pack) at.push(l.town ? 1 : 0, side, l.no, i, base); else keys[0].at.push(side, l.no, i, base);
          if (!l.town) { const q = info[l.name]; q.tip[side][i] = p.tip; if (q.palm) q.palm[side][i] = p.palm; }
        }
      });
      if (pack) { packs.push({ name: `${pack}:${side}`, sheet: file, frames: fr, at }); packed += area; packOf[pack] = Math.max(packOf[pack] ?? 0, area); } else { sheets.push(file); held += area; }
    }
  });
  // THE STAFF'S PATH, eight times a picture, in her own room (as tools/swing_paths.ts of art/attacks-anew-2 writes it): hand, stone, neck
  const paths: Record<number, object> = {};
  for (const [no, from, till] of [[0, 4, 9], [1, 4, 7], [2, 4, 8]]) { const l = LISTS[no], p: number[] = []; for (let i = (from - 1) * 8; i <= till * 8; i++) { const { s, loose } = mageAt(l.m, i / 240); p.push(...[s.handR, add(s.handR, mul(s.point, STAFF_UP + loose.slide)), s.neck].flat().map(r1)); } paths[no] = { n: l.n, sub: 8, at: [from, till], hit: l.hit, kind: 3, ...(no === 1 ? { thrust: 5 } : {}), p }; }
  const lists = Object.fromEntries(LISTS.map((l) => [l.name, { at: l.no, n: l.n, fps: l.m.fps, ...(l.hit !== undefined ? { hit: Math.round((l.hit as number) * 1000 / l.m.fps) / 1000, next: l.next } : {}), ...(l.loop !== undefined ? { loop: l.loop, stride: Math.round(WALK_STRIDE * 1000) / 1000 } : {}), ...(l.name === 'big_on' ? { round: BIG_ROUND } : {}), ...(group === 'mage' && /^(tap|hold|big)/.test(l.name) ? info[l.name] : {}) }]));
  const json = JSON.stringify({ mark: 'moves', group: name, ...(OVER ? { over: 'mage-bare_moves' } : {}), sheets, frames, parts, packs, keys, names: Object.fromEntries(LISTS.map((l) => [l.name, l.no])), lists, ...(group === 'mage' ? { paths } : {}) });
  writeFileSync(`${DIR}${name}.json`, json);
  // (what the reader must find again, for tools/mage_moves_read.gd: a list of [place, side, list, picture, wide, high, ax, ay, md5 of its colours])
  const want: unknown[] = [];
  sides.forEach((sd, side) => sd.pics.forEach((p) => {
    const l = ALL[p.l], d = dotsOf(p), rgba = new Uint8Array(p.w * p.h * 4);
    d.forEach((v, i) => { if (v) rgba.set(inks[to.get(sd.colours[v - 1]) as number], i * 4); });
    const md5 = createHash('md5').update(rgba).digest('hex');
    for (let i = 0; i < l.n; i++) if (seen(l, i) === p.i) want.push([l.town ? 'town' : 'dungeon', side, l.name, i, p.w, p.h, p.ax, p.ay, md5]);
  }));
  writeFileSync(`${a1}/${group}.want.json`, JSON.stringify(want));
  const mb = (n: number): string => (n / 1048576).toFixed(2);
  console.log(`BAKED ${name}: ${sides.reduce((n, s) => n + s.pics.length, 0)} pictures, ${sheets.length} sheets held ${mb(held)} MB at one byte a dot, packs ${Object.entries(packOf).map(([k, v]) => `${k} ${mb(v)}`).join(', ')} MB a side, everything ${mb(held + packed)} MB; on disk ${mb(bytes)} + ${mb(json.length)} MB; ${count.size} colours to ${list.length}, ${((100 * moved) / all).toFixed(1)}% of the dots moved, by ${worst} of 255 at most${OVER ? '; laid over mage-bare_moves she is whole, dot for dot' : ''}`);
}
