// THE GLADIATOR IN THE GAME'S OWN VIEW, for his pages: his pictures with what his blows sweep, the sand he throws, his shield in flight; and a list of where each
// lies, for a run of the game that sets them among its monsters.   npx tsx tools/heroes6_gladiator_scene.ts <dir>
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { MOVES, still } from '../src/art/heroes6/gladiator_moves';
import type { GMove } from '../src/art/heroes6/gladiator_moves';
import { Solid7, paint7, ramp7 } from '../src/art/anew_solid';
import { shieldAlone } from '../src/art/heroes6/gladiator';
import type { Arms, GSide } from '../src/art/heroes6/gladiator';
import { hash } from '../src/art/kit';
import { stage } from '../src/art/skin';
import { png, shot } from './heroes6_gladiator_lib';
void Solid7; void paint7; void ramp7; void stage;

// (another tool that takes the sand and the flight from here writes nothing)
const OWN = (process.argv[1] ?? '').includes('_scene'), dir = process.argv[2];
const SANDS = ['#5e4e56', '#82695f', '#a68a72', '#c8ac88', '#e6d2ac'], LIT = ['#1486ac', '#28c2dc', '#7af0f2', '#e4ffff'];
const SIDE_WAY: Record<string, readonly [number, number]> = { front: [1, 0], toward: [1, 1], frontL: [0, 1], sideL: [-1, 1], backL: [-1, 0], away: [-1, -1], back: [0, -1], side: [1, -1] };
/** Flat pieces with torn edges. */
function shard(p: Px, x: number, y: number, r: number, way: number, long: number, c: string, n: number): void {
  const k = 5 + (n % 3), P: [number, number][] = Array.from({ length: k }, (_, i) => { const a = (i / k) * Math.PI * 2, q = r * (0.6 + 0.6 * hash(n, i, 3)), u = Math.cos(a) * q * long, v = Math.sin(a) * q; return [x + u * Math.cos(way) - v * Math.sin(way), y + (u * Math.sin(way) + v * Math.cos(way)) * 0.7]; });
  p.poly(P, c);
}
/** Sand flung from (0,0) round `way` (radians on the picture), `spread` wide, up to `far` dots. */
export function sand(w: number, h: number, ax: number, ay: number, way: number, spread: number, far: number, n: number, seed: number, up = 0.5): Px {
  const p = new Px(w, h), whole = spread > 6;
  // (a soft hill and dale of numbers between 0 and 1)
  const soft = (x: number, y: number, s: number): number => {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b;
  };
  // (thrown sand: one thin sheet flung low over the floor from where the heel tore, whole near its root, torn into tongues and holes further out, grains past its edge; it stands a few dots high and is lit along its upper lip)
  const cut = (dx: number, dy: number): number => {
    const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    let off = a - way; while (off > Math.PI) off -= 2 * Math.PI; while (off < -Math.PI) off += 2 * Math.PI;
    const side = whole ? 0 : Math.abs(off) / (spread / 2);
    if (side >= 1 || r < 5) return -1;
    const ca = Math.cos(a) * 2.6 + 9, sa = Math.sin(a) * 2.6 + 9, reach = far * (0.42 + 0.58 * soft(ca * 1.3, sa * 1.3, seed)) * (1 - 0.5 * side * side), t = r / reach;
    if (t >= 1) return -1;
    const torn = 0.6 * soft(ca * 3.2 + r * 0.02, sa * 3.2 + r * 0.05, seed + 3) + 0.4 * soft(dx * 0.16, dy * 0.3, seed + 5);
    return torn - (0.16 + 0.62 * Math.pow(t, 1.3) + 0.22 * side * side * side);
  };
  const thick = Math.min(1, n / 50), lift = (3 + 5 * up) * (0.6 + 0.5 * thick);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x - ax, dy = (y - ay) / 0.5, c = cut(dx, dy);
    if (c < 0) continue;
    const t = Math.hypot(dx, dy) / far, rise = Math.round(lift * Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.12)) * Math.min(1, c * 5));
    for (let k = 0; k <= Math.min(rise, 2); k++) if (y - rise + k >= 0) p.set(x, y - rise + k, SANDS[c > 0.2 ? 2 : c > 0.07 ? 1 : cut(dx, dy - 4) < 0 ? 3 : 1]);
  }
  for (let i = 0; i < n * 3; i++) {
    const a = way + (hash(i, seed, 11) - 0.5) * spread, r = far * (0.35 + 0.85 * Math.sqrt(hash(i, seed, 12))), x = Math.round(ax + Math.cos(a) * r), y = Math.round(ay + Math.sin(a) * r * 0.5 - lift * hash(i, seed, 13) * 0.8);
    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) p.set(x, y, SANDS[1 + Math.floor(hash(i, seed, 14) * 3)]);
  }
  return p;
}
/** A blow's burst: torn splinters of light, a few, long and short, never a star. */
export function burst(p: Px, x: number, y: number, way: number, size: number, seed: number): void {
  for (let i = 0; i < 9; i++) {
    const a = way + (hash(i, seed, 1) - 0.5) * 2.6, d = size * (0.2 + 0.5 * hash(i, seed, 2)), l = size * (0.3 + 0.7 * hash(i, seed, 3));
    const c = LIT[1 + (i % 3)], X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d * 0.8, t = 0.8 + 1.4 * hash(i, seed, 4);
    p.poly([[X, Y - t], [X + Math.cos(a) * l, Y + Math.sin(a) * l * 0.8], [X, Y + t]], c);
  }
  shard(p, x, y, size * 0.28, way, 1.5, LIT[3], seed);
}
/** The shield's flight: it hops from one to the next in low arcs, a broad torn sheet behind it that is whole and pale at the shield and rags where it began; and
 * the shield itself again and again along it, as the eye keeps it. */
