// THE KING OF THE OPEN DUNES' ARMY, BAKED: one byte a dot, every picture. Into godot/assets/kingarmy/:
//   people.png, people_pal.png, soldier_<0-4>.json, people.json   his people (src/art/king_soldier.ts): all five helmets on one sheet, so that
//                            a whole rank is drawn in one call; each helmet a figure of baked_figure.gd's own form, from four true sides
//   sandking-<move>-<side>-<n>.png, sandking.json   the king's three new moves (src/art/kingarmy_moves.ts), from the two sides his burrow and his
//                            coming up are painted from, and his whole file again with them in it: his old sheets are read where they lie
//   field.png, field.json    the still field's heaps (src/art/king_field.ts), their banners blown with the wind and against it
//   seats.bin, king.json     where on his back somebody can sit, every frame of every move and side; what the fight reads of the new moves
//   npx tsx tools/kingarmy_bake.ts <raw dir> <part> <parts>    the pictures (run the parts side by side)
//   npx tsx tools/kingarmy_bake.ts <raw dir> join <parts>
import fs from 'node:fs';
import { paintSandking, skPalette, skStage, skTail, skWorld, SK_STAND } from '../src/art/sandking';
import type { SkPose } from '../src/art/sandking';
import { SK_MOVES } from '../src/art/sandking_moves';
import { CLAP, DRUM, KA_MOVES, OVER } from '../src/art/kingarmy_moves';
import { FLAP, HEAPS } from '../src/art/king_field';
import { drifted } from '../src/art/sandking_field';
import { HELMS, KS_BEAT, KS_CANVAS, KS_CLIPS, soldier } from '../src/art/king_soldier';
import { DESERT_SIDES } from '../src/art/desert_kit';
import { EIGHT_ORDER } from '../src/art/sides';
import type { MoreSide } from '../src/art/sides_more';
import type { V3 } from '../src/art/skeleton';
import { indexed, packed, png } from './l8_sheets';
import type { Pic } from './l8_sheets';

const [raw, what, of] = process.argv.slice(2);
const OUT = 'godot/assets/kingarmy';
const CAN = { w: 1500, h: 1060, ax: 750, ay: 600 };
const PAL = skPalette(), INDEX = new Map(PAL.map((c, i) => [parseInt(c.slice(1), 16), i + 2]));
const TWO: MoreSide[] = ['front', 'frontL'];
/** His new lists: how many frames, how many each picture is held, the quick ones never. */
const NEW = [
  { name: 'clap', n: CLAP.n, step: 2, fast: [12, 17] }, { name: 'drum', n: DRUM.n, step: 2, fast: [20, 26] }, { name: 'over', n: OVER.n, step: 2, fast: [0, 5] },
] as const;
const blank = (ax: number, ay: number): Pic => ({ x: ax, y: ay, w: 1, h: 1, d: new Uint8Array(1), lights: [] });
/** How many frames a picture of his people is held, by list. */
const HELD: Record<string, number> = { idle: 6, walk: 1, attack: 2, reel: 2, rise: 2, daze: 3, ride: 4, fly: 2, die: 2, smarch: 2, slow: 1, sthrow: 2, wmarch: 2, wall: 8 };
const LISTS = Object.keys(KS_CLIPS);

