// HER CENSER ARM SEEN WHOLE, AND THE FIST LEADING (the second check of 9f85c028, 18 Dec 2026). Every frame of her tap, from in
// front and from behind, at the game's own pixels: points all along her right arm (shoulder to elbow to fist), and at each
// what is drawn there: her arm itself (sleeve, bare arm, hand, wrist band), the censer (its ball and spikes, chain, the
// smear), her own body, the ward, the straw man. And on the downswing (the top of the swing to the blow): the fist ahead
// of the censer along the way the fist is going.
//   npx tsx tools/heroes6_templar_armseen.ts
import { TAP_HIT, TAP_LONG, matronAt, paintMatronAt } from '../src/dev/matron_moves';
import type { V3 } from '../src/art/skeleton';

const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const lines: string[] = [];
for (const [v, t] of [['from in front', 0], ['from behind', 90]] as const) {
  const bad: string[] = [];
  for (let f = 0; f < TAP_LONG; f++) {
    const d = paintMatronAt('tap', f, t) as any;
    const fig = d.fig;
    const M = fig.mats;
    const s = fig.s;
    const W = d.px.w;
    const smear = new Set<number>(d.smear ?? []);
    const pts: V3[] = [];
    for (let i = 1; i <= 10; i++) pts.push(lerp(s.shoulderR, s.elbowR, i / 10));
    for (let i = 1; i <= 10; i++) pts.push(lerp(s.elbowR, s.handR, i / 10));
    const n = { arm: 0, censer: 0, body: 0, other: 0 };
    for (const p of pts) {
      const [x, y] = d.st.at(fig.sc.at(p));
      const k = Math.round(y) * W + Math.round(x);
      const st = d.stuff[k];
      // (a point counts as seen if its pixel or one beside it is her arm's own)
      let arm = false;
      for (const dk of [0, -1, 1, -W, W]) {
        const s2 = d.stuff[k + dk];
        if ((s2 === M.sleeve || s2 === M.skin || s2 === M.hand || s2 === M.wrap) && !smear.has(k + dk)) arm = true;
      }
      if (arm) n.arm++;
      else if (smear.has(k) || st === M.censer || st === M.chain) n.censer++;
      else if (st >= 0 && st < 1000 && st !== M.censer) n.body++;
      else n.other++;
    }
    if (n.censer > 0 || n.arm < 14) bad.push(`${f}(arm ${n.arm}/20, censer over ${n.censer}, her body over ${n.body})`);
  }
  lines.push(`${v}: frames where her censer arm is not seen whole: ${bad.length}${bad.length ? ' ' + bad.join(' ') : ''}`);
}
// (the fist leads: on the downswing the censer is behind the fist along the fist's going)
const lead: string[] = [];
let ok = true;
for (let f = 12; f <= TAP_HIT - 1; f++) {
  const a = matronAt('tap', f - 1, 0).s.handR as V3;
  const b = matronAt('tap', f, 0).s.handR as V3;
  const fig = matronAt('tap', f, 0);
  const c = (fig.sc.prims.find((p) => p.piece === 'censer' && p.tag === 'body') as unknown as { c: V3 }).c;
  const go: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const gl = Math.hypot(...go) || 1;
  const rel = ((c[0] - b[0]) * go[0] + (c[1] - b[1]) * go[1] + (c[2] - b[2]) * go[2]) / gl;
  if (rel >= 0) ok = false;
  lead.push(`${f}: censer ${rel < 0 ? 'behind' : 'AHEAD OF'} the fist by ${Math.abs(rel).toFixed(1)} along its going`);
}
lines.push(`the fist leads the censer down (the frames from the top of the swing to the blow): ${ok ? 'YES' : 'NO'}; ${lead.join('; ')}`);
console.log(lines.join('\n'));
