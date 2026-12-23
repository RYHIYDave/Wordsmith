// THE BATTLE THAT STOPPED: ITS ARMY, frozen in the middle of its charge. An army of no country that ever was: long quilted coats of red
// and gold, tall felt caps, fur, long spears; their faces glazed over with ice. Pictures only (tools/snow_look.ts).
// WHAT THE FLOOR'S BAKERS NEED OF THIS FILE (tools/godot_bake_snow.ts, godot_snow_battle.ts; art/snow_soldier.ts, snow_drummer.ts), whoever
// dresses the army anew: MARK, and `iced` telling by it what looks up; `drips` and `plain` in ManLook; `hat`, `girth`, `eyes`; `chest` and `butt`
// from buildMan; `standard`; the ramps by name (COAT, FELT, FURRY, HIDE, SKINS, STEEL, WOOD, BRASS, ICE), no colour in two of them that are to be
// dyed apart. Then: both bakers, `godot --headless --path godot --import`, tools/snow_force.ts and its card, soldier.gd COATS for the new colours.
import type { Ramp } from './kit';
import { add, cross, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { draw } from '../dev/sculpt';
import { ENEMY_RIM } from './mkit';
import type { Drawn, Hit } from '../dev/sculpt';
import { D, Fig, TAU, clamp01, dot3, hash, jointsOf, lerp3, mod, offRod, seg, shadeOf } from './snow_kit';
import type { Canvas, Frame, Joints, ManPose, Seg } from './snow_kit';

export const COAT = {
  red: ['#2a0a20', '#5a1428', '#962434', '#c8463a', '#ee8a5e'],
  gold: ['#3a1a20', '#74401e', '#b0742a', '#dca848', '#ffdc8c'],
  wine: ['#1e0a24', '#421432', '#702444', '#a0444c', '#d08068'],
} satisfies Record<string, Ramp>;
export const FURRY: Ramp = ['#1c1424', '#3a2a34', '#5e463e', '#8a6a52', '#bc9a74'];
export const FELT: Ramp = ['#17122a', '#2c2240', '#4a3a54', '#74606c', '#a8948c'];
export const FELT2: Ramp = ['#141430', '#24264c', '#3c406e', '#626894', '#9498bc'];
export const HIDE: Ramp = ['#160e18', '#2e1e28', '#4e3438', '#785244', '#a87c5c'];
export const STEEL: Ramp = ['#24223c', '#4c4c74', '#8a8cb4', '#d2cfe6', '#fff4ea'];
export const WOOD: Ramp = ['#1c1018', '#3a2024', '#66402e', '#96683e', '#c89a5e'];
export const BRASS: Ramp = ['#3a200e', '#6e4414', '#b07c24', '#e8bc4a', '#fff0a0'];
/** Ice and lying snow: violet to rose, never the hero's cyan. */
export const ICE: Ramp = ['#403a7c', '#6e68b6', '#a49cdc', '#dacdf2', '#fff2ea'];
export const LYING: Ramp = ['#544c94', '#7f70b2', '#b494c4', '#eab8b4', '#ffe4ce'];
export const SKINS: readonly Ramp[] = [
  ['#6c4048', '#a26a5c', '#cc9478', '#e8b896', '#fcdcbc'], ['#5c363e', '#8c5a4e', '#b88066', '#d8a480', '#f0c8a4'], ['#4c2c36', '#744840', '#9c6a54', '#c08e70', '#dcb494'],
];

const FRAME: Frame = { hipU: 27.5, hipOut: 3.7, thigh: 14.2, shin: 13.6, waist: [0, 0, 31], shoulder: [0, 7.8, 44], neck: [0.6, 0, 46.5], armUp: 12, armFore: 12 };

/** What is on his head: the tall felt cap, a deep fur hood, a low iron helm with a fur flap, or nothing but his hair. */
export type Hat = 'cap' | 'hood' | 'helm' | 'bare';
/** (`empty`: his hands hold what somebody else draws, along `arm` and `gripL`: src/art/snowfolk_*.ts) */
export type Kind = 'spear' | 'officer' | 'bearer' | 'archer' | 'empty';
export interface ManLook extends Partial<ManPose> {
  kind: Kind;
  coat?: keyof typeof COAT;
  /** The way of what he holds from his right fist; held in both hands, the left one so far along it. */
  arm?: V3;
  both?: number;
  gripL?: V3;
  /** How much of the shaft is behind the right fist, and before it. */
  shaft?: readonly [number, number];
  shout?: number;
  wind?: V3;
  fall?: readonly [number, number];
  lift?: number;
  hat?: Hat;
  /** Icicles on him or none, whatever his ice; and in the plain colours the game's own lists turn (tools/godot_bake_snow.ts). */
  drips?: boolean;
  plain?: boolean;
  /** How broad he is (1 as most). */
  girth?: number;
  /** Awake: his eyes burn as every enemy's do. Shut: still asleep in it. */
  eyes?: 'awake' | 'shut' | 'open';
  /** Which way his face looks (a yaw as the figures' own), as far as his neck goes. */
  look?: number;
  /** How deep in ice and snow he is (0 thawed to 1), and his own dice. */
  ice?: number;
  seed?: number;
}

/** HALF FREE: while `on`, only what lies on the far side of a line over the floor is still in ice (`dir` points to the warmth, `at` how far
 *  the ice still reaches that way, both in the picture's own floor). Set as one figure is drawn. */
export const MELT: { on: boolean; dir: V3; at: number } = { on: false, dir: [1, 0, 0], at: 0 };
const freed = (p: V3): boolean => MELT.on && dot3(p, MELT.dir) + (vnoise(p, 4, 91) - 0.5) * 7 > MELT.at;
/** (as the game bakes him: no ice painted; what looks up is told by the last bit of its blue) */
export const MARK = { on: false };
const mixc = (a: string, b: string, k: number): string => { const v = [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k)); return '#' + v.map((n) => n.toString(16).padStart(2, '0')).join(''); };
export function vnoise(p: V3, size: number, s: number): number {
  const q: V3 = [p[0] / size, p[1] / size, p[2] / size];
  const i = q.map(Math.floor);
  const t = q.map((v, k) => { const f = v - i[k]; return f * f * (3 - 2 * f); });
  let r = 0;
  for (let c = 0; c < 8; c++) {
    const o = [c & 1, (c >> 1) & 1, c >> 2];
    r += hash(i[0] + o[0], i[1] + o[1] + (i[2] + o[2]) * 57, s) * o.reduce((a, b, k) => a * (b ? t[k] : 1 - t[k]), 1);
  }
  return r;
}
/** ICE OVER ANY STUFF: snow on whatever looks up, a glaze over the side the wind came from, the stuff's own colour deep in it. */
export function iced(ramp: Ramp, ice: number, seed: number, own?: (h: Hit) => string | null, crust = 1, size = 5.5): (h: Hit) => string | null {
  const full = ice;
  return (h) => {
    if (MARK.on) {
      const v = parseInt((own?.(h) ?? ramp[h.tone]).slice(1), 16);
      return '#' + ((v & ~1) | (h.n[2] > 0.6 ? 1 : 0)).toString(16).padStart(6, '0');
    }
    const ice = freed(h.p) ? 0 : full;
    const n = vnoise(h.p, size, seed) * 0.7 + vnoise(h.p, size * 0.4, seed + 1) * 0.3;
    const up = h.n[2];
    if (ice > 0 && up * 0.75 + n * 0.75 > 1.3 - 0.36 * ice * crust) return shadeOf(LYING, h.tone + (n > 0.6 ? 0.6 : 0));
    // (the glaze: broken, along the edges of the patches a bright line)
    const g = n - (0.74 - 0.2 * ice * crust);
    if (ice > 0 && g > 0) return g < 0.022 ? shadeOf(ICE, h.tone + 1.2) : g > 0.13 ? shadeOf(ICE, h.tone - 0.2) : null;
    const c = own ? own(h) : null;
    // (deep in it he is all but white)
    return ice > 1 ? mixc(c ?? ramp[h.tone], ICE[Math.min(4, h.tone + 1)], Math.min(0.75, (ice - 1) * 1.3)) : c;
  };
}
/** Icicles: from a place, straight down. */
function drip(g: Fig, m: number, at: V3, long: number, w = 0.75): void {
  if (long > 0.8 && !freed(g.W(at))) g.cone(m, 'drip', at, add(at, [0, 0, -long]), w, 0.12, 0.2, 'drip');
}

