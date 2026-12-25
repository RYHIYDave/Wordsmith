// THE GUNSLINGER, BAKED: godot/assets/heroes/spellslinger_anew.json and its sheets, one byte a dot: which colour of the list `inks` (0: nothing). Laid out as
// godot/scripts/baked_hero.gd reads a hero in packs, with the lists by their name (`lists`), so that he is seen as soon as his files are there.
//   node --import tsx tools/heroes6_spellslinger_bake.ts paint <side 0-7> <dir>     one side (run four at once)
//   node --import tsx tools/heroes6_spellslinger_bake.ts join <dir> <table.md>      the eight laid together, and the table for who builds him in
//   node --import tsx tools/heroes6_spellslinger_bake.ts fx                         his shots, flashes, strikes, sparks and smoke; his four pairs of wands
// WHAT CHANGES WITHOUT A NEW PICTURE: the bone and the light of his wands have numbers of their own (`wands`).
// @ts-ignore - node typings are not part of this project
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync, gunzipSync, gzipSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { CYL, cylinder, loaded } from '../src/art/heroes6/spellslinger_fx';
import type { FxPicture } from '../src/art/heroes6/spellslinger_fx';
import { BONE_WAND, FR, RELOAD_CANVAS, SL_TURN, onCanvas, paintLights, paintSl, paintWands } from '../src/art/heroes6/spellslinger';
import type { Ctx, Halo, Moment, SlSide, WandLook } from '../src/art/heroes6/spellslinger';
import { GAME, RL2, TK3, WALK_CARRY, WALK_ROUND, RUN_LONG, bullet, burst, homeAt, REST_LONG, CROSSES, crossedAt, restAt, nova, reload2At, reloadRunAt, runAt, shotsAt, walkAt } from '../src/art/heroes6/spellslinger_moves';
import { FALL_SECS, FAN, STOPS, blast, dash, fanAt, hitAt, hitBackAt, rollHere, sitAt, spent, whirlAt, whirlInAt, whirlOutAt } from '../src/art/heroes6/spellslinger_more';
import { RUN_CARRY } from '../src/dev/brawler_moves';
import { CYAN } from '../src/art/kit';
import { norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: any;

const DIR = 'godot/assets/heroes/', NAME = 'spellslinger_anew';
const SIDES: SlSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
/** A tile of the floor, in his own lengths. */
const TILE = 39.19;
/** How long after a shot the next one is drawn, seconds, as his first wands shoot: the hand that shot is on its way down by then. */
const GAP = TK3.draw + 0.5;
/** Out of his shooting stance into the one he stands in: so many pictures. */
const HOME = 8;
/** How much quicker than drawn the reload is played, so that it is over with the rules' second and a half, the sixth shot's kick before it. */
export const QUICK = 1.25;
interface List { name: string; at: (i: number) => Moment; n: number; fps: number; loop?: boolean; pack: string; hit?: number; hand: 'l' | 'r' | 'both'; stride?: number; /** one set of pictures for all his sides: he turns right round */ once?: boolean }
const shot = (s1: 1 | -1, after: boolean) => (i: number): Moment => (i < 30 ? (after ? { ...shotsAt(i * FR + GAP, -s1 as 1 | -1, s1, GAP) } : shotsAt(i * FR, s1, 0, 0)) : homeAt((i - 29) / HOME));
/** His lists, in the order of the keys. DECEMBER'S, picture for picture: stand, glide, run, reload; tap1 is his first shot; tap2 and tap3 the same shot by the right and the left hand, drawn while the other comes down. */
export const LISTS: List[] = [
  { name: 'stand', at: (i) => restAt(i * FR), n: Math.round(REST_LONG / FR), fps: 30, loop: true, pack: 'stand', hand: 'r' },
  { name: 'glide', at: (i) => walkAt(i * FR), n: 30, fps: 30, loop: true, pack: 'glide', hand: 'r', stride: (WALK_CARRY * WALK_ROUND) / TILE },
  { name: 'run', at: (i) => runAt(i * FR), n: 14, fps: 30, loop: true, pack: 'run', hand: 'r', stride: (RUN_CARRY * RUN_LONG) / TILE },
  { name: 'tap1', at: shot(1, false), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'l' },
  { name: 'tap2', at: shot(-1, true), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'r' },
  { name: 'tap3', at: shot(1, true), n: 30 + HOME, fps: 30, pack: 'tap', hit: 10, hand: 'l' },
  { name: 'reload', at: (i) => (i < 58 ? reload2At(i * FR) : homeAt((i - 57) / HOME)), n: 58 + HOME, fps: 30, pack: 'reload', hit: 45, hand: 'both' },
  // (the Fan: over the wand; then a beat a shot, three pictures each, begun as the hand strikes; then the hand let fall, and home)
  { name: 'hold', at: (i) => fanAt((i / 7) * (FAN.brace + 0.45 * FAN.each)), n: 8, fps: 30, pack: 'hold', hand: 'r' },
  { name: 'hold_on', at: (i) => fanAt(FAN.brace + (Math.floor(i / 3) + 0.45 + (i % 3) / 3) * FAN.each, 99), n: 18, fps: 30, loop: true, pack: 'hold', hand: 'r' },
  { name: 'hold_end', at: (i) => (i < 12 ? fanAt(FAN.brace + 6 * FAN.each + (i / 11) * FAN.after) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'hold', hand: 'r' },
  { name: 'roll', at: (i) => rollHere(i < 10 ? 0.03 + (i / 9) * 0.5 : 0.9 + (i - 9) * 0.07), n: 13, fps: 30, pack: 'roll', hand: 'r' },
  { name: 'struck_f', at: (i) => (i < 12 ? hitAt((i + 1) * FR) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'struck', hand: 'r' },
  { name: 'struck_b', at: (i) => (i < 12 ? hitBackAt((i + 1) * FR) : homeAt((i - 11) / HOME)), n: 12 + HOME, fps: 30, pack: 'struck', hand: 'r' },
  { name: 'big_in', at: whirlInAt, n: 10, fps: 30, pack: 'big', hand: 'both' },
  { name: 'big_on', at: whirlAt, n: 24, fps: 60, loop: true, pack: 'dance', hand: 'both', once: true },
  { name: 'big_end', at: (i) => (i < STOPS ? whirlOutAt(i) : homeAt((i - STOPS + 1) / HOME)), n: STOPS + HOME, fps: 30, pack: 'big', hand: 'both' },
  { name: 'fall', at: (i) => sitAt(i / 24), n: Math.round(FALL_SECS * 24) + 1, fps: 24, pack: 'fall', hand: 'r' },
  { name: 'stand2', at: crossedAt, n: 78 + 2 * CROSSES, fps: 30, pack: 'stand2', hand: 'r' },
  { name: 'reload_run', at: (i) => reloadRunAt(i * FR, QUICK), n: Math.ceil(RL2.settle / FR), fps: 30, pack: 'reload_run', hit: 45, hand: 'both' },
];
/** (his sides in the order he turns through them, to his left) */
const ROUND = [7, 1, 6, 5, 4, 3, 2, 0];
/** THE THREE OTHER PAIRS of wands his finds show: the bone's colours and the light's, darkest first. */
const PAIRS: { id: string; bone: string[]; light: string[] }[] = [
  { id: 'horn', bone: ['#1a1838', '#2e2c54', '#7276a4', '#a8aed0', '#e4e8fa'], light: ['#3a86a2', '#8adce8', '#eafffe'] },
  { id: 'spine', bone: ['#263c3e', '#40604e', '#9cb482', '#ccd8a8', '#f2f6d6'], light: ['#08706c', '#22d2c4', '#c4fff0'] },
  { id: 'fork', bone: ['#46182a', '#76302e', '#d48a54', '#f2c08a', '#fff0d0'], light: ['#2c8cb8', '#86e6f4', '#f0ffff'] },
];
/** The colours of December's pair: its barrel's, its grip's and its fittings' five tones each; its light's three. */
const BONES = [...BONE_WAND.barrel, ...BONE_WAND.grip, ...BONE_WAND.ring], LIGHTS = [CYAN[0], CYAN[2], CYAN[4]];
/** What `c`, a colour of December's pair, is in another. */
const boneOf = (p: (typeof PAIRS)[0], i: number): string => (i < 5 ? p.bone[i] : p.bone[Math.max(0, (i % 5) - (i % 5 > 2 ? 1 : 0))]);

/** His picture with its lights' soft glow under it (a dozen strengths), dot by dot: [r, g, b, a]. */
export function glowing(d: Uint8ClampedArray | Uint8Array, w: number, h: number, halos: readonly Halo[]): Uint8Array {
  const a = new Float32Array(w * h), out = new Uint8Array(w * h * 4);
  for (const [gx, gy, r, strong] of halos) for (let y = Math.max(0, Math.floor(gy - r)); y <= Math.min(h - 1, gy + r); y++) for (let x = Math.max(0, Math.floor(gx - r)); x <= Math.min(w - 1, gx + r); x++) a[y * w + x] = Math.max(a[y * w + x], Math.max(0, 1 - Math.hypot(x - gx, y - gy) / r) ** 1.5 * strong);
  for (let k = 0; k < w * h; k++) {
    const own = d[k * 4 + 3] / 255, under = Math.round((a[k] * 255) / 18) * 18 / 255, al = own + under * (1 - own);
    if (al < 0.03) continue;
    for (let c = 0; c < 3; c++) out[k * 4 + c] = Math.round((d[k * 4 + c] * own + [0x28, 0xdc, 0xf0][c] * under * (1 - own)) / al);
    out[k * 4 + 3] = Math.round(al * 255);
  }
  return out;
}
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
  onCanvas(true);
  GAME.on = true;
  const { w: W, h: H, ax: AX, ay: AY } = RELOAD_CANVAS;
  for (const l of LISTS) for (let i = 0; i < l.n; i++) {
    if (l.once && nth !== 7) continue;
    const f = paintSl(l.at(i), SL_TURN[side]), px = glowing(f.d.px.d as unknown as Uint8ClampedArray, W, H, f.halos), bone = new Set(f.bone), light = new Set(f.light);
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    x0 -= Math.abs(AX - x0) % 2; y0 -= Math.abs(AY - y0) % 2;
    const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2, d = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + x0, Y = y + y0, k = Y * W + X;
      if (X >= W || Y >= H || !px[k * 4 + 3]) continue;
      const c = hex4(px, k * 4), st = f.d.stuff[k];
      // (which part a colour is of goes with it, where that part can change)
      d[y * w + x] = ink(bone.has(st) && BONES.includes(c) ? `B${c}` : light.has(st) && LIGHTS.includes(c) ? `G${c}` : c);
    }
    pics.push({ list: l.name, i, w, h, ax: AX - x0, ay: AY - y0, l: [round1(f.tipL[0] - AX), round1(f.tipL[1] - AY)], r: [round1(f.tipR[0] - AX), round1(f.tipR[1] - AY)], d: Buffer.from(d.buffer).toString('base64') });
  }
  writeFileSync(`${a2}/${nth}.json.gz`, gzipSync(JSON.stringify({ colours, pics } as Side)));
  console.log(`side ${nth} (${side}): ${pics.length} pictures, ${colours.length} colours`);
} else if (mode === 'join') {
  const sides = SIDES.map((_, s) => JSON.parse(gunzipSync(readFileSync(`${a1}/${s}.json.gz`)).toString()) as Side), count = new Map<string, number>();
  for (const s of sides) for (const p of s.pics) { const v = new Uint16Array(new Uint8Array(Buffer.from(p.d, 'base64')).buffer); for (const n of v) if (n) { const c = s.colours[n - 1]; count.set(c, (count.get(c) ?? 0) + 1); } }
  // (the wands' own numbers are always there)
  BONES.forEach((c) => count.set(`B${c}`, 1e9)); LIGHTS.forEach((c) => count.set(`G${c}`, 1e9));
  const rgb = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.replace(/^[BG]/, '').slice(i, i + 2), 16)), clear = (c: string): string => c.replace(/^[BG]/, '');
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
  const numsOf = (p: string, c: readonly string[]): number[] => c.map((v) => num.get(p + v) as number);
  const json = JSON.stringify({ group: NAME, sheets: [], frames: [], parts, keys: [{ cls: 'spellslinger', place: 'dungeon', vet: false, lens, at: [] }, { cls: 'spellslinger', place: 'town', vet: false, lens, at: [] }, { cls: 'spellslinger', place: 'card', vet: false, lens: SIDES.map((_, i) => (i ? none : card)), at: [] }], names: Object.fromEntries(LISTS.map((l, i) => [l.name, i])), lists, packs, inks,
    quick: QUICK,
    wands: { bone: numsOf('B', BONES), light: numsOf('G', LIGHTS), looks: [{ id: 'bleached', bone: BONES, light: LIGHTS }, ...PAIRS.map((p) => ({ id: p.id, bone: BONES.map((_, i) => boneOf(p, i)), light: p.light }))] } });
  writeFileSync(`${DIR}${NAME}.json`, json);
  const rows = LISTS.map((l) => `| ${l.name} | ${l.n} | ${l.fps} | ${(l.n / l.fps).toFixed(2)}${l.loop ? ', round' : ''} | ${l.hit ?? ''} | ${l.stride ? l.stride.toFixed(2) : ''} | ${l.hand} |`);
  writeFileSync(a2, `| list | pictures | a second | seconds | the blow in picture | tiles a round | wand |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  console.log(`BAKED ${NAME}: ${sides.reduce((n, s) => n + s.pics.length, 0)} pictures painted, ${packs.length} sheets, ${(bytes / 1048576).toFixed(2)} MB of pictures and ${(json.length / 1048576).toFixed(2)} MB of lists on disk; ${(dots / 1048576).toFixed(1)} MB if every sheet is held, the biggest ${(most / 1048576).toFixed(2)}; ${kept.length} colours, ${lost} dots of ${count.size - kept.length} rarer ones given their nearest`);
} else if (mode === 'fx') {
  // HIS SHOTS AND SPARKS, one byte a dot too: <name>_fx.json {inks, at: {name: [x, y, w, h, ax, ay]}}
  const put: [string, FxPicture][] = [];
  // HIS BULLET, its burst and the nova, by the painter himself: dots as fine as his own (drawn at half)
  onCanvas(true);
  const wide = RELOAD_CANVAS, lights = (lay: (c: Ctx) => void): FxPicture => { const f = paintLights(lay), px = new Px(wide.w, wide.h); px.d.set(glowing(f.d.px.d as unknown as Uint8ClampedArray, wide.w, wide.h, f.halos)); return { px, ax: wide.ax, ay: wide.ay }; };
  // (the way on the floor that goes `a` degrees round on the picture)
  const way = (a: number): V3 => { const x = Math.cos((a * Math.PI) / 180), y = 2 * Math.sin((a * Math.PI) / 180); return norm([x - y, x + y, 0]); };
  for (let a = 0; a < 360; a += 15) { for (let i = 0; i < 3; i++) put.push([`shot_${a}_${i}`, lights((c) => bullet(c, way(a), i))]); if (a % 30 === 0) for (let i = 0; i < 5; i++) put.push([`strike_${a}_${i}`, lights((c) => burst(c, way(a), i / 5, a % 60 ? 1 : -1))]); }
  // (flashes, the whirl's line and what hangs behind it: by a finer turn, as they lie along what is seen)
  for (let a = 0; a < 360; a += 15) { for (let i = 0; i < 3; i++) for (let v = 0; v < 2; v++) put.push([`flash${v}_${a}_${i}`, lights((c) => blast(c, way(a), i, v * 7))]); for (let i = 0; i < 5; i++) put.push([`spent_${a}_${i}`, lights((c) => spent(c, way(a), i, a))]); }
  for (let a = 0; a < 360; a += 7.5) for (let v = 0; v < 3; v++) put.push([`dash_${Math.round(a * 10)}_${v}`, lights((c) => dash(c, way(a), v))]);
  for (let i = 0; i < 9; i++) put.push([`sparks_${i}`, lights((c) => nova(c, i * FR, 2.5 * TILE))]);
  // (the cylinder over his head: of six and of seven, turning in ten steps from one chamber to the next, tipping open in four; a loaded chamber; a light flying in)
  for (const n of [6, 7]) { for (let q = 0; q < 10; q++) put.push([`cyl_${n}_0_${q}`, cylinder(n, (q * 36) / n, CYL.tips[0])]); }
  put.push(['lit_0', loaded(CYL.tips[0])], ['lit7_0', loaded(CYL.tips[0], 7)]);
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
  [null, ...PAIRS].forEach((p, n) => {
    const own = (from: number): WandLook['barrel'] => (p ? BONES.slice(from, from + 5).map((_, i) => boneOf(p, from + i)) : BONES.slice(from, from + 5)) as unknown as WandLook['barrel'];
    const look: WandLook = { ...BONE_WAND, barrel: own(0), grip: own(5), ring: own(10) };
    for (const [size, to, X, k] of [[S2, strip, n * 33, 1.15], [L2, large, n * (L2 + 2), 2.3]] as const) {
      const px = paintWands(look, k, { w: size, h: size }).px;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const q = (y * size + x) * 4; if (!px.d[q + 3]) continue; const c = hex4(px.d, q), li = LIGHTS.indexOf(c), bi = BONES.slice(0, 5).indexOf(c), to2 = p && li >= 0 ? p.light[li] : p && bi >= 0 ? boneOf(p, bi) : c, v = [1, 3, 5].map((i) => parseInt(to2.slice(i, i + 2), 16)); to.d.set([...v, px.d[q + 3]], (y * to.w + x + X) * 4); }
    }
  });
  // @ts-ignore
  const { encodePng } = await import('./png.mjs');
  writeFileSync(`${DIR}${NAME}_wands.png`, encodePng(strip.w, strip.h, new Uint8Array(strip.d)));
  writeFileSync(`${DIR}${NAME}_wands_large.png`, encodePng(large.w, large.h, new Uint8Array(large.d)));
  console.log(`BAKED ${NAME}_fx: ${cut.length} pictures, ${(b.length / 1024).toFixed(0)} KB, ${WIDE} x ${y + tall}; ${num.size} colours; four pairs of wands`);
}
