// THE GUNSLINGER, BAKED: godot/assets/heroes/spellslinger_anew.json and its sheets, one byte a dot: which colour of the list `inks` (0: nothing). Laid out as
// godot/scripts/baked_hero.gd reads a hero in packs, with the lists by their name (`lists`), so that he is seen as soon as his files are there.
//   node --import tsx tools/heroes6_spellslinger_bake.ts paint <side 0-7> <dir>     one side (run four at once)
//   node --import tsx tools/heroes6_spellslinger_bake.ts join <dir> <table.md>      the eight laid together, and the table for who builds him in
//   node --import tsx tools/heroes6_spellslinger_bake.ts fx                         his shots, flashes, strikes, sparks and smoke; his four pairs of wands
// WHAT CHANGES WITHOUT A NEW PICTURE: each light of his hat has four numbers of its own (`lamps`), and so have the bone and the light of his wands (`wands`).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { Solid7, paint7, steady } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { FXC, flash, path, shot, smoke, sparks, streak, strike } from '../src/art/heroes6/spellslinger_fx';
import type { FxPicture } from '../src/art/heroes6/spellslinger_fx';
import { LAMP_ON, LAMP_OUT, PLAIN_WAND, WANDS, paintSpellslinger, wand } from '../src/art/heroes6/spellslinger';
import type { SlFrame } from '../src/art/heroes6/spellslinger';
import { BEATS, SL_MOVES, stateAt } from '../src/art/heroes6/spellslinger_moves';
import { stage } from '../src/art/skin';
import { cross } from '../src/art/skeleton';
import type { WuSide } from '../src/art/warrior_up';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: any;

const DIR = 'godot/assets/heroes/', NAME = 'spellslinger_anew';
const SIDES: WuSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
interface List { name: string; move: string; n: number; fps: number; loop?: boolean; pack: string; hit?: number; next?: number; hand: 'l' | 'r' | 'both'; once?: boolean }
const one = (name: string, fps: number, pack: string, more: Partial<List> = {}, move = name): List => { const m = SL_MOVES[move]; return { name, move, fps, pack, n: Math.round(m.long * fps) + (m.round ? 0 : 1), loop: m.round, hand: 'r', ...more }; };
/** His lists, in the order of the keys. */
export const LISTS: List[] = [
  one('stand', 10, 'stand'), one('stand2', 12, 'habits', {}, 'stand_hat'), one('stand3', 24, 'habits', {}, 'stand_spin'), one('run', 30, 'run'), one('town_stand', 9, 'town'), one('town_walk', 30, 'town'),
  one('tap1', 30, 'tap', { hit: 4, next: 15, hand: 'l' }), one('tap2', 30, 'tap', { hit: 5, next: 16, hand: 'r' }), one('tap3', 30, 'tap', { hit: 7, next: 15, hand: 'l' }), one('reload', 30, 'reload', { hit: 8, hand: 'both' }),
  one('hold', 30, 'hold'), one('hold_on', 30, 'hold', { hit: 1 }), one('hold_end', 30, 'hold'), one('roll', 30, 'roll'),
  one('big_in', 30, 'big', { hand: 'both' }), one('big_on', 24, 'dance', { once: true, hand: 'both' }, 'big_on'), one('big_end', 30, 'big', { hand: 'both' }),
  one('struck_f', 30, 'struck'), one('struck_b', 30, 'struck'), one('fall', 18, 'fall'),
];
LISTS.find((l) => l.name === 'big_on')!.n = 24;
/** The moment of picture `i` (the Dance: his round of 0.8 s in 24 pictures, shown at 24 a second, so that he turns once a second and shoots eight times). */
const when = (l: List, i: number): number => (l.name === 'big_on' ? i / 30 : Math.min(i / l.fps, SL_MOVES[l.move].long));

