// THE REST OF THE ARMS, by kind and quality, as art/items_anew.ts paints them: the one-handed sword, wand, tome, talons, and what the six new heroes find.
import { cross, frame, norm, poly, ramp7, turned, V } from './items_bench';
import type { P2, Ramp7, Smith, V3 } from './items_bench';
import { AMBER, BLUE, BONE, BRASS, BRONZE, CORD, D, DARKHIDE, INK, IRON, LEATHER, LIGHT, OAK, RED, STAFFWOOD, STEEL, STONE, STRAP, TRIM } from './items_inks';
import { layGun } from './heroes6/cannoneer';
import { shieldOn, stuffsOfThings, sword as gladius } from './heroes6/gladiator';
import { scytheOf, stuffs as scytheStuffs } from './heroes6/necromancer';
import { WANDS, wand as boneWand } from './heroes6/bone_wands';

const flip = (p: readonly P2[], g: number): P2[] => p.map(([u, v]) => [u, v * g] as P2);

/** A ONE-HANDED SWORD: short and broad, a leaf with a ridge, a stout cross, a round pommel. */
export function sword(s: Smith, q: number): void {
  const f = frame(45, -10, -10), st = s.told(q ? STEEL : IRON), trim = s.metal(TRIM[q]), grip = s.mat(q === 1 ? BLUE : q ? RED : LEATHER);
  for (const g of [1, -1]) { s.tone(f, st, flip([[5, 0], [5, 4.4], [15, 3.9], [23, 5.4], [32, 0]], g), g > 0 ? 5 : 2, 0.6, 'blade'); s.tone(f, st, flip([[5, 4.4], [15, 3.9], [23, 5.4], [32, 0], [22.6, 3.9], [15, 2.4], [5, 2.9]], g), g > 0 ? 6 : 3, 0.8, 'edge'); }
  if (q === 2) s.tone(f, s.told(BRASS), [[6, 1], [16, 0.9], [18, 0], [16, -0.9], [6, -1]], 4, 1, 'inlay');
  s.plate(f, trim, q ? [[5.4, 9], [2.6, 10], [1.6, 4], [1.2, 0], [1.6, -4], [2.6, -10], [5.4, -9], [5.6, 0]] : [[5, 8.4], [1.8, 8.4], [1.8, -8.4], [5, -8.4]], 1.1, 3, 0.6);
  s.plate(f, grip, [[-6, 1.9], [2, 1.9], [2, -1.9], [-6, -1.9]], 0.9, 2.4, 0);
  s.plate(f, trim, poly(8, 3.3, 3.3, -8, 0, 22), 1.3, 3.2, 0);
  if (q) s.gem(f, s.told(STONE[q]), poly(6, 1.9, 1.9, -8, 0), 0.7, 0.7, 3.2);
}

/** A WAND: a stout rod, a claw of its own stuff, a cut stone as large as the claw holds. */
export function wand(s: Smith, q: number): void {
  const f = frame(48, -8, -9), wood = s.mat([STAFFWOOD, BONE, ramp7('#120d1a', '#1f1724', '#33262e', '#4c3a3c', '#6a5450', '#8e7468', '#b89c88')][q]), trim = s.metal([IRON, STEEL, BRASS][q]), gem = s.told(ramp7('#0b4a7c', '#0f78a4', '#18a8c4', '#34d8ec', '#86f2f4', '#d2fff8', '#ffffff'), true), grip = s.mat(q === 1 ? BLUE : q ? RED : CORD);
  s.stack(wood, (a, h, c) => f.P(h, a, c), [[-8, 1.5, 1.5], [0, 2, 2], [14, 2.6, 2.4]], 6);
  s.stack(grip, (a, h, c) => f.P(h, a, c), [[-5, 2.5, 2.4], [2.4, 2.7, 2.6]], 6);
  s.plate(f, trim, poly(6, 2.8, 2.8, -9, 0), 1.1, 2.6, 0);
  s.plate(f, trim, [[11.6, 3.8], [14.6, 3.8], [14.6, -3.8], [11.6, -3.8]], 0.9, 4, 0.6);
  const P: P2[] = [[14, 0], [19, 5], [23.6, 4.4], [31, 0], [23.6, -4.4], [19, -5]], c: P2 = [20.6, 0.8];
  [[0, 1, 5], [1, 2, 6], [2, 3, 5], [3, 4, 2], [4, 5, 1], [5, 0, 3]].forEach(([a, b, t]) => s.tone(f, gem, [P[a], P[b], c], t, 3, 'gem'));
  for (const g of [1, -1]) s.plate(f, q === 1 ? wood : trim, flip([[13, 1.6], [14, 5.6], [19, 8.2], [25.6, 6.4], [20.4, 5.8], [16.6, 3]], g), 0.9, 4.6, 1);
}

