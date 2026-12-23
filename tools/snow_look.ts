// THE SNOW'S FIRST PICTURES (docs/audit/2026-12-23/snow/): node --import tsx tools/snow_look.ts figs|start|shout <out dir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { deflateSync, inflateSync } from 'node:zlib';
import { HORSES, HORSE_CANVAS, MAN_CANVAS, MELT, POSES, cart, horse, man } from '../src/art/snow_army';
import type { ManLook, Shot } from '../src/art/snow_army';
import { hash } from '../src/art/snow_kit';
import { SHOUT_CANVAS, burst, shout } from '../src/art/snow_shout';
import type { Bit, Way } from '../src/art/snow_shout';
import type { V3 } from '../src/art/skeleton';
import { DRUMMER_CANVAS, drummer } from '../src/art/snow_drummer';
import { BROW, CAST, SNOW, Scene, arrow, arrowShade, castOf, lay, motes, oval, over, paintFar, paintPlain, plates, steam, thawed, vignette, vn } from '../src/art/snow_battle';
import type { Arrow, Mark, Placed, Pool, RGB } from '../src/art/snow_battle';

export function png(w: number, h: number, d: Uint8ClampedArray | Uint8Array): Buffer {
  const T = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b: Buffer): number => { let c = 0xffffffff; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
/** (the four parts cut out of the running game: the hero as it draws him, and its screen) */
function part(name: string): { w: number; h: number; d: Uint8Array } {
  const b = readFileSync(fileURLToPath(new URL(`../docs/audit/2026-12-23/snow/parts/${name}.png`, import.meta.url)));
  let w = 0, h = 0;
  const all: Buffer[] = [];
  for (let o = 8; o < b.length;) { const n = b.readUInt32BE(o), t = b.toString('latin1', o + 4, o + 8), v = b.subarray(o + 8, o + 8 + n); if (t === 'IHDR') { w = v.readUInt32BE(0); h = v.readUInt32BE(4); if (v[8] !== 8 || v[9] !== 6) throw new Error(name); } else if (t === 'IDAT') all.push(v); o += 12 + n; }
  const r = inflateSync(Buffer.concat(all)), d = new Uint8Array(w * h * 4), W = w * 4;
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const A = x > 3 ? d[y * W + x - 4] : 0, B = y ? d[(y - 1) * W + x] : 0, C = x > 3 && y ? d[(y - 1) * W + x - 4] : 0, f = r[y * (W + 1)];
    const p = A + B - C, pa = Math.abs(p - A), pb = Math.abs(p - B), pc = Math.abs(p - C);
    d[y * W + x] = r[y * (W + 1) + 1 + x] + [0, A, B, (A + B) >> 1, pa <= pb && pa <= pc ? A : pb <= pc ? B : C][f];
  }
  return { w, h, d };
}
/** The hero, his middle at (105, 95) of his cut, his feet 31 under it. */
const FEET = 31;
export function setHero(S: Scene, pose: string, x: number, y: number): void {
  const p = part(pose);
  over(S, p.d, p.w, p.h, x - 105, y - FEET - 95, y);
}
/** His own long shadow, as every man's here. */
export function heroShade(S: Scene, pose: string, x: number, y: number): void {
  const p = part(pose);
  for (let v = 0; v < p.h; v++) for (let u = 0; u < p.w; u++) { const o = (v * p.w + u) * 4; const h = 95 + FEET - v; if (p.d[o + 3] < 230 || h < 0 || (p.d[o] < 120 && p.d[o + 1] > 180)) continue; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.shade(x + u - 105 + h * 1.42 + i, y + h * 0.36 + j); }
}
const [what, out] = [process.argv[2], process.argv[3]];
mkdirSync(out, { recursive: true });
if (what === 'figs') {
  const names = Object.keys(POSES);
  const cw = 210, ch = 150, W = cw * 6, H = ch * Math.ceil(names.length / 6);
  const d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([214, 150, 146, 255], i * 4);
  const t0 = Date.now();
  names.forEach((n, i) => {
    const s = man(100, { ...POSES[n], seed: i + 1, coat: i % 3 === 1 ? 'gold' : 'red', ice: 0.7, look: 60 }).d.px;
    const X = (i % 6) * cw, Y = Math.floor(i / 6) * ch;
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const o = ((y + 200 - 125) * s.w + x + 160 - 85) * 4;
      if (s.d[o + 3]) d.set(s.d.subarray(o, o + 4), ((Y + y) * W + X + x) * 4);
    }
  });
  (['rearing', 'gallop', 'fallen', 'cart'] as const).forEach((n, i) => {
    const s = (n === 'cart' ? cart(60, 3) : horse(n === 'fallen' ? 70 : 100, { ...HORSES[n], seed: i + 2, ice: 0.7, hair: i })).d.px;
    const X = 220 + i * 255, Y = ch * 2 - 60;
    for (let y = 0; y < 209; y++) for (let x = 0; x < 250; x++) {
      const o = ((y + 260 - 160) * s.w + x + 210 - 120) * 4;
      if (s.d[o + 3]) d.set(s.d.subarray(o, o + 4), ((Y + y) * W + X + x) * 4);
    }
  });
  console.log('FIGS', names.length, Date.now() - t0, 'ms');
  writeFileSync(out + '/figs.png', png(W, H, d));
}

