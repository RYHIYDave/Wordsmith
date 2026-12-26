// THE CRIER'S NEW FIGHT: WHAT HE CARRIES AND HOW HE MOVES IN IT (docs/audit/2026-12-23/crier-fight/fight_drawn.png, the owner's yes of 23 Dec 2026). He is art/crier_anew.ts's
// man, a quarter larger, the town's great bell on his back. Baked by tools/crier_fight_bake.ts; his rules: godot/scripts/act2/crier_fight.gd (CRIER_FIGHT, off).
// WHAT IS DONE TO HIM STAYS ON HIM: his trumpet bent (`BENDS`), the great bell broken open (`HOLE`). Each is baked as a thin layer over the same body.
import { TRUMPET, clamp, mixn, sm, sq, turn } from './crier_anew';
import type { CnFrame, Extra } from './crier_anew';
import { CN_MOVES, HALT, REST, SET_OFF, beats, ramp, shiver } from './crier_anew_moves';
import type { Beat, CnMove, Pose } from './crier_anew_moves';
import { Solid7, along, ramp7, ring } from './anew_solid';
import { hash } from './kit';
import { TILE3 } from './new_mobs3';
import { add, cross, heading, lerp3, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';

const TAU = Math.PI * 2, D = Math.PI / 180;
/** He stands a quarter larger than art/crier_anew.ts paints him. */
export const BIG = 1.25;
export const at3 = (c: V3, ...q: (V3 | number)[]): V3 => { let p = c; for (let i = 0; i < q.length; i += 2) p = add(p, mul(q[i] as V3, q[i + 1] as number)); return p; };

// --- THE TOWN'S GREAT BELL: old bronze, gone green, its lip worn bright. ONE size, on his back, in his hands and on the stones --------------------
const BRONZE = ramp7('#0e1428', '#1a2a3c', '#2a4650', '#4a6a5e', '#80906a', '#c4b678', '#f6ecb4');
const LIP = ramp7('#2c1a2e', '#5a3830', '#90602e', '#c89038', '#f0c454', '#ffe89a', '#fffbe0');
export const GREAT = { high: 56, r: 27 } as const;
const PROFILE: readonly (readonly [number, number])[] = [[0, 0.1], [0.012, 0.3], [0.045, 0.47], [0.11, 0.545], [0.22, 0.575], [0.4, 0.61], [0.58, 0.67], [0.74, 0.76], [0.87, 0.88], [0.96, 0.985], [1, 1]];
export interface Tell { hole?: number; cut?: boolean; k?: number }
/** `top`: the middle of its crown; `dn`: the way from there to its mouth; `fw`: the side its hole is on. */
export function great(b: Solid7, top: V3, dn: V3, fw: V3, o: Tell = {}): { mouth: V3; hole: V3; mid: V3 } {
  const e1 = sq(fw, dn), e2 = cross(dn, e1), H = GREAT.high * (o.k ?? 1), R = GREAT.r * (o.k ?? 1), N = 28;
  const bronze = b.stuff({ ramp: BRONZE, gain: 1.55, lift: -0.02, gloss: 0.93, shine: 1, whole: 3, takes: 0.7, edge: true, paint: (u, v, t) => { const h = hash(Math.floor(u * 15), Math.floor(v * 26), 71); return h > 0.93 && t > 1 ? -1 : h < 0.05 && t < 5 ? 1 : 0; } });
  const lip = b.stuff({ ramp: LIP, gain: 1.6, lift: 0.06, gloss: 0.88, shine: 1, takes: 0.8, bold: 1.4 });
  const inside = b.stuff({ ramp: BRONZE, gain: 0.9, lift: -0.3, takes: 0.9 }), iron = b.stuff({ ramp: ramp7('#0a0820', '#161230', '#26203e', '#3a3252', '#5a4e6c', '#8c7c90', '#ccc0c4'), gain: 1.5, lift: 0.02, bold: 1.4 });
  const a0 = o.cut ? 1 : 0, cnt = o.cut ? 17 : N;
  const rg = (h: number, r: number, off = 0): V3[] => Array.from({ length: cnt }, (_, j) => { const a = o.cut ? (100 + (j / (cnt - 1)) * 160) * D : (j / N) * TAU; return at3(top, dn, h * H, e1, Math.cos(a) * (r * R + off), e2, Math.sin(a) * (r * R + off)); });
  const lay = o.cut ? { open: true, back: inside } : {};
  if (!o.cut) b.loft('gbell', bronze, PROFILE.slice(0, 9).map(([h, r]) => rg(h, r)), { cap: [true, false], ...lay });
  else b.loft('gbell', inside, PROFILE.slice(1, 9).map(([h, r]) => rg(h, r)), { open: true, back: inside });
  b.loft('glip', lip, [rg(0.87, 0.88), rg(0.96, 0.985), rg(1, 1), rg(1.004, 0.93)], o.cut ? { open: true, back: lip } : {});
  if (!o.cut) b.loft('gin', inside, [rg(1.0, 0.93), rg(0.8, 0.74), rg(0.3, 0.52), rg(0.1, 0.1)], {});
  // (its bands: two under the shoulder, one over the lip)
  for (const [h, r] of [[0.15, 0.562], [0.2, 0.572], [0.79, 0.8]] as const) b.loft(`gband${h}`, lip, [rg(h - 0.008, r, 0.2), rg(h - 0.005, r, 1.3), rg(h + 0.012, r + 0.004, 1.3), rg(h + 0.015, r + 0.004, 0.2)], o.cut ? { open: true, back: lip } : {});
  // (a row of studs round its shoulder, as a founder sets them; no letter)
  if (!o.cut) for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, n = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a))); b.ball('gstud', lip, at3(top, dn, 0.3 * H, n, 0.595 * R), mul(n, 1.6), mul(cross(dn, n), 2.0), mul(dn, 2.0), 3, 6); }
  // the crown: its loops, and the oak it hung by, iron-bound
  for (const s of [-1, 0, 1]) b.loft(`gloop${s}`, iron, along([[-4.4, 0.6], [-4.6, -5], [0, -8], [4.6, -5], [4.4, 0.6]].map(([x, h]) => ({ p: at3(top, dn, h, e2, x + s * 3.4, e1, s * 2.4), x: 1.5, y: 1.5 })), e1, 6), {});
  // THE HOLE in its waist, torn: black, its edge bright
  const hole = at3(top, dn, 0.6 * H, e1, 0.7 * R);
  if (o.hole) {
    const blk = b.stuff({ ramp: ramp7('#04030a', '#04030a', '#060410', '#060410', '#080514', '#080514', '#080514'), takes: 0 }), hot = b.stuff({ ramp: LIP, gain: 1, lift: 0.4, takes: 0.2, bold: 1.5 });
    const P = (k: number, off: number): V3[] => Array.from({ length: 13 }, (_, j) => { const a = (j / 13) * TAU, q = (0.62 + 0.5 * hash(j, 3, 5) - (j % 4 === 1 ? 0.12 : 0)) * k * o.hole!, d = (Math.cos(a) + 0.22 * Math.sin(a)) * 30 * q, h = 0.58 + Math.sin(a) * 0.27 * q, r = 0.67 + 0.4 * Math.max(0, h - 0.58); return at3(top, dn, h * H, e1, Math.cos(d * D) * (r * R + off), e2, Math.sin(d * D) * (r * R + off)); });
    b.loft('ghole', hot, [P(1.16, 0.6), P(1.0, 1.4)], {}); b.loft('gholein', blk, [P(1.0, 1.4), P(0.03, 1.0)], {});
  }
  void a0;
  return { mouth: at3(top, dn, H), hole, mid: at3(top, dn, H * 0.55) };
}
/** Slung on his back: an oak yoke behind his neck, two broad straps over his shoulders to his chain of office. */
export function slung(b: Solid7, fr: CnFrame, o: Tell & { swing?: number; slide?: number; breaks?: number } = {}): Record<string, V3> {
  const s = fr.s, [cf, cl, cu] = s.chest, wood = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.5, lift: 0.04 }), hide = b.stuff({ ramp: ramp7('#120a1c', '#24142a', '#3c2230', '#5a3638', '#7e5044', '#a87258', '#d8a884'), gain: 1.4, lift: 0.05, bold: 1.4 });
  // (`breaks`: the yoke gone at its left end: that end sinks, and the bell slides out along it and hangs askew)
  const back = -1, q0 = o.breaks ?? 0, yk = at3(s.neck, cf, back * 21, cu, -1), dn = norm(at3(mul(cu, -1), cf, -0.24 + (o.swing ?? 0), cl, 0.55 * q0)), top = at3(yk, dn, 5, cf, -3 + 9 * (o.slide ?? 0), cl, 19 * q0 + 17 * (o.slide ?? 0), cu, -13 * q0 + 12 * (o.slide ?? 0)), sink = (y: number): V3 => at3(yk, cl, y, cu, -(y + 25) * 0.42 * q0);
  b.loft('yoke', wood, along([{ p: sink(-25), x: 3.0, y: 2.8 }, { p: sink(-20), x: 3.8, y: 3.4 }, { p: sink(0), x: 4.4, y: 4.0 }, { p: sink(20), x: 3.8, y: 3.4 }, { p: sink(25), x: 3.0, y: 2.8 }], cu, 8), { cap: [true, true] });
  for (const q of [1, -1]) { const sh = at3(s.neck, cl, q * 13.5, cu, 0.5), fr0 = at3(s.ribs, cf, 25, cl, q * 13, cu, 5); b.loft(`strap${q}`, hide, along([{ p: at3(yk, cl, q * 14, cu, 2.5), x: 1.4, y: 3.2 }, { p: at3(sh, cf, -7, cu, 5.5), x: 1.4, y: 3.2 }, { p: at3(sh, cf, 7, cu, 3), x: 1.4, y: 3.2 }, { p: at3(sh, cf, 19, cu, -7), x: 1.4, y: 3.0 }, { p: fr0, x: 1.3, y: 2.8 }], cl, 6), { cap: [true, true] }); }
  const g = great(b, top, dn, mul(cf, -1), o);
  return { gbell: g.mid, ghole: g.hole, gmouth: g.mouth };
}

