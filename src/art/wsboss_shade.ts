// HIS SHADE, NOVEMBER'S, PAINTED RICHER (“I take it back, I like the old shade better”): the very figure, bone for bone and solid for solid (endless_boss.ts shadeShapes, paintShade): a tall thin man in a coat and a
// long flaring cloak, on two whole legs in boots, his staff planted. What is new is the paint: the body in four tones of dark wine with the folds of coat and cloak drawn, nearly solid; hair and beard in five;
// one edge of light down the side the light comes from; two burning eyes under the iron band; in the ring his own rune in clear strokes. Fine lines of the floor run up through him (`lines`; in the
// game his shader moves them: godot/scripts/act3/ws_anew_shade.gd).
import { Px } from '../engine/px';
import type { RGB } from './anew_solid';
import { ramp7 } from './anew_solid';
import { FOOT_OVER, SHADE_CANVAS, SHADE_INKS, footBones, footStandAt, mixLook, shadeBones, shadeShapes, shadeSolve } from './endless_boss';
import type { Look } from './endless_boss';
import { MELD_N, WN_MOVES, momentAt } from './wsboss_anew_moves';
import { hash } from './kit';
import { paintBits } from './new_mobs3';
import type { Bit } from './new_mobs3';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, mul } from './skeleton';
import type { Skeleton, V3 } from './skeleton';
import { SIGNS } from './wsboss_signs';

/** Its body (four tones and its seam), its light (hair, beard, hands: five, and the hottest). */
export const BODY7 = ramp7('#1c0614', '#340a26', '#5e123c', '#86194f', '#a82260', '#d63474', '#ff6a9c'), LIGHT7 = ramp7('#6a1238', '#a21f56', '#dc3f7c', '#ff6a9c', '#ff9cbc', '#ffcada', '#fff2ee');
const HOTTEST: RGB = [255, 250, 232] as unknown as RGB, GOLD: RGB = [255, 206, 120] as unknown as RGB;
const NAMES = Object.keys(SHADE_INKS), WHICH = new Map<string, [number, number]>();
NAMES.forEach((n, m) => (SHADE_INKS as unknown as Record<string, readonly string[]>)[n].forEach((c, i) => { if (!WHICH.has(c.toLowerCase())) WHICH.set(c.toLowerCase(), [m, i]); }));
const h2 = (n: number): string => n.toString(16).padStart(2, '0'), code = (c: string, id: number): string => { const w = WHICH.get(c.toLowerCase()) ?? [0, 2]; return `#${h2(0xc0 | w[0])}${h2(w[1])}${h2(id)}`; };
const c01 = (v: number): number => Math.max(0, Math.min(1, v));

