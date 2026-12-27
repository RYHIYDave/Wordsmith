// DOES HIS BOW GO INTO THE FLOOR, INTO HIS BOOTS OR SHINS?      npx tsx tools/first/ranger_bow_check.ts      each shot, standing and as he goes: the lowest the bow comes, the nearest it is to a leg
import { RF_BODY, bowOf } from '../../src/art/first/ranger_bones';
import { LISTS, listShown } from '../../src/art/first/ranger_shown';
import { add, dot, len, lerp3, mul, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const B = RF_BODY, only = process.argv.slice(2);
const near = (p: V3, a: V3, b: V3): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); return len(sub(p, lerp3(a, b, t))); };
for (const l of LISTS.filter((q) => q.name.startsWith('tap') && (!only.length || only.includes(q.name)))) {
  let low = 99, lowAt = 0, close = 99, closeAt = '';
  listShown(l.name).forEach(({ s, q }, i) => {
    const b = bowOf(s, q);
    for (const p of b.back) if (p[2] < low) { low = p[2]; lowAt = i; }
    for (const p of b.back) for (const [n, a, c, r] of [['left foot', s.heelL, add(s.toeL, mul(sub(s.toeL, s.heelL), 0.15)), 2.2], ['right foot', s.heelR, s.toeR, 2.2], ['left shin', s.ankleL, s.kneeL, B.legR[1] + 1], ['right shin', s.ankleR, s.kneeR, B.legR[1] + 1], ['left thigh', s.kneeL, s.hipL, B.legR[0]], ['right thigh', s.kneeR, s.hipR, B.legR[0]]] as const) {
      const d = near(p, a, c) - r; if (d < close) { close = d; closeAt = `${n} at ${i}`; }
    }
  });
  console.log(`${l.name}: lowest ${low.toFixed(1)} at ${lowAt}; nearest to a leg ${close.toFixed(1)}: ${closeAt}`);
}
