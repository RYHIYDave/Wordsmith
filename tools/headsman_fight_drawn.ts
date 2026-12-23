// THE HEADSMAN'S NEW FIGHT, DRAWN: the figures in it (tools/headsman_fight_drawn.py lays them out over his yard). Nothing of this is in the game.
//   npx tsx tools/headsman_fight_drawn.ts <out dir> [names]     one picture an actor, and actors.json: where its floor point is in it, where his things
//   are, and the sheet his blade has swept
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { buildHa } from '../src/art/headsman_anew';
import type { HaExtra } from '../src/art/headsman_anew';
import { clothOf } from '../src/art/headsman_anew_cloth';
import type { Hung } from '../src/art/headsman_anew_cloth';
import { HA_DIE, builtAt, hungOf, paintOldAt } from '../src/art/headsman_anew_moves';
import { tall } from '../src/art/headsman_anew_tall';
import { AXE2_LEN, H2_BODY as B, HAFT_TOP, axe2Of } from '../src/art/headsman2';
import { HEADSMAN_2, H2_READY as R } from '../src/art/headsman2_moves';
import { bonesOf } from '../src/art/headsman2_scene';
import type { Stand } from '../src/art/headsman2_scene';
import { footOn } from '../src/art/bosses3';
import type { Plant } from '../src/art/bosses3';
import { momentOf } from '../src/art/new_mobs3';
import type { MobMove, Moment } from '../src/art/new_mobs3';
import { Solid7, along, paint7, ramp7, ring } from '../src/art/anew_solid';
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { edge, hash } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { stage } from '../src/art/skin';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../src/art/skeleton';
import type { Bones, Key3, Skeleton, V3 } from '../src/art/skeleton';
import { encodePng } from './png.mjs';

const out = process.argv[2], only = process.argv[3]?.split(',');
mkdirSync(out, { recursive: true });
const D = Math.PI / 180;
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, d = 0): V3 => { let p = add(c, mul(x, a)); if (y) p = add(p, mul(y, b)); if (z) p = add(p, mul(z, d)); return p; };
const sq = (a: V3, to: V3): V3 => norm(sub(a, mul(to, dot(a, to))), [0, 0, 1]);

// --- THE MOON AXE: the one great thing that is his alone. A crescent as tall as his back, and its edge is the light he fights by ----------------------
const STEEL = ramp7('#100e2c', '#1e1f4a', '#343a68', '#525e88', '#7684a4', '#a4b2c6', '#dce4ea');
/** What its light does to him: his own tones, gone to moonlight, no paler than they were. */
const LIGHT = ramp7('#14122e', '#25244c', '#403f70', '#686894', '#9698ba', '#c4c6dc', '#f0f0f8');
const DULL = ramp7('#0c0a20', '#171633', '#262748', '#3a3d5c', '#52566f', '#6e7284', '#8e909c');
const MOON = ramp7('#6e6ca4', '#9a98c8', '#c4c2e2', '#e2e0f2', '#f4f2fa', '#fffdf6', '#ffffff');
const RUSTED = ramp7('#120e22', '#201a32', '#332c44', '#4a4254', '#625a66', '#7a727a', '#989094');
const IRON = ramp7('#0e0c28', '#1e1c42', '#383860', '#5c607e', '#8a92a4', '#bcc6ca', '#f0f4ec');
const TOP = 58, LOW = 40;
interface Axe { butt: V3; pt: V3; out: V3 }
/** A place on the blade: `y` -1 (its lower horn) to 1 (its upper), `u` 0 the hollow side to 1 the edge. */
function onMoon(a: Axe, y: number, u: number): V3 {
  const h = y > 0 ? y * TOP : y * LOW, eye = at3(a.butt, a.pt, AXE2_LEN - 4);
  // the edge a wide bow whose horns sweep back over the haft; the hollow side a deeper bow inside it
  const e = 47 - 40 * Math.abs(y) ** 2.1, i = 15 + (e - 15) * Math.abs(y) ** 1.35 - 5 * (1 - Math.abs(y));
  return at3(eye, a.out, i + (e - i) * u, a.pt, h);
}
function moonAxe(b: Solid7, a: Axe, shine: number): V3 {
  const n = norm(cross(a.pt, a.out)), steel = b.stuff({ ramp: shine > 0.3 ? STEEL : DULL, gain: 1.15, lift: shine > 0.3 ? 0.02 : -0.06, gloss: shine > 0.3 ? 0.95 : undefined, shine: 1, whole: 6, least: shine > 0.3 ? 2 : 1 });
  const ground = shine > 0.05 ? b.stuff({ ramp: MOON, gain: 0.7, lift: 0.16 + 0.3 * shine, takes: 0, glows: true, bold: 1.6 }) : 0, blunt = b.stuff({ ramp: RUSTED, gain: 1.2, lift: 0.02, bold: 1.5 }), iron = b.stuff({ ramp: IRON, gain: 1.3, lift: -0.06, gloss: 0.9, shine: 1, bold: 1.2 });
  const N = 28, Y = (j: number): number => (j / N) * 2 - 1, lit = (y: number): boolean => (y + 1) / 2 <= shine + 1e-6;
  const nick = (j: number): number => (shine < 0.98 && !lit(Y(j)) ? [0, 3.4, 0.6, 0, 4.6, 1.2, 0, 2.2][j % 8] : 0);
  const P = (j: number, u: number, side: number): V3 => at3(onMoon(a, Y(j), u), n, side * (2.6 - 1.9 * u) * (1 - 0.6 * Math.abs(Y(j)) ** 3));
  const E = (j: number): V3 => at3(onMoon(a, Y(j), 1), a.out, -nick(j));
  for (const side of [1, -1]) for (let j = 0; j < N; j++) {
    const U = [0, 0.4, 0.78];
    for (let i = 0; i < 2; i++) { const p = P(j, U[i], side), q = P(j, U[i + 1], side), r = P(j + 1, U[i + 1], side), t = P(j + 1, U[i], side), no = mul(n, side); b.tri('moon', steel, p, q, r, i ? 0.05 : -0.05, -1, undefined, no); b.tri('moon', steel, p, r, t, i ? 0.05 : -0.05, -1, undefined, no); }
    b.quad(lit(Y(j)) ? 'edge' : 'edgedull', lit(Y(j)) ? ground : blunt, P(j, 0.78, side), E(j), E(j + 1), P(j + 1, 0.78, side));
  }
  // its neck: two arms of iron from the haft to the hollow side, and the eye they come from
  const eye = at3(a.butt, a.pt, AXE2_LEN - 4);
  b.block('mhead', iron, at3(eye, a.out, -0.4), mul(a.out, 4.2), mul(n, 3.4), mul(a.pt, 8));
  for (const y of [0.34, -0.36]) { const to = onMoon(a, y, 0.12); b.loft(`marm${y}`, iron, along([{ p: at3(eye, a.pt, y * 12), x: 3.4, y: 2.6 }, { p: lerp3(at3(eye, a.pt, y * 12), to, 0.55), x: 2.6, y: 2.2 }, { p: to, x: 3.4, y: 1.8 }], n, 6), { cap: [true, true] }); }
  b.loft('mpoll', iron, along([{ p: at3(eye, a.out, -4), x: 3.8, y: 3.2 }, { p: at3(eye, a.out, -12), x: 3.0, y: 2.4 }, { p: at3(eye, a.out, -19, a.pt, 3), x: 0.4, y: 0.4 }], n, 5), { cap: [true, true] });
  if (shine > 0.05) for (let k = 0; k < 5; k++) { const y0 = -1 + (2 * shine * k) / 5, y1 = -1 + (2 * shine * (k + 1)) / 5; b.glows.push({ a: onMoon(a, y0, 1), b: onMoon(a, y1, 1), r: 16 + 20 * shine, k: 0.4 + 0.45 * shine }); }
  return onMoon(a, 0.05, 1);
}
const OLD_BLADE = /^(head|poll|blade|bevel|tassel|cap)$/;
function newBlade(b: Solid7, a: Axe | null, shine: number): V3 | null {
  const nm = b.partNames();
  for (const q of b.tris) if (OLD_BLADE.test(nm[q.g])) (q as { p: unknown }).p = [[0, 0, 40], [0, 0, 40], [0, 0, 40]];
  b.fire = LIGHT;
  return a ? moonAxe(b, a, shine) : null;
}