if (what === 'beast') {
  const s = drummer(-58, 2.05).d.px;
  writeFileSync(out + '/beast.png', png(s.w, s.h, s.d));
}
// ------------------------------------------------------------------------------------------------ THE SCENE
export const HERO = { x: 633, y: 322 } as const;
/** The army's way over the picture (its yaw 113: right, and up toward the mountain). */
const RISE = -0.215;
type Who = keyof typeof POSES;
/** (a spear carried high, three ways) */
const STOOD: readonly Partial<ManLook>[] = [
  { handR: [7, -9, 34], arm: [0.42, 0.06, 0.9], both: 14, shaft: [26, 58] }, { handR: [9, -10, 36], arm: [0.3, 0.02, 0.95], both: 0, handL: [12, 12, 44], shaft: [30, 54] }, { handR: [6, -9, 32], arm: [0.52, 0.08, 0.84], both: 15, shaft: [24, 60] },
];
const RANK: readonly Who[] = ['level', 'drive', 'high', 'stoop', 'reach', 'gape', 'call', 'knee'];
const put = (s: Shot, C: { ax: number; ay: number }, x: number, y: number, more: Partial<Placed> = {}): Placed => ({ d: s.d, ax: C.ax, ay: C.ay, x: Math.round(x), y: Math.round(y), ...more });
/** The men behind the prints: where each came from. */
export function trail(marks: Mark[], x: number, y: number, n: number, seed: number): void {
  for (let i = 1; i <= n; i++) marks.push({ x: x - i * 15 - 8 + hash(i, seed, 1) * 4, y: y - i * 15 * RISE + (i % 2 ? 3.4 : -3.4) + hash(i, seed, 2) * 2, r: 3.6, turn: -0.4 });
}
export interface Held { at: readonly [number, number]; a: V3 | null; b: V3 | null; wide: number }
/** (a place of the picture as the figures' own floor has it) */
export const floorOf = (x: number, y: number): [number, number] => [(x / 0.8165 + y / 0.40825) / 2, (x / 0.8165 - y / 0.40825) / 2];
export function heldOf(s: Shot, x: number, y: number, wide: number): Held {
  const f = floorOf(x, y), t = s.g.W(s.tip), b = s.butt ? s.g.W(s.butt) : null;
  return { at: f, a: b && [b[0] + f[0], b[1] + f[1], b[2]], b: b && [t[0] + f[0], t[1] + f[1], t[2]], wide };
}
export function clash(q: Held, all: readonly Held[]): boolean {
  const runs = (h: Held, o: Held): boolean => {
    if (!h.a || !h.b) return false;
    for (let i = 0; i <= 30; i++) { const t = i / 30; if (h.a[2] + (h.b[2] - h.a[2]) * t < 74 && Math.hypot(h.a[0] + (h.b[0] - h.a[0]) * t - o.at[0], h.a[1] + (h.b[1] - h.a[1]) * t - o.at[1]) < o.wide + 1) return true; }
    return false;
  };
  return all.some((o) => Math.hypot(o.at[0] - q.at[0], o.at[1] - q.at[1]) < o.wide + q.wide + 8 || runs(q, o) || runs(o, q));
}
/** The evening, the mountain, the far plain and the thousands on it. */
export function farOff(S: Scene): number {
  paintFar(S);
  // THE FAR ARMY: ranks to the mountain's foot, smaller as they go
  let far = 0;
  for (const [y0, k, gap, fog] of [[177, 0.14, 9, 0.62], [187, 0.24, 17, 0.4], [201, 0.4, 32, 0.16]] as const) {
    const C = { w: Math.round(330 * k) + 30, h: Math.round(250 * k) + 30, ax: Math.round(140 * k) + 15, ay: Math.round(190 * k) + 15 };
    const kinds = [0, 1, 2, 3, 4, 5, 6].map((i) => man(106 + i * 3, { ...POSES[i === 6 ? 'bear' : RANK[i % 6]], seed: i + 3, coat: i % 3 === 1 ? 'gold' : i % 3 === 2 ? 'wine' : 'red', ice: 0.2 }, C, k));
    const riders = [horse(104, { ...HORSES.gallop, seed: 4, ice: 0.2 }, C, k)];
    for (let i = 0; i * gap < 1330; i++) {
      const x = i * gap - 20 + hash(i, y0, 1) * gap * 0.6;
      if (vn(x / (gap * 5), y0, 6) < 0.43) continue;
      const y = y0 - (x - 633) * 0.006 + (hash(i, y0, 3) - 0.5) * 6 * k * 4;
      const p = put(hash(i, y0, 5) < 0.05 ? riders[0] : kinds[hash(i, y0, 6) < 0.07 ? 6 : Math.floor(hash(i, y0, 4) * 6)], C, x, y, { fog });
      lay(S, p); far++;
    }
    // (the wind's snow, stopped between one depth and the next)
    for (let i = 0; i < 340; i++) { const x = hash(i, y0, 8) * 1266, y = y0 - 5 + hash(i, y0, 9) * 12; if (vn(x / 70, y0, 10) > 0.48) for (let q = 0; q < 3 + hash(i, y0, 11) * 7; q++) S.put(x + q, y, [250, 214, 200], 0.6); }
  }
  // (the volley's head, far off over the plain already)
  for (let i = 0; i < 420; i++) { const u = hash(i, 1, 33), x = 560 + u * 560, y = 150 - u * 78 + (hash(i, 2, 33) + hash(i, 3, 33) - 1) * 46, l = 9 - u * 5; for (let k = 0; k < l; k++) S.put(x + k, y + k * (u * 0.5 - 0.32), k > l - 2 ? [255, 226, 196] : [58, 28, 52]); }
  // (what stands on the far plain is behind all of this one)
  S.z.fill(-Infinity);

  return far;
}
function start(out: string): void {
  const S = new Scene(1266, 585);
  const far = farOff(S);
  // THE ARMY ROUND HIM: ranks along its way, lanes between them
  const stand: Placed[] = [], marks: Mark[] = [];
  let n = 0, last = '';
  // (NOTHING PASSES THROUGH ANYTHING: where each stands on the floor, and the line of what he holds; a man who would be run through, or
  // would run one through, is moved till it is not so)
  const held: Held[] = [{ at: floorOf(HERO.x, HERO.y), a: null, b: null, wide: 14 }];
  let moved = 0, left = 0;
  const seat = (s: Shot, C: { ax: number; ay: number }, x: number, y: number, wide: number, more: Partial<Placed> = {}): void => {
    let X = x, Y = y;
    let ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      const q = Math.sqrt(t) * 7;
      X = x + Math.cos(t * 2.4) * q * 1.5; Y = y + Math.sin(t * 2.4) * q;
      ok = !clash(heldOf(s, X, Y, wide), held) && !stand.some((p) => Math.abs(p.x - X) < (wide > 12 || p.d.px.w > 330 ? 40 : 30) && Math.abs(p.y - Y) < 44);
      if (!ok && t === 0) moved++;
    }
    if (!ok) { left++; return; }
    held.push(heldOf(s, X, Y, wide));
    stand.push(put(s, C, X, Y, { sink: 2.6, ...more }));
    if (wide < 12) trail(marks, X, Y, 5, held.length);
  };
  const add = (who: Who, x: number, y: number, more: Partial<ManLook> = {}, turn = 0): void => {
    n++;
    // (at the left edge, where the volley comes in, the spears stand up: they do not lie among the arrows)
    const up = x < 330 && y < 330 && POSES[who].kind === 'spear';
    const yaw = 107 + (hash(n, 1, 9) - 0.5) * 22 + turn;
    // (none in plain red close to him, who wears it)
    const by = Math.hypot(x - HERO.x, y - HERO.y) < 170;
    const coat = hash(n, 2, 9) < (by ? 0.6 : 0.34) ? 'gold' : hash(n, 2, 9) < 0.5 || by ? 'wine' : 'red';
    seat(man(yaw, { ...POSES[who], seed: n, coat, ice: 0.55 + hash(n, 3, 9) * 0.4, look: who === 'call' ? 8 : 14 + hash(n, 4, 9) * 34, ...(up ? STOOD[n % 3] : {}), ...more }), MAN_CANVAS, x, y, 9);
  };
  const rear = horse(78, { ...HORSES.rearing, seed: 3, ice: 0.75, hair: 0 });
  seat(rear, HORSE_CANVAS, 905, 266, 26);
  seat(horse(100, { ...HORSES.gallop, seed: 5, ice: 0.7, hair: 1 }), HORSE_CANVAS, 290, 304, 28);
  seat(horse(62, { ...HORSES.fallen, seed: 6, ice: 0.8, hair: 0 }), HORSE_CANVAS, 130, 548, 30, { sink: 7 });
  seat(cart(58, 3), HORSE_CANVAS, 1010, 566, 32, { sink: 4 });
  add('bear', 470, 246, { seed: 7 });
  add('bear', 1120, 330, { seed: 4 });
  add('bear', 250, 440, { seed: 10, coat: 'gold' });
  add('turned', 760, 398, { coat: 'gold', seed: 9 });
  add('point', 420, 380, { coat: 'red', seed: 5 });
  const ranks: readonly (readonly [y: number, x0: number, x1: number, gap: number])[] = [
    [236, -10, 1290, 58], [272, 20, 1290, 76], [398, -30, 1300, 88], [452, 10, 1300, 96], [512, 40, 1300, 118], [574, -20, 1300, 122],
  ];
  const taken: readonly (readonly [number, number, number, number])[] = [[HERO.x, HERO.y, 118, 62], [HERO.x, 392, 78, 34], [905, 262, 74, 40], [290, 300, 80, 36], [140, 540, 120, 52], [1010, 560, 110, 50], [470, 246, 40, 24], [1120, 330, 60, 34], [250, 440, 46, 34], [760, 398, 50, 26], [420, 380, 46, 30]];
  for (const [y0, x0, x1, gap] of ranks) for (let x = x0; x < x1; x += gap * (0.8 + hash(x, y0, 7) * 0.5)) {
    const y = y0 + (x - 633) * RISE * 0.62 + (hash(x, y0, 8) - 0.5) * 16;
    if (y < BROW(x) + 8 || taken.some(([a, b, c, d]) => Math.abs(x - a) < c && Math.abs(y - b) < d)) continue;
    if (y > 520 && x > 480 && x < 830) continue;
    let who = RANK[Math.floor(hash(x, y0, 10) * RANK.length)];
    if (who === last) who = RANK[(RANK.indexOf(who) + 3) % RANK.length];
    last = who;
    add(who, x, y);
  }
  // THE VOLLEY over them, climbing on the left, falling toward the mountain on the right
  const arrows: Arrow[] = [];
  // (a flock, thick along a line from behind him, over his head, to the mountain; thin at its edges)
  for (let i = 0; i < 520; i++) {
    const u = hash(i, 1, 31), x = -60 + u * 1390;
    const v = (hash(i, 2, 31) + hash(i, 5, 31) + hash(i, 6, 31)) / 1.5 - 1;
    const seen = 280 - u * 164 + v * (150 - u * 50), h = 104 + 40 * hash(i, 3, 31), y = seen + h;
    if (hash(i, 7, 31) > (u < 0.3 ? 0.11 : 0.42) || seen < 24 || y < BROW(x) + 6 || (Math.abs(x - HERO.x) < 50 && Math.abs(seen - 290) < 50)) continue;
    if (arrows.some((a) => Math.abs(a.x - x) < 24 && Math.abs(a.y - a.h - seen) < 7)) continue;
    arrows.push({ x, y, h, turn: -0.5 + u * 0.5 + (hash(i, 4, 31) - 0.5) * 0.08, long: 36, seed: i });
  }
  for (const p of stand) castOf(S, p);
  heroShade(S, 'hero_stand', HERO.x, HERO.y);
  for (const a of arrows) arrowShade(S, a);
  const pools: Pool[] = [{ x: 800, y: 336, rx: 92, ry: 20 }, { x: 330, y: 500, rx: 84, ry: 26 }];
  for (let i = 0; i < 9; i++) marks.push({ x: HERO.x - 16 - i * 17, y: HERO.y + 6 + i * 7 + (i % 2 ? 4 : -3), r: 3.4, turn: -0.7 });
  paintPlain(S, marks, pools, (x, y) => 0.32 * Math.max(0, 1 - Math.hypot((x - HERO.x - 60) / 330, (y - HERO.y) / 120)) - 0.25 * Math.max(0, (y - 470) / 115));
  for (const p of stand) oval(S, p.x - (p.d === rear.d ? 20 : 0), p.y, p.d === rear.d ? 20 : p.d.px.w > 330 ? 30 : 15);
  for (const p of stand) lay(S, p);
  oval(S, HERO.x, HERO.y, 17);
  setHero(S, 'hero_stand', HERO.x, HERO.y);
  for (const a of arrows) arrow(S, a);
  motes(S, 260, 3, (x, y) => Math.hypot(x - HERO.x, y - 290) > 60);
  finish(S, 'screen', out + '/start.png');
  console.log('START', stand.length, 'near', far, 'far', arrows.length, 'arrows', moved, 'moved clear', left, 'left out', Object.keys(POSES).length, 'poses');
}
/** The hero and the screen, cut out of the game itself (see snow_parts). */
export function finish(S: Scene, pose: string, file: string): void {
  vignette(S);
  const s = part(pose);
  over(S, s.d, s.w, s.h, 0, 0, null);
  // (the little map: this floor's own, the plain climbing to the right; the cut one is another floor's)
  for (let y = 10; y < 98; y++) for (let x = 1128; x < 1256; x++) {
    const X = Math.floor(x / 2) * 2, Y = Math.floor(y / 2) * 2, m = (X - 1192) * 0.42 + (Y - 54), q = Math.abs(m + 3 * Math.sin(X / 13)) < 26 - 5 * vn(X / 17, 2, 3);
    S.put(x, y, q ? [122, 110, 196] : [48, 34, 62]);
  }
  for (let y = 52; y < 56; y++) for (let x = 1190; x < 1194; x++) S.put(x, y, [255, 255, 255]);
  writeFileSync(file, png(S.w, S.h, S.rgb));
}

