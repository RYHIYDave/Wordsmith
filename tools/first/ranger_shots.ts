// HIS SHOTS LOOKED AT PICTURE BY PICTURE, bare or black, cloak and feather hung on him and stepped through the move:
//   npx tsx tools/first/ranger_shots.ts <out.png> <tap1,tap2,tap3> <sides> <times> <pictures: 0,1,2 or 0-12> [black] [columns]
import { bareRanger } from '../../src/art/first/ranger_bare';
import { RF_BODY, bowOf, rfCam } from '../../src/art/first/ranger_bones';
import type { Posed, RfSide, Skeleton, V3 } from '../../src/art/first/ranger_bones';
import { Hung } from '../../src/art/first/ranger_cloth';
import type { Now } from '../../src/art/first/ranger_cloth';
import { FR, SHOTS, posedAt } from '../../src/art/first/ranger_moves';
import { add, at3, len, lerp3, mul, norm, paint, sub } from '../../src/art/first/ranger_paint';
import { solve } from '../../src/art/skeleton';
import type { Motion } from '../../src/art/skeleton';
import { FLOORS, black, boxOf, sheet } from './ranger_sheet';
import type { Cell } from './ranger_sheet';
const B = RF_BODY, COLS = 7, OF = { cols: COLS, rows: 9, long: 40, flare: 1.0, air: 0.85 };
const now = (s: Skeleton, t: number): Now => {
  const [cf, cl, cu] = s.upper, top = Array.from({ length: COLS }, (_, i) => { const k = i / (COLS - 1); return at3(lerp3(add(s.shoulderR, mul(cu, 1.6)), add(s.shoulderL, mul(cu, 1.6)), k), cf, -4.2 * Math.sin(Math.PI * (0.15 + 0.7 * k)), cl, 0); });
  const mid = (a: V3, b: V3): V3 => lerp3(a, b, 0.5);
  return { top, out: top.map(() => mul(cf, -1)), wind: [-22 - 8 * Math.sin(t * 9), 5 * Math.sin(t * 5), 3], rods: [
    { a: s.hipL, b: s.kneeL, ra: 4.6, rb: 3.6 }, { a: s.hipR, b: s.kneeR, ra: 4.6, rb: 3.6 }, { a: s.kneeL, b: s.ankleL, ra: 3.6, rb: 2.8 }, { a: s.kneeR, b: s.ankleR, ra: 3.6, rb: 2.8 }, { a: mid(s.hipL, s.hipR), b: s.neck, ra: 6.2, rb: 5.6 },
    { a: s.shoulderR, b: s.elbowR, ra: 3, rb: 2.6 }, { a: s.elbowR, b: s.handR, ra: 2.6, rb: 2.2 }] };
};
export interface Worn { s: Skeleton; q: Posed; cloak: V3[][]; feather: V3[] }
/** A move stepped through once: what he wears at each picture. (`lead`: seconds of his stand before it, so that the cloth hangs.) */
export function worn(m: Motion, lead = 1): Worn[] {
  const dt = 1 / 240, n = Math.round(m.keys[m.keys.length - 1].at / FR), out: Worn[] = [], at = (t: number): Skeleton => solve(B, posedAt(m, Math.max(0, t) / FR));
  let s = at(0);
  const c = new Hung(OF, now(s, 0)), root = (k: Skeleton): V3 => at3(k.head, k.face[2], B.headR[2] + 1.5, k.face[0], -1.5, k.face[1], 3.6), N = 9, seg = 4, f: V3[] = Array.from({ length: N }, (_, i) => add(root(s), [-i * 3, 0, i * 2])), fw = f.map((v) => [...v] as unknown as V3);
  for (let i = Math.round(-lead / dt); i <= Math.round((n * FR) / dt); i++) {
    const t = i * dt; s = at(t);
    c.step(now(s, t), dt);
    // (the feather: a springing quill, its root on the hat, bent back by the air)
    f[0] = root(s); const lay = norm(add(mul(s.face[2], 1.0), mul(s.face[0], -0.75)));
    for (let j = 1; j < N; j++) {
      const v = mul(sub(f[j], fw[j]), 1 / dt), want = add(f[j - 1], mul(norm(add(lay, mul(s.face[0], -0.28 * j + (j > 5 ? 0.12 * j : 0))).map((q, z) => (z === 2 ? q - 0.12 * j * (j > 3 ? 1 : 0) : q)) as unknown as V3), seg));
      const a = add(mul(sub(want, f[j]), 520 / (1 + 0.25 * j)), mul(sub([-20, 0, 0], v), 7)); fw[j] = f[j]; f[j] = add(add(f[j], mul(v, dt)), mul(a, dt * dt));
      f[j] = add(f[j - 1], mul(norm(sub(f[j], f[j - 1])), seg));
    }
    if (i >= 0 && Math.abs(t / FR - Math.round(t / FR)) < dt / FR / 2 + 1e-6 && out.length <= Math.round(t / FR)) out.push({ s, q: posedAt(m, Math.round(t / FR)), cloak: c.rows(), feather: f.map((v) => [...v] as unknown as V3) });
  }
  return out;
}
if (process.argv[1]?.endsWith('ranger_shots.ts')) {
  const [out = 'shots.png', names = 'tap1', sides = 'side,frontL', times = '1', which = '0-12', flat = '', cols = '99'] = process.argv.slice(2);
  const pics = which.includes('-') ? Array.from({ length: Number(which.split('-')[1]) - Number(which.split('-')[0]) + 1 }, (_, i) => i + Number(which.split('-')[0])) : which.split(',').map(Number), rows: Cell[][] = [], per = Number(cols);
  for (const n of names.split(',')) {
    const w = worn(SHOTS[n]);
    for (const p of pics) { const { s, q } = w[p], b = bowOf(s, q); if (q.draw > 0 && process.env.SAY) console.log(n, p, 'draw', q.draw.toFixed(2), 'hand off string', len(sub(s.handR, b.nock)).toFixed(2)); }
    for (const sd of sides.split(',') as RfSide[]) {
      const cells: Cell[] = pics.map((p) => { const { s, q, cloak, feather } = w[p], a = paint(bareRanger(s, q, { cloak, feather, arrow: q.draw > 0 }), rfCam(sd), { rim: null }).px; return { px: flat === 'black' ? black(a) : a, floor: FLOORS[flat === 'black' ? 'pale' : 'grey'] }; });
      for (let i = 0; i < cells.length; i += per) rows.push(cells.slice(i, i + per));
    }
  }
  void boxOf; sheet(out, rows, Number(times));
}
