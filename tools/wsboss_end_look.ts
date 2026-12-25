// HIS END IN EIGHT PICTURES (src/art/wsboss_anew.ts, wsboss_runes.ts):  npx tsx tools/wsboss_end_look.ts <hall.rgb> <w> <h> <x> <y> <out.png> <times>      (x, y: his floor point in the hall's picture)
import { readFileSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintShadeN, paintWn } from '../src/art/wsboss_anew';
import { END, SHADE_ENDS, SHADE_STANDS, WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { burningSign } from '../src/art/wsboss_runes';
import { SIGN_NAMES } from '../src/art/wsboss_signs';
import { BURST_X, BURST_Y, climbing, leftSigns, paintBurst } from '../src/art/wsboss_end';
import { HOT7 } from '../src/art/wsboss_anew';
import { hash } from '../src/art/kit';
import { encodePng } from './png.mjs';
const [bg0, w0, h0, x0, y0, out, k0] = process.argv.slice(2), W = Number(w0), H = Number(h0), CX = Number(x0), CY = Number(y0), K = Number(k0), BG = readFileSync(bg0), T = process.env.T ? process.env.T.split(',').map(Number) : [0.12, 0.95, 1.85, 2.36, 2.86, 3.24, 3.95, 5.35];
const SM = (v: number): number => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
const pics = T.map((t) => {
  const d = new Float32Array(W * H * 3), hx = CX - 4, hy = CY - 42;
  const all = SM((t - 1.2) / 1.3), dark = t < END.burst ? 1 - 0.45 * all - 0.27 * SM((t - END.dark[0]) / 0.15) : 0.62 + 0.38 * SM((t - 4.6) / 0.9), glow = t < 2.7 ? 0.35 + 0.65 * all : t < END.burst ? 0.06 : Math.max(0, 1.5 - (t - END.burst) * 1.15);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, fx = x - CX, fy = (y - CY) * 2, r = Math.hypot(fx, fy) + 26 * (noise(x * 0.05, y * 0.09, 5) - 0.5), wall = t >= END.burst && y < CY && ((x - CX) / (W * 1.05)) ** 2 + ((y - CY + 32) / (H * 0.525)) ** 2 > 1 ? 1 : 0, q = Math.max(0, glow * (1.05 - r / (t >= END.burst ? 330 : 170 - 90 * SM((t - 1.6) / 1)))), step = Math.ceil(Math.max(q, wall * glow * 0.75) * 5) / 5, L = (BG[i] + BG[i + 1] + BG[i + 2]) / 765;
    const c = step > 0.75 ? [255, 176, 150] : step > 0.5 ? [255, 112, 134] : [214, 52, 120];
    for (let n = 0; n < 3; n++) d[i + n] = BG[i + n] * dark * (1 - 0.35 * Math.min(1, step)) + c[n] * L * step * 1.15;
  }
  const set = (x: number, y: number, c: readonly number[], a = 1): void => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; for (let n = 0; n < 3; n++) d[i + n] = d[i + n] * (1 - a) + c[n] * a; };
  const lay = (p: Px, X: number, Y: number, a = 1): void => { X = Math.round(X); Y = Math.round(Y); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4; if (p.d[i + 3]) set(X + x, Y + y, [p.d[i], p.d[i + 1], p.d[i + 2]], a * p.d[i + 3] / 255); } };
  const rune = (i: number, x: number, y: number, size: number, heat: number): void => { const p = burningSign(SIGN_NAMES[i % SIGN_NAMES.length], size, heat, Math.floor(t * 15)); lay(p, x - p.w / 2, y - p.h / 2); }, climb = 0.5 * SM((t - 0.25) / 0.5) + 0.5 * SM((t - 1) / 0.9);
  // his shade: standing; stooping over him; drawn in at his breast, thinner and longer
  if (t < END.shade[1]) {
    const e = Math.max(0, t - END.shade[0]), f = e > 0 ? frameOf(SHADE_ENDS, Math.min(19, Math.round(e * 15))) : frameOf(SHADE_STANDS, 0), s = paintShadeN(f, t, EIGHT_VIEW.front, 1, 0, true), g = SM((e - 0.55) / 0.55);
    for (let y = 0; y < s.px.h; y++) for (let x = 0; x < s.px.w; x++) { const i = (y * s.px.w + x) * 4; if (!s.px.d[i + 3]) continue; let X = CX + x - s.ax, Y = CY + y - s.ay; if (g > 0) { const dx = X - hx, dy = Y - hy, q = Math.hypot(dx, dy), n = hash(x >> 2, y >> 1, 7), gg = Math.max(0, Math.min(1, g * 1.5 - 0.5 * n * (q / 170))), a = 1.5 * gg * gg, m = 1 - gg ** 1.3; if (m < 0.03) continue; X = hx + (dx * Math.cos(a) - dy * Math.sin(a)) * m; Y = hy + (dx * Math.sin(a) + dy * Math.cos(a)) * m; } set(X, Y, [s.px.d[i], s.px.d[i + 1], s.px.d[i + 2]], 0.86 * s.px.d[i + 3] / 255); }
  }
  // the light of the hall running to him, over the floor and out of the air
  if (t > 1.9 && t < 2.7) for (let i = 0; i < 150; i++) { const a = hash(i, 1, 11) * 6.28, u = (hash(i, 2, 11) + t * 1.5) % 1, r = 210 * (1 - u) ** 1.4 + 8, tw = a + 1.1 * u, L = 5 + 13 * (1 - u); for (let j = 0; j < L; j++) { const q = r + j; set(hx + Math.cos(tw - j * 0.006) * q, hy + (Math.sin(tw - j * 0.006) * q) * 0.62 + 18 * (1 - u) * (hash(i, 3, 11) - 0.3), HOT7[u > 0.72 ? 6 : u > 0.45 ? 5 : u > 0.2 ? 4 : 3], j > L * 0.6 ? 0.5 : 1); } }
  if (t < 2.7) lay(climbing(t, climb, false), CX - 62, CY - 132);
  const m = paintWn(frameOf(WN_MOVES.death, Math.round(t * 30)), EIGHT_VIEW.front); lay(m.px, CX - m.ax, CY - m.ay);
  // the runes that run up out of his skin, more and more of them
  if (t < 2.7) { lay(climbing(t, climb, true), CX - 62, CY - 132); const n = Math.round(4 + 26 * SM((t - 0.2) / 1.9)); for (let i = 0; i < n; i++) { const u = (hash(i, 4, 12) + t * (0.8 + 0.5 * hash(i, 5, 12))) % 1, a = hash(i, 6, 12) * 6.28 + 2.2 * u, r = 7 + 12 * u + 30 * u * u * (0.4 + hash(i, 7, 12)); if (t < 0.4 && i > 3) continue; rune(i, hx + 3 + Math.cos(a) * r, hy + 34 - 26 * hash(i, 8, 12) - 92 * u + Math.sin(a) * r * 0.35, i % 5 === 0 ? 11 : 7, u < 0.6 ? 1 : u < 0.8 ? 0.6 : 0.35); } }
  // dark: one point of light
  if (t > 2.72 && t < END.burst) { for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const q = Math.abs(x) + Math.abs(y) * 1.0, r = Math.hypot(x, y); if (r < 2.3) set(hx + x, hy + y, [255, 255, 255]); else if (r < 3.4) set(hx + x, hy + y, HOT7[5]); else if (r < 4.6) set(hx + x, hy + y, HOT7[3]); else if ((x === 0 || y === 0) && q < 10) set(hx + x, hy + y, HOT7[q < 7 ? 4 : 2]); } }
  // it bursts; and the signs over the whole floor, out one by one
  if (t >= END.burst) { const u = t - END.burst; for (const q of leftSigns(u)) lay(q.px, hx + q.x - q.px.w / 2, hy + q.y - q.px.h / 2); if (u < 0.5) lay(paintBurst(u / 0.5), hx - BURST_X, hy - BURST_Y); }
  return d;
});
const cols = 4, OW = W * K * cols + (cols - 1) * 8, OH = H * K * 2 + 8, o = Buffer.alloc(OW * OH * 4, 255);
pics.forEach((d, n) => { const X = (n % cols) * (W * K + 8), Y = Math.floor(n / cols) * (H * K + 8); for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 3, q = ((Y + y) * OW + X + x) * 4; for (let c = 0; c < 3; c++) o[q + c] = Math.max(0, Math.min(255, d[i + c])); } });
writeFileSync(out, encodePng(OW, OH, o));
