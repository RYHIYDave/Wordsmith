// THE CANNONEER'S UNIQUE GUNS, each a shape of its own in his arms (2 January 2027, the owner: “Remember we want all the unique weapons to have skins in the game so you can see them on your hero”).
// Each has ONE telling thing, large enough for a phone; the rest of it is plain. The bar his right hand holds and the place his left hand bears it at (20 to 32 along it) are as thick as on his own gun, and its
// mouth stands where his stands (cannoneer_bones.ts CF_GUN), so his hands, his blows and his shots are as they are.
// (drawn after the pieces' pictures for the bag: docs/audit/2027-01-02/uniques_built/sheet_gladiator_cannoneer.png on feat/uniques-last-three, and the three changes ordered there)
//   BEAR HUG    an iron bear's head forged onto the mouth: ears laid back, a heavy brow, long fangs
//   LEAKY KEG   his barrels leak: an oak keg with an iron mouth, a stave split open, the powder running out
//   BIG MOUTH   a whole barrel goes in: an iron mouth as wide as a barrel, teeth all round its lip
//   SWIVEL GUN  the recoil turns it all the way round: a gun on an iron fork, a grooved ring under it
//   GHOST SHIP  a ghost ship fires for him: drowned teal planks, his light in the gun ports, a mast with a torn sail
//   NINEPINS    his balls roll through them all: one great plain black iron ball in a cradle on its back
import { ramp7, ring } from '../anew_solid';
import type { Solid7 } from '../anew_solid';
import { add, cross, lerp3, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';
import { CF_GUN, gunAt } from './cannoneer_bones';
import type { Gun } from './cannoneer_bones';

export type CfSkin = 'bearhug' | 'leakykeg' | 'bigmouth' | 'swivelgun' | 'ghostship' | 'ninepins';
export const CF_SKINS: readonly CfSkin[] = ['bearhug', 'leakykeg', 'bigmouth', 'swivelgun', 'ghostship', 'ninepins'];
/** `hangs`: how what is loose on it hangs: down, and after the gun. */
export interface CfWorn { id: CfSkin; hangs?: { down: V3; wave: number } }

const LINE = '#120f2c', r7 = (...c: string[]): ReturnType<typeof ramp7> => ramp7(LINE, c[0], c[1], c[2], c[3], c[4], c[5]);
const GUNMETAL = r7('#1a1a34', '#292c4a', '#3e4462', '#5e6682', '#8c96aa', '#dce4ea');
const GREY = r7('#1a1a36', '#30355a', '#525c7a', '#7e8aa2', '#b4c0cc', '#f2f6f6');
const PELT = r7('#1e1028', '#301a2a', '#48282c', '#663c30', '#8a5a3c', '#b88858');
const ARMS = r7('#281230', '#44222e', '#6c3c30', '#945a38', '#bc844c', '#e4b47a');
const CLAW = r7('#544258', '#86706c', '#bca084', '#e2cca0', '#f6ecce', '#fffdf0');
const STAVE = r7('#3c1c38', '#683638', '#9a5a34', '#c8843e', '#ecb45c', '#ffe4a4');
const HOOPS = r7('#1c2244', '#2c3658', '#465274', '#687890', '#9cabb8', '#e6eeee');
const COPPER = r7('#3c1234', '#702236', '#ac3e30', '#de6c3c', '#fca460', '#ffe4b6');
const BLUE = r7('#16204c', '#24386e', '#385694', '#5880b8', '#90b6da', '#e4f4fc');
const BRASS = r7('#3c2034', '#704632', '#ac7830', '#e0ac3c', '#fada74', '#fff9d0');
const PLANK = r7('#0a2a3a', '#124658', '#1c6872', '#389296', '#74c2ba', '#d0f4e8');
const SAIL = r7('#1a4c5c', '#2c7480', '#4c9ea4', '#7cc8c6', '#b0e6de', '#e6fff6');
const WHITE = r7('#4c3c62', '#807082', '#b4a09a', '#e0ccae', '#f8ecd2', '#fffef4');
const RED = r7('#540a36', '#88122e', '#bc242c', '#e4402e', '#fc7248', '#ffc28e');
const BALL = r7('#0c0b1c', '#15152c', '#232442', '#3a3e60', '#6a7290', '#d8e2ec');

const D = Math.PI / 180;
const at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], k = 0, z: V3 = [0, 0, 0], e = 0): V3 => [c[0] + x[0] * a + y[0] * k + z[0] * e, c[1] + x[1] * a + y[1] * k + z[1] * e, c[2] + x[2] * a + y[2] * k + z[2] * e];

