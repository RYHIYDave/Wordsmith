// THE WARRIOR'S ROLL, BIG MOVES AND NEW BLOWS, BAKED: one byte a dot, its place in the file's list `inks` (0: nothing), laid out as godot/scripts/baked_hero.gd reads
// a hero (taps, roll and being struck always held; the hold, the big move and the fall in packs, one a side, let go of), the lists by name (`names`, `lists`).
//   warrior_moves, warrior-axe_moves, warrior-hammer_moves     his plain sword, axe and hammer: whole
//   <any of his 13 unique weapons>_moves                        only the dots that are not as with the plain one, on sheets laid out the same (gray: the place in the
//                                                               same list, 0 cleared; alpha: whether it is another): godot/assets/heroes/warrior_moves_look.gd lays them on
// WITHOUT the sweep behind the blade: the blade's way goes out as numbers, warrior_moves_paths.json, in the form of tools/swing_paths.ts (art/attacks-anew-2).
//   npx tsx tools/warrior_moves_big_bake.ts paint <sword|axe|hammer> <side 0-7> <dir>       (24 jobs; four at once)
//   npx tsx tools/warrior_moves_big_bake.ts join <sword|axe|hammer> <dir>                   the files; <dir>/<group>_moves.txt: what each picture must be
//   npx tsx tools/warrior_moves_big_bake.ts paths <table.md>                                the paths, and the table for who builds him in
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { CANVAS3, viewOf } from '../src/art/skin';
import { WARRIOR_ANEW, WA_TAILS } from '../src/art/warrior_anew';
import { BIG } from '../src/art/warrior_moves_anew_big';
import { GREAT_BLADE, add, isEmpty, mul, paintBig, posed, take, wider } from '../src/art/warrior_moves_anew_kit';
import type { Arm, BigMove, Skin } from '../src/art/warrior_moves_anew_kit';
import { UNITS_PER_TILE } from '../src/art/moves3';
import { onTake } from '../src/art/warrior_up_weapons';
import { SWORD_SKIN_LIST } from '../src/art/sword_skins';
import { AXE_SKIN_LIST, HAMMER_SKIN_LIST } from '../src/art/heavy_skins';
import { WU_SPIN } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: any;
const DIR = 'godot/assets/heroes/', SIDES: WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const GROUPS: [string, Arm, Skin | undefined][] = [
  ...['', 'millstone', 'windcutter', 'undertow', 'barndoor', 'whettededge'].map((id, i): [string, Arm, Skin | undefined] => [id ? `warrior-${id}` : 'warrior', 'sword', i ? SWORD_SKIN_LIST[i] : undefined]),
  ...['axe', 'gyre', 'redtithe', 'widowfall', 'rotaxe'].map((id, i): [string, Arm, Skin | undefined] => [`warrior-${id}`, 'axe', i ? AXE_SKIN_LIST[i] : undefined]),
  ...['hammer', 'deathknell', 'deadweight', 'starbreaker', 'tenderizer'].map((id, i): [string, Arm, Skin | undefined] => [`warrior-${id}`, 'hammer', i ? HAMMER_SKIN_LIST[i] : undefined]),
];
/** His lists, their numbers the same for every weapon; the pack each is in ('' : always held). */
const LISTS: [string, string][] = [['tap1', ''], ['tap2', ''], ['tap3', ''], ['hold', 'hold'], ['hold_on', 'hold'], ['hold_end', 'hold'], ['roll', ''], ['big_in', 'big'], ['big_1', 'big'], ['big_2', 'big'], ['big_3', 'big'], ['big_on', 'big'], ['big_on_l', 'big'], ['big_on_r', 'big'], ['big_go', 'big'], ['big_end', 'big'], ['big_slam', 'big'], ['struck_f', ''], ['struck_b', ''], ['fall', 'fall']];
const count = (m: BigMove): number => (m.round ? m.n : m.n + 1);
/** Which picture is shown for picture `i`: where he hardly moves one does for two or three. */
function shown(n: string, i: number, m: BigMove): number {
  const every = (a: number, k: number): number => Math.min(m.n, a + Math.floor((i - a) / k) * k);
  if (n.startsWith('tap')) return i <= 14 ? i : i < 21 ? every(14, 2) : i < 30 ? every(20, 3) : every(29, 2);
  if (n === 'hold' && m.n > 40) return i <= 21 ? i : i < 31 ? every(21, 3) : every(30, 2);
  if (n === 'hold') return i <= 15 ? i : every(15, 2);
  if (n === 'hold_on') return every(0, 3);
  if (/^big_[123]$/.test(n)) return every(0, 2);
  if (n === 'big_end') return i <= 5 ? i : every(5, 2);
  if (n === 'big_slam') return i <= 16 ? i : every(16, 2);
  if (n === 'fall') return i > 62 ? every(62, 6) : every(0, 3);
  return i;
}

