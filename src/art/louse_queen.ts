// THE LOUSE QUEEN: she sits in a beast's mouth in the place of its tongue. A woodlouse as large as a cart: plates of old bone lapping like
// tiles, fourteen legs and two long hooks, a small wicked head; what is left of the tongue has grown into her tail, and she goes out and in
// on it. Under her: a pale soft belly, her young showing through it. Nothing of the game imports this file (tools/godot_louse.ts bakes).
import { add, clamp, cross, fbm, h3, len, mix, mix3, mul, norm, ramp, step, sub, vn } from './beasts_ink';
import type { Ctx, Scene, V3 } from './beasts_ink';
import type { Frame } from './beasts_body';

export const RQ = {
  shell: ramp('#120e22 #231b38 #3b2d4d #5b4560 #7f6572 #a48983 #c7ad97 #e6d3b2 #fdf3d6'),
  limb: ramp('#0d0914 #1f1020 #38192a #572633 #7b3c3b #a35d49 #cd8d64 #f4cb98'),
  belly: ramp('#2a1428 #4d2438 #7a4150 #a86a69 #cf9a88 #e9c5a6 #f8e3c6 #fff8e6'),
  fire: ramp('#7a1058 #c0206a #ff4f8a #ffb070 #fff0a0'),
};
/** The floor under her, by how far out she is: the mouth's bed, the gum, the chin. */
export const floorAt = (f: number): number => f < 8.6 ? mix(-1.05, -0.25, step(4, 8.6, f)) : f < 9.8 ? mix(-0.25, 0.28, step(8.6, 9.4, f)) : mix(0.28, 0, step(9.9, 11.3, f));

export interface Pose {
  /** Her tail's end, the middle of her back's bow, her neck (the head's measures; heights are over the floor there). */
  tail: V3; mid: V3; neck: V3;
  /** Rolled onto her side, at the tail and at the neck (degrees; + her belly to the beast's left, toward the eye). */
  roll: [number, number];
  /** Her head tipped up; her jaws open (0 to 1). */
  nod: number; jaw: number;
  /** Her two hooks: how far up and wide they are flung (1) or closed before her (0); how far they reach ahead. */
  fling: number; far: number;
  /** Her legs: where in their step; how far drawn in (her belly up). */
  t: number; curl: number;
  /** Struck: how far her belly is dented and lit. */
  hurt?: number;
}
export const POSE: Record<string, Pose> = {
  sit: { tail: [3.3, 0, 0.95], mid: [6.0, 0, 1.5], neck: [8.5, 0, 1.55], roll: [0, 0], nod: 16, jaw: 0.3, fling: 0.3, far: 0.5, t: 0, curl: 0 },
  wound: { tail: [2.6, 0, 0.95], mid: [6.3, 0, 0.5], neck: [6.9, 0, 3.0], roll: [0, 0], nod: -104, jaw: 1, fling: 1, far: 0.75, t: 0.3, curl: 0.3 },
  fly: { tail: [6.2, 0, 1.2], mid: [8.9, 0, 2.3], neck: [11.6, 0, 1.9], roll: [0, 0], nod: 6, jaw: 1, fling: 0.75, far: 1.25, t: 0.5, curl: 0.6 },
  hit: { tail: [9.2, 0, 1.05], mid: [11.8, 0, 1.4], neck: [14.3, 0, 0.8], roll: [0, 0], nod: -6, jaw: 0, fling: 0, far: 1.05, t: 0.6, curl: 0.2 },
  lie: { tail: [9.0, 0.2, 0.85], mid: [11.4, -0.5, 0.75], neck: [13.9, 0.3, 0.8], roll: [120, 168], nod: 22, jaw: 0.7, fling: 0.6, far: 0.7, t: 0, curl: 1 },
};
export const blendPose = (a: Pose, b: Pose, k: number): Pose => ({
  tail: mix3(a.tail, b.tail, k), mid: mix3(a.mid, b.mid, k), neck: mix3(a.neck, b.neck, k), roll: [mix(a.roll[0], b.roll[0], k), mix(a.roll[1], b.roll[1], k)],
  nod: mix(a.nod, b.nod, k), jaw: mix(a.jaw, b.jaw, k), fling: mix(a.fling, b.fling, k), far: mix(a.far, b.far, k), t: mix(a.t, b.t, k), curl: mix(a.curl, b.curl, k), hurt: mix(a.hurt ?? 0, b.hurt ?? 0, k),
});
const D = Math.PI / 180;