// === IT IS THE HAMMER ARM OF THE FORGE (wsboss_anew_moves.ts MELD_N) =========================================================================================
// Its left fist closes on the second word high over them both; three times it brings it down on his, its whole back and both knees in it, leaning on its planted staff; then it rears back while what they made turns over
// him, and its fist falls once more, with his staff.
const sm = (v: number): number => { const k = c01(v); return k * k * (3 - 2 * k); };
/** A point of the picture (his own lengths, from his floor point) in the shade's own bones. */
const inIts = (p: V3): V3 => [(p[0] + 52) / 2.35, (p[1] + 10) / 2.35, (p[2] - 24) / 2.35];
/** How far over his open hand the middle of his word is; how far the middle of its own is from its fist, the picture's lengths. */
export const WORD_UP = 27, FIST_TO = 30;
/** How far its word still stands off his as each blow lands (the picture's lengths): each drives them further into one another. */
export const DRIVEN = [30, 17, 0] as const;
/** Where the middle of his word is at `t`. */
export const wordAt = (t: number, high: boolean): V3 => { const h = momentAt(WN_MOVES[high ? 'meldhigh' : 'hailstorm'], t).s.handL; return [h[0], h[1], h[2] + WORD_UP]; };
const S_CLOSE: Look = { ...FOOT_OVER, pitch: 2, bend: 0, hunch: 6, faceUp: 20, twist: 10 };
const S_UP: Look = { ...FOOT_OVER, pitch: -12, bend: -18, hunch: -2, faceUp: 4, twist: 30, lfp: 14, le: 24 };
const S_DOWN: Look = { ...FOOT_OVER, pitch: 27, bend: 36, hunch: 16, faceUp: 10, twist: -30, le: 6 };
const S_REAR: Look = { ...FOOT_OVER, pitch: -10, bend: -12, hunch: 0, faceUp: 6, twist: 6, le: 40 };
interface ShPose { L: Look; low: number; hand: V3 }
/** (its fist drawn up behind its head) */
const UP_AT: V3 = [-3, 9, 91], REAR_AT: V3 = [10, 21, 72];
function forgeAt(t: number, high: boolean): Partial<ReturnType<typeof footStandAt>> {
  const N = MELD_N, H = N.hits, rest: ShPose = { L: FOOT_OVER, low: 4, hand: [14, 11, 40] };
  const mix = (a: ShPose, b: ShPose, k: number): ShPose => ({ L: mixLook(a.L, b.L, k), low: a.low + (b.low - a.low) * k, hand: [a.hand[0] + (b.hand[0] - a.hand[0]) * k, a.hand[1] + (b.hand[1] - a.hand[1]) * k, a.hand[2] + (b.hand[2] - a.hand[2]) * k] });
  // (the blow lands where his word is: its fist behind and over it)
  const down = (i: number): ShPose => { const w = wordAt(H[i], high), q = inIts([w[0] - 12, w[1] + 2, w[2] + DRIVEN[i] * 0.86 + FIST_TO * 0.9]); return { L: mixLook(S_DOWN, S_CLOSE, high ? 0.45 : 0), low: high ? 6 : 13 + 2 * i, hand: q }; };
  const top = (i: number): ShPose => { const k = [1, 0.72, 1.12][i]; return mix(down(Math.max(0, i - 1)), { L: S_UP, low: -3, hand: UP_AT }, k); };
  const close: ShPose = { L: S_CLOSE, low: 1, hand: [12, 14, 84] }, two = 2 / 30;
  // (up, and open; there it closes on the word)
  let p = mix(rest, close, sm((t - 0.12) / 0.36));
  p = mix(p, top(0), sm((t - 0.58) / (H[0] - two - 0.05 - 0.58)));
  for (let i = 0; i < 3; i++) {
    const h = H[i];
    if (t > h - two) p = mix(top(i), down(i), Math.min(1, ((t - h + two) / two) ** 1.6));
    // (two pictures it stays in the blow, its weight still coming; then up again)
    if (t > h) { const on = c01((t - h) / two); p = { ...p, low: p.low + 2.5 * on, L: { ...p.L, bend: p.L.bend + 4 * on } }; if (i < 2) p = mix(p, top(i + 1), sm((t - h - two) / (H[i + 1] - two - 1 / 30 - h - two))); }
  }
  const rear: ShPose = { L: S_REAR, low: -1, hand: REAR_AT };
  if (t > N.one + two) p = mix(p, rear, sm((t - N.one - two) / 0.24));
  // (its arm goes up with his staff and comes down a picture after it)
  const w: ShPose = { L: S_UP, low: -3, hand: UP_AT }, fall: ShPose = { L: S_DOWN, low: 15, hand: inIts([64, 4, 52]) }, s = N.slam + 1 / 30;
  if (t > N.swing[0]) p = mix(p, w, sm((t - N.swing[0]) / (s - two - N.swing[0])));
  if (t > s - two) p = mix(w, fall, Math.min(1, ((t - s + two) / two) ** 1.6));
  const back = sm((t - s - 0.22) / 0.62), B0 = footStandAt(t);
  p = mix(p, rest, back);
  const b = footBones(p.L, p.low, t, 0) as Record<string, number>, out: Record<string, number | undefined> = { ...b, lhIn: 2, lhx: p.hand[0], lhy: p.hand[1], lhz: p.hand[2], rhIn: 2, rhx: 13, rhy: -25, rhz: 41 };
  // (a stride wider than it stands; and into its stand and out of it without a step)
  const wide = sm((t - 0.3) / 0.25) * (1 - back); out.lfx = b.lfx + 9 * wide; out.rfx = b.rfx - 9 * wide; out.lfy = b.lfy + 3 * wide;
  const k = Math.max(1 - sm(t / 0.14), sm((t - s - 0.5) / 0.4));
  if (k > 0) { const a = shadeSolve(out as never), z = shadeSolve(B0), l = (u: V3, v: V3): V3 => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, u[2] + (v[2] - u[2]) * k], hl = l(a.handL, z.handL), hr = l(a.handR, z.handR); for (const f of Object.keys(b)) if (typeof (B0 as Record<string, number>)[f] === 'number' && !/^[lr]h/.test(f)) out[f] = (out[f] as number) + ((B0 as Record<string, number>)[f] - (out[f] as number)) * k; out.lhx = hl[0]; out.lhy = hl[1]; out.lhz = hl[2]; out.rhx = hr[0]; out.rhy = hr[1]; out.rhz = hr[2]; }
  return out as never;
}
/** Whether its left hand is a fist round the word. */
const fisted = (mv: ShadeMove, t: number): boolean => (mv === 'meld' || mv === 'meldhigh') && t > 0.34 && t < 2.5;
export type ShadeMove = 'foot' | 'meld' | 'meldhigh' | 'end';
export const shadeAt = (mv: ShadeMove, t: number): Skeleton => (mv === 'foot' ? shadeBones('foot', t) : mv === 'meld' || mv === 'meldhigh' ? shadeSolve(forgeAt(t, mv === 'meldhigh')) : shadeBones('end', t, c01(t / 0.8) ** 2 * (3 - 2 * c01(t / 0.8))));

