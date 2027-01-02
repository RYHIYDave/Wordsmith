// DO HER FEET GRIP? npx tsx tools/first/mage_feet.ts: the most a foot on the floor slides between two pictures (dots), and the deepest it goes into the floor, in each run and stand.
import * as BONES from '../../src/art/first/mage_bones';
import type { MageMove } from '../../src/art/first/mage_bones';
const { jointsAt, MAGE_BUILD } = BONES;
for (const name of ['STAND', 'STAND_TOWN', 'RUN', 'RUN_TOWN']) {
  const m = (BONES as unknown as Record<string, MageMove>)[name], n = Math.round(m.long * 60);
  let slide = 0, deep = 0, short = 0;
  for (let i = 0; i < n; i++) for (const L of [true, false]) {
    const a = jointsAt(m, i / 60), b = jointsAt(m, (i + 1) / 60), A = L ? a.ankleL : a.ankleR, C = L ? b.ankleL : b.ankleR, ta = L ? a.toeL : a.toeR, tb = L ? b.toeL : b.toeR;
    deep = Math.min(deep, ta[2], (L ? a.heelL : a.heelR)[2]);
    void short; void MAGE_BUILD;
    // (on the floor: its ball is down in both)
    if (ta[2] < 0.35 && tb[2] < 0.35 && Math.min(A[2], C[2]) < 8) slide = Math.max(slide, Math.hypot(tb[0] - ta[0] + (m.pace ?? 0) / 60, tb[1] - ta[1]));
  }
  console.log(`${name}: a foot on the floor slides ${slide.toFixed(2)} at the most from one sixtieth to the next; deepest ${deep.toFixed(2)}`);
}
