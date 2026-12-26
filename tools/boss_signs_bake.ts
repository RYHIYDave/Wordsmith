// THE SIGNS' OWN PIECES, BAKED FOR GODOT (src/art/boss_signs.ts):
//   node --import tsx tools/boss_signs_bake.ts                 godot/assets/fx/bosssigns.png and .json: {films: {name: [first, how many]}, pics: [[x, y, w, h, off x, off y], ...]}
//   node --import tsx tools/boss_signs_bake.ts look <out.png>  a few of each, three times as large, on their own ground
import { writeFileSync } from 'node:fs';
import * as S from '../src/art/boss_signs';
import { encodePng } from './png.mjs';
const look = process.argv[2] === 'look';
const cells: { name: string; p: S.Pic }[] = [];
const every = (name: string, n: number, f: (i: number) => S.Pic, some: number[]): void => { for (let i = 0; i < n; i++) if (!look || some.includes(i)) cells.push({ name, p: f(i) }); };
every('rat', S.WAYS * S.RAT_KICKS, (i) => S.paintRat(i >> 2, i % 4), [0, 1, 10, 18, 27, 40]);
every('swan', S.WAYS * S.SWAN_BEATS, (i) => S.paintSwan(Math.floor(i / 3), i % 3), [0, 1, 2, 7, 13]);
every('tuft', S.WAYS * S.TUFTS, (i) => S.paintTuft(Math.floor(i / S.TUFTS), i % S.TUFTS, 0), [0, 1, 2, 3, 4, 11, 21, 32, 43, 54]);
every('up', S.WAYS * S.TUFTS, (i) => S.paintTuft(Math.floor(i / S.TUFTS), i % S.TUFTS, 1), [0, 12, 33]);
every('hoof', S.WAYS * 2, (i) => S.paintHoof(i >> 1, i & 1), [0, 1, 6, 12]);
for (let k = 0; k < 3; k++) every(`roll${k}`, S.ROLLS, (i) => S.paintRoll(k, i), [0, 2, 3, 4]);
every('feather', S.WAYS * 3, (i) => S.paintFeather(Math.floor(i / 3), i % 3), [0, 1, 2, 10, 20]);
const cut = cells.map(({ name, p }) => {
  const { w: W, h: H, d } = p.px; let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1) console.log(`CUT by its canvas: ${name}`);
  return { name, d, W, x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, ax: p.ax, ay: p.ay };
});
const max = look ? 520 : 1024, order = cut.map((_, i) => i).sort((a, b) => cut[b].h - cut[a].h), pos: number[][] = [];
let x = 0, y = 0, row = 0;
for (const i of look ? cut.map((_, k) => k) : order) { const c = cut[i]; if (x + c.w > max) { x = 0; y += row + 2; row = 0; } pos[i] = [x, y]; x += c.w + 2; row = Math.max(row, c.h); }
const W = max, H = y + row, out = Buffer.alloc(W * H * 4);
cut.forEach((c, n) => { for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) for (let k = 0; k < 4; k++) out[((pos[n][1] + j) * W + pos[n][0] + i) * 4 + k] = c.d[((c.y0 + j) * c.W + c.x0 + i) * 4 + k]; });
if (look) {
  const Z = 3, big = Buffer.alloc(W * Z * H * Z * 4, 255);
  for (let j = 0; j < H * Z; j++) for (let i = 0; i < W * Z; i++) { const o = (Math.floor(j / Z) * W + Math.floor(i / Z)) * 4, a = out[o + 3] / 255; [90, 111, 92].forEach((g, k) => { big[(j * W * Z + i) * 4 + k] = Math.round(out[o + k] * a + g * (1 - a)); }); }
  writeFileSync(process.argv[3], encodePng(W * Z, H * Z, big));
} else {
  const films: Record<string, [number, number]> = {};
  cut.forEach((c, i) => { if (!films[c.name]) films[c.name] = [i, 1]; else films[c.name][1]++; });
  writeFileSync('godot/assets/fx/bosssigns.png', encodePng(W, H, out));
  writeFileSync('godot/assets/fx/bosssigns.json', JSON.stringify({ films, pics: cut.map((c, n) => [...pos[n], c.w, c.h, c.x0 - c.ax, c.y0 - c.ay]) }));
  console.log(`${cut.length} pictures, ${W} x ${H}: ${((W * H * 4) / 1e6).toFixed(1)} MB in memory`);
}
