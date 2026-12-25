// THE FLESHMANCER'S APPRENTICE PAINTED ANEW (the mini fleshmancer of floors 4 and 5, kind `minifm`), behind FLESH_ANEW, off, as his master is
// (art/fleshmancer_anew.ts: the same cloth, the same two lights). NOT A SMALL TWIN: a grown man, young and thin, in his master's cast-off robe: it lies in
// a heap about him and trails after him; a hood that has slid down over his eyes, its long end hanging down his back, knotted; no ribs, no mantle. His
// staff is a crooked bough with a crow's skull tied on it. His right hand is still a hand. HIS LEFT IS BONE ALREADY: he hides it in his sleeve, and
// it comes out when he casts. How he moves: art/fleshmancer_apprentice_moves.ts.
import { Px } from '../engine/px';
import { edge, hash } from './kit';
import { ENEMY_RIM } from './mkit';
import { Solid7, along, paint7, ramp7, ring } from './anew_solid';
import { BLACK, BONE, FIRE7, Flames, HAND, HOOD, LINING, TRIM, WARM, at3, boneOf, bonyHand, clamp, fireOn, gripHand, mixn, sq, turn } from './fleshmancer_anew';
import type { FaFrame } from './fleshmancer_anew';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, buildOf, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { Build, Skeleton, V3 } from './skeleton';

const D = Math.PI / 180;
export const AP_BODY: Build = { ...buildOf(46, 0.98, { shoulders: 1.0, chest: 0.84, depth: 0.9, waist: 0.78, hips: 0.8, arms: 1.0, trunk: 1.0, limbs: 0.8, pad: 1.4 }), neck: 4.6 };
export const AP_CANVAS = { w: 220, h: 190, ax: 110, ay: 130 };
/** The same wool as his master's, washed out: bluer, paler. */
const WOOL = ramp7('#120d2c', '#221846', '#38265e', '#543a76', '#785490', '#a67ca6', '#d8b0c0');
const SKIN = ramp7('#2c1c3e', '#4c3050', '#7a5062', '#a87a7a', '#d0a493', '#ecccb2', '#fff0da');
const BOUGH = ramp7('#160f22', '#2a1c30', '#46303c', '#684a4a', '#8e6a58', '#b48e70', '#dcbc98');
/** Old horn. */
const BEAK = ramp7('#1c1430', '#3a2a44', '#64485a', '#94705e', '#c09a72', '#e2c896', '#fbf0d0');
export const AP_STAFF = 57, AP_GRIP = 22;
export function apprenticeStaff(s: Skeleton, x?: FaFrame['x']): { foot: V3; way: V3; fwd: V3; left: V3; top: V3; skull: V3 } {
  const way = x?.staff ? norm(x.staff.way) : s.point, foot = x?.staff ? x.staff.foot : add(s.handR, mul(way, -AP_GRIP));
  const hf = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const fwd = norm(sub(hf, mul(way, dot(hf, way))), [0, 0, 1]), left = norm(cross(way, fwd), [0, 1, 0]), top = add(foot, mul(way, AP_STAFF));
  return { foot, way, fwd, left, top, skull: at3(top, way, 2.6, fwd, 1.6) };
}

