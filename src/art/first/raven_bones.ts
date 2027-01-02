// THE RAVEN QUEEN'S BONES (1 January 2027), for eight sides and every move. The figure is art/heroes6/queen_raven.ts; her arms and hands are raven_hand.ts.
// Lengths: x the way she faces, y to her left, z up; one up is one dot. Angles in degrees: turned to her left +, tipped forward +, laid to her left +.
//   HER SCYTHE HAS A JOINT: the steel wing lies on along the shaft (`fold` 0) or is thrown open across it to strike (`fold` 1), as the two pictures that were picked have it; as she stands it is held upright, the wing
//   a third open, its point the way she looks (2 January 2027: “it may as well just be held normally”).
//   It is told by the right hand (`ha` the way from her to it, `hr` how far, `hz` how high), the way the shaft runs to the blade (`sa` round, `se` up) and how it is rolled (`sr`); `rs`, `ls` how far each hand is from the blade's joint.
import { D, add, at3, clamp, cross, dot, len, lerp3, mixn, mul, norm, sm, sub, turn } from '../heroes6/queen_solid';
import type { V3 } from '../heroes6/queen_solid';
import { ARM, bent, gripOn } from './raven_hand';
import type { Grip } from './raven_hand';

/** How she stands. Every move is told as what differs from this. */
export const REST = {
  px: 0, py: 0, pz: 0, yaw: 0, lean: 12.5, side: -16, twist: 0, bend: 1, tilt: 5.5, arch: -21, nod: 12,
  hy: 0, hu: 13, ht: 0,
  ha: -20, hr: 35.5, hz: 46.5, sa: -27, se: 73.5, sr: -157.7, fold: 0.45, rs: 36.5, ls: 62,
  /** Left hand on the shaft (1) or free (0): where it is then from her left shoulder, by the way her chest looks; the way its fingers go, how its palm is turned (0 up), how far they are bent. */
  lon: 0, lx: -14, ly: -3, lz: -25, la: 180, le: -66, lr: -80, lb: 0.4,
  /** The right one: on it (1), or free, told the same way. */
  ron: 1, rx: 14, ry: -4, rz: -14, ra: 0, re: 10, rr: 0, rb: 0.5,
  /** Her elbows: turned about the line from shoulder to hand. */
  ele: -40, ere: 15,
  /** HER ROBE, one long closed thing to the floor (nobody sees what carries her: no foot, no knee, no step): how far its hem lies before (-: behind) and to the left of her hips, how far it is wrung round her
   * (degrees), how wide it is at the floor (1); the slow wave that runs down it and through her feathers, how high and where in its round (degrees). */
  tx: -2, ty: 0, tw: 0, wide: 1, wv: 0, wp: 0,
  /** Her wings: folded 0, torn open 1; how far up they are thrown (degrees). */
  wl: 0, wr: 0, wu: 0,
  /** Of an open wing the last quills stay on her back (1): where the shaft's foot swings back beside her. */
  wt: 0,
  /** Which quill lies down first as a wing closes: the last, at her back (0), or the first, the highest (1). */
  wd: 0,
  /** How wide her train lies; her cape blown straight back behind her (0 to 1). */
  fan: 1, stream: 0,
  /** All of her turned over about her hips, forward (the roll, the fall). */
  over: 0,
  /** Her scythe is told in the room, whatever she is turned over (1: it has left her hands and falls). */
  lies: 0,
};
export type Pose = typeof REST;
export type Bit = Partial<Pose>;
export const SPAN = { spine: [9.4, 7.8, 7.0, 11.2], hip: 41, shaft: 75 } as const;
/** A frame: forward, to her left, up. */
export type Fr = readonly [V3, V3, V3];
export function frame(yaw: number, pitch: number, roll: number): Fr {
  const c = Math.cos(yaw * D), s = Math.sin(yaw * D), f0: V3 = [c, s, 0], l0: V3 = [-s, c, 0], p = pitch * D, r = roll * D;
  const u: V3 = add(mul(f0, Math.sin(p)), [0, 0, Math.cos(p)]), f: V3 = add(mul(f0, Math.cos(p)), [0, 0, -Math.sin(p)]);
  return [f, add(mul(l0, Math.cos(r)), mul(u, -Math.sin(r))), add(mul(u, Math.cos(r)), mul(l0, Math.sin(r)))];
}
export const heading = (az: number, el: number): V3 => [Math.cos(az * D) * Math.cos(el * D), Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D)];

