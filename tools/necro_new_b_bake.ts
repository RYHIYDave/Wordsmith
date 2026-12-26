// THE NEW NECROMANCER AND HER DEAD BAKED FOR THE GAME, one byte a dot, laid out as godot/scripts/heroes/six_art.gd and six_set.gd read them.
//   node --import tsx tools/necro_new_b_bake.ts paint <set> <side 0-7> <dir> [list,list]     sets: queen, wheel, and her dead court: blade, giant (tools/necro_new_b_bake.sh: all of it; claws, spear, guard rest, they are baked only by name);
//   wheel-field, wheel-bone, wheel-grave: the wheel on a scythe she has found (those scythes in her hands: tools/necro_new_b_arms_bake.ts)
//   node --import tsx tools/necro_new_b_bake.ts join <set> <dir>
//   node --import tsx tools/necro_new_b_bake.ts add queen <dir> <list>     ONE LIST MORE, seen from one side (painted alone into <dir>), beside what is baked already, in the colours there are: no other sheet
//   is touched. The scythes she finds are laid over her sheets by their order: bake them again after it (tools/necro_new_b_arms_bake.sh).
// A set goes into godot/assets/necro_new/<file>.json and its sheets <file>-<pack>-<side>.png: every list in a pack, taken in as it is shown and let go.
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync, existsSync } from 'node:fs';
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { NB_ROOM, bodyOf, lookOf, paintB, paintFlying, scytheOf } from '../src/art/necro_new_b';
import type { Pose } from '../src/art/necro_new_b';
import { QUEEN, WHEEL, scytheAt } from '../src/art/necro_new_moves';
import type { Flying, MoveList } from '../src/art/necro_new_moves';
import type { Arm } from '../src/art/necro_new_arms';
import { COURT_LOOK, COURT_PALETTE } from '../src/art/necro_dead_court';
import type { Kind } from '../src/art/necro_dead_court';
import { courtLists } from '../src/art/necro_dead_court_moves';
import type { Move } from '../src/art/necro_dead_court_moves';
import { paintSoft } from '../src/art/necro_court_paint';
import type { Drawn7 } from '../src/art/anew_solid';
import { solve, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
import type { WuSide } from '../src/art/warrior_up';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const DIR = 'godot/assets/necro_new/', SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
const FILE: Record<string, string> = { queen: 'necromancer_anew', wheel: 'necromancer_anew_wheel', 'wheel-field': 'necromancer_anew_wheel-spine', 'wheel-bone': 'necromancer_anew_wheel-moon', 'wheel-grave': 'necromancer_anew_wheel-thorn', ...Object.fromEntries(['blade', 'claws', 'spear', 'guard', 'giant'].map((k) => [k, `necromancer_anew_${k}`])) };
/** Where a side is seen from (degrees to her left of the way she faces). */
const SEEN: Record<WuSide, number> = { front: -45, side: -90, back: -135, away: 180, toward: 0, frontL: 45, sideL: 90, backL: 135 };
interface Made { d: Drawn7; ax: number; ay: number; pose?: Pose; st: ReturnType<typeof stage> }
interface Bake { n: number; loop?: number; hit?: number; next?: number; pack: string; town?: boolean; card?: boolean; only?: number; one?: number; shown?: (i: number) => number; make: (i: number, side: WuSide) => Made }
const stageOf = (side: WuSide, C: { w: number; h: number; ax: number; ay: number }): Made['st'] => { const { spin, camera } = WU_SPIN[side]; return turnedStage(stage(camera, C.ax, C.ay, C), spin); };
/** The sides as her dead count them (art/dead_solid.ts SIDES). */
const COURT_SIDE: Record<WuSide, number> = { front: 0, back: 1, frontL: 2, backL: 3, toward: 4, sideL: 5, away: 6, side: 7 };
/** A picture of one of her dead, two dots of nothing round it. */
function ofCourt(l: Move, i: number, side: WuSide): Made {
  const v = COURT_SIDE[side], p = paintSoft(l.draw(i, v), v, COURT_LOOK), px = new Px(p.w + 4, p.h + 4);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = p.d[y * p.w + x]; if (c) px.d.set(COURT_PALETTE[c], ((y + 2) * px.w + x + 2) * 4); }
  return { d: { px } as unknown as Drawn7, ax: 2 - p.x, ay: 2 - p.y, st: stageOf(side, NB_ROOM) };
}
/** The lists of a set. */
function listsOf(set: string): Record<string, Bake> {
  if (set === 'queen') return Object.fromEntries(Object.entries(QUEEN).map(([k, l]: [string, MoveList]) => [k, { ...l, make: (i, side) => { const look = lookOf(SEEN[side]), pose = l.pose(i, look); return { d: paintB(side, { canvas: NB_ROOM, pose, still: l.still === undefined ? undefined : l.pose(l.still, look) }), ax: NB_ROOM.ax, ay: NB_ROOM.ay, pose, st: stageOf(side, NB_ROOM) }; } }]));
  // (what flies turns round and round: one side of it does for all)
  if (set.startsWith('wheel')) {
    const arm = (set.split('-')[1] ?? '') as Arm, drag = (l: Flying, i: number): V3 | undefined => { const at = (j: number): V3 | null => { const q = l.sc(j); return q ? scytheOf(q).haft(0.84) : null; }, [a, b] = i || l.loop !== undefined ? [at(i ? i - 1 : l.n - 1), at(i)] : [at(0), at(1)]; return a && b ? sub(b, a) : undefined; };
    return Object.fromEntries(Object.entries(WHEEL).filter(([k]) => !arm || k.startsWith('wheel')).map(([k, l]) => [k, { n: l.n, ...(l.loop !== undefined ? { loop: l.loop } : {}), pack: l.pack, make: (i: number, side: WuSide) => ({ d: paintFlying(side, l.sc(i), l.bones(i), NB_ROOM, arm, arm ? drag(l, i) : undefined), ax: NB_ROOM.ax, ay: NB_ROOM.ay, st: stageOf(side, NB_ROOM) }) }]));
  }
  // (her dead court; the giant's lists have his own first word, as the game asks for them: heroes/necromancer_new_dead.gd)
  return Object.fromEntries(Object.entries(courtLists(set as Kind)).map(([k, l]) => [`${set === 'giant' ? 'giant_' : 'dead_'}${k}`, { n: l.n, pack: l.pack, ...(l.one !== undefined ? { one: SIDES.findIndex((q) => COURT_SIDE[q] === l.one) } : {}), ...(l.loop !== undefined ? { loop: l.loop } : {}), ...(l.hit !== undefined ? { hit: l.hit } : {}), ...(l.shown ? { shown: l.shown } : {}), make: (i: number, side: WuSide) => ofCourt(l, i, side) }]));
}
interface Pic { k: string; w: number; h: number; ax: number; ay: number; tip: [number, number] | null; root: [number, number] | null; foot?: [number, number] | null; d: string }
interface Painted { colours: number[]; pics: Pic[]; sweep: Record<string, number[][]> }
const [mode, set, a2, a3, a4] = process.argv.slice(2);
/** The side a list is seen from where one asks for side `s`: on her card, and thrown home (`only`), there is but one; so of her dead's, some (`one`). */
const sideOf = (l: Bake, s: number): number => (l.card ? 0 : l.only ?? l.one ?? s);
const L = listsOf(set), names = Object.keys(L), keyOf = (n: string, i: number): string => `${n}:${L[n].shown ? L[n].shown!(i) : i}`;
const one = (v: number): number => Math.round(v * 10) / 10;
const SWEEP = { before: 1.5, step: 0.25, rows: 19 };
/** One byte a dot, as a picture file. */
const png = (w: number, h: number, d: Uint8Array): Buffer => {
  const pack = (f: number): Buffer => { const l = w + 1, raw = Buffer.alloc(l * h); for (let y = 0; y < h; y++) { raw[y * l] = f; for (let x = 0; x < w; x++) raw[y * l + 1 + x] = (d[y * w + x] - (f === 2 && y ? d[(y - 1) * w + x] : 0)) & 255; } return deflateSync(raw, { level: 9 }); };
  const body = [pack(0), pack(2)].sort((a, b) => a.length - b.length)[0], part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
};
/** Pictures laid on shelves, the tallest first; `num`: the number of a colour of theirs. */
function shelved(pics: readonly Pic[], colours: readonly number[], num: (c: number) => number): { W: number; H: number; sheet: Uint8Array; pos: Map<string, [number, number]> } {
  const by = [...pics].sort((a, b) => b.h - a.h || b.w - a.w), WIDE = Math.max(1024, Math.min(2048, Math.ceil(Math.sqrt(pics.reduce((q, p) => q + p.w * p.h, 0)) / 256) * 256)), shelves: { y: number; h: number; x: number }[] = [], pos = new Map<string, [number, number]>();
  let H = 0;
  for (const p of by) { let sh = shelves.find((q) => q.x + p.w <= WIDE && q.h >= p.h); if (!sh) { sh = { y: H, h: p.h, x: 0 }; shelves.push(sh); H += p.h; } pos.set(p.k, [sh.x, sh.y]); sh.x += p.w; }
  const W = Math.max(...shelves.map((q) => q.x)), sheet = new Uint8Array(W * H);
  for (const p of pics) { const [x, y] = pos.get(p.k) as [number, number], b = Buffer.from(p.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2); for (let r = 0; r < p.h; r++) for (let q = 0; q < p.w; q++) { const c = v[r * p.w + q]; if (c) sheet[(y + r) * W + x + q] = num(colours[c - 1]); } }
  return { W, H, sheet, pos };
}
if (mode === 'paint') {
  const s = Number(a2), side = SIDES[s], colours: number[] = [], at = new Map<number, number>(), pics: Pic[] = [], sweep: Painted['sweep'] = {}, done = new Set<string>(), only = a4 ? a4.split(',') : null, t0 = Date.now();
  for (const n of names) {
    const l = L[n];
    if (sideOf(l, s) !== s || (only && !only.includes(n))) continue;
    for (let i = 0; i < l.n; i++) {
      const k = keyOf(n, i);
      if (done.has(k)) continue;
      done.add(k);
      const m = l.make(Number(k.split(':')[1]), side), px = m.d.px, W = px.w, H = px.h, d = px.d, q = px.bounds(1) ?? { x: m.ax, y: m.ay, w: 2, h: 2 };
      // (a dot at the canvas's own rim would be a picture cut off)
      if (q.x <= 1 || q.y <= 1 || q.x + q.w >= W - 1 || q.y + q.h >= H - 1) console.log(`CUT ${set} ${side} ${k}: ${q.x},${q.y} ${q.w}x${q.h} of ${W}x${H}`);
      // (every picture on a grid of four dots, so that many share one part)
      const x0 = q.x - ((((q.x - m.ax) % 4) + 4) % 4), y0 = q.y - ((((q.y - m.ay) % 4) + 4) % 4), w = Math.ceil((q.x + q.w - x0) / 4) * 4, h = Math.ceil((q.y + q.h - y0) / 4) * 4, o = new Uint16Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x + x0, Y = y + y0, j = (Y * W + X) * 4;
        if (X < 0 || Y < 0 || X >= W || Y >= H || !d[j + 3]) continue;
        const c = ((d[j + 3] << 24) | (d[j] << 16) | (d[j + 1] << 8) | d[j + 2]) >>> 0;
        let v = at.get(c);
        if (v === undefined) { at.set(c, (v = colours.length)); colours.push(c); }
        o[y * w + x] = v + 1;
      }
      const sc = m.pose && !m.pose.gone ? scytheOf(m.pose.scythe) : null, open = m.pose?.gone ? solve(bodyOf(m.pose), m.pose.q).handL : null, pt = (p: readonly [number, number, number]): [number, number] => { const [x, y] = m.st.at(p); return [one((x - m.ax) / 2), one((y - m.ay) / 2)]; };
      pics.push({ k, w, h, ax: m.ax - x0, ay: m.ay - y0, tip: sc ? pt(sc.edge(1)) : open ? pt(open) : null, root: sc ? pt(sc.haft(0.95)) : null, ...(l.only !== undefined && sc ? { foot: pt(sc.haft(0)) } : {}), d: Buffer.from(o.buffer).toString('base64') });
    }
  }
  // (what her edge sweeps in the three blows: every quarter of a picture, from a little before the blow to a little after it, four places of it from its root to its point)
  if (set === 'queen') for (const n of names) if (/^tap\d$/.test(n) && L[n].hit !== undefined && (!only || only.includes(n))) {
    const st = stageOf(side, NB_ROOM);
    sweep[n] = Array.from({ length: SWEEP.rows }, (_, r) => { const e = scytheOf(scytheAt(n, L[n].hit! - SWEEP.before + r * SWEEP.step)).edge; return [0.04, 0.36, 0.68, 1].flatMap((k) => { const [x, y] = st.at(e(k)); return [one((x - NB_ROOM.ax) / 2), one((y - NB_ROOM.ay) / 2)]; }); });
  }
  mkdirSync(a3, { recursive: true });
  writeFileSync(`${a3}/${set}-${s}.json.gz`, gzipSync(JSON.stringify({ colours, pics, sweep } as Painted)));
  console.log(`${set} ${side}: ${pics.length} pictures, ${colours.length} colours, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} else if (mode === 'add') {
  interface Baked { parts: { w: number; h: number; ax: number; ay: number; density: number }[]; keys: { place: string; lens: number[][] }[]; packs: { name: string; sheet: string; frames: number[][]; at: number[] }[]; lists: Record<string, Record<string, unknown> & { at: number }>; names: Record<string, number>; inks: string[] }
  const n = a3, l = L[n], s = l.only as number, G = FILE[set], j = JSON.parse(readFileSync(`${DIR}${G}.json`, 'utf8')) as Baked, sd = JSON.parse(gunzipSync(readFileSync(`${a2}/${set}-${s}.json.gz`)).toString()) as Painted, at = j.lists[n]?.at ?? Object.keys(j.lists).length, key = j.keys.findIndex((k) => k.place === (l.town ? 'town' : 'dungeon'));
  const pics = [...new Set(Array.from({ length: l.n }, (_, i) => keyOf(n, i)))].map((k) => sd.pics.find((p) => p.k === k) as Pic), ks = pics.map((p) => p.k), inks = j.inks.map((h) => { const v = h.slice(1).padEnd(8, 'f'); return ((parseInt(v.slice(6), 16) * 2 ** 24) + parseInt(v.slice(0, 6), 16)) >>> 0; }), ch = (c: number): number[] => [(c >>> 16) & 255, (c >>> 8) & 255, c & 255, c >>> 24], near = new Map<number, number>(), off = new Map<number, number>();
  const num = (c: number): number => {
    let v = near.get(c);
    if (v === undefined) { const q = ch(c); let d = Infinity; v = 0; inks.forEach((k, i) => { if (!(k >>> 24)) return; const w = ch(k), e = 2 * (q[0] - w[0]) ** 2 + 4 * (q[1] - w[1]) ** 2 + 3 * (q[2] - w[2]) ** 2 + 9 * (q[3] - w[3]) ** 2; if (e < d) { d = e; v = i; } }); near.set(c, v); if (d) off.set(c, 0); }
    if (off.has(c)) off.set(c, (off.get(c) as number) + 1);
    return v;
  };
  const { W, H, sheet, pos } = shelved(pics, sd.colours, num), file = `${G}-${l.pack}-${s}.png`, buf = png(W, H, sheet);
  const partOf = (p: Pic): number => { let v = j.parts.findIndex((q) => q.w === p.w / 2 && q.h === p.h / 2 && q.ax === p.ax / 2 && q.ay === p.ay / 2); if (v < 0) v = j.parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2 }) - 1; return v; };
  writeFileSync(DIR + file, buf);
  j.packs = j.packs.filter((p) => p.name !== `${l.pack}:${s}`);
  j.packs.push({ name: `${l.pack}:${s}`, sheet: file, frames: pics.map((p) => [...(pos.get(p.k) as number[]), p.w, p.h, partOf(p)]), at: Array.from({ length: l.n }, (_, i) => [key, s, at, i, ks.indexOf(keyOf(n, i))]).flat() });
  j.keys.forEach((k, q) => k.lens.forEach((r, i) => { r[at] = q === key && i === s ? l.n : 0; }));
  const of = (f: 'tip' | 'root' | 'foot'): unknown => SIDES.map(() => Array.from({ length: l.n }, (_, i) => pics[ks.indexOf(keyOf(n, i))][f] ?? null));
  j.lists[n] = { at, n: l.n, fps: 30, tip: of('tip'), root: of('root'), tip2: of('foot') }; j.names[n] = at;
  writeFileSync(`${DIR}${G}.json`, JSON.stringify(j));
  const moved = [...off.values()].reduce((a, b) => a + b, 0), all = sheet.reduce((a, b) => a + (b ? 1 : 0), 0);
  console.log(`${G} ${n}: ${pics.length} pictures from side ${s} (${SIDES[s]}), ${sd.colours.length} colours, ${off.size} of them not among hers yet (${moved} of ${all} dots laid in the nearest), a sheet of ${W} x ${H}, ${((W * H) / 1048576).toFixed(2)} MB of dots, ${(buf.length / 1048576).toFixed(2)} MB on disk`);
} else {
  const G = FILE[set], sides = SIDES.map((_, s) => (existsSync(`${a2}/${set}-${s}.json.gz`) ? (JSON.parse(gunzipSync(readFileSync(`${a2}/${set}-${s}.json.gz`)).toString()) as Painted) : null));
  mkdirSync(DIR, { recursive: true });
  // THE COLOURS: 254 at the most; hers as they are, those of the light thrown by what glows gathered to their nearest where there are too many, the seldom ones first
  const seen = new Map<number, number>();
  for (const sd of sides) if (sd) for (const p of sd.pics) { const b = Buffer.from(p.d, 'base64'), v = new Uint16Array(b.buffer, b.byteOffset, b.length / 2); for (const n of v) if (n) seen.set(sd.colours[n - 1], (seen.get(sd.colours[n - 1]) ?? 0) + 1); }
  const ch = (c: number): number[] => [(c >>> 16) & 255, (c >>> 8) & 255, c & 255, c >>> 24], all = [...seen.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]), keep = all.slice(0, 254), to = new Map<number, number>(keep.map((c) => [c, c]));
  let off = 0;
  for (const c of all.slice(254)) { const v = ch(c); let best = keep[0], d = Infinity; for (const k of keep) { const q = ch(k), e = 2 * (q[0] - v[0]) ** 2 + 4 * (q[1] - v[1]) ** 2 + 3 * (q[2] - v[2]) ** 2 + 9 * (q[3] - v[3]) ** 2; if (e < d) { d = e; best = k; } } to.set(c, best); off += seen.get(c) as number; }
  const lum = (c: number): number => { const [r, g, b] = ch(c); return 0.3 * r + 0.59 * g + 0.11 * b; }, num = new Map<number, number>();
  // (each colour's number is about how light it is: whatever looks at the picture without its list sees greys)
  [...keep].sort((a, b) => lum(a) - lum(b)).reduce((last, c, k) => { const n = Math.min(255 - (keep.length - 1 - k), Math.max(last + 1, Math.round(lum(c)))); num.set(c, n); return n; }, 0);
  for (const f of readdirSync(DIR) as string[]) if (new RegExp(`^${G}-[a-z]+-\\d\\.png$`).test(f)) unlinkSync(DIR + f);
  const places = ['dungeon', 'town', 'card'].filter((p) => p === 'dungeon' || names.some((n) => (p === 'town' ? L[n].town : L[n].card)));
  const keys = places.map((place) => ({ ...(set === 'queen' ? { cls: 'necromancer' } : {}), place, vet: false, lens: SIDES.map(() => names.map(() => 0)), at: [] as number[] }));
  const parts: object[] = [], partAt = new Map<string, number>(), packs: object[] = [];
  const partOf = (p: Pic): number => { const k = [p.w, p.h, p.ax, p.ay].join(); let v = partAt.get(k); if (v === undefined) { v = parts.length; partAt.set(k, v); parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2 }); } return v; };
  let dots = 0, bytes = 0, most = 0, count = 0;
  for (const pk of [...new Set(names.map((n) => L[n].pack))]) SIDES.forEach((_, s) => {
    const sd = sides[s], ls = names.filter((n) => L[n].pack === pk && sideOf(L[n], s) === s);
    if (!sd || !ls.length) return;
    const ks = [...new Set(ls.flatMap((n) => Array.from({ length: L[n].n }, (_, i) => keyOf(n, i))))], pics = ks.map((k) => { const p = sd.pics.find((q) => q.k === k); if (!p) throw new Error(`${set} ${s}: no picture ${k}`); return p; });
    const { W, H, sheet, pos } = shelved(pics, sd.colours, (c) => num.get(to.get(c) as number) as number);
    if (H > 4096) throw new Error(`${pk} ${s}: ${W}x${H}`);
    const file = `${G}-${pk}-${s}.png`, buf = png(W, H, sheet), at: number[] = [];
    writeFileSync(DIR + file, buf);
    dots += W * H; bytes += buf.length; most = Math.max(most, W * H); count += pics.length;
    for (const n of ls) for (let i = 0; i < L[n].n; i++) { const key = places.indexOf(L[n].card ? 'card' : L[n].town ? 'town' : 'dungeon'); keys[key].lens[s][names.indexOf(n)]++; at.push(key, s, names.indexOf(n), i, ks.indexOf(keyOf(n, i))); }
    packs.push({ name: `${pk}:${s}`, sheet: file, frames: pics.map((p) => [...(pos.get(p.k) as number[]), p.w, p.h, partOf(p)]), at });
  });
  const hex = (c: number): string => { const [r, g, b, a] = ch(c); return '#' + [r, g, b, a].map((v) => v.toString(16).padStart(2, '0')).join('').replace(/ff$/, ''); }, inks = new Array(256).fill('#00000000');
  for (const c of keep) inks[num.get(c) as number] = hex(c);
  const lists = Object.fromEntries(names.map((n, at) => {
    const l = L[n], S = SIDES.map((_, s) => sideOf(l, s)), of = (f: 'tip' | 'root' | 'foot'): unknown => S.map((s) => Array.from({ length: l.n }, (_, i) => sides[s]?.pics.find((p) => p.k === keyOf(n, i))?.[f] ?? null));
    return [n, { at, n: l.n, fps: 30, ...(l.hit !== undefined ? { hit: Math.round((l.hit / 30) * 1000) / 1000, hit_picture: l.hit } : {}), ...(l.next !== undefined ? { next: l.next } : {}), ...(l.loop !== undefined ? { loop: l.loop / 30 } : {}), ...(set === 'queen' ? { tip: of('tip'), root: of('root'), ...(l.only !== undefined ? { tip2: of('foot') } : {}) } : {}),
      ...(set === 'queen' && l.hit !== undefined && sides.some((q) => q?.sweep[n]) ? { sweep: { from: l.hit - SWEEP.before, step: SWEEP.step, at: SIDES.map((_, s) => sides[s]?.sweep[n] ?? []) } } : {}) }];
  }));
  writeFileSync(`${DIR}${G}.json`, JSON.stringify({ group: G, sheets: [], frames: [], parts, keys, packs, lists, names: Object.fromEntries(names.map((n, i) => [n, i])), inks }));
  console.log(`${G}: ${count} pictures, ${keep.length} colours (${all.length} painted, ${off} dots moved), ${packs.length} sheets, ${(dots / 1048576).toFixed(2)} MB of dots (the largest ${(most / 1048576).toFixed(2)}), ${(bytes / 1048576).toFixed(2)} MB on disk`);
}
