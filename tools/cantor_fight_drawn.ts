// THE CANTOR'S NEW FIGHT, DRAWN: the figures in it (tools/cantor_fight_drawn.py lays them out over his gorge). Nothing of this is in the game.
//   npx tsx tools/cantor_fight_drawn.ts <out dir> [names]     one picture an actor; actors.json: its floor point, and where his things are in it
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CANTOR, CANTOR_BODY, CANTOR_REST, FOOT0, G0, HAND0, STAFF_LONG, holding, offShoulder } from '../src/art/cantor';
import { ANEW_CANVAS, LOOK0, PINK_GLOW, RAMPS, anewStage, bellAt, headAtOf, paintAnew, pipesAnew } from '../src/art/cantor_anew';
import type { Look } from '../src/art/cantor_anew';
import { lookOf, momentAnew } from '../src/art/cantor_anew_moves';
import { Solid7, along, paint7, ring } from '../src/art/anew_solid';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { ENEMY_RIM } from '../src/art/mkit';
import { paintMobOn } from '../src/art/new_mobs3';
import { add, cross, lerp3, mul, norm, solve, sub } from '../src/art/skeleton';
import type { Bones, Posed, Skeleton, V3 } from '../src/art/skeleton';
import type { Px } from '../src/engine/px';
import type { WuSide } from '../src/art/warrior_up';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const K = 2.5, R = CANTOR_REST, B = CANTOR_BODY;
type P = Partial<Bones>;
const file = `${out}/actors.json`, A: Record<string, { ax: number; ay: number; keys: Record<string, [number, number]> }> = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
function save(name: string, px: Px, ax: number, ay: number, keys: Record<string, [number, number]> = {}): void {
  let x0 = px.w, y0 = px.h, x1 = 0, y1 = 0;
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) d.set(px.d.subarray(((y + y0) * px.w + x0) * 4, ((y + y0) * px.w + x0 + w) * 4), y * w * 4);
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log(`CUT ${name}: ${x0} ${y0} ${x1} ${y1}`);
  writeFileSync(`${out}/${name}.png`, Buffer.from(encodePng(w, h, d)));
  A[name] = { ax: ax - x0, ay: ay - y0, keys };
}
const want = (n: string): boolean => !only || only.includes(n);
function put(name: string, side: WuSide, s: Skeleton, L: Look, twin = true): void {
  // (his other side too: seen from there the bell never hangs before his face)
  if (twin && side === 'side') put(`${name}L`, 'sideL', s, L, false);
  const st = anewStage(side), L2: Look = { bellK: K, ...L }, { px } = paintAnew(s, L2, st);
  const key = (p: V3): [number, number] => { const [x, y] = st.at(p); return [Math.round(x - ANEW_CANVAS.ax), Math.round(y - ANEW_CANVAS.ay)]; };
  const b = L2.loose ? { hang: L2.loose.at, down: L2.loose.down } : bellAt(L2, s.chest[1]), pp = pipesAnew(s, L2);
  save(name, px, ANEW_CANVAS.ax, ANEW_CANVAS.ay, { mouth: key(headAtOf(s)), bell: key(add(b.hang, mul(b.down, 6 * K))), lip: key(add(b.hang, mul(b.down, 11 * K))), foot: key(L2.staff.foot), handL: key(s.handL), ...Object.fromEntries(pp.slice(0, 9).map((q, i) => [`p${i}`, key(q.top)])) });
}
/** Out of one of his own moves, at its moment; `L`: what of his look is otherwise. */
function from(name: string, side: WuSide, move: string, t: number, L: Partial<Look> = {}): void { if (!want(name)) return; const m = momentAnew(move, t); put(name, side, m.s, { ...lookOf(move, m), ...L }); }
interface Own { hand: V3; up: V3; g: number; left?: number; leftAt?: number }
/** A pose of its own: his body, his right hand off its shoulder, his staff along `up`, held `g` from its foot. */
function pose(name: string, side: WuSide, p: P, h: Own, L: Partial<Look>, off = false): void {
  if (!want(name)) return;
  const body = { ...R, ...p } as Posed, s0 = solve(B, body), H = offShoulder(s0, false, h.hand), up = norm(h.up);
  const q = off ? body : ({ ...R, ...holding(p, H, up, h.g, h.left ?? 0, h.leftAt) } as Posed), s = solve(B, q);
  const foot = off ? add(FOOT0, [8, -6, 0]) : sub(s.handR, mul(up, h.g));
  put(name, side, s, { ...LOOK0, sing: 0.5, open: 0.1, ...L, staff: L.staff ?? { foot, up: off ? [0, 0, 1] : up }, leftOn: (h.left ?? 0) > 0.5 });
}

