// HIS STAND, tried several ways, as flat black shapes and as a bare figure:      npx tsx tools/first/ranger_shapes.ts <out.png> [times] [sides] [black]
import { bareRanger } from '../../src/art/first/ranger_bare';
import { RF_BODY, nocked, rfCam } from '../../src/art/first/ranger_bones';
import type { Bones, RfSide, Skeleton, V3 } from '../../src/art/first/ranger_bones';
import { add, at3, mul, paint } from '../../src/art/first/ranger_paint';
import { solve, standing } from '../../src/art/skeleton';
import { FLOORS, black, sheet } from './ranger_sheet';
const [out = 'shapes.png', times = '3', sides = 'frontL,toward,front,side,back,away,backL,sideL', flat = 'black'] = process.argv.slice(2);
const S0 = standing(RF_BODY);
const base: Bones = { ...S0, px: 4, py: 1.5, pz: -7.2, yaw: -34, pitch: 11, twist: -16, bend: 12, side: 0, faceTurn: 0, faceUp: 0, faceTilt: 3, lfx: 16, lfy: 2, lft: 6, lk: 4, rfx: -19, rfy: -5, rfz: 1.6, rfp: 20, rft: -16, rk: -12 };
const P: Bones[] = [
  nocked(base, { nock: [3, -7.5, -9], pull: 0.66, az: 4, el: -13, cant: 2, elbow: [-0.6, -0.8, 0.1] }),
  nocked(base, { nock: [2, -7.5, -8], pull: 0.72, az: 6, el: -10, cant: -10, elbow: [-0.6, -0.8, 0.5] }),
  nocked({ ...base, yaw: -42, twist: -26, bend: 9 }, { nock: [-2, -7.5, -7], pull: 0.8, az: 5, el: -8, cant: -8, elbow: [-0.8, -0.6, 0.4] }),
  nocked({ ...base, bend: 16 }, { nock: [5, -7, -13], pull: 0.5, az: 5, el: -20, cant: 6, elbow: [-0.6, -0.8, 0.2] }),
];
const extra = (s: Skeleton): { cloak: V3[][]; feather: V3[] } => {
  const [cf, cl, cu] = s.upper, [ff, fl, fu] = s.face, root = at3(s.head, fu, 4, ff, -1.5, fl, 3.5);
  const feather = [[0, 0], [-3, 5], [-7, 9.5], [-13, 12.5], [-20, 12.5], [-26, 9.5], [-29, 5], [-29, 1]].map(([x, z]) => at3(root, ff, x, [0, 0, 1], z));
  const cloak = Array.from({ length: 6 }, (_, i) => { const k = i / 5; return Array.from({ length: 6 }, (__, j) => { const v = j / 5, w = 8 + 9 * k; return add(at3(s.neck, cl, (v - 0.42) * 2 * w * (1 - 0.1 * k), cf, -4 - k * 5, cu, -1), add(mul([-1, 0.25, 0], 22 * k * (0.7 + 0.5 * v)), [0, 0, -29 * k + 7 * k * k + 2 * Math.sin(v * 7 + k * 3) * k])); }); });
  return { cloak, feather };
};
const list = sides.split(',') as RfSide[];
const rows = P.map((q) => { const s = solve(RF_BODY, q); console.log('crown', (s.head[2] + RF_BODY.headR[2]).toFixed(1), 'hands, elbow', [s.handL, s.handR, s.elbowR, s.neck].map((h) => h.map((v) => v.toFixed(0)).join(' ')).join(' | ')); return list.map((side) => { const p = paint(bareRanger(s, q, extra(s)), rfCam(side), { rim: null }).px; return { px: flat === 'black' ? black(p) : p, floor: FLOORS[flat === 'black' ? 'pale' : 'grey'] }; }); });
sheet(out, rows, Number(times));
