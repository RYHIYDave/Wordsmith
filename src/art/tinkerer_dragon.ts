// THE TINKERER'S CLOCKWORK DRAGON (25 Dec 2026, the owner of her rockets: “And can we fantasy up the rockets?  They're just like straight up missiles”): out of the same
// workshop as her roller and her turrets (art/tinkerer_machines.ts): denim-blue plates laid over each other like scales, chipped to the steel; copper jaws that snap; two horns
// of spring steel bent back; short wings of copper ribs with sailcloth between them in her own rust red; a wind-up key that turns in its back; cyan eyes, a cyan ember seen
// between the plates of its belly; and where a tail would be the pipe that spits its fire. One unit is one dot; x the way it flies, y to its left, z up.
import { ramp7, ring } from './anew_solid';
import { P, Shop, at3, frame } from './tinkerer_machines';
import type { F3 } from './tinkerer_machines';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
export const SAIL = ramp7('#260a2c', '#470f32', '#701834', '#9a2432', '#bc3430', '#d84c36', '#f08058');
const BRASS = ramp7('#2a1230', '#54262c', '#86501e', '#bc8424', '#e6b640', '#fbe084', '#fffbe0');
const HORN = ramp7('#1f1b46', '#3a3870', '#62659c', '#8e94c4', '#b8c0e0', '#dde4f4', '#fffdf4');
const HOT = ramp7('#5a1420', '#96221a', '#e84a14', '#ff8a1e', '#ffc23a', '#ffe98a', '#fffbe6');
const EMBER = ramp7('#0a3450', '#0c6484', '#14a0ba', '#2cd0de', '#74f0f0', '#c8fff8', '#ffffff');
const MAW = ramp7('#120816', '#200c1e', '#341224', '#4c1a28', '#6a2630', '#8a3a3a', '#aa5a4c');

export interface DragonPose {
  yaw: number; /** nose up (degrees) */ pitch: number; /** its left side up */ roll: number;
  /** 0 shut close to its sides, 1 spread; how high they stand (degrees); swept back (degrees). */
  open: number; raise: number; sweep: number;
  /** 0 shut, 1 wide; the key's turn (degrees); the pipe's mouth burning. */
  jaw: number; key: number; fire: number;
  /** Its neck: raised or stretched out (1: up in a bow, 0: straight ahead). */
  neck: number;
  /** Eyes: 0 dark, 1 burning. */
  eyes?: number;
  /** Its head turned to its left by this many degrees; only the head (as it sits in the rack). */
  look?: number; only?: 'head' | 'all';
}
const sq = (v: V3, w: V3, or: V3 = [1, 0, 0]): V3 => norm(sub(v, mul(w, dot(v, w))), or);

