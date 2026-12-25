// WHAT HIS NEW FIGHT HAS ABOUT IT, BAKED (godot/scripts/flesh_fight_fx.gd): his bodies, the hand that walks, the dead of his ring, the heart, the rib.
//   npx tsx tools/flesh_fight_props.ts            -> godot/assets/fx/fleshfight.png (one byte a dot), fleshfight_ink.png, fleshfight.json
//     and fleshfight2.png: what only his first two acts have (the hand that walks, the ring's dead, the rib he throws): let go of as the third begins
//     {films: {name: [first picture, how many]}, pics: [[x, y, w, h, from its point, from its point], ...], second: [the films on the second sheet]}
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { deadArm } from '../src/art/fleshmancer_anew';
import { boneOf, greatHand, greatRib, limb, paintProp, walkingHand } from '../src/art/fleshmancer_fight';
import type { PropStuffs } from '../src/art/fleshmancer_fight';
import { ramp7 } from '../src/art/anew_solid';
import type { Solid7 } from '../src/art/anew_solid';
import { ROBED_PALETTE, paintRobed } from '../src/art/fleshmancer_dead_anew';
import { HOW, STAND, build, solve } from '../src/art/dead_bones';
import type { Pose } from '../src/art/dead_bones';
import { paint } from '../src/art/dead_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { hash } from '../src/art/kit';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';
import { encodeGrey } from './png_grey';

const SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const;  // round, as the way it faces turns
type Pic = { px: Px; ax: number; ay: number };
const films: Record<string, Pic[]> = {};
const C = { w: 320, h: 300, ax: 160, ay: 210 };
const prop = (side: keyof typeof EIGHT_VIEW, make: (b: Solid7, m: PropStuffs) => void, rim = true): Pic => ({ px: paintProp(C, EIGHT_VIEW[side], make, rim).px, ax: C.ax, ay: C.ay });
const smooth = (k: number): number => { const v = Math.max(0, Math.min(1, k)); return v * v * (3 - 2 * v); };