// --- WHAT IS DONE TO HIM AS A SOLID -----------------------------------------------------------------------------------------------------------------
export const names = (b: Solid7): readonly string[] => b.partNames();
export type T7 = { p: V3[]; g: number };
/** THE DENT: his trumpet bent from `k` of its way on, toward `to`, by `deg` in all. */
export function bend(b: Solid7, x: Extra, k: number, to: V3, deg: number): (p: V3) => V3 {
  const nm = names(b), w = x.way, o = sq(to, w), ax = cross(w, o), L = TRUMPET.long, span = 0.3 * L, a = deg * D;
  const go0 = (p: V3): V3 => { const q = sub(p, x.mp), u = q[0] * w[0] + q[1] * w[1] + q[2] * w[2], c = sub(q, mul(w, u)), d = u - k * L; if (d <= 0) return p; const t = Math.min(d, span), an = (t / span) * a, R = span / a; let m = at3(x.mp, w, k * L, w, R * Math.sin(an), o, R * (1 - Math.cos(an))); const w2 = turn(w, ax, an / D); m = add(m, mul(w2, d - t)); return add(m, turn(c, ax, an / D)); };
  // (held beyond where it is bent: it lies in his right hand all the same, along the way his fist holds it)
  const past = x.onR && x.gripR > k * L + 1, at = past ? at3(x.mp, w, x.gripR) : x.mp, had = go0(at), an0 = past ? clamp((x.gripR - k * L) / span) * deg : 0;
  const go = (p: V3): V3 => { const q = go0(p); return past ? add(at, turn(sub(q, had), ax, -an0)) : q; };
  for (const q of b.tris as unknown as T7[]) if (/^(tube|flare|rim|hoop|cup|well|wellend)/.test(nm[q.g])) q.p = q.p.map(go);
  for (const g of b.glows as { a: V3; b: V3 }[]) { g.a = go(g.a); g.b = go(g.b); }
  return go;
}
/** Some parts made larger about a point; or left out. */
export function parts(b: Solid7, re: RegExp, k: number, c: V3): void { const nm = names(b); for (const q of b.tris as unknown as T7[]) if (re.test(nm[q.g])) q.p = q.p.map((p) => (k ? add(c, mul(sub(p, c), k)) : ([0, 0, 30] as V3))); }

/** THE BENDS, one after the other: how far from his mouth, toward which side, how much. None; struck once; twice; right round. */
export const BENDS: readonly (readonly [number, V3, number] | null)[] = [null, [0.42, [0, 1, 0.1], 26], [0.42, [0, 1, 0.1], 52], [0.36, [-0.1, 0.3, 1], 172]];
export const HOLE = 1.3;
/** How much larger his handbell is than art/crier_anew.ts has it. */
export const HB = 1.6;

// --- HOW HE MOVES ------------------------------------------------------------------------------------------------------------------------------------
/** `back`: whether the great bell hangs there (till when, or from when); `bell`: where it is in his hands (its crown's middle, the way to its mouth), or null; `brass`: whether
 * his trumpet is in his hands (else it lies or flies: a thing of its own); `bent`: a bend of the list's own; `tilt`: thrown over backward, degrees; `swing`: how the bell hangs. */
export interface CfMove extends CnMove {
  back?: (t: number) => boolean;
  held?: (t: number, fr: CnFrame) => { top: V3; dn: V3 } | null;
  brass?: (t: number) => boolean;
  bent?: (t: number) => readonly [number, V3, number] | null;
  tilt?: (t: number) => number;
  swing?: (t: number) => number;
  /** (how far the great bell has slid up his bent back, its crown over his left shoulder) */
  slide?: (t: number) => number;
  /** (how far the yoke has broken down at its left end) */
  breaks?: (t: number) => number;
  /** (how far a bent horn is rolled in his hands so that its mouth hangs down) */
  roll?: (t: number) => number;
  /** (its layers: which bends it is baked with) */
  layers?: readonly number[];
}
const Rr = REST, yes = (): boolean => true, no = (): boolean => false;
const inHand = (p: (t: number) => Pose, from: number, to: number): CnMove['say'] => (t, g) => {
  if (t < from - 1e-6 || t > to + 1e-6) return {};
  const q = p(t), w = heading(q.sa, q.se);
  return { bell: { top: add(g.s.handL, mul(w, -4)), way: w, clap: 0.7 * Math.sin(t * 38) } };
};
const make = (long: number, fps: number, list: readonly Beat[], more: Parameters<typeof beats>[2] = {}, ends: Parameters<typeof beats>[3] = {}, o: Partial<CfMove> = {}): CfMove => ({ long, fps, n: Math.round(long * fps) + (o.loop ? 0 : 1), pose: beats(long, list, more, ends), drift: (t) => t * 0.8, layers: [0, 1, 2], back: yes, brass: yes, ...o });
const again = (m: CnMove, o: Partial<CfMove> = {}): CfMove => ({ ...m, layers: [0, 1, 2], back: yes, brass: yes, ...o });