function skirt(g: Fig, J: Joints, m: number, o: { from: number; r: number; hem: number; long: number; n: number; wind: V3 }): V3[] {
  const c0 = J.hips.to([0, 0, o.from]);
  const hems: V3[] = [];
  const cols: V3[][] = [];
  const M = 6;
  for (let i = 0; i <= o.n; i++) {
    // (open down the front)
    const a = 0.16 + (i / o.n) * (TAU - 0.32);
    const w = J.hips.way([Math.cos(a), Math.sin(a), 0]);
    const out = norm([w[0], w[1], 0]);
    const pts: V3[] = [];
    const fold = 1 + 0.12 * (i % 2 ? 1 : -1);
    for (let j = 0; j < M; j++) {
      const k = j / (M - 1);
      let p = add(add(c0, mul(out, (o.r + (o.hem - o.r) * k) * (1 + (fold - 1) * k))), add([0, 0, -o.long * k], mul(o.wind, k * k * o.long * 0.55)));
      for (let n = 0; n < 3; n++) for (const s of ['R', 'L'] as const) {
        const q = J.leg[s];
        for (const [A, B, r] of [[q.hip, q.knee, 5.8], [q.knee, q.ankle, 4.6]] as const) {
          const f = offRod(p, A, B);
          if (f.d < r) p = add(p, mul(norm(add(f.out, mul(out, 0.8))), r - f.d));
        }
      }
      if (p[2] < 1.4) p = [p[0], p[1], 1.4];
      pts.push(p);
    }
    cols.push(pts);
    hems.push(pts[M - 1]);
  }
  for (let i = 0; i < o.n; i++) for (let j = 0; j + 1 < M; j++) {
    const tag = j === M - 2 ? 'hem' : 'skirt';
    g.tri(m, 'coat', cols[i][j], cols[i + 1][j], cols[i + 1][j + 1], 0.7, 0.4, tag);
    g.tri(m, 'coat', cols[i][j], cols[i + 1][j + 1], cols[i][j + 1], 0.7, 0.4, tag);
  }
  return hems;
}

export const MAN_CANVAS: Canvas = { w: 320, h: 260, ax: 160, ay: 200 };
/** (he stands on something: how his own floor is turned, and where it is) */
export type On = readonly [lean: number, roll: number, by: V3];
export interface Shot { d: Drawn; g: Fig; mouth: V3; tip: V3; butt?: V3; chest?: V3 }

