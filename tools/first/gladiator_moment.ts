// THE GREAT MOMENT as one flat black shape, three versions (and the same bare, in colours), from three sides.   npx tsx tools/first/gladiator_moment.ts <out.png>
import { BASE, BUILD, posed } from './gladiator_stand_in';
import type { GBones } from './gladiator_stand_in';
import { bare } from './gladiator_bare';
import { Board } from '../heroes6_gladiator_lib';
const U = BUILD.tall / 53, LONG = /^(p[xyz]|[lr][hf][xyz]|o[xyz])$/;
const P = (p: Partial<GBones>): GBones => { const o: Record<string, number> = { ...BASE } as never; for (const [k, v] of Object.entries(p)) o[k] = LONG.test(k) ? (v as number) * U : (v as number); return o as unknown as GBones; };
const V: Record<string, GBones> = {
  // ONE: the blade over the rim: he has come round, the right foot stamps down far before him, the whole of him over it, the shield torn back behind his left hip
  over: P({ px: 9, py: 1, pz: -11, yaw: 24, pitch: 16, twist: 34, bend: 16, side: 6, faceTurn: 0, faceUp: 4, rhIn: 1, rhx: 17, rhy: 5, rhz: 4, re: 40, wAz: 6, wEl: -14, lhIn: 1, lhx: -11, lhy: 13, lhz: -7, le: 10, sAz: 140, sEl: 10, rfx: 21, rfy: -5, rft: 4, lfx: -14, lfy: 6, lfp: 40, lfz: 3.4, lft: 30, rk: 4, lk: 24 }),
  // TWO: smashed aside: the shield flung out to his left at the full length of the arm, the sword already high behind his head, the chest torn open between the two
  smash: P({ px: 5, py: 1, pz: -8, yaw: 30, pitch: 4, twist: 30, bend: -10, side: -10, faceTurn: 0, faceUp: 4, lhIn: 1, lhx: 6, lhy: 18, lhz: 2, le: 20, sAz: 60, sEl: 6, rhIn: 1, rhx: -8, rhy: -10, rhz: 13, re: 50, wAz: 150, wEl: 38, lfx: 16, lfy: 5, lft: 26, rfx: -12, rfy: -6, rft: -40, rfp: 24, rfz: 2, lk: 20, rk: -30 }),
  // THREE: for them: both arms wide, the blade up and out, the shield low and out, the chest to the sky, the crest falling back
  crowd: P({ px: 0, py: -1, pz: -3, yaw: -12, pitch: -8, twist: -6, bend: -18, side: 4, faceTurn: -14, faceUp: 24, rhIn: 1, rhx: 2, rhy: -16, rhz: 11, re: 10, wAz: -80, wEl: 48, lhIn: 1, lhx: 3, lhy: 17, lhz: -3, le: 0, sAz: 40, sEl: 14, lfx: 11, lfy: 5, lft: 16, rfx: -9, rfy: -6, rft: -56, lk: 10, rk: -46 }),
};
const SIDES = ['front', 'frontL', 'side', 'back'], C = { w: 170, h: 150, ax: 85, ay: 112 }, K = 2;
const names = Object.keys(V), b = new Board(SIDES.length * C.w * K, names.length * 2 * C.h * K, [150, 146, 160]);
names.forEach((n, j) => SIDES.forEach((s, i) => {
  b.lay(bare(posed(V[n]), BUILD, s, { ...C, black: [12, 10, 20] }), i * C.w * K, j * 2 * C.h * K, K);
  b.lay(bare(posed(V[n]), BUILD, s, C), i * C.w * K, (j * 2 + 1) * C.h * K, K);
}));
b.save(process.argv[2]);
