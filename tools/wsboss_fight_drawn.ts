// THE WARPED WORDSMITH'S NEW FIGHT, DRAWN: the figures in it (tools/wsboss_fight_drawn.py lays them out over his hall). Nothing of this is in the game.
//   npx tsx tools/wsboss_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, and where his things are
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { FIRE1, HOT7, IRON7, LAMP5, SHADE7, WORD7, at3, build, sq } from '../src/art/wsboss_anew';
import type { Told } from '../src/art/wsboss_anew';
import { COCKED, STRUCK, TALL, WN_MOVES, boarPt, boarDir, boarOf, boned, frameOf, hungOf, rider } from '../src/art/wsboss_anew_moves';
import type { BoarN, Moment7, Pose, WnFrame, WnMove, Word } from '../src/art/wsboss_anew_moves';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { BOAR_STAND } from '../src/art/endless_boss';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2, HEAT7 = ramp7('#0c0610', '#2c0a14', '#6c1414', '#c43410', '#ff7a1c', '#ffc050', '#fff2c0');
type Heat = Word | 'fire' | 'white' | 'cold';
const WHITE7 = ramp7('#c43410', '#ff7a1c', '#ffc050', '#ffe28c', '#fff2c0', '#fffbe8', '#ffffff');
const rampOf = (h: Heat): readonly RGB[] => (h === 'fire' ? FIRE1 : h === 'white' ? WHITE7 : h === 'cold' ? HEAT7 : WORD7[h]);
const flat = (b: Solid7, r: readonly RGB[], tone: number): number => b.stuff({ ramp: r, gain: 0, lift: (tone + 0.5) / 6.9 - 0.42, takes: 0, glows: true });
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
const ironOf = (b: Solid7, lift = -0.12): number => b.stuff({ ramp: IRON7, gain: 1.5, lift, gloss: 0.94, shine: 1, edge: true, takes: 0.9 });

