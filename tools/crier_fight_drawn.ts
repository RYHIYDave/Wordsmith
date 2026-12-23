// THE CRIER'S NEW FIGHT, DRAWN: the figures in it (tools/crier_fight_drawn.py lays them out over his square). Nothing of this is in the game.
//   node --import tsx tools/crier_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: its floor point in it, and where his things are
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BRASS, TRUMPET, clamp, rimOf, solidOf, sm, sq, turn } from '../src/art/crier_anew';
import type { CnFrame, Extra } from '../src/art/crier_anew';
import { CN_MOVES, REST, f, frameOf } from '../src/art/crier_anew_moves';
import type { CnMove, Pose } from '../src/art/crier_anew_moves';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, cross, heading, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2, D = Math.PI / 180;
const at3 = (c: V3, ...q: (V3 | number)[]): V3 => { let p = c; for (let i = 0; i < q.length; i += 2) p = add(p, mul(q[i] as V3, q[i + 1] as number)); return p; };

// --- THE TOWN'S GREAT BELL: old bronze, gone green, its lip worn bright. ONE size, on his back, in his hands and on the stones --------------------
const BRONZE = ramp7('#0e1428', '#1a2a3c', '#2a4650', '#4a6a5e', '#80906a', '#c4b678', '#f6ecb4');
const LIP = ramp7('#2c1a2e', '#5a3830', '#90602e', '#c89038', '#f0c454', '#ffe89a', '#fffbe0');
export const GREAT = { high: 56, r: 27 } as const;
const PROFILE: readonly (readonly [number, number])[] = [[0, 0.1], [0.012, 0.3], [0.045, 0.47], [0.11, 0.545], [0.22, 0.575], [0.4, 0.61], [0.58, 0.67], [0.74, 0.76], [0.87, 0.88], [0.96, 0.985], [1, 1]];
interface Tell { hole?: number; cut?: boolean; k?: number }
/** `top`: the middle of its crown; `dn`: the way from there to its mouth; `fw`: the side its hole is on. */
function great(b: Solid7, top: V3, dn: V3, fw: V3, o: Tell = {}): { mouth: V3; hole: V3; mid: V3 } {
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
function slung(b: Solid7, fr: CnFrame, o: Tell & { swing?: number } = {}): Record<string, V3> {
  const s = fr.s, [cf, cl, cu] = s.chest, wood = b.stuff({ ramp: ramp7('#180c1e', '#2e1826', '#4c2a30', '#70443c', '#986850', '#c89a74', '#f2d8ac'), gain: 1.5, lift: 0.04 }), hide = b.stuff({ ramp: ramp7('#120a1c', '#24142a', '#3c2230', '#5a3638', '#7e5044', '#a87258', '#d8a884'), gain: 1.4, lift: 0.05, bold: 1.4 });
  const back = -1, yk = at3(s.neck, cf, back * 21, cu, -1), dn = norm(at3(mul(cu, -1), cf, -0.24 + (o.swing ?? 0))), top = at3(yk, dn, 5, cf, -3);
  b.loft('yoke', wood, along([{ p: at3(yk, cl, -25), x: 3.0, y: 2.8 }, { p: at3(yk, cl, -20), x: 3.8, y: 3.4 }, { p: yk, x: 4.4, y: 4.0 }, { p: at3(yk, cl, 20), x: 3.8, y: 3.4 }, { p: at3(yk, cl, 25), x: 3.0, y: 2.8 }], cu, 8), { cap: [true, true] });
  for (const q of [1, -1]) { const sh = at3(s.neck, cl, q * 13.5, cu, 0.5), fr0 = at3(s.ribs, cf, 25, cl, q * 13, cu, 5); b.loft(`strap${q}`, hide, along([{ p: at3(yk, cl, q * 14, cu, 2.5), x: 1.4, y: 3.2 }, { p: at3(sh, cf, -7, cu, 5.5), x: 1.4, y: 3.2 }, { p: at3(sh, cf, 7, cu, 3), x: 1.4, y: 3.2 }, { p: at3(sh, cf, 19, cu, -7), x: 1.4, y: 3.0 }, { p: fr0, x: 1.3, y: 2.8 }], cl, 6), { cap: [true, true] }); }
  const g = great(b, top, dn, mul(cf, -1), o);
  return { gbell: g.mid, ghole: g.hole, gmouth: g.mouth };
}

// --- WHAT IS DONE TO HIM AS A SOLID -----------------------------------------------------------------------------------------------------------------
const names = (b: Solid7): readonly string[] => b.partNames();
type T7 = { p: V3[]; g: number };
/** THE DENT: his trumpet bent from `k` of its way on, toward `to`, by `deg` in all. */
function bend(b: Solid7, x: Extra, k: number, to: V3, deg: number): void {
  const nm = names(b), w = x.way, o = sq(to, w), ax = cross(w, o), L = TRUMPET.long, span = 0.3 * L, a = deg * D;
  const go = (p: V3): V3 => { const q = sub(p, x.mp), u = q[0] * w[0] + q[1] * w[1] + q[2] * w[2], c = sub(q, mul(w, u)), d = u - k * L; if (d <= 0) return p; const t = Math.min(d, span), an = (t / span) * a, R = span / a; let m = at3(x.mp, w, k * L, w, R * Math.sin(an), o, R * (1 - Math.cos(an))); const w2 = turn(w, ax, an / D); m = add(m, mul(w2, d - t)); return add(m, turn(c, ax, an / D)); };
  for (const q of b.tris as unknown as T7[]) if (/^(tube|flare|rim|hoop|cup|well|wellend)/.test(nm[q.g])) q.p = q.p.map(go);
  for (const g of b.glows as { a: V3; b: V3 }[]) { g.a = go(g.a); g.b = go(g.b); }
}
/** Some parts made larger about a point; or left out. */
function parts(b: Solid7, re: RegExp, k: number, c: V3): void { const nm = names(b); for (const q of b.tris as unknown as T7[]) if (re.test(nm[q.g])) q.p = q.p.map((p) => (k ? add(c, mul(sub(p, c), k)) : ([0, 0, 30] as V3))); }

const still = (p: Partial<Pose>, say?: CnMove['say'], bell: readonly [number, number] = [8, 4]): CnFrame => frameOf({ long: 0.4, fps: 30, n: 1, pose: () => ({ ...REST, ...p }), say, bell: () => bell, drift: () => 0.3 }, 0);
const mv = (m: string, i: number, over: Partial<Pose> = {}, say?: CnMove['say']): CnFrame => { const M = CN_MOVES[m]; return Object.keys(over).length || say ? frameOf({ ...M, pose: (t) => ({ ...M.pose(t), ...over }), say: say ?? M.say }, i) : frameOf(M, i); };
/** The handbell in his left fist. */
const inHand = (az: number, el: number, clap = 0.8): CnMove['say'] => (_t, g) => { const w = heading(az, el); return { bell: { top: add(g.s.handL, mul(w, -4)), way: w, clap } }; };
const lain = (mp: V3, az: number, el = 9): CnMove['say'] => () => ({ mp, way: heading(az, el), onR: false, onL: false, burn: 0.1 });

/** (what the hero has done to him stays: his trumpet bent, his bell broken open) */
const BENT = (b: Solid7, fr: CnFrame): void => bend(b, fr.x, 0.42, [0, 1, 0.05], 44);
interface Actor { fr: () => CnFrame; view: keyof typeof EIGHT_VIEW; back?: Tell & { swing?: number } | null; more?: (b: Solid7, fr: CnFrame, k: Record<string, V3>) => void; only?: boolean; k?: number; bell?: number; hide?: RegExp; tilt?: number }
const HB = 1.6;
const TO: V3 = [0, 0, 1];
const breathe: Partial<Pose> = { px: -15, bend: -22, pitch: -15 };
const carry: Partial<Pose> = { gd: 0, ca: -50, ce: 74, rhx: 22, rhy: -15, rhz: -12 };
/** The trumpet held like a two-handed maul: by its narrow end. */
const club = (ca: number, ce: number): Partial<Pose> => ({ gd: 0, lp: 0, ca, ce, gr: 24, gl: 7, tw: 1, lo: 0.8, lu: -0.2, lb: 0.2, ro: 0.8, ru: 0, rb: 0.3 });
const HEAVE: Partial<Pose> = { px: 6, pz: 4, pitch: -8, bend: -14, nx: 5, nz: 13, fu: 30, lhx: 12, lhy: 4, lhz: 42, rhx: 12, rhy: -4, rhz: 42, lo: 1, lu: 0.1, lb: 0.3, ro: 1, ru: 0.1, rb: 0.3, lfx: 22, lfy: 4, rfx: -20, rfy: -4, rfp: 26, rfz: 3, air: 0.8, jaw: 1, red: 0.6, burn: 0.3, gd: 0, smoke: 0 };
const LAY: V3 = [2, -40, 3.4];
const A: Record<string, Actor> = {
  // WHO HE IS NOW
  look: { fr: () => mv('idle', 0), view: 'frontL' }, lookR: { fr: () => mv('idle', 0), view: 'side' }, lookback: { fr: () => mv('idle', 0), view: 'back' }, plain: { fr: () => mv('idle', 0), view: 'frontL', back: null }, walk: { fr: () => mv('walk', 4), view: 'side' },
  // 1 THE HANDBELL
  toll1: { fr: () => mv('attack', 26, { px: -12, bend: -22, pitch: -14 }, inHand(4, 118)), view: 'sideL' }, toll2: { fr: () => mv('attack', 29), view: 'sideL', back: { swing: 0.1 } }, toll3: { fr: () => mv('attack', 44, {}), view: 'side' },
  toll4: { fr: () => still({ px: 6, pz: 10, pitch: -20, bend: -16, twist: 12, fu: 34, lhx: 14, lhy: 26, lhz: 22, rhx: 18, rhy: -26, rhz: 10, ...{ gd: 0, ca: -70, ce: 40 }, lfx: 16, lfz: 16, lfp: -20, rfx: -12, rfz: 11, rfp: 30, air: -0.4, jaw: 1, smoke: 0.2, lift: 0.9 }, inHand(60, 30)), view: 'side' },
  // 2 SILENCE
  breath: { fr: () => mv('shout', 44, breathe), view: 'side', back: { swing: 0.12 } }, shout: { fr: () => mv('shout', 56, { ce: 4 }), view: 'side', back: { swing: 0.05 } },
  ears: { fr: () => still({ px: 5, pz: -10, pitch: 24, bend: 26, twist: 0, nx: 10, nz: 9, fu: -16, lhx: 15, lhy: -10, lhz: 14, rhx: 15, rhy: 10, rhz: 14, lo: 1, lu: 0.3, lb: 0, ro: 1, ru: 0.3, rb: 0, lfx: 15, lfy: 5, rfx: -14, rfy: -5, lft: 24, rft: -28, jaw: 1, air: -0.5, red: 0.7, smoke: 0.2, gd: 0 }, lain([-6, -46, 3.4], -6)), view: 'side', back: { swing: -0.1 } },
  // THE DENT
  dent1: { fr: () => mv('shout', 34, { ...breathe, ce: 2, px: -4, bend: -8, pitch: -6 }), view: 'side', more: (b, fr) => bend(b, fr.x, 0.42, [0, 0, 1], 20) },
  dent2: { fr: () => mv('shout', 56, { ce: 4 }), view: 'side', more: (b, fr) => bend(b, fr.x, 0.42, [0, 1, 0.1], 48) },
  dent3: { fr: () => mv('shout', 56, { ce: 8, px: 4, pz: -8, pitch: 6, bend: -2, lfx: 24, rfx: -20 }), view: 'side', more: (b, fr) => bend(b, fr.x, 0.36, [-0.1, 0.3, 1], 172) },
  // 3 THE GREAT BELL
  heave: { fr: () => still(HEAVE, lain(LAY, -8)), view: 'side', back: null, more: (b, fr, k) => { const m = lerp3(fr.s.handL, fr.s.handR, 0.5), dn = norm([0.75, 0, -0.8] as V3), top = at3(m, dn, -26, sq([0, 0, 1], dn), 19); const g = great(b, top, dn, [0, -1, 0]); k.gbell = g.mid; k.gmouth = g.mouth; } },
  ring1: { fr: () => still({ px: 3, pz: 2, yaw: 0, twist: -34, pitch: -8, bend: -10, fu: 6, ft: 30, ...club(-165, 30), rhx: -2, rhy: 2, rhz: 24, lhx: 6, lhy: -12, lhz: 24, lfx: 20, lfz: 6, rfx: -14, rfp: 12, air: 0.8, jaw: 1, smoke: 0.2 }), view: 'side', back: null },
  ring2: { fr: () => still({ px: 15, pz: -13, yaw: 0, twist: 30, pitch: 18, bend: 14, nx: 10, nz: 10, fu: 4, ...club(8, -12), rhx: 30, rhy: 4, rhz: -4, lhx: 30, lhy: -8, lhz: -4, lfx: 34, rfx: -26, rfp: 28, rfz: 4, air: -0.5, jaw: 1, smoke: 0, burn: 0.8, gale: 0.4 }), view: 'side', back: null },
  bell: { fr: () => still({}), view: 'side', only: true, more: (b) => { great(b, [0, 0, GREAT.high], [0, 0, -1], [0.7, -0.75, 0]); } },
  bellhole: { fr: () => still({}), view: 'side', only: true, more: (b) => { great(b, [0, 0, GREAT.high], [0, 0, -1], [0.75, -0.66, 0], { hole: 1.25 }); } },
  bellcut: { fr: () => still({}), view: 'side', only: true, more: (b) => { great(b, [0, 0, GREAT.high], [0, 0, -1], [0.0, -1, 0], { cut: true }); } },
  bellfall: { fr: () => still({}), view: 'side', only: true, more: (b) => { great(b, [0, 0, GREAT.high], norm([0.18, 0, -1]), [0.7, -0.75, 0]); } },
  backhole: { fr: () => mv('walk', 4), view: 'side', back: { hole: 1.3 } }, backhole2: { fr: () => mv('walk', 4), view: 'back', back: { hole: 1.3 } },
  // 4 THE CARPET
  kick: { fr: () => still({ px: -8, pz: 1, pitch: -20, bend: -10, twist: 10, fu: 20, gd: 0, ca: 170, ce: 38, gr: 26, rhx: 6, rhy: -20, rhz: 26, lhx: 22, lhy: 22, lhz: -4, lo: 1, lu: 0, lb: 0.4, rfx: 56, rfy: -3, rfz: 40, rfp: -30, lfx: -4, lfp: 8, air: 0.5, jaw: 1, gale: 0.2 }), view: 'side', back: { hole: 1.3, swing: 0.1 }, more: BENT },
  stride: { fr: () => still({ px: 2, pz: 1, pitch: -12, bend: -16, twist: -10, fu: 34, gd: 0, ca: 6, ce: 62, gr: 30, rhx: 33, rhy: -8, rhz: 14, lhx: -16, lhy: 14, lhz: -20, lfx: 40, lfy: 3, lfz: 20, lfp: -22, rfx: -14, rfp: 18, rfz: 2, air: 0.9, jaw: 1, lift: 0.2 }), view: 'side', back: { hole: 1.3, swing: 0.08 }, more: BENT },
  slip: { fr: () => still({ px: -8, pz: 6, pitch: -48, bend: -12, fu: 22, nx: 3, nz: 14, lhx: 18, lhy: 20, lhz: 20, rhx: 20, rhy: -18, rhz: 18, lfx: 44, lfy: 4, lfz: 34, lfp: -30, rfx: 32, rfy: -5, rfz: 20, rfp: -20, gd: 0, ca: 40, ce: 60, air: -0.2, jaw: 1, lift: 1, smoke: 0.2 }, () => ({ mp: [44, -26, 74], way: heading(24, 52), onR: false, onL: false })), view: 'side', back: { hole: 1.3, swing: 0.1 } , more: BENT },
  onback: { fr: () => still({ px: 0, pz: 2, pitch: -26, bend: -16, fu: 30, nx: 5, nz: 14, lhx: 34, lhy: 16, lhz: 10, rhx: 22, rhy: -28, rhz: 22, lfx: 34, lfy: 8, lfz: 26, lfp: -40, rfx: 40, rfy: -10, rfz: 8, rfp: -30, gd: 0, air: 0.2, jaw: 1, red: 0.6, lift: 1, smoke: 0.2 }, lain([-70, -30, 3.4], 176)), view: 'side', tilt: -46, back: { hole: 1.3 }, more: BENT },
  // 5 HIS END
  pour: { fr: () => mv('die', 18), view: 'side', back: { hole: 1.3 }, more: BENT }, knees: { fr: () => mv('die', 27), view: 'side', back: null, more: BENT }, prone: { fr: () => mv('die', 56), view: 'side', back: null },
  voice: { fr: () => still({ px: -4, pz: -27.5, pitch: -8, bend: -14, lfx: -30, lfz: 1.5, lfp: 74, rfx: -30, rfz: 1.5, rfp: 74, fu: 26, nx: 3, nz: 15, lhx: 17, lhy: -15, lhz: -3, rhx: 12, rhy: -4, rhz: -33, lo: 1, lu: -0.3, lb: 0, ro: 1, ru: 0, rb: 0.2, air: 0.1, jaw: 0.6, smoke: 0, burn: 0, red: 0, gd: 0 }, (_t, g) => ({ mp: [16, -40, 3.4], way: heading(-20, 9), onR: false, hot: 0, hat: { c: [36, -16, 3], up: norm([0.1, 0.1, 1]), fwd: [1, 0.4, 0] }, bell: { top: [0, 0, -400], way: [0, 0, -1], clap: 0 } })), view: 'frontL', back: null, more: BENT },
};
void clamp; void sm; void f; void TO; void BRASS; void ring;
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
// (each at both nearnesses of the panels: `name` for one and a half, `name@1` for once)
for (const [name0, a] of Object.entries(A)) for (const near of [1.5, 1]) {
  const name = near === 1 ? `${name0}@1` : name0;
  if (only && !only.includes(name0)) continue;
  const fr = a.fr(), keys: Record<string, V3> = {}, view = EIGHT_VIEW[a.view];
  // (a quarter larger than he stands today)
  const K = 1.25 * near * (a.k ?? 1);
  let b: Solid7;
  if (a.only) { b = new Solid7(); a.more?.(b, fr, keys); }
  else {
    b = solidOf(fr).b;
    if (fr.x.bell) { const hung = Math.hypot(...sub(fr.x.bell.top, fr.s.handL)) > 9, t = fr.x.bell.top; parts(b, /^(bell|clapper)/, HB, hung ? [t[0], t[1], t[2] - 14] : t); }
    if (a.back !== null) Object.assign(keys, slung(b, fr, a.back ?? {}));
    a.more?.(b, fr, keys);
    const s = fr.s; Object.assign(keys, { handR: s.handR, handL: s.handL, head: fr.head.c, chest: lerp3(s.ribs, s.neck, 0.4), rim: rimOf(fr.x), hbell: fr.x.bell ? at3(fr.x.bell.top, fr.x.bell.way, 24 * HB) : s.handL });
  }
  if (a.hide) parts(b, a.hide, 0, [0, 0, 0]);
  // (thrown over on his back: all of him turned about the line across him, and set down on the stones)
  if (a.tilt) { const c = Math.cos(a.tilt * D), q0 = Math.sin(a.tilt * D), go = (p: V3): V3 => [p[0] * c + p[2] * q0, p[1], -p[0] * q0 + p[2] * c]; let lo = 999; const lies = (n: string): boolean => /^(tube|flare|rim|hoop|cup|well)/.test(n), nm = names(b); for (const q of b.tris as unknown as T7[]) if (!lies(nm[q.g])) { q.p = q.p.map(go); for (const p of q.p) lo = Math.min(lo, p[2]); } for (const q of b.tris as unknown as T7[]) if (!lies(nm[q.g])) q.p = q.p.map((p) => [p[0], p[1], p[2] - lo] as V3); for (const k of Object.keys(keys)) { const p = go(keys[k]); keys[k] = [p[0], p[1], p[2] - lo]; } }
  for (const q of b.tris as unknown as T7[]) q.p = q.p.map((p) => mul(p, K));
  for (const s of b.stuffs) if (s.whole) s.whole *= K;
  for (const g of b.glows as { a: V3; b: V3; r: number }[]) { g.a = mul(g.a, K); g.b = mul(g.b, K); g.r *= K; }
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of (q as unknown as T7).p) { if (p[2] < -200) continue; const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const ax = Math.ceil(-x0) + 6, ay = Math.ceil(-y0) + 6, W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, st = stage(view, ax, ay, { w: W, h: H });
  const px = paint7(b, st, [], W, H, null).px;
  edge(px, ENEMY_RIM);
  writeFileSync(`${out}/${name}.png`, encodePng(W, H, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length)));
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([k, p]) => [k, st.at(mul(p, K)).slice(0, 2).map((v, i) => Math.round(v - (i ? ay : ax)))])) };
}
writeFileSync(J, JSON.stringify(all));
