// THE BRAWLER'S NEW MOVES checked on his bones, picture by picture, as he is painted (his great arm as thick as it is): an arm through his trunk, his head, a leg or
// the other arm; a leg through the other; anything of him under the floor; a foot that slides while it stands; an elbow or a knee past straight; a joint that jumps outside a blow.
//   npx tsx tools/brawler_moves_check.ts [move ...]          one line a fault: move, what, the pictures and how deep (his own lengths: he is 58 tall)
import { NEW_MOVES } from '../src/art/brawler_moves_anew';
import { freeAt } from '../src/art/brawler_moves_anew_look';
import { tipped } from '../src/art/brawler_moves_anew_tip';
import { VET_BUILD } from '../src/dev/sculpt_veteran';
import { carryAt, worldOf } from '../src/dev/veteran_moves';
import { add, dot, len, lerp3, mul, norm, sub, trunkOf } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
declare const process: { argv: string[] };
const seg = (a: V3, b: V3, c: V3, d: V3): number => { let m = 1e9; for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) m = Math.min(m, len(sub(lerp3(a, b, i / 10), lerp3(c, d, j / 10)))); return m; };
let faults = 0, pics = 0;
for (const nm of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(NEW_MOVES)) {
  const m = NEW_MOVES[nm], say: Record<string, string[]> = {}, bad = (k: string, f: number, v: number): void => { faults++; (say[k] ??= []).push(`${f}:${v.toFixed(1)}`); };
  const blow = nm === 'big_end' ? [9, 12] : m.strikes.flatMap((s) => [s.from, s.at + 3]), N = m.loops ? m.long - 1 : m.long;
  for (let f = 0; f <= N; f++) {
    pics++;
    const s = freeAt(m, f).s, t = m.tip?.(f), W = (p: V3): V3 => worldOf(m, f, tipped(t, p));
    // arms against the trunk: the forearm's middle line, less how thick it is, inside a trunk solid
    for (const side of ['L', 'R'] as const) {
      const el = side === 'L' ? s.elbowL : s.elbowR, ha = side === 'L' ? s.handL : s.handR, sh = side === 'L' ? s.shoulderL : s.shoulderR, r = side === 'L' ? 1.9 : 3.8, d = norm(sub(ha, el)), end = add(ha, mul(d, side === 'L' ? 3 : 5));
      let deep = 0;
      for (const o of trunkOf(VET_BUILD, s)) for (let i = 2; i <= 12; i++) {
        const p = lerp3(el, end, i / 12), v = sub(p, o.c), k = Math.hypot(dot(v, o.r[0]) / (o.h[0] + r), dot(v, o.r[1]) / (o.h[1] + r), dot(v, o.r[2]) / (o.h[2] + r));
        if (k < 1) deep = Math.max(deep, (1 - k) * (Math.min(o.h[0], o.h[1]) + r));
      }
      if (deep > 2.2) bad(`forearm ${side} in his trunk`, f, deep);
      const head = r + 4.2 - Math.min(...[2, 4, 6, 8, 10, 12].map((i) => len(sub(lerp3(el, end, i / 12), s.head)))), up = r + 3.8 - Math.min(...[7, 8, 9, 10, 11, 12].map((i) => len(sub(lerp3(sh, el, i / 12), s.head))));
      if (Math.max(head, up) > 1.6) bad(`arm ${side} in his head`, f, Math.max(head, up));
      for (const [hip, knee, ankle, l] of [[s.hipL, s.kneeL, s.ankleL, 'L'], [s.hipR, s.kneeR, s.ankleR, 'R']] as const) {
        const a = r + 3.9 - seg(el, end, lerp3(hip, knee, 0.25), knee), b = r + 2.6 - seg(el, end, knee, ankle);
        if (Math.max(a, b) > 2.6) bad(`arm ${side} in leg ${l}`, f, Math.max(a, b));
      }
      const b1 = side === 'L' ? [s.shoulderL, s.elbowL, s.handL] : [s.shoulderR, s.elbowR, s.handR], straight = len(sub(b1[2], b1[0])) / (len(sub(b1[1], b1[0])) + len(sub(b1[2], b1[1])));
      if (straight < 0.14) bad(`elbow ${side} folded shut`, f, straight);
    }
    const arms = 1.9 + 3.8 - seg(s.elbowL, s.handL, s.elbowR, s.handR);
    if (arms > 2.6) bad('arm in arm', f, arms);
    const legs = 6.2 - seg(lerp3(s.kneeL, s.hipL, 0.4), s.ankleL, lerp3(s.kneeR, s.hipR, 0.4), s.ankleR);
    if (legs > 2) bad('leg in leg', f, legs);
    // the floor
    const low = Math.min(...([[s.toeL, 0.3], [s.toeR, 0.3], [s.heelL, 0.3], [s.heelR, 0.3], [s.kneeL, 3], [s.kneeR, 3], [s.handL, 2.4], [s.handR, 3.6], [s.elbowL, 1.6], [s.elbowR, 3.2], [s.head, 3.6], [s.pelvis, 4]] as const).map(([p, r]) => W(p)[2] - r));
    if (low < -3.2) bad('under the floor', f, -low);
    if (f === N && !m.loops) continue;
    const n = freeAt(m, f + 1).s, t1 = m.tip?.(f + 1), W1 = (p: V3): V3 => worldOf(m, f + 1, tipped(t1, p));
    // a foot that stands in both pictures (its toe on the floor) moves over it
    if (!t && !t1) for (const j of ['toeL', 'toeR'] as const) {
      const a = W(s[j]), b = W1(n[j]);
      if (a[2] < 0.5 && b[2] < 0.5) { const go = Math.hypot(b[0] - a[0], b[1] - a[1]); if (go > 2.2 && !(m.feet?.[j === 'toeL' ? 'L' : 'R'] ?? []).some((x, i, T) => x.k === 'slide' && f >= x.f && f < (T[i + 1]?.f ?? 99))) bad(`${j} slides`, f, go); }
    }
    if (!(blow.length && f >= blow[0] && f <= blow[1])) for (const j of ['handL', 'handR', 'elbowL', 'elbowR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'head', 'pelvis'] as const) {
      const c0 = carryAt(m, f), c1 = carryAt(m, f + 1), go = len(sub(sub(W1(n[j]), W(s[j])), [c1[0] - c0[0], c1[1] - c0[1], 0]));
      if (go > (t || t1 ? 30 : 23) && !m.blur) bad(`${j} jumps`, f, go);
    }
  }
  for (const [k, v] of Object.entries(say)) console.log(`${nm}: ${k}: ${v.length} pictures: ${v.slice(0, 14).join(' ')}`);
}
console.log(`BRAWLER MOVES CHECKED: ${pics} pictures, ${faults} faults`);