/** HIS SLEDGE: a haft bound in iron, a head drawn in at the cheeks; `heat` how much of it glows. */
function sledge(b: Solid7, grip: V3, up: V3, reach: number, face: V3, heat: number, kind: Heat = 'cold'): V3 {
  const iron = ironOf(b), head = at3(grip, up, reach), h = sq(face, up), x = cross(up, h), R = (o: number, k: number): V3[] => [[1, 0.55], [0.55, 1], [-0.55, 1], [-1, 0.55], [-1, -0.55], [-0.55, -1], [0.55, -1], [1, -0.55]].map(([p, q]) => at3(at3(at3(head, h, o), up, p * k), x, q * k));
  b.loft('slhaft', iron, along([{ p: at3(grip, up, -17), x: 1.9, y: 1.9 }, { p: at3(grip, up, -15), x: 1.5, y: 1.5 }, { p: at3(head, up, 9), x: 1.7, y: 1.7 }], h, 7), { cap: [true, true] });
  const S7 = HEAT7.map((_, i) => flat(b, HEAT7, i)), hr = kind === 'cold' ? HEAT7 : rampOf(kind);
  const glow = heat > 0.05 ? b.stuff({ ramp: hr, gain: 0.7, lift: -0.1 + 0.32 * heat, takes: 0, glows: true, paint: (u, v) => { const q = 0.62 * noise(u * 8 + v * 4, v * 12, 65) + 0.38 * noise(u * 20, v * 30 + u * 9, 67), cool = 0.62 - 0.42 * heat; return q < cool ? [S7[q > cool - 0.06 ? 1 : 0], q > cool - 0.06 ? 1 : 0] : 0; } }) : iron;
  b.loft('slhead', glow, [R(-13, 6.6), R(-12, 8), R(-8, 8.2), R(-5, 6.2), R(5, 6.2), R(8, 8.2), R(12, 8), R(13, 6.6)], { cap: [true, true], dk: (i, j) => (i === 2 || i === 4 ? -0.08 : 0) + (j % 2 ? -0.04 : 0.03) });
  if (heat > 0.3) b.lamp = { at: at3(head, [0, 0, 1], 4), r: 30 + 16 * heat, k: 1.0 + 0.6 * heat, ramp: kind === 'cold' || kind === 'white' ? LAMP5 : [1, 2, 3, 4, 5].map((i) => hr[i]), skip: /^sl/ };
  return head;
}
/** THE ANVIL: waist, body, a horn to one side; `f` across it, `l` along it, `u` up; `c` the middle of its face. */
function anvil(b: Solid7, c: V3, f: V3, l: V3, u: V3, k: number, crack = 0): void {
  const iron = ironOf(b, -0.06), face = b.stuff({ ramp: IRON7, gain: 1.6, lift: 0.12, edge: true, gloss: 0.88, takes: 1 }), P = (a: number, e: number, z: number): V3 => at3(at3(c, f, a * k), l, e * k, u, z * k), rg = (a: number, e: number, z: number): V3[] => [P(a, e, z), P(-a, e, z), P(-a, -e, z), P(a, -e, z)];
  b.loft('anfoot', iron, [rg(8, 11, -21), rg(7.4, 10, -18), rg(4.4, 6, -14), rg(4.4, 6, -11), rg(6.6, 11, -7.6), rg(6.8, 11.6, -0.8)], { cap: [true, false], dk: (_i, j) => (j % 2 ? -0.06 : 0.02) });
  b.loft('anface', face, [rg(6.8, 11.6, -0.9), rg(6.5, 11.2, 0)], { cap: [false, true] });
  b.loft('anhorn', iron, along([{ p: P(0, -10.6, -3.8), x: 5.6 * k, y: 3.6 * k }, { p: P(0, -17, -2.6), x: 3.6 * k, y: 2.6 * k }, { p: P(0, -25, -0.6), x: 0.4, y: 0.4 }], u, 8), { cap: [true, true] });
  if (crack > 0) { const h = flat(b, FIRE1, 6), h2 = flat(b, FIRE1, 4); for (const [m, w] of [[h2, 1.5], [h, 0.7]] as const) for (const q of [1, -1]) { const L: [number, number][] = [[0, 0], [2.4, -4], [-1.6, -8], [2, -12], [-1, -17], [1.6, -21]]; for (let i = 0; i + 1 < L.length; i++) { const o = q * (7.4 + (w < 1 ? 0.5 : 0.1)), a = P(o, L[i][0], L[i][1]), e = P(o, L[i + 1][0], L[i + 1][1]), s = mul(norm(cross(sub(e, a), f)), w * crack * k); b.quad('ancrack', m, add(a, s), add(e, s), sub(e, s), sub(a, s)); } const T = [P(q * 0.2 * w * 4, -11, 0.3), P(q * w * 3 * crack, 0, 0.3), P(q * 0.2 * w * 4, 11, 0.3)]; void T; } b.block('ancrack', h, P(0, 1, 0.2), mul(f, 6 * k), mul(l, 0.9 * k * crack), mul(u, 0.3)); }
}
/** A WORD: a bar of glowing metal with a stave cut in it (no letter of any tongue). */
function word(b: Solid7, c: V3, x: V3, y: V3, z: V3, h: Heat, k = 1, soft = 0): void {
  const r = rampOf(h), m = flat(b, r, 3), mm = flat(b, r, 4), hi = flat(b, r, 6), P = (a: number, e: number, q: number): V3 => at3(at3(c, x, a * k * (1 + soft * 0.4)), y, e * k * (1 + soft * 0.25), z, q * k * (1 - soft * 0.5)), rr = (q: number, s: number): V3[] => [[-5, -3], [5, -3.2], [6, 0], [5, 3], [-5, 3.2], [-6, 0]].map(([a, e]) => P(a * s, e * s, q));
  b.loft('word', m, [rr(-2, 0.9), rr(0.6, 1)], { cap: [true, false] }); b.loft('wordtop', mm, [rr(0.6, 1), rr(2, 0.86)], { cap: [false, true] });
  for (const [a, e, a2, e2] of [[-3.4, 0, 3.4, 0], [0.6, 0, 3.2, 2], [0.6, 0, 3.2, -2], [-2.6, 1.9, -1, 0]] as const) { const p = P(a, e, 2.25), q = P(a2, e2, 2.25), s = mul(norm(cross(sub(q, p), z)), 0.62 * k); b.quad('wordrune', hi, add(p, s), add(q, s), sub(q, s), sub(p, s)); }
}
/** A tongue of fire standing at `p`. */
function tongue(b: Solid7, p: V3, h: number, w: number, r: readonly RGB[], seed: number, lean: V3 = [0, 0, 0]): void {
  const a = seed * 2.4, x: V3 = [Math.cos(a), Math.sin(a), 0];
  for (const [k, tn] of [[1, 2], [0.72, 3], [0.48, 4], [0.26, 6]] as const) { const m = flat(b, r, tn), row = (u: number, s: number): V3[] => { const c = add(at3(p, [0, 0, 1], h * u * (0.4 + 0.6 * k)), mul(lean, u * u)), sw = 0.24 * w * Math.sin(u * 5 + seed); return [at3(c, x, -w * s * k + sw, [0.6, -0.6, 0.3], 2 - 2 * k), at3(c, x, w * s * k + sw, [0.6, -0.6, 0.3], 2 - 2 * k)]; }; b.loft(`tongue${seed}`, m, [row(0, 0.6), row(0.28, 1), row(0.6, 0.66), row(0.82, 0.3), row(1, 0.02)], { open: true }); }
}
/** WHAT THE BOAR CARRIES: the fire basket over its rump, the anvil before his knees, a rack of words down each flank. `fire`: the colour in the basket; `low`: how much of it is left. */
function forge(b: Solid7, B: BoarN, fire: Heat, low = 1, taken: Word | null = null): V3 {
  const up = boarDir(B, [0, 0, 1]), f = boarDir(B, [1, 0, 0]), l = boarDir(B, [0, 1, 0]), iron = ironOf(b), c = boarPt(B, [-19, 0, 36]), r = rampOf(fire);
  const rg = (z: number, w: number, n = 12): V3[] => ring(at3(c, up, z), mul(f, w), mul(l, w * 1.1), n);
  b.loft('bkfloor', iron, [rg(-3, 5), rg(0, 11)], { cap: [true, true] });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, p0 = at3(at3(c, f, Math.cos(a) * 11), l, Math.sin(a) * 12), p1 = at3(at3(at3(c, up, 15), f, Math.cos(a) * 14.5), l, Math.sin(a) * 16); b.loft(`bkbar${i}`, iron, along([{ p: p0, x: 1.1, y: 1.1 }, { p: p1, x: 1.0, y: 1.0 }], up, 5), { cap: [true, true] }); }
  for (const [z, w] of [[7, 13], [14.5, 14.6]] as const) b.loft(`bkhoop${z}`, iron, [rg(z - 1.1, w, 16), rg(z + 1.1, w + 0.2, 16)], {});
  const coal = [2, 3, 4, 5].map((t) => flat(b, r, t));
  for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.5) / 26) * 11, z = (2 + 9 * hash(i, 1, 41) * (1 - q / 16)) * (0.35 + 0.65 * low); b.block(`coal${i}`, coal[(i * 7) % 4], at3(at3(at3(c, f, Math.cos(a) * q), l, Math.sin(a) * q), up, z), mul(norm([hash(i, 2, 41) - 0.5, hash(i, 3, 41) - 0.5, hash(i, 4, 41) - 0.3]), 3.2), mul(sq(up, f), 2.6), mul(l, 2.8)); }
  if (low > 0.3) for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 8 * Math.sqrt(i / 9); tongue(b, at3(at3(at3(c, f, Math.cos(a) * q), l, Math.sin(a) * q), up, 8), (12 + 15 * hash(i, 5, 41)) * low, 3.6 + 2 * hash(i, 6, 41), r, i + 1, mul(f, -10)); }
  // (the anvil, on the pommel)
  anvil(b, boarPt(B, [9.5, 0, 45]), f, l, up, 0.8);
  // (the words, hung in a row down either flank)
  const W: Word[] = ['flame', 'frost', 'lightning', 'poison'];
  for (const q of [1, -1]) W.forEach((w, i) => { if (w === taken) return; const p = boarPt(B, [-6.6 - i * 4.7, q * 13.4, 25 - 0.5 * i]); b.loft('hook', iron, along([{ p: boarPt(B, [-6.6 - i * 4.7, q * 11.6, 33]), x: 0.8, y: 0.8 }, { p, x: 0.8, y: 0.8 }], f, 4), {}); word(b, p, up, f, mul(l, q), w, 0.82); });
  const at = at3(c, up, 16); b.lamp = { at, r: 34 * (0.5 + 0.5 * low), k: 1.5 * (0.4 + 0.6 * low), ramp: fire === 'fire' ? LAMP5 : [1, 2, 3, 4, 5].map((i) => r[i]), skip: /^(bk|coal|tongue|hook|word)/ };
  return at;
}
/** HALF MAN, HALF FORGE: his left arm run into the anvil, his breast a furnace's mouth, two flues out of his back. */
function halfForge(b: Solid7, M: Moment7, crack = 0): { face: V3; f: V3; l: V3; u: V3 } {
  const s = M.s, [cf, cl, cu] = s.chest, iron = ironOf(b), c = add(lerp3(s.ribs, s.neck, 0.22), mul(cf, 11)), h = [3, 4, 5, 6].map((t) => flat(b, FIRE1, t)), O = (x: number, z: number, o = 0): V3 => at3(at3(c, cl, x), cu, z, cf, o);
  const mouth = (k: number): V3[] => [[-6.5, -6], [-7.4, 0], [-5, 5.4], [0, 7.4], [5, 5.4], [7.4, 0], [6.5, -6]].map(([x, z]) => O(x * k, z * k, k > 1 ? -0.6 : 0.4));
  b.loft('maw', iron, [mouth(1.34), mouth(1.0)], {}); b.loft('mawin', h[0], [mouth(1.0).map((p) => at3(p, cf, 0.2)), mouth(0.72)], {}); b.loft('mawin', h[1], [mouth(0.72), mouth(0.4)], {}); b.loft('mawhot', h[3], [mouth(0.4), mouth(0.05)], { cap: [false, true] });
  for (const x of [-4, 0, 4]) b.loft(`mawbar${x}`, iron, along([{ p: O(x, -6.4, 1.6), x: 0.75, y: 0.75 }, { p: O(x, 6.2 - Math.abs(x) * 0.3, 1.6), x: 0.75, y: 0.75 }], cf, 5), {});
  for (const q of [1, -1]) { const p0 = at3(at3(s.neck, s.upper[1], q * 7.5, s.upper[0], -9), s.upper[2], -4), p1 = at3(at3(p0, s.upper[2], 21), s.upper[0], -5, s.upper[1], q * 4); b.loft(`flue${q}`, iron, along([{ p: p0, x: 3.8, y: 3.8 }, { p: lerp3(p0, p1, 0.85), x: 3.2, y: 3.2 }, { p: lerp3(p0, p1, 0.86), x: 4.4, y: 4.4 }, { p: p1, x: 4.4, y: 4.4 }], cl, 9), { cap: [true, true] }); for (let i = 0; i < 3; i++) tongue(b, at3(p1, [0, 0, 1], -1), 12 - 2 * i, 3, FIRE1, i * 3 + q + 7, [-7, 0, 0]); }
  const fa = norm(sub(s.handL, s.elbowL)), u = sq([0, 0, 1], fa), l = cross(u, fa), face = at3(at3(s.elbowL, fa, 13), u, 8);
  b.loft('anarm', iron, along([{ p: at3(s.shoulderL, norm(sub(s.elbowL, s.shoulderL)), -2), x: 7.4, y: 7.0 }, { p: s.elbowL, x: 6.6, y: 6.4 }, { p: at3(s.elbowL, fa, 9), x: 7.6, y: 7.0 }], u, 8), { cap: [true, true] });
  anvil(b, face, l, mul(fa, -1), u, 0.86, crack);
  return { face, f: l, l: fa, u };
}
const Q = (p: Partial<Pose>): Pose => ({ ...TALL, ...p });
const still = (name: string, moment: () => Moment7, foot: boolean): WnFrame => { const m: WnMove = { name, fps: 30, n: 1, long: 0.4, loop: true, foot, moment }; const f = frameOf(m, 0); void hungOf; return f; };
const onFoot = (n: string, p: Pose): WnFrame => still(`d:${n}`, () => ({ ...boned(p, 0, false, 0), boar: null, yaw: p.yaw }), true);
const mounted = (n: string, bp: object, ch: (p: Pose) => Pose): WnFrame => still(`d:${n}`, () => { const B = boarOf({ ...BOAR_STAND, ...bp } as never, false), p = ch(rider(B, 0, { raise: 0, hammer: 0, write: 0, stroke: 0 })); return { ...boned(p, 0, false, 0), boar: B, yaw: p.yaw }; }, false);

