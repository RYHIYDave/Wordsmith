// THE NECROMANCER PAINTED LIKE THE REST (raven_queen.ts), HER COURT AND HER WHEEL, BAKED: one byte a dot, each dot the number of its colour in a list (`inks`), 0 nothing;
// laid out as godot/scripts/heroes/six_art.gd reads a new hero, under names of their own beside the ones there are, so that the game shows them only with its switch on
// (six_art.gd RAVEN, `--raven=1`):
//   necromancer_raven_anew(.json, -<pack>-<side>.png)   she, her lists by the names and lengths of the ones before them
//   necromancer_raven_anew-<thorn|moon|spine>           she with another scythe in her hand: what her hands hold it in (not the Harvest, her end, her habits)
//   necromancer_raven_<guard|lady|cook|jester|digger|champion|wheel>, and the five two thirds as large, _small
//   npx tsx tools/heroes6_raven_bake.ts paint <what> <side 0-7> <dir> [lists,by,name]     what: plain | thorn | moon | spine | one of the names above | <one of the five>_small
//   npx tsx tools/heroes6_raven_bake.ts join <dir> [what,what]                            lays them together: godot/assets/heroes/necromancer_raven*
//   npx tsx tools/heroes6_raven_bake.ts all <dir> [what,what]                             all of it, four sides at a time
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { spawn } from 'node:child_process';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { SPIN, SIDES as TURNED } from '../src/art/heroes6/necromancer';
import type { WuSide } from '../src/art/warrior_up';
import { turnedStage } from '../src/art/warrior_up';
import { stage } from '../src/art/skin';
import { CROWN5, CROWN5_LIT, FLAME5, overOf, ravenOver } from '../src/art/heroes6/raven_queen';
import { RAVEN_MOVES as MOVES, STRIDES, paintRavenMove as paintMove, ravenBladeLine, ravenEdgeAt, ravenPose as poseOf } from '../src/art/heroes6/raven_queen_moves';
import { CCANVAS, CHAMP_CANVAS, CHAMP_MOVES, COURT, COURT_MOVES, champPose, courtPose, paintChampion, paintCourt } from '../src/art/heroes6/raven_court';
import type { Courtier } from '../src/art/heroes6/raven_court';
import type { ScytheLook } from '../src/art/heroes6/necromancer';
import { RCURL, RWHEEL, paintRavenBone, paintRavenWheel } from '../src/art/heroes6/raven_wheel';
import type { Px } from '../src/engine/px';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[]; execPath: string; execArgv: string[]; exitCode?: number };
declare const Buffer: any;

