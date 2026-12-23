// THE GODOT PORT: THE DEMON'S OWN PICTURES (godot/scripts/heroes/demon.gd), painted from the same sculpt as the Warlock's demon (src/dev/shadow_moves.ts):
//   demon-card: for the select screen (class_cards.gd), from in front: standing (list 0), running on the spot (2), shaking the ash off
//     its wings (113), making ready, its claws come up (115)
//   demon-shapes: what his big talents throw up as fire (heroes/demon_look.gd lays the fire on them): his head biting (list 0, its jaws wide to
//     shut, twice his size), and he himself roaring, seen from down the screen (list 1)
//   demon-roar: its roar (list 56) from its eight sides, its body alone: the Warlock's change has white rings of force painted in
// A hero's own file as baked_hero.gd reads it. Every second or third picture where the eye does not miss the rest: `fps` are in PICS.
//   npx tsx tools/godot_demon_more.ts   -> godot/assets/heroes/demon-card.json, demon-card-N.png, demon-roar.json, demon-roar-N.png
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';
import { paintWithoutCanvas } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { READY_LONG, ROAR_LONG, SHADOW_STAND_LONG, SHAKE_LONG, drawShadowAt, shadowMoves, shadowReadyMove, shadowRoar, shadowShakeMove } from '../src/dev/shadow_moves';
import type { ShadowMove } from '../src/dev/shadow_moves';
import { SHADOW_MIRRORS } from '../src/art/shadow_art';
import { MORE_TURN } from '../src/art/sides_more';
import type { MoreSide } from '../src/art/sides_more';
import { Sculpt } from '../src/dev/sculpt';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { RIG_CANVAS } from '../src/dev/sculpt_demon_rig';

paintWithoutCanvas();
gameSwitches();
// (PAINTED ANEW, src/art/demon_anew.ts; his roar is with the rest of him since: tools/demon_anew_bake.ts)
DEMON_ANEW.on = !process.argv.includes('today');
const DIR = 'godot/assets/heroes/';
const SIDES: MoreSide[] = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'];
interface Pic { w: number; h: number; ax: number; ay: number; d: Uint8Array | Uint8ClampedArray }
const viewOf = (s: MoreSide): { view: 'front' | 'back'; turn: number } => ({ view: 'front', turn: MORE_TURN[s] });

/** A picture cut to what is on it, on even dots (two to a game pixel). */
function cut(px: { w: number; h: number; d: Uint8Array | Uint8ClampedArray }, flip: boolean): Pic {
  let x0 = px.w, y0 = px.h, x1 = -1, y1 = -1;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ax0 = flip ? px.w - 1 - RIG_CANVAS.ax : RIG_CANVAS.ax;
  if (flip) [x0, x1] = [px.w - 1 - x1, px.w - 1 - x0];
  // (the anchor a whole number of game pixels from the picture's corner)
  x0 -= Math.abs(ax0 - x0) % 2; y0 -= Math.abs(RIG_CANVAS.ay - y0) % 2;
  const w = Math.ceil((x1 - x0 + 1) / 2) * 2, h = Math.ceil((y1 - y0 + 1) / 2) * 2;
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = flip ? px.w - 1 - (x + x0) : x + x0, sy = y + y0;
    if (sx < 0 || sy < 0 || sx >= px.w || sy >= px.h) continue;
    d.set(px.d.subarray((sy * px.w + sx) * 4, (sy * px.w + sx) * 4 + 4), (y * w + x) * 4);
  }
  return { w, h, ax: (ax0 - x0) / 2, ay: (RIG_CANVAS.ay - y0) / 2, d };
}
const shot = (m: ShadowMove, t: number, side: MoreSide): Pic => {
  const flip = side in SHADOW_MIRRORS;
  const v = viewOf((flip ? SHADOW_MIRRORS[side as keyof typeof SHADOW_MIRRORS] : side) as MoreSide);
  return cut(drawShadowAt(v.view, m, t, v.turn).px, flip);
};
/** ASH coming off its wings as it shakes: flakes, grey and black, a few still warm, each flung its own way and falling. */
const FLAKES = Array.from({ length: 64 }, (_, i) => {
  const r = (k: number): number => { const s = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return s - Math.floor(s); };
  const left = i % 2 === 0;
  return { at: 10 / 30 + r(1) * 0.86, x: left ? -34 - r(2) * 40 : 6 + r(2) * 34, y: -78 - r(3) * 78, vx: (left ? -1 : 1) * (16 + r(4) * 70), vy: -30 + r(5) * 40, big: r(6) < 0.35 ? 2 : 1, c: r(7) < 0.16 ? [34, 208, 224] : r(7) < 0.5 ? [101, 88, 104] : [58, 48, 64] };
});
function ash(d: Uint8ClampedArray | Uint8Array, w: number, h: number, t: number): void {
  for (const f of FLAKES) {
    const u = t - f.at;
    if (u < 0 || u > 0.75) continue;
    const x = Math.round((RIG_CANVAS.ax + 0.76 * f.x + f.vx * u * (1 - 0.35 * u) + 4 * Math.sin(u * 13 + f.x)) / 2) * 2, y = Math.round((RIG_CANVAS.ay + 0.76 * f.y + f.vy * u + 105 * u * u) / 2) * 2;
    if (y >= RIG_CANVAS.ay) continue;
    for (let j = 0; j < f.big * 2; j++) for (let i = 0; i < f.big * 2; i++) if (x + i >= 0 && x + i < w && y + j < h) d.set([...f.c, 255], ((y + j) * w + x + i) * 4);
  }
}

