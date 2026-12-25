// THE GLADIATOR BAKED FOR THE GAME: godot/assets/heroes/gladiator_anew.json and its sheets, as godot/scripts/baked_hero.gd and the new heroes' loader read them
// (the lists by their names). ONE BYTE A DOT: each dot the place of its colour in gladiator_anew-inks.png (256 by 1, its edge half seen through).
//   What changes its colour in the game is places too, no pictures: `worn` (the favour's fire, nine steps up the crest) and `looks` (four weapons: the blade, its
//   hollow, the shield's face): each says which places change, and to what.
//   npx tsx tools/heroes6_gladiator_bake.ts paint <sides, as 0,1> <dir>    four of these at once;   then ... join <dir>; ... scraps: the hold's rule 4 read from the files          all of it: tools/heroes6_gladiator_bake.sh
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateSync, inflateSync } from 'node:zlib';
import { deserialize, serialize } from 'node:v8';
import { steady } from '../src/art/anew_solid';
import { BANDS, BLADE_STEEL, BURNS, CREST_RED, G_CANVAS, G_SIDES, HOLLOW, MARKS, SHIELD_RAYS, paintGladiator, shieldAlone } from '../src/art/heroes6/gladiator';
import type { GPosed, GSide } from '../src/art/heroes6/gladiator';
import { poseAt as poseOf } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import { SHIELD, TWO } from '../src/art/heroes6/gladiator_ways';
import { gone } from '../src/art/warrior_anew';
import { hash } from '../src/art/kit';
import { Px } from '../src/engine/px';
import { stage } from '../src/art/skin';
import { turnedStage } from '../src/art/warrior_up';
import type { V3 } from '../src/art/skeleton';
import { edgeOf, png } from './heroes6_gladiator_lib';
import { looked } from './heroes6_gladiator_hold_seen';
import { swordAlone } from './heroes6_gladiator_icons';

// (HIS TWO WAYS, each a file of its own: WAY=two for the two swords; else sword and shield)
const TWIN = process.env.WAY === 'two', MOVES = TWIN ? TWO : SHIELD, poseAt = (m: GMove, f: number): GPosed => poseOf(m, f, TWIN ? { arms: 'two' } : {});
const DIR = 'godot/assets/heroes/', G = TWIN ? 'gladiator_two_anew' : 'gladiator_anew', SIDES: GSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** A list: the move, which of its pictures (thirty a second), how fast they are shown, the picture (of thirty a second) in which its blow lands, whether it goes round
 * (from where, in seconds), what strikes in it, and whether it is kept in packs of its own (taken in only when it is wanted). */
