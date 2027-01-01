// DO THE BRAWLER'S LIMBS BEND THE RIGHT WAY, all through a move? For his rounds (or a list of keys: `check(name, long, at, pace)`): how far a ball of a foot slides on the floor,
// whether an elbow or a knee jumps from one picture to the next, whether an elbow in his guard is over its fist, whether a bone is stretched, whether anything is under the floor.
//   npx tsx tools/first/brawler_limbs.ts
import { BR_BODY, posed } from '../../src/art/first/brawler_bones';
import type { BrPose } from '../../src/art/first/brawler_bones';
import { LOOPS } from '../../src/art/first/brawler_stand';
import { len, sub } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';

/** `guard`: his elbows hang under his fists in it. `pace`: the floor goes back under him so fast. Times in seconds; `fps` pictures a second. */
export function check(name: string, long: number, at: (t: number) => BrPose, o: { pace?: number; guard?: boolean; fps?: number; round?: boolean } = {}): string[] {
  const fps = o.fps ?? 60, n = Math.round(long * fps), bad: string[] = [], S: Skeleton[] = [];
  for (let i = 0; i <= n; i++) S.push(posed(at((long * i) / n)));
  let jump = 0, jumpAt = '', slide = 0, low = 9;
  const joints = ['elbowL', 'elbowR', 'kneeL', 'kneeR', 'handL', 'handR', 'head'] as const;
  for (let i = 0; i <= n; i++) {
    const s = S[i], t = ((long * i) / n).toFixed(2);
    for (const e of ['L', 'R'] as const) {
      const sh = s[`shoulder${e}`], el = s[`elbow${e}`], ha = s[`hand${e}`], hip = s[`hip${e}`], kn = s[`knee${e}`], an = s[`ankle${e}`];
      if (Math.abs(len(sub(el, sh)) - BR_BODY.upperArm) > 0.1 || Math.abs(len(sub(ha, el)) - BR_BODY.foreArm) > 0.1) bad.push(`${t} arm ${e} stretched`);
      if (Math.abs(len(sub(kn, hip)) - BR_BODY.thigh) > 0.1 || Math.abs(len(sub(an, kn)) - BR_BODY.shank) > 0.1) bad.push(`${t} leg ${e} stretched`);
      if (o.guard && el[2] > ha[2] - 1) bad.push(`${t} elbow ${e} over its fist (${(el[2] - ha[2]).toFixed(1)})`);
      const ball = s[`toe${e}`];
      low = Math.min(low, ball[2]);
      if (i) { const was = S[i - 1][`toe${e}`], back = ((o.pace ?? 0) * long) / n; if (ball[2] < 0.25 && was[2] < 0.25) slide = Math.max(slide, Math.hypot(ball[0] - was[0] + back, ball[1] - was[1])); }
    }
    if (i) for (const j of joints) { const d = len(sub(s[j] as V3, S[i - 1][j] as V3)); if (d > jump) { jump = d; jumpAt = `${j} at ${t}`; } }
  }
  if (o.round !== false) for (const j of joints) if (len(sub(S[0][j] as V3, S[n][j] as V3)) > 0.05) bad.push(`${j}: the round does not close`);
  console.log(`${name}: ${n} pictures; the farthest a joint goes in one ${jump.toFixed(1)} (${jumpAt}); a ball slides ${slide.toFixed(2)}; lowest ${low.toFixed(2)}; ${bad.length ? `${bad.length} BAD: ${bad.slice(0, 6).join('; ')}` : 'all right'}`);
  return bad;
}
if (process.argv[1]?.includes('brawler_limbs')) {
  let n = 0;
  for (const [k, l] of Object.entries(LOOPS)) n += check(k, l.long, l.at, { pace: l.pace, guard: k !== 'town' }).length;
  process.exit(n ? 1 : 0);
}
