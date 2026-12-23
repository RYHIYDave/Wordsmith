// THE LOGGING CAMP'S FIRST PICTURES (docs/audit/2026-12-23/jungle/): node --import tsx tools/jungle_look.ts parts <name>|<out dir>, or start|stand|swing|foreman|war|six|outline|anew_look|anew_poses|anew_outline <out dir>, or check
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import * as C from '../src/art/jungle_camp';
import type { Thing } from '../src/art/jungle_camp';
import { shoots } from '../src/art/jungle_folk';
import * as K from '../src/art/jungle_who';
import { hash } from '../src/art/jungle_kit';
import { pierced } from './camp_through';
import { STANDS, SWUNG, foreman } from '../src/art/jungle_foreman';
import { FORE, FOREC, foremanAnew } from '../src/art/jungle_foreman_anew';

export function png(w: number, h: number, d: Uint8ClampedArray | Uint8Array): Buffer {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b: Buffer): number => { let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const [what, a3, a4] = process.argv.slice(2);
const vine = (yaw: number, n: string, more: Partial<K.VinePose> = {}): Thing => K.shown(K.vine({ ...K.VINES[n], ...more }), yaw, K.VINE7);
const dog = (yaw: number, gait: number, seed: number, o: Parameters<typeof K.dog>[2] = {}): Thing => K.shown(K.dog(gait, seed, o), yaw, K.DOG7);
const felled = (yaw: number, step = 0.4, slam = 0, k = 1): Thing => K.shown(K.felled(3, step, slam, k), yaw, K.FELLED7);
const FIGS: Record<string, () => Thing> = {
  giant: () => C.giant(84, 420, 3), notch: () => C.giant(66, 330, 5, 48), stump: () => C.stump(30, 22, 2), stack: () => C.stack(8, 9, 13, 120, 4), mill: () => C.mill(), slide: () => C.slide(), cart: () => C.cart(150),
  ...Object.fromEntries(Object.keys(K.MEN).map((n, i) => [n, () => K.man(-50, n, i)])), ...Object.fromEntries(Object.keys(K.VINES).map((n) => ['vine_' + n, () => vine(-40, n)])),
  dog: () => dog(-70, 0.95, 1, { air: 7 }), hornet: () => K.hornet(-50, 'wind', 5), felled: () => felled(-35), shoots: () => shoots(5, 30, 2),
  fstand: () => foreman(62, STANDS), fswing: () => foreman(78, SWUNG),
};
if (what === 'parts') {
  mkdirSync(a4, { recursive: true });
  for (const n of a3.split(',')) { const t0 = Date.now(), t = FIGS[n](), p = t.d.px; for (let i = 0; i < p.w * p.h; i++) if (!p.d[i * 4 + 3]) p.d.set([112, 92, 96, 255], i * 4); writeFileSync(`${a4}/${n}.png`, png(p.w, p.h, p.d)); console.log(n, p.w, p.h, Date.now() - t0, 'ms'); }
}

/** (the parts cut out of the running game, or out of its own sheets: the hero as it draws him, and its screen) */
function part(name: string): { w: number; h: number; d: Uint8Array } {
  const b = readFileSync(fileURLToPath(new URL(`../docs/audit/2026-12-23/jungle/parts/${name}.png`, import.meta.url)));
  let w = 0, h = 0;
  const all: Buffer[] = [];
  for (let o = 8; o < b.length;) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), v = b.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = v.readUInt32BE(0); h = v.readUInt32BE(4); if (v[8] !== 8 || v[9] !== 6) throw new Error(name); } else if (t === 'IDAT') all.push(v); o += 12 + n; }
  const r = inflateSync(Buffer.concat(all)), d = new Uint8Array(w * h * 4), W = w * 4;
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const A = x > 3 ? d[y * W + x - 4] : 0, B = y ? d[(y - 1) * W + x] : 0, D = x > 3 && y ? d[(y - 1) * W + x - 4] : 0, f = r[y * (W + 1)], q = A + B - D, pa = Math.abs(q - A), pb = Math.abs(q - B), pc = Math.abs(q - D);
    d[y * W + x] = r[y * (W + 1) + 1 + x] + [0, A, B, (A + B) >> 1, pa <= pb && pa <= pc ? A : pb <= pc ? B : D][f];
  }
  return { w, h, d };
}
const HERO = { x: 633, y: 322 } as const, FEET = 31;
type P2 = readonly [number, number];
interface Set { S: C.Scene; land: C.Land; stand: C.Placed[]; trees: [number, number, number][] }
const put = (t: Thing, x: number, y: number, more: Partial<C.Placed> = {}): C.Placed => ({ d: t.d, ax: t.C.ax, ay: t.C.ay, x, y, cast: true, ...more });
/** A giant with its foot at (x, y), as high as the picture goes. */
const tree = (s: Set, x: number, y: number, r: number, seed: number, fog = 0, cut?: number): void => { s.trees.push([x, y, r]); s.stand.push(put(C.giant(r, Math.max(120, y + 30), seed, cut), x, y, { fog, cast: fog < 0.3 })); };
const cutDown = (s: Set, x: number, y: number, r: number, h: number, seed: number, green = false): void => { s.stand.push(put(C.stump(r, h, seed, green ? 0.5 : 0.22), x, y, { sink: 1.5 })); if (green) s.stand.push(put(shoots(6, 34, seed), x, y - h + 2, { lift: 0 })); };
/** THE GREEN: bushes, ferns and broad leaves from the depth to the edge; the nearer the light, the brighter. */
function green(s: Set, lit: readonly (readonly [number, number, number])[], keep: (x: number, y: number) => boolean): void {
  let i = 0;
  for (let y = -6; y < 640; y += 12) for (let x = -20; x < 760; x += 25) {
    i++;
    const X = x + (hash(i, 1, 71) - 0.5) * 22, Y = y + (hash(i, 2, 71) - 0.5) * 12, o = s.land.out(X, Y);
    if (o > -6 || s.land.bank(X, Y) < 14 || hash(i, 3, 71) < 0.3 || !keep(X, Y)) continue;
    if (s.trees.some(([a, b, r]) => Math.hypot((X - a) / r, (Y - b - r * 0.35) / (r * 0.6)) < 0.85 + hash(i, 6, 71) * 0.35)) continue;
    let l = 0;
    for (const [a, b, r] of lit) l = Math.max(l, 1 - Math.hypot(X - a, (Y - b) * 1.7) / r);
    const tone = 2.5 + 1.0 * C.step(120, 0, -o) - 1.5 * C.step(60, 330, -o) + l * 2.4 + (hash(i, 4, 71) - 0.5) * 0.7;
    C.bush(s.S, X, Y, 15 + hash(i, 5, 71) * 17 * (1 + Y / 900), tone, i);
  }
}
function heroShade(S: C.Scene, pose: string, x: number, y: number): void {
  const p = part(pose);
  for (let v = 0; v < p.h; v++) for (let u = 0; u < p.w; u++) { const o = (v * p.w + u) * 4, h = 95 + FEET - v; if (p.d[o + 3] < 230 || h < 0) continue; for (let i = 0; i < 2; i++) S.shade(x + u - 105 + h * C.CAST[0] + i, y + h * C.CAST[1]); }
}
/** Shade of the giants, then a clear place in it round (x, y), then the shade of all else: and the ground under it. */
function ground(s: Set, clear: readonly (readonly [number, number, number])[], pose: string): void {
  const { S } = s, big = s.stand.filter((p) => p.d.px.h > 400);
  for (const p of big) if (p.cast) C.castOf(S, p);
  for (let y = 0; y < S.h; y++) for (let x = 0; x < S.w; x++) if (clear.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 2) / r + (C.vn(x / 13, y / 7, 72) - 0.5) * 0.6 < 1)) S.dark[y * S.w + x] = 0;
  for (const p of s.stand) if (p.cast && !big.includes(p)) C.castOf(S, p);
  heroShade(S, pose, HERO.x, HERO.y);
  C.paintGround(S, s.land);
}
function hero(S: C.Scene, pose: string): void { const p = part(pose); C.oval(S, HERO.x, HERO.y, 17); C.over(S, p.d, p.w, p.h, HERO.x - 105, HERO.y - FEET - 95, HERO.y); }
function screen(S: C.Scene, land: C.Land, dots: readonly P2[]): void {
  const s = part('screen');
  C.over(S, s.d, s.w, s.h, 0, 0, null);
  // (the little map: this floor's own, the forest dark on its left, the river across it)
  for (let y = 10; y < 98; y++) for (let x = 1128; x < 1256; x++) {
    const X = Math.floor(x / 2) * 2, Y = Math.floor(y / 2) * 2, wx = HERO.x + (X - 1192) * 13, wy = HERO.y + (Y - 54) * 13;
    S.put(x, y, land.bank(wx, wy) < 0 || land.out(wx, wy) < -60 || Math.abs(wx - 700) > 760 + 80 * C.vn(Y / 9, 1, 5) || Math.abs(wy - 330) > 480 ? [30, 24, 50] : [122, 110, 196]);
  }
  for (const [a, b] of dots) { const x = 1192 + Math.round((a - HERO.x) / 26) * 2, y = 54 + Math.round((b - HERO.y) / 26) * 2; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (x > 1128 && x < 1254) S.put(x + i, y + j, [214, 44, 62]); }
  for (let y = 52; y < 56; y++) for (let x = 1190; x < 1194; x++) S.put(x, y, [255, 255, 255]);
}
const layAll = (s: Set): void => { for (const p of s.stand) if (!p.d.px.w) continue; else C.lay(s.S, p); };
/** Great leaves close to the eye, at the picture's edges. */
function near(S: C.Scene, list: readonly (readonly [kind: 'f' | 'l', x: number, y: number, a: number, len: number, tone: number, droop: number])[]): void {
  list.forEach(([k, x, y, a, len, t, dr], i) => (k === 'f' ? C.frond(S, x, y, a, len, t, 9000 + i, dr, 90 + i, 0.36) : C.leaf(S, x, y, a, len, len * 0.24, t, 9000 + i, dr, 90 + i, i % 2 ? 7 : 0)));
}
const men = (s: Set, n: keyof typeof K.MEN, x: number, y: number, yaw: number, seed: number, more: Partial<K.Look> = {}, on: Partial<C.Placed> = {}): void => { s.stand.push(put(K.man(yaw, n, seed, more), x, y, on)); };

