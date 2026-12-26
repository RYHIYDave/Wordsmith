// THE RAT KING AS A PILE, BAKED: every picture he is made of in the game, one byte a dot, on sheets:  node --import tsx
// tools/bake_ratking_pile.ts <godot/assets/ratking_pile> [peek.png's raw]. He is no picture of his own: some fifty single rats, each set in
// its place by act2/ratking_heap.gd, and this is ONE RAT seen from every side, his little king, the knot, a jar, the crown.
//   pile.json: `at` name -> [x, y, w, h, ax, ay] (ax, ay: its point in it); `inks`: a row of colours for each coat.
//   NAMES: c<yaw><pitch><roll><head> it clings; r<yaw><pitch><frame> it runs; f<yaw><pitch><frame> it flies; b<yaw><frame> on its back; d<yaw><frame> it pulls;
//   ks, kh, kl, kr, kb, kc: the king (sits, shouts, looks round, runs, on his back, runs without his crown); n<yaw> the knot; j<i> a jar; w<i> the crown.
//   yaw: sixteenths round on the picture, 0 to the right, 4 toward the eye. pitch: 0 to 4: nose down 64 degrees, down 32, level, up 32, up 64. roll: 0 to 2: 42 degrees to its left, none, to its right.
import { writeFileSync, mkdirSync } from 'fs';
import { Heap, M, PXA, PXB, PXZ, RAMP_OF, V3, add, cross, crown, mul, norm, paint, place } from '../src/art/ratking_anew';
import { jar } from '../src/art/ratking_anew_body';
import { Coat, coatInks, knot, rider, trueRat } from '../src/art/ratking_pile';
const out = process.argv[2], W = 2560, L = 1.85, GEN = 4 as Coat, D = Math.PI / 180;
type P = { n: string; w: number; h: number; ax: number; ay: number; d: Uint8Array };
const all: P[] = [];
const take = (n: string, draw: (H: Heap) => void, R = 96): void => { const H = new Heap(); draw(H); const S = R * 2, p = paint(H, S, S, R, R, 1, { ground: false }); let a = S, b = -1, c = S, d = -1; for (let i = 0; i < S * S; i++) if (p.ix[i]) { const x = i % S, y = (i / S) | 0; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } if (a === 0 || c === 0 || b === S - 1 || d === S - 1) throw new Error('cut: ' + n); const w = b - a + 1, h = d - c + 1, q = new Uint8Array(w * h); for (let y = 0; y < h; y++) q.set(p.ix.subarray((c + y) * S + a, (c + y) * S + a + w), y * w); all.push({ n, w, h, ax: R - a, ay: R - c, d: q }); };
/** A frame that looks along yaw and pitch, rolled: [forward, left, up]. */
const frame = (yaw: number, pitch: number, roll: number): [V3, V3, V3] => { const f: V3 = [Math.cos(yaw) * Math.cos(pitch), Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch)], s0 = norm(cross([0, 0, 1], f)), u0 = cross(f, s0), u = add(mul(u0, Math.cos(roll)), s0, Math.sin(roll)); return [f, norm(cross(u, f)), u]; };
const PIT = [-64, -32, 0, 32, 64], ROLL = [42, 0, -42], hump = (x: number): number => 0.04 * Math.cos(x * 3.2);
const body = (H: Heap, F: [V3, V3, V3], o: Parameters<typeof trueRat>[4], bend = 0, lift = 0): void => { const [f, s, u] = F, Q = (x: number, z: number): V3 => add(add(mul(f, x * L), s, bend * (x + 0.05) * Math.abs(x + 0.05) * L), u, z * L); trueRat(H, [0.31, 0.16, 0, -0.2, -0.4].map(x => Q(x, hump(x) + (x > 0.2 ? lift : 0))), u, L, { coat: GEN, seed: 3, tail: null, ...o }); };
for (let y = 0; y < 16; y++) {
  const a = y / 16 * Math.PI * 2;
  for (let p = 0; p < 5; p++) {
    for (let r = 0; r < 3; r++) { const F = frame(a, PIT[p] * D, ROLL[r] * D), [f, s, u] = F; [[norm(add(f, u, 0.2)), 0.08], [norm(add(f, u, 0.32)), 0.75], [norm(add(add(f, s, 0.95), u, 0.28)), 0.6], [norm(add(add(f, s, -0.95), u, 0.28)), 0.6]].forEach(([h, o], i) => take(`c${y}.${p}.${r}.${i}`, H => body(H, F, { legs: 'cling', head: h as V3, open: o as number }, i > 1 ? (i === 2 ? 0.25 : -0.25) : 0, 0.05))); }
    for (let i = 0; i < 6; i++) take(`r${y}.${p}.${i}`, H => { const ph = i / 6, st = Math.sin(ph * 6.283) * 0.03, F = frame(a, PIT[p] * D, 0), [f, , u] = F, Q = (x: number, z: number): V3 => add(mul(f, x * L), u, z * L); trueRat(H, [Q(0.3, 0.03), Q(0.16, 0.035 - st), Q(0, 0.05 + st), Q(-0.2, 0.05 + st), Q(-0.42, 0)], u, L, { coat: GEN, seed: 3, legs: 'run', run: ph, open: 0.1, tail: null, head: norm(add(f, u, 0.05)) }); });
    for (let i = 0; i < 2; i++) take(`f${y}.${p}.${i}`, H => { const F = frame(a, PIT[p] * D, (i ? 14 : -14) * D); body(H, F, { legs: 'air', open: 0.8 - i * 0.2, head: norm(add(F[0], F[2], 0.12)) }, i ? 0.12 : -0.12); });
  }
  for (let i = 0; i < 2; i++) { take(`b${y}.${i}`, H => { const F = frame(a, 0, 0), [f, s] = F, Q = (x: number, z: number): V3 => add(mul(f, x * L), [0, 0, 1], z * L); trueRat(H, [Q(0.3, 0.02), Q(0.15, 0), Q(-0.05, 0), Q(-0.25, 0.01), Q(-0.42, 0.02)], norm(add(add([0, 0, -1], s, i ? 0.3 : -0.3), [0, 1, 0], 0.3)), L, { coat: GEN, seed: 3 + i, legs: 'air', open: 0.5 }); });
    take(`d${y}.${i}`, H => { const F = frame(a, 0, 0), [f] = F, Q = (x: number, z: number): V3 => add(mul(f, (x + i * 0.02) * L), [0, 0, 1], z * L); trueRat(H, [Q(0.33, -0.03), Q(0.19, -0.05), Q(0.02, -0.01), Q(-0.18, 0.04 + i * 0.015), Q(-0.38, 0.06)], [0, 0, 1], L, { coat: GEN, seed: 3, legs: 'dig', open: 0.75, tail: null, head: norm(add(f, [0, 0, 1], 0.12 + i * 0.12)) }); }); }
  const f: V3 = [Math.cos(a), Math.sin(a), 0]; for (const [k, d] of [['ks', 'sit'], ['kh', 'shout'], ['kl', 'look'], ['kb', 'back']] as const) take(`${k}${y}`, H => rider(H, [0, 0, 0], { do: d, f }), 120);
  for (let i = 0; i < 6; i++) { take(`kr${y}.${i}`, H => rider(H, [0, 0, 0], { do: 'run', run: i / 6, f }), 120); take(`kc${y}.${i}`, H => rider(H, [0, 0, 0], { do: 'run', run: i / 6, f, crown: false }), 120); }
  take(`n${y}`, H => knot(H, [0, 0, 0], 0.98, norm([Math.cos(a), Math.sin(a), 0.5]), [], 1));
}
for (let i = 0; i < 8; i++) take(`j${i}`, H => { const a = i / 8 * 6.283, up = i < 4 ? 0.9 : 0.12; jar(H, mul(norm([Math.cos(a), Math.sin(a), up]), -0.29), norm([Math.cos(a), Math.sin(a), up]), 0.62); });
for (let i = 0; i < 4; i++) take(`w${i}`, H => crown(H, [0, 0, 0], norm([[0, 0, 1], [0.5, 0.2, 1], [-0.3, 0.75, 0.5], [0.9, 0.3, 0.3]][i] as unknown as V3), [1, 0.3, 0], 0.235));
// packed by rows of like height, on one sheet
all.sort((p, q) => q.h - p.h || q.w - p.w); let x = 0, y = 0, rh = 0; const at: Record<string, number[]> = {}, spots: [P, number, number][] = [];
for (const p of all) { if (x + p.w + 1 > W) { x = 0; y += rh + 1; rh = 0; } spots.push([p, x, y]); at[p.n] = [x, y, p.w, p.h, p.ax, p.ay]; rh = Math.max(rh, p.h); x += p.w + 1; }
const Hh = y + rh, sheet = Buffer.alloc(W * Hh); for (const [p, X, Y] of spots) for (let j = 0; j < p.h; j++) Buffer.from(p.d.buffer, p.d.byteOffset + j * p.w, p.w).copy(sheet, (Y + j) * W + X);
const hx = (c: readonly number[]): string => c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), inks = ([0, 1, 2, 3] as Coat[]).map(c => { const row = Array<string>(256).fill('000000'), C = coatInks(c); for (let m = 0; m <= M.FurL; m++) for (let t = 0; t < 7; t++) row[place(m as M, t)] = hx(m >= M.FurB ? C[m - M.FurB][t] : RAMP_OF(m as M)[t]); row[255] = '542242'; return row; });
mkdirSync(out, { recursive: true }); writeFileSync(`${out}/pile.json`, JSON.stringify({ w: W, h: Hh, at, inks, L, px: [PXA, PXB, PXZ] })); writeFileSync(`${out}/pile.raw`, sheet); console.log(all.length, 'pictures', W, Hh, (W * Hh / 1048576).toFixed(1), 'MB', 'last ink', place(M.FurL, 6));
