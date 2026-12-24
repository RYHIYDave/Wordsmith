// THE STOKER PAINTED ANEW, HIS DEATH FROM THE BURST ON: “Furnace explodes” (the owner's pick, 6 Nov 2026: art/stoker.ts ST_DEATH, whose beats these are):
// his firebox gone white, the plates bulging, then a blast of fire and flying iron; every piece of it is a piece of him, cut from him as he stood; it comes
// down, bounces, lies smoking, and goes from red to black; the gear spins up out of the fire and clangs down where the game lays it.
import type { Px } from '../engine/px';
import { hash } from './kit';
import { Solid7 } from './anew_solid';
import { at3, clamp, mixn, sm, turn } from './gking_anew';
import { HOT, mats, mouthFrame, paintSa, smokeOn, smooth2, solidOf, droppedAt, spadeSolid, tongue } from './stoker_anew';
import type { Fallen, SaFrame } from './stoker_anew';
import { GEAR, ST_DEATH } from './stoker';
import type { Stage, PaintView } from './skin';
import { gearAt } from './stoker_moves';
import { add, cross, dot, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const TAU = Math.PI * 2, G = 740;
/** Whose piece a part is; the great castings break in four. */
function pieceOf(name: string, c: V3, o: V3): string | null {
  if (/^(in|crack|smear|gout|sp\d|sc\d|flueflame|fluefire|load|eye|pupil|bolt|hbolt|hrow|wire|skirtbelt|archin|grille$)/.test(name)) return null;
  const m = /^(paul[LR]|arm[LR]|boot[LR]|door[LR]|flue)/.exec(name);
  if (m) return m[1];
  if (/^hingedoor/.test(name)) return name.slice(5, 10);
  if (/^(mask|brow|socket|gbar|grim|tb)/.test(name)) return 'mask';
  if (/^(arch|front)/.test(name)) return 'arch';
  if (/^skirt/.test(name)) return `skirt${Number(name.slice(5)) >> 1}`;
  const a = Math.floor((((Math.atan2(c[1] - o[1], c[0] - o[0]) / TAU + 1) % 1) + 0.03) * 4) % 4;
  return (/^hood1/.test(name) ? 'lid' : /^hood/.test(name) ? 'hood' : 'pot') + (/^hood1/.test(name) ? '' : a);
}
type T3 = { p: readonly [V3, V3, V3]; n: V3 };
/** Every piece: how it flies (the same whatever moment is asked for). */
interface Fly { c: V3; tris: { n: number; p: V3[] }[]; v: V3; axis: V3; spin: number; land: number; rest: number; lay: { axis: V3; deg: number } }

const FLOWN = new Map<string, Fly[]>();
function flights(b: Solid7, o: V3): Fly[] {
  let out = FLOWN.get('his');
  if (out) return out;
  const names = b.partNames(), by = new Map<string, number[]>();
  b.tris.forEach((t, i) => { const c = mul(add(add(t.p[0], t.p[1]), t.p[2]), 1 / 3), w = pieceOf(names[t.g], c, o); if (w) (by.get(w) ?? by.set(w, []).get(w)!).push(i); });
  out = [];
  let k = 0;
  const all = [...by].sort((p, q) => (p[0] < q[0] ? -1 : 1)), N = all.length;
  for (const [w, idx] of all) {
    const ps = idx.flatMap((i) => b.tris[i].p), c = mul(ps.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / ps.length);
    // (thrown the way it stood out from his middle, each to a place of its own round him; the heavy ones less far; two of them high)
    const own = Math.atan2(c[1] - o[1], c[0] - o[0]), a = mixn(own, (k / N) * TAU + 0.4, 0.55), h = hash(k, 1, 601), h2 = hash(k, 2, 601), foot = /^boot/.test(w);
    const far = foot ? 16 + 14 * h : 58 + 78 * h, up = foot ? 60 : 210 + 190 * h2 + (w === 'mask' ? 70 : 0), z0 = c[2], land = (up + Math.sqrt(up * up + 2 * G * Math.max(0, z0 - 5))) / G;
    const v: V3 = [(Math.cos(a) * far) / land, (Math.sin(a) * far * 0.92) / land, up], axis = norm([-Math.sin(a), Math.cos(a), 0.3 * (h - 0.5)]);
    // (it lies on its broadest: its thinnest way up)
    const m = [0, 1, 2].map((q) => ps.reduce((s, p) => s + (p[q] - c[q]) ** 2, 0) / ps.length), thin = m.indexOf(Math.min(...m)), e: V3 = [thin === 0 ? 1 : 0, thin === 1 ? 1 : 0, thin === 2 ? 1 : 0];
    out.push({ c, tris: idx.map((n) => ({ n, p: b.tris[n].p.map((p) => sub(p, c)) })), v, axis, spin: (260 + 420 * h2) * (h > 0.5 ? 1 : -1) * (foot ? 0.3 : 1), land, rest: 0.42 + 0.2 * h, lay: { axis: norm(cross(e, [0, 0, 1]), [1, 0, 0]), deg: thin === 2 ? 0 : 82 } });
    k++;
  }
  FLOWN.set('his', out);
  return out;
}

/** What is left of him `tau` seconds after the burst. */
function fallen(fr: SaFrame): Fallen {
  const tau = fr.fall as number, hot = clamp(1 - tau / 1.5), over = 0.95 * hot ** 0.8;
  const { b: whole } = solidOf({ ...fr, fall: undefined, x: { ...fr.x, over, heat: 0.8, spade: null, dropped: undefined, burst: null, smoke: 0, drag: [0, 0, 0], sway: [0, 0, 0] } }), mo = mouthFrame(fr.s), o = add(mo.c, mul(mo.f, -20));
  const fl = flights(whole, o), b = new Solid7();
  b.stuffs.push(...whole.stuffs);
  const names = whole.partNames();
  for (const q of fl) {
    // (up and over; one bounce; then it rocks flat)
    const u = tau, T = q.land, T2 = T + q.rest, xy = u < T ? u / T : u < T2 ? 1 + 0.13 * sm((u - T) / q.rest) : 1.13, z = u < T ? q.c[2] + q.v[2] * u - (G * u * u) / 2 : u < T2 ? 26 * 4 * ((u - T) / q.rest) * (1 - (u - T) / q.rest) * q.rest : 0;
    const lay = sm((u - T * 0.72) / (T2 - T * 0.72)), spin = q.spin * Math.min(u, T) * (1 - lay), c: V3 = [q.c[0] + q.v[0] * T * xy, q.c[1] + q.v[1] * T * xy, z];
    const R = (p: V3): V3 => { let w = turn(p, q.lay.axis, q.lay.deg * lay); w = turn(w, q.axis, spin); return w; };
    const ps = q.tris.map((t) => t.p.map((p) => add(R(p), c))), low = Math.min(...ps.flat().map((p) => p[2])), lift = low < 0.3 || u >= T2 ? 0.3 - low : 0;
    q.tris.forEach((t, i) => {
      const g = whole.tris[t.n], p = ps[i].map((v) => [v[0], v[1], v[2] + lift] as V3);
      b.tri(names[g.g], g.m, p[0], p[1], p[2], g.dk, g.back, g.uv, R(g.n));
    });
  }
  const M = mats(b, { ...fr.x, over: 0 });
  // (his shovel lies where he let it fall)
  spadeSolid(b, M, droppedAt(1), clamp(0.5 - tau * 0.3), 0, 0, fr.t);
  gearIn(b, M, fr);
  // THE BLAST: tongues of it every way, white at their root, gone in a third of a second
  if (tau < 0.34) for (let i = 0; i < 30; i++) {
    const a = i * 2.39996, h1 = hash(i, 1, 611), h2 = hash(i, 2, 611), way = norm([Math.cos(a), Math.sin(a), -0.15 + 1.3 * h2]), k = Math.min(1, tau / 0.1 + 0.45), die = 1 - clamp((tau - 0.12) / 0.22);
    if (die <= 0.05) continue;
    tongue(b, `blast${i}`, M.fire, add(o, mul(way, 8 + 60 * tau * (1 + h1))), way, (20 + 30 * h1 * h1) * k * (0.4 + 0.6 * die), (11 + 9 * h2) * die, 6 - 4 * tau, 3, fr.t, i);
  }
  return { b, over: (px, at) => {
    const [x, y] = at(o);
    fireball(px, x, y, tau);
    // (a few of the pieces go on smoking where they lie)
    if (tau > 1.0) fl.forEach((q, i) => { if (i % 4 !== 1) return; const p = at([q.c[0] + q.v[0] * q.land * 1.13, q.c[1] + q.v[1] * q.land * 1.13, 8]); smokeOn(px, p[0], p[1], fr.t + i * 0.37, 0.42 * clamp((tau - 1) * 2) * clamp((3.1 - tau) / 1.2, 0.35, 1), 20 + i, 0.55, [110, 60, 50]); });
  } };
}
/** THE FIREBALL, by the dot: heaps of fire rolling up over one another, white within, torn at the rim; it goes to soot from its top down, and to rags. */
function fireball(px: Px, x0: number, y0: number, tau: number): void {
  const LONG = 1.45;
  if (tau > LONG) return;
  const W = px.w, H = px.h, d = px.d, grow = 1 - (1 - clamp(tau / 0.34)) ** 2.4, rise = 74 * clamp(tau / LONG) ** 0.8, R = 30 + 62 * grow, cy = y0 - rise, N = 11;
  const balls = Array.from({ length: N }, (_, i) => { const a = i * 2.4 + 0.5, r = i ? 0.3 + 0.4 * hash(i, 1, 621) : 0; return [x0 + Math.cos(a) * r * R * 1.12, cy + Math.sin(a) * r * R * 0.82 - (i % 3) * 5 * grow, R * (i ? 0.36 + 0.22 * hash(i, 2, 621) : 0.6)] as const; });
  const X0 = Math.max(1, Math.floor(x0 - R * 1.6)), X1 = Math.min(W - 2, Math.ceil(x0 + R * 1.6)), Y0 = Math.max(1, Math.floor(cy - R * 1.6)), Y1 = Math.min(H - 2, Math.ceil(cy + R * 1.5)), u = tau / LONG;
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const n = smooth2(x / 13, (y + rise) / 13, 631) * 0.55 + smooth2(x / 5.5, (y + rise * 1.3) / 5.5, 632) * 0.3 + smooth2(x / 2.4, y / 2.4, 633) * 0.15;
    let e = -1, lit = 0;
    for (const [bx, by, r] of balls) { const dx = (x - bx) / r, dy = (y - by) / r, q = 1 - Math.hypot(dx, dy); if (q > e) { e = q; lit = -dy * 0.75 - dx * 0.35; } }
    e += (n - 0.5) * 1.05 - 1.15 * u * u;
    if (e < 0.06) continue;
    // (how hot: its heart longest; the top goes to soot first)
    const h = 1.32 - 1.9 * u + e * 0.62 + (n - 0.5) * 1.1 + ((y - cy) / R) * 0.34, i = (y * W + x) * 4;
    let c: readonly number[], a = 1;
    if (h > 0.34) c = HOT[Math.max(0, Math.min(6, Math.floor((h - 0.34) * 5.2)))];
    else { const s = lit + (n - 0.5) * 1.6; c = s > 0.62 ? [128, 112, 118] : s > 0.2 ? [88, 76, 88] : s > -0.25 ? [58, 48, 64] : [38, 30, 46]; a = clamp((1 - u) * 2.2) > 0.72 ? 1 : e > 0.35 ? 0.75 : 0.5; if (u > 0.82) a *= 0.7; }
    const A = Math.round(a * 4) / 4, b0 = d[i + 3] / 255, o = A + b0 * (1 - A);
    if (A <= 0) continue;
    for (let q = 0; q < 3; q++) d[i + q] = Math.round((c[q] * A + d[i + q] * b0 * (1 - A)) / o);
    d[i + 3] = Math.round(o * 255);
  }
}
/** THE GEAR, flying and lying as today's (stoker_moves.ts gearAt): worn iron, fourteen teeth, four spokes. */
function gearIn(b: Solid7, M: ReturnType<typeof mats>, fr: SaFrame): void {
  const g = gearAt('dying', fr.t, fr.s);
  if (!g) return;
  const up = g.up, a = norm(cross(up, Math.abs(up[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), c = cross(up, a), n = GEAR.teeth * 4, th = GEAR.thick / 2 + 0.3, s0 = (g.spin * Math.PI) / 180;
  const P = (r: number, i: number, h: number, m = n): V3 => { const q = (i / m) * TAU + s0; return at3(at3(g.c, a, Math.cos(q) * r, c, Math.sin(q) * r), up, h); };
  const rr = (i: number): number => (i % 4 < 2 ? GEAR.r : GEAR.r * 0.8);
  for (const h of [1, -1]) for (let i = 0; i < n; i++) b.quad('gear', M.wire, P(rr(i), i, h * th), P(rr(i + 1), i + 1, h * th), P(GEAR.r * 0.52, i + 1, h * th), P(GEAR.r * 0.52, i, h * th), 0.08);
  for (let i = 0; i < n; i++) { b.quad('gearrim', M.wire, P(rr(i), i, -th), P(rr(i), i, th), P(rr(i + 1), i + 1, th), P(rr(i + 1), i + 1, -th), -0.1); b.quad('gearin', M.wire, P(GEAR.r * 0.52, i, -th), P(GEAR.r * 0.52, i, th), P(GEAR.r * 0.52, i + 1, th), P(GEAR.r * 0.52, i + 1, -th), -0.2); }
  for (let i = 0; i < 4; i++) { const q = (i * 14) + 2; b.quad('gearsp', M.wire, P(1.5, q - 6, th * 0.6), P(1.5, q + 6, th * 0.6), P(GEAR.r * 0.56, q + 1.4, th * 0.6), P(GEAR.r * 0.56, q - 1.4, th * 0.6), 0.02); }
  b.loft('gearhub', M.iron, [Array.from({ length: 7 }, (_, i) => P(GEAR.hub, i, -th - 0.6, 7)), Array.from({ length: 7 }, (_, i) => P(GEAR.hub, i, th + 0.8, 7))], { cap: [true, true], dk: () => 0.05 });
}
/** Him, one moment of any move, from one side. */
export function paintAny(fr: SaFrame, view: PaintView, turned?: (st: Stage) => Stage): ReturnType<typeof paintSa> {
  return paintSa(fr, view, turned, fr.fall !== undefined ? fallen(fr) : undefined);
}
void lerp3; void dot; void ST_DEATH;
