// THE RANGER'S NEW MOVES, BAKED as the Tinkerer's are (tools/tinkerer_moves_pack.py of art/tinkerer-moves): HE WITHOUT HIS BOW is `ranger_moves`; EACH BOW ALONE is
// `ranger_moves-<bow>` (plain, his own, and his six unique ones), the same lists, sides and picture numbers, laid over him at the same anchor. A bow's layer holds the
// dots in which the picture painted whole differs from him without it (the limbs, the string, their shadow on him): the two together are that picture, dot for dot.
// godot/scripts/baked_hero.gd reads each like any hero in packs; its lists are found by name (`names`). What he does standing is held; walking (one pack to a side and a way he goes), the Power
// Draw, the Barrage and his fall are packs, taken in when shown and let go of. Each group is of at most 255 colours: one byte a dot when the game's packer has been over it.
//   node --import tsx tools/ranger_moves_bake.ts paint <side> <dir>     one side, him and his seven bows
//   node --import tsx tools/ranger_moves_bake.ts join <dir>             the files, and in <dir> what tools/ranger_moves_read.gd must find        (the whole: tools/ranger_moves_bake.sh)
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { createHash } from 'node:crypto';
import { BOW_SKIN_OF } from '../src/art/bow_skins';
import { CYAN } from '../src/art/kit';
import { ARROW_LONG } from '../src/art/moves3';
import { RANGER_ANEW } from '../src/art/ranger_anew';
import { RANGER_CALM } from '../src/art/ranger_calm';
import { RM_HIT, RM_MOVES, RM_NEXT, RM_VOLLEY_HIT, longOf, paintRm } from '../src/art/ranger_moves_anew';
import { PLAIN_BOW } from '../src/art/ranger_up';
import type { BowSkin, RuSide } from '../src/art/ranger_up';
import { RU_BODY } from '../src/art/ranger_up_moves';
import { CANVAS3 } from '../src/art/skin';
import { add, mul } from '../src/art/skeleton';
import { turnedStage } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
// @ts-ignore
import { encodePng } from './png.mjs';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
declare const Buffer: any;
const DIR = 'godot/assets/heroes', NAME = 'ranger_moves', FPS = 30;
const SIDES: RuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** HE WITHOUT HIS BOW: nothing of it is made, and its string has no length. */
const NONE: BowSkin = { id: 'none', name: 'no bow', sculpt: (_sc, at) => ({ nocks: [at.q.draw >= 0.2 ? at.s.handR : at.grip, at.q.draw >= 0.2 ? at.s.handR : at.grip], mats: [] }) };
const BOWS: [string, BowSkin][] = [['plain', PLAIN_BOW], ...(Object.entries(BOW_SKIN_OF) as [string, BowSkin][])];
interface List { name: string; pack?: string; hit?: number; next?: number; town?: boolean }
const T = { hit: RM_HIT, next: RM_NEXT };
export const LISTS: List[] = [
  { name: 'tap1', ...T }, { name: 'tap2', ...T }, { name: 'tap3', ...T }, { name: 'hold', hit: RM_VOLLEY_HIT }, { name: 'roll', town: true }, { name: 'struck_f' }, { name: 'struck_b' },
  ...['big_in', 'big_1', 'big_2', 'big_3'].map((name) => ({ name, pack: 'big' })), { name: 'big_go', pack: 'big', hit: 0 }, { name: 'big_end', pack: 'big' },
  { name: 'bar_in', pack: 'barrage' }, { name: 'bar_on', pack: 'barrage', hit: 0 }, { name: 'bar_end', pack: 'barrage' }, { name: 'fall', pack: 'fall' },
  ...['tap1', 'tap2', 'tap3'].flatMap((n) => [0, 1, 2, 3].map((w) => ({ name: `${n}_walk${w}`, pack: `walk${w}`, ...T }))), ...[0, 1, 2, 3].map((w) => ({ name: `hold_walk${w}`, pack: `walk${w}`, hit: RM_VOLLEY_HIT })),
];
/** What settles slowly is painted in every second picture (his own way back to his guard, the breathing of the first step, the end of his fall); the pictures between show the one before. */
const TWOS: Record<string, number> = { tap1: 14, tap2: 14, tap3: 14, hold: 15, big_1: 0, big_end: 8, bar_end: 5, fall: 12 };
const pickOf = (l: string, i: number): number => { const f = TWOS[l]; return f === undefined || i < f ? i : f + Math.floor((i - f) / 2) * 2; };
interface Pic { l: number; i: number; w: number; h: number; ax: number; ay: number; at: number; part?: object; tip?: number[]; bow?: number[] }
const [mode, a1, a2] = process.argv.slice(2);