// ------------------------------------------------------------------------------------------------ 1: WHERE THE FLOOR BEGINS
function start(): C.Scene {
  const S = new C.Scene(1266, 585);
  const land: C.Land = {
    out: (x, y) => x - (636 - 0.44 * y),
    bank: (x, y) => Math.abs(y - (0.5 * (x - 612) + 5 * Math.sin(x / 70))) - 37 - 5 * C.vn(x / 40, 2, 9),
    ruts: [[[1290, 440], [1010, 400], [760, 372], [560, 420], [330, 560], [200, 640]], [[700, 640], [690, 520], [790, 400], [960, 330], [1290, 400]]],
    dust: [[980, 232, 150], [715, 430, 95], [985, 520, 120], [420, 352, 80], [810, 268, 70]], pools: [[560, 372, 60], [905, 420, 74], [760, 545, 60], [1060, 372, 48]],
  };
  const s: Set = { S, land, stand: [], trees: [] };
  tree(s, 62, 470, 92, 3); tree(s, 292, 318, 62, 5, 0, 52); tree(s, 452, 196, 46, 8);
  tree(s, 170, 232, 50, 11, 0.42); tree(s, 356, 128, 38, 12, 0.5); tree(s, 40, 170, 42, 13, 0.62); tree(s, 262, 92, 32, 14, 0.66); tree(s, 545, 62, 32, 15, 0.36);
  const { stand } = s;
  stand.push(put(C.mill(), 1044, 168), put(C.slide(290, 165), 742, 98), put(C.stack(8, 8, 13, 120, 4), 1150, 446));
  cutDown(s, 742, 470, 34, 18, 2, true); cutDown(s, 545, 505, 30, 20, 3); cutDown(s, 1000, 545, 40, 20, 4); cutDown(s, 700, 232, 24, 16, 6); cutDown(s, 446, 556, 24, 14, 7, true); cutDown(s, 975, 262, 22, 14, 9);
  stand.push(put(C.cart(-112), 392, 482));
  // THE WAR ON THE LINE, a little way off: in knots, gaps between
  stand.push(put(felled(-38), 880, 330));
  men(s, 'hook', 762, 352, 78, 6); men(s, 'high', 838, 396, 150, 1); men(s, 'hurt', 988, 372, -96, 7); men(s, 'chop', 958, 418, -120, 3);
  stand.push(put(vine(66, 'lash'), 604, 218), put(vine(40, 'rear'), 552, 268)); men(s, 'side', 676, 208, -70, 4); men(s, 'high', 744, 246, -82, 8);
  stand.push(put(dog(-78, 0.95, 0, { air: 5 }), 716, 288), put(vine(74, 'grasp'), 868, 498)); men(s, 'side', 938, 486, -78, 2);
  men(s, 'chop', 398, 366, -84, 9);
  const bees: [number, number, number, number][] = [[812, 276, 120, 100], [842, 300, 134, 60], [786, 262, 96, 130], [1002, 340, 112, -120], [1032, 352, 88, -80]];
  bees.forEach(([x, y, h, yaw], i) => stand.push(put(K.hornet(yaw, 'fly', i % 4), x, y, { lift: h })));
  stand.push(put(C.lone([-34, 0, 40], [34, 0, -14], 13, 5, 45), 800, 74));
  ground(s, [[640, 330, 140], [880, 350, 190], [560, 520, 90], [1010, 520, 200], [660, 235, 90]], 'hero_stand');
  for (const p of stand) if (p.d.px.w < 600 && !p.lift && p.d.px.h < 402) C.oval(S, p.x, p.y, 13);
  layAll(s);
  green(s, [[470, 330, 120], [340, 430, 90], [180, 350, 90], [560, 130, 90], [420, 250, 60]], (x, y) => Math.hypot(x - 392, (y - 470) * 1.8) > 66 && Math.hypot(x - 398, (y - 366) * 2) > 40 && Math.hypot(x - 330, (y - 350) * 2) > 44);
  // THE GREEN TAKES THE CART BACK: creepers drawn tight out of the dark to its shafts and its wheel
  const pull: readonly (readonly [P2, P2, number])[] = [[[322, 412], [120, 372], 4.6], [[314, 426], [96, 456], 5.4], [[386, 474], [190, 560], 4.2], [[384, 408], [224, 330], 3.4]];
  pull.forEach(([a, b, r], i) => C.liana(S, C.sag(a, b, 4 + i * 2, 22).map(([x, y], j) => [x + Math.sin(j * 1.9 + i) * 1.6, y + Math.sin(j * 1.3 + i * 2) * 3.2] as P2), r, 3.7 - i * 0.25, 5000, 30 + i, 0.13));
  for (const [i, L] of ([[[322, 412], [352, 424], [384, 452], [396, 484]], [[386, 474], [398, 440], [388, 410], [366, 402]], [[384, 408], [424, 424], [450, 452]]] as P2[][]).entries()) C.liana(S, L, 3, 4, 5010, 50 + i, 0.3);
  // (and hanging between the giants)
  C.liana(S, C.sag([120, 60], [262, 92], 62), 3, 2.4, 620, 41, 0.4); C.liana(S, C.sag([318, 70], [440, 30], 70), 2.6, 3, 520, 42, 0.5); C.liana(S, C.sag([470, 48], [548, -10], 52), 2.2, 3.4, 330, 43, 0.5); C.liana(S, C.sag([345, 150], [430, 120], 44), 2.2, 3.2, 500, 44, 0.5);
  C.splash(S, 806, 84, 52, 66, 5); C.splash(S, 836, 96, 26, 26, 6);
  for (const [x, y, w, h] of [[930, 163, 36, 9], [905, 158, 16, 8]] as const) C.splash(S, x, y, w, h, 7);
  C.fire(S, 1066, 304, 40, 26, 3); C.smoke(S, 1072, 292, 330, 84, 4, 9000, 0.85, 0.1); C.smoke(S, 636, 128, 150, 26, 8, 300, 0.45, 0.3);
  C.fling(S, 346, 296, -0.5, 1.6, 66, 60, 700, 5, 0.1); C.fling(S, 900, 268, -1.2, 3, 90, 60, 760, 6, 0.35); C.fling(S, 620, 180, -0.8, 3, 60, 40, 460, 7, 0.5);
  hero(S, 'hero_stand');
  C.shafts(S, [[470, 372, 62, 470, 0.95], [262, 470, 50, 520, 0.8], [560, 236, 40, 330, 0.8]]);
  near(S, [['f', -20, 600, -0.95, 250, 1.6, 1.0], ['f', 40, 612, -1.25, 190, 1.1, 0.8], ['l', 96, 604, -0.75, 130, 2.0, 0.8], ['l', -6, 520, -0.35, 120, 1.5, 0.9], ['f', 250, -12, 0.75, 150, 1.5, 0.5], ['f', 330, -14, 2.1, 120, 1.2, 0.5], ['l', 420, -10, 1.2, 74, 1.9, 0.3], ['l', 470, -12, 1.75, 62, 1.5, 0.3], ['f', 590, -16, 2.3, 100, 1.9, 0.4]]);
  C.vignette(S);
  screen(S, land, [[880, 330], [762, 352], [838, 396], [988, 372], [590, 224], [664, 214], [744, 246], [868, 498], [938, 486]]);
  return S;
}

