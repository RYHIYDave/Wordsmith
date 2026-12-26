// THE GUNSLINGER (his name in the game: Spellslinger), DECEMBER'S, UNCHANGED: the painter of docs/mockups/heroes6_idles/spellslinger_idle.ts at 49fc64c6c, the figure the owner
// picked. Nothing of his look is changed here: not a tone, not a mark. What is not his (the other sketches' parts) is left out, and he can be drawn from any side
// (SIDE, `paintSl`). THE PROOF that he is the same: tools/heroes6_spellslinger_proof.ts. His moves: spellslinger_moves.ts.
//   An old gunslinger, tall, rangy and gaunt, sculpted (src/dev/sculpt.ts) on the heroes' bones (src/art/skeleton.ts), a picture at a time.
import type { Ramp } from '../kit';
import { CYAN } from '../kit';
import { FRIEND_RIM } from '../hero3_knight';
import { HEAD_B } from '../moves3';
import { CANVAS3 } from '../skin';
import { add, buildOf, cross, lerp3, mul, norm, solve, standing, sub } from '../skeleton';
import type { Bones, Build, Posed, Shape, Skeleton, V3 } from '../skeleton';
import { Sculpt, draw, onBall, onCone } from '../../dev/sculpt';
import type { Cone, Drawn, Ell, Hit } from '../../dev/sculpt';
import { faceAt, faceMarks, farSide, limbFrame, manBody, manHead, onHead, shadeOf, tailorFor } from '../../dev/sculpt_classes';
import type { Who } from '../../dev/sculpt_classes';
import type { Light } from './spellslinger_anew_lights';
import { womanBody, womanHead } from '../../dev/sculpt_tinkerer';

/** The canvas this run draws on: the heroes' own for every film; wider for the reload alone, so that its nova fits (its ring
 * runs out 2.2 tiles round him). Every other film is drawn on CANVAS3 exactly as before. */
export const RELOAD_CANVAS = { w: 240, h: 208, ax: 120, ay: 144 };

export let CV: { w: number; h: number; ax: number; ay: number } = CANVAS3;

// ---------------------------------------------------------------------------------------------
// Colours

const hex = (c: string): [number, number, number] => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

const toHex = (v: number[]): string => '#' + v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');

const mixC = (a: string, b: string, k: number): string => {
  const A = hex(a);
  const B = hex(b);
  return toHex(A.map((x, i) => x + (B[i] - x) * k));
};

/** Five tones from one middle colour: the darks fall toward the style's deep indigo, the lights toward a warm white. */
export function rampOf(mid: string, lift = 1): Ramp {
  return [mixC(mid, '#0e0c24', 0.78), mixC(mid, '#0e0c24', 0.48), mid, mixC(mid, '#fff2dc', 0.3 * lift), mixC(mid, '#fff2dc', 0.56 * lift)];
}

/** Skins. */
const SKIN_M: Ramp = ['#3a1c34', '#6e3a50', '#b06a6a', '#e09a84', '#ffd2b0'];

const SKIN_FAIR: Ramp = ['#42203a', '#7a4658', '#bc7c7c', '#e8b09c', '#ffdcc4'];

const SKIN_TAN: Ramp = ['#341828', '#5e3040', '#985a4e', '#c88466', '#eab08a'];

const SKIN_BROWN: Ramp = ['#24101e', '#44202a', '#6e3a34', '#9a5a44', '#c08060'];

const SKIN_DEEP: Ramp = ['#1a0c18', '#321620', '#522a2a', '#7a4234', '#a0624a'];

const SKIN_RUDDY: Ramp = ['#3e1a2c', '#723444', '#b45e5a', '#e08a74', '#ffbc9c'];

/** Metal, wood, glass. */
const BRASS: Ramp = ['#3a2410', '#5e4018', '#94702a', '#c89c48', '#e8c878'];

const SILVER: Ramp = ['#24243a', '#46465e', '#7a7c94', '#b4b6c8', '#e6e8f0'];

const WOOD_L: Ramp = ['#2a160c', '#4e2c16', '#7e5028', '#ae7a44', '#d4a464'];

const EBONY: Ramp = ['#0a080e', '#16121c', '#262030', '#3c3448', '#585068'];

export const IVORY: Ramp = ['#3a3428', '#6a604c', '#a89c80', '#dcd2b4', '#f8f0dc'];

const LEATHER_D: Ramp = ['#0e080e', '#1e1218', '#36222a', '#56383c', '#7a5450'];

const CRYSTAL: Ramp = CYAN;

// ---------------------------------------------------------------------------------------------
// The figure being drawn

export interface Ctx {
  w: Who;
  sc: Sculpt;
  B: Build;
  t: ReturnType<typeof tailorFor>;
  /** The chest's forward, left and up. */
  f: V3;
  l: V3;
  u: V3;
  /** Where on the head (its own forward, left, up, each a share of its half-lengths). */
  hat: (fw: number, lf: number, up: number) => V3;
  hf: V3;
  hl: V3;
  hu: V3;
  R: V3;
  /** The crystals' middles: where their glows are drawn. */
  glows: V3[];
  farArm: (piece: string) => boolean;
  /** Materials made once. */
  m: Record<string, number>;
  mat: (ramp: Ramp, paint?: (h: Hit) => string | null, more?: { meld?: boolean; crease?: number }) => number;
}

/** THE SIDE HE IS DRAWN FROM: how far he is turned to his left on the floor, degrees (0 facing us down and to the right, 90 from behind as December's `back`). Always turned, never flipped. */
export const SIDE = { deg: 0 };

const DOWN: V3 = [0, 0, -1];

export const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** A material that is a step darker on the far arm and leg, as the heroes' far limbs are. */
function farMat(c: Ctx, ramp: Ramp, paint?: (h: Hit) => string | null, more: { meld?: boolean; crease?: number } = {}): number {
  return c.sc.mat({
    ramp,
    ...more,
    paint: (h) => {
      const own = paint ? paint(h) : null;
      if (own) return own;
      const pc = h.prim.piece;
      const far = c.farArm(pc) || (pc === 'legL' && farSide(c.w, c.w.s.kneeL)) ? 1 : 0;
      return far ? shadeOf(ramp, h.tone - 1) : null;
    },
  });
}

/** A figure: its bones posed, its body of flesh and its face. */
function begin(o: {
  woman?: boolean;
  tall: number;
  head: number;
  shape: Shape;
  bulk?: number;
  skin: Ramp;
  pose: (B: Build) => Partial<Bones>;
  eyes?: string;
  brow?: string;
  /** Marks on the face itself (a scar, lit tattoo lines, stubble), asked of each point of the head by where on it it is. */
  face?: (on: V3, h: Hit) => string | null;
}): Ctx {
  const B = buildOf(o.tall, HEAD_B * o.head, o.shape);
  const q = { ...standing(B), ...o.pose(B) } as Posed;
  const s = solve(B, q);
  // (truly turned, from whichever of the eight sides)
  const w: Who = { s, B, view: 'front', spin: SIDE.deg };
  const sc = new Sculpt();
  sc.spin = w.spin ?? 0;
  const [hf, hl, hu] = s.face;
  const R = B.headR;
  const hat = (fw: number, lf: number, up: number): V3 => add(s.head, add(mul(hf, R[0] * fw), add(mul(hl, R[1] * lf), mul(hu, R[2] * up))));
  const farArm = (piece: string): boolean => (piece.endsWith('L') && piece.startsWith('arm') ? farSide(w, s.elbowL) : piece.endsWith('R') && piece.startsWith('arm') ? farSide(w, s.elbowR) : false);
  const c: Ctx = {
    w, sc, B, t: null as unknown as Ctx['t'], f: s.chest[0], l: s.chest[1], u: s.chest[2], hat, hf, hl, hu, R, glows: [], farArm, m: {},
    mat: (ramp, paint, more) => farMat(c, ramp, paint, more),
  };
  // THE SKIN: the face a step lighter than the light gives it (it must read), the brow in the shadow of a hat's brim
  const skin = sc.mat({
    ramp: o.skin,
    paint: (h) => {
      if (h.prim.piece === 'head' && h.prim.tag !== 'neck') {
        if (o.face) {
          const mk = o.face(onHead(w, h.p), h);
          if (mk) return mk;
        }
        const fc = o.woman ? null : faceAt(w, h);
        if (fc) return fc;
        const [ff, , fu] = onHead(w, h.p);
        if (fu > 0.22) return shadeOf(o.skin, h.tone - 1);
        if (ff > 0.42 && fu < 0.3) return shadeOf(o.skin, h.tone + 1);
      }
      return farArm(h.prim.piece) ? shadeOf(o.skin, h.tone - 1) : null;
    },
  });
  c.m.skin = skin;
  if (o.woman) {
    womanBody(sc, w, skin);
    womanHead(sc, w, skin);
  } else {
    manBody(sc, w, skin, o.bulk ?? 1);
    manHead(sc, w, skin);
  }
  faceMarks(sc, w, { eyes: o.eyes ?? '#140a18', brow: o.brow, wide: 0.36, up: 0.1 });
  c.t = tailorFor(sc, w, o.bulk ?? 1);
  return c;
}

/**
 * NO SKIN BUT FACE, NECK AND HANDS, COUNTED (18 Dec 2026): of each frame drawn, the pixels of a skin's colour that are not of his
 * head (face, ears, neck) or his hands (wrist, fist, thumb). Kept here a frame at a time, for the film's report.
 */
export const BARE: number[] = [];

export function finish(c: Ctx): { d: Drawn; glows: [number, number][] } {
  const ok = new Set<number>();
  const W = CV.w;
  // (on a wider canvas, each paint is told where its pixel would be on the heroes' own: the patterns laid by the pixel, the
  // stripes and flecks of his clothes, come out the same, so his figure is the same to the pixel whatever the canvas)
  if (CV !== CANVAS3) {
    const dx = CV.ax - CANVAS3.ax;
    const dy = CV.ay - CANVAS3.ay;
    c.sc.mats.forEach((m) => {
      const was = m.paint;
      if (was) m.paint = (h) => was({ ...h, x: h.x - dx, y: h.y - dy });
    });
  }
  c.sc.mats.forEach((m) => {
    const was = m.paint;
    m.paint = (h) => {
      const tg = h.prim.tag ?? '';
      if (h.prim.piece === 'head' || tg === 'wrist' || tg === 'fist' || tg === 'thumb') ok.add(h.y * W + h.x);
      return was ? was(h) : null;
    };
  });
  if (MEASURED.on) return { d: null as unknown as Drawn, glows: [] };
  const d = draw(c.sc, c.w.view, CV.ax, CV.ay, CV, undefined, FRIEND_RIM);
  {
    const skins = new Set([SKIN_M, SKIN_FAIR, SKIN_TAN, SKIN_BROWN, SKIN_DEEP, SKIN_RUDDY].flat().map((x) => x.toLowerCase()));
    const px = d.px.d;
    let bare = 0;
    for (let i = 0; i < px.length / 4; i++) {
      if (px[i * 4 + 3] < 255 || ok.has(i)) continue;
      if (skins.has(toHex([px[i * 4], px[i * 4 + 1], px[i * 4 + 2]]))) bare++;
    }
    BARE.push(bare);
  }
  return { d, glows: c.glows.map((p) => { const a = d.st.at(c.sc.at(p)); return [a[0], a[1]] as [number, number]; }) };
}

// ---------------------------------------------------------------------------------------------
// Hands and wands

export interface Hand {
  /** The fist's middle, the way the forearm runs into it, and the way across it. */
  c: V3;
  d: V3;
  o: V3;
  x: V3;
}

/** A hand closed round a grip (or open, flat, fanning a hammer): knuckles, a thumb over the fingers; a cuff of `cuff` at the wrist. */
export function hand(c: Ctx, side: 'L' | 'R', skinM: number, open = false, cuff: number | null = null, K = 1.35): Hand {
  const { s } = c.w;
  const el = side === 'L' ? s.elbowL : s.elbowR;
  const ha = side === 'L' ? s.handL : s.handR;
  const piece = `arm${side}`;
  const [d, o] = limbFrame(el, ha, side === 'L' ? c.l : mul(c.l, -1));
  const x = norm(cross(d, o));
  if (cuff !== null) c.sc.cone(cuff, piece, lerp3(el, ha, 0.7), lerp3(el, ha, 0.95), 1.45 * K, 1.55 * K, 0.3, { tag: 'cuff' });
  if (open) {
    c.sc.box(skinM, piece, add(ha, mul(d, 1.0 * K)), [mul(d, 1.3 * K), mul(o, 0.55 * K), mul(x, 1.2 * K)], 0.45 * K, 0.6, { tag: 'palm' });
    c.sc.ell(skinM, piece, add(ha, add(mul(d, 0.9 * K), mul(x, -1.3 * K))), [mul(d, 0.9 * K), mul(o, 0.5 * K), mul(x, 0.45 * K)], 0.3, { tag: 'thumb' });
    return { c: add(ha, mul(d, 1.0 * K)), d, o, x };
  }
  const cc = add(ha, mul(d, 0.9 * K));
  c.sc.box(skinM, piece, cc, [mul(d, 1.3 * K), mul(o, 1.05 * K), mul(x, 1.35 * K)], 0.75 * K, 0.6, { tag: 'fist' });
  c.sc.ell(skinM, piece, add(cc, add(mul(x, -1.2 * K), mul(o, 0.75 * K))), [mul(d, 0.85 * K), mul(o, 0.5 * K), mul(x, 0.5 * K)], 0.3, { tag: 'thumb' });
  return { c: cc, d, o, x };
}