export function man(yaw: number, L: ManLook, C: Canvas = MAN_CANVAS, k = 1): Shot {
  const g = new Fig(yaw, undefined, k);
  const f = L.fall ?? [0, 0];
  const b = buildMan(g, L, [f[0], f[1], [0, 0, L.lift ?? 0]]);
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, L.eyes === 'awake' || MARK.on ? ENEMY_RIM : null), g, ...b };
}
export function buildMan(g: Fig, L: ManLook, on: On | Seg): { mouth: V3; tip: V3; butt: V3; chest: V3; J: Joints } {
  const seed = L.seed ?? 1;
  const ice = L.ice ?? 0.7;
  const icy = L.drips ?? ice > 0.3;
  const wind: V3 = L.wind ?? [-0.9, 0.15, 0.22];
  const way = norm(L.arm ?? [1, 0, 0.2]);
  const handR = L.handR ?? [6, -9, 33];
  const P: ManPose = {
    hip: [0, 0, -2], hips: [6, 0, 0], chest: [14, 0, 0], head: [-10, 0, 0], footR: [-8, -4, 2.6], footL: [9, 4, 2.6], outR: -10, outL: 8,
    elbowR: [-0.8, -0.7, -0.2], elbowL: [-0.2, 0.9, -0.7], ...L, handR, handL: L.both ? add(handR, mul(way, L.both)) : L.handL ?? [8, 10, 36],
  };
  g.whole = 'to' in on ? on : seg([0, 0, 0], on[0], on[1], 0, on[2]);
  if (L.look !== undefined) {
    const body = g.yaw + P.hips[2] + P.chest[2];
    P.head = [P.head[0], P.head[1], Math.max(-82, Math.min(82, L.look - body))];
  }
  const J = jointsOf(FRAME, P);
  const ramp = COAT[L.coat ?? 'red'];
  const trim = L.coat === 'gold' ? COAT.wine : COAT.gold;
  const M = (r: Ramp, own?: (h: Hit) => string | null, crust = 1, more = {}): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, own, crust), ...more });
  const wide = L.girth ?? [1, 1.16, 0.93, 1.05][seed % 4];
  const hat: Hat = L.hat ?? (L.kind === 'officer' ? 'cap' : (['cap', 'hood', 'helm', 'cap', 'helm', 'bare', 'cap', 'hood'] as const)[Math.floor(hash(seed, 5, 77) * 8)]);
  const coat = M(ramp, (h) => {
    const u = g.own(h);
    const q = J.chest.back(u);
    if (h.prim.tag === 'hem' && u[2] < 9 + (hash(seed, 2, 3) - 0.5) * 3) return shadeOf(trim, h.tone);
    // (quilted: stitched across in lozenges, each a little fat)
    const a = Math.atan2(q[1], q[0]) * 7;
    const s = h.prim.tag === 'sleeve' ? q[0] * 0.6 + q[1] : a;
    const v = h.prim.tag === 'sleeve' ? u[2] : u[2];
    const k = Math.min(mod(s + v, 5.2), mod(s - v, 5.2));
    return k < 0.75 ? shadeOf(ramp, h.tone - 1) : null;
  });
  const fur = M(FURRY, (h) => (hash(Math.round(h.x), Math.round(h.y), 3) < 0.3 ? shadeOf(FURRY, h.tone - 1) : null), 1.1);
  const feltR = L.kind === 'officer' ? COAT.gold : !L.plain && seed % 3 === 0 ? FELT2 : FELT;
  const felt = M(feltR, (h) => { const q = J.head.back(g.own(h)); return mod(q[2], 5) < 0.8 ? shadeOf(feltR, h.tone - 1) : null; }, 1.05);
  const hide = M(HIDE);
  const skinR = SKINS[L.plain ? 0 : seed % 3];
  const skin = g.sc.mat({ ramp: skinR, meld: true, paint: (h) => {
    const n = vnoise(h.p, 2.6, seed + 4);
    return n > 1.02 - 0.34 * ice ? shadeOf(ICE, h.tone) : null;
  } });
  const dark = g.sc.mat({ ramp: ['#14081c', '#14081c', '#2a0e22', '#3a1424', '#4a1a28'], crease: 0 });
  const steel = M(STEEL, undefined, 0.6, { crease: 0 });
  const wood = M(WOOD, undefined, 0.95, { crease: 0 });
  const brass = M(BRASS);
  const clear = g.sc.mat({ ramp: ICE, crease: 0 });
  const sash = M(trim);

  // LEGS: wound breeches in tall felt boots
  for (const s of ['R', 'L'] as const) {
    const { hip, knee, ankle, toe, out } = J.leg[s];
    g.cone(hide, 'leg' + s, hip, knee, 4.4, 3.8, 1.4);
    g.cone(felt, 'boot' + s, lerp3(knee, ankle, 0.08), ankle, 3.5, 2.6, 0.8, 'boot');
    g.cone(fur, 'cuff' + s, lerp3(knee, ankle, 0.05), lerp3(knee, ankle, 0.2), 3.9, 3.7, 0.4);
    const a = out * D, t = toe * D;
    const fx: V3 = [Math.cos(a) * Math.cos(t), Math.sin(a) * Math.cos(t), -Math.sin(t)];
    const heel = add(ankle, add(mul(fx, -1.2), [0, 0, -0.5]));
    g.cone(felt, 'boot' + s, ankle, heel, 2.6, 2.3, 0.6, 'boot');
    g.cone(felt, 'boot' + s, heel, add(heel, mul(fx, 7.4)), 2.3, 1.8, 0.8, 'boot');
  }
  // THE COAT
  g.ell(coat, 'coat', [0, 0, 28], [5.6 * wide, 6.6 * wide, 5], 1.6, 'body', J.hips);
  g.cone(coat, 'coat', [0, 0, 30], [0, 0, 36], 5.6 * wide * wide, 6.2 * wide, 1.6, 'body', J.waist);
  g.ell(coat, 'coat', [0, 0, 40], [6.2 * wide, 8 * wide, 6.4], 2, 'body', J.chest);
  for (const s of [1, -1]) g.ell(coat, 'coat', [0, s * 7.2, 43.8], [4.4, 3.9, 3.7], 1.6, 'body', J.chest);
  const hems = skirt(g, J, coat, { from: 29, r: 5.8 * wide, hem: 10.2 * wide, long: 21, n: 12, wind });
  g.ell(sash, 'sash', [0, 0, 30.4], [6.9 * wide, 7.7 * wide, 2.1], 0.4, undefined, J.hips);
  const lat = J.chest.way([0, 1, 0]);
  const tail = norm(add(wind, [0, 0, -0.5]));
  g.strip(sash, 'sasht', [0, 1, 2, 3].map((k) => add(J.hips.to([-5.5, 3, 30]), add(mul(tail, k * 5), [0, 0, Math.sin(k * 2 + seed) * 1.2]))), [2.6, 3, 3.4, 3.6], norm(add(lat, [0, 0, 0.6])), 0.5, 4);
  // (fur at the neck; an officer's lies over his shoulders)
  const big = L.kind === 'officer' ? 1.35 : 1;
  for (let i = 0; i < 9; i++) {
    const a = 0.5 + (i / 8) * (TAU - 1.0);
    g.ell(fur, 'collar', [Math.cos(a) * 4.4 * big, Math.sin(a) * 5.6 * big, 45.4 - (big - 1) * 5 - Math.cos(a) * 0.9], [2.5 * big, 2.5 * big, 2.2 * big], 0.8, undefined, J.chest);
  }
  // ARMS
  for (const s of ['R', 'L'] as const) {
    const { top, elbow, fist } = J.arm[s];
    const wrist = add(fist, mul(norm(sub(elbow, fist)), 2.8));
    g.cone(coat, 'arm' + s, top, elbow, 4.0, 3.5, 1.4, 'sleeve');
    g.cone(coat, 'arm' + s, elbow, lerp3(elbow, wrist, 0.75), 3.5, 3.3, 1.0, 'sleeve');
    g.cone(fur, 'fcuff' + s, lerp3(elbow, wrist, 0.68), lerp3(elbow, wrist, 0.9), 3.7, 3.5, 0.4);
    const holds = s === 'R' ? L.kind !== 'archer' : !!L.both || !!L.gripL;
    const haft = L.kind === 'archer' && s === 'L' ? norm([0.1, 0.1, 1]) : s === 'L' && L.gripL ? L.gripL : holds ? way : norm(cross(norm(sub(fist, wrist)), [0.2, 1, 0.1]));
    g.hand(hide, 'hand' + s, wrist, fist, haft, 0.95, holds || L.kind === 'archer' ? 0.9 : 0.2);
    if (icy) { drip(g, clear, add(elbow, [0, 0, -2.6]), (3 + hash(seed, 7, s === 'R' ? 1 : 2) * 5) * ice); drip(g, clear, add(lerp3(elbow, wrist, 0.6), [0, 0, -2.4]), (1 + hash(seed, 8, s === 'R' ? 1 : 2) * 4) * ice, 0.6); }
  }
  if (icy) for (let i = 0; i < hems.length; i += 2) if (hems[i][2] > 6) drip(g, clear, hems[i], Math.min(hems[i][2] - 1.5, 2 + hash(seed, i, 9) * 5) * ice, 0.7);

  // THE HEAD: his face, his mouth open, the tall cap with its fur
  const H = J.head;
  const sh = L.shout ?? 0.8;
  g.cone(skin, 'face', [0, 0, 45.5], [1, 0, 50], 3.2, 3.2, 1, undefined, H);
  g.ell(skin, 'face', [1.2, 0, 54.4], [5.6, 5.3, 5.8], 1, undefined, H);
  g.ell(skin, 'face', [3.2, 0, 50.2 - sh * 1.7], [2.9, 3.4, 2.4], 1.2, undefined, H);
  g.ell(skin, 'face', [7.0, 0, 53.6], [1.4, 1.0, 1.5], 0.7, undefined, H);
  // (HIS MOUTH, open as wide as a shout opens it: a throat, his upper teeth over it)
  g.ell(dark, 'mouth', [5.9, 0, 50.0 - sh * 1.0], [1.7, 2.3, 0.6 + sh * 2.5], 0.05, undefined, H);
  if (sh > 0.5) g.ell(g.sc.mat({ ramp: ['#a890a0', '#d0bcbc', '#ecdcd0', '#fff0e2', '#fff8ee'], crease: 0 }), 'teeth', [6.9, 0, 50.9 + sh * 0.5], [0.8, 1.7, 0.55], 0.05, undefined, H);
  const burn = g.sc.mat({ ramp: ['#ff4f8a', '#ff4f8a', '#ff7aa0', '#ffb070', '#fff0a0'], crease: 0 });
  // (frost on his brows and his beard)
  const rime = g.sc.mat({ ramp: FURRY, crease: 0.2, paint: (h) => (ice > 0.3 && !freed(h.p) ? shadeOf(LYING, h.tone + 1) : null) });
  for (const s of [1, -1]) {
    if (L.eyes === 'shut') g.ell(dark, 'eye' + s, [6.1, s * 2.3, 54.6], [0.6, 1.2, 0.35], 0.05, undefined, H);
    else g.ell(L.eyes === 'awake' ? burn : dark, 'eye' + s, [6.1, s * 2.3, 55.0], [0.8, L.eyes === 'awake' ? 1.15 : 0.95, 0.7], 0.05, undefined, H);
    g.ell(rime, 'brow' + s, [6.0, s * 2.5, 56.8], [1.0, 1.75, 0.75], 0.1, undefined, H);
  }
  if (seed % 3 === 1 || L.kind === 'officer') g.ell(rime, 'tash', [6.9, 0, 52.4], [1.0, 3.3, 0.8], 0.1, undefined, H);
  if (seed % 3 === 2 || (L.kind === 'officer' && seed % 2)) { g.ell(rime, 'beard', [4.0, 0, 45.6 - sh * 1.9], [2.7, 3.6, 3.2], 0.6, undefined, H); for (const s of [1, -1]) g.ell(rime, 'beard', [3.0, s * 3.7, 49.4], [2.0, 1.3, 3], 0.6, undefined, H); if (icy) drip(g, clear, H.to([5, 0, 43 - sh * 1.9]), 5 * ice); }
  if (hat === 'hood') {
    // a deep hood, its rim of long fur round his face, a flap of it down his back
    g.ell(felt, 'hood', [-1.4, 0, 55.4], [6.6, 6.9, 7.6], 1, undefined, H);
    g.ell(felt, 'hood', [-4.6, 0, 48.6], [4.6, 6.6, 5], 1.6, undefined, H);
    for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU; g.ell(fur, 'rim', [3.0 + Math.sin(a) * 0.5, Math.cos(a) * 6.5, 54.2 + Math.sin(a) * 7.2], [2.2, 2.2, 2.2], 0.8, undefined, H); }
  } else if (hat === 'helm') {
    // a low iron helm to a blunt spike, fur flaps over the ears
    g.ell(steel, 'helm', [-0.3, 0, 58.6], [6.4, 6.4, 5.2], 0.6, undefined, H);
    g.cone(steel, 'helm', [-0.3, 0, 62], [-0.6, 0, 68.5], 2.6, 0.7, 1.4, undefined, H);
    for (const s of [1, -1]) g.ell(fur, 'flap' + s, [-0.4, s * 5.9, 53.2], [3.2, 1.7, 5.0], 0.6, undefined, H);
    g.ell(fur, 'flapb', [-5.2, 0, 53.0], [1.9, 5, 5], 0.6, undefined, H);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.ell(brass, 'band', [Math.cos(a) * 5.9 - 0.3, Math.sin(a) * 5.9, 57.8], [1.2, 1.2, 0.9], 0.5, undefined, H); }
  } else if (hat === 'bare') {
    // his hair in a short thick tail, blown
    const hairM = M((['#1a1020', '#2e1e2a', '#4a3030', '#6e4a3c', '#96705a'] as Ramp), undefined, 0.9);
    g.ell(hairM, 'hair', [-1.6, 0, 57.4], [5.7, 5.9, 5.0], 0.8, undefined, H);
    g.ell(hairM, 'hair', [-4.0, 0, 53.0], [3.0, 5.0, 4.6], 0.8, undefined, H);
    const t = H.to([-5.6, 0, 57]);
    g.rod(hairM, 'tailh', [0, 1, 2, 3].map((i) => add(t, add(mul(norm(add(wind, [0, 0, 0.1])), i * 4.2), [0, 0, 1 - i * i * 0.8]))), [2.0, 2.4, 1.9, 0.4], 0.9);
  } else {
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; g.ell(fur, 'brim', [Math.cos(a) * 5.0 - 0.2, Math.sin(a) * 5.0, 59.8 + Math.cos(a) * 0.6], [1.8, 1.8, 1.5], 0.7, undefined, H); }
  const tall = L.kind === 'officer' ? 15 : 12 + (seed % 3) * 1.3;
  const back = -0.6 - (seed % 4) * 0.5;
  // (stiff and straight, a little wider at its flat top)
  g.cone(felt, 'cap', [-0.4, 0, 59.6], [back, 0, 57.5 + tall], 5.3, 4.4, 0.6, undefined, H);
  g.cone(sash, 'band', [-0.4, 0, 62.4], [-0.5, 0, 63], 5.35, 5.2, 0.1, undefined, H);
  g.box(felt, 'cap', [back, 0, 58.6 + tall], [3.7, 3.7, 1.4], 1.2, 0.6, undefined, H);
  if (L.kind === 'officer') {
    const top = H.to([back - 2, 0, 60 + tall]);
    g.ell(brass, 'knob', [back - 1, 0, 61 + tall], [2.2, 2.2, 2], 0.2, undefined, H);
    g.ell(brass, 'badge', [4.6, 0, 62], [1.0, 1.9, 2.3], 0.2, undefined, H);
    for (const k of [0, 1]) g.rod(M(k ? COAT.red : FELT), 'plume' + k, [0, 1, 2, 3, 4].map((i) => add(top, add(mul(norm(add(wind, [0, k * 0.3, 0.1 + k * 0.25])), i * 5.2), [0, k, 2 - i * i * 0.5 + Math.sin(i * 1.7 + k) * 1.2]))), [1.2, 2.2, 2.6, 2.0, 0.4], 0.8);
  }
  }
  if (icy) for (let i = 0; i < 4; i++) { const a = (hash(seed, i, 11) - 0.5) * 4; drip(g, clear, H.to([Math.cos(a) * 5.6, Math.sin(a) * 5.8, 55.4]), (1.5 + hash(seed, i, 12) * 3.5) * ice, 0.6); }

  // WHAT HE HOLDS
  const R = J.arm.R.fist, F = J.arm.L.fist;
  const w = L.both ? norm(sub(F, R)) : way;
  let tip = R, butt = R;
  const pole = (a: number, b: number, r: number): void => {
    butt = add(R, mul(w, -a));
    g.cone(wood, 'pole', add(R, mul(w, -a)), add(R, mul(w, b)), r, r * 0.85, 0.1);
    if (icy) for (let i = 0; i < 9; i++) { const t = -a + 4 + ((a + b - 8) * (i + hash(seed, i, 14) * 0.8)) / 9; if (Math.abs(t) > 4 && Math.abs(t - (L.both ?? 0)) > 4 && Math.abs(w[2]) < 0.85) drip(g, clear, add(R, mul(w, t)), (1 + hash(seed, i, 13) * 6.5) * ice, 0.65); }
  };
  const side = norm(cross(w, [0, 0, 1]), [0, 1, 0]);
  if (L.kind === 'spear') {
    const [a, b] = L.shaft ?? [26, 66];
    pole(a, b, 0.95);
    tip = add(R, mul(w, b + 15));
    const root = add(R, mul(w, b));
    g.cone(brass, 'sock', add(root, mul(w, -2)), add(root, mul(w, 2.5)), 1.5, 1.5, 0.2);
    // (a leaf of a blade, broad side to the eye)
    const flat = norm(cross(w, norm([1, 1, 1])), [0, 1, 0]);
    const across = norm(add(side, [0, 0, 0.9]));
    void flat;
    const mid = add(root, mul(w, 6));
    g.tri(steel, 'head', add(root, mul(w, 1.5)), add(mid, mul(across, 2.9)), tip, 0.7, 0.2);
    g.tri(steel, 'head', add(root, mul(w, 1.5)), add(mid, mul(across, -2.9)), tip, 0.7, 0.2);
    // (a tuft of red horsehair under it, blown back)
    const hair = M(COAT.red);
    for (let i = 0; i < 3; i++) g.rod(hair, 'tuft', [0, 1, 2].map((k) => add(add(root, mul(w, -3)), add(mul(norm(add(wind, [0, (i - 1) * 0.4, -0.35])), k * 4.4), [0, 0, -k * k * 0.5]))), [1.3, 1.5, 0.3], 0.5);
  } else if (L.kind === 'officer') {
    const e = norm(sub([0, 0, -1], mul(w, -w[2])));
    g.cone(hide, 'grip', add(R, mul(w, -3.6)), add(R, mul(w, 2.4)), 0.95, 0.95, 0.1);
    g.boxOn(brass, 'hilt', add(R, mul(w, 2.7)), mul(w, 0.8), mul(e, 3.6), mul(side, 1.2), 0.5, 0.2);
    let p0 = add(R, mul(w, 3)), w0 = 1.9;
    for (let i = 1; i <= 7; i++) {
      const t = i / 7;
      const p1 = add(add(R, mul(w, 3 + t * 33)), mul(e, 3 * Math.sin(t * 2.2) - 7 * t * t));
      const w1 = 2.3 * (1 - t ** 5) + 0.1;
      g.tri(steel, 'blade', add(p0, mul(e, -w0)), add(p0, mul(e, w0)), add(p1, mul(e, w1)), 0.6, 0.2);
      g.tri(steel, 'blade', add(p0, mul(e, -w0)), add(p1, mul(e, w1)), add(p1, mul(e, -w1)), 0.6, 0.2);
      p0 = p1; w0 = w1;
    }
    tip = p0;
  } else if (L.kind === 'bearer') {
    const [a, b] = L.shaft ?? [30, 84];
    pole(a, b, 1.25);
    tip = add(R, mul(w, b + 4));
    g.ellOn(brass, 'finial', tip, mul(w, 4.4), mul(side, 1.7), mul(cross(w, side), 1.7), 0.2);
    // THE BANNER: swallow-tailed, stiff as a board in a wind that stopped
    const cloth = COAT.red;
    const root = add(R, mul(w, b - 2));
    const blow = norm([wind[0], wind[1], 0.1]);
    const flag = M(cloth, (h) => { const q = sub(g.own(h), root); const along = dot3(q, blow), down = -dot3(q, w); return down < 3.4 || down > 32.6 ? shadeOf(COAT.gold, h.tone) : mod(along + 2, 17) < 7 ? shadeOf(COAT.wine, h.tone - 0.5) : null; }, 0.8);
    const NX = 9;
    const at = (i: number, k: number): V3 => {
      const t = i / NX;
      return add(add(root, add(mul(w, -36 * k), mul(blow, t * 50))), add(mul(norm(cross(blow, w)), Math.sin(t * 8.5 + k * 1.1 + seed) * 4.2 * Math.sqrt(t)), [0, 0, -t * t * 7]));
    };
    for (let i = 0; i < NX; i++) for (let j = 0; j < 4; j++) {
      const K = (jj: number, ii: number): number => { const k = jj / 4; return ii > 6 ? k < 0.5 ? k * (1 - (ii - 6) * 0.2) : 1 - (1 - k) * (1 - (ii - 6) * 0.2) : k; };
      if (i >= 6 && j === 1 && false) continue;
      g.tri(flag, 'flag', at(i, K(j, i)), at(i + 1, K(j, i + 1)), at(i + 1, K(j + 1, i + 1)), 0.7, 0.4);
      g.tri(flag, 'flag', at(i, K(j, i)), at(i + 1, K(j + 1, i + 1)), at(i, K(j + 1, i)), 0.7, 0.4);
    }
    if (icy) for (let i = 1; i < 9; i++) drip(g, clear, at(i, 1), (3 + hash(seed, i, 16) * 11) * ice, 1.0);
  } else if (L.kind === 'archer') {
    // A BOW, its string just let go
    const up = norm([0.12, 0.05, 1]);
    const fw = norm(sub(F, J.arm.L.top));
    const u = norm(sub(up, mul(fw, dot3(up, fw))));
    const pts = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => add(F, add(mul(u, k * 21), mul(fw, -7.5 * k * k + (Math.abs(k) === 1 ? 1.2 : 0)))));
    g.rod(wood, 'bow', pts, [0.6, 0.95, 1.15, 1.25, 1.15, 0.95, 0.6], 0.6);
    g.cone(clear, 'string', pts[0], pts[6], 0.28, 0.28, 0.05);
    g.cone(hide, 'quiver', [-7.5, -5, 32], [-8.5, 3, 50], 2.6, 3, 0.3, undefined, J.chest);
    for (let i = 0; i < 3; i++) g.cone(fur, 'fl' + i, J.chest.to([-8.4 - (i - 1), 3 + i * 0.7, 50]), J.chest.to([-8.8 - (i - 1) * 1.4, 4.4 + i, 57]), 0.7, 1.0, 0.2);
    tip = F;
  }
  return { mouth: H.to([7, 0, 49.6]), tip, butt, chest: J.chest.to([2, 0, 42]), J };
}