/** ITS HEAD at `H` (its middle, the way it looks). `k`: larger than in flight. */
export function head(s: Shop, H: F3, jaw: number, eyes = 1, k = 1.2, hk = 1): void {
  const Q = (x: number, y: number, z: number): V3 => P(H, x * k, y * k, z * k), b = s.b;
  // (a cross piece of the skull: broad at the brow, flat above, narrow at the chin)
  const cut = (x: number, w: number, up: number, dn: number, z = 0): V3[] => [[w * 0.55, up], [w, up * 0.42], [w * 0.92, -dn * 0.55], [w * 0.5, -dn], [-w * 0.5, -dn], [-w * 0.92, -dn * 0.55], [-w, up * 0.42], [-w * 0.55, up]].map(([y, q]) => Q(x, y, z + q));
  const blue = s.enamel(0.0001, 0.0001, 0.03), blue2 = s.enamel(0.0001, 0.0001, 0.1);
  b.loft('skull', blue, [cut(-4.6, 2.3, 2.2, 2.0, 0.6), cut(-2.6, 3.9, 3.5, 2.6, 0.5), cut(1.2, 4.0, 3.2, 1.9, 0.4), cut(3.4, 3.1, 2.3, 1.2, 0.2)], { cap: [true, true] });
  const bone = b.stuff({ ramp: HORN, gain: 1.5, lift: -0.04, steps: [1, 2, 2, 3, 4, 5, 6], seam: 0.4, bold: 1.5, whole: 2, takes: 0 });
  // (its upper jaw: a copper beak, hooked at the end)
  b.loft('beak', s.copper, [cut(2.2, 3.3, 2.0, 0.9, 0), cut(5.6, 2.7, 1.8, 0.9, -0.1), cut(8.6, 2.2, 1.7, 0.9, -0.3), cut(10.6, 1.3, 0.9, 2.1, -0.5)], { cap: [true, true] });
  // (nostrils: two dark dots; the ridge between them)
  b.block('nose', s.copper, Q(8.4, 0, 1.7), mul(H.f, 1.5 * k), mul(H.l, 1.1 * k), mul(H.u, 0.7 * k), 0.08);
  // (its lower jaw on a pin at its ear, a scoop of copper with steel teeth)
  const g = -(4 + 40 * jaw) * D, jf = at3([0, 0, 0], H.f, Math.cos(g), H.u, Math.sin(g)), ju = cross(jf, H.l), pin = Q(-0.8, 0, -1.7), J: F3 = { c: pin, f: jf, l: H.l, u: ju }, q = (x: number, y: number, z: number): V3 => P(J, x * k, y * k, z * k);
  const jc = (x: number, w: number, h: number): V3[] => [q(x, w, 0.1), q(x, w * 0.8, -h), q(x, -w * 0.8, -h), q(x, -w, 0.1)];
  const maw = b.stuff({ ramp: MAW, gain: 1, lift: 0, seam: 0.3, takes: 0, paint: () => 0 });
  b.loft('jaw', s.copper, [jc(-0.6, 3.0, 1.7), jc(4.4, 2.8, 1.9), jc(8.2, 2.0, 1.7), jc(10, 1.0, 0.9)], { cap: [true, true] });
  if (jaw > 0.12) {
    b.quad('maw', maw, q(0.4, 2.3, 0.3), q(8.6, 1.4, 0.3), q(8.6, -1.4, 0.3), q(0.4, -2.3, 0.3));
    b.quad('gorge', maw, q(1.2, 2.2, 0.2), Q(1.4, 2.4, -1), Q(1.4, -2.4, -1), q(1.2, -2.2, 0.2));
  }
  const tooth = (n: string, c: V3, x: V3, w: number, d: V3): void => { b.tri(n, s.teeth, at3(c, x, w), at3(c, x, -w), add(c, d)); b.tri(n, s.teeth, at3(c, H.l, w * 0.7), at3(c, H.l, -w * 0.7), add(c, d)); };
  for (const e of [1, -1]) {
    for (const [i, x] of [4.2, 7.0].entries()) tooth(`tu${e}${i}`, Q(x, e * (2.55 - 0.18 * (x - 4)), -0.7), H.f, 1.0 * k, mul(H.u, -(i ? 2.3 : 1.8) * k));
    if (jaw > 0.12) for (const [i, x] of [5.6, 8.2].entries()) tooth(`tl${e}${i}`, q(x, e * (2.3 - 0.2 * (x - 5)), 0.1), jf, 0.9 * k, mul(ju, 1.9 * k));
    // (its eye, long and slanting, under a brow of plate that comes down over it)
    const ey = b.stuff({ ramp: eyes > 0.5 ? EMBER : s.b.stuffs[s.guts].ramp, takes: 0, glows: eyes > 0.5, bold: 1.7, seam: 0.2, paint: (_u, _v, t) => (eyes > 0.5 ? 4 : 1) - t });
    b.loft('socket' + e, maw, [[Q(-2.0, e * 3.7, 2.9), Q(-2.0, e * 4.5, 0.9), Q(-2.0, e * 3.7, -1.6)], [Q(1.6, e * 3.5, 2.5), Q(1.6, e * 4.35, 0.6), Q(1.6, e * 3.6, -1.9)], [Q(5.0, e * 2.5, 1.2), Q(5.0, e * 3.05, 0.2), Q(5.0, e * 2.7, -1.2)]], { cap: [true, true] });
    b.loft('eye' + e, ey, [[Q(-0.4, e * 4.3, 1.7), Q(-0.4, e * 5.1, 0.8), Q(-0.4, e * 4.3, -0.2)], [Q(1.7, e * 4.1, 1.5), Q(1.7, e * 4.95, 0.5), Q(1.7, e * 4.1, -0.6)], [Q(3.6, e * 3.2, 0.9), Q(3.6, e * 3.8, 0.2), Q(3.6, e * 3.3, -0.3)]], { cap: [true, true] });
    b.loft('brow' + e, blue2, [[Q(-3.4, e * 3.0, 3.9), Q(-3.6, e * 4.8, 3.4), Q(-3.2, e * 3.2, 2.6)], [Q(0.8, e * 3.0, 3.6), Q(1.0, e * 4.5, 2.5), Q(1.0, e * 3.0, 2.3)], [Q(4.6, e * 1.8, 2.0), Q(4.6, e * 3.0, 1.2), Q(4.4, e * 1.8, 1.2)]], { cap: [true, true] });
    // (its horn: spring steel, up, out and back in one bow)
    const h = [[-2.0, 2.3, 2.8], [-4.6, 3.6, 5.6], [-7.8, 4.7, 7.6], [-11.0, 5.0, 8.4]].map(([x, y, z]) => Q(-2 + (x + 2) * hk, (2.3 + (y - 2.3) * hk) * e, 2.8 + (z - 2.8) * hk)), R = [1.4, 1.2, 0.85, 0.3];
    b.loft('horn' + e, bone, h.map((v, i) => { const d = norm(sub(h[Math.min(3, i + 1)], h[Math.max(0, i - 1)])), X = sq(H.u, d); return ring(v, mul(X, R[i] * k), mul(cross(d, X), R[i] * k), 5); }), { cap: [true, true] });
    // (the pin its jaw turns on)
    b.ball('hinge' + e, s.copper, Q(-1.0, e * 3.3, -1.6), mul(H.f, 1.5 * k), mul(H.l, 1.1 * k), mul(H.u, 1.5 * k), 4, 6);
  }
  if (eyes > 0.5) b.glows.push({ a: Q(3, 3.6, 0.6), b: Q(3, -3.6, 0.6), r: 4.5 * k, k: 0.45 });
}