/** A shut book of hide: its boards, its back, iron on its corners. Not a page of it is seen. */
export function boards(s: Smith, hideOf: Ramp7, ironOf: Ramp7): ReturnType<typeof frame> {
  const f = frame(-10), hide = s.mat(hideOf, { lift: -0.12 }), iron = s.metal(ironOf), edge = s.mat(DARKHIDE);
  s.plate(f, edge, [[-11, 14.6], [14.6, 14.6], [14.6, -17], [-11, -17]], 1, 1.6, -3);
  s.plate(f, hide, [[-13, 17], [12, 17], [12, -14.6], [-13, -14.6]], 1.6, 5, 0.6);
  s.plate(f, hide, [[-14, 17.4], [-9, 17.4], [-9, -15], [-14, -15]], 1.6, 6.4, 1, 0.04);
  for (const [x, y, a, b] of [[12.6, 17.6, -1, -1], [12.6, -15.2, -1, 1]]) s.plate(f, iron, [[x, y], [x + 7 * a, y], [x, y + 7 * b]], 1, 6.6, 3);
  return f;
}
/** THE TOME: a horned iron face for its clasp. */
export function tome(s: Smith, q: number): void {
  const metal = [IRON, STEEL, BRASS][q], f = boards(s, [ramp7('#22081e', '#3c0e22', '#5e1626', '#86242a', '#b03a32', '#d86a4a', '#f8b08a'), ramp7('#0e1036', '#181c56', '#26307e', '#3a4aa6', '#5c70cc', '#94a8ec', '#d8e4fe'), ramp7('#100a1c', '#1c1228', '#2e1e36', '#463044', '#644856', '#8e6a70', '#c4a09c')][q], metal), iron = s.metal(metal), eye = s.told([RED, LIGHT, AMBER][q]);
  // (brow and horns in one piece, a long muzzle; two eyes under the brow)
  s.plate(f, iron, [[1.4, 6], [6.6, 8], [10.6, 13.6], [10.8, 5.6], [7.4, 1.6], [6, -5], [3.4, -10.4], [-0.6, -10.4], [-3.2, -5], [-4.6, 1.6], [-8, 5.6], [-7.8, 13.6], [-3.8, 8]], 1.8, 9.4, 5);
  for (const g of [1, -1]) s.tone(f, eye, [[1.4 + g * 1.4, 0], [1.4 + g * 5, 2.6], [1.4 + g * 4, -1.4]], 5, 9.8);
}

