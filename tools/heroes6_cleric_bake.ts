// THE CLERIC BAKED FOR THE GAME, one byte a dot, laid out as godot/scripts/heroes/six_art.gd reads a new hero (baked_hero.gd's sheets, frames, parts, keys and
// packs; `lists` by their names; `inks`, the list of colours).      npx tsx tools/heroes6_cleric_bake.ts paint <weapon> <side 0-7> <dir>
//                                                                    npx tsx tools/heroes6_cleric_bake.ts join <weapon> <dir>        (tools/heroes6_cleric_bake.sh: all)
//   godot/assets/heroes/cleric_anew.json, -N.png            what she holds all the time: standing, running, the three swings, the ward, the roll, struck
//   godot/assets/heroes/cleric_anew-<pack>-<side>.png       taken in as it is shown and let go: her big move, her end, her two habits, the town
//   cleric_anew-star, -flanges, -bones                  the same with another flail
// HER COLOURS: `inks` is the plain list (cyan, the coals as bright as they are painted). `inks_of`: for each element (light, ember, frost, storm) five lists, the
// coals from low (0) over as painted (3) to white (4): the same pictures under another list is all that "the longer she fights, the brighter" needs.
// @ts-ignore
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { COALS, ELEMENTS, SIDES, WEAPONS, coalColours, paintCleric, recolours } from '../src/art/heroes6/cleric_anew';
import type { Side } from '../src/art/heroes6/cleric_anew';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
declare const process: { argv: string[] };
declare const Buffer: any;
const DIR = 'godot/assets/heroes/';
/** Which picture is shown for picture `i` (a list stays as long as it is; where the eye does not miss them a picture is shown twice). */
const twice = (i: number): number => i - (i % 2), slow = (i: number): number => i - (i % 4), as = (i: number): number => i, // (the three spare flails: fewer in their slow moments, or all four are too much for the disk)
  spare = process.argv[3] !== 'plain', still = spare ? slow : twice, late = (i: number): number => { const from = spare ? 9 : 13; return i < from ? i : from + twice(i - from); };