/** ONE WING: `e` 1 its left, -1 its right. */
function wing(s: Shop, F: F3, e: number, q: DragonPose): void {
  const b = s.b, o = q.open, cloth = (dk: number): number => b.stuff({ ramp: SAIL, gain: 1.25, lift: -0.02 + dk, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.35, whole: 3, takes: 0 });
  const w = (raise: number, back: number): V3 => { const r = raise * D, a = back * D, out = at3([0, 0, 0], F.l, e * Math.cos(r), F.u, Math.sin(r)); return at3([0, 0, 0], out, Math.cos(a), F.f, -Math.sin(a)); };
  const root = P(F, 4.2, e * 3.3, 3.0), hip = P(F, -5.4, e * 3.0, 2.4);
  const elbow = at3(root, w(q.raise + 24 * o, q.sweep * 0.75 + (1 - o) * 40), 5.6), wrist = at3(elbow, w(q.raise + 6 * o, q.sweep * 0.55 - 26 * o + (1 - o) * 46), 7.2);
  const T = ([[6, 17.5], [40, 16], [74, 12.5]] as const).map(([a, l], i) => at3(wrist, w(q.raise - 14 * o * (0.6 + 0.4 * i), Math.min(97, q.sweep + a * o + (1 - o) * (56 + 3 * i))), l * (0.86 + 0.14 * o)));
  const rib = (n: string, a: V3, z: V3, ra: number, rz: number): void => { const d = norm(sub(z, a)), X = sq(F.u, d, F.f), Y = cross(d, X); b.loft(n, s.copper, [ring(a, mul(X, ra), mul(Y, ra), 5), ring(z, mul(X, rz), mul(Y, rz), 5)], { cap: [true, true] }); };
  rib('arm' + e, root, elbow, 1.6, 1.35); rib('fore' + e, elbow, wrist, 1.35, 1.2);
  T.forEach((t, i) => rib(`rib${e}${i}`, wrist, t, 0.95, 0.5));
  b.ball('wj' + e, s.teeth, at3(wrist, F.f, 0.8 * o), [1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.5], 4, 6);
  // (the sailcloth: three gores, each cut hollow between its ribs, sewn along the bones)
  const low = (p: V3): V3 => at3(p, F.u, -0.35), into = (a: V3, z: V3, k: number): V3 => { const m = lerp3(a, z, 0.5); return add(m, mul(sub(wrist, m), k)); };
  const gore = (n: string, a: V3, z: V3, dk: number, k = 0.24): void => { const m = low(into(a, z, k)), c = cloth(dk); b.tri(n, c, low(wrist), low(a), m); b.tri(n, c, low(wrist), m, low(z)); };
  gore('sailA' + e, T[0], T[1], 0.07); gore('sailB' + e, T[1], T[2], -0.03);
  const c = cloth(0.02), m = low(into(T[2], hip, 0.2));
  b.tri('sailC' + e, c, low(wrist), low(T[2]), m); b.tri('sailC' + e, c, low(wrist), m, low(elbow)); b.tri('sailD' + e, cloth(-0.08), low(elbow), m, low(hip)); b.tri('sailD' + e, cloth(-0.08), low(elbow), low(hip), low(root));
}