export function flight(w: number, h: number, ax: number, ay: number, pts: readonly (readonly [number, number])[], stop: number, seed = 3, again = true): { px: Px; end: readonly [number, number] } {
  const p = new Px(w, h), n = pts.length - 1, total = n - 1 + stop, line: [number, number][] = [];
  const at = (u: number): [number, number] => { const i = Math.min(n - 1, Math.floor(u)), k = u - i, [x0, y0] = pts[i], [x1, y1] = pts[i + 1], hop = (i ? 17 : 5) * Math.sin(k * Math.PI); return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - hop]; };
  const M = Math.round(total * 26);
  for (let i = 0; i <= M; i++) line.push(at((i / M) * total));
  const NS = 7;
  for (let i = 0; i < M; i++) {
    const age = 1 - i / M, [x0, y0] = line[i], [x1, y1] = line[i + 1], wide = 6.4 - 2.6 * age;
    for (let s = 0; s < NS; s++) {
      const o0 = ((s / NS) * 2 - 1) * wide, o1 = (((s + 1) / NS) * 2 - 1) * wide, mid = Math.abs(s - 3);
      if (hash(Math.floor(i / 5 + s * 0.4), s, seed) < 0.12 + age * 0.62 - (mid === 0 ? 0.25 : 0)) continue;
      const c = age < 0.12 && mid < 3 ? LIT[3] : mid === 0 ? (age < 0.6 ? LIT[3] : LIT[2]) : mid === 1 ? LIT[2] : mid === 2 ? LIT[age < 0.5 ? 2 : 1] : LIT[age < 0.5 ? 1 : 0];
      // (the sheet lies as the disc lies: flat, so its width is up and down the picture and half as much along it)
      p.poly([[ax + x0 + o0 * 0.35, ay + y0 + o0 * 0.75], [ax + x1 + o0 * 0.35, ay + y1 + o0 * 0.75], [ax + x1 + o1 * 0.35, ay + y1 + o1 * 0.75], [ax + x0 + o1 * 0.35, ay + y0 + o1 * 0.75]], c);
    }
  }
  if (again) for (let i = 0; i < n; i++) {
    const u = i + 0.52;
    if (u > total - 0.3) break;
    const [x, y] = at(u), s = shieldAlone([0.5 * Math.cos(i * 2.1), 0.5 * Math.sin(i * 2.1), 0.8], i * 0.37);
    for (let yy = 0; yy < 60; yy++) for (let xx = 0; xx < 60; xx++) { const k = (yy * 60 + xx) * 4; if (s.d[k + 3]) { const X = Math.round(ax + x) + xx - 30, Y = Math.round(ay + y) + yy - 30; if (X >= 0 && Y >= 0 && X < w && Y < h ) p.d.set(s.d.subarray(k, k + 4), (Y * w + X) * 4); } }
  }
  return { px: p, end: at(total) };
}
const save = (name: string, p: { w: number; h: number; d: Uint8ClampedArray }): string => { if (OWN) writeFileSync(`${dir}/${name}.png`, png(p.w, p.h, p.d)); return `${name}.png`; };
type Item = Record<string, unknown>;
/** Him in a picture of a move. */
export function him(name: string, mv: string, f: number, side: GSide, o: { sweeps?: readonly (readonly ['R' | 'L' | 'S', number])[]; fire?: number; arms?: Arms; at?: readonly [number, number] } = {}): Item {
  if (!OWN) return {};
  let m: GMove = mv === 'rest' ? still(o.arms === 'two' ? { lhx: 8, lhy: 8, lhz: -4, le: -20, sAz: 40 } : {}) : MOVES[mv];
  if (o.fire !== undefined) m = { ...m, keys: m.keys.map((k) => ({ ...k, p: { ...k.p, fire: o.fire } })) };
  const p = shot(m, f, side, { arms: o.arms ?? 'shield' }, undefined as unknown as null, o.sweeps ?? []);
  return { png: save(name, p), foot: [104, 134], at: o.at ?? [0, 0] };
}
const lay = (name: string, p: Px, foot: readonly [number, number], more: Item = {}): Item => ({ png: save(name, p), foot, ...more });
const W2 = 32, H2 = 16, scr = (x: number, y: number): readonly [number, number] => [(x - y) * W2, (x + y) * H2];
void SIDE_WAY;
export { W2, H2, scr, lay, save };