interface WandLook {
  barrel: Ramp;
  grip: Ramp;
  ring: Ramp;
  /** How long the barrel is, past the cylinder. */
  len: number;
  /** How long the grip is (3.6 if not given). */
  gripLen?: number;
  /** Thicker (a staff-wand), or slim. */
  k?: number;
  /** Its magic: a glow down the top of the barrel, bands of runes round it, carved bone, or a barrel of crystal. */
  magic?: 'glow' | 'bands' | 'bone' | 'crystal';
  /** Runes wheeling round the muzzle, this many. */
  orbit?: number;
  /** The barrel carved as a run of vertebrae, or grown as a horn that curls up to its crystal. */
  carve?: 'vertebra' | 'horn';
  /** The grip's butt: a little skull of bone, or a knuckle of bone. */
  pommel?: 'skull' | 'knuckle';
  /** The grip wound with a cyan thread. */
  wound?: boolean;
}

const WAND: WandLook = { barrel: EBONY, grip: WOOD_L, ring: BRASS, len: 7 };

/**
 * A WAND BUILT AS A SIX-SHOOTER, in a fist: its grip runs back and down out of the bottom of the fist, a brass cylinder sits
 * ahead of the knuckles with the hammer cocked behind them, a barrel runs on along `aim`, and a cyan crystal is set in its muzzle.
 */
function wandIn(c: Ctx, hd: Hand, aim: V3, look: WandLook = WAND, piece = 'wand', dnIn?: V3): V3 {
  const a = norm(aim);
  const k = look.k ?? 1;
  // (down, as seen square to the barrel; if the barrel points up or down, the back of the hand)
  let dn = sub(DOWN, mul(a, dot3(DOWN, a)));
  if (Math.hypot(...dn) < 0.3) dn = mul(hd.o, -1);
  dn = dnIn ?? norm(dn);
  // (held like a pistol its own side is square to its barrel, however the wrist is bent: its light stays round)
  if (PISTOL > 0) hd = { ...hd, x: norm(cross(dn, a)) };
  const grip = norm(add(mul(dn, 1), mul(a, -0.45)));
  const g = c.sc.mat({
    ramp: look.grip,
    paint: (h) => {
      if (h.prim.tag !== 'grip') return null;
      if (look.wound && Math.floor(onCone(h.prim as Cone, h.p, c.u).t * 6) % 2 === 0) return CYAN[2];
      return (h.x + h.y) % 3 === 0 ? shadeOf(look.grip, h.tone - 1) : null;
    },
  });
  const ring = c.sc.mat({ ramp: look.ring });
  const bar = c.sc.mat({
    ramp: look.barrel,
    paint: (h) => {
      if (h.prim.tag !== 'barrel') return null;
      const { t, around } = onCone(h.prim as Cone, h.p, c.u);
      if (look.magic === 'glow' && Math.abs(around) < 0.8) return CYAN[t > 0.55 ? 4 : 3];
      if (look.magic === 'bands' && Math.floor(t * 7) % 2 === 0) return CYAN[around > 0 ? 3 : 2];
      if (look.magic === 'bone') {
        if (Math.floor(t * 9) % 3 === 0) return shadeOf(look.barrel, h.tone - 2);
        if (Math.abs(around) < 0.55 && t > 0.25) return CYAN[3];
      }
      if (look.magic === 'crystal') return t > 0.5 ? CYAN[Math.min(4, h.tone + 1)] : null;
      if (!look.magic && t > 0.82) return shadeOf(look.ring, h.tone);
      return null;
    },
  });
  const cry = c.sc.mat({ ramp: CRYSTAL });
  WAND_MATS.bone.push(g, ring, bar);
  WAND_MATS.light.push(cry);
  const at = hd.c;
  const GL = look.gripLen ?? 3.6;
  c.sc.cone(g, piece, add(at, mul(grip, -0.6)), add(at, mul(grip, GL * k)), 0.85 * k, 0.95 * k, 0.4, { tag: 'grip' });
  if (look.pommel === 'skull' || look.pommel === 'knuckle') {
    // a little skull of bone for the butt, its face turned back along the grip; or a knob of bone like a knuckle
    const bone = c.sc.mat({ ramp: IVORY });
    WAND_MATS.bone.push(bone);
    const sk = add(at, mul(grip, (GL + 0.6) * k));
    const r0 = look.pommel === 'skull' ? 1.35 : 1.1;
    c.sc.ell(bone, piece, sk, [mul(grip, r0 * 0.95 * k), mul(hd.x, r0 * k), mul(cross(grip, hd.x), r0 * k)], 0.2, { tag: 'pommel' });
    if (look.pommel === 'skull') {
      const back = norm(add(mul(a, -1), mul(grip, 0.6)));
      for (const sd of [1, -1]) c.sc.mark(add(sk, add(mul(back, r0 * 0.85), add(mul(hd.x, sd * 0.45), mul(grip, -0.2)))), '#1a1420', 1, 1, 0, 0, 0.9);
    }
  } else {
    c.sc.ell(ring, piece, add(at, mul(grip, (GL + 0.3) * k)), [mul(grip, 0.5 * k), mul(hd.x, 1.0 * k), mul(cross(grip, hd.x), 1.0 * k)], 0.1, { tag: 'butt' });
  }
  const cylC = add(at, add(mul(a, 2.3 * k), mul(dn, -0.3)));
  c.sc.cone(ring, piece, add(cylC, mul(a, -0.9 * k)), add(cylC, mul(a, 0.9 * k)), 1.2 * k, 1.2 * k, 0.2, { tag: 'cylinder' });
  c.sc.cone(ring, piece, add(at, add(mul(a, -0.8), mul(dn, -1.4 * k))), add(at, add(mul(a, -1.8), mul(dn, -2.2 * k))), 0.45, 0.35, 0.2, { tag: 'hammer' });
  const b0 = add(cylC, mul(a, 0.9 * k));
  let b1 = add(b0, mul(a, look.len));
  let tipDir = a;
  if (look.carve === 'vertebra') {
    // a run of vertebrae strung on a cyan-lit core: each a round body with a spine-knob standing up off it
    const vm = c.sc.mat({ ramp: look.barrel, paint: (h) => (h.prim.tag === 'vknob' ? shadeOf(look.barrel, h.tone + 1) : null) });
    const core = c.sc.mat({ ramp: CRYSTAL });
    c.sc.cone(core, piece, b0, b1, 0.38 * k, 0.32 * k, 0.1, { tag: 'core' });
    const n = 5;
    for (let i = 0; i < n; i++) {
      const p = lerp3(b0, b1, (i + 0.5) / n);
      const r = (0.95 - i * 0.07) * k;
      c.sc.ell(vm, piece, p, [mul(a, (look.len / n) * 0.36), mul(hd.x, r), mul(norm(cross(a, hd.x)), r)], 0.15, { tag: 'vert' });
      c.sc.ell(vm, piece, add(p, mul(dn, -r * 0.95)), [mul(a, 0.35), mul(hd.x, 0.3), mul(dn, 0.55)], 0.15, { tag: 'vknob' });
    }
  } else if (look.carve === 'horn') {
    // a horn, ridged, curling up off the line of the barrel toward its tip, thinning as it goes
    const hm = c.sc.mat({
      ramp: look.barrel,
      paint: (h) => {
        const along = dot3(sub(h.p, b0), a);
        if (Math.floor(along * 1.25) % 2 === 0) return shadeOf(look.barrel, h.tone - 1);
        return along > look.len * 0.55 ? shadeOf(look.barrel, h.tone + 1) : null;
      },
    });
    const n = 4;
    let prev = b0;
    let pd = a;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      const p = add(b0, add(mul(a, look.len * t), mul(dn, -1.9 * t * t)));
      c.sc.cone(hm, piece, prev, p, (0.95 - (i - 1) * 0.16) * k, (0.95 - i * 0.16) * k, 0.3, { tag: 'horn' });
      pd = norm(sub(p, prev));
      prev = p;
    }
    b1 = prev;
    tipDir = pd;
    // runes cut down the horn's top, lit
    const rm = c.sc.mat({ ramp: CRYSTAL });
    for (let i = 1; i < 4; i++) c.sc.ell(rm, piece, add(add(b0, add(mul(a, look.len * i * 0.24), mul(dn, -1.9 * (i * 0.24) ** 2))), mul(dn, -0.75 * k)), [mul(a, 0.4), mul(hd.x, 0.3), mul(dn, 0.2)], 0.0, { tag: 'hrune' });
  } else {
    c.sc.cone(bar, piece, b0, b1, 0.7 * k, 0.6 * k, 0.3, { tag: 'barrel' });
  }
  const tip = add(b1, mul(tipDir, 1.1 * k));
  c.sc.ell(cry, piece, tip, [mul(tipDir, 1.4 * k), mul(hd.x, 0.95 * k), mul(norm(cross(tipDir, hd.x)), 0.95 * k)], 0.1, { tag: 'crystal' });
  c.glows.push(add(tip, mul(tipDir, 0.6)));
  if (look.magic === 'crystal') c.glows.push(lerp3(b0, b1, 0.6));
  if (look.orbit) {
    // runes wheeling round the muzzle: a ring of sparks about the barrel's line, just behind the crystal
    const s1 = norm(cross(tipDir, Math.abs(dot3(tipDir, c.u)) > 0.8 ? c.f : c.u));
    const s2 = norm(cross(tipDir, s1));
    const rr = 2.9 * Math.max(1, k * 0.85);
    const om = c.sc.mat({ ramp: CRYSTAL });
    WAND_MATS.light.push(om);
    for (let i = 0; i < look.orbit; i++) {
      const an = (i / look.orbit) * Math.PI * 2 + 0.3 + ANIM.orbit;
      const p = add(tip, add(mul(s1, Math.cos(an) * rr), add(mul(s2, Math.sin(an) * rr), mul(tipDir, -0.6 + (i % 2) * 0.5))));
      c.sc.ell(om, `${piece}orbit`, p, [mul(tipDir, 0.45), mul(s1, 0.55), mul(s2, 0.55)], 0.0, { tag: 'rune' });
    }
  }
  return tip;
}

/** A holster hung at a hip (+1 his left, -1 his right), down the outside of the thigh; a wand's grip standing out of it, if `full`. */
function holster(c: Ctx, side: number, ramp: Ramp, full: boolean, look: WandLook = WAND, rune = false): void {
  const { s } = c.w;
  const { belly } = c.t;
  const hip = side > 0 ? s.hipL : s.hipR;
  const knee = side > 0 ? s.kneeL : s.kneeR;
  const out = mul(c.l, side);
  const top = add(add(belly.c, mul(belly.r[2], -belly.h[2] * 0.75)), add(mul(out, belly.h[1] + 1.4), mul(c.f, 0.4)));
  const bot = add(lerp3(hip, knee, 0.62), add(mul(out, c.B.legR[0] + 1.2), mul(c.f, 0.5)));
  const dir = norm(sub(bot, top));
  const across = norm(cross(dir, out));
  const hm = c.sc.mat({
    ramp,
    paint: (h) => {
      const b = onBall(h.prim as Ell, h.p);
      if (rune && Math.abs(b[0]) < 0.35 && Math.abs(b[1]) < 0.3 && b[2] > 0.3) return CYAN[3];
      if (Math.abs(b[1]) > 0.78) return shadeOf(ramp, h.tone - 1);
      return null;
    },
  });
  const mid = lerp3(top, bot, 0.5);
  c.sc.box(hm, `holster${side > 0 ? 'L' : 'R'}`, mid, [mul(dir, Math.hypot(...sub(bot, top)) * 0.5), mul(across, 1.35), mul(out, 0.9)], 0.5, 0.3, { tag: 'holster' });
  if (full) {
    const g = c.sc.mat({ ramp: look.grip });
    const ring = c.sc.mat({ ramp: look.ring });
    const gTop = add(top, add(mul(c.u, 3.0), mul(c.f, -1.2)));
    c.sc.cone(g, `holster${side > 0 ? 'L' : 'R'}`, add(top, mul(c.u, -0.4)), gTop, 0.85, 0.95, 0.3, { tag: 'grip' });
    c.sc.ell(ring, `holster${side > 0 ? 'L' : 'R'}`, add(gTop, mul(c.u, 0.4)), [mul(c.u, 0.5), mul(c.f, 1.0), mul(c.l, 1.0)], 0.1, { tag: 'butt' });
  }
}

/** A gun belt slung low over the hips, a brass buckle, and round it loops of crystal rounds (or brass). */
function gunBelt(c: Ctx, ramp: Ramp, loops: Ramp | null, buckle: Ramp = BRASS, down = 0.8, out = 1.3): V3 {
  const bm = c.sc.mat({ ramp });
  const bc = c.t.waistBand(bm, 1.0, out, down);
  const { belly } = c.t;
  const bk = c.sc.mat({ ramp: buckle });
  c.sc.box(bk, 'hips', add(bc, mul(c.f, belly.h[0] + out + 0.2)), [mul(c.f, 0.35), mul(c.l, 1.1), mul(c.u, 0.9)], 0.2, 0.05, { tag: 'buckle' });
  if (loops) {
    const lm = c.sc.mat({ ramp: loops });
    for (let i = 0; i < 8; i++) {
      const ang = 0.5 + i * 0.32;
      for (const sg of [1, -1]) {
        if (sg < 0 && i > 3) continue;
        const dir = norm(add(mul(c.f, Math.cos(ang)), mul(c.l, sg * Math.sin(ang))));
        const p = add(bc, add(mul(dir, belly.h[0] * 0.4 + belly.h[1] * 0.6 + out + 0.35), mul(c.u, 0.4)));
        c.sc.cone(lm, 'hips', add(p, mul(c.u, -0.5)), add(p, mul(c.u, 0.7)), 0.42, 0.32, 0.05, { tag: 'round' });
      }
    }
  }
  return bc;
}