function png(w: number, h: number, d: Uint8Array, alpha: boolean): Uint8Array {
  const part = (t: string, b: Uint8Array): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); Buffer.from(b).copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const s = w * (alpha ? 2 : 1), raw = new Uint8Array((s + 1) * h), ih = Buffer.alloc(13);
  for (let y = 0; y < h; y++) raw.set(d.subarray(y * s, (y + 1) * s), y * (s + 1) + 1);
  ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = alpha ? 4 : 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 9, memLevel: 9 })), part('IEND', Buffer.alloc(0))]);
}
/** A picture: its list, which of it, its box, its numbers; and where its dots begin (all the weapons' one after another, four bytes each). */
interface Pic { pack: string; list: number; f: number; w: number; h: number; part: object; at: number }
const PACKS = ['', 'hold', 'big', 'fall', 'town'];
const listsOf = (arm: Arm, pack: string): [number, BigMove, string][] => (pack === 'town' ? [[LISTS.findIndex(([n]) => n === 'roll'), BIG[arm].town_roll, 'roll']] : LISTS.flatMap(([n, q], i): [number, BigMove, string][] => (q === pack && BIG[arm][n] ? [[i, BIG[arm][n], n]] : [])));
const as = (pack: string, n: string, i: number, m: BigMove): number => (pack === 'town' ? i : shown(n, i, m));

