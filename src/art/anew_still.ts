// HOW A HERO PAINTED ANEW IS KEPT FROM FLICKERING: how far he has gone between two poses, and the held pose his light is taken from (made for the Warrior,
// art/warrior_anew.ts; the Brawler's too, art/brawler_anew.ts). Nothing here knows whose pose it is.
import { len, sub } from './skeleton';
import type { Skeleton } from './skeleton';

/** How far he has gone from one pose to another: the joint that has gone furthest, and how he is turned, as if ten dots out (picture dots). */
export function gone(now: Skeleton, was: Skeleton): number {
  let far = 0;
  for (const j of ['pelvis', 'neck', 'head', 'shoulderL', 'shoulderR', 'elbowL', 'elbowR', 'handL', 'handR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR'] as const) far = Math.max(far, len(sub(now[j], was[j])));
  for (const [a, c] of [[now.chest, was.chest], [now.hips, was.hips], [now.face, was.face]]) for (let k = 0; k < 3; k++) far = Math.max(far, 10 * len(sub(a[k], c[k])));
  return far;
}
/**
 * THE POSE HIS LIGHT IS TAKEN FROM at picture `i` of a list (`at`: his pose at each; `round`: how many a loop has, 0 for a move played once); none where
 * it is that picture's own. A loop he stands in (never further than sixteen dots from its first picture) has ONE light, its first picture's, so that no plate
 * changes its tone as he breathes. In any other move it is the last pose he has gone further from than four dots, so that he turns in the light as he moves
 * and holds it as he holds still.
 */
export function heldPose<T extends { s: Skeleton }>(list: Map<object, T[]>, move: object, i: number, round: number, at: (i: number) => T): T | undefined {
  let known = list.get(move);
  if (!known) {
    list.set(move, (known = [at(0)]));
    if (round) {
      const all = Array.from({ length: round }, (_, k) => (k ? at(k) : (known as T[])[0]));
      const stands = all.every((p) => gone(p.s, all[0].s) < 16);
      for (let k = 1; k < round; k++) known.push(stands || gone(all[k].s, known[k - 1].s) < 4 ? known[k - 1] : all[k]);
    }
  }
  if (round) i %= round;
  while (known.length <= i) {
    const was = known[known.length - 1], now = at(known.length);
    known.push(gone(now.s, was.s) > 4 ? now : was);
  }
  return i > 0 && known[i] === known[i - 1] ? known[i] : undefined;
}
