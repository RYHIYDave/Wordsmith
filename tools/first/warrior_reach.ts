// WHETHER HIS ARMS AND LEGS REACH WHERE A BLOW ASKS THEM:  npx tsx tools/first/warrior_reach.ts [blow ...]     by picture: how far each hand and foot is from where it was asked to be (dots), how
// straight arms and legs are (1 stretched), where the point is (dots, and tiles from the middle of him), and every foot that slips while it is down.
import { WF_BODY, swordOf } from '../../src/art/warrior_first';
import { BLOWS, blowBones, blowSkeleton } from '../../src/art/first/warrior_blows';
import type { V3 } from '../../src/art/skeleton';

const d = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), r = (v: number): string => (Math.abs(v) < 0.05 ? '.' : v.toFixed(1)).padStart(5), B = WF_BODY, arm = B.upperArm + B.foreArm, leg = B.thigh + B.shank;
for (const id of (process.argv.slice(2).length ? process.argv.slice(2) : ['cut1', 'cut2', 'cut3']) as (keyof typeof BLOWS)[]) {
  const m = BLOWS[id];
  console.log(`${id}   pic   handR off  armL  armR |  footL off  footR off  legL  legR | tip x    y    z  tiles | slips L     R`);
  let was: { l: V3; r: V3 } | null = null;
  for (let f = 0; f < m.n; f += f < 14 ? 1 : 2) {
    const q = blowBones(m.keys, f), s = blowSkeleton(m.keys, f), t = swordOf(s).tip, k = f < 14 ? 1 : 2;
    const askL: V3 = [q.lfx, q.lfy + B.stance, B.ankle + q.lfz], askR: V3 = [q.rfx, q.rfy - B.stance, B.ankle + q.rfz], now = { l: s.toeL, r: s.toeR };
    const slip = (a: V3, b: V3): string => (a[2] < 2.2 && b[2] < 2.2 && Math.hypot(a[0] - b[0], a[1] - b[1]) / k > 0.7 ? (Math.hypot(a[0] - b[0], a[1] - b[1]) / k).toFixed(1) : '.').padStart(5);
    console.log(`       ${String(f).padStart(3)}   ${r(d([q.rhx, q.rhy, q.rhz], s.handR))}   ${r(d(s.shoulderL, s.handL) / arm)} ${r(d(s.shoulderR, s.handR) / arm)} |   ${r(d(askL, s.ankleL))}    ${r(d(askR, s.ankleR))}   ${r(d(s.hipL, s.ankleL) / leg)} ${r(d(s.hipR, s.ankleR) / leg)} | ${t.map((v) => r(v)).join('')} ${(Math.hypot(t[0], t[1]) / 39.19).toFixed(2)} | ${was ? slip(was.l, now.l) + slip(was.r, now.r) : ''}`);
    was = now;
  }
}