/** THE TOLL: the handbell off his belt, up over his hat, and down on the stones with all of him behind it. Its blow. */
export const TOLL_AT = 0.8;
const UP7: Partial<Pose> = { px: -13, py: -2, pz: 4, yaw: 14, pitch: -15, bend: -22, twist: 24, side: -4, shrug: 0.25, nx: 2, nz: 14.5, ft: -8, fu: 12, fr: 4, lhx: -7, lhy: 6, lhz: 39, lo: 1, lu: 0.2, lb: 0.3, sa: 4, se: 118, lfx: 13, lfz: 13, lfp: -16, rfx: -8, rfp: 0, rhx: 14, rhy: -20, rhz: -18, air: 0.8, jaw: 0.9, burn: 0.35, lift: 0.5, smoke: 0.4, gd: 0, ca: -58, ce: 74 };
const DOWN7: Partial<Pose> = { px: 17, py: 2, pz: -17, yaw: -14, pitch: 30, bend: 29, twist: -30, side: 3, shrug: 0, nx: 11, nz: 9, ft: 6, fu: 6, fr: -4, lhx: 34, lhy: -6, lhz: -21, lo: 1, lu: 0.4, lb: 0, sa: -8, se: -42, lfx: 34, lfz: 0, lfp: 0, rfx: -20, rfp: 26, rfz: 3.5, rhx: 3, rhy: -20, rhz: -14, air: -0.5, jaw: 1, burn: 0.8, lift: 0, smoke: 0.2, gale: 0.5, gd: 0, ca: -92, ce: 66 };
const OFF_BELT: Partial<Pose> = { lhx: 5, lhy: 12, lhz: -34, lo: 0.9, lu: 0.1, lb: 0.5, bend: 5, pitch: 4, twist: 10, ft: 16, fu: 4, sa: 0, se: -80, gd: 0, ca: -54, ce: 72, air: 0.1 };
const toll = make(1.5, 20, [
  [0.18, OFF_BELT], [0.46, UP7], [0.7, { ...UP7, px: -16, bend: -25, se: 123, air: 0.95 }], [0.76, { ...DOWN7, px: 3, pz: -5, pitch: 4, bend: 0, twist: -2, yaw: 0, lhx: 16, lhz: 31, sa: 0, se: 74, lfx: 25, lfz: 7, air: 0.3 }, 'lin'], [TOLL_AT, DOWN7, 'lin'],
  [0.96, { ...DOWN7, pz: -19, bend: 32, gale: 0 }, 'out'], [1.22, { ...OFF_BELT, px: 3, pz: -6, bend: 9, lfx: 16, rfp: 0, rfz: 0, air: -0.1, gale: 0 }],
], { lhz: (t) => shiver(t, 1.0, 2) * ramp(t, 0.44, 0.5) * (1 - ramp(t, 0.68, 0.72)), se: (t) => shiver(t, 8, 1) * ramp(t, 0.44, 0.5) * (1 - ramp(t, 0.68, 0.72)) });
toll.say = inHand(toll.pose, 0.18, 1.24);

/** HIS OWN TOLL UNDER HIS BOOTS: thrown up, all four limbs out; down on his heels; and he shakes his head. */
const AIR7: Partial<Pose> = { px: 3, pz: 22, pitch: -16, bend: -14, twist: 10, fu: 34, nx: 3, nz: 15, lhx: 12, lhy: 27, lhz: 20, lo: 1, lu: 0.2, lb: 0, rhx: 16, rhy: -27, rhz: 12, ro: 1, gd: 0, ca: -72, ce: 38, lfx: 17, lfz: 30, lfp: -20, rfx: -13, rfz: 24, rfp: 34, air: -0.3, jaw: 1, smoke: 0.2, lift: 1, gale: 0 };
const SQUAT: Partial<Pose> = { px: 0, pz: -25, pitch: 14, bend: 22, twist: 0, fu: -6, nx: 9, nz: 10, lhx: 20, lhy: 14, lhz: -20, rhx: 20, rhy: -16, rhz: -8, gd: 0, ca: -60, ce: 70, lfx: 18, lfy: 7, lfz: 0, lfp: 0, rfx: -12, rfy: -7, rfz: 0, rfp: 0, lft: 34, rft: -38, lk: 34, rk: -36, air: -0.7, jaw: 1, red: 0.5, lift: 0, smoke: 0.4 };
const tossed = make(1.6, 20, [[0.06, { pz: -4, bend: 6 }], [0.2, AIR7, 'out'], [0.4, { ...AIR7, pz: 25, lfz: 33, rfz: 29, pitch: -10, fu: 24 }], [0.6, SQUAT, 'in'], [0.72, { ...SQUAT, pz: -20 }, 'out'], [0.95, { ...SQUAT, pz: -19, ft: 26, fr: -10 }], [1.12, { ...SQUAT, pz: -18, ft: -24, fr: 10 }], [1.28, { ...SQUAT, pz: -14, ft: 14, bend: 14 }]]);

