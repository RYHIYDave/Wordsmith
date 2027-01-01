// DOES ANYTHING PASS THROUGH ANYTHING: the shield's disc and the sword's blade against his own limbs, trunk and head, in every picture of his loops; how deep, in dots (0: clear).
//   node --import tsx tools/first/gladiator_clear.ts
import { GF_BODY as B, GF_SWORD } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { GF_RUN, GF_STAND, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';

type Limb = readonly [string, V3, V3, number, number];
const limbs = (p: GfPosed, but: string): Limb[] => { const s = p.s, all: Limb[] = [['thighL', s.hipL, s.kneeL, B.legR[0] + 1.2, B.legR[1] + 1.8], ['thighR', s.hipR, s.kneeR, B.legR[0] + 1.2, B.legR[1] + 1.8], ['shinL', s.kneeL, s.ankleL, B.legR[1] + 1.4, B.legR[2] + 1.4], ['shinR', s.kneeR, s.ankleR, B.legR[1] + 1.4, B.legR[2] + 1.4],
  ['trunk', s.pelvis, lerp3(s.ribs, s.neck, 0.7), B.pelvisDeep + 1.5, B.ribDeep + 1.5], ['head', s.head, add(s.head, mul(s.face[2], -1)), 7.6, 7.6], ['armL', s.shoulderL, s.elbowL, 6, 4], ['armR', s.shoulderR, s.elbowR, 8, 5], ['foreR', s.elbowR, s.handR, 5, 4]]; return all.filter(([n]) => !n.includes(but)); };
const deep = (q: V3, [, a, b, ra, rb]: Limb): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ab) / (dot(ab, ab) || 1))); return ra + (rb - ra) * t - len(sub(q, lerp3(a, b, t))); };
for (const [name, l] of [['stand', GF_STAND], ['run', GF_RUN], ['town', GF_TOWN]] as const) {
  const worst = new Map<string, [number, number]>(), tell = (k: string, d: number, i: number): void => { if (d > (worst.get(k)?.[0] ?? 0)) worst.set(k, [d, i]); };
  gfLoop(l).forEach(({ p }, i) => {
    if (p.shield) { const { c, n, up, r } = p.shield, o = norm(cross(up, n)); for (const m of limbs(p, 'armL')) for (let k = 0; k <= 4; k++) for (let a = 0; a < 24; a++) { const g = (a / 24) * Math.PI * 2, q = add(c, add(mul(up, Math.cos(g) * r * k / 4), add(mul(o, Math.sin(g) * r * k / 4), mul(n, -0.8)))); tell(`shield in ${m[0]}`, deep(q, m), i); } }
    for (const w of p.swords) for (const m of limbs(p, w.back ? 'none' : 'foreR')) for (let k = 0; k <= 12; k++) tell(`sword in ${m[0]}`, deep(add(w.guard, mul(w.way, (GF_SWORD.blade * k) / 12)), m), i);
  });
  console.log(name, worst.size ? [...worst].sort((a, b) => b[1][0] - a[1][0]).map(([k, [d, i]]) => `${k} ${d.toFixed(1)} (picture ${i})`).join('; ') : 'all clear');
}