export const shellStuff = {
  ramp: RQ.shell,
  paint: (c: Ctx): void => {
    const p = c.prim!, q = sub([c.x, c.y, c.z], p.c), x = q[0] * p.X[0] + q[1] * p.X[1] + q[2] * p.X[2], y = q[0] * p.Y[0] + q[1] * p.Y[1] + q[2] * p.Y[2];
    const u = x / p.r[0], v = y / p.r[1];
    // (each plate dark at its root, pale along its hind lip; ribs along it, pits, old scars)
    c.bump = (vn(v * 9 + c.tag * 7, u * 2.2, 1) - 0.5) * 0.2 + (vn(x * 13, y * 13, c.tag) - 0.5) * 0.14 + (u < -0.52 ? 0.12 : u > 0.25 ? -0.14 : 0);
    if (Math.abs(vn(v * 3 + c.tag * 3, u * 3, 4) - 0.5) < 0.02) c.bump -= 0.22;
    c.wet = 0.55; c.k = 1.15;
  },
};
export const limbStuff = { ramp: RQ.limb, paint: (c: Ctx): void => { c.wet = 0.6; c.bump = (vn(c.x * 12, c.y * 12, c.z * 12) - 0.5) * 0.16 + (c.tag === 31 ? 0.32 : 0); } };
export const bellyStuff = {
  ramp: RQ.belly,
  paint: (c: Ctx): void => {
    c.wet = 0.6; c.k = 1.35;
    c.bump = (fbm(c.x * 4, c.y * 4, c.z * 4) - 0.5) * 0.2 - (Math.abs(vn(c.x * 3.4, c.y * 3.4, c.z * 3.4) - 0.5) < 0.025 ? 0.13 : 0) + 0.05;
    // (her young, curled up under the skin, dark through it: small and many, no two alike)
    if (c.tag === 40 && c.prim) {
      const p = c.prim, q = sub([c.x, c.y, c.z], p.c), x = (q[0] * p.X[0] + q[1] * p.X[1] + q[2] * p.X[2]) / 0.25, y = (q[0] * p.Y[0] + q[1] * p.Y[1] + q[2] * p.Y[2]) / 0.25 + p.c[0] * 3;
      const X = Math.floor(x), Y = Math.floor(y), e = h3(X, Y, 3) * 6.28, u = x - X - 0.5 - 0.3 * (h3(X, Y, 5) - 0.5), v = y - Y - 0.5 - 0.3 * (h3(X, Y, 7) - 0.5);
      if (h3(X, Y, 11) > 0.5 && Math.hypot(u, v) < 0.34 && Math.hypot(u - 0.2 * Math.cos(e), v - 0.2 * Math.sin(e)) > 0.24) c.bump -= 0.2;
    }
  },
};
export const tongueStuff = (fr: Frame): { ramp: typeof RQ.belly; paint: (c: Ctx) => void } => ({
  ramp: ramp('#170612 #310b1f #56142c #842438 #b03e46 #cf6256 #e58d72 #f7c3a0'),
  paint: (c) => { const q = fr.back([c.x, c.y, c.z]); c.wet = 0.9; c.bump = (vn(q[0] * 1.5, q[1] * 7, q[2] * 7) - 0.5) * 0.3 + (vn(q[0] * 10, q[1] * 10, q[2] * 10) - 0.5) * 0.12; c.k = mix(0.05, 1.25, step(0, 5.2, q[0])); },
});
export const emberStuff = { ramp: RQ.fire, paint: (c: Ctx): void => { c.glow = 0.3 + 0.5 * Math.pow(clamp(c.nz * 0.6 + c.ny * 0.5), 2); } };