/** The sides in the order the GAME counts them (godot/scripts/baked_hero.gd SIDES), which is not the order she is turned round in. */
const SIDES: readonly WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
if (SIDES.some((s) => !TURNED.includes(s))) throw new Error('a side she has not');
const DIR = 'godot/assets/heroes/', RIM = [34, 208, 224], EDGE = [28, 128, 146];
/** A LIST: which picture of which move stands at each place (thirty a second); the places between show the one before again. */
interface List { name: string; pack: string; at: (readonly [string, number])[]; loop?: number; hit?: number; next?: number; stride?: number }
const run = (m: string, n = MOVES[m].n, from = 0): [string, number][] => Array.from({ length: n }, (_, i) => [m, from + i]);
const every = (k: number, from: number, l: [string, number][]): [string, number][] => l.map(([m, f], i) => (i < from ? [m, f] : [m, f - ((i - from) % k)]));
const tap = (m: string): List => { const q = MOVES[m]; return { name: m, pack: 'reap', at: every(2, (q.hit as number) + 3, run(m)), hit: q.hit, next: q.next }; };
export const LISTS: List[] = [
  { name: 'stand', pack: 'go', at: every(3, 0, run('stand')), loop: 0 },
  { name: 'stand2', pack: 'look', at: every(2, 0, run('habit1')) }, { name: 'stand3', pack: 'look', at: every(2, 0, run('habit2')) },
  { name: 'run', pack: 'go', at: run('run'), loop: 0, stride: STRIDES.run },
  { name: 'town_stand', pack: 'town', at: every(3, 0, run('town_stand')), loop: 0 }, { name: 'town_walk', pack: 'town', at: run('town_walk'), loop: 0, stride: STRIDES.town_walk },
  tap('tap1'), tap('tap2'), tap('tap3'),
  { name: 'hold', pack: 'reap', at: every(2, 8, run('hold')), hit: MOVES.hold.hit },
  { name: 'roll', pack: 'go', at: run('roll', 13) },
  // (0.8 s to the first step: she takes hold, and waits with the bare blade)
  { name: 'big_in', pack: 'big', at: [...run('big_in'), ...every(2, 0, run('big_0', 12))] },
  // (round and round; `big_up1` to `3`, six pictures each: the bones climbing from one step to the next, played once before it)
  ...[1, 2, 3].flatMap((k): List[] => [{ name: `big_${k}`, pack: 'big', at: every(2, 0, run(`big_${k}`)), loop: 0 }, { name: `big_up${k}`, pack: 'big', at: run(`big_up${k}`) }]),
  // (let go of: the wheel leaves her hand at `hit`; then `big_wait`, hand out, round and round till it is back, and `big_end`)
  { name: 'big_go', pack: 'big', at: every(2, 11, run('big_go3')), hit: MOVES.big_go3.hit },
  { name: 'big_wait', pack: 'big', at: every(4, 0, run('big_wait')), loop: 0 },
  ...[1, 2].map((k): List => ({ name: `big_go${k}`, pack: 'big', at: [...run(`big_go${k}`, 8), ...every(2, 3, run('big_go3', 10, 8))], hit: 8 })),
  { name: 'big_end', pack: 'big', at: every(2, 5, run('big_end')), hit: 1 },
  { name: 'struck_f', pack: 'go', at: run('struck_f') }, { name: 'struck_b', pack: 'go', at: run('struck_b') },
  ...(MOVES.fall ? [{ name: 'fall', pack: 'fall', at: every(2, 4, run('fall')) }] : []),
];
/** On her class card: from before only; she stands, and now and then she looks at her scythe. */
const CARD: List = { name: 'card', pack: 'card', at: [...every(3, 0, run('stand')), ...every(2, 0, run('habit1'))], loop: 0 };
const TURNS = 12, LOOKS = ['plain', 'thorn', 'moon', 'spine'], WHATS = [...LOOKS, ...COURT, ...COURT.map((w) => `${w}_small`), 'champion', 'wheel'];
interface One { list: string; i: number; w: number; h: number; ax: number; ay: number; d: string; tip?: number[]; root?: number[] }
interface Part { lists: { name: string; pack: string; n: number; show: number[]; loop?: number; hit?: number; next?: number; stride?: number }[]; colours: number[]; pics: One[] }

const colours: number[] = [], at = new Map<number, number>(), pics: One[] = [];
function keep(list: string, i: number, px: Px, ax: number, ay: number, more: { tip?: number[]; root?: number[] } = {}): void {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) { x0 = x1 = ax; y0 = y1 = ay; }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) throw new Error(`${list} ${i}: cut off by its canvas`);
  x0 -= Math.abs(ax - x0) % 2; y0 -= Math.abs(ay - y0) % 2;
  const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const q = ((y + y0) * px.w + x + x0) * 4;
    if (x + x0 >= px.w || y + y0 >= px.h || !px.d[q + 3]) continue;
    // (one byte knows no half-clear dot: the friend's edge, half clear in the live painter, is the colour it has over a dark floor)
    const rim = px.d[q + 3] < 255 && px.d[q] === RIM[0] && px.d[q + 1] === RIM[1], c = rim ? (EDGE[0] << 16) | (EDGE[1] << 8) | EDGE[2] : (px.d[q] << 16) | (px.d[q + 1] << 8) | px.d[q + 2];
    let n = at.get(c);
    if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); }
    d[y * w + x] = n + 1;
  }
  pics.push({ list, i, w, h, ax: ax - x0, ay: ay - y0, d: Buffer.from(d.buffer).toString('base64'), ...more });
}
/** Which picture each place of a list shows: the first place with the same one. */
const shown = (l: List): number[] => l.at.map(([m, f]) => l.at.findIndex(([n, g]) => n === m && g === f));