// --- his bodies: three, lying; one of them got up by itself, a hand out of its back; one smashed; what is left of it
const robe = (h: number) => (b: Solid7, m: PropStuffs): void => {
  // (cloth with nobody in it: folds of it across one another, torn at both ends, no two alike; the cult's violet)
  const wool = b.stuff({ ramp: ramp7('#150a2a', '#241244', '#40206a', '#59318e', '#6e4498', '#8f62bd', '#b48ad8'), gain: 1.3, lift: 0.02, edge: true, whole: 4 });
  const F = [[-4, -11, 0.2, 44, 7], [3, 9, -0.25, 40, 8], [-3, 0, 0.08, 54, 8.5], [8, -5, 0.5, 30, 6], [-13, 6, -0.6, 26, 6]] as const;
  F.forEach(([cx, cy, tilt, long, wide], i) => {
    const c = Math.cos(tilt), q = Math.sin(tilt), P = (u: number, v: number, z: number): V3 => [cx + c * u * long * 0.5 - q * v * wide, cy + q * u * long * 0.5 + c * v * wide, z];
    b.loft(`fold${i}`, wool, [-1, -0.55, -0.1, 0.4, 0.8, 1].map((u, j) => { const w = [0.55, 0.9, 1, 0.95, 0.8, 0.35][j] * (0.85 + 0.3 * hash(i, j, 4)), top = h * [0.25, 0.8, 1, 0.9, 0.55, 0.2][j] * (0.7 + 0.5 * hash(j, i, 2)) + 0.5 * i + 0.4, k = 0.12 * (hash(i, j, 8) - 0.5); return [P(u, -w, 0), P(u + k, -w * 0.45, top), P(u, w * 0.2, top * 0.62), P(u - k, w * 0.6, top * 0.9), P(u, w, 0)]; }), { open: true, dk: (_r, j) => (j % 2 ? 0.05 : -0.06) });
  });
  b.loft('sash', m.trim, [[[-20, -4, h * 0.8 + 2], [-19, -8, h * 0.8 + 2]], [[-6, 1, h + 3.4], [-6, -3, h + 3.4]], [[6, -2, h + 3], [7, -6, h + 3]], [[21, 5, h * 0.4 + 1], [22, 1, h * 0.4 + 1]]], { open: true });
};
for (let i = 0; i < 3; i++) {
  films[`lie${i}`] = [{ ...paintRobed(i, 0), ax: 100, ay: 150 }];
  // (12 pictures a second: nine tenths of a second and a little)
  films[`swell${i}`] = Array.from({ length: 12 }, (_, k) => {
    const u = k / 11, body = paintRobed(i, 0.85 + 1.15 * smooth(u * 1.3)).px, g = smooth((u - 0.4) / 0.5), sh = u * 40;
    const hand = g > 0.02 ? prop('front', (b, m) => { limb(b, 'fa', m.wax, [[0, 0, -6], [-2, 2, 6 + 16 * g], [0, Math.sin(sh) * 1.5, 14 + 26 * g]], [8, 9.5, 6.4], [1, 0, 0], 3, 8); greatHand(b, 'fh', { wax: m.wax, bone: m.bone }, { w: [0, Math.sin(sh) * 1.5, 12 + 26 * g], d: [0.15, 0.1, 1], n: [-0.8, 0.8, 0], big: 17, curl: 0.7 - 0.6 * g, spread: 1.2, side: 1 }); }) : null;
    const px = { ...body } as Px, d = new Uint8ClampedArray(320 * 300 * 4);
    const put = (p: Pic, dx: number): void => { for (let y = 0; y < p.px.h; y++) for (let x = 0; x < p.px.w; x++) { const s = (y * p.px.w + x) * 4, X = x - p.ax + C.ax + dx, Y = y - p.ay + C.ay; if (p.px.d[s + 3] && X >= 0 && Y >= 0 && X < C.w && Y < C.h) d.set(p.px.d.subarray(s, s + 4), (Y * C.w + X) * 4); } };
    if (hand) put(hand, 7);
    put({ px: body, ax: 100, ay: 150 }, Math.round(Math.sin(sh) * 1.2));
    return { px: { ...px, w: C.w, h: C.h, d } as unknown as Px, ax: C.ax, ay: C.ay };
  });
}
films.smash = Array.from({ length: 9 }, (_, k) => prop('front', (b, m) => {
  const t = k / 15; robe(9 * (1 - 0.6 * smooth(k / 5)) + 1.5)(b, m);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.4, v = 60 + 50 * hash(i, 2, 2), z = 6 + (95 + 60 * hash(i, 4, 1)) * t - 260 * t * t, w = t * (9 + 5 * hash(i, 1, 1)) + i, c: V3 = [Math.cos(a) * v * t, Math.sin(a) * v * t, Math.max(1.5, z)], L = 4 + 3 * hash(i, 7, 7), u: V3 = [Math.cos(w) * L, Math.sin(w * 0.7) * L, z > 1.5 ? Math.sin(w) * L : 0]; boneOf(b, `b${i}`, m.old, [c[0] - u[0], c[1] - u[1], c[2] - u[2]], [c[0] + u[0], c[1] + u[1], c[2] + u[2]], 1.1, 1.6); }
}));
films.rag = [prop('front', robe(3.5))];

// --- the hand that walks, from its eight sides
SIDES.forEach((side, si) => {
  films[`run${si}`] = Array.from({ length: 8 }, (_, k) => prop(side, (b, m) => walkingHand(b, m, 29, (k / 8) * Math.PI * 2)));
  // (it rears, and comes down with its two foremost fingers)
  films[`claw${si}`] = [0.15, 0.5, 0.85, 1.0, 1.02, 0.0, 0.0, 0.12].map((up, k) => prop(side, (b, m) => walkingHand(b, m, 29, 1.2 + k * 0.1, up)));
});
films.crushed = [0, 1, 2].map((k) => prop('front', (b, m) => { greatHand(b, 'h', { wax: m.wax, bone: m.bone }, { w: [-16, -6, 5 - k], d: [1, 0.3, 0], n: [0, 0, 1], big: 28, curl: [0.1, 0.3, 0.0, 0.5], spread: 1.9, thumb: 0, side: 1 }); limb(b, 'w', m.wax, [[-34, -12, 5], [-24, -8, 5], [-15, -6, 5]], [8, 8, 7], [0, 0, 1], 2, 6); for (let i = 0; i < 3 - k; i++) limb(b, `q${i}`, m.wax, [[-20 + i * 16, 18 - i * 14, 6 + 14 * (2 - k)], [-16 + i * 16, 20 - i * 14, 8 + 14 * (2 - k)], [-11 + i * 16, 19 - i * 14, 6 + 14 * (2 - k)]], [1.5, 4, 1.5], [0, 0, 1], i, 5); }));

