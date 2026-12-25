// THE PRINCESS'S SPECTRAL STEED, PAINTED ANEW: a horse of mist and moonlight, a true horse under it: shoulder, elbow, knee, fetlock, hoof; stifle, hock;
// a deep breast, a hard round haunch. Its mane and the root of its tail are nettles. How it is posed: art/princess_anew_moves.ts. Its joints are today's
// (art/spectral_steed.ts), on a horse as much greater as she is.
import type { Solid7 } from './anew_solid';
import { along } from './anew_solid';
import { hash } from './kit';
import { add, cross, dot, len, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const D = Math.PI / 180;
/** Its size, over a horse of 50 at the withers. */
export const STEED = 1.28;
const S = STEED;
export type Leg = readonly [number, number, number];
export interface SteedAt {
  x: number; y: number; z: number; yaw: number; pitch: number; roll: number;
  /** Its neck arched up and in (1) or stretched out (0); its tail lifted, degrees; its own clock; how much of it is there (0 to 1). */
  arch: number; tail: number; churn: number; there: number;
  /** Near fore, off fore, near hind, off hind: each bone's swing from the one above it, degrees, forward. */
  legs: readonly [Leg, Leg, Leg, Leg];
  plant: readonly [V3, V3, V3, V3]; grip: readonly [number, number, number, number];
}
const at = (fx: number, ly: number): V3 => [fx * S, ly * S, 0];
export const STEED_READY: SteedAt = {
  x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, arch: 1, tail: 14, churn: 0, there: 1,
  legs: [[-2, -1, 30], [-2, -1, 30], [-20, 24, 35], [-20, 24, 35]], plant: [at(15, 5.6), at(15, -5.6), at(-17, 6), at(-17, -6)], grip: [1, 1, 1, 1],
};
function turn(v: V3, yaw: number, pitch: number, roll: number): V3 {
  const cr = Math.cos(roll * D), sr = Math.sin(roll * D), y1 = v[1] * cr - v[2] * sr, z1 = v[1] * sr + v[2] * cr;
  const cp = Math.cos(pitch * D), sp = Math.sin(pitch * D), x2 = v[0] * cp - z1 * sp, z2 = v[0] * sp + z1 * cp, cy = Math.cos(yaw * D), sy = Math.sin(yaw * D);
  return [x2 * cy - y1 * sy, x2 * sy + y1 * cy, z2];
}
/** (it is tipped about its croup as it rears, about its middle in the air) */
const PIV: V3 = [-4, 0, 38];
export const steedAt = (P: SteedAt, p: V3): V3 => add(add(turn(mul(sub(p, PIV), S), P.yaw, P.pitch, P.roll), mul(PIV, S)), [P.x, P.y, P.z]);
const turned = (P: SteedAt, v: V3): V3 => turn(v, P.yaw, P.pitch, P.roll);
export function seatOf(P: SteedAt): { at: V3; f: V3; l: V3; u: V3 } { return { at: steedAt(P, [2, 0, 50.5]), f: turned(P, [1, 0, 0]), l: turned(P, [0, 1, 0]), u: turned(P, [0, 0, 1]) }; }

const TOP: readonly V3[] = [[15, 5.0, 33], [15, -5.0, 33], [-16, 5.4, 37], [-16, -5.4, 37]];
const LONG: readonly (readonly [number, number, number])[] = [[15, 12.5, 5], [15, 12.5, 5], [18, 14.4, 5], [18, 14.4, 5]];
const HOOF = 3.0 * S;
interface LegAt { top: V3; knee: V3; fet: V3; end: V3; down: V3 }
function legOf(P: SteedAt, i: number): LegAt {
  const [a1, a2, a3] = P.legs[i], [l1, l2, l3] = LONG[i], top = steedAt(P, TOP[i]), dir = (a: number): V3 => turned(P, turn([0, 0, -1], 0, a, 0));
  const knee = add(top, mul(dir(a1), l1 * S)), fet = add(knee, mul(dir(a1 + a2), l2 * S)), end = add(fet, mul(dir(a1 + a2 + a3), l3 * S)), down = norm(lerp3(dir(a1 + a2 + a3), dir(a1 + a2), 0.35), [0, 0, -1]), g = P.grip[i];
  if (g <= 0) return { top, knee, fet, end, down };
  const pl = P.plant[i], sole: V3 = [pl[0], pl[1], Math.min(0, P.z + 12) + (1 - g) * 11], gw = Math.min(1, g / 0.7), w = gw * gw * (3 - 2 * gw), f0 = turned(P, [1, 0, 0]), fw = norm([f0[0], f0[1], 0], [1, 0, 0]);
  const pEnd: V3 = [sole[0], sole[1], sole[2] + HOOF], pFet = add(pEnd, add(mul(fw, -Math.sin(38 * D) * l3 * S), [0, 0, Math.cos(38 * D) * l3 * S]));
  const L1 = l1 * S, L2 = l2 * S, v = sub(pFet, top), d = Math.max(Math.abs(L1 - L2) + 0.01, Math.min(L1 + L2 - 0.01, len(v))), u = norm(v, [0, 0, -1]), want = mul(fw, i < 2 ? 1 : -1), n = norm(sub(want, mul(u, dot(want, u))), want);
  const ca = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca)), pK = add(top, add(mul(u, L1 * ca), mul(n, L1 * sa))), fI = add(top, mul(u, d)), eI = add(fI, sub(pEnd, pFet));
  return { top, knee: lerp3(knee, pK, w), fet: lerp3(fet, fI, w), end: lerp3(end, eI, w), down: norm(lerp3(down, [0, 0, -1], w), [0, 0, -1]) };
}
export const solesOf = (P: SteedAt): V3[] => [0, 1, 2, 3].map((i) => { const L = legOf(P, i); return add(L.end, mul(L.down, HOOF)); });
function neckOf(P: SteedAt): { crest: V3[]; throat: V3[]; poll: V3; hd: V3 } {
  const a = P.arch, mix = (p: V3, q: V3): V3 => lerp3(q, p, a);
  const cA: V3[] = [[10, 0, 52], [18, 0, 59], [24.5, 0, 65.5], [30, 0, 70], [35, 0, 71.5]], cS: V3[] = [[10, 0, 52], [20, 0, 56.5], [29, 0, 60], [37, 0, 62.5], [43, 0, 63.5]];
  const tA: V3[] = [[24, 0, 37], [27.5, 0, 46], [30.5, 0, 54], [33, 0, 60], [36, 0, 64]], tS: V3[] = [[24, 0, 37], [30, 0, 44], [36, 0, 50], [41, 0, 54], [44.5, 0, 56.5]];
  const crest = cA.map((p, i) => steedAt(P, mix(p, cS[i]))), throat = tA.map((p, i) => steedAt(P, mix(p, tS[i])));
  return { crest, throat, poll: crest[4], hd: turned(P, norm([0.34 * a + 0.86 * (1 - a), 0, -0.94 * a - 0.5 * (1 - a)])) };
}
/** What her gown lies over: its barrel, its haunches, its neck: [from, to, how thick]. */
export function bodyOf(P: SteedAt): [V3, V3, number][] {
  const N = neckOf(P);
  return [[steedAt(P, [17, 0, 42]), steedAt(P, [-20, 0, 42.5]), 10.6 * S], [steedAt(P, [10, 0, 45]), steedAt(P, [-4, 0, 43.5]), 9.4 * S], [lerp3(N.crest[0], N.throat[0], 0.45), lerp3(N.crest[2], N.throat[2], 0.5), 7.6 * S], [steedAt(P, [-16, 4, 36]), steedAt(P, [-16, -4, 36]), 8 * S]];
}
export const steedMarks = (P: SteedAt): Record<string, V3> => { const N = neckOf(P), s = solesOf(P); return { muzzle: add(N.poll, mul(N.hd, 17 * S)), poll: N.poll, chest: steedAt(P, [22, 0, 40]), croup: steedAt(P, [-22, 0, 48]), hoof0: s[0], hoof1: s[1], hoof2: s[2], hoof3: s[3] }; };

