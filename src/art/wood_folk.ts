// THREE NEW ENEMIES FOR FLOOR 9, THE HOLLOW WOOD IN AUTUMN, whose lord is a great stag: solids of flat pieces under one light from the upper left. Pictures first: nothing of the game shows them.
//   CAST ANTLER (small, in crowds): an antler the lord has shed. It stands and runs on its own points, tumbling over them; where it broke off it has the same eye he has in his side.
//   THE HOLLOW HUNTSMAN (throws): what is left of one who hunted here. Hornets have built where his head was; in his right hand a broken-off piece of the nest.
//   STAG BEETLE (large): as long as two men, black and polished, its jaws raised like a stag's antlers.
// Places: s forward, l to his left, u up, in dots (a hero is 58 high).
import { D, Folk, X, Y, Z, add, along, at3, bend, clamp, cross, dot, egg, foot, grip, hash, lerp3, mixn, mul, norm, ramp7, rod, sized, sq, sub, turn } from './folk_kit';
import type { Can, Maker, V3 } from './folk_kit';
import { ring } from './anew_solid';

// --- stuffs, darkest first ---
const ANTLER = ramp7('#2a1c30', '#4e3c48', '#7e6a62', '#ab967c', '#d2c09e', '#eee2c6', '#fffcec');
const STAIN = ramp7('#1a0e22', '#34202e', '#58403c', '#84644c', '#ae8c66', '#d2b68c', '#f2e2bc');
const EYE = ramp7('#3a0c20', '#7a1c2c', '#c04a2c', '#f08a34', '#ffc04a', '#ffe68a', '#fffbe0');
const PITCH = ramp7('#06030c', '#06030c', '#0a0512', '#0e0818', '#120c1e', '#181026', '#20182e');
const COAT = ramp7('#080a1a', '#10162a', '#1c283c', '#2e3e50', '#485c66', '#6c8480', '#a4b8a8');
const LINING = ramp7('#14061a', '#280a20', '#440e28', '#681a2e', '#8e3036', '#b45448', '#dc8a6c');
const PAPER = ramp7('#1e1a30', '#383242', '#5a5258', '#827a74', '#aca28e', '#cec4a8', '#eee6c8');
const PAPER2 = ramp7('#180f22', '#302030', '#503a3c', '#745648', '#98765a', '#bc9872', '#e2c498');
const HIDE = ramp7('#140a1a', '#281622', '#44282c', '#683f34', '#8f6042', '#b88858', '#e0ba86');
const BOOT = ramp7('#08050f', '#130c1a', '#211626', '#352432', '#503a44', '#74585c', '#a48a84');
const HAND = ramp7('#1a1428', '#322a3c', '#564c54', '#80746c', '#aa9c88', '#cec2a8', '#eee6ce');
const BRASS = ramp7('#1e0c1c', '#3e1c22', '#6a3a26', '#9a662e', '#c8963e', '#ecc868', '#fff2b4');
const SHELL = ramp7('#05040e', '#0c0a1c', '#16142e', '#242444', '#3a3e62', '#646e94', '#c2d2e2');
const CHESTNUT = ramp7('#08040e', '#170a1a', '#2c1220', '#481c28', '#6e3030', '#a86246', '#f0be92');
const JAW = ramp7('#10040e', '#260a16', '#46121e', '#6e1e24', '#9a3a2e', '#ca6a48', '#ffc89a');
const LEAF = ramp7('#200a1a', '#48141e', '#7c2a20', '#b04e24', '#d88430', '#f4b848', '#ffe494');