const HORN = ramp('#1a0d1a #38202f #654048 #997060 #cbaa80 #eedcb0 #fffbe4');
export const hornStuff = { ramp: HORN, paint: (c: Ctx): void => { c.wet = 0.6; c.k = 1.2; c.bump = 0.06 + (vn(c.x * 14, c.y * 14, c.z * 5) - 0.5) * 0.16; } };

/** HER MOVES, picture by picture (30 a second in the blow, slower elsewhere: louse.gd says how fast each is shown). */
export function moves(): Record<string, Pose[]> {
  const { sit, wound, fly, hit, lie } = POSE, run = (n: number, f: (k: number, i: number) => Pose): Pose[] => Array.from({ length: n }, (_, i) => f(i / n, i));
  const wave = (p: Pose, k: number, a: number): Pose => ({ ...p, mid: [p.mid[0], p.mid[1] + a * 0.5 * Math.sin(k * 6.28), p.mid[2] + a * Math.sin(k * 6.28)], neck: [p.neck[0], p.neck[1], p.neck[2] + a * 0.7 * Math.sin(k * 6.28 - 0.9)], jaw: clamp(p.jaw + 0.25 * Math.sin(k * 12.56)), t: p.t + k });
  const drag: Pose = { tail: [6.3, 0, 1.0], mid: [8.8, 0, 1.35], neck: [11.2, 0, 1.0], roll: [0, 0], nod: 4, jaw: 0.8, fling: 0.1, far: 1.35, t: 0, curl: 0.1 };
  return {
    sit: run(8, (k) => wave(sit, k, 0.07)),
    wind: run(9, (_, i) => ({ ...blendPose(sit, wound, step(0, 9, i + 1)), t: 0.1 * i })),
    wait: run(3, (_, i) => ({ ...wound, tail: [wound.tail[0] - 0.12, 0, wound.tail[2]], neck: [wound.neck[0] - 0.1 - 0.05 * (i % 2), 0.05 * (i - 1), wound.neck[2] + 0.05 * i], t: 0.3 + 0.15 * i })),
    strike: [blendPose(wound, fly, 0.62), blendPose(fly, hit, 0.3), hit],
    bury: run(6, (k, i) => ({ ...hit, neck: [hit.neck[0] + 0.35 * Math.min(1, i / 2), 0.1 * Math.sin(i * 2), hit.neck[2] - 0.12], mid: [hit.mid[0] + 0.25, 0.1 * Math.sin(i * 2), hit.mid[2] + 0.25 * Math.sin(k * 3.14)], t: k * 2 })),
    turn: run(8, (_, i) => { const q = blendPose(hit, lie, step(0, 8, i + 1)), a = Math.sin(((i + 1) / 8) * Math.PI); return { ...q, mid: [q.mid[0], q.mid[1], q.mid[2] + 0.75 * a], neck: [q.neck[0], q.neck[1], q.neck[2] + 0.55 * a], fling: q.fling + 0.4 * a, t: 0.15 * i }; }),
    lie: run(10, (k) => ({ ...lie, mid: [lie.mid[0], lie.mid[1] + 0.12 * Math.sin(k * 6.28), lie.mid[2] + 0.08 * Math.sin(k * 6.28)], neck: [lie.neck[0], lie.neck[1] + 0.22 * Math.sin(k * 6.28 + 1), lie.neck[2]], jaw: 0.5 + 0.5 * Math.sin(k * 12.56), fling: 0.6 + 0.3 * Math.sin(k * 6.28 + 2), t: 2 * k })),
    hurt: run(4, (_, i) => { const a = [1, 0.8, 0.45, 0.15][i]; return { ...lie, mid: [lie.mid[0] + 0.1 * a, lie.mid[1] - 0.2 * a, lie.mid[2] + 0.5 * a], neck: [lie.neck[0] - 0.7 * a, lie.neck[1] + 0.3 * a, lie.neck[2] + 0.75 * a], nod: lie.nod + 40 * a, jaw: 1, fling: 0.6 + 0.4 * a, t: 0.25 * i, hurt: a }; }),
    drag: run(9, (_, i) => { const u = (i + 1) / 9, q = u < 0.5 ? blendPose(hit, drag, step(0, 0.5, u)) : blendPose(drag, sit, step(0.5, 1, u)); return { ...q, t: i * 0.31, mid: [q.mid[0], 0.22 * Math.sin(i * 1.9) * (1 - u), q.mid[2]] }; }),
  };
}
export interface Marks { head: V3; hooks: [V3, V3]; chest: V3; belly: V3 }
/** HER, at a pose, in a beast's head's own measures. What she is made of, all of it in groups of her own; given back: where her points are. */
export function queen(s: Scene, fr: Frame, P: Pose, m: { shell: number; limb: number; belly: number; tongue: number; ember: number; tooth: number }): { groups: number[]; marks: Marks } {
  const k = fr.k, lift = (p: V3): V3 => [p[0], p[1], p[2] + floorAt(p[0])], A = lift(P.tail), M = lift(P.mid), B = lift(P.neck);
  const at = (t: number): V3 => { const c = sub(mul(M, 2), mul(add(A, B), 0.5)), i = 1 - t; return add(add(mul(A, i * i), c, 2 * i * t), B, t * t); };
  const way = (t: number): V3 => norm(sub(at(Math.min(1, t + 0.02)), at(Math.max(0, t - 0.02))));
  // (her own three ways at a place along her: ahead, to her left, up out of her back)
  const own = (t: number): [V3, V3, V3] => {
    const f = way(t), side0 = norm(add([0, 1, 0], f, -f[1])), up0 = cross(f, side0), r = mix(P.roll[0], P.roll[1], step(0, 1, t)) * D, c = Math.cos(r), q = Math.sin(r);
    return [f, add(mul(side0, c), up0, -q), add(mul(up0, c), side0, -q)].map((v, i) => i === 1 ? norm(add(mul(side0, c), up0, q)) : i === 2 ? norm(add(mul(up0, c), side0, -q)) : v) as [V3, V3, V3];
  };
  const W = (v: V3): V3 => fr.way(v[0], v[1], v[2]), to = fr.p;
  const wide = (t: number): number => 1.62 * Math.pow(Math.sin(Math.PI * clamp(0.13 + 0.68 * t)), 0.75);
  const shell = s.group(), belly = s.group({ disp: (x, y, z) => (vn(x * 5, y * 5, z * 5) - 0.5) * 0.05 }), limb = s.group(), ember = s.group(), tongue = s.group({ disp: (x, y, z) => (vn(x * 3, y * 3, z * 3) - 0.5) * 0.18 * k });
  // THE PLATES: the hindmost first, each one's hind lip lying over the next
  const N = 11;
  for (let i = 0; i < N; i++) {
    const t = 0.05 + (0.86 * i) / (N - 1), [f, l, u] = own(t), w = wide(t), h = 0.62 + 0.36 * w / 1.5, long = i < 4 ? 0.42 : 0.56, tip = 0.3;
    const F = norm(add(f, u, -tip)), U = norm(add(u, f, tip)), c = add(at(t), u, 0.2);
    s.ell(to(c), W(mul(F, long)), W(mul(l, w)), W(mul(U, h * 0.8)), { mat: m.shell, g: shell, blend: 0, tag: i });
    // (its two side horns, swept back)
    for (const e of [-1, 1]) s.rod(to(add(add(c, l, e * w * 0.82), u, -0.12)), to(add(add(add(c, l, e * (w + 0.24)), f, -0.42), u, -0.42)), 0.25 * k, 0.05 * k, { mat: m.shell, g: shell, blend: 0.1 * k, tag: i });
  }
  // (flat underneath: her shell ends there)
  // THE TAIL'S FAN
  { const [f, l, u] = own(0.02), c = at(0.0); for (const e of [-1, 0, 1]) s.ell(to(add(add(add(c, f, -0.35), l, e * 0.55), u, -0.05)), W(mul(norm(add(f, l, -e * 0.5)), 0.6)), W(mul(norm(add(l, f, e * 0.5)), 0.33)), W(mul(u, 0.14)), { mat: m.shell, g: shell, blend: 0, tag: 20 + e }); }
  // HER BELLY: soft rings, and the pouch of her young in the middle of it
  for (let i = 0; i < 9; i++) {
    const t = 0.1 + i * 0.095, [f, l, u] = own(t), w = wide(t) * 0.9, c = add(at(t), u, i > 1 && i < 7 ? -0.46 : -0.36);
    s.ell(to(c), W(mul(f, 0.4)), W(mul(l, w)), W(mul(u, 0.5 - 0.1 * (P.hurt ?? 0))), { mat: m.belly, g: belly, blend: 0.07 * k, tag: i > 1 && i < 7 ? 40 : 0 });
  }
  // HER LEGS, seven to a side: a thigh out and up, a shin down, a hook under it
  for (let i = 0; i < 7; i++) for (const e of [-1, 1]) {
    const t = 0.24 + i * 0.098, [f, l, u] = own(t), w = wide(t), root = add(add(at(t), l, e * w * 0.72), u, -0.42), ph = (P.t + i * 0.29 + (e > 0 ? 0.5 : 0)) * Math.PI * 2;
    const lean = (i - 3) * 0.14 + 0.26 * Math.sin(ph), c = P.curl;
    // (standing: her foot on what is under her; curled: drawn in over her belly, twitching)
    let foot = add(add(add(at(t), l, e * (w + 0.62)), f, lean), [0, 0, 0], 0) as V3;
    const g = floorAt(foot[0]) + 0.06 + 0.3 * Math.max(0, Math.cos(ph));
    foot = [foot[0], foot[0] > 8.4 && foot[0] < 11 ? clamp(foot[1], -1.72, 1.72) : foot[1], Math.max(g, at(t)[2] - 1.9)];
    const air = add(add(add(root, l, e * (0.5 + 0.28 * Math.sin(ph))), u, -1.15 - 0.2 * Math.cos(ph)), f, lean * 1.5);
    foot = mix3(foot, air, c);
    const mid = add(mul(add(root, foot), 0.5), norm(add(mul(l, e), u, mix(0.75, -0.2, c))), 0.55), tip = add(add(foot, l, -e * 0.3), u, mix(0.02, -0.18, c));
    s.rod(to(root), to(mid), 0.2 * k, 0.15 * k, { mat: m.limb, g: limb, blend: 0.05 * k, tag: 30 });
    s.rod(to(mid), to(foot), 0.15 * k, 0.1 * k, { mat: m.limb, g: limb, blend: 0.05 * k, tag: 30 });
    s.rod(to(foot), to(tip), 0.1 * k, 0.03 * k, { mat: m.limb, g: limb, blend: 0.03 * k, tag: 31 });
  }
  // HER HEAD: a low wedge under a hood, two mandibles like sickles, eyes in two clusters
  const [f0, l0, u0] = own(1), cn = Math.cos(P.nod * D), sn = Math.sin(P.nod * D), F = add(mul(f0, cn), u0, sn), U = add(mul(u0, cn), f0, -sn), H = add(at(1), f0, 0.12);
  s.ell(to(H), W(mul(F, 0.72)), W(mul(l0, 0.88)), W(mul(U, 0.5)), { mat: m.shell, g: shell, blend: 0, tag: 24 });
  s.ell(to(add(add(H, F, -0.18), U, 0.2)), W(mul(norm(add(F, U, -0.2)), 0.5)), W(mul(l0, 1.16)), W(mul(norm(add(U, F, 0.2)), 0.36)), { mat: m.shell, g: shell, blend: 0, tag: 25 });
  for (const e of [-1, 1]) {
    // (a brow that comes down over the eyes: she scowls)
    s.rod(to(add(add(add(H, F, 0.5), l0, e * 0.06), U, 0.24)), to(add(add(add(H, F, 0.06), l0, e * 0.98), U, 0.6)), 0.12 * k, 0.17 * k, { mat: m.shell, g: shell, blend: 0.05 * k, tag: 26 });
    for (let i = 0; i < 3; i++) s.ell(to(add(add(add(H, F, 0.6 - 0.13 * i), l0, e * (0.33 + 0.24 * i)), U, 0.2 + 0.07 * i)), W(mul(F, 0.17 - 0.02 * i)), W(mul(l0, 0.14 - 0.02 * i)), W(mul(U, 0.1)), { mat: m.ember, g: ember, blend: 0 });
    // (a mandible: out, then hooked in)
    const j = P.jaw, r = add(add(add(H, F, 0.42), l0, e * 0.62), U, -0.2), a = add(add(r, F, 0.5), l0, e * (0.22 + 0.42 * j)), b = add(add(r, F, 1.05), l0, e * (0.06 + 0.5 * j)), c = add(add(r, F, 1.5), l0, e * (-0.5 + 0.55 * j));
    s.line([to(r), to(a), to(b), to(c)], [0.19 * k, 0.16 * k, 0.1 * k, 0.02 * k], { mat: m.tooth, g: limb, blend: 0.04 * k, tag: 33 });
    // (feelers)
    s.line([to(add(add(H, F, 0.5), l0, e * 0.25)), to(add(add(add(H, F, 1.0), l0, e * 0.75), U, 0.45)), to(add(add(add(H, F, 1.0 + 0.3 * j), l0, e * 1.45), U, 0.2 + 0.3 * Math.sin(P.t * 6.28 + e)))], [0.07 * k, 0.05 * k, 0.02 * k], { mat: m.limb, g: limb, blend: 0.02 * k, tag: 30 });
  }
  // HER HOOKS, two long arms from her neck
  const hooks: V3[] = [];
  for (const e of [-1, 1]) {
    const O = own(0.9), rl = step(20, 70, Math.abs(P.roll[1])), l = O[1], f = norm(mix3([1, 0, 0], O[0], rl)), u = norm(mix3([0, 0, 1], O[2], rl)), r = add(add(at(0.9), l, e * 1.15), O[2], -0.25), g = P.fling, w = P.far;
    const el = add(add(add(r, l, e * mix(0.75, 1.3, g)), f, mix(0.75, 0.1, g) * w), u, mix(0.75, 1.0, g));
    const wr = add(add(add(r, l, e * mix(0.6, 2.2, g)), f, mix(2.0, 1.2, g) * w), u, mix(0.75, 1.5, g));
    let tp = add(add(add(r, l, e * mix(-0.75, 1.3, g)), f, mix(3.1, 3.4, g) * w), u, mix(-0.5, 1.5, g)) as V3;
    if (P.roll[1] < 20) tp = [tp[0], tp[1], Math.max(tp[2], floorAt(tp[0]) - 0.12)];
    // (the sickle bows out and over before it comes down to its point)
    const b1 = add(add(add(mul(wr, 0.68), mul(tp, 0.32)), l, e * 0.34), add(mul(u, 0.4), f, 0.24)), b2 = add(add(add(mul(wr, 0.3), mul(tp, 0.7)), l, e * 0.26), add(mul(u, 0.34), f, 0.22));
    s.line([to(r), to(el), to(wr)], [0.3 * k, 0.24 * k, 0.17 * k], { mat: m.limb, g: limb, blend: 0.08 * k, tag: 30 });
    s.line([to(wr), to(b1), to(b2), to(tp)], [0.2 * k, 0.17 * k, 0.11 * k, 0.02 * k], { mat: m.tooth, g: limb, blend: 0.05 * k, tag: 32 });
    for (let i = 0; i < 4; i++) { const p = mix3(el, wr, 0.2 + i * 0.22); s.rod(to(p), to(add(add(p, l, -e * 0.3), f, 0.16)), 0.09 * k, 0.015 * k, { mat: m.tooth, g: limb, blend: 0.03 * k, tag: 32 }); }
    hooks.push(tp);
  }
  // WHAT IS LEFT OF THE TONGUE, grown into her: thick at its root, drawn thin as she goes out
  const from: V3 = [-1.4, 0, -0.9], end = add(at(0.06), own(0.06)[2], -0.2), long = len(sub(end, from)), thin = Math.sqrt(5.5 / Math.max(5.5, long)), pts: V3[] = [], rs: number[] = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8, p = mix3(from, end, t), sag = Math.sin(Math.PI * t);
    pts.push(to([p[0], p[1] + 0.12 * Math.sin(t * 9 + P.t * 3) * sag, Math.max(p[2] - 0.5 * sag * (1 - step(4, 9, long)), floorAt(p[0]) + 0.78 * thin)]));
    rs.push(k * (mix(1.25, 0.74, Math.pow(t, 0.6)) * mix(thin, 1, (1 - t) * 0.6) + (i === 8 ? 0.12 : 0)));
  }
  s.line(pts, rs, { mat: m.tongue, g: tongue, blend: 0.3 * k });
  return { groups: [shell, belly, limb, ember, tongue], marks: { head: to(add(H, F, 0.7)), hooks: [to(hooks[0]), to(hooks[1])], chest: to(at(0.6)), belly: to(add(at(0.5), own(0.5)[2], -0.6)) } };
}

