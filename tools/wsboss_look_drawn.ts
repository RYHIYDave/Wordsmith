// THE WARPED WORDSMITH: TODAY AND NEW, DRAWN: the figures and the things his words make (tools/wsboss_look_drawn.py lays them over his hall). Nothing of this is in the game.
//   npx tsx tools/wsboss_look_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, and where his things are
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { FIRE1, HOT7, IRON7, LAMP5, WORD7, at3, build, sq } from '../src/art/wsboss_anew';
import { COCKED, STRUCK, TALL, WN_MOVES, boarOf, boned, frameOf, rider } from '../src/art/wsboss_anew_moves';
import type { Cast, Moment7, Pose, WnFrame, WnMove, Word } from '../src/art/wsboss_anew_moves';
import { Solid7, along, paint7, ramp7 } from '../src/art/anew_solid';
import type { RGB } from '../src/art/anew_solid';
import { BOAR_STAND } from '../src/art/endless_boss';
import type { BoarPose } from '../src/art/endless_boss';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, cross, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const TAU = Math.PI * 2;
const noise = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), a = x - i, e = y - j, A = a * a * (3 - 2 * a), E = e * e * (3 - 2 * e); return (hash(i, j, s) * (1 - A) + hash(i + 1, j, s) * A) * (1 - E) + (hash(i, j + 1, s) * (1 - A) + hash(i + 1, j + 1, s) * A) * E; };
const flat = (b: Solid7, r: readonly RGB[], tone: number): number => b.stuff({ ramp: r, gain: 0, lift: (tone + 0.5) / 6.9 - 0.42, takes: 0, glows: true });
const lampOf = (w: Word | 'fire'): readonly RGB[] => (w === 'fire' ? LAMP5 : [0, 1, 2, 3, 5].map((i) => WORD7[w][i]));
const HEAT7 = ramp7('#0c0610', '#2c0a14', '#6c1414', '#c43410', '#ff7a1c', '#ffc050', '#fff2c0');
const ROCK7 = ramp7('#0a0812', '#15111f', '#241e30', '#3a3244', '#564c60', '#7e7286', '#b8acb8');
const ICE7 = ramp7('#14265e', '#234a94', '#3d7ac4', '#68a8e4', '#9cd0f6', '#d0ecfe', '#ffffff');
const ROT7 = ramp7('#07070d', '#0f0e18', '#1a1722', '#2a2430', '#413a40', '#665c54', '#a89c80');
const SAC7 = ramp7('#16300a', '#2e5a10', '#5a8e18', '#94c626', '#c6e63e', '#e8f88a', '#fcffd8');
const SMOKE7 = ramp7('#0c0418', '#1a0828', '#300d38', '#52154a', '#86245e', '#cc4478', '#ff9cbc');

/** His shade's hair and beard: the palest smoke, or his face is lost in him. */
const WISP7 = ramp7('#3a1450', '#64287a', '#9a4a9c', '#d080ba', '#f4b4d4', '#ffdcea', '#ffffff');

