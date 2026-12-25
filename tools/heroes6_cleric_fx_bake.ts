// WHAT THE CLERIC'S IRON LEAVES, HER WARD AND HER FIRE, BAKED (src/art/heroes6/cleric_fx.ts), one byte a dot:   npx tsx tools/heroes6_cleric_fx_bake.ts
//   godot/assets/heroes/cleric_anew_fx.json, cleric_anew_fx-0.png     {sheet, inks: {light, ember, frost, storm: 256 of #rrggbbaa}, lists}
//   lists: name -> {sides: 1 or 8 (in the bake's order), n, fps, loop, frames: [side][picture] [x, y, w, h, ax, ay]}: a picture is laid with (ax, ay) on its point of
//   the floor, a dot of it a dot of hers (half a game pixel). How each is used stands in docs/audit/2026-12-24/heroes6/cleric/BAKED.md.
// @ts-ignore
import { writeFileSync } from 'node:fs';
// @ts-ignore
import { crc32, deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { COALS, ELEMENTS, PANE7, SIDES, cracks, paneAt } from '../src/art/heroes6/cleric_anew';
import type { Drawn7 } from '../src/art/anew_solid';
import { SMOKE, ember, flung, iceRow, judgement, leg, splinters, surge, wall } from '../src/art/heroes6/cleric_fx';
import { FR, MOVES, poseOf } from '../src/art/heroes6/cleric_moves';
import { stage } from '../src/art/skin';
import type { Stage } from '../src/art/skin';
import { WU_SPIN, turnedStage } from '../src/art/warrior_up';
declare const Buffer: any;
const W = 900, H = 560, AX = 450, AY = 330, DIR = 'godot/assets/heroes/';
const DARK = [16, 14, 34], ALPHAS = [0.3, 0.48, 0.64, 0.82, 1];
/** The list of colours: the glow's seven, the smoke's seven, the dark of a hole and the pane's seven (they are cyan in every element), each at five strengths. */
const BASE = [...COALS.light, ...SMOKE, DARK, ...PANE7] as readonly (readonly number[])[];
let own = false;
const numberOf = (r: number, g: number, b: number, a: number): number => {
  let best = 0, d = 1e9;
  BASE.forEach((c, i) => { if (own && i < 15) return; const e = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (e < d) { d = e; best = i; } });
  let s = 0;
  ALPHAS.forEach((v, i) => { if (Math.abs(v - a) < Math.abs(ALPHAS[s] - a)) s = i; });
  return 1 + s * BASE.length + best;
};
interface Pic { w: number; h: number; ax: number; ay: number; d: Uint8Array; at?: number[] }
function cut(p: Px, ax = AX, ay = AY): Pic {
  let x0 = p.w, y0 = p.h, x1 = -1, y1 = -1;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return { w: 1, h: 1, ax: 0, ay: 0, d: new Uint8Array(1) };
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * p.w + x + x0) * 4; if (p.d[i + 3] > 20) d[y * w + x] = numberOf(p.d[i], p.d[i + 1], p.d[i + 2], p.d[i + 3] / 255); }
  return { w, h, ax: ax - x0, ay: ay - y0, d };
}
const on = (side: string): Stage => turnedStage(stage('front', AX, AY, { w: W, h: H }), WU_SPIN[side as keyof typeof WU_SPIN].spin);
const pic = (f: (p: Px) => void): Pic => { const p = new Px(W, H); f(p); return cut(p); };
/** ... of the pane's own colours only. */
const cyan = (l: () => Pic[][]): Pic[][] => { own = true; const o = l(); own = false; return o; };
const HELD = poseOf(MOVES.hold_on, 0), GOES = poseOf(MOVES.hold_end, 4 * FR), SHOVE = poseOf(MOVES.tap2, 8 * FR);
const bare = (p: Px, st: Stage): Drawn7 => ({ px: p, z: new Float32Array(W * H).fill(-Infinity), stuff: new Int32Array(0), st, piece: new Int32Array(0), tone: new Int8Array(0), names: [] });
const eight = (n: number, f: (p: Px, st: Stage, i: number) => void): Pic[][] => SIDES.map((s) => Array.from({ length: n }, (_, i) => pic((p) => f(p, on(s), i))));
// (the crater: thirty a second while it breaks, then fewer; `times` says when each is shown)
const CRATER = [0, 1, 2, 3, 4, 5, 6, 8, 10, 13, 16, 19].map((f) => Math.max(0.015, f / 30));
const LISTS: Record<string, { pics: Pic[][]; fps: number; loop?: number; times?: number[]; more?: object }> = {
  // the ward is in her pictures; here is what its blows leave in it: one, two ... five of them, laid over it
  ward: { fps: 0, pics: cyan(() => eight(5, (p, st, i) => cracks(bare(p, st), st, paneAt(HELD), i + 1, W, H))) },
  // it let go: the sheet of light, and after it the great pieces of the pane
  splinters: { fps: 20, pics: cyan(() => eight(7, (p, st, i) => { surge(p, st, GOES, 0.02 + i / 20, 5); splinters(p, st, GOES, 0.02 + i / 20, 5); })) },
  // the shove (tap two): the sheet of light that leaves the shield
  shove: { fps: 30, pics: cyan(() => eight(5, (p, st, i) => flung(p, st, SHOVE, 0.02 + i / 30))) },
  crater: { fps: 30, times: CRATER, pics: [CRATER.map((a) => pic((p) => judgement(new Px(W, H), p, on('front'), [0, 0, 0], a, 'light', 'down', 'light', false)))] },
  wall_in: { fps: 30, pics: eight(2, (p, st, i) => wall(p, st, [0, 0, 0], 50 + i * 6, [0.4, 0.75][i], i)) },
  wall: { fps: 24, loop: 0, pics: eight(5, (p, st, i) => wall(p, st, [0, 0, 0], 72, 1, i + 2)) },
  wall_out: { fps: 24, pics: eight(3, (p, st, i) => wall(p, st, [0, 0, 0], 74, [0.7, 0.42, 0.2][i], i + 8)) },
  ember: { fps: 15, loop: 0, pics: [Array.from({ length: 12 }, (_, i) => pic((p) => ember(p, AX, AY, [0.9, 0.55, 0.2][Math.floor(i / 4)], i * 3 + 1, [0.4, 0.9, 1.5][Math.floor(i / 4)])))], more: { sizes: [[0, 4], [4, 4], [8, 4]] } },
};
// (the other two walls: ICE, a row of slabs that comes up out of the floor, stands (picture 2) and goes to splinters, two of them to take in turn; LIGHTNING,
// a great leg, four of them, each white, thin, broken; and what each begins with where the iron comes down)
type Lists = typeof LISTS;
const FROST: Lists = {
  ...Object.fromEntries([0, 1].map((k) => [`row${k}`, { fps: 0, times: [0, 0.03, 0.06, 0.34, 0.4, 0.47, 0.55, 0.64], pics: eight(8, (p, st, i) => iceRow(p, st, [0, 0, 0], 62, [0.45, 0.8, 1][i] ?? 1, [-1, -1, -1, 0.02, 0.08, 0.15, 0.23, 0.32][i], 12 + k * 3, 'light')) }])),
  crater: { fps: 30, times: CRATER, pics: [CRATER.map((a) => pic((p) => judgement(new Px(W, H), p, on('front'), [0, 0, 0], a, 'light', 'down', 'frost', false)))] },
};
const STORM: Lists = {
  leg: { fps: 0, times: [0, 0.05, 0.08], pics: [[0, 1, 2, 3].flatMap((k) => [0, 1, 2].map((a) => pic((p) => leg(p, AX, AY, 185, k * 3 + 1, a, 'light'))))], more: { of: 3 } },
  crater: { fps: 30, times: CRATER, pics: [CRATER.map((a) => pic((p) => judgement(new Px(W, H), p, on('front'), [0, 0, 0], a, 'light', 'down', 'storm', false)))] },
};
function lay(FILE: string, LISTS_: Lists, els: readonly (typeof ELEMENTS)[number][]): void {
const all = Object.values(LISTS_).flatMap((l) => l.pics.flat()).sort((a, b) => b.h - a.h || b.w - a.w), WIDE = 2048, shelves: { x: number; y: number; h: number }[] = [];
let tall = 0;
for (const p of all) { let s = shelves.find((q) => q.x + p.w <= WIDE && q.h >= p.h); if (!s) { s = { x: 0, y: tall, h: p.h }; shelves.push(s); tall += p.h; } p.at = [s.x, s.y]; s.x += p.w; }
const sheet = new Uint8Array(WIDE * tall);
for (const p of all) for (let y = 0; y < p.h; y++) sheet.set(p.d.subarray(y * p.w, (y + 1) * p.w), ((p.at as number[])[1] + y) * WIDE + (p.at as number[])[0]);
const raw = Buffer.alloc((WIDE + 1) * tall);
for (let y = 0; y < tall; y++) raw.set(sheet.subarray(y * WIDE, (y + 1) * WIDE), y * (WIDE + 1) + 1);
const part = (t: string, b: any): any => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length, 0); o.write(t, 4, 'latin1'); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, 8 + b.length)) >>> 0, 8 + b.length); return o; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(WIDE, 0); ih.writeUInt32BE(tall, 4); ih[8] = 8;
writeFileSync(`${DIR}${FILE}-0.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', ih), part('IDAT', deflateSync(raw, { level: 9, memLevel: 9 })), part('IEND', Buffer.alloc(0))]));
const inks = Object.fromEntries(els.map((e) => { const o = new Array(256).fill('#00000000'); ALPHAS.forEach((a, s) => BASE.forEach((c, i) => { const q = i < 7 ? COALS[e][i] : c; o[1 + s * BASE.length + i] = '#' + [...q, Math.round(a * 255)].map((v) => v.toString(16).padStart(2, '0')).join(''); })); return [e, o]; }));
const lists = Object.fromEntries(Object.entries(LISTS_).map(([n, l]) => [n, { sides: l.pics.length, n: l.pics[0].length, fps: l.fps, ...(l.loop !== undefined ? { loop: l.loop } : {}), ...(l.times ? { times: l.times.map((t) => Math.round(t * 1000) / 1000) } : {}), ...(l.more ?? {}), frames: l.pics.map((s) => s.map((p) => [...(p.at as number[]), p.w, p.h, Math.round(p.ax), Math.round(p.ay)])) }]));
writeFileSync(`${DIR}${FILE}.json`, JSON.stringify({ sheet: `${FILE}-0.png`, density: 2, inks, lists }));
console.log(`${FILE}: ${all.length} pictures, sheet ${WIDE} x ${tall}, ${((WIDE * tall) / 1048576).toFixed(2)} MB of dots`);
}
// (three parts, so that no more is held than is shown: the pane's pieces, whatever her word; and what she burns, freezes or strikes with)
const PANES = ['ward', 'splinters', 'shove'], of = (own: boolean): Lists => Object.fromEntries(Object.entries(LISTS).filter(([n]) => PANES.includes(n) === own));
lay('cleric_anew_fx', of(true), ELEMENTS); lay('cleric_anew_fx_fire', of(false), ['light', 'ember']); lay('cleric_anew_fx_frost', FROST, ['frost']); lay('cleric_anew_fx_storm', STORM, ['storm']);