// ------------------------------------------------------------------------------------------------ 2: THE FOREMAN
function boss(swing: boolean, glass = true, anew?: Thing): C.Scene {
  const S = new C.Scene(1266, 585);
  const land: C.Land = {
    out: (x, y) => x - (352 - 0.36 * y),
    bank: (x, y) => Math.abs(y - (188 + 0.5 * (x - 545) + 5 * Math.sin(x / 70))) - 36 - 5 * C.vn(x / 40, 2, 9),
    ruts: [[[120, 640], [330, 470], [520, 392], [760, 410], [980, 520], [1080, 640]], [[-40, 420], [240, 392], [520, 392]]],
    dust: [[430, 372, 130], [690, 470, 120], [330, 500, 90], [900, 560, 90], [840, 160, 200]], pools: [[560, 462, 70], [735, 372, 46], [250, 440, 50]],
  };
  const s: Set = { S, land, stand: [], trees: [] }, { stand } = s;
  tree(s, 40, 420, 84, 23); tree(s, 214, 250, 58, 25); tree(s, 110, 190, 46, 26, 0.45); tree(s, 330, 130, 36, 28, 0.3); tree(s, 236, 90, 32, 29, 0.6);
  stand.push(put(C.mill(swing ? 14 : 7, swing ? 0.1 : 0.7), 660, 202), put(C.stack(7, 7, 13, 120, 14), 1010, 212), put(C.stack(5, 6, 13, 110, 15), 1210, 300));
  cutDown(s, 830, 500, 40, 20, 4); cutDown(s, 385, 520, 36, 20, 2, true); cutDown(s, 180, 540, 44, 22, 8, true); cutDown(s, 960, 566, 28, 16, 6);
  const f = anew ?? foreman(swing ? 78 : 58, swing ? SWUNG : STANDS), fx = swing ? 424 : 420, fy = swing ? 326 : 378;
  const F = put(f, fx, fy);
  stand.push(F);
  const pose = swing ? 'hero_duck' : 'hero_ready';
  ground(s, [[633, 330, 190], [430, 380, 200], [830, 500, 150]], pose);
  C.oval(S, fx - 10, fy, 40);
  layAll(s);
  green(s, [[250, 330, 110], [140, 420, 90], [300, 220, 70]], (x, y) => !(x > 200 && y > 250 && y < 420));
  C.liana(S, C.sag([70, 60], [200, 40], 60), 3, 2.6, 500, 41, 0.4); C.liana(S, C.sag([262, 40], [340, 10], 60), 2.4, 3, 330, 42, 0.5);
  for (const [x, y, w, h] of [[545, 196, 40, 10], [580, 212, 26, 8]] as const) C.splash(S, x, y, w, h, 7);
  C.smoke(S, 905, 150, 200, 60, 4, 260, 0.8, 0.25);
  C.fling(S, 672, 176, 0.9, 1.4, 60, 70, 420, 5, 0);
  if (swing) sweep(S, fx, fy);
  hero(S, pose);
  // (blade and hands lie nearer the eye than he does where they pass over him)
  C.shafts(S, [[176, 474, 58, 500, 0.85], [330, 238, 44, 300, 0.7]]);
  near(S, [['f', -20, 600, -0.95, 230, 1.6, 1.0], ['l', 60, 604, -0.8, 130, 1.9, 0.8], ['l', -6, 520, -0.35, 110, 1.5, 0.9], ['f', 250, -12, 0.75, 120, 1.5, 0.5], ['l', 330, -10, 1.6, 66, 1.7, 0.3], ['f', 1290, 610, -2.3, 170, 1.7, 0.9]]);
  C.vignette(S);
  if (glass) screen(S, land, [[fx, fy]]);
  return S;
}
/** WHAT THE SAW TEARS OUT OF THE AIR behind it: a torn sheet of sawdust, bark and leaves along the way it came, thick at the blade, gone two men's lengths back. */
function sweep(S: C.Scene, fx: number, fy: number): void {
  const DUST = ['#5c3a44', '#96582e', '#cc8636', '#ecb058'].map(C.hex);
  for (let y = 40; y < 420; y++) for (let x = 200; x < 1000; x++) {
    const h = 104, gx = x - fx, gy = (y + h - fy) * 2, r = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
    const back = -(a - 0.01) / 1.75;
    if (r < 130 || r > 372 || back < 0 || back > 1) continue;
    // (drawn out along the round it goes: long torn strips, dark air between, each ending where it likes)
    const u = (r - 130) / 270, wob = C.vn(a * 2.2, r / 60, 84) * 46, n = C.vn(a * 3.1 + 9, (r + wob) / 26, 81) * 0.5 + C.vn(a * 7, (r + wob) / 8, 82) * 0.3 + C.vn(x / 3, y / 3, 83) * 0.2;
    const e = n - (0.5 + back * 0.24 + (u < 0.3 ? (0.3 - u) * 0.9 : 0));
    if (e < 0) continue;
    S.at(x, y, 1.5 * (y + h) + h * 0.5 - 60, DUST[Math.max(0, Math.min(3, Math.round(2.0 - back * 2.2 + e * 7 + C.dither(x, y) * 0.6)))]);
  }
  C.fling(S, 660, 190, -2.0, 1.9, 150, 70, 700, 9, 0.35, 1.3); C.fling(S, 800, 190, -1.4, 1.9, 120, 50, 700, 10, 0.45, 1.3);
  // (the shavings: torn, no two of a size, most of them small, thrown on ahead the way the blade went, thinning out as they go)
  for (let i = 0; i < 64; i++) {
    const h = (n: number): number => hash(i, n, 85), a = -0.62 + 0.9 * h(1), r = 215 + 175 * h(2), ahead = 26 + 100 * h(3) ** 1.8;
    const X = fx + Math.cos(a) * r - ahead * 0.35 * h(4), Y = fy - 104 + (Math.sin(a) * r) / 2 + (a > -0.1 ? ahead * 0.8 : 0);
    if (Math.hypot(X - 633, Y - 300) < 52) continue;
    C.shaving(S, X, Y, 3 + 19 * h(5) ** 3.2, 1.2 + (h(6) - 0.5) * 2.4, (h(7) - 0.4) * 5.5, 760, i);
  }
}

