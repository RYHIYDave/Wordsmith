// THE GUNSLINGER, BAKED: godot/assets/heroes/spellslinger_anew.json and its sheets, one byte a dot: which colour of the list `inks` (0: nothing). Laid out as
// godot/scripts/baked_hero.gd reads a hero in packs, with the lists by their name (`lists`), so that he is seen as soon as his files are there.
//   node --import tsx tools/heroes6_spellslinger_bake.ts paint <side 0-7> <dir>     one side (run four at once)
//   node --import tsx tools/heroes6_spellslinger_bake.ts join <dir> <table.md>      the eight laid together, and the table for who builds him in
//   node --import tsx tools/heroes6_spellslinger_bake.ts fx                         his shots, flashes, strikes, sparks and smoke; his four pairs of wands
// HE IS PAINTED BY src/art/heroes6/spellslinger_anew.ts, in the paint of the Cannoneer, the Gladiator, the Cleric and the Assassin; his poses and his lists are December's
// (spellslinger_moves.ts, spellslinger_more.ts, spellslinger_lists.ts), and so is where, when and how long each of his lights is.
// WHAT CHANGES WITHOUT A NEW PICTURE: the bone and the light of his wands have numbers of their own (`wands`).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import type { FxPicture } from '../src/art/heroes6/spellslinger_fx';
import { RELOAD_CANVAS } from '../src/art/heroes6/spellslinger';
import type { SlSide } from '../src/art/heroes6/spellslinger';
import { GAME } from '../src/art/heroes6/spellslinger_moves';
import { LISTS, QUICK, TILE, painted } from '../src/art/heroes6/spellslinger_lists';
import { BONE, LIGHT, paintCrossed } from '../src/art/heroes6/spellslinger_anew';
import { cylinder, dash, flash, loaded, ring, shot, spent, strike } from '../src/art/heroes6/spellslinger_anew_lights';
import { ramp7 } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: any;

const DIR = 'godot/assets/heroes/', NAME = 'spellslinger_anew';
const SIDES: SlSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** (his sides in the order he turns through them, to his left) */
const ROUND = [7, 1, 6, 5, 4, 3, 2, 0];
/** HIS FOUR PAIRS of wands: the bone's seven tones and the light's, darkest first; the first is the one he is painted with. */
const PAIRS: { id: string; bone: readonly RGB[]; light: readonly RGB[] }[] = [
  { id: 'bleached', bone: BONE, light: LIGHT },
  { id: 'horn', bone: ramp7('#1a1838', '#3a3a68', '#6468a0', '#8e94c4', '#b8bede', '#dfe4f8', '#ffffff'), light: ramp7('#14405c', '#2c7090', '#4a9cb8', '#8adce8', '#bcf0f4', '#eafffe', '#ffffff') },
  { id: 'spine', bone: ramp7('#1e2c3a', '#38544c', '#66885e', '#98b47e', '#c2d2a0', '#e8f0ca', '#fcffec'), light: ramp7('#06403e', '#08706c', '#10a098', '#22d2c4', '#78ecd8', '#c4fff0', '#ffffff') },
  { id: 'fork', bone: ramp7('#34142c', '#682c34', '#a4583e', '#d08650', '#ecb47c', '#fbdcb0', '#fff6e2'), light: ramp7('#10365a', '#1f6490', '#2c8cb8', '#58c4e4', '#a0ecf8', '#f0ffff', '#ffffff') },
];
/** How many dots of the picture one of his lengths is across it; and how long a length of the whirl's line is along the way `a` (degrees round the picture): the game lays them that far apart
 * (spellslinger_look.gd `long_of`: the floor is seen half as deep as it is wide). */