// --- ONE OF HIS HEADS: a skull with deep holes, a torn jaw, a rag of its blindfold ---------------------------------------------------------------------
const BONE = ramp7('#1a1030', '#34203e', '#5c3c4e', '#8e6a66', '#c09c84', '#e2cba6', '#f8ecca'), PIT = ramp7('#0a0416', '#0a0416', '#0e061a', '#120820', '#160a26', '#1a0c2a', '#1e0e2e');
const RAG = ramp7('#0e0420', '#1c0828', '#320a30', '#520c32', '#7c1230', '#ae1e34', '#dc4640');
function skull(b: Solid7, c: V3, f: V3, u0: V3, r: number, gape: number, i = 0): void {
  const u = sq(u0, f), l = cross(u, f), bone = b.stuff({ ramp: BONE, gain: 1.5, lift: -0.02, edge: true, whole: 4 }), pit = b.stuff({ ramp: PIT, takes: 0 }), hot = b.stuff({ ramp: ramp7('#ff2f74', '#ff2f74', '#ff3f7e', '#ff4f8a', '#ff5f94', '#ff74a0', '#ff8cb0'), takes: 0, glows: true, bold: 1.8 }), rag = b.stuff({ ramp: RAG, gain: 1.5, lift: 0.02, edge: true });
  const P = (x: number, y: number, z: number): V3 => at3(c, f, x * r, l, y * r, u, z * r), rg = (x: number, w: number, z0: number, z1: number): V3[] => [[0, 1], [0.72, 0.72], [1, 0.05], [0.8, -0.6], [0.3, -1], [-0.3, -1], [-0.8, -0.6], [-1, 0.05], [-0.72, 0.72]].map(([y, z]) => P(x, y * w, z > 0 ? z * z1 : -z * z0));
  b.loft(`sk${i}`, bone, [rg(-1.05, 0.35, -0.1, 0.45), rg(-0.8, 0.78, -0.45, 0.86), rg(-0.15, 0.95, -0.62, 1.06), rg(0.5, 0.82, -0.62, 0.92), rg(0.86, 0.62, -0.6, 0.56), rg(0.98, 0.42, -0.56, 0.2)], { cap: [true, true], dk: (k, j) => (j % 3 === 1 ? -0.05 : 0.03) });
  for (const s of [1, -1]) {
    // (brow, cheek and the pit between them)
    b.loft(`skpit${i}${s}`, pit, [[[0.18, 0.34], [0.62, 0.3], [0.66, -0.02], [0.36, -0.16], [0.14, 0.02]].map(([y, z]) => P(1.0 - 0.28 * Math.abs(y), y * s, z)), [[0.2, 0.3], [0.56, 0.26], [0.6, 0], [0.36, -0.12], [0.18, 0.02]].map(([y, z]) => P(0.98, y * s, z))], { cap: [true, true] });
    b.ball(`skeye${i}${s}`, hot, P(1.04, 0.38 * s, 0.1), mul(f, 0.1 * r), mul(l, 0.15 * r), mul(u, 0.12 * r), 3, 5);
    b.loft(`skbrow${i}${s}`, bone, along([{ p: P(1.02, 0.1 * s, 0.3), x: 0.12 * r, y: 0.12 * r }, { p: P(0.92, 0.7 * s, 0.44), x: 0.1 * r, y: 0.1 * r }], u, 4), { cap: [true, true] });
  }
  b.loft(`sknose${i}`, pit, [[P(1.03, 0, -0.1), P(1.03, 0.12, -0.32), P(1.03, -0.12, -0.32)], [P(1.05, 0, -0.12), P(1.05, 0.1, -0.31), P(1.05, -0.1, -0.31)]], { cap: [true, true] });
  // teeth above, the jaw hung open under them, a tooth gone here and there
  const a = gape * 0.9, J = (x: number, y: number, z: number): V3 => { const dx = x + 0.1, dz = z + 0.4, ca = Math.cos(a), sa = Math.sin(a); return P(-0.1 + dx * ca + dz * sa, y, -0.4 - dx * sa + dz * ca); };
  b.loft(`skmaw${i}`, pit, [[P(0.86, 0.36, -0.5), P(0.86, -0.36, -0.5), J(0.8, -0.34, -0.56), J(0.8, 0.34, -0.56)], [P(0, 0.4, -0.5), P(0, -0.4, -0.5), J(0, -0.4, -0.56), J(0, 0.4, -0.56)]], { cap: [true, true] });
  b.loft(`skjaw${i}`, bone, [[[-0.2, 0.62], [-0.2, 0.44]], [[0.5, 0.56], [0.5, 0.38]], [[0.9, 0.3], [0.82, 0.2]]].flatMap((q) => [q]).map(([[x, y], [x2, y2]]) => [J(x, y, -0.58), J(x, y, -0.92), J(x, -y, -0.92), J(x, -y, -0.58), J(x2, -y2, -0.6), J(x2, y2, -0.6)]), { cap: [true, true], dk: () => -0.03 });
  for (let k = 0; k < 6; k++) { const y = (k - 2.5) * 0.13; if (k !== (i * 2 + 1) % 6) b.block(`skt${i}${k}`, bone, P(0.98 - Math.abs(y) * 0.3, y, -0.64), mul(f, 0.05 * r), mul(l, 0.052 * r), mul(u, 0.12 * r)); if (k !== (i + 4) % 6) b.block(`skb${i}${k}`, bone, J(0.88 - Math.abs(y) * 0.4, y, -0.5), mul(f, 0.05 * r), mul(l, 0.052 * r), mul(u, 0.12 * r)); }
  // the band they bound his eyes with, slipped up over the brow, its ends flying
  b.loft(`skrag${i}`, rag, [0.62, 0.9].map((z, q) => Array.from({ length: 10 }, (_, j) => { const an = (j / 10) * 2 * Math.PI, w = q ? 0.72 : 0.96; return P(Math.cos(an) * w * 0.98 - 0.1, Math.sin(an) * w * 0.93, z - 0.12 * Math.cos(an)); })), {});
  b.loft(`skend${i}`, rag, [0, 1, 2, 3].map((k) => { const p = P(-1.0 - 0.45 * k, 0.1 * k, 0.75 + 0.22 * Math.sin(k * 1.7)); return [at3(p, u, 0.16 * r), at3(p, u, -0.16 * r)]; }), { open: true, back: rag });
}