// --- the dead of his ring, their arms out to either side, at a tread; and one lying
const dead = (P: Partial<Pose>, deg: number, n: 0 | 1 | 2): Pic => {
  const Q = { ...STAND, has: 0, ...P } as Pose, o = build(solve(Q, 'skeleton'), { who: 'skeleton', n }, HOW(Q)), c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180), R = (v: V3): V3 => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  for (const t of o.tris) { t.p = t.p.map((v) => R(v as V3)) as never; t.n = R(t.n as V3) as never; }
  for (const m of o.marks) m.p = R(m.p as V3) as never;
  o.lamps = o.lamps.map((v) => R(v as V3)) as never;
  const p = paint(o, 0, true), d = new Uint8ClampedArray(200 * 190 * 4);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const k = p.d[y * p.w + x], X = x + p.x + 100, Y = y + p.y + 150; if (k && X >= 0 && Y >= 0 && X < 200 && Y < 190) d.set(ROBED_PALETTE[k], (Y * 200 + X) * 4); }
  return { px: { w: 200, h: 190, d } as unknown as Px, ax: 100, ay: 150 };
};
for (let si = 0; si < 8; si++) films[`link${si}`] = Array.from({ length: 6 }, (_, k) => { const a = (k / 6) * Math.PI * 2, f = 7 * Math.sin(a), up = (v: number): number => 2.4 + 5 * Math.max(0, v); return dead({ hip: [0, 0, -1 + 0.8 * Math.cos(2 * a)], hips: [6, 4 * Math.sin(a), 0], chest: [16, -4 * Math.sin(a), 0], head: [-26, 0, 8 * Math.sin(a)], jaw: 24 + 10 * Math.cos(a), handR: [5, -19, 27], handL: [5, 19, 27], footR: [f, -5, up(Math.cos(a))], footL: [-f, 5, up(-Math.cos(a))], glow: 2 }, si * 45, (si % 3) as 0 | 1 | 2); });
films.fell = [dead({ hip: [-5, 0, -12], chest: [-30, 0, 10], head: [-30, 20, 0], handR: [-14, -24, 14], handL: [-8, 26, 30], jaw: 50, footR: [8, -8, 2.4], footL: [12, 8, 2.4] }, 20, 1), dead({ hip: [0, 0, -20], hips: [70, 10, 0], chest: [20, 0, 0], head: [10, 20, 0], handR: [28, -14, 3], handL: [26, 16, 3], jaw: 40, glow: 0, footR: [-18, -6, 3], footL: [-16, 7, 3] }, 30, 0)];

// --- the rib: flying, thirty-two ways round (the way it goes on the floor); standing; broken
films.spear = Array.from({ length: 32 }, (_, k) => { const a = (k / 32) * Math.PI * 2, u: V3 = [Math.cos(a), Math.sin(a), 0], P = (x: number, z: number): V3 => [u[0] * x, u[1] * x, z]; return prop('front', (b, m) => { greatRib(b, 'r', m.bone, [P(-42, 24), P(-22, 39), P(10, 42), P(50, 28)], 4.4, [0, 0, 1]); }); });
const chips = (b: Solid7, m: PropStuffs): void => { for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, r = 8 + 4 * hash(i, 2, 5); b.block(`s${i}`, m.stone, [Math.cos(a) * r, Math.sin(a) * r, 2], [3 + 2 * hash(i, 3, 3), 1, 1.5], [-1, 3, 0], [-1, 0, 2]); } };
films.planted = [prop('front', (b, m) => { greatRib(b, 'r', m.bone, [[-46, -20, 54], [-42, -18, 68], [-22, -9, 58], [-4, -2, 27], [4, 2, -8]], 5, [0, 1, 0], 14, 0.4); chips(b, m); })];
films.broken = [prop('front', (b, m) => { greatRib(b, 'r', m.bone, [[-8, -4, 22], [-4, -2, 10], [4, 2, -8]], 5, [0, 1, 0], 6, 0.8); greatRib(b, 'q', m.bone, [[-2, 34, 5], [-22, 26, 9], [-44, 10, 4]], 4.6, [0, 0, 1], 8, 0.5); chips(b, m); })];
films.lump = [0, 1, 2, 3].map((i) => prop('front', (b, m) => limb(b, 'l', m.wax, [[-5, 0, 4], [0, 1, 6], [6, -1, 4]], [2, 4.6 + (i % 2), 2], [0, 0, 1], i * 3, 6)));
void deadArm;

