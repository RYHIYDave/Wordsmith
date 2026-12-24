// THE GLADIATOR, THREE WAYS: the pictures of his page. Him in his other two ways, what his blades sweep, the sand, the thrown sword; and a list of where each lies, for a run
// of the game that sets them among its monsters (godot/scripts/film_gladiator_ways.gd; his page: WS_LAYING=floor2v3_n1, --floor=floor2 --spot=62,70).   npx tsx tools/heroes6_gladiator_ways_stage.ts <dir> [only,these]
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import { add, lerp3, mul, norm } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { G_RIM, stuffsOfThings, sword } from '../src/art/heroes6/gladiator';
import type { GSide } from '../src/art/heroes6/gladiator';
import { png, shot } from './heroes6_gladiator_lib';
import { MOVES, still } from '../src/art/heroes6/gladiator_moves';
import { WC, wayShot } from './heroes6_gladiator_ways_lib';
import type { Way } from './heroes6_gladiator_ways_lib';
import { burst, sand, scr } from './heroes6_gladiator_scene';
import { turnedStage } from '../src/art/warrior_up';
import { G_SIDES } from '../src/art/heroes6/gladiator';

const [dir, onlyArg] = process.argv.slice(2), only = onlyArg ? onlyArg.split(',') : null;
type Item = Record<string, unknown>;
type P2 = readonly [number, number];
const LIT = ['#0f6f94', '#1ca6c4', '#3cdce8', '#8af4f4', '#e4ffff'], DEEP = '#0b3d5c';
const save = (n: string, p: { w: number; h: number; d: Uint8ClampedArray }): string => { writeFileSync(`${dir}/${n}.png`, png(p.w, p.h, p.d)); return `${n}.png`; };
const lay = (n: string, p: Px, foot: P2, more: Item = {}): Item => ({ png: save(n, p), foot, ...more });
const soft = (x: number, y: number, s: number): number => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };
/** The way he looks on the floor, and his left. */
const FWD: Record<string, readonly [P2, P2]> = { side: [[0.7071, -0.7071], [-0.7071, -0.7071]], front: [[1, 0], [0, -1]], toward: [[0.7071, 0.7071], [0.7071, -0.7071]], sideL: [[-0.7071, 0.7071], [0.7071, 0.7071]], frontL: [[0, 1], [1, 0]] };

let n = 0;
/** The shadow under him. */
function shade(nm: string, wide: number, at: P2): Item {
  const sh = new Px(80, 40);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 80; x++) { const r = Math.hypot((x - 40) / wide, (y - 20) / (wide * 0.46)); if (r < 1) sh.set(x, y, r < 0.72 ? 'rgba(14,8,26,0.5)' : 'rgba(14,8,26,0.26)'); }
  return { png: save(`sh${nm}`, sh), foot: [40, 20], at, sort: -14 };
}
/** Him, and his shadow. `echo`: how far he has gone into the light (an earlier place of his, as the eye keeps it). */
function him(way: Way, mv: string, f: number, side: GSide, o: { sweeps?: readonly (readonly ['R' | 'L', number])[]; fire?: number; at?: P2; up?: number; echo?: number; sort?: number; z?: number } = {}): Item[] {
  const p = wayShot(way, mv, f, side, o), nm = `him${n++}`, up = o.up ?? 0;
  if (o.echo) for (let i = 0; i < p.w * p.h; i++) if (p.d[i * 4 + 3]) { const l = 0.3 * p.d[i * 4] + 0.55 * p.d[i * 4 + 1] + 0.15 * p.d[i * 4 + 2], c = [l * 0.35, 40 + l * 0.75, 70 + l * 0.8]; for (let k = 0; k < 3; k++) p.d[i * 4 + k] = p.d[i * 4 + k] * (1 - o.echo) + c[k] * o.echo; }
  return [shade(nm, up > 20 ? 13 : 20, o.at ?? [0, 0]), { png: save(nm, p), foot: [WC.ax, WC.ay], at: o.at ?? [0, 0], up, sort: o.sort ?? 0, z: o.z ?? 0 }];
}
/** Him with sword and shield, as he is. */
function shieldHim(side: GSide, at: P2, run = false): Item[] { const p = shot(run ? MOVES.run : still(), run ? 4 : 0, side); return [shade(`shield_${side}${run ? 'r' : ''}`, 20, at), { png: save(`shield_${side}${run ? 'r' : ''}`, p), foot: [104, 134], at }]; }
const foe = (kind: string, x: number, y: number, more: Item = {}): Item => ({ kind, at: [x, y], ...more });
const B = (x: number, y: number, way: number, size: number, seed: number, up = 28, z = 0): Item => { const p = new Px(120, 120); burst(p, 60, 60, way, size, seed); return lay(`b${n++}`, p, [60, 60], { at: [x, y], sort: 30, up, z }); };
const S = (way: number, spread: number, far: number, many: number, seed: number, more: Item = {}, up = 0.5): Item => lay(`sand${n++}`, sand(300, 180, 150, 110, way, spread, far, many, seed, up), [150, 110], { sort: -8, ...more });

