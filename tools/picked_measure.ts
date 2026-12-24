// THE CHAMPION MEASURED IN MOTION, every picture of every move (tools/picked_measure.ts; docs/audit/2026-12-24/champion-as-picked): do both feet stand, does
// the sword keep clear of helm, cape and legs, is the helm nowhere wider than his shoulders, do the pieces of his end lie on the floor. Lengths: dots.
//   node --import tsx tools/picked_measure.ts
import { CHAMPION_CLIPS, championMoment, figureAt, paintChampion } from '../src/art/champion_picked';
import type { Figure } from '../src/art/picked_solid';
import { add, cross, dot, len, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';

let wrong = 0;
const line = (ok: boolean, t: string): void => { if (!ok) wrong++; console.log(`${ok ? '  ok  ' : '  NO  '}${t}`); };
/** The points of his parts named so, at a moment. */
const points = (o: Figure, part: RegExp, piece?: RegExp): V3[] => o.tris.filter((t) => part.test(o.pieces[t.s].part) && (!piece || piece.test(o.pieces[t.s].group)) && !o.pieces[t.s].air).flatMap((t) => t.p);
/** Whether the straight line a to b goes through a flat of `part`. */
function pierced(o: Figure, part: RegExp, a: V3, b: V3, slack = 0): number {
  const d = sub(b, a), L = len(d), w = mul(d, 1 / L);
  let hits = 0;
  for (const t of o.tris) {
    const g = o.pieces[t.s];
    if (!part.test(g.part) || g.air) continue;
    const e1 = sub(t.p[1], t.p[0]), e2 = sub(t.p[2], t.p[0]), h = cross(w, e2), k = dot(e1, h);
    if (Math.abs(k) < 1e-9) continue;
    const s = sub(a, t.p[0]), u = dot(s, h) / k, q = cross(s, e1), v = dot(w, q) / k, z = dot(e2, q) / k;
    if (u < 0 || v < 0 || u + v > 1 || z < slack || z > L - slack) continue;
    if (g.paint && t.u) { const U = t.u, i = 1 - u - v, m = g.paint(U[0] * i + U[2] * u + U[4] * v, U[1] * i + U[3] * u + U[5] * v, false); if (m && m.gone) continue; }
    hits++;
  }
  return hits;
}
for (const [name, c] of Object.entries(CHAMPION_CLIPS)) {
  const of = name === 'down' ? 'dying' : c.of, last = name === 'die' ? 33 : c.frames;
  let low = 1e9, high = -1e9, slip = 0, was: { L?: V3; R?: V3 } = {};
  const cut: Record<string, string[]> = { helm: [], cape: [], leg: [] };
  const speed = name === 'walk' ? (1.6 * (32 / Math.sqrt(2 / 3))) / c.fps : 0;
  for (let f = 0; f < last; f++) {
    const t = c.at(f), m = championMoment(of, t), o = figureAt(of, t, 0), s = m.s;
    let nearest = 1e9;
    for (const n of ['L', 'R'] as const) {
      const z = Math.min(...points(o, new RegExp(`^foot${n}$`)).map((p) => p[2])), heel = n === 'L' ? s.heelL : s.heelR;
      low = Math.min(low, z); nearest = Math.min(nearest, z);
      if (heel[2] < 0.05 && was[n]) slip = Math.max(slip, len([heel[0] - was[n]![0] + speed, heel[1] - was[n]![1], 0]));
      was[n] = heel[2] < 0.05 ? heel : undefined;
    }
    high = Math.max(high, nearest);
    // (the blade's middle and both its edges)
    const p = s.point, a = add(s.handR, mul(p, 2.4)), b = add(s.handR, mul(p, 31)), side = norm(cross(p, cross(s.across, p)));
    for (const e of [-2.2, 0, 2.2]) {
      const A = add(a, mul(side, e)), Z = add(b, mul(side, e * 0.6));
      if (pierced(o, /^helm$/, A, Z)) cut.helm.push(`${f}`);
      if (pierced(o, /^cape$/, A, Z)) cut.cape.push(`${f}`);
      if (pierced(o, /^(leg|shin)/, A, Z)) cut.leg.push(`${f}`);
    }
  }
  line(low > -0.6 && high < 0.8, `${name}: the lower foot is at the floor in every picture (lowest ${low.toFixed(2)}, highest of the lower one ${high.toFixed(2)})`);
  if (name === 'idle' || name === 'walk') line(slip < 0.35, `${name}: a foot that is down stays (it slips ${slip.toFixed(2)} dots a picture at most)`);
  for (const k of ['helm', 'cape', 'leg']) line(!cut[k].length, `${name}: the blade never goes through ${k === 'leg' ? 'a leg' : `the ${k}`}${cut[k].length ? ` (pictures ${[...new Set(cut[k])].join(', ')})` : ''}`);
}
for (let v = 0; v < 4; v++) {
  const o = figureAt('stand', 0, v), a = ((v: number) => [[0.707, 0.707], [0.707, -0.707], [-0.707, 0.707], [-0.707, -0.707]][v])(v), l = [[0.707, -0.707], [-0.707, -0.707], [0.707, 0.707], [-0.707, 0.707]][v];
  const wide = (r: RegExp, g?: RegExp): number => { const x = points(o, r, g).map((p) => (p[0] * a[0] + p[1] * l[0]) * 1.1547); return Math.max(...x) - Math.min(...x); };
  const h = wide(/^helm$/, /^helm$/), s = wide(/^plate/);
  line(h < s, `side ${v}: his helm is ${h.toFixed(1)} dots wide, his shoulders ${s.toFixed(1)}`);
}
{
  const o = figureAt('stand', 0, 0);
  void o;
  const end = paintChampion.lying();
  for (const [part, z] of end) line(z > -0.7 && z < 1, `his end: ${part} lies, its lowest place ${z.toFixed(2)} over the floor`);
}
console.log(`PICKED MEASURE: ${wrong} wrong`);
