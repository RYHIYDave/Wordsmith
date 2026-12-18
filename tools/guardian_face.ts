// THE CLUB OVER HIS FACE, MEASURED (the second checker's fault 3, 18 Dec 2026: the club's head lay over his face at the strike):
// for every frame of his swing, from each of his four sides, whether any of the club (its haft and its head, each as rounds along
// it) is drawn over his face (his eyes down to his tusks): nearer the eye than his face and meeting its round on the picture.
//   npx esbuild tools/guardian_face.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs [list]
import { BR_SIDES } from '../src/art/brute2_art';
import { clubOf, sculptBrute, segsOf } from '../src/art/brute2_sculpt';
import { GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

const list = process.argv[2] ?? 'swing';
const c = GD_CLIPS[list];
// (the line to the eye from each side, in his own lengths: up 30 degrees, toward his corner; measured, tools/guardian_coil.ts)
const EYE: [number, number][] = [[-46, 30], [-134, 30], [44, 30], [136, 30]];
const toEye = (v: number): V3 => {
  const [h, u] = EYE[v].map((a) => (a * Math.PI) / 180);
  return [Math.cos(h) * Math.cos(u), Math.sin(h) * Math.cos(u), Math.sin(u)];
};
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const bad: string[] = [];
for (let v = 0; v < 4; v++) {
  const e = toEye(v);
  for (let i = 0; i < c.frames; i++) {
    const q = poseAt(c, i / c.fps);
    const d = sculptBrute('front', q, 45 + BR_SIDES[v].turn);
    const eyes = d.eyes;
    if (!eyes.length) continue;
    const face: V3 = mul(eyes.reduce((a, b) => add(a, b), [0, 0, 0] as V3), 1 / eyes.length);
    const fc = add(face, [0, 0, -4]);
    // (only where his face is turned to the eye: from behind, his head is between)
    const t0 = segsOf(q).chest([0, 0, 0]);
    const t1 = segsOf(q).chest([1, 0, 0]);
    const fwd: V3 = [t1[0] - t0[0], t1[1] - t0[1], t1[2] - t0[2]];
    const turn = ((q.headTurn ?? 0) * Math.PI) / 180;
    const fw: V3 = [fwd[0] * Math.cos(turn) - fwd[1] * Math.sin(turn), fwd[0] * Math.sin(turn) + fwd[1] * Math.cos(turn), fwd[2]];
    if (dot(fw, e) <= 0.1) continue;
    const f2 = d.at(fc);
    const o = segsOf(q).hips([0, 0, 30]);
    const a0 = d.at(o);
    const a1 = d.at(add(o, [0, 0, 10]));
    const unit = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]) / 10;
    const { end, dir } = clubOf(q);
    let worst = -Infinity;
    for (let k = 4; k <= 46; k += 2) {
      const p = add(end, mul(dir, k));
      const r = k < 26 ? 2.6 : 5.5;
      if (dot(p, e) <= dot(fc, e)) continue;
      const p2 = d.at(p);
      const gap = Math.hypot(p2[0] - f2[0], p2[1] - f2[1]) / unit - (r + 8.5);
      worst = Math.max(worst, -gap);
    }
    if (worst > 0) bad.push(`${list} ${i + 1} ${['toward R', 'away R', 'toward L', 'away L'][v]}: over his face by ${worst.toFixed(1)}`);
  }
}
console.log(bad.length ? bad.join('\n') : 'nothing of the club over his face');
console.log(`FACE: ${bad.length} frame-sides with the club over his face`);
