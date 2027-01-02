// THE TWO HALVES LAID TOGETHER as the game lays them (art/first/gunslinger_onrun.ts): npx tsx tools/first/gunslinger_onrun_sheet.ts <out.png> <times> <legs:top:side:first picture of the legs:pictures of the top,...> ...      a row each; legs `2` is `legs0` backwards
import fs from 'node:fs';
import { GF_CANVAS as C } from '../../src/art/first/gunslinger_bones';
import { BOB } from '../../src/art/first/gunslinger_onrun';
import { HERO } from './spellslinger_lists';
// @ts-ignore (plain JavaScript)
import { encodePng } from '../png.mjs';
const [out, times, ...rows] = process.argv.slice(2), k = Number(times), [w, h, left, up] = [150, 110, 75, 88], BG = [96, 92, 104];
const cells = rows.map((r) => { const [way, top, side, from, fs0] = r.split(':'), T = HERO.lists[top], L = HERO.lists[way === '2' ? 'legs0' : `legs${way}`], pace = 30 / (T.fps ?? 30); return fs0.split(',').map(Number).map((i) => { const go = Math.round(Number(from) + i * pace), j = ((way === '2' ? -go : go) % 16 + 16) % 16; return { lays: [L.shot(side as never, j).d, T.shot(side as never, i).d, T.over?.(side as never, i)?.d], by: -Math.round(BOB[j] * 0.8) }; }); });
const many = Math.max(...cells.map((r) => r.length)), W = many * w * k, H = cells.length * h * k, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { BG.forEach((g, z) => (buf[i * 4 + z] = g)); buf[i * 4 + 3] = 255; }
cells.forEach((row, r) => row.forEach((c, q) => c.lays.forEach((d, n) => { if (!d) return; for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const a = ((C.ay - up + Math.floor(y / k) - (n ? c.by : 0)) * C.w + C.ax - left + Math.floor(x / k)) * 4, al = d[a + 3] / 255; if (!al) continue; const o = ((r * h * k + y) * W + q * w * k + x) * 4; for (let z = 0; z < 3; z++) buf[o + z] = Math.round(d[a + z] * al + BG[z] * (1 - al)); } })));
fs.writeFileSync(out, encodePng(W, H, buf)); console.log(`${W} x ${H}`);