/** A crow's skull: a round brain-pan, all socket, and a beak as long again; where fire stands on it. */
function crowSkull(b: Solid7, m: { bone: number; beak: number; black: number; fire: number }, c: V3, f: V3, l: V3, u: V3, heat: number, k: number): V3 {
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * k, l, y * k, u, z * k);
  const R = (x: number, w: number, hi: number, lo: number, z: number): V3[] => [[0, 1], [0.75, 0.62], [1, -0.05], [0.62, -0.85], [-0.62, -0.85], [-1, -0.05], [-0.75, 0.62]].map(([a, e]) => P(x, a * w, z + (e > 0 ? e * hi : e * lo)));
  b.loft('crow', m.bone, [R(-5.6, 1.8, 1.8, 1.6, 0.4), R(-4.0, 4.1, 4.2, 3.2, 0.5), R(-0.8, 4.9, 5.0, 3.6, 0.6), R(2.0, 4.0, 4.2, 3.2, 0.2), R(3.6, 2.7, 2.7, 2.4, -0.4)], { cap: [true, true] });
  // the beak: the upper half hooked over the lower, a dark gape between them
  b.loft('crowbeak', m.beak, [[3.0, 2.5, 2.3, 1.0, 0], [6.4, 1.9, 1.9, 0.8, -0.3], [10.4, 1.3, 1.3, 0.7, -1.0], [13.6, 0.7, 0.8, 0.7, -2.2], [15.0, 0.25, 0.3, 0.4, -3.8]].map(([x, w, hi, lo, z]) => R(x, w, hi, lo, z)), { cap: [true, true] });
  b.loft('crowjaw', m.beak, [[1.0, 2.2, 0.5, 0.7, -3.2], [6.0, 1.5, 0.45, 0.6, -3.5], [11.6, 0.4, 0.3, 0.4, -4.2]].map(([x, w, hi, lo, z]) => R(x, w, hi, lo, z)), { cap: [true, true] });
  for (const s of [1, -1]) {
    // the socket takes up the half of it
    const S: V3[] = [[3.7, 0.6], [3.0, 3.0], [1.0, 3.9], [-1.2, 2.8], [-1.4, 0.4], [0.6, -1.2], [2.8, -0.9]].map(([x, z]) => P(x, s * (5.25 - (x > 1.4 ? (x - 1.4) * 0.62 : 0) - (z > 2.4 ? (z - 2.4) * 0.5 : 0)), z + 0.4));
    for (let i = 1; i < 6; i++) b.tri('croweye', m.black, S[0], S[i], S[i + 1]);
    if (heat > 0.05) { const e = P(1.0, s * 5.45, 1.8), g = 1.05 * k; b.quad('crowember', m.fire, at3(e, f, -g), at3(e, u, -g), at3(e, f, g), at3(e, u, g), 0, -1, [heat > 1.2 ? 5 : 4, 0, heat > 1.2 ? 5 : 4, 0]); }
    b.tri('croweye', m.black, P(5.6, s * 2.1, -0.1), P(8.0, s * 1.7, -0.5), P(6.0, s * 2.0, 0.7));
    // (two feathers left on it, tied in with the cord)
    const F: V3[] = [P(-4.6, s * 2.4, -2.6), P(-6.6, s * 4.6, -6.6), P(-6.8, s * 5.8, -11.5)];
    b.loft(`feather${s}`, m.black, along(F.map((p, i) => ({ p, x: [0.5, 1.5, 0.3][i] * k, y: [0.4, 0.5, 0.2][i] * k })), f, 4, 45), { cap: [true, true] });
  }
  return P(-1.2, 0, 5.4);
}