/** THE DEMON'S TALONS: a cuff, a plate over the back of a hand, four long hooked blades and the thumb's. */
export function talons(s: Smith, q: number, L: { plate?: Ramp7; claw?: Ramp7; hide?: Ramp7 } = {}): void {
  const f = frame(40, -7, -7), plate = s.metal(L.plate ?? [IRON, ramp7('#101440', '#1c2a68', '#2c469c', '#4870c8', '#7ca2ec', '#bcd6fc', '#f4faff'), BRASS][q]), claw = s.metal(L.claw ?? (q === 2 ? ramp7('#12091c', '#241430', '#3c2844', '#5c4860', '#8c7a90', '#c4b8c6', '#fff8fa') : STEEL)), hide = s.mat(L.hide ?? (q === 2 ? RED : STRAP));
  s.stack(hide, (a, h, c) => f.P(h, a, c), [[-9, 5.4, 4.6], [-2, 6, 5]], 8, { turn: 0 });
  s.stack(plate, (a, h, c) => f.P(h, a, c), [[-11, 6.8, 5.4], [-7, 7, 5.6]], 8, { turn: 0 });
  // (each blade a crescent of two planes, fanned)
  const blade = (deg: number, u: number, v: number, L: number, z: number): void => { const c = frame(40 + deg, f.P(u, v)[0], 0), y = -7 + u * Math.sin(40 * D) + v * Math.cos(40 * D), g = frame(40 + deg, c.P(0, 0)[0], y, z); s.plate(g, claw, [[-1, 2.4], [L * 0.45, 3.4], [L * 0.8, 1], [L, -4.4], [L * 0.66, -1.6], [L * 0.4, -1.4], [-1, -2]], 1.3, 2.6, 0); };
  blade(-84, 0, -5, 13, -1);
  for (const [i, d, L] of [[3, -28, 15], [2, -8, 18.6], [1, 10, 19.6], [0, 29, 17]]) blade(d, 7, 5.6 - i * 3.9, L, 1 + (3 - i) * 0.5);
  s.plate(f, plate, [[-3, 6.4], [4, 8.6], [10.4, 7.6], [11.6, 0], [10, -7.4], [3, -7], [-3, -6]], 2.6, 7, 1.6);
  s.plate(f, claw, [[7, 5.4], [9.6, 4], [10, -4], [7.4, -5]], 0.9, 8.4, 6.4);
}