/** THE LONG CUT'S SHEET: what a blade `R` tiles long sweeps over the floor at his breast's height, from `a0` to `a1` degrees to the left of the way he looks. One torn sheet: whole and
 * pale at the blade, dark bars between its strands, rags and tongues where it began; the blade of light itself at its front, white, from the steel's own point to the end. */
function longCut(side: GSide, a0: number, a1: number, R: number, high: number, root: P2, seed: number): { px: Px; foot: P2; tip: P2 } {
  const W = Math.ceil(R * 45.3) * 2 + 60, H = Math.ceil(R * 22.7) * 2 + 120, ax = W / 2, ay = H / 2 + 20, p = new Px(W, H), [f, l] = FWD[side];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = x - ax, dy = y - ay + high, wx = (dx / 32 + dy / 16) / 2, wy = (dy / 16 - dx / 32) / 2, r = Math.hypot(wx, wy);
    if (r < 1 || r > R * 1.02) continue;
    const a = Math.atan2(wx * l[0] + wy * l[1], wx * f[0] + wy * f[1]) * 180 / Math.PI;
    if (a < a0 || a > a1) continue;
    const age = (a1 - a) / (a1 - a0), rim = R * (1 - 0.05 * age - 0.07 * soft(a * 0.16, 3, seed) * (0.3 + age)), inner = 1.5 + (R * 0.66 - 1.5) * Math.pow(age, 0.62) + 0.7 * (soft(a * 0.11, 9, seed) - 0.5);
    if (r > rim || r < inner) continue;
    const q = (r - inner) / (rim - inner), strand = soft(r * 5.2 + a * 0.012, a * 0.035, seed + 1), fine = soft(r * 13, a * 0.07, seed + 2);
    // (rents, long ones that run the way the blade ran: few near it, more the older the sheet is)
    const whole = 0.6 * strand + 0.4 * fine, gone = 0.27 + 0.52 * Math.pow(age, 0.8) + 0.16 * (1 - q) - (q > 0.86 ? 0.3 * (1 - age) : 0);
    if (age > 0.035 && whole < gone - 0.05) continue;
    const edge = whole < gone + 0.045;
    // (its tones run into one another strand by strand, never along a straight line)
    const old = age + (strand - 0.5) * 0.34 + (fine - 0.5) * 0.12, tone = age < 0.03 ? 4 : q > 0.94 && age < 0.6 ? 4 : old < 0.07 ? 4 : old < 0.24 ? 3 : old < 0.54 ? 2 : old < 0.8 ? 1 : 0;
    p.set(x, y, edge ? (age < 0.45 ? LIT[0] : DEEP) : LIT[Math.min(4, tone)]);
  }
  // the blade of light, out of the steel's point
  const t = a1 * Math.PI / 180, wx = R * (Math.cos(t) * f[0] + Math.sin(t) * l[0]), wy = R * (Math.cos(t) * f[1] + Math.sin(t) * l[1]), [sx, sy] = scr(wx, wy), tip: P2 = [ax + sx, ay + sy - high], from: P2 = [ax + root[0], ay + root[1]];
  const d = Math.hypot(tip[0] - from[0], tip[1] - from[1]), u: P2 = [(tip[0] - from[0]) / d, (tip[1] - from[1]) / d], v: P2 = [-u[1], u[0]];
  const at = (k: number, o: number): [number, number] => [from[0] + u[0] * d * k + v[0] * o, from[1] + u[1] * d * k + v[1] * o];
  p.poly([at(0, -5.5), at(0.3, -7.5), at(0.78, -5), at(1, 0), at(0.78, 5), at(0.3, 7.5), at(0, 5.5)], LIT[2]);
  p.poly([at(0, -3.6), at(0.3, -5.2), at(0.78, -3.2), at(0.97, 0), at(0.78, 3.2), at(0.3, 5.2), at(0, 3.6)], LIT[3]);
  p.poly([at(0, -1.6), at(0.4, -2.8), at(0.95, 0), at(0.4, 2.8), at(0, 1.6)], '#ffffff');
  return { px: p, foot: [ax, ay], tip };
}
/** Torn tongues of the crest's fire along a line on his picture, streaming to `way`: his arms, and the blade grown longer. */
function fireLine(p: Px, pts: readonly P2[], wide: number, way: P2, seed: number, thin = false): void {
  for (let s = 0; s < pts.length - 1; s++) {
    const [a, b] = [pts[s], pts[s + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.round(d / (thin ? 3.2 : 5)));
    for (const pass of thin ? [0, 1, 2] : [0, 1]) for (let i = 0; i < m; i++) {
      const u = i / m, k = thin ? 1 - (s + u) / (pts.length - 1) * 0.85 : 1, h = hash(i, s + pass * 7, seed), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, r = wide * k * (1 - pass * 0.3) * (0.55 + 0.6 * h), L = r * (1.4 + 2.2 * hash(i, s, seed + 3)) * (1 - pass * 0.2);
      p.poly([[x - way[1] * r * 0.6, y + way[0] * r * 0.6], [x + way[0] * L, y + way[1] * L], [x + way[1] * r * 0.6, y - way[0] * r * 0.6], [x - way[0] * r * 0.5, y - way[1] * r * 0.5]], (thin ? [LIT[1], LIT[2], LIT[4]] : [LIT[2], LIT[4]])[pass]);
    }
  }
}
/** The coil of the Long Cut with its fire: down both arms into the blade, and the blade longer by `more` dots. */
function coil(step: 1 | 2 | 3, more: number, side: GSide): Item[] {
  const own = him('one', `big_${step}`, 0, side, { fire: [0, 0.45, 0.75, 1][step] }), p = wayShot('one', `big_${step}`, 0, side), st = turnedStage(stage('front', WC.ax, WC.ay, WC), G_SIDES[side]);
  const A = (v: V3): P2 => st.at(v) as unknown as P2, s = p.p.s, w = p.p.blades[0], tip = A(add(w.hilt, mul(w.way, w.long + 1))), base = A(add(w.hilt, mul(w.way, 6))), d = Math.hypot(tip[0] - base[0], tip[1] - base[1]), u: P2 = [(tip[0] - base[0]) / d, (tip[1] - base[1]) / d];
  const fx = new Px(WC.w + 260, WC.h + 160), sh = (q: P2): P2 => [q[0] + 200, q[1] + 140];
  // the blade burns from the guard on, and the light goes on past the steel: torn tongues along its upper edge, all streaming to the point, a white core in it
  const E = sh([tip[0] + u[0] * more, tip[1] + u[1] * more]), O = sh(base), long = Math.hypot(E[0] - O[0], E[1] - O[1]), wd = 4.4 + step * 1.5, v: P2 = u[0] < 0 ? [-u[1], u[0]] : [u[1], -u[0]];
  for (let y = 0; y < fx.h; y++) for (let x = 0; x < fx.w; x++) {
    const dx = x - O[0], dy = y - O[1], t = (dx * u[0] + dy * u[1]) / long, o = dx * v[0] + dy * v[1];
    if (t < 0 || t > 1.02) continue;
    const taper = Math.min(1, 0.45 + t * 3) * Math.pow(Math.max(0, 1 - t), 0.55) * 1.25, body = wd * taper, lick = body * (0.35 + 2.1 * Math.pow(soft(t * long * 0.085 - Math.abs(o) * 0.16, step, 31), 1.6)), far = o * (v[1] < 0 ? 1 : -1) > 0 ? lick : body * 0.62;
    const k = Math.abs(o) / Math.max(0.6, far);
    if (k > 1) continue;
    fx.set(x, y, k > 0.86 ? LIT[1] : k > 0.6 ? LIT[2] : Math.abs(o) < body * 0.24 ? '#ffffff' : k > 0.34 ? LIT[3] : LIT[4]);
  }
  const arms = new Px(WC.w, WC.h);
  for (const [a, b, c, k] of [[s.shoulderR, s.elbowR, s.handR, 1], [s.shoulderL, s.elbowL, s.handL, 2]] as const) fireLine(arms, [A(lerp3(a, b, 0.6)), A(b), A(c)], 1.4 + step * 1.05, [-0.7, -0.72], 60 + k + step * 5);
  return [lay(`coilfx${step}`, fx, [WC.ax + 200, WC.ay + 140], { sort: 3 }), ...own, lay(`coilarms${step}`, arms, [WC.ax, WC.ay], { sort: 2 })];
}
/** A short sword alone, turning in the air: its hilt's middle at (40, 40). */
function swordAlone(way: V3, edge: V3): Px {
  const size = { w: 80, h: 80 }, st = stage('front', 40, 40, size), b = new Solid7(), m = stuffsOfThings(b), w = norm(way);
  sword(b, { hilt: mul(w, -9), way: w, edge, long: 21, hand: 'L' }, m as never);
  return paint7(b, st, [], 80, 80, G_RIM).px;
}
/** A long torn streak between two points of the picture, bowed: whole and pale toward its end, rags where it began, dark bars between its strands, both ends pointed. */
function streak(p: Px, a: P2, b: P2, wide: number, bow: number, seed: number): void {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    // (its bow is up the picture: a point's place along the line is found again once the bow is taken off)
    const t = Math.abs(u[0]) > 0.3 ? (x - a[0]) / (b[0] - a[0]) : (y - a[1]) / (b[1] - a[1]);
    if (t < 0 || t > 1) continue;
    const cx = a[0] + (b[0] - a[0]) * t + (Math.abs(u[0]) > 0.3 ? 0 : bow * Math.sin(Math.PI * t)), cy = a[1] + (b[1] - a[1]) * t - (Math.abs(u[0]) > 0.3 ? bow * Math.sin(Math.PI * t) : 0), slope = Math.abs(u[0]) > 0.3 ? Math.abs((b[1] - a[1]) - bow * Math.PI * Math.cos(Math.PI * t)) / Math.abs(b[0] - a[0]) : 0;
    const off = (Math.abs(u[0]) > 0.3 ? y - cy : x - cx) / Math.sqrt(1 + slope * slope), w = wide * Math.min(1, 0.3 + t * 1.1) * Math.min(1, (1 - t) * L / (wide * 1.5)), o = off / Math.max(0.5, w);
    if (Math.abs(o) > 1) continue;
    const age = 1 - t, strand = soft(o * 3.1 + 7, t * L * 0.03, seed), fine = soft(o * 6 + 3, t * L * 0.06, seed + 1), whole = 0.6 * strand + 0.4 * fine, gone = 0.2 + 0.46 * age - (Math.abs(o) < 0.25 ? 0.16 : 0);
    if (whole < gone - 0.05) continue;
    const old = age + (strand - 0.5) * 0.4 + Math.abs(o) * 0.22;
    p.set(x, y, whole < gone + 0.03 ? (age < 0.5 ? LIT[0] : DEEP) : LIT[old < 0.2 ? 4 : old < 0.42 ? 3 : old < 0.72 ? 2 : 1]);
  }
}

