// THE CHAIN MATRON'S POSES, PAINTED TO FILES (heroes6, 10 Dec 2026). His word on the Templar's look 10: “I like the chain matron
// but it’s still looks weird.  Like her pose or joints are wrong”. Her pose fixed (A), and two more for him to choose from (B
// ready to swing, C the censer slung over her shoulder), each from in front and from behind (truly turned, +90°, as the Brawler
// is), and the Brawler himself for the measure; tools/heroes6_sheet.py lays them out.
//   npx tsx tools/heroes6_render_matron.ts <out dir> [--bones]
//   python3 tools/heroes6_sheet.py <out dir> <sheet dir> templar_matron "Templar: the Chain Matron, her pose fixed, and two more"
// --bones also writes each pose's bones drawn over her (NN_front_bones.png), to look at her joints.
import fs from 'node:fs';
import path from 'node:path';
import { encodePng } from './png.mjs';
import { MATRON_POSES, TEMPLAR_CANVAS, paintTemplar, sculptTemplar } from '../src/dev/sculpt_templar';
import { VET_STANCE, paintVeteran } from '../src/dev/sculpt_veteran';
import { draw } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

const out = process.argv[2] ?? 'shots/heroes6/matron';
const bones = process.argv.includes('--bones');
fs.mkdirSync(out, { recursive: true });
const save = (name: string, px: { w: number; h: number; d: Uint8ClampedArray }): void => {
  fs.writeFileSync(path.join(out, name), encodePng(px.w, px.h, px.d));
};
save('brawler_front.png', paintVeteran(VET_STANCE, 0).px);
save('brawler_back.png', paintVeteran(VET_STANCE, 90).px);
const ids = ['A', 'B', 'C'];
fs.writeFileSync(path.join(out, 'looks.json'), JSON.stringify(MATRON_POSES.map((l, i) => ({ id: ids[i], name: l.name.replace(/^[A-C]: /, ''), line: l.line })), null, 1));
MATRON_POSES.forEach((look, i) => {
  for (const [side, turn] of [['front', 0], ['back', 90]] as const) {
    const d = paintTemplar(look, turn);
    save(`${ids[i]}_${side}.png`, d.px);
    if (!bones) continue;
    // (her bones, in red over her: each joint a dot, each bone a line)
    const fig = sculptTemplar(look, turn);
    const st = draw(fig.sc, 'front', TEMPLAR_CANVAS.ax, TEMPLAR_CANVAS.ay, TEMPLAR_CANVAS).st;
    const px = { w: d.px.w, h: d.px.h, d: new Uint8ClampedArray(d.px.d) };
    const scr = (p: V3): [number, number] => {
      const [x, y] = st.at(fig.sc.at(p));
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
      [s.pelvis, s.neck, [255, 255, 255]], [s.shoulderL, s.shoulderR, [255, 255, 255]],
    ];
    for (const [a, b, c] of lines) {
      const [x0, y0] = scr(a);
      const [x1, y1] = scr(b);
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let k = 0; k <= n; k++) dot(x0 + ((x1 - x0) * k) / n, y0 + ((y1 - y0) * k) / n, c);
    }
    save(`${ids[i]}_${side}_bones.png`, px);
  }
  console.log(`${ids[i]} ${look.name}`);
});
