// THE STILLS OF THE WARPED WORDSMITH AS PICKED, piece by piece, the November original beside the new painting:  npx tsx tools/wsboss_stills.ts <out dir> <which>   (tools/wsboss_stills.py lays the sheets)
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMob, skeletonAt } from '../src/art/new_mobs3';
import { SHADE_CANVAS, WS_CANVAS, paintShade, wsMob } from '../src/art/endless_boss';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { HOT7, paintWn, staff } from '../src/art/wsboss_anew';
import { paintShade2 } from '../src/art/wsboss_shade';
import { WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { stage } from '../src/art/skin';
import { RUNE_WORDS, paintBall, paintCloud, paintRune, paintStone, rowsOf, strokeOrder } from '../src/art/wsboss_runes';
import { encodePng } from './png.mjs';
const [dir, which] = process.argv.slice(2), SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side'] as const, V = (s: string): never => EIGHT_VIEW[s as 'front'] as never;
interface P { px: Px; ax: number; ay: number }
const save = (n: string, p: Px): void => writeFileSync(`${dir}/${n}.png`, encodePng(p.w, p.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length)));
/** Pictures side by side, each in a box of its own about its floor point; clear behind them. */
function strip(ps: readonly P[], x0: number, x1: number, y0: number, y1: number): Px {
  const w = x1 - x0, h = y1 - y0, o = new Px(w * ps.length, h);
  ps.forEach((p, n) => over(o, p.px, n * w - x0 - p.ax, -y0 - p.ay, n * w, (n + 1) * w)); return o;
}
function over(o: Px, p: Px, X: number, Y: number, lo = 0, hi = o.w): void { X = Math.round(X); Y = Math.round(Y); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const a = X + x, b = Y + y, i = (y * p.w + x) * 4, q = p.d[i + 3] / 255; if (!q || a < lo || a >= hi || b < 0 || b >= o.h) continue; const j = (b * o.w + a) * 4, was = o.d[j + 3] / 255, all = q + was * (1 - q); for (let c = 0; c < 3; c++) o.d[j + c] = Math.round((p.d[i + c] * q + o.d[j + c] * was * (1 - q)) / all); o.d[j + 3] = Math.round(all * 255); } }
const mob = wsMob(), old = (mv: string, t: number, v: string): P => ({ px: paintMob(mob, mv, t, v as never).px, ax: WS_CANVAS.ax, ay: WS_CANVAS.ay }), OLD4 = ['front', 'frontL', 'back', 'rearL'];
const mine = (mv: string, i: number, s: string): P => paintWn(frameOf(WN_MOVES[mv], i), V(s));
const flat = (o: Px): Px => { for (let i = 0; i < o.d.length; i += 4) if (o.d[i + 3] > 100) { o.d[i] = 38; o.d[i + 1] = 26; o.d[i + 2] = 56; } return o; };
if (which === 'boar') { save('boar_old', strip(OLD4.map((v) => old('stand', 0.5, v)), -100, 100, -185, 40)); const e = SIDES.map((s) => mine('idle', 14, s)); save('boar_new', strip(e, -105, 105, -188, 42)); save('boar_flat', flat(strip(e, -105, 105, -188, 42))); }
if (which === 'moves') { const M: [string, number, string][] = [['charge', 36, 'front'], ['gore', 24, 'frontL'], ['stomp', 27, 'front'], ['stomp', 34, 'sideL'], ['winded', 36, 'front'], ['power', 38, 'frontL'], ['power', 42, 'front'], ['flame', 26, 'front']]; const e = M.map(([m, i, s]) => mine(m, i, s)); save('moves', strip(e, -105, 105, -205, 45)); save('moves_flat', flat(strip(e, -105, 105, -205, 45))); }
if (which === 'foot') { save('foot_old', strip(OLD4.map((v) => old('foot', 0.6, v)), -60, 60, -125, 22)); const e = SIDES.map((s) => mine('foot', 10, s)); save('foot_new', strip(e, -60, 60, -130, 22)); save('foot_flat', flat(strip(e, -60, 60, -130, 22)));
  const F: [string, number, string][] = [['hailstorm', 14, 'frontL'], ['hailstorm', 38, 'front'], ['hailstorm', 62, 'front'], ['hailstorm', 68, 'front'], ['meldhigh', 40, 'frontL'], ['spent', 40, 'front'], ['spent', 40, 'sideL']]; save('foot_moves', strip(F.map(([m, i, s]) => mine(m, i, s)), -90, 90, -165, 40)); }