// --- HIS POSES: his hands said, the axe in them -------------------------------------------------------------------------------------------------------
type Foot = Plant & { lift?: number };
interface Hold { az?: number; twist?: number; px?: number; py?: number; pz?: number; lean?: number; bend?: number; hunch?: number; rh: V3; pt: V3; out: V3; hold?: number; lh?: V3 | number; le?: V3; re?: V3; L: Foot; R: Foot; look?: [number, number, number] }
interface Key { at: number; h: Hold }
const poseOf = (h: Hold): Partial<Bones> => {
  const pt = norm(h.pt), hold = h.hold ?? 40, butt = at3(h.rh, pt, -hold);
  const st: Stand = { az: h.az ?? -20, twist: h.twist ?? 0, px: h.px ?? 0, py: h.py ?? 0, pz: h.pz ?? -4, lean: h.lean ?? 6, bend: h.bend ?? 6, hunch: h.hunch ?? 4, eye: at3(h.rh, pt, AXE2_LEN - hold), pt, out: sq(h.out, pt), hold,
    lh: typeof h.lh === 'number' ? at3(butt, pt, h.lh) : h.lh ?? [16, 14, 58], le: h.le ?? [-0.2, 0.8, -0.6], re: h.re ?? [-0.3, -0.8, -0.5] };
  const feet = { ...footOn(B, 'L', h.L, h.L.lift ?? 0), ...footOn(B, 'R', h.R, h.R.lift ?? 0) }, k = h.look ?? [0, -10, 0];
  return { ...bonesOf(st, feet), ...feet, faceTurn: k[0], faceUp: k[1], faceTilt: k[2] };
};
const tallOf = (s: Skeleton, m: Moment): Skeleton => {
  const a = axe2Of(s, m.q), on = (p: V3): number => { const k = Math.max(0, Math.min(1, (len(sub(p, at3(a.butt, s.point, dot(sub(p, a.butt), s.point)))) - 2.6) / 14)); return 1 - k * k * (3 - 2 * k); };
  return tall(s, m.q as unknown as Bones, on(s.handL), on(s.handR));
};
interface Fig { m: Moment; w: Hung; ax: (t: number) => Axe }
/** Through his keys to the last of them; `wind` on his cloth as he goes. */
function fig(name: string, keys: Key[], at: number, wind: V3 = [0, 0, 0], rush = 0): Fig {
  const K: Key3[] = keys.map((k, i) => ({ at: k.at, pose: poseOf(k.h), ease: i ? 'io' : undefined }) as Key3), mv: MobMove = { name: `d:${name}`, rest: R, motion: { keys: K } };
  const n = Math.round(at * 30) + 1, way = norm(mul(wind, 1), [-1, 0, 0]);
  const H = clothOf(`d:${name}`, HEADSMAN_2, mv, { n, fps: 30, loop: false, bones: tallOf, wind: () => wind, rush: rush ? () => [rush, way] : undefined });
  const m0 = momentOf(HEADSMAN_2, mv, at);
  return { m: { ...m0, s: tallOf(m0.s, m0) }, w: H[n - 1], ax: (t) => { const q = momentOf(HEADSMAN_2, mv, t), a = axe2Of(q.s, q.q); return { butt: a.butt, pt: q.s.point, out: a.out }; } };
}
const over = (p: V3): V3 => { const q = norm(p); return [q[2], 0, -q[0]]; };
/** Square to the haft and as broad to the eye as can be, on the side of `want`. */
const broad = (p: V3, view: keyof typeof EIGHT_VIEW, want: V3): V3 => { const o = norm(cross(norm(p), stage(EIGHT_VIEW[view], 0, 0, { w: 8, h: 8 }).eye)); return dot(o, want) < 0 ? mul(o, -1) : o; };
const flat = (p: V3): V3 => { const q = norm(p); return norm([-q[1], q[0], 0]); };
const G: Hold = { az: -28, twist: 4, rh: [12, -20, 66], pt: [-0.28, -0.2, 0.94], out: [0.25, -1, 0.1], hold: 50, lh: [18, 13, 60], L: { at: [15, 9], turn: 10 }, R: { at: [-12, -9], turn: -30 } };
const S = {
  look: { ...G, az: -8, twist: -6, lean: 2, bend: 2, hunch: 2, rh: [12, -26, 62], pt: [-0.1, -0.12, 1], out: [0.5, -1, 0], hold: 46, lh: [6, 22, 58], le: [-0.6, 0.8, -0.3], L: { at: [12, 13], turn: 20 }, R: { at: [-10, -13], turn: -30 }, look: [6, -12, 6] } as Hold,
  // 1 THE STROKE FROM THE SHOULDER
  up: { az: -24, twist: -34, px: -7, pz: -7, lean: -8, bend: -8, rh: [-8, -18, 108], pt: [-0.8, -0.28, 0.42], out: over([-0.8, -0.28, 0.42]), hold: 34, lh: 8, le: [0.3, 0.9, 0.1], re: [-0.7, -0.6, 0.1], L: { at: [22, 8], turn: 6, lift: 9, pitch: -14 }, R: { at: [-18, -9], turn: -40 }, look: [0, -12, 8] } as Hold,
  top: { az: -10, twist: -8, px: 3, pz: -6, lean: 8, bend: 8, rh: [14, -10, 116], pt: [0.25, -0.12, 0.96], out: over([0.25, -0.12, 0.96]), hold: 34, lh: 8, L: { at: [32, 8], turn: 4 }, R: { at: [-18, -9], turn: -30, pitch: 20 } } as Hold,
  hit: { az: 6, twist: 16, px: 17, pz: -17, lean: 26, bend: 20, rh: [46, 0, 50], pt: [0.94, 0.12, -0.34], out: over([0.94, 0.12, -0.34]), hold: 32, lh: 6, L: { at: [42, 7], turn: 2 }, R: { at: [-20, -10], turn: -24, pitch: 38 }, look: [4, -18, 0] } as Hold,
  past: { az: 14, twist: 40, px: 14, pz: -15, lean: 24, bend: 20, rh: [34, 24, 44], pt: [0.4, 0.86, -0.36], out: broad([0.4, 0.86, -0.36], 'side', [0, 0.2, -1]), hold: 32, lh: 8, le: [-0.4, 0.8, 0.2], L: { at: [42, 7], turn: 10 }, R: { at: [-14, -14], turn: -20, pitch: 34 }, look: [30, -16, 0] } as Hold,
  // 2 THE HEADS
  kick0: { ...G, az: -6, pz: -8, lean: 4, rh: [-2, -20, 84], pt: [-0.9, -0.1, 0.44], out: over([-0.9, -0.1, 0.44]), hold: 40, lh: [10, 20, 64], L: { at: [10, 7], turn: 10 }, R: { at: [-26, -7], turn: -10, lift: 18, pitch: 30 } } as Hold,
  kick: { az: 12, twist: -24, px: -5, pz: -3, lean: -16, bend: -4, rh: [-6, -26, 82], pt: [-0.92, -0.16, 0.36], out: over([-0.92, -0.16, 0.36]), hold: 42, lh: [16, 34, 82], le: [-0.4, 0.9, 0], L: { at: [2, 7], turn: 16, pitch: 12 }, R: { at: [62, -4], turn: 0, lift: 40, pitch: -30 }, look: [0, -16, -6] } as Hold,
  bit: { az: 14, twist: 18, px: -12, pz: -9, lean: -22, bend: -14, hunch: 0, rh: [-18, -30, 56], pt: [-0.86, -0.34, -0.12], out: broad([-0.86, -0.34, -0.12], 'side', [0, 0, 1]), hold: 44, lh: [54, 8, 92], le: [0, 0.4, -0.9], L: { at: [22, 10], turn: 20, lift: 12, pitch: -26 }, R: { at: [-20, -10], turn: -50 }, look: [10, 14, 14] } as Hold,
  // 3 FROM THE WALL
  run0: { ...G, az: 0, lean: 20, bend: 10, rh: [8, -16, 88], pt: [-0.9, -0.12, 0.42], out: over([-0.9, -0.12, 0.42]), hold: 36, lh: [-10, 18, 60], L: { at: [-24, 6], turn: 0, lift: 16, pitch: 50 }, R: { at: [18, -6], turn: 0 } } as Hold,
  run: { az: 0, twist: 12, px: 6, pz: -5, lean: 26, bend: 10, hunch: 6, rh: [14, -16, 84], pt: [-0.92, -0.1, 0.38], out: over([-0.92, -0.1, 0.38]), hold: 36, lh: [28, 14, 66], le: [-0.8, 0.4, -0.4], L: { at: [-30, 5], turn: 0, lift: 24, pitch: 62 }, R: { at: [32, -5], turn: 0, lift: 4, pitch: -18 }, look: [0, -4, 0] } as Hold,
  leap: { az: -6, twist: -14, px: 4, pz: 6, lean: -18, bend: -24, hunch: 0, rh: [0, -9, 134], pt: [-0.84, -0.06, 0.54], out: over([-0.84, -0.06, 0.54]), hold: 26, lh: 6, le: [0.5, 0.8, 0.2], re: [0.4, -0.8, 0.2], L: { at: [26, 8], turn: 0, lift: 40, pitch: 24 }, R: { at: [-30, -8], turn: 0, lift: 36, pitch: 66 }, look: [0, -34, 0] } as Hold,
  haul: { az: 0, twist: 0, px: -20, pz: -17, lean: -26, bend: 6, hunch: 8, rh: [22, -3, 58], pt: [0.74, 0, -0.67], out: [-0.67, 0, -0.74], hold: 36, lh: 8, L: { at: [26, 8], turn: 4, lift: 0, pitch: -16 }, R: { at: [-8, -11], turn: -34 }, look: [0, -24, 0] } as Hold,
  slam: { az: 0, twist: 4, px: 12, pz: -26, lean: 30, bend: 26, rh: [42, -2, 42], pt: [0.9, 0.02, -0.44], out: over([0.9, 0.02, -0.44]), hold: 32, lh: 6, L: { at: [30, 9], turn: 4 }, R: { at: [-22, -10], turn: -20, pitch: 48 }, look: [0, -14, 0] } as Hold,
  // 5 THE AXE GOES ROUND
  cast0: { az: -40, twist: -46, px: -8, pz: -9, lean: 0, bend: 0, rh: [-26, -30, 80], pt: [-0.72, -0.66, 0.2], out: flat([-0.72, -0.66, 0]), hold: 20, lh: [26, 14, 82], L: { at: [20, 8], turn: 0 }, R: { at: [-18, -8], turn: -50 } } as Hold,
  cast: { az: 26, twist: 36, px: 20, pz: -14, lean: 24, bend: 16, rh: [58, 12, 88], pt: [0.96, 0.2, 0.1], out: [0, 1, 0], hold: 30, lh: [-22, 26, 66], le: [-0.6, 0.6, 0.2], re: [0.1, -0.8, -0.5], L: { at: [38, 7], turn: 10 }, R: { at: [-30, -8], turn: -10, lift: 20, pitch: 66 }, look: [6, 0, 0] } as Hold,
  bare: { az: 0, twist: 24, px: 16, pz: -13, lean: 24, bend: 14, rh: [46, -10, 74], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [40, 20, 60], re: [-0.2, -0.9, 0], le: [-0.2, 0.9, -0.2], L: { at: [32, 8], turn: 0 }, R: { at: [-26, -9], turn: -20, lift: 6, pitch: 50 }, look: [0, -14, 0] } as Hold,
  miss: { az: 40, twist: 24, px: -8, pz: -6, lean: -12, bend: -10, rh: [16, -34, 124], pt: [0, 0, 1], out: [1, 0, 0], hold: 30, lh: [8, 34, 70], re: [0.2, -0.8, -0.4], L: { at: [16, 11], turn: 30, lift: 10, pitch: -20 }, R: { at: [-16, -11], turn: -40 }, look: [-26, 24, -10] } as Hold,
  // 6 AT THE HEIGHT OF YOUR NECK
  wind: { az: -34, twist: -58, px: -4, pz: -19, lean: 10, bend: 10, rh: [-16, -32, 66], pt: [-0.72, -0.66, 0.2], out: broad([-0.72, -0.66, 0.2], 'side', [0, -0.3, 1]), hold: 26, lh: 6, le: [0.4, 0.6, -0.5], re: [-0.8, -0.3, -0.4], L: { at: [28, 12], turn: 0 }, R: { at: [-22, -13], turn: -54 }, look: [4, -10, 10] } as Hold,
  sweep: { az: 0, twist: 10, px: 8, pz: -22, lean: 14, bend: 8, rh: [44, -14, 62], pt: [0.86, -0.5, 0.04], out: broad([0.86, -0.5, 0.04], 'side', [0.3, 0.8, 0]), hold: 12, lh: 2, L: { at: [38, 13], turn: 10 }, R: { at: [-26, -12], turn: -40, pitch: 20 }, look: [0, -12, 0] } as Hold,
  swept: { az: 40, twist: 44, px: 10, pz: -21, lean: 16, bend: 8, rh: [30, 38, 62], pt: [0.3, 0.95, 0.05], out: [-0.66, 0.26, -0.7], hold: 12, lh: 2, le: [-0.6, 0.5, -0.4], L: { at: [38, 13], turn: 30 }, R: { at: [-20, -18], turn: -10, pitch: 34 }, look: [20, -12, 0] } as Hold,
  under: { az: 10, twist: -8, px: -10, pz: -32, lean: -10, bend: 8, hunch: 12, rh: [16, -22, 104], pt: [0, 0, 1], out: [1, 0, 0], hold: 40, lh: [20, 24, 108], le: [0.1, 0.9, -0.2], re: [0.1, -0.9, -0.2], L: { at: [26, 14], turn: 20 }, R: { at: [-24, -13], turn: -30, pitch: 60 }, look: [0, 40, 0] } as Hold,
  // 4 HE HONES: sat on his own block, the moon in his lap
  sit: { az: 4, twist: -8, px: -8, pz: -36, lean: 16, bend: 12, hunch: 14, rh: [26, 4, 46], pt: [0.12, -1, 0.1], out: broad([0.12, -1, 0.1], 'toward', [0, 0, 1]), hold: 62, lh: [34, -40, 92], le: [0.4, 0.7, -0.4], re: [-0.3, -0.8, -0.3], L: { at: [30, 14], turn: 18 }, R: { at: [26, -14], turn: -20 }, look: [-34, -26, -12] } as Hold,
};
const K1 = (a: Hold, b: Hold, d = 0.3): Key[] => [{ at: 0, h: a }, { at: d, h: b }];
interface Actor { f?: () => Fig; view: keyof typeof EIGHT_VIEW; k: number; shine?: number; free?: boolean; sweep?: [number, number]; more?: (b: Solid7, M: Moment | null, keys: Record<string, V3>) => void; die?: number; old?: boolean; eyes?: number; axeAt?: Axe }
const K = 1.62, k1 = 1.08;
const stone = (b: Solid7, c: V3, way: V3): void => { const g = b.stuff({ ramp: ramp7('#24223a', '#34324c', '#5e5b7c', '#8884a4', '#aaa6c0', '#c8c4d4', '#e4e0e8'), gain: 1.2 }), w = norm(way), x = sq([0, 0, 1], w); b.block('stone', g, c, mul(w, 9), mul(x, 2.6), mul(cross(w, x), 2.6)); };
const whet = (y: number, shine: number): Actor => ({ f: () => { const p = S.sit, e: Axe = { butt: at3(p.rh, norm(p.pt), -62), pt: norm(p.pt), out: sq(p.out, norm(p.pt)) }, at = at3(onMoon(e, y, 1), e.out, 6); return fig(`sit${y}`, K1({ ...p, lh: at3(at, [0, 1, 0], 4) }, { ...p, lh: at }, 0.3), 0.3); },
  view: 'toward', k: K, shine, more: (b, M, keys) => { const e = norm(S.sit.pt), q = sq(S.sit.out, e); stone(b, at3(M!.s.handL, q, -3.4), at3(e, q, -y * 0.8)); keys.stone = at3(M!.s.handL, q, -6);
    // (his block under him, the stroke of the axe across it)
    const w = b.stuff({ ramp: ramp7('#1c1028', '#34203a', '#583840', '#865648', '#b27c58', '#d8a878', '#f4d6a4'), gain: 1.4, edge: true, whole: 5 }), rg = (z: number, r: number): V3[] => ring([-9, 1, z], [r, 0, 0], [0, r * 1.15, 0], 8, undefined, 22); b.loft('hisblock', w, [rg(0, 19), rg(3, 17.5), rg(17, 16.5), rg(20, 17.5)], { cap: [true, true] }); } });
