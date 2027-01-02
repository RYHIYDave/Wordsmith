// THE CANNONEER AS A BARE JOINTED FIGURE: no clothes, no light, no effect: his bones as swollen limbs, the gun, the kegs. For posing him and for looking at a pose as one flat black shape.
//   npx tsx tools/first/cannoneer_bare.ts <out.png> <move>:<picture>[,<move>:<picture> ...] [sides] [times] [black|bare] [moves file]
import fs from 'node:fs';
import { stage } from '../../src/art/skin';
import { turnedStage } from '../../src/art/warrior_up';
import { add, lerp3, mul, norm, sub, len, cross, dot } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import { CF_SPIN, cfBackKegs, kegR, CF_KEG } from '../../src/art/first/cannoneer_dummy';
import type { CfSide } from '../../src/art/first/cannoneer_dummy';
import { CF_BUILD, CF_IRON, gunAt, poseCf } from '../../src/art/first/cannoneer_bones';
import type { CfMove, Pose } from '../../src/art/first/cannoneer_bones';
// @ts-expect-error (plain JavaScript)
import { encodePng } from '../png.mjs';

export const W = 380, H = 330, AX = 190, AY = 250, BIG = 1;
const told = new Set<string>();
type C3 = readonly [number, number, number];
export interface Bare { px: Uint8ClampedArray; id: Int16Array }
/** Swept balls: every limb a row of them, each dot the nearest one's. */
export function bare(m: CfMove, rest: Pose, f: number, side: CfSide, black = false, kegs = 3): Bare {
  const p = poseCf(m, rest, f), s = p.s, B = CF_BUILD, st = turnedStage(stage('front', 0, 0), CF_SPIN[side]);
  const px = new Uint8ClampedArray(W * H * 4), z = new Float32Array(W * H).fill(-1e9), id = new Int16Array(W * H).fill(-1);
  if (p.miss > 0.8 && !told.has(`${m.name} ${f}`) && told.add(`${m.name} ${f}`)) console.log(`HAND OFF BY ${p.miss.toFixed(1)}: ${m.name} ${f} ${side}`);
  let part = 0;
  const ball = (c: V3, r: number, col: C3): void => {
    const [x0, y0] = st.at(mul(c, BIG)), n0 = st.near(mul(c, BIG)), x = AX + x0, y = AY + y0, R = r * BIG;
    for (let j = Math.max(0, Math.floor(y - R)); j <= Math.min(H - 1, Math.ceil(y + R)); j++) for (let i = Math.max(0, Math.floor(x - R)); i <= Math.min(W - 1, Math.ceil(x + R)); i++) {
      const dx = (i + 0.5 - x) / R, dy = (j + 0.5 - y) / R, d = dx * dx + dy * dy;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d), dep = n0 + nz * R, k = j * W + i;
      if (dep <= z[k]) continue;
      z[k] = dep; id[k] = part;
      const l = -dx * 0.5 - dy * 0.7 + nz * 0.5, t = black ? 0 : l > 0.62 ? 1.18 : l > 0.2 ? 0.92 : l > -0.15 ? 0.62 : 0.4;
      px[k * 4] = black ? 12 : Math.min(255, col[0] * t); px[k * 4 + 1] = black ? 10 : Math.min(255, col[1] * t); px[k * 4 + 2] = black ? 20 : Math.min(255, col[2] * t + (1 - t) * 14); px[k * 4 + 3] = 255;
    }
  };
  const limb = (a: V3, b: V3, ra: number, rb: number, col: C3, swell = 0, at = 0.4): void => { part++; const n = Math.max(2, Math.ceil(len(sub(b, a)) * 1.3)); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.max(0, 1 - Math.abs(t - at) / 0.45); ball(lerp3(a, b, t), ra + (rb - ra) * t + swell * w * w * (3 - 2 * w), col); } };
  /** A trunk piece: an egg by three half-lengths, as balls over it. */
  const egg = (c: V3, r: readonly V3[], a: number, b: number, h: number, col: C3): void => { part++; const R = Math.min(a, b, h) * 0.8; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const u = i / 4, v = j / 4, w = k / 4, q = Math.hypot(u, v, w); if (q > 1.001 || q < 0.55) continue; ball(add(c, add(mul(r[0], u * (a - R)), add(mul(r[1], v * (b - R)), mul(r[2], w * (h - R))))), R, col); } };
  const SKIN: C3 = [232, 168, 122], SHIRT: C3 = [196, 188, 190], TROU: C3 = [92, 116, 140], BOOT: C3 = [110, 84, 78], IRON: C3 = [140, 146, 96], RED: C3 = [226, 62, 48], HAIR: C3 = [128, 70, 46], OAK: C3 = [188, 128, 72], ROPE: C3 = [200, 170, 120];
  const [lH, lK, lA] = B.legR, [aS, aE, aW] = B.armR;
  for (const L of [true, false]) {
    const hip = L ? s.hipL : s.hipR, kn = L ? s.kneeL : s.kneeR, an = L ? s.ankleL : s.ankleR, he = L ? s.heelL : s.heelR, to = L ? s.toeL : s.toeR;
    limb(hip, kn, lH + 0.8, lK + 0.6, TROU, 1.2, 0.35); limb(kn, an, lK + 0.4, lA, BOOT, 1.4, 0.35); limb(add(he, [0, 0, 2]), add(to, [0, 0, 1.4]), 4, 3.8, BOOT, 1.2, 0.5);
  }
  egg(s.pelvis, s.hips, B.pelvisDeep + 1, B.pelvisHalf + 1, 8.6, TROU);
  egg(lerp3(s.waist, s.ribs, 0.35), s.belly, B.waistDeep + 1.4, B.waistHalf + 0.4, 10, SHIRT);
  egg(add(lerp3(s.ribs, s.neck, 0.45), mul(s.chest[0], 0.5)), s.chest, B.ribDeep + 0.6, B.ribHalf + 1, 10.4, SHIRT);
  limb(add(s.neck, mul(s.upper[2], -2)), add(s.head, [0, 0, -2]), 7.6, 6, SKIN);
  part++; ball(s.head, 7, SKIN);
  const up = s.face[2], fw = s.face[0];
  egg(add(s.head, add(mul(up, 2.8), mul(fw, -0.6))), s.face, 7.8, 7.4, 5, RED);
  limb(add(s.head, add(mul(up, -3.2), mul(fw, 4))), add(add(s.head, add(mul(up, -11), mul(fw, 6.4))), mul(p.lag ?? [0, 0, 0], 0.35)), 5.4, 2.8, HAIR);
  { const kn = add(s.head, add(mul(fw, -7.4), mul(up, 1.6))), lag = p.lag ?? [0, 0, 0], w = norm(add(add(mul(fw, -0.6), [0, 0, -0.7]), mul(lag, 0.25))); limb(kn, add(kn, mul(w, 12)), 2.3, 1.8, RED); limb(add(kn, mul(s.face[1], 2)), add(kn, add(mul(w, 9), mul(s.face[1], 4))), 2, 1.6, RED); }
  for (const L of [true, false]) {
    const sh = L ? s.shoulderL : s.shoulderR, el = L ? s.elbowL : s.elbowR, ha = L ? s.handL : s.handR;
    limb(sh, el, aS + 0.8, aE, SKIN, 0.8, 0.3); limb(el, ha, aE, aW, SKIN, 2.2, 0.35); part++; ball(ha, 5.2, SKIN);
  }
  for (let i = 1; i < CF_IRON.length; i++) limb(gunAt(p.gun, CF_IRON[i - 1][0]), gunAt(p.gun, CF_IRON[i][0]), Math.max(1.5, CF_IRON[i - 1][1]), CF_IRON[i][1], i < 4 ? ROPE : IRON);
  cfBackKegs(p).slice(0, kegs).forEach((k) => { part++; for (let i = -8; i <= 8; i++) ball(add(k.p, mul(k.u, (i / 8) * (CF_KEG.half - 4))), kegR((i / 8) * CF_KEG.half), OAK); });
  if (p.keg) limb(add(p.keg.p, mul(p.keg.u, -10)), add(p.keg.p, mul(p.keg.u, 10)), 10, 10, OAK, 1.8, 0.5);
  void cross; void dot; void B;
  return { px, id };
}
/** Many bare figures on one page, cut to what is there. */
export function page(cells: Bare[][], k: number, floor: C3): { w: number; h: number; buf: Uint8Array } {
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (const c of cells.flat()) for (let i = 0; i < W * H; i++) if (c.px[i * 4 + 3]) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 -= 3; y0 -= 3; x1 += 4; y1 += 4;
  const w = x1 - x0, h = y1 - y0, cols = Math.max(...cells.map((c) => c.length)), PW = w * k * cols, PH = h * k * cells.length, buf = new Uint8Array(PW * PH * 4);
  for (let i = 0; i < PW * PH; i++) { buf[i * 4] = floor[0]; buf[i * 4 + 1] = floor[1]; buf[i * 4 + 2] = floor[2]; buf[i * 4 + 3] = 255; }
  cells.forEach((row, r) => row.forEach((c, q) => { for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const i = ((y0 + ((y / k) | 0)) * W + x0 + ((x / k) | 0)) * 4; if (!c.px[i + 3]) continue; const o = ((r * h * k + y) * PW + q * w * k + x) * 4; buf[o] = c.px[i]; buf[o + 1] = c.px[i + 1]; buf[o + 2] = c.px[i + 2]; } }));
  return { w: PW, h: PH, buf };
}
if (process.argv[1]?.endsWith('cannoneer_bare.ts')) {
  const [out, what, sides = 'frontL,front,toward,away', times = '2', how = 'bare', file = '../../src/art/first/cannoneer_moves.ts'] = process.argv.slice(2);
  const M = await import(file), moves = (M.CF_BLOWS ?? M.CF_MOVES) as Record<string, CfMove>, rest = ((await import('../../src/art/first/cannoneer_stands')).CF_REST) as Pose, list = (sides === 'all' ? Object.keys(CF_SPIN) : sides.split(',')) as CfSide[];
  // (`--strip`: a row a side, a column a picture: <move>:<from>-<to>/<step>)
  if (/-/.test(what)) {
    const cells = list.map((sd) => what.split(',').flatMap((w) => { const [n, r] = w.split(':'), [a, b, c] = r.split(/[-/]/).map(Number), o: Bare[] = []; for (let f = a; f <= b; f += c || 1) o.push(bare(moves[n], rest, f, sd, how === 'black')); return o; }));
    const p = page(cells, Number(times), [150, 144, 140]);
    fs.writeFileSync(out, encodePng(p.w, p.h, Buffer.from(p.buf))); console.log(p.w, p.h); process.exit(0);
  }
  const cells = what.split(',').map((w) => { const [n, f] = w.split(':'); return list.map((sd) => bare(moves[n], rest, Number(f), sd, how === 'black')); });
  const p = page(cells, Number(times), [150, 144, 140]);
  fs.writeFileSync(out, encodePng(p.w, p.h, Buffer.from(p.buf)));
  console.log(p.w, p.h);
}
