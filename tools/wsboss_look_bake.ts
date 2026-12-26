// WHAT HIS WORDS MAKE, BAKED (src/art/wsboss_look.ts):  npx tsx tools/wsboss_look_bake.ts     godot/assets/act3/ws_look.png and .json: {name: [[x, y, w, h, ax, ay], ...]}, a picture each,
// two dots to a game pixel, its anchor its floor point (or its middle, for what flies); moved, grown and thrown live (godot/scripts/act3/ws_anew_paint.gd), never in his own pictures.
import { writeFileSync } from 'node:fs';
import { ASH, paintWn } from '../src/art/wsboss_anew';
import { WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { FIRE1, HOT7, LAMP5, WORD7 } from '../src/art/wsboss_anew';
import { HEAT7, ICE7, ROCK7, ROT7, SAC7, core, crusher, crystal, great, lampOf, slab, stone, trap, tree } from '../src/art/wsboss_look';
import { Solid7, along, paint7 } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import { mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { BURST_X, BURST_Y, LEFT, SIGN_HEATS, SIGN_SIZES, climbing, paintBurst } from '../src/art/wsboss_end';
import { RUNE_WORDS, burningSign, paintBall, paintCloud, paintRune, paintStone, rowsOf, strokeOrder } from '../src/art/wsboss_runes';
import { bank, crest, snowrock, spike, puff, tower } from '../src/art/wsboss_masses';
import { MELD_GLYPH } from '../src/render/melds3';
import { SIGN_NAMES } from '../src/art/wsboss_signs';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';
const ASH_AT = 98 / 30;
const TAU = Math.PI * 2, T: Record<string, ((b: Solid7) => void)[]> = {}, view = EIGHT_VIEW.side;
const seq = (n: number, f: (b: Solid7, i: number, u: number) => void): ((b: Solid7) => void)[] => Array.from({ length: n }, (_, i) => (b: Solid7) => f(b, i, i / n));
// (Power's hammer, upright: its haft straight up, the top of its head first: hung in the air, falling, down, each glowing more)
T.ham = [0.45, 1].map((h) => (b: Solid7) => { crusher(b, h); const c = Math.cos(-0.5), s = Math.sin(-0.5), turn = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; for (const q of b.tris) { (q as { p: unknown }).p = q.p.map(turn); (q as { n: V3 }).n = turn(q.n); } });
const burnt = (b: Solid7): void => { b.bulb = { at: [-18, 6, 26], r: 34, k: 1.6, ramp: LAMP5 }; }, cold = (b: Solid7): void => { b.bulb = { at: [20, 24, 6], r: 40, k: 1.0, ramp: lampOf('frost') }; };
for (let v = 0; v < 4; v++) { T[`met${v}`] = seq(5, (b, _i, u) => { stone(b, [0, 0, 0], [15, 19, 12, 22][v], v, ROCK7, 1, norm([-0.45, 0, 0.9]), HEAT7, u * TAU); burnt(b); }); }
T.hail = seq(6, (b, i) => { stone(b, [0, 0, 0], [6, 9, 13][i % 3], (i % 3) + 11, ICE7, 0, [0, 0, 1], HEAT7, i > 2 ? 2 : 0); b.bulb = { at: [-8, 8, 14], r: 24, k: 0.8, ramp: lampOf('frost') }; });
// (a trap: shut and small as it grows; laid open; swelling; snapped over)
const pod = (b: Solid7, u: number, k: number): void => { const m = b.stuff({ ramp: SAC7, gain: 1.2, lift: 0.02, takes: 0, glows: true }), t = b.stuff({ ramp: ROT7, gain: 1.5, lift: 0.1, edge: true }), c = Math.cos(u * TAU), s = Math.sin(u * TAU), R = (v: V3): V3 => mul([v[0] * c - v[2] * s, v[1], v[0] * s + v[2] * c], k); b.ball('sac', m, [0, 0, 0], [6 * k, 0, 0], [0, 5 * k, 0], [0, 0, 6 * k], 5, 8); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.loft(`t${i}`, t, along([{ p: R([Math.cos(a) * 4, Math.sin(a) * 4, -4]), x: 1.6 * k, y: 1.6 * k }, { p: R([Math.cos(a) * 7, Math.sin(a) * 7, 2]), x: 1.2 * k, y: 1.2 * k }, { p: R([Math.cos(a) * 5, Math.sin(a) * 5, 9]), x: 0.2, y: 0.2 }], [0.1, 0.2, 1], 5), {}); } };
T.pod = seq(5, (b, _i, u) => pod(b, u, 1));
for (let v = 0; v < 4; v++) T[`tree${v}`] = [1, -1].map((s) => (b: Solid7) => tree(b, [74, 56, 40, 92][v], [0.28, 0.2, 0.3, 0.16][v] * s, [0, 2, 4, 5][v]));
interface Pic { name: string; i: number; w: number; h: number; ax: number; ay: number; d: Buffer }
const pics: Pic[] = [];
for (const [name, L] of Object.entries(T)) L.forEach((f, i) => {
  const b = new Solid7(); b.fire = FIRE1; f(b);
  const st0 = stage(view, 0, 0, { w: 8, h: 8 }); let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, d = paint7(b, stage(view, ax, ay, { w: W, h: H }), [], W, H, null, null, HOT7).px.d;
  let l = W, r = 0, t = H, m = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); }
  const w = r - l + 1, h = m - t + 1, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + ((t + y) * W + l) * 4, w * 4).copy(o, y * w * 4);
  pics.push({ name, i, w, h, ax: ax - l, ay: ay - t, d: o });
});
// (his end: the burst in eight pictures; his own signs, six by three sizes by four heats, going out; and where the sixty hang)
const flat = (name: string, i: number, p: { w: number; h: number; d: ArrayLike<number> }, ax: number, ay: number): void => { let l = p.w, r = 0, t = p.h, m = 0; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); m = Math.max(m, y); } const w = r - l + 1, h = m - t + 1, o = Buffer.alloc(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w * 4; x++) o[y * w * 4 + x] = p.d[((t + y) * p.w + l) * 4 + x]; pics.push({ name, i, w, h, ax: ax - l, ay: ay - t, d: o }); };
for (let i = 0; i < 8; i++) flat('burst', i, paintBurst((i + 0.6) / 8), BURST_X, BURST_Y);
// (his five words as he writes them, bare symbols: twelve pictures of the writing, four of its burning; his shade's the same, greater; each meld's own symbol, in the colours of its two words)
RUNE_WORDS.forEach((w) => { const n = strokeOrder(rowsOf(w)).length; for (const [pre, K] of [['r_', 5], ['q_', 8]] as const) for (let i = 0; i < 16; i++) { const p = paintRune(w, K, i < 12 ? (n * (i + 1)) / 12 : Infinity, i % 4).px; flat(pre + w, i, p, p.w / 2, p.h / 2); } });
const mixed = (a: string, b: string): readonly (readonly [number, number, number])[] => { const A = WORD7[a as 'flame'], B = WORD7[b as 'flame']; return A.map((c, i) => (i % 2 ? B[i] : c) as readonly [number, number, number]); };
for (const [id, a, b] of [['eruption', 'power', 'flame'], ['hailstorm', 'frost', 'lightning'], ['avalanche', 'power', 'frost'], ['thunder', 'power', 'lightning'], ['blight', 'power', 'poison'], ['scald', 'flame', 'frost'], ['wildfire', 'flame', 'lightning'], ['fumes', 'flame', 'poison'], ['frostbite', 'frost', 'poison'], ['contagion', 'lightning', 'poison']] as const) for (let i = 0; i < 3; i++) { const p = paintRune(id, 7, Infinity, i, mixed(a, b) as never, MELD_GLYPH[id]).px; flat('m_' + id, i, p, p.w / 2, p.h / 2); }
// (Poison's rune stones sunk in the floor: asleep, throbbing, flaring; burst. What bursts out of them)
[[0, 0], [0.35, 0], [0.7, 0], [1, 0], [1, 0.5], [1, 1]].forEach(([q, f], i) => { const p = paintStone(27, q, f, i % 2); flat('pstone', i, p, p.w / 2, p.h / 2); }); { const p = paintStone(27, 0, 0, 0, 1); flat('pstone', 6, p, p.w / 2, p.h / 2); }
for (let i = 0; i < 8; i++) { const R = 80, p = paintCloud(R, (i + 0.7) / 8, 1, undefined, 0.88); flat('pcloud', i, p, p.w / 2, p.h - R * 0.3); }
// (what his words heap up: puffs of steam, the head of an avalanche, drifts, a storm's towers)
for (let q = 0; q < 6; q++) for (let i = 0; i < 4; i++) { const p = puff(q, i / 4); flat('puff' + q, i, p, p.w / 2, p.h * 0.89); }
for (let q = 0; q < 2; q++) for (let i = 0; i < 6; i++) { const p = crest(q, i / 6); flat('crest' + q, i, p, p.w / 2, p.h - 20); }
for (let i = 0; i < 3; i++) { const p = bank(i), t = tower(i); flat('bank', i, p, p.w / 2, p.h - 9); flat('tower', i, t, t.w / 2, t.h - 14); }
// (the dead boar as ash, from each of his eight sides, its tusks by themselves: the wind takes it)
['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side'].forEach((side, i) => { for (const part of [1, 2]) { ASH.part = part; const m = WN_MOVES.fall, p = paintWn(frameOf(m, Math.round(ASH_AT * m.fps)), EIGHT_VIEW[side as 'front']); flat(part === 1 ? 'ash' : 'ashtusk', i, p.px, p.ax, p.ay); } ASH.part = 0; });
// (Frost's spikes: five heights, leaning left and right, more and less; the avalanche's boulders)
[30, 42, 54, 66, 78].forEach((h, k) => [-0.34, 0.34, -0.12, 0.12].forEach((l, i) => { const p = spike(h, l, k * 4 + i); flat('spike' + k, i, p, p.w / 2, p.h - 6); }));
for (let i = 0; i < 3; i++) { const p = snowrock(i); flat('crag', i, p, p.w / 2, p.h - 7); }
// (Lightning's great ball, at rest and swelling)
for (let q = 0; q < 2; q++) for (let i = 0; i < 5; i++) { const p = paintBall(40, i, q * 0.8); flat('ball' + q, i, p, p.w / 2, p.h / 2); }
// (his end: the bolts that climb him, behind and before)
for (let q = 0; q < 2; q++) for (let i = 0; i < 6; i++) { const p = climbing(i / 5 + 0.01, 1, !!q); flat('climb' + q, i, p, 60, 132); }
SIGN_NAMES.forEach((n, k) => SIGN_SIZES.forEach((z, s) => SIGN_HEATS.forEach((q, i) => { const p = burningSign(n, z, q, i); flat(`sign${k}_${s}`, i, p, p.w / 2, p.h / 2); })));
const SW = 2048, out: Record<string, number[][]> = { left: LEFT.map((q) => q.map((v) => Math.round(v * 1000) / 1000)) }, at: [Pic, number, number][] = []; let x = 0, y = 0, row = 0;
for (const p of [...pics].sort((a, b) => b.h - a.h)) { if (x + p.w > SW) { x = 0; y += row + 1; row = 0; } at.push([p, x, y]); (out[p.name] ??= [])[p.i] = [x, y, p.w, p.h, p.ax, p.ay]; x += p.w + 1; row = Math.max(row, p.h); }
const SH = y + row, s = Buffer.alloc(SW * SH * 4); for (const [p, X, Y] of at) for (let j = 0; j < p.h; j++) p.d.copy(s, ((Y + j) * SW + X) * 4, j * p.w * 4, (j + 1) * p.w * 4);
// (one byte a dot, each a place in a list of 255 colours, as he is himself: the commonest, then those furthest from any that is in)
const v = new Uint32Array(s.buffer, s.byteOffset, SW * SH), many = new Map<number, number>(); for (const c of v) if (c >>> 24) many.set(c, (many.get(c) ?? 0) + 1);
const far = (p: number, q: number): number => ((p & 255) - (q & 255)) ** 2 + (((p >> 8) & 255) - ((q >> 8) & 255)) ** 2 * 1.4 + (((p >> 16) & 255) - ((q >> 16) & 255)) ** 2 + ((p >>> 24) - (q >>> 24)) ** 2;
const cols = [...many].sort((p, q) => q[1] - p[1]).map(([c]) => c), INK = cols.slice(0, 180), near = new Map<number, number>(); for (const c of cols.slice(180)) { if (INK.length >= 255) break; if (Math.min(...INK.map((q) => far(c, q))) > 260) INK.push(c); }
for (const c of cols) near.set(c, INK.reduce((p, q, i) => (far(c, q) < far(c, INK[p]) ? i : p), 0) + 1);
const g8 = new Uint8Array(SW * SH); v.forEach((c, i) => { if (c >>> 24) g8[i] = near.get(c)!; });
const ink = Buffer.alloc(256 * 4); INK.forEach((c, i) => ink.writeUInt32LE(c, (i + 1) * 4));
const png = encodeGrey(SW, SH, g8); writeFileSync('godot/assets/act3/ws_look_ink.png', encodePng(256, 1, ink)); writeFileSync('godot/assets/act3/ws_look.png', png); writeFileSync('godot/assets/act3/ws_look.json', `${JSON.stringify(out)}\n`);
console.log(`${pics.length} pictures on ${SW} x ${SH}, ${cols.length} colours: ${((SW * SH) / 1e6).toFixed(1)} MB held, ${(png.length / 1e6).toFixed(2)} MB on disk`);