export function dragon(q: DragonPose, c: V3 = [0, 0, 0]): Shop {
  const s = new Shop(), b = s.b, F = frame(c, q.yaw, -q.pitch, q.roll), n = q.neck;
  // ---- its body: a core that burns, and four plates over it, each laid over the next like a scale, open under the belly
  const core = b.stuff({ ramp: EMBER, takes: 0, glows: true, seam: 0.25, paint: (_u, _v, t) => 3 - t });
  const R = (x: number): number => (x > 2 ? 4.7 - 0.12 * (x - 2) ** 2 : 4.7 - 0.021 * (2 - x) ** 2), mid = (x: number): number => (x < -6 ? -0.05 * (x + 6) ** 2 * 0.5 : 0);
  const rg = (x: number, k: number, m = 10): V3[] => ring(P(F, x, 0, mid(x)), mul(F.l, R(x) * k), mul(F.u, R(x) * k * 0.95), m, undefined, 18);
  b.loft('core', core, [rg(5.5, 0.6), rg(3, 0.86), rg(-5, 0.86), rg(-9, 0.8)], { cap: [true, true] });
  const plate = (i: number, x0: number, x1: number): void => {
    const m = s.enamel(0.16, 0.1, 0.03 - 0.02 * i), at = (x: number, k: number): V3[] => Array.from({ length: 9 }, (_, j) => { const a = (-56 + (292 * j) / 8) * D; return P(F, x, Math.cos(a) * R(x) * k, mid(x) + Math.sin(a) * R(x) * k * 0.95); });
    b.loft('scale' + i, m, [at(x0, 0.92), at((x0 + x1) / 2, 1.1), at(x1, 1.32)], { open: true });
  };
  plate(3, -5.6, -10.4); plate(2, -2.2, -7.0); plate(1, 1.4, -3.4); plate(0, 5.8, 0.4);
  // (belly bands of copper across the opening: the ember shows between them)
  for (const [i, x] of [4.2, 0.4, -3.4, -7.2].entries()) b.loft('band' + i, s.copper, [x + 0.75, x - 0.75].map((v) => Array.from({ length: 5 }, (_, j) => { const a = (-150 + 30 * j) * D; return P(F, v, Math.cos(a) * R(x) * 1.06, mid(x) + Math.sin(a) * R(x)); })), { open: true });
  // ---- its tail: three rings, each in the next, and the pipe
  const tl = (x: number): V3 => P(F, x, 0, -0.03 * (x + 6) ** 2 * 0.6), pipe = (nm: string, m: number, x0: number, x1: number, r0: number, r1: number): void => s.pipe(nm, m, tl(x0), tl(x1), r0, r1, 8, F.u);
  pipe('tail0', s.guts, -8.4, -13.6, 2.9, 2.2); pipe('tail1', s.enamel(0.0001, 0.0001), -9.8, -12.0, 3.3, 3.0);
  const e0 = tl(-12.6), e1 = tl(-16), tw = norm(sub(e1, e0)), tx = sq(F.u, tw), ty = cross(tw, tx), lip = (k: number, z: number): V3[] => ring(at3(e0, tw, z), mul(tx, k), mul(ty, k), 9);
  b.loft('pipe', s.copper, [lip(2.1, 0), lip(2.6, 1.6), lip(3.5, 3.4)], {}); b.loft('lip', s.steel, [lip(3.5, 3.2), lip(3.7, 4.4), lip(2.7, 4.5)], {});
  const hot = b.stuff({ ramp: q.fire > 0 ? HOT : b.stuffs[s.guts].ramp, takes: 0, glows: q.fire > 0, seam: 0.2, paint: (_u, _v, t) => (q.fire > 0 ? 4 : 0) - t });
  b.loft('throat', hot, [lip(2.7, 4.2), lip(0.1, 3.0)], {});
  // ---- the key in its back
  const kz = P(F, -3.0, 0, 4.4), ka = q.key * D, kx = at3([0, 0, 0], F.f, Math.cos(ka), F.l, Math.sin(ka));
  const brass = b.stuff({ ramp: BRASS, gain: 1.5, lift: 0.0, steps: [1, 1, 2, 3, 4, 4, 5], seam: 0.4, bold: 1.3, whole: 2, takes: 0 });
  s.pipe('stem', brass, kz, at3(kz, F.u, 5), 1.0, 1.0, 6, F.f);
  for (const e of [1, -1]) {
    const m = at3(at3(kz, F.u, 6.4), kx, e * 2.8), th = cross(kx, F.u);
    b.loft('bow' + e, brass, [0.7, -0.7].map((z) => ring(at3(m, th, z), mul(kx, 2.7), mul(F.u, 2.3), 7)), { cap: [true, true] });
    b.loft('eyelet' + e, s.guts, [0.8, -0.8].map((z) => ring(at3(m, th, z), mul(kx, 1.0), mul(F.u, 0.7), 5)), { cap: [true, true] });
  }
  // ---- its neck and its head
  const n0 = P(F, 4.6, 0, 1.2), n1 = P(F, 9.0 - 0.6 * n, 0, 2.6 + 2.4 * n), n2 = P(F, 12.6 - 3.0 * n, 0, 3.0 + 6.4 * n), line = [n0, lerp3(lerp3(n0, n1, 0.5), lerp3(n1, n2, 0.5), 0.25), lerp3(lerp3(n0, n1, 0.75), lerp3(n1, n2, 0.75), 0.6), n2];
  for (let i = 0; i < 3; i++) { s.pipe('nk' + i, s.guts, line[i], line[i + 1], 2.5, 2.4, 7, F.u); }
  for (const [i, u] of [0.15, 0.5, 0.85].entries()) { const v = u * 3, a = Math.min(2, Math.floor(v)), p = lerp3(line[a], line[a + 1], v - a), d = norm(sub(line[a + 1], line[a])), X = sq(F.u, d), Y = cross(d, X); b.loft('nkp' + i, s.enamel(0.0001, 0.0001, 0.04), [ring(at3(p, d, 1.5), mul(X, 2.7), mul(Y, 2.7), 8), ring(at3(p, d, -1.3), mul(X, 3.5), mul(Y, 3.4), 8)], { cap: [true, true] }); }
  const hd = frame(at3(n2, F.f, 2.6), 0), H: F3 = { c: hd.c, f: at3([0, 0, 0], F.f, Math.cos(6 * n * D), F.u, -Math.sin(6 * n * D)), l: F.l, u: [0, 0, 1] };
  H.u = cross(H.f, H.l); head(s, H, q.jaw, q.eyes ?? 1);
  if (q.open >= 0) { wing(s, F, 1, q); wing(s, F, -1, q); }
  return s;
}