// --- THINGS ------------------------------------------------------------------------------------------------------------------------------------------------
/** POWER'S HAMMER: an iron head with a struck face at either end, bound twice, split and glowing in the splits; a haft wrapped in leather. `h` the way its face looks, `up` along the haft. */
function great(b: Solid7, head: V3, up: V3, face: V3, heat: number, k = 1, haft = 92, ramp: readonly RGB[] = HEAT7): void {
  const h = sq(face, up), x = cross(up, h), S = ramp.map((_, i) => flat(b, ramp, i));
  const crack = (u: number, v: number): number => { const q = Math.abs(noise(u * 5 + v * 3, v * 9, 61) - 0.5) + 0.5 * Math.abs(noise(u * 11, v * 17 + u * 6, 63) - 0.5); return q; };
  const iron = b.stuff({ ramp: IRON7, gain: 1.6, lift: 0.0, gloss: 0.9, shine: 1, edge: true, takes: 1, whole: 5, paint: (u, v) => { const q = crack(u, v); return q < 0.05 * heat ? [S[5], 5] : q < 0.09 * heat ? [S[3], 3] : q < 0.12 * heat ? -1 : 0; } });
  const band = b.stuff({ ramp: IRON7, gain: 1.7, lift: 0.16, gloss: 0.88, shine: 1, edge: true, takes: 1 }), hide = b.stuff({ ramp: ramp7('#0c0610', '#1c0e14', '#34181a', '#522824', '#764032', '#a06448', '#d0986c'), gain: 1.4, lift: 0.05, takes: 1, paint: (u) => (Math.floor(u * 15) % 2 ? -1 : 0) });
  const faceM = b.stuff({ ramp, gain: 0.5, lift: -0.2 + 0.5 * heat, takes: 0, glows: true, paint: (u, v) => (noise(u * 6, v * 14, 66) > 0.72 ? -2 : 0) });
  const O = (o: number, w: number, d: number): V3[] => [[1, 0.6], [0.6, 1], [-0.6, 1], [-1, 0.6], [-1, -0.6], [-0.6, -1], [0.6, -1], [1, -0.6]].map(([p, q]) => at3(at3(at3(head, h, o * k), up, p * w * k), x, q * d * k));
  b.loft('ghaft', hide, along([{ p: at3(head, up, -haft * k), x: 3.6 * k, y: 3.6 * k }, { p: at3(head, up, -10 * k), x: 3.0 * k, y: 3.0 * k }], h, 8), { cap: [true, true] });
  b.loft('gcap', band, along([{ p: at3(head, up, -(haft + 5) * k), x: 4.6 * k, y: 4.6 * k }, { p: at3(head, up, -(haft - 3) * k), x: 5.0 * k, y: 5.0 * k }], h, 8), { cap: [true, true] });
  b.loft('ghead', iron, [O(-30, 14, 15), O(-26, 17, 18), O(-19, 17, 18), O(-15, 12.5, 13.5), O(15, 12.5, 13.5), O(19, 17, 18), O(26, 17, 18), O(30, 14, 15)], { dk: (i, j) => (i === 2 || i === 4 ? -0.1 : 0) + (j % 2 ? -0.05 : 0.04) });
  b.loft('gface', faceM, [O(30, 14, 15), O(31.5, 12, 13)], { cap: [false, true] }); b.loft('gback', band, [O(-30, 14, 15), O(-31.5, 12, 13)], { cap: [false, true] });
  for (const o of [-6.5, 6.5]) b.loft(`gband${o}`, band, [O(o - 2.6, 14, 15), O(o + 2.6, 14, 15)], { cap: [true, true] });
  b.block('gwedge', band, at3(head, up, 14 * k), mul(up, 2.6 * k), mul(h, 4 * k), mul(x, 4 * k));
  b.lamp = { at: at3(head, h, 44 * k), r: 56 * k, k: 0.6 + 0.9 * heat, ramp: ramp === HEAT7 ? LAMP5 : [1, 2, 3, 4, 5].map((i) => ramp[i]), skip: /^gface/ };
}
/** A STONE: a broken lump; `hot`: how much of it burns in its splits (the side `to` hotter). */
function stone(b: Solid7, c: V3, r: number, seed: number, ramp: readonly RGB[], hot: number, to: V3, fire: readonly RGB[] = HEAT7): void {
  const S = fire.map((_, i) => flat(b, fire, i));
  const m = b.stuff({ ramp, gain: 1.6, lift: 0.02, edge: true, takes: 1, whole: 4, paint: hot > 0 ? (_u, _v, _t, p) => { const d = sub(p, c), k = (d[0] * to[0] + d[1] * to[1] + d[2] * to[2]) / r, q = Math.abs(noise(d[0] / r * 3.2 + 9 + seed, d[2] / r * 3.2 + d[1] / r * 2 + 9, 71 + seed) - 0.5), w = hot * (0.045 + 0.15 * Math.max(0, k) ** 2); return q < w * 0.5 ? [S[6], 6] : q < w ? [S[4], 4] : q < w * 1.4 ? [S[2], 2] : 0; } : undefined });
  const rings: V3[][] = [];
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 5, q = Math.max(0.05, Math.cos(a)); rings.push(Array.from({ length: 7 }, (_, j) => { const e = ((j + 0.5 * (i % 2)) / 7) * TAU, w = r * (0.74 + 0.5 * hash(i, j, 80 + seed)); return add(c, [Math.cos(e) * q * w, Math.sin(e) * q * w, Math.sin(a) * w * 0.92]); })); }
  b.loft('stone' + seed, m, rings, { dk: (i, j) => 0.12 * (hash(i, j, 90 + seed) - 0.5) });
}
/** ONE CRYSTAL: six sided, its point off the middle, a pale core. */
function crystal(b: Solid7, m: number, name: string, p: V3, way: V3, h: number, w: number, seed: number): void {
  const u = norm(way), x = sq([1, 0.2, 0], u), y = cross(u, x), t0 = seed * 1.7, R = (z: number, k: number, off = 0): V3[] => Array.from({ length: 6 }, (_, j) => { const a = t0 + (j / 6) * TAU, q = w * k * (0.8 + 0.4 * hash(j, seed, 33)); return at3(at3(at3(p, u, z), x, Math.cos(a) * q + off), y, Math.sin(a) * q); });
  b.loft(name, m, [R(-2, 0.86), R(h * 0.62, 1.0), R(h * 0.82, 0.62, w * 0.25), R(h, 0.02, w * 0.4)], { dk: (i, j) => 0.2 * (hash(j, seed, 34) - 0.45) + (i === 1 ? 0.1 : 0) });
}
/** ICE GROWN OUT OF THE FLOOR, all of it leaning the way it came; light in its roots. `ramp`: whose ice. */
function ice(b: Solid7, n: number, wide: number, tall: number, lean: V3, seed: number, ramp: readonly RGB[] = ICE7, lamp: readonly RGB[] = ['#1c3c88', '#3c78c8', '#7cc0f0', '#c4ecff', '#ffffff'].map((c) => ramp7(c)[0])): void {
  const m = b.stuff({ ramp, gain: 1.55, lift: 0.02, gloss: 0.86, shine: 2, edge: true, takes: 1, whole: 3 });
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, q = Math.sqrt(i / n) * wide, big = 1 - 0.62 * (q / wide), h = tall * big * (0.72 + 0.45 * hash(i, seed, 35)), p: V3 = [Math.cos(a) * q, Math.sin(a) * q * 0.8, 0], o = norm([p[0] / wide * 0.5, p[1] / wide * 0.5, 1]);
    crystal(b, m, `ice${i}`, p, add(o, lean), h, (3.2 + tall * 0.075) * (0.7 + 0.5 * big), i + seed * 13);
  }
  b.lamp = { at: [0, 0, 5], r: tall * 0.85, k: 1.15, ramp: lamp, skip: /^ice/ };
}
/** A SPORE TRAP: a swollen sac in a ring of thorns laid open like a snare; `open` 1 set, 0 snapped shut over it. */
function trap(b: Solid7, open: number, swell: number, k = 1): void {
  const th = b.stuff({ ramp: ROT7, gain: 1.6, lift: -0.02, edge: true, takes: 1 }), S = SAC7.map((_, i) => flat(b, SAC7, i));
  const sac = b.stuff({ ramp: SAC7, gain: 1.3, lift: 0.0, takes: 0, glows: true, paint: (u, v, tone) => { const q = Math.abs(noise(u * 5, v * 9, 44) - 0.5); return q < 0.07 ? [S[6], 6] : tone > 2 && hash(Math.floor(u * 9), Math.floor(v * 13), 45) < 0.12 ? -2 : 0; } });
  const r = (9 + 5 * swell) * k; b.ball('sac', sac, [0, 0, r * 0.55], [r, 0, 0], [0, r, 0], [0, 0, r * (0.72 + 0.35 * swell)], 6, 11);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + 0.15 * Math.sin(i * 5), d: V3 = [Math.cos(a), Math.sin(a), 0], L = (25 + 9 * hash(i, 3, 46)) * k, up = 0.35 + 0.9 * (1 - open);
    const p0 = mul(d, 7 * k), p1 = at3(mul(d, 17 * k), [0, 0, 1], 5 * k), p2 = at3(mul(d, (15 + L * 0.55 * open) * k ** 0), [0, 0, 1], L * 0.62 * up + 6), p3 = at3(mul(d, (13 + L * 0.62 * open - 9 * (1 - open))), [0, 0, 1], L * up + 12);
    b.loft(`thorn${i}`, th, along([{ p: p0, x: 5 * k, y: 6.5 * k }, { p: p1, x: 4.8 * k, y: 7.2 * k }, { p: p2, x: 2.8 * k, y: 4.6 * k }, { p: p3, x: 0.2, y: 0.2 }], [0, 0, 1], 5), { cap: [true, true] });
  }
  b.lamp = { at: [0, 0, 12 * k], r: 21 * k, k: 0.75, ramp: lampOf('poison'), skip: /^sac/ };
}
/** BLIGHT'S TREE: a fist of root heaved up through the floor: a leaning trunk twisted out of strands, broken arms, sores that shine. */
function tree(b: Solid7, h: number, lean: number, seed: number): void {
  const S = SAC7.map((_, i) => flat(b, SAC7, i)), bark = b.stuff({ ramp: ROT7, gain: 1.7, lift: 0.02, edge: true, takes: 1, whole: 4, paint: (u, v) => { const q = Math.abs(noise(u * 9, v * 5 + seed, 51) - 0.5); return q < 0.018 ? [S[5], 5] : q < 0.034 ? [S[3], 3] : noise(u * 14, v * 11, 52) < 0.3 ? -1 : 0; } });
  const at = (u: number, a: number, w: number): V3 => [lean * h * u * u + Math.cos(a + u * 4) * w, Math.sin(a + u * 4) * w, h * u];
  for (let s = 0; s < 4; s++) { const a = (s / 4) * TAU + seed; b.loft(`trunk${s}`, bark, along([0, 0.2, 0.42, 0.66, 0.86].map((u) => { const w = h * (0.105 * (1 - u) + 0.03); return { p: at(u, a, h * 0.1 * (1.15 - u)), x: w, y: w }; }), [1, 0, 0], 7), { cap: [true, true] }); }
  for (let i = 0; i < 6; i++) { const u = 0.42 + 0.09 * i, a = i * 2.4 + seed, p = at(u, a, 0), d: V3 = norm([Math.cos(a), Math.sin(a), 0.55]), L = h * (0.78 - 0.07 * i), e = add(p, mul(d, L * 0.55)), f = add(e, mul(norm([d[0] * 0.5, d[1] * 0.5, 1.2]), L * 0.5)), w = h * 0.05; b.loft(`limb${i}`, bark, along([{ p, x: w, y: w }, { p: e, x: w * 0.8, y: w * 0.8 }, { p: f, x: 0.3, y: 0.3 }], [0, 0, 1], 6), { cap: [true, true] }); if (i % 2 === 0) { const sac = b.stuff({ ramp: SAC7, gain: 1.2, lift: 0.05, takes: 0, glows: true }); b.ball(`sore${i}`, sac, add(e, [0, 0, -h * 0.05]), [h * 0.07, 0, 0], [0, h * 0.07, 0], [0, 0, h * 0.09], 5, 8); } }
  for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU + seed, d: V3 = [Math.cos(a), Math.sin(a), 0], w = h * 0.075; b.loft(`foot${i}`, bark, along([{ p: at3(mul(d, h * 0.08), [0, 0, 1], h * 0.16), x: w, y: w }, { p: at3(mul(d, h * 0.26), [0, 0, 1], h * 0.05), x: w * 0.8, y: w * 0.8 }, { p: mul(d, h * 0.44), x: 0.3, y: 0.3 }], [0, 0, 1], 6), {}); }
  b.lamp = { at: [h * 0.3, h * 0.3, h * 0.1], r: h * 0.5, k: 1.2, ramp: lampOf('poison') };
}
/** WHAT TURNS IN THE ORB: a split ingot of black iron, white in its splits. */
function core(b: Solid7, r: number): void {
  const S = WORD7.lightning.map((_, i) => flat(b, WORD7.lightning, i)), m = b.stuff({ ramp: IRON7, gain: 1.6, lift: 0.05, edge: true, takes: 1, paint: (u, v) => (Math.abs(noise(u * 4, v * 8, 57) - 0.5) < 0.07 ? [S[6], 6] : 0) });
  const f = norm([0.8, 0.3, 0.55] as V3), l = sq([0, 1, 0.3], f), u = cross(f, l); b.block('core', m, [0, 0, 0], mul(f, r), mul(l, r * 0.42), mul(u, r * 0.5)); b.block('core2', m, mul(l, r * 0.5), mul(norm(add(f, u)), r * 0.4), mul(l, r * 0.7), mul(norm(sub(u, f)), r * 0.3));
  b.lamp = { at: [r, r, r], r: r * 2, k: 1.4, ramp: lampOf('lightning') };
}

