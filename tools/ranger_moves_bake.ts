// THE RANGER'S NEW MOVES, BAKED: for his own bow and each of his six unique ones a group of files in godot/assets/heroes, `ranger_moves` and `ranger_moves-<bow>`,
// laid out as godot/scripts/baked_hero.gd reads any hero: the shots, the Volley, the roll and struck in sheets he holds; the Power Draw, the Barrage and his fall
// in packs, one to a side, taken in when shown and let go of. Its lists are found by name (`names` beside `keys`: docs/audit/2026-12-24/swipe-hold/HOW.md). Every
// group is painted from one list of at most 256 colours, so that the game's packer makes it one byte a dot (assets/ink).
//   node --import tsx tools/ranger_moves_bake.ts paint <group> <side,side,..> <dir>
//   node --import tsx tools/ranger_moves_bake.ts join <group> <dir>
//   node --import tsx tools/ranger_moves_bake.ts expect <group> <dir>        what tools/ranger_moves_read.gd must find          (the whole: tools/ranger_moves_bake.sh)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { createHash } from 'node:crypto';
import { BOW_SKIN_OF } from '../src/art/bow_skins';
import type { BowId } from '../src/art/heroes';
import type { Light, Sprite } from '../src/engine/px';
import { toSprite } from '../src/art/kit';
import { ARROW_LONG } from '../src/art/moves3';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RM_HIT, RM_MOVES, RM_NEXT, RM_VOLLEY_HIT, longOf, paintRm } from '../src/art/ranger_moves_anew';
import type { RuSide } from '../src/art/ranger_up';
import { RU_BODY } from '../src/art/ranger_up_moves';
import { CANVAS3 } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[]; exit(n: number): never };
declare const Buffer: any;
const DIR = 'godot/assets/heroes', WIDE = 2048;
const SIDES: RuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** His lists: how many pictures from the start each its own, after them one to every `then`; in which pack (none: held). */
interface List { name: string; own: number; then: number; pack?: string; hit?: number; next?: number; town?: boolean }
export const LISTS: List[] = [
  { name: 'tap1', own: 14, then: 2, hit: RM_HIT, next: RM_NEXT }, { name: 'tap2', own: 14, then: 2, hit: RM_HIT, next: RM_NEXT }, { name: 'tap3', own: 14, then: 2, hit: RM_HIT, next: RM_NEXT },
  { name: 'hold', own: 15, then: 2, hit: RM_VOLLEY_HIT }, { name: 'roll', own: 13, then: 1, town: true }, { name: 'struck_f', own: 10, then: 1 }, { name: 'struck_b', own: 10, then: 1 },
  { name: 'big_in', own: 12, then: 1, pack: 'big' }, { name: 'big_1', own: 0, then: 2, pack: 'big' }, { name: 'big_2', own: 12, then: 1, pack: 'big' }, { name: 'big_3', own: 12, then: 1, pack: 'big' },
  { name: 'big_go', own: 4, then: 1, pack: 'big', hit: 0 }, { name: 'big_end', own: 8, then: 2, pack: 'big' },
  { name: 'bar_in', own: 9, then: 1, pack: 'barrage' }, { name: 'bar_on', own: 12, then: 1, pack: 'barrage', hit: 0 }, { name: 'bar_end', own: 5, then: 2, pack: 'barrage' }, { name: 'fall', own: 12, then: 2, pack: 'fall' },
];
const [mode, group, a, b] = process.argv.slice(2), bowId = group.split('-')[1] as BowId | undefined;
/** HIS UNIQUE BOWS keep every picture round a release, of the roll, of the shot let go and of the Barrage; every second one of a wind-up; and of what settles
 * afterward one in three or four (all seven whole would be 13.5 MB). The pictures kept of a list: */