// ------------------------------------------------------------------------------------------------------------------------------------------------------
const P = process.argv[3] ?? 'floor11', F1 = 'hushed', F2 = 'hound';
const scenes: Item[] = [];
const sc = (out: string, items: Item[], foes: Item[], more: Item = {}): void => { if (OWN) scenes.push({ place: P, out: `${out}.png`, items, foes, ...more }); };
const foe = (kind: string, x: number, y: number, more: Item = {}): Item => ({ kind, at: [x, y], ...more });
const B = (n: string, x: number, y: number, way: number, size: number, seed: number, sort = 30): Item => { const p = new Px(120, 120); burst(p, 60, 60, way, size, seed); return lay(n, p, [60, 60], { at: [x, y], sort, up: 26 }); };

// the tap: from the side, toward the right of the screen (his `side`: world (1,-1))
sc('tap1', [him('t1', 'tap1', 5, 'side', { sweeps: [['R', 1.4]] }), lay('d1', sand(140, 80, 70, 50, Math.PI, 1.6, 40, 26, 5), [70, 50], { at: [-0.3, 0.2], sort: 6 }), B('b1', 1.28, -1.28, 0, 24, 4)], [foe(F1, 1.35, -1.35, { turn: 9 }), foe(F2, 3.2, -1.8), foe(F1, 2.7, -3.6)]);
sc('tap2', [him('t2', 'tap2', 5.5, 'side', { sweeps: [['S', 2.4]] }), B('b2', 0.8, -0.8, 0.5, 26, 7)], [foe(F1, 0.85, -0.85, { turn: 24, up: 3 }), foe(F2, 3.2, -1.8), foe(F1, 2.7, -3.6)]);
sc('tap3', [him('t3', 'tap3', 8.6, 'side', { sweeps: [['R', 3.2]] }), lay('d3', sand(160, 100, 80, 60, 0, 6.3, 46, 34, 11), [80, 60], { sort: -6 }), B('b3', 1.05, -0.85, 0.7, 24, 9)], [foe(F1, 1.15, -0.95, { turn: 32, up: 6 }), foe(F2, 0.5, 1.7, { turn: -14, up: 4 }), foe(F1, -1.2, 1.4, { turn: -20, up: 4 }), foe(F1, 3.2, -2.8)]);
// the hold
sc('hold1', [him('h1', 'hold', 7.4, 'front', { fire: 1, sweeps: [['S', 1.5]] }), lay('dh', sand(260, 180, 130, 110, -Math.PI / 2, 6.3, 100, 70, 21, 0.8), [130, 110], { sort: -8 })], [foe(F1, 1.2, 0.3, { up: 34, turn: 24 }), foe(F1, -0.4, 1.4, { up: 42, turn: -30 }), foe(F2, 1.0, -1.2, { up: 30, turn: 40 }), foe(F1, -1.4, -0.4, { up: 38, turn: -16 }), foe(F2, 0.3, 2.1, { up: 20, turn: -20 })]);
sc('hold2', [him('h2', 'hold', 21.5, 'front', { fire: 1, sweeps: [['R', 3.4]] })], [foe(F1, 1.3, 0.4, { up: 78, turn: 74 }), foe(F1, -0.5, 1.5, { up: 88, turn: -64 }), foe(F2, 1.1, -1.3, { up: 82, turn: 120 }), foe(F1, -1.5, -0.4, { up: 92, turn: -80 }), foe(F2, 0.3, 2.2, { up: 66, turn: -40 })]);
sc('hold3', [him('h3', 'hold_on', 0, 'front', { fire: 0 }), lay('dh3', sand(260, 180, 130, 110, 0, 6.3, 105, 50, 31, 0.25), [130, 110], { sort: -10 })], [foe(F1, 2.0, 0.6, { up: 3, turn: 92 }), foe(F1, -0.9, 2.2, { up: 5, turn: -88 }), foe(F2, 1.6, -2.0, { up: 26, turn: 168 }), foe(F1, -2.2, -0.7, { up: 14, turn: -120 }), foe(F2, 0.4, 3.2, { turn: 176, up: 12 })]);
// the roll, four pictures along its way
sc('roll', [0, 3, 6, 11].map((f, i) => him(`r${i}`, 'roll', f, 'side', { at: [i * 1.05 - 1.6, -(i * 1.05 - 1.6)] })).concat([lay('dr', sand(200, 80, 100, 50, Math.PI, 1.2, 80, 30, 41, 0.2), [100, 50], { at: [0.6, -0.6], sort: 4 })]), []);
// the discus: its three rounds, then let go
for (const [n, f] of [[1, 12], [2, 12], [3, 6]] as const) sc(`big${n}`, [him(`g${n}`, `big_${n}`, f, 'front', { fire: n / 3, sweeps: [['S', [0, 4, 6, 4][n]], ['R', [0, 2, 3, 2.4][n]]] }), lay(`dg${n}`, sand(260, 160, 130, 90, 0, 6.3, [0, 40, 66, 100][n], [0, 16, 40, 80][n], 50 + n, 0.35), [130, 90], { sort: -8 })], [foe(F1, 4.6, 0.2), foe(F1, 5.2, -1.4), foe(F2, 4.4, 1.8)]);
{
  // (his foes, in the order it leaps: out along the upper ones, back along the lower)
  const T: readonly (readonly [number, number])[] = [[2.6, -3.4], [4.0, -4.7], [5.9, -5.4], [7.4, -4.1], [7.7, -1.9], [6.4, -0.5], [4.7, 0.1], [3.0, 0.7]];
  const K = [F1, F1, F2, F1, F1, F2, F1, F1], up = 26, own = [56, -40] as const;
  const pts = [own, ...T.map(([x, y]) => { const [a, b] = scr(x, y); return [a, b - up] as const; })];
  const { px: fl, end } = flight(620, 460, 60, 240, pts, 0.7), sh = shieldAlone([0.25, -0.15, 0.95], 0.6);
  T.slice(0, 7).forEach(([x, y], i) => { const [a, b] = scr(x, y); burst(fl, 60 + a, 240 + b - up, i * 1.3, 13 + i * 1.5, 60 + i); });
  sc('go', [him('gohim', 'big_go', 8, 'side', { fire: 1, sweeps: [['R', 2]] }), lay('dgo', sand(260, 160, 130, 90, Math.PI, 3.0, 100, 60, 77, 0.45), [130, 90], { at: [-0.3, 0.3], sort: 3 }), lay('fl', fl, [60, 240], { z: 30 }), lay('sh', sh, [30, 30], { at: [0, 0], z: 31, up: 0, shift: end })],
    T.map(([x, y], i) => foe(K[i], x, y, i < 7 ? { turn: (i % 2 ? -1 : 1) * (40 - i * 4), up: 12 - i } : {})), { move: [-2.6, 2.6] });
}
// the ways he may fight, and him at rest; the crest as the favour climbs
sc('a1', [him('a1h', 'tap1', 5, 'side', { sweeps: [['R', 1.4]] }), him('a1s', 'rest', 0, 'front', { at: [-1.1, 1.1] })], [foe(F1, 1.35, -1.35, { turn: 9 })]);
sc('a2', [him('a2h', 'tap3', 8.4, 'side', { arms: 'one', sweeps: [['R', 3]] }), him('a2s', 'rest', 0, 'front', { arms: 'one', at: [-1.1, 1.1] })], [foe(F1, 1.35, -1.15, { turn: 24, up: 4 })]);
sc('a3', [him('a3h', 'tap2', 5.4, 'side', { arms: 'two', sweeps: [['R', 2.6], ['L', 2.6]] }), him('a3s', 'rest', 0, 'front', { arms: 'two', at: [-1.1, 1.1] })], [foe(F1, 1.15, -1.0, { turn: 24, up: 4 })]);
sc('fight', [him('ft', 'tap1', 5, 'front', { fire: 0.7, sweeps: [['R', 1.2]] }), B('bf', 1.75, 0, 0.5, 22, 5)], [foe(F1, 1.85, 0, { turn: 14 }), foe(F1, 3.4, -1.2), foe(F2, 3.0, 1.6), foe(F1, 1.0, 3.0), foe(F1, 5.0, 0.6), foe(F2, -1.6, -2.4), foe(F1, 1.2, -3.0)], { hud: true, labels: 1, move: [-3.4, 2.4] });
// him alone, from in front and from behind; the crest as the favour climbs; all of them in a row
sc('who1', [him('w1', 'rest', 0, 'front')], [], { list: true });
sc('who2', [him('w2', 'rest', 0, 'backL')], []);
sc('crest', [0, 0.35, 0.7, 1].map((f, i) => him(`c${i}`, 'rest', 0, 'side', { fire: f, at: [i * 1.1 - 1.65, 1.65 - i * 1.1] })), []);
if (process.env.OTHERS) {
  const O = JSON.parse(process.env.OTHERS) as [string, number, number][];
  sc('row', O.map(([f, x, y], i) => ({ png: f, foot: [x, y], at: [i * 1.0 - 4.1 + (i > 5 ? 0.85 : 0), 4.1 - i * 1.0 - (i > 5 ? 0.85 : 0)] })), [], { move: [-1, 3] });
}
sc('floor', [], []);
const only = process.argv[4]?.split(',');
const parts = Number(process.argv[5] ?? 3), list = only ? scenes.filter((s) => only.includes(String(s.out).replace('.png', ''))) : scenes;
if (OWN) for (let i = 0; i < parts; i++) writeFileSync(`${dir}/s${i}.json`, JSON.stringify(list.filter((_, k) => k % parts === i)));
if (OWN) console.log(list.length, 'scenes');