// ------------------------------------------------------------------------------------------------ THE RACK: HALF A WHEEL, EIGHT BURROWS
/** How each burrow stands in the fan over her shoulders: degrees off upright to her left, in the order they wake (from the middle outward, by turns). */
export const FAN: readonly number[] = [11, -11, 33, -33, 55, -55, 77, -77];
/** The fan's middle lies so far behind the middle of her back and so high over it that her head stands in the hollow of the wheel; a burrow's foot so far out from there; every other one a little further back. */
export const HUB: V3 = [-0.5, 0, 22];
export const FOOT = 15.5;
const BACK = [0, -6, -6, 0, 0, -6, -6, 0];
/** Side by side (sides_more.ts's order) the fan is set so that her head stays free: seen from the front or the side its lower ends lie back behind her, seen from behind they reach forward. `on`: the whole fan forward. The
 *  game holds the same table (tinkerer_dragon_look.gd BACKS, ON). */
const SIDEWAYS = [0, -6, -6, 0, -5, -8, -10, -10], BEHIND = [0, -6, -6, 0, 0, 0, 7, 7];
export const BACKS = [SIDEWAYS, BEHIND, BACK, SIDEWAYS, SIDEWAYS, BEHIND, BACK, SIDEWAYS], ON = [-1, 3, 0, 0, -2, 3, 0, -2];
/** ONE BURROW, its foot at `c`: a pot of blue plate with a steel lip and a round copper lid on its hinge; `lid` 0 shut to 1 thrown back; `out` how far its dragon looks out (0 to 1), looking `look` (degrees round, on
 *  the room's own measure), its jaw so far open. `yaw`: the way she faces; `fan`: how far the pot leans over to her left; `tip`: forward. */