function png(w: number, h: number, d: Uint8Array): Buffer {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const part = (t: string, b: Buffer): Buffer => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 9 })), part('IEND', Buffer.alloc(0))]);
}
/** lists: [side, list, its pictures]; written as a hero's file. */
function write(name: string, place: string, sides: number, lists: { side: number; list: number; pics: Pic[] }[]): void {
  const WIDE = 2048;
  const all = lists.flatMap((l) => l.pics.map((p, i) => ({ l, i, p }))).sort((a, b) => b.p.h - a.p.h);
  const rows: { x: number; y: number }[] = [];
  let x = 0, y = 0, tall = 0;
  all.forEach(({ p }) => { if (x + p.w > WIDE) { x = 0; y += tall; tall = 0; } rows.push({ x, y }); x += p.w; tall = Math.max(tall, p.h); });
  const H = y + tall;
  if (H > 4096) throw new Error(`${name}: ${H} high`);
  const sheet = new Uint8Array(WIDE * H * 4);
  const frames: number[][] = [], parts: object[] = [], at: number[] = [];
  const lens = Array.from({ length: sides }, () => new Array(116).fill(0) as number[]);
  for (const l of lists) lens[l.side][l.list] = l.pics.length;
  all.forEach(({ l, i, p }, n) => {
    for (let r = 0; r < p.h; r++) sheet.set(p.d.subarray(r * p.w * 4, (r + 1) * p.w * 4), ((rows[n].y + r) * WIDE + rows[n].x) * 4);
    frames.push([0, rows[n].x, rows[n].y, p.w, p.h, n]);
    parts.push({ w: p.w / 2, h: p.h / 2, ax: p.ax, ay: p.ay, density: 2, aura: { x: p.ax, y: p.ay - 28, r: name === 'demon-card' ? 32 : 40, color: '#28dcf0', a: 0.18 } });
    at.push(l.side, l.list, i, n);
  });
  writeFileSync(`${DIR}${name}-0.png`, png(WIDE, H, sheet));
  writeFileSync(`${DIR}${name}.json`, JSON.stringify({ group: name, sheets: [`${name}-0.png`], frames, parts, keys: [{ cls: 'demon', place, vet: false, lens, at }] }));
  console.log(`${name}: ${all.length} pictures, ${WIDE} x ${H}, ${((WIDE * H * 4) / 1048576).toFixed(1)} MB`);
}
const over = (m: ShadowMove, long: number, fps: number, side: MoreSide, loop = false, more?: (d: Uint8ClampedArray | Uint8Array, w: number, h: number, t: number) => void): Pic[] =>
  Array.from({ length: Math.round(long * fps) + (loop ? 0 : 1) }, (_, i) => {
    const t = Math.min(long, i / fps);
    if (!more) return shot(m, t, side);
    const px = drawShadowAt('front', m, t).px;
    more(px.d, px.w, px.h, t);
    return cut(px, false);
  });
const [stand, run] = shadowMoves();
const which = process.argv[2] ?? 'both';
// (his card's: the others' size there, his wings' tips inside it)
if (which === 'both' || which === 'card') {
  Sculpt.SMALL = 0.76;
  write('demon-card', 'card', 1, [
    { side: 0, list: 0, pics: over(stand, SHADOW_STAND_LONG, 15, 'front', true) },
    { side: 0, list: 2, pics: over(run, 0.7, 30, 'front', true) },
    { side: 0, list: 113, pics: over(shadowShakeMove(), SHAKE_LONG, 30, 'front', false, ash) },
    { side: 0, list: 115, pics: over(shadowReadyMove(), READY_LONG, 30, 'front') },
  ]);
  Sculpt.SMALL = 1;
}
/** Room round a picture for its fire to lick out into. */
const padded = (p: Pic, by = 24): Pic => {
  const w = p.w + by * 2, h = p.h + by * 2, d = new Uint8Array(w * h * 4);
  for (let y = 0; y < p.h; y++) d.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), ((y + by) * w + by) * 4);
  return { w, h, ax: p.ax + by / 2, ay: p.ay + by / 2, d };
};
if (which === 'both' || which === 'shapes') {
  // (his head alone: what is within its reach of the middle of his skull; the jaws his roar's, wide, then shut)
  const roar = shadowRoar();
  const bite = (jaw: number, up: number): Pic => {
    Sculpt.SMALL = 1.75;
    const m: ShadowMove = { ...roar, jaw: () => jaw, wings: roar.wings };
    const px = drawShadowAt('front', m, (up * ROAR_LONG) / 42, MORE_TURN.toward).px;
    const cx = RIG_CANVAS.ax, cy = HEAD_Y;
    for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (Math.hypot((x - cx) / 62, (y - cy) / 70) > 1) px.d[(y * px.w + x) * 4 + 3] = 0;
    return padded(cut(px, false));
  };
  const HEAD_Y = 90;
  const jaws = [1, 1, 0.95, 0.6, 0.15, 0, 0, 0];
  const bites = jaws.map((j) => bite(j, 12));
  Sculpt.SMALL = 1.3;
  const whole = padded(cut(drawShadowAt('front', roar, 12 / 30, MORE_TURN.toward).px, false));
  Sculpt.SMALL = 1;
  write('demon-shapes', 'shapes', 1, [{ side: 0, list: 0, pics: bites }, { side: 0, list: 1, pics: [whole] }]);
}
if (which === 'roar')
  write('demon-roar', 'roar', 8, SIDES.map((s, side) => ({ side, list: 56, pics: over(shadowRoar(), ROAR_LONG, 15, s) })));