function paint(arm: Arm, s: number, dir: string): void {
  const side = SIDES[s], t0 = Date.now(), skins = GROUPS.filter((g) => g[1] === arm).map((g) => g[2]), pics: Pic[] = [], bins: Uint8Array[] = [], W = 256;
  paintWithoutCanvas(); wider(); WARRIOR_ANEW.on = true; mkdirSync(dir, { recursive: true });
  let at = 0;
  const r = (v: number, k: number): number => Math.round(v * k) / k;
  for (const pack of PACKS) for (const [list, m, n] of listsOf(arm, pack)) for (const f of new Set(Array.from({ length: count(m) }, (_, i) => as(pack, n, i, m)))) {
    const all = skins.map((k) => paintBig(m, f, side, k, false)), src = all.map((p) => new Uint32Array(p.px.d.buffer, p.px.d.byteOffset, W * CANVAS3.h)), p = all[0], ax = p.ax, ay = CANVAS3.ay, up = 2 * Math.round((m.lift?.(f) ?? 0) / 2);
    // (one box for all his weapons)
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (const d of src) for (let y = 0; y < CANVAS3.h; y++) for (let x = 0; x < W; x++) if (d[y * W + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === CANVAS3.h - 1) throw new Error(`cut off by its canvas: ${m.name} ${side} ${f}`);
    x0 -= Math.abs(ax - x0) % 2; y0 -= Math.abs(ay - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2;
    const out = posed(m, f).q.out, a = out >= 0.98 ? 0 : 0.2 * (1 - out);
    const part = { w: w / 2, h: h / 2, ax: (ax - x0) / 2, ay: (ay - y0 + up) / 2, density: 2, ...(a > 0 ? { aura: { x: (ax - x0 + (['frontL', 'sideL', 'backL'].includes(side) ? 4 : -4)) / 2, y: (ay - y0 - 30) / 2, r: 23, color: '#28dcf0', a: r(a, 100) } } : {}), tails: (p.tails ?? []).map((t) => ({ id: t.id, x: r((t.x - x0) / 2, 4), y: r((t.y - y0) / 2, 4), over: t.over })) };
    pics.push({ pack, list, f, w, h, part, at });
    for (const d of src) { const px = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = d[(y + y0) * W + x + x0]; px[y * w + x] = v >>> 24 ? v : 0; } bins.push(new Uint8Array(px.buffer)); at += w * h * 4; }
  }
  writeFileSync(`${dir}/${arm}-${s}.json`, JSON.stringify(pics)); writeFileSync(`${dir}/${arm}-${s}.bin.gz`, gzipSync(Buffer.concat(bins), { level: 1 }));
  console.log(`${arm} ${side}: ${pics.length} pictures of ${skins.length} weapons, ${Math.round((Date.now() - t0) / 1000)} s`);
}

function join(arm: Arm, dir: string): void {
  const his = GROUPS.filter((g) => g[1] === arm).map((g) => `${g[0]}_moves`), V = his.length, sides = SIDES.map((_, s) => { const b = gunzipSync(readFileSync(`${dir}/${arm}-${s}.bin.gz`)); return { pics: JSON.parse(String(readFileSync(`${dir}/${arm}-${s}.json`))) as Pic[], d: new Uint32Array(new Uint8Array(b).buffer) }; });
  for (const f of readdirSync(DIR)) if (his.some((g) => f.startsWith(`${g}-`) || f === `${g}.json`)) unlinkSync(DIR + f);
  // THE LIST: the colours of all his weapons of a kind; over 255, the rarest go to the nearest
  const many = new Map<number, number>();
  for (const q of sides) for (const c of q.d) if (c) many.set(c, (many.get(c) ?? 0) + 1);
  const order = [...many].sort((a, b) => b[1] - a[1]).map((c) => c[0]), kept = order.slice(0, 255), no = new Map<number, number>([[0, 0]]), b4 = (c: number): number[] => [c & 255, (c >> 8) & 255, (c >> 16) & 255, c >>> 24];
  kept.forEach((c, i) => no.set(c, i + 1));
  let lost = 0;
  for (const c of order.slice(255)) { const v = b4(c), near = kept.reduce((p, q) => { const e = (k: number): number => b4(k).reduce((s, x, i) => s + (x - v[i]) ** 2, 0); return e(q) < e(p) ? q : p; }); no.set(c, no.get(near) as number); lost += many.get(c) as number; }
  const inks = ['#00000000', ...kept.map((c) => `#${b4(c).map((v) => v.toString(16).padStart(2, '0')).join('')}`)];
  const parts: object[] = [], partNo = new Map<string, number>(), sheets: string[] = [], frames: number[][] = [], packs: object[] = [], at: number[] = [], M = BIG[arm], sure = his.map((): string[] => []), looks = his.map((): Record<string, string> => ({}));
  let held = 0, most = 0, pack1 = 0; const bytes = his.map(() => 0);
  sides.forEach(({ pics, d }, s) => PACKS.forEach((pack) => {
    const own = pics.filter((p) => p.pack === pack);
    if (!own.length) return;
    const nums = own.map((p) => { const t = p.part as { tails: { x: number; y: number }[] }; for (const q of t.tails) { q.x = Math.round(q.x * 2) / 2; q.y = Math.round(q.y * 2) / 2; } // (his pool of light, `aura`, is where it always is, but as he falls or leaps: warrior_moves_look.gd puts it back)
      const { aura, ...rest } = p.part as { ax: number; ay: number; aura?: { x: number; y: number; a: number } }, usual = aura && aura.a === 0.2 && aura.y === rest.ay - 15, part = usual ? { ...rest, ...(aura.x > rest.ax ? { left: 1 } : {}) } : { ...rest, aura: aura ?? null };
      const k = JSON.stringify(part); let n = partNo.get(k); if (n === undefined) { partNo.set(k, (n = parts.length)); parts.push(part); } return n; });
    const area = own.reduce((a, p) => a + p.w * p.h, 0), WIDE = Math.min(2048, Math.max(256, Math.ceil(Math.sqrt(area) / 16) * 20)), pos: [number, number][] = [];
    let x = 0, y = 0, tall = 0, wide = 0;
    for (const { p, n } of own.map((p, n) => ({ p, n })).sort((a, b) => b.p.h - a.p.h)) { if (x + p.w > WIDE) { x = 0; y += tall; tall = 0; } pos[n] = [x, y]; x += p.w; wide = Math.max(wide, x); tall = Math.max(tall, p.h); }
    const H = y + tall, where = `${pack ? `${pack}-` : ''}${s}.png`, plain = new Uint8Array(wide * H), id = new Map(own.map((p, n) => [`${p.list}:${p.f}`, n]));
    if (H > 4096) throw new Error('a sheet over 4,096 dots');
    his.forEach((g, v) => {
      const other = new Uint8Array(v ? wide * H * 2 : 0);
      own.forEach((p, n) => { const [X, Y] = pos[n], o = p.at / 4 + v * p.w * p.h; for (let r = 0; r < p.h; r++) for (let q = 0; q < p.w; q++) { const c = no.get(d[o + r * p.w + q]) as number, k = (Y + r) * wide + X + q; if (!v) plain[k] = c; else if (plain[k] !== c) { other[k * 2] = c; other[k * 2 + 1] = 255; } } });
      const b = v ? png(wide, H, other, true) : png(wide, H, plain, false);
      writeFileSync(`${DIR}${g}-${where}`, b); bytes[v] += b.length; looks[v][`${his[0]}-${where}`] = `${g}-${where}`;
    });
    const lists = listsOf(arm, pack), to: number[][] = [];
    for (const [li, m, n] of lists) for (let i = 0; i < count(m); i++) {
      const k = id.get(`${li}:${as(pack, n, i, m)}`) as number, p = own[k], q = p.part as { ax: number; ay: number };
      to.push([li, i, k]);
      his.forEach((_, v) => { const o = p.at / 4 + v * p.w * p.h, c = Uint8Array.from(d.subarray(o, o + p.w * p.h), (z) => no.get(z) as number); sure[v].push(`${pack === 'town' ? 'town' : 'dungeon'} ${s} ${li} ${i} ${p.w} ${p.h} ${crc32(c) >>> 0} ${q.ax} ${q.ay}`); });
    }
    if (!pack) { const f0 = frames.length; sheets.push(`${his[0]}-${where}`); held += wide * H; own.forEach((p, n) => frames.push([sheets.length - 1, ...pos[n], p.w, p.h, nums[n]])); for (const [li, i, k] of to) at.push(s, li, i, f0 + k); }
    else { if (pack === 'big') most = Math.max(most, wide * H); else pack1 = Math.max(pack1, wide * H); packs.push({ name: `${pack}:${s}`, sheet: `${his[0]}-${where}`, frames: own.map((p, n) => [...pos[n], p.w, p.h, nums[n]]), at: to.flatMap(([li, i, k]) => [pack === 'town' ? 1 : 0, s, li, i, k]) }); }
  }));
  const has = LISTS.map(([n]) => !!M[n]), lens = SIDES.map(() => LISTS.map(([n], i) => (has[i] ? count(M[n]) : 0))), townLens = SIDES.map(() => LISTS.map(([n]) => (n === 'roll' ? 13 : 0)));
  const lists = Object.fromEntries(LISTS.flatMap(([n], i) => (has[i] ? [[n, { at: i, n: count(M[n]), fps: 30, ...(M[n].hit !== undefined ? { hit: Math.round(((M[n].hit as number) / 30) * 1000) / 1000 } : {}), ...(M[n].round ? { loop: 0 } : {}) }]] : [])));
  const json = his.map((g, v) => JSON.stringify(v ? { of: his[0], looks: looks[v] } : { group: g, sheets, frames, parts, keys: [{ cls: 'warrior', place: 'dungeon', vet: false, lens, at }, { cls: 'warrior', place: 'town', vet: false, lens: townLens, at: [] }], packs, names: Object.fromEntries(Object.entries(lists).map(([n, l]) => [n, (l as { at: number }).at])), lists, inks, tails: WA_TAILS }));
  his.forEach((g, v) => { writeFileSync(`${DIR}${g}.json`, json[v]); writeFileSync(`${dir}/${g}.txt`, sure[v].join('\n')); });
  const mb = (v: number): string => (v / 1048576).toFixed(2);
  console.log(`BAKED ${arm}: ${sides.reduce((a, q) => a + q.pics.length, 0)} pictures, ${V} weapons, ${many.size} colours (${lost} dots of ${[...many.values()].reduce((a, b) => a + b, 0)} given the nearest of 255); always held ${mb(held)} MB, a side's big move ${mb(most)} MB, its hold or fall ${mb(pack1)} MB; on disk ${his.map((g, v) => `${g} ${mb(bytes[v] + json[v].length)}`).join(', ')}: ${mb(bytes.reduce((a, b) => a + b, 0) + json.reduce((a, b) => a + b.length, 0))} MB`);
}

function paths(table: string): void {
  // THE WEAPON'S WAY, eight times a picture, in the figure's own room (x forward, y to his left, z up): root, tip, the middle of his chest
  const AT: Record<string, [string, [number, number], number, number?][]> = {
    sword: [['big_go', [1, 8], 2, 1], ['big_slam', [14, 16], 15]],
    axe: [['tap1', [9, 13], 10], ['tap2', [9, 14], 10], ['tap3', [9, 14], 10], ['hold', [10, 11], 11], ['hold_end', [1, 9], 0], ['big_go', [10, 12], 12]],
    hammer: [['tap1', [12, 16], 13], ['tap2', [12, 18], 13], ['tap3', [12, 14], 13], ['hold', [6, 13], 19], ['hold', [18, 20], 19]],
  };
  const out: Record<string, unknown> = {}, rows: string[] = [], r1 = (v: number): number => Math.round(v * 10) / 10;
  for (const arm of ['sword', 'axe', 'hammer'] as const) {
    const clips: Record<string, unknown> = {}, t = arm === 'sword' ? null : take(arm);
    let far: [number, number] = [t?.top ?? 0, 0];
    if (t) for (const e of t.edges) for (const [x, y] of e) if (x + Math.abs(y) > far[0] + Math.abs(far[1])) far = [x, y];
    const ends = (m: BigMove, f: number): V3[] => { const p = posed(m, f), up = m.lift?.(f) ?? 0; return (p.placed && t ? [onTake(p.placed, [t.top * 0.45, 0, 0]), onTake(p.placed, [far[0], far[1], 0]), p.s.neck] : [add(p.s.handR, mul(p.s.point, 3.5)), add(p.s.handR, mul(p.s.point, 1.3 + GREAT_BLADE)), p.s.neck]).map((v): V3 => [v[0], v[1], v[2] + up]); };
    for (const [n, [a, z], hit, thrust] of AT[arm]) {
      const m = BIG[arm][n], p: number[] = [];
      for (let k = -8; k <= (z - a) * 8; k++) for (const v of ends(m, Math.max(0, a + k / 8))) p.push(...v.map(r1));
      const clip = { list: LISTS.findIndex(([q]) => q === n), n: count(m), sub: 8, at: [a, z], hit, ...(thrust === undefined ? {} : { thrust }), p };
      clips[clips[n] ? `${n}_2` : n] = clip;
    }
    out[arm] = clips;
    for (const [i, [n]] of LISTS.entries()) {
      const m = BIG[arm][n];
      if (!m) continue;
      const tips = m.hit === undefined || isEmpty(m, m.hit) ? '' : (() => { const e = ends(m, m.hit as number)[1]; return `${r1(e[0])}, ${r1(e[1])}, ${r1(e[2])}`; })();
      const next: Record<string, number> = { tap1: 28, tap2: 28, tap3: 28 };
      rows.push(`| ${arm} | ${n} | ${i} | ${count(m)} | ${(count(m) / 30).toFixed(2)}${m.round ? ', round' : ''} | ${m.hit ?? ''} | ${m.hit === undefined ? '' : (m.hit / 30).toFixed(3)} | ${next[n] ?? ''} | ${tips} | ${LISTS[i][1] || 'held'} |`);
    }
  }
  const cam = viewOf('front').rows.map((r) => r.map((v) => Number(v.toFixed(5)))), spin = SIDES.map((s) => (WU_SPIN as Record<string, { spin: number }>)[s].spin);
  writeFileSync(`${DIR}warrior_moves_paths.json`, JSON.stringify({ tile: Number(UNITS_PER_TILE.toFixed(4)), cam, spin, weapons: out }));
  writeFileSync(table, `| weapon | list | its number | pictures | seconds at 30 | the blow in picture | at second | next may begin at | the weapon's point then (forward, to his left, up; picture dots) | kept |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  console.log(`paths and table: ${rows.length} lists`);
}

const [what, a1, a2, a3] = process.argv.slice(2);
if (what === 'paths') paths(a1);
else if (what === 'paint') paint(a1 as Arm, Number(a2), a3);
else if (what === 'join') join(a1 as Arm, a2);