const THIN: Record<string, number[]> = {
  tap: [0, 2, 4, 6, 8, 9, 10, 11, 12, 14, 17, 20, 24, 28], hold: [0, 2, 4, 6, 8, 10, 11, 12, 13, 14, 17, 20, 24, 27, 30, 32], struck_f: [0, 1, 2, 3, 5, 7, 9], struck_b: [0, 1, 2, 3, 5, 7, 9],
  big_in: [0, 2, 4, 6, 8, 10], big_1: [0, 4, 8, 12], big_2: [0, 2, 4, 6, 8, 10], big_3: [0, 2, 4, 6, 8, 10], big_end: [0, 2, 4, 6, 9, 12, 15, 18, 21], bar_in: [0, 2, 4, 6, 8], bar_end: [0, 2, 4, 7, 10, 13, 15],
  fall: [0, 2, 4, 6, 8, 11, 14, 17, 19, 21, 23, 25, 28, 31, 36, 42, 48],
};
const pickOf = (l: List, i: number): number => {
  const thin = bowId ? THIN[l.name.replace(/^tap\d/, 'tap')] : undefined;
  if (thin) return thin.filter((k) => k <= i).pop()!;
  return i < l.own ? i : l.own + Math.floor((i - l.own) / l.then) * l.then;
};
type Pic = { l: number; i: number; w: number; h: number; part: object; at: number; tip: number[]; bow: number[] };
if (mode === 'paint') {
  paintWithoutCanvas();
  RANGER_ANEW.on = true;
  mkdirSync(b, { recursive: true });
  for (const v of a.split(',').map(Number)) {
    const pics: Pic[] = [], bytes: Uint8Array[] = [];
    let at = 0;
    LISTS.forEach((l, li) => {
      for (let i = 0; i < longOf(l.name); i++) {
        if (pickOf(l, i) !== i) continue;
        const f = paintRm(l.name, i / 30, SIDES[v], bowId ? BOW_SKIN_OF[bowId] : undefined), out = f.s ? RM_MOVES[l.name].motion.keys[Math.min(i, RM_MOVES[l.name].motion.keys.length - 1)].pose.out ?? 0 : 0;
        const aura: Light = { x: f.ax + (f.ax === CANVAS3.ax ? -4 : 4), y: CANVAS3.ay - 30, r: 46, color: '#28dcf0', a: 0.2 * (1 - out) };
        const edge = f.px.bounds(1); if (edge && (edge.x === 0 || edge.y === 0 || edge.x + edge.w === f.px.w || edge.y + edge.h === f.px.h)) throw new Error(`${l.name} ${SIDES[v]} ${i}: cut off by its canvas`);
        const st = turnedStage(f.drawn.st, f.spin), game = (p: readonly [number, number, number]): number[] => { const [x, y] = st.at(p); return [Math.round(x - f.ax) / 2, Math.round(y - f.ay) / 2]; };
        const sp: Sprite = toSprite(f, out >= 0.98 ? null : aura, f.ax, f.ay), px = paintingOf(sp), { img: _img, ...part } = sp;
        const d = new Uint8Array(px.d);
        pics.push({ l: li, i, w: px.w, h: px.h, part, at, tip: game(add(f.s.handR, mul(f.s.point, ARROW_LONG * RU_BODY.tall))), bow: game(f.s.handL) });
        bytes.push(d); at += d.length;
      }
    });
    const all = new Uint8Array(at);
    pics.forEach((p, n) => all.set(bytes[n], p.at));
    writeFileSync(`${b}/${group}.${v}.json`, JSON.stringify(pics)); writeFileSync(`${b}/${group}.${v}.raw`, all);
    console.log(`${group} ${SIDES[v]}: ${pics.length} pictures`);
  }
} else {
  const sides = SIDES.map((_, v) => { const raw = new Uint8Array(readFileSync(`${a}/${group}.${v}.raw`)), pics = JSON.parse(readFileSync(`${a}/${group}.${v}.json`, 'utf8')) as Pic[]; return pics.map((p) => ({ ...p, d: new Uint32Array(raw.slice(p.at, p.at + p.w * p.h * 4).buffer) })); });
  // (one list of colours for all of him: the 255 most seen; the rest, a dot here and there and the steps of his light going out, take their nearest)
  const count = new Map<number, number>();
  for (const s of sides) for (const p of s) for (let i = 0; i < p.d.length; i++) { if (!(p.d[i] >>> 24)) p.d[i] = 0; else count.set(p.d[i], (count.get(p.d[i]) ?? 0) + 1); }
  const by = [...count].sort((p, q) => q[1] - p[1]), keep = by.slice(0, 255).map((p) => p[0]), to = new Map(keep.map((k) => [k, k]));
  let lost = 0, worst = 0;
  for (const [c, n] of by.slice(255)) {
    let best = keep[0], most = Infinity;
    for (const k of keep) { const e = [0, 8, 16].reduce((s, sh) => s + (((c >>> sh) & 255) - ((k >>> sh) & 255)) ** 2, 0) + 9 * ((c >>> 24) - (k >>> 24)) ** 2; if (e < most) { most = e; best = k; } }
    to.set(c, best); lost += n; worst = Math.max(worst, Math.sqrt(most));
  }
  if (mode === 'expect') {
    // (what the game must find: each picture's dots, its size and its anchor, by place, list, side and number)
    const want: Record<string, Record<string, { at: number; pics: unknown[][] }>> = { dungeon: {}, town: {} };
    LISTS.forEach((l, li) => {
      const pics = sides.map((s) => Array.from({ length: longOf(l.name) }, (_, i) => {
        const p = s.find((q) => q.l === li && q.i === pickOf(l, i))!, part = p.part as { ax: number; ay: number }, d = Uint32Array.from(p.d, (v) => (v ? to.get(v)! : 0));
        return [createHash('md5').update(new Uint8Array(d.buffer)).digest('hex'), p.w, p.h, part.ax * 2, part.ay * 2];
      }));
      want.dungeon[l.name] = { at: li, pics };
      if (l.town) want.town[l.name] = { at: li, pics };
    });
    writeFileSync(`${a}/${group}.expect.json`, JSON.stringify(want));
    console.log(`${group}: what is to be found`);
    process.exit(0);
  }
  for (const f of readdirSync(DIR)) if (new RegExp(`^${group}-(\\d+|(big|barrage|fall)-\\d)\\.png$`).test(f)) unlinkSync(`${DIR}/${f}`);
  const parts: object[] = [], partNo = new Map<string, number>(), partOf = (p: object): number => { const j = JSON.stringify(p, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)); let n = partNo.get(j); if (n === undefined) { partNo.set(j, (n = parts.length)); parts.push(JSON.parse(j)); } return n; };
  const pad = (n: number): number => Math.ceil(n / 2) * 2;
  let disk = 0, dots = 0, heldDots = 0, most = 0, frames = 0;
  type P = (typeof sides)[0][0];
  /** Pictures laid on one sheet; where each is. The same picture twice is laid once. */
  const lay = (own: P[], file: string, wide: number): number[][] => {
    const pos: number[][] = [], order = own.map((p, n) => ({ p, n })).sort((x, y) => y.p.h - x.p.h), twin = new Map<string, number[]>();
    let x = 0, y = 0, tall = 0, W = 0;
    const put: { p: P; x: number; y: number }[] = [];
    for (const { p, n } of order) {
      const key = `${p.w}x${p.h}:${Buffer.from(p.d.buffer).toString('latin1')}`, had = twin.get(key);
      if (had) { pos[n] = had; continue; }
      if (x + p.w > wide) { x = 0; y += tall; tall = 0; }
      twin.set(key, (pos[n] = [x, y])); put.push({ p, x, y }); x += pad(p.w); W = Math.max(W, x); tall = Math.max(tall, pad(p.h));
    }
    const H = y + tall, sheet = new Uint32Array(W * H);
    for (const q of put) for (let r = 0; r < q.p.h; r++) for (let c = 0; c < q.p.w; c++) { const v = q.p.d[r * q.p.w + c]; if (v) sheet[(q.y + r) * W + q.x + c] = to.get(v)!; }
    const png = encodePng(W, H, new Uint8Array(sheet.buffer));
    writeFileSync(`${DIR}/${file}`, png); disk += png.length; dots += W * H; most = Math.max(most, W * H); frames += put.length;
    if (H > 4096 || W > 4096) throw new Error(`${file} is ${W} x ${H}`);
    return pos;
  };
  const names = Object.fromEntries(LISTS.map((l, n) => [l.name, n])), held = sides.flatMap((s, v) => s.filter((p) => !LISTS[p.l].pack).map((p) => ({ p, v })));
  const where = lay(held.map((h) => h.p), `${group}-0.png`, WIDE); heldDots = dots;
  const F: number[][] = held.map(({ p }, n) => [0, where[n][0], where[n][1], p.w, p.h, partOf(p.part)]);
  const at: number[][] = [[], []], packs: object[] = [];
  held.forEach(({ p, v }, n) => { const l = LISTS[p.l]; for (let i = p.i; i < longOf(l.name) && pickOf(l, i) === p.i; i++) { at[0].push(v, p.l, i, n); if (l.town) at[1].push(v, p.l, i, n); } });
  for (const pack of ['big', 'barrage', 'fall']) sides.forEach((s, v) => {
    const own = s.filter((p) => LISTS[p.l].pack === pack), file = `${group}-${pack}-${v}.png`, ps = lay(own, file, 512), pat: number[] = [];
    own.forEach((p, n) => { const l = LISTS[p.l]; for (let i = p.i; i < longOf(l.name) && pickOf(l, i) === p.i; i++) pat.push(0, v, p.l, i, n); });
    packs.push({ name: `${pack}:${v}`, sheet: file, frames: own.map((p, n) => [ps[n][0], ps[n][1], p.w, p.h, partOf(p.part)]), at: pat });
  });
  const lens = (town: boolean): number[][] => SIDES.map(() => LISTS.map((l) => (town && !l.town ? 0 : longOf(l.name))));
  // (where the arrow's head is and his bow hand, [side][picture], game dots from his foot: in his own bow's file alone, for they are the same for all)
  const spot = (l: List, li: number, k: 'tip' | 'bow'): number[][][] => sides.map((s) => Array.from({ length: longOf(l.name) }, (_, i) => s.find((p) => p.l === li && p.i === pickOf(l, i))![k]));
  const lists = bowId ? undefined : Object.fromEntries(LISTS.map((l, li) => [l.name, { at: li, n: longOf(l.name), fps: 30, ...(l.hit !== undefined ? { hit: l.hit } : {}), ...(l.next ? { next: l.next } : {}), ...(RM_MOVES[l.name].motion.loop !== undefined ? { loop: 0 } : {}), ...(l.hit !== undefined || l.name.startsWith('big') ? { tip: spot(l, li, 'tip'), bow: spot(l, li, 'bow') } : {}) }]));
  const json = JSON.stringify({ group, sheets: [`${group}-0.png`], frames: F, parts, keys: [{ cls: 'ranger', place: 'dungeon', vet: false, lens: lens(false), at: at[0] }, { cls: 'ranger', place: 'town', vet: false, lens: lens(true), at: at[1] }], packs, names, ...(lists ? { lists } : {}) });
  writeFileSync(`${DIR}/${group}.json`, json);
  const mb = (n: number): string => (n / 1048576).toFixed(2);
  console.log(`BAKED ${group}: ${frames} pictures, ${mb(disk)} MB of sheets and ${mb(json.length)} MB of lists; held always ${mb(heldDots)} MB, every pack too ${mb(dots)} MB (one byte a dot), the biggest sheet ${mb(most)}; ${count.size} colours, ${lost} dots of the rarest ${Math.max(0, count.size - 255)} given their nearest (furthest ${worst.toFixed(0)} of 442)`);
}