const A: Record<string, Actor> = {
  old: { old: true, view: 'toward', k: 1 },
  look: { f: () => fig('look', K1(G, S.look), 0.3), view: 'toward', k: 2.2, shine: 1 },
  up: { f: () => fig('up', K1(G, S.up, 0.4), 0.4), view: 'side', k: K, shine: 1 },
  hit: { f: () => fig('hit', [{ at: 0, h: S.up }, { at: 0.07, h: S.top }, { at: 0.14, h: S.hit }], 0.14, [-1500, 0, 0], 0.5), view: 'side', k: K, shine: 1, sweep: [0.02, 0.14] },
  past: { f: () => fig('past', [{ at: 0, h: S.hit }, { at: 0.16, h: S.past }], 0.16, [-400, -500, 0]), view: 'side', k: K, shine: 0.8 },
  kick: { f: () => fig('kick', K1(S.kick0, S.kick, 0.2), 0.2, [-1300, 0, 0], 0.55), view: 'side', k: K, shine: 0.8 },
  bit: { f: () => fig('bit', K1(G, S.bit, 0.24), 0.24, [500, 0, 0]), view: 'side', k: K, shine: 0.8, eyes: 1.6, more: (b, M, keys) => { const s = M!.s, d = norm(sub(s.elbowL, s.handL)); skull(b, at3(lerp3(s.handL, s.elbowL, 0.12), [0, 0, 1], 3, [1, 0, 0], 9), norm([-0.6, -0.7, -0.1]), [0.1, 0, 1], 11, 0.9, 3); keys.bite = s.handL; void d; } },
  runs: { f: () => fig('run', K1(S.run0, S.run, 0.2), 0.2, [-1900, 0, 0], 0.85), view: 'side', k: K, shine: 1 },
  runF: { f: () => fig('run', K1(S.run0, S.run, 0.2), 0.2, [-1900, 0, 0], 0.85), view: 'front', k: K, shine: 1 },
  runL: { f: () => fig('run', K1(S.run0, S.run, 0.2), 0.2, [-1900, 0, 0], 0.85), view: 'frontL', k: K, shine: 1 },
  leap: { f: () => fig('leap', K1(S.run, S.leap, 0.2), 0.2, [-1500, 0, 300], 0.7), view: 'side', k: K, shine: 1, eyes: 1.6 },
  slam: { f: () => fig('slam', [{ at: 0, h: S.leap }, { at: 0.12, h: S.slam }], 0.12, [-600, 0, 700]), view: 'side', k: K, shine: 0.1, sweep: [0, 0.12] },
  haul: { f: () => fig('haul', K1(S.slam, S.haul, 0.4), 0.4), view: 'side', k: K, shine: 0.6 },
  hone1: whet(-0.55, 0.12), hone2: whet(0.1, 0.55), hone3: whet(0.62, 1),
  cast: { f: () => fig('cast', K1(S.cast0, S.cast, 0.16), 0.16, [-900, -300, 0], 0.3), view: 'side', k: K, free: true },
  bare: { f: () => fig('bare', K1(G, S.bare, 0.24), 0.24, [-900, 0, 0], 0.4), view: 'side', k: k1, free: true, eyes: 1.6 },
  miss: { f: () => fig('miss', K1(G, S.miss, 0.24), 0.24, [500, 0, 0]), view: 'toward', k: K, free: true, eyes: 1.6 },
  wind: { f: () => fig('wind', K1(G, S.wind, 0.4), 0.4), view: 'side', k: K, shine: 1, eyes: 1.6 },
  sweep: { f: () => fig('sweep', [{ at: 0, h: S.wind }, { at: 0.16, h: S.sweep }], 0.16, [-300, 1200, 0], 0.4), view: 'side', k: K, shine: 1, sweep: [0.03, 0.16] },
  under: { f: () => fig('under', K1(S.swept, S.under, 0.3), 0.3), view: 'side', k: K, free: true, eyes: 1.8 },
  die1: { die: 0.62, view: 'toward', k: K, shine: 0.55 }, die2: { die: 1.12, view: 'toward', k: K, shine: 0.25 }, die3: { die: 2.5, view: 'toward', k: K, shine: 0 },
  axeA: { view: 'side', k: K, shine: 1, axeAt: { butt: [-70, 0, 60], pt: [1, 0, 0.12], out: broad([1, 0, 0.12], 'side', [0, 1, 0]) } },
  axeB: { view: 'side', k: k1, shine: 0.8, axeAt: { butt: [-40, 30, 74], pt: norm([0.8, -0.6, 0]), out: broad([0.8, -0.6, 0], 'side', [0, 0, 1]) } },
  axeL: { view: 'side', k: K, shine: 0.3, axeAt: { butt: [-50, 0, 4], pt: norm([1, 0.5, 0]), out: norm([0.4, -0.9, 0.12]) } },
  axeS: { view: 'side', k: K, shine: 0.6, axeAt: { butt: [-86, 0, 74], pt: norm([1, 0, 0.1]), out: norm([0.1, 0.1, -1]) } },
  skA: { view: 'toward', k: K, more: (b) => skull(b, [0, 0, 11], norm([1, 0.15, 0.2]), [0, 0, 1], 11, 0.75, 0) },
  skB: { view: 'side', k: K, more: (b) => skull(b, [0, 0, 13], norm([0.5, -0.6, 0.35]), [0.1, 0.5, 0.8], 11, 0.6, 1) },
  skC: { view: 'toward', k: K, more: (b) => skull(b, [0, 0, 12], norm([0.8, 0.5, 0.5]), [-0.5, 0.5, 0.7], 11, 1, 2) },
  skD: { view: 'toward', k: K, more: (b) => skull(b, [0, 0, 12], norm([0.8, -0.6, 0.1]), [0.1, -0.4, 0.9], 11, 1, 4) },
  basket: { view: 'toward', k: K, more: (b) => {
    const w = b.stuff({ ramp: ramp7('#1c1028', '#382034', '#5e3a3c', '#8a6048', '#b48a56', '#d6b072', '#f2d89a'), gain: 1.5, lift: 0.2, edge: true, bold: 1.2 }), dark = b.stuff({ ramp: PIT, takes: 0 }), ax = norm([0.8, 0.8, -0.2] as V3), u = sq([0, 0, 1], ax), l = cross(ax, u), c: V3 = [0, 0, 15];
    const rg = (d: number, r: number): V3[] => ring(at3(c, ax, d), mul(u, r), mul(l, r), 14);
    b.loft('bk', w, [rg(-15, 10), rg(-9, 12), rg(-3, 12.6), rg(3, 13.6), rg(9, 14.2), rg(14, 15)], { cap: [true, false], back: dark, dk: (i, j) => ((i + j) % 2 ? -0.12 : 0.06) }); b.loft('bkrim', w, [rg(13, 15.8), rg(16, 16), rg(16, 13.8)], {});
    b.loft('bkin', dark, [rg(8, 12.5), rg(9, 0.5)], { cap: [false, true] }); skull(b, at3(c, ax, 13, u, -4), norm([1, 0.4, 0.2]), [0, 0, 1], 10, 0.8, 5); } },
};
const J = `${out}/actors.json`, all = existsSync(J) ? JSON.parse(readFileSync(J, 'utf8')) : {};
for (const [name, a] of Object.entries(A)) {
  if (only && !only.includes(name)) continue;
  if (a.old) { const p = paintOldAt('idle', 0, 'toward').px; writeFileSync(`${out}/${name}.png`, encodePng(p.w, p.h, Buffer.from(p.d.buffer, p.d.byteOffset, p.d.length))); all[name] = { ax: 200, ay: 348, keys: {} }; continue; }
  const keys: Record<string, V3> = {}, view = EIGHT_VIEW[a.view];
  let b: Solid7, sheet: V3[][] = [];
  if (a.die !== undefined) {
    const g = builtAt('die', Math.round(a.die * 20), stage(view, 0, 0, { w: 8, h: 8 })); b = g.g.b; void HA_DIE; void hungOf;
    const x = g.g.axe; if (x) { keys.edge = newBlade(b, { butt: x.butt, pt: x.pt, out: x.out }, a.shine ?? 0)!; } keys.head = g.m.s.head;
    a.more?.(b, g.m, keys);
  } else if (a.f) {
    const f = a.f(), T = a.sweep?.[1], st = stage(view, 0, 0, { w: 8, h: 8 }), t = f.m.t, ax = a.free ? null : f.ax(t), x: HaExtra = { eyes: a.eyes ?? 1, axe: a.free ? null : undefined, curl: a.free ? 0.15 : 0.45 };
    b = buildHa(f.m, f.w, x, st.eye).b;
    const e = newBlade(b, ax, a.shine ?? 1); if (e) keys.edge = e;
    const s = f.m.s; Object.assign(keys, { handR: s.handR, handL: s.handL, head: s.head, chest: lerp3(s.ribs, s.neck, 0.4) });
    if (T !== undefined) for (let i = 0; i <= 24; i++) { const q = f.ax(a.sweep![0] + ((T - a.sweep![0]) * i) / 24); sheet.push([onMoon(q, -0.75, 0.75), onMoon(q, 0, 1), onMoon(q, 0.85, 0.8)]); }
    a.more?.(b, f.m, keys);
  } else { b = new Solid7(); b.fire = LIGHT; if (a.axeAt) { const w = b.stuff({ ramp: ramp7('#140a26', '#2a1634', '#4a2a40', '#744a48', '#a27256', '#cea070', '#f2d2a0'), gain: 1.3, bold: 1.6 }), q = a.axeAt, n = norm(cross(q.pt, q.out)); b.loft('haft', w, [0, 30, 60, AXE2_LEN + HAFT_TOP].map((h) => ring(at3(q.butt, q.pt, h), mul(q.out, 1.9), mul(n, 1.7), 6)), { cap: [true, true] }); keys.edge = moonAxe(b, q, a.shine ?? 1); keys.butt = q.butt; } a.more?.(b, null, keys); }
  for (const q of b.tris) (q as { p: unknown }).p = q.p.map((p) => mul(p, a.k));
  for (const s of b.stuffs) if (s.whole) s.whole *= a.k;
  for (const g of b.glows) { g.a = mul(g.a, a.k); g.b = mul(g.b, a.k); g.r *= a.k; }
  const st0 = stage(view, 0, 0, { w: 8, h: 8 });
  let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
  for (const q of b.tris) for (const p of q.p) { const [x, y] = st0.at(p); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const on = (v: number): number => v + ((2 - (v % 4) + 4) % 4), ax = on(Math.ceil(-x0) + 6), ay = on(Math.ceil(-y0) + 6), W = ax + Math.ceil(x1) + 7, H = ay + Math.ceil(y1) + 7, st = stage(view, ax, ay, { w: W, h: H });
  const px = paint7(b, st, [], W, H, null, null).px;
  edge(px, ENEMY_RIM);
  writeFileSync(`${out}/${name}.png`, encodePng(W, H, Buffer.from(px.d.buffer, px.d.byteOffset, px.d.length)));
  const p2 = (p: V3): number[] => st.at(mul(p, a.k)).map((v, i) => Math.round((v - (i ? ay : ax)) * 10) / 10);
  all[name] = { ax, ay, keys: Object.fromEntries(Object.entries(keys).map(([k, p]) => [k, p2(p)])), sheet: sheet.map((r) => r.map(p2)) };
}
void hash; void D;
writeFileSync(J, JSON.stringify(all));