interface Actor { fr: () => WnFrame; view: keyof typeof EIGHT_VIEW; k: number; told?: Told; more?: (b: Solid7, M: Moment7, keys: Record<string, V3>) => void; shade?: boolean; only?: boolean }
const K = 1.5, G = 2.25;
const fr0 = (m: string, i: number) => (): WnFrame => frameOf(WN_MOVES[m], i);
const F = (heat: Heat, low = 1, taken: Word | null = null) => (b: Solid7, M: Moment7, keys: Record<string, V3>): void => { if (M.boar) keys.basket = forge(b, M.boar, heat, low, taken); };
const H = (reach: number, heat: number, face?: V3, kind: Heat = 'cold') => (b: Solid7, M: Moment7, keys: Record<string, V3>): void => { const up = M.held.up; keys.hammer = sledge(b, M.held.grip, up, reach, face ?? [M.s.chest[0][0], M.s.chest[0][1], 0], heat, kind); };
const SH: Partial<Pose> = { rx: 13, ry: 2, rz: -5, re: 34, tilt: -58, out: 12, low: 40, lx: 6, ly: 11, lz: -23, le: 16 };
const RAISED: Partial<Pose> = { ...COCKED, low: 40, tilt: -52 }, DOWN: Partial<Pose> = { ...STRUCK, low: 38 };
const V = { noTongs: true, veins: 1 } as const;
const chainArm: Partial<Pose> = { both: 0, tilt: 0, out: 0, low: 40 };
const A: Record<string, Actor> = {
  // ACT 1
  tusk1: { fr: fr0('gore', 18), view: 'side', k: K, more: F('fire') }, tusk2: { fr: fr0('gore', 21), view: 'side', k: K, more: F('fire') }, tusk3: { fr: fr0('gore', 24), view: 'frontL', k: K, more: F('fire') },
  charge1: { fr: fr0('charge', 26), view: 'side', k: K, more: F('fire') }, charge2: { fr: fr0('charge', 38), view: 'side', k: 1.15, more: F('fire', 0.8) },
  blow: { fr: () => mounted('blow', { low: 24, pitch: -3 }, (p) => ({ ...p, twist: -46, yaw: 0, bend: 10, faceTurn: -52, lx: -4, ly: 4, lz: -14, le: 30, tilt: -118, out: 10, rx: 2, ry: -10, rz: -8, low: 34 })), view: 'side', k: K, more: F('cold', 0.25) },
  draw1: { fr: () => mounted('draw1', { low: 2 }, (p) => ({ ...p, twist: -40, bend: 4, faceTurn: -40, faceUp: 0, rx: -6, ry: -7, rz: 6, re: 40, tilt: -100, out: 2, low: 50 })), view: 'side', k: K, more: (b, M, k) => { F('frost', 1, 'frost')(b, M, k); for (const q of b.stuffs) if (q.ramp === FIRE1) q.ramp = WORD7.frost; } },
  draw2: { fr: fr0('frost', 20), view: 'side', k: K, more: F('fire', 0.8, 'frost') }, draw3: { fr: fr0('frost', 29), view: 'side', k: K, more: F('fire', 0.8, 'frost') },
  // HE COMES DOWN
  fall1: { fr: fr0('fall', 25), view: 'side', k: K }, fall2: { fr: fr0('fall', 52), view: 'side', k: K },
  drag: { fr: () => onFoot('drag', Q({ px: 4, pz: -5, pitch: 16, bend: 14, twist: 24, faceUp: 4, rx: -10, ry: -16, rz: -6, re: 10, lx: 14, ly: 12, lz: -14, le: 20, lfx: 18, lfy: 9, rfx: -14, rfy: -12, rfp: 20, ...chainArm })), view: 'side', k: G, told: V },
  // ACT 2
  ham1: { fr: () => onFoot('ham1', Q(RAISED)), view: 'side', k: G, told: V, more: H(46, 0.8) }, ham2: { fr: () => onFoot('ham2', Q(DOWN)), view: 'side', k: G, told: V, more: H(46, 0.8, [0, 0, -1]) },
  ham3: { fr: () => onFoot('ham3', Q({ px: 5, pz: -9, pitch: 12, bend: 12, twist: 52, roll: 4, faceUp: 6, faceTurn: -30, rx: 18, ry: 18, rz: -14, re: 4, both: 1, tilt: 92, out: -52, low: 38, lfx: 14, lfy: 14, rfx: -13, rfy: -13, rfp: 16 })), view: 'side', k: G, told: V, more: H(46, 0.7, [0, 0, 1]) },
  walk: { fr: () => onFoot('walk', Q({ ...SH, px: 3, pitch: 7, lfx: 15, lfy: 8, rfx: -13, rfy: -9, rfp: 26, rfz: 2 })), view: 'side', k: G, told: V, more: H(46, 0.6) },
  meld1: { fr: () => onFoot('meld1', Q({ ...SH, pitch: 16, bend: 16, faceUp: -4, px: 2, lx: 24, ly: 4, lz: -13, le: 6 })), view: 'side', k: G, told: V, more: H(46, 0.5) },
  meld2: { fr: () => onFoot('meld2', Q({ ...RAISED, px: -5 })), view: 'side', k: G, told: V, more: H(46, 0.7) },
  meld4: { fr: () => onFoot('meld4', Q({ ...DOWN, px: 4, pz: -7, pitch: 20, bend: 20, floor: 0, tilt: 96, rz: -8 })), view: 'side', k: G, told: V, more: H(44, 0.9, [0, 0, -1]) },
  hurt: { fr: () => onFoot('hurt', Q({ px: -10, pz: -5, pitch: -24, bend: -26, twist: -16, faceUp: 20, faceTurn: 24, rx: -8, ry: -20, rz: -4, re: 20, lx: 6, ly: 8, lz: 6, le: 70, tilt: -80, out: 40, low: 40, lfx: 14, lfz: 5, lfp: -24, rfx: -14, rfy: -12 })), view: 'side', k: G, told: V, more: H(46, 0.5) },
  quench1: { fr: () => onFoot('quench1', Q({ px: 3, pz: -8, pitch: 24, bend: 26, faceUp: -2, rx: 20, ry: 6, rz: -9, re: 16, both: 1, tilt: 154, out: 0, low: 44, lfx: 14, lfy: 11, rfx: -10, rfy: -12 })), view: 'side', k: G, told: V, more: H(40, 0.9, [0, 1, 0]) },
  whirl: { fr: () => onFoot('whirl', Q({ pz: -5, bend: -12, twist: -26, faceUp: 14, rx: 3, ry: -8, rz: 27, re: 20, lx: 8, ly: 15, lz: -12, le: 20, lfx: 10, lfy: 15, rfx: -10, rfy: -16, ...chainArm })), view: 'toward', k: G, told: V },
  throw: { fr: () => onFoot('throw', Q({ px: 12, pz: -9, pitch: 22, bend: 18, twist: 34, faceUp: 14, rx: 29, ry: 5, rz: -2, re: 0, lx: -10, ly: 14, lz: -8, le: 30, lfx: 24, lfy: 9, rfx: -14, rfy: -11, rfp: 34, ...chainArm })), view: 'side', k: 1.7, told: V },
  haul: { fr: () => onFoot('haul', Q({ px: -13, pz: -11, pitch: -22, bend: -8, twist: -14, faceUp: 8, rx: 20, ry: 7, rz: -10, re: 10, lx: 24, ly: -6, lz: -9, le: 6, lfx: 17, lfy: 9, lfp: -18, rfx: -8, rfy: -13, ...chainArm })), view: 'side', k: 1.7, told: V },
  // ACT 3
  out3: { fr: () => onFoot('out3', Q({ pz: -3, pitch: -14, bend: -24, twist: 0, faceUp: 36, rx: -4, ry: -23, rz: -6, re: 34, lx: -4, ly: 23, lz: -6, le: 34, tilt: 20, out: 60, low: 40, lfx: 7, lfy: 13, rfx: -7, rfy: -14 })), view: 'toward', k: G, told: V, more: H(44, 0.4) },
  held3: { fr: () => onFoot('held3', Q({ ...RAISED, faceTurn: -30, faceUp: 34, twist: -34, both: 0, lx: 16, ly: 8, lz: 2, le: 20 })), view: 'side', k: G, told: V, more: (b, M, k) => { H(46, 0.8)(b, M, k); } },
  half1: { fr: () => onFoot('half1', Q({ ...SH, pz: -4, lx: 17, ly: 6, lz: -12, le: -6, lfy: 14, rfy: -15 })), view: 'toward', k: G, told: V, more: (b, M, k) => { H(46, 0.9)(b, M, k); const a = halfForge(b, M); k.anvil = a.face; b.lamp = { at: at3(M.s.neck, M.s.chest[0], 24, [0, 0, 1], -8), r: 34, k: 1.5, ramp: LAMP5, skip: /^(maw|sl|tongue)/ }; } },
  half2: { fr: () => onFoot('half2', Q({ ...DOWN, both: 0, lx: 2, ly: 17, lz: -10, le: 30 })), view: 'sideL', k: G, told: V, more: (b, M, k) => { H(46, 1, [0, 0, -1])(b, M, k); halfForge(b, M); } },
  last1: { fr: () => onFoot('last1', Q({ ...RAISED, both: 0, pz: 0, rfz: 0, lfz: 0, lfp: 0, rfp: 10, bend: -14, faceUp: -10, lx: 19, ly: 3, lz: -13, le: -8, tilt: -38 })), view: 'frontL', k: 1.95, told: V, more: (b, M, k) => { H(46, 1)(b, M, k); const a = halfForge(b, M); k.anvil = a.face; ['flame', 'frost', 'lightning', 'poison'].forEach((w, i) => word(b, at3(at3(a.face, a.l, (i % 2 ? 4 : -4)), a.f, i < 2 ? 2.6 : -2.6, a.u, 2.4), a.l, a.f, a.u, w as Word, 0.62, 0.5)); } },
  last2: { fr: () => onFoot('last2', Q({ ...RAISED, both: 0, pz: 0, rfz: 0, lfz: 0, lfp: 0, rfp: 10, bend: -18, faceUp: 4, lx: 19, ly: 3, lz: -13, le: -8, tilt: -30 })), view: 'frontL', k: 1.95, told: V, more: (b, M, k) => { H(46, 1, undefined, 'white')(b, M, k); const a = halfForge(b, M, 0.7); k.anvil = a.face; word(b, at3(a.face, a.u, 3), a.l, a.f, a.u, 'white', 1.35, 0.4); } },
  end1: { fr: () => onFoot('end1', Q({ pz: -21, px: -2, pitch: 10, bend: 14, twist: 0, faceUp: 10, rx: 8, ry: -17, rz: -20, re: 10, lx: 18, ly: 4, lz: -12, le: 0, lfx: 15, lfy: 9, rfx: -16, rfy: -9, rfp: 60, tilt: 80, out: 70, low: 40 })), view: 'toward', k: G, told: V, more: (b, M, k) => { H(44, 0.2)(b, M, k); const a = halfForge(b, M, 1.5); k.anvil = a.face; b.lamp = { at: at3(a.face, a.u, 8), r: 46, k: 1.7, ramp: LAMP5, skip: /^(maw|an)/ }; } },
  end2: { fr: () => onFoot('end2', Q({ pz: -21, pitch: -16, bend: -28, faceUp: 44, twist: 0, rx: -4, ry: -22, rz: -12, re: 30, lx: -4, ly: 22, lz: -12, le: 30, lfx: 14, lfy: 9, rfx: -16, rfy: -9, rfp: 60, ...chainArm })), view: 'toward', k: G, told: V },
  // HIS SHADE, no more the shape of him
  shUp: { fr: () => onFoot('shUp', Q({ pitch: -6, bend: -8, faceUp: 0, rx: 4, ry: -14, rz: 4, re: 50, lx: 4, ly: 16, lz: 6, le: 50, ...chainArm })), view: 'toward', k: G * 1.3, shade: true, told: V },
  shHold: { fr: () => onFoot('shHold', Q({ px: 0, pitch: 8, bend: 14, faceUp: -10, rx: 25, ry: 4, rz: 8, re: 6, lx: 24, ly: 2, lz: 14, le: 6, lfx: 13, rfx: -12, ...chainArm })), view: 'side', k: G * 1.5, shade: true, told: V },
  shLay: { fr: () => onFoot('shLay', Q({ pz: -23, px: 2, pitch: 26, bend: 30, hunch: 10, faceUp: -22, rx: 25, ry: 6, rz: -17, re: 6, lx: 25, ly: -4, lz: -17, le: 6, lfx: 16, lfy: 10, rfx: -15, rfy: -10, rfp: 60, both: 0, tilt: 90, out: -8, low: 40 })), view: 'side', k: G * 1.35, shade: true, told: V },
  // THINGS ALONE
  anvil: { fr: () => onFoot('t', Q({})), view: 'side', k: G, only: true, more: (b) => anvil(b, [0, 0, 21], [0, 1, 0], [-1, 0, 0], [0, 0, 1], 1) },
  anvil2w: { fr: () => onFoot('t', Q({})), view: 'side', k: G, only: true, more: (b) => { anvil(b, [0, 0, 21], [0, 1, 0], [-1, 0, 0], [0, 0, 1], 1); word(b, [5, 1, 23], [1, 0, 0], [0, 1, 0], [0, 0, 1], 'frost', 0.85); word(b, [-5, -1, 23], [1, 0, 0], [0, 1, 0], [0, 0, 1], 'lightning', 0.85); b.lamp = { at: [4, 0, 38], r: 24, k: 1.1, ramp: LAMP5, skip: /^word/ }; } },
  anvilsoft: { fr: () => onFoot('t', Q({})), view: 'side', k: G, only: true, more: (b) => { anvil(b, [0, 0, 21], [0, 1, 0], [-1, 0, 0], [0, 0, 1], 1); word(b, [0, 0, 23.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], 'white', 1.5, 0.6); b.lamp = { at: [4, 0, 40], r: 34, k: 1.7, ramp: LAMP5, skip: /^word/ }; } },
  anvilmid: { fr: () => onFoot('t', Q({})), view: 'side', k: 1.7, only: true, more: (b) => { const l = norm([1, 0.3, 0.5] as V3), f = sq([0, 1, 0.2], l); anvil(b, [0, 0, 21], f, l, cross(l, f), 1); } },
  anvilfly: { fr: () => onFoot('t', Q({})), view: 'side', k: G, only: true, more: (b) => { const l = norm([1, 0.5, -0.5] as V3), f = sq([0, 1, 0.3], l); anvil(b, [0, 0, 21], f, l, cross(l, f), 1); } },
  trough: { fr: () => onFoot('t', Q({})), view: 'side', k: G, only: true, more: (b) => { const iron = ironOf(b, -0.04), wet = b.stuff({ ramp: ramp7('#0a1020', '#12203a', '#1c3456', '#2c4c74', '#5078a0', '#90b8d4', '#e0f4ff'), gain: 1, lift: 0.1, takes: 1 }), R = (z: number, k: number): V3[] => [[17, 8], [-17, 8], [-17, -8], [17, -8]].map(([x, y]) => [x * k, y * k, z] as V3); b.loft('trough', iron, [R(0, 0.8), R(13, 1), R(13, 0.86), R(10, 0.84)], { cap: [true, false] }); b.loft('water', wet, [R(10, 0.84), R(10.1, 0.01)], {}); b.lamp = { at: [-14, 0, 34], r: 26, k: 1.1, ramp: LAMP5 }; } },
  w_flame: { fr: () => onFoot('t', Q({})), view: 'side', k: 1.9, only: true, more: (b) => word(b, [0, 0, 10], norm([1, 0.2, 0.5]), norm([-0.2, 1, 0]), norm([0.1, -0.7, 0.8]), 'flame') },
  w_frost: { fr: () => onFoot('t', Q({})), view: 'side', k: 1.9, only: true, more: (b) => word(b, [0, 0, 10], norm([1, 0.2, -0.4]), norm([-0.2, 1, 0]), norm([0.1, -0.7, 0.8]), 'frost') },
  w_lightning: { fr: () => onFoot('t', Q({})), view: 'side', k: 1.9, only: true, more: (b) => word(b, [0, 0, 10], norm([1, 0.2, 0.8]), norm([-0.2, 1, 0]), norm([0.1, -0.7, 0.8]), 'lightning') },
  w_poison: { fr: () => onFoot('t', Q({})), view: 'side', k: 1.9, only: true, more: (b) => word(b, [0, 0, 10], norm([1, 0.2, -0.7]), norm([-0.2, 1, 0]), norm([0.1, -0.7, 0.8]), 'poison') },
  hammer: { fr: () => onFoot('t', Q({})), view: 'side', k: G * 1.0, only: true, more: (b) => { sledge(b, [-16, 0, 8], [1, 0.1, 0], 46, [0, 1, 0], 0.12); } },
};
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
for (const [name, a] of Object.entries(A)) {
  if (only && !only.includes(name)) continue;
  const fr = a.fr(), keys: Record<string, V3> = {}, view = EIGHT_VIEW[a.view], shade = a.shade;
  let b: Solid7;
  if (a.only) { b = new Solid7(); b.fire = FIRE1; a.more?.(b, fr.M, keys); }
  else { b = build(fr, { ...a.told, shade: shade || undefined }).b; a.more?.(b, fr.M, keys); const s = fr.M.s; Object.assign(keys, { handR: s.handR, handL: s.handL, head: s.head, chest: lerp3(s.ribs, s.neck, 0.4), stone: fr.M.held.head, ...keys }); }
  if (shade) { for (const q of b.stuffs) { if (q.glows) { q.ramp = ramp7('#ff9cc0', '#ff9cc0', '#ffb8d0', '#ffd0e0', '#ffe4ee', '#fff4f8', '#ffffff'); q.lift = 0.3; continue; } q.ramp = SHADE7; q.gloss = undefined; } b.lamp = null; b.glows.length = 0; }
  // (the empty quiver went with the boar)
  if (a.told?.noTongs) { const nm = b.partNames(); for (const q of b.tris) if (/^quiver/.test(nm[q.g])) (q as { p: unknown }).p = [[0, 0, 40], [0, 0, 40], [0, 0, 40]]; }
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, a.k));
  for (const s of b.stuffs) if (s.whole) s.whole *= a.k;
  for (const g of b.glows) { g.a = mul(g.a, a.k); g.b = mul(g.b, a.k); g.r *= a.k; }
  if (b.lamp) b.lamp = { ...b.lamp, at: mul(b.lamp.at, a.k), r: b.lamp.r * a.k };
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, Hh = ay + Math.ceil(y1) + 7, st = stage(view, ax, ay, { w: W, h: Hh });
  const px = paint7(b, st, [], W, Hh, null, null, HOT7).px;
  edge(px, shade ? '#ffd8e6' : ENEMY_RIM);
  writeFileSync(`${out}/${name}.png`, encodePng(W, Hh, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length)));
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([k, p]) => [k, st.at(mul(p, a.k)).map((v, i) => Math.round(v - (i ? ay : ax)))])) };
}
writeFileSync(J, JSON.stringify(all));
