// THE RAT KING DRAWN ANEW: his body and what it does (ratking_anew.ts: the rat, the tube of rats, the paint). His own measures: x the way
// he looks, y to his left, z up, in tiles; `at` and `yaw` set him in the hall (yaw 0: to the right of the screen; 90: toward the eye).
import { M, V3, Heap, Tube, add, along, cover, cross, crown, curled, dot, greatTail, hollow, jar, limb, mix, mul, norm, onTube, rat, rng, rope } from './ratking_anew';

export type Pose = {
  size?: number; at?: V3; yaw?: number; seed?: number; bare?: number;
  /** trunk and head as points of their own (else crouched) */
  trunk?: V3[]; head?: V3[]; jaw?: number; bank?: number;
  /** each forepaw: elbow, wrist, paw (else standing); `long`: how much thicker its chain hangs on */
  armL?: V3[]; armR?: V3[]; armFat?: number; legs?: boolean; tail?: V3[] | null; rider?: Partial<Rider> | null; L?: number;
  /** how many of his rats are gone (0 to 1): bare light where they were */
  thin?: number;
  tailR?: number;
};
export type Rider = { point: V3 | null; lean: number; crown: number; L: number; shout: boolean };

/** THE LITTLE KING: pale and dirty, one ear torn, brows down over his eyes, his jaw out, a crown too big for him. `c`: where he sits. */
export function littleKing(H: Heap, c: V3, f: V3, o: Partial<Rider> & { run?: number; stand?: boolean } = {}): void {
  f = norm([f[0], f[1], 0]); const s: V3 = [-f[1], f[0], 0], L = o.L ?? 1.12, ln = o.lean ?? 0, P = (x: number, y: number, z: number): V3 => add(add(add(c, f, x * L), s, y * L), [0, 0, 1], z * L);
  let hd: V3, up: V3, face: V3;
  if (o.run !== undefined) {
    const sp = [P(0.56, 0, 0.36), P(0.36, 0, 0.42), P(0.1, 0, 0.34), P(-0.18, 0, 0.36), P(-0.46, 0, 0.2)];
    rat(H, sp, [0, 0, 1], L, { coat: M.Pale, run: o.run, k: 0.1, big: true, bite: true, tone: 0.2, seed: 5, eye: false, tail: [P(-0.7, 0.05, 0.24), P(-0.95, -0.08, 0.36), P(-1.2, 0.04, 0.3)] });
    hd = P(0.3, 0, 0.44); up = norm(add([0, 0, 1], f, -0.15)); face = f;
  } else {
    const sp = [P(0.42 + ln * 0.8, 0, 0.62), P(0.26 + ln * 0.7, 0, 0.74), P(0.08 + ln * 0.5, 0, 0.7), P(-0.06 + ln * 0.2, 0, 0.42), P(-0.04, 0, 0.06)];
    const back = norm(add(mul(f, -1), [0, 0, 1], 0.12)), hu = norm(add([0, 0, 1], f, 0.25));
    rat(H, sp, u => mix(hu, back, Math.min(1, u * 2.6)), L, { coat: M.Pale, k: 0.1, big: true, bite: true, tone: 0.2, seed: 5, eye: false, fat: 1.12, tail: [P(-0.3, 0.1, 0.0), P(-0.5, 0.3, 0.05), P(-0.42, 0.55, -0.02)] });
    for (const y of [-1, 1]) { limb(H, P(0, y * 0.15, 0.14), P(0.2, y * 0.22, 0.2), 0.09 * L, 0.06 * L, M.Pale, 0); limb(H, P(0.2, y * 0.22, 0.2), P(0.26, y * 0.22, 0.0), 0.045 * L, 0.05 * L, M.Skin, 0.4); }
    if (o.point) { const a = P(0.08 + ln * 0.4, 0.13, 0.5), d = norm(o.point); limb(H, a, add(a, d, 0.24 * L), 0.055 * L, 0.04 * L, M.Pale, 0.6); limb(H, add(a, d, 0.24 * L), add(a, d, 0.48 * L), 0.04 * L, 0.03 * L, M.Skin, 0.8); limb(H, add(a, d, 0.48 * L), add(a, d, 0.6 * L), 0.016 * L, 0.012 * L, M.Skin, 1); }
    hd = P(0.2 + ln * 0.62, 0, 0.8); up = norm(add([0, 0, 1], f, 0.12)); face = norm(add(f, [0, 0, 1], -0.5));
  }
  // (two great ears beside the crown, one torn; a grizzled muzzle that ends in rose)
  for (const y of [-1, 1]) { const e = add(add(add(hd, f, -0.09 * L), s, y * 0.1 * L), up, 0.03 * L), o1 = norm(add(add(mul(s, y), up, 0.55), f, -0.1)), n = norm(add(add(f, s, y * 0.45), [0, 1, 0], 0.4)), t = norm(cross(n, o1)), q = (u: number, v: number): V3 => add(add(e, o1, u * L), t, v * L); H.owner++;
    for (const [d, m, t0] of [[0, M.Skin, 1.4], [-0.02, M.Pale, 0]] as const) { const z = (p: V3): V3 => add(p, n, d * L), rim = [q(0, -0.05), q(0.1, -0.11), q(0.2, -0.08), q(y > 0 ? 0.13 : 0.24, 0), q(0.21, 0.08), q(0.1, 0.11), q(0, 0.05)]; for (let i = 0; i < rim.length - 1; i++) H.tri(z(q(0.05, 0)), z(rim[i]), z(rim[i + 1]), m, t0 + (i % 2) * 0.4, mul(n, d ? -1 : 1), 0.3); } }
  { const a = add(hd, face, 0.12 * L), b = add(hd, face, 0.3 * L), c1 = add(add(hd, face, 0.42 * L), up, -0.03 * L); H.owner++; limb(H, a, b, 0.1 * L, 0.062 * L, M.Pale, -0.5); limb(H, b, c1, 0.06 * L, 0.03 * L, M.Skin, 0.5); }
  // (his face: two heavy brows that meet over the snout, small burning eyes under them, a scar across one)
  H.owner++; const w = 0.115 * L;
  for (const y of [-1, 1]) {
    const e = add(add(add(hd, s, y * w * 1.12), up, 0.02 * L), face, 0.05 * L), n = norm(add(add(mul(s, y), face, 1.0), up, 0.35)), t = norm(cross(up, n));
    H.quad(add(e, t, -0.05 * L), add(e, up, -0.045 * L), add(e, t, 0.05 * L), add(e, up, 0.035 * L), M.Ink, 0, n, 0);
    const q = add(e, n, 0.012 * L); H.quad(add(q, t, -0.034 * L), add(q, up, -0.026 * L), add(q, t, 0.034 * L), add(q, up, 0.018 * L), M.Honey, 4.4, n, 0, 1);
    const b0 = add(add(add(hd, s, y * 0.012 * L), face, 0.17 * L), up, 0.08 * L), b1 = add(add(e, up, 0.085 * L), n, 0.045 * L); H.tri(b0, b1, add(b1, face, -0.1 * L), M.Soot, 1.2, up, 0.3); H.quad(b0, add(b0, up, -0.03 * L), add(b1, up, -0.035 * L), b1, M.Soot, 0, n, 0.3);
  }
  crown(H, add(add(hd, up, 0.13 * L), f, -0.09 * L), norm(add(up, f, -0.3)), f, (o.crown ?? 0.205) * L);
}

