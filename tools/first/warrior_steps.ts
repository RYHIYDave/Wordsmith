// WHERE A BLOW'S FORCE IS, picture by picture, in the force card's own view (due east, the rules' step left out):  npx tsx tools/first/warrior_steps.ts [blow ...]
// the point's way into each picture (shares of his height; as a share of the fastest), the chest's place, and how straight each arm is.
import { WF_BODY, sideCam, swordOf } from '../../src/art/warrior_first';
import { BLOWS, BLOWS_BARE, blowSkeleton } from '../../src/art/first/warrior_blows';
import type { V3 } from '../../src/art/skeleton';

const cam = sideCam('side'), at = (p: V3): [number, number] => { const [x, y] = cam.at(p); return [x - cam.ax, y - cam.ay]; }, H = 72 * (cam.at([0, 0, 0])[1] - cam.at([0, 0, 1])[1]), arm = WF_BODY.upperArm + WF_BODY.foreArm;
for (const id of (process.argv.slice(2).length ? process.argv.slice(2) : ['cut1', 'cut2', 'cut3']) as (keyof typeof BLOWS)[]) {
  const S = Array.from({ length: BLOWS[id].n }, (_, f) => blowSkeleton(BLOWS_BARE[id], f)), W = S.map((s) => at(swordOf(s).tip)), C = S.map((s) => at([(s.ribs[0] + s.neck[0]) / 2, (s.ribs[1] + s.neck[1]) / 2, (s.ribs[2] + s.neck[2]) / 2]));
  const step = W.map((w, i) => (i ? Math.hypot(w[0] - W[i - 1][0], w[1] - W[i - 1][1]) / H : 0)), fast = Math.max(...step);
  console.log(`${id}: fastest ${fast.toFixed(2)}`);
  let far = [0, 0, 0];
  for (let i = 0; i <= 11; i++) for (let j = i + 1; j <= 11; j++) { const d = Math.hypot(C[i][0] - C[j][0], C[i][1] - C[j][1]) / H; if (d > far[0]) far = [d, i, j]; }
  console.log(`  the chest goes furthest from picture ${far[1]} to ${far[2]}: ${far[0].toFixed(2)}`);
  console.log(S.map((s, i) => `${i}:${step[i].toFixed(2)}${i > 10 ? `(${(step[i] / fast).toFixed(2)})` : ''} chest ${C[i].map((v) => v.toFixed(0)).join(',')} arms ${(Math.hypot(...[0, 1, 2].map((k) => s.handL[k] - s.shoulderL[k])) / arm).toFixed(1)} ${(Math.hypot(...[0, 1, 2].map((k) => s.handR[k] - s.shoulderR[k])) / arm).toFixed(1)}`).filter((_, i) => i < 44).map((t) => t.padEnd(44)).reduce((a, t, i) => a + (i % 4 === 0 ? '\n  ' : '') + t, ''));
}