/** A spur at each heel: a shank out of the boot's heel and a rowel of points on it (dull iron, or silver; or sparking cyan). */
function spurs(c: Ctx, ramp: Ramp, spark = false): void {
  const { s } = c.w;
  const sm = c.sc.mat({
    ramp,
    paint: (h) => {
      if (h.prim.tag !== 'rowel') return null;
      const b = onBall(h.prim as Ell, h.p);
      const ang = Math.atan2(b[2], b[0]);
      if (Math.floor(((ang + Math.PI) * 6) / Math.PI) % 2 === 0) return spark ? CYAN[3] : shadeOf(ramp, h.tone + 1);
      return spark ? CYAN[2] : null;
    },
  });
  for (const side of ['L', 'R'] as const) {
    const heel = side === 'L' ? s.heelL : s.heelR;
    const toe = side === 'L' ? s.toeL : s.toeR;
    const back = norm(sub(heel, toe));
    const p = add(heel, add(mul(back, 1.0), [0, 0, 1.3]));
    c.sc.cone(sm, `leg${side}`, add(heel, [0, 0, 1.2]), p, 0.3, 0.3, 0.1, { tag: 'shank' });
    const across = norm(cross(back, [0, 0, 1]));
    c.sc.ell(sm, `leg${side}`, add(p, mul(back, 0.7)), [mul(back, 1.1), mul(across, 0.25), [0, 0, 1.1]], 0.05, { tag: 'rowel' });
    if (spark) c.glows.push(add(p, mul(back, 0.9)));
  }
}

/** Legs: trousers (or bare), tall cowboy boots with a stitched shaft. */
function legsAndBoots(c: Ctx, trousers: Ramp, boots: Ramp, high = true, loose = 0.8, stitch: Ramp | null = null): void {
  c.t.legsIn(c.mat(trousers), high ? 1.55 : 1.85, loose);
  const bm = c.sc.mat({
    ramp: boots,
    paint: (h) => {
      if (h.prim.tag === 'sole') return shadeOf(boots, h.tone - 2);
      if (stitch && h.prim.tag === 'top') {
        const { t, around } = onCone(h.prim as Cone, h.p, c.f);
        if (Math.abs(around) < 1.0 && Math.abs(t - 0.35 - Math.abs(around) * 0.25) < 0.07) return shadeOf(stitch, h.tone);
      }
      return null;
    },
  });
  c.t.boots(bm, high, null);
}