/** (his back is cold and dark, his flanks warm, his belly soot: great patches, so that he is one beast from afar) */
const COAT = (th: number, r: number): M => { const c = Math.cos(th); return c > 0.72 ? (r < 0.6 ? M.Slate : M.Soot) : c > -0.1 ? (r < 0.55 ? M.Umber : r < 0.88 ? M.Ash : M.Slate) : r < 0.6 ? M.Soot : M.Umber; };
export type Made = { nose: V3; crownAt: V3; paw: V3; rats: number; heart: V3 };
/** (he sits half turned to whoever looks: his face is the one that is known again) */
const turnToEye = (d: V3): V3 => norm(add(d, [0, 1, 0], 0.3));
/** HE HIMSELF. */
export function theKing(H: Heap, o: Pose = {}): Made {
  const g = o.size ?? 1, y0 = (o.yaw ?? 0) * Math.PI / 180, cy = Math.cos(y0), sy = Math.sin(y0), at = o.at ?? [0, 0, 0], seed = o.seed ?? 1, bare = o.bare ?? 0.32, L = o.L ?? 1.42;
  const D = (p: V3): V3 => [p[0] * cy - p[1] * sy, p[0] * sy + p[1] * cy, p[2]], W = (p: V3): V3 => add(at, D(mul(p, g))), WW = (P: readonly V3[]): V3[] => P.map(W), sz = (A: number[]): number[] => A.map(v => v * g), Up = D([0, 0, 1]);
  let n = 0;
  const trunk = o.trunk ?? [[-2.2, 0, 0.8], [-1.55, 0, 1.3], [-0.55, 0, 1.62], [0.5, 0, 1.45], [1.35, 0, 1.4]] as V3[];
  const head = o.head ?? [[1.0, 0, 1.7], [1.75, 0, 1.86], [2.6, 0, 1.5], [3.45, 0, 1.12], [4.1, 0, 0.92]] as V3[];
  const Tq: Tube = { P: WW(trunk), w: sz([0.55, 1.15, 1.3, 1.08, 0.8]), h: sz([0.55, 1.1, 1.22, 1.05, 0.78]) }, Hq: Tube = { P: WW(head), w: sz([0.85, 1.08, 0.8, 0.46, 0.2]), h: sz([0.8, 1.02, 0.76, 0.42, 0.18]) };
  H.lamps.push({ p: along(Tq.P, 0.5), r: 1.9 * g, k: 0.5 + bare }, { p: along(Hq.P, 0.4), r: 1.0 * g, k: 0.5 });
  if (bare > 0.7) { // (laid bare: one sees the jars themselves, heaped in the dark of him)
    hollow(H, Tq, 0.16, seed, 0.55); const R = rng(seed + 55);
    for (let i = 0; i < 34; i++) { const u = 0.14 + R() * 0.74, a = onTube(Tq, u, R() * 6.283), c = mix(along(Tq.P, u), a.p, 0.58 + R() * 0.12); jar(H, c, norm([R() - 0.5, R() - 0.5, R() * 0.8 - 0.1]), 0.72 * Math.max(0.75, g), R() < 0.78 ? 1 : 0); }
    H.lamps.push({ p: along(Tq.P, 0.25), r: 2.2 * g, k: 1.3 }, { p: along(Tq.P, 0.7), r: 2.0 * g, k: 1.3 });
  } else hollow(H, Tq, bare, seed, 0.86); hollow(H, Hq, 0, seed + 1, 0.9);
  // his great tail
  if (o.tail !== null) greatTail(H, o.tail ? WW(o.tail) : WW([[-2.1, 0, 0.8], [-2.8, 0.2, 0.4], [-3.6, 0.7, 0.18], [-4.5, 0.7, 0.16], [-5.3, 0.1, 0.12], [-5.9, -0.3, 0.1]]), (o.tailR ?? 0.3) * Math.sqrt(g), seed);
  // the legs behind
  if (o.legs !== false) for (const s of [-1, 1]) {
    const q: Tube = { P: WW([[-1.35, s * 0.8, 1.35], [-0.95, s * 1.1, 0.95], [-0.95, s * 1.15, 0.5]]), w: sz([0.5, 0.78, 0.4]), h: sz([0.55, 0.85, 0.42]), up: D([-1, s * 0.6, 0]) };
    hollow(H, q, Math.min(bare, 0.4) * 0.6, seed + 3 + s, 0.8, 8, 10); n += cover(H, q, { L: L * 0.95, seed: seed * 13 + 5 + s, dir: 1, belly: 2, wild: 0.5, tailLen: 0.35, skip: (_, th) => Math.cos(th) < -0.2 });
    const hq = W([-1.05, s * 1.78, 1.05]); curled(H, hq, D([-0.1, s, 0.32]), D([0.95, 0, 0.1]), 2.5 * Math.max(0.55, g), { coat: M.Umber, seed: seed + 40 + s, k: 0.5, fat: 1.05, noLegs: true, fine: true, tone: 0.2 }, -s, 4.6); curled(H, add(hq, D([0, s, 0.3]), 0.02), D([0, s, 0.4]), D([-0.5, 0, 0.9]), 1.35 * Math.max(0.7, g), { coat: M.Slate, seed: seed + 46 + s, noLegs: true, k: 0.4 }, -s, 4.6); n += 2;
    const f = WW([[-1.25, s * 1.15, 0.16], [-0.35, s * 1.22, 0.14]]); paw(H, f[0], f[1], 0.2 * g, seed + s);
  }
  // the trunk: rats along its grain, heads forward; the row of backs on his spine lies over them
  n += cover(H, Tq, { L, seed: seed * 17 + 1, belly: 0.6, wild: 0.55, coat: COAT, bald: o.thin ?? 0 });
  for (let i = 0; i < Math.round(5 * g); i++) { const u = 0.93 - i * 0.8 / Math.max(1, Math.round(5 * g)), a = onTube(Tq, u, 0), sp: V3[] = [], k = L * 1.05 / 5; for (let q = 0; q < 6; q++) { const e = onTube(Tq, u + (0.5 - q / 5) * k * 5 / Math.max(2.5 * g, 0.1) * 0.56, 0.12 * Math.sin(i * 2.1)); sp.push(add(e.p, e.n, 0.16 * L + (q === 0 ? 0.12 : 0.05 * Math.sin(q / 5 * 3.1)) * L)); } rat(H, sp, a.n, L * 1.05, { coat: i % 2 ? M.Soot : M.Slate, cling: true, k: 0.4, seed: seed + i * 3, tone: -0.2 }); n++; }
  // the arms
  const fat = o.armFat ?? 1, arms = [o.armR ?? [[0.8, -1.1, 0.75], [1.25, -1.12, 0.3], [1.75, -1.1, 0.16]] as V3[], o.armL ?? [[0.8, 1.1, 0.75], [1.25, 1.12, 0.3], [1.75, 1.1, 0.16]] as V3[]];
  let pawAt: V3 = [0, 0, 0];
  if (o.legs !== false || o.armL || o.armR) for (const k of [0, 1]) {
    const s = k ? 1 : -1, a = arms[k], free = k ? o.armL : o.armR, end = W(a[a.length - 1]), wr = W(a[a.length - 2]), p = WW([[0.85, s * 0.6, 1.4], ...a.slice(0, -1)]); if (free) p.push(mix(wr, end, 0.8)); const ln = p.length;
    const q: Tube = { P: p, w: sz(ln > 3 ? [0.55, 0.44, 0.4, 0.37, 0.36, 0.35].slice(0, ln).map(v => v * fat) : [0.52, 0.42, 0.27]), h: sz(ln > 3 ? [0.6, 0.44, 0.38, 0.35, 0.34, 0.33].slice(0, ln).map(v => v * fat) : [0.62, 0.45, 0.27]), up: Math.abs(dot(norm(add(p[ln - 1], p[0], -1)), Up)) > 0.7 ? D([1, 0, 0]) : undefined };
    hollow(H, q, Math.min(bare, 0.4) * 0.7, seed + 9 + s, 0.8, 8, 8); n += cover(H, q, { L: L * 0.9, seed: seed * 19 + 11 + s, belly: 2, wild: 0.3, tailLen: 0.5, tone: 0.1 });
    paw(H, wr, end, (free ? 0.36 * fat : 0.29) * g, seed + 5 + s); if (free) pawAt = end;
  }
  // the head
  const lay = (s0: number, s1: number, th0: number, th1: number, LL: number, coat: M, se: number, out = 0.05): void => { const sp: V3[] = [], ups: V3[] = []; for (let q = 0; q <= 6; q++) { const u = q / 6, e = onTube(Hq, s1 + (s0 - s1) * u, th1 + (th0 - th1) * u); sp.push(add(e.p, e.n, LL * (out + [0.13, 0.12, 0.09, 0.05, 0.02, 0, -0.04][q]))); ups.push(e.n); } rat(H, sp, u => { const x = u * 6, a = Math.min(5, Math.floor(x)); return mix(ups[a], ups[a + 1], x - a); }, LL, { coat, cling: true, tidy: true, k: 0.6, seed: seed + se, tone: 0.35, tail: null, fat: 1.12 }); n++; };
  // (his face, rat by rat: two on the forehead, two down the bridge of the nose, two along each lip)
  const hl = 3.1 * g;
  for (const s of [-1, 1]) { lay(0.02, 0.45, s * 0.42, s * 0.3, 0.44 * hl, M.Umber, 3 + s); lay(0.42, 0.96, s * 0.42, s * 0.5, 0.5 * hl, s < 0 ? M.Ash : M.Umber, 7 + s, 0.02); lay(0.5, 0.95, s * 1.75, s * 1.35, 0.46 * hl, M.Ash, 11 + s, 0.0); lay(0.04, 0.44, s * 1.2, s * 1.35, 0.44 * hl, M.Ash, 19 + s, 0.0); lay(0.1, 0.52, s * 2.1, s * 1.95, 0.44 * hl, M.Umber, 15 + s, 0.0); }
  const hf = norm(add(along(Hq.P, 0.75), along(Hq.P, 0.35), -1)), nose = along(Hq.P, 1), sid = norm(cross(Up, hf)), hu = cross(hf, sid);
  for (const s of [-1, 1]) {
    const e = onTube(Hq, 0.47, s * -1.0), c = add(e.p, e.n, -0.05 * g), t = norm(add(hf, e.n, -dot(hf, e.n))), v = norm(cross(e.n, t)), vv = dot(v, hu) < 0 ? mul(v, -1) : v, r = 0.33 * g;
    // (his eye: a jar's light behind a lid of fur; the brow a rat lying slantwise over it)
    H.owner++; const O = (x: number, y: number, z: number): V3 => add(add(add(c, t, x * r), vv, y * r), e.n, z * r);
    H.quad(O(-1.5, 0.2, 0.05), O(-0.2, -0.95, 0.05), O(1.6, -0.75, 0.05), O(0.5, 0.95, 0.05), M.Ink, 0, e.n, 0);
    H.quad(O(-0.95, 0.12, 0.25), O(-0.1, -0.58, 0.25), O(1.1, -0.5, 0.25), O(0.3, 0.6, 0.25), M.Honey, 3.6, e.n, 0, 1); H.quad(O(-0.4, 0.08, 0.3), O(0.0, -0.3, 0.3), O(0.6, -0.28, 0.3), O(0.25, 0.32, 0.3), M.Honey, 5.4, e.n, 0, 1);
    H.lamps.push({ p: O(0, 0, 1), r: 0.75 * g, k: 0.8 });
    const bl = 0.9 * Math.max(0.62, g), b0 = O(1.75, -0.15, 0.7), b1 = O(-2.1, 1.35, 0.7), bs: V3[] = [0, 0.25, 0.5, 0.75, 1].map(u => add(mix(b0, b1, u), vv, 0.1 * Math.sin(u * 3.1) * g)); rat(H, bs, norm(add(e.n, vv, 0.8)), bl, { coat: M.Soot, cling: true, k: 0.3, seed: seed + 60 + s, eye: false });
    // (cheek)
    const ck = onTube(Hq, 0.24, s * -1.75); curled(H, ck.p, ck.n, hf, 1.55 * Math.max(0.6, g), { coat: M.Ash, seed: seed + 70 + s, tone: 0.2, k: 0.45, noLegs: true }, s); n += 2;
    // (ear: a rat curled into a ring, standing, the hollow of it rose)
    const eb = onTube(Hq, 0.03, s * -0.5), en = norm(add(add(mul(hf, 0.55), sid, s * 0.8), hu, 0.05)), ec = add(add(eb.p, [0, 0, 1], 0.98 * g), sid, s * 0.3 * g), eL = 3.1 * Math.max(0.6, g), er = eL / 5.6;
    const ex = norm(add(mul(hu, -1), en, dot(hu, en))), ey = cross(en, ex); H.owner++; const dish = Array.from({ length: 9 }, (_, i) => add(add(add(ec, ex, Math.cos(i / 9 * 6.283) * er * 0.95), ey, Math.sin(i / 9 * 6.283) * er * 0.95), en, -0.02));
    for (let i = 0; i < 9; i++) { H.tri(add(ec, en, -0.16 * g), dish[i], dish[(i + 1) % 9], M.Skin, 1.5 + (i % 2) * 0.6, en, 0.4); H.tri(add(ec, en, -0.2 * g), dish[i], dish[(i + 1) % 9], M.Soot, 0.2, mul(en, -1), 0.4); }
    curled(H, ec, en, ex, eL, { coat: M.Umber, seed: seed + 80 + s, fine: true, fat: 0.42, k: 0.4, noLegs: true, tail: null }, s, 5.6); n++;
    // (whiskers: tails)
    for (let k = 0; k < 4; k++) { const w0 = onTube(Hq, 0.85, s * (-1.35 - k * 0.22)).p, d = norm(add(add(mul(sid, s), hf, 0.2 - k * 0.3), hu, 0.25 - k * 0.25)); H.owner++; rope(H, [w0, add(w0, d, 0.6 * g), add(add(w0, d, 1.15 * g), hu, -0.22 * g)], 0.032, 0.01, M.Skin, 0.6, 7, 4); }
  }
  // (nose, jaw, the two great teeth)
  H.owner++; limb(H, add(nose, hf, -0.14 * g), add(nose, hf, 0.1 * g), 0.2 * g, 0.13 * g, M.Skin, 2);
  const jw = o.jaw ?? 0.12, jb = along(Hq.P, 0.4), J: V3[] = [add(jb, hu, -0.42 * g), add(add(along(Hq.P, 0.7), hu, (-0.36 - jw * 0.6) * g), hf, 0), add(add(along(Hq.P, 0.88), hu, (-0.24 - jw) * g), hf, -0.02 * g)];
  if (jw > 0.2) { H.owner++; const a = along(Hq.P, 0.5), b = along(Hq.P, 0.93); H.quad(add(a, sid, 0.34 * g), add(a, sid, -0.34 * g), add(J[1], sid, -0.24 * g), add(J[1], sid, 0.24 * g), M.Wine, 0.5, hf, 0); for (const s of [-1, 1]) H.quad(add(a, sid, s * 0.3 * g), add(b, sid, s * 0.12 * g), add(J[2], sid, s * 0.12 * g), add(J[1], sid, s * 0.26 * g), M.Wine, -0.5, mul(sid, s), 0); H.lamps.push({ p: mix(a, J[2], 0.4), r: 0.9 * g, k: 0.9 }); }
  for (const s of [-1, 1]) { const jj = J.map(p => add(p, sid, s * 0.14 * g)); rat(H, [jj[2], mix(jj[2], jj[1], 0.5), jj[1], mix(jj[1], jj[0], 0.5), jj[0]], mul(hu, -1), 0.95 * g, { coat: M.Umber, cling: true, k: 0.3, seed: seed + 90 + s, tone: -0.4, eye: false, fat: 0.9 }); n++;
    const t0 = add(add(along(Hq.P, 1), sid, s * 0.1 * g), hu, -0.1 * g), t1 = add(add(t0, hu, -0.68 * g), hf, -0.02 * g), tw = 0.105 * g; H.owner++; for (const [x0, x1, m] of [[-1, 0.1, 0.6], [0.1, 1, -0.4]] as const) H.quad(add(t0, sid, x0 * tw), add(t0, sid, x1 * tw), add(t1, sid, x1 * tw * 0.7), add(t1, sid, x0 * tw * 0.7), M.Ivory, m + 1.6, add(hf, sid, x0 * 0.4), 0); H.quad(add(add(t0, hf, -0.14 * g), sid, s * tw), add(t0, sid, s * tw), add(t1, sid, s * tw * 0.7), add(add(t1, hf, -0.05 * g), sid, s * tw * 0.7), M.Ivory, 1.2, mul(sid, s), 0); }
  const seat = add(onTube(Hq, 0.3, 0).p, hu, 0.12);
  if (o.rider !== null) littleKing(H, seat, turnToEye(D([1, 0, 0])), { L: 1.4, ...o.rider });
  return { nose, crownAt: add(seat, [0, 0, 1], 0.9), paw: pawAt, rats: n, heart: along(Tq.P, 0.55) };
}
/** A PAW: four rats side by side, noses out, a claw of bone before each. */
export function paw(H: Heap, a: V3, b: V3, r: number, seed = 1, spread = 0.75): void {
  const f = norm(add(b, a, -1)), s = norm(cross([0, 0.01, 1], f)), u = cross(f, s), l = Math.max(r * 3.1, 0.5);
  for (let i = 0; i < 4; i++) { const k = (i - 1.5) / 1.5, d = norm(add(f, s, k * spread * 0.62)), p0 = add(add(b, s, k * r * 0.85), d, -l * 0.35), nose = add(p0, d, l), sp = [nose, add(add(p0, d, l * 0.66), u, r * 0.22), add(add(p0, d, l * 0.33), u, r * 0.3), p0];
    rat(H, sp, u, l * 1.05, { coat: [M.Umber, M.Ash, M.Umber, M.Slate][(i + seed) & 3], cling: true, tail: null, k: 0.3, seed: seed + i, fat: 1.25, tone: 0.2 });
    H.owner++; const c0 = add(nose, d, -0.04 * l), tip = add(add(nose, d, r * 1.25), u, -r * 0.5); for (const e of [-1, 1]) H.tri(add(c0, u, r * 0.26), add(add(c0, s, e * r * 0.26), u, -r * 0.1), tip, M.Ivory, e < 0 ? 0.4 : -0.7, add(mul(s, e), u, 0.7), 0); }
}

