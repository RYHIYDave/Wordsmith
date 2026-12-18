// THE CENSER NEVER DRAWN OVER HER HEAD (the second check of 4315a231, 18 Dec 2026): in every frame of her tap, from in front
// and from behind, at the game's own pixels, the least gap between what is the censer's (its ball and spikes, its chain, the
// smear of the blow) and what is her head (her hood, veil, wimple and face). Under 2 px fails; 0 is touching or over.
//   npx tsx tools/heroes6_templar_headgap.ts
import { TAP_LONG, paintMatronAt } from '../src/dev/matron_moves';

const out: string[] = [];
let least = Infinity;
let at = '';
for (const [v, t] of [['from in front', 0], ['from behind', 90]] as const) {
  const fails: string[] = [];
  let vl = Infinity;
  let vf = -1;
  for (let f = 0; f < TAP_LONG; f++) {
    const d = paintMatronAt('tap', f, t) as ReturnType<typeof paintMatronAt> & { fig: any; smear?: number[] };
    const M = d.fig.mats;
    const W = d.px.w;
    const N = W * d.px.h;
    const [hx, hy] = d.st.at(d.fig.sc.at(d.fig.s.head));
    const mine: number[] = [];
    const head: number[] = [];
    for (let k = 0; k < N; k++) {
      if (!d.px.d[k * 4 + 3]) continue;
      const s = d.stuff[k];
      if (s === M.censer || s === M.chain) mine.push(k);
      else if (s === M.veil || s === M.wimple) head.push(k);
      else if (s === M.skin && Math.hypot((k % W) - hx, ((k / W) | 0) - hy) < 9) head.push(k);
    }
    for (const k of d.smear ?? []) mine.push(k);
    let g = Infinity;
    for (const a of mine) for (const b of head) {
      const dd = Math.max(Math.abs((a % W) - (b % W)), Math.abs(((a / W) | 0) - ((b / W) | 0))) - 1;
      if (dd < g) g = dd;
    }
    if (g < vl) { vl = g; vf = f; }
    if (g < 2) fails.push(`${f}(${g})`);
    if (g < least) { least = g; at = `${v} frame ${f}`; }
  }
  out.push(`${v}: least gap ${vl} px (frame ${vf}); frames under 2 px: ${fails.length}${fails.length ? ' ' + fails.join(' ') : ''}`);
}
out.push(`least gap, both views: ${least} px (${at})`);
console.log(out.join('\n'));
