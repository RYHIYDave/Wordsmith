// WHAT FLIES FROM THE BRAWLER'S BLOWS: the air itself. He has no weapon and no magic; he hits so hard that the air tears. Nothing ready-made: every sheet is the way his
// own limb went (art/first/brawler_moves.ts, eight looks between two pictures), broad where it is newest, combed into threads where it is old; every blade of wind goes the
// way the blow went, as far as the blow reaches and no farther. Near white where it is torn, his cyan behind it, deep blue where it dies. Baked in two layers, what lies
// before him and what lies behind him (by the depth of every dot), and a third for the floor: dust, chips of the stone, a scrape.
import { Form, add, at3, camera, clamp, cross, lerp3, mul, norm, paint, sub, tones } from './brawler_paint';
import type { Look, Painted, Stuff, V3 } from './brawler_paint';
import { TILE, at } from './brawler_moves';
import type { Blow } from './brawler_moves';
import { BR_FIST, fistOf } from './brawler_bones';
import { fist } from './brawler';

/** 0 the darkest. */
export const WIND = tones('#163a72', '#1b86ac', '#45cfdc', '#aef4f0', '#f6fffb');
const wind: Stuff = { tones: WIND, shade: (d: Look) => d.u, glows: true, bold: 1.15 };
/** What the floor gives: pale dust, and stone. */
const dust: Stuff = { tones: tones('#5a5368', '#7b7286', '#9c929c', '#bdb2b0'), shade: (d: Look) => d.u, glows: true };
const stone: Stuff = { tones: tones('#2c2840', '#544e66', '#8a8292', '#c4b9b4'), shade: (d: Look) => d.u, glows: true, bold: 1.3 };
/** One of many, always the same: 0 to 1. */
export const chance = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

