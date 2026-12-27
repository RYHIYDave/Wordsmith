// HIS STAND, tried several ways, as flat black shapes and as a bare figure:      npx tsx tools/first/ranger_shapes.ts <out.png> [times] [sides] [black]
import { bareRanger } from '../../src/art/first/ranger_bare';
import { RF_BODY, handsOn, rfCam } from '../../src/art/first/ranger_bones';
import type { Bones, RfSide, Skeleton, V3 } from '../../src/art/first/ranger_bones';
import { add, at3, mul, paint } from '../../src/art/first/ranger_paint';
import { solve, standing } from '../../src/art/skeleton';
import { FLOORS, black, sheet } from './ranger_sheet';
const [out = 'shapes.png', times = '3', sides = 'frontL,toward,front,side,back,away,backL,sideL', flat = 'black'] = process.argv.slice(2);
const S0 = standing(RF_BODY);
const base: Bones = { ...S0, px: 4, py: -1.5, pz: -7.2, yaw: -34, pitch: 12, twist: -12, bend: 14, side: -3, faceTurn: 0, faceUp: 0, faceTilt: 3, lfx: 16, lfy: 2, lft: 6, lk: 4, rfx: -19, rfy: -2, rfz: 1.6, rfp: 20, rft: -16, rk: -12 };
const P: Bones[] = [
  handsOn(base, { grip: [19, 1, -12], pull: 0.42, az: 0, el: -16, cant: -8, elbow: [-0.7, -0.8, 0.35] }),
  handsOn({ ...base, yaw: -42, twist: -20, bend: 10 }, { grip: [21, 1, -9], pull: 0.62, az: 0, el: -10, cant: -10, elbow: [-1, -0.4, 0.5] }),
  handsOn({ ...base, pz: -6, bend: 18, pitch: 14 }, { grip: [16, 4, -16], pull: 0.3, az: 0, el: -24, cant: 0, elbow: [-0.7, -0.8, 0.25] }),
];
const extra = (s: Skeleton): { cloak: V3[][]; feather: V3[] } => {
  const [cf, cl, cu] = s.upper, [ff, fl, fu] = s.face, root = at3(s.head, fu, 4, ff, -1.5, fl, 3.5);
  const feather = [[0, 0], [-3, 5], [-7, 9.5], [-13, 12.5], [-20, 12.5], [-26, 9.5], [-29, 5], [-29, 1]].map(([x, z]) => at3(root, ff, x, [0, 0, 1], z));
  const cloak = Array.from({ length: 6 }, (_, i) => { const k = i / 5; return Array.from({ length: 6 }, (__, j) => { const v = j / 5, w = 8 + 9 * k; return add(at3(s.neck, cl, (v - 0.42) * 2 * w * (1 - 0.1 * k), cf, -4 - k * 5, cu, -1), add(mul([-1, 0.25, 0], 22 * k * (0.7 + 0.5 * v)), [0, 0, -29 * k + 7 * k * k + 2 * Math.sin(v * 7 + k * 3) * k])); }); });
  return { cloak, feather };
};
const list = sides.split(',') as RfSide[];
const rows = P.map((q) => { const s = solve(RF_BODY, q); console.log('crown', (s.head[2] + RF_BODY.headR[2]).toFixed(1), 'hands', [s.handL, s.handR].map((h) => h.map((v) => v.toFixed(0)).join(' ')).join(' | ')); return list.map((side) => { const p = paint(bareRanger(s, q, extra(s)), rfCam(side), { rim: null }).px; return { px: flat === 'black' ? black(p) : p, floor: FLOORS[flat === 'black' ? 'pale' : 'grey'] }; }); });
sheet(out, rows, Number(times));