// ------------------------------------------------------------------------------------------------------------------------------------------------ CAST ANTLER
export const ANTLER_CAN: Can = { w: 130, h: 110, ax: 68, ay: 74 };
/** A bent rod through places, rounded between them, thinner toward its point. */
const horn = (b: Folk, nm: string, m: number, ps: readonly V3[], r0: number, r1: number, n = 6, steps = 3, dk?: (i: number, j: number) => number): void => {
  const at = (k: number): V3 => { const x = clamp(k, 0, 1) * (ps.length - 1), i = Math.min(ps.length - 2, Math.floor(x)), f = x - i, p0 = ps[Math.max(0, i - 1)], p1 = ps[i], p2 = ps[i + 1], p3 = ps[Math.min(ps.length - 1, i + 2)]; return [0, 1, 2].map((a) => 0.5 * (2 * p1[a] + (p2[a] - p0[a]) * f + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * f * f + (3 * p1[a] - p0[a] - 3 * p2[a] + p3[a]) * f * f * f)) as unknown as V3; };
  const N = (ps.length - 1) * steps; rod(b, nm, m, Array.from({ length: N + 1 }, (_, i) => [at(i / N), mixn(r0, r1, (i / N) ** 1.25)] as [V3, number]), n, Z, 15, dk);
};
export const castAntler: Maker = () => {
  const b = new Folk(), M = b.m; b.fire = EYE;
  b.mat('horn', { ramp: ANTLER, gain: 1.45, lift: 0.1, edge: true, bold: 1.3, least: 1 });
  b.mat('root', { ramp: STAIN, gain: 1.4, lift: 0.0, edge: true, bold: 1.2 });
  b.mat('eye', { ramp: EYE, takes: 0, glows: true, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  b.mat('dark', { ramp: PITCH, takes: 0 });
  // (the beam, from its root back along and up; grooved)
  horn(b, 'beam', M.horn, [[13, 0, 19.4], [5, 1, 22.4], [-7, 2, 23.4], [-18, 2, 27], [-26, 1, 36], [-26, 0, 46]], 4.1, 2.0, 8, 3, (_i, k) => (k % 2 ? -0.08 : 0.05));
  // (the five points it stands on)
  horn(b, 'tine0', M.horn, [[9, 1, 21], [18, -9, 20.5], [23, -14, 10], [22, -15, 0]], 2.6, 0.6);
  horn(b, 'tine1', M.horn, [[6, 1, 22], [12, 13, 20], [16, 18, 10], [15, 19, 0]], 2.6, 0.6);
  horn(b, 'tine2', M.horn, [[-5, 2, 23.4], [-4, -12, 23], [-5, -20, 11], [-8, -22, 0]], 2.5, 0.6);
  horn(b, 'tine3', M.horn, [[-10, 2, 23.8], [-12, 15, 23], [-14, 22, 11], [-17, 24, 0]], 2.5, 0.6);
  horn(b, 'tine4', M.horn, [[-19, 2, 27.6], [-29, -7, 23], [-34, -11, 11], [-36, -12, 0]], 2.4, 0.6);
  // (its crown, three points, bent forward over it)
  horn(b, 'crown0', M.horn, [[-26, 0, 43], [-25, -2, 51], [-18, -6, 58], [-9, -9, 60]], 2.3, 0.5);
  horn(b, 'crown1', M.horn, [[-26, 1, 40], [-22, 6, 47], [-13, 11, 52], [-4, 13, 51]], 2.2, 0.5);
  horn(b, 'crown2', M.horn, [[-25, 1, 35], [-33, 4, 40], [-37, 7, 48], [-35, 9, 55]], 2.1, 0.5);
  // --- its root: a burred ring, and in the break an eye ---
  {
    const c: V3 = [15.4, -0.2, 18.6], w = norm([0.96, 0, 0.1]), a = sq(Z, w), e = cross(w, a), R = (d: number, r: number, f = 0): V3[] => Array.from({ length: 14 }, (_, j) => { const g = (j / 14) * 2 * Math.PI, k = r * (1 + (j % 2 ? f : -f)); return at3(at3(c, w, d), a, Math.cos(g) * k, e, Math.sin(g) * k); });
    b.loft('root', M.root, [R(-5, 4), R(-2.6, 5.6, 0.05), R(0, 8, 0.08), R(1.8, 7.8, 0.08), R(2.2, 6.2)], { cap: [true, true], dk: (i, j) => (j % 2 ? 0.07 : -0.08) + (i === 3 ? -0.08 : 0) });
    const ball = (d: number, r: number, t: number): void => { b.loft('eyeball', M.eye, [R(d, r), R(d + 0.15, 0.1)], {}); for (const q of b.tris.slice(-28)) (q as { uv: readonly number[] }).uv = [t, 0, t, 0, t, 0]; };
    ball(2.3, 6, 3); ball(2.6, 5, 5);
    const slit = (d: number, x: number, y: number): V3 => at3(at3(c, w, d), a, y, e, x);
    b.loft('slit', M.dark, [[slit(3, -0.4, 4.6), slit(3, 0.4, 4.6)], [slit(3, -1.5, 0), slit(3, 1.5, 0)], [slit(3, -0.4, -4.6), slit(3, 0.4, -4.6)]], { open: true, back: M.dark });
    b.glows.push({ a: at3(c, w, 4), b: at3(c, w, 5), r: 11, k: 0.7 });
  }
  return b;
};

// ------------------------------------------------------------------------------------------------------------------------------------------------ THE HOLLOW HUNTSMAN
export const HUNT_CAN: Can = { w: 140, h: 130, ax: 66, ay: 98 };
export const huntsman: Maker = () => {
  const b = new Folk(), M = b.m;
  b.mat('coat', { ramp: COAT, gain: 1.35, lift: -0.1, edge: true, whole: 5 });
  b.mat('lining', { ramp: LINING, gain: 1.1, lift: 0.0, whole: 3 });
  b.mat('hide', { ramp: HIDE, gain: 1.3, lift: 0.0, edge: true, whole: 2 });
  b.mat('boot', { ramp: BOOT, gain: 1.3, lift: 0.02, edge: true, whole: 3 });
  b.mat('hand', { ramp: HAND, gain: 1.3, lift: 0.06, least: 1 });
  b.mat('brass', { ramp: BRASS, gain: 1.4, lift: 0.06, least: 1, bold: 1.2 });
  b.mat('dark', { ramp: PITCH, takes: 0 });
  b.mat('button', { ramp: ANTLER, gain: 1.0, lift: 0.1, least: 3, bold: 1.4 });
  const NC: V3 = [5.6, 0, 66];
  // (paper laid on in scallops, each hanging over the one below it: a dark line under its round lower edge, every one in its own grey or buff)
  const SC = 4.1, AROUND = 4;
  const scales = (c: V3, k: number) => (_u: number, _v: number, t: number, p: V3): number | readonly [number, number] => {
    const g = (Math.atan2(p[1] - c[1], p[0] - c[0]) / (2 * Math.PI) + 0.5) * AROUND, h = (p[2] - c[2]) / (SC * k) + 20;
    for (let r = Math.floor(h) + 2; r > h - 3; r--) {
      const a = g + (r % 2) * 0.5 + hash(r, 3, 77) * 0.7, n = Math.floor(a), x = a - n - 0.5, low = r - 0.7 * (1 - 4 * x * x);
      if (h < low) continue;
      const d = h - low; return d < 0.3 ? [M.paper2, clamp(t - 1, 0, 6)] : ((r % 4) + 4) % 4 === 2 ? [M.paper2, clamp(t + 1, 0, 6)] : 0;
    }
    return 0;
  };
  b.mat('paper', { ramp: PAPER, gain: 1.3, lift: 0.08, least: 1, paint: scales(NC, 1) });
  b.mat('scrap', { ramp: PAPER, gain: 1.3, lift: 0.08, least: 1, paint: scales([0, 0, 0], 0.8) });
  b.mat('paper2', { ramp: PAPER2, gain: 1.3, lift: 0.06, least: 1 });
  b.mat('comb', { ramp: PAPER2, gain: 1.2, lift: -0.1 });
  // (the broken side: cells)
  b.mat('cells', { ramp: PAPER, gain: 1.0, lift: 0.1, paint: (_u, _v, t, p) => { const r = Math.round(p[0] / 2.1), y = p[1] / 2.1 + (r % 2) * 0.5; return Math.hypot(p[0] / 2.1 - r, y - Math.round(y)) < 0.34 ? 1 - t : 0; } });
  b.mat('wasp', { ramp: EYE, takes: 0, glows: true, bold: 1.6, paint: (u, _v, t) => clamp(Math.round(u), 0, 6) - t });
  b.mat('wing', { ramp: ANTLER, takes: 0, glows: true, bold: 1.2, paint: (_u, _v, t) => 5 - t });
  const pelvis: V3 = [-1, 0, 33], waist: V3 = [-0.5, 0, 38], chest: V3 = [2.5, 0, 48], neck: V3 = [4.5, 0, 53.5];
  // --- legs: tall boots ---
  for (const [S, hip, kn, an, yaw] of [['L', [0, 4, 32], [5, 6, 18], [4, 7.4, 3], 14], ['R', [-2, -4, 32], [-2.5, -6.6, 18], [-8, -8, 3], -22]] as [string, V3, V3, V3, number][]) {
    const F = turn(X, Z, yaw);
    rod(b, `thigh${S}`, M.hide, [[hip, 5, 4.8], [lerp3(hip, kn, 0.6), 4.8, 4.5], [kn, 3.8]], 8, F, 20);
    rod(b, `boot${S}`, M.boot, [[lerp3(hip, kn, 0.72), 5.2, 5], [lerp3(hip, kn, 0.84), 5.3, 5.1], [lerp3(hip, kn, 0.86), 4.4, 4.2], [lerp3(kn, an, 0.35), 4.2, 3.8], [lerp3(kn, an, 0.8), 2.9], [an, 3]], 8, F, 20, (i) => (i < 2 ? 0.08 : 0));
    foot(b, `foot${S}`, M.boot, an, yaw, 8.4, 3.6, 3.1, 4.8);
  }
  // --- his coat: to the shins behind, open before; the lining of old hunting red ---
  const e24 = (c: V3, w: number, t: number): V3[] => egg(c, X, Y, t, w, 14, 2.4, 0.5);
  b.loft('coat', M.coat, [e24(at3(pelvis, Z, -2), 9, 7), e24(waist, 8, 6), e24(lerp3(waist, chest, 0.5), 9.4, 6.8), e24(chest, 10.8, 7.2), e24(at3(chest, Z, 4.4), 9.4, 6), e24(neck, 5, 4.8)], { cap: [true, true] });
  b.loft('belt', M.hide, [e24(at3(waist, Z, -1.8), 9, 6.9), e24(at3(waist, Z, 1), 8.8, 6.8)], {});
  b.block('buckle', M.brass, at3(waist, X, 6.9, Z, -0.4), [0.5, 0, 0], [0, 1.8, 0], [0, 0, 1.5]);
  const tail = (k: number): V3[] => Array.from({ length: 15 }, (_, j) => { const g = mixn(34, 326, j / 14) * D, f = 1 + 0.07 * k * (j % 2 ? 1 : -1), r = mixn(1, 1.62, k), front = Math.cos(g) > 0.5 ? 1 : 0; return at3([mixn(-0.6, -2.8, k), 0, mixn(37, 11.5 + (j % 3) * 1.1 + front * 3, k)], X, Math.cos(g) * 7 * r * f, Y, Math.sin(g) * 9.2 * r * f); });
  b.loft('tails', M.coat, [tail(0), tail(0.35), tail(0.7), tail(1)], { open: true, back: M.lining, dk: (i, j) => (j % 2 ? 0.05 : -0.07) * (0.4 + i * 0.4) });
  for (const s of [1, -1]) b.loft(`lapel${s}`, M.lining, [[at3(neck, X, 4, Y, s * 1.2, Z, 1.5), at3(neck, X, 3.4, Y, s * 5.4, Z, 0.5)], [at3(chest, X, 7.5, Y, s * 0.5, Z, 1), at3(chest, X, 7.1, Y, s * 4.8, Z, 0)], [at3(waist, X, 6.9, Y, s * 0.2, Z, 3), at3(waist, X, 6.9, Y, s * 1, Z, 2.4)]], { open: true, back: M.lining });
  for (const k of [0.16, 0.42, 0.68]) b.ball('button', M.button, at3(lerp3(waist, chest, k), X, 7.1, Y, 3.2), [0.9, 0, 0], [0, 1, 0], [0, 0, 1], 3, 5);
  // (the strap over his right shoulder; at his left hip the horn that called the hounds)
  b.loft('strap', M.hide, ([[[1, -7.4, 54], [0, -0.2, 1]], [[8, -4.6, 50], [1, -0.3, 0.4]], [[10.4, 1, 45], [1, 0, 0]], [[8, 7.4, 39], [0.7, 0.7, 0]], [[1, 11, 35], [0, 1, 0]], [[-7.4, 6, 40], [-0.8, 0.5, 0]], [[-6.4, -3, 49], [-1, 0, 0.1]], [[1, -7.4, 54], [0, -0.2, 1]]] as [V3, V3][]).map(([p, w0], i, a) => { const w = norm(w0), t = norm(sub(a[Math.min(a.length - 1, i + 1)][0], a[Math.max(0, i - 1)][0])), e = norm(cross(t, w)); return [at3(p, e, -1.5), at3(p, w, 0.7), at3(p, e, 1.5)]; }), { open: true, back: M.hide });
  horn(b, 'huntinghorn', M.button, [[7.5, 12.6, 35.5], [3.6, 13.2, 31.6], [-1.6, 13.4, 31.2], [-5.6, 13.2, 34]], 0.8, 2.4, 7);
  // --- arms: the left one out before him, its hand open: they fly where he points; the right one down, a piece of the nest in it ---
  for (const [S, sh, ha, pole] of [['L', [2, 10, 51], [17, 21, 45], [-0.3, 0.4, -1]], ['R', [1, -10, 51], [1, -21.5, 31], [-1, -0.4, 0]]] as [string, V3, V3, V3][]) {
    const el = bend(sh, ha, 13.5, 13.5, pole), ref = norm(sub(el, lerp3(sh, ha, 0.5)));
    b.loft(`sleeve${S}`, M.coat, along([{ p: at3(sh, Z, 1.4), x: 3.6, y: 3.6 }, { p: lerp3(sh, el, 0.3), x: 4.9, y: 4.7 }, { p: el, x: 4, y: 3.9 }, { p: lerp3(el, ha, 0.5), x: 3.7, y: 3.6 }, { p: lerp3(el, ha, 0.74), x: 3.9, y: 3.8 }], ref, 8, 20), { cap: [true, true] });
    b.loft(`cuff${S}`, M.lining, along([{ p: lerp3(el, ha, 0.58), x: 4.3, y: 4.2 }, { p: lerp3(el, ha, 0.8), x: 4.7, y: 4.6 }, { p: lerp3(el, ha, 0.81), x: 3, y: 3 }], ref, 8, 20), { cap: [true, true] });
    const f = norm(sub(ha, el));
    if (S === 'L') {
      const l = sq(Y, f), n = cross(f, l);
      rod(b, 'wristL', M.hand, [[at3(ha, f, -3.6), 2], [at3(ha, f, -1), 1.9, 2.4]], 7, l);
      b.loft('palmL', M.hand, along([{ p: at3(ha, f, -1.6), x: 2.2, y: 1.4 }, { p: at3(ha, f, 1), x: 2.9, y: 1.5 }, { p: at3(ha, f, 2.6), x: 2.8, y: 1.3 }], l, 7), { cap: [true, true] });
      for (let i = 0; i < 4; i++) rod(b, `fingerL${i}`, M.hand, [[at3(ha, f, 2.2, l, (i - 1.5) * 1.5), 0.85], [at3(ha, f, 5.2, l, (i - 1.5) * 2, n, 0.5), 0.8], [at3(ha, f, 7.6 - Math.abs(i - 1.5) * 0.6, l, (i - 1.5) * 2.3, n, 0), 0.45]], 5, l);
      rod(b, 'thumbL', M.hand, [[at3(ha, l, -2.2), 0.95], [at3(ha, f, 2, l, -4.2, n, 0.8), 0.8], [at3(ha, f, 3.8, l, -4.8, n, 1.2), 0.5]], 5, f);
    } else {
      grip(b, 'handR', M.hand, ha, norm([0.2, 1, 0.1]), sub(el, ha), 1.2, 0.95);
      // (the piece: a lump of torn paper, cells showing on its broken side)
      const c: V3 = add(ha, [3.4, -1.6, -4.4]), lump = (u: number, r: number, s: number): V3[] => Array.from({ length: 9 }, (_, j) => { const g = (j / 9) * 2 * Math.PI, k = r * (0.84 + 0.3 * hash(j, s, 31)); return at3(c, X, Math.cos(g) * k, Y, Math.sin(g) * k * 0.86, Z, u); });
      b.loft('piece', M.scrap, [lump(-5.4, 2.2, 1), lump(-3, 5.2, 2), lump(0.6, 6, 3), lump(3.6, 4.4, 4)], { cap: [true, false] });
      b.loft('pieceTop', M.cells, [lump(3.6, 4.4, 4), lump(3.4, 1, 4)], { cap: [false, true] });
    }
  }
  // --- THE NEST in place of his head: paper in overlapping bands, each with a scalloped lower edge; broad above, grown down over his collar and out on his left shoulder; one hole in front ---
  {
    const t = norm([0.1, 0.05, 1]), a = sq(X, t), R = (u: number, r: number, o = 0, l = 0): V3[] => Array.from({ length: 18 }, (_, j) => { const g = (j / 18) * 2 * Math.PI, k = r * (1 + 0.045 * Math.sin(g * 2 + u * 0.3) + 0.03 * Math.sin(g * 3 - u * 0.5)); return at3(at3(NC, t, u, Y, l), a, Math.cos(g) * k + o, Y, Math.sin(g) * k * 1.03); });
    b.loft('nest', M.paper, [R(-15.5, 7.4, -1.6, 0.8), R(-13.4, 10.2, -1, 1), R(-9, 12, -0.4, 0.8), R(-3.5, 12.9, 0, 0.4), R(2.5, 12.6), R(8, 11.4, 0, -0.2), R(12.6, 9.4, -0.3, -0.4), R(16, 6.6, -0.7, -0.6), R(18, 3.6, -1, -0.8), R(18.7, 0.8, -1.2, -0.9)], { cap: [true, true] });
    b.loft('nestS', M.scrap, [[-9, 3.4, 1.8], [-6, 5.4, 3.6], [-1, 6, 4.4], [4, 4.8, 3.6], [6.5, 2, 1.6]].map(([d, w, h]) => egg([1.2, 12 + d * 0.74, 53.6 - d * 0.4], X, norm([0, 0.4, 1]), w, h, 10)), { cap: [true, true] });
    // (the hole: a lip of paper round the dark)
    const hc = at3(NC, t, -2.6, a, 12.8, Y, 0.4), hw = norm([1, 0, 0.1]), ha = sq(Z, hw), he = cross(hw, ha), H = (d: number, r: number): V3[] => ring(at3(hc, hw, d), mul(ha, r * 0.9), mul(he, r), 10);
    b.loft('lip', M.comb, [H(-1.8, 5), H(0.6, 4.6), H(0.7, 3.5)], { dk: () => 0.02 }); b.loft('hole', M.dark, [H(0.5, 3.7), H(0.5, 0.1)], { back: M.dark });
  }
  // --- hornets: round the nest, and out along his arm ---
  for (const [i, [p0, w0]] of ([[[21, 5, 57], [1, 0.2, 0]], [[23, 14, 53], [1, 0.4, -0.3]], [[27, 25, 48], [1, 0.3, 0]], [[8, -21, 58], [0.4, -1, 0.2]], [[2, -15, 71], [-1, -0.4, 0]], [[-10, 5, 74], [-0.5, 1, 0.3]], [[10, 15, 70], [0.3, 1, 0]], [[31, 21, 54], [1, 0.3, 0.3]], [[9, -27, 31], [1, -0.4, 0.2]], [[-2, -31, 37], [-0.4, -1, 0]], [[27, 10, 68], [1, 0.4, 0.3]], [[27, 7, 62], [1, 0.5, -0.4]], [[-14, -6, 80], [-1, 0, 0.2]], [[6, 18, 84], [0.2, 1, 0]], [[35, 31, 51], [1, 0.3, 0]], [[33, 27, 44], [1, 0.2, 0]]] as [V3, V3][]).entries()) {
    const w = norm(w0), e = norm(cross(Z, w)), sec = (d: number, r: number): V3[] => ring(at3(p0, w, d), mul(e, r), mul(cross(w, e), r), 4, undefined, 45);
    b.loft(`hornet${i}`, M.wasp, [sec(-2.4, 0.3), sec(-1, 1), sec(0.3, 0.7), sec(1.4, 0.9), sec(1.9, 0.3)], { cap: [true, true] });
    for (const q of b.tris.slice(-40)) { const mid = dot(sub(q.p[0], p0), w), v = mid < -1.2 ? 5 : mid < 0 ? 4 : 1; (q as { uv: readonly number[] }).uv = [v, 0, v, 0, v, 0]; }
    for (const s of [1, -1]) b.tri(`wing${i}`, M.wing, at3(p0, w, 0.4, Z, 0.6), at3(p0, w, -1.4, e, s * 1.9, Z, 1.8), at3(p0, w, 0.2, e, s * 1.7, Z, 1.6), 0, M.wing);
  }
  return b;
};

// ------------------------------------------------------------------------------------------------------------------------------------------------ STAG BEETLE
export const BEETLE_CAN: Can = { w: 260, h: 190, ax: 124, ay: 120 };
export const beetle: Maker = () => {
  const b = new Folk(), M = b.m; b.fire = EYE;
  b.mat('shell', { ramp: CHESTNUT, gain: 1.45, lift: -0.06, gloss: 0.955, shine: 2, edge: true, whole: 5 });
  b.mat('plate', { ramp: SHELL, gain: 1.35, lift: -0.02, gloss: 0.965, shine: 2, edge: true, whole: 3 });
  b.mat('belly', { ramp: JAW, gain: 1.0, lift: -0.3, whole: 3 });
  b.mat('jaw', { ramp: JAW, gain: 1.45, lift: 0.0, gloss: 0.95, shine: 2, edge: true, least: 1 });
  b.mat('leg', { ramp: SHELL, gain: 1.4, lift: -0.12, edge: true, bold: 1.2 });
  b.mat('hair', { ramp: BRASS, gain: 1.1, lift: -0.08, whole: 2 });
  b.mat('leaf', { ramp: LEAF, gain: 1.0, lift: 0.0, whole: 2 });
  b.mat('eye', { ramp: EYE, takes: 0, glows: true, paint: (_u, _v, t) => 4 - t });
  b.mat('dark', { ramp: PITCH, takes: 0 });
  // (its body, raised before: forward and up in it)
  const F = norm([1, 0, 0.2]), U = norm([-0.2, 0, 1]), O: V3 = [-4, 0, 25], P = (f: number, l: number, u: number): V3 => at3(O, F, f, Y, l, U, u);
  /** Half a round of a back: from its left edge over the top to its right one. */
  const back = (f: number, w: number, h: number, u0: number, n = 11, e = 2.2, from = 0, to = 180): V3[] => Array.from({ length: n }, (_, j) => { const g = mixn(from, to, j / (n - 1)) * D, C = Math.cos(g), s = Math.sin(g), r = (Math.abs(C) ** e + Math.abs(s) ** e) ** (-1 / e); return P(f, C * r * w, u0 + s * r * h); });
  // --- below ---
  b.loft('belly', M.belly, [[-44, 3, 2], [-36, 13, 7], [-20, 18, 10], [0, 17, 10], [14, 14, 8], [20, 8, 5]].map(([f, w, h]) => egg(P(f, 0, -1), Y, U, w, h, 12)), { cap: [true, true], dk: (i) => (i % 2 ? -0.1 : 0.02) });
  // --- THE WING CASES: two, a fine dark line between them, ribbed along ---
  for (const s of [1, -1]) {
    const rows: [number, number, number][] = [[2, 17.5, 12.5], [-4, 20.5, 15.5], [-16, 21.6, 16.8], [-28, 19.4, 15], [-38, 14, 11], [-45, 6.6, 6], [-47.4, 1.6, 2]];
    b.loft(`case${s}`, M.shell, rows.map(([f, w, h]) => { const R = back(f, w, h, -1, 7, 2.1, 0, 88).map((p) => (s > 0 ? p : at3(p, Y, -2 * p[1]))); return s > 0 ? R : R.reverse(); }), { open: true, back: M.dark, dk: (_i, j) => { const k = s > 0 ? j : 5 - j; return [-0.02, 0.05, -0.04, 0.05, -0.03, 0.06][k]; } });
    b.loft(`rim${s}`, M.leg, rows.map(([f, w]) => [P(f, s * (w + 0.9), -1.6), P(f, s * (w + 1), 0.4), P(f, s * (w - 0.6), 1.2)]), { open: true, back: M.leg });
  }
  // --- its shield, and the fringe of short gold hair under its edge ---
  b.loft('fringe', M.hair, [back(3, 17.4, 12.2, -1, 13), back(5.5, 16.4, 11, -1, 13)], { open: true, dk: (_i, j) => (j % 2 ? -0.08 : 0.06) });
  b.loft('shield', M.plate, [back(21.4, 15, 8, -2, 9), back(19, 19, 12, -2, 9), back(13, 21.6, 14.8, -2, 9), back(6, 20.5, 14.4, -2, 9), back(4.6, 17, 11.6, -1.4, 9)], { open: true, back: M.dark, dk: (i, j) => [-0.06, 0.02, 0, 0.06][i] + (j === 3 || j === 4 ? 0.04 : 0) });
  // --- its head: broad, flat, a raised ledge over each eye ---
  const box = (f: number, w: number, h: number, u: number): V3[] => egg(P(f, 0, u), Y, U, w, h, 12, 3);
  b.loft('head', M.plate, [box(18, 11, 5, 1), box(22, 16, 6.4, 1.6), box(28, 17.4, 6.6, 2.4), box(33, 14, 5.2, 2.4), box(36, 8, 3.4, 1.6)], { cap: [true, true], dk: (i) => [0, 0.03, 0, -0.05][i] });
  for (const s of [1, -1]) {
    b.loft(`ledge${s}`, M.plate, along([{ p: P(21, s * 15.5, 6), x: 2, y: 2 }, { p: P(27, s * 15.6, 8.6), x: 2.6, y: 2.6 }, { p: P(33, s * 10, 8.4), x: 2.2, y: 2.2 }, { p: P(35, s * 3, 6.6), x: 1.4, y: 1.4 }], U, 6), { cap: [true, true], dk: () => 0.06 });
    b.ball(`eye${s}`, M.eye, P(29, s * 16.8, 2.8), mul(F, 2.6), mul(Y, 1.7), mul(U, 2.3), 4, 7);
    // (feelers: bent once, a small comb at the end)
    rod(b, `feeler${s}`, M.leg, [[P(34, s * 10, 1), 1.0], [P(42, s * 18, 3), 0.9], [P(50, s * 17, 0), 0.9]], 5, U);
    b.loft(`comb${s}`, M.hair, [[P(49, s * 17, 1), P(49, s * 17, -2)], [P(54, s * 15.4, 1), P(54, s * 15.4, -3.4)]], { open: true, back: M.hair });
  }
  // --- THE JAWS: out, up and together again, a great tooth inside each and a forked end, as antlers are ---
  for (const s of [1, -1]) {
    const Q = (f: number, l: number, u: number): V3 => P(f, s * l, u);
    horn(b, `jaw${s}`, M.jaw, [Q(33, 7, 2), Q(42, 15, 5), Q(50, 21.5, 16), Q(54, 21, 31), Q(56, 13.5, 43), Q(59, 5, 49)], 5, 0.9, 8, 3);
    horn(b, `tooth${s}`, M.jaw, [Q(52, 21.4, 23), Q(54, 14, 26), Q(55, 7, 26.5)], 3, 0.6, 6);
    horn(b, `fork${s}`, M.jaw, [Q(54.6, 19, 35), Q(57, 21.6, 43), Q(61, 20, 51)], 2.6, 0.6, 6);
    horn(b, `tooth2${s}`, M.jaw, [Q(44, 16.4, 7.4), Q(48, 11.4, 9), Q(50, 8, 9)], 2.2, 0.7, 6);
  }
  // --- SIX LEGS: up to the knee, down to the floor, a hooked foot; spines on the shin ---
  for (const s of [1, -1]) for (const [i, [hf, kf, kl, ku, ff, fl]] of ([[13, 23, 29, 29, 32, 39], [-2, -4, 34, 30, -7, 45], [-15, -30, 29, 27, -45, 37]] as [number, number, number, number, number, number][]).entries()) {
    const hip = P(hf, s * 11, -6), kn: V3 = [O[0] + kf, s * kl, ku], ft: V3 = [O[0] + ff, s * fl, 1.2], dir = norm(sub([ft[0], ft[1], 0], [kn[0], kn[1], 0]), X);
    rod(b, `femur${s}${i}`, M.leg, [[hip, 3], [lerp3(hip, kn, 0.5), 3.9, 3], [kn, 2.5]], 7, Z, 0);
    b.ball(`knee${s}${i}`, M.leg, kn, [2.8, 0, 0], [0, 2.8, 0], [0, 0, 2.8], 4, 7, 0.06);
    rod(b, `tibia${s}${i}`, M.leg, [[kn, 2.1], [lerp3(kn, ft, 0.6), 2.4, 2], [lerp3(kn, ft, 0.94), 1.7]], 6, dir);
    for (const k of [0.45, 0.72]) { const p = lerp3(kn, ft, k); rod(b, `spine${s}${i}`, M.leg, [[p, 1.2], [at3(p, dir, 4, Z, -1), 0.3]], 4, Z); }
    rod(b, `foot${s}${i}`, M.leg, [[lerp3(kn, ft, 0.9), 1.4], [at3(ft, dir, 2, Z, 0.2), 1.3], [at3(ft, dir, 8, Z, 0.4), 1.1], [at3(ft, dir, 11, Z, -0.6), 0.5]], 5, Z);
  }
  // --- a few leaves have settled on it ---
  for (const [f, l, u, a] of [[-26, -9, 14.6, 30], [-33, 5, 12.6, 100], [14, -8, 12.6, 200]] as [number, number, number, number][]) {
    const c = P(f, l, u), d = norm(at3(mul(F, Math.cos(a * D)), Y, Math.sin(a * D))), e = cross(U, d), q = (x: number, y: number): V3 => at3(c, d, x, e, y, U, 0.6 + Math.abs(y) * 0.2);
    b.loft(`leaf${f}`, M.leaf, [[q(-3.6, -0.3), q(-3.6, 0.3)], [q(-1, -2.1), q(-1, 2.1)], [q(1.2, -1.8), q(1.2, 1.8)], [q(4, -0.2), q(4, 0.2)]], { open: true, back: M.leaf });
  }
  return b;
};

export const WOODFOLK = {
  antler: { make: sized(castAntler, 0.82), can: ANTLER_CAN },
  huntsman: { make: huntsman, can: HUNT_CAN },
  beetle: { make: sized(beetle, 0.88), can: BEETLE_CAN },
} as const;