// ---- the look strip ----
if (want('today')) { const c = sideCanvas(CANTOR, 'frontL'); save('today', paintMobOn(CANTOR, 'stand', 0, sideStage(CANTOR, 'frontL')).px, c.ax, c.ay); }
if (want('today2')) { const c = sideCanvas(CANTOR, 'side'); save('today2', paintMobOn(CANTOR, 'attack', 0.85, sideStage(CANTOR, 'side')).px, c.ax, c.ay); }
from('new', 'frontL', 'stand', 0.8);
from('newwalk', 'side', 'walk', 1.12);
from('newback', 'back', 'stand', 0.8);
from('newsing', 'front', 'rockfall', 1.3, { rise: 1, sing: 1.1, open: 0.8 });

// ---- 1 THE TOLL: he throws the bell round over him and goes after it, off his feet ----
pose('toll1', 'side', { px: -4, pz: 14, pitch: -16, bend: -20, faceUp: 14, lfx: 20, lfz: 12, lfp: -10, rfx: -22, rfz: 16, rfp: 46 }, { hand: [-2, 6, 32], up: [-0.62, 0.1, 0.78], g: 14, left: 1, leftAt: 5 }, { jaw: 0.35, fling: 0.8, clap: -1.2, sing: 0.8, open: 0.4, wind: [-8, 0, 0], come: [16, 0, 0] });
pose('toll2', 'side', { px: 30, pz: -17, pitch: 30, bend: 30, faceUp: 12, lfx: 46, rfx: -8, rfp: 46 }, { hand: [26, 4, 9], up: [1, -0.08, -0.25], g: 12, left: 1, leftAt: 3 }, { jaw: 0.9, fling: 1, clap: 1.1, sing: 1, open: 0, shake: 0.6, nod: [0, -0.1], come: [22, 0, 0] });
pose('toll3', 'side', { px: 26, pz: -14, pitch: 20, bend: 26, faceUp: 4, faceTurn: 24, lfx: 42, rfx: -8, rfp: 40 }, { hand: [22, 2, 0], up: [1, -0.1, -0.17], g: 16, left: 1, leftAt: 6 }, { fling: 1, clap: 0.2, sing: 0.4 });

// ---- 2 THE SAND SINGS: his bell set on the rock, he sings into it ----
from('sand1', 'front', 'rockfall', 0.44, { sing: 0.9 });
from('sand2', 'frontL', 'rockfall', 1.3, { sing: 1 });
from('sand3', 'front', 'rockfall', 1.8, { sing: 1.1, open: 1 });
from('sand4', 'sideL', 'stand', 1.6);

// ---- 3 THE SHOUT AT THE WALL ----
from('shout1', 'side', 'shout', 0.9, { rise: 0.15 });
from('shout2', 'side', 'shout', 1.12);
from('shout3', 'side', 'reel', 0.08, { sing: 0.9, open: 0.8, jaw: 0.8, wind: [-13, 0, 3] });
pose('shout4', 'side', { px: -14, pz: -9, pitch: -26, bend: -30, faceUp: 44, faceTurn: 18, lfx: 14, lfz: 4, lfp: -14, rfx: -26 }, { hand: [10, -14, 14], up: [-0.42, -0.3, 0.86], g: 38 }, { jaw: 1, sing: 0.9, open: 1.2, shake: 2.4, nod: [0.18, 0.1], swing: 0.9, clap: 1.3, wind: [-16, 0, 6], burst: [0, 0, 0, 0, 0, 0, 0, 1, 0] });

// ---- 4 THE CHOIR: he leads them; the hand says who sings ----
pose('choir1', 'side', { pitch: -8, bend: -12, faceUp: 16, lhIn: 0, lhx: 27, lhy: 6, lhz: 22, le: -10 }, { hand: HAND0, up: [0, 0, 1], g: G0 }, { jaw: 0.4, sing: 0.9, open: 0.5 });
pose('choir2', 'sideL', { px: 4, pitch: 6, bend: 8, faceUp: 10, lhIn: 0, lhx: 32, lhy: 2, lhz: 8, le: -10, lfx: 14 }, { hand: HAND0, up: [0, 0, 1], g: G0 }, { jaw: 0.6, sing: 1, open: 0.5 });
from('choir3', 'front', 'reel', 0.1, { sing: 0.8, mute: [0, 1], jaw: 0.6 });