export function paintShade2(mv: ShadeMove, t: number, view: PaintView, lines = false): { px: Px; ax: number; ay: number } {
  const s = shadeAt(mv, t), C = SHADE_CANVAS, st = stage(view, C.ax, C.ay, C), G = shadeShapes(st, s, t, 1, 0, fisted(mv, t));
  // (each solid painted in a colour that says what it is of, which tone, and which solid)
  const bits: Bit[] = [];
  G.bits.forEach(({ part, piece, shape: sh }, n) => {
    const id = n & 255, to = (r: unknown): never => (r as readonly string[]).map((c) => code(c, id)) as never;
    if (sh.k === 'glow' || sh.k === 'mote' || (part === 'staffRune')) return;
    if (sh.k === 'rod' || sh.k === 'cloth' || sh.k === 'band') bits.push({ part, piece, shape: { ...sh, ramp: to(sh.ramp) } });
    else if (sh.k === 'dot') { if (piece === 'eyes') return; bits.push({ part, piece, shape: { ...sh, c: code(sh.c, id), ...(sh.c2 ? { c2: code(sh.c2, id) } : {}) } }); }
    else if (sh.k === 'ball') { const sk = sh.skin; bits.push({ part, piece, shape: { ...sh, skin: typeof sk === 'function' ? (u: V3, tone: number, x: number, y: number) => { const c = sk(u, tone, x, y); return c ? code(c, id) : c; } : to(sk) } }); }
    else bits.push({ part, piece, shape: sh });
  });
  paintBits(st, bits, [0, 0, 20]);
  const p = st.whole('#ffffff'), W = p.w, H = p.h, out = new Px(W, H), kind = new Uint8Array(W * H), who = new Int16Array(W * H).fill(-1);
  // kind: 0 nothing, 1 the outline without, 2 a seam within, 3 a part
  for (let i = 0; i < W * H; i++) { if (!p.d[i * 4 + 3]) continue; const r = p.d[i * 4]; if (r === 255) continue; if (r >= 0xc0 && r < 0xe0) { kind[i] = 3; who[i] = p.d[i * 4 + 2]; } else kind[i] = 2; }
  // (a seam pixel with nothing beyond it is the outline)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (kind[i] === 2 && (!kind[i - 1] || !kind[i + 1] || !kind[i - W] || !kind[i + W])) kind[i] = 1; }
  const set = (i: number, c: readonly number[], a = 255): void => { out.d[i * 4] = c[0]; out.d[i * 4 + 1] = c[1]; out.d[i * 4 + 2] = c[2]; out.d[i * 4 + 3] = a; };
  const ends = G.bits.map(({ shape: sh }) => (sh.k === 'rod' ? [st.at(sh.a), st.at(sh.b), sh.ra, sh.rb] as const : null));
  const n1 = (v: number, k: number): number => { const a = Math.floor(v), f = v - a, e = f * f * (3 - 2 * f); return hash(a, k, 311) * (1 - e) + hash(a + 1, k, 311) * e; };
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x, k = kind[i]; if (!k) continue;
    if (k !== 3) { set(i, BODY7[k === 1 ? 0 : 1], k === 1 ? 236 : 240); continue; }
    const id = who[i], g = G.bits[id], mat = NAMES[p.d[i * 4] - 0xc0], tone = p.d[i * 4 + 1], q = ends[id];
    // (how far along the solid, and how far across it, -1 its left on the picture, 1 its right)
    let u = 0.5, v = 0, nx = 0, ny = 0;
    if (q) { const dx = q[1][0] - q[0][0], dy = q[1][1] - q[0][1], L2 = Math.max(4, dx * dx + dy * dy), L = Math.sqrt(L2); u = c01(((x - q[0][0]) * dx + (y - q[0][1]) * dy) / L2); const r = Math.max(0.8, q[2] + (q[3] - q[2]) * u); nx = -dy / L; ny = dx / L; if (nx > 0) { nx = -nx; ny = -ny; } v = Math.max(-1, Math.min(1, -((x - q[0][0] - dx * u) * nx + (y - q[0][1] - dy * u) * ny) / r)); }
    const lit = -v * (0.75 * Math.abs(nx) + 0.3 * Math.abs(ny));
    if (mat === 'BURN') { set(i, /fore|head|stone/.test(g.piece) || g.part === 'staff' ? LIGHT7[3] : LIGHT7[5]); continue; }
    if (mat === 'HAIR') {
      // (five tones, lock by lock; strands down each)
      const strand = n1((v + 2) * 2.6 + id * 2.7, 7) - 0.5, e = 3.3 + (tone - 2) * 0.5 + 1.6 * lit + 2.6 * strand - 0.9 * u * (g.piece === 'hair' ? 1 : 0.6); set(i, LIGHT7[Math.max(1, Math.min(6, Math.round(e)))]); continue;
    }
    if (mat === 'ASH') { set(i, LIGHT7[Math.max(0, Math.min(5, Math.round(0.2 + tone * 1.0 + 1.1 * lit)))], 250); continue; }
    if (g.part === 'staff') { set(i, mat === 'STAFF' ? BODY7[Math.max(1, Math.min(5, Math.round(2.4 + 1.8 * lit - (hash(Math.floor(u * 26), id, 312) < 0.2 ? 1 : 0))))] : BODY7[Math.max(2, Math.min(5, Math.round(3.1 + 1.5 * lit + (tone - 2) * 0.5)))]); continue; }
    if (mat === 'IRON' || mat === 'SLATE' || mat === 'LEATHER') { set(i, BODY7[Math.max(0, Math.min(5, tone + 1))], 244); continue; }
    // his coat, his cloak, his breeches and boots: four tones, and folds that run with the cloth, deeper the lower
    const cloak = g.piece === 'cloak', coat = mat === 'RAGS', leg = /^(leg|shin)/.test(g.part);
    // (cloak: each fall of it a lit ridge and a deep valley, the valleys wider toward the hem; coat: long pulls from shoulder to belt; sleeves and breeches: short creases where they bend)
    let fold = 0;
    if (cloak) fold = v > 0.62 - 0.3 * u ? -1.25 : v < -0.05 && v > -0.62 ? 0.75 : 0;
    else if (g.piece === 'robe') { const w = n1(x * 0.34 + y * 0.05, 9); fold = w < 0.28 ? -1 : w > 0.74 ? 0.8 : 0; }
    else if (coat || leg) { const bend = Math.max(0, 1 - Math.min(u, 1 - u) * 4.5), w = Math.sin(u * 19 + v * 2.3 + id); fold = w > 0.72 && v > -0.5 ? -1.1 * bend : w < -0.8 ? 0.6 * bend : 0; if (leg && Math.abs(v + 0.25) < 0.16) fold += 0.5; }
    const e = 2.05 + (tone - 2) * 0.4 + 1.25 * lit + fold - (cloak ? 0.3 : 0) + (mat === 'BOOT' ? -0.45 : 0); set(i, BODY7[Math.max(1, Math.min(4, Math.round(e)))], 236);
  }
  // ONE EDGE OF LIGHT, down the side the light comes from: the outline itself, where nothing of him is to its left
  for (let y = 2; y < H - 2; y++) for (let x = 3; x < W - 3; x++) { const i = y * W + x; if (kind[i] !== 1 || kind[i - 1] || kind[i - 2]) continue; if (!(kind[i + 1] >= 1)) continue; const br = n1(y * 0.16, 5); set(i, br > 0.72 ? LIGHT7[4] : LIGHT7[3]); if (kind[i + 1] === 3 && br > 0.4 && out.d[(i + 1) * 4 + 3] < 240) set(i + 1, BODY7[5], 240); }
  // HIS EYES: two burning, under the band
  for (const { piece, shape: sh } of G.bits) if (piece === 'eyes' && sh.k === 'dot') {
    const f = sh.facing as V3 | undefined; if (f && f[0] * st.eye[0] + f[1] * st.eye[1] + f[2] * st.eye[2] < 0.08) continue;
    const [X, Y] = st.at(sh.p).map(Math.round); for (let b = -1; b <= 1; b++) for (let a = -1; a <= 2; a++) { const i = (Y + b) * W + X + a; if (kind[i] < 2) continue; const in2 = a >= 0 && a <= 1; if (b < 0) set(i, BODY7[1]); else if (in2) set(i, b === 0 ? HOTTEST : GOLD); else if (b === 0) set(i, LIGHT7[2]); }
  }
  // THE RING: dark within, and his rune burning in it in clear strokes, always the right way round
  { const R = 5.4, c = st.at(G.at(G.ring)), a = st.at(G.at(add(G.ring, mul(G.side, R)))), b = st.at(G.at(add(G.ring, mul(G.up, R)))); let sx = [a[0] - c[0], a[1] - c[1]]; const sy = [b[0] - c[0], b[1] - c[1]]; if (sx[0] < 0) sx = [-sx[0], -sx[1]]; const det = sx[0] * sy[1] - sx[1] * sy[0], wide = Math.max(1, 7.5 / Math.max(0.5, Math.abs(sx[0])));
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const i = (Math.round(c[1]) + y) * W + Math.round(c[0]) + x; if (Math.abs(det) < 6 || kind[i] === 3) continue; const m = (x * sy[1] - y * sy[0]) / det, n = (sx[0] * y - sx[1] * x) / det; if (m * m + n * n < 0.98) set(i, BODY7[1], 214); }
    // (it stands upright to whoever looks, whichever way the ring is turned: thin strokes, their gaps kept)
    const wx = Math.max(6.2, Math.min(9, Math.abs(sx[0]) * 0.8)), hy = 9, S = SIGNS.word.map(([x0, y0, x1, y1]) => [[c[0] + (x0 - 0.1) * wx, c[1] - y0 * hy], [c[0] + (x1 - 0.1) * wx, c[1] - y1 * hy]] as const);
    for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) { const X = Math.round(c[0]) + x, Y = Math.round(c[1]) + y; let d = 9; for (const [e, f] of S) { const vx = f[0] - e[0], vy = f[1] - e[1], w = c01(((X - e[0]) * vx + (Y - e[1]) * vy) / (vx * vx + vy * vy)); d = Math.min(d, Math.hypot(X - e[0] - vx * w, Y - e[1] - vy * w)); } if (d < 1.2) set(Y * W + X, d < 0.75 ? HOTTEST : GOLD); } }
  if (lines) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((y + Math.floor(t * 40)) % 7 === 0 && hash(x >> 3, (y + Math.floor(t * 40)) >> 3, 9301) < 0.62) out.d[(y * W + x) * 4 + 3] = 0;
  return { px: out, ax: C.ax, ay: C.ay };
}