// --- WHAT THE SIX FIND, EACH QUALITY A THING OF ITS OWN
export function scythe(s: Smith, q: number): void {
  const m = scytheStuffs(s.b), f = frame(62, -4.6, -20.4), top = 38, own = ['haft', 'butt', ...Array.from({ length: 11 }, (_, i) => `vert${i}`)].map((n) => s.b.named(n));
  scytheOf(s.b, m, { butt: f.P(top - 58, 0), top: f.P(top, 0), way: f.u, blade: f.v }, 0, q === 1 ? 'spine' : q ? 'moon' : 'plain', { long: q > 1 ? 43 : 34, wide: q > 1 ? 9.6 : 9.4, round: q > 1 ? 112 : 74 });
  for (let i = s.b.tris.length - 1; i >= 0; i--) if (own.includes(s.b.tris[i].g)) s.b.tris.splice(i, 1);
  const w = (a: number, h: number, c: number): V3 => f.P(h, a + 0.9 * Math.sin(h * 0.19), c), cord = s.mat(q > 1 ? RED : DARKHIDE);
  if (q === 1) for (let i = 0; i < 6; i++) s.stack(m.bone, w, [[i * 6.2, 1.2, 1.2], [i * 6.2 + 3, 2.9, 2.2], [i * 6.2 + 6, 1.2, 1.2]], 6);
  else s.stack(q ? s.mat(ramp7('#0f0a26', '#191340', '#28205a', '#3c3478', '#5a5298', '#8a82c0', '#c8c2e8')) : m.haft, w, [[1, 1.8, 1.7], [12, 1.6, 1.6], [24, 1.8, 1.7], [38, 1.7, 1.6]], 5);
  if (q !== 1) s.stack(cord, w, [[14, 2.5, 2.4], [21, 2.5, 2.4]], 6);
  s.plate(f, q > 1 ? s.metal(BRASS) : m.steel, [[-2.6, 0], [0.4, 2.4], [3, 2.2], [3, -2.2], [0.4, -2.4]], 0.7, 2.6, 0.4);
}
const BLACK = ['#0c0a20', '#16152e', '#26284a', '#3a4062', '#58607e', '#8e98ac', '#e2ecec'], hexes = (r: readonly (readonly [number, number, number])[]): string[] => r.map((c) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`);
export function gun(s: Smith, q: number): void {
  const I = ramp7(...BLACK), m = { iron: s.metal(I, { lift: -0.06, whole: 6, takes: 0.6 }), brass: s.metal(BRASS, { whole: 3 }), rope: s.mat(CORD), oak: s.mat(OAK), bore: s.told(INK), glow: s.told(LIGHT, true) };
  const body = q === 1 ? hexes(BRONZE) : BLACK, bands = [hexes(IRON), hexes(STEEL), hexes(BRASS)][q];
  // (Deck Gun: black, iron hoops; Brass Gun: a barrel of old brass, steel hoops; Siege Gun: black, broad bright hoops and a red grip)
  const look = { iron: body, teeth: body, crack: body, scabs: body, brass: bands, grope: hexes(q === 2 ? RED : CORD), glow: hexes(LIGHT) };
  const o = V(-14.4, -11.8, -14), u = norm(V(0.66, 0.5, 0.5)), up = norm(cross(cross(u, V(0.1, 1, 0)), u));
  layGun(s.b, m as unknown as Parameters<typeof layGun>[1], { p: o, u, up }, 0.35, 'gun', false, look as unknown as Parameters<typeof layGun>[6]);
}
/** The Gladiator's stuffs, his bronze and his red turned to the quality's. */
function arena(s: Smith, q: number): Record<string, number> {
  const m = stuffsOfThings(s.b);
  return { ...m, bronze: s.metal([IRON, STEEL, BRASS][q], { lift: -0.06, takes: 0 }), red: s.mat([OAK, BLUE, RED][q]), bone: s.metal([IRON, STEEL, BRASS][q], { lift: -0.04 }), leather: s.mat(q === 1 ? BLUE : q ? RED : LEATHER, { takes: 0 }) };
}
type Arm = Parameters<typeof gladius>[2];
/** HIS ROUND SHIELD, turned a little to the right as his figure carries it. */
export function roundshield(s: Smith, q: number): void {
  const t = turned(-22, 12), o = t(0, 0, 0), way = (a: number, b: number, c: number): V3 => { const p = t(a, b, c); return [p[0] - o[0], p[1] - o[1], p[2] - o[2]]; };
  shieldOn(s.b, { c: V(0, 0, 0), n: way(0, 0, 1), up: way(0, 1, 0), r: 12 }, arena(s, q) as unknown as Arm);
}
/** ONE OF HIS SWORDS: the main hand's leans to the right, the off hand's (`left`) to the left. */
export function onegladius(s: Smith, q: number, left = false): void {
  const f = frame(left ? 133 : 47, left ? 9 : -9, -9);
  gladius(s.b, { hilt: f.P(0, 0), way: f.u, edge: f.v, long: 21, hand: left ? 'L' : 'R' }, arena(s, q) as unknown as Arm);
  // (its cross and its pommel of the quality's own metal)
  const trim = s.metal(TRIM[q]);
  s.plate(f, trim, q ? [[2.2, 5], [2, 7], [4.8, 6.4], [5.2, 0], [4.8, -6.4], [2, -7], [2.2, -5]] : [[2, 5.6], [4.8, 5.6], [4.8, -5.6], [2, -5.6]], 1, 4, 1.4);
  s.plate(f, trim, poly(8, 2.4, 2.4, -5.4, 0, 22), 1.2, 3.4, 0);
}
/** THE FLAIL: a round ball of dull steel, spiked all over, on three links of chain from a short stout haft. */
export function flail(s: Smith, q: number): void {
  const ball = s.metal([IRON, ramp7('#141230', '#2a2858', '#46467e', '#6a6ca4', '#9296c4', '#c4c8e4', '#f8f8ff'), IRON][q], { lift: -0.1 }), spike = q ? s.metal(TRIM[q], { lift: -0.12 }) : ball, link = s.metal(IRON, { lift: -0.02 }), wood = s.mat(OAK), trim = s.metal(TRIM[q]);
  const h = frame(62, -12.4, -8);
  s.stack(wood, (a, u, c) => h.P(u, a, c), [[-10, 2, 1.9], [13, 2.3, 2.1]], 6);
  s.stack(s.mat(q === 1 ? BLUE : q ? RED : LEATHER), (a, u, c) => h.P(u, a, c), [[-8, 2.7, 2.6], [0, 2.8, 2.7]], 6);
  s.plate(h, trim, [[11.4, 3.4], [16, 3], [16, -3], [11.4, -3.4]], 1, 3.4, 0.6);
  s.plate(h, trim, poly(6, 3, 3, -10.6, 0), 1.1, 3, 0);
  // (the links: a broad open ring, one on its edge, a broad one)
  const P: P2[] = [[-6, 8.4], [-1.6, 13.4], [5, 12.6], [8.4, 6.6]];
  for (let i = 0; i + 1 < P.length; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], l = Math.hypot(x1 - x0, y1 - y0) / 2, g = frame(Math.atan2(y1 - y0, x1 - x0) / D, (x0 + x1) / 2, (y0 + y1) / 2, 0.4 + i);
    if (i === 1) { s.plate(g, link, [[-l - 2, 1.4], [l + 2, 1.4], [l + 2, -1.4], [-l - 2, -1.4]], 0.6, 3.6, 0.6); continue; }
    s.b.loft(s.name('link'), link, Array.from({ length: 11 }, (_, k) => { const an = (k / 10) * 2 * Math.PI, r = (d: number, z: number): V3 => g.P(Math.cos(an) * (l + 1.4 + d), Math.sin(an) * (2.6 + d), z); return [r(1.2, 0.4), r(0, 2), r(-1.1, 0.4), r(0, -0.6)]; }));
  }
  // (the ball: one round dome in three clear planes; eight broad spikes round its edge, so that its outline says what it is)
  const c: P2 = [8.4, -6.8], r = 9, b = frame(0, c[0], c[1], 0);
  for (let i = 0; i < 8; i++) { const g = frame(i * 45 + 22, c[0], c[1], 0); s.plate(g, spike, [[r - 1.6, 3.2], [r + 6, 0], [r - 1.6, -3.2]], 1.2, 3, 0); }
  s.plate(b, ball, poly(12, r, r, 0, 0, 15), 4.2, 8, 3.2);
}
/** ONE WAND OF BONE: bleached, horn, fork: the Gunslinger's own four looks, three of them. The main hand's leans to the right, the off hand's (`left`) to the left. */
export function onewand(s: Smith, q: number, left = false): void {
  const L = [WANDS[0], WANDS[1], WANDS[3]][q], bone = s.b.stuff({ ramp: L.skin, gain: 1.4, lift: 0.02, steps: [1, 2, 3, 4, 5, 5, 6], least: 2, bold: 1.3, takes: 0, seam: 0.5 }), glow = s.told(LIGHT, true);
  const deg = left ? 128 : 52, x0 = left ? 5 : -5, f = frame(deg, x0, -7);
  boneWand(s.b, bone, glow, f.P(0, 0), f.u, f.v, L.kind, 0, 1, 'a');
  // (alone in its slot it is stouter than two abreast: the bone as thick again between its knuckles, the drop and what holds it a third larger)
  s.stack(bone, (a, h, z) => f.P(h, a, z), [[-6, 1.5, 1.4], [-4.6, 2.7, 2.4], [-2.4, 2.2, 2], [-0.6, 1.6, 1.6], [6, 1.6, 1.6], [9.6, 2.1, 1.9], [11.4, 2.7, 2.2]], 6);
  const K = 1.35, c = frame(deg, x0 + 15.8 * Math.cos(deg * D), -7 + 15.8 * Math.sin(deg * D), 4, K);
  s.gem(c, glow, poly(6, 2.9, 2.3), 0.9, 0.8);
  for (const g of [1, -1]) s.plate(c, bone, flip(q === 0 ? [[-5, 0.8], [-2.6, 3.6], [2.4, 4], [6, 1.6], [2.6, 2.4], [-1.4, 2.1], [-3.4, 0.2]] : q === 1 ? [[-5, 0.8], [-3, 4.4], [1, 6.6], [7.6, 6.2], [2.4, 4.2], [-1.4, 2.2], [-3.4, 0.2]] : [[-5, 0.8], [-3, 3.8], [7.4, 4.8], [7.6, 2.6], [0, 2.4], [-3.4, 0.2]], g), 0.5, 1.4, -0.6);
}