const ACROSS = 1.1547, DASH = (a: number): number => (11.4 * ACROSS) / Math.hypot(Math.cos((a * Math.PI) / 180), 2 * Math.sin((a * Math.PI) / 180));
const hexOf = (c: readonly number[]): string => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
/** THE COLOURS OF A PAIR AS HE CARRIES IT: its bone's seven tones, plain, and lit by its own light, a little and much (anew_solid.ts `glows`: half and three quarters over); its light's seven. */
const LIT_BY = [0, 0.5, 0.78], GLOW = ramp7('#0c3a62', '#0e5678', '#127c98', '#1ea8c0', '#48d4e0', '#98f2f0', '#e8ffff');
const bonesOf = (p: (typeof PAIRS)[0], n: number): string[] => LIT_BY.flatMap((f) => p.bone.map((c, t) => { const e = (n ? p.light : GLOW)[Math.min(5, t)]; return hexOf(c.map((v, i) => Math.round(v + (e[i] - v) * f))); }));
const BONES = bonesOf(PAIRS[0], 0), LIGHTS = PAIRS[0].light.map(hexOf);

const hex4 = (d: ArrayLike<number>, k: number): string => '#' + [0, 1, 2].map((i) => d[k + i].toString(16).padStart(2, '0')).join('') + (d[k + 3] < 255 ? d[k + 3].toString(16).padStart(2, '0') : '');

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

interface Pic { list: string; i: number; w: number; h: number; ax: number; ay: number; l: [number, number]; r: [number, number]; d: string }
interface Side { colours: string[]; pics: Pic[] }
const round1 = (v: number): number => Math.round(v * 5) / 10;