/** WHAT HER BLADE SWEEPS in each reap, told as numbers for the game to lay as light (necromancer_look.gd): every quarter of a picture while it cuts, four places of the blade's edge
 * from its root to its point, in game pixels from her foot, from each side. */
function sweeps(lists: Record<string, object>): void {
  const c = { w: 400, h: 400, ax: 200, ay: 200 };
  for (const m of ['tap1', 'tap2', 'tap3']) {
    if (!lists[m]) continue;
    const [f0, f1] = MOVES[m].cut as readonly [number, number], step = 0.25;
    (lists[m] as Record<string, unknown>).sweep = { from: f0, step, at: SIDES.map((side) => {
      const st = turnedStage(stage('front', c.ax, c.ay, c), SPIN[side]);
      return Array.from({ length: Math.round((f1 - f0) / step) + 1 }, (_, i) => { const e = ravenEdgeAt(m, f0 + i * step); return [0, 3, 6, 8].flatMap((k) => { const [x, y] = st.at(e[k]); return [Math.round((x - c.ax) * 5) / 10, Math.round((y - c.ay) * 5) / 10]; }); });
    }) };
  }
}
const [mode, what, sideN, dir, only] = process.argv.slice(2);
if (mode === 'paint') {
  paintWithoutCanvas();
  mkdirSync(dir, { recursive: true });
  const side = SIDES[Number(sideN)], lists: Part['lists'] = [], wanted = only ? only.split(',') : null;
  const info = (l: List): boolean => { if (wanted && !wanted.includes(l.name)) return false; lists.push({ name: l.name, pack: l.pack, n: l.at.length, show: shown(l), loop: l.loop, hit: l.hit, next: l.next, stride: l.stride }); return true; };
  if (LOOKS.includes(what)) {
    for (const l of Number(sideN) === 0 ? [...LISTS, CARD] : LISTS) {
      if ((what !== 'plain' && ['big', 'fall', 'look'].includes(l.pack)) || !info(l)) continue;
      const show = shown(l);
      l.at.forEach(([m, f], i) => {
        if (show[i] !== i) return;
        const c = poseOf(m, f).grow > 0.02 ? { w: 600, h: 440, ax: 300, ay: 320 } : { w: 320, h: 270, ax: 160, ay: 190 }, p = paintMove(m, f / 30, side, { marked: true, scythe: what as ScytheLook }, c), q = poseOf(m, f), lies = ravenOver(q, p.bones)?.lies, e = ravenBladeLine(p.bones.top, p.bones.way, p.bones.blade, q.grow, 8, what as ScytheLook).map((v) => (lies ? lies(v) : v));
        const to = (v: readonly [number, number]): number[] => [Math.round((v[0] - c.ax) * 5) / 10, Math.round((v[1] - c.ay) * 5) / 10];
        // (thrown, the point is her open hand)
        const tip = q.thrown ? to(p.at(p.bones.haR)) : to(p.at(e[e.length - 1])), root = q.thrown ? tip : to(p.at(e[0]));
        keep(l.name, i, p.px, c.ax, c.ay, { tip, root });
      });
    }
  } else if (what === 'champion' || COURT.includes(what.replace('_small', '') as Courtier)) {
    const big = what === 'champion', who = what.replace('_small', '') as Courtier, small = what.endsWith('_small');
    for (const [name, m] of Object.entries(big ? CHAMP_MOVES : COURT_MOVES) as [string, { n: number; loop?: boolean; hit?: number }][]) {
      if (name === 'dead_dig' && who !== 'digger') continue;
      const all = Array.from({ length: m.n }, (_, i) => [name, i] as [string, number]), slow = name.endsWith('_stand') ? (big ? 4 : 3) : name === 'giant_run' || name.endsWith('_burst') || name.endsWith('_rise') || name.endsWith('_crumble') ? 2 : 1;
      const l: List = { name, pack: 'dead', at: name === 'giant_strike' ? every(2, 10, all) : every(slow, 0, all), loop: m.loop ? 0 : undefined, hit: m.hit };
      if (!info(l)) continue;
      const show = shown(l), C = big ? CHAMP_CANVAS : CCANVAS;
      l.at.forEach(([, f], i) => { if (show[i] === i) keep(name, i, (big ? paintChampion(champPose(name, f), side) : paintCourt(who, courtPose(who, name, f), side, C, undefined, undefined, small)).px, C.ax, C.ay); });
    }
  } else if (what === 'wheel') {
    for (const step of [1, 2, 3]) {
      if (info({ name: `wheel_${step}`, pack: `wheel${step}`, at: Array.from({ length: TURNS }, (_, i) => ['w', i]), loop: 0 })) for (let i = 0; i < TURNS; i++) keep(`wheel_${step}`, i, paintRavenWheel(80 + (i * 360) / TURNS, side, step), RWHEEL.ax, RWHEEL.ay);
      // (the three pictures from the blade she lifted to the wheel; wheel_N goes on from them)
      if (info({ name: `wheel_from_${step}`, pack: `wheel${step}`, at: [0, 1, 2].map((i) => ['f', i]) })) for (let i = 0; i < 3; i++) keep(`wheel_from_${step}`, i, paintRavenWheel(-10 + i * 30, side, step, RCURL[i]), RWHEEL.ax, RWHEEL.ay);
    }
    if (Number(sideN) === 0) ['bone_long', 'bone_rib', 'bone_splinter'].forEach((name, k) => { if (info({ name, pack: 'bones', at: Array.from({ length: TURNS }, (_, i) => ['b', i]), loop: 0 })) for (let i = 0; i < TURNS; i++) keep(name, i, paintRavenBone(k, (i * 360) / TURNS), 20, 20); });
  } else throw new Error(`nothing is called ${what}`);
  writeFileSync(`${dir}/${what}-${sideN}.gz`, gzipSync(JSON.stringify({ lists, colours, pics } as Part), { level: 1 }));
  console.log(`${what} ${sideN}: ${pics.length} pictures, ${colours.length} colours`);
}