function png(w: number, h: number, d: Uint8Array): Uint8Array {
  const pack = (up: boolean): Uint8Array => {
    const raw = new Uint8Array((w + 1) * h);
    for (let y = 0; y < h; y++) { raw[y * (w + 1)] = up ? 2 : 0; for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = (d[y * w + x] - (up && y ? d[(y - 1) * w + x] : 0)) & 255; }
    return deflateSync(raw, { level: 9, memLevel: 9 });
  };
  const body = [pack(false), pack(true)].sort((a, b) => a.length - b.length)[0];
  const part = (t: string, b: Uint8Array): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); Buffer.from(b).copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', body), part('IEND', Buffer.alloc(0))]);
}
const hex = (c: readonly number[]): string => '#' + [0, 1, 2].map((i) => c[i].toString(16).padStart(2, '0')).join('');

interface Pic { list: string; i: number; w: number; h: number; ax: number; ay: number; l: [number, number]; r: [number, number]; d: string }
interface Side { colours: string[]; pics: Pic[] }
const round1 = (v: number): number => Math.round(v * 5) / 10;

const [mode, a1, a2] = process.argv.slice(2);
paintWithoutCanvas();
if (mode === 'paint') {
  const nth = Number(a1), side = SIDES[nth], colours: string[] = [], at = new Map<string, number>(), pics: Pic[] = [];
  mkdirSync(a2, { recursive: true });
  const ink = (c: string): number => { let n = at.get(c); if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); } return n + 1; };
  for (const l of LISTS) {
    // (the Dance has one set of pictures for all ways: he turns right round)
    if (l.once && nth !== 7) continue;
    const m = SL_MOVES[l.move], calm = l.name === 'stand' || l.name === 'town_stand', state = Array.from({ length: l.n }, (_, i) => stateAt(m, when(l, i)));
    const all: SlFrame[] = state.map((f) => paintSpellslinger(f, side, undefined, undefined, calm ? { ...state[0], hung: f.hung } : undefined));
    all.forEach((f, i) => {
      // (standing, his tones are held still against the pictures beside this one)
      let px = f.px, dots = f.lampDots;
      if (calm) { px = steady([-2, -1, 0, 1, 2].map((k) => all[(i + k + l.n) % l.n].drawn), 2, 2); dots = f.again(px); }
      const lampOf = new Map(dots.map(([k, n, j]) => [k, [n, j]]));
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      x0 -= Math.abs(f.ax - x0) % 2; y0 -= Math.abs(f.ay - y0) % 2;
      const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h), out = state[i].q.out;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x + x0, Y = y + y0, k = Y * px.w + X;
        if (X >= px.w || Y >= px.h || !px.d[k * 4 + 3]) continue;
        const c = hex([px.d[k * 4], px.d[k * 4 + 1], px.d[k * 4 + 2]]), lamp = lampOf.get(k), s = f.drawn.stuff[k], line = c === '#120f2c';
        // (which part a colour is of goes with it, where that part can change)
        d[y * w + x] = ink(lamp && out < 0.6 ? `L${lamp[0]}${lamp[1]}` : !line && !lamp && s === f.stuffs.bone && out < 0.01 ? `B${c}` : !line && !lamp && s === f.stuffs.light && out < 0.01 ? `G${c}` : c);
      }
      pics.push({ list: l.name, i, w, h, ax: f.ax - x0, ay: f.ay - y0, l: [round1(f.muzzleL[0]), round1(f.muzzleL[1])], r: [round1(f.muzzleR[0]), round1(f.muzzleR[1])], d: Buffer.from(d.buffer).toString('base64') });
    });
  }
  writeFileSync(`${a2}/${nth}.json.gz`, gzipSync(JSON.stringify({ colours, pics } as Side)));
  console.log(`side ${nth} (${side}): ${pics.length} pictures, ${colours.length} colours`);
} else if (mode === 'join') {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${s}.json.gz`)).toString()) as Side), count = new Map<string, number>();
  for (const s of sides) for (const p of s.pics) { const v = new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer); for (const n of v) if (n) { const c = s.colours[n - 1]; count.set(c, (count.get(c) ?? 0) + 1); } }
  // (the lights' and the wands' own numbers are always there)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) count.set(`L${i}${j}`, (count.get(`L${i}${j}`) ?? 0) + 1e9);
  PLAIN_WAND.skin.forEach((c) => count.set(`B${hex(c)}`, 1e9)); PLAIN_WAND.light.forEach((c) => count.set(`G${hex(c)}`, 1e9));
  const rgb = (c: string): number[] => (c[0] === 'L' ? [...LAMP_ON[Number(c[2])]] : [1, 3, 5].map((i) => parseInt(c.replace(/^[BG]/, '').slice(i, i + 2), 16)));
  const kept = [...count].sort((a, b) => b[1] - a[1]).slice(0, 254).map((c) => c[0]), light = (c: string): number => { const v = rgb(c); return 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; };
  // (each colour's number is about how light it is, so that what looks at his picture without the list sees him in greys)
  const num = new Map<string, number>(), inks: string[] = Array.from({ length: 256 }, () => '#00000000');
  [...kept].sort((a, b) => light(a) - light(b)).reduce((last, c, k) => { const n = Math.min(255 - (kept.length - 1 - k), Math.max(last + 1, Math.round(light(c)))); num.set(c, n); inks[n] = hex(rgb(c)); return n; }, 0);
  let lost = 0;
  for (const c of count.keys()) if (!num.has(c)) { const v = rgb(c), best = kept.filter((k) => k[0] === '#').reduce((p, q) => { const e = (k: string): number => rgb(k).reduce((s, x, i) => s + (x - v[i]) ** 2, 0); return e(q) < e(p) ? q : p; }); num.set(c, num.get(best) as number); lost += count.get(c) as number; }
  for (const f of readdirSync(DIR)) if (new RegExp(`^${NAME}-.*\\.png$`).test(f)) unlinkSync(DIR + f);
  const parts: object[] = [], partNo = new Map<string, number>(), packs: { name: string; sheet: string; frames: number[][]; at: number[] }[] = [];
  const lens = SIDES.map(() => LISTS.map((l) => l.n)), tips: Record<string, { l: [number, number][][]; r: [number, number][][] }> = {};
  for (const l of LISTS) tips[l.name] = { l: SIDES.map(() => []), r: SIDES.map(() => []) };
  let bytes = 0, dots = 0, most = 0;
  sides.forEach((s, side) => [...new Set(LISTS.map((l) => l.pack))].forEach((pack) => {
    const own: (Pic & { px: Uint8Array })[] = [], twin = new Map<string, number>(), at: number[] = [];
    for (const p of s.pics.filter((q) => LISTS.find((l) => l.name === q.list)!.pack === pack)) {
      const v = new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer), px = Uint8Array.from(v, (n) => (n ? (num.get(s.colours[n - 1]) as number) : 0));
      const key = `${p.w},${p.h},${p.ax},${p.ay},${Buffer.from(px).toString('latin1')}`;
      let n = twin.get(key);
      if (n === undefined) { twin.set(key, (n = own.length)); own.push({ ...p, px }); }
      const li = LISTS.findIndex((l) => l.name === p.list), l = LISTS[li];
      // (0: his dungeon's lists, 1: his town's, 2: his card's; the Dance: the same pictures from every side, begun where he already faces that way)
      for (const [to, turn] of l.once ? [[7, 0], [1, 3], [6, 6], [5, 9], [4, 12], [3, 15], [2, 18], [0, 21]] : [[side, 0]]) {
        const i = (p.i - turn + l.n) % l.n;
        for (const key2 of l.name === 'town_stand' || l.name === 'town_walk' ? [1] : [0, 1]) at.push(key2, to, li, i, n);
        if (l.name === 'stand' && side === 0) at.push(2, 0, 0, i, n);
        tips[l.name].l[to][i] = p.l; tips[l.name].r[to][i] = p.r;
      }
    }
    if (!own.length) return;
    const pos = new Map<number, [number, number]>(), area = own.reduce((a, p) => a + p.w * p.h, 0), WIDE = Math.min(2048, Math.max(256, Math.ceil(Math.sqrt(area) / 16) * 20));
    let x = 0, y = 0, tall = 0, wide = 0;
    for (const { p, n } of own.map((p, n) => ({ p, n })).sort((a, b) => b.p.h - a.p.h)) { if (x + p.w > WIDE) { x = 0; y += tall; tall = 0; } pos.set(n, [x, y]); x += p.w; wide = Math.max(wide, x); tall = Math.max(tall, p.h); }
    const W = wide, H = y + tall, sheet = new Uint8Array(W * H), frames: number[][] = [];
    own.forEach((p, n) => {
      const [X, Y] = pos.get(n) as [number, number];
      for (let r = 0; r < p.h; r++) sheet.set(p.px.subarray(r * p.w, (r + 1) * p.w), (Y + r) * W + X);
      const part = { w: p.w / 2, h: p.h / 2, ax: p.ax / 2, ay: p.ay / 2, density: 2, aura: { x: p.ax / 2, y: p.ay / 2 - 17, r: 23, color: '#28dcf0', a: 0.2 } }, pj = JSON.stringify(part);
      if (!partNo.has(pj)) { partNo.set(pj, parts.length); parts.push(part); }
      frames.push([X, Y, p.w, p.h, partNo.get(pj) as number]);
    });
    const file = `${NAME}-${pack}-${side}.png`, b = png(W, H, sheet);
    writeFileSync(DIR + file, b);
    bytes += b.length; dots += W * H; most = Math.max(most, W * H);
    packs.push({ name: `${pack}:${side}`, sheet: file, frames, at });
  }));
  const lists: Record<string, object> = {};
  LISTS.forEach((l, at) => { const t = tips[l.name]; lists[l.name] = { at, n: l.n, fps: l.fps, ...(l.hit !== undefined && l.name !== 'big_on' ? { hit: l.hit / l.fps } : {}), ...(l.loop ? { loop: 0 } : {}), ...(l.next ? { next: l.next / l.fps } : {}), tip: t[l.hand === 'l' ? 'l' : 'r'], ...(l.hand === 'both' ? { tip2: t.l } : {}) }; });
  // (his card: he stands, facing down and to the right)
  const card = LISTS.map((l, i) => (i ? 0 : l.n)), none = LISTS.map(() => 0);
  const of = (c: readonly RGB[]): string[] => c.map(hex), numsOf = (p: string, c: readonly RGB[]): number[] => c.map((v) => num.get(p + hex(v)) as number);
  const json = JSON.stringify({ group: NAME, sheets: [], frames: [], parts, keys: [{ cls: 'spellslinger', place: 'dungeon', vet: false, lens: lens.map((s) => s.map((n, i) => (LISTS[i].pack === 'town' ? 0 : n))), at: [] }, { cls: 'spellslinger', place: 'town', vet: false, lens, at: [] }, { cls: 'spellslinger', place: 'card', vet: false, lens: SIDES.map((_, i) => (i ? none : card)), at: [] }], names: Object.fromEntries(LISTS.map((l, i) => [l.name, i])), lists, packs, inks,
    lamps: { inks: Array.from({ length: 6 }, (_, i) => [0, 1, 2, 3].map((j) => num.get(`L${i}${j}`) as number)), on: of(LAMP_ON), out: of(LAMP_OUT) },
    wands: { bone: numsOf('B', PLAIN_WAND.skin), light: numsOf('G', PLAIN_WAND.light), looks: WANDS.map((w) => ({ id: w.id, bone: of(w.skin), light: of(w.light) })) } });
  writeFileSync(`${DIR}${NAME}.json`, json);
  const mid = (n: string, hand: 'l' | 'r', i: number): string => { const p = tips[n][hand][7][i]; return `${p[0]}, ${p[1]}`; };
  const rows = LISTS.map((l) => `| ${l.name} | ${l.n} | ${l.fps} | ${(l.n / l.fps).toFixed(2)}${l.loop ? ', round' : ''} | ${l.hit ?? ''} | ${l.hit !== undefined ? (l.hit / l.fps).toFixed(3) : ''} | ${l.next ?? ''} | ${l.hand} | ${l.hit !== undefined ? mid(l.name, l.hand === 'l' ? 'l' : 'r', l.hit) : l.name === 'big_on' ? 'see below' : ''} |`);
  const beat = (p: number): string => BEATS.map((b, k) => `${(k * 4 - p + 24) % 24} (${b.go === 'rl' ? 'both' : b.go === 'r' ? 'right' : 'left'})`).join(', ');
  writeFileSync(a2, `| list | pictures | a second | seconds | the blow in picture | at second | next may begin at picture | wand | its light then, side 7, game dots from his foot |\n|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n\nTHE DANCE (big_on), the picture each shot leaves in, by side: ${[[7, 0], [1, 3], [6, 6], [5, 9], [4, 12], [3, 15], [2, 18], [0, 21]].sort((a, b) => a[0] - b[0]).map(([s, p]) => `side ${s} (${SIDES[s]}): ${beat(p)}`).join('; ')}.\n`);
  console.log(`BAKED ${NAME}: ${sides.reduce((n, s) => n + s.pics.length, 0)} pictures painted, ${packs.length} sheets, ${(bytes / 1048576).toFixed(2)} MB of pictures and ${(json.length / 1048576).toFixed(2)} MB of lists on disk; ${(dots / 1048576).toFixed(1)} MB if every sheet is held, the biggest ${(most / 1048576).toFixed(2)}; ${kept.length} colours, ${lost} dots of ${count.size - kept.length} rarer ones given their nearest`);
} else if (mode === 'fx') {
  // HIS SHOTS AND SPARKS, one byte a dot too: <name>_fx.json {inks, at: {name: [x, y, w, h, ax, ay]}}
  const put: [string, FxPicture][] = [];
  for (let a = 0; a < 360; a += 15) { for (let i = 0; i < 3; i++) put.push([`shot_${a}_${i}`, shot(a, i)], [`flash_${a}_${i}`, flash(a, i)]); for (let i = 0; i < 3; i++) put.push([`streak_${a}_${i}`, streak(a, i)]); if (a % 30 === 0) for (let i = 0; i < 6; i++) put.push([`path_${a}_${i}`, path(a, i)]); if (a % 30 === 0) for (let i = 0; i < 5; i++) put.push([`strike_${a}_${i}`, strike(a, i)]); }
  for (let i = 0; i < 9; i++) put.push([`sparks_${i}`, sparks(i, 100)]);
  for (let i = 0; i < 8; i++) for (let s = 0; s < 2; s++) put.push([`smoke_${s}_${i}`, smoke(i, s * 3)]);
  const inks = Array.from({ length: 256 }, () => '#00000000'), num = new Map<string, number>(), cut: { n: string; w: number; h: number; ax: number; ay: number; d: Uint8Array }[] = [];
  for (const [n, f] of put) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < f.px.h; y++) for (let x = 0; x < f.px.w; x++) if (f.px.d[(y * f.px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = x1 = f.ax; y0 = y1 = f.ay; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y + y0) * f.px.w + x + x0) * 4; if (!f.px.d[k + 3]) continue; const c = hex([f.px.d[k], f.px.d[k + 1], f.px.d[k + 2]]); if (!num.has(c)) { num.set(c, num.size + 1); inks[num.size] = c; } d[y * w + x] = num.get(c) as number; }
    cut.push({ n, w, h, ax: f.ax - x0, ay: f.ay - y0, d });
  }
  const WIDE = 1024, at: Record<string, number[]> = {};
  let x = 0, y = 0, tall = 0;
  for (const c of [...cut].sort((a, b) => b.h - a.h)) { if (x + c.w > WIDE) { x = 0; y += tall; tall = 0; } at[c.n] = [x, y, c.w, c.h, c.ax, c.ay]; x += c.w; tall = Math.max(tall, c.h); }
  const sheet = new Uint8Array(WIDE * (y + tall));
  for (const c of cut) for (let r = 0; r < c.h; r++) sheet.set(c.d.subarray(r * c.w, (r + 1) * c.w), (at[c.n][1] + r) * WIDE + at[c.n][0]);
  const b = png(WIDE, y + tall, sheet);
  writeFileSync(`${DIR}${NAME}_fx.png`, b);
  writeFileSync(`${DIR}${NAME}_fx.json`, JSON.stringify({ sheet: `${NAME}_fx.png`, inks, at }));
  // HIS WANDS, four pairs: in a find's 32 dots, and large (for a page or a card), in colours
  const S2 = 32, L2 = 64, strip = new Px(4 * 33 - 1, S2), large = new Px(4 * (L2 + 2), L2);
  WANDS.forEach((look, n) => {
    for (const [size, to, X, k] of [[S2, strip, n * 33, 0.92], [L2, large, n * (L2 + 2), 1.95]] as const) {
      const solid = new Solid7(), sz = { w: size, h: size }, st = stage('front', size / 2, size / 2, sz);
      solid.sun = 0.55;
      const bone = solid.stuff({ ramp: look.skin, gain: 1.35, lift: 0.1, steps: [1, 2, 3, 4, 5, 5, 6], least: 1, bold: 1.6, takes: 0 }), glow = solid.stuff({ ramp: look.light, takes: 0, glows: true, bold: 1.6, paint: (u, _v, t) => Math.round(u) - t });
      const R = st.back;
      // (laid across one another in the picture's own plane, their lights up)
      for (const e of [1, -1]) {
        const g: [number, number, number] = [0, 1, 2].map((i) => R[i][0] * 0.62 * e - R[i][1] * 0.78) as [number, number, number], len = Math.hypot(...g), gg = g.map((v) => (v / len)) as [number, number, number];
        const side: [number, number, number] = st.eye as [number, number, number], from = gg.map((v, i) => -v * 5.4 + (e > 0 ? side[i] * 4 : 0)) as [number, number, number];
        const before = solid.tris.length;
        const flat = cross(side, gg);
        wand(solid, bone, glow, from, gg, look.kind === 'claw' ? side : flat, look.kind, 0.2, 1, e > 0 ? 'a' : 'b');
        for (let i = before; i < solid.tris.length; i++) { const t = solid.tris[i] as { p: readonly (readonly [number, number, number])[] }; t.p = t.p.map((p) => p.map((v) => v * k) as unknown as [number, number, number]); }
      }
      const px = paint7(solid, st, [], size, size, null).px;
      for (let yy = 0; yy < size; yy++) for (let xx = 0; xx < size; xx++) { const q = (yy * size + xx) * 4; if (px.d[q + 3]) to.d.set(px.d.subarray(q, q + 4), (yy * to.w + xx + X) * 4); }
    }
  });
  // @ts-ignore
  const { encodePng } = await import('./png.mjs');
  writeFileSync(`${DIR}${NAME}_wands.png`, encodePng(strip.w, strip.h, new Uint8Array(strip.d)));
  writeFileSync(`${DIR}${NAME}_wands_large.png`, encodePng(large.w, large.h, new Uint8Array(large.d)));
  console.log(`BAKED ${NAME}_fx: ${cut.length} pictures, ${(b.length / 1024).toFixed(0)} KB, ${WIDE} x ${y + tall}; ${num.size} colours (${FXC.length} of light); four pairs of wands`);
}
