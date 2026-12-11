// THE CHAIN MATRON ON A BODY OF HER OWN, PAINTED TO FILES (heroes6, 11 Dec 2026). His word on the second try (stood on the
// Brawler's stance): “No, she absolutely should not be built on the brawler”. She has her own body and stances here
// (dev/sculpt_matron3.ts), painted in three takes, each from in front and from behind (truly turned, +90°); the Brawler is
// painted too, only to stand beside her at the game's own size for the measure. tools/heroes6_sheet.py lays them out.
//   npx tsx tools/heroes6_render_matron3.ts <out dir> [--bones] [--ward]
//   python3 tools/heroes6_sheet.py <out dir> <sheet dir> templar_matron3 "<title>" "<line under it>"
// --bones writes a second set in <out dir>/bones/ with her bones drawn over her (each joint a dot, each bone a line).
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { paintMatron } from '../src/dev/sculpt_matron3';
import type { MatronTake } from '../src/dev/sculpt_matron3';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';
import type { V3 } from '../src/art/skeleton';

const out = process.argv[2] ?? 'shots/heroes6/matron3';
const bones = process.argv.includes('--bones');
type Pic = { w: number; h: number; d: Uint8ClampedArray };
const save = (dir: string, name: string, px: Pic): void => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), encodePng(px.w, px.h, px.d));
};
const TAKES: { id: string; take?: MatronTake; name: string; line: string }[] = [
  { id: 'A', name: 'At rest, the light in her palm', line: 'Her weight settled on her right leg, the censer hanging from her fist with its weight just off the floor; her left hand open before her breast, a flame of cyan light over it.' },
  { id: 'B', name: 'The light raised', line: 'As A, the censer at her side; her left arm raised, the elbow out and bent, the open hand over her head, the flame over it.' },
  { id: 'C', name: 'Ready to swing', line: 'Her right forearm up before her, the elbow at her side, the chain held short in her fist and the censer hanging before her knee; her left hand low by her hip, the flame over it.' },
];
// --ward: the ward takes instead (his answers of 11 Dec 2026: the flail and the ward shield her focus)
const WARD_TAKES: { id: string; take?: MatronTake; name: string; line: string }[] = [
  { id: 'A', take: 'WA', name: 'The ward on her forearm', line: 'The ward of light strapped flat on her left forearm as a real shield sits, the arm bent and held across before her, the fist closed on its grip; the spiked censer swinging on its chain from her right fist; her chin up.' },
  { id: 'B', take: 'WB', name: 'The ward from her outstretched hand', line: 'Her left arm reached out before her, the palm open and turned out, the ward of light standing out from it; the spiked censer swinging on its chain from her right fist; her chin up.' },
];
if (process.argv.includes('--ward')) TAKES.splice(0, TAKES.length, ...WARD_TAKES);
const dirs = bones ? [out, path.join(out, 'bones')] : [out];
for (const dir of dirs) {
  save(dir, 'brawler_front.png', paintVeteran(VET_STANCE, 0).px);
  save(dir, 'brawler_back.png', paintVeteran(VET_STANCE, 90).px);
  fs.writeFileSync(path.join(dir, 'looks.json'), JSON.stringify(TAKES.map(({ take: _t, ...t }) => (dir === out ? t : { ...t, name: `${t.name}: her bones` })), null, 1));
}
for (const take of TAKES) {
  for (const [side, turn] of [['front', 0], ['back', 90]] as const) {
    const d = paintMatron(take.take ?? (take.id as MatronTake), turn);
    save(out, `${take.id}_${side}.png`, d.px);
    if (!bones) continue;
    // (her bones over her: white the spine, the shoulders and the hips, yellow the neck; her right arm green, her left red;
    // her right leg blue, her left pink)
    const px: Pic = { w: d.px.w, h: d.px.h, d: new Uint8ClampedArray(d.px.d) };
    const fig = d.fig;
    const scr = (p: V3): [number, number] => {
      const [x, y] = d.st.at(fig.sc.at(p));
      return [x, y];
    };
    const dot = (x: number, y: number, c: [number, number, number]): void => {
      const X = Math.round(x);
      const Y = Math.round(y);
      if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
      const k = (Y * px.w + X) * 4;
      px.d[k] = c[0];
      px.d[k + 1] = c[1];
      px.d[k + 2] = c[2];
      px.d[k + 3] = 255;
    };
    const s = fig.s;
    const lines: [V3, V3, [number, number, number]][] = [
      [s.shoulderL, s.elbowL, [255, 80, 80]], [s.elbowL, s.handL, [255, 160, 80]],
      [s.shoulderR, s.elbowR, [80, 255, 80]], [s.elbowR, s.handR, [160, 255, 80]],
      [s.hipL, s.kneeL, [255, 80, 255]], [s.kneeL, s.ankleL, [255, 160, 255]],
      [s.hipR, s.kneeR, [80, 160, 255]], [s.kneeR, s.ankleR, [160, 200, 255]],
      [s.pelvis, s.neck, [255, 255, 255]], [s.shoulderL, s.shoulderR, [255, 255, 255]], [s.hipL, s.hipR, [255, 255, 255]],
      [s.neck, s.head, [255, 230, 90]],
    ];
    for (const [a, b, c] of lines) {
      const [x0, y0] = scr(a);
      const [x1, y1] = scr(b);
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= n; k++) dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
    }
    for (const j of [s.shoulderL, s.shoulderR, s.elbowL, s.elbowR, s.handL, s.handR, s.hipL, s.hipR, s.kneeL, s.kneeR, s.ankleL, s.ankleR, s.neck, s.pelvis]) {
      const [x, y] = scr(j);
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) dot(x + dx - 0.5, y + dy - 0.5, [255, 255, 255]);
    }
    save(path.join(out, 'bones'), `${take.id}_${side}.png`, px);
  }
  console.log(take.id, take.name);
}