// ---- 5 THE CHORD ----
from('chord1', 'side', 'shout', 0.62, { rise: 0.75, sing: 0.9, open: 1, mute: [0, 1] });
pose('chord2', 'frontL', { px: 2, pz: 5, pitch: -2, bend: -8, faceUp: 22, lhIn: 0, lhx: 6, lhy: 12, lhz: 32 }, { hand: [8, -10, 26], up: [0, 0, 1], g: 40 }, { jaw: 1.05, sing: 1.4, open: 1.2, rise: 1, shake: 0.35, mute: [0, 1], wind: [0, 0, 7] }, true);
pose('chord3', 'side', { px: 8, pz: -20, pitch: 34, bend: 38, faceUp: -46, lfx: 20, rfx: -14, rfp: 40 }, { hand: [20, 0, 8], up: [0.1, 0, 1], g: 30, left: 1, leftAt: 22 }, { jaw: 0.35, sing: 0.1, open: -0.2, nod: [0.14, 0.26], mute: [0, 1] });

// ---- HIS END ----
from('end1', 'front', 'dying', 0.62, { rise: 0.8, sing: 1.4, burst: [1, 1, 0, 0, 0, 0, 0, 1, 1], torn: 0.12 });
from('end2', 'front', 'dying', 1.22, { rise: 0.5, sing: 1.5, burst: [1, 1, 1, 1, 0, 1, 1, 1, 1], torn: 0.9 });
from('end3', 'front', 'dying', 2.36, {});