// --- HIM ---------------------------------------------------------------------------------------------------------------------------------------------------
const Q = (p: Partial<Pose>): Pose => ({ ...TALL, ...p });
const still = (name: string, moment: () => Moment7, foot: boolean, word?: Word): WnFrame => { const m: WnMove = { name, fps: 30, n: 1, long: 0.4, loop: true, foot, moment, word }; return { ...frameOf(m, 0), t: word ? 0.6 : 0 }; };
const onFoot = (n: string, p: Pose, word?: Word): WnFrame => still(`d:${n}`, () => ({ ...boned(p, 0, false, 0), boar: null, yaw: p.yaw }), true, word);
const mounted = (n: string, bp: Partial<BoarPose>, c: Partial<Cast>, ch: Partial<Pose> | ((p: Pose) => Partial<Pose>), word?: Word): WnFrame => still(`d:${n}`, () => { const B = boarOf({ ...BOAR_STAND, ...bp } as BoarPose, false), r = rider(B, 0, { raise: 0, hammer: 0, write: 0, stroke: 0, ...c }), p = { ...r, ...(typeof ch === 'function' ? ch(r) : ch) }; return { ...boned(p, 0, false, 0), boar: B, yaw: p.yaw }; }, false, word);
type More = (b: Solid7, M: Moment7, keys: Record<string, V3>) => void;
interface Actor { fr?: () => WnFrame; view?: keyof typeof EIGHT_VIEW; k?: number; bare?: boolean; veins?: number; shade?: boolean; more?: More; rim?: string | null; lift?: number }
const K = 1.5, fr0 = (m: string, i: number) => (): WnFrame => frameOf(WN_MOVES[m], i);
const thing = (more: (b: Solid7) => void, k = K, rim: string | null = null): Actor => ({ more, k, rim });
const lit = (w: Word | 'fire', which: 'handL' | 'handR' | 'both' | 'low', r = 46, k = 1.6): More => (b, M) => { const s = M.s, p = which === 'both' ? lerp3(s.handL, s.handR, 0.5) : which === 'low' ? add(lerp3(s.handL, s.handR, 0.5), [6, 0, -14]) : s[which]; b.lamp = { at: at3(p, s.chest[0], 7), r, k, ramp: lampOf(w) }; };
const HANDS = { both: 0, tilt: 0, out: 0, low: 40 } as const;
const A: Record<string, Actor> = {
  // the boar's own three
  charge1: { fr: fr0('charge', 27) }, charge2: { fr: fr0('charge', 39) }, charge3: { fr: fr0('charge', 58) },
  gore1: { fr: fr0('gore', 18) }, gore2: { fr: fr0('gore', 21) }, gore3: { fr: fr0('gore', 24) },
  stomp1: { fr: fr0('stomp', 25) }, stomp2: { fr: fr0('stomp', 32) }, stomp3: { fr: fr0('stomp', 34), view: 'sideL' },
  // five words, five gestures
  power1: { fr: () => mounted('power1', { pitch: 4, look: 0 }, { raise: 1 }, (p) => ({ rx: p.rx + 2, rz: 27, bend: -24, faceUp: 34, pz: p.pz + 5, tilt: -70 }), 'power') },
  power2: { fr: () => mounted('power2', { low: 40, pitch: -7, z: -3 }, { hammer: 1 }, (p) => ({ bend: p.bend + 8 }), 'power') },
  flame1: { fr: () => mounted('flame1', { pitch: 6, low: -14 }, {}, (p) => ({ twist: -58, bend: -8, pitch: -4, roll: -6, faceTurn: 30, faceUp: 10, rx: -8, ry: -21, rz: -2, re: 6, lx: 18, ly: 9, lz: 2, le: 8, both: 0, tilt: -112, out: 26, low: 24, pz: p.pz + 4 }), 'flame') },
  flame2: { fr: () => mounted('flame2', { pitch: 13, low: -34, look: 8 }, {}, (p) => ({ twist: 26, bend: -20, pitch: -8, faceTurn: 0, faceUp: 40, rx: 17, ry: -4, rz: 24, re: 4, lx: -12, ly: 14, lz: -8, le: 20, both: 0, tilt: 26, out: 4, low: 40, pz: p.pz + 9 }), 'flame') },
  frost1: { fr: () => mounted('frost1', { low: -6, pitch: 4 }, { raise: 1 }, (p) => ({ tilt: 178, out: 0, low: 40, rx: 21, ry: -9, rz: 24, bend: -10, faceUp: -14, pz: p.pz + 5, both: 1 }), 'frost') },
  frost2: { fr: () => mounted('frost2', { pitch: -13, low: 34, z: -7 }, {}, (p) => ({ tilt: 164, out: 14, low: 42, rx: 19, ry: -13, rz: -17, re: 0, pitch: 34, bend: 34, twist: 22, roll: 8, faceUp: 16, both: 0.0, lx: 14, ly: 8, lz: -16, le: 20, px: p.px + 5 }), 'frost') },
  bolt1: { fr: () => mounted('bolt1', { pitch: 3, low: 14 }, {}, (p) => ({ tilt: 2, out: 6, low: 44, rx: 4, ry: -7, rz: 31, re: 0, pitch: -4, bend: -20, twist: -14, faceUp: 46, both: 0, lx: 2, ly: 24, lz: -6, le: 0, pz: p.pz + 12 }), 'lightning') },
  bolt2: { fr: () => mounted('bolt2', { pitch: -2, low: 22 }, {}, (p) => ({ tilt: -66, out: 20, low: 28, rx: -12, ry: -14, rz: 2, re: 30, pitch: 18, bend: 14, twist: -44, faceUp: 12, faceTurn: 34, both: 0, lx: 27, ly: 3, lz: 2, le: 0, pz: p.pz + 6, px: p.px + 6 }), 'lightning') },
  rot1: { fr: () => mounted('rot1', { low: 20, look: -18 }, {}, (p) => ({ tilt: -58, out: 24, low: 28, rx: -4, ry: -12, rz: -14, re: 30, pitch: 16, bend: 26, twist: -38, hunch: 14, faceUp: -10, both: 0, lx: 9, ly: -8, lz: -14, le: 40 }), 'poison') },
  rot2: { fr: () => mounted('rot2', { low: 8, look: 26, roll: 3 }, {}, (p) => ({ tilt: -84, out: 34, low: 28, rx: -14, ry: -12, rz: -8, re: 30, pitch: 4, bend: 2, twist: 52, roll: -6, faceUp: 6, faceTurn: 12, both: 0, lx: 9, ly: 26, lz: 3, le: 0, pz: p.pz + 5 }), 'poison') },
  // the boar falls
  fall1: { fr: fr0('fall', 24) }, fall2: { fr: fr0('fall', 52) }, fall3: { fr: fr0('fall', 92) },
  // the meld being made
  meldA: { fr: () => onFoot('meldA', Q({ pitch: -6, bend: -14, twist: -26, faceUp: 18, rx: 4, ry: -13, rz: 23, re: 16, lx: 14, ly: 12, lz: -10, le: 20, tilt: -10, out: 10, low: 30, lfx: 14, rfx: -12, pz: -3 }), 'flame') },
  meldB: { fr: () => onFoot('meldB', Q({ pitch: 2, bend: 2, twist: 24, faceUp: 6, rx: 22, ry: 2, rz: 8, re: 6, lx: -9, ly: 16, lz: -14, le: 30, tilt: 34, out: 6, low: 30, lfx: 18, lfy: 11, rfx: -13, rfp: 18, pz: -5 }), 'flame') },
  meldC: { fr: () => onFoot('meldC', Q({ ...COCKED, bend: -20, tilt: -26, rz: 24, rx: 0, faceUp: 34 }), 'flame') },
  meldD: { fr: () => onFoot('meldD', Q(STRUCK)) },
  shA: { fr: () => onFoot('shA', Q({ pitch: 4, bend: 8, faceUp: -12, hunch: 6, rx: 6, ry: -18, rz: -20, re: 24, lx: 8, ly: 19, lz: -18, le: 24, ...HANDS })), shade: true, view: 'side' },
  shB: { fr: () => onFoot('shB', Q({ pitch: -4, bend: -8, twist: 16, faceUp: 14, rx: 10, ry: -14, rz: -12, re: 40, lx: 25, ly: 8, lz: 9, le: 10, lfx: 12, rfx: -12, ...HANDS })), shade: true, view: 'side', more: lit('frost', 'handL', 40, 1.9) },
  shC: { fr: () => onFoot('shC', Q({ pitch: 20, bend: 24, hunch: 10, faceUp: -4, rx: 27, ry: -3, rz: -6, re: 4, lx: 27, ly: 5, lz: -6, le: 4, lfx: 15, rfx: -13, rfp: 18, ...HANDS })), shade: true, view: 'side', more: lit('frost', 'both', 40, 1.9) },
  shD: { fr: () => onFoot('shD', Q({ pitch: 24, bend: 30, hunch: 10, faceUp: 4, pz: -10, rx: 21, ry: -10, rz: -20, re: 6, lx: 21, ly: 12, lz: -20, le: 6, lfx: 20, rfx: -13, rfp: 26, ...HANDS })), shade: true, view: 'side', more: lit('fire', 'low', 46, 1.7) },
  // the shade lifts Power's own hammer (Thunder, Avalanche, Blight, Eruption)
  shHam: { fr: () => onFoot('shHam', Q({ ...COCKED, tilt: -78, rz: 12, pz: -2, lfz: 0, lfp: 0, rfz: 0, rfp: 8 })), shade: true, view: 'side', more: (b, M) => { great(b, at3(M.held.grip, M.held.up, 26), M.held.up, norm([0.8, 0, 0.6]), 0.9, 0.5, 60); } },
  shStr: { fr: () => onFoot('shStr', Q({ ...STRUCK, floor: 0, tilt: 104, pz: -10 })), shade: true, view: 'side', more: (b, M) => { great(b, at3(M.held.grip, M.held.up, 28), M.held.up, [0, 0, -1], 1, 0.52, 60); } },
  stand: { fr: () => onFoot('stand', Q({ pitch: -8, bend: -14, faceUp: 20, rx: 6, ry: -20, rz: 4, re: 10, lx: 8, ly: 21, lz: 6, le: 10, tilt: -20, out: 40, low: 30, lfx: 12, rfx: -12 })), view: 'toward' },
  strike: { fr: () => onFoot('strike', Q(STRUCK)), view: 'side' },
  end1: { fr: fr0('death', 24), view: 'toward' }, end2: { fr: fr0('death', 38), view: 'toward' },
  shEnd: { fr: () => onFoot('shEnd', Q({ pitch: 8, bend: 14, faceUp: 6, hunch: 6, rx: 22, ry: -9, rz: -8, re: 10, lx: 22, ly: 9, lz: -8, le: 10, ...HANDS })), shade: true, view: 'toward', more: (b, M) => { b.lamp = { at: at3(M.s.neck, M.s.chest[0], 26), r: 50, k: 1.2, ramp: [1, 2, 3, 4, 5].map((i) => SMOKE7[i]) }; } },
  shS: { fr: () => onFoot('shS', Q({ pitch: -4, bend: -8, faceUp: 6, rx: 8, ry: -20, rz: -2, re: 10, lx: 8, ly: 21, lz: -2, le: 10, lfx: 9, rfx: -9, ...HANDS })), shade: true, view: 'toward' },
  // THINGS ALONE
  hamUp: thing((b) => great(b, [0, 0, 0], norm([0.86, 0, -0.5]), [0, 0, -1], 0.65, 1.0, 88)), hamDown: thing((b) => great(b, [0, 0, 31], norm([0.93, 0.1, -0.36]), [0, 0, -1], 1, 1.0, 88)),
  hamBolt: thing((b) => great(b, [0, 0, 22], [0, 0, -1], norm([1, -0.25, 0]), 1, 1.25, 30, WORD7.lightning)),
  hamMini: thing((b) => great(b, [0, 0, 0], norm([-0.35, 0, 0.94]), [1, 0, 0.2], 0.7, 0.55, 60)),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`met${i}`, thing((b) => { stone(b, [0, 0, 0], [15, 19, 12, 22][i], i, ROCK7, 1, norm([-0.45, 0, 0.9])); b.lamp = { at: [-18, 6, 26], r: 34, k: 1.6, ramp: LAMP5 }; })])),
  ...Object.fromEntries([0, 1, 2, 3].map((i) => [`rock${i}`, thing((b) => { stone(b, [0, 0, [16, 22, 12, 28][i] * 0.7], [16, 22, 12, 28][i], i + 5, ROCK7, 0, [0, 0, 1]); b.lamp = { at: [20, 24, 6], r: 40, k: 1.0, ramp: lampOf('frost') }; })])),
  ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`ice${i}`, thing((b) => ice(b, [5, 9, 13, 8, 16][i], [9, 14, 19, 12, 24][i], [18, 34, 54, 42, 70][i], [0.34, 0, 0.0], i))])),
  iceBig: thing((b) => ice(b, 22, 30, 96, [0.5, 0, 0], 7)), iceStar: thing((b) => { const m = b.stuff({ ramp: ICE7, gain: 1.5, lift: 0.08, gloss: 0.86, shine: 2, edge: true, takes: 1 }); for (let i = 0; i < 15; i++) { const z = 1 - (2 * (i + 0.5)) / 15, a = i * 2.4, q = Math.sqrt(1 - z * z); crystal(b, m, `ice${i}`, [0, 0, 0], [Math.cos(a) * q, Math.sin(a) * q, z], 17 + 11 * hash(i, 1, 36), 4.4, i); } b.lamp = { at: [0, 0, 0], r: 30, k: 1.6, ramp: lampOf('frost'), skip: /^ice/ }; }),
  ...Object.fromEntries([0, 1, 2].map((i) => [`hail${i}`, thing((b) => { stone(b, [0, 0, 0], [6, 9, 13][i], i + 11, ICE7, 0, [0, 0, 1]); b.lamp = { at: [-8, 8, 14], r: 24, k: 0.8, ramp: lampOf('frost') }; })])),
  trapSet: thing((b) => trap(b, 1, 0.1, 0.8)), trapSwell: thing((b) => trap(b, 0.55, 1, 0.95)), trapSmall: thing((b) => trap(b, 1, 0, 0.55)),
  pod: thing((b) => { const m = b.stuff({ ramp: SAC7, gain: 1.2, lift: 0.02, takes: 0, glows: true }), t = b.stuff({ ramp: ROT7, gain: 1.5, lift: 0.1, edge: true }); b.ball('sac', m, [0, 0, 0], [6, 0, 0], [0, 5, 0], [0, 0, 6], 5, 8); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.loft(`t${i}`, t, along([{ p: [Math.cos(a) * 4, Math.sin(a) * 4, -4], x: 1.6, y: 1.6 }, { p: [Math.cos(a) * 7, Math.sin(a) * 7, 2], x: 1.2, y: 1.2 }, { p: [Math.cos(a) * 5, Math.sin(a) * 5, 9], x: 0.2, y: 0.2 }], [0, 0, 1], 5), {}); } }),
  tree0: thing((b) => tree(b, 74, 0.28, 0)), tree1: thing((b) => tree(b, 56, -0.2, 2)), tree2: thing((b) => tree(b, 40, 0.3, 4)), tree3: thing((b) => tree(b, 92, 0.16, 5)),
  core: thing((b) => core(b, 13)),
};
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
for (const [name, a] of Object.entries(A)) {
  if (only && !only.includes(name)) continue;
  const keys: Record<string, V3> = {}, view = EIGHT_VIEW[a.view ?? 'side'], k = a.shade ? K * 2.0 : (a.k ?? K);
  let b: Solid7;
  if (!a.fr) { b = new Solid7(); b.fire = FIRE1; a.more?.(b, null as never, keys); }
  else {
    const fr = a.fr(); b = build(fr, { noTongs: a.shade, veins: a.veins, shade: a.shade || undefined }).b;
    if (a.shade) { for (const q of b.stuffs) { if (q.glows) { q.ramp = ramp7('#ff5c90', '#ff7aa6', '#ff9cc0', '#ffbcd4', '#ffd8e6', '#fff0f6', '#ffffff'); q.lift = 0.3; continue; } q.ramp = q.ramp[0][0] === 0x24 && q.ramp[0][2] === 0x46 ? WISP7 : SMOKE7; q.gloss = undefined; q.edge = false; q.lift = (q.lift ?? 0) - 0.1; if (q.whole) q.whole = 9; } b.glows.length = 0; b.lamp = { at: at3(lerp3(fr.M.s.ribs, fr.M.s.neck, 0.3), fr.M.s.chest[0], 15), r: 40, k: 1.3, ramp: [1, 2, 4, 5, 6].map((i) => SMOKE7[i]) }; }
    a.more?.(b, fr.M, keys); const s = fr.M.s; Object.assign(keys, { handR: s.handR, handL: s.handL, head: s.head, chest: lerp3(s.ribs, s.neck, 0.4), stone: fr.M.held.head, butt: fr.M.held.butt });
  }
  // (its breath is laid on afterwards; a raised fist's anvil horn reads as a finger held up: his shade has none)
  { const nm = b.partNames(); for (const q of b.tris) if (nm[q.g] === 'puff' || (a.shade && nm[q.g] === 'horn')) (q as { p: unknown }).p = [[0, 0, 40], [0, 0, 40], [0, 0, 40]]; }
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, k));
  for (const s of b.stuffs) if (s.whole) s.whole *= k;
  for (const g of b.glows) { g.a = mul(g.a, k); g.b = mul(g.b, k); g.r *= k; }
  if (b.lamp) b.lamp = { ...b.lamp, at: mul(b.lamp.at, k), r: b.lamp.r * k };
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, st = stage(view, ax, ay, { w: W, h: H });
  const px = paint7(b, st, [], W, H, null, null, HOT7).px;
  if (a.fr && !a.shade) edge(px, ENEMY_RIM);
  writeFileSync(`${out}/${name}.png`, encodePng(W, H, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length)));
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([n, p]) => [n, st.at(mul(p, k)).map((v, i) => Math.round(v - (i ? ay : ax)))])) };
}
writeFileSync(J, JSON.stringify(all));