// ------------------------------------------------------------------------------------------------ THE HORSES
export const HORSE_CANVAS: Canvas = { w: 420, h: 340, ax: 210, ay: 260 };
const COATS: readonly Ramp[] = [['#1a1020', '#36202c', '#5c3632', '#8a563e', '#bc8058'], ['#16142c', '#2c2a4a', '#4a4668', '#706a8a', '#a49cb4'], ['#2c2036', '#584256', '#8a7078', '#b8a09a', '#e6d2c2']];
export interface HorseLook {
  /** All of it reared up (degrees); rolled onto its side; its neck's own pitch; hooves (own lengths): fore right, fore left, hind right, hind left. */
  rear: number;
  roll?: number;
  neck: number;
  hoof: readonly [V3, V3, V3, V3];
  lift?: number;
  rider?: ManLook;
  seed: number;
  ice: number;
  hair?: number;
  /** How far its rider leans back (degrees); burning eyes. */
  seat?: number;
  awake?: boolean;
}
export function horse(yaw: number, L: HorseLook, C: Canvas = HORSE_CANVAS, k = 1): Shot {
  const g = new Fig(yaw, undefined, k);
  const b = buildHorse(g, L);
  return { d: draw(g.sc, 'front', C.ax, C.ay, C, undefined, L.awake ? ENEMY_RIM : null), g, ...b };
}
export function buildHorse(g: Fig, L: HorseLook): { mouth: V3; tip: V3; B: Seg; N: Seg } {
  const { yaw, k } = g;
  const { seed, ice } = L;
  g.whole = seg([0, 0, 0], 0, L.roll ?? 0, 0, [0, 0, L.lift ?? 0]);
  const M = (r: Ramp, own?: (h: Hit) => string | null, crust = 1, more = {}): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed + 20, own, crust), ...more });
  const R = COATS[L.hair ?? seed % 3];
  const hair = M(R);
  const mane = M(L.hair === 1 ? FELT : ['#120c1c', '#221828', '#3a2a34', '#584248', '#80666a']);
  const cloth = M(COAT.red, (h) => { const q = B.back(g.own(h)); return Math.abs(q[2] - 29) < 1.6 || Math.abs(q[0] + 17) < 1.4 ? shadeOf(COAT.gold, h.tone) : Math.min(mod(q[0] + q[2], 6), mod(q[0] - q[2], 6)) < 0.8 ? shadeOf(COAT.red, h.tone - 1) : null; });
  const strap = M(BRASS, undefined, 0.8);
  const hoofM = M(HIDE);
  const dark = g.sc.mat({ ramp: ['#14081c', '#14081c', '#2a0e22', '#3a1424', '#4a1a28'], crease: 0 });
  const teeth = g.sc.mat({ ramp: ['#b8a8b8', '#d8c8c8', '#f0e0d4', '#fff0e2', '#fff8ee'], crease: 0 });
  const clear = g.sc.mat({ ramp: ICE, crease: 0 });
  // (all of its body turned about its haunches)
  const B = seg([-16, 0, 38], -L.rear, 0, 0);
  const N = seg([17, 0, 46], L.neck, 0, 0, [0, 0, 0], B);
  g.ell(hair, 'horse', [-15, 0, 41], [11, 9.6, 11], 2, undefined, B);
  g.cone(hair, 'horse', [-13, 0, 41], [12, 0, 40], 9.6, 9.8, 3, undefined, B);
  g.ell(hair, 'horse', [14, 0, 41], [9.5, 8.6, 11], 3, undefined, B);
  // NECK AND HEAD
  g.cone(hair, 'horse', [14, 0, 46], [25, 0, 63], 8.4, 5.4, 3, undefined, N);
  g.cone(hair, 'horse', [25, 0, 64], [31, 0, 63], 5.4, 4.6, 2, undefined, N);
  g.cone(hair, 'horse', [30, 0, 63], [42, 0, 55], 4.4, 2.9, 1.6, undefined, N);
  g.cone(hair, 'jaw', [29, 0, 60], [38, 0, 50.5], 3.4, 2.0, 1.2, undefined, N);
  g.cone(dark, 'maw', [35, 0, 56.6], [41, 0, 51.6], 1.9, 1.7, 0.2, undefined, N);
  g.cone(teeth, 'teeth', [38, 0, 55.4], [42.4, 0, 52.9], 1.3, 1.1, 0.1, undefined, N);
  for (const s of [1, -1]) {
    g.cone(hair, 'ear' + s, [25, s * 2.6, 67], [23, s * 3.6, 74], 1.8, 0.4, 0.4, undefined, N);
    g.ell(L.awake ? g.sc.mat({ ramp: ['#ff4f8a', '#ff4f8a', '#ff7aa0', '#ffb070', '#fff0a0'], crease: 0 }) : dark, 'eye' + s, [32.4, s * 3.9, 63.2], [L.awake ? 2 : 1.5, 0.8, L.awake ? 1.6 : 1.2], 0.05, undefined, N);
    g.ell(dark, 'nos' + s, [42.4, s * 1.7, 55.6], [0.9, 0.7, 0.8], 0.05, undefined, N);
    g.rod(strap, 'rein', [[37, s * 3.6, 57], [28, s * 5, 57.5], [17, s * 8.4, 55]].map((p) => N.to(p as unknown as V3)), [0.6, 0.6, 0.6], 0.1);
  }
  g.rod(strap, 'band', ([[36, 3.3, 61], [37, 0, 62.6], [36, -3.3, 61]] as V3[]).map((p) => N.to(p)), [0.7, 0.7, 0.7], 0.1);
  for (let i = 0; i < 9; i++) { const k = i / 8; const p = N.to([26 - k * 15, 0, 69 - k * 17]); g.rod(mane, 'mane', [p, add(p, [-6, (i % 2) * 2 - 1, 3.5 - (i % 3)]), add(p, [-12 - (i % 3) * 2, (i % 2) * 4 - 2, 1 - (i % 3) * 2])], [2.4, 1.9, 0.3], 1); }
  const t0 = B.to([-25, 0, 47]);
  g.rod(mane, 'tail', [t0, add(t0, [-7, 0, 5]), add(t0, [-16, 1, 4]), add(t0, [-26, 0, -2]), add(t0, [-34, 2, -5])], [2.4, 3.4, 4.2, 3.2, 0.5], 1.2);
  if (ice > 0.3) for (let i = 1; i < 5; i++) drip(g, clear, add(t0, [-7 * i, 0, 3 - i * 1.4]), 3 + hash(seed, i, 2) * 6, 0.8);
  // LEGS
  const roots: readonly V3[] = [[15, -5.6, 36], [15, 5.6, 36], [-17, -6, 38], [-17, 6, 38]];
  const jointed = (a: V3, b: V3, la: number, lb: number, hint: V3): V3 => {
    const v = sub(b, a), x = norm(v), d = Math.max(Math.abs(la - lb) + 0.6, Math.min(Math.hypot(v[0], v[1], v[2]), la + lb - 0.4));
    const t = (la * la - lb * lb + d * d) / (2 * d);
    return add(add(a, mul(x, t)), mul(norm(sub(hint, mul(x, dot3(hint, x)))), Math.sqrt(Math.max(0, la * la - t * t))));
  };
  // A HORSE'S LEG: the shoulder or the haunch, great and round; the knee before it, or the hock behind it; the thin shank and its
  // sinew; the fetlock with its feather; the slant of the pastern; the hoof, a block that widens to the ground
  L.hoof.forEach((to, i) => {
    const fore = i < 2, m = 'hleg' + i;
    const a = B.to(roots[i]);
    const most = fore ? 35 : 41;
    let h = to;
    const v = sub(h, a);
    const l = Math.hypot(v[0], v[1], v[2]);
    if (l > most) h = add(a, mul(v, most / l));
    const back = norm(sub(a, h));
    // (the pastern slants forward down to the hoof, more as the foot hangs)
    const fet = add(h, mul(norm(add([-0.55, 0, 0.75], mul(back, 0.5))), 5.2));
    let low: V3;
    if (fore) {
      const kn = jointed(a, fet, 16.5, 15.5, [1, 0, 0.45]);
      g.cone(hair, m, a, lerp3(a, kn, 0.45), 7.0, 5.0, 2.4);
      g.cone(hair, m, lerp3(a, kn, 0.45), kn, 5.0, 2.9, 1.6);
      g.ell(hair, m, kn, [3.4, 3.2, 3.5], 1);
      low = kn;
    } else {
      const hock = add(fet, mul(norm(add(mul(back, 0.55), [-0.42, 0, 0.75])), 15));
      const st = jointed(a, hock, 16, 16.5, [1, 0, 0.15]);
      g.ell(hair, m, lerp3(a, st, 0.3), [9.6, 5.6, 10.4], 3);
      g.cone(hair, m, a, st, 9.2, 6.4, 3);
      g.cone(hair, m, st, hock, 5.9, 3.0, 2);
      g.ell(hair, m, add(hock, [-0.9, 0, 0.5]), [3.3, 2.8, 3.7], 1);
      low = hock;
    }
    g.cone(hair, m, low, fet, 2.5, 2.1, 0.9);
    g.ell(hair, m, fet, [2.9, 2.7, 2.8], 0.8);
    g.rod(mane, 'fet' + i, [fet, add(fet, [-2.6, 0, -1.2]), add(fet, [-3.4, 0, -4.2])], [2.0, 1.7, 0.4], 0.6);
    const down = norm(sub(h, fet));
    g.cone(hair, m, fet, h, 2.1, 2.5, 0.6);
    g.cone(hoofM, 'hoof' + i, add(h, mul(down, -0.4)), add(h, mul(down, 2.9)), 2.6, 3.5, 0.1);
    if (ice > 0.3 && h[2] > 8) { drip(g, clear, add(h, [0, 0, -3]), 3 + hash(seed, i, 5) * 5, 0.9); drip(g, clear, low, 3 + hash(seed, i, 6) * 5, 0.9); }
  });
  // THE SADDLE CLOTH, quilted; the breast strap with its tassels; ice along its belly
  g.ell(cloth, 'cloth', [-4, 0, 41.5], [14, 10.8, 10.6], 0.6, 'cloth', B);
  g.rod(strap, 'breast', ([[8, 9.6, 45], [19, 7, 42], [23.4, 0, 40.5], [19, -7, 42], [8, -9.6, 45]] as V3[]).map((p) => B.to(p)), [0.9, 0.9, 0.9, 0.9, 0.9], 0.2);
  if (ice > 0.3) for (let i = 0; i < 7; i++) drip(g, clear, B.to([-12 + i * 4, i % 2 ? 4 : -5, 32]), 2 + hash(seed, i, 8) * 7, 1.0);
  let mouth: V3 = N.to([42, 0, 54]);
  let tip = mouth;
  if (L.rider) {
    g.ell(hoofM, 'saddle', [-3, 0, 51.4], [8, 6, 2.6], 0.4, undefined, B);
    const r = new Fig(yaw, g.sc, k);
    const seat = B.to([-3, 0, 50]);
    const back = L.seat ?? L.rear * 0.45;
    const m = buildMan(r, L.rider, [-back, 0, [seat[0] - 26 * Math.sin(-back * D), seat[1], seat[2] - 26 * Math.cos(back * D)]]);
    mouth = r.whole.to(m.mouth); tip = m.tip;
  }
  return { mouth, tip, B, N };
}
export const SIT: Partial<ManLook> = { hip: [0, 0, 0], hips: [0, 0, 0], footR: [5, -12.5, 6], footL: [5, 12.5, 6], kneeR: [1, -0.6, 0], kneeL: [1, 0.6, 0], outR: -20, outL: 20 };
export const HORSES: Readonly<Record<string, Omit<HorseLook, 'seed' | 'ice'>>> = {
  rearing: { rear: 46, neck: 34, hoof: [[33, -6, 68], [38, 6, 54], [-24, -8, 3], [-13, 8, 3]], rider: { kind: 'officer', ...SIT, chest: [18, 0, -6], head: [0, 0, -46], handR: [-6, -16, 58], arm: norm([-0.25, -0.35, 0.9]), handL: [14, 5, 42], shout: 1 } },
  gallop: { rear: 7, neck: 14, hoof: [[36, -5, 22], [22, 6, 3], [-34, -6, 6], [-26, 7, 3]], rider: { kind: 'spear', ...SIT, chest: [26, 0, 10], head: [-14, 0, -40], handR: [2, -13, 38], arm: norm([1, 0.02, 0.14]), handL: [15, 5, 38], shaft: [34, 62], shout: 0.9 } },
  fallen: { rear: 0, roll: -84, lift: 5, neck: 30, hoof: [[34, -10, 12], [18, 4, 8], [-38, -8, 14], [-22, 6, 8]] },
};
/** A CART THROWN OVER on its side, one wheel in the air, its pole broken off; sacks out of it. */
export function cart(yaw: number, seed: number, ice = 0.9, C: Canvas = HORSE_CANVAS): Shot {
  const g = new Fig(yaw);
  g.whole = seg([0, 0, 0], 0, 38, 0, [0, 0, 6]);
  const M = (r: Ramp, own?: (h: Hit) => string | null): number => g.sc.mat({ ramp: r, paint: iced(r, ice, seed, own, 1.1) });
  const wood = M(WOOD, (h) => (mod(g.own(h)[2], 6) < 0.9 ? shadeOf(WOOD, h.tone - 1) : null));
  const plain = M(WOOD);
  const iron = M(STEEL);
  const sack = M(FURRY);
  const clear = g.sc.mat({ ramp: ICE, crease: 0 });
  g.box(wood, 'bed', [0, 0, 20], [30, 15, 1.6], 0.6);
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) if (!(s < 0 && i === 4)) g.box(wood, 'side' + s, [-25 + i * 10, s * 15, 27], [4.6, 1.2, 8 - hash(i, s, seed) * 3], 0.4);
  g.box(wood, 'tail', [-30, 0, 27], [1.2, 14, 7], 0.4);
  g.cone(plain, 'axle', [0, -21, 17], [0, 21, 17], 1.8, 1.8, 0.1);
  g.rod(plain, 'shaft', [[28, 6, 19], [46, 5, 21], [58, 3, 26]], [2, 1.8, 1.3], 0.4);
  for (const s of [1, -1]) {
    const y = s * 19.5, n = 16;
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; g.cone(iron, 'rim' + s, [Math.cos(a) * 17, y, 17 + Math.sin(a) * 17], [Math.cos(b) * 17, y, 17 + Math.sin(b) * 17], 1.6, 1.6, 0.2); if (i % 2 === 0 && i !== 6) g.cone(plain, 'spoke' + s, [0, y, 17], [Math.cos(a) * 16, y, 17 + Math.sin(a) * 16], 1.3, 1.1, 0.2); }
    g.ell(plain, 'hub' + s, [0, y, 17], [3.4, 3, 3.4], 0.3);
  }
  for (let i = 0; i < 5; i++) { drip(g, clear, [-26 + i * 11, 15, 20], 4 + hash(i, 1, seed) * 8, 1); }
  g.whole = seg([0, 0, 0], 0, 0, 0);
  for (const [x, y, k] of [[-14, 38, 1], [2, 44, 0.85], [-30, 34, 0.8]] as const) { g.ell(sack, 'sack' + x, [x, y, 6 * k], [9 * k, 7 * k, 7 * k], 1); g.ell(sack, 'sack' + x, [x + 8 * k, y, 10 * k], [3 * k, 3 * k, 3 * k], 1.4); }
  return { d: draw(g.sc, 'front', C.ax, C.ay, C), g, mouth: [0, 0, 0], tip: [0, 0, 0] };
}

