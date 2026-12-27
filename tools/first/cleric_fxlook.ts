// HER BLOWS WITH WHAT FLIES FROM THEM, on the bare jointed figure.   npx tsx tools/first/cleric_fxlook.ts <out.png> <times> <move:side:frames> ...
import { MOVES, poseOf, FR } from '../../src/art/first/cleric_moves';
import { layBlow } from '../../src/art/first/cleric_fx';
import { CF_SPIN, bareForm } from '../../src/art/first/cleric_bare';
import { Form, camera, paint } from '../../src/art/first/cleric_paint';
import { CV } from './cleric_wire';
import { cell, sheet } from './cleric_poses';
declare const process: { argv: string[]; env: Record<string, string | undefined> };
const [out, k, ...rows] = process.argv.slice(2), E = process.env, W = Number(E.W ?? 300), H = Number(E.H ?? 230), DX = Number(E.DX ?? W / 2), DY = Number(E.DY ?? 80), BG = E.BG === 'light' ? [168, 158, 142] : [44, 42, 66];
sheet(out, Number(k), rows.map((r) => {
  const [m, sd, fs] = r.split(':'), l = fs.includes('-') ? (([a, b]): number[] => Array.from({ length: b - a + 1 }, (_, i) => a + i))(fs.split('-').map(Number)) : fs.split(',').map(Number);
  return l.map((fr) => {
    const p = poseOf(MOVES[m], fr * FR), cam = camera(CF_SPIN[sd as 'side'], CV.ax, CV.ay, CV.w, CV.h), him = paint(bareForm(p.s, { head: p.iron, shield: p.pane.s > 0.3 ? p.shield : null, blow: p.lag.map((v) => v * 1.4) as never, veil: [p.veil[0] - 6, p.veil[1], p.veil[2] - 10] }), cam, { rim: '#1f7f92' }), f = new Form();
    layBlow(f, m, fr, cam.eye);
    const fx = paint(f, cam, { rim: null }), d = him.px.d;
    for (let i = 0; i < him.z.length; i++) if (fx.part[i] >= 0 && fx.z[i] > him.z[i] - 2) for (let e = 0; e < 4; e++) d[i * 4 + e] = fx.px.d[i * 4 + e];
    return cell(him.px, W, H, DX, DY, BG);
  });
}), W, H);
