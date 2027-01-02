// BIG WIND-UP, LIGHTNING CUT, BIG WIND-DOWN, MEASURED: how many degrees what strikes turns from one picture to the next, seen from his chest, and how far its point goes (shares of his height), blow by blow.
//   npx tsx tools/first/gladiator_snap.ts [chain|two_chain ...] [all]      (all: every picture)
import { CROWD } from '../../src/art/first/gladiator_crowd';
import { poseAt } from '../../src/art/first/gladiator_keys';
import { GF_BODY } from '../../src/art/first/gladiator_bones';
import type { GfPosed } from '../../src/art/first/gladiator_bones';
import { add, dot, len, lerp3, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
const H = GF_BODY.tall, args = process.argv.slice(2), all = args.includes('all'), names = args.filter((a) => a !== 'all');
const tip = (p: GfPosed, h: 'L' | 'R'): V3 => (p.swords.find((w) => w.hand === h) ?? p.swords[0]).tip;
const WHAT: Record<string, readonly ((p: GfPosed) => V3)[]> = {
  chain: [(p) => tip(p, 'R'), (p) => tip(p, 'R'), (p) => (p.shield ? p.shield.c : p.s.handL), (p) => tip(p, 'R')],
  two_chain: [(p) => tip(p, 'R'), (p) => tip(p, 'L'), (p) => tip(p, 'R'), (p) => lerp3(tip(p, 'R'), tip(p, 'L'), 0.5)],
};
for (const n of names.length ? names : ['chain', 'two_chain']) {
  const m = CROWD[n], hits = m.order as readonly number[];
  hits.forEach((h, b) => {
    const of = WHAT[n][b], from = b ? hits[b - 1] : 0, to = b + 1 < hits.length ? hits[b + 1] : m.n, mid = (p: GfPosed): V3 => lerp3(p.s.ribs, p.s.neck, 0.6);
    const step = (i: number): [number, number] => { const a = poseAt(m, i - 1), c = poseAt(m, i), u = norm(sub(of(a), mid(a))), v = norm(sub(of(c), mid(c))); return [(Math.acos(Math.max(-1, Math.min(1, dot(u, v)))) * 180) / Math.PI, len(sub(of(c), of(a))) / H]; };
    const S = Array.from({ length: to - from }, (_, i) => [from + i + 1, ...step(from + i + 1)] as const), near = S.filter(([i]) => i > h - 3 && i <= h + 3), before = S.filter(([i]) => i <= h - 3), after = S.filter(([i]) => i > h + 3 && i <= h + 12), sum = (q: typeof S, k: 1 | 2): number => q.reduce((x, y) => x + y[k], 0);
    console.log(`${n} ${b + 1} (lands at ${h}): wind-up ${before.length} pictures, ${Math.round(sum(before, 1))} degrees, most ${Math.round(Math.max(0, ...before.map((q) => q[1])))} | the cut, degrees: ${near.map(([i, d]) => `${i}:${Math.round(d)}`).join(' ')} | its way ${near.map(([i, , w]) => `${i}:${w.toFixed(2)}`).join(' ')} | wind-down over nine more: ${Math.round(sum(after, 1))} degrees, ${sum(after, 2).toFixed(2)}`);
    if (all) console.log('   ' + S.map(([i, d, w]) => `${i}:${Math.round(d)}/${w.toFixed(2)}`).join(' '));
  });
}
void add;
