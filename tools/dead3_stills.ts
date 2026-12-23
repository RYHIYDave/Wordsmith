// THE PRISON'S DEAD, THE THIRD PART'S SHEETS, dead3_look.png and dead3_poses.png: node --import tsx tools/dead3_stills.ts <folder of third_*.png> <out folder>
// Today's figures read back out of godot/assets/monsters, as the game shows them (two-sided ones turned over for the other two sides).
import fs from 'node:fs';
import { paint } from '../src/art/dead_solid';
import { drawn } from '../src/art/dead_all';
import type { Any } from '../src/art/dead_all';
import { Sheet } from './dead_sheet';
import { DARK, PALE, label, px } from './dead_stills';
const [shots, out] = process.argv.slice(2);
function old(S: Sheet, name: string, v0: number, x: number, y: number, z: number): void {
  const j = JSON.parse(fs.readFileSync(`godot/assets/monsters/${name}.json`, 'utf8')), two = j.lens.length === 2 || (j.trueBack === 2 && j.lens.length === 3), flip = two && v0 > 1;
  const v = v0 === 1 && j.trueBack >= 0 ? j.trueBack : two ? v0 % 2 : v0;
  let n = 0; for (let i = 0; i < j.at.length; i += 4) if (j.at[i] === v && j.at[i + 1] === 0 && j.at[i + 2] === 0) n = j.at[i + 3];
  const [sh, fx, fy, fw, fh, p] = j.frames[n], P = j.parts[p], im = px(`godot/assets/monsters/${j.sheets[sh]}`), k0 = P.density / 2;
  for (let b = 0; b < fh; b++) for (let a = 0; a < fw; a++) {
    const q = ((fy + b) * im.w + fx + a) * 4, k = im.d[q + 3] / 255; if (!k) continue;
    const X = flip ? P.ax * 2 * k0 - a - 1 : a - P.ax * 2 * k0;
    for (let s = 0; s < z; s++) for (let t = 0; t < z; t++) { const xx = Math.round(x + X * z) + t, yy = Math.round(y + (b - P.ay * 2 * k0) * z) + s; if (xx < 0 || yy < 0 || xx >= S.w || yy >= S.h) continue; const e = (yy * S.w + xx) * 4; for (let c = 0; c < 3; c++) S.d[e + c] = Math.round(S.d[e + c] * (1 - k) + im.d[q + c] * k); }
  }
}
const Z = 6, CW = 104 * Z, BIG = 1180, W = CW * 4 + BIG;
const F: { who: Any; was: string; name: string; h: number; foot: number; big: [number, number, number, number]; look: number }[] = [
  { who: 'boneward', was: 'boneward', name: 'THE BONEWARD AND HIS DOOR', h: 88, foot: 70, big: [2, 520, 990, 12], look: 0 },
  { who: 'shade', was: 'shade', name: 'THE SHADE', h: 74, foot: 50, big: [2, 560, 640, 12], look: 1 },
  { who: 'golem', was: 'golem', name: 'THE OSSUARY GOLEM', h: 106, foot: 90, big: [2, 640, 1150, 12], look: 0 },
  { who: 'bat', was: 'bat4', name: 'THE BAT (same moves, same frames)', h: 78, foot: 72, big: [3, 420, 840, 12], look: 0 },
];
const top = F.reduce((a, f) => a + f.h * 2 * Z, 0), LH = 100 * Z, GH = 600, S = new Sheet(W, top + 30 + LH + (GH + 30) * 3, '#17151f'), L: [number, number, string][] = [];
let y = 0;
for (const f of F) {
  const h = f.h * Z;
  for (let v = 0; v < 4; v++) {
    S.box(v * CW, y, CW - 4, h - 4, DARK); S.box(v * CW, y + h, CW - 4, h - 4, DARK);
    old(S, f.was, v, v * CW + CW / 2, y + f.foot * Z, Z);
    S.put(paint(drawn(f.who, f.look, 'idle', 0, v), v), v * CW + CW / 2, y + h + f.foot * Z, Z);
  }
  S.box(CW * 4, y, BIG, h * 2 - 4, DARK);
  S.put(paint(drawn(f.who, f.look, 'idle', 0, f.big[0]), f.big[0]), CW * 4 + f.big[1], y + f.big[2], f.big[3]);
  L.push([8, y + 6, `${f.name}: TODAY`], [8, y + h + 6, 'NEW'], [CW * 4 + 8, y + 6, 'NEW, TWELVE TIMES']);
  y += h * 2;
}
y += 30;
L.push([8, y - 24, 'THE LOOKS, ON DARK AND ON PALE: THE SHADE TALL, WITH THE NOOSE, CRAWLING; THE GOLEM WITH ONE ARM HEAVY, OR THE OTHER']);
([['shade', 0], ['shade', 1], ['shade', 2], ['golem', 0], ['golem', 1]] as const).forEach(([w, n], i) => { const c = Math.floor(W / 5); S.box(i * c, y, c - 4, LH - 4, i % 2 ? PALE : DARK); S.put(paint(drawn(w, n, 'idle', 0, n === 1 ? 2 : 0), n === 1 ? 2 : 0), i * c + (c >> 1), y + (w === 'golem' ? 86 : 68) * Z, Z); });
y += LH + 30;
[['floor3', 'FLOOR 3, THE BONEWARDS AMONG EIGHT'], ['floor2', 'FLOOR 2, SIX SHADES'], ['floor6', "FLOOR 6'S LIGHT STONE, SIX SHADES"], ['floor4', 'FLOOR 4, TWO GOLEMS'], ['floor1', 'FLOOR 1, SIX BATS']].forEach(([f, t], i) => ['today', 'new'].forEach((n, j) => {
  const im = px(`${shots}/third_${f}_${n}.png`), c = Math.floor(W / 4), w = Math.min(c - 4, im.w), x0 = ((i % 2) * 2 + j) * c, y0 = y + (i >> 1) * (GH + 30), sx = (im.w - w) >> 1, h = Math.min(GH - 4, im.h);
  for (let b = 0; b < h; b++) im.d.copy(S.d, ((y0 + b) * W + x0) * 4, (b * im.w + sx) * 4, (b * im.w + sx + w) * 4);
  L.push([x0 + 8, y0 - 24, `AS THE PHONE SHOWS IT: ${t}: ${n === 'new' ? 'NEW' : 'TODAY'}`]);
}));
S.save(`${out}/dead3_look.png`); label(`${out}/dead3_look.png`, L);
// --- the key drawings ---
const R: [string, Any, number, string, number, number[]][] = [
  ["THE BONEWARD'S THRUST (lands on 21)", 'boneward', 0, 'attack', 0, [6, 16, 19, 20, 21, 31]], ['HIS BASH, the spear gone (lands on 17): the foot of the door leaves the floor', 'boneward', 0, 'bash', 0, [6, 14, 16, 17, 18, 27]],
  ['HIS DEATH: the door stands a moment by itself', 'boneward', 0, 'die', 2, [2, 13, 20, 28, 33, 50]],
  ["THE SHADE'S RAKE (lands on 15)", 'shade', 1, 'attack', 0, [4, 9, 13, 14, 15, 17]], ['THE SAME IN PASSING, from the side (lands on 15)', 'shade', 0, 'sweep', 2, [6, 13, 14, 15, 16, 18]], ['STRUCK: torn across the middle', 'shade', 2, 'reel', 0, [0, 2, 4, 5, 7, 9]],
  ['DEATH, the light takes it', 'shade', 0, 'die', 2, [2, 6, 12, 18, 24, 40]], ['DEATH, it sinks; a hand stays', 'shade', 1, 'die2', 0, [4, 12, 20, 26, 36, 46]], ['OUT OF THE FOOT OF A WALL', 'shade', 0, 'crawl', 0, [4, 9, 12, 16, 20, 26]],
  ["THE GOLEM'S SWING, across (lands on 18)", 'golem', 0, 'attack', 2, [6, 15, 17, 18, 19, 21]], ['THE SAME FROM HIS OTHER SIDE, the other arm heavy', 'golem', 1, 'attack', 2, [6, 15, 17, 18, 19, 21]], ['STRUCK: bones out of him, and back', 'golem', 0, 'reel', 0, [0, 2, 6, 10, 14, 16]],
  ['DEATH: row by row, from the top', 'golem', 0, 'die', 2, [8, 20, 26, 32, 40, 60]], ['THE HURLED SKULL (drawn, not in the game: Godot\'s golem has no throw)', 'golem', 0, 'throw', 0, [16, 24, 40, 42, 43, 52]],
];
const z = 3, cw = 136 * z, Q = new Sheet(cw * 6, R.reduce((a, q) => a + (q[1] === 'golem' ? 134 : q[1] === 'shade' ? 104 : 104) * z, 0), '#17151f'), L2: [number, number, string][] = [];
y = 0;
R.forEach(([t, w, n, m, v, fr], r) => { const h = (w === 'golem' ? 134 : 104) * z; fr.forEach((f, i) => { Q.box(i * cw, y, cw - 4, h - 4, r % 2 ? DARK : '#2b2a33'); Q.put(paint(drawn(w, n, m, f, v), v), i * cw + 66 * z, y + h - 32 * z, z); L2.push([i * cw + 8, y + h - 26, `picture ${f}`]); }); L2.push([8, y + 6, t]); y += h; });
Q.save(`${out}/dead3_poses.png`); label(`${out}/dead3_poses.png`, L2);