// ------------------------------------------------------------------------------------------------ THE SHOUT, THREE WAYS
const CELL = { w: 422, h: 292 } as const;
/** The same spot each time (cut out of the phone's own picture, at its own size): before, and just as it is struck. */
function cell(kind: Way, struck: boolean): Scene {
  // (where it is on the plain: the ground's own places, so that all six lie on the same snow)
  const OX = 420, OY = 236;
  const S = new Scene(CELL.w, CELL.h, OX, OY);
  const at = (x: number, y: number): [number, number] => [x + OX, y + OY];
  const YAW = 104;
  const stand: Placed[] = [];
  const marks: Mark[] = [];
  const held: Held[] = [];
  const man1 = (who: Who, x: number, y: number, more: Partial<ManLook>, yaw = 106): void => { const [X, Y] = at(x, y); const m = man(yaw, { ...POSES[who], ...more }); if (clash(heldOf(m, X, Y, 8), held)) through++; held.push(heldOf(m, X, Y, 8)); stand.push(put(m, MAN_CANVAS, X, Y, struck ? {} : { sink: 2.6 })); trail(marks, X, Y, 6, x); };
  const officer = man(YAW - 6, { ...POSES.point, seed: 9, coat: 'gold', ice: struck ? 0.45 : 0.8, look: 34, handR: [-15, -14, 36], arm: [-0.72, -0.5, 0.1], handL: [12, 9, 44], hips: [4, 0, 0], chest: [8, 0, 0] });
  const [ox, oy] = at(62, 214);
  stand.push(put(officer, MAN_CANVAS, ox, oy));
  // THE RANK it was meant for, on the far side of the lane; struck, it runs
  const go = struck ? 34 : 0;
  const ice = struck ? 0.12 : 0.85;
  const line: readonly (readonly [Who, Who, number, number, 'red' | 'gold' | 'wine'])[] = [['stoop', 'level', 112, 134, 'red'], ['gape', 'reach', 218, 100, 'wine'], ['high', 'drive', 306, 114, 'red'], ['drive', 'stoop', 398, 66, 'gold']];
  line.forEach(([a, b, x, y, coat], i) => man1(struck ? b : a, x + go, y - go * 0.2, { seed: 21 + i, coat, ice, look: 40 }));
  const sh = shout(kind, YAW, 50);
  const m = officer.d.st.at(officer.g.W(officer.mouth));
  const mx = ox - MAN_CANVAS.ax + m[0], my = oy - MAN_CANVAS.ay + m[1];
  const sx = Math.round(mx), sy = Math.round(my + 50);
  const P = put(sh, SHOUT_CANVAS, sx, sy);
  const hero = struck ? at(186, 217) : at(164, 237);
  for (const p of stand) castOf(S, p);
  heroShade(S, 'hero_wind', hero[0], hero[1]);
  const hit = [hero[0] + 60, hero[1] - 50] as const;
  const bits = struck ? burst(sh, hit[0] - P.x + P.ax, hit[1] - P.y + P.ay, 128, 58, 5) : [];
  if (struck) for (const b of bits) { const sy = b.y - P.ay, h = Math.max(0, (b.near - 1.5 * sy) / 2); S.shade(P.x + b.x - P.ax + h * 1.42, P.y + sy + h + h * 0.36); }
  else castOf(S, P);
  paintPlain(S, marks, [], (x, y) => 0.24 * Math.max(0, 1 - Math.hypot((x - hero[0]) / 260, (y - hero[1]) / 130)));
  for (const p of stand) oval(S, p.x, p.y, 15);
  for (const p of stand) lay(S, p);
  if (!struck) lay(S, P);
  finishCell(S, struck, hero, hit, P, bits, stand);
  return S;
}
function finishCell(S: Scene, struck: boolean, hero: readonly [number, number], hit: readonly [number, number], P: Placed, bits: readonly Bit[], stand: Placed[]): void {
  oval(S, hero[0], hero[1], 17);
  setHero(S, struck ? 'hero_strike' : 'hero_wind', hero[0], hero[1]);
  // (his breath still smoking at his lips)
  steam(S, P.x + 6, P.y - 50, 9, 30, 0.7, 3);
  if (struck) {
    // (where the blade meets it: torn, two frames long)
    for (let y = -13; y <= 13; y++) for (let x = -17; x <= 17; x++) { const q = Math.hypot(x / 17, y / 13) + (vn(x / 4 + 9, y / 3 + 5, 41) - 0.5) * 1.1; if (q < 0.72) S.at(hit[0] + x, hit[1] + y, 1.5 * hero[1] + 90, q < 0.42 ? [255, 250, 240] : [255, 222, 190]); }
    for (let i = 0; i < 26; i++) { const a = -0.5 + (hash(i, 1, 42) - 0.5) * 3.6, from = 16 + hash(i, 2, 42) * 40, l = 3 + hash(i, 3, 42) * 9; for (let q = 0; q < l; q++) { const w = q < l * 0.5 ? 1 : 0; for (let v = 0; v <= w; v++) S.at(hit[0] + Math.cos(a) * (from + q), hit[1] + Math.sin(a) * (from + q) * 0.8 + v, 1.5 * hero[1] + 80, v ? [150, 136, 206] : [255, 244, 236]); } }
    for (const b of bits) S.at(P.x + b.x - P.ax, P.y + b.y - P.ay, b.near + 1.5 * P.y, b.c);
    // (ice off the men as they go, and the snow their feet throw)
    for (const p of stand.slice(1)) {
      for (let i = 0; i < 46; i++) { const x = p.x - 46 + hash(i, p.x, 1) * 62, y = p.y - hash(i, p.x, 2) * 84, w = hash(i, p.x, 3) < 0.25 ? 6 : hash(i, p.x, 3) < 0.5 ? 4 : 2; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) if (a + b < w + 1) S.at(x + a, y + b, 1.5 * p.y + 60, a + b === 0 ? [255, 240, 230] : [150, 136, 206]); }
      for (let i = 0; i < 240; i++) { const u = hash(i, p.x, 4), x = p.x - 10 - u * 58, y = p.y + 4 - Math.sin(u * 3) * 30 * hash(i, p.x, 5) + (hash(i, p.x, 6) - 0.5) * 8, c = ([[255, 242, 226], [244, 200, 184], [98, 106, 180]] as const)[i % 3]; S.at(x, y, 1.5 * p.y + 50, c); if (i % 3 === 0) { S.at(x + 1, y, 1.5 * p.y + 50, c); S.at(x, y + 1, 1.5 * p.y + 50, c); } }
    }
  }
}
function letter(S: Scene, c: string): void {
  const G: Record<string, readonly string[]> = { A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'] };
  for (let y = 0; y < 29; y++) for (let x = 0; x < 24; x++) S.put(S.ox + 8 + x, S.oy + 8 + y, [18, 16, 48], 0.92);
  G[c].forEach((r, j) => r.split('').forEach((v, i) => { if (v === '#') for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) S.put(S.ox + 12 + i * 3 + a, S.oy + 12 + j * 3 + b, [240, 236, 255]); }));
}
let through = 0;
function shoutSheet(out: string): void {
  const W = 1266, H = 585, d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) d.set([14, 12, 36, 255], i * 4);
  (['word', 'breath', 'voice'] as const).forEach((k, i) => [false, true].forEach((struck, j) => {
    const S = cell(k, struck);
    if (!struck) letter(S, 'ABC'[i]);
    for (let y = 0; y < CELL.h - 1; y++) for (let x = 0; x < CELL.w - 2; x++) { const o = (y * S.w + x) * 4; d.set(S.rgb.subarray(o, o + 4), ((j * 293 + y) * W + i * 422 + x + 1) * 4); }
  }));
  writeFileSync(out + '/shout_2.png', png(W, H, d));
  console.log('SHOUT', through, 'run through');
}
if (what === 'start') start(out);
if (what === 'shout') shoutSheet(out);

