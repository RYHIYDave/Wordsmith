// THE CANNONEER'S BARREL: does it pass through him? How deep its staves are in his trunk, his legs and his arms, picture by picture (dots; less than nothing: that far clear), and how far each hand is off it.
//   npx tsx tools/heroes6_cannoneer_barrel_check.ts
import { CN_BUILD as B, barrelR, trunkSecs } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import { CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import type { V3 } from '../src/art/skeleton';
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** How deep a ball of `r` round `p` is in the barrel. */
function deep(k: { p: V3; u: V3 }, p: V3, r: number): number {
  const d = sub(p, k.p), z = dot(d, k.u), o = Math.sqrt(Math.max(0, dot(d, d) - z * z)), side = barrelR(z) - o, end = 14 - Math.abs(z);
  return (side < 0 && end < 0 ? -Math.hypot(side, end) : Math.min(side, end)) + r;
}
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
for (let f = 4; f < 13; f++) {
  const p = poseCannoneer(CN_MOVES.hold, CN_REST, f), k = p.keg!, s = p.s as unknown as Record<string, V3>, out: Record<string, number> = {};
  const say = (n: string, v: number): void => { out[n] = Math.max(out[n] ?? -99, v); };
  const S = trunkSecs(p.s);
  for (let i = 0; i < S.length - 1; i++) for (let t = 0; t <= 1; t += 0.2) for (let a = 0; a < 360; a += 10) {
    const c = Math.cos((a * Math.PI) / 180), q = Math.sin((a * Math.PI) / 180), w = 1 / Math.pow(Math.pow(Math.abs(c), 2.5) + Math.pow(Math.abs(q), 2.5), 0.4), P = [S[i], S[i + 1]].map((o) => [0, 1, 2].map((j) => o.c[j] + o.f[j] * c * w * (c > 0 ? o.fr : o.bk) + o.l[j] * q * w * o.w) as unknown as V3);
    say('trunk', deep(k, mix(P[0], P[1], t), 0));
  }
  for (const L of ['L', 'R']) for (let t = 0; t <= 1; t += 0.1) {
    say(`thigh${L}`, deep(k, mix(s[`hip${L}`], s[`knee${L}`], t), B.legR[0] + (B.legR[1] - B.legR[0]) * t));
    say(`shank${L}`, deep(k, mix(s[`knee${L}`], s[`ankle${L}`] ?? s[`foot${L}`], t), B.legR[1] + (B.legR[2] - B.legR[1]) * t));
    say(`upper${L}`, deep(k, mix(s[`shoulder${L}`], s[`elbow${L}`], t), B.armR[0] + (B.armR[1] - B.armR[0]) * t));
    if (t < 0.85) say(`fore${L}`, deep(k, mix(s[`elbow${L}`], s[`hand${L}`], t), B.armR[1] + (B.armR[2] - B.armR[1]) * t));
  }
  console.log(f, `hands off ${p.miss.toFixed(1)} |`, Object.entries(out).map(([n, v]) => `${n} ${v.toFixed(1)}`).join('  '));
}
