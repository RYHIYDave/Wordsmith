// HIS END IN EIGHT PICTURES (src/art/wsboss_anew.ts, wsboss_runes.ts):  npx tsx tools/wsboss_end_look.ts <hall.rgb> <w> <h> <x> <y> <out.png> <times>      (x, y: his floor point in the hall's picture)
import { readFileSync, writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { paintShadeN, paintWn } from '../src/art/wsboss_anew';
import { END, SHADE_ENDS, SHADE_STANDS, WN_MOVES, frameOf } from '../src/art/wsboss_anew_moves';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { RUNE_WORDS, MELD_IDS, tinyRune, boltLine, drawBolt } from '../src/art/wsboss_runes';
import { HOT7 } from '../src/art/wsboss_anew';
import { hash } from '../src/art/kit';
import { encodePng } from './png.mjs';
const [bg0, w0, h0, x0, y0, out, k0] = process.argv.slice(2), W = Number(w0), H = Number(h0), CX = Number(x0), CY = Number(y0), K = Number(k0), BG = readFileSync(bg0), T = [0.12, 0.95, 1.85, 2.36, 2.86, 3.2, 3.95, 5.35];
const words = [...RUNE_WORDS, ...MELD_IDS.filter((m) => m !== 'contagion')], SM = (v: number): number => { const c = Math.max(0, Math.min(1, v)); return c * c * (3 - 2 * c); };
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
const pics = T.map((t) => {
  const d = new Float32Array(W * H * 3), hx = CX - 4, hy = CY - 42;
  const all = SM((t - 1.2) / 1.3), dark = t < END.burst ? 1 - 0.55 * all - 0.42 * SM((t - END.dark[0]) / 0.15) : 0.62 + 0.38 * SM((t - 4.6) / 0.9), glow = t < 2.7 ? 0.35 + 0.65 * all : t < END.burst ? 0.06 : Math.max(0, 1.5 - (t - END.burst) * 1.15);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, fx = x - CX, fy = (y - CY) * 2, r = Math.hypot(fx, fy) + 26 * (noise(x * 0.05, y * 0.09, 5) - 0.5), wall = t >= END.burst && y < CY && ((x - CX) / (W * 1.05)) ** 2 + ((y - CY + 32) / (H * 0.525)) ** 2 > 1 ? 1 : 0, q = Math.max(0, glow * (1.05 - r / (t >= END.burst ? 330 : 170 - 90 * SM((t - 1.6) / 1)))), step = Math.ceil(Math.max(q, wall * glow * 0.75) * 5) / 5, L = (BG[i] + BG[i + 1] + BG[i + 2]) / 765;
    const c = step > 0.75 ? [255, 176, 150] : step > 0.5 ? [255, 112, 134] : [214, 52, 120];
    for (let n = 0; n < 3; n++) d[i + n] = BG[i + n] * dark * (1 - 0.35 * Math.min(1, step)) + c[n] * L * step * 1.15;
  }
  const set = (x: number, y: number, c: readonly number[], a = 1): void => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 3; for (let n = 0; n < 3; n++) d[i + n] = d[i + n] * (1 - a) + c[n] * a; };
  const lay = (p: Px, X: number, Y: number, a = 1): void => { X = Math.round(X); Y = Math.round(Y); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4; if (p.d[i + 3]) set(X + x, Y + y, [p.d[i], p.d[i + 1], p.d[i + 2]], a * p.d[i + 3] / 255); } };
  const rune = (i: number, x: number, y: number, tone: number, k: number): void => { const p = tinyRune(words[i % words.length], tone, k); lay(p, x - p.w / 2, y - p.h / 2); };
  // his shade: standing; stooping over him; drawn in at his breast, thinner and longer
  if (t < END.shade[1]) {
    const e = Math.max(0, t - END.shade[0]), f = e > 0 ? frameOf(SHADE_ENDS, Math.min(19, Math.round(e * 15))) : frameOf(SHADE_STANDS, 0), s = paintShadeN(f, t, EIGHT_VIEW.front, 1, 0, true), g = SM((e - 0.55) / 0.55);
    for (let y = 0; y < s.px.h; y++) for (let x = 0; x < s.px.w; x++) { const i = (y * s.px.w + x) * 4; if (!s.px.d[i + 3]) continue; let X = CX + x - s.ax, Y = CY + y - s.ay; if (g > 0) { const dx = X - hx, dy = Y - hy, q = Math.hypot(dx, dy), n = hash(x >> 2, y >> 1, 7), gg = Math.max(0, Math.min(1, g * 1.5 - 0.5 * n * (q / 170))), a = 1.5 * gg * gg, m = 1 - gg ** 1.3; if (m < 0.03) continue; X = hx + (dx * Math.cos(a) - dy * Math.sin(a)) * m; Y = hy + (dx * Math.sin(a) + dy * Math.cos(a)) * m; } set(X, Y, [s.px.d[i], s.px.d[i + 1], s.px.d[i + 2]], 0.86 * s.px.d[i + 3] / 255); }
  }
  // the light of the hall running to him, over the floor and out of the air
  if (t > 1.9 && t < 2.7) for (let i = 0; i < 150; i++) { const a = hash(i, 1, 11) * 6.28, u = (hash(i, 2, 11) + t * 1.5) % 1, r = 210 * (1 - u) ** 1.4 + 8, tw = a + 1.1 * u, L = 5 + 13 * (1 - u); for (let j = 0; j < L; j++) { const q = r + j; set(hx + Math.cos(tw - j * 0.006) * q, hy + (Math.sin(tw - j * 0.006) * q) * 0.62 + 18 * (1 - u) * (hash(i, 3, 11) - 0.3), HOT7[u > 0.72 ? 6 : u > 0.45 ? 5 : u > 0.2 ? 4 : 3], j > L * 0.6 ? 0.5 : 1); } }
  const m = paintWn(frameOf(WN_MOVES.death, Math.round(t * 30)), EIGHT_VIEW.front); lay(m.px, CX - m.ax, CY - m.ay);
  // the runes that run up out of his skin, more and more of them
  if (t < 2.7) { const n = Math.round(6 + 120 * SM((t - 0.2) / 1.9)); for (let i = 0; i < n; i++) { const u = (hash(i, 4, 12) + t * (0.8 + 0.5 * hash(i, 5, 12))) % 1, a = hash(i, 6, 12) * 6.28 + 2.2 * u, r = (7 + 12 * u + 24 * u * u * (0.4 + hash(i, 7, 12))), y = hy + 34 - 26 * hash(i, 8, 12) - 86 * u; if (t < 0.4 && i > 5) continue; rune(i, hx + 3 + Math.cos(a) * r, y + Math.sin(a) * r * 0.35, u < 0.25 ? 6 : u < 0.55 ? 5 : u < 0.8 ? 3 : 2, 1); } for (let i = 0; i < Math.round(7 * SM((t - 0.8) / 1.2)); i++) { const a = hash(i, Math.floor(t * 15), 13) * 6.28, p: Px = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) } as never; drawBolt(p, boltLine(hx + Math.cos(a) * 9, hy + Math.sin(a) * 16, hx + Math.cos(a) * 52, CY - 4 + Math.sin(a) * 26, i + 7, 0.26), HOT7, 0.7, i, 0.2); lay(p, 0, 0); } }
  // dark: one point of light
  if (t > 2.72 && t < END.burst) { for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) { const q = Math.abs(x) + Math.abs(y) * 1.0, r = Math.hypot(x, y); if (r < 2.3) set(hx + x, hy + y, [255, 255, 255]); else if (r < 3.4) set(hx + x, hy + y, HOT7[5]); else if (r < 4.6) set(hx + x, hy + y, HOT7[3]); else if ((x === 0 || y === 0) && q < 10) set(hx + x, hy + y, HOT7[q < 7 ? 4 : 2]); } }
  // it bursts
  if (t >= END.burst && t < 3.6) {
    const u = (t - END.burst) / 0.35, R = 46 + 120 * (1 - (1 - Math.min(1, u)) ** 3);
    for (let y = -R * 1.3; y < R * 1.1; y++) for (let x = -R * 1.5; x < R * 1.5; x++) {
      const a = Math.atan2(y, x), rr = Math.hypot(x * 0.92, y * 1.05), rag = 0.66 + 0.4 * noise(a * 3.1 + 12, 3, 21) + 0.3 * (noise(a * 8 + 40, rr * 0.02, 22) - 0.35), q = rr / (R * rag), n = 0.6 * noise(a * 7 + 20 + rr * 0.02, rr * 0.055 - u * 3, 24) + 0.4 * noise(x * 0.16, y * 0.2, 27); if (q > 1.12 || (q > 0.42 && n < (q - 0.42) * 1.25)) continue;
      const hollow = q < 0.3 * u; if (hollow && n > 0.4) continue; const v = 6.9 - 5.6 * q ** 1.15 + 4.2 * (n - 0.5); set(hx + x, hy + y, v > 5.6 ? [255, 250, 232] : HOT7[Math.max(q > 0.8 ? 0 : 1, Math.min(6, Math.floor(v)))]);
    }
    for (let i = 0; i < 46; i++) { const a = hash(i, 1, 25) * 6.28, r = R * (0.75 + 0.75 * hash(i, 2, 25)), X = hx + Math.cos(a) * r * 1.1, Y = hy + 20 + Math.sin(a) * r * 0.62 - 26 * hash(i, 3, 25), z = 2 + 4.5 * hash(i, 4, 25), sp = hash(i, 5, 25) * 3; for (let y = -z; y <= z; y++) for (let x = -z; x <= z; x++) { const p = x * Math.cos(sp) + y * Math.sin(sp), q = -x * Math.sin(sp) + y * Math.cos(sp); if (Math.abs(p) > z || Math.abs(q) > z * 0.62 || Math.abs(p) + Math.abs(q) > z * 1.35) continue; const toward = -(x * Math.cos(a) + y * Math.sin(a)) / z; set(X + x, Y + y, toward > 0.55 ? HOT7[5] : toward > 0.15 ? [186, 112, 116] : toward > -0.35 ? [84, 74, 92] : [38, 32, 50]); } }
  }
  // the tiny runes over the whole floor, out one by one
  if (t >= END.burst) { const u = t - END.burst, sp = 1 - (1 - Math.min(1, u / 0.7)) ** 3; for (let i = 0; i < 430; i++) { const out7 = 0.7 + 1.85 * hash(i, 1, 26); if (u > out7) continue; const a = hash(i, 2, 26) * 6.28, r = Math.sqrt(hash(i, 3, 26)) * 205 * sp, z = (12 + 118 * hash(i, 4, 26) ** 1.4) * sp + 5 * Math.sin(u * 1.8 + i), left = out7 - u; if (left < 0.5 && Math.floor(left * 14 + i) % 2) continue; rune(i, CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.5 - z - (1 - sp) * 34, left < 0.3 ? 2 : left < 0.8 ? 3 : (i % 5 === 0 ? 6 : i % 5 < 3 ? 5 : 4), i % 6 === 0 ? 2 : 1); } }
  return d;
});
const cols = 4, OW = W * K * cols + (cols - 1) * 8, OH = H * K * 2 + 8, o = Buffer.alloc(OW * OH * 4, 255);
pics.forEach((d, n) => { const X = (n % cols) * (W * K + 8), Y = Math.floor(n / cols) * (H * K + 8); for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) { const i = (Math.floor(y / K) * W + Math.floor(x / K)) * 3, q = ((Y + y) * OW + X + x) * 4; for (let c = 0; c < 3; c++) o[q + c] = Math.max(0, Math.min(255, d[i + c])); } });
writeFileSync(out, encodePng(OW, OH, o));