/** HE SHOUTS SILENCE: the breath in; nothing at all; and all of it out, held as long as he likes (`SHOUT.loop`), and gone. */
export const SHOUT = { hit: 0.9, loop: [1.0, 0.4], long: 2.0 } as const;
const LIPS: Partial<Pose> = { gd: 0, lp: 1, ca: 0, ce: 22, gr: 9.5, gl: 21, tw: 1, jaw: 0.35, smoke: 0, lo: 1, lu: -0.5, lb: 0, ro: 1, ru: -0.4, rb: 0, ft: 0, fr: 0, yaw: 0, twist: 0 };
const FULL7: Partial<Pose> = { ...LIPS, px: -15, pz: 5.5, pitch: -15, bend: -22, shrug: 0.5, nx: 3, nz: 13.5, fu: 32, ce: 52, lfx: 9, rfx: -9, lfp: 24, rfp: 24, lfz: 3, rfz: 3, lft: 14, rft: -20, air: 1.05, red: 0.55, burn: 1, lift: 0.8 };
const OUT7: Partial<Pose> = { ...LIPS, px: 24, pz: -17, pitch: 27, bend: 14, shrug: 0, nx: 11, nz: 9, fu: -2, ce: 3, lfx: 46, lfp: 0, lfz: 0, lft: 6, rfx: -34, rfp: 32, rfz: 5, rft: -26, lk: 6, rk: -14, air: -0.95, red: 1, burn: 1.2, lift: 0, gale: 0.75, out: 0.3 };
const blown = (t: number): number => ramp(t, 0.92, 0.98) * (1 - ramp(t, 1.4, 1.5));
const shout = make(SHOUT.long, 20, [
  [0.2, { ...LIPS, px: -3, pz: -1, pitch: -4, bend: -5, fu: 14, air: 0.15, burn: 0.3 }], [0.5, { ...FULL7, air: 0.75, ce: 40, px: -10, bend: -15, pitch: -11, pz: 3, lfp: 14, rfp: 14, lfz: 1.8, rfz: 1.8 }], [0.62, { ...FULL7, air: 0.72, ce: 41, px: -10, bend: -15 }], [0.8, FULL7], [0.86, FULL7, 'lin'], [SHOUT.hit, { ...OUT7, gale: 0.3 }, 'lin'],
  [1.0, OUT7, 'out'], [1.4, OUT7, 'lin'], [1.62, { ...LIPS, px: 14, pz: -12, pitch: 20, bend: 20, fu: -14, ce: -8, lfx: 38, rfx: -22, rfp: 14, rfz: 2, air: -0.8, red: 0.6, burn: 0.3, gale: 0 }], [1.8, { ...Rr, gd: 0, ca: -40, ce: 68, rhx: 24, rhy: -8, rhz: -10, px: 4, pz: -7, pitch: 10, bend: 14, lfx: 16, rfx: -6, air: -0.4, red: 0.25, fu: -6, jaw: 1, tw: 0, lp: 0, gr: 40 }],
], { ce: (t) => 1.6 * Math.sin(t * TAU / 0.1) * blown(t), px: (t) => 1.0 * Math.sin(t * TAU / 0.2) * blown(t) }, {}, { layers: [0, 1, 2, 3] });

/** HIS SILENCE TORN: THE RAIN HAS RUN INTO HIS HORN. The shout ends in a gurgle; he turns its mouth to his eye and glares down it (`looks`); turns it upside down with all of him, the great bell sliding
 * forward over his shoulder, and the water pours out (`pours` to `dry`); two blows of his flat hand on the tube (`slaps`), with the second the last of it at once; round and up again in one swing, and one
 * short sour toot (`toot`). HIS HAND IS ON THE HORN IN EVERY PICTURE. The water: godot/scripts/act2/crier_fight_fx.gd. */
export const POUR = { gurgle: 0.0, looks: 0.42, pours: 0.96, slaps: [1.5, 1.72], dry: 1.98, toot: 2.18, long: 2.5 } as const;
const slides = (t: number): number => ramp(t, 0.8, 1.02) * (1 - ramp(t, 1.78, 1.95));
const GLARE: Partial<Pose> = { gd: 0, lp: 0, ca: 14, ce: 128, gr: 62, gl: 46, tw: 1, px: -2, pz: -4, pitch: 6, bend: 8, twist: -4, side: -4, nx: 8, nz: 14, ft: -6, fu: -22, fr: 16, rhx: 32, rhy: 8, rhz: -22, lo: 1, lu: -0.4, lb: 0, ro: 1, ru: -0.3, rb: 0, lfx: 12, lfy: 3, rfx: -8, rfy: -3, lft: 20, rft: -26, jaw: 0.3, air: 0.35, red: 0.45, smoke: 0, burn: 0, lift: 0 };
const TIPPED: Partial<Pose> = { gd: 0, lp: 0, ca: -20, ce: -43, gr: 40, gl: 14, tw: 1, px: -8, pz: -5, pitch: 20, bend: 22, twist: 0, side: 4, shrug: 0.4, nx: 11, nz: 11, ft: -8, fu: 4, fr: 6, rhx: 30, rhy: -2, rhz: 34, lo: 1, lu: 0.5, lb: 0, ro: 1, ru: -0.2, rb: 0, lfx: 17, lfy: 11, rfx: -13, rfy: -11, lft: 34, rft: -38, lk: 30, rk: -34, jaw: 0.5, air: -0.3, red: 0.5, smoke: 0, burn: 0, lift: 0 };
const PALM = (hit: boolean): Partial<Pose> => ({ ...TIPPED, ...(hit ? { gl: 27, tw: 1, pz: -9, bend: 28, twist: -12, fu: -4 } : { gl: 27, tw: 0, lhx: 24, lhy: 32, lhz: 34, pz: -2, bend: 15, twist: 18, fu: 8, jaw: 0.9 }) });
const [SL1, SL2] = POUR.slaps;
const pour = make(POUR.long, 20, [
  [0.1, { ...LIPS, px: 14, pz: -8, pitch: 12, bend: 16, air: 0.5, red: 0.9, ce: -4, fu: -4, burn: 0 }, 'out'], [0.2, { ...LIPS, px: 10, pz: -9, pitch: 9, bend: 12, air: 0.7, red: 0.8, ce: -2, burn: 0 }], [POUR.looks, GLARE], [0.66, { ...GLARE, ce: 125, nx: 10, nz: 13, pz: -5, fr: 20 }],
  [0.8, { ...TIPPED, ce: 62, gr: 52, gl: 30, pitch: 2, bend: 2, pz: -2, rhx: 34, rhy: 0, rhz: 8, fu: 8, nx: 7, nz: 14 }], [POUR.pours, TIPPED], [1.36, { ...TIPPED, pz: -6.5, ce: -47, rhz: 35 }],
  [SL1 - 0.05, PALM(false)], [SL1, PALM(true), 'lin'], [SL1 + 0.06, PALM(true)], [SL2 - 0.05, { ...PALM(false), lhz: 40, lhy: 34, twist: 26, bend: 11, pz: 0 }], [SL2, { ...PALM(true), pz: -12, bend: 32, pitch: 25, twist: -18 }, 'lin'], [SL2 + 0.1, { ...PALM(true), pz: -11, bend: 30 }],
  [1.96, { ...LIPS, lp: 0, ce: 78, ca: -20, gr: 40, gl: 20, rhx: 26, rhy: 6, rhz: 10, px: -8, pz: 3, pitch: -10, bend: -14, fu: 22, air: 0.8, lfx: 14, rfx: -10 }], [2.1, { ...LIPS, px: -8, pz: 2, pitch: -10, bend: -14, fu: 14, ce: 22, air: 1, red: 0.5 }], [POUR.toot, { ...LIPS, px: 8, pz: -7, pitch: 12, bend: 10, fu: 0, ce: 4, air: -0.2, red: 0.8, burn: 0.8, gale: 0.2, lfx: 22, rfx: -12, rfp: 12, rfz: 1.8 }, 'lin'],
  [2.3, { ...LIPS, px: 6, pz: -6, pitch: 9, bend: 7, ce: 5, air: -0.4, red: 0.5, burn: 0.4, gale: 0, lfx: 18, rfx: -8 }, 'out'],
], { ce: (t) => shiver(t, 2.2, 3) * ramp(t, 0.96, 1.1) * (1 - ramp(t, 1.36, 1.44)), rhz: (t) => 1.6 * Math.sin(t * 21) * ramp(t, 1.0, 1.1) * (1 - ramp(t, 1.3, 1.42)) }, { start: { ...LIPS, px: 24, pz: -17, pitch: 27, bend: 14, nx: 11, nz: 9, fu: -2, ce: 3, lfx: 46, rfx: -34, rfp: 32, rfz: 5, rft: -26, lk: 6, rk: -14, air: -0.95, red: 1, burn: 0.6 }, end: { gd: 0 } },
  { swing: (t) => -0.5 * slides(t) + 0.05 * Math.sin(t * 11), slide: slides, roll: (t) => ramp(t, 0.7, 0.94) * (1 - ramp(t, 1.8, 2.0)), say: (t) => (t > SL1 - 0.06 && t < SL2 + 0.14 ? { onL: false } : {}) });

