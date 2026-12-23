// THE LOGGING CAMP'S FIRST PICTURES (docs/audit/2026-12-23/jungle/): node --import tsx tools/jungle_look.ts parts <name>|<out dir>, or start|stand|swing|foreman <out dir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import * as C from '../src/art/jungle_camp';
import type { Thing } from '../src/art/jungle_camp';
import * as K from '../src/art/jungle_folk';
import { hash } from '../src/art/jungle_kit';
import { STANDS, SWUNG, foreman } from '../src/art/jungle_foreman';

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
const FIGS: Record<string, () => Thing> = {
  giant: () => C.giant(84, 420, 3), notch: () => C.giant(66, 330, 5, 48), stump: () => C.stump(30, 22, 2), stack: () => C.stack(8, 9, 13, 120, 4), mill: () => C.mill(), slide: () => C.slide(), cart: () => C.cart(150),
  high: () => K.woodsman(70, { ...K.MEN.high, seed: 1 }), chop: () => K.woodsman(70, { ...K.MEN.chop, seed: 3 }), run: () => K.woodsman(-60, { ...K.MEN.run, seed: 2 }), side: () => K.woodsman(30, { ...K.MEN.side, seed: 4 }), hook: () => K.woodsman(-60, { ...K.MEN.hook, seed: 6 }), hookhigh: () => K.woodsman(60, { ...K.MEN.hookhigh, seed: 5 }), hurt: () => K.woodsman(-40, { ...K.MEN.hurt, seed: 7 }),
  dog: () => K.dog(-70, 1, 1), dog2: () => K.dog(60, 0.1, 2), hornet: () => K.hornet(-50, 0.8), vine: () => K.vine(60, 1, 2), vine2: () => K.vine(-50, 0.3, 5), felled: () => K.felled(-35), shoots: () => K.shoots(5, 30, 2),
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
const cutDown = (s: Set, x: number, y: number, r: number, h: number, seed: number, green = false): void => { s.stand.push(put(C.stump(r, h, seed, green ? 0.5 : 0.22), x, y, { sink: 1.5 })); if (green) s.stand.push(put(K.shoots(6, 34, seed), x, y - h + 2, { lift: 0 })); };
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
const men = (s: Set, n: keyof typeof K.MEN, x: number, y: number, yaw: number, seed: number): void => { s.stand.push(put(K.woodsman(yaw, { ...K.MEN[n], seed }), x, y)); };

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
  stand.push(put(K.felled(-38, 3), 880, 330));
  men(s, 'hook', 762, 352, 78, 6); men(s, 'high', 838, 396, 150, 1); men(s, 'hurt', 988, 372, -96, 7); men(s, 'chop', 958, 418, -120, 3);
  stand.push(put(K.vine(66, 1, 2), 604, 218), put(K.vine(40, 0.5, 5), 552, 268)); men(s, 'side', 676, 208, -70, 4); men(s, 'high', 744, 246, -82, 8);
  stand.push(put(K.dog(-78, 1, 1), 716, 288), put(K.vine(74, 1, 9), 868, 498)); men(s, 'side', 938, 486, -78, 2);
  men(s, 'chop', 398, 366, -84, 9);
  const bees: [number, number, number, number][] = [[812, 276, 120, 100], [842, 300, 134, 60], [786, 262, 96, 130], [1002, 340, 112, -120], [1032, 352, 88, -80]];
  bees.forEach(([x, y, h, yaw], i) => stand.push(put(K.hornet(yaw, i % 2 ? 0.9 : 0.2, 1.1), x, y, { lift: h })));
  stand.push(put(C.lone([-34, 0, 40], [34, 0, -14], 13, 5, 45), 800, 74));
  ground(s, [[640, 330, 140], [880, 350, 190], [560, 520, 90], [1010, 520, 200], [660, 235, 90]], 'hero_stand');
  for (const p of stand) if (p.d.px.w < 480 && !p.lift && p.d.px.h < 300) C.oval(S, p.x, p.y, 13);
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
function boss(swing: boolean, glass = true): C.Scene {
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
  const f = foreman(swing ? 78 : 58, swing ? SWUNG : STANDS), fx = swing ? 424 : 420, fy = swing ? 326 : 378;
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
  const DUST = ['#5c4660', '#94746c', '#ceaa88', '#f6e6cc'].map(C.hex);
  for (let y = 40; y < 420; y++) for (let x = 200; x < 1000; x++) {
    const h = 104, gx = x - fx, gy = (y + h - fy) * 2, r = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
    const back = -(a - 0.01) / 1.75;
    if (r < 130 || r > 372 || back < 0 || back > 1) continue;
    // (drawn out along the round it goes: long torn strips, dark air between, each ending where it likes)
    const u = (r - 130) / 270, n = C.vn(a * 1.5 + 9, r / 7, 81) * 0.62 + C.vn(a * 4, r / 2.8, 82) * 0.28 + C.vn(x / 3, y / 3, 83) * 0.1;
    const e = n - (0.5 + back * 0.27 + (u < 0.3 ? (0.3 - u) * 0.9 : 0));
    if (e < 0) continue;
    S.at(x, y, 1.5 * (y + h) + h * 0.5 - 60, DUST[Math.max(0, Math.min(3, Math.round(2.0 - back * 2.2 + e * 7 + C.dither(x, y) * 0.6)))]);
  }
  C.fling(S, 660, 190, -2.0, 1.9, 150, 70, 700, 9, 0.35, 1.3); C.fling(S, 800, 190, -1.4, 1.9, 120, 50, 700, 10, 0.45, 1.3);
}
const save = (S: C.Scene, f: string): void => { mkdirSync(a3, { recursive: true }); writeFileSync(`${a3}/${f}.png`, png(S.w, S.h, S.rgb)); };
const t0 = Date.now();
if (what === 'start') save(start(), 'start');
if (what === 'stand') save(boss(false), 'foreman_stand');
if (what === 'swing') save(boss(true), 'foreman_swing');
// (the two beside each other, each cut out of its own screen at the phone's own size, without the buttons, which stand in the two whole ones)
if (what === 'foreman') {
  const S = new C.Scene(1266, 585);
  for (let i = 0; i < 1266 * 585; i++) S.rgb.set([12, 10, 28, 255], i * 4);
  [boss(false, false), boss(true, false)].forEach((B, k) => { for (let y = 0; y < 585; y++) S.rgb.set(B.rgb.subarray((y * 1266 + [130, 300][k]) * 4, (y * 1266 + [130, 300][k] + 631) * 4), (y * 1266 + k * 635) * 4); });
  save(S, 'foreman');
}
console.log(what, Date.now() - t0, 'ms');