type Tip = { out: V3; in: V3; way: V3 };
const kept = new WeakMap<Blow, Map<number, Tip>>();
/** Where the limb that strikes is at a time, in the room (from where he stood as the blow began): its far end, and how far in toward the body the sheet reaches. */
function limbAt(b: Blow, t: number): Tip {
  let m = kept.get(b);
  if (!m) kept.set(b, (m = new Map()));
  const k = Math.round(t * 32), had = m.get(k);
  if (had) return had;
  const { q, s, place, side } = at(b, k / 32), L = b.limb.endsWith('L'), go = (p: V3): V3 => [p[0] + place, p[1] + side, p[2]];
  let r: Tip;
  if (b.limb.startsWith('elbow')) { const el = L ? s.elbowL : s.elbowR, sh = L ? s.shoulderL : s.shoulderR, w = norm(sub(el, sh)); r = { out: go(add(el, mul(w, 6))), in: go(add(sh, mul(w, -6))), way: w }; } else
  if (b.limb === 'kneeL') { const w = norm(sub(s.kneeL, s.hipL)); r = { out: go(add(s.kneeL, mul(w, 6))), in: go(s.hipL), way: w }; } else
  if (b.limb.startsWith('fist')) { const f = fistOf(s, q, L), z = (L ? q.lBig : q.rBig) ?? 1; r = { out: go(add(f.c, mul(f.out, 4.6 * z))), in: go(lerp3(L ? s.elbowL : s.elbowR, f.c, 0.25)), way: f.out }; }
  else { const to = L ? s.toeL : s.toeR, he = L ? s.heelL : s.heelR, kn = L ? s.kneeL : s.kneeR; r = { out: go(lerp3(he, to, b.id === 'kick3' || b.id === 'sidekick' ? 0.1 : 0.8)), in: go(lerp3(kn, he, 0.2)), way: norm(sub(he, kn)) }; }
  m.set(k, r);
  return r;
}
const N0: V3 = [0, 0, 1];
const quad = (F: Form, a: V3, b: V3, c: V3, d: V3, t: number): void => { F.tri(a, b, c, N0, N0, N0, [t, 0], [t, 0], [t, 0]); F.tri(a, c, d, N0, N0, N0, [t, 0], [t, 0], [t, 0]); };
/** A blade of wind: a long thin leaf from its tail to its point, folded along its middle, so that its one half is lighter. */
function blade(F: Form, tail: V3, tip: V3, wide: number, side: V3, light: number, belly = 0.68): void {
  const w = norm(sub(tip, tail)), x = norm(sub(side, mul(w, side[0] * w[0] + side[1] * w[1] + side[2] * w[2])), [0, 0, 1]), m = lerp3(tail, tip, belly), up = add(m, mul(x, wide)), dn = add(m, mul(x, -wide * 0.8));
  F.tri(tail, up, tip, N0, N0, N0, [light, 0], [light, 0], [light, 0]);
  F.tri(tail, tip, dn, N0, N0, N0, [light - 1, 0], [light - 1, 0], [light - 1, 0]);
}
export interface Sheet { /** when it begins and when the limb has done with it */ from: number; to: number; /** how long the last of it hangs in the air */ life: number; /** how broad it is where it is newest (1: BROAD) */ broad: number }
/** THE SHEET THE LIMB SWEEPS: thick and white behind the fist; torn at both its edges, more the older it is; long threads fly off its outer edge the way it went. */
/** (the picture's own ways, set for each picture: to its right, up it, toward the eye) */
let EYE: V3 = [0.6, -0.6, 0.5], RIGHT: V3 = [1, 0, 0], UP: V3 = [0, 0, 1];
type P3 = [number, number, number];
/** How broad a sweep is where it is newest, dots; how long it may be; how far round it may go. */
const BROAD = 17, LONGEST = 135, ROUNDEST = 285;
/** The way the limb went, as the picture sees it, from `from` to `T`: evenly told, its corners drawn round, the newest last. What lies before a turning back is left out: a sweep is one stroke. */
function wayOf(b: Blow, from: number, T: number): P3[] {
  const dotv = (p: V3, q: V3): number => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], raw: P3[] = [], n = Math.max(8, Math.ceil((T - from) * 14));
  for (let i = 0; i <= n; i++) { const p = limbAt(b, from + ((T - from) * i) / n).out, q: P3 = [dotv(p, RIGHT), dotv(p, UP), dotv(p, EYE)], l = raw[raw.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.4) raw.push(q); }
  // (every two dots one point, told from the limb backward)
  const back: P3[] = [raw[raw.length - 1]];
  let need = 2;
  for (let i = raw.length - 1; i > 0; i--) {
    let p = raw[i]; const q = raw[i - 1];
    for (;;) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < need) { need -= d; break; } const k = need / d; p = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; back.push(p); need = 2; }
  }
  if (back.length < 4) return [];
  // (round: each point the middle of those about it, the limb's own end held)
  let pts = back.slice(0, Math.ceil(LONGEST / 2));
  for (let r = 0; r < 44; r++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [0, 1, 2].map((c) => (pts[i - 1][c] + 2 * p[c] + pts[i + 1][c]) / 4) as P3));
  // (it ends where it would turn back on itself, or has gone nearly round)
  const dir = (i: number): number => Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), gap = (x: number, y: number): number => { let d = x - y; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  let sum = 0, end = pts.length;
  for (let i = 1; i < pts.length - 1; i++) { const d = gap(dir(i), dir(i - 1)); sum += d; const near = i >= 4 ? Math.abs(gap(dir(i), dir(i - 4))) : 0; if (Math.abs(sum) > (ROUNDEST * Math.PI) / 180 || near > 1.5) { end = Math.max(4, i - 1); break; } }
  return pts.slice(0, end).reverse();
}
/** THE SHEET THE LIMB SWEEPS: one broad painted stroke along the way it went, without a corner: white at the fist, clear cyan behind it, streaked along its length as a brush leaves it, running out to a point. */
function swept(F: Form, b: Blow, f: number, o: Sheet, home: V3): void {
  const T = Math.min(f, o.to), late = Math.max(0, f - o.to) / o.life;
  if (f <= o.from || late >= 1) return;
  const pts = wayOf(b, o.from, T), N = pts.length;
  if (N < 4) return;
  const room = (x: number, y: number, e: number): V3 => sub(add(add(mul(RIGHT, x), mul(UP, y)), mul(EYE, e)), home);
  // (to which side its inner edge lies: toward the body, and the same all along; where it bends, inside the bend)
  const nor = pts.map((_, i) => { const p = pts[Math.max(0, i - 2)], q = pts[Math.min(N - 1, i + 2)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  const L = limbAt(b, T), inn = sub(L.in, L.out), ix = inn[0] * RIGHT[0] + inn[1] * RIGHT[1] + inn[2] * RIGHT[2], iy = inn[0] * UP[0] + inn[1] * UP[1] + inn[2] * UP[2];
  let bend = 0;
  for (let i = 3; i < N - 3; i++) bend += nor[i - 3][0] * nor[i + 3][1] - nor[i - 3][1] * nor[i + 3][0];
  const sign = Math.abs(bend) > 0.35 ? Math.sign(bend) : Math.sign(nor[N - 1][0] * ix + nor[N - 1][1] * iy) || 1;
  // (it goes out from its tail; what is left grows thin)
  const gone = clamp(late) ** 1.3 * 0.86, wide = BROAD * o.broad * (1 - 0.45 * late) * clamp(0.45 + (N * 2) / 60, 0, 1);
  const W = (k: number): number => { const u = clamp((k - gone) / (1 - gone)); const end = clamp(((1 - k) * (N - 1) * 2 + 1.5) / (wide * 0.8)); return wide * u ** 0.72 * Math.sqrt(1 - (1 - end) ** 2); };
  const at2 = (i: number, v: number): V3 => { const p = pts[i], w = W(i / (N - 1)), a = (v - 0.3) * w; return room(p[0] + nor[i][0] * sign * a, p[1] + nor[i][1] * sign * a, p[2]); };
  // (its lanes, the outer edge first: how light each is, how far back from the limb it runs: two of them give out sooner and leave the floor to be seen between)
  const LANES: readonly (readonly [number, number, number, number])[] = [[0, 0.2, 0.5, 1], [0.2, 0.42, 0.9, 1], [0.42, 0.5, 0.1, 0.8], [0.5, 0.7, 0.35, 0.94], [0.7, 0.77, -0.6, 0.55], [0.77, 1, -0.45, 0.8]];
  for (let i = 0; i < N - 1; i++) {
    const k = (i + 0.5) / (N - 1), u = (k - gone) / (1 - gone);
    if (u <= 0.015) continue;
    for (const [j, [v0, v1, pale, long]] of LANES.entries()) {
      if (1 - u > long - 0.06 * chance(j, b.hit)) continue;
      const light = 1.3 + 2.65 * u ** 1.25 + pale - 1.15 * late;
      quad(F, at2(i, v0), at2(i + 1, v0), at2(i + 1, v1), at2(i, v1), clamp(light, 0.6, 4));
    }
  }
  // (a few drops of it flung on the way it went)
  const h = pts[N - 1], q = pts[Math.max(0, N - 5)], hl = Math.hypot(h[0] - q[0], h[1] - q[1]) || 1, hx = (h[0] - q[0]) / hl, hy = (h[1] - q[1]) / hl, t = f - Math.min(b.hit, o.to);
  if (b.id !== 'kicks' && t >= 0 && t < 3.2) for (let i = 0; i < 4; i++) {
    const c1 = chance(i + 2, b.hit), c2 = chance(i + 12, b.long), g = t / 3.2, a = (c1 - 0.5) * 1.1, dx = hx * Math.cos(a) - hy * Math.sin(a), dy = hx * Math.sin(a) + hy * Math.cos(a), go = 6 + 26 * (1 - (1 - g) ** 2), len1 = (9 + 12 * c2) * (1 - 0.5 * g);
    blade(F, room(h[0] + dx * go, h[1] + dy * go, h[2]), room(h[0] + dx * (go + len1), h[1] + dy * (go + len1), h[2]), 1.3 * (1 - g) + 0.5, add(mul(RIGHT, -dy), mul(UP, dx)), clamp(4.4 - 2 * g, 1, 4), 0.42);
  }
}
export interface Gust { /** the picture it goes at, and how long it goes */ at: number; long: number; /** from where, the way it goes, how far (from where he stood as the blow began) */ way: V3; reach: number; /** how wide it opens (degrees to each side), how many blades, how long and how wide each */ open: number; n: number; size: number; wide: number; high: number; from?: V3 }
/** WIND DRIVEN ON past the blow: blades that all go its way, quick and then slowing, thinner as they go. */
function driven(F: Form, b: Blow, f: number, g: Gust, home: V3): void {
  const u = (f - g.at + 0.75) / g.long;
  if (u <= 0 || u >= 1) return;
  const l = limbAt(b, g.at), o = g.from ?? l.out, way = norm(g.way), sd = norm(cross([0, 0, 1], way)), up = cross(way, sd), out = 1 - (1 - u) ** 3, far = Math.max(12, g.reach - (o[0] * way[0] + o[1] * way[1]));
  for (let i = 0; i < g.n; i++) {
    // (one in three is a great one)
    const c1 = chance(i, b.hit), c2 = chance(i + 31, b.long), big = i % 3 === 1 ? 1 : 0.42 + 0.25 * c1, a = ((i + 0.5 + 0.5 * (c2 - 0.5)) / g.n - 0.5) * 2 * g.open * (Math.PI / 180), h = (c1 - 0.5) * 2 * g.high;
    const d = norm(add(add(mul(way, Math.cos(a)), mul(sd, Math.sin(a))), mul(up, h * 0.014))), go = far * out * (0.62 + 0.38 * big) * (0.6 + 0.4 * Math.cos(a)), size = g.size * 1.9 * big * (u < 0.3 ? 0.5 + 1.6 * u : 1 - 0.5 * u);
    const round = (i * 2.4) % (Math.PI * 2), p = add(add(o, mul(up, h * 0.35 + 7 * Math.sin(round))), mul(sd, Math.sin(a) * g.wide * 1.4 + 6 * Math.cos(round))), tip = add(p, mul(d, go + size * 0.25)), tail = add(p, mul(d, Math.max(12, go - size * 0.75)));
    blade(F, sub(tail, home), sub(tip, home), g.wide * 0.62 * (0.45 + 0.75 * big) * (1 - u) ** 0.5, up, clamp(4.6 - 3 * u - (1 - big) * 1.2, 1, 4), 0.45);
  }
}
/** A SPEAR OF AIR round a straight blow: a hollow of wind that opens toward the fist, and threads torn off it. */
function spear(F: Form, b: Blow, f: number, from: V3, home: V3, r: number, life: number): void {
  const u = (f - b.hit + 0.4) / life;
  if (u <= 0 || u >= 1) return;
  const tip = limbAt(b, Math.min(f, b.hit + 1)).out, w = norm(sub(tip, from)), sd = norm(cross([0, 0, 1], w)), up = cross(w, sd), L = Math.hypot(...sub(tip, from)), n = 13;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4, c1 = chance(i, 5), c2 = chance(i, 9), dir = add(mul(sd, Math.cos(a)), mul(up, Math.sin(a))), rr = r * (0.75 + 0.5 * c1) * (1 + 0.5 * u);
    const head = add(add(tip, mul(w, -6 - 10 * c2)), mul(dir, rr)), tail = add(add(from, mul(w, L * clamp(0.1 + 0.4 * c1 + 0.75 * u))), mul(dir, rr * 0.35));
    blade(F, sub(tail, home), sub(head, home), 3.4 * (1 - u) * (0.5 + 0.9 * c2), cross(w, dir), clamp(4.5 - 2.6 * u - c1, 1, 4), 0.8);
  }
}
/** DUST off the floor: one low torn crown that leaves a point (all round, or the way it was struck), opens, thins and lies down again. */
function dusted(F: Form, o: V3, way: V3 | null, f: number, at0: number, life: number, size: number, _n: number, open = 180): void {
  const u = (f - at0 + 0.6) / life;
  if (u <= 0 || u >= 1) return;
  F.begin('dust', dust);
  // (one bank, long and low, its crest running up and down; as it opens it gives out in its hollows first and is left in a few long pieces that lie down)
  const base = way ? Math.atan2(way[1], way[0]) : 0.3, all = open >= 180, N = Math.max(10, Math.round(open / 5)), R = size * (0.42 + 0.72 * (1 - (1 - u) ** 2.4)), H = size * 0.36 * (1 - u) ** 0.8 * clamp(u * 6 + 0.45), thick = size * 0.36 * (1 - 0.6 * u), sd = chance(at0, size) * 9;
  const P = Array.from({ length: N + 1 }, (_, i) => {
    const k = i / N, a = base + ((k - 0.5) * 2 * open * Math.PI) / 180, q = all ? a : a * 1.3, m = 0.5 + 0.26 * Math.sin(q * 3 + sd) + 0.16 * Math.sin(q * 7 + sd * 2) + 0.1 * Math.sin(q * 13 + sd * 3), g = clamp((m - u * 1.05 + 0.18) / 0.4) * (all ? 1 : Math.sin(Math.PI * k) ** 0.6), d: V3 = [Math.cos(a), Math.sin(a), 0], r = R * (0.86 + 0.24 * m);
    return { a, g, crest: at3(o, d, r + H * g * 0.25, [0, 0, 1], H * g * (0.6 + 0.7 * m)), foot: at3(o, d, r + thick * (0.35 + 0.5 * g)), back: at3(o, d, Math.max(0, r - thick * (0.3 + 0.55 * g))) };
  });
  for (let i = 0; i < N; i++) {
    const p = P[i], q = P[i + 1], g = (p.g + q.g) / 2;
    if (g < 0.06) continue;
    const l = 0.75 * Math.cos((p.a + q.a) / 2 - 2.36), t = (x: number): number => clamp(x - 0.9 * u, 0, 3), mid = (a: V3, b: V3, k: number): V3 => lerp3(a, b, k);
    quad(F, mid(p.crest, p.foot, 0.45), mid(q.crest, q.foot, 0.45), q.foot, p.foot, t(1.6 + l));
    quad(F, p.crest, q.crest, mid(q.crest, q.foot, 0.45), mid(p.crest, p.foot, 0.45), t(2.9 + 0.5 * l));
    quad(F, p.back, q.back, q.crest, p.crest, t(1.9 - l));
  }
}
/** CHIPS of the floor flung up the way of the blow; they fall. */
function chips(F: Form, o: V3, way: V3, f: number, at0: number, n: number, speed: number, size: number): void {
  const t = f - at0 + 0.5;
  if (t <= 0) return;
  F.begin('chips', stone);
  for (let i = 0; i < n; i++) {
    const c1 = chance(i, at0 + 1), c2 = chance(i + 41, n), c3 = chance(i + 7, speed), a = Math.atan2(way[1], way[0]) + (c1 - 0.5) * 2.2, v = speed * (0.45 + 0.75 * c2), vz = speed * (0.7 + 0.9 * c3), z = o[2] + vz * t - 0.5 * 1.15 * t * t;
    if (z < 0.4) continue;
    const c: V3 = [o[0] + Math.cos(a) * v * t, o[1] + Math.sin(a) * v * t, z], g = size * (0.6 + 0.9 * c1), sp = t * (0.7 + c2) + i, x: V3 = [Math.cos(sp), Math.sin(sp * 0.7), Math.sin(sp)], y: V3 = [-Math.sin(sp), Math.cos(sp), 0.5 * Math.cos(sp * 1.3)];
    quad(F, at3(c, x, g), at3(c, y, g * 0.7), at3(c, x, -g * 0.8), at3(c, y, -g * 0.8), i % 3 === 0 ? 3 : i % 3 === 1 ? 2 : 1);
  }
}
/** THE STONE BROKEN under what came down on it: one plate of it gone in, its edge standing up toward the light, and three or four slits that run off, broad where they begin, forking, no two
 *  alike. Whole at once; it closes from the ends inward. */
function cracked(F: Form, o: V3, f: number, at0: number, life: number, size: number, n: number, lean = 0): void {
  const u = (f - at0 + 0.5) / life;
  if (u <= 0 || u >= 1) return;
  F.begin('crack', stone);
  const shut = clamp((u - 0.5) / 0.5), k = clamp((f - at0 + 1) / 1.4), M = 7, dirOf = (a: number): V3 => [Math.cos(a), Math.sin(a), 0];
  const rim = Array.from({ length: M }, (_, i) => { const a = lean + ((i + 0.6 * chance(i, size)) / M) * Math.PI * 2; return { a, r: size * (0.2 + 0.2 * chance(i, 31)) * (1 - shut * 0.8) }; });
  const slit = (from: V3, a: number, w: number, long: number, bits: number, fork: boolean): void => {
    let p = from, wide = w, way = a;
    for (let i = 0; i < bits; i++) {
      const d = dirOf(way), s: V3 = [-d[1], d[0], 0], q = at3(p, d, long / bits), w1 = i === bits - 1 ? 0.15 : wide * 0.66;
      quad(F, at3(p, s, wide + 0.9), at3(q, s, w1 + 0.7), at3(q, s, w1), at3(p, s, wide), 3);
      quad(F, at3(p, s, wide), at3(q, s, w1), at3(q, s, -w1), at3(p, s, -wide), 0);
      if (fork && i === 0) slit(q, way + (chance(long, 4) > 0.5 ? 0.9 : -0.9), w1 * 0.7, long * 0.4, 2, false);
      p = q; wide = w1; way += (chance(i + long, w) - 0.5) * 1.2;
    }
  };
  const runs = Math.max(3, Math.round(n / 2));
  for (let i = 0; i < runs; i++) { const e = rim[Math.floor((i * M) / runs)], long = size * (0.5 + 0.75 * chance(i, 12)) * k * (1 - shut); if (long > 3) slit(at3(o, dirOf(e.a), e.r * 0.8), e.a, size * 0.085 * (1 - 0.5 * shut), long, 3, i % 2 === 0); }
  const P = rim.map((e) => at3(o, dirOf(e.a), e.r)), c: V3 = o;
  for (let i = 0; i < M; i++) {
    const a = P[i], q = P[(i + 1) % M], m = (rim[i].a + rim[(i + 1) % M].a + (i === M - 1 ? Math.PI * 2 : 0)) / 2, out = dirOf(m), far = Math.cos(m - 2.4) > 0;
    F.tri(c, a, q, N0, N0, N0, [i % 3 === 0 ? 1 : 0, 0], [i % 3 === 0 ? 1 : 0, 0], [i % 3 === 0 ? 1 : 0, 0]);
    quad(F, a, q, at3(q, out, 1.7), at3(a, out, 1.7), far ? 1 : 3);
  }
}
/** A SCRAPE: the way a fist went along the stones, pale, one long torn mark. */
function scraped(F: Form, a: V3, b: V3, f: number, at0: number, life: number): void {
  const u = (f - at0 + 0.5) / life;
  if (u <= 0 || u >= 1) return;
  F.begin('scrape', dust);
  const w = norm(sub(b, a)), s: V3 = [-w[1], w[0], 0], L = Math.hypot(...sub(b, a)), fade = 1 - clamp((u - 0.4) / 0.6);
  for (let i = 0; i < 4; i++) { const y = (i - 1.5) * 2.5, l0 = L * 0.12 * chance(i, 2), l1 = L * (0.75 + 0.3 * chance(i, 6)), k = 1.15 * fade * (0.7 + 0.5 * chance(i, 4)), p = at3(at3(a, w, l0), s, y), q = at3(at3(a, w, l1), s, y * 0.8); quad(F, at3(p, s, 0.2), at3(lerp3(p, q, 0.6), s, k), q, at3(lerp3(p, q, 0.6), s, -k), clamp(3 - u * 2, 1, 3)); }
}

/** A FORM THAT PAINTS EVERYTHING IN HIS CYAN: for fists that are not there, but the air where they were. `dim`: how far gone. */
class Cyan extends Form {
  dim = 0;
  override begin(name: string, m: Stuff, shift = 0): number {
    const d = this.dim, pale = name.startsWith('wrap') ? 1.0 : name.startsWith('thumb') ? 0.55 : 0.25;
    return super.begin(name.startsWith('wind') ? name : `${name}_${Math.round(d * 50)}`, m.glows ? m : { tones: WIND, shade: (l: Look) => clamp(1.0 + pale + 2.3 * l.nl + 0.5 * l.nz - 3.0 * d, 0, 4), glows: true }, shift);
  }
}
/** Where each of his dozen fists is: to his left, how high, how far out at its end; no two beside each other one after the other. */
const WALL: readonly V3[] = [[63, 5, 52], [55, -24, 70], [57, 26, 38], [64, -9, 30], [53, 21, 74], [59, -29, 46], [67, 13, 62], [54, -16, 18], [57, 31, 56], [62, -5, 80], [55, 15, 20], [63, -17, 58]];
const ROUND = 15, HANGS = 11.5;
/** One of them: `u` how far through its time (0 to 1). */
function shadowFist(F: Cyan, i: number, u: number, turn: number): void {
  const w = WALL[i], left = w[1] > 0, from: V3 = [20, left ? 12 : -12, 50 - 0.15 * (50 - w[2])], out = norm(sub(w, from)), go = clamp(u * 7) ** 0.6, c = lerp3(from, w, 0.45 + 0.55 * go), a = turn, sd = norm(cross([0, 0, 1], out)), up = cross(out, sd);
  const thumb = norm(add(mul(sd, (left ? -1 : 1) * Math.cos(a)), mul(up, Math.sin(a)))), palm = left ? cross(out, thumb) : cross(thumb, out), size = 1.12 * (1 - 0.3 * clamp((u - 0.55) / 0.45)), wrist = at3(c, out, -BR_FIST[0] * 0.9);
  F.dim = clamp((u - 0.2) / 0.8) * 0.85;
  // (the way it came: a broad torn streak)
  F.begin('wind', wind);
  const tail = lerp3(from, c, 0.1 + 0.8 * clamp(u * 1.5));
  if (u < 0.6) blade(F, tail, at3(c, out, -5), 5.6 * (1 - u), up, clamp(3.4 - 3.4 * u, 1, 4), 0.85);
  fist(F, left ? 'L' : 'R', { wrist, c, out, thumb, palm }, 0, at3(wrist, out, -12), size);
}
/** THE WALL at a picture of the round: each fist thrown once a round, and it hangs there for most of it: a dozen thrown, nine or ten seen. */
function wall(F: Cyan, f: number): void { for (let i = 0; i < WALL.length; i++) { const age = (((f - (i * ROUND) / WALL.length) % ROUND) + ROUND) % ROUND; if (age < HANGS) shadowFist(F, i, (age + 0.3) / HANGS, 0.5 + 0.9 * chance(i, 3)); } }

/** What each blow does to the air and to the floor. `air`: with him; `floor`: under everything. */
/** `stays`: said from where he stood as the blow began, not from where he is now. */
export function airOf(b: Blow, f: number, F: Form, G: Form, stays = false): void {
  const now = at(b, f), home: V3 = stays ? [0, 0, 0] : [now.place, now.side, 0];
  F.begin('wind', wind);
  switch (b.id) {
    case 'punch1': spear(F, b, f, [24, 6, 45], home, 12, 5); break;
    case 'punch2': swept(F, b, f, { from: 12.1, to: 15.6, life: 4, broad: 1 }, home); break;
    case 'punch3': swept(F, b, f, { from: 13.1, to: 16.4, life: 4, broad: 1 }, home); break;
    case 'elbow': swept(F, b, f, { from: 18.1, to: 21.6, life: 4, broad: 1.1 }, home); break;
    case 'kick1': swept(F, b, f, { from: 14.1, to: 18, life: 4, broad: 1 }, home); break;
    case 'kick2': swept(F, b, f, { from: 15.1, to: 19.6, life: 4.5, broad: 1.25 }, home); break;
    case 'kick3': swept(F, b, f, { from: 14.1, to: 20.6, life: 5, broad: 1.6 }, home); break;
    case 'uppercut': swept(F, b, f, { from: 13.1, to: 16.3, life: 4.5, broad: 1.1 }, home); break;
    case 'sidekick': swept(F, b, f, { from: 14.1, to: 16.4, life: 4.5, broad: 1.25 }, home); spear(F, b, f, [62, 2, 40], home, 12, 6); break;
    case 'knee': swept(F, b, f, { from: 19.1, to: 22.3, life: 4, broad: 1 }, home); break;
    case 'axe': swept(F, b, f, { from: 7.6, to: 10, life: 4, broad: 1.1 }, home); break;
    case 'kicks': for (const k of [0, 6, 12]) swept(F, b, f, { from: k + 0.1, to: k + 2.1, life: 3.6, broad: 1.4 }, home); break;
    case 'flurry': wall(F as Cyan, f); break;
    case 'flurryEnd':
      // (everything stops: a dozen fists hang in the air where they were; he sinks, and they go out like lamps; then the uppercut)
      if (f < 9) for (let i = 0; i < WALL.length; i++) { const u = f <= 5 ? 0.16 : 0.16 + 0.84 * clamp((f - 5 - 1.2 * chance(i, 8)) / 2.6); if (u < 0.98) shadowFist(F as Cyan, i, u, 0.5 + 0.9 * chance(i, 3)); }
      F.begin('wind', wind);
      swept(F, b, f, { from: 11.1, to: 14.3, life: 4.5, broad: 1.15 }, home);
      break;
  }
  void G;
}
/** From which picture on, and how many, his air is seen. */
export const AIRED: Record<string, readonly [number, number]> = { punch1: [12, 6], punch2: [13, 7], punch3: [14, 7], elbow: [19, 7], kick1: [15, 7], kick2: [16, 9], kick3: [15, 11], uppercut: [14, 7], sidekick: [16, 7], knee: [20, 7], axe: [8, 7], kicks: [0, 18], flurry: [0, 15], flurryEnd: [0, 19] };
export const AIR_CANVAS = { w: 460, h: 380, ax: 230, ay: 260 };
/** The air at a picture of a blow, from a side: painted on its own; `z` how near each dot is. */
export function paintAir(b: Blow, f: number, spin: number, c = AIR_CANVAS, stays = false): { air: Painted; floor: Painted } {
  const F = new Cyan(), G = new Form(), cam = camera(spin, c.ax, c.ay, c.w, c.h);
  EYE = cam.eye;
  RIGHT = cam.right;
  UP = cam.up;
  airOf(b, f, F, G, stays);
  return { air: paint(F, cam), floor: paint(G, cam) };
}
void TILE;
