// HIS OUTLINE AGAINST NOVEMBER'S, at one size, four sides:  npx tsx tools/wsboss_outline.ts <out.png> [boar|shade]     how much of each lies within the other, in percent
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintBits, skeletonAt } from '../src/art/new_mobs3';
import { SHADE_CANVAS, WS_CANVAS, boarBits, boarPoseAt, paintShade, wsMob } from '../src/art/endless_boss';
import { SHADE_SIZE, paintShadeN, paintWn } from '../src/art/wsboss_anew';
import { GREATER, SHADE_STANDS, WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import type { Bit } from '../src/art/new_mobs3';
import { stage } from '../src/art/skin';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { encodePng } from './png.mjs';
const [out, what = 'boar'] = process.argv.slice(2), mob = wsMob(), K = 2, W = 360, H = 380, X = 190, Y = 330, V = [['front', 'front', 'front'], ['frontL', 'frontL', 'frontL'], ['back', 'back', 'rear'], ['rearL', 'backL', 'rearL']] as const, d = Buffer.alloc(W * 4 * H * K * K / 1 * 4, 255);
V.forEach(([o, n, sv], c) => {
  const old = what === 'boar' ? (() => { const st = stage(o as never, WS_CANVAS.ax, WS_CANVAS.ay, WS_CANVAS), bits: Bit[] = []; for (const near of [1, -1]) boarBits(boarPoseAt('stand', 0), (part, piece, shape) => { if (shape.k !== 'glow' && shape.k !== 'mote') bits.push({ part, piece, shape }); }, near, st); paintBits(st, bits, [0, 0, 20]); return { px: st.whole('#ff4f8a'), ax: WS_CANVAS.ax, ay: WS_CANVAS.ay }; })() : { px: paintShade(skeletonAt(mob, 'foot', 0.6), 0.6, sv as never, 1).px, ax: SHADE_CANVAS.ax, ay: SHADE_CANVAS.ay }, f = frameOf(what === 'boar' ? WN_MOVES.idle : SHADE_STANDS, what === 'boar' ? 0 : 3), mine = what === 'boar' ? paintWn(f, EIGHT_VIEW[n], { noMan: true }) : paintShadeN(f, f.t, EIGHT_VIEW[n]), g = what === 'boar' ? GREATER : 1;
  void SHADE_SIZE; void (Px);
  // (the picture as it is; one at the same size: November's made as great as the new)
  const A = new Uint8Array(W * H), B = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = Math.floor((x - X) / g + old.ax), b = Math.floor((y - Y) / g + old.ay), p = x - X + mine.ax, q = y - Y + mine.ay; if (a >= 0 && b >= 0 && a < old.px.w && b < old.px.h && old.px.d[(b * old.px.w + a) * 4 + 3] > 120) A[y * W + x] = 1; if (p >= 0 && q >= 0 && p < mine.px.w && q < mine.px.h && mine.px.d[(q * mine.px.w + p) * 4 + 3] > 60) B[y * W + x] = 1; }
  // (the shade's own thin gaps closed; for the boar all but the staff above his head)
  if (what !== 'boar') for (const M of [A, B]) { const s = M.slice(); for (let y = 2; y < H - 2; y++) for (let x = 0; x < W; x++) if (!s[y * W + x] && (s[(y - 1) * W + x] || s[(y - 2) * W + x]) && (s[(y + 1) * W + x] || s[(y + 2) * W + x])) M[y * W + x] = 1; }
  let a = 0, b = 0, both = 0; for (let i = 0; i < W * H; i++) { a += A[i]; b += B[i]; both += A[i] & B[i]; }
  console.log(`${what} ${n}: ${Math.round((both / a) * 100)} % of November's lies in the new, ${Math.round((both / b) * 100)} % of the new in November's`);
  for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = Math.floor(y / K) * W + Math.floor(x / K), o4 = (y * W * K * 4 + c * W * K + x) * 4, col = A[i] && B[i] ? [70, 60, 90] : A[i] ? [220, 60, 60] : B[i] ? [60, 130, 220] : [214, 208, 198]; d.set([...col, 255], o4); }
});
writeFileSync(out, encodePng(W * K * 4, H * K, d.subarray(0, W * K * 4 * H * K * 4)));
