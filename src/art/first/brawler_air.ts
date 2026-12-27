// WHAT FLIES FROM THE BRAWLER'S BLOWS: the air itself. He has no weapon and no magic; he hits so hard that the air tears. Nothing ready-made: every sheet is the way his
// own limb went (art/first/brawler_moves.ts, eight looks between two pictures), broad where it is newest, combed into threads where it is old; every blade of wind goes the
// way the blow went, as far as the blow reaches and no farther. Near white where it is torn, his cyan behind it, deep blue where it dies. Baked in two layers, what lies
// before him and what lies behind him (by the depth of every dot), and a third for the floor: dust, chips of the stone, a scrape.
import { Form, add, at3, camera, clamp, cross, lerp3, mul, norm, paint, sub, tones } from './brawler_paint';
import type { Look, Painted, Stuff, V3 } from './brawler_paint';
import { TILE, at } from './brawler_moves';
import type { Blow } from './brawler_moves';
import { fistOf } from './brawler_bones';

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
  if (b.limb === 'elbowR') { const w = norm(sub(s.elbowR, s.shoulderR)); r = { out: go(add(s.elbowR, mul(w, 5))), in: go(add(s.shoulderR, mul(w, -4))), way: w }; } else
  if (b.limb.startsWith('fist')) { const f = fistOf(s, q, L), z = (L ? q.lBig : q.rBig) ?? 1; r = { out: go(add(f.c, mul(f.out, 4.6 * z))), in: go(lerp3(L ? s.elbowL : s.elbowR, f.c, 0.25)), way: f.out }; }
  else { const to = L ? s.toeL : s.toeR, he = L ? s.heelL : s.heelR, kn = L ? s.kneeL : s.kneeR; r = { out: go(lerp3(he, to, b.id === 'kick2' ? 0 : 0.8)), in: go(lerp3(kn, he, 0.2)), way: norm(sub(he, kn)) }; }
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
export interface Sheet { /** when it begins and when the limb has done with it */ from: number; to: number; /** how long the last of it hangs in the air */ life: number; /** how much of the limb it takes in where it is newest (1: from the elbow, the knee) */ broad: number }
/** THE SHEET THE LIMB SWEEPS: thick and white behind the fist; torn at both its edges, more the older it is; long threads fly off its outer edge the way it went. */
function swept(F: Form, b: Blow, f: number, o: Sheet, home: V3): void {
  const T = Math.min(f, o.to), late = Math.max(0, f - o.to) / o.life, long = o.to - o.from;
  if (f <= o.from || late >= 1) return;
  const t0 = o.from + long * clamp(late * 1.15) * 0.9, n = Math.max(3, Math.round((T - t0) * 9));
  const ageAt = (t: number): number => clamp((clamp((T - t) / Math.max(1.6, long))) * 0.95 + late * 0.75);
  // (one broad stroke, its inner edge ragged, and two loose threads inside it that give out sooner; newest, just behind the limb, it is all one)
  const rag = (t: number, k: number): number => 0.5 * Math.sin(t * 5.1 + k * 2.3) + 0.3 * Math.sin(t * 11.7 + k) + 0.2 * Math.sin(t * 23 + k * 4);
  const row = (t: number): { at: (v: number) => V3; age: number; edge: number; in1: number; in2: number } => {
    const l = limbAt(b, t), age = ageAt(t), w = o.broad * (1 - age) ** 0.5, from = lerp3(l.out, l.in, w), open = clamp((age - 0.08) / 0.2);
    return { at: (v) => sub(lerp3(from, l.out, v), home), age, edge: open * (0.52 + 0.16 * rag(t, b.hit) + 0.2 * age), in1: 0.3 + 0.07 * rag(t, 3), in2: 0.1 + 0.05 * rag(t, 7) };
  };
  let A = row(t0);
  for (let i = 0; i < n; i++) {
    const t = t0 + ((T - t0) * (i + 1)) / n, B = row(t), age = (A.age + B.age) / 2, light = 4.7 - 3.2 * age - 1.3 * late, piece = (a0: number, b0: number, a1: number, b1: number, l: number): void => quad(F, A.at(a0), B.at(b0), B.at(b1), A.at(a1), clamp(l, 0, 4));
    if (age > 0.84) { A = B; continue; }
    const mA = A.edge + (1 - A.edge) * 0.42, mB = B.edge + (1 - B.edge) * 0.42;
    piece(mA, mB, 1, 1, light + 0.2);
    piece(A.edge, B.edge, mA, mB, light - 1.1);
    if (age > 0.14 && age < 0.6 - 0.2 * late) piece(A.in1, B.in1, A.in1 + 0.11 * (1 - age), B.in1 + 0.11 * (1 - age), light - 1.5);
    if (age > 0.14 && age < 0.38 - 0.2 * late) piece(A.in2, B.in2, A.in2 + 0.08, B.in2 + 0.08, light - 2.1);
    A = B;
  }
  // (what the turn flings off)
  for (let i = 0; i < 7; i++) {
    const c1 = chance(i + 2, b.hit), c2 = chance(i + 12, b.long), t = o.from + long * (0.3 + 0.7 * ((i + c1) / 7));
    if (t > T || f - t > 3.4) continue;
    const l = limbAt(b, t), e = limbAt(b, Math.min(o.to, t + 0.14)), w = norm(sub(e.out, l.out)), rad = norm(sub(l.out, l.in)), d = norm(add(mul(w, 1), mul(rad, 0.3 + 0.35 * c2))), k = (f - t) / 3.4, len1 = (16 + 26 * c2) * (1 - 0.4 * k), go = 34 * (1 - (1 - k) ** 2);
    const p = sub(add(l.out, mul(rad, 1 + 3 * c1)), home);
    blade(F, at3(p, d, go - len1 * 0.4), at3(p, d, go + len1 * 0.6), 1.5 * (1 - k) + 0.5, rad, clamp(4.4 - 2.6 * k, 1, 4), 0.42);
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

/** What each blow does to the air and to the floor. `air`: with him; `floor`: under everything. */
/** `stays`: said from where he stood as the blow began, not from where he is now. */
export function airOf(b: Blow, f: number, F: Form, G: Form, stays = false): void {
  const now = at(b, f), home: V3 = stays ? [0, 0, 0] : [now.place, now.side, 0], here = (x: number, y: number, z = 0): V3 => [x - home[0], y - home[1], z];
  F.begin('wind', wind);
  switch (b.id) {
    case 'punch1':
      spear(F, b, f, [22, 6, 45], home, 11, 5.5);
      driven(F, b, f, { at: 12, long: 4, way: [1, 0, -0.02], reach: 126, open: 20, n: 8, size: 24, wide: 5, high: 11 }, home);
      dusted(G, here(49, -9), [-1, 0, 0], f, 12, 8, 17, 6, 120);
      break;
    case 'punch2':
      swept(F, b, f, { from: 12.1, to: 15.3, life: 4.5, broad: 0.95 }, home);
      driven(F, b, f, { at: 15, long: 5, way: [0.25, 0, 1], reach: 60, open: 34, n: 8, size: 26, wide: 3.6, high: 12 }, home);
      scraped(G, here(-6, -23), here(40, -14), f, 13, 14);
      chips(F, here(24, -20, 3), [1, 0.2, 0], f, 13, 11, 5.6, 2.5);
      dusted(G, here(22, -18), [1, 0.1, 0], f, 13, 9, 20, 7, 70);
      break;
    case 'punch3':
      swept(F, b, f, { from: 13.1, to: 17.2, life: 5.5, broad: 1.15 }, home);
      driven(F, b, f, { at: 15, long: 6, way: [1, -0.5, -0.08], reach: 124, open: 40, n: 12, size: 34, wide: 4.6, high: 15 }, home);
      cracked(G, here(43, -10), f, 14, 26, 22, 6, 0.5);
      dusted(G, here(43, -10), null, f, 14, 10, 24, 11);
      chips(F, here(43, -10, 2), [1, -0.3, 0], f, 14, 9, 4.6, 2.3);
      break;
    case 'kick1':
      swept(F, b, f, { from: 14.1, to: 18.4, life: 4.5, broad: 0.85 }, home);
      driven(F, b, f, { at: 16, long: 5, way: [1, -0.6, 0], reach: 116, open: 40, n: 9, size: 26, wide: 3.6, high: 9 }, home);
      dusted(G, here(27, -9), null, f, 15, 9, 17, 8);
      break;
    case 'kick2':
      spear(F, b, f, [22, 0, 42], home, 9, 5);
      driven(F, b, f, { at: 17, long: 9, way: [1, 0, 0], reach: 160, open: 30, n: 13, size: 40, wide: 5, high: 20 }, home);
      driven(F, b, f, { at: 18, long: 8, way: [1, 0, -0.12], reach: 160, open: 24, n: 6, size: 46, wide: 4, high: 14 }, home);
      dusted(G, here(34, -6), [-1, 0, 0], f, 16, 9, 18, 7, 110);
      for (const [y, d0, sz] of [[0, 0, 20], [11, 1, 15], [-9, 2, 16]] as const) { const v = clamp((f - 17.5 - d0) / 11), x = 48 + 92 * (1 - (1 - v) ** 2.2); dusted(G, here(x, y * (1 + v)), [1, y * 0.02, 0], f, 18 + d0, 11, sz, 0, 58); }
      break;
    case 'elbow':
      swept(F, b, f, { from: 18.1, to: 22, life: 5, broad: 1.2 }, home);
      driven(F, b, f, { at: 20, long: 5, way: [1, 0.35, -0.05], reach: 118, open: 38, n: 10, size: 28, wide: 4.2, high: 11 }, home);
      cracked(G, here(70, -6), f, 20, 20, 17, 5, 0.9);
      dusted(G, here(70, -6), null, f, 20, 10, 20, 9);
      break;
    case 'kick3':
      swept(F, b, f, { from: 14.2, to: 21.5, life: 5, broad: 1.35 }, home);
      dusted(G, here(5, 0), null, f, 14, 9, 24, 10);
      driven(F, b, f, { at: 17, long: 8, way: [1, 0, 0], reach: 130, open: 180, n: 14, size: 26, wide: 3.4, high: 8, from: [2, 0, 60] }, home);
      cracked(G, here(20, -8), f, 29, 20, 26, 7, 0.2);
      dusted(G, here(10, 0), null, f, 29, 11, 34, 13);
      chips(F, here(18, -6, 2), [1, 0, 0], f, 29, 10, 4.4, 2.4);
      break;
  }
}
export const AIR_CANVAS = { w: 460, h: 380, ax: 230, ay: 260 };
/** The air at a picture of a blow, from a side: painted on its own; `z` how near each dot is. */
export function paintAir(b: Blow, f: number, spin: number, c = AIR_CANVAS, stays = false): { air: Painted; floor: Painted } {
  const F = new Form(), G = new Form(), cam = camera(spin, c.ax, c.ay, c.w, c.h);
  airOf(b, f, F, G, stays);
  return { air: paint(F, cam), floor: paint(G, cam) };
}
void TILE;
