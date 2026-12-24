// THE TINKERER'S MACHINES PAINTED ANEW: her Golem, her Contraption and whatever else of hers is sculpted, rebuilt solid for solid as things made of
// PLATE by the tool the heroes share (art/anew_solid.ts). BEHIND HER SWITCH (art/tinkerer_anew.ts TINKERER_ANEW): dev/sculpt_golem.ts and
// dev/sculpt_contraption.ts pose and lay every solid as they always have and hand them here in place of their own last line (`draw`). So where a
// barrel's mouth is, how the wheel turns, how far a gun kicks and how each light burns are today's own numbers.
//   A round solid is flat sheets riveted together, each sheet a part of its own (a seam where two meet), its rivets, a rub of polish on its edge and
//   rust run down from the seam; a flared cap is a collar with a black mouth in it; a hoop or a muzzle is turned round; what burns is a pilot flame.
import type { Drawn, Hit, Mat, Prim, Sculpt } from '../dev/sculpt';
import { seven } from './anew_marched';
import { Solid7, paint7, ramp7, ring } from './anew_solid';
import type { RGB } from './anew_solid';
import { CANVAS3, stage } from './skin';
import type { PaintView, Sheet } from './skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

const BRONZE = ramp7('#21102e', '#432234', '#6c3e2c', '#9a6426', '#c8922e', '#eec25a', '#fff0b8');
const IRON = ramp7('#120f30', '#25224e', '#3c3b6c', '#5a5e8e', '#8389b4', '#b8bedc', '#f0f2fa');
const COPPERS = ramp7('#240a28', '#4a1630', '#7a2a2a', '#ae4a2a', '#d87840', '#f6b078', '#ffe4c0');
const RUST = ramp7('#260c28', '#48182a', '#6e2a24', '#944222', '#b8602c', '#d88848', '#f0b880');
const SOOT = ramp7('#0c0820', '#15102e', '#211a40', '#332a56', '#4c4070', '#6c6090', '#9088b0');
const FIRE = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');

const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
const hash = (n: number): number => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const lum = (c: RGB): number => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const rgb = (h: string): RGB => ramp7(h)[0];
const isCyan = (h: string): boolean => { const c = rgb(h); return c[2] > 120 && c[1] > 90 && c[0] < c[1] - 8 && c[2] >= c[1] - 8; };
type Family = 'brass' | 'iron' | 'copper' | 'dark' | 'light' | 'other';
/** What a stuff of today's sculptures is, by its colour. */
function family(m: Mat): Family {
  const [r, g, b] = rgb(m.ramp[2]), l = lum([r, g, b]);
  if (isCyan(m.ramp[3]) && b > 190) return 'light';
  if (l < 45) return 'dark';
  if (b > r && b > g) return 'iron';
  if (r > g * 1.9 && g > b * 1.1 && r > 120 && r < 160) return 'copper';
  if (r > 130 && g > 90 && b < g * 0.6 && l < 135) return 'brass';
  return 'other';
}

/** WHAT A TURRET OF HERS IS FOR, seen in its outline: a fat mortar with its bombs behind it; a coil of stepped rings with a ball of light; two tall
 * bottles of fuel and a long nozzle with a lip. All on today's legs and turntable, along today's aim, kicked and folded as today. */
export type Job = 'mortar' | 'coil' | 'flamer';
/** Set while the flame-thrower is painted: it is built as the bombs' (dev/sculpt_contraption.ts knows of no third kind). */
export const MACHINE = { flames: false, lip: [0, 0, 0] as V3 };

