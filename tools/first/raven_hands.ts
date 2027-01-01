// HER HANDS, BEFORE AND AFTER: the figure of art/queen-reimagined with the arms it had, and with those of src/art/first/raven_hand.ts.   npx tsx tools/first/raven_hands.ts <folder>
import { mkdirSync } from 'node:fs';
import { png } from '../queen_png';
import { SIZE, viewFor } from '../queen_who';
import { STAND, SWING, feather, ravenQueen } from '../../src/art/heroes6/queen_raven';
import { add, at3, dot, mul, norm, paint, sub } from '../../src/art/heroes6/queen_solid';
import type { Clay, V3 } from '../../src/art/heroes6/queen_solid';
import { ARM, arm, bent, cuffOf, fist, gripOn, skinOf } from '../../src/art/first/raven_hand';

const dir = process.argv[2]; mkdirSync(dir, { recursive: true });
const SIDE = { frontL: 1 };
void SIDE;
for (const v of ['front', 'side', 'rear', 'swing']) {
  const q = v === 'swing' ? SWING : STAND;
  const own = (c: Clay, M: Record<string, number>): void => {
    const skin = skinOf(c), m = { skin, steel: cuffOf(c), down: M.down }, plume = (n: string, r: V3, w: V3, u: V3, l: number, b: number): void => { feather(c, n, M.down, r, w, u, l, b, { bend: 0.1 }); };
    c.kin = [[/^handR/, 'handR'], [/^handL/, 'handL'], [/^tuft/, 'tuft'], ...c.kin];
    const on = (p: V3): V3 => at3(q.grip, q.haft, dot(sub(p, q.grip), q.haft));
    const one = (S: 'L' | 'R', sh: V3, at: V3, s: V3, pole: V3, lean: V3): void => {
      const side = S === 'L' ? 1 : -1;
      // (the elbow hangs on where the wrist is, the wrist on where the forearm comes from: a few turns and both stand)
      let el = bent(sh, at, ARM.upper, ARM.fore + 2, pole), g = gripOn(at, s, el, side, lean);
      for (let i = 0; i < 6; i++) { el = bent(sh, g.w, ARM.upper, ARM.fore, pole); g = gripOn(at, s, el, side, lean); }
      arm(c, S, m, sh, el, g.w, plume); fist(c, `hand${S}`, skin, g);
      console.log(v, S, 'elbow', el.map((x) => x.toFixed(1)).join(' '), 'wrist', g.w.map((x) => x.toFixed(1)).join(' '));
    };
    if (v === 'swing') {
      one('R', [-1.5, -5.5, 60], on(q.handR), q.haft, [0.1, -0.75, -0.7], [0.2, 0, -1]);
      one('L', [-9.5, 15.5, 57.4], on(q.handL), q.haft, [-0.35, 1, -0.45], [1.5, 0.5, -4]);
    } else one('R', [4.0, -10.0, 60.6], at3(q.grip, q.haft, 4), q.haft, [-0.45, -1, -0.2], [0.3, 0.2, -1]);
  };
  const { clay, stamps, light } = ravenQueen(q, v, own);
  const d = paint(clay, { view: viewFor('raven', v), ...SIZE }, stamps, light).px.d;
  png(`${dir}/raven_${v}.png`, SIZE.w, SIZE.h, d);
}
void add; void mul; void norm; void sub;
