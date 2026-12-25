// WHAT HIS HAND MAKES, LOOKED AT (src/art/wsboss_runes.ts):  npx tsx tools/wsboss_runes_look.ts <out.png> <times>
import { writeFileSync } from 'node:fs';
import type { Px } from '../src/engine/px';
import { RUNE_WORDS, paintBall, paintCloud, paintRune, paintStone, burningSign, strokeOrder } from '../src/art/wsboss_runes';
import { SIGN_NAMES } from '../src/art/wsboss_signs';
import { GLYPH } from '../src/art/icons';
import { encodePng } from './png.mjs';
const [out, k0] = process.argv.slice(2), K = Number(k0), W = 900, H = 860, d = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) d.set([92, 96, 110, 255], i * 4);
const lay = (p: Px, x0: number, y0: number): void => { for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const i = (y * p.w + x) * 4, a = p.d[i + 3] / 255; if (!a) continue; const X = Math.round(x0) + x, Y = Math.round(y0) + y; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const o = (Y * W + X) * 4; for (let c = 0; c < 3; c++) d[o + c] = Math.round(d[o + c] * (1 - a) + p.d[i + c] * a); } };
RUNE_WORDS.forEach((w, r) => { const n = strokeOrder(GLYPH[(w === 'flame' ? 'fire' : w) as 'fire']).length; [0.15, 0.4, 0.7, 0.95, 2, 2, 2].forEach((p, i) => lay(paintRune(w, 5, p > 1 ? Infinity : p * n, i).px, 8 + i * 56, 6 + r * 54)); [7, 11, 17].forEach((z, i) => { lay(burningSign(SIGN_NAMES[r], z, 1), 410 + i * 18, 20 + r * 54); }); });
[0, 0.5, 1].forEach((p, i) => lay(paintStone(32, p, 0, i), 470 + i * 96, 10)); lay(paintStone(32, 1, 1, 1), 764, 10);
[0.06, 0.16, 0.34, 0.6, 0.85].forEach((u, i) => lay(paintCloud(52, u, 1), 490 + (i % 3) * 132, 70 + Math.floor(i / 3) * 106));
[0, 1, 2, 3, 4].forEach((f, i) => lay(paintBall(30, f, i > 2 ? 0.9 : 0), 6 + i * 150, 290));
const o = Buffer.alloc(W * K * H * K * 4); for (let y = 0; y < H * K; y++) for (let x = 0; x < W * K; x++) d.copy(o, (y * W * K + x) * 4, (Math.floor(y / K) * W + Math.floor(x / K)) * 4, (Math.floor(y / K) * W + Math.floor(x / K)) * 4 + 4);
writeFileSync(out, encodePng(W * K, H * K, o));