/** The pieces of a machine, from its solids. `F`: the way it looks (its furnace's bars stand across it), for a Golem. */
export function machineSolid(sc: Sculpt, big: boolean, job?: Job): Solid7 {
  const b = new Solid7();
  b.sun = 0.56;
  // (`u` along a sheet, `v` round it, in the whole solid's own measure: a seam at each whole number of u, rivets each side of it, rust run from it)
  const sheet = (rust: number) => (u: number, v: number, t: number): number | readonly [number, number] => {
    const f = u - Math.floor(u), col = Math.floor(v * 14), h = hash(col * 7 + Math.floor(u) * 31);
    if (big && u >= 1 && f < 0.42 * h && h > 0.7) return [rust, Math.max(1, t - (f > 0.2 ? 0 : 1))];
    return 0;
  };
  const rust = b.stuff({ ramp: RUST, gain: 1.3, takes: 0.4 });
  const step7 = big ? [1, 1, 2, 3, 4, 5, 5] : [1, 1, 2, 3, 3, 4, 5];
  const plate = b.stuff({ ramp: BRONZE, gain: 1.55, lift: big ? -0.13 : -0.12, steps: step7, seam: 0.45, whole: big ? 4 : 3, edge: true, spark: 26, paint: sheet(rust) });
  const brass = b.stuff({ ramp: BRONZE, gain: 1.5, lift: big ? -0.06 : 0.0, least: big ? 0 : 2, steps: big ? step7 : [1, 2, 2, 3, 4, 4, 5], seam: 0.45, whole: 3, edge: big, spark: big ? 18 : undefined });
  const iron = b.stuff({ ramp: IRON, gain: 1.45, lift: -0.13, steps: step7, seam: 0.45, whole: 3, edge: true, spark: big ? 22 : undefined });
  const copper = b.stuff({ ramp: COPPERS, gain: big ? 1.45 : 1.25, lift: big ? -0.1 : -0.14, least: big ? 0 : 1, steps: step7, seam: 0.45, whole: 3, edge: big, spark: big ? 16 : undefined });
  const rod = b.stuff({ ramp: IRON, gain: 1.3, lift: 0.12, steps: [2, 2, 3, 4, 5, 6, 6], seam: 0.4, whole: 2, bold: 1.4 });
  const soot = b.stuff({ ramp: SOOT, gain: 1.2, lift: -0.08, seam: 0.5, whole: 3, takes: 0.8 });
  const bore = b.stuff({ ramp: SOOT, takes: 0.3, paint: (_u, _v, t) => -t });
  const rivet = b.stuff({ ramp: BRONZE, takes: 0 });
  const others = new Map<string, number>(), lamps = new Map<number, number>();
  const bomb = b.stuff({ ramp: SOOT, gain: 1.6, lift: 0.0, steps: [1, 1, 2, 3, 4, 5, 6], seam: 0.4, whole: 2, spark: 8 });
  const pilot2 = b.stuff({ ramp: FIRE, takes: 0, glows: true, bold: 2, paint: (_u, _v, t) => 4 - t });
  const pilot = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, _v, t) => 1 - t });
  const glassy = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, v, t) => (v < 0.35 || v > 0.9 ? 2 : 3) - t });
  const furnace = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, v, t) => (v > 0.7 ? 1 : v > 0.3 ? 3 : 5) - t });
  const white = b.stuff({ ramp: FIRE, takes: 0, glows: true, paint: (_u, _v, t) => 6 - t });
  const probe = (m: Mat, prim: Prim, tone: number, p: V3): string => m.paint?.({ p, n: [0, 0, 1], nl: 0.5, tone, prim, x: 0, y: 0 } as Hit) ?? m.ramp[tone];
  /** A light, in the colours it burns in now (it goes out with its Golem; a hoop heats with its shot). */
  const lamp = (mi: number, prim: Prim, p: V3): number => {
    let s = lamps.get(mi);
    if (s === undefined) {
      const c = [0, 1, 2, 3, 4].map((t) => probe(sc.mats[mi], prim, t, p)), on = lum(rgb(c[4])) > 120;
      const mid = rgb(c[2]);
      lamps.set(mi, (s = b.stuff({ ramp: on ? FIRE : seven([c[0], c[1], c[2], c[3], c[4]]), takes: 0, glows: true, seam: on ? undefined : 0.4, paint: on ? (_u, v, t) => (!big ? (v < 0.3 ? 5 : v < 0.65 ? 3 : 2) : lum(mid) > 190 ? (v < 0.5 ? 6 : 5) : v < 0.5 ? 5 : 3) - t : undefined })));
    }
    return s;
  };
  const lit = (mi: number, prim: Prim, p: V3): boolean => lum(rgb(probe(sc.mats[mi], prim, 4, p))) > 120;
  const other = (mi: number): number => {
    const m = sc.mats[mi], key = m.ramp.join();
    let s = others.get(key);
    if (s === undefined) {
      const pale = Math.min(...rgb(m.ramp[3])) > 120;
      others.set(key, (s = b.stuff({ ramp: seven(m.ramp), gain: 1.35, lift: pale ? -0.1 : 0.02, steps: step7, seam: 0.45, whole: 3 })));
    }
    return s;
  };

  /** Rivets on a ring of a part: dots of its lit brass, where they are seen. */
  const rivets = (on: string, pts: readonly V3[], n: V3 | null, tone = 5): void => { for (const p of pts) b.dot(n ? at3(p, n, 0.05) : p, rivet, tone, on, 0, 0, 1.0); };
  const turned = (axis: V3): readonly [V3, V3] => {
    const x = norm(sub([0, 0, 1], mul(axis, axis[2])), norm(cross(axis, [1, 0.3, 0])));
    return [x, cross(axis, x)];
  };
  /** A round thing turned on a lathe: along `axis` from `c`, [how far along, how far out] each; its own name for every sheet between two of `cuts`. */
  const lathe = (name: string, m: number, c: V3, axis: V3, prof: readonly (readonly [number, number])[], n: number, o: { cap?: readonly [boolean, boolean]; own?: readonly number[]; u0?: number; dk?: number } = {}): void => {
    const [x, y] = turned(axis), rows = prof.map(([a, r]) => ring(at3(c, axis, a), mul(x, r), mul(y, r), n, undefined, 180 / n));
    for (let i = 0; i + 1 < rows.length; i++) {
      const k = o.own?.[i] ?? 0, nm = k ? `${name}~${k}` : name;
      for (let j = 0; j < n; j++) {
        const j2 = (j + 1) % n;
        b.quad(nm, m, rows[i][j], rows[i + 1][j], rows[i + 1][j2], rows[i][j2], o.dk ?? 0, -1, [k + (o.own ? 0 : i / rows.length), j / n, k + (o.own ? 1 : (i + 1) / rows.length), (j + 1) / n]);
      }
    }
    for (const [on, i, nm] of [[o.cap?.[0], 0, name], [o.cap?.[1], rows.length - 1, o.own?.[rows.length - 2] ? `${name}~${o.own[rows.length - 2]}` : name]] as const) {
      if (!on) continue;
      const r = rows[i], mid = at3(c, axis, prof[i][0]);
      for (let j = 0; j < n; j++) b.tri(nm, m, mid, r[j], r[(j + 1) % n], 0, -1, [0, 0.4, 0, 0.4, 0, 0.4]);
    }
  };
  const sides = (r: number): number => (r < 1.3 ? 5 : r < 3 ? 6 : r < 6 ? 8 : 12);

  const count = new Map<string, number>();
  const GRATE = { k: 1.3, up: 0.1, out: 1.6 };
  // (its mouth tipped up a little: he looks down at it from above, and its fire is what he should see)
  const looks = (v: V3): V3 => norm(add(norm(v), [0, 0, 0.5]));
  sc.prims.forEach((q0) => {
    let q = q0;
    if (q.carve || (job && (q.piece === 'barrel' || q.piece === 'magazine' || (q.piece === 'gear' && job !== 'mortar') || (q.piece === 'body' && q.tag === 'housing')))) return;
    const mt = sc.mats[q.mat], fam = family(mt), tag = q.tag ?? '', i = count.get(q.piece + tag) ?? 0;
    count.set(q.piece + tag, i + 1);
    const name = `${q.piece}:${tag}:${i}`;
    // (a window's middle is its gear's hub: its fire is asked a little off it)
    const mid: V3 = q.k === 'cone' ? lerp3(q.a, q.b, 0.5) : q.k === 'tri' ? q.a : tag === 'window' ? at3(q.c, [...q.axes].sort((p, r) => len(r) - len(p))[0], 0.3) : q.c;
    const glows = (fam === 'light' || (fam !== 'other' && isCyan(probe(mt, q, 3, mid)))) && lit(q.mat, q, mid);
    const m = glows || fam === 'light' ? lamp(q.mat, q, mid) : fam === 'brass' ? brass : fam === 'iron' ? iron : fam === 'copper' ? copper : fam === 'dark' ? soot : other(q.mat);
    if (q.k === 'tri') { b.tri(name, m, q.a, q.b, q.c); b.tri(name, m, q.a, q.c, q.b); return; }
    if (q.k === 'cone') {
      // (a small barrel ends where its mouth is)
      const mouth = tag === 'barrel' && !big ? sc.prims.find((p) => p.k === 'ell' && p.tag === 'bore' && p.piece === q.piece) as Extract<Prim, { k: 'ell' }> | undefined : undefined;
      if (mouth) {
        const w = sub(q.b, q.a), k = dot(sub(mouth.c, q.a), w) / dot(w, w);
        if (k > 0.2 && k < 1) q = { ...q, b: lerp3(q.a, q.b, k), rb: q.ra + (q.rb - q.ra) * k };
      }
      const v = sub(q.b, q.a), L = len(v), ax = norm(v, [0, 0, 1]), { ra, rb } = q;
      if (tag === 'tyre' || tag === 'roller') {
        // THE TYRE: iron, its lugs standing off it one after another, turned as far as its wheel is
        const spoke = sc.prims.find((p) => p.k === 'cone' && p.tag === 'spoke') as Extract<Prim, { k: 'cone' }> | undefined;
        const x = spoke ? norm(sub(spoke.b, mul(ax, dot(sub(spoke.b, spoke.a), ax)))) : [1, 0, 0] as V3;
        const d = spoke ? norm(sub(sub(spoke.b, spoke.a), mul(ax, dot(sub(spoke.b, spoke.a), ax)))) : turned(ax)[0], y = cross(ax, d), n = 28, hub = lerp3(q.a, q.b, 0.5);
        void x;
        const R = (j: number, s: number, r: number): V3 => { const a = (j / n) * Math.PI * 2; return at3(at3(hub, ax, s * L * 0.5), d, Math.cos(a) * r, y, Math.sin(a) * r); };
        for (let j = 0; j < n; j++) {
          const r = j % 2 ? ra * 0.94 : ra * 1.02;
          b.quad('tyre', j % 2 ? soot : iron, R(j, -1, r), R(j + 1, -1, r), R(j + 1, 1, r), R(j, 1, r), j % 2 ? 0 : 0.04);
          for (const s of [-1, 1]) {
            b.quad('tyre', iron, R(j, s, r), R(j + 1, s, r), R(j + 1, s, ra * 0.8), R(j, s, ra * 0.8), -0.05);
            b.tri('well', soot, R(j, s * 0.7, ra * 0.82), R(j + 1, s * 0.7, ra * 0.82), at3(hub, ax, s * L * 0.35), -0.1);
          }
        }
        return;
      }
      if (tag === 'cap') { lathe(name, m, mid, ax, [[-L * 0.5 - 0.7, ra * 0.62], [-L * 0.3, ra * 0.95], [L * 0.6, ra], [L * 0.6, ra * 0.62]], 8, { cap: [true, false] }); return; }
      if (tag === 'mouth') {
        if (glows) lathe(name, m, mid, ax, [[L * 0.2, ra * 1.05], [L * 1.4, ra * 0.5]], 7, { cap: [true, true] });
        else lathe(name, bore, mid, ax, [[-0.2, ra * 1.02], [0, ra * 1.0]], 8, { cap: [false, true] });
        return;
      }
      if (tag === 'piston' || tag === 'pin') {
        // (a bright rod that slides in a sleeve)
        lathe(name, rod, q.a, ax, [[0, ra * 0.8], [L, rb * 0.8]], 5, { cap: [true, true] });
        lathe(name + 's', iron, q.a, ax, [[-0.3, ra * 1.45], [L * 0.45, ra * 1.45]], 6, { cap: [true, true] });
        return;
      }
      if (tag === 'rim' || tag === 'band') { lathe(`${q.piece}:${tag}`, m, q.a, ax, [[-0.1, ra], [L + 0.1, rb]], 5); return; }
      if (tag === 'spoke') { lathe(`${q.piece}:${tag}`, m, q.a, ax, [[0, ra], [L, rb]], 4); return; }
      if (tag === 'drum' && big && L > 8) {
        // THE BOILER: three courses of sheet, each lapped over the next, a dished end
        const r = (t: number): number => ra + (rb - ra) * t;
        lathe(name, plate, q.a, ax, [[-ra * 0.72, ra * 0.45], [-ra * 0.4, ra * 0.84], [0, ra], [L * 0.32, r(0.32)], [L * 0.32, r(0.32) + 0.75], [L * 0.7, r(0.7) + 0.75], [L * 0.7, r(0.7) + 1.4], [L + rb * 0.35, rb * 1.02]], 14, { cap: [true, true], own: [1, 1, 1, 2, 2, 3, 3] });
        const [x, y] = turned(ax);
        for (const [t, k, o] of [[0.25, 1, 0], [0.42, 2, 0.75], [0.63, 2, 0.75], [0.8, 3, 1.4]] as const) rivets(`${name}~${k}`, ring(at3(q.a, ax, L * t), mul(x, r(t) + o), mul(y, r(t) + o), 16), null, 2);
        return;
      }
      if (tag === 'barrel' && Math.max(ra, rb) > 2.4) {
        // A BARREL: staves drawn round it, a thicker breech end, its inside black (its muzzle has the mouth)
        lathe(name, m, q.a, ax, [[-0.6, ra * 1.06], [L * 0.22, ra * 1.06], [L * 0.22, ra * 0.92], [L, rb * 0.96]], 12, { cap: [true, true], own: [0, 1, 1] });
        return;
      }
      if (tag === 'gauntlet' || tag === 'greave') { lathe(name, plate, q.a, ax, [[-0.5, ra * 0.9], [L * 0.5, (ra + rb) * 0.52], [L * 0.5, (ra + rb) * 0.52 + 0.8], [L + 0.6, rb * 1.05]], 10, { cap: [true, true], own: [1, 1, 2] }); return; }
      const n = sides(Math.max(ra, rb)), round = tag === 'drum' ? 0.25 : 0.55;
      lathe(name, m, q.a, ax, [[-ra * round, ra * 0.55], [-ra * 0.05, ra], [L + rb * 0.05, rb], [L + rb * round, rb * 0.55]], n, { cap: [true, true] });
      if (tag === 'stack' && L > 8) for (const t of [0.12, 0.55]) lathe(`${name}h${t}`, copper, at3(q.a, ax, L * t), ax, [[0, ra * 1.12], [0.2, ra * 1.35], [1.3, ra * 1.35], [1.5, ra * 1.12]], n, { cap: [true, true] });
      return;
    }
    const [A, B, C] = q.axes, la = len(A), lb = len(B), lc = len(C);
    if (q.k === 'box') {
      const all = [[A, la], [B, lb], [C, lc]] as [V3, number][], thin = [...all].sort((p, r) => p[1] - r[1])[0], [e1, e2] = all.filter((p) => p !== thin);
      if (q.round > 0.6 * e1[1] && Math.abs(e1[1] - e2[1]) < 0.35 * e1[1] && thin[1] < e1[1] * 0.6) {
        // A HOOP, A MUZZLE, A BORE: turned round about its thin way
        const ax = norm(thin[0]), h = thin[1], r = e1[1];
        if (tag === 'bore' || fam === 'dark') {
          // (deep: a black mouth, its far wall catching what light there is, and at the back of it the pilot flame)
          lathe(name, bore, q.c, ax, [[h * 0.8, r * 1.02], [h * 0.82, r * 0.98]], 14, { cap: [false, true] });
          lathe(name + 'p', pilot, at3(q.c, ax, h * 0.86), ax, [[0, r * 0.34], [0.05, r * 0.3]], 7, { cap: [false, true] });
          return;
        }
        const wide = tag === 'muzzle';
        lathe(name, m, q.c, ax, wide ? [[-h * 1.8, r * 0.78], [-h * 0.7, r * 0.96], [h * 0.95, r * 1.04], [h, r * 0.62]] : [[-h, r * 0.86], [-h * 0.8, r], [h * 0.8, r], [h, r * 0.86]], 14, { cap: [true, true], own: wide ? [0, 1, 2] : undefined });
        if (wide) { const [x, y] = turned(ax); rivets(`${name}~2`, ring(at3(q.c, ax, h), mul(x, r * 0.84), mul(y, r * 0.84), big ? 10 : 6), ax, 3); }
        return;
      }
      // a block of plate, its long edges cut off
      const [T, U, V] = [...all].sort((p, r) => r[1] - p[1]).map((p) => p[0]);
      const { c: mc } = q, cut = Math.min(0.32, (q.round || 0.2) / Math.max(0.3, Math.min(len(U), len(V))) * 0.6 + 0.08);
      const face = [[1, 1 - cut], [1 - cut, 1], [-1 + cut, 1], [-1, 1 - cut], [-1, -1 + cut], [-1 + cut, -1], [1 - cut, -1], [1, -1 + cut]] as const;
      b.loft(tag === 'guard' ? `${q.piece}:guard` : name, m, [face.map(([x, y]) => at3(at3(mc, T, -1), U, x, V, y)), face.map(([x, y]) => at3(at3(mc, T, 1), U, x, V, y))], { cap: [true, true] });
      return;
    }
    // A BALL OR A DISC
    const [big1, big2, small] = [...q.axes].sort((p, r) => len(r) - len(p)), ls = len(small);
    if (tag === 'window') {
      // THE FURNACE: the fire far in, bright at its heart, and ribs of iron before it: they stand black against it, lit from within on their edges
      const ax = looks(small), [y0] = turned(ax), x0 = cross(y0, ax), r = len(big1) * GRATE.k, M = m, hot = lit(q.mat, q, mid);
      q = { ...q, c: at3(at3(q.c, y0, r * GRATE.up), ax, GRATE.out) };
      const { c: at0 } = q;
      const fire = hot ? furnace : M;
      lathe(name, bore, at0, ax, [[ls + 0.3, r * 1.1], [ls + 0.31, r]], 14, { cap: [false, true] });
      const flame = (k: number, a: number, v: number): void => {
        const pts = ring(at3(at0, ax, ls + a), mul(x0, r * k * 1.05), mul(y0, r * k), 10, (_d, j) => 0.85 + 0.25 * hash(j * 3 + k * 10));
        for (let j = 0; j < 10; j++) b.tri(name + 'f', fire, at3(at0, ax, ls + a), pts[j], pts[(j + 1) % 10], 0, -1, [0, v, 0, v, 0, v]);
      };
      flame(0.98, 0.5, 0.9); flame(0.68, 0.6, 0.5); flame(0.32, 0.7, 0.1);
      for (const k of [-0.36, 0.36]) b.block(`${name}r${k}`, bore, at3(at3(at0, ax, ls + 1.5), x0, k * r), mul(y0, r * Math.sqrt(1 - k * k) * 1.02), mul(x0, 0.6), mul(ax, 0.5), 0.05);
      if (hot) b.glows.push({ a: at3(at0, ax, ls + 3), b: at3(at0, ax, ls + 3), r: r * 2.2, k: 1.25 });
      return;
    }
    if (tag === 'bore') {
      // (a small gun's mouth: black, a bright lip round it, the pilot flame deep in it)
      const barrel = sc.prims.filter((p) => p.k === 'cone' && p.tag === 'barrel' && p.piece === q.piece).pop() as Extract<Prim, { k: 'cone' }> | undefined;
      let ax = norm(small);
      if (barrel && dot(ax, sub(barrel.b, barrel.a)) < 0) ax = mul(ax, -1);
      const r = len(big1);
      lathe(name + 'l', brass, q.c, ax, [[-0.6, r * 1.5], [0.7, r * 1.6], [0.8, r * 1.1]], 10, { dk: 0.06 });
      lathe(name, bore, q.c, ax, [[0.6, r * 1.2], [0.75, r * 1.15]], 10, { cap: [false, true] });
      lathe(name + 'p', pilot, at3(q.c, ax, 0.85), ax, [[0, r * 0.62], [0.05, r * 0.55]], 5, { cap: [false, true] });
      return;
    }
    if (tag === 'bezel') { const ax = looks(small), [x, y] = turned(ax), r = len(big1) * GRATE.k * 0.95, c = at3(at3(q.c, x, r * GRATE.up), ax, GRATE.out); lathe(name, iron, c, ax, [[-ls * 4, r * 0.9], [ls * 0.4, r * 1.12], [ls * 1.6, r * 1.06], [ls * 1.6, r * 0.84]], 14, { own: [0, 1, 2] }); rivets(`${name}~2`, ring(at3(c, ax, ls * 1.6), mul(x, r * 0.96), mul(y, r * 0.96), 8), ax, 2); return; }
    if (tag === 'lens' && glows) {
      // AN EYE: cyan glass, dark at its rim, the light small and white in the middle of it
      const ax = norm(small), R0 = len(big1);
      lathe(name, glassy, q.c, ax, [[0, R0 * 1.05], [ls, R0 * 0.95]], 9, { cap: [false, true] });
      lathe(name + 'p', white, at3(q.c, ax, ls + 0.1), ax, [[0, R0 * 0.5], [0.1, R0 * 0.42]], 6, { cap: [false, true] });
      b.glows.push({ a: at3(q.c, ax, ls), b: at3(q.c, ax, ls), r: R0 * 2.2, k: 0.9 });
      return;
    }
    if (glows || tag === 'lens' || tag === 'lamp') {
      // (an eye or a lamp: a pupil of white in cyan, no neon ball)
      const ax = norm(small), flat = ls < len(big1) * 0.8;
      if (flat) lathe(name, m, q.c, ax, [[0, len(big1)], [ls, len(big1) * 0.8]], 8, { cap: [false, true] });
      else b.ball(name, m, q.c, mul(q.axes[0], 0.9), mul(q.axes[1], 0.9), mul(q.axes[2], 0.9), 4, 6);
      if (lum(rgb(probe(mt, q, 4, mid))) > 120) b.glows.push({ a: at3(q.c, ax, ls), b: at3(q.c, ax, ls), r: len(big1) * 1.9, k: 0.9 });
      return;
    }
    if (ls < len(big1) * 0.42) {
      const ax = norm(small), k = len(big2) / len(big1), x = norm(big1), y = cross(ax, x), r = len(big1), n = r > 4 ? 14 : r > 2 ? 10 : 7, gear = tag === 'gear', rows = [[-ls, 0.9], [-ls * 0.6, 1], [ls * 0.6, 1], [ls, 0.88]].map(([a, s]) => ring(at3(q.c, ax, a), mul(x, r * s), mul(y, r * s * k), gear ? 16 : n, gear ? (_d, j) => (j % 2 ? 0.84 : 1.06) : undefined));
      b.loft(name, m, rows, { cap: [true, true] });
      if (gear) for (const s of [1, -1]) b.dot(at3(q.c, ax, s * ls * 1.02), bore, 0, name);
      return;
    }
    // A GREAT ROUND CASTING (chest, shoulder, breech, hip): sheets cut like an orange's between a collar and a crown, riveted along the collar
    const r = Math.max(la, lb, lc), body = big && r > 4.4 && fam === 'brass';
    if (!body) { b.ball(name, m, q.c, A, B, C, r > 4 ? 6 : 4, r > 4 ? 10 : 7); return; }
    // (its crown toward its shortest or upright way, so that the seam runs round it as a boiler's would)
    const nv = 12, cut = [-90, -52, -16, -16, 24, 58, 90], own = [1, 1, 1, 2, 2, 3], rows = cut.map((deg, k) => {
      const a = (deg * Math.PI) / 180, c = Math.max(0.03, Math.cos(a)) * (k === 3 || k === 4 ? 1.07 : 1), z = Math.sin(a);
      return Array.from({ length: nv }, (_, j) => { const w = ((j + 0.5) / nv) * Math.PI * 2; return add(at3(q.c, C, z), add(mul(A, Math.cos(w) * c), mul(B, Math.sin(w) * c))); });
    });
    for (let k = 0; k + 1 < rows.length; k++) for (let j = 0; j < nv; j++) { const j2 = (j + 1) % nv; b.quad(`${name}~${own[k]}`, plate, rows[k][j], rows[k + 1][j], rows[k + 1][j2], rows[k][j2], 0, -1, [4 - own[k] + 0.98, j / nv, 4 - own[k], (j + 1) / nv]); }
    rivets(`${name}~2`, rows[3].map((p, j) => lerp3(p, rows[4][j], 0.25)), null, 2);
    if (r > 6) rivets(`${name}~3`, rows[4].map((p, j) => lerp3(p, rows[5][j], 0.3)), null, 2);
  });
  if (job) {
    // ITS WORKS, along its aim: from the foot of today's barrel or coil to its end, at the size it is unfolded to (`K`)
    const of = (tag: string): Prim[] => sc.prims.filter((p) => p.tag === tag);
    const [c0, c1] = of('housing') as Extract<Prim, { k: 'cone' }>[], K = c0.ra / 5.4, up = norm(sub(c0.b, c0.a), [0, 0, 1]);
    const tube = of(job === 'coil' ? 'coilbase' : 'barrel') as Extract<Prim, { k: 'cone' }>[], end = (of('terminal')[0] ?? of('bore')[0]) as Extract<Prim, { k: 'ell' }>;
    const a = tube[0].a, tip = end ? end.c : tube[tube.length - 1].b, ax = norm(sub(tip, a)), L = len(sub(tip, a)), back = norm(sub(mul(ax, -1), mul(up, -dot(ax, up))), [0, -1, 0]), across = cross(up, back);
    void c1;
    // (the turntable: a low iron drum in a brass ring)
    lathe('table', iron, c0.a, up, [[-0.6 * K, 4.2 * K], [0, 4.9 * K], [2.2 * K, 4.3 * K], [2.6 * K, 2.6 * K]], 10, { cap: [true, true], dk: 0.08 });
    if (job === 'mortar') {
      // THE MORTAR: a short fat pot, as wide as it is long, its bell black inside; behind it three round bombs in a cradle, their fuses up
      lathe('pot', copper, a, ax, [[-3.0 * K, 1.6 * K], [-2.2 * K, 3.2 * K], [0, 3.9 * K], [L * 0.55, 3.4 * K]], 12, { cap: [true, false], dk: 0.05 });
      lathe('ringA', brass, at3(a, ax, L * 0.12), ax, [[-0.7 * K, 3.9 * K], [-0.6 * K, 4.6 * K], [0.6 * K, 4.6 * K], [0.7 * K, 3.9 * K]], 12, {});
      lathe('bell', brass, at3(a, ax, L * 0.55), ax, [[0, 3.4 * K], [L * 0.28, 4.4 * K], [L * 0.45, 5.6 * K], [L * 0.52, 5.4 * K], [L * 0.52, 4.4 * K]], 14, {});
      lathe('mouth', bore, at3(a, ax, L * 1.06), ax, [[0, 4.5 * K], [0.02, 4.4 * K]], 14, { cap: [false, true] });
      const cr = at3(a, back, 5.6 * K, up, -0.4 * K);
      b.block('cradle', iron, at3(cr, up, -1.6 * K), mul(across, 4.6 * K), mul(back, 2.2 * K), mul(up, 0.6 * K), 0.05);
      for (const [x, y] of [[-2.3, 0.9], [2.3, 0.9], [0, 4.7]]) {
        const p = at3(at3(cr, across, x * K), up, y * K);
        b.ball(`bomb${x}`, bomb, p, mul(across, 2.35 * K), mul(back, 2.35 * K), mul(up, 2.35 * K), 5, 9);
        lathe(`fuse${x}`, brass, at3(p, up, 2.0 * K), up, [[0, 0.9 * K], [0.8 * K, 0.8 * K]], 5, { cap: [false, true] });
        if (x === 0) lathe('wick', rod, at3(p, up, 2.8 * K), up, [[0, 0.45 * K], [1.6 * K, 0.4 * K]], 4, { cap: [true, true] });
      }
    } else if (job === 'coil') {
      // THE COIL: an iron core, three rings of copper stepped down from great to small, a ball of light in a claw; behind, its dynamo on edge
      lathe('core', soot, a, ax, [[-1.5 * K, 2.2 * K], [L * 0.86, 1.2 * K]], 8, { cap: [true, true] });
      [[0.05, 5.6], [0.34, 4.5], [0.62, 3.4]].forEach(([k, r], i) => lathe(`turn${i}`, copper, at3(a, ax, L * k), ax, [[-0.6 * K, r * 0.86 * K], [-0.5 * K, r * K], [0.5 * K, r * K], [0.6 * K, r * 0.86 * K]], 14, { cap: [true, true], dk: 0.05 }));
      for (let i = 0; i < 3; i++) {
        const w = (i / 3) * Math.PI * 2 + 0.5, [x, y] = turned(ax), o = at3([0, 0, 0], x, Math.cos(w), y, Math.sin(w));
        b.loft(`claw${i}`, rod, [0, 1, 2].map((k) => { const p = at3(at3(a, ax, L * (0.78 + 0.1 * k)), o, [1.2, 2.9, 2.5][k] * K); return [at3(p, o, 0.5 * K), at3(p, cross(ax, o), 0.5 * K), at3(p, o, -0.5 * K), at3(p, cross(ax, o), -0.5 * K)]; }), { cap: [true, true] });
      }
      const on = !end || lum(rgb(probe(sc.mats[end.mat], end, 4, end.c))) > 90;
      b.ball('ball', on ? glassy : soot, tip, mul(ax, 2.3 * K), mul(across, 2.3 * K), mul(cross(ax, across), 2.3 * K), 5, 9);
      if (on) b.dot(at3(at3(tip, up, 1.2 * K), across, -0.6 * K), white, 6, 'ball', 0, 0, 4);
      if (on) b.glows.push({ a: tip, b: tip, r: 6 * K, k: 0.9 });
      const dy = at3(a, back, 5.0 * K, up, 1.8 * K);
      lathe('dynamo', iron, dy, across, [[-1.7 * K, 3.0 * K], [-1.4 * K, 3.9 * K], [1.4 * K, 3.9 * K], [1.7 * K, 3.0 * K]], 12, { cap: [true, true], dk: 0.05 });
      lathe('hub', brass, dy, across, [[-2.5 * K, 1.3 * K], [2.5 * K, 1.3 * K]], 7, { cap: [true, true] });
    } else {
      // THE FLAME-THROWER: two tall bottles of fuel strapped side by side behind; a long thin pipe carried level, a broad flat lip and the pilot under it
      const base = at3(a, back, 3.6 * K, up, -1.4 * K), out = norm(sub(mul(back, -1), mul(up, -0.12))), foot = at3(a, up, 0.6 * K), lip = at3(foot, out, L * 1.02);
      for (const e of [1, -1]) {
        const b0 = at3(base, across, e * 2.9 * K);
        lathe(`tank${e}`, brass, b0, up, [[0, 2.0 * K], [0.5 * K, 2.8 * K], [8.2 * K, 2.8 * K], [10.0 * K, 1.9 * K], [10.6 * K, 0.8 * K]], 9, { cap: [true, true], dk: e > 0 ? 0.03 : 0 });
        lathe(`valve${e}`, rod, at3(b0, up, 10.4 * K), up, [[0, 0.8 * K], [1.5 * K, 0.8 * K]], 5, { cap: [true, true] });
      }
      b.block('strap', iron, at3(base, up, 5.4 * K), mul(across, 6.0 * K), mul(back, 3.1 * K), mul(up, 0.75 * K), 0.04);
      lathe('pipe', iron, foot, out, [[-3.2 * K, 1.9 * K], [0, 2.0 * K], [L * 0.2, 1.3 * K], [L * 0.75, 1.3 * K]], 7, { cap: [true, true], dk: 0.06 });
      const sv = cross(out, up), hv = cross(sv, out), sect = (k: number, w: number, h: number): V3[] => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, y]) => at3(at3(foot, out, L * k), sv, x * w * K, hv, y * h * K));
      b.loft('lip', copper, [sect(0.68, 1.4, 1.4), sect(0.92, 3.5, 1.7), sect(1.04, 3.8, 1.9)], { cap: [true, false], dk: () => 0.06 });
      MACHINE.lip = lip;
      const m4 = sect(1.03, 3.2, 1.3);
      b.quad('slot', bore, m4[0], m4[1], m4[2], m4[3]);
      const f4 = sect(1.08, 1.4, 0.8);
      b.quad('flame', pilot2, f4[0], f4[1], f4[2], f4[3]);
      b.glows.push({ a: lip, b: lip, r: 3.6 * K, k: 0.8 });
    }
  }
  return b;
}

/** A machine of hers, painted: in place of the old sculptor's `draw`. */
export function paintMachineAnew(sc: Sculpt, view: PaintView, rim: string | null, big: boolean, job?: Job, size: { w: number; h: number; ax: number; ay: number } = CANVAS3): Drawn {
  const raw = stage(view, size.ax, size.ay, size), sheets: Sheet[] = [];
  const d = paint7(machineSolid(sc, big, job === 'mortar' && MACHINE.flames ? 'flamer' : job), turnedStage(raw, sc.spin), sheets, size.w, size.h, rim);
  return { px: d.px, z: d.z, stuff: d.stuff, st: raw };
}
