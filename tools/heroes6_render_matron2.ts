// THE CHAIN MATRON REBUILT, PAINTED TO FILES (heroes6, 10 Dec 2026). His word on the first fix of her pose, 10 Dec 2026:
// “That’s not fixed”. She is rebuilt on the Brawler's stance and body (dev/sculpt_matron.ts); here she is painted from in front
// and from behind (truly turned, +90°, as the Brawler is), with the Brawler himself for the measure; tools/heroes6_sheet.py
// lays them out.
//   npx tsx tools/heroes6_render_matron2.ts <out dir> [--bones]
//   python3 tools/heroes6_sheet.py <out dir> <sheet dir> templar_matron2 "<title>"
// --bones writes a second set in <out dir>/bones/ with her bones drawn over her (each joint a dot, each bone a line), to
// look at her joints; the same sheet script lays those out too.
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { MATRON_CANVAS, paintMatron } from '../src/dev/sculpt_matron';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';
import type { V3 } from '../src/art/skeleton';

const out = process.argv[2] ?? 'shots/heroes6/matron2';
const bones = process.argv.includes('--bones');
type Pic = { w: number; h: number; d: Uint8ClampedArray };
const save = (dir: string, name: string, px: Pic): void => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), encodePng(px.w, px.h, px.d));
};
const look = {
  id: 'A',
  name: 'The Chain Matron, rebuilt',
  line: 'Stood on the Brawler’s stance and body: her weight on her right leg, the censer hanging from her fist with its weight just off the floor, a flame of cyan light over her open palm.',
};
const dirs = bones ? [out, path.join(out, 'bones')] : [out];
for (const dir of dirs) {
  save(dir, 'brawler_front.png', paintVeteran(VET_STANCE, 0).px);
  save(dir, 'brawler_back.png', paintVeteran(VET_STANCE, 90).px);
  const bonesLook = {
    ...look,
    name: 'The Chain Matron, rebuilt: her bones',
    line: 'Every joint drawn over her: white the spine, shoulders and hips, yellow the neck; her right arm green, her left red; her right leg blue (her weight on it), her left pink (free, its knee bent).',
  };
  fs.writeFileSync(path.join(dir, 'looks.json'), JSON.stringify([dir === out ? look : bonesLook], null, 1));
}
for (const [side, turn] of [['front', 0], ['back', 90]] as const) {
  const d = paintMatron(turn);
  save(out, `A_${side}.png`, d.px);
  if (!bones) continue;
  // (her bones over her: in colour each limb, white the spine and the shoulders, yellow the neck to the head)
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
  save(path.join(out, 'bones'), `A_${side}.png`, px);
}
console.log('canvas', MATRON_CANVAS.w, MATRON_CANVAS.h, '->', out);