// ------------------------------------------------------------------------------------------------------------------------------------------------------
const F1 = process.env.F1 ?? 'cultist', F2 = process.env.F2 ?? 'cultist';
const scenes: Item[] = [];
const sc = (out: string, make: () => { items: Item[]; foes?: Item[]; lean?: P2 }): void => { if (only && !only.includes(out)) return; n = scenes.length * 1000 + (only ? 500 : 0); const m = make(); scenes.push({ out: `${out}.png`, foes: [], lean: [0, 0], ...m }); };
/** A place by the way he looks: `a` tiles before him, `b` to his left. */
const on = (side: GSide, a: number, b: number): P2 => { const [f, l] = FWD[side]; return [f[0] * a + l[0] * b, f[1] * a + l[1] * b]; };

// THE THREE OF HIM, before and behind, side by side
const GAP = 1.4, at3 = (i: number): P2 => [(i - 1) * GAP, -(i - 1) * GAP];
sc('before', () => ({ items: [...shieldHim('front', at3(0)), ...shieldHim('side', at3(1)), ...shieldHim('side', at3(2), true)] }));
sc('now', () => ({ items: [...him('shield', 'rest', 0, 'front', { at: at3(0) }), ...him('shield', 'rest', 0, 'side', { at: at3(1) }), ...him('shield', 'run', 4, 'side', { at: at3(2) })] }));
sc('three_front', () => ({ items: [...him('shield', 'rest', 0, 'front', { at: at3(0) }), ...him('one', 'rest', 0, 'front', { at: at3(1) }), ...him('two', 'rest', 0, 'front', { at: at3(2) })] }));
sc('three_back', () => ({ items: [...him('shield', 'rest', 0, 'backL', { at: at3(0) }), ...him('one', 'rest', 0, 'backL', { at: at3(1) }), ...him('two', 'rest', 0, 'backL', { at: at3(2) })] }));