/** HE BEATS IT STRAIGHT AGAIN: across his knee, four blows of his fist. */
export const BEAT = 1.3;
const KNEE: Partial<Pose> = { px: -2, pz: -13, pitch: 22, bend: 24, fu: -20, nx: 10, nz: 9, gd: 0, ca: 78, ce: 8, gr: 22, tw: 0, rhx: 16, rhy: -10, rhz: -16, ro: 0.9, ru: 0, rb: 0.3, lo: 1, lu: 0.2, lb: 0.2, lfx: 18, lfy: 5, rfx: -10, rfy: -5, lk: 20, rk: -20, jaw: 1, air: 0, red: 0.3 };
const FIST = (up: boolean): Partial<Pose> => ({ ...KNEE, ...(up ? { lhx: 8, lhy: 10, lhz: 22, bend: 12, pz: -10 } : { lhx: 24, lhy: 2, lhz: -15, bend: 28, pz: -14 }) });
const blows = [0.42, 0.62, 0.82, 1.0];
const beat = make(BEAT, 20, [[0.22, FIST(true)], ...blows.flatMap((b) => [[b - 0.05, FIST(true)], [b, FIST(false), 'in']] as Beat[]), [1.12, FIST(false)]], {}, { start: { gd: 0 }, end: {} }, { layers: [], bent: (t) => { const k = blows.filter((b) => t >= b - 1e-6).length; return k >= 4 ? null : [0.38, [0.1, 0.2, 1], 160 - 42 * k]; } });

/** THE GREAT BELL: up off his back over his head between his left hand and his right forearm, the horn in that fist all the while; and thrown (`HEAVE.gone`), the horn whipping after it. */
export const HEAVE = { gone: 1.0, long: 1.5 } as const;
const REACH_BACK: Partial<Pose> = { px: 3, pz: -12, pitch: 18, bend: 20, nx: 9, nz: 10, fu: -10, lhx: -6, lhy: 12, lhz: 22, rhx: -6, rhy: -12, rhz: 22, lo: 1, lu: 0.6, lb: 0.2, ro: 1, ru: 0.6, rb: 0.2, gd: 0, ca: -105, ce: 38, gr: 9, lfx: 14, lfy: 5, rfx: -12, rfy: -5, lk: 24, rk: -26, air: 0.4, red: 0.2 };
const ALOFT: Partial<Pose> = { px: -4, pz: 4, pitch: -10, bend: -18, nx: 5, nz: 13, fu: 30, lhx: 8, lhy: 5, lhz: 42, rhx: 8, rhy: -5, rhz: 42, lo: 1, lu: 0.1, lb: 0.3, ro: 1, ru: 0.1, rb: 0.3, lfx: 20, lfy: 4, rfx: -18, rfy: -4, rfp: 14, rfz: 1.6, lk: 14, rk: -16, air: 0.95, jaw: 1, red: 0.6, burn: 0.3, gd: 0, smoke: 0, ca: -128, ce: 14, gr: 9 };
const HURLED: Partial<Pose> = { ...ALOFT, px: 20, pz: -14, pitch: 26, bend: 26, nx: 11, nz: 9, fu: 10, lhx: 34, lhy: 8, lhz: 6, rhx: 34, rhy: -8, rhz: 6, lfx: 36, rfx: -26, rfp: 30, rfz: 4, air: -0.6, gale: 0.5, ca: -34, ce: 4 };
const heave = make(HEAVE.long, 20, [[0.14, { px: 4, pz: -8, pitch: 16, bend: 14, fu: -8, gd: 0, ca: -88, ce: 52, gr: 22, rhx: 12, rhy: -22, rhz: -8, lhx: 4, lhy: 12, lhz: -6 }], [0.34, REACH_BACK], [0.62, ALOFT], [0.9, { ...ALOFT, px: -10, bend: -22, pitch: -13 }], [0.96, { ...HURLED, px: 8, pz: -3, pitch: 6, bend: 2, lhx: 24, lhz: 32, rhx: 24, rhz: 32, air: 0.3 }, 'lin'], [HEAVE.gone, HURLED, 'lin'], [1.14, { ...HURLED, px: 22, pz: -16, gale: 0 }, 'out']],
  { lhz: (t) => shiver(t, 0.9, 5) * ramp(t, 0.6, 0.66) * (1 - ramp(t, 0.88, 0.92)), rhz: (t) => shiver(t, 0.9, 5) * ramp(t, 0.6, 0.66) * (1 - ramp(t, 0.88, 0.92)) }, {}, {
    back: (t) => t < 0.34,
    held: (t, fr) => {
      if (t < 0.34 || t >= HEAVE.gone - 1e-6) return null;
      const s = fr.s, [cf, , cu] = s.chest, m = lerp3(s.handL, s.handR, 0.5), k = sm((t - 0.34) / 0.28), b0 = at3(s.neck, cf, -26, cu, -5), d0 = norm(at3(mul(cu, -1), cf, -0.24)), d1 = norm([0.75 - 0.35 * sm((t - 0.86) / 0.1), 0, -0.8] as V3), t1 = at3(m, d1, -26, sq([0, 0, 1], d1), 19);
      // (it comes up over his shoulder, no way through his hat)
      const top = add(lerp3(b0, t1, k), [-14 * Math.sin(k * Math.PI), 0, 16 * Math.sin(k * Math.PI)] as V3);
      return { top, dn: norm(lerp3(d0, d1, k)) };
    },
  });