interface L { mv: string; f: number[]; fps: number; hit?: number; loop?: number; what?: 'R' | 'S'; pack?: boolean; still?: boolean; stride?: number; sweep?: readonly [number, number]; both?: boolean }
const every = (n: number, st: number, last = false): number[] => { const o: number[] = []; for (let f = 0; f < n; f += st) o.push(f); if (last && o[o.length - 1] !== n) o.push(n); return o; };
// (its last picture is the first of what follows it, and is left to that)
const whole = (mv: string): number[] => every(MOVES[mv].n, 1), PACE = 4.6;
const LISTS: Record<string, L> = TWIN ? {
  stand: { mv: 'stand', f: every(48, 3), fps: 10, loop: 0, still: true },
  stand2: { mv: 'stand2', f: every(40, 2), fps: 15, pack: true },
  run: { mv: 'run', f: every(16, 1), fps: 30, loop: 0, stride: (PACE * 16) / 30 },
  town_stand: { mv: 'town_stand', f: every(60, 3), fps: 10, loop: 0, pack: true, still: true },
  town_walk: { mv: 'town_walk', f: every(20, 1), fps: 30, loop: 0, pack: true, stride: (PACE * 20) / 30 },
  tap1: { mv: 'tap1', f: whole('tap1'), fps: 30, hit: 5, sweep: [3.5, 8], both: true },
  tap2: { mv: 'tap2', f: whole('tap2'), fps: 30, hit: 5, sweep: [3.5, 8.5], both: true },
  tap3: { mv: 'tap3', f: whole('tap3'), fps: 30, hit: 8, sweep: [6, 12], both: true },
  tap1_home: { mv: 'tap1_home', f: whole('tap1_home'), fps: 30 },
  // (the blade goes under them at 18; he catches the other at 41 and tears both open: 44, `tear`)
  hold: { mv: 'hold', f: whole('hold'), fps: 30, hit: 18, sweep: [15, 39] },
  roll: { mv: 'roll', f: whole('roll'), fps: 30 },
  big_in: { mv: 'big_in', f: whole('big_in'), fps: 30 },
  big_1: { mv: 'big_1', f: every(20, 2), fps: 15, loop: 0 },
  big_2: { mv: 'big_2', f: every(16, 2), fps: 15, loop: 0 },
  big_3: { mv: 'big_3', f: every(12, 1), fps: 30, loop: 0 },
  // OVER THEIR HEADS: up; from one to the next; a cut on each one's shoulders (lands at 5); home with a turn
  big_go: { mv: 'up', f: every(7, 1), fps: 30 },
  over_leap: { mv: 'leap', f: every(9, 1), fps: 30 },
  over_cut: { mv: 'cut', f: every(9, 1), fps: 30, hit: 5, sweep: [2, 7], both: true },
  big_end: { mv: 'home', f: whole('home'), fps: 30 },
  struck_f: { mv: 'struck_f', f: whole('struck_f'), fps: 30 },
  struck_b: { mv: 'struck_b', f: whole('struck_b'), fps: 30 },
  fall: { mv: 'fall', f: every(72, 2, true), fps: 15, pack: true },
} : {
  stand: { mv: 'stand', f: every(60, 3), fps: 10, loop: 0, still: true },
  stand2: { mv: 'cheer', f: every(54, 2, true), fps: 15, pack: true },
  stand3: { mv: 'beat', f: every(36, 2, true), fps: 15, pack: true },
  run: { mv: 'run', f: every(16, 1), fps: 30, loop: 0, stride: (PACE * 16) / 30 },
  town_stand: { mv: 'town_stand', f: every(60, 3), fps: 10, loop: 0, pack: true, still: true },
  town_walk: { mv: 'town_walk', f: every(20, 1), fps: 30, loop: 0, pack: true, stride: (PACE * 20) / 30 },
  tap1: { mv: 'tap1', f: whole('tap1'), fps: 30, hit: 5, sweep: [3.5, 7.5] },
  tap2: { mv: 'tap2', f: whole('tap2'), fps: 30, hit: 5, what: 'S', sweep: [3.5, 8.5] },
  tap3: { mv: 'tap3', f: whole('tap3'), fps: 30, hit: 8, sweep: [5.5, 12] },
  tap1_home: { mv: 'tap1_home', f: whole('tap1_home'), fps: 30 },
  tap2_home: { mv: 'tap2_home', f: whole('tap2_home'), fps: 30 },
  hold: { mv: 'hold', f: whole('hold'), fps: 30, hit: 7, sweep: [15, 24] },
  hold_on: { mv: 'hold_on', f: every(16, 2), fps: 15, loop: 0, still: true },
  hold_end: { mv: 'hold_end', f: whole('hold_end'), fps: 30 },
  roll: { mv: 'roll', f: whole('roll'), fps: 30 },
  big_in: { mv: 'big_in', f: whole('big_in'), fps: 30, what: 'S' },
  big_1: { mv: 'big_1', f: every(16, 1), fps: 30, loop: 0, what: 'S' },
  big_2: { mv: 'big_2', f: every(16, 1), fps: 30, loop: 0, what: 'S' },
  big_3: { mv: 'big_3', f: every(8, 1), fps: 30, loop: 0, what: 'S' },
  big_go: { mv: 'big_go', f: whole('big_go'), fps: 30, hit: 7, what: 'S', sweep: [0, 7] },
  big_end: { mv: 'big_end', f: whole('big_end'), fps: 30, hit: 4 },
  struck_f: { mv: 'struck_f', f: whole('struck_f'), fps: 30 },
  struck_b: { mv: 'struck_b', f: whole('struck_b'), fps: 30 },
  fall: { mv: 'fall', f: every(72, 2, true), fps: 15, pack: true },
  run_bare: { mv: 'run_bare', f: every(16, 1), fps: 30, loop: 0, stride: (PACE * 16) / 30 },
  stand_bare: { mv: 'big_wait', f: every(24, 3), fps: 10, loop: 0, still: true },
};
const NAMES = Object.keys(LISTS), ROUND = ['big_1', 'big_2', 'big_3'];
interface Pic { w: number; h: number; ax: number; ay: number; d: Uint32Array; own: string; lx: number; ly: number }
interface Painted { list: string; side: number; pics: Pic[]; tip: number[][]; root: number[][]; crest: number[][]; sweep?: number[][]; sweep2?: number[][]; tip2?: number[][] }
const [what, a, b] = process.argv.slice(2), r1 = (v: number): number => Math.round(v * 10) / 10;

