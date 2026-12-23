// NO COWL'S POINT EVER STANDS: every frame of every list of the three, in every look that has one: its end lower than where it is sewn on, and
// nothing of it higher than the crown.   node --import tsx tools/cult_peak.ts
import { peakOf } from '../src/art/cult_anew';
import type { Who } from '../src/art/cult_anew';
import { cultLists, poseOf } from '../src/art/cult_moves';
let n = 0, bad = 0, most = -99;
for (const w of ['cultist', 'dagger', 'priest', 'keyblade'] as Who[]) for (const [l, c] of Object.entries(cultLists(w))) for (const k of w === 'keyblade' ? [3] : [0, 1]) for (let f = 0; f < c.frames; f++) {
  const p = peakOf(k, poseOf(w, k, l, f));
  if (!p) continue;
  n++;
  const [t, m, e] = p.pts;
  most = Math.max(most, e[2] - t[2]);
  if (m[2] >= t[2] || e[2] >= m[2] || t[2] > p.crown + 1) { bad++; if (bad < 9) console.log(`STANDS: ${w}${k} ${l} ${f}`, t.map(Math.round), m.map(Math.round), e.map(Math.round)); }
}
console.log(`CULT PEAK: ${n} frames, ${bad} where it stands; at its highest its end is ${(-most).toFixed(1)} under where it is sewn on`);