// ------------------------------------------------------------------------------------------------ THE POSES
/** Ten and more of them, all in the one charge; the army's way is `f`. */
export const POSES: Readonly<Record<string, Omit<ManLook, 'seed' | 'ice' | 'coat'>>> = {
  // (spears)
  level: { kind: 'spear', hip: [3, 0, -5], hips: [16, 0, 10], chest: [26, 0, 26], head: [-24, 0, -30], handR: [-5, -9.5, 31], arm: [1, 0.12, 0.2], both: 17, footR: [-19, -4, 6], footL: [15, 4, 2.6], toeR: 50, shaft: [22, 70] },
  drive: { kind: 'spear', hip: [2, 0, -3], hips: [14, 0, -8], chest: [22, 0, -14], head: [-22, 0, 4], handR: [2, -10, 36], arm: [1, 0.1, 0.3], both: 14, footR: [14, -4, 2.6], footL: [-20, 4, 10], toeL: 62, shaft: [30, 62] },
  high: { kind: 'spear', hip: [1, 0, -2], hips: [8, 0, 14], chest: [8, 0, 26], head: [-16, 0, -34], handR: [2, -13, 53], arm: [1, 0.05, 0.12], handL: [16, 11, 42], footR: [-13, -4, 4], footL: [12, 4, 2.6], toeR: 40, shaft: [34, 58], elbowR: [-0.6, -0.8, -0.3] },
  stoop: { kind: 'spear', hip: [2, 0, -9], hips: [22, 0, 0], chest: [38, 0, 10], head: [-40, 0, -20], handR: [2, -11, 22], arm: [1, 0.1, 0.27], both: 15, footR: [-22, -5, 5], footL: [16, 4, 2.6], toeR: 48, shaft: [30, 62] },
  call: { kind: 'spear', hip: [0, 0, -1.6], hips: [2, 0, -30], chest: [2, 0, -62], head: [-6, 0, -58], handR: [8, -12, 34], arm: [0.86, 0.1, 0.5], handL: [-18, 12, 56], footR: [9, -5, 2.6], footL: [-11, 5, 2.6], outL: 30, shaft: [30, 62], elbowL: [0, 0.6, -0.7] },
  knee: { kind: 'spear', hip: [-1, 0, -13.5], hips: [6, 0, 0], chest: [18, 0, 16], head: [-26, 0, -24], handR: [2, -10, 21], arm: [1, 0.12, 0.42], both: 15, footR: [-15, -4, 3], footL: [11, 5, 2.6], toeR: 60, kneeR: [0.4, 0, -1], shaft: [24, 68] },
  reach: { kind: 'spear', hip: [6, 0, -8], hips: [18, 0, 20], chest: [30, 0, 40], head: [-26, 0, -52], handR: [18, -8, 40], arm: [1, 0.05, 0.16], handL: [-14, 13, 38], footR: [-21, -5, 3.4], footL: [20, 4, 2.6], toeR: 34, shaft: [36, 56] },
  gape: { kind: 'spear', hip: [-1, 0, -1], hips: [-2, 0, -14], chest: [-8, 0, -24], head: [-22, 0, -20], handR: [6, -11, 36], arm: [0.34, 0.05, 0.94], handL: [5, 13, 33], footR: [-7, -5, 2.6], footL: [8, 5, 2.6], shaft: [32, 56], shout: 1 },
  // (officers)
  point: { kind: 'officer', hip: [3, 0, -3], hips: [6, 0, 14], chest: [10, 0, 34], head: [-10, 0, -60], handR: [18, -8, 53], arm: [1, 0.06, 0.32], handL: [-11, 14, 32], footR: [-15, -5, 3], footL: [13, 4, 2.6], toeR: 34, shout: 1 },
  turned: { kind: 'officer', hip: [0, 0, -2], hips: [2, 0, -44], chest: [2, 0, -84], head: [-6, 0, -62], handR: [3, -17, 58], arm: [0.86, -0.1, 0.52], handL: [-19, 5, 47], footR: [9, -6, 2.6], footL: [-10, 5, 2.6], outL: 50, outR: -20, shout: 1, elbowR: [0, -0.8, -0.6] },
  halt: { kind: 'officer', hip: [1, 0, -4], hips: [8, 0, 6], chest: [16, 0, 8], head: [-22, 0, -14], handR: [-8, -15, 26], arm: [-0.5, -0.4, -0.55], handL: [16, 10, 50], footR: [-12, -5, 3], footL: [13, 5, 2.6], toeR: 30, shout: 1 },
  // (bearers)
  bear: { kind: 'bearer', hip: [2, 0, -3], hips: [10, 0, 4], chest: [16, 0, 8], head: [-18, 0, -30], handR: [7, -4, 32], arm: [0.3, 0, 0.95], both: 13, footR: [-16, -4, 4], footL: [13, 4, 2.6], toeR: 46, shaft: [16, 84] },
  // (archers, the volley just gone)
  loose: { kind: 'archer', hip: [-2, 0, -4], hips: [0, 0, -50], chest: [-8, -8, -34], head: [-14, 0, 58], handL: [17, 3, 60], handR: [-13, -9, 54], footR: [-12, -5, 2.6], footL: [10, 4, 2.6], outR: -80, outL: -10, elbowL: [0, 0.4, -1], elbowR: [-1, -0.4, 0.3], shout: 0.3 },
};

