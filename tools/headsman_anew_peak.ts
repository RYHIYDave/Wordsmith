// THE HEADSMAN'S HOOD NEVER STANDS UP IN A POINT: looked at in every picture of his, from every side. For each: how high hood and peak stand over the
// middle of his head (the picture's dots), and how wide they are a little under their top. A spire is high and thin.
//   npx tsx tools/headsman_anew_peak.ts        prints the worst ones; SPIRE: over 26 high with less than 9 across 5 under the top
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { HA_LISTS, HA_MOVES, builtAt } from '../src/art/headsman_anew_moves';
import { stage } from '../src/art/skin';
const worst: [number, number, string][] = [];
let n = 0, spires = 0;
for (const side of Object.keys(EIGHT_VIEW) as (keyof typeof EIGHT_VIEW)[]) {
  const st = stage(EIGHT_VIEW[side], 0, 0, { w: 8, h: 8 });
  for (const l of HA_LISTS) for (let i = 0; i < HA_MOVES[l].n; i++) {
    const { g, m } = builtAt(l, i, st), hd = st.at(m.s.head), names = g.b.partNames();
    if (m.s.face[2][2] < 0.3) continue;
    let top = 1e9;
    const pts: [number, number][] = [];
    for (const t of g.b.tris) if (['hood', 'peak', 'brim'].includes(names[t.g])) for (let q = 0; q < 3; q++) for (let k = 0; k <= 4; k++) { const a = st.at(t.p[q]), b = st.at(t.p[(q + 1) % 3]), p: [number, number] = [a[0] + ((b[0] - a[0]) * k) / 4, a[1] + ((b[1] - a[1]) * k) / 4]; pts.push(p); top = Math.min(top, p[1]); }
    const near = pts.filter((p) => p[1] < top + 5), wide = Math.max(...near.map((p) => p[0])) - Math.min(...near.map((p) => p[0])), high = hd[1] - top;
    n++;
    if (high > 26 && wide < 9) spires++;
    worst.push([high, wide, `${l} ${i} ${side}`]);
  }
}
worst.sort((a, b) => b[0] - a[0]);
console.log(worst.slice(0, 8).map((w) => `${w[2]}: ${w[0].toFixed(0)} high, ${w[1].toFixed(0)} wide`).join('\n'));
console.log('narrowest over 20 high: ' + worst.filter((w) => w[0] > 20).sort((a, b) => a[1] - b[1]).slice(0, 4).map((w) => `${w[2]} ${w[0].toFixed(0)}x${w[1].toFixed(0)}`).join(', '));
console.log(`PEAK DONE ${n} pictures, ${spires} spires`);