// ONE SWORD
sc('o_tap1', () => ({ items: [...him('one', 'tap1', 8.4, 'side'), S(Math.PI, 1.6, 56, 34, 5, { at: on('side', -0.5, 0) }), B(...on('side', 2.3, 0), 0, 20, 4, 36)], foes: [foe(F1, ...on('side', 2.15, 0), { turn: 12, up: 2 }), foe(F2, ...on('side', 3.1, 0.9)), foe(F1, ...on('side', 3.4, -0.9))] }));
sc('o_tap2', () => ({ items: [...him('one', 'tap2', 9.5, 'side', { sweeps: [['R', 2.5]] }), S(Math.PI, 1.4, 40, 22, 6, { at: on('side', -0.4, 0) }), B(...on('side', 1.75, -0.3), 0.9, 22, 7, 32)], foes: [foe(F1, ...on('side', 1.75, -0.3), { turn: 34, up: 4 }), foe(F2, ...on('side', 3.0, 0.8)), foe(F1, ...on('side', 3.2, -0.8))] }));
sc('o_tap3', () => ({ items: [...him('one', 'tap3', 10, 'side', { sweeps: [['R', 1.8]] }), S(0, 6.3, 62, 44, 11, {}, 0.4), B(...on('side', 1.6, 0.3), -0.8, 26, 9, 30)], foes: [foe(F1, ...on('side', 1.95, 0.5), { turn: 24, up: 8 }), foe(F2, ...on('side', 0.5, 2.1), { turn: -26, up: 12 }), foe(F1, ...on('side', -1.9, 1.0), { turn: -48, up: 14 }), foe(F2, ...on('side', -1.6, -1.4), { turn: -70, up: 8 }), foe(F1, ...on('side', 0.9, -1.9), { turn: 58, up: 6 })] }));
const LINE: readonly P2[] = [[1.5, 0.15], [2.3, -0.3], [3.0, 0.35], [3.8, -0.2], [4.5, 0.25]];
sc('o_hold1', () => ({ items: him('one', 'hold', 5, 'side', { fire: 1 }), foes: [foe(F1, ...on('side', 2.0, 0.1))] }));
sc('o_hold2', () => {
  const p = new Px(460, 160); streak(p, [104, 96], [384, 90], 13, 6, 5);
  return { items: [...him('one', 'hold', 12.2, 'side', { fire: 1, sweeps: [['R', 2.4]], at: on('side', 2.2, 0) }), lay('ostreak', p, [350, 122], { at: on('side', 2.2, 0), sort: -2 }), S(Math.PI, 0.8, 130, 60, 21, { at: on('side', 2.2, 0) }, 0.3), ...LINE.map(([a, b], i) => B(...on('side', a - 3.1, b), 0.2 * (i % 2 ? 1 : -1), 13 + i * 1.5, 30 + i, 34))], foes: LINE.map(([a, b], i) => foe(i % 2 ? F2 : F1, ...on('side', a - 3.1, b + (b > 0 ? 0.35 : -0.35)), { turn: 6 + i * 3 })), lean: [0, 0] };
});
sc('o_hold3', () => ({ items: [...him('one', 'hold', 30, 'side', { fire: 0, at: on('side', 1.3, 0) }), ...LINE.map(([a, b], i) => B(...on('side', a * 0.88 - 3.6, b * 1.9), -1.57, 22, 140 + i, 22 + [32, 86, 50, 90, 26][i] * 0.6)), (() => { const q = new Px(420, 60); streak(q, [130, 34], [392, 28], 5.5, 3, 44); return lay('cutline', q, [392, 60], { at: on('side', 0.75, 0), sort: -4 }); })(), ...LINE.map(([a, b], i) => S(0, 6.3, 30, 20, 130 + i, { at: on('side', a * 0.88 - 3.6, b * 1.9) }, 0.8))], foes: LINE.map(([a, b], i) => foe(i % 2 ? F2 : F1, ...on('side', a * 0.88 - 3.6, b * 1.9), { up: [32, 86, 50, 90, 26][i], turn: [-62, 34, -118, 58, -30][i] })) }));
([[1, 34], [2, 62], [3, 96]] as const).forEach(([s, more]) => sc(`o_big${s}`, () => ({ items: [...coil(s, more, 'front'), S(0, 6.3, 26 + 18 * s, 10 + 14 * s, 50 + s, {}, 0.3)], foes: [foe(F1, 4.4, 0.3), foe(F2, 4.9, -1.2)] })));
sc('o_go', () => {
  const f = 10.4, side: GSide = 'side', p = wayShot('one', 'big_go', f, side), st = turnedStage(stage('front', WC.ax, WC.ay, WC), G_SIDES[side]), w = p.p.blades[0], tip = st.at(add(w.hilt, mul(w.way, w.long - 3))) as unknown as P2;
  const cut = longCut(side, -92, 47, 7, 34, [tip[0] - WC.ax, tip[1] - WC.ay], 12);
  // (whom the blade has passed flies the way it went, the longer ago the further; whom it has not reached still stands)
  const G: readonly (readonly [number, number])[] = [[-78, 4.2], [-66, 6.1], [-54, 3.0], [-44, 5.2], [-30, 6.5], [-24, 3.8], [-8, 5.4], [2, 2.7], [10, 6.3], [22, 4.2], [33, 5.9]], stay: readonly (readonly [number, number])[] = [[60, 4.6], [68, 6.0], [80, 5.0], [58, 6.7]];
  const pt = (a: number, r: number): P2 => on(side, Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r);
  return { items: [...him('one', 'big_go', f, side, { fire: 1 }), lay('longcut', cut.px, cut.foot, { sort: -1, under: true }), S(Math.PI, 2.6, 110, 70, 77, { at: on(side, -0.4, 0) }, 0.45), ...G.map(([a, r], i) => B(...pt(a + 3, r), -a * Math.PI / 180 - 1.4, 17 + (i % 3) * 4, 80 + i, 34))],
    foes: [...G.map(([a, r], i) => { const ago = (47 - a) / 139; return foe(i % 3 === 1 ? F2 : F1, ...pt(a + 6 + ago * 13, r + ago * 0.5), { up: 10 + 52 * Math.sin(Math.PI * Math.min(0.62, ago)), turn: -(18 + ago * 150) }); }), ...stay.map(([a, r], i) => foe(i % 2 ? F2 : F1, ...pt(a, r)))], lean: [190, -10] };
});