interface Job { key: string; paint: () => { pic: Pic; colours?: string[] } }
const jobs: Job[] = [];
for (const l of NEW) for (const side of TWO) for (let f = 0; f < l.n; f++) if (f % l.step === 0 || f === l.n - 1 || (f >= l.fast[0] && f <= l.fast[1])) jobs.push({ key: `k_${l.name}_${side}_${f}`, paint: () => {
  const P = KA_MOVES[l.name].pose(f), g = paintSandking({ ...P, spray: [], curtain: [], heap: [] }, side, CAN);
  const q = indexed(INDEX, g.px) ?? blank(CAN.ax, CAN.ay);
  q.lights = g.lights.filter((v) => v.r >= 24);
  return { pic: { ...q, x: q.x - CAN.ax, y: q.y - CAN.ay, lights: q.lights.map((v) => ({ x: +((v.x - q.x) / 2).toFixed(1), y: +((v.y - q.y) / 2).toFixed(1), r: +(v.r / 2).toFixed(1), color: v.color, a: +(v.a * 0.6).toFixed(2) })) } };
} });
for (let h = 0; h < HELMS; h++) for (const m of LISTS) for (let v = 0; v < 4; v++) for (let f = 0; f < KS_CLIPS[m].frames; f++) if (f % HELD[m] === 0 || (!KS_CLIPS[m].loop && f === KS_CLIPS[m].frames - 1)) jobs.push({ key: `p_${h}_${m}_${v}_${f}`, paint: () => {
  const px = soldier(DESERT_SIDES[v].yaw, h, KS_CLIPS[m].pose(f)).px;
  // (its colours by name now, by number once all are known)
  const names: string[] = [], at = new Map<number, number>();
  const I = { get: (c: number): number => { let k = at.get(c); if (k === undefined) { at.set(c, (k = names.length + 2)); names.push('#' + c.toString(16).padStart(6, '0')); } return k; } } as unknown as Map<number, number>;
  const q = indexed(I, px as never) ?? blank(KS_CANVAS.ax, KS_CANVAS.ay);
  return { pic: { ...q, x: q.x - KS_CANVAS.ax, y: q.y - KS_CANVAS.ay }, colours: names };
} });
const FIELD = { w: 560, h: 460, ax: 280, ay: 340 };
const gone: SkPose = { ...SK_STAND, z: -900, feet: SK_STAND.feet.map((q): V3 => [q[0], q[1], -900]), alive: false, pour: 0 };
HEAPS.forEach((H, n) => { for (const way of [1, -1]) for (let i = 0; i < FLAP; i++) jobs.push({ key: `f_${n}_${way}_${i}`, paint: () => {
  const g = paintSandking({ ...gone, extra: H.draw(way, i), ground: drifted(H.drift), heap: H.drift.map(([x, y, r]) => ({ c: [x, y, 0] as V3, r: r * 2.2 })) }, 'front', FIELD, false);
  const q = indexed(INDEX, g.px) ?? blank(FIELD.ax, FIELD.ay);
  return { pic: { ...q, x: q.x - FIELD.ax, y: q.y - FIELD.ay } };
} }); });