// ---- HIS SINGERS: grown men, bare-headed as he is, a short heavy hood lying on the shoulders; each sings into one long bone pipe of his ----
function singer(name: string, side: WuSide, tall: number, on: number, fall = 0): void {
  if (!want(name)) return;
  const b = new Solid7(), st = anewStage(side), T = (v: V3): V3 => { const a = -fall * 1.35; return [v[0] * Math.cos(a) - v[2] * Math.sin(a) * -1 * -1, v[1], Math.max(0.6, v[0] * Math.sin(a) * -1 * -1 + v[2] * Math.cos(a))]; };
  const m = (r: keyof typeof RAMPS, o = {}): number => b.stuff({ ramp: RAMPS[r], gain: 1.2, edge: true, ...o });
  const ROBE = m('mantle', { lift: 0.06 }), CAPE = m('robe', { lift: 0.02 }), SKIN = m('skin'), BONE = m('bone', { lift: 0.04 }), DARK = m('hollow'), STOLE = m('stole'), LIN = m('lining'), IRON = m('iron');
  const FIRE = b.stuff({ ramp: PINK_GLOW, gain: 0, lift: 0.3 + 0.35 * on, takes: 0, glows: true });
  const lean = -3 + 4 * on, rg = (x: number, z: number, f: number, l: number, w = 0): V3[] => ring([x, 0, z], [f, 0, 0], [0, l, 0], 14, (_d, j) => 1 + (j % 2 ? w : -w)).map(T);
  b.loft('robe', ROBE, [rg(lean * 0.6, 44, 5, 7), rg(lean * 0.4, 34, 5.5, 7, 0.02), rg(0, 20, 7, 8.4, 0.07), rg(-1, 8, 9, 10, 0.1), rg(-2, 0.8, 11, 11.6, 0.12)], { back: LIN });
  b.loft('cape', CAPE, [rg(lean, 53, 3, 3.2), rg(lean, 51, 5.4, 8.4), rg(lean * 0.8, 44, 7.6, 11, 0.03), rg(lean * 0.6, 35, 8.4, 11.4, 0.07)], { back: LIN });
  b.loft('hood', CAPE, [rg(lean - 1.4, 55.5, 4.4, 5.6), rg(lean - 2, 53, 6.4, 7.2), rg(lean - 2.4, 50.4, 5.8, 7)], {});
  b.loft('hem', STOLE, [rg(lean * 0.6, 36.4, 8.6, 11.6, 0.07), rg(lean * 0.6, 34.6, 8.8, 11.8, 0.07)], { back: LIN });
  const hx = lean + 2.4 + 1.4 * on, H = (f: number, l: number, u: number): V3 => T([hx + f, l, 61 + u]);
  const hr = (f0: number, f: number, l: number, u: number): V3[] => Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2; return H(f0 + Math.cos(a) * f, Math.sin(a) * l, u); });
  b.loft('head', SKIN, [hr(1.2, 2.6, 2.4, -6.4), hr(0.8, 3.6, 3.1, -3), hr(0.2, 4.3, 3.7, 1), hr(-0.2, 4.4, 3.8, 3.6), hr(-0.6, 3.2, 2.9, 6), hr(-0.8, 1.2, 1.1, 7)], { cap: [true, true] });
  for (const q of [1, -1]) b.block(`eye${q}`, DARK, H(3.9, q * 1.6, 1.1), mul([1, 0, 0], 0.7), [0, 0.9, 0], [0, 0, 0.6]);
  b.block('mouth', on > 0.3 ? FIRE : DARK, H(4.0, 0, -3), [0.8, 0, 0], [0, 1.3, 0], [0, 0, 0.7 + 1.3 * on]);
  // (the pipe stands before him, its mouth at his; his hands closed round it)
  const top = tall, px0 = hx + 8.6, tilt = fall ? 9 * fall : 0, pp = (z: number): V3 => T([px0 + tilt + z * 0.02, 0, z]);
  b.loft('pipe', BONE, along([[0.6, 2.0], [8, 2.5], [tall * 0.5, 2.7], [tall * 0.8, 3.0], [top, 3.5]].map(([z, r]) => ({ p: pp(z), x: r, y: r })), [0, 1, 0], 9), { cap: [true, false] });
  b.loft('pipein', on > 0.3 ? FIRE : DARK, along([{ p: pp(top - 3), x: 2.4, y: 2.4 }, { p: pp(top + 0.1), x: 2.7, y: 2.7 }], [0, 1, 0], 9), { cap: [true, false] });
  for (const z of [16, 34]) b.loft(`band${z}`, IRON, along([{ p: pp(z), x: 3.0, y: 3.0 }, { p: pp(z + 1.6), x: 3.0, y: 3.0 }], [0, 1, 0], 9));
  for (const q of [1, -1]) {
    const sh = T([lean, q * 8.4, 48]), hand: V3 = T([px0 - 0.4, q * 2.0, q > 0 ? 45 : 37]), el = T([lean + 5, q * 12, 37]);
    b.loft(`arm${q}`, ROBE, along([{ p: sh, x: 3.4, y: 3.4 }, { p: el, x: 3.8, y: 3.8 }, { p: lerp3(el, hand, 0.72), x: 4.4, y: 3.6 }], [0, 0, 1], 8), { back: LIN, cap: [true, false] });
    b.loft(`fore${q}`, SKIN, along([{ p: lerp3(el, hand, 0.5), x: 1.2, y: 1.2 }, { p: hand, x: 1.3, y: 1.3 }], [0, 0, 1], 6), { cap: [true, true] });
    for (let i = 0; i < 3; i++) b.loft(`f${q}${i}`, SKIN, along([-60, 0, 60, 120].map((a) => ({ p: add(add(hand, [0.6, -q * 2, 1.4 - i * 1.4]), [Math.cos((a * Math.PI) / 180) * 3.3, q * Math.sin((a * Math.PI) / 180) * 3.3, 0]), x: 0.7, y: 0.7 })), [0, 0, 1], 4), { cap: [true, true] });
  }
  void cross;
  if (on > 0.3) b.glows.push({ a: pp(top), b: pp(top + 4), r: 7, k: 0.8 }, { a: H(6, 0, -3), b: H(8, 0, -3), r: 5, k: 0.6 });
  const { px } = paint7(b, st, [], ANEW_CANVAS.w, ANEW_CANVAS.h, ENEMY_RIM, null, PINK_GLOW), [x, y] = st.at(pp(top));
  save(name, px, ANEW_CANVAS.ax, ANEW_CANVAS.ay, { top: [Math.round(x - ANEW_CANVAS.ax), Math.round(y - ANEW_CANVAS.ay)] });
}
const TALL = [58, 68, 80, 94];
TALL.forEach((t, i) => { for (const sd of ['front', 'frontL', 'toward', 'side'] as WuSide[]) { singer(`s${i}_${sd}`, sd, t, 1); singer(`q${i}_${sd}`, sd, t, 0); } });
singer('sfall', 'side', 58, 0, 0.62);
void STAFF_LONG;
writeFileSync(file, JSON.stringify(A));
console.log(`${Object.keys(A).length} actors`);
