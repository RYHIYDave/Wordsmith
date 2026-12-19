// THE MENDED HIDE, MEASURED FOR TONGUES APART FROM HIM (the dispatcher's look at 0db5fea1): for each troll, list and frame, each
// tongue's worst gap off his skin along its length (lengths: how far its inner face is from his skin, 0 lying on it), how far its
// top is from the belt, and from frame to frame which tongues there are and how long. A finder of frames: the eye decides.
import { BR_CLIPS, CH_CLIPS, GD_CLIPS, poseAt } from '../src/art/brute2_moves';
import { KILT2, beltAt, kiltTongues, segsOf, skinOf } from '../src/art/brute2_sculpt';

const WHO = { guard: GD_CLIPS, brute: BR_CLIPS, chief: CH_CLIPS } as const;
const GAP = Number(process.env.GAP ?? 1.0);
const only = process.env.ONLY;
let total = 0;
const rows: string[] = [];
for (const [who, clips] of Object.entries(WHO)) {
  let apart = 0, pops = 0, worst = -Infinity;
  for (const [name, c] of Object.entries(clips)) {
    if (only && !only.split(',').includes(name)) continue;
    const n = c.loop ? Math.round(c.long * c.fps) : Math.floor(c.long * c.fps + 1e-6) + 1;
    let prev: Map<number, number> | null = null;
    for (let i = 0; i < n; i++) {
      const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
      const Q = poseAt(c, t);
      const skin = skinOf(Q);
      const segs = segsOf(Q);
      const { tongues } = kiltTongues(Q, segs, undefined, skin);
      const bad: string[] = [];
      for (const g of tongues) {
        let gap = -Infinity;
        for (let m = 0; m + 1 < g.path.length; m++) for (let s = 0; s <= 1; s += 0.25) {
          const a = g.path[m], b = g.path[m + 1];
          const q = [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s] as [number, number, number];
          gap = Math.max(gap, skin(q) - KILT2.thick - KILT2.lie);
        }
        const a = ((g.k + 0.5) / KILT2.n) * Math.PI * 2;
        const belt = beltAt(a, segs, skin);
        const topOff = Math.hypot(g.top[0] - belt[0], g.top[1] - belt[1], g.top[2] + 1 - belt[2]);
        worst = Math.max(worst, gap);
        if (gap > GAP || topOff > 2.5) bad.push(`k${g.k} gap ${gap.toFixed(1)} top ${topOff.toFixed(1)}`);
      }
      // (its drop: from its top to its hem, as it is seen hanging)
      const now = new Map(tongues.map((g) => [g.k, g.top[2] - g.path[g.path.length - 1][2]] as [number, number]));
      const jumps: string[] = [];
      if (prev) for (const k of new Set([...prev.keys(), ...now.keys()])) {
        const a = prev.get(k), b = now.get(k);
        if (a === undefined || b === undefined) jumps.push(`k${k} ${a === undefined ? 'in' : 'out'}`);
        else if (Math.abs(a - b) > 2.5) jumps.push(`k${k} ${a.toFixed(1)}->${b.toFixed(1)}`);
      }
      prev = now;
      if (bad.length) apart++;
      if (jumps.length) pops++;
      if (bad.length || jumps.length) rows.push(`${who} ${name} ${i + 1}: ${bad.join('; ')}${jumps.length ? ' | JUMP ' + jumps.join(', ') : ''}`);
    }
  }
  total += apart;
  rows.push(`== ${who}: frames with a tongue apart ${apart}; frames with a tongue popping or jumping ${pops}; worst gap ${worst.toFixed(2)}`);
}
console.log(rows.join('\n'));
console.log(`KILT APART: ${total}`);