export function burrow(q: { yaw: number; fan: number; tip: number; lid: number; out: number; look: number; jaw: number; eyes: number; /** how long its neck is */ neck?: number }, c: V3 = [0, 0, 0]): Shop {
  const s = new Shop(), b = s.b, B = frame(c, q.yaw), fa = q.fan * D, tp = q.tip * D, u0: V3 = at3([0, 0, 0], B.u, Math.cos(fa), B.l, Math.sin(fa)), u: V3 = at3([0, 0, 0], u0, Math.cos(tp), B.f, Math.sin(tp)), f = sq(B.f, u), l = cross(u, f), F: F3 = { c, f, l, u };
  const R = (z: number, r: number, n = 10): V3[] => ring(P(F, 0, 0, z), mul(F.f, r), mul(F.l, r), n, undefined, 18);
  b.loft('pit', s.guts, [R(8.0, 3.9), R(6, 0.1)], { dk: () => -0.5 });
  b.loft('pot', s.enamel(0.12, 0.0001), [R(-0.6, 3.6), R(2.4, 4.7), R(7.2, 4.9)], { cap: [true, false] });
  b.loft('belt', s.guts, [R(2.2, 4.95), R(3.4, 5.1)], {});
  b.loft('lip', s.steel, [R(6.8, 5.0), R(7.2, 5.3), R(8.4, 5.3), R(8.6, 4.0), R(7, 3.9)], {});
  // (the lid: a flat dark hatch in a copper rim, on its hinge at the back of the lip; its inside dark)
  const hinge = P(F, -5.1, 0, 8.3), a = q.lid * 118 * D, lf = at3([0, 0, 0], F.f, Math.cos(a), F.u, Math.sin(a)), lu = cross(lf, F.l), m = at3(hinge, lf, 5.1), dome = (r: number, z: number): V3[] => ring(at3(m, lu, z), mul(lf, r), mul(F.l, r), 10, undefined, 18);
  b.loft('lid', s.bomb, [dome(4.5, 0.5), dome(3.6, 1.0), dome(0.2, 1.15)], {}); b.loft('lidin', s.guts, [dome(5.4, 0), dome(0.2, 0.3)], { dk: () => -0.25 });
  b.loft('lidrim', s.copper, [dome(5.4, 0), dome(5.5, 0.9), dome(4.4, 1.1), dome(4.4, 0.4)], {});
  // (two bolts of steel lie across it, side by side: a hatch, no button)
  for (const e of [1.7, -1.7]) b.block('bar' + e, s.steel, at3(at3(m, lu, 1.5), F.l, e), mul(lf, 3.4), mul(F.l, 0.75), mul(lu, 0.55));
  if (q.out > 0) {
    const L = frame([0, 0, 0], q.look), top = at3(P(F, 0, 0, 5 + (q.neck ?? 10.5) * q.out), L.f, 0.6 * q.out), H: F3 = { c: at3(top, L.f, 2.6, L.u, 0.8), f: norm(at3([0, 0, 0], L.f, 1, L.u, 0.1)), l: L.l, u: L.u }; H.u = cross(H.f, H.l);
    s.pipe('nk', s.guts, P(F, 0, 0, 5), top, 2.5, 2.2, 7, F.f);
    if (q.out > 0.5) for (const [i, k] of [0.42, 0.78].entries()) { const w = lerp3(P(F, 0, 0, 5), top, k), d = norm(sub(top, P(F, 0, 0, 5))), X = sq(F.f, d), Y = cross(d, X); b.loft('nkp' + i, s.enamel(0.0001, 0.0001, 0.04), [ring(at3(w, d, -1.4), mul(X, 3.5), mul(Y, 3.5), 8), ring(at3(w, d, 1.5), mul(X, 2.8), mul(Y, 2.8), 8)], { cap: [true, true] }); }
    head(s, H, q.jaw, q.eyes, 1.0, 0.8);
  }
  return s;
}
/** WHAT CARRIES THEM: half a wheel of blue plate, as her roller's own rim, in five pieces with copper between them, on one steel stem out of her pack. Told from the fan's middle. */
export function halfWheel(yaw: number, c: V3 = [0, 0, 0], open = 1): Shop {
  const s = new Shop(), b = s.b, F = frame(c, yaw), S = 88 * Math.max(0.12, open), at = (a: number, r: number, x: number): V3 => P(F, x, Math.sin(a * D) * r, Math.cos(a * D) * r);
  const sec = (a: number, k = 1): V3[] => [[10, -5.5], [10, -0.5], [12, 1], [14.6, 0], [15.2, -3], [14.6, -6], [12, -7]].map(([r, x]) => at(a, 12.5 + (r - 12.5) * k, -3 + (x + 3) * k));
  for (let i = 0; i < 5; i++) { const a0 = -S + (2 * S * i) / 5 + 2.2, a1 = -S + (2 * S * (i + 1)) / 5 - 2.2; b.loft('rim' + i, s.enamel(0.08, 0.08), [0, 0.34, 0.67, 1].map((u) => sec(a0 + (a1 - a0) * u)), { cap: [true, true] }); }
  for (let i = 0; i <= 5; i++) { const a = -S + (2 * S * i) / 5; b.loft('band' + i, s.copper, [sec(a - 2.6, 1.16), sec(a + 2.6, 1.16)], { cap: [true, true] }); }
  // (two arms of steel out of her pack, past her shoulders, to either end of it: nothing stands behind her head)
  for (const e of [1, -1]) { const k = P(F, -6, e * 8, -16); s.pipe('stem' + e, s.guts, P(F, -4, e * 3, -22), k, 1.3, 1.3, 6, F.f); s.pipe('arm' + e, s.guts, k, at(e * S * 0.94, 11.2, -4), 1.3, 1.1, 6, F.f); }
  return s;
}
/** Where burrow `n`'s foot is, from the fan's middle, by the way she faces. */
export const footOf = (n: number, side = 2): V3 => [-3 + ON[side] + BACKS[side][n], Math.sin(FAN[n] * D) * FOOT, Math.cos(FAN[n] * D) * FOOT];
/** How long its neck is: those that stand further back look out over the others. */
export const neckOf = (n: number): number => (BACK[n] ? 15.5 : 9);