// TWO SWORDS
sc('t_tap1', () => ({ items: [...him('two', 'tap1', 6.2, 'side', { sweeps: [['R', 2], ['L', 2]] }), B(...on('side', 1.7, 0.1), 0, 20, 14, 34)], foes: [foe(F1, ...on('side', 1.75, 0.1), { turn: 20, up: 4 }), foe(F2, ...on('side', 2.9, 0.9)), foe(F1, ...on('side', 3.0, -0.8))] }));
sc('t_tap2', () => ({ items: [...him('two', 'tap2', 7.4, 'toward', { sweeps: [['R', 3], ['L', 3]] }), B(...on('toward', 1.0, 1.0), -0.2, 20, 15, 28), B(...on('toward', 1.0, -1.0), 3.3, 20, 16, 48)], foes: [foe(F1, ...on('toward', 1.1, 1.5), { turn: 32, up: 10 }), foe(F2, ...on('toward', 1.1, -1.5), { turn: -34, up: 14 })] }));
sc('t_tap3', () => ({ items: [...him('two', 'tap3', 8, 'side', { sweeps: [['R', 1.1], ['L', 1.1]] }), S(0, 6.3, 40, 26, 13, {}, 0.3), B(...on('side', 1.25, 0.6), -0.5, 20, 17, 46), B(...on('side', -1.3, -0.4), 2.8, 20, 18, 26)], foes: [foe(F1, ...on('side', 1.75, 0.7), { turn: 34, up: 14 }), foe(F2, ...on('side', -1.8, -0.5), { turn: -40, up: 8 }), foe(F1, ...on('side', 0.2, 2.2), { turn: 22, up: 6 }), foe(F2, ...on('side', 1.7, -1.6))] }));
const RINGS: readonly P2[] = [[1.5, 0.3], [0.2, 1.7], [-1.4, 0.9], [-1.2, -1.0], [0.5, -1.7], [1.7, -1.1]];
const flying = (k: number): Item[] => { const [x, y, az, el] = ([[17, 128, 40, 60], [18, 168, 150, 16], [10, 150, 60, 30], [6, 112, -20, 60]] as const)[k], w: V3 = [Math.cos(el * 0.01745) * Math.cos(az * 0.01745), Math.cos(el * 0.01745) * Math.sin(az * 0.01745), Math.sin(el * 0.01745)]; return [lay(`sw${n++}`, swordAlone(w, [w[1], -w[0], 0.2]), [40, 40], { up: y, shift: [x, 0], z: 40 })]; };
sc('t_hold1', () => {
  const p = new Px(120, 200); streak(p, [60, 104], [60, 34], 4, 4, 8);
  return { items: [...him('two', 'hold', 9, 'front', { fire: 1 }), lay('swtrail', p, [60, 190], { shift: [13, 0], z: 39 }), ...flying(1), ...flying(0)], foes: RINGS.map(([x, y], i) => foe(i % 2 ? F2 : F1, x * 1.2, y * 1.2)) };
});
sc('t_hold2', () => ({ items: [...him('two', 'hold', 25, 'front', { fire: 1, sweeps: [['R', 7]] }), ...flying(2), S(0, 6.3, 70, 46, 23, {}, 0.4), ...RINGS.slice(0, 4).map(([x, y], i) => B(x * 0.95, y * 0.95, i * 1.6, 15, 90 + i, 24))], foes: RINGS.map(([x, y], i) => foe(i % 2 ? F2 : F1, x * 1.15, y * 1.15, { turn: (scr(x, y)[0] > 0 ? 1 : -1) * (14 + 5 * i), up: 4 + i * 2 })) }));
sc('t_hold3', () => ({ items: [...him('two', 'hold', 47, 'front', { fire: 0, sweeps: [['R', 2.8], ['L', 2.8]] }), S(0, 6.3, 108, 80, 24, {}, 0.8), ...RINGS.map(([x, y], i) => B(x * 1.1, y * 1.1, Math.atan2(scr(x, y)[1], scr(x, y)[0]), 18, 95 + i, 34))], foes: RINGS.map(([x, y], i) => foe(i % 2 ? F2 : F1, x * 1.22, y * 1.22, { turn: (scr(x, y)[0] > 0 ? 1 : -1) * (52 + 17 * i), up: 26 + ((i * 23) % 40) })) }));
([1, 2, 3] as const).forEach((s) => sc(`t_big${s}`, () => ({ items: [...him('two', `big_${s}`, 0, 'front', { fire: s / 3 }), S(Math.PI * 1.1, 2.4, 20 + 20 * s, 8 + 14 * s, 60 + s, { at: [-0.3, 0] }, 0.3)], foes: [foe(F1, 1.0, -1.35), foe(F2, 2.6, -0.85)] })));
sc('t_go', () => {
  // eight of them, out along the far row and home along the near one; he goes from shoulder to shoulder
  const T: readonly P2[] = [[2.3, 0.9], [3.7, 1.5], [5.2, 1.75], [6.7, 1.2], [6.9, -0.6], [5.5, -1.45], [4.0, -1.6], [2.5, -1.25]].map(([a, b]) => on('side', a, b));
  const HEAD = 52, sp = (q: P2, up: number): P2 => { const [a, b] = scr(q[0], q[1]); return [a, b - up]; };
  const W = 760, H = 460, p = new Px(W, H), O: P2 = [110, 260], put = (a: P2, b: P2, bow: number, wide: number, seed: number): void => streak(p, [O[0] + a[0], O[1] + a[1]], [O[0] + b[0], O[1] + b[1]], wide, bow, seed);
  const home = on('side', 0.55, -1.0);
  put([14, -20], sp(T[0], HEAD + 26), 12, 6, 1);
  for (let i = 0; i < 7; i++) put(sp(T[i], HEAD + 22), sp(T[i + 1], HEAD + 22), 24, 5.5, 2 + i);
  put(sp(T[7], HEAD + 22), sp(home, 34), 30, 7, 12);
  const down = (q: P2, seed: number): Item[] => [-0.62, 0.62].map((o, i) => { const [f] = FWD.side, l = [f[1], f[0]]; void f; return B(q[0] + (seed > 105 ? -1 : 1) * 0.35, q[1] - (seed > 105 ? -1 : 1) * 0.35 + l[1] * o * 0.4, i ? 0.6 : 2.5, 18, seed + i, HEAD - 16, 23); });
  return { items: [
    ...him('two', 'up', 6, 'side', { fire: 1, sweeps: [['R', 2], ['L', 2]], at: on('side', 1.45, 0.75), up: 8, z: 22 }),
    ...him('two', 'cut', 5.4, 'side', { fire: 1, sweeps: [['R', 3], ['L', 3]], at: T[1], up: HEAD, z: 22 }),
    ...him('two', 'leap', 5, 'side', { fire: 1, sweeps: [['R', 2], ['L', 2]], at: on('side', 6.0, 1.5), up: HEAD + 16, z: 22 }),
    ...him('two', 'cut', 5.4, 'sideL', { fire: 1, sweeps: [['R', 3], ['L', 3]], at: T[5], up: HEAD, z: 22 }),
    ...him('two', 'home', 11, 'side', { fire: 0.4, at: home, z: 22 }),
    lay('over', p, O, { z: 20, sortz: true }), S(0, 6.3, 70, 50, 66, { at: home }, 0.4),
    ...down(T[1], 101), ...down(T[5], 111), ...[0, 2, 3, 4, 6, 7].map((i) => B(...T[i], i, 17, 120 + i, HEAD - 10))],
  foes: T.map(([x, y], i) => foe(i % 3 === 1 ? F2 : F1, x, y, i === 1 || i === 5 ? { turn: 4, up: 0 } : { turn: (i < 4 ? -1 : 1) * (22 + (i * 13) % 30), up: 3 + (i % 3) * 4 })), lean: [215, 0] };
});
writeFileSync(`${dir}/scenes.json`, JSON.stringify(scenes));
console.log(scenes.length, 'scenes');
