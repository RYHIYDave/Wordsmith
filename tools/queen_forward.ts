// THE FORWARD RULE, MEASURED on the three new queens (rule 12 of the newest twenty in docs/art/RULEBOOK.md: a weapon points where its holder looks), in her own frame: she faces along x, her left is y.
//   npx tsx tools/queen_forward.ts
// Asked of each stand and of the peak of each great swing: the blade's point and its middle within 30 degrees of the way she faces. Of the stand too: each hand before the plane of her chest or
// beside her hip, and at most half a shoulder's breadth outside its shoulder; no elbow farther out than its hand.
type V3 = readonly [number, number, number];
interface Pose { chest: V3; hip: V3; shoulderL: V3; shoulderR: V3; handL: V3; handR: V3; elbowL: V3; elbowR: V3; blade: readonly V3[]; folded?: boolean }
const deg = (p: V3, o: V3): number => (Math.atan2(p[1] - o[1], p[0] - o[0]) * 180) / Math.PI;
let bad = 0;
const say = (ok: boolean, t: string): string => { if (!ok) bad++; return `${ok ? 'ok  ' : 'NOT '}${t}`; };
for (const who of ['dragon', 'raven', 'carried']) {
  const m = (await import(`../src/art/heroes6/queen_${who}`)) as { STAND: Pose; SWING: Pose };
  for (const what of ['STAND', 'SWING'] as const) {
    const q = m[what], b = q.blade, tip = b[b.length - 1], mid = b[Math.floor(b.length / 2)], wide = Math.abs(q.shoulderL[1] - q.shoulderR[1]) / 2, out: string[] = [];
    const a = deg(tip, q.chest), c = deg(mid, q.chest);
    out.push(say(Math.abs(a) <= 30, `the point ${a.toFixed(0)} degrees`), say(Math.abs(c) <= 30, `the middle of the blade ${c.toFixed(0)}`));
    if (what === 'STAND') for (const s of ['L', 'R'] as const) {
      if (s === 'L' && q.folded) { out.push('ok  near arm under the cloak'); continue; }
      const h = q[`hand${s}`], e = q[`elbow${s}`], sh = q[`shoulder${s}`], k = s === 'L' ? 1 : -1, far = (h[1] - sh[1]) * k;
      out.push(say(far <= wide + 0.5, `hand ${s} ${far.toFixed(1)} outside (at most ${wide.toFixed(1)})`), say(h[0] >= Math.min(q.chest[0], q.hip[0]) - 0.5, `before her by ${(h[0] - q.chest[0]).toFixed(1)}`));
      out.push(say((e[1] - h[1]) * k <= 0.5, `elbow ${((e[1] - h[1]) * k).toFixed(1)} beyond it`));
    }
    console.log(`${who} ${what}\n  ${out.join('\n  ')}`);
  }
}
console.log(bad ? `${bad} NOT as the rule says` : 'ALL AS THE RULE SAYS');