// ---- laid together ----
function png(w: number, h: number, d: Uint8Array): any {
  // (each sheet by the way of writing it that comes out shortest)
  const pack = (f: number, strategy: number): any => { const raw = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w + 1)] = f; for (let x = 0; x < w; x++) { const l = f === 1 && x ? d[y * w + x - 1] : 0, u = f === 2 && y ? d[(y - 1) * w + x] : 0; raw[y * (w + 1) + 1 + x] = (d[y * w + x] - l - u) & 255; } } return deflateSync(raw, { level: 9, memLevel: 9, strategy }); };
  const body = [pack(0, 0), pack(0, 1), pack(1, 0), pack(2, 0), pack(2, 1)].sort((a, b) => a.length - b.length)[0];
  const part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
}
const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;
/** SHE STANDS WITHOUT A SHIMMER: a dot that is one colour for a picture or two, and before and after that another, the same, stays that other. */
function calm(ps: { w: number; h: number; ax: number; ay: number; px: Uint8Array }[]): void {
  const n = ps.length, at = (k: number, x: number, y: number): number => { const p = ps[((k % n) + n) % n], X = x + p.ax, Y = y + p.ay; return X < 0 || Y < 0 || X >= p.w || Y >= p.h ? 0 : p.px[Y * p.w + X]; };
  for (let pass = 0; pass < 2; pass++) ps.forEach((p, k) => {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const c = p.px[y * p.w + x], a = at(k - 1, x - p.ax, y - p.ay);
      if (a !== c && a && c) for (let far = 1; far <= 2; far++) if (at(k + far, x - p.ax, y - p.ay) === a) { p.px[y * p.w + x] = a; break; }
    }
  });
}
function join(whats: string, group: string, from: string): string {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${from}/${whats}-${s}.gz`)).toString()) as Part);
  // (she and what she holds: one list of colours for all of them, so that what lights her crown lights it whatever is in her hand)
  const she = LOOKS.includes(whats), all: number[] = [], n = new Map<number, number>();
  for (const s of she ? LOOKS.filter((l) => l !== whats && SIDES.every((_, k) => readdirSync(from).includes(`${l}-${k}.gz`))).flatMap((l) => SIDES.map((_, k) => JSON.parse(gunzipSync(readFileSync(`${from}/${l}-${k}.gz`)).toString()) as Part)).concat(sides) : sides) for (const c of s.colours) if (!n.has(c)) { n.set(c, 0); all.push(c); }
  all.sort((a, b) => a - b);
  if (all.length > 255) throw new Error(`${group}: ${all.length} colours`);
  // (each colour's number is about how light it is: what looks at a sheet without the list sees her in greys)
  const light = (c: number): number => 0.3 * (c >> 16) + 0.59 * ((c >> 8) & 255) + 0.11 * (c & 255), slots: string[] = new Array(256).fill('#00000000');
  [...all].sort((a, b) => light(a) - light(b)).reduce((last, c, k) => { const v = Math.min(255 - (all.length - 1 - k), Math.max(last + 1, Math.round(light(c)))); n.set(c, v); slots[v] = hex(c); return v; }, 0);
  const names = sides[0].lists.map((l) => l.name), parts: object[] = [], packs: object[] = [], lens = sides.map((s) => names.map((m) => s.lists.find((l) => l.name === m)?.n ?? 0));
  const tips: Record<string, { tip: number[][][]; root: number[][][] }> = {};
  let dots = 0, bytes = 0, most = 0, fight = 0;
  sides.forEach((s, side) => {
    for (const pack of [...new Set(s.lists.map((l) => l.pack))]) {
      const lists = s.lists.filter((l) => l.pack === pack), mine = s.pics.filter((p) => lists.some((l) => l.name === p.list)).map((p) => {
        const raw = Buffer.from(p.d, 'base64'), u = new Uint16Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
        return { ...p, px: Uint8Array.from(u, (v) => (v ? (n.get(s.colours[v - 1]) as number) : 0)), as: 0 };
      });
      for (const l of lists) if (l.name === 'stand' || l.name === 'town_stand') calm([...new Set(l.show)].map((k) => mine.find((p) => p.list === l.name && p.i === k) as (typeof mine)[0]));
      // (a picture painted twice is kept once)
      const own: typeof mine = [], known = new Map<string, number>();
      for (const p of mine) { const key = `${p.w},${p.h},${p.ax},${p.ay},${Buffer.from(p.px).toString('latin1')}`; let k = known.get(key); if (k === undefined) { known.set(key, (k = own.length)); own.push(p); } p.as = k; }
      const by = own.map((p, i) => ({ p, i })).sort((a, b) => b.p.h - a.p.h), area = own.reduce((a, p) => a + p.w * p.h, 0), WIDE = Math.min(2048, Math.max(256, Math.ceil(Math.sqrt(area) / 64) * 64 + 64)), pos: number[][] = [];
      let x = 0, y = 0, tall = 0, wide = 0;
      for (const { p, i } of by) { if (x + p.w > WIDE) { x = 0; y += tall; tall = 0; } pos[i] = [x, y]; x += p.w; wide = Math.max(wide, x); tall = Math.max(tall, p.h); }
      const H = y + tall, sheet = new Uint8Array(wide * H), frames: number[][] = [], a: number[] = [];
      own.forEach((p, i) => {
        const [X, Y] = pos[i];
        for (let r = 0; r < p.h; r++) sheet.set(p.px.subarray(r * p.w, (r + 1) * p.w), (Y + r) * wide + X);
        frames.push([X, Y, p.w, p.h, parts.length]);
        parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, ...(!she ? {} : { aura: { x: p.ax / 2, y: p.ay / 2 - 15, r: 23, color: '#28dcf0', a: 0.2 } }) });
      });
      for (const l of lists) {
        const L = names.indexOf(l.name), T = (tips[l.name] ??= { tip: [], root: [] });
        T.tip[side] = []; T.root[side] = [];
        l.show.forEach((k, i) => { const p = mine.find((q) => q.list === l.name && q.i === k); if (!p) throw new Error(`${l.name} ${k}`); a.push(0, side, L, i, p.as); if (p.tip) { T.tip[side].push(p.tip); T.root[side].push((p.root as number[]).map(Math.round)); } });
      }
      const file = `${group}-${pack}-${side}.png`, b = png(wide, H, sheet);
      writeFileSync(DIR + file, b);
      dots += wide * H; bytes += b.length; most = Math.max(most, wide * H); if (['go', 'reap'].includes(pack)) fight += wide * H;
      packs.push({ name: `${pack}:${side}`, sheet: file, frames, at: a });
    }
  });
  const lists: Record<string, object> = {};
  for (const l of sides[0].lists) lists[l.name] = { at: names.indexOf(l.name), n: l.n, fps: 30, ...(l.hit !== undefined ? { hit: Math.round((l.hit / 30) * 1000) / 1000, hit_picture: l.hit } : {}), ...(l.loop !== undefined ? { loop: Math.round((l.loop / 30) * 1000) / 1000 } : {}), ...(l.next !== undefined ? { next: Math.round((l.next / 30) * 1000) / 1000 } : {}), ...(l.stride !== undefined ? { stride: Math.round(l.stride * 10000) / 10000 } : {}), ...(tips[l.name].tip[0]?.length ? tips[l.name] : {}) };
  // THE CROWN: for none to five of her dead, the list of colours with so many of its bones alight (the middle one first, then outward); the flames of the others are not seen
  const lit = (k: number): string[] => { const o = [...slots], at5 = ([r, g, b]: readonly [number, number, number]): number | undefined => n.get((r << 16) | (g << 8) | b); for (let i = 0; i < 5; i++) { if (i < k) CROWN5[i].forEach((c, t) => { const v = at5(c); if (v !== undefined) o[v] = hex((CROWN5_LIT[t][0] << 16) | (CROWN5_LIT[t][1] << 8) | CROWN5_LIT[t][2]); }); else FLAME5[i].forEach((c) => { const v = at5(c); if (v !== undefined) o[v] = '#00000000'; }); } for (const [c, v] of n) { const q = overOf([c >> 16, (c >> 8) & 255, c & 255]); if (q) { const w = q.i < k ? q.lit : q.under; o[v] = hex((w[0] << 16) | (w[1] << 8) | w[2]); } } return o; };
  const halo = she ? { inks_by_dead: [0, 1, 2, 3, 4, 5].map(lit) } : {};
  if (whats === 'plain') sweeps(lists as Record<string, object>);
  const json = JSON.stringify({ group, sheets: [], frames: [], parts, keys: [{ cls: 'necromancer', place: 'dungeon', vet: false, lens, at: [] }], packs, lists, names: Object.fromEntries(names.map((m, i) => [m, i])), inks: she ? lit(0) : slots, ...halo });
  writeFileSync(`${DIR}${group}.json`, json);
  const mb = (v: number): string => (v / 1048576).toFixed(2);
  return `${group}: ${parts.length} pictures, ${packs.length} sheets, ${all.length} colours; ${mb(bytes)} MB of pictures and ${mb(json.length)} MB of numbers on disk; ${mb(dots)} MB if every sheet were in memory, ${mb(fight)} for her fight from all eight sides, the biggest sheet ${mb(most)}`;
}
if (mode === 'join') {
  paintWithoutCanvas();
  const have = (w: string): boolean => SIDES.every((_, s) => readdirSync(what).includes(`${w}-${s}.gz`));
  for (const w of sideN ? sideN.split(',') : WHATS) if (have(w)) console.log(join(w, w === 'plain' ? 'necromancer_raven_anew' : LOOKS.includes(w) ? `necromancer_raven_anew-${w}` : `necromancer_raven_${w}`, what));
}
if (mode === 'all') {
  const todo = (sideN ? sideN.split(',') : WHATS).flatMap((w) => SIDES.map((_, s) => [w, String(s)])), me = process.argv[1];
  let bad = 0;
  const next = (): Promise<void> => { const q = todo.shift(); return q ? new Promise<void>((ok) => spawn(process.execPath, [...process.execArgv, me, 'paint', q[0], q[1], what], { stdio: 'inherit' }).on('close', (c: number) => { if (c) bad++; ok(); })).then(next) : Promise.resolve(); };
  void Promise.all([0, 1, 2, 3].map(next)).then(() => { if (bad) { console.log(`${bad} NOT PAINTED`); process.exitCode = 1; return; } spawn(process.execPath, [...process.execArgv, me, 'join', what, ...(sideN ? [sideN] : [])], { stdio: 'inherit' }); });
}
