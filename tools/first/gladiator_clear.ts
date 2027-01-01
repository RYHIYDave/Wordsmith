// DOES ANYTHING PASS THROUGH ANYTHING, in every picture of every move (argument: only what is deeper than so many dots): the shield's disc and the sword's blade against his own limbs, trunk and head, in every picture of his loops; how deep, in dots (0: clear).
//   node --import tsx tools/first/gladiator_clear.ts
import { GF_BODY as B, GF_SWORD } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { GF_RUN, GF_STAND, GF_TOWN, gfLoop } from '../../src/art/first/gladiator_gait';
import { MOVES, poseAt } from '../../src/art/first/gladiator_moves';
import { GF_RUN_BARE, GF_RUN_TWO, GF_TOWN_WALK } from '../../src/art/first/gladiator_life';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';

type Limb = readonly [string, V3, V3, number, number];
const limbs = (p: GfPosed, but: string): Limb[] => { const s = p.s, all: Limb[] = [['thighL', s.hipL, s.kneeL, B.legR[0] + 1.2, B.legR[1] + 1.8], ['thighR', s.hipR, s.kneeR, B.legR[0] + 1.2, B.legR[1] + 1.8], ['shinL', s.kneeL, s.ankleL, B.legR[1] + 1.4, B.legR[2] + 1.4], ['shinR', s.kneeR, s.ankleR, B.legR[1] + 1.4, B.legR[2] + 1.4],
  ['trunk', s.pelvis, lerp3(s.ribs, s.neck, 0.7), B.pelvisDeep + 1.5, B.ribDeep + 1.5], ['head', s.head, add(s.head, mul(s.face[2], -1)), 7.6, 7.6], ['armL', s.shoulderL, s.elbowL, 6, 4], ['armR', s.shoulderR, s.elbowR, 8, 5], ['foreR', s.elbowR, s.handR, 5, 4]]; return all.filter(([n]) => !n.includes(but)); };
const deep = (q: V3, [, a, b, ra, rb]: Limb): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ab) / (dot(ab, ab) || 1))); return ra + (rb - ra) * t - len(sub(q, lerp3(a, b, t))); };
const MOST = Number(process.argv[2] ?? 0);
const all: [string, GfPosed[]][] = [...([['stand', GF_STAND], ['run', GF_RUN], ['town', GF_TOWN], ['run_bare', GF_RUN_BARE], ['town_walk', GF_TOWN_WALK]] as const).map(([n, l]): [string, GfPosed[]] => [n, gfLoop(l).map(({ p }) => p)]), ...([['two stand', GF_STAND], ['two run', GF_RUN_TWO], ['two town', GF_TOWN]] as const).map(([n, l]): [string, GfPosed[]] => [n, gfLoop(l, 'two').map(({ p }) => p)]),
  ...Object.keys(MOVES).map((n): [string, GfPosed[]] => [n, Array.from({ length: MOVES[n].n + 1 }, (_, i) => poseAt(MOVES[n], i))])];
for (const [name, ps] of all) {
  const worst = new Map<string, [number, number[]]>(), tell = (k: string, d: number, i: number): void => { if (d <= MOST) return; const w = worst.get(k) ?? [0, []]; if (w[1][w[1].length - 1] !== i) w[1].push(i); worst.set(k, [Math.max(w[0], d), w[1]]); };
  ps.forEach((p, i) => {
    if (p.shield) { const { c, n, up, r } = p.shield, o = norm(cross(up, n)); for (const m of limbs(p, p.q.disc > 0.5 ? 'none' : 'armL')) for (let k = 0; k <= 4; k++) for (let a = 0; a < 24; a++) { const g = (a / 24) * Math.PI * 2, q = add(c, add(mul(up, Math.cos(g) * r * k / 4), add(mul(o, Math.sin(g) * r * k / 4), mul(n, -0.8)))); tell(`shield in ${m[0]}`, deep(q, m), i); } }
    for (const w of p.swords) for (const m of limbs(p, w.back ? 'none' : w.hand === 'R' ? 'foreR' : 'none')) for (let k = 0; k <= 12; k++) tell(`sword${w.hand} in ${m[0]}`, deep(add(w.guard, mul(w.way, (GF_SWORD.blade * k) / 12)), m), i);
    if (p.swords.length > 1 && !p.swords[0].back) { const [a, b] = p.swords; for (let k = 2; k <= 12; k++) for (let l = 2; l <= 12; l++) tell('sword in sword', 1.5 - len(sub(add(a.guard, mul(a.way, GF_SWORD.blade * k / 12)), add(b.guard, mul(b.way, GF_SWORD.blade * l / 12)))), i); }
    for (const f of [p.s.heelL, p.s.heelR, p.s.toeL, p.s.toeR]) tell('foot under the floor', -f[2] - 1.2, i);
    for (const w of p.swords) tell('sword under the floor', -w.tip[2], i);
    for (const [a, b] of [[p.s.hipL, p.s.ankleL], [p.s.hipR, p.s.ankleR]]) tell('a leg too long by', len(sub(a, b)) - (B.thigh + B.shank) * 1.005, i);
  });
  if (worst.size) console.log(name, [...worst].sort((a, b) => b[1][0] - a[1][0]).map(([k, [d, i]]) => `${k} ${d.toFixed(1)} (${i.join(',')})`).join('; '));
}