/** HE, one moment, from one side. */
export function paintApprentice(fr: FaFrame, view: PaintView): { px: Px; ax: number; ay: number; marks: { skull: [number, number]; mouth: [number, number]; hand: [number, number] }; heat: number; palm: number } {
  const { w: W, h: H, ax, ay } = AP_CANVAS;
  const st = stage(view, ax, ay, AP_CANVAS);
  const { s, x, hang, t } = fr, b = new Solid7();
  b.fire = WARM;
  const wool = b.stuff({ ramp: WOOL, gain: 1.4, lift: 0.05, edge: true, whole: 4 });
  const hood = b.stuff({ ramp: HOOD, gain: 1.4, lift: 0.07, edge: true, whole: 4 });
  const lining = b.stuff({ ramp: LINING, gain: 1.1, lift: -0.1, whole: 4 });
  const bone = b.stuff({ ramp: BONE, gain: 1.4, lift: 0.1, edge: true, bold: 1.4, whole: 2 });
  const horn = b.stuff({ ramp: BEAK, gain: 1.4, lift: 0.08, edge: true, bold: 1.5 }), plume = b.stuff({ ramp: BLACK, takes: 0, bold: 1.4 });
  const hand = b.stuff({ ramp: HAND, gain: 1.3, lift: 0.16, bold: 1.8, takes: 0.7 });
  const skin = b.stuff({ ramp: SKIN, gain: 1.2, lift: 0.12, bold: 1.6 });
  const trim = b.stuff({ ramp: TRIM, gain: 1.2, lift: -0.04 });
  const bough = b.stuff({ ramp: BOUGH, gain: 1.4, lift: 0.08, edge: true, bold: 1.4 });
  const black = b.stuff({ ramp: BLACK, takes: 0 });
  const fire = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.6, paint: (u, _v, tn) => Math.round(u) - tn });
  const hot = b.stuff({ ramp: FIRE7, takes: 0, glows: true, bold: 1.9, paint: (u, _v, tn) => (u > 0.5 ? 5 : 4) - tn });
  const lamp = 1 - (fr.out ?? 0), heat = x.heat * lamp, palmOn = x.palm * lamp, slv = x.slv ?? 0;
  const [cf, cl, cu] = s.chest, [hf, hl, hu] = s.hips;
  const low = (p: V3, z = 0.4): V3 => (p[2] < z ? [p[0], p[1], z] : p);

  // --- THE ROBE: it hangs off his shoulders and has nothing to hang on below them; a cord round his middle; what is too long of it lies on the floor ----
  const rows: V3[][] = [];
  {
    const N = 16, FOLD = [1, 0.1, -1, -0.2];
    const fold = (j: number, a: number): number => 1 + a * FOLD[j % 4] * (0.75 + 0.5 * hash(j >> 2, 7, 1));
    const lay = (c: V3, fx: V3, fy: V3, rx: number, ry: number, a: number): void => { rows.push(ring(c, mul(fx, rx), mul(fy, ry), N, (_d, j) => fold(j, a), 11)); };
    lay(at3(s.neck, cu, -2.2), cf, cl, 3.6, 5.6, 0.02);
    lay(at3(s.neck, cu, -5.0), cf, cl, 5.2, 8.6, 0.05);
    lay(lerp3(s.ribs, s.waist, 0.3), cf, cl, 5.4, 6.4, 0.09);
    lay(at3(s.waist, hu, -0.6), norm(add(cf, hf)), norm(add(cl, hl)), 4.4, 5.2, 0.07);
    lay(at3(s.pelvis, hu, -0.6), hf, hl, 5.7, 6.7, 0.14);
    const n = hang.c.length;
    hang.c.forEach((c, i) => {
      const k = (i + 1) / n, a = hang.turn[i] * D, up0 = norm(sub(i ? hang.c[i - 1] : s.pelvis, c), [0, 0, 1]);
      // (laid on the floor it lies in a heap, not in a pipe)
      const up = norm(lerp3(up0, [0, 0, 1], 0.35 + 0.6 * clamp((9 - c[2]) / 7)));
      const fx = sq([Math.cos(a), Math.sin(a), 0], up), fy = cross(up, fx), r = hang.flare[i];
      rows.push(ring(c, mul(fx, r), mul(fy, r * 1.05), N, (_d, j) => fold(j, 0.15 + 0.16 * k), 11).map((p, j) => {
        if (i < n - 1) return low(p, 0.7 + (n - 1 - i) * 0.5);
        const out = norm([p[0] - c[0], p[1] - c[1], 0], [1, 0, 0]);
        return low(at3(p, up, -[3.2, 0.6, 2.0, 0][j % 4] * hash(j, 3, 2), out, 1.2 + 2.6 * hash(j, 8, 2) + hang.flap[j % 7] * clamp(hu[2] * 2)));
      }));
    });
    // (he lying, there is nothing in it to hold it up: it sinks down flat)
    const lie = clamp(1.15 - hu[2] * 1.3);
    if (lie > 0) for (let i = 4; i < rows.length; i++) { const k = 1 - lie * mixn(0.3, 0.8, (i - 4) / (rows.length - 5)); rows[i] = rows[i].map((p) => [p[0], p[1], Math.max(0.4, p[2] * k)] as V3); }
    b.loft('robe', wool, rows, { back: lining, cap: [true, false], dk: (i, j) => (j % 4 === 1 || j % 4 === 2 ? -0.08 : 0.04) - (i < 2 ? 0.04 : 0) });
    // (a patch where it has been let out for him and never taken in: the hem of it his master's red)
    const e = rows[rows.length - 1], d = rows[rows.length - 2];
    b.loft('hem', trim, [d.map((p, j) => low(at3(lerp3(p, e[j], 0.8), norm(sub(p, hang.c[n - 1])), 0.5), 0.6)), e.map((p, j) => low(at3(p, norm(sub(p, hang.c[n - 1])), 0.6), 0.5))], { dk: (_i, j) => (j % 4 === 1 || j % 4 === 2 ? -0.3 : -0.16) });
    // the cord, its two ends down his left side, a knuckle bone on each
    const w0 = at3(s.waist, hu, -0.2), wf = norm(add(cf, hf)), wl = norm(add(cl, hl));
    b.loft('cord', trim, [ring(at3(w0, hu, 0.9), mul(wf, 4.9), mul(wl, 5.7), 12), ring(at3(w0, hu, -0.7), mul(wf, 5.2), mul(wl, 6.0), 12)], { dk: () => 0.04 });
    const sw = sub(hang.c[1], s.pelvis);
    for (const [q, L] of [[0, 8.5], [1, 6]] as const) {
      const p0 = at3(w0, wf, 4.7, wl, 2.0 + q * 1.5), p1 = add(at3(p0, wf, 1.6), add(mul(norm(sw, [0, 0, -1]), L), [0, 0, 0]));
      b.loft(`end${q}`, trim, along([{ p: p0, x: 0.6, y: 0.6 }, { p: at3(lerp3(p0, p1, 0.5), wf, 0.7), x: 0.6, y: 0.6 }, { p: p1, x: 0.6, y: 0.6 }], cl, 4, 45), { cap: [true, true] });
      boneOf(b, `knuckle${q}`, bone, p1, add(p1, mul(norm(sw, [0, 0, -1]), 2.4)), 0.7, 1.5, 4);
    }
  }

  // --- THE HOOD, a man's: down over his eyes, a cape of it on his shoulders, its long end down his back with a knot in it ------------------------------
  // (his face is turned to whoever looks, from every side it can be seen from: the dark with two lights in it is what he is known by)
  const [f0, , fu] = s.face, ahead = dot(f0, st.eye), aside = dot(s.face[1], st.eye);
  const to = ahead > -0.3 && !(fr.out ?? 0) ? Math.sign(aside) * Math.min(26, Math.abs(Math.atan2(aside, ahead)) / D) * clamp((ahead + 0.3) / 0.25) : 0;
  const ff = turn(f0, fu, to), fl = turn(s.face[1], fu, to);
  {
    const N = 12;
    const cape = (r1: number, r2: number, dz: number, torn: number): V3[] => Array.from({ length: N }, (_, j) => {
      const a = ((j + 0.5) / N) * 360 * D, q = Math.sin(a);
      return at3(s.neck, cf, Math.cos(a) * r1 - 0.5, cl, q * r2, cu, dz - 0.6 * Math.abs(q) * 2 - (j % 2 ? torn : 0));
    });
    b.loft('cape', hood, [cape(3.9, 4.2, 1.4, 0), cape(6.2, 9.4, -1.8, 0), cape(7.3, 11.2, -6.2, 1.8)], { back: lining, dk: (i, j) => (j % 2 ? 0.05 : -0.08) });
    const c = at3(s.head, ff, 0.2, fu, 0.6), HD = 0.88;
    const O = (x0: number, hw: number, up: number, dn: number, z: number, droop = 0): V3[] => Array.from({ length: 12 }, (_, j) => {
      const a = (j / 12) * Math.PI * 2, y = Math.sin(a), v = Math.cos(a);
      return at3(c, ff, HD * (x0 + (v > 0 ? droop * v : v * 1.4)), fl, HD * y * hw * (v < 0 ? 1 - 0.3 * v * v : 1), fu, HD * (z + (v > 0 ? v * up - droop * 0.5 * v ** 3 : v * dn)));
    });
    b.loft('hood', hood, [O(6.4, 5.6, 5.6, 6.6, -0.6, 2.2), O(3.6, 6.9, 7.8, 7.2, -0.2, 1.0), O(-0.6, 7.1, 8.4, 7.4, 0.2), O(-4.6, 6.0, 7.0, 6.4, 0), O(-7.2, 3.6, 4.2, 4.0, -0.6)], { cap: [false, true], dk: (i, j) => (i < 3 ? [0.06, -0.04, 0.02, 0, -0.03, 0, 0, 0, -0.03, 0, 0.02, -0.04][j] : 0) });
    b.loft('brim', trim, [O(6.0, 6.1, 6.2, 6.9, -0.6, 2.2), O(7.0, 5.7, 5.6, 6.6, -0.6, 2.2), O(6.6, 5.0, 4.8, 5.9, -0.6, 2.2)], { dk: (_i, j) => (j > 3 && j < 9 ? -0.16 : -0.04) });
    b.loft('dark', black, [O(6.3, 5.0, 4.8, 5.9, -0.6, 2.0), O(3.6, 4.8, 4.6, 5.6, -0.8, 1.4)], { cap: [false, true] });
    if (x.eyes * lamp > 0.1) for (const S of [1, -1]) {
      const e = at3(c, ff, 7.2 * HD, fl, S * 2.1, fu, -1.2), g = 0.92 + 0.3 * Math.min(2, x.eyes), q = x.eyes > 1.2 ? 5 : 4;
      b.quad(`eye${S}`, fire, at3(e, fl, -g), at3(e, fu, -g), at3(e, fl, g), at3(e, fu, g), 0, -1, [q, 0, q, 0]);
    }
    // the long end
    const sw = 1.6 * Math.sin(t * 5.2 + 1), dr = mul(fr.skullV, -0.012), lag: V3 = [clamp(dr[0], -5, 5), clamp(dr[1], -5, 5), clamp(dr[2], -2, 5)];
    const B = (o: number, z: number, y: number, k: number): V3 => at3(at3(at3(s.neck, cf, -o), fl, y), [0, 0, 1], z, lag, k);
    const T: V3[] = [at3(c, ff, -5.6, fu, 2.4), at3(at3(c, ff, -9.4, fu, 0.4), lag, 0.2), B(10.2, 0.5, 0, 0.5), B(10.8, -5.5, sw * 0.6, 0.85), B(10.6, -11.5, sw, 1.3)];
    b.loft('tail', hood, along(T.map((p, i) => ({ p, x: [3.2, 2.7, 2.0, 1.5, 0.5][i], y: [3.2, 2.6, 1.9, 1.4, 0.5][i] })), fl, 6), { cap: [true, true], dk: (i, j) => (j % 2 ? 0.16 : 0.02) });
    b.loft('knot', trim, along([{ p: lerp3(T[3], T[2], 0.3), x: 2.2, y: 2.2 }, { p: lerp3(T[3], T[4], 0.1), x: 2.1, y: 2.1 }], fl, 6), { cap: [true, true] });
  }

  // --- HIS STAFF: a crooked bough, a crow's skull tied to the head of it with red cord ------------------------------------------------------------------
  const sf = apprenticeStaff(s, x);
  const on = (h: number, a = 0, o = 0): V3 => at3(sf.foot, sf.way, h, sf.left, a, sf.fwd, o);
  b.loft('bough', bough, along([[0, 0, 0, 0.7], [10, 0.9, 0.3, 1.1], [21, -0.9, 0.2, 1.25], [32, 0.4, -0.5, 1.3], [43, 1.3, 0.2, 1.35], [52, -0.4, 0.4, 1.5], [AP_STAFF + 1, 0, 0.4, 1.2]].map(([h, a, o, r]) => ({ p: on(h, a, o), x: r, y: r })), sf.fwd, 5), { cap: [true, true] });
  b.loft('twig', bough, along([{ p: on(43, 1.2), x: 0.9, y: 0.9 }, { p: on(47, 4, -0.6), x: 0.7, y: 0.7 }, { p: on(51.5, 4.8, -1), x: 0.3, y: 0.3 }], sf.fwd, 4, 45), { cap: [true, true] });
  b.loft('tie', trim, along([{ p: on(51.6, -0.2, 0.4), x: 2.1, y: 2.1 }, { p: on(55, 0, 0.4), x: 2.3, y: 2.3 }], sf.fwd, 6), { cap: [true, true] });
  const ku = norm(at3(sf.way, sf.fwd, 0.3)), kf = sq(sf.fwd, ku), kl = cross(ku, kf);
  const crown = crowSkull(b, { bone, beak: horn, black: plume, fire }, sf.skull, kf, kl, ku, heat, 0.98);
  if (heat > 0.05) b.glows.push({ a: at3(crown, ku, 1), b: at3(crown, ku, 6), r: 10 + 6 * heat, k: 0.55 + 0.4 * Math.min(1.6, heat) });

  // --- HIS ARMS -----------------------------------------------------------------------------------------------------------------------------------------
  let heart: V3 | null = null;
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, wrist = left ? s.handL : s.handR;
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(wrist, el), cf), down: V3 = [0, 0, -1];
    const slid = left ? 1 - slv : 0.25 + 0.4 * clamp((fd[2] + 0.1) / 0.8), over = left ? slv : 0;
    const fall = sq(down, fd), fs = cross(fd, fall), uf = sq(down, ud), us = cross(ud, uf);
    // (hidden: the sleeve goes on past the hand, and hangs there empty)
    const c1 = over > 0.5 ? at3(wrist, fd, 3.4 * over) : lerp3(el, wrist, mixn(1.0, 0.34, slid)), H1 = 1 - 0.3 * slid;
    const rr = (c: V3, a: V3, d: V3, ra: number, rb: number, o: number): V3[] => ring(at3(c, a, o), mul(a, ra), mul(d, rb), 10, (_d, j) => 1 + [0.1, -0.08, 0.06][j % 3]);
    const R = [rr(at3(sh, ud, -0.6), uf, us, 3.5, 3.5, 0), rr(lerp3(sh, el, 0.6), uf, us, 3.9, 3.6, 0.3), rr(el, norm(add(uf, fall)), norm(add(us, fs)), 4.4, 3.8, 0.8), rr(lerp3(el, c1, 0.6), fall, fs, 5.0 * H1, 3.9, 1.4 * H1), rr(c1, fall, fs, 6.0 * H1, 4.2, 2.4 * H1)];
    if (over > 0.05) R.push(rr(at3(c1, fd, 1.6 * over, down, 4.4 * over), norm(add(fall, mul(fd, 0.7))), fs, 4.4, 2.6, 1.2));
    b.loft(`sleeve${S}`, wool, R, { back: lining, cap: [true, over > 0.6], dk: (_i, j) => (j % 3 === 1 ? -0.07 : 0.03) });
    const e = R[R.length - 1], e1 = R[R.length - 2];
    b.loft(`cuff${S}`, trim, [e.map((p, j) => at3(lerp3(p, e1[j], 0.16), norm(sub(p, c1)), 0.4)), e.map((p) => at3(p, norm(sub(p, c1)), 0.4))], { dk: () => -0.1 });
    if (!left && !x.staff) {
      const g = add(sf.foot, mul(sf.way, dot(sub(wrist, sf.foot), sf.way)));
      boneOf(b, 'foreR', skin, lerp3(el, wrist, 0.3), at3(g, fd, -2.2), 1.5, 1.1);
      gripHand(b, 'handR', skin, skin, g, sf.way, sub(el, g), 1.4, 0.82);
    } else if (!left) {
      boneOf(b, 'foreR', skin, lerp3(el, wrist, 0.3), wrist, 1.5, 1.1);
      bonyHand(b, 'handR', skin, skin, wrist, fd, sq([0, 0, 1], fd), 1, 0.3, 0.78, false, 0.7);
    } else if (slv < 0.92) {
      boneOf(b, 'foreLa', hand, lerp3(el, wrist, 0.15), at3(wrist, fs, 0.8), 0.95, 1.35);
      boneOf(b, 'foreLb', hand, at3(lerp3(el, wrist, 0.15), fs, -1.5), at3(wrist, fs, -0.9), 0.8, 1.35);
      const n0 = sq(add(mul([0, 0, 1], 1 - Math.abs(fd[2])), mul(hf, -Math.max(0, fd[2]) + Math.max(0, -fd[2]))), fd), n1 = turn(n0, fd, x.roll), ax1 = cross(n1, fd), d2 = turn(fd, ax1, -x.wrist), n2 = turn(n1, ax1, -x.wrist);
      // (his master's kind of hand, too great for his thin arm)
      bonyHand(b, 'handL', hand, hot, wrist, d2, n2, -1, x.curl, 1.24, palmOn > 0.3);
      if (palmOn > 0.1) { heart = at3(wrist, d2, 6.6, n2, -3.2); b.glows.push({ a: heart, b: heart, r: 9 + 4.5 * palmOn, k: 0.8 * Math.min(1.5, palmOn) }); }
    }
  }

  // --- SEEN ---------------------------------------------------------------------------------------------------------------------------------------------
  const dr = paint7(b, st, [], W, H, null), out = dr.px, P = (p: V3): [number, number] => st.at(p) as [number, number];
  const keep = new Set<number>();
  for (let k = 0; k < W * H; k++) if (dr.stuff[k] >= 0) { const nm = dr.names[dr.piece[k]] ?? ''; if (nm.startsWith('crow') || nm.startsWith('handL')) keep.add(k); }
  const vv = st.seen(fr.skullV), bl = (q: number): number => clamp(-q * 0.045, -16, 16);
  if (heat > 0.05) {
    const f1 = new Flames(W, H), [cx, cy] = P(at3(crown, [0, 0, 1], 1));
    fireOn(f1, cx, cy + 2, 6 + 8.5 * heat, 6 + 2 * heat, 4, t * Math.PI * 2 * 1.25, 0.9 + 0.12 * heat, bl(vv[0]), Math.min(6, bl(vv[1])), 4);
    f1.lay(out, (X, Y) => keep.has(Y * W + X));
  }
  if (heart && palmOn > 0.1) {
    const f2 = new Flames(W, H), [cx, cy] = P(heart), hz = st.near(heart);
    fireOn(f2, cx, cy + 3, 5 + 7 * palmOn, 5 + 3 * palmOn, 4, t * Math.PI * 2 * 1.25 + 1, 0.95 + 0.1 * palmOn, 0, 0, 5);
    f2.lay(out, (X, Y) => { const k = Y * W + X; return dr.stuff[k] >= 0 && (keep.has(k) || dr.z[k] > hz + 1); });
  }
  edge(out, ENEMY_RIM);
  void len;
  return { px: out, ax, ay, marks: { skull: P(sf.skull), mouth: P(crown), hand: P(heart ?? s.handL) }, heat, palm: heart ? palmOn : 0 };
}