/** THE STEEL WING in the scythe's own plane, from its joint: so far along the shaft, so far to the side its point looks. Lying forward, and thrown open. */
const LAIN: readonly (readonly [number, number])[] = [[-12.4, -7.0], [1.0, -2.3], [12.7, 4.8], [21.8, 15.1], [26.6, 26.9], [26.4, 39.8], [22.0, 52.4]].map(([a, b]) => [a + 0.5, b] as const);
const OPEN: readonly (readonly [number, number])[] = [[-3, -3], [2.5, 5], [4.4, 14], [2.6, 28], [-6.2, 41.9], [-18.7, 48.7], [-30.7, 48]];
export interface Scythe { at: V3; way: V3; side: V3; flat: V3; butt: V3; joint: V3; blade: V3[]; tip: V3; fold: number }
export function scytheOf(q: Pose, at0?: V3): Scythe {
  const at: V3 = at0 ?? [q.px + Math.cos(q.ha * D) * q.hr, q.py + Math.sin(q.ha * D) * q.hr, q.hz], way = heading(q.sa, q.se), up0 = norm(sub([0, 0, 1], mul(way, way[2])), [Math.cos((q.sa + 180) * D), Math.sin((q.sa + 180) * D), 0]);
  // (rolled 0 its point looks up; -90 it looks to the left of where the shaft runs, 90 to the right)
  const side = norm(turn(up0, way, q.sr)), flat = cross(way, side), joint = at3(at, way, q.rs), butt = at3(joint, way, -SPAN.shaft);
  const k = clamp(q.fold), blade = LAIN.map(([a0, b0], i) => { const [a1, b1] = OPEN[i], r0 = Math.hypot(a0, b0), r1 = Math.hypot(a1, b1), t0 = Math.atan2(b0, a0); let t1 = Math.atan2(b1, a1); if (i < 2) return at3(joint, way, mixn(a0, a1, k), side, mixn(b0, b1, k)); if (t1 < t0) t1 += 2 * Math.PI; const t = mixn(t0, t1, k), r = mixn(r0, r1, k); return at3(joint, way, Math.cos(t) * r, side, Math.sin(t) * r); });
  return { at, way, side, flat, butt, joint, blade, tip: blade[6], fold: k };
}

/** WHERE HER BLADE LOOKS, seen from above: from its root on the shaft to its point, degrees (0 the way she faces when she is not turned, to her left +). */
export const points = (s: Scythe): number => Math.atan2(s.tip[1] - s.joint[1], s.tip[0] - s.joint[0]) / D;
/** THE POINT OF THE SCYTHE FACES THE WAY SHE FACES (his rule for every hero): the same pose, shaft and hand as they are, the scythe rolled about its own shaft until its blade lies in the plane of her facing. For every picture in which she does not strike. (A hair outward, `OUT`, so that from straight before her the blade stands clear of its own shaft.) */
export const OUT = -3.5;
export function aimed(q: Pose): Pose {
  let sr = q.sr;
  for (let i = 0; i < 8; i++) { const off = ((points(scytheOf({ ...q, sr })) - q.yaw - OUT + 540) % 360) - 180; if (Math.abs(off) < 0.05) break; sr -= off * 0.96; }
  return { ...q, sr };
}