/** A coat's tails hung round the hips (open at the front by `gap`): `len` long, flared `flare` at the foot. */
function tails(c: Ctx, mat: number, len: number, flare: number, gap: number, n = 12, sway: V3 = [0, 0, 0], from = 0.5): void {
  const { s, B } = c.w;
  const { belly } = c.t;
  const fw0 = norm([s.hips[0][0], s.hips[0][1], 0], [1, 0, 0]);
  const sd0 = norm([s.hips[1][0], s.hips[1][1], 0], [0, 1, 0]);
  const beltC = add(belly.c, mul(belly.r[2], -belly.h[2] * from));
  const rx = B.pelvisDeep + 1.1;
  const ry = B.pelvisHalf + 1.0;
  const panels: { i: number; top: V3; foot: V3; dir: V3 }[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    const near = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (near < gap) continue;
    const dir = norm(add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
    let top = add(beltC, add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
    let foot = add(top, add(mul(DOWN, len), add(mul(dir, flare), mul(sway, Math.max(0, -Math.cos(a)) + 0.4))));
    foot = add(foot, mul(dir, legPush(c, beltC, top, foot, dir)));
    // (SITTING: what would hang through the floor lies on it, spread round behind and beside him, clear of his legs)
    if (LIES > 0) {
      const fwd = Math.cos(a), way = fwd > -0.2 ? norm(add(mul(sd0, Math.sign(Math.sin(a))), mul(fw0, -0.25 + 0.3 * fwd))) : dir, drop = Math.max(0, top[2] - 0.7), far = len * (fwd > -0.2 ? 0.72 : 0.86);
      const flat = add(top, add(mul(way, Math.sqrt(Math.max(1, far * far - Math.min(far * 0.95, drop) ** 2))), [0, 0, -Math.min(far * 0.95, drop)]));
      foot = lerp3(foot, flat, LIES);
    }
    panels.push({ i, top, foot, dir });
  }
  COAT.boards = panels;
  COAT.runs.clear();
  if (SPUN) { flung(c, mat, panels, SPUN); return; }
  if (WRAP > 0) { wrapped(c, mat, panels, beltC, WRAP); return; }
  panels.forEach(({ i, top, foot, dir }, k) => {
    const tg = norm(cross([0, 0, 1], dir));
    const along = norm(sub(foot, top));
    const nn = norm(cross(along, tg));
    // (a coat blown out does not part into strips: each panel is as wide at its hem as it must be to meet its neighbours)
    let wide = 2.3;
    for (const o of [panels[k - 1], panels[k + 1]]) if (o && Math.abs(o.i - i) === 1) wide = Math.max(wide, Math.min(4.6, 0.62 * Math.hypot(...sub(o.foot, foot))));
    c.sc.box(mat, i % 2 ? 'skirt' : 'skirt2', lerp3(top, foot, 0.5), [mul(along, Math.hypot(...sub(foot, top)) * 0.5), mul(tg, wide), mul(nn, 0.45)], 0.3, 0.8, { tag: 'panel' });
  });
}

/**
 * THE WHIRL: HIS COAT IS TWO HEAVY TAILS, open in front and split at the back, at times three (`third`: the hinder part of the right one goes its own way). Each hangs from its own half of his
 * belt and TRAILS: from his hip out and back, its outer end late by `lag` degrees and lower than his hip, gathered in folds, its leading edge high and its other hanging, its hem torn; `flip`
 * turns the outer end over, so that its lining is seen. With `k` going to nothing it is December's coat again.
 */
const TORN = [1.02, 0.84, 1.0, 0.76, 0.95, 0.9, 1.04, 0.78, 0.98, 0.82, 1.03, 0.88];
const CLOTH = 6;
/** HIS COAT AS IT LIES in the picture just built, for whoever paints him another way (spellslinger_anew.ts): each board's place at his belt, at its foot and the way it looks out; and, where it is
 * thrown out or wrapped, each board's run from the belt to the hem, point by point. By the board's number, 1 to 10. */
export const COAT: { boards: { i: number; top: V3; foot: V3; dir: V3 }[]; runs: Map<number, V3[]> } = { boards: [], runs: new Map() };
function flung(c: Ctx, mat: number, panels: { i: number; top: V3; foot: V3; dir: V3 }[], q: Spun): void {
  const lining = liningOf(c);
  const mid0 = mul(panels.reduce<V3>((a, o) => add(a, o.top), [0, 0, 0]), 1 / panels.length), on = Math.min(1, q.k / 0.35), step = 1 / CLOTH;
  const parts: typeof panels[] = [panels.filter((o) => o.i < 6), panels.filter((o) => o.i >= 6)];
  if ((q.third ?? 0) > 0) parts.splice(1, 1, panels.filter((o) => o.i >= 6 && o.i < 8), panels.filter((o) => o.i >= 8));
  parts.forEach((tail, nth) => {
    const way = (v: V3) => Math.atan2(v[1], v[0]), base = way(tail[0].dir), turnOf = (v: V3) => { let a = way(v) - base; while (a < -0.5) a += 2 * Math.PI; return base + a; };
    const as = tail.map((o) => turnOf(o.dir)), mid = as.reduce((a, b) => a + b, 0) / as.length, half = Math.max(0.3, (as[as.length - 1] - as[0]) / 2), later = nth === 1 && parts.length === 3 ? 34 * (q.third ?? 0) : 0;
    // (where each run of the cloth goes, piece by piece from the belt to the hem)
    // (each is gathered toward its own middle from the belt down, so that front and back stand open and his belt, his trousers and his boots are seen between)
    const near = 1 - 0.48 * on, tops = tail.map((o, k) => { const r = sub(o.top, mid0), to = mid + (as[k] - mid) * near, far = Math.hypot(r[0], r[1]); return add(mid0, [Math.cos(to) * far, Math.sin(to) * far, r[2]]); });
    const lines = tail.map((o, k) => {
      const w = (as[k] - mid) / half, far = Math.hypot(...sub(o.foot, o.top)) * (1 + 0.12 * q.k), out: V3[] = [tops[k]], torn = 1 + (TORN[o.i] - 1) * on;
      let at = tops[k];
      for (let n = 0; n < CLOTH; n++) {
        const v = (n + 0.5) * step, e = Math.min(1, q.k) * Math.min(82, 27 + 60 * Math.sin(Math.PI * Math.min(1, 0.06 + v * 0.7)) + 15 * w * v + (k % 2 ? 7 : -6) * v - (q.apart ?? 0) * (nth ? 0.22 : -0.05)) * (Math.PI / 180);
        const a = mid + (as[k] - mid) * near * (1 - 0.55 * v) - ((q.lag + later + (q.apart ?? 0) * (nth ? 0.5 : -0.5)) * Math.PI / 180) * (0.1 + 1.2 * Math.pow(v, 1.1));
        at = add(at, mul([Math.cos(a) * Math.sin(e), Math.sin(a) * Math.sin(e), -Math.cos(e)], far * torn * step));
        out.push(at);
      }
      return out.map((g, n) => lerp3(lerp3(o.top, o.foot, (n * step) * torn), g, on));
    });
    // (its outer end turned over along its own length)
    const over = (q.flip?.[nth ? 1 : 0] ?? 0) * on;
    if (Math.abs(over) > 0.01) for (let n = 2; n <= CLOTH; n++) {
      const C = mul(lines.reduce<V3>((a, l) => add(a, l[n]), [0, 0, 0]), 1 / lines.length), B0 = mul(lines.reduce<V3>((a, l) => add(a, l[n - 1]), [0, 0, 0]), 1 / lines.length), ax = norm(sub(C, B0)), phi = over * Math.pow((n - 1) / (CLOTH - 1), 1.4) * (Math.PI / 180);
      for (const l of lines) { const r = sub(l[n], C); l[n] = add(C, add(add(mul(r, Math.cos(phi)), mul(cross(ax, r), Math.sin(phi))), mul(ax, dot3(ax, r) * (1 - Math.cos(phi))))); }
    }
    sheet(c, mat, lining, lines, tail, on, mid0);
  });
}
/**
 * THE ROLL: THE COAT GOES OVER WITH HIM, `k` of the way: every run of it lies on him from his belt over his seat and round his tucked legs, drawn close; as he comes up it falls open, the front of
 * it first and its back after it. With `k` nothing it is December's coat again.
 */
function wrapped(c: Ctx, mat: number, panels: { i: number; top: V3; foot: V3; dir: V3 }[], beltC: V3, k: number): void {
  const [hf, hl, hu] = c.w.s.hips, { B, s } = c.w, lining = liningOf(c), n12 = 12;
  const knees = lerp3(s.kneeL, s.kneeR, 0.5), feet = lerp3(s.ankleL, s.ankleR, 0.5), core = lerp3(s.pelvis, lerp3(knees, feet, 0.4), 0.5);
  for (const half of [panels.filter((o) => o.i < 6), panels.filter((o) => o.i >= 6)]) {
    const lines = half.map((o) => {
      const a = (o.i / n12) * Math.PI * 2 + Math.PI / n12, back = (1 - Math.cos(a)) / 2, own = add(mul(hf, Math.cos(a) * (B.pelvisDeep + 1.1)), mul(hl, Math.sin(a) * (B.pelvisHalf + 1.0))), t2 = add(beltC, own);
      const kk = ease01(Math.max(0, Math.min(1, k * 1.35 - 0.35 * (1 - back)))), r0 = sub(t2, core), to = norm(add(mul(sub(feet, core), 1), mul(hl, Math.sin(a) * 5.5)), mul(hu, -1));
      const out: V3[] = [];
      for (let n = 0; n <= CLOTH; n++) {
        const v = n / CLOTH, d = norm(add(mul(norm(r0), 1 - v * 0.82), mul(to, v * 0.82))), far = Math.hypot(...r0) * (1 - v) + 10.5 * v, on = add(core, mul(d, Math.max(far, 9)));
        out.push(lerp3(lerp3(o.top, o.foot, v), n ? on : t2, kk));
      }
      return out;
    });
    sheet(c, mat, lining, lines, half, 0, mul(lines.reduce<V3>((a, l) => add(a, l[0]), [0, 0, 0]), 1 / lines.length));
  }
}
const ease01 = (k: number): number => k * k * (3 - 2 * k);
/** The coat's lining: his duster's own colour from within, dark. */
const liningOf = (c: Ctx): number => { const DUSTER = rampOf(LOOK.duster); return c.sc.mat({ ramp: DUSTER, paint: (h) => shadeOf(DUSTER, Math.min(h.tone, 3) - 2 + ((h.x + Math.floor(h.y / 2)) % 5 === 0 ? 1 : 0)) }); };
/** One piece of cloth, told as runs from the belt to the hem side by side: kept off his legs and above the floor, each bit turned to lie between its neighbours, the lining behind it. */
function sheet(c: Ctx, mat: number, lining: number, lines: V3[][], tail: { i: number; dir: V3 }[], on: number, mid0: V3): void {
  const { s, B } = c.w, legs: [V3, V3, number][] = [[s.hipL, s.kneeL, B.legR[0]], [s.kneeL, s.ankleL, B.legR[1] + 0.8], [s.hipR, s.kneeR, B.legR[0]], [s.kneeR, s.ankleR, B.legR[1] + 0.8], [s.ankleL, s.toeL, 1.6], [s.ankleR, s.toeR, 1.6]];
  for (const l of lines) for (let n = 1; n <= CLOTH; n++) {
    for (const [a, b, r] of legs) {
      const d = sub(b, a), t = Math.max(0, Math.min(1, dot3(sub(l[n], a), d) / Math.max(0.01, dot3(d, d)))), g = sub(l[n], lerp3(a, b, t)), need = r + 1.1, now = Math.hypot(...g);
      if (now < need && t > 0.12) { const o = norm(add([g[0], g[1], 0], mul(norm([l[n][0] - mid0[0], l[n][1] - mid0[1], 0], [1, 0, 0]), 0.6)), [1, 0, 0]); l[n] = add(l[n], mul(o, need - now)); }
    }
    if (l[n][2] < 0.9) l[n] = [l[n][0], l[n][1], 0.9];
  }
  lines.forEach((l, k) => COAT.runs.set(tail[k].i, [...l]));
  lines.forEach((l, k) => {
    for (let n = 0; n < CLOTH; n++) {
      const a = l[n], b = l[n + 1], long = Math.hypot(...sub(b, a)), along = norm(sub(b, a), DOWN);
      const m0 = lerp3(a, b, 0.5), nb = (lines[k + 1] ?? null) && lerp3(lines[k + 1][n], lines[k + 1][n + 1], 0.5), pb = (lines[k - 1] ?? null) && lerp3(lines[k - 1][n], lines[k - 1][n + 1], 0.5);
      const side = nb && pb ? sub(nb, pb) : nb ? sub(nb, m0) : pb ? sub(m0, pb) : cross([0, 0, 1], tail[k].dir), nn = norm(cross(along, side), tail[k].dir), tg = norm(cross(nn, along));
      let wide = 1.5; for (const o of [nb, pb]) if (o) wide = Math.max(wide, Math.min(4.6, 0.6 * Math.hypot(...sub(o, m0))));
      // (the last piece of a run narrows: the hem is torn, not cut)
      if (n === CLOTH - 1) wide = Math.max(1.3, wide * (1 - 0.32 * on * (tail[k].i % 2)));
      const piece = tail[k].i % 2 ? 'skirt' : 'skirt2', half3: V3[] = [mul(along, long * 0.5 + 0.35), mul(tg, wide), mul(nn, 0.4)];
      c.sc.box(mat, piece, add(m0, mul(nn, 0.25)), half3 as [V3, V3, V3], 0.3, 0.8, { tag: n === CLOTH - 1 ? 'hem' : 'cloth' });
      c.sc.box(lining, piece, add(m0, mul(nn, -0.45)), [half3[0], mul(tg, wide * 0.97), mul(nn, 0.35)], 0.25, 0.3, { tag: 'lining' });
    }
  });
}

/** A coat or a shirt over the trunk, sleeves to the wrist (or rolled), open down the front by `open` (0: closed). */
function upperWear(c: Ctx, mat: number, pad: number, sleeves: 'full' | 'rolled' | 'none', open: number, k = 1, cut: number | null = null): void {
  const { s } = c.w;
  const cuts = cut === null ? [] : [{ n: DOWN, o: -cut }];
  c.t.overTrunk(mat, pad, cuts, 'coat', sleeves !== 'none');
  if (open > 0) {
    const vAt = c.t.front(0, -c.t.ribs.h[2] * 0.75, 0);
    c.sc.box(mat, 'torso', add(vAt, add(mul(c.u, open * Math.SQRT2), mul(c.f, 1.5))), [mul(c.f, 4.6), mul(norm(add(c.u, c.l)), open), mul(norm(sub(c.u, c.l)), open)], 0.2, 0.4, { carve: true });
  }
  for (const side of ['L', 'R'] as const) {
    if (sleeves === 'none') break;
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ha = side === 'L' ? s.handL : s.handR;
    const piece = `arm${side}`;
    const [, o0] = limbFrame(sh, el, mul(c.l, side === 'L' ? 1 : -1));
    c.sc.ell(mat, piece, add(sh, add(mul(c.u, -0.5), mul(o0, 0.8))), [mul(c.f, 2.6 * k + pad * 0.6), mul(o0, 2.4 * k + pad * 0.6), mul(c.u, 2.4 * k + pad * 0.6)], 1.6, { tag: 'sleeve' });
    c.sc.cone(mat, piece, sh, el, 2.5 * k + pad * 0.35, 2.1 * k + pad * 0.4, 1.2, { tag: 'sleeve' });
    if (sleeves === 'rolled') {
      c.sc.cone(mat, piece, add(el, mul(norm(sub(el, sh)), -0.4)), add(el, mul(norm(sub(el, sh)), 0.6)), 2.2 * k + 0.75, 2.15 * k + 0.75, 0.3, { tag: 'roll' });
    } else {
      c.sc.cone(mat, piece, el, lerp3(el, ha, 0.72), 2.2 * k + pad * 0.4, 1.75 * k + pad * 0.5, 1.0, { tag: 'sleeve' });
      c.sc.cone(mat, piece, lerp3(el, ha, 0.62), lerp3(el, ha, 0.76), 1.9 * k + pad * 0.7, 2.0 * k + pad * 0.8, 0.3, { tag: 'cuffs' });
    }
  }
}

/** Short hair under a hat: at the back and sides of the skull, over the ears. */
function hairShort(c: Ctx, ramp: Ramp, long = 0): void {
  const hm = c.sc.mat({ ramp, meld: true, paint: (h) => ((h.x + Math.floor(h.y / 2)) % 3 === 0 ? shadeOf(ramp, h.tone - 1) : null) });
  c.sc.ell(hm, 'hair', c.hat(-0.25, 0, 0.12), [mul(c.hf, c.R[0] * 0.8), mul(c.hl, c.R[1] * 1.04), mul(c.hu, c.R[2] * 0.72)], 0.4, { tag: 'hair', cuts: [{ n: c.hf, o: dot3(c.hf, c.hat(0.25, 0, 0)) }] });
  if (long > 0) c.sc.ell(hm, 'hair', c.hat(-0.55, 0, -0.5 - long * 0.3), [mul(c.hf, c.R[0] * 0.5), mul(c.hl, c.R[1] * 0.95), mul(c.hu, c.R[2] * (0.45 + long * 0.35))], 0.6, { tag: 'hair' });
}

/** A crystal of the friend's cyan, set where it is wanted (a badge, a cameo, a bottle), `r` round. */
function gem(c: Ctx, at: V3, r: number, piece = 'torso', glow = true): void {
  const g = c.sc.mat({ ramp: CRYSTAL });
  c.sc.ell(g, piece, at, [mul(c.f, r * 0.8), mul(c.l, r), mul(c.u, r)], 0.05, { tag: 'gem' });
  if (glow) c.glows.push(at);
}

// ---------------------------------------------------------------------------------------------
// Hats (round 3: a tall soft crown, a brim pinned up like a cavalryman's, a band of stars and moons, crystals grown through)

interface HatLook {
  ramp: Ramp;
  band?: Ramp;
  /** The brim's half-width (shares of the head's width) and depth, and how far its sides curl up (negative: droop). */
  brim: number;
  brimDeep?: number;
  curl: number;
  /** The crown: how tall (shares of the head's half-height), and its kind. */
  crown: number;
  kind: 'cattleman' | 'flat' | 'point' | 'round' | 'soft';
  /** Stars of cyan thread round the brim. */
  stars?: boolean;
  /** Tipped back (degrees about the head's left), or forward. */
  tilt?: number;
  /** How high on the head the brim sits (a share of its half-height). */
  at?: number;
  /** One side of the brim pinned up flat against the crown (+1 his left, -1 his right), a crystal for its pin. */
  pin?: number;
  /** Stars and moons of cyan worked into the band, lit. */
  bandMarks?: boolean;
  /** Crystals grown up through the crown, this many. */
  crystals?: number;
}

/**
 * A COWBOY'S HAT: a brim round the head at the brow, its sides curled up (or one pinned up flat), a crown on it (creased,
 * flat, round, a bent point, or tall and soft as a wizard's), a band round its foot; crystals grown through it, if asked.
 */
function cowHat(c: Ctx, h: HatLook): void {
  const { hf, hl, hu, R } = c;
  const tilt = ((h.tilt ?? 16) * Math.PI) / 180;
  const uf = norm(add(mul(hu, Math.cos(tilt)), mul(hf, -Math.sin(tilt))));
  const ff = norm(add(mul(hf, Math.cos(tilt)), mul(hu, Math.sin(tilt))));
  const base = c.hat(-0.1, 0, h.at ?? 0.56);
  const P = (fw: number, lf: number, up: number): V3 => add(base, add(mul(ff, R[0] * fw), add(mul(hl, R[1] * lf), mul(uf, up))));
  const ramp = h.ramp;
  const stars = h.stars;
  const hm = c.sc.mat({
    ramp,
    paint: (hh) => {
      const tg = hh.prim.tag;
      if (tg === 'brim' || tg === 'curl') {
        const b = onBall(hh.prim as Ell, hh.p);
        if (b[2] < -0.2) return shadeOf(ramp, Math.min(hh.tone, 2) - 1);
        if (Math.hypot(b[0], b[1]) > 0.9) return shadeOf(ramp, hh.tone - 1);
        if (stars && b[2] > 0.2) {
          const ang = Math.atan2(b[1], b[0]);
          const r = Math.hypot(b[0], b[1]);
          if (r > 0.5 && r < 0.86 && Math.abs(((ang * 7) / Math.PI) % 2) < 0.34) return CYAN[3];
        }
      }
      if (stars && tg === 'crown' && (hh.x * 3 + hh.y * 5) % 17 === 0) return CYAN[3];
      return null;
    },
  });
  const brimD = h.brimDeep ?? h.brim * 0.62;
  c.sc.ell(hm, 'hat', P(0, 0, 0), [mul(ff, R[0] * brimD), mul(hl, R[1] * h.brim * 0.8), mul(uf, 0.4)], 0.2, { tag: 'brim' });
  for (const sd of [1, -1]) {
    const pinned = h.pin === sd;
    const ang = pinned ? Math.atan(4.5) : Math.atan(h.curl * 0.9);
    const lean = norm(add(mul(hl, sd * Math.cos(ang)), mul(uf, Math.sin(ang))));
    const upw = norm(cross(ff, lean));
    const upw2 = dot3(upw, uf) < 0 ? mul(upw, -1) : upw;
    const off = R[1] * h.brim * 0.72;
    const at = add(P(0, sd * h.brim * (pinned ? 0.5 : 0.62), 0), mul(lean, off * (pinned ? 0.5 : 0.32)));
    c.sc.ell(hm, 'hat', at, [mul(ff, R[0] * brimD * (pinned ? 0.7 : 0.78)), mul(lean, off * (pinned ? 0.55 : 0.42)), mul(upw2, 0.38)], 0.35, { tag: 'curl' });
    if (pinned) {
      // the pin: a crystal set in a silver boss, high on the pinned brim's face
      const pinAt = add(at, add(mul(ff, R[0] * brimD * 0.55), mul(lean, off * 0.15)));
      c.sc.ell(c.sc.mat({ ramp: SILVER }), 'hatpin', pinAt, [mul(ff, 0.6), mul(lean, 1.1), mul(upw2, 1.1)], 0.05, { tag: 'boss' });
      c.sc.ell(c.sc.mat({ ramp: CRYSTAL }), 'hatpin', add(pinAt, mul(ff, 0.45)), [mul(ff, 0.5), mul(lean, 0.75), mul(upw2, 0.75)], 0.05, { tag: 'gem' });
      c.glows.push(add(pinAt, mul(ff, 0.6)));
    }
  }
  const ch = R[2] * h.crown;
  if (h.kind === 'point') {
    const foot = P(0, 0, 0.3);
    const knee = P(-0.15, 0.1, ch * 0.62);
    const tip = P(-0.5, 1.7, ch * 0.6);
    c.sc.cone(hm, 'hat', foot, knee, R[1] * 0.98, R[1] * 0.5, 0.6, { tag: 'crown' });
    c.sc.cone(hm, 'hat', knee, tip, R[1] * 0.5, 0.3, 0.7, { tag: 'crown' });
  } else if (h.kind === 'soft') {
    // tall and soft, a wizard's crown on a cowboy's brim: wide at its foot, its top rounded and let lean back
    const foot = P(0, 0, 0.3);
    const mid = P(-0.08, 0, ch * 0.55);
    const top = P(-0.3, 0.12, ch * 0.92);
    c.sc.cone(hm, 'hat', foot, mid, R[1] * 0.96, R[1] * 0.74, 0.8, { tag: 'crown' });
    c.sc.cone(hm, 'hat', mid, top, R[1] * 0.74, R[1] * 0.55, 0.8, { tag: 'crown' });
    c.sc.ell(hm, 'hat', top, [mul(ff, R[0] * 0.55), mul(hl, R[1] * 0.58), mul(uf, R[1] * 0.5)], 0.8, { tag: 'crown' });
  } else if (h.kind === 'flat') {
    c.sc.box(hm, 'hat', P(0, 0, ch * 0.5), [mul(ff, R[0] * 0.82), mul(hl, R[1] * 0.9), mul(uf, ch * 0.5)], 0.2, 0.25, { tag: 'crown' });
  } else if (h.kind === 'round') {
    c.sc.ell(hm, 'hat', P(0, 0, ch * 0.25), [mul(ff, R[0] * 0.9), mul(hl, R[1] * 0.95), mul(uf, ch * 0.75)], 0.5, { tag: 'crown' });
  } else {
    c.sc.box(hm, 'hat', P(-0.02, 0, ch * 0.45), [mul(ff, R[0] * 0.8), mul(hl, R[1] * 0.86), mul(uf, ch * 0.5)], 1.0, 0.3, { tag: 'crown' });
    c.sc.box(hm, 'hat', P(-0.05, 0, ch * 0.98), [mul(ff, R[0] * 0.7), mul(hl, 0.45), mul(uf, 0.6)], 0.3, 0.6, { tag: 'crease', carve: true });
    for (const sd of [1, -1]) c.sc.ell(hm, 'hat', P(0.75, sd * 0.72, ch * 0.72), [mul(ff, 1.1), mul(hl, 0.7), mul(uf, 1.2)], 0.6, { tag: 'pinch', carve: true });
  }
  if (h.band) {
    const bandRamp = h.band;
    const marks = h.bandMarks;
    const bm = c.sc.mat({ ramp: bandRamp, paint: (hh) => (marks && hh.x % 3 === 0 ? CYAN[hh.x % 2 === 0 ? 4 : 3] : null) });
    const k = h.kind === 'point' ? 1.02 : h.kind === 'soft' ? 1.0 : 0.9;
    c.sc.ell(bm, 'hat', P(-0.02, 0, 0.55), [mul(ff, R[0] * k + 0.25), mul(hl, R[1] * (h.kind === 'point' || h.kind === 'soft' ? 1.0 : 0.95) + 0.25), mul(uf, 0.6)], 0.1, { tag: 'band' });
  }
  if (h.crystals) {
    // crystals grown up through the crown, splaying out from its sides
    const cm = c.sc.mat({ ramp: CRYSTAL });
    const n = h.crystals;
    for (let i = 0; i < n; i++) {
      const ang = n === 1 ? 0 : -1.25 + (i * 2.5) / (n - 1);
      const out = add(mul(ff, Math.cos(ang)), mul(hl, Math.sin(ang)));
      const b0 = P(Math.cos(ang) * 0.6, Math.sin(ang) * 0.7, ch * 0.45);
      const len = i % 2 === 0 ? 3.4 : 2.4;
      const tip = add(b0, add(mul(uf, len), mul(out, len * 0.45)));
      c.sc.cone(cm, `hatgem${i}`, b0, tip, 0.85, 0.12, 0.1, { tag: 'crystal' });
      if (i % 2 === 0) c.glows.push(lerp3(b0, tip, 0.7));
    }
  }
}

// ---------------------------------------------------------------------------------------------
// The magic, made to read at a glance

/** Little runes, three pixels by four, set about a surface in cells of the picture (lit cyan where a material asks for them). */
const GLYPHS = [
  ['010', '111', '010', '010'],
  ['100', '110', '101', '100'],
  ['110', '011', '010', '110'],
  ['101', '010', '101', '010'],
  ['010', '101', '111', '101'],
  ['110', '101', '110', '100'],
  ['011', '100', '010', '001'],
];

function runeAt(x: number, y: number, dens: number, seed = 0): boolean {
  const cx = Math.floor(x / 5);
  const cy = Math.floor(y / 6);
  const hsh = (Math.imul(cx + 101, 73856093) ^ Math.imul(cy + 37, 19349663) ^ Math.imul(seed + 7, 83492791)) >>> 0;
  if ((hsh % 1000) / 1000 >= dens) return false;
  const g = GLYPHS[(hsh >>> 11) % GLYPHS.length];
  const gx = x - cx * 5 - 1;
  const gy = y - cy * 6 - 1;
  if (gx < 0 || gx > 2 || gy < 0 || gy > 3) return false;
  return g[gy][gx] === '1';
}

/** A paint that lights runes of cyan on the solids tagged `tags`, and a line of cyan along a panel's hem. */
function sigils(tags: string[], dens: number, seed = 0, hem = true): (h: Hit) => string | null {
  return (h) => {
    const tg = h.prim.tag ?? '';
    if (!tags.includes(tg)) return null;
    if (hem && tg === 'panel') {
      const b = onBall(h.prim as Ell, h.p);
      if (b[0] > 0.84) return CYAN[h.x % 2 === 0 ? 4 : 3];
    }
    if (hem && tg === 'hem' && onBall(h.prim as Ell, h.p)[0] > 0.6) return CYAN[h.x % 2 === 0 ? 4 : 3];
    return runeAt(h.x, h.y, dens, seed) ? CYAN[h.tone >= 2 ? 4 : 3] : null;
  };
}

/** Paints tried in turn: the first that answers. */
function both(...fs: ((h: Hit) => string | null)[]): (h: Hit) => string | null {
  return (h) => {
    for (const f of fs) {
      const r = f(h);
      if (r) return r;
    }
    return null;
  };
}

/** THE MANTLE AS A YOKE (the gunslinger's): how far below his neck it ends, and how wide (shares of his shoulders' half). */
const MANTLE_YOKE = { on: false, len: 3.6, reach: 1.02 };

/** THE SMOCK DRAPED OVER HIS ARMS (18 Dec 2026): over each upper arm the cloth rides with it (`drape`, see `mantle`). */
const SMOCK = { r0: 4.0, r1: 3.3, reach: 0.8, up: 0.6 };

/** A short mantle over the shoulders (to `len` below the neck), its hem trimmed with a line of cyan light if `trim`. */
function mantle(c: Ctx, ramp: Ramp, len: number, trim: boolean, runes = 0, open = 2.6, stars = false): void {
  const { s } = c.w;
  const { ribs } = c.t;
  // (it hangs from round the base of the neck, over the shoulders and the upper arms, flaring to its hem)
  const top = add(ribs.c, add(mul(c.u, dot3(sub(s.neck, ribs.c), c.u) - 1.0), mul(c.f, -0.3)));
  const foot = add(top, mul(c.u, -len));
  const hemZ = foot[2];
  const mm = c.mat(ramp, both(
    (h) => {
      if (!trim) return null;
      // (the hem of the cloth over an arm: its edge across the arm, where the forearm comes out from under it)
      if (h.prim.tag === 'drape') {
        const dr = h.prim as Cone;
        const ax = norm(sub(dr.b, dr.a));
        return dot3(sub(h.p, dr.b), ax) > -1.1 ? CYAN[h.x % 2 === 0 ? 4 : 3] : null;
      }
      return h.p[2] < (MANTLE_YOKE.on && len > MANTLE_YOKE.len ? add(top, mul(c.u, -MANTLE_YOKE.len))[2] : SPUN ? hemZ2 : hemZ) + 1.1 ? CYAN[h.x % 2 === 0 ? 4 : 3] : null;
    },
    runes > 0 ? (h) => (runeAt(h.x, h.y, runes, 3) ? CYAN[3] : null) : () => null,
    stars ? (h) => ((h.x * 7 + h.y * 11) % 23 === 0 ? CYAN[4] : (h.x * 5 + h.y * 3) % 19 === 0 ? CYAN[2] : null) : () => null,
    (h) => ((h.x + Math.floor(h.y / 2)) % 6 === 0 ? shadeOf(ramp, h.tone - 1) : null),
  ));
  // (cut as a YOKE, MANTLE_YOKE: it ends at the points of his shoulders, his arms free below it, so a lifted arm comes out from
  // under its edge and never through its face; his word of 18 Dec: “His arms are clipping through his smock.  Easy catch you
  // should’ve made”)
  const yk = MANTLE_YOKE.on && len > MANTLE_YOKE.len;
  const foot2 = yk ? add(top, mul(c.u, -MANTLE_YOKE.len)) : SPUN ? add(top, mul(c.u, -len * (1 - 0.3 * SPUN.k))) : foot;
  const hemZ2 = foot2[2];
  c.sc.cone(mm, 'mantle', top, foot2, c.B.shoulderHalf * 0.7 + 1.4, yk ? c.B.shoulderHalf * MANTLE_YOKE.reach : c.B.shoulderHalf + 3.4 + (SPUN ? 1.4 * SPUN.k : 0), 1.0, { tag: 'mantle', cuts: [{ n: DOWN, o: -(hemZ2 + 0.3) }] });
  // THE CLOTH OVER EACH ARM RIDES WITH IT: a fold of the same cloth from over the top of the shoulder out along the upper arm,
  // wider than the arm and its sleeve, joined into the rest of the smock; it ends across the arm, and the forearm comes out
  // from under its hem. At rest it lies inside the smock's own fall (unseen); lifted, the cloth goes up with the arm. (A piece of
  // its own, so where it lies over the rest of the smock its edge is drawn whole as a fold, never as stray dots.)
  for (const side of ['L', 'R'] as const) {
    const sh = side === 'L' ? s.shoulderL : s.shoulderR;
    const el = side === 'L' ? s.elbowL : s.elbowR;
    const ud = norm(sub(el, sh));
    const end = add(sh, mul(ud, Math.hypot(...sub(el, sh)) * SMOCK.reach));
    c.sc.cone(mm, `drape${side}`, add(sh, mul(c.u, SMOCK.up)), end, SMOCK.r0, SMOCK.r1, 1.0, { tag: 'drape', cuts: [{ n: ud, o: dot3(ud, end) }] });
  }
  if (open > 0) {
    // open down the front from the clasp, so it reads as a mantle and not a coat
    const vAt = add(top, add(mul(c.u, -len * 0.75), mul(c.f, ribs.h[0] + 2.0)));
    c.sc.box(mm, 'mantle', vAt, [mul(c.f, 3.5), mul(norm(add(c.u, mul(c.l, 0.5))), len * 0.7), mul(norm(sub(c.l, mul(c.u, 0.5))), open)], 0.3, 0.4, { carve: true });
  }
  gem(c, add(top, add(mul(c.f, ribs.h[0] * 0.8 + 1.4), mul(c.u, -1.2))), 0.8, 'clasp');
}

type AmuletShape = 'round' | 'diamond' | 'crescent' | 'eye' | 'drop' | 'tri' | 'star';

/**
 * An amulet on a chain round the neck: a setting of `metal`, a big crystal; shaped as a round stone, a diamond on its point,
 * a crescent moon cradling a stone, an eye, a tear-drop hung point down, a triangle, or a star of four points.
 */
function amulet(c: Ctx, r = 1.1, shape: AmuletShape = 'round', metal: Ramp = SILVER, out = 1.2, down = 0.35): void {
  const at = c.t.front(0, c.t.ribs.h[2] * down, out);
  const ch = c.sc.mat({ ramp: metal });
  const top = add(at, mul(c.u, shape === 'drop' ? r * 1.5 : r * 1.2));
  for (const sd of [1, -1]) c.sc.cone(ch, 'amulet', add(c.w.s.neck, add(mul(c.l, sd * 2.2), mul(c.f, 1.0))), top, 0.22, 0.22, 0.05, { tag: 'chain' });
  const cry = c.sc.mat({ ramp: CRYSTAL });
  const fwd = mul(c.f, 0.4);
  const diag1 = norm(add(c.l, c.u));
  const diag2 = norm(sub(c.l, c.u));
  if (shape === 'round') {
    c.sc.ell(ch, 'amulet', at, [mul(c.f, 0.5), mul(c.l, r * 1.25), mul(c.u, r * 1.3)], 0.05, { tag: 'setting' });
    gem(c, add(at, fwd), r * 0.85, 'amulet');
  } else if (shape === 'diamond') {
    c.sc.box(ch, 'amulet', at, [mul(c.f, 0.4), mul(diag1, r * 1.05), mul(diag2, r * 1.05)], 0.1, 0.05, { tag: 'setting' });
    c.sc.box(cry, 'amulet', add(at, fwd), [mul(c.f, 0.4), mul(diag1, r * 0.7), mul(diag2, r * 0.7)], 0.1, 0.05, { tag: 'gem' });
    c.glows.push(add(at, fwd));
  } else if (shape === 'crescent') {
    // a silver crescent, horns up, a round stone in its hollow
    c.sc.ell(ch, 'amulet', at, [mul(c.f, 0.45), mul(c.l, r * 1.5), mul(c.u, r * 1.4)], 0.05, { tag: 'setting' });
    c.sc.ell(ch, 'amulet', add(at, mul(c.u, r * 0.75)), [mul(c.f, 2.0), mul(c.l, r * 1.05), mul(c.u, r * 1.05)], 0.05, { carve: true });
    gem(c, add(at, add(fwd, mul(c.u, r * 0.6))), r * 0.62, 'amulet2');
  } else if (shape === 'eye') {
    // an eye: a long almond of silver, a round iris of crystal, a dark pupil
    c.sc.ell(ch, 'amulet', at, [mul(c.f, 0.45), mul(c.l, r * 1.9), mul(c.u, r * 0.95)], 0.05, { tag: 'setting' });
    gem(c, add(at, fwd), r * 0.72, 'amulet');
    c.sc.mark(add(at, mul(c.f, 1.0)), '#0e1a2a');
  } else if (shape === 'drop') {
    // a tear-drop, point down, under a silver cap
    c.sc.cone(cry, 'amulet', add(at, add(fwd, mul(c.u, r * 0.35))), add(at, add(fwd, mul(c.u, -r * 1.7))), r * 0.95, 0.15, 0.1, { tag: 'gem' });
    c.sc.ell(ch, 'amulet', add(at, mul(c.u, r * 0.75)), [mul(c.f, 0.6), mul(c.l, r * 0.95), mul(c.u, r * 0.5)], 0.05, { tag: 'cap' });
    c.glows.push(add(at, fwd));
  } else if (shape === 'tri') {
    const A = add(at, mul(c.u, -r * 1.5));
    const L = add(at, add(mul(c.l, r * 1.5), mul(c.u, r * 1.05)));
    const Rr = add(at, add(mul(c.l, -r * 1.5), mul(c.u, r * 1.05)));
    c.sc.tri(ch, 'amulet', A, L, Rr, 0.35, 0.05, { tag: 'setting' });
    gem(c, add(at, add(fwd, mul(c.u, r * 0.15))), r * 0.6, 'amulet2');
  } else {
    // a star of four long points, a stone at its heart
    for (const d of [c.u, c.l]) c.sc.box(ch, 'amulet', at, [mul(c.f, 0.35), mul(d, r * 1.8), mul(norm(cross(c.f, d)), r * 0.38)], 0.1, 0.05, { tag: 'setting' });
    for (const d of [diag1, diag2]) c.sc.box(ch, 'amulet', at, [mul(c.f, 0.3), mul(d, r * 1.05), mul(norm(cross(c.f, d)), r * 0.3)], 0.1, 0.05, { tag: 'setting' });
    gem(c, add(at, fwd), r * 0.7, 'amulet2');
  }
}

export type Made = { d: Drawn; glows: [number, number][] };

/** A long drooping moustache, its two ends hanging down past the chin. */
function droopTash(c: Ctx, ramp: Ramp): void {
  const bm = c.sc.mat({ ramp, meld: true });
  for (const sd of [1, -1]) {
    c.sc.cone(bm, 'head', c.hat(0.98, sd * 0.06, -0.33), c.hat(0.9, sd * 0.5, -0.46), 0.6, 0.55, 0.3, { tag: 'tash' });
    c.sc.cone(bm, 'head', c.hat(0.9, sd * 0.5, -0.46), c.hat(0.8, sd * 0.56, -1.2), 0.55, 0.28, 0.3, { tag: 'tash' });
  }
}

/** Whether he is seen from straight before him (the one side December never drew his face from). */
const ahead = (): boolean => Math.abs(((((SIDE.deg + 45) % 360) + 540) % 360) - 180) < 14;
/** (where his moustache's two ends begin and end, told by the painter for `chinOn`) */
let TASH: V3[] = [];
/** HIS CHIN, seen from straight before him, drawn dot by dot: his moustache closed across under the nose, and between its two ends, joined to it with no dark between, his own skin in its shade,
 * narrowing to the throat; else his dark shirt stood there, and it read as an open mouth. Only where nothing is held before it. */
function chinOn(d: Drawn, at: readonly (readonly [number, number])[]): void {
  const W = CV.w, px = d.px.d, [bl, br, el, er] = at, top = Math.round((bl[1] + br[1]) / 2), end = Math.round((el[1] + er[1]) / 2), hair = LOOK.hair.map((c) => c.toLowerCase()), INKED = '#0e0c24';
  const of = (x: number, y: number): string => toHex([px[(y * W + x) * 4], px[(y * W + x) * 4 + 1], px[(y * W + x) * 4 + 2]]), own = [...hair, ...LOOK.skin, INKED, ...rampOf(LOOK.shirt), ...rampOf(LOOK.cape), ...CYAN].map((c) => c.toLowerCase());
  const put = (x: number, y: number, c: string): void => { const k = (y * W + x) * 4; if (px[k + 3] === 255 && own.includes(of(x, y))) px.set([...hex(c), 255], k); };
  for (let y = top; y <= end + 2; y++) {
    const u = (y - top) / Math.max(1, end - top), l = Math.round(bl[0] + (el[0] - bl[0]) * Math.min(1, u)), r = Math.round(br[0] + (er[0] - br[0]) * Math.min(1, u)), [a, b] = l < r ? [l, r] : [r, l];
    for (let x = a; x <= b; x++) {
      const edge = x === a || x === b;
      if (y === top) put(x, y, LOOK.hair[edge ? 2 : 4]);
      else if (y <= end) put(x, y, edge ? LOOK.hair[x === a ? 4 : 2] : LOOK.skin[Math.max(1, (u < 0.5 ? 3 : u < 0.85 ? 2 : 1) - (x > (a + b) / 2 + 0.5 ? 1 : 0))]);
      else if (y === end + 1) put(x, y, edge ? INKED : rampOf('#6a6876')[x > (a + b) / 2 ? 1 : 2]);
      else if (!edge) put(x, y, INKED);
    }
  }
}

/** Marks on the face, asked of each point by where it is on the head. */
type FaceMark = (on: V3, h: Hit) => string | null;

/** An old scar, pale, from the brow down across one eye to the cheek (+1 his left, -1 his right). */
const scar = (side: number): FaceMark => ([ff, lf, fu]) => {
  if (ff < 0.4) return null;
  const x = lf * side;
  // (the line from (0.16, 0.5) to (0.6, -0.45), across the head and up it)
  const L = Math.hypot(0.44, 0.95);
  const d = Math.abs((x - 0.16) * 0.95 + (fu - 0.5) * 0.44) / L;
  const along = ((x - 0.16) * 0.44 - (fu - 0.5) * 0.95) / L;
  return d < 0.06 && along > 0 && along < 1.05 ? '#f0c8c0' : null;
};

/**
 * THE TWIN BONE WANDS, plainly bone (his word of 18 Dec, "Wands should look like bone"): pale ivory all through, three tones
 * lit from the upper left, no steel; the grip a bent knuckle-joint of the same bone, a knuckle knob at its butt, the cylinder
 * a smaller knuckle part-way along; longer and thicker, to read against his dark coat; the cyan glow only at the tip.
 */
export const BONE_WAND: WandLook = { barrel: IVORY, grip: rampOf('#c8bc98'), ring: rampOf('#d2c6a4'), len: 9, k: 1.2, pommel: 'knuckle', orbit: 5 };

// ---------------------------------------------------------------------------------------------
// THE HEXSLINGER, one figure with its choices

// ---------------------------------------------------------------------------------------------
// WHAT MOVES BETWEEN ONE FRAME AND THE NEXT, besides the bones

/** The runes' turn round each muzzle (radians), set for the frame being drawn. */
export const ANIM = { orbit: 0 };

/** (whether he is only measured) */
const MEASURED = { on: false };
/** (asked by the bake: the stuffs of his two wands, bone and light; where both lights are) */
export const WAND_MATS: { bone: number[]; light: number[] } = { bone: [], light: [] };
let TIPS: [V3, V3] = [[0, 0, 0], [0, 0, 0]];
/** (how hard, 0 to 1; how late its ends, degrees; how far its right tail has come apart in two, 0 to 1; how far the outer end of the left one and of the right one is turned over, degrees) */
export interface Spun { k: number; lag: number; /** how much later (and lower) the right tail goes than the left one, degrees */ apart?: number; third?: number; flip?: readonly [number, number] }
/** (the whirl: how hard his coat and his smock are thrown out, and how far behind him their hems are; null, as ever) */
let SPUN: Spun | null = null;
/** (whether he holds his wands like pistols) */
let PISTOL = 0;
/** (sitting: how far his coat lies on the floor round him) */
let LIES = 0;
/** (rolling: how far it goes over with him) */
let WRAP = 0;
/** (a way on the floor turned `deg` to his left) */
const swung = (v: V3, deg: number): V3 => { const a = (deg * Math.PI) / 180; return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]]; };
/** Lights of the moment (sparks, a trail, a flash): where, how wide and how strong their halo is. */
export let FXG: [V3, number, number][] = [];

