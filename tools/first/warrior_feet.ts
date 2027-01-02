// WHETHER A FOOT THAT IS DOWN SLIDES in a blow, and whether each leg reaches where its foot is put (the keys are said on the floor of the game, the rules' step already in them):
//   npx tsx tools/first/warrior_feet.ts [blow ...]
// For each half picture: the ball and the heel of each foot. What lies on the floor in both of two and has gone is told with how far in all; a back foot dragged after him in the strike itself
// (the two pictures before the hit) is told apart: there it belongs to the blow. Then the longest a leg falls short of its foot.
import { WF_BODY as B } from '../../src/art/warrior_first';
import { BLOWS, blowBones, blowSkeleton } from '../../src/art/first/warrior_blows';
import type { V3 } from '../../src/art/skeleton';

let said = 0;
for (const id of (process.argv.slice(2).length ? process.argv.slice(2) : ['cut1', 'cut2', 'cut3']) as (keyof typeof BLOWS)[]) {
  const m = BLOWS[id];
  for (const [name, ball, heel, ankle, k, side] of [['left', 'toeL', 'heelL', 'ankleL', 'lf', 1], ['right', 'toeR', 'heelR', 'ankleR', 'rf', -1]] as const) {
    let last: { b: V3; h: V3 } | null = null, went = 0, from = -1, short = 0, shortAt = 0;
    const end = (f: number): void => {
      if (from >= 0 && went > 0.9) { const strike = from >= m.hit - 2.5 && f <= m.hit + 1; if (!strike) said++; console.log(`${id}, his ${name} foot, pictures ${from} to ${f}: ${went.toFixed(1)} dots${strike ? ' (dragged after him in the strike)' : ''}`); }
      from = -1; went = 0;
    };
    for (let f = 0; f < m.n; f += 0.5) {
      const s = blowSkeleton(m.keys, f) as unknown as Record<string, V3>, q = blowBones(m.keys, f) as unknown as Record<string, number>, b = s[ball], h = s[heel], a = s[ankle];
      const miss = Math.hypot(a[0] - q[`${k}x`], a[1] - (side * B.stance + q[`${k}y`]), a[2] - (B.ankle + q[`${k}z`]));
      if (miss > short) { short = miss; shortAt = f; }
      if (last) {
        const low = Math.min(b[2], h[2], last.b[2], last.h[2]), down = (p: V3, q2: V3): boolean => p[2] < 0.7 && q2[2] < 0.7 && Math.max(p[2], q2[2]) < low + 0.7, far = (p: V3, q2: V3): number => Math.hypot(p[0] - q2[0], p[1] - q2[1]);
        // (a foot flat on the floor may turn on its ball or on its heel: the one of them that goes less is what it stands on)
        const db = down(b, last.b) ? far(b, last.b) : 99, dh = down(h, last.h) ? far(h, last.h) : 99, d = Math.min(db, dh);
        if (d < 99 && d > 0.2) { if (from < 0) from = f - 0.5; went += d; } else end(f - 0.5);
      }
      last = { b, h };
    }
    end(m.n - 1);
    if (short > 0.5) { said++; console.log(`${id}, his ${name} leg falls ${short.toFixed(1)} dots short of its foot at picture ${shortAt}`); }
  }
}
console.log(said ? `${said} to mend` : 'no foot that is down slides, and each leg reaches its foot');
