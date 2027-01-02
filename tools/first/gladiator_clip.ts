// NOTHING OF HIM GOES THROUGH HIM, measured in the bones, every picture of a chain (or any move of his): how deep, in dots, over what may press together where flesh lies on flesh (`MAY`).
//   npx tsx tools/first/gladiator_clip.ts [move ...] [all]      (all: every picture that is over; `lists`: everything he has)
//   ARMS      upper and lower arm against rib cage, belly, hips, head, thighs, and against each other      BLADE, SHIELD   against all of that, the other arm, each other, the floor
//   JOINTS    the shoulder on the rib cage (it never leaves its place), the arm no further back than a shoulder lets it, the blade no nearer to its own forearm than a wrist lets it
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { MOVES } from '../../src/art/first/gladiator_moves';
import { GF_BODY as B, GF_SWORD } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { poseAt } from '../../src/art/first/gladiator_keys';
import type { Move } from '../../src/art/first/gladiator_keys';
import { add, cross, dot, len, lerp3, mul, norm, sub, trunkOf } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
type Cap = readonly [name: string, a: V3, b: V3, ra: number, rb: number];
const args = process.argv.slice(2), all = args.includes('all'), names = args.filter((a) => a !== 'all'), N = 12, D = 180 / Math.PI;
/** How deep the point `q` with flesh `r` round it lies in a rounded solid (along its own axes), or in a limb. */
const inSolid = (q: V3, o: { c: V3; r: readonly V3[]; h: readonly number[] }, r: number): number => { const d = sub(q, o.c), x = [0, 1, 2].map((i) => dot(d, o.r[i])), k = Math.hypot(x[0] / (o.h[0] + r), x[1] / (o.h[1] + r), x[2] / (o.h[2] + r)); return k >= 1 ? 0 : (1 - k) * Math.min(o.h[0] + r, len(d) / Math.max(k, 1e-6)); };
const inCap = (q: V3, [, a, b, ra, rb]: Cap, r: number): number => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ab) / (dot(ab, ab) || 1))); return ra + (rb - ra) * t + r - len(sub(q, lerp3(a, b, t))); };
const MAY: Record<string, number> = { arm: 2.2, blade: 0.6, shield: 1.0 };
export function clips(p: GfPosed): Map<string, number> {
  const out = new Map<string, number>(), s = p.s, tell = (kind: string, k: string, d: number): void => { if (d > MAY[kind]) out.set(k, Math.max(out.get(k) ?? 0, d - MAY[kind])); };
  const T = trunkOf(B, s as never), parts = ['ribs', 'belly', 'hips'], head: Cap = ['head', add(s.head, mul(s.face[2], -2)), add(s.head, mul(s.face[2], 2)), 7.2, 7.2];
  const legs: Cap[] = [['left thigh', s.hipL, s.kneeL, B.legR[0] + 0.6, B.legR[1] + 1], ['right thigh', s.hipR, s.kneeR, B.legR[0] + 0.6, B.legR[1] + 1], ['left shin', s.kneeL, s.ankleL, B.legR[1] + 1, B.legR[2] + 0.8], ['right shin', s.kneeR, s.ankleR, B.legR[1] + 1, B.legR[2] + 0.8]];
  const arm = (S: 'L' | 'R'): [Cap, Cap] => { const k = S === 'L' ? 'left' : 'right', sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, ha = S === 'L' ? s.handL : s.handR; return [[`${k} upper arm`, sh, el, B.armR[0], B.armR[1]], [`${k} forearm`, el, ha, B.armR[1] + 0.6, B.armR[2] + 0.4]]; };
  const aL = arm('L'), aR = arm('R'), along = (c: Cap, from = 0): [V3, number][] => Array.from({ length: N + 1 }, (_, i) => i / N).filter((t) => t >= from).map((t) => [lerp3(c[1], c[2], t), c[3] + (c[4] - c[3]) * t]);
  // (the upper arm leaves the rib cage at the shoulder: counted from its second half on)
  for (const [up, fore] of [aL, aR]) for (const [c, from] of [[up, 0.5], [fore, 0]] as const) for (const [q, r] of along(c, from)) {
    T.forEach((o, i) => tell('arm', `${c[0]} in ${parts[i]}`, inSolid(q, o as never, r)));
    tell('arm', `${c[0]} in head`, inCap(q, head, r)); for (const l of legs) tell('arm', `${c[0]} in ${l[0]}`, inCap(q, l, r));
  }
  for (const c of aL) for (const e of aR) for (const [q, r] of along(c)) tell('arm', `${c[0]} in ${e[0]}`, inCap(q, e, r));
  const sheet = (w: GfPosed['swords'][number]): V3[] => Array.from({ length: N + 1 }, (_, i) => i / N).flatMap((t) => [-1, 0, 1].map((e) => add(add(w.guard, mul(w.way, GF_SWORD.blade * t)), mul(w.edge, e * GF_SWORD.wide * 0.8 * (1 - t * t)))));
  for (const w of p.swords) {
    const k = w.hand === 'L' ? 'left blade' : 'right blade', other = w.hand === 'L' ? aR : aL, own = w.hand === 'L' ? aL : aR;
    for (const q of sheet(w)) { T.forEach((o, i) => tell('blade', `${k} in ${parts[i]}`, inSolid(q, o as never, 0))); tell('blade', `${k} in head`, inCap(q, head, 0)); for (const l of [...legs, ...other, own[0]]) tell('blade', `${k} in ${l[0]}`, inCap(q, l, 0)); tell('blade', `${k} under the floor`, 0.6 - q[2]); }
  }
  if (p.swords.length > 1) { const [a, b] = p.swords; for (const q of sheet(a)) for (let t = 0; t <= N; t++) tell('blade', 'blade in blade', 1.6 - len(sub(q, add(b.guard, mul(b.way, (GF_SWORD.blade * t) / N))))); }
  if (p.shield) {
    const { c, n, up, r } = p.shield, o = norm(cross(up, n)), disc: V3[] = [];
    for (let k = 0; k <= 4; k++) for (let a = 0; a < 24; a++) { const g = (a / 24) * Math.PI * 2; disc.push(add(c, add(mul(up, (Math.cos(g) * r * k) / 4), mul(o, (Math.sin(g) * r * k) / 4)))); }
    for (const q of disc) { T.forEach((m, i) => tell('shield', `shield in ${parts[i]}`, inSolid(q, m as never, 0))); tell('shield', 'shield in head', inCap(q, head, 0)); for (const l of [...legs, ...aR, aL[0]]) tell('shield', `shield in ${l[0]}`, inCap(q, l, 0)); tell('shield', 'shield under the floor', -q[2]); }
    for (const w of p.swords) for (const q of sheet(w)) { const d = sub(q, c), h = dot(d, n); if (Math.abs(h) < 1.2 && len(sub(d, mul(n, h))) < r - 1) tell('blade', 'right blade in shield', 1.8 - Math.abs(h)); }
  }
  return out;
}
/** What the joints do: [the shoulder's way from its place on the rib cage, how far behind the chest the upper arm goes (degrees), how near the blade comes to its forearm (degrees; 180: in one line)]. */
export const joints = (p: GfPosed, S: 'L' | 'R'): readonly [number, number, number] => { const s = p.s, sg = S === 'L' ? 1 : -1, sh = S === 'L' ? s.shoulderL : s.shoulderR, el = S === 'L' ? s.elbowL : s.elbowR, ha = S === 'L' ? s.handL : s.handR, d = sub(sh, s.neck), u = norm(sub(el, sh)), w = p.swords.find((q) => q.hand === S); return [Math.hypot(dot(d, s.chest[0]), dot(d, s.chest[1]) - sg * B.shoulderHalf, dot(d, s.chest[2]) + B.shoulderDrop), Math.asin(Math.max(-1, Math.min(1, -dot(u, s.chest[0])))) * D, w ? Math.acos(Math.max(-1, Math.min(1, dot(w.way, norm(sub(el, ha)))))) * D : 180]; };
const ALL: Record<string, Move> = { ...MOVES, ...CROWD };
if (process.argv[1]?.endsWith('gladiator_clip.ts')) for (const n of names[0] === 'lists' ? Object.keys(ALL) : names.length ? names : ['chain', 'two_chain']) {
  const m = ALL[n], worst = new Map<string, [number, number, number[]]>(); let off = 0; const far: Record<string, [number, number]> = {};
  for (let i = 0; i <= m.n; i++) {
    const p = poseAt(m, i);
    for (const [k, d] of clips(p)) { const w = worst.get(k) ?? [0, 0, []]; w[2].push(i); if (d > w[0]) { w[0] = d; w[1] = i; } worst.set(k, w); }
    for (const S of ['L', 'R'] as const) { const [o, b, w] = joints(p, S); off = Math.max(off, o); const a = far[`${S} arm behind the chest`] ?? [0, 0], c = far[`${S} blade to its forearm, least`] ?? [180, 0]; if (b > a[0]) far[`${S} arm behind the chest`] = [b, i]; if (w < c[0]) far[`${S} blade to its forearm, least`] = [w, i]; }
  }
  console.log(`${n}: ${m.n + 1} pictures, ${new Set([...worst.values()].flatMap((w) => w[2])).size} with something in something; shoulders off their place ${off.toFixed(2)}; ${Object.entries(far).map(([k, [v, i]]) => `${k} ${Math.round(v)} (${i})`).join(', ')}`);
  for (const [k, [d, i, at]] of [...worst].sort((a, b) => b[1][0] - a[1][0])) console.log(`  ${k}: ${d.toFixed(1)} at ${i}; ${at.length} pictures${all ? `: ${at.join(',')}` : ''}`);
}