/**
 * THE DUSTER'S TAILS LIE OVER HIS LEGS: how far a panel hung from `top` toward `foot` (outward along `dir`) must be pushed
 * further out at its foot so that no leg passes through it, the leg's own thickness and a little cloth between.
 */
function legPush(c: Ctx, beltC: V3, top: V3, foot: V3, dir: V3): number {
  const { s, B } = c.w;
  const tg = norm(cross([0, 0, 1], dir));
  const legs: [V3, V3, number, number][] = [
    [s.hipL, s.kneeL, B.legR[0] + 0.7, B.legR[1] + 0.7], [s.kneeL, s.ankleL, B.legR[1] + 0.7, B.legR[2] + 1.3],
    [s.hipR, s.kneeR, B.legR[0] + 0.7, B.legR[1] + 0.7], [s.kneeR, s.ankleR, B.legR[1] + 0.7, B.legR[2] + 1.3],
  ];
  const H = top[2] - foot[2];
  let push = 0;
  for (const [a, b, ra, rb] of legs) {
    for (let i = 0; i <= 6; i++) {
      const k = i / 6;
      const q = lerp3(a, b, k);
      const r = ra + (rb - ra) * k;
      const sh = (top[2] - q[2]) / H;
      if (sh < 0.12 || sh > 1.05) continue;
      const p = lerp3(top, foot, Math.min(1, sh));
      const lat = Math.abs(dot3(sub(q, beltC), tg) - dot3(sub(p, beltC), tg));
      if (lat > 2.3 + r * 0.8) continue;
      const qd = dot3(sub(q, beltC), dir);
      if (qd <= 0) continue;
      const need = qd + r * Math.sqrt(Math.max(0, 1 - (lat / (2.3 + r)) ** 2)) + 0.3 - dot3(sub(p, beltC), dir);
      if (need > 0) push = Math.max(push, need / Math.min(1, sh));
    }
  }
  return Math.min(push, 14);
}

