// THE PRISON'S DEAD: the two sheets of stills. node --import tsx tools/dead_stills.ts <folder of pack_*.png> <out folder>
// TODAY'S figures read back out of godot/assets/monsters; the packs are the running game's (check_dead2.gd --part=pack).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ASTAND, STAND, figure } from '../src/art/dead_bones';
import type { Look } from '../src/art/dead_bones';
import { paint } from '../src/art/dead_solid';
import { frame } from '../src/art/dead_moves';
import { Sheet } from './dead_sheet';
export const DARK = '#24222e', PALE = '#aea6a4';
export const px = (f: string): { w: number; h: number; d: Buffer } => { const b = execFileSync('python3', ['-W', 'ignore', '-c', 'import sys;from PIL import Image;i=Image.open(sys.argv[1]).convert("RGBA");sys.stdout.buffer.write(i.width.to_bytes(4,"big")+i.height.to_bytes(4,"big")+i.tobytes())', f], { maxBuffer: 1 << 28 }); return { w: b.readUInt32BE(0), h: b.readUInt32BE(4), d: b.subarray(8) }; };
export function old(S: Sheet, who: string, v: number, x: number, y: number, z: number): void {
  const j = JSON.parse(fs.readFileSync(`godot/assets/monsters/${who}.json`, 'utf8')), im = px(`godot/assets/monsters/${j.sheets[0]}`);
  let n = 0; for (let i = 0; i < j.at.length; i += 4) if (j.at[i] === v && j.at[i + 1] === 0 && j.at[i + 2] === 0) n = j.at[i + 3];
  const [, fx, fy, fw, fh, p] = j.frames[n], P = j.parts[p];
  for (let b = 0; b < fh; b++) for (let a = 0; a < fw; a++) {
    const q = ((fy + b) * im.w + fx + a) * 4, k = im.d[q + 3] / 255; if (!k) continue;
    for (let s = 0; s < z; s++) for (let t = 0; t < z; t++) { const e = ((y + (b - P.ay * 2) * z + s) * S.w + x + (a - P.ax * 2) * z + t) * 4; for (let c = 0; c < 3; c++) S.d[e + c] = Math.round(S.d[e + c] * (1 - k) + im.d[q + c] * k); }
  }
}
export const label = (f: string, L: [number, number, string][], h?: number): void => { execFileSync('python3', ['-W', 'ignore', '-c', 'import sys,json;from PIL import Image,ImageDraw,ImageFont;i=Image.open(sys.argv[1]).convert("RGB");d=ImageDraw.Draw(i);f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",16)\nfor x,y,t in json.loads(sys.argv[2]):d.text((x,y),t,font=f,fill="#f4e6c4")\nh=int(sys.argv[3]);i=i.crop((0,0,i.width,h)) if h else i;i.save(sys.argv[1],optimize=True)', f, JSON.stringify(L), String(h ?? 0)]); };
if (process.argv[1]?.endsWith('dead_stills.ts')) {
const [shots, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
// --- the look ---
const Z = 6, CW = 76 * Z, CH = 78 * Z, W = CW * 4 + 660, S = new Sheet(W, CH * 4 + 30 + 90 * Z + 30 + 860, '#17151f');
const names: [number, number, string][] = [];
(['skeleton', 'archer'] as const).forEach((who, r) => {
  for (let v = 0; v < 4; v++) {
    const y0 = r * CH * 2;
    S.box(v * CW, y0, CW - 4, CH - 4, DARK); S.box(v * CW, y0 + CH, CW - 4, CH - 4, DARK);
    old(S, who, v, v * CW + 34 * Z, y0 + 62 * Z, Z);
    S.put(paint(figure(who === 'archer' ? ASTAND : STAND, { who, n: 0 }), v), v * CW + 38 * Z, y0 + CH + 62 * Z, Z);
  }
  names.push([8, r * CH * 2 + 6, `${who === 'archer' ? 'THE BONE ARCHER' : 'THE SKELETON'}, TODAY`], [8, r * CH * 2 + CH + 6, 'NEW']);
  // (one at twelve times)
  S.box(CW * 4, r * CH * 2, 656, CH * 2 - 4, DARK);
  S.put(paint(figure(who === 'archer' ? ASTAND : STAND, { who, n: who === 'archer' ? 0 : 1 }), who === 'archer' ? 2 : 0), CW * 4 + (who === 'archer' ? 310 : 400), r * CH * 2 + 730, 12);
  names.push([CW * 4 + 8, r * CH * 2 + 6, 'NEW, TWELVE TIMES']);
});
const y1 = CH * 4 + 30;
for (let i = 0; i < 6; i++) {
  const K: Look = { who: i < 3 ? 'skeleton' : 'archer', n: (i % 3) as 0 }, w = Math.floor(W / 6);
  S.box(i * w, y1, w - 4, 80 * Z, i % 2 ? PALE : DARK);
  S.put(paint(figure(i < 3 ? STAND : ASTAND, K), i % 3 === 1 ? 2 : 0), i * w + (w >> 1), y1 + 66 * Z, Z);
}
names.push([8, y1 - 24, 'THREE LOOKS EACH OUT OF THE SAME BONES, ON DARK AND ON PALE']);
const y2 = y1 + 84 * Z + 30;
['floor1_today', 'floor1_new', 'floor6_today', 'floor6_new'].forEach((n, i) => {
  const im = px(`${shots}/pack_${n}.png`), w = Math.floor(W / 4), h = 400, sx = 632 - (w >> 1), sy = 100;
  for (let y = 0; y < h; y++) for (let x = 0; x < w - 4; x++) im.d.copy(S.d, ((y2 + y) * W + i * w + x) * 4, ((sy + y) * im.w + sx + x) * 4, ((sy + y) * im.w + sx + x) * 4 + 4);
  names.push([i * w + 8, y2 - 24, `AS LARGE AS ON THE PHONE: ${n.startsWith('floor1') ? 'FLOOR 1' : 'FLOOR 6'}, ${n.endsWith('new') ? 'NEW' : 'TODAY'}`]);
});
S.save(`${out}/dead_look.png`); label(`${out}/dead_look.png`, names, y2 + 404);
// --- the poses ---
const ROWS: [string, Look, string, number, number[]][] = [
  ["THE SKELETON'S HEAVE (lands on 12)", { who: 'skeleton', n: 0 }, 'attack', 0, [3, 8, 11, 12, 13, 18]], ['HIS BACKHAND (lands on 12)', { who: 'skeleton', n: 1 }, 'sweep', 2, [4, 9, 11, 12, 13, 15]],
  ["THE ARCHER'S SHOT (looses on 17)", { who: 'archer', n: 0 }, 'attack', 0, [3, 8, 15, 17, 19, 22]], ['STRUCK', { who: 'skeleton', n: 2 }, 'reel', 0, [0, 1, 2, 4, 6, 8]],
  ['HE BURSTS (the skull looks at you, then its light goes)', { who: 'skeleton', n: 0 }, 'die', 0, [2, 5, 10, 18, 42, 60]], ['OUT OF THE FLOOR', { who: 'skeleton', n: 0 }, 'crawl', 0, [2, 6, 11, 15, 20, 24]],
];
const z = 4, cw = 124 * z, ch = 112 * z, Q = new Sheet(cw * 6, ch * ROWS.length, '#17151f'), L2: [number, number, string][] = [];
ROWS.forEach(([t, K, m, v, fs2], r) => { fs2.forEach((f, i) => { Q.box(i * cw, r * ch, cw - 4, ch - 4, r % 2 ? DARK : '#2b2a33'); Q.put(paint(frame(K, m, f, v), v), i * cw + 54 * z, r * ch + 82 * z, z); L2.push([i * cw + 8, r * ch + ch - 26, `picture ${f}`]); }); L2.push([8, r * ch + 6, t]); });
Q.save(`${out}/dead_poses.png`); label(`${out}/dead_poses.png`, L2);
}