// ------------------------------------------------------------------------------------------------ 3: THE WAR
function war(): C.Scene {
  const S = new C.Scene(1266, 585);
  const land: C.Land = {
    out: (x, y) => x - (520 - 0.62 * y), bank: () => 999,
    ruts: [[[1290, 330], [1040, 380], [820, 470], [640, 640]], [[1290, 470], [1000, 470], [700, 380], [420, 430], [300, 640]]],
    dust: [[850, 440, 150], [560, 420, 110], [1120, 330, 130], [980, 540, 110], [300, 340, 120]], pools: [[1010, 420, 60], [470, 500, 62], [730, 520, 46]],
  };
  const s: Set = { S, land, stand: [], trees: [] }, { stand } = s;
  tree(s, 34, 560, 74, 33); tree(s, 96, 176, 52, 35, 0.35); tree(s, 262, 112, 40, 36, 0.45); tree(s, 420, 66, 34, 37, 0.55); tree(s, 560, 40, 28, 38, 0.6); tree(s, 2, 262, 48, 39, 0.2);
  // THE TREE COMING DOWN ACROSS THEM ALL
  const F = C.falling(770, 74, 236, 26, 62, 7), tx = 190, ty = 300, T = put(F.t, tx, ty, { cast: false });
  s.trees.push([150, 332, 60]);
  stand.push(put(C.stump(62, 44, 12, 0.35), 142, 336, { sink: 1.5 }));
  S.deep = new Uint8Array(S.w * S.h);
  C.fallShade(S, F, tx, ty);
  // (one torn hole in it, where the man stands who has not looked up)
  for (let y = 370; y < 470; y++) for (let x = 690; x < 860; x++) if (Math.hypot((x - 790) / 62, (y - 420) / 26) + (C.vn(x / 11, y / 6, 78) - 0.5) * 0.6 < 1) S.dark[y * S.w + x] = 0;
  S.deep.set(S.dark);
  cutDown(s, 1196, 392, 30, 18, 4); cutDown(s, 300, 548, 34, 18, 2, true); cutDown(s, 905, 556, 34, 18, 3);
  stand.push(put(C.stack(6, 7, 13, 120, 4), 1196, 560));
  // WHO STILL FIGHTS: the felled one over a hook man, both of them looking up now
  stand.push(put(felled(-24, 0.5, 0.8), 424, 398)); men(s, 'hookhigh', 302, 452, 74, 6, { look: 20, head: [-26, 0, 0] });
  // THE ONE WHO DOES NOT LOOK UP: his axe comes down; what he strikes at has forgotten him
  men(s, 'chop', 752, 424, 72, 6); stand.push(put(vine(-60, 'rear', { turn: -20, up: 34, seed: 11 }), 832, 428));
  men(s, 'hurt', 1000, 372, -70, 7, { look: -150 }); stand.push(put(vine(80, 'grasp', { seed: 14 }), 940, 366));
  // WHO RUNS, both sides, every way out of the shade
  men(s, 'cower', 712, 352, -20, 2, { head: [-34, 0, 0], look: -60 });
  men(s, 'flee', 660, 486, 28, 4, { look: -30, head: [-40, 0, 0] }); men(s, 'flee', 1064, 452, 74, 2, { head: [-34, 0, 0] }); men(s, 'run', 966, 500, 44, 6, { look: -20, head: [-36, 0, 0] });
  men(s, 'flee', 500, 306, -128, 8); men(s, 'flee', 868, 314, 128, 9);
  stand.push(put(vine(-60, 'flee'), 470, 506), put(vine(132, 'flee', { seed: 12 }), 560, 302), put(vine(60, 'flee', { seed: 17 }), 1128, 372));
  stand.push(put(dog(82, 1, 0, { air: 8, look: -20 }), 846, 512), put(dog(-58, 0.95, 1, { air: 6 }), 566, 520));
  const bees: [number, number, number, number, 'fly' | 'sting'][] = [[548, 372, 84, -100, 'fly'], [1040, 330, 60, 96, 'fly'], [916, 430, 92, 70, 'fly'], [330, 530, 40, -70, 'fly'], [716, 300, 62, 60, 'fly'], [1160, 470, 96, 80, 'fly']];
  bees.forEach(([x, y, h, yaw, c], i) => stand.push(put(K.hornet(yaw, c, i % 4), x, y, { lift: h })));
  const small = stand.filter((p) => !(p.d.px.h > 402));
  for (const p of small) C.castOf(S, p);
  for (const p of stand.filter((q) => q.d.px.h > 402 && q.cast)) C.castOf(S, p);
  heroShade(S, 'hero_ready', HERO.x, HERO.y);
  C.paintGround(S, land);
  for (const p of small) if (p.d.px.w < 600 && !p.lift) C.oval(S, p.x, p.y, 13);
  layAll(s);
  green(s, [[300, 260, 130], [190, 440, 110], [420, 200, 80]], (x, y) => Math.hypot(x - 400, (y - 410) * 1.7) > 165 && Math.hypot(x - 190, (y - 330) * 1.7) > 90 && Math.hypot(x - 452, (y - 512) * 2) > 60);
  S.deep = null;
  // (it lies over all that stands behind it; the leaves of the forest are torn back round it)
  C.lay(S, T); C.crown(S, F, tx, ty, 5);
  // THE CREEPERS THAT HELD IT, snapped, flying up behind it
  const on = (t: number, u = 1): P2 => { const p = F.at(t); return [tx + p[0], ty - p[1] * 0.5 - p[2] - F.r(t) * 0.8 * u]; };
  for (const [t, dx, dy, r] of [[0.16, -70, -70, 4.4], [0.3, -120, -64, 5], [0.46, -110, -90, 4], [0.58, -140, -60, 3.6]] as const) { const [x, y] = on(t); C.liana(S, Array.from({ length: 12 }, (_, i) => { const q = i / 11; return [x + dx * q + Math.sin(q * 7 + t * 9) * 14 * q, y + dy * q ** 0.7 + Math.cos(q * 6) * 9 * q] as P2; }), r, 3.6, 1400, Math.round(t * 90), 0.4); }
  for (const [t, dx, dy] of [[0.22, -8, 46], [0.42, 10, 34], [0.63, 6, 52]] as const) { const [x, y] = on(t, -1); C.liana(S, [[x, y], [x + dx * 0.4, y + dy * 0.5], [x + dx, y + dy]], 2.6, 2.6, 1400, 60 + Math.round(t * 9), 0.5); }
  // (raw chips burst out at its foot; leaves, bark and twigs come down before it)
  C.fling(S, 176, 262, -0.7, 2.6, 130, 190, 900, 5, 0.12, 1.7); C.fling(S, 200, 290, 0.5, 1.6, 90, 60, 900, 8, 0.3, 1.4);
  for (let i = 0; i < 130; i++) { const h = (n: number): number => hash(i, n, 95), t = 0.1 + h(1) * 0.95, [x, y] = on(Math.min(1, t), -1), Y = y + 4 + 190 * h(2) ** 1.5, X = x + (h(3) - 0.5) * 60 + (t > 1 ? 60 : 0); if (Math.hypot(X - 633, Y - 290) < 46 || stand.some((p) => p.d.px.w < 500 && Math.hypot(X - p.x, Y - p.y + 34 + (p.lift ?? 0)) < 30)) continue; C.leaf(S, X, Y, h(4) * 6.28, 6 + h(5) * 9, 1.8 + h(5) * 2, 3.4 + h(6) * 3.4, 1500, 0.5, 700 + i); }
  hero(S, 'hero_ready');
  C.shafts(S, [[300, 430, 54, 420, 0.75], [470, 236, 36, 230, 0.7]]);
  near(S, [['f', -20, 600, -0.95, 230, 1.6, 1.0], ['f', 60, 612, -1.25, 170, 1.1, 0.8], ['l', 110, 604, -0.75, 120, 2.0, 0.8], ['l', -6, 500, -0.35, 110, 1.5, 0.9], ['f', 250, -12, 0.75, 120, 1.5, 0.5]]);
  C.vignette(S);
  screen(S, land, [[392, 426], [548, 452], [762, 436], [846, 442], [1000, 372], [702, 356], [660, 486], [1064, 452], [868, 314], [1128, 372], [500, 306]]);
  return S;
}