// ------------------------------------------------------------------------------------------------ THE THAW
/** The ring he carries: its half length across and down the picture. */
const WARM = { rx: 186, ry: 93 } as const;
/** How he came: back down to the left. */
const CAME = [-0.93, 0.33] as const;
function warmth(x: number, y: number): [number, number] {
  const dx = x - HERO.x, dy = y - HERO.y;
  const back = Math.max(0, dx * CAME[0] + dy * CAME[1]);
  // (the ring round him; behind him the way he came, a little narrower, closing)
  const b = Math.max(0, back - 40);
  const px = dx - CAME[0] * b, py = dy - CAME[1] * b;
  const t = Math.max(0, (Math.hypot(dx / WARM.rx, dy / WARM.ry) - 0.98) / 2.3);
  return [Math.hypot(px / WARM.rx, py / WARM.ry) * (b > 0 ? 1 + Math.min(0.5, b / 420) : 1), b > 0 ? t : 0];
}
/** (which way a man must face, as the figures' own yaw, to look from one place of the picture to another) */
export function toward(x: number, y: number, X: number, Y: number): number {
  const a = Math.atan2(-(Y - y) * 2, X - x) * (180 / Math.PI);
  return 90 + a;
}
function thaw(out: string): void {
  const S = new Scene(1266, 585);
  farOff(S);
  const stand: Placed[] = [], marks: Mark[] = [];
  const held: Held[] = [{ at: floorOf(HERO.x, HERO.y), a: null, b: null, wide: 16 }];
  const where: { p: Placed; s: Shot; state: 'ice' | 'half' | 'awake' | 'again' }[] = [];
  let left = 0, moved = 0;
  const seat = (state: 'ice' | 'half' | 'awake' | 'again', make: (x: number, y: number) => Shot, C: { ax: number; ay: number }, x: number, y: number, wide = 9): void => {
    for (let t = 0; t < 30; t++) {
      const q = Math.sqrt(t) * 6, X = x + Math.cos(t * 2.4) * q * 1.5, Y = y + Math.sin(t * 2.4) * q;
      const s = make(X, Y), h = heldOf(s, X, Y, wide);
      if (clash(h, held) || stand.some((p) => Math.abs(p.x - X) < 30 && Math.abs(p.y - Y) < 40)) { if (!t) moved++; continue; }
      held.push(h);
      const p = put(s, C, X, Y, state === 'ice' ? { sink: 2.6 } : {});
      stand.push(p); where.push({ p, s, state });
      if (state === 'ice') trail(marks, X, Y, 5, held.length);
      return;
    }
    left++;
  };
  const COATS3 = ['red', 'gold', 'wine'] as const;
  // INSIDE IT: awake, all at him, steaming
  const run: readonly (readonly [Who, number, number, number])[] = [['drive', 778, 288, 101], ['level', 762, 372, 102], ['stoop', 520, 280, 103], ['reach', 506, 356, 104], ['point', 648, 240, 105], ['drive', 664, 418, 106]];
  for (const [who, x, y, seed] of run) seat('awake', (X, Y) => { const yaw = toward(X, Y, HERO.x, HERO.y); return man(yaw, { ...POSES[who], seed, coat: COATS3[(seed + 1) % 3], ice: 0, look: yaw, eyes: 'awake', shout: 1, shaft: [22, 50] }); }, MAN_CANVAS, x, y);
  // AT ITS EDGE: half free. The side toward him has his colour back, an arm and a leg out of it; the other is still ice; his eyes are shut
  const HALF: readonly Partial<ManLook>[] = [
    { hip: [2, 0, -4], hips: [8, 0, 4], chest: [10, 0, 10], head: [4, 14, 0], handR: [-2, -10, 30], arm: [1, 0.1, 0.3], both: 0, handL: [16, 15, 52], footR: [-16, -4, 3], footL: [17, 5, 8], toeR: 30, shaft: [28, 58] },
    { hip: [2, 0, -4], hips: [10, 0, -6], chest: [14, 0, -20], head: [8, -14, 0], handR: [20, -14, 47], arm: [0.55, -0.2, 0.8], both: 0, handL: [-12, 13, 33], footR: [18, -5, 7], footL: [-15, 4, 3], toeL: 34, shaft: [28, 54] },
  ];
  const half: readonly (readonly [number, number, number])[] = [[850, 322, 201], [770, 440, 202], [556, 456, 204], [440, 276, 205], [548, 226, 206], [762, 226, 207]];
  half.forEach(([x, y, seed], i) => seat('half', (X, Y) => {
    const f = floorOf(HERO.x - X, HERO.y - Y), l = Math.hypot(f[0], f[1]);
    MELT.on = true; MELT.dir = [f[0] / l, f[1] / l, 0]; MELT.at = -1.5;
    const s = man(107 + (hash(seed, 1, 5) - 0.5) * 24, { ...POSES.level, ...HALF[i % 2], kind: 'spear', seed, coat: COATS3[seed % 3], ice: 1.25, eyes: 'shut', shout: 0.35, look: 40 });
    MELT.on = false;
    return s;
  }, MAN_CANVAS, x, y));
  // BEHIND HIM: caught again in the middle of the stride that would have reached him, in new clear ice
  const again: readonly (readonly [Who, number, number, number])[] = [['level', 404, 366, 301], ['reach', 318, 440, 302], ['stoop', 232, 412, 304], ['level', 160, 478, 306]];
  for (const [who, x, y, seed] of again) seat('again', (X, Y) => { const yaw = toward(X, Y, HERO.x, HERO.y); return man(yaw, { ...POSES[who], seed, coat: COATS3[seed % 3], ice: 0.95, look: yaw - 20, shout: 1, eyes: 'open' }); }, MAN_CANVAS, x, y);
  // ALL THE REST, white, in the charge as they have stood since that evening
  let n = 400;
  for (const [y0, x0, gap] of [[236, -10, 76], [276, 20, 112], [334, 10, 140], [398, -20, 132], [456, 20, 140], [516, 40, 150], [578, -20, 150]] as const) for (let x = x0; x < 1300; x += gap * (0.8 + hash(x, y0, 7) * 0.5)) {
    const y = y0 + (x - 633) * RISE * 0.62 + (hash(x, y0, 8) - 0.5) * 16;
    const [q, t] = warmth(x, y);
    if (y < BROW(x) + 8 || q < 1.5 && t < 1.1 || (y > 510 && x > 480 && x < 850) || (x > 1150 && y > 470)) continue;
    n++;
    const who = RANK[Math.floor(hash(n, 3, 10) * RANK.length)], seed = n;
    if (hash(n, 9, 9) < 0.06 && Math.hypot(x - HERO.x, (y - HERO.y) * 1.6) > 400) { seat('ice', () => horse(104, { ...HORSES.gallop, seed, ice: 1.3, hair: 2 }), HORSE_CANVAS, x, y, 28); continue; }
    seat('ice', () => man(107 + (hash(n, 1, 9) - 0.5) * 22, { ...POSES[hash(n, 8, 9) < 0.07 ? 'bear' : who], seed, coat: COATS3[Math.floor(hash(n, 2, 9) * 3)], ice: 1.32, look: 14 + hash(n, 4, 9) * 34, eyes: 'shut' }), MAN_CANVAS, x, y);
  }
  // (the volley hangs on, away from him; over the ring it has come down)
  const arrows: Arrow[] = [];
  for (let i = 0; i < 300; i++) {
    const u = 0.3 + hash(i, 1, 31) * 0.72, x = -60 + u * 1390, seen = 250 - u * 150 + ((hash(i, 2, 31) + hash(i, 5, 31)) - 1) * 110, h = 104 + 40 * hash(i, 3, 31), y = seen + h;
    if (hash(i, 7, 31) > 0.35 || seen < 24 || y < BROW(x) + 6 || warmth(x, seen)[0] < 1.35 || warmth(x, seen + 62)[0] < 1.45 || arrows.some((a) => Math.abs(a.x - x) < 24 && Math.abs(a.y - a.h - seen) < 8)) continue;
    arrows.push({ x, y, h, turn: -0.5 + u * 0.5, long: 36, seed: i });
  }
  for (const p of stand) castOf(S, p);
  heroShade(S, 'hero_run', HERO.x, HERO.y);
  for (const a of arrows) arrowShade(S, a);
  paintPlain(S, marks, [], (x, y) => 0.2 * Math.max(0, 1 - Math.hypot((x - HERO.x) / 420, (y - HERO.y) / 210)) - 0.2 * Math.max(0, (y - 470) / 115), () => 0, (x, y, shut) => { const [q, t] = warmth(x, y); return t >= 1 ? null : thawed(x, y, q, t, shut); });
  for (const p of stand) oval(S, p.x, p.y, 15);
  for (const w of where) lay(S, w.p);
  oval(S, HERO.x, HERO.y, 17);
  // (arrows fallen where it is warm: stuck in the wet)
  for (let i = 0; i < 17; i++) { const a = hash(i, 1, 61) * 6.28, r = 0.35 + hash(i, 2, 61) * 0.55, x = HERO.x + Math.cos(a) * r * WARM.rx, y = HERO.y + Math.sin(a) * r * WARM.ry; if (Math.abs(x - HERO.x) < 60 && y > HERO.y - 20) continue; arrow(S, { x: x - 6, y: y, h: 12, turn: 1.05 + hash(i, 3, 61) * 0.35, long: 26, seed: i }); }
  setHero(S, 'hero_run', HERO.x, HERO.y);
  for (const { p, state } of where) {
    const dx = HERO.x - p.x, dy = HERO.y - p.y, a = Math.atan2(dy, dx), near = 1.5 * p.y + 60;
    if (state === 'half') {
      // ICE BURSTING OFF the side toward him: off the arm, off the breast; the water running from him
      plates(S, p.x + Math.cos(a) * 12, p.y - 46, near, 17, 40, a - 0.35, 2.3, p.x, 1.15);
      plates(S, p.x + Math.cos(a) * 9, p.y - 14, near, 9, 26, a, 2.4, p.x + 5, 0.9);
      for (let i = 0; i < 16; i++) { const x = p.x - 14 + hash(i, p.x, 3) * 30, y = p.y - 34 + hash(i, p.x, 4) * 34; for (let k = 0; k < 2 + hash(i, p.x, 5) * 3; k++) S.at(x, y + k, near, k ? [150, 150, 214] : [255, 236, 226]); }
    }
    if (state === 'awake') {
      steam(S, p.x - 2, p.y - 58, 17, 60, 0.62, p.x, near);
      // (the wet his feet throw up)
      for (let i = 0; i < 60; i++) { const u = hash(i, p.x, 6), b = a + Math.PI + (hash(i, p.x, 7) - 0.5) * 1.7, x = p.x + Math.cos(b) * u * 34, y = p.y + Math.sin(b) * u * 17 - Math.sin(u * 3.1) * 15 * hash(i, p.x, 8), c = ([[62, 40, 48], [240, 160, 120], [200, 190, 226]] as const)[i % 3]; S.at(x, y, near, c); if (i % 4 === 0) S.at(x + 1, y, near, c); }
    }
    if (state === 'again') plates(S, p.x, p.y + 2, 1.5 * p.y + 4, 7, 22, 0, 6.2, p.x, 0.8);
  }
  for (let i = 0; i < 11; i++) { const a = hash(i, 1, 63) * 6.28, x = HERO.x + Math.cos(a) * WARM.rx * 0.93, y = HERO.y + Math.sin(a) * WARM.ry * 0.93; if (Math.abs(x - HERO.x) > 50) steam(S, x, y, 20, 40, 0.42, i * 7); }
  for (const a of arrows) arrow(S, a);
  motes(S, 160, 3, (x, y) => warmth(x, y)[0] > 1.2);
  finish(S, 'screen', out + '/thaw.png');
  console.log('THAW', ['awake', 'half', 'again', 'ice'].map((k) => k + ' ' + where.filter((w) => w.state === k).length).join(', '), moved, 'moved clear', left, 'left out');
}
if (what === 'thaw') thaw(out);
// ------------------------------------------------------------------------------------------------ THE DRUMMER
function boom(out: string): void {
  const WOKE = new Set<Placed>();
  const S = new Scene(1266, 585);
  farOff(S);
  const stand: Placed[] = [], marks: Mark[] = [];
  const BX = 946, BY = 410, K = 2.05;
  const beast = drummer(-60, K);
  const bp = put(beast, DRUMMER_CANVAS, BX, BY);
  const dr = beast.g.W(beast.drum);
  // (the place on the snow under the blow: from there the beat goes out)
  const O = [BX + 0.8165 * (dr[0] + dr[1]), BY + 0.40825 * (dr[0] - dr[1])] as const;
  const rad = (x: number, y: number): number => Math.hypot(x - O[0], (y - O[1]) * 2) + (vn(x / 34, y / 17, 121) - 0.5) * 22 + (vn(x / 9, y / 4.5, 125) - 0.5) * 17;
  // THE BEATS: the one just struck, and the one before it, further out and lower
  const RINGS = [[150, 15, 26], [392, 18, 24], [720, 26, 7]] as const;
  const rise = (x: number, y: number): number => { const r = rad(x, y); let h = 0; for (const [R, w, H] of RINGS) { const d = (r - R) / w; if (d > -2.4 && d < 1.1) h += H * (d > 0 ? Math.max(0, 1 - d / 1.1) ** 1.3 : Math.exp(-d * d * 1.3)) * (0.7 + 0.6 * vn(x / 12, y / 6, 122)); } return h; };
  const held: Held[] = [{ at: floorOf(HERO.x, HERO.y), a: null, b: null, wide: 40 }];
  // (its own body on the floor, legs, drum and trunk: nobody stands in it)
  for (const f of [-56, -40, -20, 0, 20, 40, 60, 84, 108]) { const w = beast.g.W([f, 0, 0]), at = floorOf(BX, BY); held.push({ at: [at[0] + w[0], at[1] + w[1]], a: null, b: null, wide: f > 70 ? 34 : 52 }); }
  let left = 0, moved = 0, woke = 0, n = 500;
  const box = { x0: BX - 262, x1: BX + 172, y0: BY - 280 };
  for (const [y0, x0, gap] of [[236, -10, 78], [276, 10, 112], [326, -20, 128], [380, 20, 128], [434, -10, 128], [490, 20, 132], [546, -10, 140], [590, 60, 150]] as const) for (let x = x0; x < 1300; x += gap * (0.8 + hash(x, y0, 7) * 0.5)) {
    const y = y0 + (x - 633) * RISE * 0.62 + (hash(x, y0, 8) - 0.5) * 16;
    // (room round him; and nobody before the beast or over its feet)
    if (y < BROW(x) + 8 || Math.hypot(x - HERO.x, (y - HERO.y) * 1.7) < 112 || (y > 505 && x > 480 && x < 850) || (x > 1150 && y > 470)) continue;
    if ((x > BX - 300 && x < BX - 130 && y > 290 && y < BY + 20) || (x > BX - 250 && x < BX + 150 && y <= BY - 20)) continue;
    if (y > BY - 20 && y < BY + 118 && x > box.x0 + 40 && x < box.x1) continue;
    n++;
    const seed = n;
    for (let t = 0; t < 24; t++) {
      const q = Math.sqrt(t) * 7, X = x + Math.cos(t * 2.4) * q * 1.5, Y = y + Math.sin(t * 2.4) * q;
      const r = rad(X, Y);
      // WHOM THE BEAT HAS REACHED: from the ring's crest back as far as it lasts
      const up = RINGS.some(([R, , H]) => H > 8 && r < R + 16 && r > R - 150);
      const who = up ? (['drive', 'level', 'stoop', 'reach', 'high', 'drive', 'stoop', 'point'] as const)[Math.floor(hash(n, 4, 10) * 8)] : RANK[Math.floor(hash(n, 3, 10) * RANK.length)];
      const yaw = up ? toward(X, Y, HERO.x, HERO.y) : 107 + (hash(n, 1, 9) - 0.5) * 22;
      const s = man(yaw, { ...POSES[who], seed, coat: (['red', 'gold', 'wine'] as const)[Math.floor(hash(n, 2, 9) * 3)], ice: up ? 0.12 : 1.32, look: up ? yaw : 14 + hash(n, 4, 9) * 34, eyes: up ? 'awake' : 'shut', shout: 1 });
      const h = heldOf(s, X, Y, 9);
      if (clash(h, held) || stand.some((p) => Math.abs(p.x - X) < 30 && Math.abs(p.y - Y) < 40)) { if (!t) moved++; if (t === 23) left++; continue; }
      held.push(h);
      stand.push(put(s, MAN_CANVAS, X, Y, up ? { lift: 0 } : { sink: 2.6 }));
      if (up) { woke++; WOKE.add(stand[stand.length - 1]); } else trail(marks, X, Y, 4, n);
      break;
    }
  }
  for (const p of stand) castOf(S, p);
  castOf(S, bp);
  heroShade(S, 'hero_stand', HERO.x, HERO.y);
  paintPlain(S, marks, [], (x, y) => 0.22 * Math.max(0, 1 - Math.hypot((x - O[0]) / 360, (y - O[1]) / 180)) - 0.2 * Math.max(0, (y - 470) / 115), rise, (x, y, shut) => {
    // (a heaped crest of broken snow, and the trough it left behind it: never a drawn line)
    const r = rad(x, y);
    for (const [R, w, H] of RINGS) {
      const d = (r - R) / w, n = vn(x / 7, y / 3.5, 123) * 0.6 + vn(x / 2.6, y / 1.6, 124) * 0.4;
      if (H < 10 || d < -2.6 || d > 0.8) continue;
      if (d > -0.75) { if (n > 0.3) return SNOW[n > 0.62 ? (shut ? 5 : 10) : n > 0.44 ? (shut ? 4 : 9) : 4]; } else if (n > 0.34 + Math.max(0, -1.5 - d) * 0.3) return SNOW[shut ? 1 : n > 0.56 ? 2 : 3];
    }
    return null;
  });
  for (const p of stand) oval(S, p.x, p.y, 15);
  for (const [f, l] of [[32, 20], [20, -19], [-43, 18], [-52, -17]] as const) { const w = beast.g.W([f, l, 0]); oval(S, BX + 0.8165 * (w[0] + w[1]), BY + 0.40825 * (w[0] - w[1]), 34); }
  for (const p of stand) lay(S, p);
  oval(S, HERO.x, HERO.y, 17);
  lay(S, bp);
  setHero(S, 'hero_stand', HERO.x, HERO.y);
  // THE SNOW JUMPS where the beat is: thrown up along its crest, in lumps and dust
  for (const [R, , H] of RINGS) for (let i = 0; i < R * H * 0.62; i++) {
    const a = hash(i, R, 131) * 6.283, r = R - 6 + (hash(i, R, 132) - 0.5) * 22, x = O[0] + Math.cos(a) * r, y = O[1] + Math.sin(a) * r * 0.5;
    if (y < BROW(x) + 6 || Math.hypot(x - HERO.x, y - HERO.y + 26) < 40) continue;
    const up = hash(i, R, 133) ** 2 * H * 2.7, w = hash(i, R, 134) < 0.06 ? 4 : hash(i, R, 134) < 0.3 ? 2 : 1;
    for (let u = 0; u < w; u++) for (let v = 0; v < w; v++) if (w < 4 || (u + v > 0 && u + v < 6)) S.at(x + u, y - up + v, 1.5 * y + 0.5 * up, v > w / 2 ? [150, 142, 206] : i % 3 ? [255, 242, 226] : [244, 200, 184]);
  }
  // (and off the men it woke, and off the beast itself, plates of ice)
  for (const p of stand) if (WOKE.has(p)) { plates(S, p.x, p.y - 40, 1.5 * p.y + 60, 12, 36, -1.2, 4.6, p.x, 1); steam(S, p.x, p.y - 54, 12, 34, 0.35, p.x, 1.5 * p.y + 60); }
  const hx = O[0], hy = BY + 0.40825 * (dr[0] - dr[1]) - dr[2];
  plates(S, hx, hy, 1.5 * O[1] + 120, 54, 120, -2.4, 2.6, 7, 1.5);
  plates(S, BX + 40, BY - 210, 1.5 * BY + 90, 16, 60, -1.2, 5, 9, 1.5);
  // (dust of frost beaten off the skin)
  for (let i = 0; i < 420; i++) { const a = 2.2 + hash(i, 1, 141) * 2.9, q = 12 + hash(i, 2, 141) ** 0.6 * 62, x = hx + Math.cos(a) * q, y = hy + Math.sin(a) * q * 0.9; S.at(x, y, 1.5 * O[1] + 100, i % 3 ? [255, 238, 222] : [206, 184, 226]); if (i % 5 === 0) S.at(x + 1, y, 1.5 * O[1] + 100, [255, 238, 222]); }
  motes(S, 220, 3, (x, y) => Math.hypot(x - HERO.x, y - 290) > 60);
  finish(S, 'screen', out + '/drummer.png');
  console.log('DRUMMER', stand.length, 'men', woke, 'awake', moved, 'moved clear', left, 'left out; its shoulder', Math.round(100 * K), 'dots, the hero 58');
}

if (what === 'drummer') boom(out);
void CAST;
export type { RGB };
export { farOff, finish, heroShade, toward, clash, heldOf, floorOf, trail, put, part, FEET, RANK, RISE };
export type { Held, Who };
