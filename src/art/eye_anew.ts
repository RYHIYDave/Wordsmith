// THE DROWNED EYE, PAINTED AGAIN (floor 10): the same solids as his old painter's, the same form, moves, entrance and death to the dot (HE DREW THIS
// ONE HIMSELF); new are his flesh, his light and his life. Off (`EYE_ANEW.on` false) his old painter paints as it always did.
//
// LIT FROM BELOW THROUGH THE WATER: a gold light moves under him (floor 10's own). It climbs his jaws, his heaps and the undersides of his tentacles,
// weaker the higher, in a net that swims as light through water does; what of him is in the way of it throws its shadow up him. Where his flesh is thin
// (the rims of the split, the webs of his running skin, his lids, the tips of his tentacles) it shines through, red-gold, like an ear held to a lamp.
// From the upper left only a cold dusk falls: his fronts dark green going to violet, wet, with small hard lights.
// SEVEN TONES A MATERIAL, the dark ones turning to violet and indigo; steps with edges, next to no dither; no ink: a dark line only where one part of him
// ends well before another.
export type RGB3 = readonly [number, number, number];

export const EYE_ANEW = { on: false };

type RGB = RGB3;
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const seven = (s: string): readonly RGB[] => s.split(' ').map(hex);

/** His materials, dark to light. */
export const R7 = {
  hide: seven('#080713 #131026 #1b2033 #213731 #34533a #5a7548 #9caa6e'),
  rot: seven('#0a0614 #1b0d29 #311638 #4a2343 #69364a #90584f #c08c68'),
  melt: seven('#0d0b1a #1f1a2f #35333a #535640 #7c7d4c #abaa66 #dedc9e'),
  slime: seven('#070a16 #0e1a28 #143032 #1e4a37 #38693c #6e9550 #bfd08a'),
  drowned: seven('#120c1c #2a1d30 #483641 #6b554d #94795c #bfa577 #e8d5a6'),
  back: seven('#070814 #101329 #17243a #1d3c40 #2e5a4a #54805a #9ab883'),
  belly: seven('#130b1b #2b1a2e #4b2f3c #734c4a #a0755d #cda37b #f0d8ac'),
  raw: seven('#14040f #2e0a1e #521527 #7f232c #ad3d36 #d86b52 #f7ac8a'),
  lip: seven('#0c0513 #200d25 #3b1732 #5c2639 #813c40 #aa6150 #d99b78'),
  maw: seven('#07030c #14071a #280d2a #411536 #5f2140 #853546 #b05a50'),
  tongue: seven('#120718 #290f2a #481b36 #6e2c3f #974547 #c26e5a #ecab88'),
  tooth: seven('#1b1120 #3b2933 #655043 #937a55 #c0a978 #e4d5a6 #fdf6da'),
  sclera: seven('#241326 #502c33 #855a41 #b58f5e #dcc18b #f5e6ba #fffce8'),
  lid: seven('#180817 #36121f #5e2029 #8c3831 #b85a44 #dd8b65 #f9c49a'),
  barn: seven('#15131f #2d2b38 #4b4a4b #706d61 #98937c #c2bc9f #eae5c9'),
  sludge: seven('#050509 #0a0b13 #11151a #1a2220 #2a3429 #48553c #8b9a78'),
  spit: seven('#12201e #213430 #37503f #577349 #8a9a58 #c6c67c #f8f3bc'),
} as const;
/** The gold light under the water, by how much of it falls on a place: laid ON a material by its own lightness. */
const GOLD: readonly RGB[] = [[0, 0, 0], hex('#2c1a1c'), hex('#6a3a18'), hex('#b26a1a'), hex('#efa02c'), hex('#ffdc74')];
/** And shining through thin flesh: red-gold. */
const THROUGH: readonly RGB[] = [hex('#4a0d1c'), hex('#8e2119'), hex('#d8501c'), hex('#ff8f30'), hex('#ffcb6c')];
const COLD_GLINT = hex('#dfeadb');
const COLD_SHEEN = hex('#8fa79a');
const WARM_GLINT = hex('#ffeeb8');
const IRIS = seven('#3a0628 #86104e #e02a6e #ff5a5e #ff9a3e #ffd25a #fff3b0');