// ---------------------------------------------------------------------------------------------
// HIS BODY OF HIS OWN

export const SS_TALL = 59;

const SS_HEAD = 1.06;

/** Rangy and gaunt: long in the leg and the arm, narrow and sloping in the shoulder, flat and thin in the chest, pinched at the waist. */
const SS_SHAPE: Shape = { shoulders: 0.9, chest: 0.8, waist: 0.72, hips: 0.8, depth: 0.86, legs: 1.1, arms: 1.08, trunk: 0.94, limbs: 0.8 };

const SS_BULK = 0.76;

/** The top of his back curled with age (degrees). */
export const SS_HUNCH = 8;

export const SS_B: Build = buildOf(SS_TALL, HEAD_B * SS_HEAD, SS_SHAPE);

export const T = SS_TALL / 57;

/** Seconds a frame. */
export const FR = 1 / 30;

const WHITE = rampOf('#d8d4cc');

/** 25-05 as picked: his clothes, his face, his amulet, his wands. */
const LOOK = {
  skin: SKIN_FAIR, duster: '#4a5e94', cape: '#cbc2a8', shirt: '#2a2830', trousers: '#2a2a36', boots: '#1e1a20',
  hat: { ramp: rampOf('#1e1a22'), band: rampOf('#a0a4b4'), brim: 2.3, curl: 0.4, crown: 1.3, kind: 'cattleman', pin: -1, tilt: 12 } as HatLook,
  hair: WHITE, face: scar(-1), amuletR: 2.0, wand: BONE_WAND, capeRunes: 0.3,
};

/** A direction given in the chest's own forward, left and up. */
export type Dir = readonly [number, number, number];

export const inChest = (c: { f: V3; l: V3; u: V3 }, d: Dir): V3 => norm(add(mul(c.f, d[0]), add(mul(c.l, d[1]), mul(c.u, d[2]))));

export const fromChest = (c: { f: V3; l: V3; u: V3 }, v: V3): V3 => [dot3(v, c.f), dot3(v, c.l), dot3(v, c.u)];

export const ang = (a: V3, b: V3): number => (Math.acos(Math.max(-1, Math.min(1, dot3(norm(a), norm(b))))) * 180) / Math.PI;

/** Turn `from` toward `to` by the share k (on the great circle between them). */
export function slerp(a: V3, b: V3, k: number): V3 {
  const A = norm(a);
  const Bv = norm(b);
  const th = Math.acos(Math.max(-1, Math.min(1, dot3(A, Bv))));
  if (th < 1e-4) return Bv;
  const s0 = Math.sin((1 - k) * th) / Math.sin(th);
  const s1 = Math.sin(k * th) / Math.sin(th);
  return norm(add(mul(A, s0), mul(Bv, s1)));
}

/** A real wrist: the wand turns off the line of the forearm by `cap` degrees at most, however it is asked to point. */
export function wristCap(d: V3, want: V3, cap: number): V3 {
  const a = ang(d, want);
  return a <= cap ? norm(want) : slerp(d, want, cap / a);
}

export const ease = (u: number): number => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};

/** 0 before a, rising to 1 by b. */
export const rise = (t: number, a: number, b: number): number => ease((t - a) / (b - a));

/** A seeded scatter, -1 to 1. */
export const rnd = (i: number, j = 0): number => {
  const h = (Math.imul(i + 17, 73856093) ^ Math.imul(j + 3, 19349663)) >>> 0;
  return ((h % 20001) / 10000) - 1;
};

