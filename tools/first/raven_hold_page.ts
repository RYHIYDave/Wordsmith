// HOW SHE HOLDS HER SCYTHE, for the owner: only the new hold, no words: npx tsx tools/first/raven_hold_page.ts <out.png>: front right, right, behind left, front left in one row; under it two sides gliding, larger.
import { png } from '../queen_png';
import { paintRaven } from '../../src/art/first/raven';
import { shotOf } from '../../src/art/first/raven_moves';
import { Stage, breath, seen, turned } from './raven_stage';
import type { P2 } from './raven_stage';
const out = process.argv[2], W = 672, H = 410, all = new Stage(W, H), K = 4;
all.floor([0, 0], W / 2, H * 0.4);
const put = (move: string, i: number, side: string, cx: number, cy: number): void => {
  const { q, around } = shotOf(move, i), f = paintRaven(q, side, around), ring = around.hang.gown.map((r) => r[r.length - 1]), mid = ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]) as unknown as P2, on = seen(turned(mid, side));
  all.shadow(cx + on[0], cy + on[1], 9);
  if (move === 'run') breath(all, 7, (t) => ({ at: [(t - 7) * 180 + mid[0] - 4, mid[1]], fast: 180 }), (p, up) => { const [x, y] = seen(turned(p, side), up); return [cx + x, cy + y]; });
  all.her(f, cx, cy);
};
put('stand', 0, 'front', 78, 150); put('stand', 0, 'side', 226, 150); put('stand', 0, 'backL', 428, 150); put('stand', 0, 'frontL', 578, 150);
put('run', 8, 'front', 208, 352); put('run', 16, 'sideL', 480, 346);
png(out, W * K, H * K, all.large(K));