const cl = (v: number, a = 0, b = 1): number => (v < a ? a : v > b ? b : v);
const sm = (a: number, b: number, v: number): number => {
  const u = cl((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const mix = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const add = (a: RGB, b: RGB, k: RGB): RGB => [Math.min(255, a[0] + b[0] * k[0]), Math.min(255, a[1] + b[1] * k[1]), Math.min(255, a[2] + b[2] * k[2])];

/** What his painter knows of a dot of him. `d`: how far the nearest of him is from a point of his own space. */
export interface Spot {
  d: (x: number, y: number, z: number) => number;
  vn: (x: number, y: number, z: number, s: number) => number;
  m: 'hide' | 'melt' | 'arm' | 'tongue' | 'lid' | 'lip' | 'gum' | 'tooth' | 'throat' | 'strand' | 'bubble' | 'vein' | 'boil' | 'sore' | 'barn' | 'eye' | 'shut' | 'burst';
  /** The place and the way it faces, his own space; the same in the world's; how high over the water. */
  p: RGB;
  n: RGB;
  wp: RGB;
  wn: RGB;
  up: number;
  /** The way to the light of the dusk and to the eye, his own space; the way from the world into it. */
  l: RGB;
  ev: RGB;
  his: (v: RGB) => RGB;
  /** The dusk's shadow there (1 none), and how shut in it is. */
  shade: number;
  occ: number;
  /** On his jaws: his own place on them, shut (it stays put on him); on a tube: how far along it, round it, which part of a sucker. */
  q: RGB;
  s: number;
  phi: number;
  suck: number;
  /** Which tentacle; his clock; his throat's fire here; on a tooth, root to tip; how far his death has gone here. */
  arm: number;
  t: number;
  fire: number;
  tooth: number;
  broken: boolean;
  /** On his eye: across and up it (1 at its rims), and how far from its middle to the iris's rim; the slit there; seized. */
  eye?: { u: number; v: number; r: number; ir: number; au: number; av: number; slit: number; front: boolean; seize: number; lids: number; haw: number };
  /** How near his open eye is, and how much this faces it. */
  eyeLight: number;
  dither: number;
}
export interface Paint {
  c: RGB;
  glow: boolean;
}

/** Tone 0 to 6 for a share of light. */
const tone = (v: number): number => (v > 0.86 ? 6 : v > 0.66 ? 5 : v > 0.45 ? 4 : v > 0.25 ? 3 : v > 0.07 ? 2 : v > -0.14 ? 1 : 0);

const WET: Record<Spot['m'], number> = { hide: 0.8, melt: 1.25, arm: 1.05, tongue: 1.3, lid: 1.2, lip: 1.2, gum: 1.3, tooth: 0.9, throat: 0.9, strand: 0, bubble: 1.4, vein: 1, boil: 1.3, sore: 1.3, barn: 0.2, eye: 0, shut: 1.2, burst: 1.4 };

/** One dot of him. */
export function paintSpot(a: Spot): Paint {
  const { vn, p, m } = a;
  const tube = m === 'arm' || m === 'tongue';
  // ITS OWN SURFACE: his skin slides and hangs, so its furrows run down him; a tentacle's muscle runs along it and bunches; laid on the way it faces
  let [nx, ny, nz] = a.n;
  const rough = m === 'hide' ? 0.55 : m === 'arm' ? 0.4 : m === 'tongue' ? 0.34 : m === 'lip' || m === 'gum' ? 0.4 : m === 'throat' ? 0.45 : m === 'melt' ? 0.18 : m === 'lid' ? 0.2 : 0;
  let furrow = 0;
  if (rough) {
    const at = (x: number, y: number, z: number): number => {
      if (tube) return 0;
      const r1 = Math.abs(vn(x * 0.075, y * 0.075, z * 0.018, 301) - 0.5) * 2;
      const r2 = Math.abs(vn(x * 0.17, y * 0.17, z * 0.06, 302) - 0.5) * 2;
      return Math.min(1, r1 * 3.2) * 0.7 + Math.min(1, r2 * 2.6) * 0.3;
    };
    if (tube) {
      // (along it: long cords; across it: folds only on its inner side, none evenly spaced)
      const c0 = vn(Math.cos(a.phi) * 2.2, Math.sin(a.phi) * 2.2, a.s * 0.017 + a.arm * 7, 303);
      const c1 = vn(Math.cos(a.phi) * 2.2 + 0.18, Math.sin(a.phi) * 2.2, a.s * 0.017 + a.arm * 7, 303);
      const c2 = vn(Math.cos(a.phi) * 2.2, Math.sin(a.phi) * 2.2 + 0.18, a.s * 0.017 + a.arm * 7, 303);
      const f0 = vn(a.phi * 0.7, 0, a.s * 0.11 + a.arm * 3, 304);
      const f1 = vn(a.phi * 0.7, 0, (a.s + 1.4) * 0.11 + a.arm * 3, 304);
      const k = rough * 2.4;
      nx += (c1 - c0) * k + (f1 - f0) * rough * 0.7;
      ny += (c2 - c0) * k;
      nz += (f1 - f0) * rough * 1.2;
      furrow = Math.abs(f0 - 0.5) < 0.035 ? 1 : 0;
    } else {
      const [x, y, z] = a.q;
      const h0 = at(x, y, z);
      const e = 1.6;
      nx -= ((at(x + e, y, z) - h0) / e) * rough * 3.2;
      ny -= ((at(x, y + e, z) - h0) / e) * rough * 3.2;
      nz -= ((at(x, y, z + e) - h0) / e) * rough * 3.2;
      furrow = h0 < 0.1 ? 1 : 0;
    }
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
  }
  const L = a.l;
  const lit = nx * L[0] + ny * L[1] + nz * L[2];
  // THE DUSK from the upper left: cold, never full
  const dusk = lit > 0 ? lit * (0.12 + 0.88 * a.shade) : lit * 0.55;
  // THE GOLD UNDER THE WATER: from below him, a little before him, wherever he is
  const wp = a.wp;
  const up = Math.max(0, a.up);
  let sx = -wp[0] * 0.55;
  let sy = 70;
  let sz = -(a.up + 85);
  const sl = Math.hypot(sx, sy, sz) || 1;
  sx /= sl;
  sy /= sl;
  sz /= sl;
  const G = a.his([sx, sy, sz]);
  const under = nx * G[0] + ny * G[1] + nz * G[2];
  const climbs = Math.exp(-up / (tube ? 135 : 145));
  let gs = 1;
  if (under > -0.2) {
    let st = 3;
    const far = Math.min(150, (a.up + 4) / Math.max(0.2, -sz));
    for (let k = 0; k < 16 && st < far; k++) {
      const q = a.d(p[0] + a.n[0] * 2 + G[0] * st, p[1] + a.n[1] * 2 + G[1] * st, p[2] + a.n[2] * 2 + G[2] * st);
      if (q < 0.5) {
        gs = 0;
        break;
      }
      gs = Math.min(gs, (7 * q) / st);
      st += Math.max(2.5, q * 0.85);
    }
    gs = cl(gs);
  }
  // (light through moving water: a net of bright cords that swims, its loop his clock's)
  const w1 = (a.t / 1.5) * Math.PI * 2;
  const n1 = vn(wp[0] * 0.031 + Math.cos(w1) * 0.35, wp[1] * 0.02 + up * 0.026, Math.sin(w1) * 0.35, 311);
  const n2 = vn(wp[0] * 0.066 - Math.sin(w1) * 0.3, wp[1] * 0.04 + up * 0.05, Math.cos(w1) * 0.3, 312);
  const net = Math.max(1 - Math.abs(n1 - 0.5) * 7, (1 - Math.abs(n2 - 0.5) * 8) * 0.7, 0);
  let gold = Math.max(0, under * (tube ? 1.22 : 1.42) + (tube ? 0.06 : 0.2)) * climbs * (0.12 + 0.88 * gs) * (0.7 + 0.72 * net) * (1 - a.occ * 0.5);
  // THIN FLESH: how far through him to the other side, away from the dot
  // (over the stone nothing shines up at him; and what lay under the water is not burnt out as he lifts it)
  gold *= 1 - 0.82 * sm(296, 340, wp[1]);
  if (a.up < 6) gold = Math.min(gold, 0.2 + 0.36 * sm(-50, 6, a.up));
  let thin = 0;
  if (m !== 'tooth' && m !== 'barn' && m !== 'eye' && m !== 'strand' && m !== 'throat') {
    const i1 = -a.d(p[0] - a.n[0] * 7, p[1] - a.n[1] * 7, p[2] - a.n[2] * 7);
    const i2 = -a.d(p[0] - a.n[0] * 15, p[1] - a.n[1] * 15, p[2] - a.n[2] * 15);
    thin = cl(1 - (Math.max(0, i1) / 7) * 0.55 - (Math.max(0, i2) / 15) * 0.75);
  }
  const lamp = climbs * 0.85 * (1 - 0.8 * sm(296, 340, wp[1])) * (a.up < 6 ? 0.1 + 0.6 * sm(-60, 6, a.up) : 1) + a.fire * 0.5 + a.eyeLight * 0.5;
  let through = Math.pow(thin, 1.4) * lamp * (m === 'arm' ? 0.75 : m === 'melt' ? 0.8 : 1.05) * (0.75 + 0.45 * net);
  if (m === 'lip' || m === 'lid' || m === 'gum') through += 0.1 * lamp;
  // THE DOT'S OWN MATERIAL
  let R: readonly RGB[] = R7.hide;
  let lift = 0;
  let glow = false;
  const e = a.dither * 0.05;
  if (m === 'arm') {
    // dark along its back, pale along its underside, the edge between them wandering; suckers: a lit rim, a black cup
    const under2 = (Math.cos(a.phi) + 1) / 2 + (vn(a.s * 0.045, a.phi, a.arm, 305) - 0.5) * 0.4 + (vn(a.s * 0.16, a.phi * 2, a.arm, 317) - 0.5) * 0.22;
    R = under2 > 0.62 ? R7.belly : under2 > 0.52 ? R7.drowned : R7.back;
    if (under2 > 0.52) lift = -0.1;
    if (a.suck === 1) {
      R = R7.belly;
      lift = 0.2;
    } else if (a.suck === 2) {
      R = R7.raw;
      lift = -0.45;
      gold *= 0.35;
      through *= 0.6;
    } else if (R === R7.back) {
      const sp = vn(a.s * 0.075 + a.arm * 9, a.phi * 1.6, 3, 306);
      if (sp > 0.74) R = R7.slime;
      else if (sp < 0.2) lift = -0.1;
    }
  } else if (m === 'tongue') {
    R = R7.tongue;
    if (Math.abs(vn(a.s * 0.05, a.phi * 1.1, 5, 307) - 0.5) < 0.028) lift = -0.24;
  } else if (m === 'melt') R = vn(a.q[0] * 0.05, a.q[1] * 0.05, a.q[2] * 0.015, 308) > 0.58 ? R7.slime : R7.melt;
  else if (m === 'lid') {
    // (folded skin round the ball, its folds following it; blood in it)
    R = R7.lid;
    const f1 = Math.abs(vn(p[0] * 0.045, p[1] * 0.045, p[2] * 0.21, 315) - 0.5);
    if (f1 < 0.045) lift = -0.34;
    else if (f1 < 0.085) lift = 0.16;
    if (Math.abs(vn(p[0] * 0.13, p[1] * 0.13, p[2] * 0.1, 316) - 0.5) < 0.03) R = R7.raw;
    lift -= 0.1;
  } else if (m === 'lip') R = R7.lip;
  else if (m === 'gum') R = R7.raw;
  else if (m === 'tooth') {
    R = R7.tooth;
    // (old ivory: grooved along, brown at the root, chipped where it broke)
    lift = a.tooth < 0.18 ? -0.2 : a.tooth < 0.36 ? 0.06 : a.broken && a.tooth > 0.84 ? -0.1 : 0.4;
    if (vn(p[0] * 0.55, p[1] * 0.55, p[2] * 0.2, 309) > 0.7) lift -= 0.2;
  } else if (m === 'throat') R = R7.maw;
  else if (m === 'bubble') R = R7.slime;
  else if (m === 'vein') R = R7.rot;
  else if (m === 'boil') R = R7.drowned;
  else if (m === 'sore' || m === 'burst') R = m === 'burst' ? R7.raw : R7.raw;
  else if (m === 'barn') R = R7.barn;
  else if (m === 'shut') R = R7.lid;
  else if (m === 'strand') R = R7.spit;
  else if (m === 'hide') {
    const [x, y, z] = a.q;
    const pat = vn(x * 0.017, y * 0.017, z * 0.011, 94);
    const run = vn(x * 0.085, y * 0.085, z * 0.009, 93);
    // (green above, where it is thick; pale and drowned at the water; between them bruised: bands that wander, never blotches)
    const h0 = z + (pat - 0.5) * 46;
    R = h0 < 26 ? R7.drowned : h0 < 44 ? R7.rot : run > 0.72 ? R7.slime : pat > 0.66 ? R7.rot : R7.hide;
    if (R === R7.drowned) lift = -0.1;
  }
  if (furrow) lift -= 0.24;
  // (goo: glass. Its middle dark, its rims carrying the light)
  const face = nx * a.ev[0] + ny * a.ev[1] + nz * a.ev[2];
  if (m === 'strand') {
    const v = 0.2 + dusk * 0.6 + gold * 0.7 + (face < 0.55 ? 0.35 : 0);
    let c = R[Math.max(1, tone(v + e))];
    if (gold > 0.3 || a.fire > 0.5) c = mix(c, GOLD[4], 0.45);
    return { c, glow: false };
  }
  if (m === 'eye' && a.eye) return eyeSpot(a, dusk, gold);
  const v = dusk * 0.62 + 0.03 - a.occ * 0.75 + lift + e;
  const tn = tone(v);
  let c = R[tn];
  const alb = R[5];
  // (gold on green flesh stays gold: its green is held down)
  const K: RGB = [0.45 + (alb[0] / 255) * 0.55, Math.min(0.62, 0.2 + (alb[1] / 255) * 0.6), 0.2 + (alb[2] / 255) * 0.5];
  const cool = gold > 0.23 && alb[1] > alb[0] ? Math.min(0.55, gold * 0.7) : 0;
  if (cool) c = mix(c, R7.melt[Math.max(0, tn - 1)], cool);
  const g = gold + lift * 0.4 * (gold > 0.1 ? 1 : 0) + e;
  const gb = g > 0.84 ? 5 : g > 0.6 ? 4 : g > 0.4 ? 3 : g > 0.23 ? 2 : g > 0.11 ? 1 : 0;
  if (gb) c = add(c, GOLD[gb], K);
  // (inside him: his own fire from deep down, on the ribs of his throat, banked in steps)
  if (m === 'throat' || ((m === 'gum' || m === 'lip') && a.fire > 0.3)) {
    const rib = Math.abs(vn(a.q[0] * 0.03, a.q[1] * 0.03, a.q[2] * 0.12, 313) - 0.5) < 0.09 ? -0.5 : 0;
    const f = a.fire * (m === 'throat' ? 1 : 0.55) + rib * 0.7 + (n2 - 0.5) * 0.4 + e;
    const fb = f > 1.5 ? 6 : f > 1.2 ? 5 : f > 0.92 ? 4 : f > 0.66 ? 3 : f > 0.42 ? 2 : f > 0.24 ? 1 : -1;
    if (fb >= 0) {
      c = mix(c, IRIS[fb], fb > 3 ? 0.9 : 0.42 + fb * 0.12);
      glow = fb >= 2;
    }
  }
  const tb = through + e;
  const t5 = tb > 0.8 ? 4 : tb > 0.6 ? 3 : tb > 0.43 ? 2 : tb > 0.29 ? 1 : tb > 0.18 ? 0 : -1;
  if (t5 >= 0) c = mix(c, THROUGH[t5], 0.4 + 0.11 * t5);
  // (his open eye's light on what is near it)
  if (a.eyeLight > 0.55) c = mix(c, IRIS[4], 0.3);
  else if (a.eyeLight > 0.32) c = mix(c, IRIS[2], 0.2);
  // WET: small hard lights, broken along him; from above cold, from below gold
  const wet = WET[m];
  if (wet > 0.3 && a.suck === 0) {
    const k1 = 2 * lit;
    const s1 = (k1 * nx - L[0]) * a.ev[0] + (k1 * ny - L[1]) * a.ev[1] + (k1 * nz - L[2]) * a.ev[2];
    const br = tube ? vn(a.s * 0.16, a.phi * 2.6, a.arm, 314) : vn(a.q[0] * 0.14, a.q[1] * 0.14, a.q[2] * 0.06, 314);
    const h = s1 * (0.9 + 0.2 * br) * (0.86 + 0.14 * wet);
    if (lit > 0.1 && a.shade > 0.4 && a.occ < 0.4) {
      if (h > 0.99 && br > (tube ? 0.55 : 0.64)) c = COLD_GLINT;
      else if (h > 0.93) c = mix(c, COLD_SHEEN, br > 0.42 ? 0.55 : 0.22);
    }
    const k2 = 2 * under;
    const s2 = (k2 * nx - G[0]) * a.ev[0] + (k2 * ny - G[1]) * a.ev[1] + (k2 * nz - G[2]) * a.ev[2];
    if (under > 0.15 && gs > 0.5 && climbs > 0.22 && br > 0.46) {
      const h2 = s2 * (0.88 + 0.2 * br);
      if (h2 > 0.985) c = WARM_GLINT;
      else if (h2 > 0.93) c = mix(c, GOLD[4], 0.5);
    }
  }
  return { c, glow };
}

/** His eye: wet, lit by its own fire; the lid's shadow on the ball; a slit. */
function eyeSpot(a: Spot, dusk: number, gold: number): Paint {
  const E = a.eye as NonNullable<Spot['eye']>;
  const { vn } = a;
  const lidShade = E.v > 0.5 ? 1 : 0;
  if (E.haw > 0) {
    // (blinking: a wet skin drawn over it from both corners, the fire dull through it, its edge a bright bead of water)
    const edge = 1.02 - E.haw * 1.08 + 0.07 * Math.sin(E.v * 3 + (E.u > 0 ? 1 : 0));
    const into = Math.abs(E.u) - edge;
    if (into > 0) {
      if (into < 0.05 && E.haw < 0.98) return { c: WARM_GLINT, glow: false };
      const fold = Math.abs(vn(E.u * 7, E.v * 1.6, 3, 318) - 0.5) < 0.07 ? -0.25 : 0;
      const tn = tone(0.42 + dusk * 0.5 + fold);
      let c = mix(R7.lid[cl(tn + 1, 1, 6)], R7.sclera[cl(tn, 0, 6)], 0.35);
      if (E.front && E.r < E.ir) c = mix(c, Math.abs(E.au) < E.slit ? IRIS[0] : IRIS[3], 0.4);
      return { c, glow: false };
    }
  }
  const ang = Math.atan2(E.av, E.au);
  if (E.front && E.r < E.ir) {
    const q = E.r / E.ir;
    const fib = vn(ang * 5.2, E.r * 0.12, 0, 61);
    const fine = vn(ang * 13, E.r * 0.05, 4, 62);
    const wide = E.seize > 0 && E.r < E.ir * 0.7 * E.seize * (0.92 + 0.16 * fib);
    if (wide || Math.abs(E.au) < E.slit) {
      return { c: hex(!wide && Math.abs(E.au) > E.slit - 1.1 && E.av < 0 ? '#3a0a20' : '#08030c'), glow: true };
    }
    // (the fire is hottest beside the slit, dark at its rim; fibres run out from it)
    let b = q > 0.93 ? 0 : q > 0.8 ? 1 : q > 0.6 ? 2 : q > 0.42 ? 3 : q > 0.25 ? 4 : 5;
    if (fib > 0.62) b += 1;
    else if (fib < 0.34) b -= 1;
    if (fine > 0.74) b += 1;
    if (E.av < 0 && q < 0.86) b += 1;
    if (lidShade) b -= 1;
    b = cl(b, 0, 6);
    if (E.seize > 0.3 && !wide) b = Math.min(6, b + 2);
    // (one hard light on the wet of it, upper left; it does not cross the slit)
    if (E.au < -E.slit - 2 && E.au > -E.slit - 7.5 && E.av > 4 && E.av < 9.5) return { c: hex('#fffdf0'), glow: true };
    return { c: IRIS[b], glow: true };
  }
  const k = Math.hypot(E.u, E.v);
  const v1 = Math.abs(vn(E.au * 0.12, E.av * 0.3, 1, 62) - 0.5);
  const v2 = Math.abs(vn(E.au * 0.3, E.av * 0.5, 2, 63) - 0.5);
  const vein = v1 < 0.012 + 0.05 * Math.max(0, k - 0.35) + 0.05 * E.seize || v2 < 0.02 * k + 0.03 * E.seize;
  const v = 0.7 + dusk * 0.4 + gold * 0.35 - Math.max(0, k - 0.45) * 0.8 - lidShade * 0.32 - Math.max(0, 1 - (E.r - E.ir) / 5) * 0.2;
  const tn = tone(v);
  if (vein) return { c: R7.raw[cl(tn - 1, 1, 4)], glow: false };
  // (the fire of the iris bleeds into the white beside it)
  let c = R7.sclera[cl(tn, 0, 6)];
  if (E.r < E.ir + 7) c = mix(c, IRIS[3], 0.22);
  if (E.au < -E.ir - 6 && E.au > -E.ir - 13 && E.av > 5 && E.av < 8) c = hex('#fffdf0');
  return { c, glow: false };
}

/** What hangs off him: spittle like glass, running flesh; his death's sludge. */
export const HANG = {
  spit: [R7.spit[0], R7.spit[2], R7.spit[3], R7.spit[4], R7.spit[6]] as readonly RGB[],
  melt: [R7.melt[1], R7.melt[2], R7.melt[3], R7.melt[5], R7.melt[6]] as readonly RGB[],
  sludge: [R7.sludge[0], R7.sludge[1], R7.sludge[2], R7.sludge[4], R7.sludge[6]] as readonly RGB[],
  sheen: R7.melt[5] as RGB,
  /** Low over the water the gold shines through the goo. */
  low: hex('#f0a040') as RGB,
};
void sm;
