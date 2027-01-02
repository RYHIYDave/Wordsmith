// THE MAGE AS A FLAT BLACK SHAPE and as a bare jointed figure: `npx tsx tools/first/mage_shape.ts <out.png>`: poses down, her sides across. For choosing a stance before anything is painted.
import { Px } from '../../src/engine/px';
import { GUARD, MAGE_BUILD, RUN, SIDES, STAND, STAND_TOWN, TOWN, jointsAt, staffOf } from '../../src/art/first/mage_bones';
import type { MageMove, MagePose, SideName } from '../../src/art/first/mage_bones';
import { stage } from '../../src/art/skin';
import { add, along, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { png } from './mage_kit';

const still = (name: string, p: Partial<MagePose>, from: MagePose = GUARD): MageMove => ({ name, rest: { ...from, ...p }, keys: [{ at: 0, pose: {} }], long: 1 });
const HIGH = still('high', { rhIn: 1, rhx: -7, rhy: -9, rhz: 11, re: 0, wAz: 6, wEl: 14, pz: -5, px: -3.5, lhx: 20, lhz: -2, twist: -22 });
const PLANT = still('planted', { rhIn: 2, rhx: 9, rhy: -20, rhz: 39, wAz: 180, wEl: 90, pz: -3, yaw: -20, twist: -4, rfx: -10, lfx: 9, lhx: 17, lhy: 9, lhz: -8 });
const sets: [string, MageMove, number][] = process.argv[3] === 'run'
  ? [0, 0.125, 0.25, 0.375, 0.5, 0.75].map((k) => [`run ${k}`, RUN, k * RUN.long] as [string, MageMove, number])
  : [['low', STAND, 0], ['high', HIGH, 0], ['planted', PLANT, 0], ['town', STAND_TOWN, 0], ['run', RUN, 0.02], ['run2', RUN, 0.2]];
void TOWN;
const W = 150, H = 130, names = Object.keys(SIDES) as SideName[];
const bare = process.argv[4] === 'bare';
const out = new Px(W * names.length, H * sets.length);
out.d.fill(255);
for (let i = 0; i < out.d.length; i += 4) { out.d[i] = 150; out.d[i + 1] = 148; out.d[i + 2] = 160; }
sets.forEach(([, m, t], r) => names.forEach((side, c) => {
  const s = jointsAt(m, t), B = MAGE_BUILD, st = stage(SIDES[side], 75, 104, { w: W, h: H }), S = staffOf(s);
  const dot = (p: V3, rr: number, col: number): void => {
    const [x, y] = st.at(p);
    for (let j = Math.floor(y - rr); j <= y + rr; j++) for (let i = Math.floor(x - rr); i <= x + rr; i++) if (i >= 0 && j >= 0 && i < W && j < H && (i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 <= rr * rr) {
      const k = ((r * H + j) * W * names.length + c * W + i) * 4;
      out.d[k] = (col >> 16) & 255; out.d[k + 1] = (col >> 8) & 255; out.d[k + 2] = col & 255;
    }
  };
  const cap = (a: V3, b: V3, ra: number, rb: number, col = 0x14101e): void => { for (let i = 0; i <= 24; i++) dot(lerp3(a, b, i / 24), ra + (rb - ra) * (i / 24), col); };
  const k = bare ? 0.55 : 1, L = bare ? 0x3a6ad0 : 0x14101e, R = bare ? 0xd05a3a : 0x14101e, C = 0x14101e;
  cap(s.hipR, s.kneeR, B.legR[0] * k, B.legR[1] * k, R); cap(s.kneeR, s.ankleR, B.legR[1] * 1.15 * k, B.legR[2] * k, R); cap(s.heelR, s.toeR, 1.8, 1.4, R);
  cap(s.hipL, s.kneeL, B.legR[0] * k, B.legR[1] * k, L); cap(s.kneeL, s.ankleL, B.legR[1] * 1.15 * k, B.legR[2] * k, L); cap(s.heelL, s.toeL, 1.8, 1.4, L);
  cap(s.pelvis, s.waist, 5.4 * k, 3.8 * k); cap(s.waist, lerp3(s.ribs, s.neck, 0.5), 3.8 * k, 5.6 * k); cap(s.shoulderL, s.shoulderR, 2.4 * k, 2.4 * k); cap(s.neck, s.skull, 2, 2);
  cap(s.shoulderR, s.elbowR, 2.5 * k, 2.2 * k, R); cap(s.elbowR, s.handR, 2.4 * k, 1.8 * k, R); dot(s.handR, 2.4, R);
  cap(s.shoulderL, s.elbowL, 2.5 * k, 2.2 * k, L); cap(s.elbowL, s.handL, 2.4 * k, 1.8 * k, L); dot(s.handL, 2.8, L);
  cap(add(s.head, mul(s.face[2], -1.5)), add(s.head, mul(s.face[2], 1)), 4, 4.8);
  const hat = (f: number, l: number, u: number): V3 => add(s.head, along(s.face, [f, l, u]));
  for (let a = 0; a < 360; a += 8) { const q = (a * Math.PI) / 180; cap(hat(-1, 0, 3.5), hat(-1 + 13 * Math.cos(q), 14 * Math.sin(q), 3.5 + (Math.cos(q) > 0 ? 7 * Math.cos(q) : 2.5 * Math.cos(q)) - 1.5 * Math.abs(Math.sin(q))), 0.8, 0.8); }
  cap(hat(-1, 0, 4), hat(-4, 0, 17), 6, 3); cap(hat(-4, 0, 17), hat(-13, -3, 22), 3, 0.8);
  if (!bare) for (const [y, x, w] of [[5, -4, 5], [-5, -4, 5], [1, -6, 6]] as const) { const a = add(s.pelvis, along(s.hips, [x * 0.5, y, 0])); cap(a, add(a, norm(sub([-9, y * 0.8, -30 + Math.abs(x)], [0, 0, 0])).map((v) => v * 30) as unknown as V3), 4, w * 0.35); }
  cap(S.foot, S.fork, 1, 1.5, bare ? 0x7a7a2a : C); cap(S.fork, S.tip, 3.2, 0.8, bare ? 0x20c0d0 : C);
}));
png(out, process.argv[2], 2);