/** A STANDARD left stuck in the snow, its pole snapped or leaning, its cloth stiff. */
export function standard(yaw: number, seed: number, C: Canvas = HORSE_CANVAS): Shot {
  const g = new Fig(yaw);
  const M = (r: Ramp, own?: (h: Hit) => string | null): number => g.sc.mat({ ramp: r, paint: iced(r, 0.95, seed, own) });
  const wood = M(WOOD), brass = M(BRASS);
  const clear = g.sc.mat({ ramp: ICE, crease: 0 });
  const w = norm([0.28 + (seed % 2) * 0.2, 0.1, 1]);
  const top = 112 - (seed % 2) * 20;
  g.cone(wood, 'pole', [0, 0, 0], mul(w, top), 1.5, 1.2, 0.1);
  g.ellOn(brass, 'fin', mul(w, top + 4), mul(w, 4.4), [0, 1.8, 0], [1.8, 0, 0], 0.2);
  const root = mul(w, top - 3), blow = norm([-1, 0.12, 0.05]);
  const flag = M(COAT.red, (h) => { const q = sub(g.own(h), root), down = -dot3(q, w); return down < 3.4 || mod(dot3(q, blow) + 2, 17) < 5 ? shadeOf(COAT.gold, h.tone) : null; });
  const at = (i: number, k: number): V3 => { const t = i / 9; return add(add(root, add(mul(w, -38 * k * (1 - (i > 6 ? (i - 6) * 0.13 * (1 + hash(i, seed, 3)) : 0))), mul(blow, t * 54))), [0, Math.sin(t * 8 + k + seed) * 4 * Math.sqrt(t), -t * t * 12]); };
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { if (i > 6 && j === 1 + (seed % 2)) continue; g.tri(flag, 'flag', at(i, j / 4), at(i + 1, j / 4), at(i + 1, (j + 1) / 4), 0.7, 0.4); g.tri(flag, 'flag', at(i, j / 4), at(i + 1, (j + 1) / 4), at(i, (j + 1) / 4), 0.7, 0.4); }
  for (let i = 1; i < 9; i++) drip(g, clear, at(i, 1), 4 + hash(seed, i, 16) * 13, 1.1);
  return { d: draw(g.sc, 'front', C.ax, C.ay, C), g, mouth: [0, 0, 0], tip: [0, 0, 0] };
}