interface List { of: [string, number][]; loop?: number; hit?: number; stride?: number; town?: boolean; card?: boolean; pack?: string }
const all = (m: string, shown: (i: number) => number = as, n = MOVES[m].frames): [string, number][] => Array.from({ length: n }, (_, i) => [m, shown(i)]);
// (standing: breathing in and out are the same pictures)
const breath = (m: string): [string, number][] => all(m, (i) => slow(i <= 30 ? i : 60 - i));
export const LISTS: Record<string, List> = {
  stand: { of: breath('stand'), loop: 0 },
  stand2: { of: all('stand_coals', still), pack: 'habit' }, stand3: { of: all('stand_chain', still), pack: 'habit' },
  run: { of: all('run'), loop: 0, stride: 1.69 },
  tap1: { of: all('tap1', late), hit: 8 }, tap2: { of: all('tap2', late), hit: 8 }, tap3: { of: all('tap3', late), hit: 8 },
  hold: { of: all('hold'), hit: 4 }, hold_on: { of: [...all('hold', as, 8), ...all('hold_on', (i) => twice(i <= 10 ? i : 20 - i))], loop: 8 }, hold_end: { of: all('hold_end', (i) => (i < 7 ? i : twice(i))), hit: 4 },
  roll: { of: all('roll', as, 13) },
  big_in: { of: all('big_in', spare ? twice : as, 24), pack: 'big' }, big_1: { of: all('big_1'), loop: 0, pack: 'big' }, big_2: { of: [...all('big_2in'), ...all('big_2')], loop: 12, pack: 'big' }, big_3: { of: [...all('big_3in'), ...all('big_3')], loop: 12, pack: 'big' },
  big_go: { of: all('big_go'), hit: 9, pack: 'big' }, big_end: { of: all('big_end', twice), pack: 'big' },
  struck_f: { of: all('struck_f') }, struck_b: { of: all('struck_b') },
  fall: { of: all('fall', (i) => (i < (spare ? 14 : 30) ? i : i < 30 ? twice(i) : i < 72 ? slow(i) : twice(i))), pack: 'fall' },
  town_stand: { of: breath('town_stand'), loop: 0, town: true, pack: 'town' }, town_walk: { of: all('town_walk', spare ? twice : as), loop: 0, stride: 1.02, town: true, pack: 'town' },
  card: { of: [...breath('stand'), ...all('stand_coals', still), ...breath('stand')], loop: 0, card: true, pack: 'card' },
};
/** What is painted: each picture once. */
const WANT = [...new Map(Object.values(LISTS).flatMap((l) => l.of).map((k) => [k.join(':'), k])).values()];
interface Pic { k: string; w: number; h: number; ax: number; ay: number; tip: [number, number]; far: number; d: string }
interface Painted { colours: number[]; pics: Pic[] }
const [mode, weapon, a2, a3] = process.argv.slice(2);
const GROUP = weapon === 'plain' ? 'cleric_anew' : `cleric_anew-${weapon}`;
const rgb = (c: number): [number, number, number] => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
if (mode === 'paint') {
  const side = SIDES[Number(a2)] as Side, colours: number[] = [], at = new Map<number, number>(), pics: Pic[] = [];
  const stands = { stand: poseOf(MOVES.stand, 0), town_stand: poseOf(MOVES.town_stand, 0), hold_on: poseOf(MOVES.hold_on, 0) } as Record<string, ReturnType<typeof poseOf>>;
  for (const [mv, f] of WANT) {
    const p = poseOf(MOVES[mv], f * FR);
    // (the friend's edge of light is half seen through; a list of colours has none such: the tone it has over a dark floor)
    const g = paintCleric(p, side, { weapon: WEAPONS[weapon], heat: mv === 'fall' || mv === 'stand_coals' ? Math.min(2.4, p.heat * 1.4) : 2.2, rim: null, fit: true }, f ? stands[mv] : null), px = g.px;
    const W = px.w, H = px.h, d = px.d, own = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) own[k] = d[k * 4 + 3] ? 1 : 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (!own[k] && (own[k - 1] || own[k + 1] || own[k - W] || own[k + W])) { d[k * 4] = 0x1f; d[k * 4 + 1] = 0x7f; d[k * 4 + 2] = 0x92; d[k * 4 + 3] = 255; } }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= Math.abs(g.ax - x0) % 2; y0 -= Math.abs(g.ay - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, o = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const q = ((y + y0) * W + x + x0) * 4;
      if (x + x0 >= W || y + y0 >= H || !d[q + 3]) continue;
      const c = (d[q] << 16) | (d[q + 1] << 8) | d[q + 2];
      let n = at.get(c);
      if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); }
      if (n > 253) throw new Error('over 254 colours');
      o[y * w + x] = n + 1;
    }
    const st = g.st, near = st.near([p.iron[0], p.iron[1], 0]) >= st.near([p.s.pelvis[0], p.s.pelvis[1], 0]);
    pics.push({ k: `${mv}:${f}`, w, h, ax: g.ax - x0, ay: g.ay - y0, tip: [Math.round((g.iron[0] - g.ax) * 5) / 10, Math.round((g.iron[1] - g.ay) * 5) / 10], far: near ? 0 : 1, d: Buffer.from(o).toString('base64') });
  }
  mkdirSync(a3, { recursive: true });
  writeFileSync(`${a3}/${weapon}-${a2}.json.gz`, gzipSync(JSON.stringify({ colours, pics } as Painted)));
  console.log(`${weapon} ${side}: ${pics.length} pictures, ${colours.length} colours`);
} else {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a2}/${weapon}-${s}.json.gz`)).toString()) as Painted);
  // (every picture on a grid of four dots, so that many share one part: a fraction more of dots, a third less of json)
  for (const sd of sides) for (const p of sd.pics) {
    const l = (4 - (p.ax % 4)) % 4, t = (4 - (p.ay % 4)) % 4, w = Math.ceil((p.w + l) / 4) * 4, h = Math.ceil((p.h + t) / 4) * 4, was = Buffer.from(p.d, 'base64'), o = Buffer.alloc(w * h);
    for (let y = 0; y < p.h; y++) was.copy(o, (y + t) * w + l, y * p.w, (y + 1) * p.w);
    Object.assign(p, { w, h, ax: p.ax + l, ay: p.ay + t, d: o.toString('base64') });
  }
  const cols = [...new Set(sides.flatMap((s) => s.colours))], lum = (c: number): number => { const [r, g, b] = rgb(c); return 0.3 * r + 0.59 * g + 0.11 * b; };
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
  for (const f of readdirSync(DIR) as string[]) if (new RegExp(`^${GROUP}-(\\d+|(big|fall|habit|town|card)-\\d)\\.png$`).test(f)) unlinkSync(DIR + f);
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
      for (const { s, p, x, y: Y } of here) { const raw = Buffer.from(p.d, 'base64'), c = sides[s].colours; for (let r = 0; r < p.h; r++) for (let q = 0; q < p.w; q++) { const v = raw[r * p.w + q]; if (v) sheet[(Y + r) * W + x + q] = num.get(c[v - 1]) as number; } }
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
  for (const pk of ['big', 'fall', 'habit', 'town', 'card']) {
    const ls = names.filter((n) => LISTS[n].pack === pk), ks = new Set(ls.flatMap((n) => LISTS[n].of.map((k) => k.join(':'))));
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
    tip: SIDES.map((_, s) => l.of.map((k) => pic(s, k).tip)), behind: SIDES.map((_, s) => l.of.map((k) => pic(s, k).far).join('')) }]; }));
  const hex = (c: number): string => '#' + c.toString(16).padStart(6, '0');
  const list = (f: (c: number) => number): string[] => { const o = new Array(256).fill('#00000000'); for (const c of cols) o[num.get(c) as number] = hex(f(c)); return o; };
  const inks_of = Object.fromEntries(ELEMENTS.map((e) => { const turn = recolours(e); return [e, [0, 1, 2, 3, 4].map((heat) => { const cool = coalColours(heat - 3); return list((c) => { const q = cool.get(c) ?? c; return turn.get(q) ?? q; }); })]; }));
  void COALS;
  const json = JSON.stringify({ group: GROUP, sheets, frames, parts, keys, names: Object.fromEntries(names.map((n, i) => [n, i])), packs, lists, inks: inks_of.light[3], inks_of });
  writeFileSync(`${DIR}${GROUP}.json`, json);
  const mb = (n: number): string => (n / 1048576).toFixed(2);
  console.log(`${GROUP}: ${frames.length + packs.reduce((n, p) => n + p.frames.length, 0)} pictures, ${cols.length} colours; held ${sheets.length} sheets ${mb(held)} MB of dots, packs ${packs.length} sheets ${mb(inPacks)} MB of dots (all of them), biggest sheet ${mb(most)} MB; files ${mb(bytes)} MB and ${mb(json.length)} MB of json`);
  void existsSync;
}