if (which === 'heads') { save('heads_old', strip([...['front', 'frontL', 'back'].map((v) => old('foot', 0.6, v))], -30, 34, -86, -34)); save('heads_new', strip(['front', 'toward', 'frontL', 'back'].map((s) => mine('foot', 10, s)), -32, 32, -96, -44)); save('snouts_old', strip([old('stand', 0.5, 'front'), old('stand', 0.5, 'frontL')], -84, 84, -70, 26)); save('snouts_new', strip([mine('idle', 14, 'front'), mine('idle', 14, 'frontL')], -100, 100, -100, 26)); }
if (which === 'staff') {
  const b = new Solid7(), S = (r: ReturnType<typeof ramp7>, o: object): number => b.stuff({ ramp: r, gain: 1.5, lift: 0, edge: true, ...o }), wood = S(ramp7('#0c0810', '#1a1118', '#2e1f26', '#483238', '#684a4a', '#8e6c62', '#bc9a86'), { lift: 0.06 }), iron = S(ramp7('#08080f', '#12131f', '#202334', '#343a50', '#525b78', '#8490ac', '#d4dfee'), { lift: -0.12, gloss: 0.95, shine: 1 }), rim = S(ramp7('#08080f', '#12131f', '#202334', '#343a50', '#525b78', '#8490ac', '#d4dfee'), { lift: 0.08 }), hot = S(HOT7, { gain: 0, lift: 0.14, takes: 0, glows: true, bold: 1.2 });
  staff(b, wood, iron, rim, hot, { butt: [0, 0, 0], up: [0, 0, 1], head: [0, 0, 86] }, [0, 1, 0], 0.3); save('staff', strip((['toward', 'front', 'side'] as const).map((s) => { const c = { w: 60, h: 120 }, st = stage(V(s), 30, 108, c), d = paint7(b, st, [], 60, 120, '#883d5f'); return { px: d.px, ax: 30, ay: 108 }; }), -20, 20, -104, 8));
}
if (which === 'words') {
  const at: Record<string, number[]> = { power: [8, 15, 21], flame: [7, 13, 18], frost: [6, 11, 16], lightning: [6, 12, 17], poison: [6, 12, 17] }, W: Record<string, [number, number]> = { power: [0.12, 0.7], flame: [0.12, 0.62], frost: [0.12, 0.54], lightning: [0.12, 0.6], poison: [0.12, 0.58] };
  RUNE_WORDS.forEach((w) => { const n = strokeOrder(rowsOf(w)).length; const ps = at[w].map((i, k): P => { const f = frameOf(WN_MOVES[w], i), p = paintWn(f, V('front')), o = new Px(230, 250), u = Math.max(0, Math.min(1, (i / 30 - W[w][0]) / (W[w][1] - W[w][0]))), r = paintRune(w, 5, k === 2 ? Infinity : Math.max(0.8, u * n), k); over(o, p.px, 105 - p.ax, 205 - p.ay); const st = stage(V('front'), 105, 205, { w: 8, h: 8 }), h = st.at(f.M.s.handL), cx = h[0] + 30, cy = h[1] - 20;
    if (r.pen) { const qx = cx - r.px.w / 2 + r.pen[0], qy = cy - r.px.h / 2 + r.pen[1], L = Math.hypot(qx - h[0], qy - h[1]); for (let j = 0; j < L; j++) { if (j % 5 === 4) continue; const x = Math.round(h[0] + 3 + ((qx - h[0] - 3) * j) / L), y = Math.round(h[1] + ((qy - h[1]) * j) / L + Math.sin(j * 0.9) * 0.8), q = (y * o.w + x) * 4, c = HOT7[j % 3 ? 3 : 6]; o.d[q] = c[0]; o.d[q + 1] = c[1]; o.d[q + 2] = c[2]; o.d[q + 3] = 255; } }
    over(o, r.px, cx - r.px.w / 2, cy - r.px.h / 2); return { px: o, ax: 105, ay: 205 }; }); save(`word_${w}`, strip(ps, -80, 105, -170, 25)); const big = paintRune(w, 5, Infinity, 1).px; save(`rune_${w}`, big); });
}
if (which === 'things') {
  save('stones', strip([paintStone(32, 0, 0, 0), paintStone(32, 0.5, 0, 1), paintStone(32, 1, 0, 2), paintStone(32, 1, 1, 0)].map((px) => ({ px, ax: px.w / 2, ay: px.h / 2 })), -46, 46, -28, 28));
  save('burst', strip([0.05, 0.14, 0.32, 0.6, 0.85].map((u): P => { const o = new Px(190, 150), s = paintStone(32, 1, Math.max(0, 1 - u * 3), 0), c = paintCloud(64, u, 1); over(o, s, 95 - s.w / 2, 112 - s.h / 2); over(o, c, 95 - c.w / 2, 116 - c.h + 20); return { px: o, ax: 95, ay: 112 }; }), -95, 95, -112, 38));
  save('ball', strip([0, 1, 2, 3, 4, 5].map((f) => { const px = paintBall(30, f, f > 3 ? 0.9 : 0.1); return { px, ax: px.w / 2, ay: px.h / 2 }; }), -72, 72, -72, 72));
}
if (which === 'shade') {
  const both = (mv: string, t: number, v: string, sv: string): P => { const sk = skeletonAt(mob, mv, t), sh = paintShade(sk, t, sv as never, 1).px, me = paintMob(mob, mv, t, v as never).px, o = new Px(sh.w, sh.h); over(o, sh, 0, 0); over(o, me, SHADE_CANVAS.ax - WS_CANVAS.ax, SHADE_CANVAS.ay - WS_CANVAS.ay); return { px: o, ax: SHADE_CANVAS.ax, ay: SHADE_CANVAS.ay }; };
  save('shade_old', strip([both('foot', 0.6, 'front', 'front'), both('foot', 0.6, 'frontL', 'frontL'), both('foot', 0.6, 'back', 'rear')], -170, 130, -320, 40));
  const with1 = (i: number, s: string, mv: string, j: number): P => { const p = paintShade2(mv === 'foot' ? 'foot' : 'meld', mv === 'foot' ? 0.6 : j / 30, V(s), true), m = mine(mv, i, s), o = new Px(520, 460); over(o, p.px, 260 - p.ax, 380 - p.ay); over(o, m.px, 260 - m.ax, 380 - m.ay); return { px: o, ax: 260, ay: 380 }; };
  save('shade_new', strip([with1(10, 'front', 'foot', 4), with1(10, 'frontL', 'foot', 4), with1(10, 'back', 'foot', 4)], -170, 130, -320, 40)); save('shade_meld', strip([with1(16, 'frontL', 'hailstorm', 24), with1(40, 'front', 'hailstorm', 40), with1(68, 'front', 'hailstorm', 76)], -190, 160, -330, 50));
}
// (the second round: the boar with him at November's four sides; both heads; the shade beside November's)
const NEW4 = ['front', 'frontL', 'back', 'backL'];
if (which === 'boar2') { save('b2_old', strip(OLD4.map((v) => old('stand', 0.5, v)), -110, 110, -190, 44)); save('b2_new', strip(NEW4.map((s) => mine('idle', 14, s)), -110, 110, -190, 44)); }
if (which === 'heads2') { save('h2_old', strip(['front', 'frontL'].map((v) => old('foot', 0.6, v)), -32, 32, -100, -40)); save('h2_new', strip(['front', 'frontL'].map((s) => mine('foot', 10, s)), -32, 32, -100, -40)); save('n2_old', strip(['front', 'frontL'].map((v) => old('stand', 0.5, v)), -84, 84, -76, 28)); save('n2_new', strip([mine('idle', 14, 'front'), mine('idle', 14, 'frontL')], -84, 84, -76, 28)); }
// (the shade alone, November's and the new, the same bones; his face, on foot and in the saddle)
if (which === 'shade3') {
  save('s3_old', strip([['front', 'front'], ['frontL', 'frontL'], ['back', 'rear'], ['backL', 'rearL']].map(([, sv]) => ({ px: paintShade(skeletonAt(mob, 'foot', 0.6), 0.6, sv as never, 1).px, ax: SHADE_CANVAS.ax, ay: SHADE_CANVAS.ay })), -190, 110, -320, 40));
  save('s3_new', strip(NEW4.map((v) => paintShade2('foot', 0.6, V(v), true)), -190, 110, -320, 40));
}
if (which === 'face7') { save('f7_foot', strip(['front', 'frontL'].map((s) => mine('foot', 10, s)), -32, 32, -96, -40)); save('f7_saddle', strip(['front', 'frontL'].map((s) => mine('idle', 14, s)), -32, 32, -126, -70)); }