export interface SteedStuffs { mist: number; pale: number; hoof: number; eye: number }
/** THE HORSE, in flat pieces. `leaf`, `stem`: her nettles' own painters, for its mane and its tail's root. */
export function steedSolid(b: Solid7, m: SteedStuffs, P: SteedAt, leaf: (name: string, at: V3, out: V3, up: V3, long: number, seed: number) => void, stem: (name: string, pts: V3[], r0: number, r1: number) => void): void {
  const side = turned(P, [0, 1, 0]), up = turned(P, [0, 0, 1]), fw = turned(P, [1, 0, 0]);
  // ITS TRUNK: rings along it: how high its middle, half its height, half its width; the back a ridge, the belly drawn up behind the ribs
  const TR: readonly (readonly [number, number, number, number])[] = [[27, 42, 5.5, 5.0], [23, 41.5, 9.8, 7.6], [16, 42, 12.0, 8.8], [9, 42.2, 11.6, 9.0], [1, 41, 10.2, 9.2], [-7, 41.6, 9.2, 8.8], [-13, 43, 9.4, 9.0], [-19, 43.4, 9.6, 9.2], [-25, 42.6, 8.2, 7.4], [-28.5, 42, 4.6, 4.2]];
  const NR = 10;
  b.loft('steedtrunk', m.mist, TR.map(([x, z, h, w]) => Array.from({ length: NR }, (_, j) => { const a = ((j + 0.5) / NR) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); return steedAt(P, [x, q * w * (c > 0.5 ? 0.86 : 1), z + c * h]); })), { cap: [true, true], dk: (i, j) => (i > 3 && i < 6 && j % 2 ? -0.06 : 0) });
  // (its shoulder, its haunch: great flat muscles laid on the trunk, their edges cut)
  for (const q of [1, -1]) {
    const pl = (name: string, pts: readonly (readonly [number, number, number])[], mid: readonly [number, number, number]): void => { const c = steedAt(P, [mid[0], q * mid[1], mid[2]]), r = pts.map(([x, y, z]) => steedAt(P, [x, q * y, z])); r.forEach((p, i) => { const e = r[(i + 1) % r.length]; if (q > 0) b.tri(name, m.mist, c, p, e, 0.02); else b.tri(name, m.mist, c, e, p, 0.02); }); };
    pl(`steedshoulder${q}`, [[12, 5.2, 53], [18, 8.2, 47], [23.5, 7.6, 40], [20, 8.4, 33], [13, 9.0, 33], [9, 9.6, 41]], [16, 11.0, 41]);
    pl(`steedhaunch${q}`, [[-9, 7.4, 51], [-17, 6.6, 53], [-25, 6.8, 49], [-28, 6.6, 42], [-23, 9.0, 34], [-14, 10.0, 33], [-8, 9.8, 41]], [-17, 12.2, 43]);
  }
  // ITS NECK, deep at the breast, drawn fine at the throat; its head long and dry
  const N = neckOf(P), wN = [7.6, 6.2, 5.0, 4.2, 3.7];
  b.loft('steedneck', m.mist, N.crest.map((c, i) => { const t = N.throat[i], o = lerp3(c, t, 0.5), h = sub(c, o); return Array.from({ length: 8 }, (_, j) => { const a = ((j + 0.5) / 8) * Math.PI * 2, k = Math.cos(a); return add(o, add(mul(h, k), mul(side, Math.sin(a) * wN[i] * S * (k > 0.6 ? 0.55 : 1)))); }); }), { cap: [true, true], dk: (_i, j) => (j % 2 ? 0.03 : -0.03) });
  const hd = N.hd, face = norm(cross(hd, side), fw), H = (a: number, f: number, l: number): V3 => add(N.poll, add(mul(hd, a * S), add(mul(face, f * S), mul(side, l * S))));
  const HR: readonly (readonly [number, number, number, number])[] = [[-1.5, -1.2, 3.6, 2.9], [3, -1.4, 5.0, 3.7], [7.5, -0.6, 4.6, 3.3], [12, 0.6, 3.1, 2.4], [16, 0.9, 2.9, 2.5], [18.6, 0.5, 2.0, 1.9]];
  b.loft('steedhead', m.mist, HR.map(([a, f, h, w]) => Array.from({ length: 8 }, (_, j) => { const g = ((j + 0.5) / 8) * Math.PI * 2; return H(a, f + Math.cos(g) * h, Math.sin(g) * w); })), { cap: [true, true], dk: (i, j) => (i === 1 && (j === 2 || j === 5) ? 0.06 : 0) });
  for (const k of [1, -1]) {
    const e0 = H(-0.6, 1.4, k * 1.0), e1 = H(-0.4, 1.2, k * 3.2), tip = add(H(-6.2, 2.4, k * 2.8), mul(fw, -2 * (1 - P.arch)));
    b.tri(`steedear${k}`, m.mist, e0, e1, tip, 0.04); b.tri(`steedear${k}`, m.mist, e1, H(-0.8, -1.0, k * 2.4), tip, -0.08);
    // (its eye: a deep socket, and a small hard light in it)
    b.block(`steedsock${k}`, m.eye, H(5.0, 1.5, k * 3.35), mul(hd, 1.7), mul(face, 1.2), mul(side, 0.5), -0.6);
    b.block(`steedeye${k}`, m.eye, H(4.9, 1.6, k * 3.7), mul(hd, 0.95), mul(face, 0.8), mul(side, 0.5), 0.5);
    b.block(`steednos${k}`, m.eye, H(17.4, 2.0, k * 1.9), mul(hd, 0.9), mul(face, 0.6), mul(side, 0.4), -0.7);
  }
  // ITS LEGS
  for (let i = 0; i < 4; i++) {
    const L = legOf(P, i), hind = i >= 2, d1 = norm(sub(L.knee, L.top)), ref = norm(cross(side, d1), fw), n = `steedleg${i}`, up1 = add(L.top, mul(d1, (hind ? -5 : -4) * S));
    b.loft(`${n}a`, m.mist, along(hind ? [{ p: up1, x: 7.2 * S, y: 3.4 * S }, { p: lerp3(L.top, L.knee, 0.24), x: 6.6 * S, y: 3.6 * S }, { p: lerp3(L.top, L.knee, 0.62), x: 3.7 * S, y: 2.5 * S, o: -0.4 }, { p: lerp3(L.top, L.knee, 0.98), x: 2.3 * S, y: 1.9 * S, o: -0.5 }]
      : [{ p: up1, x: 5.6 * S, y: 3.0 * S }, { p: lerp3(L.top, L.knee, 0.25), x: 4.6 * S, y: 3.1 * S }, { p: lerp3(L.top, L.knee, 0.66), x: 2.7 * S, y: 2.2 * S }, { p: lerp3(L.top, L.knee, 0.97), x: 2.2 * S, y: 1.9 * S }], ref, 6, 0), { cap: [true, true] });
    const d2 = norm(sub(L.fet, L.knee)), r2 = norm(cross(side, d2), fw);
    b.loft(`${n}b`, m.mist, along([{ p: add(L.knee, mul(d2, -1.8 * S)), x: (hind ? 2.7 : 2.4) * S, y: 2.0 * S }, { p: add(L.knee, mul(d2, 1.4 * S)), x: 2.3 * S, y: 1.8 * S }, { p: lerp3(L.knee, L.fet, 0.4), x: 1.5 * S, y: 1.3 * S }, { p: lerp3(L.knee, L.fet, 0.84), x: 1.6 * S, y: 1.35 * S }, { p: L.fet, x: 2.1 * S, y: 1.7 * S }], r2, 6, 0), { cap: [true, true] });
    const d3 = norm(sub(L.end, L.fet)), r3 = norm(cross(side, d3), fw);
    b.loft(`${n}c`, m.mist, along([{ p: L.fet, x: 1.8 * S, y: 1.6 * S }, { p: L.end, x: 1.5 * S, y: 1.4 * S }], r3, 6, 0));
    const r4 = norm(cross(side, L.down), fw);
    b.loft(`steedhoof${i}`, m.hoof, along([{ p: add(L.end, mul(L.down, -0.6)), x: 1.9 * S, y: 1.7 * S }, { p: add(L.end, mul(L.down, HOOF)), x: 2.9 * S, y: 2.4 * S, o: 0.5 }], r4, 7, 0), { cap: [true, true] });
    // (long hair at the fetlock, blown back)
    for (let q = 0; q < 3; q++) { const o = add(L.fet, mul(side, (q - 1) * 1.2 * S)), e = add(add(o, mul(r3, -(3.4 + q % 2) * S)), mul(d3, 2.0 * S)); b.tri(`steedfeather${i}`, m.pale, add(o, mul(d3, -1.6 * S)), add(o, mul(d3, 1.6 * S)), e, 0); }
  }
  // ITS TAIL: long torn locks from high on its croup, streaming; nettles at its root
  const dock = steedAt(P, [-27, 0, 47.5]), ph = P.churn * Math.PI * 2;
  for (let j = 0; j < 7; j++) {
    const sp = (j - 3) / 3, L = 30 + 9 * hash(j, 1, 77), rows: V3[][] = [];
    for (let i = 0; i <= 6; i++) {
      const k = i / 6, dn = 66 - P.tail - 22 * (1 - k) * 0.4 + 26 * k * (1 - P.tail / 110), d: V3 = turned(P, turn([-1, 0, 0], 0, dn, 0));
      const p = add(dock, add(mul(norm(d), L * k * S), mul(side, (sp * (1.6 + 5.2 * k) + 1.7 * k * Math.sin(ph + k * 5 + j)) * S))), w = (2.0 + 1.6 * Math.sin(Math.PI * Math.min(1, k + 0.12))) * (1 - k ** 3) * S * 0.62 + 0.2;
      rows.push([add(p, mul(up, w)), add(p, mul(side, 0.8)), add(p, mul(up, -w))]);
    }
    b.loft(`steedtail${j}`, m.pale, rows, { open: true, dk: () => (j % 2 ? -0.1 : 0.03) });
  }
  for (let j = 0; j < 5; j++) leaf(`tl${j}`, add(dock, mul(side, (j - 2) * 1.6)), norm(add(turned(P, [-1, 0, 0]), add(mul(up, 0.9 - 0.3 * (j % 2)), mul(side, (j - 2) * 0.45)))), up, 9 + 2 * (j % 2), 40 + j);
  // ITS MANE: nettles grown along its crest, the leaves standing up and laid back; pale locks blown out from under them
  const back = turned(P, [-1, 0, 0.35]);
  const ridge = N.crest.map((c, i) => add(c, mul(norm(sub(c, N.throat[i])), 0.6 * S)));
  stem('manestem', ridge, 1.7, 1.2);
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.4) / 9 * 4, k = Math.min(3, Math.floor(u)), p = lerp3(ridge[k], ridge[k + 1], u - k), n = norm(sub(N.crest[k], N.throat[k])), w = Math.sin(ph * 1.0 + i * 1.7), q = i % 2 ? 1 : -1;
    const e = add(p, add(mul(back, (13 + 2.5 * w) * S * 0.8), add(mul(n, (2.0 - 3.2 * (i % 3)) * S), mul(side, q * (3.4 + w) * S)))), md = lerp3(p, e, 0.5);
    b.loft(`manelock${i}`, m.pale, [[add(p, mul(n, 1.2)), add(p, mul(n, -3.4))], [add(md, mul(n, 2.4)), add(md, mul(n, -2.0))], [e, add(e, mul(n, -0.4))]], { open: true, dk: () => (i % 2 ? -0.06 : 0.02) });
    leaf(`mn${i}`, p, norm(add(mul(n, 1.0), add(mul(back, 0.75), mul(side, q * 0.7)))), n, 9.5 + 2.5 * hash(i, 3, 78), 60 + i);
  }
  leaf('fore', add(N.poll, mul(face, 1.5)), norm(add(face, mul(hd, 0.35))), up, 8, 90); leaf('fore2', add(N.poll, mul(side, 1)), norm(add(up, add(mul(face, 0.3), mul(side, 0.5)))), face, 7.5, 91);
}
