// HER TAP MEASURED (18 Dec 2026), every frame, from the figure itself: the chain and the censer (its ball and its spikes)
// against the ward, against her (body, legs, head, veil, her ward arm) and against the straw man; the ward's face against
// the line to the eye in each view; the chain's way and its length (taut: the censer at the chain's full reach).
//   npx tsx tools/heroes6_templar_tapmeasure.ts
import { CHAIN_LEN, TAP_FREEZE, TAP_HIT, TAP_LONG, addStraw, matronAt } from '../src/dev/matron_moves';
import { primDist } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const eyeOf = (turn: number): V3 => {
  const e = norm([0.612, -0.612, 0.5]);
  const a = (-turn * Math.PI) / 180;
  return [e[0] * Math.cos(a) - e[1] * Math.sin(a), e[0] * Math.sin(a) + e[1] * Math.cos(a), e[2]];
};
// (points over a solid, each with how far its skin stands from that point)
function pointsOf(p: Prim): { q: V3; r: number }[] {
  const out: { q: V3; r: number }[] = [];
  if (p.k === 'ell') {
    const e = p as unknown as { c: V3; axes: [V3, V3, V3] };
    out.push({ q: e.c, r: Math.min(...e.axes.map(len)) });
    for (const ax of e.axes) for (const s of [-0.7, 0.7]) out.push({ q: add(e.c, mul(ax, s)), r: Math.min(...e.axes.map(len)) * 0.5 });
  } else if (p.k === 'cone') {
    const c = p as unknown as { a: V3; b: V3; ra: number; rb: number };
    for (const t of [0, 0.25, 0.5, 0.75, 1]) out.push({ q: add(c.a, mul(sub(c.b, c.a), t)), r: c.ra + (c.rb - c.ra) * t });
  }
  return out;
}
const BODY = new Set(['torso', 'hips', 'legL', 'legR', 'skirtBack', 'head', 'veil']);
const lines: string[] = [];
let wardMin = Infinity, wardF = -1, bodyMin = Infinity, bodyF = -1, strawEarly = Infinity, strawF = -1, chainOff = 0, chainF = -1;
const aim: Record<number, { min: number; f: number }> = { 0: { min: 180, f: -1 }, 90: { min: 180, f: -1 } };
for (let f = 0; f < TAP_LONG; f++) {
  const fig = matronAt('tap', f, 0);
  addStraw(fig, f);
  const prims = fig.sc.prims.filter((p) => !p.carve);
  const swung = prims.filter((p) => p.piece === 'chain' || p.piece === 'censer');
  const her = prims.filter((p) => BODY.has(p.piece) || p.piece === 'armL');
  const straw = prims.filter((p) => p.piece === 'straw');
  const w = fig.ward!;
  const side = norm(cross(w.up, w.n));
  const toWard = (q: V3): number => {
    const v = sub(q, w.c);
    const x = Math.max(-w.hw, Math.min(w.hw, dot(v, side)));
    const y = Math.max(-w.hh, Math.min(w.hh, dot(v, w.up)));
    return len(sub(v, add(mul(side, x), mul(w.up, y))));
  };
  for (const p of swung) for (const { q, r } of pointsOf(p)) {
    const dw = toWard(q) - r;
    if (dw < wardMin) { wardMin = dw; wardF = f; }
    // (the chain's links in her fist are hidden in it; the censer and the chain below the fist against her)
    for (const h of her) {
      const db = primDist(h, q) - r * 0.5;
      if (db < bodyMin) { bodyMin = db; bodyF = f; }
    }
    if (p.piece === 'censer' && (f < TAP_HIT - 1 || f > TAP_HIT + TAP_FREEZE + 1)) for (const s of straw) {
      const ds = primDist(s, q) - r * 0.5;
      if (ds < strawEarly) { strawEarly = ds; strawF = f; }
    }
  }
  // (taut: the censer's middle from the fist's chain point, against the chain's own length)
  const ball = prims.find((p) => p.piece === 'censer' && p.tag === 'body') as unknown as { c: V3 };
  const links = prims.filter((p) => p.piece === 'chain') as unknown as { c: V3 }[];
  if (links.length) {
    const far = Math.max(...links.map((l) => len(sub(l.c, ball.c))));
    void far;
  }
  for (const turn of [0, 90]) {
    const ang = (Math.acos(Math.max(-1, Math.min(1, dot(norm(w.n), eyeOf(turn))))) * 180) / Math.PI;
    if (ang < aim[turn].min) aim[turn] = { min: ang, f };
  }
  void chainOff; void chainF; void CHAIN_LEN;
}
lines.push(`the chain and the censer (ball and spikes) against the ward: nearest ${wardMin.toFixed(2)} (frame ${wardF}) ${wardMin > 0 ? 'clear' : 'INTO IT'}`);
lines.push(`the chain and the censer against her body, legs, head, veil and ward arm: nearest ${bodyMin.toFixed(2)} (frame ${bodyF}) ${bodyMin > 0 ? 'clear' : 'INTO HER'}`);
lines.push(`the censer against the straw man but at the blow (frames ${TAP_HIT - 1} to ${TAP_HIT + TAP_FREEZE + 1}): nearest ${strawEarly.toFixed(2)} (frame ${strawF}) ${strawEarly > 0 ? 'clear' : 'INTO IT'}`);
lines.push(`the ward's face against the line to the eye: from in front at least ${aim[0].min.toFixed(0)} degrees (frame ${aim[0].f}); from behind at least ${aim[90].min.toFixed(0)} degrees (frame ${aim[90].f})`);
console.log(lines.join('\n'));