/** Without it on his back: he stands, he comes on with his trumpet for a maul, he rings it, and he takes it up again. */
const MAUL: Partial<Pose> = { gd: 0, lp: 0, ca: -165, ce: 34, gr: 24, gl: 7, tw: 1, lo: 0.8, lu: -0.2, lb: 0.2, ro: 0.8, ru: 0, rb: 0.3, rhx: 4, rhy: 0, rhz: 6 };
const bare: CfMove = make(2.0, 8, [[1.0, { ...MAUL, pz: -0.4, bend: -9, air: 0.4, fu: 16 }]], {}, { start: MAUL, end: MAUL }, { loop: true, back: no });
const stepOf = (u0: number, far: number, high: number): { x: number; z: number; p: number } => {
  const ST = 0.58, u = ((u0 % 1) + 1) % 1;
  if (u < ST) { const p = u > ST - 0.12 ? 24 * ((u - ST + 0.12) / 0.12) : 0; return { x: far * (0.5 - u / ST), z: p * 0.13, p }; }
  const k = (u - ST) / (1 - ST);
  return { x: far * mixn(-0.5, 0.5, sm(k)), z: high * Math.sin(sm(k) * Math.PI) + 3.1 * (1 - k), p: 24 * (1 - sm(k * 1.4)) };
};
/** A walk of `pace` tiles a second, a round in `round` seconds: long steps from the hip, and hardly anything else stirs. */
const goes = (pace: number, round: number, o: (a: number) => Partial<Pose>): ((t: number) => Pose) => (t) => {
  const u = t / round, a = u * TAU, far = (pace * TILE3 * round * 0.58) / BIG, A7 = stepOf(u, far, 11), B7 = stepOf(u + 0.5, far, 11);
  return { ...Rr, gd: 0, px: 1, py: -2.2 * Math.sin(a + 0.35), pz: -3 - 1.3 * Math.cos(a * 2), yaw: 4 + 4 * Math.cos(a), twist: -4 - 6 * Math.cos(a), roll: 2.2 * Math.sin(a + 0.35), pitch: 2, bend: -5, fu: 11, air: 0.3, rfx: A7.x, rfz: A7.z, rfp: A7.p, rft: -12, lfx: B7.x, lfz: B7.z, lfp: B7.p, lft: 10, lk: 14, rk: -14, ...o(a) };
};
export const PACES = { walk: [1.9, 1.0], stalk: [3.0, 0.9], stride: [5.0, 0.8] } as const;
const walk: CfMove = { long: 1.0, fps: 16, n: 16, loop: true, drift: (t) => t, layers: [0, 1, 2], back: yes, brass: yes, go: () => PACES.walk[0] * TILE3 / BIG, bell: (t) => [9 * Math.sin(t * TAU + 0.6), 4 * Math.sin(t * TAU + 2)], swing: (t) => 0.05 * Math.sin(t * TAU - 1.1),
  pose: goes(...PACES.walk, (a) => ({ ca: -52, ce: 72 + 2 * Math.cos(a), rhx: 22 - 2 * Math.cos(a), rhy: -16, rhz: -14, lhx: 8 + 9 * Math.cos(a), lhy: 7, lhz: -30, lo: 1, lu: -0.3, lb: 0.4, jaw: 0.9, burn: 0.35 })) };
const mixP = (a: Pose, b: Pose, k: number): Pose => Object.fromEntries(Object.keys(a).map((n) => [n, mixn((a as unknown as Record<string, number>)[n], (b as unknown as Record<string, number>)[n], k)])) as unknown as Pose;
const setOff: CfMove = again(CN_MOVES.setOff, { pose: (t) => { const k = clamp(t / SET_OFF), W = walk.pose(0), e = sm(k); return { ...mixP(Rr, W, e), gd: 0, lfx: Rr.lfx - PACES.walk[0] * TILE3 / BIG * t, rfz: 11 * Math.sin(k * Math.PI), rfp: 0, lfz: 0, lfp: 0 }; }, fps: 20, n: 6 });
const halt: CfMove = again(CN_MOVES.halt, { pose: (t) => { const k = clamp(t / HALT), W = walk.pose(0), e = sm(k); return { ...mixP(W, Rr, e), gd: 0, rfx: W.rfx - PACES.walk[0] * TILE3 / BIG * t, lfz: 11 * Math.sin(k * Math.PI), lfp: 0, rfp: 0, rfz: 0 }; }, fps: 20, n: 7 });
const stalk: CfMove = { long: 0.9, fps: 16, n: 14, loop: true, drift: (t) => t, layers: [0, 1, 2], back: no, brass: yes, go: () => PACES.stalk[0] * TILE3 / BIG, pose: goes(...PACES.stalk, (a) => ({ ...MAUL, rhz: 6 + Math.cos(a * 2), pitch: 9, bend: 4, fu: 2, air: 0.5, jaw: 1 })) };
/** The bell gone from his hands: he comes up out of the throw and takes the horn in both fists, for a maul. */
const grab = make(0.6, 20, [[0.16, { ...HURLED, px: 14, pz: -12, pitch: 18, bend: 18, gale: 0, ca: 10, ce: -18, gr: 9, tw: 0, lhx: 26, lhy: 4, lhz: -10 }], [0.38, { ...MAUL, ca: -60, ce: 62, px: 4, pz: -6, pitch: 6, bend: 4, gr: 24, gl: 7, tw: 1 }]], {}, { start: { ...HURLED, px: 22, pz: -16, gale: 0 }, end: MAUL }, { back: no });
export const RING_AT = 0.4;
const ringIt = make(1.0, 20, [[0.2, { ...MAUL, twist: -34, px: -5, pitch: -9, bend: -12, ce: 30, rhx: -2, rhz: 22, lfx: 20, lfz: 6, rfx: -14, rfp: 12, air: 0.9, jaw: 1, ft: 24 }], [0.32, { ...MAUL, twist: -38, px: -7, pitch: -10, bend: -13, rhx: -3, rhz: 23, lfx: 22, lfz: 8, rfx: -14, air: 1 }], [RING_AT, { ...MAUL, px: 17, pz: -14, twist: 30, pitch: 18, bend: 14, nx: 10, nz: 10, fu: 4, ca: 8, ce: -10, rhx: 30, rhy: 4, rhz: -4, lfx: 36, lfz: 0, rfx: -28, rfp: 28, rfz: 4, air: -0.5, jaw: 1, burn: 0.8, gale: 0.5 }, 'lin'],
  [0.5, { ...MAUL, px: 13, pz: -10, twist: 18, pitch: 10, bend: 8, ca: -14, ce: 8, rhx: 27, rhy: -2, rhz: -2, lfx: 32, rfx: -24, rfp: 20, rfz: 2.6, air: -0.3, gale: 0 }, 'out'], [0.75, { ...MAUL, px: 10, pz: -9, pitch: 12, bend: 10, ca: -40, ce: 40, rhx: 20, rhy: -8, rhz: -4, lfx: 26, rfx: -16, rfp: 6, rfz: 0.8 }]], {}, { start: MAUL, end: MAUL }, { back: no });