// ------------------------------------------------------------------------------------------------ IN THE AIR
/** What it does in the air: a list's name, its pictures. */
export const FLIGHT: Record<string, DragonPose[]> = (() => {
  const q = (p: Partial<DragonPose>): DragonPose => ({ yaw: 0, pitch: 0, roll: 0, open: 1, raise: 12, sweep: 8, jaw: 0.2, key: 0, fire: 1, neck: 0.55, ...p }), flap = (n: number, k: number, up = 46, dn = -24): Partial<DragonPose> => { const a = (k / n) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); return { raise: (up + dn) / 2 + ((up - dn) / 2) * c, sweep: 8 + 12 * Math.max(0, s), open: 1 - 0.16 * Math.max(0, -s) }; };
  return {
    // (shot up out of its burrow, wings shut close; the snap as they open; it beats its wings; it banks; it climbs; it dives; it bites)
    up: [q({ pitch: 82, open: 0, raise: 28, sweep: 44, jaw: 0, neck: 0.05, key: 30 }), q({ pitch: 66, open: 0.08, raise: 34, sweep: 40, jaw: 0, neck: 0.1, key: 80 })],
    snap: [q({ pitch: 48, open: 0.4, raise: 60, sweep: 26, neck: 0.3, key: 120 }), q({ pitch: 34, open: 0.85, raise: 54, sweep: 4, neck: 0.5, jaw: 0.6, key: 150 }), q({ pitch: 24, open: 1, raise: 34, sweep: -6, neck: 0.8, jaw: 1, key: 170 }), q({ pitch: 14, open: 1, raise: 10, sweep: -2, neck: 0.8, jaw: 0.7, key: 190 })],
    beat: Array.from({ length: 6 }, (_, i) => q({ ...flap(6, i), key: i * 60, pitch: 2 })),
    left: Array.from({ length: 3 }, (_, i) => q({ ...flap(3, i, 34, 0), roll: -36, key: i * 60, jaw: 0.4 })), right: Array.from({ length: 3 }, (_, i) => q({ ...flap(3, i, 34, 0), roll: 36, key: i * 60, jaw: 0.4 })),
    climb: Array.from({ length: 4 }, (_, i) => q({ ...flap(4, i), pitch: 36, key: i * 60, neck: 0.35 })),
    dive: [q({ pitch: -24, open: 0.9, raise: 26, sweep: 34, jaw: 0.5, neck: 0.2, key: 20 }), q({ pitch: -40, open: 0.74, raise: 30, sweep: 50, jaw: 0.9, neck: 0.1, key: 80 }), q({ pitch: -52, open: 0.6, raise: 32, sweep: 58, jaw: 1, neck: 0.05, key: 140 })],
    bite: [q({ pitch: -30, open: 1, raise: 58, sweep: -4, jaw: 0.25, neck: 0.1, key: 40 }), q({ pitch: -22, open: 1, raise: 40, sweep: 6, jaw: 0, neck: 0.2, key: 70 })],
  };
})();
/** The same made smaller (what its share of the salvo sends out, and what a cluster lets go). */
export function shrunk(s: Shop, k: number): Shop {
  for (const t of s.b.tris) (t as { p: readonly [V3, V3, V3] }).p = [mul(t.p[0], k), mul(t.p[1], k), mul(t.p[2], k)];
  for (const f of s.b.stuffs) if (f.paint) { const g = f.paint; f.paint = (u, v, t, p) => g(u, v, t, mul(p, 1 / k)); }
  return s;
}
/** Its own shade on the floor: all of it let down flat. */
export function flat(s: Shop): Shop { for (const t of s.b.tris) (t as { p: readonly [V3, V3, V3] }).p = t.p.map((p) => [p[0], p[1], 0.01 * p[2]] as V3) as unknown as [V3, V3, V3]; return s; }
/** Where in a pose its pipe's mouth and its jaws are. */
export function marks(q: DragonPose): { tail: V3; way: V3; mouth: V3 } { const F = frame([0, 0, 0], q.yaw, -q.pitch, q.roll), n = q.neck; return { tail: P(F, -17, 0, -2.2), way: mul(F.f, -1), mouth: P(F, 24 - 3 * n, 0, 3 + 6.4 * n) }; }
/** WHAT IS LEFT OF IT: a scale, a wing torn off, the key, a horn, its lower jaw; each tumbling, `a` its turn (degrees) and `t` its tip. */
export const BITS = ['scale', 'wing', 'key', 'horn', 'scale2'] as const;
export function bit(kind: (typeof BITS)[number], a: number, t: number): Shop {
  const s = new Shop(), b = s.b, F = frame([0, 0, 0], a, t, a * 0.6);
  if (kind === 'scale' || kind === 'scale2') { const m = s.enamel(0.2, 0.2), k = kind === 'scale' ? 1 : 0.7; b.loft('sc', m, [-1, -0.2, 0.6, 1].map((x, i) => Array.from({ length: 6 }, (_, j) => { const w = (-60 + 24 * j) * D, r = (5.4 + 0.5 * i) * k; return P(F, x * 4.4 * k, Math.sin(w) * r, Math.cos(w) * r - 4.4 * k); })), { open: true, back: s.guts }); }
  else if (kind === 'wing') wing(s, { ...F, c: P(F, 0, -11, 0) }, 1, { open: 0.9, raise: 8, sweep: 10 } as DragonPose);
  else if (kind === 'horn') { const bone = b.stuff({ ramp: HORN, gain: 1.5, lift: 0, steps: [1, 2, 2, 3, 4, 5, 6], seam: 0.4, bold: 1.5, takes: 0 }), h = [[-5, 0, 0], [-1, 0, 2], [3, 0, 2.6], [6.5, 0, 1.6]].map(([x, y, z]) => P(F, x, y, z)), R = [1.7, 1.4, 1, 0.3]; b.loft('h', bone, h.map((v, i) => ring(v, mul(F.l, R[i]), mul(F.u, R[i]), 5)), { cap: [true, true] }); }
  else { const brass = b.stuff({ ramp: BRASS, gain: 1.4, lift: 0, seam: 0.4, bold: 1.3, takes: 0 }); s.pipe('st', brass, P(F, -5, 0, 0), P(F, 1, 0, 0), 1.1, 1.1, 6, F.u); for (const e of [1, -1]) { b.loft('bw' + e, brass, [0.8, -0.8].map((z) => ring(P(F, 3, e * 2.9, z), mul(F.f, 2.5), mul(F.l, 2.9), 7)), { cap: [true, true] }); b.loft('ho' + e, s.guts, [0.9, -0.9].map((z) => ring(P(F, 3, e * 2.9, z), mul(F.f, 0.8), mul(F.l, 1.1), 5)), { cap: [true, true] }); } }
  return s;
}
