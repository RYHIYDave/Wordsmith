// THE PRINCE OF THE NEW FIGHT, LOOKED AT:  npx tsx tools/prince_fight_look.ts <out.png> <times> <list:frame:side[,...]> ...   (each word a row; * for all eight sides; RENTS=n, HOT=0..1)
import { writeFileSync } from 'node:fs';
import { paintPf } from '../src/art/prince_fight';
import { encodePng } from './png.mjs';
const [out, k0, ...rows] = process.argv.slice(2), K = Number(k0), S = ['side', 'front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back'], RE = Number(process.env.RENTS ?? 0), HOT = Number(process.env.HOT ?? 0), COLD = Number(process.env.COLD ?? 0), BG = [31, 20, 61];
/** His cloak as the game colours it (godot/scripts/prince_fight_show.gd OWN), without its embers. */
const COAL = ['2a0a1c', '4e0c1e', '7c1220', 'ac1a1e', 'd8321e', 'f45c26', 'ff8436', 'ffac4a', 'ffd27e', 'fff0bf'].map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)));
const coal = (tone: number, dx: number, dy: number, torn: boolean): number[] => { const far = Math.max(0, Math.min(1, (Math.hypot(dx, (dy + 86) * 1.06) - 10) / 96)); return COAL[Math.max(0, Math.min(9, Math.floor((torn ? 8.4 : Math.min(5.45, (0.62 + tone * 0.58 + far * 0.35 + HOT * (0.1 + 0.34 * tone)) * (1 - COLD) + (0.35 + tone * 0.42) * COLD)) + 0.5)))]; };
const pics = rows.map((r) => r.split(',').flatMap((c) => { const [l, i, s] = c.split(':'); return (s === '*' ? S : [s]).map((v) => paintPf(l, Number(i), v as 'side')); }));
const rh = pics.map((r) => [Math.max(...r.map((p) => p.ay)), Math.max(...r.map((p) => p.px.h - p.ay))]), W = Math.max(...pics.map((r) => r.reduce((q, p) => q + p.px.w + 4, 0))), H = rh.reduce((q, h) => q + h[0] + h[1] + 4, 0), d = Buffer.alloc(W * H * 4 * K * K);
for (let i = 0; i < W * H * K * K; i++) d.set([...BG, 255], i * 4);
let y = 0;
pics.forEach((r, ri) => { let x = 0; for (const p of r) { const Y = y + rh[ri][0] - p.ay; for (let j = 0; j < p.px.h; j++) for (let i = 0; i < p.px.w; i++) { const k = j * p.px.w + i, kd = p.kind[k]; if (!p.px.d[k * 4 + 3]) continue; let c = [p.px.d[k * 4], p.px.d[k * 4 + 1], p.px.d[k * 4 + 2]]; const torn = kd >= 2 && kd <= 13 && ((kd - 2) % 6) < RE; if (torn && kd < 8) continue; if (kd >= 1 && kd <= 13) c = [...coal(p.tone[k], i - p.ax, j - p.ay, torn)]; for (let a = 0; a < K; a++) for (let b = 0; b < K; b++) d.set(c, (((Y + j) * K + a) * W * K + (x + i) * K + b) * 4); } x += p.px.w + 4; } y += rh[ri][0] + rh[ri][1] + 4; });
writeFileSync(out, encodePng(W * K, H * K, d)); console.log(W * K, H * K);