// ------------------------------------------------------------------------------------------------ 4: THE SIX KINDS
interface Kind { name: string; at: (yaw: number) => Thing; x: number; y: number; yaw: number; lift?: number }
const KINDS: readonly Kind[] = [
  { name: 'logger', at: (y) => K.man(y, 'high', 1), x: 742, y: 254, yaw: -66 },
  { name: 'hook man', at: (y) => K.man(y, 'hook', 6), x: 912, y: 392, yaw: -64 },
  { name: 'dog', at: (y) => dog(y, 1, 0, { air: 13, pitch: -12 }), x: 768, y: 468, yaw: -76 },
  { name: 'vine spirit', at: (y) => vine(y, 'lash'), x: 500, y: 250, yaw: 58 },
  { name: 'hornet', at: (y) => K.hornet(y, 'wind', 3), x: 566, y: 486, yaw: 122, lift: 44 },
  { name: 'felled one', at: (y) => felled(y, 0.5, 0.45), x: 356, y: 400, yaw: -14 },
];
function six(): C.Scene {
  const S = new C.Scene(1266, 585);
  const land: C.Land = { out: (x, y) => x - (400 - 0.55 * y), bank: () => 999, ruts: [[[1290, 300], [980, 330], [700, 400], [560, 640]]], dust: [[860, 330, 170], [1040, 470, 120], [560, 440, 100]], pools: [[1120, 420, 60], [650, 480, 50]] };
  const s: Set = { S, land, stand: [], trees: [] }, { stand } = s;
  tree(s, 30, 330, 70, 43); tree(s, 214, 104, 44, 45, 0.3); tree(s, 330, 52, 34, 46, 0.5); tree(s, 96, 120, 40, 47, 0.55);
  stand.push(put(C.stack(6, 7, 13, 120, 4), 1160, 250)); cutDown(s, 960, 214, 32, 18, 4); cutDown(s, 1130, 540, 38, 20, 3); cutDown(s, 214, 556, 32, 18, 2, true);
  for (const q of KINDS) stand.push(put(q.at(q.yaw), q.x, q.y, { lift: q.lift }));
  ground(s, [[633, 330, 210], [350, 430, 230], [470, 230, 110], [900, 330, 260], [180, 330, 110]], 'hero_ready');
  for (const p of stand) if (p.d.px.w < 600 && !p.lift && p.d.px.h < 402) C.oval(S, p.x, p.y, 13);
  layAll(s);
  green(s, [[250, 230, 120], [120, 470, 110]], (x, y) => KINDS.every((q) => Math.hypot(x - q.x, (y - q.y) * 1.6) > (q.name === 'felled one' ? 210 : 80)));
  hero(S, 'hero_ready');
  C.shafts(S, [[250, 300, 46, 330, 0.7]]);
  near(S, [['f', -20, 600, -0.95, 200, 1.6, 1.0], ['l', 60, 604, -0.8, 110, 1.9, 0.8]]);
  C.vignette(S);
  screen(S, land, KINDS.map((q) => [q.x, q.y] as P2));
  return S;
}
/** Where a figure's picture is filled. */
function box(t: Thing): [number, number, number, number] { const { w, h, d } = t.d.px; let a = w, b = h, c = 0, e = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); e = Math.max(e, y); } return [a, b, c - a + 1, e - b + 1]; }
/** Laid on a sheet with its feet's line at `y`, its left edge at `x`; `z` times; `flat`: all one colour. How wide it was. */
function onSheet(S: C.Scene, t: Thing, x: number, y: number, z: number, flat?: C.RGB): number {
  const [a, b, w, h] = box(t), { w: W, d } = t.d.px;
  for (let j = 0; j < h * z; j++) for (let i = 0; i < w * z; i++) { const o = ((b + Math.floor(j / z)) * W + a + Math.floor(i / z)) * 4; if (d[o + 3]) S.put(x + i, y - (t.C.ay - b) * z + j, flat ?? [d[o], d[o + 1], d[o + 2]]); }
  return w * z;
}
const sheet = (w: number, h: number, c: C.RGB): C.Scene => { const S = new C.Scene(w, h); for (let i = 0; i < w * h; i++) S.rgb.set([...c, 255], i * 4); return S; };
/** The screen as the phone has it, and under it each of them larger, its back small behind it. */
function sixSheet(): C.Scene {
  const top = six(), rows = [{ n: ['logger', 'hook man', 'dog', 'hornet'], z: 2, b: 1, h: 236 }, { n: ['vine spirit', 'felled one'], z: 2, b: 1, h: 400 }], S = sheet(1266, 585 + 636, [58, 66, 78]);
  S.rgb.set(top.rgb);
  let y = 585;
  for (const r of rows) {
    const F = r.n.map((n) => { const k = KINDS.find((q) => q.name === n) as Kind; return [k.at(k.yaw), k.at(k.yaw + 180)] as const; }), h = part('hero_ready');
    const wide = F.reduce((n, [f, b]) => n + box(f)[2] * r.z + box(b)[2] * r.b + 10, 70 * r.z), gap = (1266 - wide) / (r.n.length + 2);
    // (standing on one line: the lowest of them decides)
    const line = y + r.h - 16 - Math.max(...F.map(([f]) => { const b = box(f); return (b[1] + b[3] - f.C.ay) * r.z; }));
    let x = gap;
    for (let j = 0; j < h.h * r.z; j++) for (let i = 0; i < h.w * r.z; i++) { const o = (Math.floor(j / r.z) * h.w + Math.floor(i / r.z)) * 4; if (h.d[o + 3] > 230) S.put(x + 35 * r.z + i - 105 * r.z, line - (FEET + 95) * r.z + j, [h.d[o], h.d[o + 1], h.d[o + 2]]); }
    x += 70 * r.z + gap;
    for (const [f, b] of F) { x += onSheet(S, f, Math.round(x), line, r.z) + 10; x += onSheet(S, b, Math.round(x), line, r.b) + gap; }
    y += r.h;
  }
  return S;
}
/** THE OUTLINE: all of them and the Foreman in one flat colour, eight sides, one times, the hero beside each. */
function outline(): C.Scene {
  const S = sheet(2660, 1130, [150, 138, 128]), INK: C.RGB = [38, 30, 60], h = part('hero_stand');
  const row = (at: (yaw: number) => Thing, x: number, y: number, w: number, up = 0): void => {
    C.over(S, h.d, h.w, h.h, x + 50 - 105, y - FEET - 95, null);
    for (let i = 0; i < 8; i++) { const t = at(i * 45); onSheet(S, t, Math.round(x + 110 + i * w + (w - box(t)[2]) / 2), y - up, 1, INK); }
  };
  const k = (n: string): Kind => KINDS.find((q) => q.name === n) as Kind;
  row((a) => K.man(a, 'side', 3), 0, 130, 146); row(k('hook man').at, 1330, 130, 146); row(k('dog').at, 0, 270, 146); row(k('hornet').at, 1330, 270, 146, 40);
  row(k('vine spirit').at, 0, 420, 146); row(k('felled one').at, 0, 680, 316); row((a) => foreman(a, STANDS), 0, 990, 316);
  return S;
}
// ------------------------------------------------------------------------------------------------ 5: THE FOREMAN ANEW
const anew = (n: string, yaw: number): Thing => K.shown(foremanAnew(FORE[n]), yaw, FOREC);
/** His outline in one flat colour, eight sides, one times, the hero and the hook man beside: the old painting, the new one, and two of his moves. */
function anewOutline(): C.Scene {
  const S = sheet(3800, 1660, [150, 138, 128]), INK: C.RGB = [38, 30, 60], h = part('hero_stand');
  ([[(a) => foreman(a, STANDS), 290], [(a) => anew('stands', a), 610], [(a) => anew('swing_lands', a), 1020], [(a) => anew('whip_loose', a), 1500]] as [(a: number) => Thing, number][]).forEach(([at, y]) => {
    C.over(S, h.d, h.w, h.h, 50 - 105, y - FEET - 95, null);
    onSheet(S, K.man(45, 'hook', 6), 110, y, 1, INK);
    for (let i = 0; i < 8; i++) { const t = at(i * 45); onSheet(S, t, Math.round(270 + i * 440 + (440 - box(t)[2]) / 2), y, 1, INK); }
  });
  return S;
}
/** The phone's screen, and under it him larger from four sides, and his face. */
function anewLook(): C.Scene {
  const top = boss(false, true, anew('stands', 58)), S = sheet(1266, 585 + 1260, [58, 66, 78]);
  S.rgb.set(top.rgb);
  onSheet(S, anew('stands', 52), 20, 585 + 520, 2); onSheet(S, anew('stands', 4), 720, 585 + 520, 2);
  onSheet(S, anew('stands', -128), 20, 585 + 1120, 2);
  // (the face, five times)
  const f = K.shown(foremanAnew(FORE.stands), 12, FOREC), Z = 5;
  const X = Math.round(FOREC.ax + FACE[0]), Y = Math.round(FOREC.ay + FACE[1]);
  for (let j = 0; j < 100 * Z; j++) for (let i = 0; i < 106 * Z; i++) { const o = ((Y + Math.floor(j / Z)) * FOREC.w + X + Math.floor(i / Z)) * 4, d = f.d.px.d; S.put(716 + i, 585 + 690 + j, d[o + 3] ? [d[o], d[o + 1], d[o + 2]] : [40, 46, 60]); }
  return S;
}
const FACE = [-48, -188] as const;
/** HIS MOVES, each a pose, on the camp's own ground at the phone's own size, the hero where the blow is meant for him. */
function anewPoses(): C.Scene {
  const W = 1720, S = new C.Scene(W, 1590);
  const land: C.Land = { out: () => 400, bank: () => 999, ruts: [], dust: [[260, 330, 150], [760, 330, 150], [330, 760, 200], [900, 760, 200], [1300, 760, 160], [400, 1120, 180], [1000, 1120, 200], [300, 1470, 220], [1250, 1470, 220]], pools: [[1160, 400, 50], [80, 880, 60], [1490, 1160, 60], [780, 1500, 70]] };
  const s: Set = { S, land, stand: [], trees: [] };
  const L: [string, number, number, number][] = [['cut_pull', 84, 130, 330], ['cut_push', 84, 610, 330], ['cut_goes', 84, 1340, 330],
    ['swing_wound', 50, 400, 740], ['swing_mid', 50, 720, 720], ['swing_lands', 62, 980, 740], ['swing_on', 45, 1420, 760],
    ['whip_drawn', 40, 130, 1140], ['whip_loose', 45, 410, 1140], ['whip_round', 62, 750, 1120], ['walks', 60, 1500, 1140], ['drags', 80, 520, 1470], ['dragged', 80, 1200, 1470]];
  for (const [n, a, x, y] of L) s.stand.push(put(anew(n, a), x, y));
  const heroes: [string, number, number][] = [['hero_duck', 1650, 376], ['hero_duck', 1240, 806], ['hero_duck', 1020, 1196], ['hero_ready', 850, 1486]];
  for (const p of s.stand) C.castOf(S, p);
  for (const [n, x, y] of heroes) heroShade(S, n, x, y);
  C.paintGround(S, land);
  for (const p of s.stand) C.oval(S, p.x, p.y, 40);
  layAll(s);
  for (const [n, x, y] of heroes) { const p = part(n); C.oval(S, x, y, 17); C.over(S, p.d, p.w, p.h, x - 105, y - FEET - 95, y); }
  return S;
}
const save = (S: C.Scene, f: string): void => { mkdirSync(a3, { recursive: true }); writeFileSync(`${a3}/${f}.png`, png(S.w, S.h, S.rgb)); };
/** Every pose of the stills, by the sum of tools/camp_through.ts. */
function through(): void {
  let bad = 0, worst = 0;
  for (const n of Object.keys(K.MEN)) for (const seed of [0, 1, 2]) { const q = pierced(K.logger(0, { ...K.MEN[n], seed })); if (q.bad) { bad += q.bad; console.log('through', n, seed, q.where); } worst = Math.max(worst, q.sole); if (q.sole > 1.5) console.log('floor', n, seed, q.sole.toFixed(1)); }
  console.log(`THROUGH DONE: ${Object.keys(K.MEN).length * 3} men, places inside ${bad}, the lower sole at most ${worst.toFixed(1)} off the floor`);
}
/** The friend's cyan in the finished pictures: only on him and on the glass. */
function cyan(dir: string): void {
  for (const f of ['start', 'foreman_stand', 'foreman_swing', 'foreman', 'war', 'six']) {
    const p = part(`../${f}`), r = { him: 0, else: 0 }; void dir;
    for (let i = 0; i < p.w * p.h; i++) { const x = i % p.w, y = Math.floor(i / p.w), [a, b, c] = p.d.subarray(i * 4, i * 4 + 3); if (!(b > 170 && c > 170 && a < 130 && Math.abs(b - c) < 60)) continue; const own = f === 'foreman' || (f === 'six' && y >= 585) ? true : Math.hypot(x - 625, y - 300) < 70 || y > 515 || (y < 110 && x < 220); if (own) r.him++; else { r.else++; if (r.else < 4) console.log(f, x, y, a, b, c); } }
    console.log(f, 'cyan', r.him, 'elsewhere', r.else);
  }
}
const t0 = Date.now();
if (what === 'check') { through(); cyan(a3); }
if (what === 'start') save(start(), 'start');
if (what === 'stand') save(boss(false), 'foreman_stand');
if (what === 'swing') save(boss(true), 'foreman_swing');
if (what === 'war') save(war(), 'war');
if (what === 'six') save(sixSheet(), 'six');
if (what === 'outline') save(outline(), 'outline');
if (what === 'anew_look') save(anewLook(), 'foreman_look');
if (what === 'anew_poses') save(anewPoses(), 'foreman_poses');
if (what === 'anew_outline') save(anewOutline(), 'foreman_outline');
// (the two beside each other, each cut out of its own screen at the phone's own size, without the buttons, which stand in the two whole ones)
if (what === 'foreman') {
  const S = new C.Scene(1266, 585);
  for (let i = 0; i < 1266 * 585; i++) S.rgb.set([12, 10, 28, 255], i * 4);
  [boss(false, false), boss(true, false)].forEach((B, k) => { for (let y = 0; y < 585; y++) S.rgb.set(B.rgb.subarray((y * 1266 + [130, 300][k]) * 4, (y * 1266 + [130, 300][k] + 631) * 4), (y * 1266 + k * 635) * 4); });
  save(S, 'foreman');
}
console.log(what, Date.now() - t0, 'ms');