/** HIS ROLL: the whole of him one wheel, the rats running round it; the little king runs on top as on a barrel. `way`: where it rolls to. */
export function wheel(H: Heap, c: V3, R0: number, way: V3, o: { seed?: number; bare?: number; turn?: number; king?: boolean; W?: number; L?: number; speed?: number } = {}): number {
  way = norm([way[0], way[1], 0]); const ax: V3 = [-way[1], way[0], 0], seed = o.seed ?? 1, bare = o.bare ?? 0.45, L = o.L ?? 1.36, w = o.W ?? 0.72, mid = add(c, [0, 0, 1], R0), R = rng(seed);
  // (a wheel with a thickness: a ring of rats three abreast on its tread, two rings of them on each face; honey light in the hub)
  const P = (g: number, r: number, y: number): V3 => add(add(add(mid, way, Math.cos(g) * r), [0, 0, 1], Math.sin(g) * r), ax, y);
  H.lamps.push({ p: mid, r: R0 * 1.35, k: 1.1 }); H.owner++;
  const n = 22, prof = [[0.12, 1], [0.6, 0.95], [0.86, 0.7], [0.9, 0]] as const; let cnt = 0;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, [r0, y0] = prof[k], [r1, y1] = prof[k + 1], v = 0.5 + 0.35 * Math.sin(i * 1.7 + k * 2 + seed) + (R() - 0.5) * 0.4, hot = k < 2 && v < bare; H.quad(P(a, r0 * R0, s * y0 * w * 0.8), P(b, r0 * R0, s * y0 * w * 0.8), P(b, r1 * R0, s * y1 * w * 0.8), P(a, r1 * R0, s * y1 * w * 0.8), hot ? M.Honey : M.Hollow, hot ? 2 + R() * 2.4 + (k === 0 ? 1 : 0) : 0, mul(ax, s), 0.6, hot ? 1 : 0); }
  const tu = (o.turn ?? 0) * 6.283;
  const ringOf = (r: number, y: number, up: (g: number) => V3, m: number, LL: number, coats: M[], se: number): void => { for (let i = 0; i < m; i++) { const g = tu + (i + (R() - 0.5) * 0.25) / m * 6.283, da = LL / r / 6, sp: V3[] = []; for (let q = 0; q <= 6; q++) sp.push(add(P(g + (q - 3) * da, r, y + Math.sin(q * 1.1 + i) * 0.03), up(g + (q - 3) * da), LL * (q === 0 ? 0.13 : 0.05))); const tl: V3[] = [1, 2, 3].map(q => add(P(g + 3 * da + q * 0.2 * LL / r, r * (1 + 0.03 * q), y), up(g), 0.04)); rat(H, sp, u => up(g + (u * 6 - 3) * da), LL, { coat: coats[i % coats.length], cling: true, k: 0.5, tail: tl, seed: se + i, run: (i * 0.37) % 1 }); cnt++; } };
  const rad = (g: number): V3 => add(mul(way, Math.cos(g)), [0, 0, 1], Math.sin(g));
  for (const y of [-0.62, 0, 0.62]) ringOf(R0 * 0.94, y * w, g => norm(add(rad(g), ax, y * 0.9)), Math.round(6.283 * R0 / (L * 0.95)), L, [M.Umber, M.Slate, M.Ash, M.Umber, M.Soot], seed * 5 + Math.round(y * 9));
  for (const s of [-1, 1]) for (const [r, m] of [[0.7, 0], [0.4, 1]] as const) ringOf(R0 * r, s * w * (0.92 + m * 0.12), g => norm(add(mul(ax, s), rad(g), 0.35 * (1 - m))), Math.max(3, Math.round(6.283 * R0 * r / (L * 0.98))), L * 0.94, m ? [M.Ash, M.Umber] : [M.Umber, M.Soot, M.Umber, M.Slate], seed * 9 + s + m * 40);
  for (const s of [-1, 1]) { curled(H, P(0, 0, s * w * 1.0), mul(ax, s), way, L * 1.05, { coat: M.Slate, seed: seed + 7 }, 1, 4.9); cnt++; }
  for (let i = 0; i < 9; i++) { const g = R() * 6.283, y = (R() - 0.5) * 1.6 * w, p = P(g, R0 * 1.05, y), d = norm(add(cross(ax, rad(g)), rad(g), 0.5)); H.owner++; rope(H, [p, add(p, d, -0.35), add(add(p, d, -0.75), rad(g), 0.12)], 0.04, 0.012, M.Skin, 0.2, 6, 4); }
  if (o.king !== false) littleKing(H, add(mid, [0, 0, 1], R0 + 0.1), way, { run: 0.3, L: 1.12 });
  return cnt;
}
/** A RAT RUNNING on the floor. */
export function runner(H: Heap, c: V3, way: V3, L: number, seed: number, o: { coat?: M; bend?: number; air?: number } = {}): void {
  way = norm([way[0], way[1], 0]); const s: V3 = [-way[1], way[0], 0], b = o.bend ?? 0, z = 0.19 * L + (o.air ?? 0), ph = (seed * 0.377) % 1, hop = Math.abs(Math.sin(ph * 6.283)) * 0.06 * L, P = (x: number, zz: number): V3 => add(add(add(c, way, x * L), s, b * x * x * L), [0, 0, 1], z + hop + zz * L);
  rat(H, [P(0.52, 0.02), P(0.32, 0.07), P(0.05, 0.02), P(-0.2, 0.07), P(-0.48, -0.02)], [0, 0, 1], L, { coat: o.coat ?? [M.Umber, M.Slate, M.Ash, M.Soot][seed & 3], run: ph, k: 0.15, seed });
}
/** A RAT THAT HAS LOST HOLD: on its back, legs in the air. */
export function onBack(H: Heap, c: V3, way: V3, L: number, seed: number): void {
  way = norm([way[0], way[1], 0]); const P = (x: number, z: number): V3 => add(add(c, way, x * L), [0, 0, 1], 0.18 * L + z * L);
  rat(H, [P(0.5, 0.03), P(0.3, 0.02), P(0, 0), P(-0.25, 0.02), P(-0.46, 0.05)], [0.12, 0.35, -0.93], L, { coat: [M.Umber, M.Ash, M.Slate][seed % 3], dead: true, k: 0.1, seed, fat: 1.05 });
}
/** A RAT IN THE AIR, thrown, legs out, tail after it. */
export function flung(H: Heap, c: V3, v: V3, L: number, seed: number): void {
  const d = norm(v), up = norm(add([0, 0, 1], [Math.sin(seed * 2.1), Math.cos(seed * 1.3), 0], 0.8)), q = norm(add(up, d, -dot(up, d))), P = (x: number, z: number): V3 => add(add(c, d, x * L), q, z * L);
  rat(H, [P(0.5, 0.02), P(0.3, 0.08), P(0, 0.05), P(-0.25, 0), P(-0.45, -0.06)], q, L, { coat: [M.Umber, M.Ash, M.Slate, M.Soot][seed & 3], cling: true, k: 0.1, seed, bite: true, tail: [P(-0.65, -0.12), P(-0.9, -0.05), P(-1.15, -0.16)] });
}
/** THE TOWER: they climb one another; then all of it leans and comes down whole along a line. `P`: its line, foot to top. */
export function tower(H: Heap, P: V3[], o: { seed?: number; bare?: number; r0?: number; r1?: number; king?: V3 | null } = {}): number {
  const seed = o.seed ?? 1, r0 = o.r0 ?? 0.95, r1 = o.r1 ?? 0.45, q: Tube = { P, w: [r0 * 1.35, r0, r0 * 0.86, r1 * 1.3, r1], h: [r0 * 1.35, r0, r0 * 0.86, r1 * 1.3, r1], up: [0, 1, 0.05] };
  for (const u of [0.15, 0.4, 0.65]) H.lamps.push({ p: along(P, u), r: r0 * 1.5, k: 0.7 });
  hollow(H, q, o.bare ?? 0.4, seed, 0.82, 18, 12); const n = cover(H, q, { L: 1.4, seed: seed * 31, belly: 2, wild: 0.7, tailLen: 0.7 });
  const top = along(P, 1), d = norm(add(top, along(P, 0.93), -1)); if (o.king !== null) littleKing(H, add(top, d, 0.05), o.king ?? [1, 0.2, 0], { L: 1.12, lean: 0.12, point: o.king ? [o.king[0], o.king[1], -0.5] : null });
  return n;
}
export { jar };
