// THE CANNONEER'S UNIQUE GUNS, each a shape of its own in his arms (2 January 2027, the owner: “Remember we want all the unique weapons to have skins in the game so you can see them on your hero”).
// Each has ONE telling thing, large enough for a phone; the rest of it is plain. The bar his right hand holds and the place his left hand bears it at (20 to 32 along it) are as thick as on his own gun, and its
// mouth stands where his stands (cannoneer_bones.ts CF_GUN), so his hands, his blows and his shots are as they are.
//   BEAR HUG    he carries the lit barrel in his arms: a black gun with a bear's pelt over it, its two paws shut round the mouth's neck
//   LEAKY KEG   his barrels leak: the gun is a long oak keg itself, a stave split open and the powder running out of it
//   BIG MOUTH   a whole barrel goes in: a copper bell as wide as a barrel, iron teeth in its two lips
//   SWIVEL GUN  the recoil turns it all the way round: a slim blue gun in a great brass fork with its pin, a heavy round mouth for whoever it hits
//   GHOST SHIP  a ghost ship fires for him: pale drowned planks, a row of gun ports with his light in them, torn sail hanging
//   NINEPINS    his balls roll through them all: turned and painted like a skittle, red rings on white, three black balls on a rail on its back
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
const PELT = r7('#1e1028', '#301a2a', '#48282c', '#663c30', '#8a5a3c', '#b88858');
const ARMS = r7('#281230', '#44222e', '#6c3c30', '#945a38', '#bc844c', '#e4b47a');
const CLAW = r7('#544258', '#86706c', '#bca084', '#e2cca0', '#f6ecce', '#fffdf0');
const STAVE = r7('#3c1c38', '#683638', '#9a5a34', '#c8843e', '#ecb45c', '#ffe4a4');
const HOOPS = r7('#1c2244', '#2c3658', '#465274', '#687890', '#9cabb8', '#e6eeee');
const COPPER = r7('#3c1234', '#702236', '#ac3e30', '#de6c3c', '#fca460', '#ffe4b6');
const BLUE = r7('#16204c', '#24386e', '#385694', '#5880b8', '#90b6da', '#e4f4fc');
const BRASS = r7('#3c2034', '#704632', '#ac7830', '#e0ac3c', '#fada74', '#fff9d0');
const PLANK = r7('#26304c', '#42566c', '#6a8480', '#9ab4a8', '#cadcc8', '#f6fee8');
const SAIL = r7('#3c4868', '#64788e', '#94a8b0', '#c0ceca', '#e2eadc', '#fcfff4');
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
  if (worn.id === 'bearhug') {
    const iron = own('iron', GUNMETAL), pelt = own('bronze', PELT, { gain: 1.5, lift: -0.06, whole: 7 }), arms = own('bronze', ARMS, { gain: 1.45, lift: -0.02, whole: 5 }), claw = own('bronze', CLAW, { gain: 1.2, lift: 0.14, whole: 2 });
    held(m.rope, iron);
    body(iron, [[3.4, 2.4], [3.8, 4.8], [5.4, 7.0], [10, 7.6], [21, 7.2], [31, 6.6], [36.8, 6.2], [40, 7.6], [42.4, 9.2]], { cap: [true, false] });
    body(iron, [[42.2, 8.6], [42.4, 9.9], [45.6, 9.9], [46.2, 9.2], [46.2, CF_GUN.bore]]);
    bore();
    // (the pelt lies over its back from the breech on: two coats of tufts, each ending in points)
    for (const [k, x0, x1, r] of [[0, 4.4, 15, 10.4], [1, 11.5, 23.5, 9.6]] as const) {
      const rows: V3[][] = [], n = 11, deg = (j: number): number => -124 + (248 * j) / (n - 1);
      for (const [q, e] of [[0, -1.6], [0.25, 0.4], [0.62, 0.9], [0.8, 0.3]] as const) rows.push(Array.from({ length: n }, (_, j) => on(x0 + (x1 - x0) * q, deg(j), r + e + (j % 2 ? 0.25 : -0.15))));
      b.loft(`${nm}pelt${k}`, pelt, rows, { open: true, dk: (_i, j) => (j % 2 ? 0.02 : -0.02) });
      for (let j = 0; j < n - 1; j++) { const a = rows[3][j], z = rows[3][j + 1], tip = on(x1 + [1.4, 3.6, 0.4, 2.8][(j + k) % 4], (deg(j) + deg(j + 1)) / 2, r - 0.9); b.tri(`${nm}pelt${k}`, pelt, a, tip, z, j % 2 ? 0.06 : 0); }
    }
    // (its two arms, along the gun's shoulders, and the paws shut on the neck of it: three claws each, hooked down round its side)
    for (const s of [1, -1]) {
      limb(`${nm}paw${s}`, arms, [on(12, 50 * s, 10.2), on(20, 54 * s, 11.4), on(28, 52 * s, 11.2), on(34, 50 * s, 10.6)], [3.0, 4.6, 4.2, 4.0], 8);
      b.ball(`${nm}paw${s}`, arms, on(36.6, 52 * s, 10.2), mul(g.u, 4.6), mul(out(52 * s), 3.9), mul(out((52 + 90) * s), 5.6), 5, 9);
      for (const i of [0, 1, 2]) { const x = 32.4 + i * 3.5, far = [0.92, 1, 0.9][i]; limb(`${nm}claw${s}${i % 2}`, claw, [on(x, 74 * s, 12.4), on(x + 0.3, 74 * s + 26 * s * far, 12.6), on(x + 0.9, 74 * s + 50 * s * far, 10.6), on(x + 1.2, 74 * s + 66 * s * far, 7.9)], [1.6, 1.45, 1.0, 0.1], 5); }
    }
  } else if (worn.id === 'leakykeg') {
    const oak = own('oak', STAVE), hoop = own('hoop', HOOPS), TONE = [0, 0.12, -0.05, 0.07, 0.02, -0.09, 0.1, -0.03];
    held(m.rope, hoop);
    const r = (x: number): number => { const p = [[3.6, 7.4], [9, 10.6], [14, 12.0], [19, 10.8], [24, 8.2], [30, 7.3], [36, 7.3], [42, 8.4], [46, 8.8]]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const k = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k; } return 8.8; };
    body(oak, [3.6, 9, 14, 19, 24, 30, 36, 42, 46].map((x) => [x, r(x)] as const), { cap: [true, false], n: 16, dk: (_i, j) => TONE[(j * 3) % 8] });
    body(oak, [[46, 8.8], [46, CF_GUN.bore]], { n: 16, dk: () => 0.1 }); bore();
    for (const [x, w] of [[6.6, 1.5], [21.6, 1.5], [35.2, 1.3], [43.6, 1.9]]) body(hoop, [[x - w, r(x - w) - 0.3], [x - w + 0.1, r(x - w) + 1.1], [x + w - 0.1, r(x + w) + 1.1], [x + w, r(x + w) - 0.3]], { name: `${nm}hoop` });
    // (one stave of each side is split: black inside, its splinters stand out, and the powder runs down from it)
    const grain = own('rope', r7('#20203c', '#343656', '#50547a', '#747a9a', '#a0a8bc', '#dce2e6'), { gain: 0.9, lift: 0.1, whole: 1 });
    for (const s of [1, -1]) {
      const gash = ([[9.2, 0.2], [11.4, 2.6], [14.4, 3.0], [17.2, 2.2], [19.6, 0.2]] as const);
      b.loft(`${nm}gash${s}`, m.bore, gash.map(([x, w]) => [on(x, 98 * s - w * 6, r(x) + 0.55), on(x, 98 * s + w * 6, r(x) + 0.55)]), { open: true });
      for (const [x, a, d] of [[12.2, 78, 2.4], [15.8, 80, 2.0], [13.6, 120, 2.2]] as const) b.tri(`${nm}split${s}`, oak, on(x - 1.5, a * s, r(x) + 0.2), on(x + 1.5, a * s, r(x) + 0.2), on(x + d * 0.4, (a + (a > 90 ? -10 : 10)) * s, r(x) + d + 0.8), 0.16);
      if (s * (l[2] > 0 ? -1 : 1) > 0 || Math.abs(l[2]) < 0.3) { const p = on(14.6, 116 * s, r(14.6) + 0.7); for (let i = 0; i < 17; i++) { const v = i / 16, k = (q: number): number => { const z = Math.sin((i + 1) * q + Math.floor(h.wave * 12) * 2.1) * 43758.5; return (z - Math.floor(z) - 0.5) * 2; }, q = at3(at3(p, h.down, 1 + 26 * v ** 1.25), g.u, k(12.9) * (0.5 + 2.2 * v), l, k(78.2) * (0.3 + 1.4 * v)), z = i < 5 ? 1.5 : i % 3 ? 0.85 : 1.15; if (q[2] > 0.8) b.ball(`${nm}grain`, grain, q, [z, 0, 0], [0, z, 0], [0, 0, z * 1.15], 3, 5); } }
    }
  } else if (worn.id === 'bigmouth') {
    const cop = own('bronze', COPPER), iron = own('iron', GUNMETAL);
    held(m.rope, iron);
    body(cop, [[3.4, 2.4], [3.8, 4.8], [5.4, 7.0], [9, 7.8], [16, 7.4], [22, 7.0], [28, 6.6], [33, 7.2], [37, 9.4], [40.4, 12.4], [43, 15.0], [44.6, 16.2]], { cap: [true, false], n: 16 });
    for (const [x, r] of [[9.2, 9.0], [20.4, 8.4]]) body(iron, [[x - 1.8, r - 1.4], [x - 1.7, r], [x + 1.7, r], [x + 1.8, r - 1.4]], { name: `${nm}hoop` });
    // (the lip: as thick as his wrist)
    body(cop, [[44.2, 15.6], [44.0, 17.2], [45.6, 18.1], [47.2, 17.4], [47.6, 15.8], [46.6, 14.6]], { name: `${nm}lip`, n: 16, dk: () => 0.06 });
    b.loft(nm, m.bore, [R(46.6, 14.7, 16), R(42.6, 11.6, 16), R(39, 7, 16), R(37.4, CF_GUN.bore - 0.5, 16)], { cap: [false, true] });
    // (iron teeth in its upper lip and its lower: a mouth, no wheel)
    for (const [i, a] of [-38, 0, 38, 142, 180, 218].entries()) { const w = i % 3 === 1 ? 15 : 13, T = (d: number, r0: number, x: number): V3 => on(x, a + d, r0), tip = T(0, i < 3 ? 7.6 : 9.0, 45.4), A = [T(-w, 15.2, 47.3), T(w, 15.2, 47.3), T(w, 14.6, 44.6), T(-w, 14.6, 44.6)]; for (let j = 0; j < 4; j++) b.tri(`${nm}tooth${i % 2}`, own0(), A[j], A[(j + 1) % 4], tip, j === 0 ? 0.08 : -0.04); }
  } else if (worn.id === 'swivelgun') {
    const blue = own('iron', BLUE), brass = own('brass', BRASS);
    held(m.rope, brass);
    body(blue, [[3.4, 2.4], [3.8, 4.4], [6, 6.8], [9.6, 7.0], [12, 5.9], [22, 6.0], [32, 5.9], [37.6, 5.8]], { cap: [true, false], n: 12 });
    body(brass, [[9.4, 6.4], [9.5, 7.9], [12.0, 7.9], [12.1, 6.0]], { name: `${nm}band` });
    // (the mouth: a heavy round ring of brass, for whoever it hits as it comes round)
    body(blue, [[37.4, 5.8], [38.4, 7.4], [39.4, 7.6]], { n: 12 });
    body(brass, [[38.6, 7.2], [39.2, 9.8], [41.4, 11.4], [43.8, 11.4], [45.8, 9.9], [46.4, 7.6], [46.2, CF_GUN.bore]], { name: `${nm}band`, n: 16 }); bore();
    // (the fork: an arm on each side from the trunnion down, met under the gun, and the long pin it turns on)
    const x = CF_GUN.trunnion + 1, arm = (s: number): V3[] => [at3(gunAt(g, x), l, 9.6 * s, g.up, 3.5), at3(gunAt(g, x), l, 10.6 * s, g.up, -4), at3(gunAt(g, x), l, 9.4 * s, g.up, -9.6), at3(gunAt(g, x), l, 4.4 * s, g.up, -14), at3(gunAt(g, x), g.up, -15, l, 0)];
    for (const s of [1, -1]) { limb(`${nm}fork`, brass, arm(s), [2.6, 3.1, 3.1, 3.2, 3.2], 8); b.ball(`${nm}fork`, brass, on(x, 90 * s, 9.2), mul(g.u, 4.4), mul(g.up, 4.4), mul(l, 2.4), 5, 9); }
    limb(`${nm}pin`, blue, [at3(gunAt(g, x), g.up, -14, l, 0), at3(gunAt(g, x), g.up, -18, l, 0), at3(gunAt(g, x), g.up, -26, l, 0)], [3.6, 2.6, 1.8], 8);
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
    // (what is left of a sail)
    for (const [i, x, long, w] of [[0, 11, 15, 2.8], [1, 17, 11, 2.5], [2, 39.5, 15, 2.6], [3, 43.6, 9, 2.0]] as const) rag(`${nm}sail${i}`, sail, at3(gunAt(g, x), g.up, -9.4, l, 0), norm([g.u[0], g.u[1], 0]), long, w, i * 1.7);
  } else {
    const white = own('bronze', WHITE, { gain: 1.4, lift: -0.02 }), red = own('bronze', RED), ball = own('iron', BALL, { gain: 1.25, lift: -0.2, whole: 2 }), brass = own('brass', BRASS);
    held(m.rope, red);
    body(white, [[3.4, 2.4], [3.8, 5.0], [6, 7.6], [11, 9.0], [15, 9.2], [20, 8.2], [26, 6.8], [32, 6.0], [36, 6.2], [39.6, 7.8], [43, 9.2], [45.4, 9.0], [46.2, 8.2], [46.2, CF_GUN.bore]], { cap: [true, false], n: 16 }); bore();
    for (const [x0, x1, r0, r1] of [[5.0, 8.4, 7.0, 8.7], [31.6, 34.8, 6.3, 6.6], [41.4, 44.4, 9.1, 9.8]]) body(red, [[x0 - 0.1, r0 - 1], [x0, r0 + 0.3], [x1, r1 + 0.3], [x1 + 0.1, r1 - 1]], { name: `${nm}ring`, n: 16 });
    // (the rail on its back, three balls on it, each as large as what he shoots)
    for (const s of [1, -1]) limb(`${nm}rail`, brass, [at3(gunAt(g, 4.6), g.up, 9.0, l, 3.6 * s), at3(gunAt(g, 10), g.up, 10.6, l, 3.8 * s), at3(gunAt(g, 29), g.up, 10.2, l, 3.8 * s), at3(gunAt(g, 33), g.up, 6.6, l, 3.0 * s)], [1.1, 1.1, 1.1, 1.1], 6, g.up);
    for (const [i, x] of [10, 19, 28].entries()) { b.ball(`${nm}ball${i}`, ball, at3(gunAt(g, x), g.up, 13.2, l, 0), mul(g.u, 4.9), mul(g.up, 4.9), mul(l, 4.9), 8, 14); limb(`${nm}rail`, brass, [at3(gunAt(g, x + 4.5), g.up, 7, l, 3.6), at3(gunAt(g, x + 4.5), g.up, 10.4, l, 0), at3(gunAt(g, x + 4.5), g.up, 7, l, -3.6)], [0.9, 0.9, 0.9], 5); }
  }
  function own0(): number { return teeth >= 0 ? teeth : (teeth = own('bronze', CLAW, { gain: 1.2, lift: 0.12, whole: 1 })); }
}

void add;
