// WHAT CAN BE COUNTED ABOUT HIM:      npx tsx tools/first/ranger_check.ts [guard | town | run | 'town run']
//   his stand and his run close; the string hand is on the string; feet stand where they stand; nothing goes under the floor; no bone stretches; no picture is cut at its canvas.
import { Dress, paintRanger } from '../../src/art/first/ranger';
import { RF_BODY, RF_CANVAS, RF_SIDES, bowOf } from '../../src/art/first/ranger_bones';
import { len, sub } from '../../src/art/first/ranger_paint';
import { RF_ROUND, RF_RUN_BEAT, breeze, guardAt, runAt, runWind, townAt } from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { boxOf } from './ranger_sheet';
const DT = 1 / 240, B = RF_BODY;
for (const [name, pose, wind, round] of [['guard', guardAt, (t: number) => breeze(t), RF_ROUND], ['town', townAt, (t: number) => breeze(t, 0.5), RF_ROUND], ['run', (t: number) => runAt(t / 0.52), (t: number) => runWind(t / 0.52), 0.52], ['town run', (t: number) => runAt(t / 0.52, true), (t: number) => runWind(t / 0.52), 0.52]] as const) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const d = new Dress(solve(B, pose(0)), wind(0), 0, name.includes('run') ? RF_RUN_BEAT : undefined), n = Math.round(round / DT), at = (i: number): number => (i / n) * round;
  for (let i = 0; i < n * 5; i++) d.step(solve(B, pose(at(i % n))), wind(at(i % n)), round / n);
  const a = d.still(), foot0 = solve(B, pose(0)); let step = 0, was = a, off = 0, low = 99, bone = 0, slide = 0, box = [999, 999, 0, 0];
  for (let i = 0; i < n; i++) {
    const s = solve(B, pose(at(i))), q = pose(at(i)), b = bowOf(s, q);
    d.step(s, wind(at(i)), round / n);
    if (i % 8 === 0) { const now = d.still(); step = Math.max(step, ...now.cloth[0].flatMap((r, y) => r.map((p, x) => len(sub(p, was.cloth[0][y][x]))))); was = now; if (i % 48 === 0) for (const side of RF_SIDES) { const c = boxOf([paintRanger(s, q, side, now).drawn.px], 0); box = [Math.min(box[0], c[0]), Math.min(box[1], c[1]), Math.max(box[2], c[2]), Math.max(box[3], c[3])]; } }
    if (name === 'guard') { off = Math.max(off, len(sub(s.handR, b.nock))); slide = Math.max(slide, len(sub(s.toeL, foot0.toeL)), len(sub(s.toeR, foot0.toeR))); low = Math.min(low, b.foot[2]); }
    low = Math.min(low, s.toeL[2], s.toeR[2], s.heelL[2], s.heelR[2]);
    bone = Math.max(bone, Math.abs(len(sub(s.kneeL, s.hipL)) - B.thigh), Math.abs(len(sub(s.ankleR, s.kneeR)) - B.shank), Math.abs(len(sub(s.elbowL, s.shoulderL)) - B.upperArm), Math.abs(len(sub(s.handR, s.elbowR)) - B.foreArm));
  }
  const z = d.still(), gap = Math.max(...z.cloth[0].flatMap((r, y) => r.map((p, x) => len(sub(p, a.cloth[0][y][x])))), ...z.plume.map((p, i) => len(sub(p, a.plume[i])))), leaf = Math.max(...z.cloth.slice(1).flatMap((c, k) => c.flatMap((r, y) => r.map((p, x) => len(sub(p, a.cloth[k + 1][y][x]))))));
  console.log(`${name}: cloak and feather close within ${gap.toFixed(2)}, leaves ${leaf.toFixed(2)}; cloak's most in a thirtieth ${step.toFixed(1)}; string hand off the string ${off.toFixed(2)}; feet slide ${slide.toFixed(2)}; lowest ${low.toFixed(2)}; bones stretch ${bone.toFixed(3)}; on the canvas ${box.join(' ')} of ${RF_CANVAS.w} ${RF_CANVAS.h}`);
}