// --- laid on one sheet, in one list of colours
const all: { n: string; w: number; h: number; ox: number; oy: number; d: Uint32Array }[] = [], out: Record<string, [number, number]> = {}, count = new Map<number, number>();
for (const [n, L] of Object.entries(films)) {
  out[n] = [all.length, L.length];
  for (const p of L) {
    const { w, h } = p.px, v = new Uint32Array(p.px.d.buffer.slice(p.px.d.byteOffset, p.px.d.byteOffset + w * h * 4)); let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x] >>> 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x0 === 0 || y0 === 0 || x1 === w - 1 || y1 === h - 1) console.log('CUT', n);
    const W = x1 - x0 + 1, H = y1 - y0 + 1, d = new Uint32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = v[(y + y0) * w + x + x0]; d[y * W + x] = c; if (c >>> 24) count.set(c, (count.get(c) ?? 0) + 1); }
    all.push({ n, w: W, h: H, ox: x0 - p.ax, oy: y0 - p.ay, d });
  }
}
const cols = [...count].sort((a, b) => b[1] - a[1]).map(([c]) => c), INK = cols.slice(0, 255), near = new Map(INK.map((c, i) => [c, i + 1]));
const dist = (a: number, b: number): number => [0, 8, 16].reduce((s, k) => s + (((a >>> k) & 255) - ((b >>> k) & 255)) ** 2, 0);
for (const c of cols.slice(255)) near.set(c, INK.reduce((p, q, i) => (dist(c, q) < dist(c, INK[p]) ? i : p), 0) + 1);
const STAYS = /^(lie|swell|smash|rag|lump)/, second = Object.keys(films).filter((n) => !STAYS.test(n)), pics: number[][] = [], D = 'godot/assets/fx/';
let held = 0;
for (const [file, mine] of [['fleshfight', (n: string) => STAYS.test(n)], ['fleshfight2', (n: string) => !STAYS.test(n)]] as const) {
  const order = all.map((_, i) => i).filter((i) => mine(all[i].n)).sort((a, b) => all[b].h - all[a].h), W = file === 'fleshfight' ? 512 : 2048;
  let x = 0, y = 0, row = 0;
  for (const i of order) { const p = all[i]; if (x + p.w > W) { x = 0; y += row + 1; row = 0; } pics[i] = [x, y, p.w, p.h, p.ox, p.oy]; x += p.w + 1; row = Math.max(row, p.h); }
  const H = y + row, sheet = new Uint8Array(W * H);
  for (const i of order) { const p = all[i], [X, Y] = pics[i]; for (let q = 0; q < p.h; q++) for (let r = 0; r < p.w; r++) { const c = p.d[q * p.w + r]; if (c >>> 24) sheet[(Y + q) * W + X + r] = near.get(c)!; } }
  writeFileSync(`${D}${file}.png`, encodeGrey(W, H, sheet)); held += W * H; console.log(file, W, H);
}
const ink = new Uint8Array(1024);
INK.forEach((c, i) => { for (let k = 0; k < 4; k++) ink[(i + 1) * 4 + k] = (c >>> (8 * k)) & 255; });
writeFileSync(`${D}fleshfight_ink.png`, encodePng(256, 1, Buffer.from(ink))); writeFileSync(`${D}fleshfight.json`, JSON.stringify({ films: out, pics, second }));
console.log(`${all.length} pictures, ${cols.length} colours, ${(held / 1e6).toFixed(2)} MB held`);
