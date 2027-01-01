// THE CANNONEER DRAWN ANEW, CHECKED through every picture of a move:   npx tsx tools/first/cannoneer_check.ts [move ...]
//   his hands reach what they hold; a foot that is down stays on its stone (`vx` told); none of him is cut off by the canvas; how much of an arm lies in the gun.
import { poseCf, gunR, CF_BUILD } from '../../src/art/first/cannoneer_bones';
import { CF_CANVAS, CF_SIDES, paintCf } from '../../src/art/first/cannoneer';
import { CF_MOVES, CF_REST } from '../../src/art/first/cannoneer_stands';
import { lerp3 } from '../../src/art/skeleton';
import { paintWithoutCanvas } from '../../tests/helpers';
declare const process: { argv: string[] };
paintWithoutCanvas();
const names = process.argv.slice(2);
for (const [name, m] of Object.entries(CF_MOVES)) {
  if (names.length && !names.includes(name)) continue;
  let miss = 0, slide = 0, under = 0, edge = 1e9, into = 0, whereInto = '';
  const last = m.loop ? m.n : m.n + 1, step = m.n > 40 ? 5 : 1;
  let was: ReturnType<typeof poseCf> | null = null;
  for (let f = 0; f < last; f += step) {
    const p = poseCf(m, CF_REST, f), v = p.q as unknown as { vx?: number }, vx = v.vx ?? 0;
    miss = Math.max(miss, p.miss);
    for (const S of ['L', 'R'] as const) {
      const t = (S === 'L' ? p.s.toeL : p.s.toeR), h = (S === 'L' ? p.s.heelL : p.s.heelR);
      under = Math.min(under, t[2], h[2]);
      if (was) { const t0 = S === 'L' ? was.s.toeL : was.s.toeR; if (t[2] < 0.25 && t0[2] < 0.25) slide = Math.max(slide, Math.hypot(t[0] - t0[0] + vx * step, t[1] - t0[1])); }
      const sh = S === 'L' ? p.s.shoulderL : p.s.shoulderR, e = S === 'L' ? p.s.elbowL : p.s.elbowR, a = S === 'L' ? p.s.handL : p.s.handR;
      for (const [n, q, r] of [['upper', lerp3(sh, e, 0.6), CF_BUILD.armR[1]], ['elbow', e, CF_BUILD.armR[1]], ['fore', lerp3(e, a, 0.45), CF_BUILD.armR[1] + 1]] as const) { const d = gunR(p.gun, q) + r; if (d > into) { into = d; whereInto = `${n}${S} ${f}`; } }
    }
    was = p;
    if (f % (step * 3) === 0) for (const side of CF_SIDES) {
      const { px } = paintCf(p, side), { w, h, d } = px;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) edge = Math.min(edge, x, y, w - 1 - x, h - 1 - y);
    }
  }
  console.log(`${name.padEnd(12)} hands off by ${miss.toFixed(2)}  foot slides ${slide.toFixed(2)}  under the floor ${under.toFixed(2)}  free of the canvas's edge ${edge} of ${CF_CANVAS.w}x${CF_CANVAS.h}  arm in the gun ${into.toFixed(1)} ${whereInto}`);
}