/** (from 1.1 on it hangs on him: he shrugs it to rights) */
export const TAKE = 1.78;
const LOW: Partial<Pose> = { px: 14, pz: -26, pitch: 32, bend: 30, nx: 11, nz: 8, fu: -14, lhx: 30, lhy: 14, lhz: -20, rhx: 30, rhy: -14, rhz: -20, lo: 1, lu: 0.1, lb: 0, ro: 1, ru: 0.1, rb: 0, lfx: 22, lfy: 7, rfx: -14, rfy: -7, lk: 34, rk: -36, gd: 0, air: 0.2, red: 0.3, ca: -112, ce: 24, gr: 9 };
const take = make(TAKE, 20, [[0.24, LOW], [0.34, LOW], [0.62, { ...ALOFT, px: 0, bend: -6, pitch: -2 }], [0.84, { ...REACH_BACK, pz: -16 }], [0.98, { ...REACH_BACK, pz: -8, bend: 8, pitch: 6, lhx: 10, lhy: 8, lhz: -4, rhx: 14, rhy: -20, rhz: -10, ca: -80, ce: 58, gr: 26 }], [1.2, { px: 2, pz: -9, pitch: 9, bend: 8, twist: 6, shrug: 0.9, rhx: 20, rhy: -16, rhz: -14, ca: -56, ce: 68, gr: 40, lhx: 12, lhy: 14, lhz: -26, air: 0.3 }], [1.34, { px: 0, pz: 0, pitch: -6, bend: -8, twist: -6, shrug: 0, air: 0.6 }], [1.46, { pz: -4, pitch: 0, bend: -2, air: 0.1 }]], {}, { start: { ...MAUL }, end: { gd: 0 } }, {
  swing: (t) => 0.16 * Math.sin((t - 0.84) * 13) * ramp(t, 0.84, 0.9) * Math.exp(-(t - 0.84) * 3), back: (t) => t >= 0.84 - 1e-6,
  held: (t, fr) => {
    if (t < 0.24 - 1e-6 || t >= 0.84 - 1e-6) return null;
    const s = fr.s, [cf, , cu] = s.chest, m = lerp3(s.handL, s.handR, 0.5), up: V3 = [0, 0, -1], k = sm((t - 0.34) / 0.28), q = sm((t - 0.62) / 0.22), lo = at3([m[0] + 4, 0, m[2]], [0, 0, 1], 34) as V3, d1 = norm([0.4, 0, -0.9] as V3), hi = at3(m, d1, -26, sq([0, 0, 1], d1), 19), b0 = at3(s.neck, cf, -26, cu, -5), d0 = norm(at3(mul(cu, -1), cf, -0.24));
    const a = lerp3([lo[0], 0, GREAT.high] as V3, hi, k);
    return { top: add(lerp3(a, b0, q), [-12 * Math.sin(q * Math.PI), 0, 14 * Math.sin(q * Math.PI)] as V3), dn: norm(lerp3(lerp3(up, d1, k), d0, q)) };
  },
});

/** THE CARPET: he kicks the roll (`KICK_AT`); strides along it, chin up; it is gone from under him; he lies on his own bell; he gets up. */
export const KICK_AT = 0.5;
const kick = make(0.95, 20, [[0.3, { px: -7, pz: 1, pitch: -8, bend: -4, twist: -14, fu: 18, gd: 0, ca: 170, ce: 42, gr: 26, rhx: 6, rhy: -20, rhz: 24, lhx: 16, lhy: 18, lhz: -10, rfx: -30, rfz: 12, rfp: 50, lfx: 2, air: 0.6, jaw: 1 }], [0.42, { px: -7, rfx: -34, rfz: 15, rfp: 56 }], [KICK_AT, { px: -8, pitch: -20, bend: -10, twist: 12, fu: 20, rhz: 27, lhx: 22, lhy: 22, lhz: -4, rfx: 56, rfz: 38, rfp: -30, lfx: -3, lfp: 8, air: 0.2, gale: 0.4 }, 'lin'], [0.62, { px: -6, rfx: 52, rfz: 30, gale: 0 }, 'out'], [0.8, { px: 2, pitch: 2, bend: -4, rfx: 14, rfz: 0, rfp: 0, lfp: 0, rhx: 14, rhz: 6 }]]);
const stride: CfMove = { long: 0.8, fps: 18, n: 14, loop: true, drift: (t) => t, layers: [0, 1, 2], back: yes, brass: yes, go: () => PACES.stride[0] * TILE3 / BIG, swing: (t) => 0.06 * Math.sin((t / 0.8) * TAU - 1),
  pose: goes(...PACES.stride, (a) => ({ pitch: -10, bend: -15, fu: 32, ca: 6, ce: 62, gr: 30, rhx: 33, rhy: -8, rhz: 14 + 2 * Math.cos(a * 2), lhx: -14 + 6 * Math.cos(a), lhy: 14, lhz: -20, air: 0.9, jaw: 1, lift: 0.2 })) };
const slip = make(0.5, 20, [[0.14, { ca: -30, ce: 96, gr: 32, px: 0, pz: 0, pitch: -20, bend: -16, fu: 30, lfx: 44, lfz: 22, lfp: -26, rfx: 30, rfz: 8, lhx: 18, lhy: 22, lhz: 18, rhx: 20, rhy: -22, rhz: 20, gd: 0, air: -0.1, jaw: 1, lift: 0.6 }, 'out'], [0.34, { px: -8, pz: 6, pitch: -46, bend: -12, fu: 22, nx: 3, nz: 14, lfx: 44, lfz: 36, lfp: -30, rfx: 34, rfy: -5, rfz: 24, rfp: -20, lift: 1 }], [0.5, { px: -10, pz: -4, pitch: -52, lfz: 40, rfz: 30 }, 'in']], {}, { start: { gd: 0, pitch: -10, bend: -15, fu: 32 }, end: { gd: 0, px: -10, pz: -4, pitch: -52, bend: -12, fu: 22, lfx: 44, lfz: 40, lfp: -30, rfx: 34, rfz: 30, rfp: -20, lhx: 18, lhy: 22, lhz: 18, rhx: 20, rhy: -22, rhz: 20, lift: 1, jaw: 1, ca: -40, ce: 74, gr: 34 } });
const LAID = (a: number): Partial<Pose> => ({ px: 0, pz: 2, pitch: -26, bend: -16 + 5 * Math.sin(a), fu: 30, nx: 5, nz: 14, lhx: 34 + 5 * Math.sin(a), lhy: 16, lhz: 10 + 8 * Math.cos(a), rhx: 22, rhy: -28, rhz: 22 + 7 * Math.sin(a + 1), lfx: 34 + 6 * Math.cos(a), lfy: 8, lfz: 26 + 7 * Math.sin(a), lfp: -40, rfx: 40 - 6 * Math.cos(a), rfy: -10, rfz: 12 + 7 * Math.cos(a), rfp: -30, gd: 0, air: 0.2 + 0.3 * Math.sin(a * 2), jaw: 1, red: 0.6, lift: 1, smoke: 0.2, twist: 8 * Math.sin(a), ca: -40 + 14 * Math.sin(a), ce: 74 + 16 * Math.cos(a), gr: 34, burn: 0.2 });
const onback: CfMove = { long: 1.2, fps: 15, n: 18, loop: true, drift: (t) => t, layers: [0, 1, 2], back: yes, brass: yes, tilt: (t) => -46 + 9 * Math.sin((t / 1.2) * TAU + 0.6), pose: (t) => ({ ...Rr, ...LAID((t / 1.2) * TAU) }) };
const getup = make(0.9, 20, [[0.25, { ...LAID(0), pitch: -10, bend: 20, lfx: 30, lfz: 8, lfp: 0, rfx: 30, rfz: 4, rfp: 0 }], [0.5, { ...SQUAT, lp: 0, rhx: 26, rhy: -14, rhz: -4, ca: -30, ce: 80, gr: 44 }], [0.68, { px: 8, pz: -14, pitch: 18, bend: 18, fu: -8, nx: 9, nz: 11, rhx: 27, rhy: -14, rhz: 0, ca: -40, ce: 82, gr: 54, lhx: 14, lhy: 10, lhz: -30, lift: 0, twist: 0 }]], {}, { start: { ...LAID(0) }, end: { gd: 0 } }, { tilt: (t) => -46 * (1 - ramp(t, 0.02, 0.42)) });