const [mode, a1, a2] = process.argv.slice(2);
paintWithoutCanvas();
if (mode === 'paint') {
  const nth = Number(a1), side = SIDES[nth], colours: string[] = [], at = new Map<string, number>(), pics: Pic[] = [];
  mkdirSync(a2, { recursive: true });
  const ink = (c: string): number => { let n = at.get(c); if (n === undefined) { at.set(c, (n = colours.length)); colours.push(c); } return n + 1; };
  GAME.on = true;
  const { w: W, h: H, ax: AX, ay: AY } = RELOAD_CANVAS;
  for (const l of LISTS) {
    if (l.once && nth !== 7) continue;
    for (const [i, f] of painted(l, side)) {
      const px = f.px.d, part = f.drawn.names.map((n) => (/^wand[LR]light$/.test(n) ? 'G' : /^wand[LR]/.test(n) ? 'B' : ''));
      let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      x0 -= Math.abs(AX - x0) % 2; y0 -= Math.abs(AY - y0) % 2;
      const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const X = x + x0, Y = y + y0, k = Y * W + X;
        if (X >= W || Y >= H || !px[k * 4 + 3]) continue;
        // (which part a colour is of goes with it, where that part can change)
        const c = hex4(px, k * 4), of = f.drawn.piece[k] >= 0 ? part[f.drawn.piece[k]] : '';
        d[y * w + x] = ink(of === 'B' && BONES.includes(c) ? `B${BONES.indexOf(c)}` : of === 'G' && LIGHTS.includes(c) ? `G${LIGHTS.indexOf(c)}` : c);
      }
      const [l2, r2] = f.tips.map((t) => { const [x, y] = f.st.at(t); return [round1(x - AX), round1(y - AY)] as [number, number]; });
      pics.push({ list: l.name, i, w, h, ax: AX - x0, ay: AY - y0, l: l2, r: r2, d: Buffer.from(d.buffer).toString('base64') });
    }
  }
  writeFileSync(`${a2}/${nth}.json.gz`, gzipSync(JSON.stringify({ colours, pics } as Side)));
  console.log(`side ${nth} (${side}): ${pics.length} pictures, ${colours.length} colours`);
} else if (mode === 'join') {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${s}.json.gz`)).toString()) as Side), count = new Map<string, number>();
  for (const s of sides) for (const p of s.pics) { const v = new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer); for (const n of v) if (n) { const c = s.colours[n - 1]; count.set(c, (count.get(c) ?? 0) + 1); } }
  // (the wands' own numbers are always there)
  BONES.forEach((_, i) => count.set(`B${i}`, 1e9)); LIGHTS.forEach((_, i) => count.set(`G${i}`, 1e9));
  const clear = (c: string): string => (c[0] === 'B' ? BONES[Number(c.slice(1))] : c[0] === 'G' ? LIGHTS[Number(c.slice(1))] : c), rgb = (c: string): number[] => [1, 3, 5].map((i) => parseInt(clear(c).slice(i, i + 2), 16));
  const kept = [...count].sort((a, b) => b[1] - a[1]).slice(0, 254).map((c) => c[0]), light = (c: string): number => { const v = rgb(c); return 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; };
  // (each colour's number is about how light it is, so that what looks at his picture without the list sees him in greys)
  const num = new Map<string, number>(), inks: string[] = Array.from({ length: 256 }, () => '#00000000');
  [...kept].sort((a, b) => light(a) - light(b)).reduce((last, c, k) => { const n = Math.min(255 - (kept.length - 1 - k), Math.max(last + 1, Math.round(light(c)))); num.set(c, n); inks[n] = clear(c); return n; }, 0);
  let lost = 0;
  for (const c of count.keys()) if (!num.has(c)) { const v = rgb(c), best = kept.filter((k) => k[0] === '#' && k.length === clear(c).length).reduce((p, q) => { const e = (k: string): number => rgb(k).reduce((s, x, i) => s + (x - v[i]) ** 2, 0); return e(q) < e(p) ? q : p; }); num.set(c, num.get(best) as number); lost += count.get(c) as number; }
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
      // (0: his dungeon's lists, 1: his town's, the same; 2: his card's)
      // (the whirl: the same pictures from every side, begun where he already faces that way)
      for (const to of l.once ? ROUND : [side]) {
        const k = l.once ? (p.i - 3 * ROUND.indexOf(to) + l.n) % l.n : p.i;
        for (const key2 of [0, 1]) at.push(key2, to, li, k, n);
        tips[l.name].l[to][k] = p.l; tips[l.name].r[to][k] = p.r;
      }
      if (l.name === 'stand' && side === 0) at.push(2, 0, 0, p.i, n);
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
  LISTS.forEach((l, at) => { const t = tips[l.name]; lists[l.name] = { at, n: l.n, fps: l.fps, ...(l.hit !== undefined ? { hit: l.hit / l.fps } : {}), ...(l.loop ? { loop: 0 } : {}), ...(l.stride ? { stride: Math.round(l.stride * 1000) / 1000 } : {}), tip: t[l.hand === 'l' ? 'l' : 'r'], ...(l.hand === 'both' ? { tip2: t.l } : {}) }; });
  // (his card: he stands, facing down and to the right)
  const card = lens[0].map((n, i) => (i ? 0 : n)), none = lens[0].map(() => 0);
  const numsOf = (p: string, c: readonly string[]): number[] => c.map((_, i) => num.get(p + i) as number);
  const json = JSON.stringify({ group: NAME, sheets: [], frames: [], parts, keys: [{ cls: 'spellslinger', place: 'dungeon', vet: false, lens, at: [] }, { cls: 'spellslinger', place: 'town', vet: false, lens, at: [] }, { cls: 'spellslinger', place: 'card', vet: false, lens: SIDES.map((_, i) => (i ? none : card)), at: [] }], names: Object.fromEntries(LISTS.map((l, i) => [l.name, i])), lists, packs, inks,
    quick: QUICK,
    wands: { bone: numsOf('B', BONES), light: numsOf('G', LIGHTS), looks: PAIRS.map((p, n) => ({ id: p.id, bone: bonesOf(p, n), light: p.light.map(hexOf) })) } });
  writeFileSync(`${DIR}${NAME}.json`, json);
  const rows = LISTS.map((l) => `| ${l.name} | ${l.n} | ${l.fps} | ${(l.n / l.fps).toFixed(2)}${l.loop ? ', round' : ''} | ${l.hit ?? ''} | ${l.stride ? l.stride.toFixed(2) : ''} | ${l.hand} |`);
  writeFileSync(a2, `| list | pictures | a second | seconds | the blow in picture | tiles a round | wand |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  console.log(`BAKED ${NAME}: ${sides.reduce((n, s) => n + s.pics.length, 0)} pictures painted, ${packs.length} sheets, ${(bytes / 1048576).toFixed(2)} MB of pictures and ${(json.length / 1048576).toFixed(2)} MB of lists on disk; ${(dots / 1048576).toFixed(1)} MB if every sheet is held, the biggest ${(most / 1048576).toFixed(2)}; ${kept.length} colours, ${lost} dots of ${count.size - kept.length} rarer ones given their nearest`);
} else if (mode === 'fx') {
  // HIS SHOTS AND SPARKS, one byte a dot too: <name>_fx.json {inks, at: {name: [x, y, w, h, ax, ay]}}
  const put: [string, FxPicture][] = [];
  for (let a = 0; a < 360; a += 15) { for (let i = 0; i < 3; i++) put.push([`shot_${a}_${i}`, shot(a, i)]); if (a % 30 === 0) for (let i = 0; i < 5; i++) put.push([`strike_${a}_${i}`, strike(a, i)]); }
  for (let a = 0; a < 360; a += 15) for (let i = 0; i < 5; i++) put.push([`spent_${a}_${i}`, spent(a, i)]);
  // (the flashes and the whirl's line by a finer turn, told in tenths of a degree: the one lies along the other)
  for (let a = 0; a < 360; a += 7.5) for (let i = 0; i < 3; i++) for (let v = 0; v < 2; v++) put.push([`flash${v}_${Math.round(a * 10)}_${i}`, flash(a, i, v)]);
  for (let a = 0; a < 360; a += 7.5) for (let v = 0; v < 3; v++) put.push([`dash_${Math.round(a * 10)}_${v}`, dash(a, v, DASH(a))]);
  for (let i = 0; i < 9; i++) put.push([`sparks_${i}`, ring(i, 2.5 * TILE * ACROSS)]);
  // (the cylinder over his head: of six and of seven, turning in ten steps from one chamber to the next; a loaded chamber)
  for (const n of [6, 7]) for (let q = 0; q < 10; q++) put.push([`cyl_${n}_0_${q}`, cylinder(n, (q * 36) / n)]);
  put.push(['lit_0', loaded(6)], ['lit7_0', loaded(7)]);
  const inks = Array.from({ length: 256 }, () => '#00000000'), num = new Map<string, number>(), cut: { n: string; w: number; h: number; ax: number; ay: number; d: Uint8Array }[] = [];
  for (const [n, f] of put) {
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < f.px.h; y++) for (let x = 0; x < f.px.w; x++) if (f.px.d[(y * f.px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < 0) { x0 = x1 = f.ax; y0 = y1 = f.ay; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = ((y + y0) * f.px.w + x + x0) * 4; if (!f.px.d[k + 3]) continue; const c = hex4(f.px.d, k); if (!num.has(c)) { num.set(c, num.size + 1); inks[num.size] = c; } d[y * w + x] = num.get(c) as number; }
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
  PAIRS.forEach((p, n) => {
    for (const [size, to, X, k] of [[S2, strip, n * 33, 1.15], [L2, large, n * (L2 + 2), 2.3]] as const) {
      const px = paintCrossed(p.bone, p.light, k, size);
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const q = (y * size + x) * 4; if (px.d[q + 3]) to.d.set(px.d.subarray(q, q + 4), (y * to.w + x + X) * 4); }
    }
  });
  // @ts-ignore
  const { encodePng } = await import('./png.mjs');
  writeFileSync(`${DIR}${NAME}_wands.png`, encodePng(strip.w, strip.h, new Uint8Array(strip.d)));
  writeFileSync(`${DIR}${NAME}_wands_large.png`, encodePng(large.w, large.h, new Uint8Array(large.d)));
  console.log(`BAKED ${NAME}_fx: ${cut.length} pictures, ${(b.length / 1024).toFixed(0)} KB, ${WIDE} x ${y + tall}; ${num.size} colours; four pairs of wands`);
}