function paint(name: string, side: number): Painted {
  const L = LISTS[name], m = MOVES[L.mv], S = SIDES[side], C = G_CANVAS, st = turnedStage(stage('front', 0, 0, C), G_SIDES[S]);
  // (a round of the discus is the same from every side, only begun somewhere else)
  const of = (f: number): GPosed => poseAt(m, f), chain: GPosed[] = [];
  const lightOf = (f: number): GPosed => { if (L.still) return of(0); for (let i = chain.length; i <= f; i++) { const p = of(i), was = chain[i - 1]; chain.push(was && gone(p.s, was.s) <= 4 ? was : p); } return chain[f]; };
  const at = (p: V3): [number, number] => { const [x, y] = st.at(p); return [r1(x / 2), r1(y / 2)]; };
  const out: Painted = { list: name, side, pics: [], tip: [], root: [], crest: [] };
  let last: readonly [V3, V3] = edgeOf(of(0), L.what ?? 'R') ?? [of(0).s.elbowR, of(0).s.handR];
  const drawn = L.f.map((f) => {
    const p = of(f), round = { prev: m.loop || f >= 1 ? of(f - 1) : p, past: m.loop || f >= 3 ? of(f - 3) : of(0), wind: m.loop ? f / m.n : 0, still: ROUND.includes(name) || name.startsWith('run') || name === 'town_walk' ? null : lightOf(f) }, d = paintGladiator(p, S, round), g = m.guard?.(f);
    // (in the guard: no scrap of a blade beside his face, a shoulder or the crest)
    if (g && g.r >= 1 && (g.l ?? 1) >= 1) {
      // (found on the picture as one sees it, taken from the one in marks)
      const bare = { ...round, no: 'blades' as const }, none = paintGladiator(p, S, bare).px;
      MARKS.on = false;
      const seen = paintGladiator(p, S, round).px, seenNone = paintGladiator(p, S, bare).px;
      MARKS.on = true;
      looked(p, S, seen as never, seenNone as never, true, [d.px as never, none as never]);
    }
    return d;
  });
  L.f.forEach((f, i0) => {
    // (while he stands no dot blinks for one picture: against the picture before it and the one after)
    const p = of(f), N = drawn.length, px = L.still ? steady([-1, 0, 1].map((d) => drawn[(i0 + d + N) % N]), 1, 1) : drawn[i0].px;
    let x0 = C.w, y0 = C.h, x1 = 0, y1 = 0;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) if (px.d[(y * C.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 <= 0 || y0 <= 0 || x1 >= C.w - 1 || y1 >= C.h - 1) throw new Error(`${name} ${S} ${f}: cut by its own canvas`);
    // (two dots to one of the game's: its corner and its size are even)
    x0 -= (C.ax - x0) & 1; y0 -= (C.ay - y0) & 1;
    const w = (x1 - x0 + 2) & ~1, h = (y1 - y0 + 2) & ~1, d = new Uint32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * C.w + x + x0) * 4; d[y * w + x] = px.d[i + 3] ? ((px.d[i + 3] << 24) | (px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]) >>> 0 : 0; }
    last = edgeOf(p, L.what ?? 'R') ?? (p.blades.length ? last : [p.s.elbowR, p.s.handR]);
    const [root, tip] = last, mid = p.blades.length ? st.at([0, 1, 2].map((i) => p.blades[0].hilt[i] + p.blades[0].way[i] * 13) as unknown as V3) : [0, 0];
    out.tip.push(at(tip)); out.root.push(at(root));
    out.crest.push(at((p.helmDown ? [0, 1, 2].map((i) => (p.helmDown as { H: V3 }).H[i] + (i === 2 ? 12 : 0)) : [0, 1, 2].map((i) => p.s.head[i] + p.s.face[2][i] * 13 - p.s.face[0][i] * 3)) as unknown as V3));
    out.pics.push({ w, h, ax: C.ax - x0, ay: C.ay - y0, d, own: createHash('md5').update(d).update(`${w}x${h}:${C.ax - x0}:${C.ay - y0}`).digest('hex'), lx: p.blades.length ? mid[0] : NaN, ly: p.blades.length ? mid[1] : NaN });
  });
  if (TWIN) out.tip2 = L.f.map((f) => { const p = of(f), e = edgeOf(p, 'L') ?? [p.s.elbowL, p.s.handL]; return at(e[1] as V3); });
  if (L.sweep && L.both) { out.sweep2 = []; for (let f = L.sweep[0]; f <= L.sweep[1] + 1e-6; f += 0.125) { const e = edgeOf(of(f), 'L') as readonly [V3, V3]; out.sweep2.push([...at(e[0]), ...at(e[1])]); } }
  if (L.sweep) { out.sweep = []; for (let f = L.sweep[0]; f <= L.sweep[1] + 1e-6; f += 0.125) { const e = edgeOf(of(f), L.what ?? 'R') as readonly [V3, V3]; out.sweep.push([...at(e[0]), ...at(e[1])]); } }
  return out;
}