export function layCfSkin(b: Solid7, m: Record<string, number>, g: Gun, worn: CfWorn, nm: string): void {
  let teeth = -1;
  const l = cross(g.up, g.u), N = 14, h = worn.hangs ?? { down: [0, 0, -1] as V3, wave: 0 };
  const own = (k: string, ramp: ReturnType<typeof ramp7>, more: Record<string, unknown> = {}): number => b.stuff({ ...b.stuffs[m[k]], paint: undefined, ramp, ...more } as never);
  /** A place on it: how far along, at how many degrees round it (0 up, 90 to its left), how far out. */
  const on = (x: number, deg: number, r: number): V3 => at3(gunAt(g, x), g.up, Math.cos(deg * D) * r, l, Math.sin(deg * D) * r);
  const out = (deg: number): V3 => at3([0, 0, 0], g.up, Math.cos(deg * D), l, Math.sin(deg * D));
  const R = (x: number, r: number, n = N): V3[] => ring(gunAt(g, x), mul(g.up, r), mul(l, r), n, undefined, 180 / n - (n === 14 ? 0.86 : 0));
  const body = (mat: number, rows: readonly (readonly [number, number])[], o: { cap?: [boolean, boolean]; name?: string; n?: number; dk?: (i: number, j: number) => number } = {}): void => b.loft(o.name ?? nm, mat, rows.map(([x, r]) => R(x, r, o.n)), { ...(o.cap ? { cap: o.cap } : {}), ...(o.dk ? { dk: o.dk } : {}) });
  /** A horn, a claw, a thorn: points and how thick it is at each. */
  const limb = (name: string, mat: number, pts: readonly V3[], r: readonly number[], n = 6, ref: V3 = g.u): void => { b.loft(name, mat, pts.map((p, i) => { const w = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), x = norm(sub(ref, mul(w, ref[0] * w[0] + ref[1] * w[1] + ref[2] * w[2])), g.up), y = cross(w, x); return ring(p, mul(x, r[i]), mul(y, r[i]), n); }), { cap: [true, true] }); };
  const held = (rope: number, knob: number): void => { b.loft(nm, rope, [R(-6.2, 2.5), R(3.6, 2.6)], { dk: (_i, j) => (j % 2 ? 0.06 : -0.04) }); b.loft(nm, knob, [R(-9.2, 1.6), R(-8.8, 3.0), R(-7.4, 3.6), R(-6.4, 3.0), R(-6.0, 2.0)], { cap: [true, true] }); };
  const bore = (r = CF_GUN.bore, deep = 38): void => { b.loft(nm, m.bore, [R(46.1, r + 0.05), R(deep, Math.min(r, CF_GUN.bore) - 0.6)], { cap: [false, true] }); };
  /** A strip of torn cloth from `p`, along `way` a little and then down. */
  const rag = (name: string, mat: number, p: V3, a0: V3, long: number, wide: number, ph: number): void => {
    const n = 5, pts: V3[] = [p]; let q = p;
    for (let i = 1; i <= n; i++) { const k = i / n, w = Math.sin(h.wave * Math.PI * 2 + ph - k * 3) * 0.35 * k; q = at3(q, norm([h.down[0] + a0[1] * w, h.down[1] - a0[0] * w, h.down[2]]), long / n, a0, 0.25 * w); pts.push(q[2] < 0.6 ? [q[0], q[1], 0.6] : q); }
    for (let i = 0; i < n; i++) { const wd = (k: number): number => wide * (k === n ? 0.12 : 1 - 0.1 * k + (k % 2 ? 0.14 : -0.1)), s0 = pts[i], s1 = pts[i + 1]; b.quad(name, mat, at3(s0, a0, wd(i), a0, 0), at3(s1, a0, wd(i + 1), a0, 0), at3(s1, a0, -wd(i + 1) * (i === n - 1 ? 5 : 1), a0, 0), at3(s0, a0, -wd(i), a0, 0), i % 2 ? 0.05 : -0.04); }
  };
  const grey = own('iron', GREY), gold = own('brass', BRASS), oakbar = own('oak', STAVE);
  const bands = (q: readonly (readonly [number, number])[]): void => { for (const [x, r] of q) body(gold, [[x - 1.5, r - 1.2], [x - 1.4, r], [x + 1.4, r], [x + 1.5, r - 1.2]], { name: `${nm}band` }); };
  /** A plain gun of grey iron under gold bands, an oak tiller: what is told apart is told by what stands on it. */
  const plain = (mouth = true): void => { held(oakbar, gold); body(grey, [[3.4, 2.4], [3.8, 4.8], [5.4, 7.0], [10, 7.8], [21, 7.2], [31, 6.6], [36.8, 6.2]], { cap: [true, false] }); bands([[9.6, 8.9], [22.2, 8.3]]); if (mouth) { body(grey, [[36.6, 6.2], [40, 7.4], [43.4, 9.9], [45.6, 10.2], [46.2, 9.2], [46.2, CF_GUN.bore]]); bore(); } };
  if (worn.id === 'bearhug') {
    plain(false);
    // (the mouth is an iron bear's: a broad skull, ears laid back, a brow like a shelf over two lit slits, the jaws open round the bore, four long fangs)
    const iron = own('iron', r7('#16142c', '#28263e', '#423e54', '#686270', '#9a9292', '#e4dcd0'), { gain: 1.6 }), claw = own('bronze', CLAW, { gain: 1.2, lift: 0.14, whole: 2 }), hd = `${nm}head`, Q = (x: number, u0: number, y: number): V3 => at3(gunAt(g, x), g.up, u0, l, y);
    b.ball(hd, iron, Q(35.4, 2.4, 0), mul(g.u, 7.4), mul(g.up, 8.4), mul(l, 9.4), 7, 12);
    limb(hd, iron, [Q(36, 7.4, 0), Q(41.5, 8.2, 0), Q(46.4, 7.6, 0), Q(48.6, 6.6, 0)], [5.0, 4.6, 3.8, 2.4], 9, l); b.ball(`${nm}nose`, m.bore, Q(48.6, 8.2, 0), mul(g.u, 1.6), mul(g.up, 1.6), mul(l, 2.5), 4, 7);
    limb(hd, iron, [Q(34, -6.4, 0), Q(41, -9.0, 0), Q(46.2, -9.4, 0)], [5.0, 4.0, 2.6], 8, l);
    body(iron, [[40, 7.0], [43.6, 7.8], [45.2, 7.2], [45.2, CF_GUN.bore]], { name: hd }); b.loft(nm, m.bore, [R(45.1, CF_GUN.bore + 0.05), R(38, CF_GUN.bore - 0.6)], { cap: [false, true] });
    for (const s of [1, -1]) {
      limb(`${nm}brow`, iron, [Q(42.6, 9.6, 1.4 * s), Q(40.6, 11.2, 4.6 * s), Q(36.8, 10.4, 8.2 * s)], [1.7, 2.4, 1.4], 6); b.ball(`${nm}light`, m.spark, Q(41.4, 7.4, 4.9 * s), mul(g.u, 1.5), mul(g.up, 0.9), mul(l, 1.1), 4, 6);
      limb(`${nm}ear${s}`, iron, [Q(33.4, 8.6, 6.2 * s), Q(29.4, 11.4, 7.8 * s), Q(24.6, 12.4, 8.2 * s)], [3.0, 2.5, 0.2], 6);
      limb(`${nm}fang`, claw, [Q(46.2, 5.6, 3.6 * s), Q(47.4, 1.2, 4.2 * s), Q(46.8, -3.2, 4.2 * s)], [1.7, 1.2, 0.1], 6); limb(`${nm}fang`, claw, [Q(45.6, -7.8, 2.9 * s), Q(46.8, -4.4, 3.0 * s), Q(46.4, -1.4, 2.8 * s)], [1.4, 1.0, 0.1], 6);
    }
  } else if (worn.id === 'leakykeg') {
    const oak = own('oak', STAVE), hoop = own('hoop', HOOPS), TONE = [0, 0.12, -0.05, 0.07, 0.02, -0.09, 0.1, -0.03];
    held(oakbar, hoop);
    const r = (x: number): number => { const p = [[3.6, 7.4], [9, 10.6], [14, 12.0], [19, 10.8], [24, 8.2], [30, 7.3], [36, 7.3], [42, 8.4], [46, 8.8]]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const k = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k; } return 8.8; };
    body(oak, [3.6, 9, 14, 19, 24, 29].map((x) => [x, r(x)] as const), { cap: [true, true], n: 16, dk: (_i, j) => TONE[(j * 3) % 8] });
    body(grey, [[28.6, 7.0], [33, 6.4], [38, 6.9], [42.6, 9.8], [45.4, 10.8], [46.2, 9.8], [46.2, CF_GUN.bore]]); bore(); bands([[32.4, 7.7]]);
    for (const [x, w] of [[6.6, 1.5], [21.6, 1.5], [27.6, 1.3]]) body(hoop, [[x - w, r(x - w) - 0.3], [x - w + 0.1, r(x - w) + 1.1], [x + w - 0.1, r(x + w) + 1.1], [x + w, r(x + w) - 0.3]], { name: `${nm}hoop` });
    // (one stave of each side is split: black inside, its splinters stand out, and the powder runs down from it)
    const grain = own('rope', r7('#20203c', '#343656', '#50547a', '#747a9a', '#a0a8bc', '#dce2e6'), { gain: 0.9, lift: 0.1, whole: 1 });
    for (const s of [1, -1]) {
      const gash = ([[9.2, 0.2], [11.4, 2.6], [14.4, 3.0], [17.2, 2.2], [19.6, 0.2]] as const);
      b.loft(`${nm}gash${s}`, m.bore, gash.map(([x, w]) => [on(x, 98 * s - w * 6, r(x) + 0.55), on(x, 98 * s + w * 6, r(x) + 0.55)]), { open: true });
      for (const [x, a, d] of [[12.2, 78, 2.4], [15.8, 80, 2.0], [13.6, 120, 2.2]] as const) b.tri(`${nm}split${s}`, oak, on(x - 1.5, a * s, r(x) + 0.2), on(x + 1.5, a * s, r(x) + 0.2), on(x + d * 0.4, (a + (a > 90 ? -10 : 10)) * s, r(x) + d + 0.8), 0.16);
      if (s * (l[2] > 0 ? -1 : 1) > 0 || Math.abs(l[2]) < 0.3) { const p = on(14.6, 116 * s, r(14.6) + 0.7); for (let i = 0; i < 17; i++) { const v = i / 16, k = (q: number): number => { const z = Math.sin((i + 1) * q + Math.floor(h.wave * 12) * 2.1) * 43758.5; return (z - Math.floor(z) - 0.5) * 2; }, q = at3(at3(p, h.down, 1 + 26 * v ** 1.25), g.u, k(12.9) * (0.5 + 2.2 * v), l, k(78.2) * (0.3 + 1.4 * v)), z = i < 5 ? 1.5 : i % 3 ? 0.85 : 1.15; if (q[2] > 0.8) b.ball(`${nm}grain`, grain, q, [z, 0, 0], [0, z, 0], [0, 0, z * 1.15], 3, 5); } }
    }
  } else if (worn.id === 'bigmouth') {
    const cop = grey, iron = gold;
    held(oakbar, gold);
    body(cop, [[3.4, 2.4], [3.8, 4.8], [5.4, 7.0], [9, 7.8], [16, 7.4], [22, 7.0], [28, 6.6], [33, 7.2], [37, 9.4], [40.4, 12.4], [43, 15.0], [44.6, 16.2]], { cap: [true, false], n: 16 });
    for (const [x, r] of [[9.2, 9.0], [20.4, 8.4]]) body(iron, [[x - 1.8, r - 1.4], [x - 1.7, r], [x + 1.7, r], [x + 1.8, r - 1.4]], { name: `${nm}hoop` });
    // (the lip: as thick as his wrist)
    body(cop, [[44.2, 15.6], [44.0, 17.2], [45.6, 18.1], [47.2, 17.4], [47.6, 15.8], [46.6, 14.6]], { name: `${nm}lip`, n: 16, dk: () => 0.06 });
    b.loft(nm, m.bore, [R(46.6, 14.7, 16), R(42.6, 11.6, 16), R(39, 7, 16), R(37.4, CF_GUN.bore - 0.5, 16)], { cap: [false, true] });
    // (short pale teeth all round its lip, a broad dark ring between them and the bore)
    for (let i = 0; i < 12; i++) { const a = i * 30 + 15, w = 9, T = (d: number, r0: number, x: number): V3 => on(x, a + d, r0), tip = T(0, 11.6, 45.6), A = [T(-w, 15.4, 47.3), T(w, 15.4, 47.3), T(w, 14.8, 44.8), T(-w, 14.8, 44.8)]; for (let j = 0; j < 4; j++) b.tri(`${nm}tooth`, own0(), A[j], A[(j + 1) % 4], tip, j === 0 ? 0.08 : -0.04); }
  } else if (worn.id === 'swivelgun') {
    plain();
    const iron = own('iron', r7('#20243e', '#3a4260', '#606c86', '#8e9cae', '#c2ced4', '#fafcf8')), x = CF_GUN.trunnion, Q = (u0: number, y: number, dx = 0): V3 => at3(gunAt(g, x + dx), g.up, u0, l, y);
    for (const s of [1, -1]) { limb(`${nm}fork`, iron, [Q(3.5, 9.6 * s), Q(-4, 10.6 * s), Q(-9.6, 9.4 * s), Q(-13.6, 4.4 * s), Q(-14.6, 0)], [2.4, 2.9, 2.9, 3.1, 3.1], 8); b.ball(`${nm}band`, gold, on(x, 90 * s, 9.6), mul(g.u, 3.6), mul(g.up, 3.6), mul(l, 2.2), 5, 9); }
    limb(`${nm}fork`, iron, [Q(-14, 0), Q(-19, 0)], [3.0, 2.6], 8);
    // (the ring it turns in: round, with a dark groove about it)
    const disc = (name: string, mat: number, q: readonly (readonly [number, number])[]): void => b.loft(name, mat, q.map(([u0, r0]) => ring(Q(u0, 0), mul(g.u, r0), mul(l, r0), 14)), { cap: [true, true] });
    disc(`${nm}turn`, iron, [[-18.4, 4.6], [-18.8, 7.2], [-20.2, 7.4]]); disc(`${nm}groove`, m.bore, [[-20.1, 6.0], [-21.3, 6.0]]); disc(`${nm}turn`, iron, [[-21.2, 7.4], [-22.8, 7.2], [-23.2, 5.0]]);
  } else if (worn.id === 'ghostship') {
    const plank = own('bronze', PLANK), dark = own('iron', r7('#1c2440', '#2c3c54', '#42585e', '#62807a', '#90ac9c', '#d4ead4')), sail = own('shirt', SAIL, { gain: 1.2, lift: 0.02, steps: undefined, whole: 4 }), HN = 14;
    held(m.rope, dark);
    // (a hull: round above, drawn down to a keel; its planks each a tone off)
    const H = (x: number, r: number, keel: number, top = 0): V3[] => Array.from({ length: HN }, (_, j) => { const a = (j / HN) * 360, c = Math.cos(a * D), s = Math.sin(a * D); return at3(gunAt(g, x), g.up, c > 0 ? c * (r + top) : c * r - keel * Math.max(0, -c) ** 3, l, s * r); }), TONE = [0.06, -0.05, 0.04, -0.07, 0.02, -0.04, 0.05];
    b.loft(nm, plank, [H(3.6, 6.2, 1), H(4.0, 8.6, 3), H(12, 9.2, 4), H(20, 8.0, 2), H(26, 7.2, 0), H(33, 7.0, 0), H(39, 7.6, 2.2), H(44, 9.0, 3.4), H(46.2, 8.8, 2.4)], { cap: [true, false], dk: (_i, j) => TONE[j % 7] });
    b.loft(nm, dark, [R(46.2, 9.0), R(47, 8.6), R(46.4, CF_GUN.bore)]); bore();
    // (her stern castle stands up over the breech, a lit window on either side)
    const box = (x0: number, x1: number, w0: number, w1: number, u0: number, u1: number): void => { const Q = (x: number, w: number, u: number): V3 => at3(gunAt(g, x), l, w, g.up, u); b.loft(`${nm}stern`, plank, [[Q(x0, w0, u0), Q(x1, w0, u0), Q(x1, -w0, u0), Q(x0, -w0, u0)], [Q(x0 - 1.6, w1, u1), Q(x1, w1, u1), Q(x1, -w1, u1), Q(x0 - 1.6, -w1, u1)]], { cap: [true, true], dk: (_i, j) => [0.02, 0.05, 0.02, -0.05][j % 4] }); };
    box(3.8, 11, 6.6, 7.4, 5.6, 13.2);
    b.loft(`${nm}rail`, dark, [[1, 0], [1.2, 0], [1.2, 1.6], [1, 1.6]].map(() => []).length ? [0, 1].map((k) => { const Q = (x: number, w: number): V3 => at3(gunAt(g, x), l, w, g.up, 13.0 + k * 1.8); return [Q(1.4, 8.2), Q(11.8, 8.2), Q(11.8, -8.2), Q(1.4, -8.2)]; }) : [], { cap: [true, true] });
    const port = (name: string, c: V3, x: V3, y: V3, z: V3, w: number, t: number): void => { b.block(`${nm}port`, dark, at3(c, z, 0.2, x, 0), mul(x, w + 1.1), mul(y, t + 1.0), mul(z, 0.7)); b.block(name, m.spark, at3(c, z, 0.8, x, 0), mul(x, w), mul(y, t), mul(z, 0.5)); };
    for (const s of [1, -1]) {
      port(`${nm}light`, at3(gunAt(g, 7), l, 7.2 * s, g.up, 9.6), g.u, g.up, mul(l, s), 1.7, 1.5);
      // (her gun ports: a row along her side, each lid up)
      for (const [x, r] of [[15, 8.9], [22.4, 7.9], [37.6, 7.5]]) { const d = 84 * s, z = out(d), y = out(d - 90 * s); port(`${nm}light`, on(x, d, r), g.u, y, z, 1.9, 1.7); b.quad(`${nm}lid`, dark, at3(on(x, d, r + 0.6), g.u, 2.9, y, 2.9), at3(on(x, d, r + 0.6), g.u, -2.9, y, 2.9), at3(on(x, d, r + 3.6), g.u, -2.7, y, 4.6), at3(on(x, d, r + 3.6), g.u, 2.7, y, 4.6), 0.1); }
      b.glows.push({ a: on(12, 84 * s, 11), b: on(38, 84 * s, 11), r: 6, k: 0.55 });
    }
    // (a mast, a yard, and what is left of her sail, filled from behind)
    const Q = (x: number, u0: number, y = 0): V3 => at3(gunAt(g, x), g.up, u0, l, y);
    limb(`${nm}mast`, dark, [Q(21, 6), Q(21, 27)], [1.5, 1.0], 6); limb(`${nm}mast`, dark, [Q(11, 24.6), Q(31, 24.6)], [1.1, 1.1], 6, g.up);
    { const cols = 6, low = [13.2, 10.8, 14.6, 11.4, 9.8, 13.0, 11.0], belly = (k: number, v: number): number => 2.6 * Math.sin(Math.PI * v) + 0.6 * Math.sin(k * 1.9 + h.wave * Math.PI * 2) * v; for (let k = 0; k < cols; k++) for (let v = 0; v < 3; v++) { if (k === 4 && v === 1) continue; const S = (kk: number, vv: number): V3 => Q(12 + (18 * kk) / cols, 24 + (low[kk] - 24) * (vv / 3), belly(kk, vv / 3)); b.quad(`${nm}sail`, sail, S(k, v), S(k, v + 1), S(k + 1, v + 1), S(k + 1, v), [0.05, 0, -0.06][v] + (k % 2 ? 0.03 : -0.03)); } }
    for (const [i, x, long, w] of [[2, 39.5, 12, 2.4]] as const) rag(`${nm}sail${i}`, sail, Q(x, -9.4), norm([g.u[0], g.u[1], 0]), long, w, i * 1.7);
  } else {
    plain();
    // (the ball, nearly as large as his head, in a cradle on its back)
    const ball = own('iron', BALL, { gain: 1.25, lift: -0.2, whole: 3 }), Q = (x: number, u0: number, y = 0): V3 => at3(gunAt(g, x), g.up, u0, l, y);
    b.ball(`${nm}ball`, ball, Q(17, 16.6), mul(g.u, 8.6), mul(g.up, 8.6), mul(l, 8.6), 9, 16);
    for (const x of [10.6, 23.4]) limb(`${nm}cradle`, gold, [Q(x, 5.4, 7.4), Q(x, 11.8, 6.0), Q(x, 11.4, 0), Q(x, 11.8, -6.0), Q(x, 5.4, -7.4)], [1.3, 1.3, 1.3, 1.3, 1.3], 6);
  }
  function own0(): number { return teeth >= 0 ? teeth : (teeth = own('bronze', CLAW, { gain: 1.2, lift: 0.12, whole: 1 })); }
}

void add;