/** ONE OF HER YOUNG, a hand's breadth over a boot: the same beast made small; `t` in its run, `ball` how far rolled up. */
export function young(s: Scene, o: V3, F: V3, L: V3, k: number, t: number, ball: number, m: { shell: number; limb: number; ember: number }): void {
  const at = (f: number, l: number, u: number): V3 => add(add(add(o, F, f * k), L, l * k), [0, 0, 1], u * k), g = s.group(), lg = s.group(), eg = s.group();
  for (let i = 0; i < 7; i++) {
    const v = i / 6, w = 0.62 * Math.pow(Math.sin(Math.PI * (0.16 + 0.66 * v)), 0.8), a = (v - 0.5) * 3.6 * ball, f = mix((v - 0.5) * 1.7, Math.sin(a) * 0.5, ball), u = mix(0.42 + 0.07 * Math.sin(t * 6.28 + i), 0.55 + Math.cos(a) * 0.4, ball), tip = -0.3 - a * 0.9;
    const X = norm(add(F, [0, 0, 1], tip)), Z = norm(add([0, 0, 1], F, -tip));
    s.ell(at(f, 0, u), mul(X, 0.26 * k), mul(L, w * k), mul(Z, 0.34 * k), { mat: m.shell, g, blend: 0, tag: i });
  }
  if (ball < 0.6) {
    s.ell(at(1.0, 0, 0.36), mul(F, 0.26 * k), mul(L, 0.36 * k), [0, 0, 0.22 * k], { mat: m.shell, g, blend: 0, tag: 9 });
    for (const e of [-1, 1]) {
      s.ell(at(1.2, e * 0.2, 0.44), mul(F, 0.13 * k), mul(L, 0.13 * k), [0, 0, 0.12 * k], { mat: m.ember, g: eg, blend: 0 });
      s.line([at(1.15, e * 0.16, 0.26), at(1.42, e * 0.24, 0.22), at(1.56, e * 0.05, 0.2)], [0.07 * k, 0.05 * k, 0.02 * k], { mat: m.limb, g: lg, blend: 0 });
      for (let i = 0; i < 5; i++) { const ph = (t + i * 0.37 + (e > 0 ? 0.5 : 0)) * 6.28, f = -0.6 + i * 0.32; s.line([at(f, e * 0.42, 0.3), at(f + 0.08 * Math.sin(ph), e * 0.78, 0.42), at(f + 0.2 * Math.sin(ph), e * 0.95, 0.03 + 0.14 * Math.max(0, Math.cos(ph)))], [0.08 * k, 0.07 * k, 0.03 * k], { mat: m.limb, g: lg, blend: 0.02 * k, tag: 30 }); }
    }
  }
}
