// THE TINKERER'S GOLEM, A NEW IDEA OF HIM, DRAWN ONLY (nothing of the game reads this): A BLACKSMITH'S SHOP THAT GOT UP AND WALKED. The hearth is in his chest,
// his right fist is the ANVIL, on his back a pair of oak and leather BELLOWS that swell before every blow and blow the coals brighter; the shop's own eaves are
// his shoulders, the quench bucket is his head. Thick short legs, a little over one and a half times her height. Cyan is his only light.
import { FRIEND_RIM } from './hero3_knight';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import type { Drawn7 } from './anew_solid';
import { Sheet, stage } from './skin';
import { add, cross, dot, lerp3, mul, norm, orient, reach, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const IRON = ramp7('#0f0d26', '#1d1b3c', '#2f2e56', '#474a76', '#666d98', '#949cc0', '#d2d8ec');
const DARK = ramp7('#0a0818', '#141028', '#201b3a', '#2f2a4e', '#443f66', '#5e5a84', '#8a88ac');
const OAK = ramp7('#1a0c22', '#331a2c', '#52302e', '#744a34', '#946842', '#b68c5c', '#dcba86');
const HIDE = ramp7('#1e0e24', '#3a1c2c', '#5a2e32', '#7a4638', '#9a6248', '#b88664', '#dcb48e');
const BRASS = ramp7('#24102c', '#4a242a', '#754522', '#a06e26', '#c6983a', '#e6c468', '#fff0b4');
const BRICK = ramp7('#220e26', '#42202e', '#663434', '#874c40', '#a56a54', '#c49072', '#e4bc9c');
const FIRE = ramp7('#0a2c48', '#0d5674', '#128aa6', '#28c0d2', '#70ecee', '#c8fff8', '#ffffff');
const BLACK = ramp7('#05040c', '#07060f', '#0a0814', '#0e0b1a', '#120f22', '#17132a', '#1d1834');
const D = Math.PI / 180;
const at3 = (c: V3, x: V3, a: number, y: V3 = [0, 0, 0], b = 0, z: V3 = [0, 0, 0], e = 0): V3 => add(c, add(mul(x, a), add(mul(y, b), mul(z, e))));

/** A pose of his: his middle (forward, left, up of the floor), how his hips and chest are turned (round to his left, tipped forward, tipped to his right), his
 * feet, the anvil (its middle from his right shoulder; the way its horn points, its roll), his left fist, his head, the bellows' swell and the hearth's heat (0 to 1). */
export interface SmithPose {
  p: V3; hip: number; yaw: number; pitch: number; roll: number;
  footL: readonly [number, number, number, number, number]; footR: readonly [number, number, number, number, number];
  anvil: V3; az: number; el: number; ar: number; fist: V3; head: readonly [number, number]; swell: number; heat: number;
}
export const SMITH_REST: SmithPose = {
  p: [0, 0, 31], hip: -10, yaw: -14, pitch: 8, roll: 0, footL: [7, 13, 0, 0, 20], footR: [-7, -13, 0, 0, -26],
  anvil: [20, -10, 0], az: 10, el: 14, ar: 0, fist: [15, 9, -14], head: [8, 0], swell: 0.35, heat: 0.45,
};
const UPPER = 17, FORE = 15;

export function smithSolid(q: SmithPose): Solid7 {
  const b = new Solid7();
  b.sun = 0.56; b.dotsOwn = true;
  const iron = b.stuff({ ramp: IRON, gain: 1.45, lift: -0.08, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.45, whole: 5, edge: true, takes: 0.7 });
  const dark = b.stuff({ ramp: DARK, gain: 1.35, lift: -0.04, steps: [1, 1, 2, 3, 3, 4, 5], seam: 0.45, whole: 5, edge: true, takes: 0.9 });
  const anvilM = b.stuff({ ramp: IRON, gain: 1.6, lift: -0.02, steps: [0, 1, 2, 3, 4, 5, 6], seam: 0.45, whole: 6, edge: true, gloss: 0.93, shine: 1, takes: 0.5 });
  const oak = b.stuff({ ramp: OAK, gain: 1.35, lift: 0, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.45, whole: 4, edge: true, takes: 0.4 });
  const face = b.stuff({ ramp: OAK, gain: 1.15, lift: 0.1, least: 2, steps: [2, 2, 3, 4, 4, 5, 5], seam: 0.45, whole: 9, edge: true, takes: 0.1 }), nail = b.stuff({ ramp: IRON, gain: 1, lift: -0.25, steps: [0, 0, 1, 1, 1, 2, 2], takes: 0, bold: 1.8, seam: 0.2 });
  const hide = b.stuff({ ramp: HIDE, gain: 1.5, lift: -0.02, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, takes: 0.3 });
  const brass = b.stuff({ ramp: BRASS, gain: 1.4, lift: -0.06, steps: [1, 1, 2, 3, 4, 5, 5], seam: 0.4, whole: 3, gloss: 0.92, shine: 1, takes: 0.2 });
  const brick = [0, 0.09, -0.1].map((l) => b.stuff({ ramp: BRICK, gain: 1.3, lift: l, steps: [1, 2, 2, 3, 4, 5, 5], seam: 0.35, whole: 3, takes: 0.8 }));
  const black = b.stuff({ ramp: BLACK, takes: 0 });
  const H = Math.max(0, Math.min(1, q.heat)), hot = (t: number): number => b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, _v, n) => Math.max(0, Math.min(6, Math.round(t))) - n });
  const crust = b.stuff({ ramp: ramp7('#071226', '#0a1a34', '#0c2644', '#0f3856', '#144c6a', '#1a6480', '#208098'), gain: 1.2, lift: 0.05 * H, whole: 2 });

  const hips = orient(q.hip, q.pitch * 0.3, q.roll * 0.4), [f, l, u] = orient(q.yaw, q.pitch, q.roll), P = q.p;
  const C = add(P, add(mul(hips[2], 6), mul(u, 17))), on = (x: number, y: number, z: number): V3 => at3(C, f, x, l, y, u, z);

  // --- HIS LEGS: two gateposts hooped with iron, on boots like stove feet
  for (const [e, F] of [[1, q.footL], [-1, q.footR]] as const) {
    const n = e > 0 ? 'L' : 'R', hip = at3(P, hips[1], e * 9.5, hips[2], -1), t = F[4] * D, h = F[3] * D, fw: V3 = [Math.cos(t) * Math.cos(h), Math.sin(t) * Math.cos(h), -Math.sin(h)], sd: V3 = [-Math.sin(t), Math.cos(t), 0], up = cross(fw, sd);
    const sole: V3 = [F[0], F[1], F[2]], ankle = at3(sole, fw, -1.5, up, 8.5), { mid: knee, end } = reach(hip, ankle, 13, 13, at3([0, 0, 0], fw, 1, [0, 0, 1], 0.1));
    const limb = (name: string, m: number, a: V3, z: V3, ra: number, rz: number, k = 7): void => { const w = norm(sub(z, a)), X = norm(sub(fw, mul(w, dot(fw, w))), f), Y = cross(w, X); b.loft(name, m, [ring(a, mul(X, ra), mul(Y, ra), k), ring(z, mul(X, rz), mul(Y, rz), k)], { cap: [true, true] }); };
    b.ball('hip' + n, dark, hip, mul(hips[0], 7), mul(hips[1], 6.5), mul(hips[2], 7), 4, 8);
    limb('thigh' + n, oak, hip, knee, 6.6, 7.0); limb('hoopA' + n, iron, lerp3(hip, knee, 0.5), lerp3(hip, knee, 0.82), 7.6, 7.7);
    b.ball('knee' + n, dark, knee, mul(fw, 6.2), mul(sd, 5.6), [0, 0, 5.6], 4, 7);
    limb('shin' + n, oak, knee, end, 7.0, 7.8); limb('hoopB' + n, iron, lerp3(knee, end, 0.5), lerp3(knee, end, 0.95), 8.2, 8.9);
    const row = (x: number, w: number, hi: number): V3[] => [[-1, 0], [-0.94, 0.7], [-0.6, 1], [0.6, 1], [0.94, 0.7], [1, 0]].map(([s, z]) => at3(sole, fw, x, sd, s * w, up, z * hi));
    b.loft('boot' + n, dark, [row(-9.5, 6.4, 7.5), row(-3, 8.2, 10), row(6, 8.8, 7.6), row(11, 8.4, 6.4)], { cap: [true, true] });
    b.loft('toe' + n, iron, [row(7.4, 9.5, 7.6), row(12, 9.0, 6.6), row(14.4, 6.6, 3.6)], { cap: [true, true] });
  }
  // --- HIS BODY: a boiler of sooty plates, broadest at the shoulders, belted with oak
  b.loft('pelvis', dark, [ring(at3(P, hips[2], -6), mul(hips[0], 8), mul(hips[1], 10.5), 10, undefined, 18), ring(at3(P, hips[2], 5), mul(hips[0], 11), mul(hips[1], 14), 10, undefined, 18)], { cap: [true, true] });
  const R = (z: number, x: number, y: number, o = 0): V3[] => ring(on(o, 0, z), mul(f, x), mul(l, y), 12, undefined, 15);
  const rows = [R(-15, 11.5, 14.5), R(-8, 14.5, 18), R(1, 15.2, 20), R(9, 13.6, 20.5), R(15, 9, 17, -1)];
  for (let i = 0; i < 4; i++) for (const [n, a, z] of [['a', 0, 3], ['b', 3, 6], ['c', 6, 9], ['d', 9, 12]] as const) b.loft(`plate${i % 2}${n}`, iron, [[...rows[i], rows[i][0]].slice(a, z + 1), [...rows[i + 1], rows[i + 1][0]].slice(a, z + 1)], { open: true, dk: () => (i === 0 ? -0.05 : 0) });
  b.loft('lidtop', dark, [rows[4], R(17, 5, 10, -1)], { cap: [false, true] });
  b.loft('belt', oak, [R(-13.5, 13.4, 16.8), R(-13.2, 14.4, 17.8), R(-9.6, 15.6, 19.2), R(-9.3, 14.4, 18)], {});

  // --- THE HEARTH: an arch of bricks in his chest, coals in it behind two bars
  const hc = on(15.0, 0, -3.5), hf = norm(add(f, mul(u, 0.06))), W = 8.6, arch: V3[] = [], A = (r: number, deg: number): V3 => at3(hc, l, Math.cos(deg * D) * r, u, 2 + Math.sin(deg * D) * r * 0.95);
  for (let i = 0; i <= 8; i++) arch.push(A(W, i * 22.5));
  const lowL = at3(hc, l, W, u, -6.4), lowR = at3(hc, l, -W, u, -6.4), poly = [lowL, ...arch, lowR];
  for (let i = 0; i < poly.length; i++) b.tri('mouth', black, at3(hc, hf, 0.9, u, -1), at3(poly[i], hf, 0.7), at3(poly[(i + 1) % poly.length], hf, 0.7));
  // (the fire: the back of it glows by how hard the bellows blow; lumps of coal, dark crust, few white hot)
  const back = (r: number, t: number, o: number): void => { const m = hot(t), ps = [at3(hc, l, r, u, -5.6), ...[0, 45, 90, 135, 180].map((d) => A(r * (0.92 + 0.14 * (d % 90 ? 1 : 0)), d)), at3(hc, l, -r, u, -5.6)]; for (let i = 0; i < ps.length - 1; i++) b.tri('fire', m, at3(hc, hf, o, u, -3), at3(ps[i], hf, o), at3(ps[i + 1], hf, o)); };
  back(4.6 + 3.2 * H, 1 + 1.6 * H, 1.1); back(2.6 + 3.2 * H, 2.2 + 2 * H, 1.3); if (H > 0.6) back(1.4 + 2.6 * H, 4.6 + H, 1.5);
  const lump = [[-6, -5, 2.6], [-2, -5.4, 2.8], [2.3, -5, 2.7], [6, -5.2, 2.5], [-4, -2, 2.4], [0.2, -1.9, 2.7], [4.3, -2.2, 2.3], [1.6, 1, 2.0]] as const, glowing = [2, 5, 4, 0, 6, 7];
  lump.forEach(([y, z, r], i) => { const lit = glowing.indexOf(i) < H * 6.4 - 0.4 && glowing.includes(i); b.ball('coal' + i, lit ? hot(3 + 2.6 * H - (i % 3) * 0.8) : crust, at3(at3(hc, hf, 1.8), l, y, u, z), mul(hf, r * 0.8), mul(l, r), mul(u, r * 0.85), 3, 6); });
  const bricks: [V3, V3, number, number][] = [];
  for (let i = 0; i < 9; i++) { const a = 10 + i * 20; bricks.push([A(W + 2.1, a), norm(sub(A(W + 3, a), A(W, a))), 2.2, 2.1]); }
  for (const e of [1, -1]) for (const z of [-0.4, -4.6]) bricks.push([at3(hc, l, e * (W + 2.1), u, z - 1), mul(l, e), 2.3, 2.0]);
  bricks.forEach(([c, o, wd, hi], i) => { const t = norm(cross(hf, o)); b.block('brick' + i, brick[(i * 2) % 3], at3(c, hf, 0.9), mul(hf, i === 4 ? 2.9 : 2.3), mul(o, i === 4 ? wd + 0.8 : wd), mul(t, hi)); });
  b.block('sill', iron, at3(hc, u, -7.8, hf, 1.6), mul(hf, 3.8), mul(l, W + 4.6), mul(u, 1.4));
  for (const y of [-3, 3]) b.block('bar' + y, dark, at3(hc, l, y, hf, 3.9, u, -1), mul(hf, 0.6), mul(l, 0.75), mul(u, 6.2));
  b.glows.push({ a: at3(hc, hf, 3, u, -2), b: at3(hc, hf, 5, u, 1), r: 13 + 13 * H, k: 0.45 + 0.75 * H });

  // --- HIS SHOULDERS: the shop's own eaves, planks lapped over planks, an iron edge
  for (const e of [1, -1]) {
    const n = e > 0 ? 'L' : 'R', out = norm(add(mul(l, e), mul(u, -0.62))), nn = norm(cross(mul(f, e), out)), top = on(-1, e * 8, 17);
    for (let i = 0; i < 3; i++) { const c = at3(top, out, 4 + i * 6.2, nn, 1.8 - i * 0.5); b.block(`eave${n}${i}`, oak, c, mul(f, 11.4 + i * 0.7), mul(norm(at3(out, nn, 0.12)), 4.0), mul(nn, 1.25), i === 1 ? -0.06 : 0); }
    b.block(`ridge${n}`, iron, at3(top, out, 19.4, nn, 0.6), mul(f, 13.4), mul(out, 1.1), mul(nn, 1.9));
    for (const x of [-8, 8]) b.ball(`nail${n}${x}`, brass, at3(at3(top, out, 19.8, nn, 1.2), f, x), mul(f, 1.3), mul(out, 1.6), mul(nn, 1.6), 3, 6);
  }

  // --- HIS HEAD: the quench bucket, upside down, a slot for his eyes; low between his shoulders
  {
    const [hy, hp] = q.head, [hf2, hl, hu] = orient(q.yaw * 0.35 + hy, hp + q.pitch * 0.3, 0), c = on(5.5, 0, 20.5), V = (z: number, r: number, x = 0): V3[] => ring(at3(c, hu, z, hf2, x), mul(hf2, r), mul(hl, r * 0.96), 10, undefined, 18);
    b.loft('neck', dark, [ring(on(2, 0, 14), mul(f, 5.5), mul(l, 5.5), 8), V(-3, 4.6)], {});
    b.loft('pail', iron, [V(-3.6, 7.5), V(4, 6.8), V(8.6, 6.4)], { cap: [true, false] }); b.loft('paillid', dark, [V(8.4, 7.1), V(10.2, 7.0), V(10.8, 4)], { cap: [true, true] });
    b.loft('hoop1', brass, [V(-3.9, 8.1), V(-1.9, 8.0)], { cap: [true, true] });
    b.block('slot', black, at3(c, hu, 2.6, hf2, 5.9), mul(hf2, 1.2), mul(hl, 5.0), mul(hu, 1.7));
    b.block('brow', dark, at3(c, hu, 5.0, hf2, 6.4), mul(hf2, 1.6), mul(hl, 5.8), mul(hu, 0.9));
    for (const e of [1, -1]) { b.block('eye' + e, hot(4 + H), at3(c, hu, 2.5, hf2, 7.0, hl, e * 2.5), mul(hf2, 0.4), mul(hl, 1.35), mul(hu, 1.15)); }
    // (its handle hangs under his chin: his jaw)
    const jaw: V3[][] = [-80, -40, 0, 40, 80].map((d) => { const m = at3(at3(c, hu, -3.4 - 3.4 * Math.cos(d * D)), hl, 7.4 * Math.sin(d * D), hf2, 4.4 * Math.cos(d * D) + 2); return ring(m, mul(hf2, 1), mul(hu, 1), 5); });
    b.loft('jaw', brass, jaw, { cap: [true, true] });
  }

  // --- HIS ARMS: a boiler joint, a thick piston, an elbow
  const arm = (e: 1 | -1, hand: V3): { el: V3; end: V3; d: V3 } => {
    const n = e > 0 ? 'L' : 'R', sh = on(1, e * 21.5, 9.5), r = reach(sh, hand, UPPER, FORE, at3([0, 0, 0], u, -0.7, l, e * 0.8, f, -0.55));
    b.ball('sh' + n, dark, sh, mul(f, 8), mul(l, 7.4), mul(u, 8), 5, 9);
    const w = norm(sub(r.mid, sh)), X = norm(cross(w, [0.2, 0.3, 0.9])), Y = cross(w, X);
    b.loft('up' + n, iron, [ring(lerp3(sh, r.mid, 0.15), mul(X, 5.2), mul(Y, 5.2), 8), ring(r.mid, mul(X, 5.4), mul(Y, 5.4), 8)], { cap: [true, true] });
    b.loft('uph' + n, brass, [ring(lerp3(sh, r.mid, 0.56), mul(X, 6.2), mul(Y, 6.2), 8), ring(lerp3(sh, r.mid, 0.7), mul(X, 6.2), mul(Y, 6.2), 8)], { cap: [true, true] });
    b.ball('elb' + n, dark, r.mid, [6.4, 0, 0], [0, 6.4, 0], [0, 0, 6.4], 4, 8);
    return { el: r.mid, end: r.end, d: norm(sub(r.end, r.mid)) };
  };
  const shR = on(1, -21.5, 9.5), ca = Math.cos(q.el * D), hd: V3 = [Math.cos(q.az * D) * ca, Math.sin(q.az * D) * ca, Math.sin(q.el * D)];
  let hs = norm(cross([0, 0, 1], hd), l), hn = cross(hd, hs); { const c = Math.cos(q.ar * D), s = Math.sin(q.ar * D); const a = add(mul(hs, c), mul(hn, s)), z = add(mul(hn, c), mul(hs, -s)); hs = a; hn = z; }
  const Ac0 = add(shR, q.anvil), heel = at3(Ac0, hd, -14), ra = arm(-1, heel), Ac = add(Ac0, sub(ra.end, heel));
  {
    // THE ANVIL, all one forging: his forearm's socket shrunk on to its heel, its horn before it; its face worn bright
    const w = ra.d, X = norm(cross(w, [0.2, 0.3, 0.9])), Y = cross(w, X);
    b.loft('foreR', iron, [ring(ra.el, mul(X, 5.6), mul(Y, 5.6), 8), ring(at3(ra.end, w, 1), mul(X, 7.2), mul(Y, 7.2), 8)], { cap: [true, true] });
    b.loft('cuffR', brass, [ring(lerp3(ra.el, ra.end, 0.62), mul(X, 7.6), mul(Y, 7.6), 8), ring(lerp3(ra.el, ra.end, 0.86), mul(X, 7.9), mul(Y, 7.9), 8)], { cap: [true, true] });
    const S = (z: number, a: number, w2: number, x = 0): V3[] => [[a, w2], [a, -w2], [-a, -w2], [-a, w2]].map(([i, j]) => at3(Ac, hd, i + x, hs, j, hn, z));
    b.loft('avfoot', anvilM, [S(-12, 12, 8.6), S(-8.4, 11.4, 8.2), S(-6, 7.6, 5.4)], { cap: [true, true] }); b.loft('avwaist', anvilM, [S(-6.2, 7.4, 5.0), S(-1, 6.4, 4.4), S(2.4, 10, 5.6)], {});
    b.loft('avbody', anvilM, [S(2, 13, 7), S(9.4, 14.4, 7.4)], { cap: [true, false] }); b.loft('avface', anvilM, [S(9.2, 14.9, 7.9), S(11.6, 14.9, 7.9)], { cap: [true, true], dk: () => 0.14 });
    const V = (x: number, r: number, z: number): V3[] => ring(at3(Ac, hd, x, hn, z), mul(hs, r), mul(hn, r * 0.82), 8, undefined, 22.5);
    b.loft('avhorn', anvilM, [V(12, 6.6, 5), V(18, 5.4, 6.2), V(24, 3.2, 8), V(28.4, 0.6, 9.6)], { cap: [true, true] });
    b.block('hardy', black, at3(Ac, hd, -10, hn, 11.7), mul(hd, 1.4), mul(hs, 1.4), mul(hn, 0.3));
  }
  // HIS LEFT: a smith's gauntlet of hide, as big as her
  {
    const a = arm(1, add(on(1, 21.5, 9.5), q.fist)), w = a.d, X = norm(sub(mul(u, 1), mul(w, dot(u, w))), f), Y = cross(w, X), V = (t: number, r: number): V3[] => ring(lerp3(a.el, a.end, t), mul(X, r), mul(Y, r), 8);
    b.loft('foreL', dark, [V(0, 5.4), V(0.5, 5.8)], { cap: [true, true] }); b.loft('gaunt', hide, [V(0.34, 9.0), V(0.4, 9.6), V(0.98, 7.2)], { cap: [true, true] }); b.loft('gaunth', brass, [V(0.72, 8.5), V(0.86, 8.1)], { cap: [true, true] });
    const c = at3(a.end, w, 4.4); b.block('fistL', hide, c, mul(w, 5.2), mul(Y, 7.0), mul(X, 6.4));
    for (let i = 0; i < 4; i++) b.block('fing' + i, hide, at3(c, w, 4.6, Y, -5.2 + i * 3.5, X, -0.6), mul(w, 2.4), mul(Y, 1.55), mul(X, 6.0), i % 2 ? -0.05 : 0.05);
    b.block('thumb', hide, at3(c, w, 1.4, Y, -6.8, X, 4.4), mul(w, 4.4), mul(Y, 2.2), mul(X, 2.2), 0.06);
  }

  // --- THE BELLOWS: a pair, as they hang in any forge. Each is two pear-shaped oak boards, broad side to us and to who stands behind him, a row of nails round the
  // rim, a stout handle at the broad end; the hide is in folds only at the edge between them; an iron snout runs down into his back. The broad ends stand out to
  // the sides behind his shoulders, his head free between them. The board next to him is still; the one behind swings: fat when he has breathed in, flat after the blow.
  for (const e of [1, -1] as const) {
    const n = e > 0 ? 'L' : 'R', E = 40 * D, ax = norm(at3(mul(l, e * Math.cos(E)), u, Math.sin(E))), sd = norm(at3(mul(u, Math.cos(E)), l, -e * Math.sin(E))), nm = mul(f, -1), root = on(-14.5, e * 3, -4);
    const LONG = 43, PEAR: readonly (readonly [number, number])[] = [[0.13, 2.6], [0.27, 4.4], [0.41, 7.8], [0.54, 11.4], [0.67, 13.8], [0.79, 14.0], [0.89, 11.8], [0.96, 7.8], [1.0, 3.4]], K = PEAR.length;
    b.loft('snout' + n, iron, [ring(at3(root, ax, -7, nm, -3), mul(nm, 2.2), mul(sd, 2.2), 7), ring(at3(root, ax, 2), mul(nm, 2.6), mul(sd, 2.6), 7), ring(at3(root, ax, 7.5), mul(nm, 3.6), mul(sd, 3.6), 7)], { cap: [true, true] });
    const S = Math.max(0, q.swell), ways = [0, (3 + 31 * S) * D].map((t) => ({ a: norm(at3(mul(ax, Math.cos(t)), nm, Math.sin(t))), o: norm(at3(mul(nm, Math.cos(t)), ax, -Math.sin(t))) }));
    // (`g` 0: the board next to him; 1: the one that swings. `s` 1, -1: the rim's upper and lower side)
    const at = (g: number, i: number, s: number, off: number): V3 => at3(root, ways[g].a, PEAR[i][0] * LONG, sd, s * PEAR[i][1], ways[g].o, off);
    for (const g of [0, 1]) {
      const out = g ? 2.6 : -2.6, inn = g ? 0.5 : -0.5, rim = [...PEAR.map((_, i) => [i, 1] as const), ...PEAR.map((_, i) => [i, -1] as const).reverse()], k = rim.length;
      for (let j = 0; j < k; j++) { const [i0, s0] = rim[j], [i1, s1] = rim[(j + 1) % k]; b.quad(`bedge${n}${g}`, oak, at(g, i0, s0, inn), at(g, i0, s0, out), at(g, i1, s1, out), at(g, i1, s1, inn), -0.1); }
      for (let i = 0; i < K - 1; i++) b.quad(`bface${n}${g}`, face, at(g, i, 1, out), at(g, i, -1, out), at(g, i + 1, -1, out), at(g, i + 1, 1, out));
      for (let i = 2; i < K; i++) for (const s of i === K - 1 ? [0.0001] : [1, -1]) { const c = at3(root, ways[g].a, (PEAR[i][0] - 0.035) * LONG, sd, s * (PEAR[i][1] - 2.3), ways[g].o, out + (g ? 0.5 : -0.5)); b.ball(`nl${n}${g}${i}${s}`, nail, c, mul(ways[g].a, 1.15), mul(sd, 1.15), mul(ways[g].o, 0.8), 2, 6); }
      const h0 = at3(root, ways[g].a, LONG - 1.5, ways[g].o, out * 0.6), h1 = at3(h0, ways[g].a, 10.5); b.loft(`hnd${n}${g}`, oak, [ring(h0, mul(sd, 2.5), mul(ways[g].o, 1.7), 6), ring(at3(h0, ways[g].a, 6.5), mul(sd, 2.1), mul(ways[g].o, 1.7), 6), ring(at3(h0, ways[g].a, 8), mul(sd, 3.1), mul(ways[g].o, 2.1), 6), ring(h1, mul(sd, 2.8), mul(ways[g].o, 1.9), 6)], { cap: [true, true], dk: () => 0.06 });
    }
    const F = S > 0.6 ? 8 : S > 0.15 ? 6 : 4, path = [...PEAR.map((_, i) => [i, 1] as const), ...PEAR.map((_, i) => [i, -1] as const).reverse()], ctr = at3(root, ax, LONG * 0.66);
    for (let k = 0; k < path.length - 1; k++) {
      const [i0, s0] = path[k], [i1, s1] = path[k + 1], pt = (i: number, s: number, j: number): V3 => { const p = lerp3(at(0, i, s, -0.4), at(1, i, s, 0.4), j / F), v = sub(p, ctr), o = norm(sub(v, mul(nm, dot(v, nm)))), full = Math.sin((Math.PI * j) / F); return at3(p, o, (j % 2 ? 0.9 : -0.9) + 3.4 * S * full * Math.min(1, PEAR[i][0] * 1.6)); };
      for (let j = 0; j < F; j++) b.quad(`fold${n}${j % 2}`, hide, pt(i0, s0, j), pt(i0, s0, j + 1), pt(i1, s1, j + 1), pt(i1, s1, j), j % 2 ? -0.16 : 0.08);
    }
  }
  return b;
}
export const SMITH_CANVAS = { w: 280, h: 240, ax: 140, ay: 180 };
export function paintSmith(q: Partial<SmithPose>, turn: number): Drawn7 {
  const b = smithSolid({ ...SMITH_REST, ...q }), size = SMITH_CANVAS, raw = stage('front', size.ax, size.ay, size), sheets: Sheet[] = [], part0 = raw.part;
  raw.part = (where) => { const p = part0(where); sheets.push(p); return p; };
  return paint7(b, turnedStage(raw, turn), sheets, size.w, size.h, FRIEND_RIM, null);
}
/** His fight, in poses: the charge (a plough), the slam he lands with, his three swings, each with the breath before it. */
const mv = (p: Partial<SmithPose>): SmithPose => ({ ...SMITH_REST, ...p });
export const SMITH_POSES: Record<string, SmithPose> = {
  rest: SMITH_REST,
  breath: mv({ p: [-3, 0, 30], pitch: -4, swell: 1, heat: 1, anvil: [15, -13, 5], el: 24 }),
  charge1: mv({ p: [6, 0, 30], hip: 0, yaw: 26, pitch: 27, footL: [-24, 11, 3, 50, 4], footR: [22, -12, 0, 0, -6], anvil: [24, 8, 2], az: 4, el: 6, fist: [-10, 13, 2], head: [-14, -18], swell: 0.2, heat: 0.8 }),
  charge2: mv({ p: [6, 0, 33], hip: 8, yaw: 30, pitch: 29, footL: [20, 11, 4, -10, 4], footR: [-22, -12, 4, 46, -6], anvil: [25, 9, 3], az: 2, el: 2, fist: [-13, 12, -4], head: [-18, -20], swell: 0.05, heat: 1 }),
  leap: mv({ p: [2, 0, 60], hip: -10, yaw: -26, pitch: -12, footL: [16, 13, 26, -14, 10], footR: [-14, -13, 18, 40, -14], anvil: [-4, -8, 27], az: 6, el: 62, fist: [20, 8, 8], head: [14, 10], swell: 1, heat: 1 }),
  slam: mv({ p: [2, 0, 21], hip: 6, yaw: 22, pitch: 44, footL: [20, 16, 0, 0, 20], footR: [-18, -14, 0, 28, -16], anvil: [23, 2, -23], az: 4, el: -24, fist: [-4, 17, 9], head: [-10, -30], swell: 0, heat: 0.9 }),
  wind1: mv({ p: [-4, 0, 28], hip: -40, yaw: -70, pitch: -4, footL: [12, 13, 0, 0, 0], footR: [-14, -14, 0, 0, -60], anvil: [-10, -25, 8], az: 214, el: 14, fist: [18, 10, 4], head: [44, 0], swell: 1, heat: 1 }),
  hit1: mv({ p: [9, 0, 26], hip: 30, yaw: 56, pitch: 18, footL: [20, 13, 0, 0, 16], footR: [-20, -10, 0, 44, 6], anvil: [22, -12, -2], az: 34, el: 2, fist: [-14, 9, 0], head: [-34, -6], swell: 0, heat: 0.8 }),
  wind2: mv({ p: [2, 0, 26], hip: 50, yaw: 92, pitch: 14, footL: [14, 13, 0, 0, 40], footR: [-12, -12, 0, 26, 30], anvil: [16, 16, -2], az: 140, el: 10, fist: [-10, 12, -10], head: [-60, 0], swell: 1, heat: 1 }),
  hit2: mv({ p: [10, 0, 27], hip: -26, yaw: -44, pitch: 12, roll: -10, footL: [18, 12, 0, 0, -6], footR: [-20, -14, 0, 38, -40], anvil: [25, -8, 6], az: -10, el: 14, ar: -80, fist: [10, 16, 6], head: [30, 4], swell: 0, heat: 0.8 }),
  wind3: mv({ p: [-8, 0, 22], hip: -20, yaw: -44, pitch: 30, roll: 10, footL: [16, 15, 0, 0, 10], footR: [-18, -15, 0, 0, -50], anvil: [-8, -20, -17], az: 196, el: -14, fist: [20, 8, 6], head: [26, -22], swell: 1.15, heat: 1 }),
  hit3: mv({ p: [12, 0, 36], hip: 16, yaw: 26, pitch: -20, footL: [16, 13, 0, 24, 10], footR: [-12, -12, 0, 56, -8], anvil: [22, 4, 19], az: 8, el: 46, fist: [-15, 10, -8], head: [-16, 22], swell: 0, heat: 1 }),
};