export interface Arm { sh: V3; el: V3; w: V3; grip: Grip | null; /** of a free hand: the way its fingers go, the way its palm looks, how far they are bent */ z: V3; palm: V3; bend: number }
export interface Sk {
  q: Pose; hip: V3; waist: V3; chest: V3; neck: V3; head: V3; hips: Fr; trunk: Fr; face: Fr; yokeL: V3; yokeR: V3; L: Arm; R: Arm; /** the middle of her hem */ hem: V3; s: Scythe;
  /** How far a hand is from where it ought to be (0: it holds). */
  miss: number;
}
export function solve(q: Pose): Sk {
  const k = bones(q);
  return q.over ? turned(k, q.over) : k;
}
function turned(k: Sk, deg: number): Sk {
  const c: V3 = [k.hip[0], k.hip[1], k.hip[2] + 8], ax: V3 = k.hips[1], v = (p: V3): V3 => turn(p, norm([ax[0], ax[1], 0]), deg), at = (p: V3): V3 => add(c, v(sub(p, c))), fr = (f: Fr): Fr => [v(f[0]), v(f[1]), v(f[2])];
  const arm = (a: Arm): Arm => ({ ...a, sh: at(a.sh), el: at(a.el), w: at(a.w), z: v(a.z), palm: v(a.palm), grip: a.grip && { at: at(a.grip.at), s: v(a.grip.s), f: v(a.grip.f), b: v(a.grip.b), w: at(a.grip.w) } }), s = k.s;
  return { ...k, hip: at(k.hip), waist: at(k.waist), chest: at(k.chest), neck: at(k.neck), head: at(k.head), hips: fr(k.hips), trunk: fr(k.trunk), face: fr(k.face), yokeL: at(k.yokeL), yokeR: at(k.yokeR), L: arm(k.L), R: arm(k.R), hem: at(k.hem), s: k.q.lies > 0.5 ? s : { at: at(s.at), way: v(s.way), side: v(s.side), flat: v(s.flat), butt: at(s.butt), joint: at(s.joint), blade: s.blade.map(at), tip: at(s.tip), fold: s.fold } };
}
/** HER BODY AS IT IS PAINTED (raven.ts trunk): rings from under her hips to her neck: the middle, its front, its left, how far to the front, to the back, to a side. */
/** (sliced close: middle, along it, its front, its left, to the front, to the back, to a side) */
export type Slice = readonly [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
export function bodyOf(s: Pick<Sk, 'hip' | 'hips' | 'waist' | 'chest' | 'neck' | 'trunk'>): Slice[] {
  const [f, l, u] = s.trunk, hf = s.hips[0], hl = s.hips[1], R: [V3, V3, V3, number, number, number][] = [[at3(s.hip, s.hips[2], -2), hf, hl, 6.2, 6.8, 7.2], [at3(s.hip, s.hips[2], 3), hf, hl, 5.6, 6.0, 6.9], [s.waist, norm(add(f, hf)), norm(add(l, hl)), 4.4, 4.4, 5.0], [lerp3(s.waist, s.chest, 0.55), f, l, 5.0, 4.8, 5.8], [s.chest, f, l, 5.6, 5.2, 7.0], [at3(s.chest, u, 4), f, l, 4.6, 4.8, 7.4], [at3(s.neck, u, -1), f, l, 2.8, 3.2, 4.2]], o: Slice[] = [];
  for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], ax = norm(sub(b[0], a[0])); for (let k = 0; k <= 3; k++) { const t = k / 3, c = lerp3(a[0], b[0], t); o.push([...c, ...ax, ...a[1], ...a[2], mixn(a[3], b[3], t), mixn(a[4], b[4], t), mixn(a[5], b[5], t)] as unknown as Slice); } }
  return o;
}
/** How deep a ball lies in her body (less than 0: so far off it). */
export function inBody(R: readonly Slice[], p: V3, r: number): number {
  let d = -99;
  for (const s of R) {
    const qx = p[0] - s[0], qy = p[1] - s[1], qz = p[2] - s[2], h = qx * s[3] + qy * s[4] + qz * s[5];
    if (h > 2 || h < -2) continue;
    const x = qx * s[6] + qy * s[7] + qz * s[8], y = qx * s[9] + qy * s[10] + qz * s[11], l = Math.sqrt(x * x + y * y), fx = x / (x > 0 ? s[12] : s[13]), fy = y / s[14], e = Math.sqrt(fx * fx + fy * fy), v = (e < 1e-6 ? s[14] : l / e - l) + r;
    if (v > d) d = v;
  }
  return d;
}
/** AN ELBOW KEEPS CLEAR OF HER BODY: turned about the line from shoulder to wrist as little as will do. */
function clearOf(R: readonly Slice[], sh: V3, w: V3, pole: V3, la: number, lb: number): V3 {
  const ax = norm(sub(w, sh)), deep = (a: number): number => { const el = bent(sh, w, la, lb, turn(pole, ax, a)); let d = 0; for (const k of [0.55, 0.78, 1]) d = Math.max(d, inBody(R, lerp3(sh, el, k), 2.2)); for (const k of [0.3, 0.6, 0.9]) d = Math.max(d, inBody(R, lerp3(el, w, k), 2)); return d; };
  const none = deep(0);
  if (none <= 0) return pole;
  let best = 0, least = none;
  for (let a = 10; a <= 150; a += 10) for (const e of [1, -1]) { const d = deep(a * e) + a * 0.012; if (d < least - 0.02) { least = d; best = a * e; } }
  // (to where it is just free: smooth from picture to picture)
  const e = Math.sign(best); for (let k = 0, lo = Math.max(0, Math.abs(best) - 10), hi = Math.abs(best); k < 5; k++) { const m = (lo + hi) / 2; if (deep(m * e) <= Math.max(0, deep(best)) + 0.02) { hi = m; best = m * e; } else lo = m; }
  return turn(pole, ax, best);
}
function bones(q: Pose): Sk {
  const S = SPAN.spine, hip: V3 = [-1.6 + q.px, 3.2 + q.py, SPAN.hip + q.pz];
  const lo = frame(q.yaw, q.lean, q.side), mid = frame(q.yaw + q.twist * 0.6, q.lean + q.bend, q.side + q.tilt), top = frame(q.yaw + q.twist, q.lean + q.bend + q.arch, q.side + q.tilt + q.nod), trunk = frame(q.yaw + q.twist, q.lean + q.bend + q.arch * 0.5, q.side + q.tilt + q.nod * 0.5);
  const waist = at3(hip, lo[2], S[0]), chest = at3(waist, mid[2], S[1]), neck = at3(chest, top[2], S[2]), hips = frame(q.yaw, q.lean * 0.35, q.side * 0.4);
  const face = frame(q.hy, -q.hu, q.ht), head = at3(neck, norm(add(top[2], mul(face[2], 0.8))), S[3], face[0], 1.2);
  const yoke = (e: number): V3 => at3(neck, trunk[1], e * 8.9, trunk[2], -2.6, trunk[0], -0.6);
  let s = scytheOf(q);
  // (both hands stay on it: where an arm is too short for a place the whole scythe gives way to it, as it would in her hands)
  const shoulder = (e: number): V3 => at3(neck, trunk[1], e * 9.6, trunk[2], -3.8, trunk[0], 1.4), FAR = ARM.upper + ARM.fore + ARM.hand + 1.0;
  let at = s.at;
  for (let i = 0; i < 24; i++) for (const e of [-1, 1]) {
    const held = e > 0 ? q.lon : q.ron;
    if (held < 0.02) continue;
    const g = sub(at3(at, s.way, q.rs - (e > 0 ? q.ls : q.rs)), shoulder(e)), l = len(g);
    if (l > FAR) at = at3(at, mul(g, 1 / l), (FAR - l) * sm(held));
  }
  s = scytheOf(q, at);
  let miss = 0; const body = bodyOf({ hip, hips, waist, chest, neck, trunk });
  const arm = (e: 1 | -1): Arm => {
    const L = e > 0, held = L ? q.lon : q.ron, sh0 = shoulder(e), el0 = (L ? q.ele : q.ere) * D;
    const free = at3(at3(sh0, trunk[0], L ? q.lx : q.rx, trunk[1], L ? q.ly : q.ry), trunk[2], L ? q.lz : q.rz), on = at3(s.joint, s.way, -(L ? q.ls : q.rs)), want = lerp3(free, on, sm(held));
    // (the shoulder goes with a far reach, two dots and a half at most)
    const gap = sub(want, sh0), sh = at3(sh0, norm(gap), clamp((len(gap) - 24) * 0.22, 0, 2.6));
    const ax = norm(sub(want, sh)), h0 = sm(held), p0 = norm(add(mul(trunk[1], e * mixn(0.15, 0.6, h0)), add(mul(trunk[0], mixn(-0.8, -0.25, h0)), [0, 0, mixn(-0.6, -0.8, h0)]))), p1 = norm(sub(p0, mul(ax, dot(p0, ax))), trunk[1]), pole = turn(p1, ax, el0 / D);
    if (held > 0.5) {
      let el = bent(sh, want, ARM.upper, ARM.fore + 2, pole), g = gripOn(want, s.way, el, e, [trunk[0][0] * 1.2, trunk[0][1] * 1.2, -2.2]);
      const clear = clearOf(body, sh, g.w, pole, ARM.upper, ARM.fore);
      for (let i = 0; i < 6; i++) { el = bent(sh, g.w, ARM.upper, ARM.fore, clear); g = gripOn(want, s.way, el, e, [trunk[0][0] * 1.2, trunk[0][1] * 1.2, -2.2]); }
      miss = Math.max(miss, len(sub(g.w, sh)) - ARM.upper - ARM.fore);
      return { sh, el, w: g.w, grip: g, z: g.f, palm: g.b, bend: 1 };
    }
    const z = heading((L ? q.la : q.ra) + q.yaw + q.twist, L ? q.le : q.re), flat = norm(sub([0, 0, 1], mul(z, z[2])), mul(trunk[0], -1)), palm = turn(flat, z, L ? q.lr : q.rr), l = Math.min(len(sub(want, sh)), ARM.upper + ARM.fore - 0.1), w = at3(sh, ax, l);
    return { sh, el: bent(sh, w, ARM.upper, ARM.fore, clearOf(body, sh, w, pole, ARM.upper, ARM.fore)), w, grip: null, z, palm, bend: L ? q.lb : q.rb };
  };
  const hy = q.yaw * D, hem: V3 = [hip[0] + Math.cos(hy) * q.tx - Math.sin(hy) * q.ty, hip[1] + Math.sin(hy) * q.tx + Math.cos(hy) * q.ty, 0];
  const R = arm(-1), La = arm(1);
  return { q, hip, waist, chest, neck, head, hips, trunk, face, yokeL: yoke(1), yokeR: yoke(-1), L: La, R, hem, s, miss };
}