/** HIS END: the Hush pours out of him, his hands at his throat; the yoke breaks at its left end, the great bell tips off that side and stands askew (`END.bell`: from then on a thing of its own, `p.tip`);
 * he slides off it to the other side, on his knees; his hat rolls away over the stones, turns once more and falls over (`END.hat`); he hears his own voice (`END.voice`); he lies down beside the bell, one
 * sleeve in the mouth of his trumpet. */
export const END = { trumpet: 0.45, breaks: 1.05, bell: 1.55, hat: 1.7, rolls: 1.7, voice: 3.0, down: 3.9, long: 5.0 } as const;
const KNEEL: Partial<Pose> = { px: -2, py: -9, pz: -27.5, pitch: 0, bend: -4, lfx: -30, lfz: 1.5, lfp: 74, rfx: -30, rfz: 1.5, rfp: 74, gd: 0, roll: 0 };
const LIES: Partial<Pose> = { px: -6, pz: -39.5, py: -20, yaw: -24, pitch: 82, roll: 0, twist: 0, bend: 6, side: 0, shrug: 0, nx: 8, ny: 0, nz: 8, ft: 62, fu: 6, fr: 0, lhx: 12, lhy: 17, lhz: -9, lo: 1, lu: 0.5, lb: 0.2, rhx: 36, rhy: -8, rhz: -8, ro: 1, ru: 0.5, rb: 0.2, lfx: -62, lfy: 4, lfz: 1.5, lfp: 78, rfx: -60, rfy: -5, rfz: 1.5, rfp: 78, lft: 8, rft: -8, lk: 4, rk: -4, air: -0.7, jaw: 0.35, burn: 0, smoke: 0, gd: 0 };
const VOICE: Partial<Pose> = { ...KNEEL, pitch: -6, bend: -10, fu: 22, nx: 3, nz: 15, lhx: 17, lhy: -9, lhz: 0, rhx: 14, rhy: -6, rhz: -30, lo: 1, lu: -0.3, lb: 0, ro: 1, ru: 0, rb: 0.2, air: 0.15, jaw: 0.6, smoke: 0, burn: 0 };
const die = make(END.long, 12, [
  [0.12, { px: -9, pz: 2, pitch: -15, bend: -14, twist: 10, fu: 34, fr: -8, nx: 2, lhx: 22, lhy: 6, lhz: 4, air: 0.3, jaw: 1, burn: 1.2, lift: 0.9, gd: 0, ca: -80, ce: 66, smoke: 0.3 }, 'lin'],
  [0.45, { px: -7, pz: 3, pitch: -12, bend: -22, twist: 0, fu: 60, fr: 0, nx: 1, nz: 14, lhx: 17, lhy: 3, lhz: 7, air: 0.95, lift: 0.5, rhx: 18, rhy: -5, rhz: 2, burn: 0.8 }, 'out'],
  [1.0, { px: -5, pz: -3, bend: -18, fu: 56, air: 0.2, burn: 0, lhx: 16, lhy: 2, lhz: 5, rhx: 17, rhy: -5, rhz: 0 }], [END.breaks + 0.1, { px: -5, py: 5, pz: -8, pitch: -4, bend: -10, side: 9, roll: 9, fu: 44 }, 'in'],
  [1.3, { px: -4, py: 3, pz: -24, pitch: 2, bend: -4, side: 8, roll: 8, rfx: -30, rfp: 74, rfz: 1.5, fu: 40, air: 0 }, 'in'], [END.bell, { ...KNEEL, py: -4, side: -4, roll: -5, fu: 30, air: -0.35, lhx: 14, lhy: 9, lhz: -12 }, 'in'],
  [1.85, { ...KNEEL, pitch: 10, bend: 16, side: -6, roll: -3, fu: -10, nx: 9, nz: 11, air: -0.75, lhx: 12, lhy: 5, lhz: -28, rhx: 14, rhy: -10, rhz: -30, smoke: 0 }],
  [2.6, { ...KNEEL, pitch: 8, bend: 12, side: 0, fu: -4, nx: 8, nz: 12, air: -0.4 }], [END.voice, VOICE], [3.35, { ...VOICE, jaw: 0.95, air: 0.3, fu: 28 }], [3.7, { ...VOICE, jaw: 0.4, air: -0.1, fu: 18 }], [END.down, { ...VOICE, jaw: 0.3, fu: 6, bend: 4 }],
  [4.5, { ...LIES, pz: -36 }, 'in'], [4.62, { ...LIES, pz: -37.6 }, 'out'], [4.75, LIES, 'in'],
], {}, { end: LIES }, {
  layers: [0, 1, 2], brass: (t) => t < END.trumpet, back: (t) => t < END.bell, breaks: (t) => sm((t - END.breaks) / 0.3),
  say: (t, g) => {
    const o: Partial<Extra> = { hot: clamp(1 - (t - 0.5) / 0.9) };
    if (t >= END.hat - 1e-6) {
      // (off his head to the stones; on its brim away from him and round in a bow; it leans, turns once more on the spot and falls over)
      const u = g.head.r, c0 = add(g.head.c, mul(u[2], 6)), k = clamp((t - END.hat) / 0.32), R = 13, w = clamp((t - END.hat - 0.32) / 1.25), e = 1 - (1 - w) ** 1.7, a = -1.15 + 2.5 * e, on: V3 = [50 + 32 * Math.sin(a), -16 + 32 * Math.cos(a), R], from: V3 = [50 + 32 * Math.sin(-1.15), -16 + 32 * Math.cos(-1.15), R];
      const go: V3 = norm([Math.cos(a), -Math.sin(a), 0]), side: V3 = [go[1], -go[0], 0], spin = -(e * 75) / R, f = clamp((t - END.hat - 1.57) / 0.62), lean = 0.12 * Math.sin(w * 9) + 1.42 * f ** 2.2, tw = f * 5.2;
      const ax: V3 = norm([side[0] * Math.cos(tw) - side[1] * Math.sin(tw), side[0] * Math.sin(tw) + side[1] * Math.cos(tw), 0]), up: V3 = norm(add(mul(ax, Math.cos(lean)), [0, 0, Math.sin(lean)])), e1 = sq([0, 0, 1], up), e2 = cross(up, e1);
      const fwd = add(mul(e1, Math.cos(spin)), mul(e2, Math.sin(spin)));
      if (k < 1) o.hat = { c: [mixn(c0[0], from[0], k), mixn(c0[1], from[1], k), mixn(c0[2], from[2], k * k) + 8 * Math.sin(k * Math.PI)], up: norm(lerp3(u[2], up, k)), fwd: norm(lerp3([1, 0.2, 0], fwd, k)) };
      else o.hat = { c: [on[0], on[1], mixn(R, 3, clamp(lean / 1.42) ** 2)], up, fwd };
    }
    return o;
  },
});
const reel = again(CN_MOVES.reel, { fps: 20, n: 7, swing: (t) => 0.1 * Math.sin(t * 20) });
const idle: CfMove = again(CN_MOVES.idle, { fps: 6, n: 18 });

export const CF_MOVES: Readonly<Record<string, CfMove>> = { idle, walk, reel, setOff, halt, die, toll, tossed, shout, pour, beat, heave, grab, bare, stalk, ring: ringIt, take, kick, stride, slip, onback, getup };
export const CF_LISTS = Object.keys(CF_MOVES);
void hash; void cross; void sub;