/** A frame of his: the bones, how each wand points (given the chest's frame and the forearm's line), his coat's sway, and the lights of the moment. */
export interface Moment {
  pose: Partial<Bones>;
  aimL: (c: Ctx, d: V3) => V3;
  aimR: (c: Ctx, d: V3) => V3;
  sway: V3;
  orbit: number;
  /** How far the near wand may turn off its forearm this frame (degrees). */
  capR?: number;
  /** ... and the far one (62, but in the roll) */
  capL?: number;
  /** The right fist rolled round its wand by the wrist (degrees), where it would else be seen end-on. */
  rollR?: number;
  /** The left fist rolled round its wand by the wrist (degrees), the same way (the reload's alone). */
  rollL?: number;
  /** (the whirl's, and none of December's) How far he has turned to his left since the picture's side, degrees; how hard his turning throws his coat and his smock out flat, 0 to 1, and how
   * far their hems are behind him in it, degrees (ahead of him, once he has stopped); his hat pushed over his eyes, degrees more; how much of his lights is left. */
  turn?: number;
  spun?: Spun;
  /** HELD LIKE PISTOLS, 0 to 1: no fist rolled round its wand, and as he faces who looks on, the muzzle lifted toward them (`eyed`). */
  pistol?: number;
  hat?: number;
  /** how far his coat's tails lie on the floor round him, 0 to 1 (sitting) */
  lies?: number;
  /** how far his coat goes over with him, wrapped round his legs, 0 to 1 (rolling) */
  wrap?: number;
  dim?: number;
  /** Lights of the moment, drawn once the figure is (with the hands and the wands' tips). */
  fx?: (c: Ctx, at: { hl: Hand; hr: Hand; tipL: V3; tipR: V3 }) => void;
  /** THE SAME LIGHTS for the paint of the other four (spellslinger_anew.ts): whole torn pieces where `fx` strings dots, at the same moments and in the same places. */
  glow?: (at: Held) => Light[];
}
/** What `glow` is told of him: his joints, where the lights of his two wands are, and where they are and how they point in another moment of his. */
export interface Held { s: Skeleton; tipL: V3; tipR: V3; tips: (m: Moment) => [V3, V3]; /** the ways his wands point in it */ ways: (m: Moment) => [V3, V3] }

/** Each wand's way in a frame (after the wrist's cap), for the measure of where it points against the line to the eye. */
export const AIMS: V3[][] = [];
/** (how far each grip is off straight down, looked at along its barrel, degrees: from the fist as it is laid) */
const GRIPS: number[] = [];

/** How far each wand turns off its forearm in a frame (degrees): measured, every frame. */
export const WRISTS: number[][] = [];

/** What passes through what in a frame, measured (CLIPS): each a name and how deep (figure units). */
export const CLIPS: [string, number][][] = [];

/**
 * NOTHING PASSES THROUGH HIM, MEASURED: the wands (each from its fist to its tip) against his trunk in its coat and his legs
 * in their trousers and the coat's tails; his forearms against his trunk and against each other (crossed, they lie one on
 * the other). The trunk is an oval of his ribs' width and depth and his coat; a limb a round of its own and its sleeve.
 */
function clipsOf(c: Ctx, wands: [V3, V3][]): [string, number][] {
  const { s, B } = c.w;
  const out: [string, number][] = [];
  const [f, l, u] = s.chest;
  const rf = B.ribDeep + 2.4;
  const rl = B.ribHalf + 2.4;
  const inTrunk = (p: V3): number => {
    const a = s.pelvis;
    const b = s.neck;
    const ab = sub(b, a);
    const k = dot3(sub(p, a), ab) / dot3(ab, ab);
    if (k < 0 || k > 1) return 0;
    const q = sub(p, lerp3(a, b, k));
    const e = Math.hypot(dot3(q, f) / rf, dot3(q, l) / rl);
    return e < 1 ? (1 - e) * Math.min(rf, rl) : 0;
  };
  const segDist = (p: V3, a: V3, b: V3): number => {
    const ab = sub(b, a);
    const k = Math.max(0, Math.min(1, dot3(sub(p, a), ab) / dot3(ab, ab)));
    return Math.hypot(...sub(p, lerp3(a, b, k)));
  };
  const legs: [string, V3, V3, number][] = [
    ['thighL', s.hipL, s.kneeL, B.legR[0] + 0.8], ['shinL', s.kneeL, s.ankleL, B.legR[2] + 1.0],
    ['thighR', s.hipR, s.kneeR, B.legR[0] + 0.8], ['shinR', s.kneeR, s.ankleR, B.legR[2] + 1.0],
  ];
  wands.forEach(([h, tip], i) => {
    let worst = 0;
    let what = '';
    for (let j = 2; j <= 10; j++) {
      const p = lerp3(h, tip, j / 10);
      const d = inTrunk(p);
      if (d > worst) [worst, what] = [d, 'trunk'];
      for (const [n, a, b, r] of legs) {
        const dd = r + 0.5 - segDist(p, a, b);
        if (dd > worst) [worst, what] = [dd, n];
      }
      // his head, and his hat's brim (a disc round it at the brow)
      const q = sub(p, s.head);
      const eh = Math.hypot(dot3(q, c.hf) / c.R[0], dot3(q, c.hl) / c.R[1], dot3(q, c.hu) / c.R[2]);
      if (eh < 1.05 && (1.05 - eh) * c.R[1] > worst) [worst, what] = [(1.05 - eh) * c.R[1], 'head'];
      const qb = sub(p, c.hat(-0.1, 0, 0.56));
      const eb = Math.hypot(dot3(qb, c.hf) / (c.R[0] * 1.43), dot3(qb, c.hl) / (c.R[1] * 1.84));
      if (eb < 1 && Math.abs(dot3(qb, c.hu)) < 1.0 && (1 - eb) * c.R[1] > worst) [worst, what] = [(1 - eb) * c.R[1], 'brim'];
    }
    if (worst > 0.05) out.push([`wand${i ? 'R' : 'L'}-${what}`, +worst.toFixed(2)]);
  });
  for (const [n, el, ha] of [['L', s.elbowL, s.handL], ['R', s.elbowR, s.handR]] as const) {
    let worst = 0;
    for (let j = 1; j <= 8; j++) worst = Math.max(worst, inTrunk(lerp3(el, ha, j / 8)) - (B.armR[1] + 1.6));
    if (worst > 0.05) out.push([`forearm${n}-trunk`, +worst.toFixed(2)]);
  }
  // the forearms against each other: their lines no nearer than both their thicknesses in their sleeves
  let near = Infinity;
  for (let j = 0; j <= 10; j++) near = Math.min(near, segDist(lerp3(s.elbowL, s.handL, j / 10), s.elbowR, s.handR));
  const want = 2 * (B.armR[1] + 0.9);
  if (near < want - 0.05) out.push(['forearms', +(want - near).toFixed(2)]);
  return out;
}

/**
 * A GUNSLINGER'S HAND ROUND HIS WAND (Movement 10, and the dispatcher's ruling on hands of 18 Dec: at least 5 game pixels
 * across for a hero known by what is in his hands, blocky, a lit knuckle row and a dark crease under it, the thumb its own
 * mark, the grip seen going in and coming out, a wrist). The fist is shaped round the wand's grip, as a hand holds a
 * revolver: the fingers stacked down the grip, the knuckles to the front, the thumb along the top by the hammer; fist and
 * wand are one piece, turned at the wrist. Drawn about twice life, as the heroes' hands are drawn big enough to read.
 * Returns the wand's tip, and the fist as a Hand (its middle) for the lights.
 */
/** Set while a frame is drawn a second time with each fist in a colour of its own, to find where the fists show. */
let FIST_MARK = false;

/** The fist's half-sizes along the grip, front to back and across: near a cube, so no turn of the wrist shows it far thinner or wider. */
const FIST = { g: 1.45, a: 1.75, s: 1.8 };

/** The rest of the hand to the fist's size. */
const HS = FIST.g / 3.2;

function gunHand(c: Ctx, side: 'L' | 'R', skinM: number, aimIn: V3, look: WandLook, piece: string, sleeve: number, roll = 0): { hd: Hand; tip: V3 } {
  const { s } = c.w;
  const el = side === 'L' ? s.elbowL : s.elbowR;
  const ha = side === 'L' ? s.handL : s.handR;
  const arm = `arm${side}`;
  const [d, o] = limbFrame(el, ha, side === 'L' ? c.l : mul(c.l, -1));
  const x = norm(cross(d, o));
  const a = norm(aimIn);
  let dn = sub(DOWN, mul(a, dot3(DOWN, a)));
  if (Math.hypot(...dn) < 0.3) dn = mul(o, -1);
  dn = norm(dn);
  if (roll) {
    const r = (roll * Math.PI) / 180;
    dn = norm(add(mul(dn, Math.cos(r)), mul(cross(a, dn), Math.sin(r))));
  }
  const g = norm(add(mul(dn, 1), mul(a, -0.45)));
  if (MEASURED.on) { const q = norm(sub(g, mul(a, dot3(g, a)))), low = norm(sub(DOWN, mul(a, dot3(DOWN, a))), q); GRIPS.push(ang(q, low)); }
  const sx = norm(cross(g, a));
  // (the fist sits just past the wrist, along the forearm; the wand's grip runs down through its middle)
  const cc = add(ha, mul(d, 2.2 * HS + 0.3));
  // THE WRIST: the sleeve's cuff round the end of the forearm, wider than the wrist, so the hand is seen to narrow in
  c.sc.cone(sleeve, arm, lerp3(el, ha, 0.72), lerp3(el, ha, 0.98), 1.55, 1.75, 0.25, { tag: 'cuff' });
  c.sc.cone(skinM, arm, lerp3(el, ha, 0.95), add(ha, mul(d, 0.6)), 0.95, 1.05, 0.5, { tag: 'wrist' });
  // THE FIST: blocky, flat across the knuckles; its front face lit as a row of knuckles, a dark crease behind them
  const fm = c.sc.mat({
    ramp: LOOK.skin,
    paint: (h) => {
      if (h.prim.tag !== 'fist') return null;
      // (for measuring the fist's size in pixels only: painted a colour nothing else has)
      if (FIST_MARK) return side === 'L' ? '#ff00ff' : '#00ff00';
      const q = sub(h.p, cc);
      const fa = dot3(q, a) / FIST.a;
      const fg = dot3(q, g) / FIST.g;
      // the front: the four fingers' middle joints, a lit row each, a dark line between them
      if (fa > 0.7) return Math.abs(((fg + 1) * 2) % 1 - 0.5) > 0.38 ? shadeOf(LOOK.skin, h.tone - 2) : shadeOf(LOOK.skin, h.tone + 1);
      // the knuckle row along the top-front edge, lit, and the dark crease behind it where the fingers fold
      if (fa > 0.3 && fg < -0.35) return shadeOf(LOOK.skin, h.tone + 1);
      if (fa > 0.1 && fa <= 0.36) return shadeOf(LOOK.skin, h.tone - 2);
      return null;
    },
  });
  void skinM;
  c.sc.box(fm, piece, cc, [mul(a, FIST.a), mul(g, FIST.g), mul(sx, FIST.s)], 0.55, 0.5, { tag: 'fist' });
  // THE THUMB: along the top of the grip toward the hammer, on the side toward his middle, a tone lighter, its own mark
  const inner = dot3(sx, c.l) * (side === 'L' ? -1 : 1) > 0 ? 1 : -1;
  const tm = c.sc.mat({ ramp: LOOK.skin, paint: (h) => (FIST_MARK ? (side === 'L' ? '#ff00ff' : '#00ff00') : shadeOf(LOOK.skin, h.tone + 2)) });
  c.sc.ell(tm, piece, add(cc, add(mul(g, -FIST.g * 0.72), add(mul(sx, inner * FIST.s * 1.05), mul(a, 0.4)))), [mul(a, 2.3 * HS + 0.2), mul(g, 1.0 * HS + 0.1), mul(sx, 1.0 * HS + 0.1)], 0.15, { tag: 'thumb' });
  // THE WAND, its grip through the fist: in at the top under the cylinder, out at the bottom with its butt
  // (the grip standing out of the fist at both ends: above it under the cylinder, below it with its butt)
  const hd: Hand = { c: add(cc, mul(g, -FIST.g - 2.0)), d, o, x };
  const tip = wandIn(c, hd, a, { ...look, gripLen: 2 * FIST.g + 3.2 }, piece, dn);
  return { hd: { c: cc, d, o, x }, tip };
}

/**
 * A WAND SEEN FROM BEFORE IT. The eye stands 30 degrees above the floor: a barrel held level at who looks on is seen from above and hangs down on the picture like a stick. So, as he faces them, the
 * muzzle is lifted to 22 degrees: one looks into it, short, its light above the fist that holds it; from his front corners less, from his sides and his back not at all. Never aside.
 */
const EYED = 38;
function eyed(a: V3, on: number): V3 {
  const face = Math.cos(((SIDE.deg + 45) * Math.PI) / 180), k = Math.max(0, Math.min(1, (face - 0.45) / 0.55)) * on, p = (Math.asin(Math.max(-1, Math.min(1, a[2]))) * 180) / Math.PI;
  if (k <= 0 || p >= EYED) return a;
  const q = ((p + (EYED - p) * k) * Math.PI) / 180, flat = Math.hypot(a[0], a[1]);
  return [(a[0] / flat) * Math.cos(q), (a[1] / flat) * Math.cos(q), Math.sin(q)];
}

