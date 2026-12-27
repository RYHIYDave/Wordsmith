// THE CLERIC BAKED FOR THE GAME, one byte a dot, laid out as godot/scripts/heroes/six_art.gd reads a new hero (baked_hero.gd's sheets, frames, parts, keys and
// packs; `lists` by their names; `inks`, the list of colours).      npx tsx tools/heroes6_cleric_bake.ts paint <weapon> <side 0-7> <dir>
//                                                                    npx tsx tools/heroes6_cleric_bake.ts join <weapon> <dir>        (tools/heroes6_cleric_bake.sh: all)
//   godot/assets/heroes/cleric_anew.json, -N.png            what she holds all the time: standing, running, the three swings
//   godot/assets/heroes/cleric_anew-<pack>-<side>.png       taken in as it is shown and let go: the ward, the roll and struck, her big move, her end, her two habits, the town
//   cleric_anew-star, -flanges, -bones                  the same with another flail
// HER COLOURS: `inks` is the plain list (cyan). Her own colours are in it to the dot; what is seen through the pane, and the pane itself (partly see-through:
// #rrggbbaa), are brought down to as many as there is room for. `inks_of`: for each element two lists: as painted, and the ball a tone nearer to white.
// @ts-ignore
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { COALS, ELEMENTS, SIDES, WEAPONS, coalColours, paintCleric, recolours } from '../src/art/heroes6/cleric_anew';
import type { Side } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, STRIDE, WARD_STRIDE, WHIRL_STRIDE, poseOf } from '../src/art/heroes6/cleric_moves';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: any;
const DIR = 'godot/assets/heroes/';
/** Which picture is shown for picture `i` (a list stays as long as it is; where the eye does not miss them a picture is shown twice). */
const twice = (i: number): number => i - (i % 2), slow = (i: number): number => i - (i % 4), as = (i: number): number => i, // (the three spare flails: fewer in their slow moments, or all four are too much for the disk)
  spare = process.argv[3] !== 'plain', still = spare ? slow : twice, late = (i: number): number => { const from = spare ? 9 : 13; return i < from ? i : from + twice(i - from); };
