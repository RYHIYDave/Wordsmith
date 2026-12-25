// The town's four and a hero laid into a look at the town (town_look.ts), each at his own depth: behind what stands nearer, before what stands further.
//   npx tsx tools/town_people.ts <out.png> [k]    the four alone, side by side, k times enlarged
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { paintFolk } from '../src/art/townsfolk_anew';
import type { Folk } from '../src/art/townsfolk_anew';
import { encodePng } from './png.mjs';

type Fig = { x: number; y: number; w: number; h: number; ax: number; ay: number; d: Uint8Array | Uint8ClampedArray; dd?: number };
export const FOLK_AT: [Folk, number, number][] = [['stranger', 6.5, 7.5], ['armourer', 19.5, 7.5], ['mystic', 19.5, 12.5], ['wordsmith', 9.5, 14.5]];
/** (the hero: one frame of the new Warrior in town, cut out by hand of tools/town_page.py: raw dots, w, h, the floor under him) */
const HERO = `${process.env.WS_TMP ?? 'node_modules/.cache/solid'}/hero.json`;
export function people(rgba: Uint8Array, depth: Float32Array, w: number, h: number, X0: number, Y0: number, folk: [Folk, number, number][] = FOLK_AT, heroAt?: [number, number]): void {
  const F: Fig[] = folk.map(([who, x, y]) => { const p = paintFolk(who); return { x, y, w: p.px.w, h: p.px.h, ax: p.ax, ay: p.ay, d: p.px.d }; });
  if (fs.existsSync(HERO)) { const q = JSON.parse(fs.readFileSync(HERO, 'utf8')); F.push({ ...q, ...(heroAt ? { x: heroAt[0], y: heroAt[1] } : {}), d: new Uint8Array(Buffer.from(q.d, 'base64')) }); }
  F.sort((a, b) => a.x + a.y - b.x - b.y);
  for (const f of F) {
    const gx = Math.round((f.x - f.y) * 32) - X0, gy = Math.round((f.x + f.y) * 16) - Y0;
    // (the hero walks: his shadow is the game's own round one, two flat tones)
    if (f.dd === undefined && f.w < 100) for (let j = -9; j <= 9; j++) for (let i = -19; i <= 19; i++) { const e = (i / 18) ** 2 + (j / 8) ** 2, n = ((gy + j) * w + gx + i) * 4; if (e < 1 && gx + i >= 0 && gx + i < w && gy + j >= 0 && gy + j < h) for (let c = 0; c < 3; c++) rgba[n + c] = Math.round(rgba[n + c] * (e < 0.5 ? 0.55 : 0.75)); }
    for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) {
      const x = gx - f.ax + i, y = gy - f.ay + j, k = (j * f.w + i) * 4;
      if (x < 0 || y < 0 || x >= w || y >= h || f.d[k + 3] < 8 || depth[y * w + x] > f.x + f.y) continue;
      const a = f.d[k + 3] / 255, n = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) rgba[n + c] = Math.round(rgba[n + c] * (1 - a) + f.d[k + c] * a);
    }
  }
  if (folk !== FOLK_AT) return;
  // (snow: outside everywhere, and a few flakes in the moon's own shaft)
  let s = 7; const rnd = (): number => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296;
  for (let n = 0; n < 420; n++) {
    const x = Math.floor(rnd() * w), y = Math.floor(rnd() * h), X = (x + X0) / 32, Y = (y + Y0) / 16, tx = (X + Y) / 2, ty = (Y - X) / 2, big = rnd() < 0.25, out = tx > 23 || ty > 21 || tx < 0.6 || ty < 0.6, shaft = tx > 6.2 && ty > 6.1 && tx < 9.3 && ty < 9.2 && tx - 6.4 > (ty - 6) * -0.2 && n % 2 === 0;
    if (!out && !shaft) continue;
    for (const [a, b] of big && out ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[0, 0]]) if (x + a < w && y + b < h) rgba.set(big ? [214, 228, 240] : [150, 172, 208], ((y + b) * w + x + a) * 4);
  }
}
if (process.argv[1]?.endsWith('town_people.ts')) {
  const [out, k0] = process.argv.slice(2), k = Number(k0 ?? 6), W = 84, H = 92, o = new Uint8Array(W * 4 * H * 4);
  FOLK_AT.map(([w]) => paintFolk(w)).forEach((p, n) => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const q = ((j + p.ay - 82) * p.px.w + i + p.ax - 42) * 4, m = (j * W * 4 + n * W + i) * 4, a = p.px.d[q + 3] ? 1 : 0; o.set(a ? [p.px.d[q], p.px.d[q + 1], p.px.d[q + 2], 255] : [44, 48, 92, 255], m); } });
  fs.writeFileSync(out, encodePng(W * 4, H, o));
  execFileSync('python3', ['-c', `from PIL import Image;i=Image.open('${out}');i.resize((i.width*${k},i.height*${k}),0).save('${out}')`]);
}
