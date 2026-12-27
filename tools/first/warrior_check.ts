// THE WARRIOR DRAWN LARGE, MEASURED, every picture of his stand, his run and his two moves in town: do both hands hold the hilt, does a foot that stands slide, does his point stay off the floor,
// does the great sword come through his own legs, does his coat come through the sword.      npx tsx tools/first/warrior_check.ts      (his lengths: 1 is a dot of the picture upright)
import { cross, dot, len, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { WF_BODY as B, WF_SWORD, onHisBack, swordOf } from '../../src/art/warrior_first';
import { WF_MOVES, drape, skeletonAt } from '../../src/art/warrior_first_moves';
import type { WfMove } from '../../src/art/warrior_first_moves';

/** The least distance of two lengths of line. */
const near = (a: V3, b: V3, c: V3, d: V3): number => { let m = 1e9; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 30; j++) { const u = i / 60, v = j / 30; m = Math.min(m, Math.hypot(...[0, 1, 2].map((x) => a[x] + (b[x] - a[x]) * u - c[x] - (d[x] - c[x]) * v))); } return m; };
let wrong = 0;
const say = (ok: boolean, what: string): void => { if (!ok) wrong++; console.log(`${ok ? 'ok   ' : 'WRONG'} ${what}`); };
for (const name of ['stand', 'run', 'town', 'townrun'] as const) {
  const m = WF_MOVES[name] as WfMove, coat = drape(m);
  let hand = 0, low = 99, slide = 0, leg = 99, through = 0;
  const was: Record<string, V3> = {};
  for (let f = 0; f < m.n; f++) {
    const s = skeletonAt(m, f, m.fps), w = m.away ? onHisBack(s) : swordOf(s), t = m.away ? onHisBack(s).point : s.point, e = m.away ? onHisBack(s).across : s.across, n = norm(cross(t, e));
    if (!m.away) { const v = sub(s.handL, s.handR), al = dot(v, s.point); hand = Math.max(hand, len(sub(v, mul(s.point, al))), Math.abs(al + 8.2)); }
    low = Math.min(low, w.tip[2]);
    if (!name.endsWith('run')) for (const [k, a] of [['L', s.ankleL], ['R', s.ankleR]] as const) { if (was[k]) slide = Math.max(slide, Math.hypot(a[0] - was[k][0], a[1] - was[k][1])); was[k] = a; }
    // (what is left between the blade's middle and the plate of thigh, knee and shin)
    for (const [a, b, r] of [[s.hipR, s.kneeR, B.legR[0] + 1.5], [s.kneeR, s.kneeR, (B.legR[1] + 2.5) * 1.1], [s.kneeR, s.ankleR, B.legR[1] + 1.1], [s.hipL, s.kneeL, B.legR[0] + 1.5], [s.kneeL, s.kneeL, (B.legR[1] + 2.5) * 1.1], [s.kneeL, s.ankleL, B.legR[1] + 1.1]] as const) leg = Math.min(leg, near(w.guard, w.tip, a, b) - r);
    // (each strand of the coat between two rows: does it go through the blade's plane inside the blade)
    let hit = false;
    for (const rows of coat[f % coat.length]) for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[0].length; j++) {
      const a = sub(rows[i][j], w.guard), b = sub(rows[i + 1][j], w.guard), da = dot(a, n), db = dot(b, n);
      if (da * db > 0) continue;
      const u = da / (da - db || 1e-9), p: V3 = [0, 1, 2].map((x) => a[x] + (b[x] - a[x]) * u) as unknown as V3, al = dot(p, t);
      if (al > 0 && al < WF_SWORD.blade && Math.abs(dot(p, e)) < WF_SWORD.wide) hit = true;
    }
    if (hit) through++;
  }
  if (!m.away) say(hand < 0.6, `${name}: the left hand off the hilt by ${hand.toFixed(2)} at most`);
  say(low > 2, `${name}: the point no lower than ${low.toFixed(1)}`);
  if (!name.endsWith('run')) say(slide < 0.4, `${name}: a standing foot moves by ${slide.toFixed(2)} at most from one picture to the next`);
  say(leg > 0, `${name}: between the blade and his legs' plates ${leg.toFixed(1)} at the least`);
  say(through === 0, `${name}: the coat comes through the blade in ${through} of ${m.n} pictures`);
}
console.log(`WARRIORCHECK DONE ${wrong} wrong`);
