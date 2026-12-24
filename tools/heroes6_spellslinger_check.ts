// THE GUNSLINGER, MEASURED: every move, 30 pictures a second. Does a wand pass through him, his hat or the floor; does an arm go through his head; does a wrist turn
// round on itself; does a foot go under the floor, or slide while it stands; does his coat lie in a leg.   node --import tsx tools/heroes6_spellslinger_check.ts [move ..]
import { SL, WAND, wandsOf } from '../src/art/heroes6/spellslinger';
import { SL_MOVES, stateAt } from '../src/art/heroes6/spellslinger_moves';
import { add, dot, len, lerp3, mul, norm, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const D = 180 / Math.PI;
const near = (a: V3, b: V3, c: V3, d: V3): number => { let m = 1e9; for (let i = 0; i <= 14; i++) { const p = lerp3(a, b, i / 14), cd = sub(d, c), t = Math.max(0, Math.min(1, dot(sub(p, c), cd) / (dot(cd, cd) || 1))); m = Math.min(m, len(sub(p, lerp3(c, d, t)))); } return m; };
let all = 0;
const only = process.argv.slice(2);
for (const [name, m] of Object.entries(SL_MOVES)) {
  if (only.length && !only.includes(name)) continue;
  const n = Math.round(m.long * 30), said = new Map<string, string[]>();
  const say = (k: string, i: number, v: number): void => { const l = said.get(k) ?? []; l.push(`${i}(${v.toFixed(1)})`); said.set(k, l); };
  let was: ReturnType<typeof stateAt> | null = null;
  for (let i = 0; i <= n - (m.round ? 1 : 0); i++) {
    const f = stateAt(m, i / 30), s = f.s, w = wandsOf(f.q), go = m.travel?.(i / 30) ?? [0, 0, 0], go0 = m.travel?.((i - 1) / 30) ?? [0, 0, 0];
    const push = f.q.pt, tip = (12 - 39 * push) / D, U = norm(sub(mul(s.face[2], Math.cos(tip)), mul(s.face[0], Math.sin(tip)))), seat = add(s.head, sub(mul(s.face[2], SL.headR[2] * 1.1 * (0.84 - 0.56 * push)), mul(s.face[0], SL.headR[0] * (0.12 - 0.3 * push))));
    for (const S of ['L', 'R'] as const) {
      const hand = S === 'L' ? s.handL : s.handR, el = S === 'L' ? s.elbowL : s.elbowR, sh = S === 'L' ? s.shoulderL : s.shoulderR, g = S === 'L' ? w.l : w.r;
      if (!m.bare && Math.abs(f.q.gale % 1) < 0.01) {
        const a = add(hand, mul(g, -WAND.butt)), b = add(hand, mul(g, WAND.fore));
        for (const [oi, o] of trunkOf(SL, s).entries()) for (let k = 0; k <= 12; k++) { const p = sub(lerp3(a, b, k / 12), o.c), e = Math.hypot(dot(p, o.r[0]) / (o.h[0] + 1.6), dot(p, o.r[1]) / (o.h[1] + 1.6), dot(p, o.r[2]) / o.h[2]); if (e < 0.9) { say(`wand ${S} in trunk ${oi}`, i, e); break; } }
        const hd = near(a, b, s.skull, s.head); if (hd < 4.2) say(`wand ${S} in head`, i, hd);
        for (let k = 0; k <= 20; k++) { const p = sub(lerp3(a, b, k / 20), seat), up = dot(p, U), out = len(sub(p, mul(U, up))); if ((Math.abs(up - 0.5) < 1 && out < 9) || (up > 0 && up < 5 && out < 5.4)) { say(`wand ${S} in hat`, i, out); break; } }
        for (const [h, kn, an] of [[s.hipL, s.kneeL, s.ankleL], [s.hipR, s.kneeR, s.ankleR]] as const) { const q = Math.min(near(a, b, h, kn) - 3, near(a, b, kn, an) - 2.6); if (q < -0.4) say(`wand ${S} in leg`, i, q); }
        if (Math.min(a[2], b[2]) < 0.4) say(`wand ${S} under floor`, i, Math.min(a[2], b[2]));
        const wr = Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(hand, el)), g)))) * D; if (wr > 105) say(`wrist ${S}`, i, wr);
      }
      const ah = Math.min(near(el, hand, s.skull, s.head), near(sh, el, s.head, s.head)); if (ah < 4.4) say(`arm ${S} in head`, i, ah);
      for (let k = 6; k <= 12; k++) { const p = sub(lerp3(el, hand, k / 12), seat), up = dot(p, U), out = len(sub(p, mul(U, up))); if ((Math.abs(up - 0.4) < 1.6 && out < 9.4) || (up > 0 && up < 5 && out < 6)) { say(`arm ${S} in hat`, i, out); break; } }
      const toe = S === 'L' ? s.toeL : s.toeR, heel = S === 'L' ? s.heelL : s.heelR, low = Math.min(toe[2], heel[2]);
      if (low < -0.9) say(`foot ${S} under floor`, i, low);
      if (was) { const t0 = S === 'L' ? was.s.toeL : was.s.toeR, h0 = S === 'L' ? was.s.heelL : was.s.heelR; const st = (p: V3, q: V3): number => (p[2] < 0.5 && q[2] < 0.5 ? Math.hypot(p[0] + go[0] - q[0] - go0[0], p[1] + go[1] - q[1] - go0[1]) : -1); const sl = Math.min(...[st(toe, t0), st(heel, h0)].filter((v) => v >= 0)); if (Number.isFinite(sl) && sl > 1.2) say(`foot ${S} slides`, i, sl); }
      const kn = S === 'L' ? s.kneeL : s.kneeR, an = S === 'L' ? s.ankleL : s.ankleR, hip = S === 'L' ? s.hipL : s.hipR;
      const stretch = len(sub(an, hip)) / (SL.thigh + SL.shank); if (stretch > 0.999) say(`leg ${S} at full stretch`, i, stretch);
      void kn;
    }
    let deep = 0;
    for (const r of f.hung.coat) for (const p of r.slice(1)) for (const [h, kn, an] of [[s.hipL, s.kneeL, s.ankleL], [s.hipR, s.kneeR, s.ankleR]] as const) deep = Math.max(deep, 3 - near(p, p, h, kn), 2.6 - near(p, p, kn, an));
    if (deep > 0.8) say('coat in leg', i, deep);
    was = f;
  }
  for (const v of said.values()) all += v.length;
  console.log(`${name} (${n + (m.round ? 0 : 1)}): ${said.size ? '' : 'clean'}`);
  for (const [k, v] of said) console.log(`   ${k}: ${v.length > 14 ? v.slice(0, 14).join(' ') + ` … ${v.length}` : v.join(' ')}`);
}
console.log(`GUNSLINGER CHECK DONE: ${all} to look at`);