if (what !== 'join') {
  fs.mkdirSync(raw, { recursive: true });
  const all: Record<string, unknown> = {}, bin: Uint8Array[] = [];
  let at = 0;
  jobs.forEach((j, k) => {
    if (k % Number(of) !== Number(what)) return;
    const { pic, colours } = j.paint();
    all[j.key] = { x: pic.x, y: pic.y, w: pic.w, h: pic.h, at, lights: pic.lights, colours };
    bin.push(pic.d);
    at += pic.d.length;
  });
  fs.writeFileSync(`${raw}/${what}.json`, JSON.stringify(all));
  fs.writeFileSync(`${raw}/${what}.bin`, Buffer.concat(bin));
} else {
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(OUT)) if (/\.(png|json|bin)$/.test(f)) fs.rmSync(`${OUT}/${f}`);
  const got = new Map<string, Pic & { colours?: string[] }>();
  for (let p = 0; p < Number(of); p++) {
    const m = JSON.parse(fs.readFileSync(`${raw}/${p}.json`, 'utf8')), b = fs.readFileSync(`${raw}/${p}.bin`);
    for (const [k, q] of Object.entries(m) as [string, any][]) got.set(k, { ...q, d: new Uint8Array(b.subarray(q.at, q.at + q.w * q.h)) });
  }
  let mb = 0, disk = 0;
  const write = (name: string, w: number, h: number, d: Uint8Array): void => { const o = png(w, h, d, 0); fs.writeFileSync(`${OUT}/${name}`, o); mb += (w * h) / 1048576; disk += o.length / 1048576; };
  const palette = (name: string, list: string[]): void => { const p = new Uint8Array(1024); list.forEach((c, i) => p.set([1, 3, 5].map((q) => parseInt(c.slice(q, q + 2), 16)).concat([255]), (i + 2) * 4)); p.set([255, 0x4f, 0x8a, 110], 4); fs.writeFileSync(`${OUT}/${name}`, png(256, 1, p, 6)); };
  /** All on one sheet, `W` wide, tallest first; one picture kept once however often it comes. */
  const lay = (pics: Pic[], W: number): { w: number; h: number; d: Uint8Array; at: [number, number][] } => {
    const seen = new Map<string, number>(), who = pics.map((q, i) => { const k = `${q.w},${q.h},${Buffer.from(q.d).toString('latin1')}`; if (!seen.has(k)) seen.set(k, i); return seen.get(k)!; });
    const at: [number, number][] = [];
    let x = 0, y = 0, row = 0;
    for (const i of [...new Set(who)].sort((a, b) => pics[b].h - pics[a].h)) { const q = pics[i]; if (x + q.w > W) (x = 0), (y += row + 1), (row = 0); at[i] = [x, y]; x += q.w + 1; row = Math.max(row, q.h); }
    const h = y + row, d = new Uint8Array(W * h);
    for (const i of new Set(who)) { const q = pics[i], [X, Y] = at[i]; for (let r = 0; r < q.h; r++) d.set(q.d.subarray(r * q.w, (r + 1) * q.w), (Y + r) * W + X); }
    if (h > 4096) throw new Error(`a sheet ${h} high`);
    return { w: W, h, d, at: who.map((i) => at[i]) };
  };
  // HIS PEOPLE
  const names: string[] = [];
  const keys = [...got.keys()].filter((k) => k.startsWith('p_')), pics = keys.map((k) => { const q = got.get(k)!; const to = q.colours!.map((c) => { let i = names.indexOf(c); if (i < 0) i = names.push(c) - 1; return i + 2; }); return { ...q, d: q.d.map((v) => (v > 1 ? to[v - 2] : v)) }; });
  if (names.length > 253) throw new Error(`${names.length} colours`);
  const S = lay(pics, 3072);
  write('people.png', S.w, S.h, S.d);
  palette('people_pal.png', names);
  const find = new Map(keys.map((k, i) => [k, i]));
  for (let h = 0; h < HELMS; h++) {
    const frames: number[][] = [], parts: unknown[] = [], at: number[] = [], had = new Map<number, number>();
    for (let v = 0; v < 4; v++) LISTS.forEach((m, l) => { const C = KS_CLIPS[m]; for (let f = 0; f < C.frames; f++) {
      const q = !C.loop && f === C.frames - 1 ? f : f - (f % HELD[m]), i = find.get(`p_${h}_${m}_${v}_${q}`)!;
      if (!had.has(i)) { had.set(i, frames.length); const p = pics[i]; frames.push([0, ...S.at[i], p.w, p.h, parts.length]); parts.push({ w: p.w / 2, h: p.h / 2, ax: -p.x / 2, ay: -p.y / 2, density: 2 }); }
      at.push(v, l, f, had.get(i)!);
    } });
    fs.writeFileSync(`${OUT}/soldier_${h}.json`, JSON.stringify({ mark: 1, figure: `king_soldier_${h}`, sheets: ['people.png'], frames, parts, lens: Array.from({ length: 4 }, () => LISTS.map((m) => KS_CLIPS[m].frames)), at }));
  }
  fs.writeFileSync(`${OUT}/people.json`, JSON.stringify({ sides: 4, lists: LISTS.map((name) => ({ name, fps: 30 })), beat: KS_BEAT }));
  // THE FIELD
  const fk = [...got.keys()].filter((k) => k.startsWith('f_')), G = lay(fk.map((k) => got.get(k)!), 1536);
  write('field.png', G.w, G.h, G.d);
  const at = (k: string): number[] => { const i = fk.indexOf(k), q = got.get(k)!; return [...G.at[i], q.w, q.h, q.x, q.y]; };
  fs.writeFileSync(`${OUT}/field.json`, JSON.stringify({ flap: FLAP, heaps: HEAPS.map((H, n) => ({ name: H.name, with: Array.from({ length: FLAP }, (_, i) => at(`f_${n}_1_${i}`)), against: Array.from({ length: FLAP }, (_, i) => at(`f_${n}_-1_${i}`)) })) }));
  // THE KING
  const K = JSON.parse(fs.readFileSync('godot/assets/sandking/sandking.json', 'utf8')), fx = JSON.parse(fs.readFileSync('godot/assets/sandking/sandking_fx.json', 'utf8'));
  K.sheets = K.sheets.map((s: string) => `../sandking/${s}`);
  const lists: { name: string; fps: number; n: number }[] = fx.lists.map((l: any) => ({ name: l.name, fps: 30, n: l.n }));
  const heavy: Record<string, number> = {};
  for (const l of NEW) {
    const li = lists.push({ name: l.name, fps: 30, n: l.n }) - 1;
    for (const row of K.lens) row.push(0);
    for (const side of TWO) {
      const si = EIGHT_ORDER.indexOf(side as never), fs0 = Array.from({ length: l.n }, (_, f) => f).filter((f) => got.has(`k_${l.name}_${side}_${f}`)), ps = fs0.map((f) => got.get(`k_${l.name}_${side}_${f}`)!);
      const { sheets, at: where } = packed(ps), s0 = K.sheets.length, f0 = K.frames.length;
      sheets.forEach((z, n) => { const name = `sandking-${l.name}-${side}-${n}.png`; write(name, z.w, z.h, z.d); K.sheets.push(name); heavy[l.name] = (heavy[l.name] ?? 0) + (z.w * z.h) / 1048576 / 2; });
      K.groups[`${si}:${li}`] = sheets.map((_, n) => s0 + n);
      ps.forEach((q, i) => { K.frames.push([s0 + where[i][0], where[i][1], where[i][2], q.w, q.h, K.parts.length]); K.parts.push({ w: q.w / 2, h: q.h / 2, ax: -q.x / 2, ay: -q.y / 2, density: 2, ...(q.lights.length ? { lights: q.lights } : {}) }); });
      K.lens[si][li] = l.n;
      let j = 0;
      for (let f = 0; f < l.n; f++) { while (j + 1 < fs0.length && fs0[j + 1] <= f) j++; K.at.push(si, li, f, f0 + j); }
    }
  }
  fs.writeFileSync(`${OUT}/sandking.json`, JSON.stringify(K));
  // WHERE ON HIS BACK THEY SIT: [x, y] on the picture from his floor point; hidden behind his own tail, x is 32767
  const SEATS: V3[] = [[36, 2, 37], [2, -4, 41], [54, 33, 22], [54, -33, 22], [18, 47, 25], [18, -47, 25], [-18, 46, 25], [-18, -46, 25], [-44, 20, 29], [-44, -24, 28]];
  const FROM: Record<string, string> = { idle: 'stand', walk: 'walk', tail: 'tail', snap: 'snap', thrust: 'thrust', sweep: 'sweep', hurt: 'hurt', burrow: 'burrow', comeup: 'comeup', clap: 'clap', drum: 'drum' };
  const seats: number[] = [], where: Record<string, number> = {};
  const starts = Object.fromEntries(fx.lists.map((l: any) => [l.name, l.from]));
  for (const l of lists) if (FROM[l.name]) EIGHT_ORDER.forEach((side, si) => {
    if (!K.groups[`${si}:${lists.indexOf(l)}`]) return;
    where[`${l.name}:${si}`] = seats.length;
    const st = skStage(side as MoreSide, CAN), M: any = (SK_MOVES as any)[FROM[l.name]] ?? (KA_MOVES as any)[l.name];
    for (let f = 0; f < l.n; f++) {
      const P: SkPose = M.pose(f + (starts[l.name] ?? 0)), T = skTail(P).pts;
      for (const s of SEATS) {
        const w = skWorld(P, s), [x, y] = st.at(w), z = st.near(w);
        const hid = w[2] < 14 || T.some((a, i) => { if (!i) return false; const b = T[i - 1]; for (let k = 0; k <= 4; k++) { const q: V3 = [a[0] + ((b[0] - a[0]) * k) / 4, a[1] + ((b[1] - a[1]) * k) / 4, a[2] + ((b[2] - a[2]) * k) / 4], [u, v] = st.at(q); if (st.near(q) > z + 8 && Math.hypot(u - x, v - y + 20) < 24) return true; } return false; });
        seats.push(hid ? 32767 : Math.round(x - CAN.ax), Math.round(y - CAN.ay));
      }
    }
  });
  fs.writeFileSync(`${OUT}/seats.bin`, Buffer.from(Int16Array.from(seats).buffer));
  fs.writeFileSync(`${OUT}/king.json`, JSON.stringify({ lists, seats: SEATS.length, where, clap: CLAP, drum: DRUM, over: OVER }));
  const size = fs.readdirSync(OUT).filter((f) => !f.endsWith('.import')).reduce((a, f) => a + fs.statSync(`${OUT}/${f}`).size, 0) / 1048576;
  console.log(`${keys.length} pictures of his people, ${names.length} colours, on ${S.w} x ${S.h}; the field ${G.w} x ${G.h}; MB in memory ${mb.toFixed(1)} (a move of the king's from one side: ${JSON.stringify(Object.fromEntries(Object.entries(heavy).map(([k, v]) => [k, +v.toFixed(1)])))}); on disk ${size.toFixed(2)} MB, pictures ${disk.toFixed(2)}`);
}