interface List { of: [string, number][]; loop?: number; hit?: number; stride?: number; town?: boolean; card?: boolean; pack?: string }
const all = (m: string, shown: (i: number) => number = as, n = MOVES[m].frames): [string, number][] => Array.from({ length: n }, (_, i) => [m, shown(i)]);
// (standing: breathing in and out are the same pictures)
const breath = (m: string): [string, number][] => all(m, (i) => slow(i <= 30 ? i : 60 - i));
/** (SWOLD=1: only her walk under the flying iron, a file of its own, `cleric_anew_swold[-weapon]`, taken in as she goes in it: godot/scripts/heroes/big/cleric.gd) */
const SWOLD = !!process.env.SWOLD;
export const LISTS: Record<string, List> = SWOLD ? {
  big_walk_in: { of: all('big_walk_in', spare ? twice : as), stride: WHIRL_STRIDE, pack: 'walk' }, big_walk: { of: all('big_walk_1'), loop: 0, stride: WHIRL_STRIDE, pack: 'walk' },
  big_walk_2: { of: all('big_walk_2'), loop: 12, stride: WHIRL_STRIDE, pack: 'walk' }, big_walk_3: { of: all('big_walk_3'), loop: 12, stride: WHIRL_STRIDE, pack: 'walk' },
} : {
  stand: { of: breath('stand'), loop: 0 },
  stand2: { of: all('stand_coals', still), pack: 'habit' }, stand3: { of: all('stand_chain', still), pack: 'habit' },
  run: { of: all('run'), loop: 0, stride: STRIDE },
  tap1: { of: all('tap1', late), hit: 8 }, tap2: { of: all('tap2', late), hit: 8 }, tap3: { of: all('tap3', late), hit: 8 },
  hold: { of: all('hold'), hit: 4, pack: 'ward' }, hold_on: { of: [...all('hold', as, 8), ...all('hold_on', (i) => slow(i <= 10 ? i : 20 - i))], loop: 8, pack: 'ward' }, // (her ward does its harm as the thumb lets go: so what is shown then is the shove itself, not the drawing back before it)
  hold_end: { of: all('hold_end', (i) => (i < 9 ? i : 9 + (spare ? slow : twice)(i - 9))).slice(4), hit: 0, pack: 'ward' },
  hold_walk: { of: all('hold_walk', spare ? twice : as), loop: 0, stride: WARD_STRIDE, pack: 'ward' }, // (behind her ward, on her way)
  roll: { of: all('roll', as, 13), pack: 'struck' },
  big_in: { of: all('big_in', spare ? twice : as, 24), pack: 'big' }, big_1: { of: all('big_1'), loop: 0, pack: 'big' }, big_2: { of: [...all('big_2in', spare ? twice : as), ...all('big_2')], loop: 12, pack: 'big' }, big_3: { of: [...all('big_3in', spare ? twice : as), ...all('big_3')], loop: 12, pack: 'big' },
  big_go: { of: all('big_go', (i) => (i < 12 ? i : 12)), hit: 9, pack: 'big' }, big_end: { of: all('big_end', twice), pack: 'big' },
  struck_f: { of: all('struck_f', (i) => (i < 6 ? i : twice(i))), pack: 'struck' }, struck_b: { of: all('struck_b', (i) => (i < 6 ? i : twice(i))), pack: 'struck' },
  fall: { of: all('fall', (i) => (i < 14 ? i : i < 30 ? twice(i) : slow(i))), pack: 'fall' },
  town_stand: { of: breath('town_stand'), loop: 0, town: true, pack: 'town' }, town_walk: { of: all('town_walk', spare ? twice : as), loop: 0, stride: STRIDE, town: true, pack: 'town' },
  card: { of: [...breath('stand'), ...all('stand_coals', still), ...breath('stand')], loop: 0, card: true, pack: 'card' },
};
/** What is painted: each picture once. */
const WANT = [...new Map(Object.values(LISTS).flatMap((l) => l.of).map((k) => [k.join(':'), k])).values()];
/** (`d`: two bytes a dot, a colour's number and one, 0 nothing; `own`: the colours of hers that must stay as they are) */
interface Pic { k: string; w: number; h: number; ax: number; ay: number; tip: [number, number]; root: [number, number]; far: number; d: string }
interface Painted { colours: number[]; own: number[]; pics: Pic[] }
const [mode, weapon, a2, a3] = process.argv.slice(2);
const GROUP = `cleric_anew${SWOLD ? '_swold' : ''}${weapon === 'plain' ? '' : `-${weapon}`}`;
/** A colour as one number: a, r, g, b. */
const argb = (r: number, g: number, b: number, a: number): number => ((a << 24) | (r << 16) | (g << 8) | b) >>> 0;
const rgba = (c: number): [number, number, number, number] => [(c >>> 16) & 255, (c >>> 8) & 255, c & 255, c >>> 24];
if (mode === 'paint') {
  const side = SIDES[Number(a2)] as Side, colours: number[] = [], at = new Map<number, number>(), pics: Pic[] = [], mine = new Set<number>([argb(0x1f, 0x7f, 0x92, 255)]);
  const stands = { stand: poseOf(MOVES.stand, 0), town_stand: poseOf(MOVES.town_stand, 0), hold_on: poseOf(MOVES.hold_on, 0) } as Record<string, ReturnType<typeof poseOf>>;
  for (const [mv, f] of WANT) {
    const p = poseOf(MOVES[mv], f * FR);
    // (the friend's edge of light is half seen through; a list of colours has none such: the tone it has over a dark floor)
    const g = paintCleric(p, side, { weapon: WEAPONS[weapon], rim: null, fit: true, bare: (b) => { for (let i = 0; i < b.d.length; i += 4) if (b.d[i + 3]) mine.add(argb(b.d[i], b.d[i + 1], b.d[i + 2], 255)); } }, f ? stands[mv] : null), px = g.px;
    const W = px.w, H = px.h, d = px.d, own = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) own[k] = d[k * 4 + 3] === 255 ? 1 : 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!own[k] && !d[k * 4 + 3] && (own[k - 1] || own[k + 1] || own[k - W] || own[k + W])) { d[k * 4] = 0x1f; d[k * 4 + 1] = 0x7f; d[k * 4 + 2] = 0x92; d[k * 4 + 3] = 255; } }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= Math.abs(g.ax - x0) % 2; y0 -= Math.abs(g.ay - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, o = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = ((y + y0) * W + x + x0) * 4;
      if (x + x0 >= W || y + y0 >= H || !d[q + 3]) continue;
      const c = argb(d[q], d[q + 1], d[q + 2], d[q + 3]);
      let n = at.get(c);
      if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); }
      o[y * w + x] = n + 1;
    }
    const st = g.st, near = st.near([p.iron[0], p.iron[1], 0]) >= st.near([p.s.pelvis[0], p.s.pelvis[1], 0]);
    pics.push({ k: `${mv}:${f}`, w, h, ax: g.ax - x0, ay: g.ay - y0, tip: [Math.round((g.iron[0] - g.ax) * 5) / 10, Math.round((g.iron[1] - g.ay) * 5) / 10], root: st.at(p.s.handR).slice(0, 2).map((v, i) => Math.round((v - (i ? g.ay : g.ax)) * 5) / 10) as [number, number], far: near ? 0 : 1, d: Buffer.from(o.buffer).toString('base64') });
  }
  mkdirSync(a3, { recursive: true });
  writeFileSync(`${a3}/${weapon}-${a2}.json.gz`, gzipSync(JSON.stringify({ colours, own: [...mine], pics } as Painted)));
  console.log(`${weapon} ${side}: ${pics.length} pictures, ${colours.length} colours`);
} else {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a2}/${weapon}-${s}.json.gz`)).toString()) as Painted);
  // (every picture on a grid of four dots, so that many share one part: a fraction more of dots, a third less of json)
  for (const sd of sides) for (const p of sd.pics) {
    const l = (4 - (p.ax % 4)) % 4, t = (4 - (p.ay % 4)) % 4, w = Math.ceil((p.w + l) / 4) * 4, h = Math.ceil((p.h + t) / 4) * 4, was = Buffer.from(p.d, 'base64'), o = Buffer.alloc(w * h * 2);
    for (let y = 0; y < p.h; y++) was.copy(o, ((y + t) * w + l) * 2, y * p.w * 2, (y + 1) * p.w * 2);
    Object.assign(p, { w, h, ax: p.ax + l, ay: p.ay + t, d: o.toString('base64') });
  }
  // HER COLOURS, 254 at the most: her own as they are; the rest gathered to their nearest, those seen most first (what is see-through among itself)
  const seen = new Map<number, number>();
  for (const sd of sides) for (const p of sd.pics) { const b = Buffer.from(p.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2); for (const n of v) if (n) seen.set(sd.colours[n - 1], (seen.get(sd.colours[n - 1]) ?? 0) + 1); }
  const keep = new Set(sides.flatMap((s) => s.own).filter((c) => seen.has(c))), rest = [...seen.keys()].filter((c) => !keep.has(c));
  const far = (p: readonly number[], q: readonly number[]): number => 2 * (p[0] - q[0]) ** 2 + 4 * (p[1] - q[1]) ** 2 + 3 * (p[2] - q[2]) ** 2 + 9 * (p[3] - q[3]) ** 2;
  const to = new Map<number, number>([...keep].map((c) => [c, c]));
  {
    const room = 254 - keep.size, pts = rest.map((c) => ({ c, v: rgba(c) as number[], n: Math.sqrt(seen.get(c) as number) })).sort((p, q) => q.n - p.n);
    // (each new middle is the colour worst served so far; then they settle)
    const mids: number[][] = pts.length ? [pts[0].v.slice()] : [], near = pts.map((p) => far(p.v, mids[0] ?? p.v));
    while (mids.length < Math.min(room, pts.length)) { let w = 0; pts.forEach((p, i) => { if (near[i] * p.n > near[w] * pts[w].n) w = i; }); if (near[w] === 0) break; mids.push(pts[w].v.slice()); pts.forEach((p, i) => { near[i] = Math.min(near[i], far(p.v, pts[w].v)); }); }
    // (KEEP=<a folder with an earlier bake>: the pane's colours of that bake as they are, so that a move painted anew changes no dot of the others)
    if (process.env.KEEP) {
      const was = (JSON.parse(readFileSync(`${process.env.KEEP}/${GROUP}.json`).toString()).inks as string[]).map((c) => [1, 3, 5, 7].map((i) => (i < c.length ? parseInt(c.slice(i, i + 2), 16) : 255))).filter((v) => v[3] > 0 && !keep.has(argb(v[0], v[1], v[2], v[3])));
      const use = was.map(() => 0);
      for (const p of pts) { let k = 0, d = Infinity; was.forEach((m, i) => { if ((m[3] === 255) !== (p.v[3] === 255)) return; const e = far(m, p.v); if (e < d) { d = e; k = i; } }); use[k] += seen.get(p.c) as number; }
      const stay = was.map((v, i) => ({ v, n: use[i] })).sort((p, q) => q.n - p.n);
      if (stay.length > room) console.log(`  ${stay.length - room} colours of the earlier pane had to go (seen on ${stay.slice(room).map((q) => q.n).join(', ')} dots)`);
      mids.splice(0, mids.length, ...stay.slice(0, room).map((q) => q.v));
    }
    const best = (v: readonly number[]): number => { let k = 0, d = Infinity; mids.forEach((m, i) => { if ((m[3] === 255) !== (v[3] === 255)) return; const e = far(m, v); if (e < d) { d = e; k = i; } }); return k; };
    for (let turn = 0; turn < (process.env.KEEP ? 0 : 12); turn++) { const sum = mids.map(() => [0, 0, 0, 0, 0]); for (const p of pts) { const k = best(p.v); for (let e = 0; e < 4; e++) sum[k][e] += p.v[e] * p.n; sum[k][4] += p.n; } sum.forEach((q, i) => { if (q[4]) mids[i] = mids[i][3] === 255 ? [q[0] / q[4], q[1] / q[4], q[2] / q[4], 255] : q.slice(0, 4).map((x) => x / q[4]); }); }
    let off = 0, all = 0;
    for (const p of pts) { const m = mids[best(p.v)].map(Math.round); to.set(p.c, argb(m[0], m[1], m[2], m[3])); off += Math.max(...[0, 1, 2].map((e) => Math.abs(m[e] - p.v[e]))) * (seen.get(p.c) as number); all += seen.get(p.c) as number; }
    console.log(`  colours: ${keep.size} her own, ${rest.length} of the pane brought to ${mids.length}, off by ${(off / Math.max(1, all)).toFixed(1)} of 255`);
  }
  const cols = [...new Set(to.values())], lum = (c: number): number => { const [r, g, b] = rgba(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
  if (cols.length > 254) throw new Error(`${cols.length} colours`);
  // (each colour's number is about how light it is: whatever looks at the picture without its list sees her in greys)
  const num = new Map<number, number>();
  [...cols].sort((a, b) => lum(a) - lum(b)).reduce((last, c, k) => { const n = Math.min(255 - (cols.length - 1 - k), Math.max(last + 1, Math.round(lum(c)))); num.set(c, n); return n; }, 0);
  const png = (w: number, h: number, d: Uint8Array): any => {
    const pack = (f: number): any => { const L = w + 1, raw = Buffer.alloc(L * h); for (let y = 0; y < h; y++) { raw[y * L] = f; for (let x = 0; x < w; x++) raw[y * L + 1 + x] = (d[y * w + x] - (f === 2 && y ? d[(y - 1) * w + x] : 0)) & 255; } return deflateSync(raw, { level: 9, memLevel: 9 }); };
    const body = [pack(0), pack(2)].sort((a, b) => a.length - b.length)[0];
    const part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
  };
  for (const f of readdirSync(DIR) as string[]) if (new RegExp(`^${GROUP}-(\\d+|(big|fall|habit|town|card|walk)-\\d)\\.png$`).test(f)) unlinkSync(DIR + f);
  const names = Object.keys(LISTS), parts: object[] = [], frames: number[][] = [], packs: any[] = [], sheets: string[] = [];
  const keys = (['dungeon', 'town', 'card'] as const).map((place) => ({ cls: 'cleric', place, vet: false, lens: SIDES.map(() => names.map(() => 0)), at: [] as number[] }));
  const places = (l: List): number[] => (l.card ? [2] : l.town ? [1] : [0]);
  let held = 0, inPacks = 0, bytes = 0, dots = 0, most = 0;
  const lay = (pics: { s: number; p: Pic }[], name: (n: number) => string, maxH: number): { file: string; pos: Map<string, number[]> }[] => {
    // (rows, the tallest first)
    const by = [...pics].sort((a, b) => b.p.h - a.p.h || b.p.w - a.p.w), WIDE = 2048, out: { file: string; pos: Map<string, number[]> }[] = [];
    let i = 0;
    while (i < by.length) {
      const pos = new Map<string, number[]>(), here: { s: number; p: Pic; x: number; y: number }[] = [], shelves: { y: number; h: number; x: number }[] = [];
      let y = 0;
      for (; i < by.length; i++) {
        const { s, p } = by[i];
        let sh = shelves.find((q) => q.x + p.w <= WIDE && q.h >= p.h);
        if (!sh) { if (y + p.h > maxH) break; sh = { y, h: p.h, x: 0 }; shelves.push(sh); y += p.h; }
        here.push({ s, p, x: sh.x, y: sh.y }); pos.set(`${s}|${p.k}`, [sh.x, sh.y, p.w, p.h]); sh.x += p.w;
      }
      const W = Math.max(...shelves.map((q) => q.x)), H = y, sheet = new Uint8Array(W * H);
      for (const { s, p, x, y: Y } of here) { const rb = Buffer.from(p.d, 'base64'), raw = new Uint16Array(rb.buffer, rb.byteOffset, rb.length / 2), c = sides[s].colours; for (let r = 0; r < p.h; r++) for (let q = 0; q < p.w; q++) { const v = raw[r * p.w + q]; if (v) sheet[(Y + r) * W + x + q] = num.get(to.get(c[v - 1]) as number) as number; } }
      const file = name(out.length), b = png(W, H, sheet);
      writeFileSync(DIR + file, b); bytes += b.length; dots += W * H; most = Math.max(most, W * H); out.push({ file, pos });
    }
    return out;
  };
  const partAt = new Map<string, number>();
  const partOf = (p: Pic): number => { const k = [p.w, p.h, p.ax, p.ay].join(), was = partAt.get(k); if (was !== undefined) return was; partAt.set(k, parts.length); parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, aura: { x: p.ax / 2, y: p.ay / 2 - 15, r: 23, color: '#28dcf0', a: 0.2 } }); return parts.length - 1; };
  const pick = (s: number, ks: Set<string>): { s: number; p: Pic }[] => sides[s].pics.filter((p) => ks.has(p.k)).map((p) => ({ s, p }));
  // what she holds
  const mine = names.filter((n) => !LISTS[n].pack), need = new Set(mine.flatMap((n) => LISTS[n].of.map((k) => k.join(':'))));
  const idx = new Map<string, number>();
  lay(SIDES.flatMap((_, s) => pick(s, need)), (n) => `${GROUP}-${n}.png`, 1024).forEach(({ file, pos }, n) => { sheets.push(file); for (const [k, [x, y, w, h]] of pos) { const [s, key] = k.split('|'); idx.set(k, frames.length); frames.push([n, x, y, w, h, partOf(sides[Number(s)].pics.find((p) => p.k === key) as Pic)]); } });
  held = dots;
  for (const n of mine) SIDES.forEach((_, s) => LISTS[n].of.forEach((k, i) => { const key = keys[0]; key.lens[s][names.indexOf(n)]++; key.at.push(s, names.indexOf(n), i, idx.get(`${s}|${k.join(':')}`) as number); }));
  // what is taken in as it is shown
  const PACKS = ['ward', 'struck', 'big', 'fall', 'habit', 'town', 'card', 'walk'];
  for (const [n, l] of Object.entries(LISTS)) if (l.pack && !PACKS.includes(l.pack)) throw new Error(`${n}: no pack is made called ${l.pack}`);
  for (const pk of PACKS) {
    const ls = names.filter((n) => LISTS[n].pack === pk), ks = new Set(ls.flatMap((n) => LISTS[n].of.map((k) => k.join(':'))));
    if (!ls.length) continue;
    SIDES.forEach((_, s) => {
      if (pk === 'card' && s) return;
      const [{ file, pos }, more] = lay(pick(s, ks), () => `${GROUP}-${pk}-${s}.png`, 4096);
      if (more) throw new Error(`${pk} ${s}: more than one sheet`);
      const order = [...pos.keys()], own = order.map((k) => [...(pos.get(k) as number[]), partOf(sides[s].pics.find((p) => p.k === k.split('|')[1]) as Pic)]), at: number[] = [];
      for (const n of ls) LISTS[n].of.forEach((k, i) => { for (const key of places(LISTS[n])) { keys[key].lens[s][names.indexOf(n)]++; at.push(key, s, names.indexOf(n), i, order.indexOf(`${s}|${k.join(':')}`)); } });
      packs.push({ name: `${pk}:${s}`, sheet: file, frames: own, at });
    });
  }
  inPacks = dots - held;
  // (in town she has her own standing and walk; nothing else of hers is shown there but the end of a move: it is the dungeon's)
  const lists = Object.fromEntries(names.map((n, at) => { const l = LISTS[n], pic = (s: number, k: [string, number]): Pic => sides[s].pics.find((p) => p.k === k.join(':')) as Pic; return [n, { at, n: l.of.length, fps: 30, secs: l.of.length / 30, ...(l.hit !== undefined ? { hit: Math.round((l.hit / 30) * 1000) / 1000, hit_picture: l.hit } : {}), ...(l.loop !== undefined ? { loop: l.loop / 30 } : {}), ...(l.stride ? { stride: l.stride } : {}),
    tip: SIDES.map((_, s) => l.of.map((k) => pic(s, k).tip)), ...(/^(tap|big)/.test(n) ? { root: SIDES.map((_, s) => l.of.map((k) => pic(s, k).root)) } : {}), behind: SIDES.map((_, s) => l.of.map((k) => pic(s, k).far).join('')) }]; }));
  const hex = (c: number): string => { const [r, g, b, a] = rgba(c); return '#' + [r, g, b, ...(a === 255 ? [] : [a])].map((v) => v.toString(16).padStart(2, '0')).join(''); };
  const list = (f: (c: number) => number): string[] => { const o = new Array(256).fill('#00000000'); for (const c of cols) o[num.get(c) as number] = hex(c >>> 24 === 255 ? (f(c & 0xffffff) | 0xff000000) >>> 0 : c); return o; };
  const inks_of = Object.fromEntries(ELEMENTS.map((e) => { const turn = recolours(e); return [e, [0, 1].map((by) => { const cool = coalColours(by); return list((c) => { const q = keep.has((c | 0xff000000) >>> 0) ? cool.get(c) ?? c : c; return keep.has((c | 0xff000000) >>> 0) ? turn.get(q) ?? q : c; }); })]; }));
  void COALS;
  const json = JSON.stringify({ group: GROUP, sheets, frames, parts, keys, names: Object.fromEntries(names.map((n, i) => [n, i])), packs, lists, inks: inks_of.light[0], inks_of });
  writeFileSync(`${DIR}${GROUP}.json`, json);
  const mb = (n: number): string => (n / 1048576).toFixed(2);
  console.log(`${GROUP}: ${frames.length + packs.reduce((n, p) => n + p.frames.length, 0)} pictures, ${cols.length} colours; held ${sheets.length} sheets ${mb(held)} MB of dots, packs ${packs.length} sheets ${mb(inPacks)} MB of dots (all of them), biggest sheet ${mb(most)} MB; files ${mb(bytes)} MB and ${mb(json.length)} MB of json`);
  void existsSync;
}
