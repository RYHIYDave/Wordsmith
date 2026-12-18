// Her sleeves from behind at the game's own pixels (the dispatcher's test, 18 Dec 2026): in every frame from behind where a
// sleeve shows, the sleeve's average lightness against the robe's beside it (within 3 px), set against the veil's against
// that same robe. The sleeve must stand off the robe at least as far as the veil does.
// `npx tsx tools/heroes6_templar_sleeve.ts`
import { LONG, paintMatronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';

const lum = (d: Uint8ClampedArray | Uint8Array, k: number): number => 0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2];
for (const m of ['idle', 'walk', 'run', 'tap'] as MMove[]) {
  const bad: string[] = [];
  let shown = 0;
  let least = Infinity;
  let lf = -1;
  for (let f = 0; f < LONG[m]; f++) {
    const d = paintMatronAt(m, f, 90);
    const { sleeve, habit, veil } = d.fig.mats!;
    const W = d.px.w;
    const H = d.px.h;
    let sS = 0, nS = 0, sR = 0, nR = 0, sV = 0, nV = 0;
    const nearSleeve = new Uint8Array(W * H);
    for (let k = 0; k < W * H; k++) {
      if (d.px.d[k * 4 + 3] === 0) continue;
      if (d.stuff[k] === sleeve) {
        sS += lum(d.px.d, k); nS++;
        const x = k % W, y = (k / W) | 0;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H) nearSleeve[yy * W + xx] = 1; }
      }
      if (d.stuff[k] === veil) { sV += lum(d.px.d, k); nV++; }
    }
    for (let k = 0; k < W * H; k++) if (nearSleeve[k] && d.stuff[k] === habit && d.px.d[k * 4 + 3]) { sR += lum(d.px.d, k); nR++; }
    if (nS < 4 || !nR) continue;
    shown++;
    const robe = sR / nR;
    const gapS = Math.abs(sS / nS - robe);
    const gapV = nV ? Math.abs(sV / nV - robe) : 0;
    if (gapS - gapV < least) { least = gapS - gapV; lf = f; }
    if (gapS < gapV) bad.push(`${f}(${gapS.toFixed(0)}<${gapV.toFixed(0)})`);
  }
  console.log(`${m} from behind: ${shown} frames with a sleeve seen; sleeve off the robe at least as far as the veil in ${shown - bad.length}; least margin ${least.toFixed(1)} (frame ${lf})${bad.length ? '; FAILS ' + bad.join(' ') : ''}`);
}