/** HIM, at one moment. */
export function duelist(m: Moment): Made {
  ANIM.orbit = m.orbit;
  FXG = [];
  LIES = m.lies ?? 0;
  PISTOL = m.pistol ?? 0;
  WRAP = m.wrap ?? 0;
  SPUN = m.spun && m.spun.k > 0 ? m.spun : null;
  WAND_MATS.bone = [];
  WAND_MATS.light = [];
  const c = begin({
    tall: SS_TALL, head: SS_HEAD, shape: SS_SHAPE, bulk: SS_BULK,
    skin: LOOK.skin, brow: LOOK.hair[3], face: LOOK.face,
    pose: () => m.pose,
  });
  const DUSTER = rampOf(LOOK.duster);
  // NO SKIN BUT FACE, NECK AND HANDS (18 Dec 2026): under his clothes his body's own surface is painted as the cloth over it,
  // his arms as his coat's sleeves, his trunk as his dark shirt, his legs as his trousers, so no gap between his clothes can
  // ever show bare skin (his word of the first shot: “His arms are clipping through his smock.  Easy catch you should’ve made”)
  {
    const sm = c.sc.mats[c.m.skin];
    const was = sm.paint;
    const SHIRT = rampOf(LOOK.shirt);
    const TROU = rampOf(LOOK.trousers);
    const HANDS = new Set(['wrist', 'fist', 'thumb']);
    sm.paint = (h) => {
      const pc = h.prim.piece;
      const tg = h.prim.tag ?? '';
      if (pc === 'head' || HANDS.has(tg)) return was ? was(h) : null;
      const far = c.farArm(pc) ? 1 : 0;
      if (pc.startsWith('arm')) return shadeOf(DUSTER, h.tone - far);
      if (pc.startsWith('leg')) return shadeOf(TROU, h.tone);
      return shadeOf(SHIRT, h.tone);
    };
  }
  upperWear(c, c.mat(rampOf(LOOK.shirt)), 0.4, 'none', 0, 0.85);
  legsAndBoots(c, rampOf(LOOK.trousers), rampOf(LOOK.boots), true, 0.7);
  spurs(c, SILVER, true);
  gunBelt(c, LEATHER_D, null, SILVER, 0.85, 1.4);
  // (rolling, his coat is wrapped round them)
  if (WRAP < 0.15) {
    holster(c, 1, LEATHER_D, false, LOOK.wand, true);
    holster(c, -1, LEATHER_D, false, LOOK.wand, true);
  }
  const duster = c.mat(DUSTER, both(sigils(['panel', 'coat', 'cloth', 'hem'], 0.5, 8), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(DUSTER, h.tone - 1) : null)));
  upperWear(c, duster, 1.0, 'full', 5.2, 0.85);
  tails(c, duster, 24 * (SS_TALL / 57), 4.6, 0.6, 12, m.sway);
  mantle(c, rampOf(LOOK.cape), 7.5, true, LOOK.capeRunes);
  amulet(c, LOOK.amuletR, 'crescent', SILVER, 3.6, 0.2);
  const skin = c.m.skin;
  const fore = (side: 'L' | 'R'): V3 => norm(sub(side === 'L' ? c.w.s.handL : c.w.s.handR, side === 'L' ? c.w.s.elbowL : c.w.s.elbowR));
  const aimL = eyed(wristCap(fore('L'), m.aimL(c, fore('L')), m.capL ?? 62), m.pistol ?? 0);
  const gl = gunHand(c, 'L', skin, aimL, LOOK.wand, 'wand', duster, m.rollL ?? 0);
  const hl = gl.hd;
  const tipL = gl.tip;
  const aimR = eyed(wristCap(fore('R'), m.aimR(c, fore('R')), m.capR ?? 62), m.pistol ?? 0);
  const gr = gunHand(c, 'R', skin, aimR, LOOK.wand, 'wand2', duster, m.rollR ?? 0);
  const hr = gr.hd;
  const tipR = gr.tip;
  // (and how each turns: toward the hand's o and its x, each as a signed angle off the forearm's line)
  const parts = (hd: Hand, a: V3): number[] => [Math.atan2(dot3(a, hd.o), dot3(a, hd.d)) * 180 / Math.PI, Math.atan2(dot3(a, hd.x), dot3(a, hd.d)) * 180 / Math.PI];
  WRISTS.push([ang(hl.d, aimL), ang(hr.d, aimR), ...parts(hl, aimL), ...parts(hr, aimR)]);
  AIMS.push([aimL, aimR]);
  CLIPS.push(clipsOf(c, [[hl.c, tipL], [hr.c, tipR]]));
  hairShort(c, LOOK.hair, 0.6);
  droopTash(c, LOOK.hair);
  cowHat(c, m.hat ? { ...LOOK.hat, tilt: (LOOK.hat.tilt ?? 16) + m.hat, at: 0.56 - 0.4 * Math.min(1, m.hat / 26) } : LOOK.hat);
  if (ahead()) TASH = [c.hat(0.9, 0.5, -0.46), c.hat(0.9, -0.5, -0.46), c.hat(0.8, 0.56, -1.2), c.hat(0.8, -0.56, -1.2)].map((q) => c.sc.at(q));
  if (m.fx) m.fx(c, { hl, hr, tipL, tipR });
  const out = finish(c);
  FXG = FXG.map(([p, r, a]) => [c.sc.at(p), r, a]);
  TIPS = [c.sc.at(tipL), c.sc.at(tipR)];
  return { d: out.d, glows: out.glows };
}

/** A spark of cyan (a solid of its own, lit as the rest are), and its halo. */
export function spark(c: Ctx, at: V3, r: number, halo = 2.5, strong = 0.4): void {
  const m = c.m.spark ?? (c.m.spark = c.sc.mat({ ramp: CRYSTAL, paint: (h) => CYAN[Math.min(4, h.tone + 1)] }));
  c.sc.ell(m, 'fx', at, [[r, 0, 0], [0, r, 0], [0, 0, r]], 0.0, { tag: 'spark' });
  if (halo > 0) FXG.push([at, halo, strong]);
}

/** A crackle of lightning from `a` to `b`: a jagged run of sparks. */
export function bolt(c: Ctx, a: V3, b: V3, seed: number, n = 5, jag = 0.9): void {
  const d = sub(b, a);
  const side = norm(cross(d, [0.3, 0.2, 1]));
  const up = norm(cross(d, side));
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const j = i === 0 || i === n ? 0 : jag;
    spark(c, add(lerp3(a, b, k), add(mul(side, rnd(seed, i) * j), mul(up, rnd(seed + 9, i) * j))), 0.32, i === n ? 2.2 : 0, 0.35);
  }
}

// ---------------------------------------------------------------------------------------------
// THE FRAMES

/**
 * NO LOOSE BITS OF A FIST (ruling B, 18 Dec): where the wand, the cuff or the coat covers part of a fist, what shows of it is
 * one joined patch of at least 3 pixels, or nothing. The frame is drawn again with each fist in a colour of its own, to
 * find where each fist shows. Each piece of a fist under 3 joined pixels is then painted as what lies next to it that is not
 * fist (the wand, the cuff or the coat that covers the rest). Counted in LOOSE: what was painted over, per frame.
 * Every film has it (standing, the glide and running too since 18 Dec: standing showed lone 1-2 px flecks of a fist in 35
 * frame-views); the tap's frames are the same as before, pixel for pixel.
 */
export const LOOSE: number[] = [];

export function noLooseFist(d: Drawn, m: Moment): void {
  FIST_MARK = true;
  const t = duelist(m);
  FIST_MARK = false;
  const W = CV.w;
  const H = CV.h;
  const a = d.px.d as unknown as Uint8ClampedArray;
  const b = t.d.px.d as unknown as Uint8ClampedArray;
  let painted = 0;
  for (const col of [[255, 0, 255], [0, 255, 0]]) {
    const isF = (i: number): boolean => b[i * 4 + 3] > 0 && Math.abs(b[i * 4] - col[0]) + Math.abs(b[i * 4 + 1] - col[1]) + Math.abs(b[i * 4 + 2] - col[2]) < 60;
    const seen = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      if (seen[i] || !isF(i)) continue;
      const piece: number[] = [];
      const stack = [i];
      seen[i] = 1;
      while (stack.length) {
        const j = stack.pop() as number;
        piece.push(j);
        const x = j % W;
        const y = (j - x) / W;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const k = ny * W + nx;
          if (!seen[k] && isF(k)) { seen[k] = 1; stack.push(k); }
        }
      }
      if (piece.length >= 3) continue;
      for (const j of piece) {
        const x = j % W;
        const y = (j - x) / W;
        // (the nearest pixel beside it that is no part of either fist and is not empty)
        let best = -1;
        for (let r = 1; r <= 3 && best < 0; r++) {
          for (let dy = -r; dy <= r && best < 0; dy++) for (let dx = -r; dx <= r; dx++) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const k = ny * W + nx;
            const bf = b[k * 4 + 3] > 0 && ((Math.abs(b[k * 4] - 255) + b[k * 4 + 1] + Math.abs(b[k * 4 + 2] - 255) < 60) || (b[k * 4] + Math.abs(b[k * 4 + 1] - 255) + b[k * 4 + 2] < 60));
            if (!bf && a[k * 4 + 3] > 0) { best = k; break; }
          }
        }
        if (best >= 0) for (let c = 0; c < 4; c++) a[j * 4 + c] = a[best * 4 + c];
        painted++;
      }
    }
  }
  LOOSE.push(painted);
}

// ---------------------------------------------------------------------------------------------
// HE, FOR THE GAME

/** How far he is turned for each of the game's eight sides (art/warrior_up.ts WU_SPIN). */
export const SL_TURN = { front: 0, back: 90, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, side: 45 } as const;
export type SlSide = keyof typeof SL_TURN;
/** The canvas he is drawn on (the heroes' own, or the wider one; his clothes' patterns come out the same on both). */
export const onCanvas = (wide: boolean): void => { CV = wide ? RELOAD_CANVAS : CANVAS3; };
/** A light round a crystal or a spark, under him: where on the picture, how wide, how strong. */
export type Halo = readonly [number, number, number, number];
export interface SlPicture extends Made { halos: Halo[]; /** where the lights of his left and his right wand are on the picture */ tipL: [number, number]; tipR: [number, number]; bone: number[]; light: number[] }
/** HIM AT A MOMENT, turned `deg` to his left, with no loose bits of a fist: December's film, picture for picture. */
export function paintSl(m: Moment, deg: number): SlPicture {
  SIDE.deg = deg + (m.turn ?? 0);
  const dim = m.dim ?? 1;
  const f = duelist(m), halos: Halo[] = [
    ...f.glows.map(([x, y]) => [x, y, 4.5, 0.55 * dim] as const),
    ...FXG.filter((q) => q[1] > 0).map(([p, r, a]) => { const s = f.d.st.at(p); return [s[0], s[1], r, a] as const; }),
  ];
  const tip = (q: V3): [number, number] => { const s = f.d.st.at(q); return [s[0], s[1]]; };
  const out = { ...f, halos, tipL: tip(TIPS[0]), tipR: tip(TIPS[1]), ...WAND_MATS };
  const chin = ahead() ? TASH.map(tip) : null;
  noLooseFist(f.d, m);
  if (chin) chinOn(f.d, chin);
  return out;
}
/** HIM MEASURED, not drawn (tools/heroes6_spellslinger_check.ts, _forward.ts, _force.ts): his joints, the ways his wands point, their ends, how far each wrist is turned, what lies in what. */
export function measureSl(m: Moment, deg = 0): { s: Skeleton; aims: V3[]; tips: V3[]; wrists: number[]; clips: [string, number][]; grips: number[]; coat: typeof COAT } {
  SIDE.deg = deg;
  GRIPS.length = 0;
  MEASURED.on = true;
  duelist(m);
  MEASURED.on = false;
  const out = { s: solve(SS_B, { ...standing(SS_B), ...m.pose } as Posed), aims: AIMS[AIMS.length - 1], tips: [...TIPS], wrists: WRISTS[WRISTS.length - 1].slice(0, 2), clips: CLIPS[CLIPS.length - 1], grips: GRIPS.slice(-2), coat: { boards: COAT.boards, runs: new Map(COAT.runs) } };
  AIMS.length = WRISTS.length = CLIPS.length = 0;
  return out;
}
/** LIGHTS ALONE, by the same hand (a bullet on its way, its burst, the nova): `lay` lays sparks round the canvas's own point. */
export function paintLights(lay: (c: Ctx) => void): { d: Drawn; halos: Halo[] } {
  const sc = new Sculpt(), c = { sc, m: {} } as unknown as Ctx;
  FXG = [];
  lay(c);
  const d = draw(sc, 'front', CV.ax, CV.ay, CV, undefined, FRIEND_RIM);
  return { d, halos: FXG.filter((q) => q[1] > 0).map(([p, r, a]) => { const s = d.st.at(p); return [s[0], s[1], r, a] as const; }) };
}
/** TWO WANDS ALONE, laid across one another, for his finds: `k` how big, `look` the pair's colours. */
export function paintWands(look: WandLook, k: number, size: { w: number; h: number }): Drawn {
  const sc = new Sculpt();
  // (in the picture's own plane, their lights up, one before the other)
  const eye = norm([1, -1, Math.sqrt(2 / 3)]), right = norm([1, 1, 0]), up = norm(cross(eye, right)), top: V3 = up[2] > 0 ? up : mul(up, -1);
  sc.small = k;
  for (const e of [1, -1]) {
    const a = norm(add(mul(right, 0.62 * e), mul(top, 0.78))), x = norm(cross(a, eye)), c = { sc, m: {}, glows: [], u: top, f: eye } as unknown as Ctx;
    ANIM.orbit = 0;
    wandIn(c, { c: add(mul(a, -4.4), mul(eye, e * 3)), d: a, o: eye, x }, a, look, e > 0 ? 'wand' : 'wand2', mul(x, e));
  }
  return draw(sc, 'front', size.w / 2, size.h / 2, size, undefined, null);
}
export type { Drawn, WandLook };