if (what === 'paint') {
  MARKS.on = true;
  mkdirSync(b, { recursive: true });
  for (const v of a.split(',').map(Number)) {
    const t0 = Date.now(), all: Painted[] = NAMES.map((n) => paint(n, v));
    writeFileSync(`${b}/${v}`, serialize(all));
    console.log(`side ${SIDES[v]}: ${all.reduce((s, p) => s + p.pics.length, 0)} pictures, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
} else if (what === 'scraps') {
  // RULE 4 OF THE HOLD, READ FROM THE FILES THE GAME LOADS: in the guard, is a scrap of blade beside his face, a shoulder or the crest?
  const J = JSON.parse(readFileSync(`${DIR}${G}.json`, 'utf8')), C = G_CANVAS, sheets = new Map<string, { w: number; d: Buffer }>();
  const sheet = (n: string): { w: number; d: Buffer } => {
    let q = sheets.get(n); if (q) return q;
    const f = readFileSync(DIR + n), w = f.readUInt32BE(16), h = f.readUInt32BE(20), parts: Buffer[] = [];
    for (let i = 8; i < f.length; i += f.readUInt32BE(i) + 12) if (f.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(f.subarray(i + 8, i + 8 + f.readUInt32BE(i)));
    const raw = inflateSync(Buffer.concat(parts)), d = Buffer.alloc(w * h);
    for (let y = 0; y < h; y++) { if (raw[y * (w + 1)]) throw new Error(`${n}: not as it was written`); raw.copy(d, y * w, y * (w + 1) + 1, (y + 1) * (w + 1)); }
    sheets.set(n, (q = { w, d })); return q;
  };
  const steel = new Set([...BLADE_STEEL, ...HOLLOW].map((c) => c.slice(0, 3).join())), blade = new Set(Object.entries(J.looks.plain.inks as Record<string, string>).filter(([, h]) => steel.has([1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join())).map(([k]) => Number(k)));
  const at = new Map<string, readonly [string, number[]]>(), K = J.keys[0].at as number[];
  for (let i = 0; i < K.length; i += 4) at.set(`${K[i]} ${K[i + 1]} ${K[i + 2]}`, [J.sheets[J.frames[K[i + 3]][0]], J.frames[K[i + 3]].slice(1)]);
  for (const p of J.packs) for (let i = 0; i < p.at.length; i += 5) if (p.at[i] === 0) at.set(p.at.slice(i + 1, i + 4).join(' '), [p.sheet, p.frames[p.at[i + 4]]]);
  let n = 0; const wrong: string[] = [];
  SIDES.forEach((S, v) => {
    const st = turnedStage(stage('front', C.ax, C.ay, C), G_SIDES[S]);
    for (const name of NAMES) LISTS[name].f.forEach((f, i) => {
      const m = MOVES[LISTS[name].mv], g = m.guard?.(f); if (!g || g.r < 1 || (g.l ?? 1) < 1) return;
      const p = poseAt(m, f), [file, [x0, y0, w, h, part]] = at.get(`${v} ${J.lists[name].at} ${i}`) as readonly [string, number[]], sh = sheet(file), P = J.parts[part], on = new Set<number>();
      n++;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (blade.has(sh.d[(y0 + y) * sh.w + x0 + x])) on.add((y + C.ay - P.ay * 2) * C.w + x + C.ax - P.ax * 2);
      const from = (c: number, q: readonly number[]): number => Math.hypot((c % C.w) - q[0], Math.floor(c / C.w) - q[1]), fists = p.blades.map((q) => st.at(q.hilt));
      for (const first of on) {
        const q = [first], cells: number[] = []; on.delete(first);
        while (q.length) { const c = q.pop() as number; cells.push(c); for (const o of [-1, 1, -C.w, C.w, -C.w - 1, -C.w + 1, C.w - 1, C.w + 1]) if (on.delete(c + o)) q.push(c + o); }
        const near = cells.map((c) => [Math.min(...fists.map((q2) => from(c, q2))), c]).sort((q1, q2) => q1[0] - q2[0])[0];
        if (near[0] >= 9 && (from(near[1], st.at(p.s.head)) < 9 || [p.s.shoulderL, p.s.shoulderR].some((q2) => from(near[1], st.at(q2)) < 5) || from(near[1], st.at([0, 1, 2].map((k) => p.s.head[k] + p.s.face[2][k] * 14) as unknown as V3)) < 8)) wrong.push(`${S}:${name}:${i} ${cells.length}`);
      }
    });
  });
  console.log(`${G}: SCRAPS IN THE FILES: ${n} pictures in the guard, ${wrong.length} scraps of blade at his face, a shoulder or the crest${wrong.length ? ': ' + wrong.slice(0, 12).join(', ') : ''}`);
} else {
  const sides = SIDES.map((_, v) => deserialize(readFileSync(`${a}/${v}`)) as Painted[]);
  // --- THE COLOURS, most used first; place 0 is empty
  const count = new Map<number, number>();
  for (const s of sides) for (const p of s) for (const q of p.pics) for (const c of q.d) if (c) count.set(c, (count.get(c) ?? 0) + 1);
  const order = [...count].sort((p, q) => q[1] - p[1]).map((p) => p[0]), rgbOf = (c: number): readonly [number, number, number] => [(c >>> 16) & 255, (c >>> 8) & 255, c & 255];
  if (order.length > 255) throw new Error(`${order.length} colours: more than a byte holds`);
  const place = new Map(order.map((c, i) => [c, i + 1])), hexOf = (c: readonly number[]): string => '#' + c.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('');
  const mark = (c: number): readonly [number, number, number] | null => { const [r, g, t] = rgbOf(c); return c >>> 24 === 255 && t < 7 && ((r === 1 && g < BANDS) || (r >= 2 && r <= 5 && g === 0)) ? [r, g, t] : null; };
  const hx = (...c: string[]): (readonly number[])[] => c.map((s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)));
  // THE FOUR WEAPONS, a sword and its shield: [blade, hollow, the shield's face, its rays]
  const LOOKS: Record<string, readonly (readonly (readonly number[])[])[]> = {
    plain: [BLADE_STEEL, HOLLOW, CREST_RED, SHIELD_RAYS],
    ivory: [hx('#2a1c3c', '#54405c', '#8a7078', '#b8a48e', '#dccca8', '#f6ecd0', '#ffffff'), hx('#1c1038', '#3a1c3e', '#5c2a3c', '#7e3e38', '#a45c3c', '#c88650', '#e8b880'), hx('#0a1034', '#10265a', '#183f78', '#1f6192', '#3088ac', '#5cb4c4', '#a4e0dc'), SHIELD_RAYS],
    night: [hx('#0c0a24', '#1c1840', '#322c60', '#4e4884', '#7a72ac', '#b4aed8', '#f0ecff'), HOLLOW, hx('#0e0a22', '#1a1436', '#2a224e', '#3e3468', '#564a86', '#7a6eaa', '#aca2d4'), hx('#0a4a66', '#0f7f9c', '#1590b0', '#28b4cc', '#5cdce4', '#a8f4f2', '#ffffff')],
    verdigris: [hx('#10203a', '#1c3e52', '#2e6464', '#4a8e78', '#7cb894', '#b8dcb8', '#f0fce4'), hx('#1c1038', '#3a1c42', '#633038', '#96562c', '#c98a38', '#efbf60', '#fff0b8'), hx('#0e1a30', '#16323e', '#1f4c48', '#2e6a54', '#4a8a64', '#78ac80', '#b4d4a8'), SHIELD_RAYS],
  };
  const NOTE: Record<string, string> = { plain: 'steel, red shield', ivory: 'a blade of ivory, blue shield', night: 'black iron, dark shield, its rays in his own light', verdigris: 'green bronze, green shield' };
  const inks = new Uint8Array(256 * 4), base = LOOKS.plain, worn: Record<string, string>[] = Array.from({ length: BANDS + 1 }, () => ({})), looks: Record<string, unknown> = {};
  const marked = order.map((c) => [place.get(c) as number, mark(c)] as const);
  order.forEach((c, i) => { const k = mark(c), rgb = k ? (k[0] === 1 ? CREST_RED[k[2]] : base[k[0] - 2][k[2]]) : rgbOf(c); inks.set([rgb[0], rgb[1], rgb[2], c >>> 24], (i + 1) * 4); });
  for (const [p, k] of marked) if (k && k[0] === 1) for (let l = 0; l <= BANDS; l++) worn[l][p] = hexOf(k[1] < l ? BURNS(k[1], l)[k[2]] : CREST_RED[k[2]]);
  for (const n of Object.keys(LOOKS)) { const ch: Record<string, string> = {}; for (const [p, k] of marked) if (k && k[0] > 1) ch[p] = hexOf(LOOKS[n][k[0] - 2][k[2]]); looks[n] = { what: NOTE[n], inks: ch }; }

  // --- THE SHEETS: what he always holds, and a pack for each side of what is seldom seen
  for (const f of readdirSync(DIR)) if ((f.startsWith(`${G}-`) || f === `${G}.json`) && !f.endsWith('.import')) rmSync(DIR + f);
  const parts: object[] = [], partAt = new Map<string, number>(), files: string[] = [];
  let disk = 0, held = 0, packed = 0;
  const partOf = (q: Pic): number => {
    const ax = q.ax / 2, ay = q.ay / 2, p = { w: q.w / 2, h: q.h / 2, ax, ay, density: 2, aura: { x: ax, y: ay - 15, r: 23, color: '#28dcf0', a: 0.2 }, ...(q.lx === q.lx ? { lights: [{ x: r1(ax + q.lx / 2), y: r1(ay + q.ly / 2), r: 9, color: '#7ceef0', a: 0.26 }] } : {}) }, k = JSON.stringify(p);
    if (!partAt.has(k)) partAt.set(k, parts.push(p) - 1);
    return partAt.get(k) as number;
  };
  const grey = (w: number, h: number, d: Uint8Array): Buffer => {
    // (eight bits of grey a dot)
    const raw = Buffer.alloc(h * (w + 1)); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w, w).copy(raw, y * (w + 1) + 1);
    const TAB = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (q: Uint8Array): number => { let c = 0xffffffff; for (const x of q) c = TAB[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t: string, q: Buffer): Buffer => { const o = Buffer.alloc(q.length + 12); o.writeUInt32BE(q.length); o.write(t, 4, 'latin1'); q.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + q.length)), 8 + q.length); return o; };
    const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 0;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  };
  const lay = (pics: Pic[], wide: number, name: (n: number) => string): { at: number[][]; sheets: string[]; bytes: number } => {
    const order2 = pics.map((_, i) => i).sort((p, q) => pics[q].h - pics[p].h || p - q), at: number[][] = [], sheets: string[] = [];
    let d = new Uint8Array(wide * 2048), x = 0, y = 0, row = 0, bytes = 0;
    const close = (): void => { const f = name(sheets.length), out = grey(wide, y + row, d.subarray(0, wide * (y + row))); writeFileSync(DIR + f, out); disk += out.length; bytes += wide * (y + row); sheets.push(f); files.push(f); d = new Uint8Array(wide * 2048); x = y = row = 0; };
    for (const i of order2) {
      const q = pics[i];
      if (x + q.w > wide) { x = 0; y += row; row = 0; }
      if (y + q.h > 2048) close();
      for (let j = 0; j < q.h; j++) for (let k = 0; k < q.w; k++) { const c = q.d[j * q.w + k]; if (c) d[(y + j) * wide + x + k] = place.get(c) as number; }
      at[i] = [sheets.length, x, y, q.w, q.h, partOf(q)];
      x += q.w; row = Math.max(row, q.h);
    }
    close();
    return { at, sheets, bytes };
  };
  const mine: Pic[] = [], seen = new Map<string, number>(), at: number[] = [], lens = SIDES.map(() => NAMES.map((n) => LISTS[n].f.length).concat(0)), packs: object[] = [];
  const CARD = NAMES.length, cardAt: number[] = [], cardLens = SIDES.map(() => NAMES.map(() => 0).concat(0)), cardPack: number[] = [];
  const get = (q: Pic): number => { let i = seen.get(q.own); if (i === undefined) seen.set(q.own, (i = mine.push(q) - 1)); return i; };
  const lists: Record<string, Record<string, unknown>> = {};
  sides.forEach((s, v) => s.forEach((p, l) => {
    const L = LISTS[p.list], o = (lists[p.list] ??= { at: l, n: L.f.length, fps: L.fps, secs: Math.round((L.f.length / L.fps) * 1000) / 1000, hit: L.hit === undefined ? null : Math.round((L.hit / 30) * 1000) / 1000, loop: L.loop ?? null, ...(L.stride ? { stride: Math.round(L.stride * 1000) / 1000 } : {}), ...(L.what === 'S' ? { strikes: 'the shield' } : {}), tip: [], root: [], crest: [], ...(L.sweep ? { sweep: { from: r1(L.sweep[0]) / 30, step: 1 / 240, at: [] } } : {}), ...(L.both ? { sweep2: { from: r1(L.sweep![0]) / 30, step: 1 / 240, at: [] } } : {}), ...(TWIN ? { tip2: [] } : {}) });
    (o.tip as unknown[]).push(p.tip); (o.root as unknown[]).push(p.root); (o.crest as unknown[]).push(p.crest);
    if (p.sweep2) ((o.sweep2 as { at: unknown[] }).at).push(p.sweep2);
    if (p.tip2) (o.tip2 as unknown[]).push(p.tip2);
    if (p.sweep) ((o.sweep as { at: unknown[] }).at).push(p.sweep);
    if (!L.pack) { p.pics.forEach((q, i) => at.push(v, l, i, get(q))); return; }
    const own: Pic[] = [], ownAt = new Map<string, number>(), idx = p.pics.map((q) => { let i = ownAt.get(q.own); if (i === undefined) ownAt.set(q.own, (i = own.push(q) - 1)); return i; });
    const g = lay(own, 1024, () => `${G}-${p.list}-${v}.png`), pat = idx.flatMap((i, f) => [0, v, l, f, i]);
    // (his card: he stands twice through and throws the sword up to them)
    if (p.list === 'stand2' && v === 0) { const n0 = 2 * LISTS.stand.f.length; idx.forEach((i, f) => { if (f % 1 === 0) pat.push(1, 0, CARD, n0 + f, i); }); cardPack.push(n0 + idx.length); }
    packed += g.bytes;
    packs.push({ name: `${p.list}:${v}`, sheet: g.sheets[0], frames: g.at.map((q) => q.slice(1)), at: pat });
  }));
  const st = NAMES.indexOf('stand'), rn = NAMES.indexOf('run');
  SIDES.forEach((_, v) => { for (const l of [st, rn]) { cardLens[v][l] = LISTS[NAMES[l]].f.length; for (let i = 0; i < at.length; i += 4) if (at[i] === v && at[i + 1] === l) cardAt.push(v, l, at[i + 2], at[i + 3]); } });
  cardLens[0][CARD] = cardPack[0];
  for (let i = 0; i < at.length; i += 4) if (at[i] === 0 && at[i + 1] === st) for (const k of [0, 1]) cardAt.push(0, CARD, at[i + 2] + k * LISTS.stand.f.length, at[i + 3]);
  lists.card = { at: CARD, n: cardPack[0], fps: 12, secs: cardPack[0] / 12, hit: null, loop: 0 };
  const h = lay(mine, 2048, (n) => `${G}-${n}.png`);
  held = h.bytes;
  const ink = png(256, 1, inks);
  writeFileSync(`${DIR}${G}-inks.png`, ink); disk += ink.length; files.push(`${G}-inks.png`);

  // --- HIS THINGS, in their own colours: the four weapons for the bag, him for the bag, the shield in flight, the fire over a crest that burns whole
  const things: Record<string, unknown> = {}, T = new Px(512, 256);
  let tx = 0, ty = 0, tr = 0;
  const put = (p: { w: number; h: number; d: ArrayLike<number> }, box: readonly [number, number, number, number]): number[] => { const [bx, by, w, hh] = box; if (tx + w > T.w) { tx = 0; ty += tr; tr = 0; } for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = ((by + y) * p.w + bx + x) * 4, j = ((ty + y) * T.w + tx + x) * 4; for (let c = 0; c < 4; c++) T.d[j + c] = p.d[i + c]; } const at2 = [tx, ty, w, hh]; tx += w; tr = Math.max(tr, hh); return at2; };
  if (TWIN) {
    // (the sword he throws up, one turn of it, end over end, flat to the eye)
    const turns: number[][] = [];
    for (let i = 0; i < 12; i++) turns.push(put(swordAlone(i / 12), [8, 8, 40, 40]));
    things.thrown = { what: 'the sword in the air, one turn', fps: 30, middle: [20, 20], at: turns };
  } else {
  const discs: number[][] = [];
    for (let i = 0; i < 12; i++) { const wob = (i / 12) * Math.PI * 2; discs.push(put(shieldAlone([0.2 * Math.cos(wob), 0.2 * Math.sin(wob), 0.96], i / 12), [16, 18, 28, 24])); }
    things.disc = { what: 'the shield in flight, one turn', fps: 30, middle: [14, 12], at: discs };
  }
  const flames: number[][] = [];
  for (let i = 0; i < 6; i++) {
    const p = new Px(28, 16);
    // (four torn tongues, leaning back, each with its own way)
    for (let k = 0; k < 4; k++) { const x = 4 + k * 6.4 + (hash(k, i, 2) - 0.5) * 2, up = 6 + 8 * hash(k, i, 7), ln = -1 - 5 * hash(k, i, 4), bow = (hash(k, i, 9) - 0.5) * 4; for (const [q, c] of [[1, '#1ca6c4'], [0.7, '#8af4f4'], [0.38, '#ffffff']] as const) p.poly([[x - 3.6 * q, 15.5], [x + 3.4 * q, 15.5], [x + 2.2 * q + bow * q, 15.5 - up * q * 0.5], [x + ln * q, 15.5 - up * q], [x - 2.2 * q + bow * q, 15.5 - up * q * 0.45]], c); }
    flames.push(put(p, [0, 0, 28, 16]));
  }
  things.flame = { what: 'tongues over a crest that burns whole: their foot on `crest` of the picture shown', fps: 12, foot: [14, 14], at: flames };
  mkdirSync(`${a}/icons`, { recursive: true });
  const { weaponIcon } = await import('./heroes6_gladiator_icons');
  tx = 0; ty += tr; tr = 0;
  things.weapons = Object.fromEntries(Object.keys(LOOKS).map((n) => { const p = weaponIcon(LOOKS[n], TWIN); return [n, put(p, [0, 0, p.w, p.h])]; }));
  const fig = sides[0][st].pics[0], F = new Px(fig.w, fig.h);
  fig.d.forEach((c, i) => { if (c) { const j = (place.get(c) as number) * 4; F.d.set(inks.subarray(j, j + 4), i * 4); } });
  things.figure = { what: 'he stands, for the bag', at: put(F, [0, 0, F.w, F.h]) };
  const cut = new Px(T.w, ty + tr); cut.d.set(T.d.subarray(0, T.w * (ty + tr) * 4));
  const tp = png(cut.w, cut.h, cut.d);
  writeFileSync(`${DIR}${G}-things.png`, tp); disk += tp.length; files.push(`${G}-things.png`);
  const doc = { mark: 'anew', group: G, sheets: h.sheets, frames: h.at, parts, names: Object.fromEntries([...NAMES, 'card'].map((n, i) => [n, i])), keys: [{ cls: 'gladiator', place: 'dungeon', vet: false, lens, at }, { cls: 'gladiator', place: 'card', vet: false, lens: cardLens, at: cardAt }], packs, lists, worn: { steps: BANDS, inks: worn }, looks, things: { sheet: `${G}-things.png`, ...things } };
  const js = JSON.stringify(doc);
  writeFileSync(`${DIR}${G}.json`, js); disk += js.length;
  console.log(`BAKED ${G}: ${order.length} colours; ${mine.length} pictures held on ${h.sheets.length} sheets, ${(held / 1e6).toFixed(1)} MB; ${packs.length} packs, ${(packed / 1e6).toFixed(1)} MB in all, the largest ${''}one side of one list; ${(disk / 1e6).toFixed(2)} MB on disk (json ${(js.length / 1e6).toFixed(2)})`);
}