/** The box of what is there, its corners on every `grid`-th dot from his foot. */
function box(d: Uint32Array, w: number, h: number, ax: number, ay: number, grid: number): [number, number, number, number] | null {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const lo = (v: number, c: number): number => c + Math.floor((v - c) / grid) * grid, hi = (v: number, c: number): number => c + Math.ceil((v + 1 - c) / grid) * grid;
  return [lo(x0, ax), lo(y0, ay), hi(x1, ax), hi(y1, ay)];
}
if (mode === 'paint') {
  paintWithoutCanvas();
  RANGER_ANEW.on = true;
  // (in the paint of the other ten: src/art/ranger_calm.ts; PAINT=anew: as he was before that)
  RANGER_CALM.on = process.env.PAINT !== 'anew';
  mkdirSync(a2, { recursive: true });
  const v = Number(a1), side = SIDES[v], W = CANVAS3.w, H = CANVAS3.h;
  let rub = 0;
  const out = [NAME, ...BOWS.map(([b]) => `${NAME}-${b}`)].map(() => ({ pics: [] as Pic[], bytes: [] as Uint32Array[], at: 0 }));
  LISTS.forEach((l, li) => {
    const him = new Map<number, Uint32Array>();
    [NONE, ...BOWS.map((b) => b[1])].forEach((skin, k) => {
      for (let i = 0; i < longOf(l.name); i++) {
        if (pickOf(l.name, i) !== i) continue;
        const f = paintRm(l.name, i / FPS, side, skin), px = new Uint32Array(new Uint8Array(f.px.d).buffer);
        for (let q = 0; q < px.length; q++) if (!(px[q] >>> 24)) px[q] = 0;
        let d = px;
        if (k === 0) him.set(i, px);
        else { const own = him.get(i)!; d = px.map((c, q) => { if (c === own[q]) return 0; if (!c) rub++; return c; }); }
        const e = box(px, W, H, f.ax, f.ay, 1)!;
        if (e[0] === 0 || e[1] === 0 || e[2] === W || e[3] === H) throw new Error(`${l.name} ${side} ${i} ${skin.id}: cut off by its canvas`);
        const [x0, y0, x1, y1] = box(d, W, H, f.ax, f.ay, k ? 4 : 2) ?? [f.ax, f.ay, f.ax + 4, f.ay + 4], w = x1 - x0, h = y1 - y0, cut = new Uint32Array(w * h), o = out[k];
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0, Y = y + y0; if (X >= 0 && Y >= 0 && X < W && Y < H) cut[y * w + x] = d[Y * W + X]; }
        const p: Pic = { l: li, i, w, h, ax: f.ax - x0, ay: f.ay - y0, at: o.at };
        if (k === 0) {
          const dark = RM_MOVES[l.name].motion.keys[Math.min(i, RM_MOVES[l.name].motion.keys.length - 1)].pose.out ?? 0, st = turnedStage(f.drawn.st, f.spin), n = ['big_1', 'big_2', 'big_3'].indexOf(l.name);
          const game = (q: readonly [number, number, number]): number[] => { const [x, y] = st.at(q); return [Math.round(x - f.ax) / 2, Math.round(y - f.ay) / 2]; }, tip = game(add(f.s.handR, mul(f.s.point, ARROW_LONG * RU_BODY.tall)));
          p.tip = tip; p.bow = game(f.s.handL);
          p.part = {
            ...(dark < 0.98 ? { aura: { x: (p.ax + (f.ax === CANVAS3.ax ? -4 : 4)) / 2, y: p.ay / 2 - 15, r: 23, color: '#28dcf0', a: 0.2 * (1 - dark) } } : {}),
            tails: (f.tails ?? []).map((r) => ({ ...r, x: (r.x - x0) / 2, y: (r.y - y0) / 2 })),
            ...(n >= 0 ? { lights: [{ x: tip[0] + p.ax / 2, y: tip[1] + p.ay / 2, r: 4.5 + n * 3.5, color: CYAN[3], a: 0.25 + 0.15 * n }] } : {}),
          };
        }
        o.pics.push(p); o.bytes.push(cut); o.at += cut.length;
      }
    });
  });
  out.forEach((o, k) => { const all = new Uint32Array(o.at); o.pics.forEach((p, n) => all.set(o.bytes[n], p.at)); writeFileSync(`${a2}/${k}.${v}.raw`, new Uint8Array(all.buffer)); writeFileSync(`${a2}/${k}.${v}.json`, JSON.stringify(o.pics)); });
  console.log(`${side}: ${out[0].pics.length} pictures of him, and seven bows; dots a bow would have to rub out: ${rub}`);
} else {
  const mb = (n: number): string => (n / 1048576).toFixed(2), sum = { disk: 0 }, held: number[] = [], pk: Record<string, number[]> = {}, wants: Record<string, Record<string, [string, number, number, number, number]>> = {};
  for (const f of readdirSync(DIR)) if (/^ranger_moves(-[a-z]+)?((-(big|barrage|fall|walk\d?))?-\d)?\.(png|json)(\.import)?$/.test(f)) unlinkSync(`${DIR}/${f}`);
  [NAME, ...BOWS.map(([b]) => `${NAME}-${b}`)].forEach((group, k) => {
    const sides = SIDES.map((_, v) => { const raw = new Uint32Array(new Uint8Array(readFileSync(`${a1}/${k}.${v}.raw`)).buffer); return (JSON.parse(readFileSync(`${a1}/${k}.${v}.json`, 'utf8')) as Pic[]).map((p) => ({ ...p, d: raw.subarray(p.at, p.at + p.w * p.h) })); });
    type P = (typeof sides)[0][0];
    // (one list of colours for all of it: the 255 most seen; the rest, a dot here and there, take their nearest)
    const count = new Map<number, number>();
    for (const s of sides) for (const p of s) for (const c of p.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
    const by = [...count].sort((p, q) => q[1] - p[1]), keep = by.slice(0, 255).map((p) => p[0]), to = new Map(keep.map((c) => [c, c]));
    let lost = 0, worst = 0, disk = 0, dots = 0, pictures = 0;
    for (const [c, n] of by.slice(255)) {
      let best = keep[0], most = Infinity;
      for (const q of keep) { const e = [0, 8, 16].reduce((s, sh) => s + (((c >>> sh) & 255) - ((q >>> sh) & 255)) ** 2, 0) + 9 * ((c >>> 24) - (q >>> 24)) ** 2; if (e < most) { most = e; best = q; } }
      to.set(c, best); lost += n; worst = Math.max(worst, Math.sqrt(most));
    }
    const parts: object[] = [], partNo = new Map<string, number>();
    const partOf = (p: P): number => { const j = JSON.stringify({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, ...(p.part ?? {}) }, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)); let n = partNo.get(j); if (n === undefined) { partNo.set(j, (n = parts.length)); parts.push(JSON.parse(j)); } return n; };
    /** Pictures on one sheet, the same one once: each one's number among those that are there; and where those are. */
    const lay = (own: P[], file: string, wide: number): { no: number[]; frames: number[][] } => {
      const twin = new Map<string, number>(), first: P[] = [], no = own.map((p) => { const key = `${p.w}x${p.h}:${p.ax}:${p.ay}:${JSON.stringify(p.part ?? 0)}:${createHash('md5').update(p.d).digest('hex')}`; let n = twin.get(key); if (n === undefined) { twin.set(key, (n = first.length)); first.push(p); } return n; });
      const order = first.map((_, n) => n).sort((x, y) => first[y].h - first[x].h || x - y), frames: number[][] = [];
      let x = 0, y = 0, tall = 0, W = 0;
      for (const n of order) { const p = first[n]; if (x + p.w > wide) { x = 0; y += tall; tall = 0; } frames[n] = [x, y, p.w, p.h, partOf(p)]; x += p.w; W = Math.max(W, x); tall = Math.max(tall, p.h); }
      const H = y + tall, sheet = new Uint32Array(W * H);
      if (H > 4096) throw new Error(`${file}: ${W} x ${H}`);
      first.forEach((p, n) => { for (let r = 0; r < p.h; r++) for (let c = 0; c < p.w; c++) { const q = p.d[r * p.w + c]; if (q) sheet[(frames[n][1] + r) * W + frames[n][0] + c] = to.get(q)!; } });
      const png = encodePng(W, H, new Uint8Array(sheet.buffer));
      writeFileSync(`${DIR}/${file}`, png); disk += png.length; dots = W * H; pictures += first.length;
      return { no, frames };
    };
    const at: number[][] = [[], []], still = sides.flatMap((s, v) => s.filter((p) => !LISTS[p.l].pack).map((p) => ({ p, v }))), main = lay(still.map((h) => h.p), `${group}-0.png`, 2048);
    const spread = (p: P, put: (i: number) => void): void => { const l = LISTS[p.l].name; for (let i = p.i; i < longOf(l) && pickOf(l, i) === p.i; i++) put(i); };
    held.push(dots);
    still.forEach(({ p, v }, n) => spread(p, (i) => { at[0].push(v, p.l, i, main.no[n]); if (LISTS[p.l].town) at[1].push(v, p.l, i, main.no[n]); }));
    const packs: object[] = [];
    for (const pack of ['big', 'barrage', 'fall', 'walk0', 'walk1', 'walk2', 'walk3']) sides.forEach((s, v) => {
      const own = s.filter((p) => LISTS[p.l].pack === pack), file = `${group}-${pack}-${v}.png`, laid = lay(own, file, 768), pat: number[] = [];
      own.forEach((p, n) => spread(p, (i) => pat.push(0, v, p.l, i, laid.no[n])));
      (pk[pack] ??= []).push(dots);
      packs.push({ name: `${pack}-${v}`, sheet: file, frames: laid.frames, at: pat });
    });
    const lens = (town: boolean): number[][] => SIDES.map(() => LISTS.map((l) => (town && !l.town ? 0 : longOf(l.name))));
    const of = <X>(f: (l: List, li: number) => X | undefined): Record<string, X> => Object.fromEntries(LISTS.map((l, li) => [l.name, f(l, li)]).filter((q) => q[1] !== undefined)) as Record<string, X>;
    const spot = (li: number, what: 'tip' | 'bow'): number[][][] => sides.map((s) => Array.from({ length: longOf(LISTS[li].name) }, (_, i) => s.find((p) => p.l === li && p.i === pickOf(LISTS[li].name, i))![what]!));
    const own = k ? {} : {
      fps: of(() => FPS), hit: of((l) => (l.hit === undefined ? undefined : l.hit / FPS)), next: of((l) => (l.next === undefined ? undefined : l.next / FPS)),
      points: { bow: of((l, li) => (l.hit === undefined || l.pack?.startsWith('walk') ? undefined : spot(li, 'bow'))), tip: of((l, li) => (/^big_[123]$/.test(l.name) ? spot(li, 'tip') : undefined)) },
    };
    const json = JSON.stringify({ mark: 'moves', group, names: of((_, li) => li), sheets: [`${group}-0.png`], frames: main.frames.map((f) => [0, ...f]), parts, packs, keys: [{ cls: 'ranger', place: 'dungeon', vet: false, lens: lens(false), at: at[0] }, { cls: 'ranger', place: 'town', vet: false, lens: lens(true), at: at[1] }], ...own });
    writeFileSync(`${DIR}/${group}.json`, json);
    sum.disk += disk + json.length;
    // (what is to be found: `<list>|<side>|<picture>`: its dots, its size, its anchor)
    const want: Record<string, [string, number, number, number, number]> = (wants[group] = {});
    sides.forEach((s, v) => s.forEach((p) => { const d = p.d.map((c) => (c ? to.get(c)! : 0)), t = createHash('md5').update(d).digest('hex'); spread(p, (i) => { want[`${LISTS[p.l].name}|${v}|${i}`] = [t, p.w, p.h, p.ax, p.ay]; }); }));
    console.log(`BAKED ${group}: ${pictures} pictures, ${mb(disk)} MB of sheets, ${mb(json.length)} MB of lists; ${count.size} colours, ${lost} dots of the rarest ${Math.max(0, count.size - 255)} given their nearest (furthest ${worst.toFixed(0)} of 442)`);
  });
  writeFileSync(`${a1}/expect.json`, JSON.stringify(wants));
  const most = (n: number[]): number => Math.max(...n.slice(0, 8)) + Math.max(...n.slice(8));
  console.log(`IN ALL ${mb(sum.disk)} MB on disk (before tools/ranger_moves_squeeze.py). HELD, one byte a dot, him and his largest bow: always ${mb(held[0] + Math.max(...held.slice(1)))} MB; besides, a side: walking one way ${mb(Math.max(...[0, 1, 2, 3].map((w) => most(pk[`walk${w}`]))))}, Power Draw ${mb(most(pk.big))}, Barrage ${mb(most(pk.barrage))}, fall ${mb(most(pk.fall))}`);
}
