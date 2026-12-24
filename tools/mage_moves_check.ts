// THE MAGE'S NEW MOVES, CHECKED IN EVERY PICTURE (and half way between two): her staff goes through nothing (hat, brim, head, trunk, legs, floor), her left hand
// is on it when it holds it, her feet stand on the floor and do not slide on it.    npx tsx tools/mage_moves_check.ts [move ...]
import { MM_BODY, MM_MOVES, mageAt } from '../src/art/mage_moves_anew';
import { MM_HAT, paintMageMoves } from '../src/art/mage_moves_anew_paint';
import type { MmHat } from '../src/art/mage_moves_anew_paint';
import { STAFF_DOWN, STAFF_UP } from '../src/art/moves3';
import { add, dot, len, lerp3, mul, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
paintWithoutCanvas();
MM_HAT.only = true;
/** How broad the staff is at its head (half): her own stone's, or HEAD=4.6 for the broadest of the other six (the crook's hook, Ebb's horns). */
const HEAD = Number(process.env.HEAD ?? 1.8);
const B = MM_BODY, names = process.argv.slice(2), want = names.length ? names : Object.keys(MM_MOVES);
const near = (p: V3, a: V3, b: V3): [number, number] => { const d = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), d) / (dot(d, d) || 1))); return [len(sub(p, lerp3(a, b, t))), t]; };
let bad = 0, seen = 0;
for (const name of want) {
  const m = MM_MOVES[name], n = Math.round(m.long * m.fps * 2), worst = new Map<string, [number, number, number]>();
  const say = (what: string, deep: number, f: number): void => { const w = worst.get(what); if (!w) worst.set(what, [deep, f, 1]); else { w[2]++; if (deep > w[0]) { w[0] = deep; w[1] = f; } } };
  let was: V3[] | null = null, wasUp = [true, true];
  for (let i = 0; i <= n; i++) {
    const f = i / 2, { s, q, loose } = mageAt(m, f / m.fps);
    paintMageMoves(s, q, 'front', B, loose);
    seen++;
    const hat = MM_HAT.of as unknown as MmHat, foot = add(s.handR, mul(s.point, loose.slide - STAFF_DOWN)), tip = add(s.handR, mul(s.point, STAFF_UP + loose.slide + 6));
    const trunk = trunkOf(B, s);
    for (let k = 0; k <= 80; k++) {
      const p = lerp3(foot, tip, k / 80), r = k < 72 ? 1 : HEAD;
      if (p[2] < r * 0.6) say('staff under the floor', r * 0.6 - p[2], f);
      const [d1, t1] = near(p, hat.c, hat.bend), w1 = hat.foot * (1 - t1 * 0.62) + r * 0.7; if (d1 < w1) say('staff in the hat', w1 - d1, f);
      const [d2, t2] = near(p, hat.bend, hat.tip), w2 = 1.9 * (1 - t2 * 0.7) + r * 0.7; if (d2 < w2) say('staff in the hat', w2 - d2, f);
      const v = sub(p, hat.c), h = dot(v, hat.up), rad = len(sub(v, mul(hat.up, h))); if (Math.abs(h) < 0.5 + r * 0.6 && rad < hat.wide - 0.6) say('staff in the brim', Math.min(hat.wide - 0.6 - rad, 9), f);
      const e = sub(p, s.head), F = s.face, g = Math.hypot(dot(e, F[0]) / (B.headR[0] * 1.2 + r * 0.6), dot(e, F[1]) / (B.headR[1] * 1.2 + r * 0.6), dot(e, F[2]) / (B.headR[2] * 1.15 + r * 0.6)); if (g < 1) say('staff in the head', (1 - g) * 5, f);
      for (const o of trunk) { const u = sub(p, o.c), z = Math.hypot(dot(u, o.r[0]) / (o.h[0] + 0.9 + r * 0.6), dot(u, o.r[1]) / (o.h[1] + 0.9 + r * 0.6), dot(u, o.r[2]) / (o.h[2] + r * 0.4)); if (z < 1) say('staff in her body', (1 - z) * 5, f); }
      for (const [a, b, c, x, y] of [[s.hipL, s.kneeL, s.ankleL, 0, 1], [s.hipR, s.kneeR, s.ankleR, 0, 1]] as const) { void x; void y;
        const [d3, t3] = near(p, a, b), w3 = B.legR[0] + (B.legR[1] - B.legR[0]) * t3 + r * 0.6; if (d3 < w3) say('staff in a thigh', w3 - d3, f);
        const [d4] = near(p, b, c), w4 = 2.1 + r * 0.6; if (d4 < w4) say('staff in a shin', w4 - d4, f); }
    }
    const P = m.pose(f / m.fps);
    if (P.held > 0.98 && P.hat < 0.02) { const [d] = near(s.handL, foot, tip); if (d > 0.95) say('left hand off the staff', d, f); }
    for (const [w, a] of [['left', s.toeL], ['left', s.heelL], ['right', s.toeR], ['right', s.heelR]] as const) if (a[2] < -0.7) say(`${w} foot under the floor`, -a[2], f);
    const feet = [s.toeL, s.toeR], up = feet.map((p, k) => p[2] > 0.9 && (k ? s.heelR : s.heelL)[2] > 0.9), go = m.travel ? m.travel(f / m.fps) - m.travel(Math.max(0, f - 0.5) / m.fps) : 0;
    if (was && name !== 'big_walk' && name !== 'roll') feet.forEach((p, k) => { const d = Math.hypot(p[0] - was![k][0] + go, p[1] - was![k][1]); if (!up[k] && !wasUp[k] && d > 1.5) say(`${k ? 'right' : 'left'} foot slides`, d, f); });
    was = feet; wasUp = up;
  }
  for (const [k, [d, f, c]] of worst) { if (d > 0.35) { bad++; console.log(`${name}: ${k}: ${d.toFixed(1)} at picture ${f} (${c})`); } }
}
console.log(`MAGE MOVES: ${seen} moments of ${want.length} moves, ${bad ? `${bad} WRONG` : 'NOTHING WRONG'}`);
