// THE SPELLSLINGER STANDING, WALKING AND RUNNING (25-05, the Dusk-Blue Duelist) at thirty frames a second.
// A MOCK-UP; NOTHING OF THE GAME IMPORTS THIS.
//
// His order for the new heroes: “First I want 10 rough sketches of each class.  I'll pick one for each, then they get their
// idle stance in 30fps.  Then we'll start designing moves and traits”. His pick of the Spellslinger: 25-05. And of every
// hero now: “I need you to have all the agents read the art rulesets.  The stances, walks, and even bulk and wireframes need
// to be unique to each character”. Who this one is, his picks: “Drawling outlaw sage (Recommended)”; how he moves: “Ooooo a
// gunslingers dance like Roland dechane” (a way of moving only: nothing of that character's look is taken); what he is
// known by at a glance: “The twin bone wands (Recommended)”.
//
// HIS BODY, HIS OWN (not the Brawler's): an old gunslinger, tall, rangy and gaunt; long legs, long arms for the draw, narrow
// sloping shoulders, a flat thin chest, a pinched waist, thin limbs, the top of his back curled with age (SS_SHAPE).
// HIS WEIGHT is low and centred, his knees soft, and it never stops moving: it flows from foot to foot as a dancer's does.
// HOW HE MOVES: a gunslinger's dance. Smooth, balanced, gliding; he goes on the balls of his feet, his hips pivoting over
// them, and both wands are always with him and always ready; the duster flows round him a beat behind. Standing, he is a
// dancer coiled at rest, rocking from foot to foot, the front foot pivoting on its ball; walking, he glides, toe first, his
// feet laid near one line; running, he skims low over the floor, the wands out before him streaming cyan.
//
// His look is the sketch's, kept: the drawing pieces are copied here from docs/mockups/heroes6_sketches/spellslinger25.ts (so
// neither file leans on the other), with two changes that only move them: the runes round each muzzle wheel (ANIM.orbit),
// and the duster's tails are laid over the legs that push into them (legPush). Sculpted (src/dev/sculpt.ts) on the heroes'
// bones (src/art/skeleton.ts), as the Brawler is, a frame at a time.
//
//   npx esbuild docs/mockups/heroes6_idles/spellslinger_idle.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   node <tmp>.mjs <outdir> idle,walk,run,brawler
//   python3 docs/mockups/heroes6_idles/spellslinger_idle.py <outdir> <idles dir>


import { mkdirSync, writeFileSync } from 'node:fs';
import type { Ramp } from '../../../src/art/kit';
import { CYAN } from '../../../src/art/kit';
import { FRIEND_RIM } from '../../../src/art/hero3_knight';
import { HEAD_B } from '../../../src/art/moves3';
import { CANVAS3 } from '../../../src/art/skin';
import { VET_CANVAS, paintVeteran } from '../../../src/dev/sculpt_veteran';
import { VET_BOUNCE, VET_RUN, VET_STAND, VFPS, vetAt } from '../../../src/dev/veteran_moves';
/** The canvas this run draws on: the heroes' own for every film; wider for the reload alone, so that its nova fits (its ring
 * runs out 2.2 tiles round him). Every other film is drawn on CANVAS3 exactly as before. */
const RELOAD_CANVAS = { w: 240, h: 208, ax: 120, ay: 144 };
let CV: { w: number; h: number; ax: number; ay: number } = CANVAS3;
import { add, buildOf, cross, lerp3, mul, norm, solve, standing, sub } from '../../../src/art/skeleton';
import type { Bones, Build, Posed, Shape, V3 } from '../../../src/art/skeleton';
import { Sculpt, draw, onBall, onCone } from '../../../src/dev/sculpt';
import type { Cone, Drawn, Ell, Hit } from '../../../src/dev/sculpt';
import { faceAt, faceMarks, farSide, limbFrame, manBody, manHead, onHead, sculptBrawler, shadeOf, tailorFor } from '../../../src/dev/sculpt_classes';
import type { Who } from '../../../src/dev/sculpt_classes';
import { womanBody, womanHead } from '../../../src/dev/sculpt_tinkerer';
import { RUN_CARRY } from '../../../src/dev/brawler_moves';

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
function rampOf(mid: string, lift = 1): Ramp {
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
const IRON: Ramp = ['#14141e', '#262632', '#40404e', '#646474', '#8c8c9c'];
const WOOD: Ramp = ['#1a0c08', '#341a10', '#5a3018', '#84502a', '#aa7440'];
const WOOD_L: Ramp = ['#2a160c', '#4e2c16', '#7e5028', '#ae7a44', '#d4a464'];
const EBONY: Ramp = ['#0a080e', '#16121c', '#262030', '#3c3448', '#585068'];
const IVORY: Ramp = ['#3a3428', '#6a604c', '#a89c80', '#dcd2b4', '#f8f0dc'];
const LEATHER: Ramp = ['#1e1018', '#3a2026', '#64382e', '#94583c', '#b8784e'];
const LEATHER_D: Ramp = ['#0e080e', '#1e1218', '#36222a', '#56383c', '#7a5450'];
const LEATHER_R: Ramp = ['#200c0e', '#401a16', '#6e3420', '#a0562e', '#c87a42'];

const CRYSTAL: Ramp = CYAN;

// ---------------------------------------------------------------------------------------------
// The figure being drawn

interface Ctx {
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

/** The side the figure is drawn from (main draws each from the front, then the back). */
let VIEW: 'front' | 'back' = 'front';

const DOWN: V3 = [0, 0, -1];
const dot3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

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
  view?: 'front' | 'back';
  /** Marks on the face itself (a scar, lit tattoo lines, stubble), asked of each point of the head by where on it it is. */
  face?: (on: V3, h: Hit) => string | null;
}): Ctx {
  const B = buildOf(o.tall, HEAD_B * o.head, o.shape);
  const q = { ...standing(B), ...o.pose(B) } as Posed;
  const s = solve(B, q);
  // FROM BEHIND, TRULY: the figure in front turned round +90 degrees, as the Brawler is (src/art/brawler_art.ts TURN; the
  // art rulebook's Heroes 7), never a picture of another side
  const back = (o.view ?? VIEW) === 'back';
  // (TURNTABLE, for the review only: the figure turned round by any number of degrees, to show that both views are one figure)
  const w: Who = { s, B, view: 'front', spin: process.env.TURN ? Number(process.env.TURN) : back ? 90 : 0 };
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
const BARE: number[] = [];
function finish(c: Ctx): { d: Drawn; glows: [number, number][] } {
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

interface Hand {
  /** The fist's middle, the way the forearm runs into it, and the way across it. */
  c: V3;
  d: V3;
  o: V3;
  x: V3;
}

/** A hand closed round a grip (or open, flat, fanning a hammer): knuckles, a thumb over the fingers; a cuff of `cuff` at the wrist. */
function hand(c: Ctx, side: 'L' | 'R', skinM: number, open = false, cuff: number | null = null, K = 1.35): Hand {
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
  const at = hd.c;
  const GL = look.gripLen ?? 3.6;
  c.sc.cone(g, piece, add(at, mul(grip, -0.6)), add(at, mul(grip, GL * k)), 0.85 * k, 0.95 * k, 0.4, { tag: 'grip' });
  if (look.pommel === 'skull' || look.pommel === 'knuckle') {
    // a little skull of bone for the butt, its face turned back along the grip; or a knob of bone like a knuckle
    const bone = c.sc.mat({ ramp: IVORY });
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

/** A bandana knotted round the neck, its point hanging on the chest; or pulled up over the nose (with a rune on it). */
function bandana(c: Ctx, ramp: Ramp, overFace = false, rune = false): void {
  const { s } = c.w;
  const bm = c.sc.mat({
    ramp,
    paint: (h) => {
      if (rune && h.prim.tag === 'mask') {
        const [ff, lf, fu] = onHead(c.w, h.p);
        if (ff > 0.6 && Math.abs(lf) < 0.22 && fu > -0.62 && fu < -0.2) return Math.abs(lf) < 0.08 || Math.abs(fu + 0.41) < 0.07 ? CYAN[3] : null;
      }
      return (h.x * 2 + h.y) % 7 === 0 ? shadeOf(ramp, h.tone - 1) : null;
    },
  });
  c.sc.cone(bm, 'torso', add(s.neck, mul(c.u, -1.0)), add(s.neck, mul(c.u, 0.9)), 3.1, 2.5, 0.5, { tag: 'scarf' });
  if (overFace) {
    c.sc.ell(bm, 'head', c.hat(0.42, 0, -0.42), [mul(c.hf, c.R[0] * 0.75), mul(c.hl, c.R[1] * 1.03), mul(c.hu, c.R[2] * 0.42)], 0.4, { tag: 'mask' });
    c.sc.tri(bm, 'head', c.hat(0.95, 0.75, -0.3), c.hat(0.95, -0.75, -0.3), c.hat(1.05, 0.05, -1.15), 0.35, 0.3, { tag: 'mask' });
  } else {
    // (its point laid down the top of the chest, over the shirt and the vest)
    const { ribs } = c.t;
    const tip = c.t.front(-0.1, ribs.h[2] * 0.1, 1.9);
    c.sc.tri(bm, 'torso', c.t.front(1.5, ribs.h[2] * 0.85, 0.6), c.t.front(-1.5, ribs.h[2] * 0.85, 0.6), tip, 0.5, 0.3, { tag: 'point' });
  }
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

/** Chaps of leather over the legs, a fringe down their outer seams. */
function chaps(c: Ctx, ramp: Ramp, fringe = true, conchos: Ramp | null = null): void {
  const { s, B } = c.w;
  const cm = c.sc.mat({
    ramp,
    paint: (h) => {
      if (h.prim.tag !== 'chap') return null;
      const side = h.prim.piece.endsWith('L') ? 1 : -1;
      const { t, around } = onCone(h.prim as Cone, h.p, mul(c.l, side));
      if (fringe && Math.abs(around) < 0.55) return (h.y % 2 === 0) ? shadeOf(ramp, h.tone + 1) : shadeOf(ramp, h.tone - 1);
      if (conchos && Math.abs(around) < 0.9 && Math.abs(around) > 0.55 && Math.floor(t * 5) !== Math.floor(t * 5 + 0.12)) return shadeOf(conchos, h.tone + 1);
      return null;
    },
  });
  for (const side of ['L', 'R'] as const) {
    const hip = side === 'L' ? s.hipL : s.hipR;
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const [lH, lK, lA] = B.legR;
    const top = add(hip, mul(s.hips[2], 0.8));
    c.sc.cone(cm, `leg${side}`, top, knee, lH * 1.05 + 1.2, lK + 1.3, 0.8, { tag: 'chap' });
    c.sc.cone(cm, `leg${side}`, knee, lerp3(knee, ankle, 0.62), lK + 1.3, lA + 1.45, 0.6, { tag: 'chap' });
  }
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
    const top = add(beltC, add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
    let foot = add(top, add(mul(DOWN, len), add(mul(dir, flare), mul(sway, Math.max(0, -Math.cos(a)) + 0.4))));
    foot = add(foot, mul(dir, legPush(c, beltC, top, foot, dir)));
    panels.push({ i, top, foot, dir });
  }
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

// ---------------------------------------------------------------------------------------------
// More pieces

/** A long beard from the jaw down onto the chest (it grows out of the jaw: melded, not inked), and a moustache. */
function beard(c: Ctx, ramp: Ramp, len: number, moustache = true): void {
  const bm = c.sc.mat({ ramp, meld: true, paint: (h) => ((h.x + Math.floor(h.y / 3)) % 3 === 0 ? shadeOf(ramp, h.tone - 1) : shadeOf(ramp, h.tone + 1)) });
  c.sc.ell(bm, 'head', c.hat(0.42, 0, -0.62), [mul(c.hf, c.R[0] * 0.62), mul(c.hl, c.R[1] * 0.86), mul(c.hu, c.R[2] * 0.42)], 0.6, { tag: 'beard' });
  if (len > 0) {
    const chin = c.hat(0.7, 0, -0.85);
    const foot = add(chin, add(mul(c.hf, 1.4), add(mul(c.hu, -len), mul(c.hl, 0.2))));
    c.sc.cone(bm, 'head', chin, foot, c.R[1] * 0.78, 0.7, 0.8, { tag: 'beard' });
  }
  if (moustache) for (const sd of [1, -1]) c.sc.ell(bm, 'head', c.hat(0.9, sd * 0.3, -0.36), [mul(c.hf, 0.6), mul(c.hl, 1.3), mul(c.hu, 0.55)], 0.3, { tag: 'tash' });
}

/** A handlebar moustache: its two sides swept out and curled up. */
function handlebar(c: Ctx, ramp: Ramp): void {
  const bm = c.sc.mat({ ramp, meld: true });
  for (const sd of [1, -1]) {
    c.sc.cone(bm, 'head', c.hat(0.98, sd * 0.08, -0.34), c.hat(0.86, sd * 0.62, -0.42), 0.6, 0.55, 0.3, { tag: 'tash' });
    c.sc.cone(bm, 'head', c.hat(0.86, sd * 0.62, -0.42), c.hat(0.72, sd * 0.92, -0.18), 0.55, 0.3, 0.3, { tag: 'tash' });
  }
}

/** Long hair: down the back from under a hat; `braid` a braid over one shoulder instead; `bun` a knot at the nape. */
function hairLong(c: Ctx, ramp: Ramp, kind: 'braid' | 'long' | 'bun' | 'tail'): void {
  const { s } = c.w;
  const hm = c.sc.mat({ ramp, meld: true, paint: (h) => (h.prim.tag === 'braid' && Math.floor(onCone(h.prim as Cone, h.p, c.u).t * 9) % 2 === 0 ? shadeOf(ramp, h.tone - 1) : (h.x + Math.floor(h.y / 3)) % 4 === 0 ? shadeOf(ramp, h.tone - 1) : null) });
  c.sc.ell(hm, 'hair', c.hat(-0.2, 0, 0.18), [mul(c.hf, c.R[0] * 0.86), mul(c.hl, c.R[1] * 1.06), mul(c.hu, c.R[2] * 0.78)], 0.4, { tag: 'hair', cuts: [{ n: c.hf, o: dot3(c.hf, c.hat(0.42, 0, 0)) }] });
  // (a fringe swept to the side under the brim)
  c.sc.ell(hm, 'hair', c.hat(0.62, 0.35, 0.32), [mul(c.hf, 0.9), mul(c.hl, c.R[1] * 0.55), mul(c.hu, 0.9)], 0.5, { tag: 'hair' });
  if (kind === 'long') {
    c.sc.ell(hm, 'hair', c.hat(-0.62, 0, -0.9), [mul(c.hf, c.R[0] * 0.5), mul(c.hl, c.R[1] * 1.08), mul(c.hu, c.R[2] * 1.2)], 0.8, { tag: 'hair' });
    c.sc.cone(hm, 'hair', c.hat(-0.7, 0, -1.4), add(s.neck, add(mul(c.f, -3.4), mul(c.u, -7.5))), c.R[1] * 0.95, 2.2, 0.8, { tag: 'hair' });
  } else if (kind === 'tail') {
    c.sc.cone(hm, 'hair', c.hat(-0.85, 0, -0.2), add(s.neck, add(mul(c.f, -3.6), mul(c.u, -5.0))), 1.5, 1.0, 0.6, { tag: 'braid' });
  } else if (kind === 'bun') {
    c.sc.ell(hm, 'hair', c.hat(-0.9, 0, -0.45), [mul(c.hf, 1.5), mul(c.hl, 1.8), mul(c.hu, 1.6)], 0.4, { tag: 'hair' });
  } else {
    // the braid, from behind the near ear, over the near shoulder and down the chest
    const a0 = c.hat(-0.3, -0.85, -0.5);
    const a1 = add(s.shoulderR, add(mul(c.f, 1.6), add(mul(c.u, 1.6), mul(c.l, 1.6))));
    const a2 = add(c.t.ribs.c, add(mul(c.f, c.t.ribs.h[0] + 1.5), add(mul(c.l, -c.t.ribs.h[1] * 0.55), mul(c.u, -1.5))));
    c.sc.cone(hm, 'hair', a0, a1, 1.4, 1.25, 0.4, { tag: 'braid' });
    c.sc.cone(hm, 'hair', a1, a2, 1.25, 0.9, 0.4, { tag: 'braid' });
    const tie = c.sc.mat({ ramp: CRYSTAL });
    c.sc.ell(tie, 'hair', a2, [mul(c.f, 0.6), mul(c.l, 0.9), mul(c.u, 0.6)], 0.1, { tag: 'tie' });
  }
}

/** A skirt from the waist: a bell to `len` below the belt, `flare` wide at its hem (a dress, a robe, a riding skirt). */
function skirt(c: Ctx, mat: number, len: number, flare: number, from = 0.5, back = 0): void {
  const { belly, pel } = c.t;
  const top = add(belly.c, mul(belly.r[2], -belly.h[2] * from));
  const foot = add(top, add(mul(DOWN, len), mul(c.f, -back)));
  c.sc.cone(mat, 'skirt', top, foot, Math.max(pel.h[0], pel.h[1]) * 0.95 + 0.6, flare, 0.8, { tag: 'skirt' });
}

/** A crystal of the friend's cyan, set where it is wanted (a badge, a cameo, a bottle), `r` round. */
function gem(c: Ctx, at: V3, r: number, piece = 'torso', glow = true): void {
  const g = c.sc.mat({ ramp: CRYSTAL });
  c.sc.ell(g, piece, at, [mul(c.f, r * 0.8), mul(c.l, r), mul(c.u, r)], 0.05, { tag: 'gem' });
  if (glow) c.glows.push(at);
}

/** A staff-wand as long as a rifle: a wooden shaft bound in brass, a crystal at its head; laid from `a` to `b`. */
function staffWand(c: Ctx, a: V3, b: V3, piece: string, wood: Ramp = WOOD, r = 0.85): void {
  const wm = c.sc.mat({ ramp: wood });
  const br = c.sc.mat({ ramp: BRASS });
  const d = norm(sub(b, a));
  c.sc.cone(wm, piece, a, b, r, r * 0.85, 0.2, { tag: 'shaft' });
  for (const k of [0.12, 0.5, 0.88]) {
    const p = lerp3(a, b, k);
    c.sc.cone(br, piece, add(p, mul(d, -0.45)), add(p, mul(d, 0.45)), r + 0.35, r + 0.35, 0.05, { tag: 'band' });
  }
  const cry = c.sc.mat({ ramp: CRYSTAL });
  const side = norm(cross(d, [0, 0, 1]));
  const tip = add(b, mul(d, 1.6));
  c.sc.cone(br, piece, add(b, mul(d, -0.5)), add(b, mul(d, 0.5)), r + 0.3, r + 0.55, 0.1, { tag: 'cup' });
  c.sc.ell(cry, piece, tip, [mul(d, 2.3), mul(side, 1.35), mul(norm(cross(d, side)), 1.35)], 0.05, { tag: 'crystal' });
  c.glows.push(add(tip, mul(d, 0.5)));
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

/** A SPELL CIRCLE on the floor under the boots: two rings of cyan light, runes between them, crossed by a star. */
function spellCircle(c: Ctx, r = 11): void {
  const { s } = c.w;
  const cm = c.sc.mat({ ramp: CRYSTAL });
  const o: V3 = [(s.ankleL[0] + s.ankleR[0]) / 2, (s.ankleL[1] + s.ankleR[1]) / 2, 0.06];
  const Z: V3 = [0, 0, 1];
  const ring = (rr: number, seg: number, every: number, w: number): void => {
    const n = Math.round((2 * Math.PI * rr) / seg);
    for (let i = 0; i < n; i++) {
      if (i % every !== 0) continue;
      const a = (i / n) * Math.PI * 2;
      const rad: V3 = [Math.cos(a), Math.sin(a), 0];
      const tg: V3 = [-Math.sin(a), Math.cos(a), 0];
      c.sc.ell(cm, 'circle', add(o, mul(rad, rr)), [mul(tg, seg * 0.62), mul(rad, w), mul(Z, 0.06)], 0.0, { tag: 'ring' });
    }
  };
  ring(r, 1.5, 1, 0.32);
  ring(r * 0.74, 1.4, 2, 0.26);
  // the runes between the rings, and a six-pointed star's points out to the outer ring
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const rad: V3 = [Math.cos(a), Math.sin(a), 0];
    const tg: V3 = [-Math.sin(a), Math.cos(a), 0];
    c.sc.ell(cm, 'circle', add(o, mul(rad, r * 0.87)), [mul(rad, 0.75), mul(tg, i % 3 === 0 ? 0.7 : 0.28), mul(Z, 0.06)], 0.0, { tag: 'rune' });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const b = ((i + 2) / 6) * Math.PI * 2;
    const p = add(o, [Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 0]);
    const q = add(o, [Math.cos(b) * r * 0.74, Math.sin(b) * r * 0.74, 0]);
    const d = norm(sub(q, p));
    const side = norm(cross(Z, d));
    c.sc.ell(cm, 'circle', lerp3(p, q, 0.5), [mul(d, Math.hypot(...sub(q, p)) * 0.5), mul(side, 0.2), mul(Z, 0.05)], 0.0, { tag: 'star' });
  }
  for (const a of [0.4, 2.5, 4.6]) c.glows.push(add(o, [Math.cos(a) * r, Math.sin(a) * r, 0]));
}

/** A disc of spell-light hung in the air, face to the onlooker: a ring of sparks, a crystal at its heart, four ticks. */
function sigilDisc(c: Ctx, at: V3, r = 3.0, n = 11): void {
  const cm = c.sc.mat({ ramp: CRYSTAL });
  const a1 = norm(add(c.l, mul(c.f, -0.25)));
  const a2: V3 = [0, 0, 1];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    c.sc.ell(cm, 'disc', add(at, add(mul(a1, Math.cos(a) * r), mul(a2, Math.sin(a) * r))), [mul(a1, 0.55), mul(a2, 0.55), mul(c.f, 0.3)], 0.0, { tag: 'spark' });
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const d = add(mul(a1, Math.cos(a)), mul(a2, Math.sin(a)));
    c.sc.ell(cm, 'disc', add(at, mul(d, r * 0.55)), [mul(d, 0.5), mul(norm(cross(d, c.f)), 0.2), mul(c.f, 0.2)], 0.0, { tag: 'tick' });
  }
  c.sc.ell(cm, 'disc', at, [mul(a1, 0.7), mul(a2, 0.7), mul(c.f, 0.5)], 0.0, { tag: 'heart' });
  c.glows.push(at);
}

/** A page (or a card) hung in the air: `w` by `h`, its face `face`, cyan lines of writing on it, or a cyan rune in its middle. */
function floater(c: Ctx, at: V3, face: V3, up: V3, w: number, h: number, ramp: Ramp, piece: string, kind: 'page' | 'card'): void {
  const side = norm(cross(up, face));
  const pm = c.sc.mat({
    ramp,
    paint: (hh) => {
      const b = onBall(hh.prim as Ell, hh.p);
      if (Math.abs(b[0]) > 0.86 || Math.abs(b[1]) > 0.88) return kind === 'card' ? shadeOf(ramp, hh.tone - 2) : null;
      if (kind === 'page') return Math.abs(b[0]) < 0.7 && Math.abs(b[1]) < 0.75 && hh.y % 2 === 0 ? CYAN[hh.x % 3 === 0 ? 4 : 2] : null;
      // (a rune of light filling the card's face: a ring with a cross through it)
      const rr = Math.hypot(b[0] * 1.3, b[1]);
      return (rr > 0.38 && rr < 0.62) || (rr < 0.62 && (Math.abs(b[0]) < 0.12 || Math.abs(b[1]) < 0.1)) ? '#f4ffff' : null;
    },
  });
  c.sc.box(pm, piece, at, [mul(side, w), mul(norm(cross(face, side)), h), mul(face, 0.18)], 0.08, 0.0, { tag: kind });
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
      return h.p[2] < (MANTLE_YOKE.on && len > MANTLE_YOKE.len ? add(top, mul(c.u, -MANTLE_YOKE.len))[2] : hemZ) + 1.1 ? CYAN[h.x % 2 === 0 ? 4 : 3] : null;
    },
    runes > 0 ? (h) => (runeAt(h.x, h.y, runes, 3) ? CYAN[3] : null) : () => null,
    stars ? (h) => ((h.x * 7 + h.y * 11) % 23 === 0 ? CYAN[4] : (h.x * 5 + h.y * 3) % 19 === 0 ? CYAN[2] : null) : () => null,
    (h) => ((h.x + Math.floor(h.y / 2)) % 6 === 0 ? shadeOf(ramp, h.tone - 1) : null),
  ));
  // (cut as a YOKE, MANTLE_YOKE: it ends at the points of his shoulders, his arms free below it, so a lifted arm comes out from
  // under its edge and never through its face; his word of 18 Dec: “His arms are clipping through his smock.  Easy catch you
  // should’ve made”)
  const yk = MANTLE_YOKE.on && len > MANTLE_YOKE.len;
  const foot2 = yk ? add(top, mul(c.u, -MANTLE_YOKE.len)) : foot;
  const hemZ2 = foot2[2];
  c.sc.cone(mm, 'mantle', top, foot2, c.B.shoulderHalf * 0.7 + 1.4, yk ? c.B.shoulderHalf * MANTLE_YOKE.reach : c.B.shoulderHalf + 3.4, 1.0, { tag: 'mantle', cuts: [{ n: DOWN, o: -(hemZ2 + 0.3) }] });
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

/** A spellbook on a chain from the belt: hung at the hip, or floated open beside him (its pages lit) if `open`. */
function chainedBook(c: Ctx, side: number, open: boolean, cover: Ramp, from: V3 | null = null): void {
  const { belly } = c.t;
  const out = mul(c.l, side);
  const a = from ?? add(belly.c, add(mul(out, belly.h[1] * 0.8 + 1.2), add(mul(c.f, belly.h[0] * 0.6 + 1.0), mul(c.u, -belly.h[2] * 0.6))));
  const SA: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  const ST: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0];
  const at = open ? add(a, add(mul(SA, side * 9.0), add(mul(ST, 2.0), [0, 0, 3.5]))) : add(a, add(mul(out, 0.8), add(mul(c.u, -6.5), mul(c.f, 0.8))));
  const ch = c.sc.mat({ ramp: SILVER });
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const p = add(lerp3(a, at, k), [0, 0, -Math.sin(k * Math.PI) * (open ? 2.2 : 0.8)]);
    c.sc.ell(ch, 'chain', p, [mul(c.f, 0.38), mul(c.l, 0.38), mul(c.u, 0.38)], 0.0, { tag: 'link' });
  }
  const cm = c.sc.mat({ ramp: cover, paint: (h) => (h.prim.tag === 'cover' && runeAt(h.x, h.y, 0.9, 9) ? CYAN[3] : null) });
  if (!open) {
    const nrm = norm(add(mul(c.f, 0.75), mul(out, 0.65)));
    const wid = norm(cross(c.u, nrm));
    c.sc.box(cm, 'book', at, [mul(nrm, 0.9), mul(c.u, 2.6), mul(wid, 2.0)], 0.35, 0.1, { tag: 'cover' });
    c.glows.push(add(at, mul(nrm, 1.0)));
    return;
  }
  // open, face up toward the onlooker: two leaves in a shallow V, lit pages, a spark of light rising off them
  // (as the onlooker sees it: its spine up the picture, its pages turned to him)
  const face = norm(add(ST, [0, 0, 0.7]));
  const across = SA;
  for (const sd of [1, -1]) {
    const leaf = add(at, mul(across, sd * 2.8));
    const tiltF = norm(add(face, mul(across, -sd * 0.25)));
    c.sc.box(cm, `leaf${sd > 0 ? 'L' : 'R'}`, add(leaf, mul(tiltF, -0.3)), [mul(across, 2.8), mul(norm(cross(tiltF, across)), 3.5), mul(tiltF, 0.2)], 0.1, 0.0, { tag: 'board' });
    floater(c, leaf, tiltF, norm(cross(across, tiltF)), 2.6, 3.3, IVORY, `page${sd > 0 ? 'L' : 'R'}`, 'page');
  }
  const sp = c.sc.mat({ ramp: CRYSTAL });
  for (let i = 0; i < 3; i++) c.sc.ell(sp, 'spark', add(at, add(mul(face, 1.6 + i * 1.5), mul(across, (i - 1) * 0.6))), [mul(c.f, 0.4 - i * 0.08), mul(c.l, 0.4 - i * 0.08), mul(c.u, 0.4 - i * 0.08)], 0.0, { tag: 'spark' });
  c.glows.push(add(at, mul(face, 1.4)));
}

/** A stole hung from the neck down the front, its two ends worked with runes of cyan light. */
function stole(c: Ctx, ramp: Ramp, len: number): void {
  const sm = c.sc.mat({ ramp, paint: (h) => (runeAt(h.x, h.y, 0.75, 5) ? CYAN[4] : h.p[2] < c.w.s.neck[2] - len + 1.0 ? CYAN[3] : null) });
  for (const sd of [1, -1]) {
    const a = add(c.w.s.neck, add(mul(c.l, sd * 2.0), add(mul(c.f, 1.6), mul(c.u, 0.2))));
    const b = c.t.front(sd * 0.62, c.t.ribs.h[2] * 0.2, 1.9);
    const e = add(b, add(mul(c.u, -(len - 6)), mul(c.f, 0.4)));
    const d1 = norm(sub(b, a));
    c.sc.box(sm, `stole${sd > 0 ? 'L' : 'R'}`, lerp3(a, b, 0.5), [mul(d1, Math.hypot(...sub(b, a)) * 0.5), mul(c.l, 1.1), mul(c.f, 0.25)], 0.1, 0.3, { tag: 'stole' });
    c.sc.box(sm, `stole${sd > 0 ? 'L' : 'R'}`, lerp3(b, e, 0.5), [mul(c.u, Math.hypot(...sub(e, b)) * 0.5), mul(c.l, 1.25), mul(c.f, 0.25)], 0.1, 0.3, { tag: 'stole' });
  }
}

// ---------------------------------------------------------------------------------------------
// Wands that look magical first, still held as six-shooters

const CRYSTAL_W: WandLook = { barrel: CRYSTAL, grip: SILVER, ring: SILVER, len: 7, magic: 'crystal', orbit: 6 };
const BONE_W: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 7, magic: 'bone', orbit: 5 };
const RUNEWOOD_W: WandLook = { barrel: WOOD_L, grip: WOOD, ring: BRASS, len: 7, magic: 'bands', orbit: 5 };
const GLOW_W: WandLook = { barrel: EBONY, grip: IVORY, ring: SILVER, len: 7, magic: 'glow', orbit: 4 };

type Made = { d: Drawn; glows: [number, number][] };

// ---------------------------------------------------------------------------------------------
// The face of an old hexslinger, and what grows on it

/**
 * A patch over one eye (+1 his left, -1 his right), a rune lit on it, its strap running up across the brow to under the hat.
 * Drawn as pixels on the face, as the eyes are (a solid of its own is inked and lit, and at this size reads as a monocle).
 */
function eyePatch(c: Ctx, side: number): void {
  const eye = c.hat(0.92, side * 0.36, 0.1);
  c.sc.mark(eye, '#120c12', 2, 2, side > 0 ? 0 : -1, -1);
  // the strap: from the patch back across the cheekbone to the ear on the same side, and up across the brow
  for (let i = 1; i <= 4; i++) c.sc.mark(c.hat(0.9 - i * 0.14, side * (0.42 + i * 0.13), 0.12 + i * 0.03), '#120c12');
  for (let i = 1; i <= 2; i++) c.sc.mark(c.hat(0.92, side * (0.36 - i * 0.22), 0.14 + i * 0.12), '#120c12');
  c.sc.mark(eye, CYAN[2]);
}

/** A long drooping moustache, its two ends hanging down past the chin. */
function droopTash(c: Ctx, ramp: Ramp): void {
  const bm = c.sc.mat({ ramp, meld: true });
  for (const sd of [1, -1]) {
    c.sc.cone(bm, 'head', c.hat(0.98, sd * 0.06, -0.33), c.hat(0.9, sd * 0.5, -0.46), 0.6, 0.55, 0.3, { tag: 'tash' });
    c.sc.cone(bm, 'head', c.hat(0.9, sd * 0.5, -0.46), c.hat(0.8, sd * 0.56, -1.2), 0.55, 0.28, 0.3, { tag: 'tash' });
  }
}

/** A short pointed beard on the chin (a goatee). */
function goatee(c: Ctx, ramp: Ramp, len = 2.2): void {
  const bm = c.sc.mat({ ramp, meld: true, paint: (h) => ((h.x + h.y) % 3 === 0 ? shadeOf(ramp, h.tone - 1) : null) });
  const chin = c.hat(0.72, 0, -0.78);
  c.sc.cone(bm, 'head', chin, add(chin, add(mul(c.hf, 0.8), mul(c.hu, -len))), 1.3, 0.35, 0.5, { tag: 'beard' });
}

/** Marks on the face, asked of each point by where it is on the head. */
type FaceMark = (on: V3, h: Hit) => string | null;
/** White stubble on the jaw and the chin: a speckle of the hair's colour. */
const stubble = (ramp: Ramp): FaceMark => ([ff, , fu], h) => (ff > 0.25 && fu < -0.32 && h.prim.tag !== 'nose' && (h.x + h.y) % 2 === 0 ? shadeOf(ramp, h.tone - 1) : null);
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
/** Tattoo lines, faintly lit: down from under each eye to the jaw, and one down the chin. */
const tattoo: FaceMark = ([ff, lf, fu]) => {
  if (ff < 0.45) return null;
  if (Math.abs(Math.abs(lf) - 0.38) < 0.07 && fu < -0.04 && fu > -0.62) return CYAN[3];
  if (Math.abs(lf) < 0.06 && fu < -0.62) return CYAN[3];
  return null;
};
const allMarks = (...ms: (FaceMark | undefined)[]): FaceMark => (on, h) => {
  for (const m of ms) {
    const r = m ? m(on, h) : null;
    if (r) return r;
  }
  return null;
};

// ---------------------------------------------------------------------------------------------
// The bone wands, carved four ways

const BONE_RINGS: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 7, magic: 'bone', orbit: 5 };
/**
 * THE TWIN BONE WANDS, plainly bone (his word of 18 Dec, "Wands should look like bone"): pale ivory all through, three tones
 * lit from the upper left, no steel; the grip a bent knuckle-joint of the same bone, a knuckle knob at its butt, the cylinder
 * a smaller knuckle part-way along; longer and thicker, to read against his dark coat; the cyan glow only at the tip.
 */
const BONE_WAND: WandLook = { barrel: IVORY, grip: rampOf('#c8bc98'), ring: rampOf('#d2c6a4'), len: 9, k: 1.2, pommel: 'knuckle', orbit: 5 };
const BONE_SKULL: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 7, magic: 'bone', orbit: 5, pommel: 'skull' };
const BONE_SPINE: WandLook = { barrel: IVORY, grip: WOOD, ring: SILVER, len: 7, orbit: 6, carve: 'vertebra', pommel: 'knuckle' };
const HORN: Ramp = ['#2a1e18', '#4e3a2a', '#8a7454', '#c8b48c', '#efe2c0'];
const BONE_HORN: WandLook = { barrel: HORN, grip: LEATHER_D, ring: BRASS, len: 7, orbit: 5, carve: 'horn', wound: true };
const BONE_SPINE_SKULL: WandLook = { ...BONE_SPINE, pommel: 'skull' };

// ---------------------------------------------------------------------------------------------
// THE HEXSLINGER, one figure with its choices

// ---------------------------------------------------------------------------------------------
// WHAT MOVES BETWEEN ONE FRAME AND THE NEXT, besides the bones

/** The runes' turn round each muzzle (radians), set for the frame being drawn. */
const ANIM = { orbit: 0 };
/** Lights of the moment (sparks, a trail, a flash): where, how wide and how strong their halo is. */
let FXG: [V3, number, number][] = [];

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

const SS_TALL = 59;
const SS_HEAD = 1.06;
/** Rangy and gaunt: long in the leg and the arm, narrow and sloping in the shoulder, flat and thin in the chest, pinched at the waist. */
const SS_SHAPE: Shape = { shoulders: 0.9, chest: 0.8, waist: 0.72, hips: 0.8, depth: 0.86, legs: 1.1, arms: 1.08, trunk: 0.94, limbs: 0.8 };
const SS_BULK = 0.76;
/** The top of his back curled with age (degrees). */
const SS_HUNCH = 8;
const SS_B: Build = buildOf(SS_TALL, HEAD_B * SS_HEAD, SS_SHAPE);
const T = SS_TALL / 57;

/** Seconds a frame. */
const FR = 1 / 30;

const WHITE = rampOf('#d8d4cc');

/** 25-05 as picked: his clothes, his face, his amulet, his wands. */
const LOOK = {
  skin: SKIN_FAIR, duster: '#4a5e94', cape: '#cbc2a8', shirt: '#2a2830', trousers: '#2a2a36', boots: '#1e1a20',
  hat: { ramp: rampOf('#1e1a22'), band: rampOf('#a0a4b4'), brim: 2.3, curl: 0.4, crown: 1.3, kind: 'cattleman', pin: -1, tilt: 12 } as HatLook,
  hair: WHITE, face: scar(-1), amuletR: 2.0, wand: BONE_WAND, capeRunes: 0.3,
};

/** A direction given in the chest's own forward, left and up. */
type Dir = readonly [number, number, number];
const inChest = (c: { f: V3; l: V3; u: V3 }, d: Dir): V3 => norm(add(mul(c.f, d[0]), add(mul(c.l, d[1]), mul(c.u, d[2]))));
const fromChest = (c: { f: V3; l: V3; u: V3 }, v: V3): V3 => [dot3(v, c.f), dot3(v, c.l), dot3(v, c.u)];
const ang = (a: V3, b: V3): number => (Math.acos(Math.max(-1, Math.min(1, dot3(norm(a), norm(b))))) * 180) / Math.PI;
/** Turn `from` toward `to` by the share k (on the great circle between them). */
function slerp(a: V3, b: V3, k: number): V3 {
  const A = norm(a);
  const Bv = norm(b);
  const th = Math.acos(Math.max(-1, Math.min(1, dot3(A, Bv))));
  if (th < 1e-4) return Bv;
  const s0 = Math.sin((1 - k) * th) / Math.sin(th);
  const s1 = Math.sin(k * th) / Math.sin(th);
  return norm(add(mul(A, s0), mul(Bv, s1)));
}
/** A real wrist: the wand turns off the line of the forearm by `cap` degrees at most, however it is asked to point. */
function wristCap(d: V3, want: V3, cap: number): V3 {
  const a = ang(d, want);
  return a <= cap ? norm(want) : slerp(d, want, cap / a);
}

const ease = (u: number): number => {
  const x = Math.max(0, Math.min(1, u));
  return x * x * (3 - 2 * x);
};
/** 0 before a, rising to 1 by b. */
const rise = (t: number, a: number, b: number): number => ease((t - a) / (b - a));
/** A seeded scatter, -1 to 1. */
const rnd = (i: number, j = 0): number => {
  const h = (Math.imul(i + 17, 73856093) ^ Math.imul(j + 3, 19349663)) >>> 0;
  return ((h % 20001) / 10000) - 1;
};

/** A frame of his: the bones, how each wand points (given the chest's frame and the forearm's line), his coat's sway, and the lights of the moment. */
interface Moment {
  pose: Partial<Bones>;
  aimL: (c: Ctx, d: V3) => V3;
  aimR: (c: Ctx, d: V3) => V3;
  sway: V3;
  orbit: number;
  /** How far the near wand may turn off its forearm this frame (degrees). */
  capR?: number;
  /** The right fist rolled round its wand by the wrist (degrees), where it would else be seen end-on. */
  rollR?: number;
  /** The left fist rolled round its wand by the wrist (degrees), the same way (the reload's alone). */
  rollL?: number;
  /** Lights of the moment, drawn once the figure is (with the hands and the wands' tips). */
  fx?: (c: Ctx, at: { hl: Hand; hr: Hand; tipL: V3; tipR: V3 }) => void;
}

/** Each wand's way in a frame (after the wrist's cap), for the measure of where it points against the line to the eye. */
const AIMS: V3[][] = [];
/** The line from him to the game's eye, in his own frame, for each of the two views (art/skeleton.ts `project`: the one way
 * that does not move on the picture, toward the viewer). */
const TO_EYE: Record<'front' | 'back', V3> = { front: norm([1, -1, Math.sqrt(2 / 3)]), back: norm([-1, -1, Math.sqrt(2 / 3)]) };
/** How far each wand turns off its forearm in a frame (degrees): measured, every frame. */
const WRISTS: number[][] = [];
/** What passes through what in a frame, measured (CLIPS): each a name and how deep (figure units). */
const CLIPS: [string, number][][] = [];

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
      if (process.env.FIST_TEST || FIST_MARK) return side === 'L' ? '#ff00ff' : '#00ff00';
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
  const tm = c.sc.mat({ ramp: LOOK.skin, paint: (h) => (process.env.FIST_TEST || FIST_MARK ? (side === 'L' ? '#ff00ff' : '#00ff00') : shadeOf(LOOK.skin, h.tone + 2)) });
  c.sc.ell(tm, piece, add(cc, add(mul(g, -FIST.g * 0.72), add(mul(sx, inner * FIST.s * 1.05), mul(a, 0.4)))), [mul(a, 2.3 * HS + 0.2), mul(g, 1.0 * HS + 0.1), mul(sx, 1.0 * HS + 0.1)], 0.15, { tag: 'thumb' });
  // THE WAND, its grip through the fist: in at the top under the cylinder, out at the bottom with its butt
  // (the grip standing out of the fist at both ends: above it under the cylinder, below it with its butt)
  const hd: Hand = { c: add(cc, mul(g, -FIST.g - 2.0)), d, o, x };
  // (for measuring the fist alone only: FIST_TEST=2 leaves the wand out of the picture, so that what covers a fist is only his body)
  const keep = c.sc;
  if (process.env.FIST_TEST === '2') (c as { sc: Sculpt }).sc = new Sculpt();
  const tip = wandIn(c, hd, a, { ...look, gripLen: 2 * FIST.g + 3.2 }, piece, dn);
  (c as { sc: Sculpt }).sc = keep;
  return { hd: { c: cc, d, o, x }, tip };
}

/** HIM, at one moment. */
function duelist(m: Moment): Made {
  ANIM.orbit = m.orbit;
  FXG = [];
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
  holster(c, 1, LEATHER_D, false, LOOK.wand, true);
  holster(c, -1, LEATHER_D, false, LOOK.wand, true);
  const duster = c.mat(DUSTER, both(sigils(['panel', 'coat'], 0.5, 8), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(DUSTER, h.tone - 1) : null)));
  upperWear(c, duster, 1.0, 'full', 5.2, 0.85);
  tails(c, duster, 24 * (SS_TALL / 57), 4.6, 0.6, 12, m.sway);
  mantle(c, rampOf(LOOK.cape), 7.5, true, LOOK.capeRunes);
  amulet(c, LOOK.amuletR, 'crescent', SILVER, 3.6, 0.2);
  const skin = c.m.skin;
  const fore = (side: 'L' | 'R'): V3 => norm(sub(side === 'L' ? c.w.s.handL : c.w.s.handR, side === 'L' ? c.w.s.elbowL : c.w.s.elbowR));
  const aimL = wristCap(fore('L'), m.aimL(c, fore('L')), 62);
  const gl = gunHand(c, 'L', skin, aimL, LOOK.wand, 'wand', duster, m.rollL ?? 0);
  const hl = gl.hd;
  const tipL = gl.tip;
  const aimR = wristCap(fore('R'), m.aimR(c, fore('R')), m.capR ?? 62);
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
  cowHat(c, LOOK.hat);
  if (m.fx) m.fx(c, { hl, hr, tipL, tipR });
  const out = finish(c);
  FXG = FXG.map(([p, r, a]) => [c.sc.at(p), r, a]);
  return { d: out.d, glows: out.glows };
}

/** A spark of cyan (a solid of its own, lit as the rest are), and its halo. */
function spark(c: Ctx, at: V3, r: number, halo = 2.5, strong = 0.4): void {
  const m = c.m.spark ?? (c.m.spark = c.sc.mat({ ramp: CRYSTAL, paint: (h) => CYAN[Math.min(4, h.tone + 1)] }));
  c.sc.ell(m, 'fx', at, [[r, 0, 0], [0, r, 0], [0, 0, r]], 0.0, { tag: 'spark' });
  if (halo > 0) FXG.push([at, halo, strong]);
}
/** A crackle of lightning from `a` to `b`: a jagged run of sparks. */
function bolt(c: Ctx, a: V3, b: V3, seed: number, n = 5, jag = 0.9): void {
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
// STANDING: THE DANCER COILED AT REST (25-05's crossed arms, wands up past his shoulders), 2.6 s round

const IDLE_LONG = 2.6;
/**
 * His stance: low on soft knees, his left foot before him, his right behind; arms crossed. (Its weight is not set here: it
 * flows from the one foot to the other and back over the round, in idleAt.)
 */
const STAND: Partial<Bones> = {
  yaw: -16, twist: 4, faceTurn: -22, faceUp: 6 + SS_HUNCH * 0.4, hunch: SS_HUNCH,
  px: -0.5 * T, py: -1.2 * T, pz: -1.0 * T, roll: -4, side: 4,
  lfx: 3.8 * T, lfy: 3.6 * T, lft: 20, lk: 18, rfx: -2.6 * T, rfy: -3.0 * T, rft: -16, rk: -10,
  // (the near forearm laid over the far one, a forearm's thickness before it: they cross, they do not pass through)
  lhIn: 0, lhx: 6.2 * T, lhy: -10.6 * T, lhz: -4.2 * T, le: 14,
  rhIn: 0, rhx: 12.8 * T, rhy: 6.2 * T, rhz: -2.6 * T, re: 14,
};
/**
 * The wands as 25-05 holds them, crossed: the near muzzle up past his far shoulder, beside his hat; the far one up and back
 * past his near shoulder (laid back, not toward whoever looks at him, so that it is seen its whole length and not end-on:
 * both wands read, his mark).
 */
const CROSS_L: Dir = [-0.4, -0.45, 1];
const CROSS_R: Dir = [0.15, 0.8, 1];

/**
 * THE WAND WHIRLED (his habit, half gunslinger and half mage): the near wand is drawn out of the cross to his side and
 * whirled twice round in a ring, as a gunslinger spins his pistol, then snapped up by his hat, muzzle to the sky; he tips
 * his head to it as a gunslinger blows the smoke off his barrel, and the smoke off it is the spell's cyan, curling up; then
 * it is laid back in the cross. HIS FIST NEVER LETS GO OF IT (Movement 10): the ring is made by his arm
 * stirring a circle (shoulder and elbow) and his wrist circling with it, the wand never more than 45 degrees off the line of
 * his forearm; the lightning-quick part is the whirl itself, its muzzle smeared in an arc of light behind it.
 */
const SPIN_AXIS: Dir = [0.69, -0.69, -0.21];
const SPIN = { a: 0.86, b: 1.06, c: 1.54, d: 1.64, e: 1.92, f: 2.24 };
const SPIN_TURNS = 2;
function spinFrame(): { A: V3; e1: V3; e2: V3 } {
  const A = norm(SPIN_AXIS as unknown as V3);
  const e1 = norm(sub([0, 0, 1], mul(A, A[2])));
  const e2 = norm(cross(e1, A));
  return { A, e1, e2 };
}
/** The near hand's place (from its shoulder, in the chest's frame) and the wand's way, at a turn `phi` of the whirl. */
function spinAt(phi: number): { h: V3; aim: V3; re: number } {
  const { A, e1, e2 } = spinFrame();
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const round = (k: number): V3 => add(mul(A, Math.cos((k * Math.PI) / 180)), mul(add(mul(e1, Math.cos(phi)), mul(e2, Math.sin(phi))), Math.sin((k * Math.PI) / 180)));
  // the elbow down at his side, a little forward and out; the forearm stirring a small cone round the axis, the wrist
  // circling 45 degrees further: the hand draws a small ring, the wand a wide one
  const elbow = mul(norm([0.3, -0.36, -0.88]), U);
  const fore = round(26);
  return { h: add(elbow, mul(fore, F * 0.98)), aim: round(71), re: 8 };
}
/** The wand snapped up by his hat: his fist at his jaw's height, out past the brim, the muzzle to the sky. */
const POINT_H: V3 = [6.0 * T, -6.5 * T, 7.0 * T];
const POINT_AIM: Dir = [0.22, -0.2, 1];
const POINT_RE = 75;

/** Where the near elbow is (from its shoulder, in the chest's frame) for a pose. */
function elbowOf(q: Partial<Bones>): V3 {
  const s = solve(SS_B, { ...standing(SS_B), ...q } as Posed);
  const fr = { f: s.chest[0], l: s.chest[1], u: s.chest[2] };
  return fromChest(fr, sub(s.elbowR, s.shoulderR));
}
/** The swing of the near elbow (`re`) that puts it nearest `want`, for a pose whose hand is where it is. */
function elbowToward(q: Partial<Bones>, want: V3): number {
  let best = 0;
  let bd = Infinity;
  for (let re = -90; re <= 180; re += 3) {
    const e = elbowOf({ ...q, re });
    const d = Math.hypot(...sub(e, want));
    if (d < bd) [bd, best] = [d, re];
  }
  return best;
}
const ELBOW_UP = elbowOf({ ...STAND, rhx: POINT_H[0], rhy: POINT_H[1], rhz: POINT_H[2], re: POINT_RE });
const ELBOW_CROSS = elbowOf(STAND);

const D2R = Math.PI / 180;
/**
 * A FOOT SET WHERE IT GRIPS: the ankle's place (as the bones take it: lfx, lfy, lfz) for a foot whose toe (or heel) is at
 * `at` on the floor, tipped `p` degrees (toes down +) and turned `tn` degrees. A foot that pivots or peels does it round the
 * point that stays on the floor, and that point does not slide (Movement 8).
 */
function footAt(side: 1 | -1, on: 'toe' | 'heel', at: V3, p: number, tn: number): { x: number; y: number; z: number } {
  const v: V3 = on === 'toe' ? [SS_B.ball, 0, -SS_B.ankle] : [-SS_B.heel, 0, -SS_B.ankle];
  const ca = Math.cos(p * D2R);
  const sa = Math.sin(p * D2R);
  const vy: V3 = [v[0] * ca + v[2] * sa, 0, -v[0] * sa + v[2] * ca];
  const ank = sub(at, [vy[0] * Math.cos(tn * D2R), vy[0] * Math.sin(tn * D2R), vy[2]]);
  return { x: ank[0], y: ank[1] - side * SS_B.stance, z: ank[2] - SS_B.ankle };
}
/** Where a flat foot's toe (or heel) is, for an ankle set at x, y (as the bones take them) and turned `tn`. */
function flatAt(side: 1 | -1, on: 'toe' | 'heel', x: number, y: number, tn: number): V3 {
  const d = on === 'toe' ? SS_B.ball : -SS_B.heel;
  return [x + d * Math.cos(tn * D2R), side * SS_B.stance + y + d * Math.sin(tn * D2R), 0];
}

/** The breath: in (1) and out (-1), twice a round. */
const breath = (t: number): number => Math.sin((2 * Math.PI * 2 * t) / IDLE_LONG);

function idleAt(t: number): Moment {
  const b = breath(t);
  const pose: Partial<Bones> = { ...STAND };
  // HE BREATHES: his chest lifts and his shoulders rise on the breath in, sink on the breath out; his arms go with his chest
  pose.bend = -1.4 * b;
  pose.shrug = 0.05 + 0.05 * b;
  pose.pz = (STAND.pz as number) + 0.22 * T * b;
  pose.faceUp = (STAND.faceUp as number) + 0.9 * b;
  // HIS EYES on whoever faces him: a slow look along the street and back, before the whirl
  pose.faceTurn = -22 + 10 * (rise(t, 0.12, 0.42) - rise(t, 0.58, 0.86));
  pose.faceTilt = 3 * (rise(t, 0.12, 0.42) - rise(t, 0.58, 0.86));
  // ... and tipped to the muzzle held up by his hat, as a gunslinger blows the smoke off his barrel
  const blow = rise(t, SPIN.c + 0.04, SPIN.d + 0.1) - rise(t, SPIN.e - 0.06, SPIN.f - 0.04);
  pose.faceTurn -= 12 * blow;
  pose.faceTilt += 7 * blow;
  pose.faceUp = (pose.faceUp as number) + 4 * blow;
  // HIS WEIGHT FLOWS FROM FOOT TO FOOT, a dancer's at rest: over his front foot at the round's start, rolled back over his
  // rear one as he draws and whirls (coiled there), and forward again as the wand goes home; passing between, he sinks a
  // little on his knees. Its hips and shoulders go with it: the hip over the foot that bears him, the chest turned to it.
  const W = (2 * Math.PI * t) / IDLE_LONG;
  const fw = 0.5 + 0.5 * Math.cos(W);
  const draw = rise(t, SPIN.a - 0.1, SPIN.b) - rise(t, SPIN.e, SPIN.f + 0.2);
  pose.twist = (STAND.twist as number) - 7 * draw;
  pose.px = -1.5 * T + 2.3 * T * fw;
  pose.py = -2.3 * T + 2.6 * T * fw;
  pose.pz = (pose.pz as number) - 0.35 * T * Math.sin(W) ** 2;
  pose.roll = -6.5 + 5 * fw;
  pose.yaw = -19 + 5 * fw;
  pose.side = 6.5 - 4 * fw;
  // HIS FEET ARE LIGHT: as his weight goes back, his front foot comes up on its ball and pivots on it, its heel turned out;
  // as it comes forward, the heel of his back foot lifts. Each turns round its ball, which stays where it is on the floor.
  const front = footAt(1, 'toe', flatAt(1, 'toe', STAND.lfx as number, STAND.lfy as number, STAND.lft as number), 24 * (1 - fw) ** 1.4, (STAND.lft as number) + 12 * (1 - fw) ** 1.4);
  pose.lfx = front.x;
  pose.lfy = front.y;
  pose.lfz = front.z;
  pose.lfp = 24 * (1 - fw) ** 1.4;
  pose.lft = (STAND.lft as number) + 12 * (1 - fw) ** 1.4;
  const rear = footAt(-1, 'toe', flatAt(-1, 'toe', STAND.rfx as number, STAND.rfy as number, STAND.rft as number), 14 * fw ** 2, STAND.rft as number);
  pose.rfx = rear.x;
  pose.rfy = rear.y;
  pose.rfz = rear.z;
  pose.rfp = 14 * fw ** 2;
  // THE NEAR HAND (his right): out of the cross, the whirl, the point, back into the cross
  const crossH: V3 = [STAND.rhx as number, STAND.rhy as number, STAND.rhz as number];
  let h: V3 = crossH;
  let re = STAND.re as number;
  let aimR: (c: Ctx, d: V3) => V3 = (c) => inChest(c, CROSS_R);
  const s0 = spinAt(0);
  let spinPhi: number | null = null;
  let capR = 62;
  if (t >= SPIN.a && t < SPIN.b) {
    // out of the cross to his side: the hand goes forward round the far forearm, not through it
    const u = ease((t - SPIN.a) / (SPIN.b - SPIN.a));
    const bump = Math.sqrt(Math.max(0, Math.sin(Math.PI * u)));
    h = add(lerp3(crossH, s0.h, u), [3.6 * T * bump, 0, 1.2 * T * bump]);
    re = re + (s0.re - re) * u;
    const ac = (c: Ctx): V3 => slerp(inChest(c, CROSS_R), inChest(c, s0.aim as unknown as Dir), u);
    aimR = ac;
  } else if (t >= SPIN.b && t < SPIN.c) {
    // THE WHIRL: quick from the first frame (a flick), quickest in the middle, caught at the end
    const u = (t - SPIN.b) / (SPIN.c - SPIN.b);
    const k = 0.5 * u + 0.5 * ease(u);
    spinPhi = -2 * Math.PI * SPIN_TURNS * k;
    const sp = spinAt(spinPhi);
    h = sp.h;
    re = sp.re;
    aimR = (c) => inChest(c, sp.aim as unknown as Dir);
    capR = 45;
  } else if (t >= SPIN.c && t < SPIN.e) {
    // snapped up by his hat, and held: the spell's smoke curling up off the muzzle
    const u = ease((t - SPIN.c) / (SPIN.d - SPIN.c));
    h = lerp3(s0.h, POINT_H, u);
    re = s0.re + (POINT_RE - s0.re) * u;
    // (it is stopped hard: the muzzle carries a little past, out, and settles)
    const kick = Math.max(0, Math.sin(Math.PI * Math.min(1, (t - SPIN.d) / 0.16))) * (t > SPIN.d ? 1 : 0);
    aimR = (c) => slerp(inChest(c, s0.aim as unknown as Dir), add(inChest(c, POINT_AIM), mul(c.l, -0.25 * kick)), u);
  } else if (t >= SPIN.e && t < SPIN.f) {
    // and laid back in the cross, round the far forearm
    const u = ease((t - SPIN.e) / (SPIN.f - SPIN.e));
    // (it comes in to lie on the far forearm from in front, as a forearm is laid on another)
    // (a curve: down and out before him first, then in across the front of the far forearm onto it)
    const ctl: V3 = [17 * T, -3 * T, 1 * T];
    h = add(add(mul(POINT_H, (1 - u) * (1 - u)), mul(ctl, 2 * u * (1 - u))), mul(crossH, u * u));
    // (the elbow kept on his own side all the way, going straight from where it was to where it lies in the cross: it is
    // never swung in across his chest under the far forearm)
    re = elbowToward({ ...pose, rhx: h[0], rhy: h[1], rhz: h[2] }, lerp3(ELBOW_UP, ELBOW_CROSS, u));
    aimR = (c) => slerp(add(inChest(c, POINT_AIM), [0, 0, 0]), inChest(c, CROSS_R), u);
  }
  pose.rhx = h[0];
  pose.rhy = h[1];
  pose.rhz = h[2];
  pose.re = re;
  // THE FAR HAND keeps its wand up in the cross; as the near one whirls, its fingers crackle with cyan
  const aimL = (c: Ctx): V3 => inChest(c, CROSS_L);
  // HIS COAT'S TAIL LIFTS: a breath of the spell's wind off the whirl, under the back of the duster, settling as it ends
  const gust = rise(t, SPIN.b, SPIN.c + 0.06) * (1 - rise(t, SPIN.e - 0.06, IDLE_LONG - 0.08));
  const flut = Math.sin(t * 2 * Math.PI * 3.1) * 0.6 * gust;
  // (and the duster swings after his hips as his weight flows, a beat behind them)
  const sway: V3 = [(-4.2 - flut) * gust * T - 0.5 * T * Math.sin(W - 0.9), (2.6 + flut) * gust * T + 1.5 * T * Math.sin(W - 0.9), (6.4 + 1.4 * flut) * gust * T];
  // the runes round each muzzle wheel steadily, a fifth of a turn a breath; faster as he whirls
  const orbit = ((2 * Math.PI) / 5) * 2 * (t / IDLE_LONG) + 2 * Math.PI * 1 * rise(t, SPIN.b, SPIN.c);
  // THE NEAR FIST ROLLED ROUND ITS WAND, 15 degrees from the draw through the whirl, then 55 the other way as the wand is
  // snapped up by his hat (muzzle to the sky, the grip turned round the barrel), until it is laid back in the cross: seen
  // from behind, the bone barrel no longer lies across the fist's middle (it cut the fist into two or three patches, ruling
  // B, 18 Dec), and in the hold the fist and its thumb are no longer seen lengthways, 8 pixels long (ruling A: none over 7);
  // the wand's own way is not changed
  const holdRoll = 15 * (rise(t, SPIN.a, SPIN.b) - rise(t, SPIN.e, SPIN.f)) - 70 * (rise(t, SPIN.c, SPIN.d) - rise(t, SPIN.e, SPIN.f));
  return {
    pose, aimL, aimR, sway, orbit, capR, rollR: holdRoll,
    fx: (c, at) => {
      // the arc of light behind the whirling muzzle: where its tip was over the last frame and a half
      if (spinPhi !== null) {
        for (let j = 1; j <= 12; j++) {
          const tt = t - j * FR * 0.1;
          if (tt < SPIN.b) break;
          const u = Math.min(1, (tt - SPIN.b) / (SPIN.c - SPIN.b));
          const ph = -2 * Math.PI * SPIN_TURNS * (0.5 * u + 0.5 * ease(u));
          const sp = spinAt(ph);
          const sh = solve(c.B, { ...standing(c.B), ...pose, rhx: sp.h[0], rhy: sp.h[1], rhz: sp.h[2], re: sp.re } as Posed);
          const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] };
          const d = norm(sub(sh.handR, sh.elbowR));
          const aim = wristCap(d, inChest(fr, sp.aim as unknown as Dir), 45);
          const tip = add(add(sh.handR, mul(d, 0.9 * 1.35)), mul(aim, 11.3));
          spark(c, tip, Math.max(0.34, 0.8 - j * 0.04), j % 3 === 1 ? 2.6 : 0, 0.32);
        }
      }
      // THE CATCH: a flash at the muzzle as it is stopped by his hat, a crackle jumping up off it
      if (t >= SPIN.c + FR && t < SPIN.d + 2 * FR) {
        const k = (t - SPIN.c - FR) / (SPIN.d + FR - SPIN.c - FR);
        spark(c, add(at.tipR, [0, 0, 0.8]), 1.0 - 0.4 * k, 7, 0.6);
        bolt(c, add(at.tipR, [0, 0, 1]), add(at.tipR, [1.4 * rnd(5, Math.round(k * 4)), 1.4 * rnd(6, Math.round(k * 4)), 6]), 61 + Math.round(k * 5), 4, 0.9);
      }
      // THE SPELL'S SMOKE OFF THE MUZZLE: wisps of cyan born at its tip while it is held up, each curling up and thinning
      // out over half a second; they stay where they were left as the wand goes back to the cross
      if (t >= SPIN.d - FR && t < SPIN.f + 0.3) {
        const up = solve(c.B, { ...standing(c.B), ...pose, rhx: POINT_H[0], rhy: POINT_H[1], rhz: POINT_H[2], re: POINT_RE } as Posed);
        const fr = { f: up.chest[0], l: up.chest[1], u: up.chest[2] };
        const d = norm(sub(up.handR, up.elbowR));
        const aim = wristCap(d, inChest(fr, POINT_AIM), 62);
        const tip0 = add(add(up.handR, mul(d, 0.9 * 1.35)), mul(aim, 12.0));
        const f = Math.round(t / FR);
        for (let b = Math.round((SPIN.d - FR) / FR); b <= Math.min(f, Math.round(SPIN.e / FR)); b++) {
          const age = (f - b) * FR;
          const life = 0.5;
          if (age > life * 0.82) continue;
          const k = age / life;
          for (let i = 0; i < 2; i++) {
            if (rnd(b, 300 + i) < -0.3) continue;
            const sw = rnd(b, 310 + i) * 2.4;
            const p = add(tip0, [sw * k + Math.sin(age * 9 + b) * 0.9 * k, sw * 0.6 * k + Math.cos(age * 7 + b) * 0.9 * k, 0.6 + 9 * k - 2.5 * k * k]);
            spark(c, p, 0.62 - 0.36 * k, i === 0 && k < 0.5 ? 2.2 : 0, 0.28);
          }
        }
      }
      // THE FAR HAND'S FINGERS CRACKLE: little bolts jumping off the knuckles, sparks spat up off them, as the near wand whirls
      const crack = rise(t, SPIN.b - 0.04, SPIN.b + 0.1) * (1 - rise(t, SPIN.e, SPIN.e + 0.16));
      if (crack > 0.05) {
        const f = Math.round(t / FR);
        const kn = add(at.hl.c, add(mul(at.hl.d, 1.2), mul(at.hl.o, 0.6)));
        for (let i = 0; i < 2; i++) {
          if (rnd(f, i + 40) < -0.2) continue;
          const to = add(kn, add(mul(at.hl.d, 1.6 + 1.6 * Math.abs(rnd(f, i))), add(mul(at.hl.o, 1.4 * rnd(f, i + 5)), mul(c.u, 1.0 + 2.2 * Math.abs(rnd(f, i + 7))))));
          bolt(c, kn, to, f * 7 + i, 4, 0.7);
        }
        // sparks spat up off the fingers, each living four frames
        for (let j = 0; j < 4; j++) {
          const born = f - j;
          if (rnd(born, 90) < -0.1) continue;
          const age = j / 4;
          const v: V3 = [rnd(born, 91) * 1.5, rnd(born, 92) * 1.5, 2.6 + rnd(born, 93)];
          spark(c, add(kn, add(mul(v, 0.4 + 1.6 * age), [0, 0, -1.0 * age * age])), 0.42 - 0.08 * j, j === 0 ? 2.2 : 0, 0.3);
        }
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// WALKING: THE GUNSLINGER'S GLIDE, 1.0 s a round (two steps)

const WALK_ROUND = 1.0;
/** A step (figure units): a dancer's, not long; he glides, he does not stride. */
const STEP = 20;
/** How far forward he goes a second, his own measure: the floor under a planted foot goes back as fast (Movement 8). */
const WALK_CARRY = (2 * STEP) / WALK_ROUND;
/** A foot is on the floor this share of the round. */
const ON = 0.6;

/** A foot's toe at `q0` of its round from touching down (forward, across, up) and how the foot is tipped and turned. */
interface Step {
  at: V3;
  p: number;
  tn: number;
  down: boolean;
}

/**
 * A GLIDING FOOT: it is set down toe first, pointed, and lowered onto its heel; it bears him flat; it peels up onto its ball
 * and pivots on it (the heel turned out) as the other takes him; then it is carried through low, the toe pointed and skimming
 * the floor, out round the other ankle, and reached ahead to be set down again. All the while it is down, its toe stays where
 * it is on the floor as he goes over it.
 */
function glideFoot(q0: number, side: 1 | -1): Step {
  const q = ((q0 % 1) + 1) % 1;
  const S = 2 * STEP;
  const A = (S * ON) / 2;
  const y = side * 1.3;
  const tn0 = side * 6;
  if (q < ON) {
    const x = A - S * q;
    let p = 0;
    let tn = tn0;
    if (q < 0.16) p = 16 * (1 - ease(q / 0.16));
    else if (q > ON - 0.24) {
      const k = ease((q - (ON - 0.24)) / 0.24);
      p = 34 * k;
      tn = tn0 + side * 10 * k;
    }
    return { at: [x, y, 0], p, tn, down: true };
  }
  const v = (q - ON) / (1 - ON);
  // (it is lifted before it goes, and comes down onto its toe from above, not skimmed in along the floor: no slide)
  const go = ease((v - 0.08) / 0.8);
  const x = A + S * go - S * q;
  const lift = 1.5 * T * Math.sin(Math.PI * v);
  const p = v < 0.25 ? 34 + 8 * (v / 0.25) : 42 - 26 * ease((v - 0.25) / 0.75);
  const tn = tn0 + side * 10 * (1 - ease(v / 0.5));
  return { at: [x, y + side * 1.6 * Math.sin(Math.PI * v), lift], p, tn, down: false };
}

/** The bones for a foot set as `f` says. */
function footBones(side: 1 | -1, f: Step): Partial<Bones> {
  const a = footAt(side, 'toe', f.at, f.p, f.tn);
  return side === 1 ? { lfx: a.x, lfy: a.y, lfz: a.z, lfp: f.p, lft: f.tn } : { rfx: a.x, rfy: a.y, rfz: a.z, rfp: f.p, rft: f.tn };
}

/** Where a wand's tip is for a pose and the way it is asked to point (as duelist draws it: wandIn, its fist and its reach). */
function tipOf(pose: Partial<Bones>, right: boolean, aim: (c: Ctx, d: V3) => V3): V3 {
  const sh = solve(SS_B, { ...standing(SS_B), ...pose } as Posed);
  const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] } as unknown as Ctx;
  const hand = right ? sh.handR : sh.handL;
  const d = norm(sub(hand, right ? sh.elbowR : sh.elbowL));
  const a = wristCap(d, aim(fr, d), 62);
  return add(add(hand, mul(d, 0.9 * 1.35)), mul(a, 11.3));
}

function walkAt(t: number): Moment {
  const ph = t / WALK_ROUND;
  const W = 2 * Math.PI * ph;
  // (his left foot down from 0 to ON, bearing him most at ON/2; his right half a round after)
  const mid = ON / 2;
  const bear = Math.cos(W - 2 * Math.PI * mid);
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const hang = (U + F) * 0.86;
  const pose: Partial<Bones> = {
    // LOW AND LEVEL: his knees soft, his head carried along as if on a wire; only a breath of a rise over each foot
    px: 0.6 * T, py: 0.9 * T * bear, pz: -2.4 * T + 0.32 * T * Math.cos(2 * W - 4 * Math.PI * mid),
    // HIS HIPS PIVOT with his legs, the forward leg's hip turned forward; his chest turns against them, the wands held on
    // what is before him
    yaw: -14 * Math.cos(W), pitch: 5, roll: 4 * bear,
    twist: 19 * Math.cos(W), bend: 3, side: -2 * bear, hunch: SS_HUNCH, shrug: 0.04,
    faceTurn: -4 * Math.cos(W), faceUp: 5, faceTilt: 1.2 * bear,
    lk: 10, rk: -10,
    ...footBones(1, glideFoot(ph, 1)),
    ...footBones(-1, glideFoot(ph + 0.5, -1)),
  };
  // BOTH WANDS READY: his fists low and forward of his hips, out from him, the muzzles before him, sweeping with his steps
  // (the one out as the other comes in), never still. (The near muzzle is kept a little in toward his middle, not out: out,
  // it would point at whoever looks at him and be seen end-on, a stub; the far one goes out on its side, where it is seen
  // its whole length.)
  const sweep = Math.sin(W - 0.5);
  pose.lhIn = 1;
  pose.lhx = 5.2 * T + 1.2 * T * sweep;
  pose.lhy = 6.4 * T;
  pose.lhz = -hang * 0.7 + 0.5 * T * Math.cos(2 * W);
  pose.le = 30;
  pose.rhIn = 1;
  pose.rhx = 5.2 * T - 1.2 * T * sweep;
  pose.rhy = -6.4 * T;
  pose.rhz = -hang * 0.62 + 0.5 * T * Math.cos(2 * W + 1);
  pose.re = 30;
  const ready = (side: number, k: number) => (c: Ctx): V3 => norm(add(mul(c.f, 0.9), add(mul(c.l, side > 0 ? 0.2 + 0.16 * k : 0.12 + 0.12 * k), mul(c.u, side > 0 ? -0.22 : -0.1))));
  // (the left wrist turned a little in from what it was, so that facing you its fist shows its broad side: the ruling on hands)
  // HIS COAT FLOWS ROUND HIM: back off him as he goes, swung after his hips a beat behind, kicked out by his legs (legPush)
  const sw: V3 = [-1.8 * T - 0.6 * T * Math.cos(2 * W - 4 * Math.PI * mid - 1.2), -2.4 * T * Math.cos(W - 2 * Math.PI * mid - 1.2), 0.8 * T + 0.4 * T * Math.cos(2 * W - 4 * Math.PI * mid - 1.2)];
  // (the near fist rolled 45 degrees on its wand, its grip turned out: from behind, the fist is seen across its knuckles and
  // not only along its narrow side, 4 by 5 or more in every frame, ruling A, 18 Dec)
  return {
    pose, aimL: ready(1, sweep), aimR: ready(-1, -sweep), sway: sw, orbit: ((2 * Math.PI) / 5) * ph, rollR: -45,
    fx: (c) => {
      // HIS SPURS STRIKE CYAN SPARKS as each heel is lowered onto the floor, kicked up and back off the rowel
      const { s } = c.w;
      for (const [side, q0] of [['L', ph], ['R', ph + 0.5]] as const) {
        const q = ((q0 % 1) + 1) % 1 - 0.08;
        if (q < 0 || q > 0.16) continue;
        const heel = side === 'L' ? s.heelL : s.heelR;
        const toe = side === 'L' ? s.toeL : s.toeR;
        const bk = norm(sub(heel, toe));
        const at = add(heel, add(mul(bk, 1.9), [0, 0, 1.3]));
        const age = q / 0.16;
        for (let i = 0; i < 5; i++) {
          const across = norm(cross(bk, [0, 0, 1]));
          const v = add(mul(bk, 2.2 + rnd(i, side === 'L' ? 1 : 2)), add(mul(across, 2.4 * rnd(i, 3)), [0, 0, 2.4 + 1.2 * rnd(i, 4)]));
          spark(c, add(at, add(mul(v, 0.25 + 1.4 * age), [0, 0, -2.6 * age * age])), 0.42 - 0.18 * age, i === 0 && age < 0.5 ? 2.6 : 0, 0.35);
        }
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// RUNNING: SKIMMING LOW OVER THE FLOOR, 14/30 s a round (two steps), at a hero's speed in the game

const RUN_LONG = 14 / 30;
/** A foot is on the floor this share of the round. */
const RUN_ON = 0.3;

/**
 * A RUNNING FOOT: set down on its ball and lowered flat, gripping the floor as the game carries him over it (a hero's speed,
 * 4.6 tiles a second: RUN_CARRY), peeled up onto its ball and driven off it; then flicked up behind, low (he skims, he does
 * not bound), and swung through pointed to be set down again ahead.
 */
function runFoot(q0: number, side: 1 | -1): Step {
  const q = ((q0 % 1) + 1) % 1;
  const S = RUN_CARRY * RUN_LONG;
  const A = (S * RUN_ON) / 2;
  const C = 1.5 * T;
  const y = side * 1.1;
  const tn0 = side * 4;
  if (q < RUN_ON) {
    const x = C + A - S * q;
    let p = 0;
    if (q < 0.08) p = 12 * (1 - ease(q / 0.08));
    else if (q > RUN_ON - 0.12) p = 36 * ease((q - (RUN_ON - 0.12)) / 0.12);
    return { at: [x, y, 0], p, tn: tn0, down: true };
  }
  const v = (q - RUN_ON) / (1 - RUN_ON);
  const D = 0.06;
  const u = Math.max(0, Math.min(1, (v - D) / (1 - 2 * D)));
  const go = ease(u);
  const x = C + A + S * go - S * q;
  const z = 6 * T * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.62)), 0.75);
  const p = v < 0.3 ? 36 + 34 * (v / 0.3) : v < 0.85 ? 70 - 58 * ((v - 0.3) / 0.55) : 12;
  return { at: [x, y + side * 1.4 * Math.sin(Math.PI * v), z], p, tn: tn0, down: false };
}

function runAt(t: number): Moment {
  const ph = t / RUN_LONG;
  const W = 2 * Math.PI * ph;
  const turn = Math.cos(W);
  const mid = RUN_ON / 2;
  const U = SS_B.upperArm;
  const F = SS_B.foreArm;
  const pose: Partial<Bones> = {
    // LOW: his knees deep, leaning into it, his head level; a smooth rise and fall twice a round, lowest as each foot bears him
    px: 0.5 * T, py: 0.5 * T * Math.cos(W - 2 * Math.PI * mid),
    pz: -3.6 * T - 0.7 * T * Math.cos(2 * W - 4 * Math.PI * mid),
    yaw: -11 * turn, pitch: 13, roll: 2.5 * Math.cos(W - 2 * Math.PI * mid),
    twist: 17 * turn, bend: 4 + 1.0 * Math.cos(2 * W), side: 0, hunch: SS_HUNCH * 0.7, shrug: 0.03,
    faceTurn: -3 * turn, faceUp: 10, faceTilt: 0,
    lk: 6, rk: -6,
    ...footBones(1, runFoot(ph, 1)),
    ...footBones(-1, runFoot(ph + 0.5, -1)),
  };
  // BOTH WANDS READY, SWUNG WITH HIS STRIDE: each fist goes forward with the other leg, up before his ribs, and back to his
  // hip, his elbows close; whichever way the arm swings, the wrist keeps the muzzle on what is ahead
  const L = U + F;
  // (back past his hip as a runner's arm goes, so that the forearm swings clear of the coat and is seen from behind)
  const arm = (k: number): [number, number] => [L * (-0.2 + 0.72 * ease(k)), -L * (0.72 - 0.3 * ease(k))];
  const la = arm((1 - turn) / 2);
  const ra = arm((1 + turn) / 2);
  pose.lhIn = 1;
  pose.lhx = la[0];
  // (out from his side as the fist swings back, so that the forearm stays outside the coat's skirt and is seen)
  pose.lhy = 5.0 * T + 2.6 * T * (1 - ease((1 - turn) / 2));
  pose.lhz = la[1];
  pose.le = 26;
  pose.rhIn = 1;
  pose.rhx = ra[0];
  pose.rhy = -5.0 * T - 2.6 * T * (1 - ease((1 + turn) / 2));
  pose.rhz = ra[1];
  pose.re = 26;
  // (the near muzzle a little in toward his middle, so that it is seen its whole length, not end-on)
  const ready = (side: number) => (c: Ctx): V3 => norm(add(mul(c.f, 0.95), add(mul(c.l, side > 0 ? 0.14 : 0.08), mul(c.u, -0.06))));
  // HIS COAT STREAMS OUT BEHIND HIM, lifted on the wind he makes, swung after his hips and fluttering
  const fl = Math.sin(W * 2 + 0.7);
  const sw: V3 = [-7.6 * T - 0.8 * T * fl, -1.8 * T * Math.cos(W - 1.3), 3.0 * T + 0.6 * T * fl];
  const aimL = ready(1);
  const aimR = ready(-1);
  // (the near fist rolled 60 degrees on its wand, its grip turned out: from behind, the fist is seen across its knuckles and
  // not only along its narrow side, 4 by 5 or more in every frame, ruling A, 18 Dec)
  return {
    pose, aimL, aimR, sway: sw, orbit: ((2 * Math.PI) / 5) * 2 * ph, rollR: -60,
    fx: (c) => {
      // THE MUZZLES STREAM CYAN: where each tip was a moment ago, hanging in the air he has left behind (the floor's way
      // back, as fast as he goes), thinning out
      for (let j = 1; j <= 7; j++) {
        const dt = j * FR * 0.5;
        const past = runAt(t - dt).pose;
        for (const right of [false, true]) {
          const tip = tipOf(past, right, right ? aimR : aimL);
          const p = add(tip, [-RUN_CARRY * dt, 0, 0.25 * j]);
          spark(c, p, Math.max(0.36, 0.78 - j * 0.06), j % 2 === 1 ? 3.0 : 0, 0.38);
        }
      }
    },
  };
}


// ---------------------------------------------------------------------------------------------
// HIS FIGHTING (his pick: "Six spell-shots, then reload (Recommended)"; TAP a quick spell-bullet from alternating wands, six
// shots, then a flashy reload that sparks a nova; HOLD fan the hammer, a burst at everything in front; SWIPE a quick-draw roll).
// Moved as a gunslinger's dance: his weight goes to the side that fires, his hips turn with each shot, his feet stay planted
// and grip the floor between the shots (Movement 8).

/** The shooting stance: square to what is before him, low on soft knees, his left foot a little ahead. */
const FIGHT: Partial<Bones> = {
  yaw: -8, twist: 0, bend: 2, side: 0, hunch: SS_HUNCH, shrug: 0.05,
  faceTurn: -2, faceUp: 4, faceTilt: 0,
  px: 0.4 * T, py: 0, pz: -1.8 * T, roll: 0, pitch: 4,
  lfx: 3.2 * T, lfy: 1.6 * T, lft: 10, lk: 14, rfx: -2.8 * T, rfy: -1.4 * T, rft: -12, rk: -12,
};
const ARM_L = SS_B.upperArm + SS_B.foreArm;
/** A hand ready at his hip, the muzzle before him (as he walks); `side` 1 his left hand, -1 his right. */
const readyH = (side: 1 | -1): V3 => [5.2 * T, side * 6.4 * T, -ARM_L * 0.86 * (side > 0 ? 0.7 : 0.62)];
/** A hand thrown out at what is before him, at his shoulder's height, a little in toward his middle. */
const aimedH = (side: 1 | -1): V3 => [ARM_L * 0.86, -side * 1.6 * T, 0.5 * T];
const readyAim = (side: 1 | -1) => (c: Ctx): V3 => norm(add(mul(c.f, 0.9), add(mul(c.l, side > 0 ? 0.34 : 0.12), mul(c.u, side > 0 ? -0.22 : -0.1))));
/** The way a fired muzzle points: straight out before him, a little in toward his middle; tipped up by `kick`. */
const shotAim = (side: 1 | -1, kick: number) => (c: Ctx): V3 => norm(add(mul(c.f, 1), add(mul(c.l, -side * 0.06), mul(c.u, 0.05 + 0.55 * kick))));

/** TAP: six spell-bullets, his left wand and then his right, a fifth of a second each, and a breath to settle. */
const SHOT = 0.2;
const SHOTS = 6;
const TAP_LONG = SHOTS * SHOT + 0.2;
/** Of a shot (u 0 to 1): the arm thrown out by a third, the shot at the third, the kick up to the half, then home. */
const FIRE_U = 1 / 3;
function shotArm(side: 1 | -1, t: number): { h: V3; e: number; kick: number; aimed: number; fired: number } {
  let h = readyH(side);
  let e = 30;
  let kick = 0;
  let aimed = 0;
  let fired = -1;
  for (let s = 0; s < SHOTS; s++) {
    if ((s % 2 === 0 ? 1 : -1) !== side) continue;
    const u = (t - s * SHOT) / SHOT;
    if (u < 0 || u >= 1) continue;
    const up = ease(u / FIRE_U);
    const k = u < FIRE_U ? 0 : u < 0.5 ? ease((u - FIRE_U) / (0.5 - FIRE_U)) : 1 - ease((u - 0.5) / 0.5);
    const home = u < 0.5 ? 0 : ease((u - 0.5) / 0.5);
    const out = add(aimedH(side), [-2.4 * T * k, 0, 1.8 * T * k]);
    h = lerp3(lerp3(readyH(side), out, up), readyH(side), home);
    e = 30 + (8 - 30) * up * (1 - home);
    kick = k;
    aimed = up * (1 - home);
    fired = s;
  }
  return { h, e, kick, aimed, fired };
}
/** Where a bullet fired at shot `s` is `age` seconds after: from the muzzle as it fired, straight out, fast. */
const BULLET_SPEED = 260;
function tapAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  // HIS WEIGHT GOES TO THE SIDE THAT FIRES, the hips and chest turned with it, a dancer's sway between the shots
  const n = Math.min(SHOTS - 1, Math.floor(t / SHOT));
  const sideNow = n % 2 === 0 ? 1 : -1;
  const u = Math.min(1, (t - n * SHOT) / SHOT);
  const settle = rise(t, SHOTS * SHOT - 0.05, TAP_LONG);
  // (a smooth sway: toward the firing side at each shot, through the middle between them)
  const sway = Math.cos(Math.PI * (t / SHOT)) * (1 - settle);
  pose.py = 1.0 * T * sway;
  pose.roll = -3.5 * sway;
  pose.twist = -9 * sway;
  pose.yaw = (FIGHT.yaw as number) - 3 * sway;
  pose.faceTurn = -2 + 6 * sway;
  pose.pz = (FIGHT.pz as number) - 0.3 * T * Math.abs(Math.sin(Math.PI * (t / SHOT)));
  const L = shotArm(1, t);
  const R = shotArm(-1, t);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const aimOf = (side: 1 | -1, a: { kick: number; aimed: number }) => (c: Ctx): V3 => slerp(readyAim(side)(c), shotAim(side, a.kick)(c), a.aimed);
  const aimL = aimOf(1, L);
  const aimR = aimOf(-1, R);
  // (the coat kicked by each shot, a beat behind)
  const sw: V3 = [-1.2 * T - 0.8 * T * Math.max(L.kick, R.kick), 1.6 * T * sway, 0.6 * T];
  void sideNow;
  void u;
  return {
    pose, aimL, aimR, sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      for (let s = 0; s < SHOTS; s++) {
        const side: 1 | -1 = s % 2 === 0 ? 1 : -1;
        const tf = s * SHOT + FIRE_U * SHOT;
        const age = t - tf;
        if (age < -1e-6 || age > 0.12) continue;
        // the muzzle as it fired (where the bullet leaves from, and which way)
        const pf = tapAt(tf).pose;
        const tip = tipOf(pf, side < 0, side > 0 ? aimOf(1, shotArm(1, tf)) : aimOf(-1, shotArm(-1, tf)));
        const sh = solve(SS_B, { ...standing(SS_B), ...pf } as Posed);
        const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] } as unknown as Ctx;
        const dir = shotAim(side, 0)(fr);
        // THE FLASH at the muzzle: a burst of cyan and a ring of the wand's runes thrown off it, the first two frames
        if (age < 2 * FR - 1e-6) {
          const k = age / (2 * FR);
          const now = side > 0 ? at.tipL : at.tipR;
          spark(c, add(now, mul(dir, 1.2)), 1.5 - 0.6 * k, 8 - 3 * k, 0.75);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 2 * Math.PI + s;
            const side2 = norm(cross(dir, [0, 0, 1]));
            const up2 = norm(cross(side2, dir));
            const r = 1.6 + 2.2 * k;
            spark(c, add(add(now, mul(dir, 1.6 + k)), add(mul(side2, Math.cos(a) * r), mul(up2, Math.sin(a) * r))), 0.36, 0, 0.3);
          }
        }
        // THE BULLET: a bolt of cyan with a tail, straight out, too fast to follow for more than a few frames
        const d = 3 + BULLET_SPEED * age;
        for (let j = 0; j < 5; j++) {
          const p = add(tip, mul(dir, d - j * 2.6));
          if (d - j * 2.6 < 2) continue;
          spark(c, p, 0.9 - j * 0.12, j === 0 ? 4 : 0, 0.55);
        }
      }
    },
  };
}

/**
 * THE TAP, REMADE THE RULEBOOK'S WAY (How art is made and approved 11). One tap is one spell-shot; the film is two taps, his
 * left wand and then his right.
 *   THE REAL ACTION: a gunslinger's snap shot thrown like a boxer's cross. The wand is cocked up by his ear, his chest turned
 *   away and his weight sunk on his back foot; then the whole of him is thrown at the mark at once, hips, chest and arm, the
 *   arm straight out at the end like a punch, his weight onto his front foot, and the shot leaves as the arm locks; the
 *   recoil kicks the muzzle up and rocks him back, and he rolls the wand down to his hip as the other hand cocks.
 *   THE REAL TARGET: a straw man on a post before him (TARGET: his chest), the muzzle aimed at it at the strike, the
 *   spell-bullet flying to it and bursting on it, the straw man rocked back by it.
 *   THE KEY POSES, each made on its own first: READY (both wands at his hips, low on soft knees), WIND-UP (cocked by the ear,
 *   turned away, sunk back), STRIKE (one frame: thrown out, smeared), IMPACT (the arm locked, the flash, the bullet away),
 *   FOLLOW-THROUGH (the muzzle kicked up, rocked back), RECOVER (the wand rolled down to the hip).
 *   HARD LIMITS: his feet do not move (they are the stance's own, in the floor's frame); his bones are measured every frame
 *   (limitsOf); the wand is fixed in the fist and turns only as the wrist does, within its cap.
 */
/** The straw man's chest: before him on his line of aim, at his chest's height (figure units, from the floor under him). */
const TARGET: V3 = [66 * T, -9.5 * T, 44 * T];
/** When each tap's poses fall (seconds from the start of that tap). */
const TK = { ready: 0.0, cock: 0.31, strike: 0.333, impact: 0.35, kick: 0.433, recover: 0.7 };
/** The second tap starts as the first is rolled home. */
const TAP2_AT = 0.5;
const TAP2_LONG = TAP2_AT + TK.recover + 0.2;
/** A wand cocked up by the ear: from its shoulder, up, a little back and in. */
// (the right one higher: from behind, his right side is the far one, and the fist must show over his shoulder)
const cockedH = (side: 1 | -1): V3 => [side > 0 ? -0.6 * T : -3.0 * T, side * (side > 0 ? 10.5 : 13.5) * T, ARM_L * (side > 0 ? 0.2 : 0.3)];
/** The arm thrown out at the straw man, from its own shoulder (the shoulder itself carried forward by the turn). */
const thrownH = (side: 1 | -1): V3 => [ARM_L * 0.98, (ARM_L * 0.98 * (TARGET[1] - side * 5 * T)) / TARGET[0], 0.8 * T];
/** The muzzle kicked: up and back off the thrown arm, the elbow giving. */
const kickedH = (side: 1 | -1): V3 => add(thrownH(side), [-4.2 * T, side * 0.4 * T, 4.6 * T]);
/** How far along one tap is, its parts named: 'pre' before it, then each part with its own 0 to 1. */
function tapPart(u: number): { part: 'pre' | 'cock' | 'strike' | 'kick' | 'recover' | 'done'; k: number } {
  if (u < 0) return { part: 'pre', k: 0 };
  if (u < TK.cock) return { part: 'cock', k: u / TK.cock };
  if (u < TK.impact) return { part: 'strike', k: (u - TK.cock) / (TK.impact - TK.cock) };
  if (u < TK.kick) return { part: 'kick', k: (u - TK.impact) / (TK.kick - TK.impact) };
  if (u < TK.recover) return { part: 'recover', k: (u - TK.kick) / (TK.recover - TK.kick) };
  return { part: 'done', k: 1 };
}
/** One hand through its tap: where it is (from its shoulder), its elbow's swing, and how the wand points. */
function tapArm(side: 1 | -1, u: number): { h: V3; e: number; aim: 'ready' | 'cock' | 'target' | 'kick'; mix: number; to: 'ready' | 'cock' | 'target' | 'kick' } {
  const { part, k } = tapPart(u);
  switch (part) {
    case 'pre':
    case 'done':
      return { h: readyH(side), e: 30, aim: 'ready', mix: 0, to: 'ready' };
    case 'cock': {
      // (drawn up from the hip in an arc out to the side, the elbow lifting high: a big, slow wind-up)
      const a = ease(k);
      const mid = add(lerp3(readyH(side), cockedH(side), 0.5), [-2.0 * T, side * 4.0 * T, 0]);
      const h = lerp3(lerp3(readyH(side), mid, a), lerp3(mid, cockedH(side), a), a);
      return { h, e: 30 + 45 * a, aim: 'ready', mix: a, to: 'cock' };
    }
    case 'strike':
      // (one frame: thrown out)
      return { h: lerp3(cockedH(side), thrownH(side), 0.7 + 0.3 * k), e: 18, aim: 'cock', mix: 0.85, to: 'target' };
    case 'kick': {
      const a = ease(k);
      return { h: lerp3(thrownH(side), kickedH(side), a), e: 12 + 14 * a, aim: 'target', mix: a, to: 'kick' };
    }
    case 'recover': {
      // (rolled down and in to the hip, slow: the wind-down as big as the wind-up)
      const a = ease(k);
      const mid = add(lerp3(kickedH(side), readyH(side), 0.5), [2.0 * T, side * 3.0 * T, -2.0 * T]);
      const h = lerp3(lerp3(kickedH(side), mid, a), lerp3(mid, readyH(side), a), a);
      return { h, e: 26 + 4 * a, aim: 'kick', mix: a, to: 'ready' };
    }
  }
}
/** The ways a wand points, given the frame of the chest and where the hand is (from tapArm's names). */
function tapAim(name: 'ready' | 'cock' | 'target' | 'kick', side: 1 | -1, c: Ctx): V3 {
  if (name === 'ready') return readyAim(side)(c);
  if (name === 'cock') return norm(add(mul(c.u, 1), add(mul(c.f, -0.35), mul(c.l, side * 0.15))));
  const hand = side > 0 ? c.w.s.handL : c.w.s.handR;
  const at = norm(sub(TARGET, hand));
  if (name === 'target') return at;
  return norm(add(at, mul(c.u, 1.05)));
}
/** The body through one tap of `side`: [how far turned away (+1) or thrown through (-1), sunk, thrown forward]. */
function tapBody(u: number): { turn: number; sink: number; thrust: number } {
  const { part, k } = tapPart(u);
  const a = ease(k);
  switch (part) {
    case 'pre': case 'done': return { turn: 0, sink: 0, thrust: 0 };
    case 'cock': return { turn: a, sink: a, thrust: -a };
    case 'strike': return { turn: 1 - 1.9 * k, sink: 1 - k, thrust: -1 + 2 * k };
    case 'kick': return { turn: -0.9 + 0.3 * a, sink: 0.3 * a, thrust: 1 - 0.9 * a };
    case 'recover': return { turn: -0.6 * (1 - a), sink: 0.3 * (1 - a), thrust: 0.1 * (1 - a) };
  }
}
function tap2At(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const uL = t;
  const uR = t - TAP2_AT;
  // (the body follows whichever tap is further on; the second takes it over as it cocks)
  const bL = tapBody(uL);
  const bR = tapBody(uR);
  const hand = uR > 0 ? Math.min(1, uR / 0.12) : 0;
  const mixB = (x: number, y: number): number => x * (1 - hand) + y * hand;
  // turn: for the left wand, turned away is the left shoulder back (twist +), thrown through is twist -; mirrored for the right
  const turn = mixB(bL.turn, -bR.turn);
  const sink = mixB(bL.sink, bR.sink);
  const thrust = mixB(bL.thrust, bR.thrust);
  const sideW = mixB(1, -1);
  pose.twist = 32 * turn;
  pose.yaw = (FIGHT.yaw as number) + 6 * turn;
  pose.side = -4 * turn;
  pose.roll = 3 * turn;
  pose.pitch = (FIGHT.pitch as number) + 11 * thrust;
  pose.px = (FIGHT.px as number) + 2.8 * T * thrust;
  pose.py = 1.2 * T * sideW * Math.max(0, -turn) - 0.8 * T * sideW * Math.max(0, turn);
  pose.pz = (FIGHT.pz as number) - 2.4 * T * sink - 0.6 * T * Math.max(0, thrust);
  // (his eyes on the straw man all through: the head turned back against the chest's turn)
  pose.faceTurn = -2 - 26 * turn;
  pose.faceUp = 4 - 4 * thrust;
  const L = tapArm(1, uL);
  const R = tapArm(-1, uR);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const aimOf = (side: 1 | -1, a: ReturnType<typeof tapArm>) => (c: Ctx): V3 => slerp(tapAim(a.aim, side, c), tapAim(a.to, side, c), a.mix);
  const kick = Math.max(tapPart(uL).part === 'kick' ? 1 - tapPart(uL).k : 0, tapPart(uR).part === 'kick' ? 1 - tapPart(uR).k : 0);
  // (the coat thrown forward by the throw, flung back by the kick, then settling)
  const sw: V3 = [-1.2 * T + 2.0 * T * thrust - 1.6 * T * kick, -1.4 * T * turn, 0.6 * T + 0.8 * T * Math.abs(thrust)];
  return {
    pose, aimL: aimOf(1, L), aimR: aimOf(-1, R), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      for (const [side, u0] of [[1, uL], [-1, uR]] as [1 | -1, number][]) {
        const { part } = tapPart(u0);
        const tip = side > 0 ? at.tipL : at.tipR;
        // THE STRIKE: a flash of a frame, the wand smeared along the arc it is thrown through, speed lines behind it
        if (part === 'strike') {
          const cocked = tipOf(tap2At(t - (u0 - TK.cock) - 0.001).pose, side < 0, (fr) => tapAim('cock', side, fr));
          for (let j = 0; j <= 22; j++) {
            const k = j / 22;
            const p = lerp3(tip, cocked, k);
            // (the arc bowed up: the wand came over the top; a smear, close-set so that it reads as one stroke)
            const q = add(p, [0, 0, Math.sin(Math.PI * k) * 4.5 * T]);
            spark(c, q, Math.max(0.3, 0.95 - k * 0.6), j % 6 === 0 ? 3.0 : 0, 0.45 - k * 0.3);
          }
        }
        // THE SHOT: fired as the arm locks (impact), flying to the straw man in two frames
        const age = u0 - TK.impact;
        if (age >= -1e-6 && age < 0.2) {
          const tf = t - age;
          const pf = tap2At(tf).pose;
          const sh = solve(SS_B, { ...standing(SS_B), ...pf } as Posed);
          const handF = side > 0 ? sh.handL : sh.handR;
          const dir0 = norm(sub(TARGET, handF));
          const tip0 = add(add(handF, mul(norm(sub(handF, side > 0 ? sh.elbowL : sh.elbowR)), 1.2)), mul(dir0, 11.3));
          const far = Math.hypot(...sub(TARGET, tip0));
          const dir = norm(sub(TARGET, tip0));
          // the flash at the muzzle, big: a burst and a ring of runes, three frames
          if (age < 3 * FR - 1e-6) {
            const k = age / (3 * FR);
            spark(c, add(tip, mul(dir, 1.4)), 2.3 - 1.0 * k, 11 - 4 * k, 0.85);
            const s2 = norm(cross(dir, [0, 0, 1]));
            const u2 = norm(cross(s2, dir));
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * 2 * Math.PI + side;
              const r = 2.0 + 3.4 * k;
              spark(c, add(add(tip, mul(dir, 1.8 + 1.5 * k)), add(mul(s2, Math.cos(a) * r), mul(u2, Math.sin(a) * r))), 0.45, 0, 0.3);
            }
          }
          // the bullet: a bolt with a long tail, crossing to the straw man in two frames (too quick to follow)
          const d = Math.min(far, 4 + far * (age / (2 * FR)));
          if (d < far - 0.5) {
            // (a streak, not beads: the head a hard point, its tail thinning out behind it, and speed lines beside it)
            const s3 = norm(cross(dir, [0, 0, 1]));
            for (let j = 0; j < 18; j++) {
              const dd = d - j * 1.1;
              if (dd < 2) continue;
              spark(c, add(tip0, mul(dir, dd)), Math.max(0.3, 1.05 - j * 0.045), j === 0 ? 5 : 0, 0.6);
              if (j > 3 && j % 4 === 0) for (const sd of [1, -1]) spark(c, add(add(tip0, mul(dir, dd - 1)), mul(s3, sd * 2.2)), 0.3, 0, 0.2);
            }
          } else {
            // ITS BURST ON THE STRAW MAN: a splash of cyan thrown out of him, falling, four frames
            const ah = age - (2 * FR);
            const k = Math.max(0, ah) / (5 * FR);
            if (k < 1) {
              // (a hard white-hot point, and rays of sparks thrown out of it, each a streak that thins as it flies and falls)
              spark(c, sub(TARGET, mul(dir, 1.5)), 0.8 * (1 - k) + 0.3, 5 * (1 - k), 0.7);
              for (let i = 0; i < 9; i++) {
                const a = rnd(i, side) * Math.PI;
                const out = norm(add(mul(dir, -0.6 - 0.4 * Math.abs(rnd(i, 7))), [0, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + 0.3]));
                for (let j = 0; j < 4; j++) {
                  const r = 2 + 11 * k - j * (1.2 + 2 * k);
                  if (r < 1.5) continue;
                  spark(c, add(sub(TARGET, mul(dir, 1.5)), add(mul(out, r), [0, 0, -6 * k * k])), Math.max(0.25, 0.55 * (1 - k) - j * 0.08), 0, 0.3);
                }
              }
            }
          }
        }
      }
    },
  };
}
/**
 * THE TAP, MADE AGAIN AS A REVOLVER'S SHOT (the dispatcher, 18 Dec, 10:57: "the wands are FIRED, levelled like revolvers,
 * never thrown"). One tap, one shot; the film is two, left then right, rolling into each other without a dead stop: that
 * rolling rhythm is the gunslinger's dance.
 *   READY: the wands low at his hips, loose, thumbs on the hammers.
 *   WIND-UP, THE DRAW (0.333 s): his weight sinks and his chest turns side-on behind the wand first, the coat swinging the
 *   other way; then the firing hand snaps up from the hip to the level, at the straw man's chest; the thumb hauls the hammer
 *   back and cyan gathers at the tip (the tell).
 *   STRIKE (one frame): the flash at the tip, the spell-bullet away at the straw man's chest.
 *   FOLLOW-THROUGH, THE RECOIL (0.32 s): the wand kicks up and back hard, the forearm thrown up from the elbow, the shoulder
 *   rocked back, his heel driven down, the coat and the hat's brim jolted, cyan smoke curling off the tip; the straw man rocks.
 *   RECOVER: the wand rolls down to the hip as the other hand is already drawing.
 */
const TK3 = { draw: 1 / 3, follow: 1 / 3 + 0.32, home: 1 / 3 + 0.32 + 0.3 };
/** The second shot's draw starts as the first's recoil is spent. */
const TAP3_AT = 0.5;
const TAP3_LONG = TAP3_AT + TK3.home + 0.12;
/** The wand levelled at the straw man, from its own shoulder: the arm all but straight, at his shoulder's height. */
const levelH = (side: 1 | -1): V3 => [ARM_L * 0.9, (ARM_L * 0.9 * (TARGET[1] - side * 5 * T)) / TARGET[0], 1.0 * T];
/** Kicked: up and back off the level, a little out, the elbow giving (never up before his face). */
const kickH = (side: 1 | -1): V3 => add(levelH(side), [-4.2 * T, side * 3.4 * T, 2.8 * T]);
type Aim3 = 'ready' | 'level' | 'kick';
function part3(u: number): { part: 'pre' | 'draw' | 'follow' | 'home' | 'done'; k: number } {
  if (u < 0) return { part: 'pre', k: 0 };
  if (u < TK3.draw) return { part: 'draw', k: u / TK3.draw };
  if (u < TK3.follow) return { part: 'follow', k: (u - TK3.draw) / (TK3.follow - TK3.draw) };
  if (u < TK3.home) return { part: 'home', k: (u - TK3.follow) / (TK3.home - TK3.follow) };
  return { part: 'done', k: 1 };
}
/**
 * AT REST, AS A REAL MAN HOLDS A PISTOL READY (his word of 18 Dec: "I think you put things at weird angles so that the player
 * will be able to see them clearly but it's not natural"): the upper arm hangs by his side, the elbow bent, and the forearm
 * and the wand one straight line at the straw man; the wrist straight. From its own shoulder (the stance's): the elbow straight
 * down a little forward of the shoulder, the fist a forearm's length from it along the line to the straw man's chest.
 */
const REST_CACHE: Record<number, V3> = {};
function restH(side: 1 | -1): V3 {
  if (REST_CACHE[side]) return REST_CACHE[side];
  const sk = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed);
  const sh = side > 0 ? sk.shoulderL : sk.shoulderR;
  const el = add(sh, [0.12 * SS_B.upperArm, side * 0.1 * SS_B.upperArm, -0.98 * SS_B.upperArm]);
  let h = sub(add(el, mul(norm(sub(TARGET, el)), SS_B.foreArm)), sh);
  // (worked to the elbow the body itself solves: the fist set a forearm's length from that elbow along the line to the mark)
  for (let it = 0; it < 12; it++) {
    const q: Partial<Bones> = { ...FIGHT };
    if (side > 0) { q.lhIn = 1; [q.lhx, q.lhy, q.lhz] = h; q.le = 30; } else { q.rhIn = 1; [q.rhx, q.rhy, q.rhz] = h; q.re = 30; }
    const k2 = solve(SS_B, { ...standing(SS_B), ...q } as Posed);
    const e2 = side > 0 ? k2.elbowL : k2.elbowR;
    const s2 = side > 0 ? k2.shoulderL : k2.shoulderR;
    const want = sub(add(e2, mul(norm(sub(TARGET, e2)), SS_B.foreArm)), s2);
    h = lerp3(h, want, 0.6);
  }
  return (REST_CACHE[side] = h);
}
function arm3(side: 1 | -1, u: number): { h: V3; e: number; from: Aim3; to: Aim3; mix: number } {
  const { part, k } = part3(u);
  if (part === 'pre' || part === 'done') return { h: restH(side), e: 30, from: 'ready', to: 'ready', mix: 0 };
  if (part === 'draw') {
    // the body goes first; the hand stays at the hip, then SNAPS up to the level in the last frames
    const a = Math.pow(Math.max(0, Math.min(1, (k - 0.4) / 0.6)), 1.6);
    const sn = a * a * (3 - 2 * a);
    // (the wrist begins to turn the muzzle toward the straw man from the draw's first frame, as the thumb hauls the hammer)
    return { h: lerp3(restH(side), levelH(side), sn), e: 30 - 18 * sn, from: 'ready', to: 'level', mix: Math.max(sn, 0.6 * ease(k / 0.4)) };
  }
  if (part === 'follow') {
    // the recoil: up and back at once (the first two frames), then held a moment and easing
    const a = Math.min(1, k / 0.22);
    const kick = (1 - Math.pow(1 - a, 3)) * (1 - 0.35 * ease((k - 0.3) / 0.7));
    return { h: lerp3(levelH(side), kickH(side), kick), e: 12 + 22 * kick, from: 'level', to: 'kick', mix: kick };
  }
  // home: rolled down to the hip
  const a = ease(k);
  const from = lerp3(levelH(side), kickH(side), 0.65);
  const mid = add(lerp3(from, restH(side), 0.5), [1.5 * T, side * 2.5 * T, -1.0 * T]);
  return { h: lerp3(lerp3(from, mid, a), lerp3(mid, restH(side), a), a), e: 26 + 4 * a, from: 'kick', to: 'ready', mix: a };
}
function aim3(name: Aim3, side: 1 | -1, c: Ctx): V3 {
  // (at the hip, the right wrist turned a little out, so that from behind the fist shows its broad side and not its edge)
  // (at the hips the muzzles point out to his sides and a little down, not at the eye: a wand pointing at the eye covers its
  // fist and leaves loose skin pixels showing round it; the second checker's ruling-B fault, 18 Dec)
  // (his word of 18 Dec: "His right hand pistol sticks out to the side instead of forward at the beginning and end of the
  // animation": at rest both wands are levelled forward at the straw man he faces, a little low; never out to his side)
  // (at rest the wrist is straight: the wand runs on along the forearm, which itself points at the straw man)
  if (name === 'ready') {
    const hand = side > 0 ? c.w.s.handL : c.w.s.handR;
    const elbow = side > 0 ? c.w.s.elbowL : c.w.s.elbowR;
    return norm(sub(hand, elbow));
  }
  const hand = side > 0 ? c.w.s.handL : c.w.s.handR;
  const at = norm(sub(TARGET, hand));
  if (name === 'level') return at;
  // (kicked: up, and rolled a little out with the wrist, the fist's broad side to the eye)
  return norm(add(at, add(mul(c.u, 1.0), mul(c.l, side < 0 ? 0.45 : -0.16))));
}
/** The body through one shot: side-on (0 to 1), sunk, leaning in (+) or rocked back (-), the kick's jolt. */
function body3(u: number): { side: number; sink: number; lean: number; jolt: number } {
  const { part, k } = part3(u);
  if (part === 'pre' || part === 'done') return { side: 0, sink: 0, lean: 0, jolt: 0 };
  if (part === 'draw') {
    const a = ease(Math.min(1, k / 0.75));
    return { side: a, sink: a, lean: 0.6 * a, jolt: 0 };
  }
  if (part === 'follow') {
    const j = Math.min(1, k / 0.15) * (1 - ease((k - 0.15) / 0.85));
    return { side: 1 - 0.15 * ease(k), sink: 1 + 0.35 * j, lean: 0.6 - 1.6 * j - 0.3 * ease(k), jolt: j };
  }
  const a = ease(k);
  return { side: 0.85 * (1 - a), sink: (1 - a), lean: 0.3 * (1 - a) - 0.3 * (1 - a), jolt: 0 };
}
function tap3At(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const uL = t;
  const uR = t - TAP3_AT;
  const bL = body3(uL);
  const bR = body3(uR);
  // (the body passes from the first shot to the second as the second draw begins: no dead stop between them)
  const hand = uR > 0 ? ease(Math.min(1, uR / 0.14)) : 0;
  const mix = (x: number, y: number): number => x * (1 - hand) + y * hand;
  // side-on: for the left wand, his left shoulder to the straw man (twist -); for the right, his right (twist +)
  const turn = mix(-bL.side, bR.side);
  const sink = mix(bL.sink, bR.sink);
  const lean = mix(bL.lean, bR.lean);
  const jolt = Math.max(bL.jolt, bR.jolt);
  const sideW = mix(1, -1);
  pose.twist = 44 * turn;
  pose.yaw = (FIGHT.yaw as number) + 10 * turn;
  pose.side = 3 * turn;
  pose.roll = -2.5 * turn;
  pose.pitch = (FIGHT.pitch as number) + 7 * lean;
  pose.px = (FIGHT.px as number) + 1.4 * T * lean;
  pose.py = 1.1 * T * sideW * Math.abs(turn);
  pose.pz = (FIGHT.pz as number) - 2.6 * T * sink;
  // his eyes on the straw man over the wand; the hat's brim jolted up by the kick
  pose.faceTurn = -2 - 30 * turn;
  pose.faceUp = 4 + 9 * jolt;
  const L = arm3(1, uL);
  const R = arm3(-1, uR);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const aimOf = (side: 1 | -1, a: ReturnType<typeof arm3>) => (c: Ctx): V3 => slerp(aim3(a.from, side, c), aim3(a.to, side, c), a.mix);
  // (the coat swung the other way as he turns, thrown back and jolted by each kick, settling)
  const sw: V3 = [-1.2 * T - 2.2 * T * jolt + 0.8 * T * lean, -2.0 * T * turn, 0.6 * T + 1.4 * T * jolt];
  return {
    pose, aimL: aimOf(1, L), aimR: aimOf(-1, R), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      for (const [side, u0] of [[1, uL], [-1, uR]] as [1 | -1, number][]) {
        const tip = side > 0 ? at.tipL : at.tipR;
        const { part, k } = part3(u0);
        // THE TELL: cyan drawn in to the tip as the hammer comes back, a point growing there
        if (part === 'draw' && k > 0.45) {
          const g = (k - 0.45) / 0.55;
          spark(c, tip, 0.35 + 0.65 * g, 2 + 3 * g, 0.5);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * 2 * Math.PI + 4 * g + side;
            const r = 6 * (1 - g) + 0.8;
            spark(c, add(tip, [0, Math.cos(a) * r, Math.sin(a) * r]), 0.32, 0, 0.25);
          }
        }
        const age = u0 - TK3.draw;
        if (age < -1e-6 || age > 0.62) continue;
        const pf = tap3At(t - age).pose;
        const sh = solve(SS_B, { ...standing(SS_B), ...pf } as Posed);
        const handF = side > 0 ? sh.handL : sh.handR;
        const dir0 = norm(sub(TARGET, handF));
        const tip0 = add(handF, mul(dir0, 12));
        const far = Math.hypot(...sub(TARGET, tip0));
        const dir = norm(sub(TARGET, tip0));
        // THE FLASH, the strike's frame and two after: a white-hot point, a ring of runes blown out of the muzzle
        if (age < 3 * FR - 1e-6) {
          const q = age / (3 * FR);
          spark(c, add(tip, mul(dir, 1.4)), 2.2 - 1.1 * q, 11 - 5 * q, 0.85);
          const s2 = norm(cross(dir, [0, 0, 1]));
          const u2 = norm(cross(s2, dir));
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * 2 * Math.PI + side;
            const r = 2.2 + 3.6 * q;
            spark(c, add(add(tip, mul(dir, 1.8 + 1.6 * q)), add(mul(s2, Math.cos(a) * r), mul(u2, Math.sin(a) * r))), 0.45, 0, 0.3);
          }
        }
        // THE SMOKE: cyan curling up off the tip after the kick, drifting and thinning
        if (age > FR && age < 0.6) {
          for (let i = 0; i < 5; i++) {
            const a2 = age - i * 0.05;
            if (a2 < 0) continue;
            const p = add(tip, [Math.sin(a2 * 14 + i) * 1.6, Math.cos(a2 * 11 + i) * 1.2, 2 + a2 * 22]);
            spark(c, p, Math.max(0.25, 0.6 - a2 * 0.8), 0, 0.2);
          }
        }
        // THE BULLET: a streak to the straw man's chest in two frames, then its burst there
        const d = Math.min(far, 4 + far * (age / (2 * FR)));
        if (d < far - 0.5) {
          const s3 = norm(cross(dir, [0, 0, 1]));
          for (let j = 0; j < 18; j++) {
            const dd = d - j * 1.1;
            if (dd < 2) continue;
            spark(c, add(tip0, mul(dir, dd)), Math.max(0.3, 1.05 - j * 0.045), j === 0 ? 5 : 0, 0.6);
            if (j > 3 && j % 4 === 0) for (const sd of [1, -1]) spark(c, add(add(tip0, mul(dir, dd - 1)), mul(s3, sd * 2.2)), 0.3, 0, 0.2);
          }
        } else {
          const kk = Math.max(0, age - 2 * FR) / (5 * FR);
          if (kk < 1) {
            spark(c, sub(TARGET, mul(dir, 1.5)), 0.8 * (1 - kk) + 0.3, 5 * (1 - kk), 0.7);
            for (let i = 0; i < 9; i++) {
              const a = rnd(i, side) * Math.PI;
              const out = norm(add(mul(dir, -0.6 - 0.4 * Math.abs(rnd(i, 7))), [0, Math.cos(a) * 0.9, Math.sin(a) * 0.9 + 0.3]));
              for (let j = 0; j < 4; j++) {
                const r = 2 + 11 * kk - j * (1.2 + 2 * kk);
                if (r < 1.5) continue;
                spark(c, add(sub(TARGET, mul(dir, 1.5)), add(mul(out, r), [0, 0, -6 * kk * kk])), Math.max(0.25, 0.55 * (1 - kk) - j * 0.08), 0, 0.3);
              }
            }
          }
        }
      }
    },
  };
}
/** How far the straw man is rocked back at `t` (0 to 1): struck at each bullet's arrival, swinging back and settling. */
function strawRock(t: number): number {
  let r = 0;
  for (const u0 of [t, t - TAP3_AT]) {
    const a = u0 - TK3.draw - 2 * FR;
    if (a < 0) continue;
    r += Math.exp(-a * 7) * Math.sin(Math.min(Math.PI / 2, a * 40) + Math.max(0, a - 0.04) * 22);
  }
  return r;
}
/** The straw man, a sculpt of his own (no edge of light: he is no friend's): a post, a crossbar, a sack of straw, a head. */
function strawMan(t: number): Drawn {
  const sc = new Sculpt();
  sc.spin = VIEW === 'back' ? 90 : 0;
  const wood = sc.mat({ ramp: rampOf('#6e5034') });
  const straw = sc.mat({ ramp: rampOf('#b49a5c'), paint: (h) => ((h.x * 3 + h.y) % 5 === 0 ? '#7e6a3a' : null) });
  const rope = sc.mat({ ramp: rampOf('#5a4630') });
  const rock = strawRock(t);
  const foot: V3 = [TARGET[0] + 2, TARGET[1], 0];
  const lean: V3 = [2.4 * rock, 0, 0];
  const top = add([TARGET[0] + 2, TARGET[1], TARGET[2] + 9], lean);
  sc.cone(wood, 'post', foot, top, 0.9, 0.75, 0.2);
  const chest = add(TARGET, mul(lean, 0.8));
  sc.cone(wood, 'bar', add(chest, [0, -7, 3]), add(chest, [0, 7, 3]), 0.6, 0.6, 0.2);
  sc.ell(straw, 'sack', chest, [[3.2, 0, 0], [0, 5.0, 0], [0, 0, 7.5]], 0.8);
  sc.ell(straw, 'head', add(chest, [0, 0, 10]), [[2.8, 0, 0], [0, 3.0, 0], [0, 0, 3.4]], 0.6);
  sc.cone(rope, 'rope', add(chest, [0, -4.6, -3]), add(chest, [0, 4.6, -3]), 0.55, 0.55, 0.3);
  sc.cone(rope, 'rope', add(chest, [0, -4.4, 6.5]), add(chest, [0, 4.4, 6.5]), 0.5, 0.5, 0.3);
  return draw(sc, 'front', CV.ax, CV.ay, CV);
}

/**
 * THE RELOAD, after the sixth shot (his pick: "Six spell-shots, then reload", a flashy reload that sparks a nova). The kit's
 * reload is 1.5 s (heroes/spellslinger_class.gd, c0e417b9e) and its nova goes off at its END, as the wands snap full, 2.2
 * tiles round him: so the snap is frame 46 (1.5 s), and the ring runs out along the floor to its true reach after it.
 *   0.00-0.20  TIPPED UP: both pistols brought in before his chest, muzzles to the sky, as a man opens a revolver;
 *   0.20-0.40  SHAKEN OUT: one hard jolt down; three spent charges drop from each, fall to the floor and die there;
 *   0.42-1.06  SPUN: twice round on each hand, the far one a quarter turn behind, the way he whirls the one when he stands (his
 *              arm stirs the ring, the wand never more than 45 degrees off his forearm: his fist never lets go, Movement 10);
 *   1.06-1.34  COCKED: both drawn back high beside his shoulders, muzzles up and back, his weight coiled back and up;
 *   1.34-1.50  SNAPPED: both thrown level at the straw man, his weight driven down through his legs; on the snap THE NOVA;
 *   1.50-1.83  the ring runs out and dies; the kick of it settles, and he is back in his stance (the tap's first frame).
 * It starts on the tap's last frame and ends on its first, pixel for pixel.
 */
const RL2 = { up: 0.2, jolt: 0.27, shake: 0.4, spin0: 0.42, spin1: 1.06, cock: 1.34, snap: 1.5, settle: 1.83 };
const RELOAD_LONG = 1.9;
/** The nova's reach: the kit's 2.2 tiles, a tile being 39.19 of his units on the floor (as the films lay floor 1). */
const NOVA_R = 2.2 * 39.19;
/** The tap's last moment (where the reload starts) and its first (where it ends). */
const TAP_END = (Math.round(TAP3_LONG / FR) - 1) * FR;
/** The rest pose's chest axes, for hands placed in the chest's own way and then held along the figure's (`...In` 1). */
const REST_CHEST: { f: V3; l: V3; u: V3 } = (() => {
  const sk = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed);
  const [f, l, u] = sk.upper as unknown as [V3, V3, V3];
  return { f, l, u };
})();
const chestToFig = (v: V3): V3 => add(mul(REST_CHEST.f, v[0]), add(mul(REST_CHEST.l, v[1]), mul(REST_CHEST.u, v[2])));
/** A hand before his chest, the pistol tipped up (from its shoulder, the figure's axes). */
const tipUpH = (side: 1 | -1): V3 => chestToFig([0.4 * ARM_L, -side * 2 * T, -0.14 * ARM_L]);
/** Drawn back high beside his shoulder, cocked. */
const cockH = (side: 1 | -1): V3 => chestToFig([0.32 * ARM_L, side * 1.0 * T, -0.06 * ARM_L]);
/** The whirl's ring for either hand (the standing whirl's, `spinAt`, for his right; seen in a mirror for his left). */
const spinH = (side: 1 | -1, phi: number): { h: V3; aim: Dir; re: number } => {
  const q = spinAt(phi);
  const m = (v: V3): V3 => (side < 0 ? v : [v[0], -v[1], v[2]]);
  const a = m(q.aim);
  return { h: chestToFig(m(q.h)), aim: [a[0], a[1], a[2]], re: q.re };
};
/** (a quarter turn more than two: the ring ends with the muzzle up and away, never pointed at the eye as it slows) */
const SPIN_X = Math.PI / 2;
const ease3 = (u: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
function reload2At(t: number): Moment {
  // (the ends ARE the tap's own frames: the last it shows, and its first; nothing of the reload's lights on them)
  if (t <= 1e-6) return { ...tap3At(TAP_END), fx: undefined };
  if (t >= RL2.settle - 1e-6) return { ...tap3At(0), fx: undefined };
  const pose: Partial<Bones> = { ...FIGHT };
  // THE BODY: coiled back and up as he cocks, driven down and in on the snap, the kick of the nova, home
  const jolt1 = rise(t, RL2.up, RL2.jolt) * (1 - rise(t, RL2.jolt, RL2.shake));
  const coil = rise(t, RL2.spin1 - 0.04, RL2.cock) * (1 - rise(t, RL2.cock, RL2.snap - 0.03));
  const drive = rise(t, RL2.cock + 0.04, RL2.snap) * (1 - rise(t, RL2.snap + 0.06, RL2.settle));
  const kick = t >= RL2.snap ? Math.exp(-(t - RL2.snap) * 14) * Math.min(1, (t - RL2.snap) / FR + 0.5) : 0;
  const spinU = Math.max(0, Math.min(1, (t - RL2.spin0) / (RL2.spin1 - RL2.spin0)));
  const dance = Math.sin(spinU * Math.PI * 4) * Math.sin(spinU * Math.PI) * (t > RL2.spin0 && t < RL2.spin1 ? 1 : 0);
  const sink = 0.55 * jolt1 + 1.1 * drive + 0.35 * kick - 0.25 * coil;
  const lean = -0.6 * coil + 0.9 * drive - 0.5 * kick;
  pose.twist = 9 * dance;
  pose.yaw = (FIGHT.yaw as number) + 4 * dance;
  pose.pitch = (FIGHT.pitch as number) + 7 * lean;
  pose.px = (FIGHT.px as number) + 1.4 * T * lean;
  pose.py = 0.6 * T * dance;
  pose.pz = (FIGHT.pz as number) - 2.6 * T * sink;
  // his eyes stay on the straw man; the hat's brim comes late: jolted by the snap a beat after it, settling
  const late = t - 2 * FR >= RL2.snap ? Math.exp(-(t - 2 * FR - RL2.snap) * 9) : 0;
  pose.faceTurn = -2 - 4 * dance;
  pose.faceUp = 4 - 4 * coil + 8 * late - 3 * jolt1;
  // THE HANDS
  const hand = (side: 1 | -1): { h: V3; e: number; aim: (c: Ctx) => V3 } => {
    const rest = restH(side);
    const restAim = (c: Ctx): V3 => aim3('ready', side, c);
    const upAim = (c: Ctx): V3 => inChest(c, [-0.45, side * 0.2, 1]);
    const lag = side > 0 ? Math.PI / 2 : 0;
    if (t < RL2.up) {
      const u = ease(t / RL2.up);
      return { h: lerp3(rest, tipUpH(side), u), e: 30 - 6 * u, aim: (c) => slerp(restAim(c), upAim(c), u) };
    }
    if (t < RL2.spin0) {
      // (the jolt: two frames down, hard; then up again)
      const dn = jolt1;
      return { h: add(tipUpH(side), [0, 0, -2.6 * T * dn]), e: 24, aim: (c) => slerp(upAim(c), inChest(c, [0.15, side * 0.1, 1]), 0.4 * dn) };
    }
    const start = spinH(side, 0);
    if (t < RL2.spin0 + 0.08) {
      const u = ease((t - RL2.spin0) / 0.08);
      return { h: lerp3(tipUpH(side), start.h, u), e: 24 + (start.re - 24) * u, aim: (c) => slerp(upAim(c), inChest(c, start.aim), u) };
    }
    if (t < RL2.spin1) {
      const u = (t - RL2.spin0 - 0.08) / (RL2.spin1 - RL2.spin0 - 0.08);
      const k = 0.5 * u + 0.5 * ease(u);
      // (the far wand a quarter turn behind the near one, caught up by the end)
      const phi = -(4 * Math.PI + SPIN_X) * k - lag * Math.sin(Math.PI * u);
      const q = spinH(side, phi);
      return { h: q.h, e: q.re, aim: (c) => inChest(c, q.aim) };
    }
    const end = spinH(side, -(4 * Math.PI + SPIN_X));
    const cockAim = (c: Ctx): V3 => inChest(c, [-0.3, side * 0.18, 1]);
    const levelAim = (c: Ctx): V3 => aim3('level', side, c);
    if (t < RL2.cock) {
      const u = ease((t - RL2.spin1) / (RL2.cock - RL2.spin1));
      // (out of the ring the muzzle is swung up first, then back: never across the line to the eye)
      const mid = (c: Ctx): V3 => inChest(c, [0.1, side * 0.35, 1]);
      return { h: lerp3(end.h, cockH(side), u), e: end.re + (40 - end.re) * u, aim: (c) => (u < 0.5 ? slerp(inChest(c, end.aim), mid(c), u * 2) : slerp(mid(c), cockAim(c), u * 2 - 1)) };
    }
    if (t < RL2.snap) {
      // THE SNAP: slow out of the cock, then thrown, quickest at the end, stopped dead on the level
      const u = Math.pow((t - RL2.cock) / (RL2.snap - RL2.cock), 2.2);
      return { h: lerp3(cockH(side), levelH(side), u), e: 40 - 28 * u, aim: (c) => slerp(cockAim(c), levelAim(c), u) };
    }
    // the nova's kick: the fists bounced up a little and back down; then rolled down home
    const home = rise(t, RL2.snap + 0.16, RL2.settle);
    const up: V3 = [-0.8 * T * kick, 0, 1.6 * T * kick];
    return { h: add(lerp3(levelH(side), rest, home), up), e: 12 + 18 * home, aim: (c) => slerp(levelAim(c), restAim(c), home) };
  };
  const L = hand(1);
  const R = hand(-1);
  pose.lhIn = 1;
  [pose.lhx, pose.lhy, pose.lhz] = L.h;
  pose.le = L.e;
  pose.rhIn = 1;
  [pose.rhx, pose.rhy, pose.rhz] = R.h;
  pose.re = R.e;
  const whirling = t >= RL2.spin0 + 0.08 && t < RL2.spin1;
  // THE COAT AND SMOCK come late: swung round by the spin, flung back by the coil, thrown forward a beat after the snap
  const gust = rise(t, RL2.spin0, RL2.spin1) * (1 - rise(t, RL2.spin1, RL2.cock + 0.1));
  const flut = Math.sin(t * 2 * Math.PI * 3.1) * 0.6 * gust;
  const fling = t - 3 * FR >= RL2.snap ? Math.exp(-(t - 3 * FR - RL2.snap) * 7) : 0;
  const sw: V3 = [-1.2 * T - (2.2 + flut) * gust * T - 1.2 * T * coil + 1.8 * T * fling, (1.4 + flut) * gust * T * Math.sign(dance || 1), 0.6 * T + 2.4 * T * gust + 2.6 * T * fling];
  // THE RUNES round each muzzle: on from where the tap left them, spun hard with the wands, round whole turns to where it starts
  const o0 = tap3At(TAP_END).orbit;
  const o1 = 2 * Math.PI * Math.ceil((o0 + 4 * Math.PI) / (2 * Math.PI));
  const orbit = o0 + (o1 - o0) * rise(t, 0, RL2.settle);
  return {
    pose, aimL: (c) => L.aim(c), aimR: (c) => R.aim(c), sway: sw, orbit, capR: whirling ? 45 : 62,
    // (the left fist rolled 50 degrees on its wand as the spin ends and it is drawn back: seen from its narrow side it was only
    // 4 by 4, ruling A)
    rollL: -50 * rise(t, RL2.spin1 - 0.16, RL2.spin1 - 0.04) * (1 - rise(t, RL2.cock - 0.1, RL2.cock + 0.04)),
    fx: (c, at) => {
      // THE ARCS OF LIGHT behind both spinning muzzles
      if (whirling) {
        for (let j = 1; j <= 8; j++) {
          const tt = t - j * FR * 0.12;
          if (tt < RL2.spin0 + 0.08) break;
          const q = reload2At(tt);
          for (const side of [1, -1] as const) spark(c, tipOf(q.pose, side < 0, side > 0 ? q.aimL : q.aimR), Math.max(0.34, 0.75 - j * 0.05), j % 3 === 1 ? 2.4 : 0, 0.3);
        }
      }
      // THE SPENT CHARGES: three from each, dropped out of the cylinder at the jolt's bottom, falling, dying on the floor
      const out = RL2.jolt + FR;
      if (t >= out) {
        const q = reload2At(out);
        const sk = solve(SS_B, { ...standing(SS_B), ...q.pose } as Posed);
        for (const side of [1, -1] as const) {
          const hnd = side > 0 ? sk.handL : sk.handR;
          for (let i = 0; i < 3; i++) {
            const dt = t - out - i * 0.025;
            if (dt < 0) continue;
            const p0: V3 = add(hnd, [0.6 * rnd(i, side), side * (0.8 + 0.5 * i), 2.5]);
            // (flicked out to his side by the shake, as spent brass is: so it falls clear of his coat and lands beside his feet)
            const v: V3 = [4 + 6 * rnd(i, side + 5), side * (16 + 6 * Math.abs(rnd(i, side + 9))), 8];
            const g = 320 * T;
            let z = p0[2] + v[2] * dt - 0.5 * g * dt * dt;
            const tLand = (v[2] + Math.sqrt(v[2] * v[2] + 2 * g * (p0[2] - 0.4))) / g;
            const td = Math.min(dt, tLand);
            const p: V3 = [p0[0] + v[0] * td, p0[1] + v[1] * td, 0];
            if (dt < tLand) { z = Math.max(0.4, z); spark(c, [p[0], p[1], z], 0.55, 1.8, 0.4); }
            else {
              const die = (dt - tLand) / 0.25;
              if (die < 1) spark(c, [p[0], p[1], 0.4], 0.55 * (1 - 0.6 * die), 1.8 * (1 - die), 0.4 * (1 - die));
            }
          }
        }
      }
      // THE SNAP: a short flare at each muzzle as it stops dead
      if (t >= RL2.snap - 1e-6 && t < RL2.snap + 2 * FR) {
        const k = (t - RL2.snap) / (2 * FR);
        for (const tip of [at.tipL, at.tipR]) spark(c, tip, 1.3 - 0.6 * k, 7 - 3 * k, 0.7);
      }
      // THE NOVA: a ring of cyan bursting out along the floor from his feet to the kit's reach, true round on the floor,
      // sparks thrown up off it, thinning as it goes, gone before he is home
      const age = t - RL2.snap;
      if (age >= -1e-6 && age < 0.3) {
        const { s } = c.w;
        const ctr: V3 = [(s.ankleL[0] + s.ankleR[0]) / 2, (s.ankleL[1] + s.ankleR[1]) / 2, 0.3];
        const r = 3 + (NOVA_R - 3) * ease3(age / 0.2);
        const fade = Math.max(0, Math.min(1, (age - 0.2) / 0.1));
        const n = Math.max(24, Math.round((2 * Math.PI * r) / 1.6));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI;
          const p: V3 = [ctr[0] + Math.cos(a) * r, ctr[1] + Math.sin(a) * r, 0.3];
          spark(c, p, 0.8 * (1 - fade) + 0.25, i % 6 === 0 ? 3 * (1 - fade) : 0, 0.45 * (1 - fade));
          if (i % 9 === 0 && age < 0.2) spark(c, add(p, [0, 0, 2 + 10 * (age / 0.2)]), 0.4, 0, 0.3);
        }
      }
    },
  };
}

/**
 * HOLD: FANNING THE HAMMER (his pick: "fan the hammer, a burst at everything in front"). The near wand held low at his hip,
 * its muzzle on what is before him, braced; the far hand fans across the top of it, out and back, six times quick, each pass
 * throwing a bullet, each a little further across (from his left to his right, a fan of them over all before him); the near
 * wand bucks with each; then he lets the far hand fall away and blows the last of it off. He leans into it, low, braced on
 * both feet (the dance stilled for it).
 */
const FAN = { brace: 0.22, n: 6, each: 0.11, after: 0.36 };
const FAN_LONG = FAN.brace + FAN.n * FAN.each + FAN.after;
/** Each fanned bullet's way: across what is before him, from his left (+) to his right (-), degrees. */
const FAN_DEG = [24, 14, 4, -6, -16, -26];
/** The near fist at his hip, out a little before him; the far one over it, fanning. */
const HIP_R: V3 = [ARM_L * 0.5, -1.2 * T, -ARM_L * 0.42];
/** From his left shoulder to his right one, standing (figure axes). */
const SHOULDERS_GAP: V3 = (() => {
  const st = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed);
  return sub(st.shoulderR, st.shoulderL);
})();
function fanAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const brace = rise(t, 0, FAN.brace);
  const done = rise(t, FAN.brace + FAN.n * FAN.each, FAN_LONG - 0.06);
  const lean = brace * (1 - 0.6 * done);
  pose.pz = (FIGHT.pz as number) - 1.4 * T * lean;
  pose.pitch = 4 + 9 * lean;
  pose.yaw = -8 - 6 * lean;
  pose.twist = 6 * lean;
  pose.faceTurn = -2 - 4 * lean;
  pose.lk = 14 + 8 * lean;
  pose.rk = -12 - 6 * lean;
  pose.lhIn = 1;
  pose.rhIn = 1;
  // which pass of the fan, and how far through it (0 out over the hammer, 0.5 swept off it, 1 back)
  const k = (t - FAN.brace) / FAN.each;
  const i = Math.floor(k);
  const fanning = t >= FAN.brace && i < FAN.n;
  const u = fanning ? k - i : 0;
  // the near wand bucks as each is fired (at a pass's middle), down again by its end
  const buck = fanning ? Math.max(0, Math.sin(Math.PI * Math.min(1, (u - 0.45) / 0.55))) * (u > 0.45 ? 1 : 0) : 0;
  const R = lerp3(readyH(-1), HIP_R, brace);
  const rh = add(R, [0, 0, 0.9 * T * buck]);
  [pose.rhx, pose.rhy, pose.rhz] = lerp3(rh, readyH(-1), done);
  pose.re = 24;
  // the far hand: from his hip over to above the near fist (its heel to the hammer), fanning back and across it, then away
  // (measured from his left shoulder: the near fist's place is from his right one, so across the gap between them)
  const over: V3 = add(add(HIP_R, SHOULDERS_GAP), [2.6 * T, 0.6 * T, 6.2 * T]);
  const sweep = fanning ? Math.sin(Math.PI * u) : 0;
  const lh0 = lerp3(readyH(1), over, brace);
  const lh = add(lh0, [-2.4 * T * sweep, 1.8 * T * sweep, 0.8 * T * sweep]);
  [pose.lhx, pose.lhy, pose.lhz] = lerp3(lh, readyH(1), done);
  pose.le = 40;
  const fanAim = (deg: number) => (c: Ctx): V3 => {
    const a = (deg * Math.PI) / 180;
    return norm(add(mul(c.f, Math.cos(a)), add(mul(c.l, Math.sin(a) - 0.04), mul(c.u, 0.02))));
  };
  // the near muzzle turned with the fan across what is before him, bucking up with each
  const cur = fanning ? FAN_DEG[Math.min(FAN.n - 1, i)] : FAN_DEG[0];
  const nxt = fanning ? FAN_DEG[Math.min(FAN.n - 1, i + 1)] : FAN_DEG[0];
  const deg = cur + (nxt - cur) * ease(Math.max(0, (u - 0.6) / 0.4));
  const aimR = (c: Ctx): V3 => slerp(readyAim(-1)(c), norm(add(fanAim(t >= FAN.brace ? deg : FAN_DEG[0])(c), mul(c.u, 0.35 * buck))), brace * (1 - done));
  // the far wand held in the fanning hand, laid back along his forearm, out of the way of the hammer
  const aimL = (c: Ctx): V3 => slerp(readyAim(1)(c), norm(add(mul(c.f, 0.2), add(mul(c.l, 0.7), mul(c.u, 0.6)))), brace * (1 - done));
  const sw: V3 = [-1.8 * T - 1.2 * T * lean - 0.8 * T * buck, 0.8 * T * sweep, 0.8 * T];
  return {
    pose, aimL, aimR, sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      for (let j = 0; j < FAN.n; j++) {
        const tf = FAN.brace + (j + 0.45) * FAN.each;
        const age = t - tf;
        if (age < -1e-6 || age > 0.14) continue;
        const pf = fanAt(tf).pose;
        const sh = solve(SS_B, { ...standing(SS_B), ...pf } as Posed);
        const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] } as unknown as Ctx;
        const dir = fanAim(FAN_DEG[j])(fr);
        const tip = tipOf(pf, true, () => dir);
        if (age < 2 * FR - 1e-6) {
          const kk = age / (2 * FR);
          spark(c, add(at.tipR, mul(dir, 1.2)), 1.5 - 0.6 * kk, 8 - 3 * kk, 0.75);
          // the far hand's heel striking the hammer: a crack of cyan off it
          const heel = add(at.hl.c, mul(at.hl.o, 0.8));
          bolt(c, heel, add(heel, [rnd(j, 1) * 2.5, rnd(j, 2) * 2.5, 2.5]), j * 11 + Math.round(kk * 3), 3, 0.6);
        }
        const d = 3 + BULLET_SPEED * age;
        for (let q = 0; q < 5; q++) {
          if (d - q * 2.6 < 2) continue;
          spark(c, add(tip, mul(dir, d - q * 2.6)), 0.9 - q * 0.12, q === 0 ? 4 : 0, 0.55);
        }
      }
      // THE SMOKE blown off the near muzzle as he lets the far hand fall away
      const aft = t - (FAN.brace + FAN.n * FAN.each);
      if (aft > 0.04) {
        const f = Math.round(t / FR);
        for (let b = 0; b < 5; b++) {
          const age = aft - b * 0.05;
          if (age < 0 || age > 0.3) continue;
          const kk = age / 0.3;
          spark(c, add(at.tipR, [rnd(f - b, 3) * 1.2 * kk, rnd(f - b, 4) * 1.2 * kk, 0.8 + 6 * kk]), 0.55 - 0.3 * kk, b === 0 ? 2 : 0, 0.25);
        }
      }
    },
  };
}

/**
 * SWIPE: THE QUICK-DRAW ROLL (his pick: "a quick-draw roll"). A gunslinger's dive: he drops and pitches forward over his near
 * shoulder, tucked, the wands held in to his chest; rolls once round, low along the floor; comes up out of it on his right knee
 * with his left foot planted before him and BOTH wands thrown out, a shot from each as they clear; then rises to his stance,
 * ROLL_GO further on than he began. Moving as he does everywhere: smooth, no stop in it.
 */
const ROLL = { dive: 0.14, over: 0.5, kneel: 0.62, shot: 0.68, rise: 0.92 };
const ROLL_LONG = 1.12;
const ROLL_GO = 26;
/** (the roll laid across the middle of the picture: begun half its way back, ended half its way on) */
const ROLL_FROM = -ROLL_GO / 2;
const PELVIS_Z = solve(SS_B, { ...standing(SS_B), ...FIGHT } as Posed).pelvis[2] - (FIGHT.pz as number);
/** The tuck: each ankle, from the pelvis, in the body's own forward and up (it is turned with him). */
const TUCK: V3 = [4.5 * T, 0, -5.5 * T];
/** A foot going from `a` to `b` over k (0 to 1): lifted before it goes and set down from above, so that it never slides. */
function stepFoot(a: V3, b: V3, k: number, lift: number): V3 {
  const go = ease((k - 0.18) / 0.64);
  const p = lerp3(a, b, go);
  return [p[0], p[1], p[2] + lift * Math.sin(Math.PI * Math.max(0, Math.min(1, k)))];
}
function rollAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  // HOW FAR ROUND (pitch, degrees: forward), WHERE HIS PELVIS IS (forward, up) and how low
  const dive = rise(t, 0, ROLL.dive);
  const turn = t < ROLL.dive ? 40 * dive : t < ROLL.over ? 40 + 320 * ease((t - ROLL.dive) / (ROLL.over - ROLL.dive)) : 360;
  // (still on his knee from the roll's end till he rises: his feet are planted and his legs reach no further)
  const goK = t < ROLL.over ? 0.85 * ease(t / ROLL.over) : 0.85 + 0.15 * rise(t, ROLL.rise, ROLL_LONG - 0.04);
  const x = ROLL_FROM + (FIGHT.px as number) + ROLL_GO * goK;
  // (low through the roll: the pelvis a tuck's height off the floor; up on the knee; up to his stance)
  const kneelZ = -0.32 * PELVIS_Z;
  const lowZ = 7.5 * T - PELVIS_Z;
  let z: number;
  if (t < ROLL.dive) z = (FIGHT.pz as number) + (lowZ * 0.6 - (FIGHT.pz as number)) * dive;
  else if (t < ROLL.over) {
    const u = (t - ROLL.dive) / (ROLL.over - ROLL.dive);
    z = lowZ * 0.6 + (lowZ - lowZ * 0.6) * Math.sin(Math.PI * Math.min(1, u * 1.2)) + (kneelZ - lowZ * 0.6) * ease((u - 0.7) / 0.3);
  } else z = kneelZ + ((FIGHT.pz as number) - kneelZ) * rise(t, ROLL.rise - 0.06, ROLL_LONG);
  pose.px = x;
  pose.pz = z;
  pose.pitch = (turn % 360) + (t >= ROLL.over ? 4 + 6 * (1 - rise(t, ROLL.rise - 0.06, ROLL_LONG)) : 0);
  pose.yaw = -8;
  pose.roll = t < ROLL.over ? 10 * Math.sin(Math.PI * Math.min(1, t / ROLL.over)) : 0;
  pose.twist = 0;
  pose.bend = t < ROLL.over ? 18 * Math.sin(Math.PI * Math.min(1, t / ROLL.over)) : 2;
  pose.faceUp = t < ROLL.over ? -10 : 4;
  // THE FEET: tucked with him as he rolls (from his pelvis, turned with him, never below the floor); planted as he comes up
  // (left before him, flat; right behind, its knee down on the floor, the toes tucked under), where they then stay; stepped
  // back under him as he rises. Every move of a foot that is on the floor lifts it first (stepFoot): none slides.
  const pr = (pose.pitch as number) * D2R;
  const rot = (v: V3): V3 => [v[0] * Math.cos(pr) + v[2] * Math.sin(pr), v[1], -v[0] * Math.sin(pr) + v[2] * Math.cos(pr)];
  const pel: V3 = [x, 0, PELVIS_Z + z];
  const tuck = add(pel, rot(TUCK));
  const ank = SS_B.ankle;
  const S0L: V3 = [ROLL_FROM + (FIGHT.lfx as number), FIGHT.lfy as number, 0];
  const S0R: V3 = [ROLL_FROM + (FIGHT.rfx as number), FIGHT.rfy as number, 0];
  const L1: V3 = [S0L[0] + ROLL_GO, S0L[1], 0];
  const R1: V3 = [S0R[0] + ROLL_GO, S0R[1], 0];
  const plantL: V3 = [ROLL_FROM + ROLL_GO * 0.85 + (FIGHT.px as number) + 7 * T, 1.8 * T, 0];
  // (the back foot kneeling, its toes tucked under: tipped KNEEL_P, its toe on the floor, so its ankle is up off it: footAt)
  const rk0 = footAt(-1, 'toe', flatAt(-1, 'toe', ROLL_FROM + ROLL_GO * 0.85 + (FIGHT.px as number) - 9 * T, -1.6 * T, 0), 40, 0);
  const plantR: V3 = [rk0.x, rk0.y, rk0.z];
  const set = (side: 1 | -1, p: V3, pitchF: number, k: number) => {
    if (side > 0) [pose.lfx, pose.lfy, pose.lfz, pose.lfp, pose.lk] = [p[0], p[1], p[2], pitchF, k];
    else [pose.rfx, pose.rfy, pose.rfz, pose.rfp, pose.rk] = [p[0], p[1], p[2], pitchF, k];
  };
  const tuckOf = (side: 1 | -1): V3 => {
    const q = add(tuck, [0, side * 2.2 * T - side * SS_B.stance, -ank]);
    return [q[0], q[1], Math.max(1.2 * T, q[2])];
  };
  if (t < ROLL.dive * 0.6) {
    // (pushing off: both feet still where they stood)
    set(1, S0L, 0, 14);
    set(-1, S0R, 0, -12);
  } else if (t < ROLL.over + 0.12) {
    const k = rise(t, ROLL.dive * 0.6, ROLL.dive + 0.08);
    // (off the floor into the tuck: lifted first)
    const l = stepFoot(S0L, tuckOf(1), k, 2 * T);
    const r = stepFoot(S0R, tuckOf(-1), k, 2 * T);
    // (coming out of it: each foot taken over to where it is planted, then set down on it from above)
    const out = rise(t, ROLL.over - 0.1, ROLL.over + 0.12);
    const land = (from: V3, to: V3): V3 => {
      const xy = ease(Math.min(1, out * 1.6));
      const zz = from[2] * (1 - ease(Math.max(0, (out - 0.55) / 0.45)));
      return [from[0] + (to[0] - from[0]) * xy, from[1] + (to[1] - from[1]) * xy, zz];
    };
    // (each foot turned with him only once it is off the floor: k, its lift)
    const off = ease(Math.min(1, k / 0.35));
    set(1, land(l, plantL), -(pose.pitch as number) * (1 - out) * off, (60 * (1 - out) + 30 * out) * off + 14 * (1 - off));
    set(-1, land(r, plantR), ((-(pose.pitch as number) + 40) * (1 - out) + 40 * out) * off, (-60 * (1 - out) - 40 * out) * off - 12 * (1 - off));
  } else if (t < ROLL.rise) {
    set(1, plantL, 0, 30);
    set(-1, plantR, 40, -40);
  } else {
    // (up: the back foot stepped up under him first, then the front one set where his stance has it)
    const kR = rise(t, ROLL.rise, ROLL.rise + 0.12);
    const kL = rise(t, ROLL.rise + 0.08, ROLL_LONG - 0.02);
    set(1, stepFoot(plantL, L1, kL, 1.8 * T), 0, 30 + (14 - 30) * kL);
    // (its toe kept where it is till the foot is lifted off it)
    set(-1, stepFoot(plantR, R1, kR, 2.2 * T), 40 * (1 - ease((kR - 0.18) / 0.64)), -40 + (-12 + 40) * kR);
  }
  // THE WANDS: held in to his chest through the roll; thrown out before him as he comes up, a shot from each; home to his hips
  const inH = (side: 1 | -1): V3 => [3.6 * T, side * 1.4 * T, -1.2 * T];
  const outH = (side: 1 | -1): V3 => [ARM_L * 0.84, -side * 2.2 * T, 0.2 * T];
  const k1 = rise(t, ROLL.kneel - 0.1, ROLL.kneel);
  const k2 = rise(t, ROLL.rise, ROLL_LONG);
  const tuckK = rise(t, 0, ROLL.dive);
  const hand = (side: 1 | -1): V3 => {
    const a = lerp3(readyH(side), inH(side), tuckK);
    const b = lerp3(a, outH(side), k1);
    return lerp3(b, readyH(side), k2);
  };
  pose.lhIn = t < ROLL.kneel - 0.1 ? 0 : 1;
  pose.rhIn = pose.lhIn;
  [pose.lhx, pose.lhy, pose.lhz] = hand(1);
  [pose.rhx, pose.rhy, pose.rhz] = hand(-1);
  pose.le = 30 - 20 * k1 * (1 - k2);
  pose.re = pose.le;
  // (held in, the muzzles down and out along his thighs: clear of his head and his hat's brim as he goes over)
  const held = (side: 1 | -1) => (c: Ctx): V3 => norm(add(mul(c.f, 0.45), add(mul(c.l, side * 0.45), mul(c.u, -1))));
  const kick = Math.max(0, Math.sin(Math.PI * Math.min(1, (t - ROLL.shot) / 0.12))) * (t > ROLL.shot ? 1 : 0);
  const aimOf = (side: 1 | -1) => (c: Ctx): V3 => {
    const tucked = slerp(readyAim(side)(c), held(side)(c), tuckK);
    const out = slerp(tucked, shotAim(side, kick)(c), k1);
    return slerp(out, readyAim(side)(c), k2);
  };
  const sw: V3 = [-3.0 * T * (1 - k1) - 1.2 * T, 0, 2.0 * T + 3 * T * Math.sin(Math.PI * Math.min(1, t / ROLL.over))];
  return {
    pose, aimL: aimOf(1), aimR: aimOf(-1), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      // A TRAIL OF CYAN where the muzzles went round with him, thinning
      if (t > ROLL.dive && t < ROLL.over + 0.1) {
        for (let j = 1; j <= 8; j++) {
          const tt = t - j * FR * 0.25;
          if (tt < ROLL.dive) break;
          const q = rollAt(tt);
          for (const side of [1, -1] as const) {
            const tip = tipOf(q.pose, side < 0, side > 0 ? q.aimL : q.aimR);
            spark(c, tip, Math.max(0.34, 0.7 - j * 0.05), j % 3 === 1 ? 2.4 : 0, 0.3);
          }
        }
      }
      // THE QUICK DRAW: a shot from each as they clear, a burst and a bolt
      const age = t - ROLL.shot;
      if (age >= -1e-6 && age < 0.12) {
        const sh = solve(SS_B, { ...standing(SS_B), ...rollAt(ROLL.shot).pose } as Posed);
        const fr = { f: sh.chest[0], l: sh.chest[1], u: sh.chest[2] } as unknown as Ctx;
        for (const side of [1, -1] as const) {
          const dir = shotAim(side, 0)(fr);
          const tip = side > 0 ? at.tipL : at.tipR;
          if (age < 2 * FR - 1e-6) spark(c, add(tip, mul(dir, 1.2)), 1.4, 7, 0.7);
          const d = 3 + BULLET_SPEED * age;
          for (let q = 0; q < 5; q++) {
            if (d - q * 2.6 < 2) continue;
            spark(c, add(tip, mul(dir, d - q * 2.6)), 0.9 - q * 0.12, q === 0 ? 4 : 0, 0.55);
          }
        }
      }
      // DUST of cyan sparks off the floor where his shoulder meets it, and where his knee comes down
      const { s } = c.w;
      for (const [t0, at0] of [[ROLL.dive + 0.06, s.shoulderR], [ROLL.kneel - 0.02, s.kneeR]] as const) {
        const a = t - t0;
        if (a < 0 || a > 0.25) continue;
        const kk = a / 0.25;
        for (let i = 0; i < 6; i++) {
          const v: V3 = [rnd(i, 51) * 3, rnd(i, 52) * 3, 2 + 2 * Math.abs(rnd(i, 53))];
          spark(c, add([at0[0], at0[1], 0.4], add(mul(v, 0.3 + kk), [0, 0, -2 * kk * kk])), 0.4 - 0.15 * kk, i === 0 && kk < 0.5 ? 2.2 : 0, 0.3);
        }
      }
    },
  };
}

/**
 * BEING HIT: struck from before him, his head snaps back and his chest with it; he rocks back onto his rear foot, his arms
 * thrown out, the wands flung up; then he comes back down into his stance. His feet do not move. 0.43 s.
 */
const HIT_LONG = 13 / 30;
function hitAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  // (the blow at once; back over two frames; home over the rest)
  const k = t < 2 * FR ? ease(t / (2 * FR)) : 1 - ease((t - 2 * FR) / (HIT_LONG - 3 * FR));
  pose.bend = 2 - 16 * k;
  pose.pitch = 4 - 6 * k;
  pose.px = (FIGHT.px as number) - 2.2 * T * k;
  pose.pz = (FIGHT.pz as number) - 0.6 * T * k;
  pose.twist = 6 * k;
  pose.faceUp = 4 + 22 * k;
  pose.faceTurn = -2 + 10 * k;
  pose.faceTilt = -8 * k;
  pose.lk = 14 + 6 * k;
  pose.rk = -12 - 10 * k;
  pose.lhIn = 1;
  pose.rhIn = 1;
  const flung = (side: 1 | -1): V3 => [2.0 * T, side * 9.6 * T, 1.2 * T];
  [pose.lhx, pose.lhy, pose.lhz] = lerp3(readyH(1), flung(1), k);
  [pose.rhx, pose.rhy, pose.rhz] = lerp3(readyH(-1), flung(-1), k);
  pose.le = 30 + 25 * k;
  pose.re = pose.le;
  const up = (side: 1 | -1) => (c: Ctx): V3 => slerp(readyAim(side)(c), norm(add(mul(c.f, 0.2), add(mul(c.l, side * 0.5), mul(c.u, 1)))), k);
  const sw: V3 = [2.4 * T * k - 1.2 * T, 0, 1.0 * T + 1.5 * T * k];
  return {
    pose, aimL: up(1), aimR: up(-1), sway: sw, orbit: ((2 * Math.PI) / 5) * (t / IDLE_LONG) * 4, capR: 62,
    fx: (c, at) => {
      // the runes round his muzzles shaken loose: a few of his own cyan sparks off each wand as he is struck
      if (t < 6 * FR) {
        const kk = t / (6 * FR);
        for (const tip of [at.tipL, at.tipR]) {
          for (let i = 0; i < 3; i++) {
            const v: V3 = [rnd(i, 61) * 3, rnd(i, 62) * 3, 1.5 + Math.abs(rnd(i, 63)) * 2];
            spark(c, add(tip, add(mul(v, 0.3 + 1.2 * kk), [0, 0, -1.5 * kk * kk])), 0.42 - 0.2 * kk, i === 0 && kk < 0.4 ? 2 : 0, 0.3);
          }
        }
      }
    },
  };
}

/**
 * FALLING: struck (as above), his knees give and he goes down onto them, his toes under him where his feet stood; he sways
 * there and falls forward on his chest, his wands still in his fists out before him on the floor, his face turned to his
 * side; his hat tipped down. The runes round the muzzles slow and stop; a last wisp of cyan curls up off them. 1.4 s.
 */
const FALL = { hit: 0.22, knees: 0.56, sway: 0.72, down: 1.02, still: 1.12 };
const FALL_LONG = 1.4;
const FALL_FROM = -16;
function fallAt(t: number): Moment {
  const pose: Partial<Bones> = { ...FIGHT };
  const hitK = t < 2 * FR ? ease(t / (2 * FR)) : 1 - 0.5 * rise(t, 2 * FR, FALL.hit);
  const knees = rise(t, FALL.hit - 0.04, FALL.knees);
  const down = rise(t, FALL.sway, FALL.down);
  const bounce = t > FALL.down ? 0.4 * T * Math.sin(Math.PI * Math.min(1, (t - FALL.down) / 0.1)) : 0;
  // his pelvis: down onto his knees, then forward and down to the floor as he falls on his chest
  const kneelZ = -(PELVIS_Z - SS_B.thigh * 0.92 - 1.2 * T);
  const proneZ = 4.4 * T - PELVIS_Z;
  pose.pz = (FIGHT.pz as number) + (kneelZ - (FIGHT.pz as number)) * knees + (proneZ - kneelZ) * down + bounce;
  // (down on his knees his pelvis is over them, a shin's length before his feet; fallen, a thigh's length further on, the
  // thighs on the floor and the shins along it behind)
  const feetX = ((FIGHT.lfx as number) + (FIGHT.rfx as number)) / 2;
  const kneelX = feetX + 0.8 * SS_B.shank;
  const proneX = kneelX + 0.92 * SS_B.thigh;
  pose.px = (FIGHT.px as number) - 2.0 * T * hitK * (1 - knees) + (kneelX - (FIGHT.px as number)) * knees + (proneX - kneelX) * down;
  // (the fall laid across the middle of the picture: begun FALL_FROM back)
  pose.px = (pose.px as number) + FALL_FROM;
  pose.pitch = 4 - 6 * hitK * (1 - knees) + 10 * knees + 70 * down;
  pose.bend = 2 - 14 * hitK * (1 - knees) + 6 * knees * (1 - down) + 6 * down;
  pose.roll = 4 * Math.sin(Math.PI * rise(t, FALL.knees - 0.1, FALL.sway + 0.1)) * (1 - down);
  pose.faceUp = 4 + 20 * hitK * (1 - knees) - 6 * knees + 40 * down;
  pose.faceTurn = -2 + 10 * hitK * (1 - knees) - 40 * down;
  pose.faceTilt = -8 * hitK * (1 - knees) + 12 * down;
  // THE FEET: where they stood, their toes on the floor as his knees go down onto it (each turned round its toe: footAt)
  for (const side of [1, -1] as const) {
    const fx = side > 0 ? (FIGHT.lfx as number) : (FIGHT.rfx as number);
    const fy = side > 0 ? (FIGHT.lfy as number) : (FIGHT.rfy as number);
    const tn = side > 0 ? (FIGHT.lft as number) : (FIGHT.rft as number);
    const p = 62 * knees;
    const a = footAt(side, 'toe', flatAt(side, 'toe', fx + FALL_FROM, fy, tn), p, tn);
    if (side > 0) [pose.lfx, pose.lfy, pose.lfz, pose.lfp, pose.lk] = [a.x, a.y, a.z, p, 14 + 20 * knees];
    else [pose.rfx, pose.rfy, pose.rfz, pose.rfp, pose.rk] = [a.x, a.y, a.z, p, -12 - 22 * knees];
  }
  // THE ARMS: thrown out by the blow; hanging as he kneels; out before him as he goes down, on the floor beyond his head
  pose.lhIn = 0;
  pose.rhIn = 0;
  const flung = (side: 1 | -1): V3 => [2.0 * T, side * 9.6 * T, 1.2 * T];
  // (hanging out from his sides, the muzzles down and out away from his thighs)
  const hangH = (side: 1 | -1): V3 => [3.0 * T, side * 7.6 * T, -ARM_L * 0.8];
  const outH = (side: 1 | -1): V3 => [3.0 * T, side * 7.4 * T, ARM_L * 0.82];
  const hand = (side: 1 | -1): V3 => {
    const a = lerp3(readyH(side), flung(side), hitK * (1 - knees));
    const b = lerp3(a, hangH(side), knees);
    return lerp3(b, outH(side), down);
  };
  [pose.lhx, pose.lhy, pose.lhz] = hand(1);
  [pose.rhx, pose.rhy, pose.rhz] = hand(-1);
  pose.le = 30 + 20 * hitK * (1 - knees) - 15 * knees * (1 - down) + 30 * down;
  pose.re = pose.le;
  const aimOf = (side: 1 | -1) => (c: Ctx): V3 => {
    const hit = slerp(readyAim(side)(c), norm(add(mul(c.f, 0.2), add(mul(c.l, side * 0.5), mul(c.u, 1)))), hitK * (1 - knees));
    const hang = slerp(hit, norm(add(mul(c.f, 0.5), add(mul(c.l, side * 1.0), mul(c.u, -0.3)))), knees);
    // (lying: along his arms, out on the floor before him)
    return slerp(hang, norm(add(mul(c.u, 1), mul(c.l, side * 0.3))), down);
  };
  // (his coat's tails, which hang from his belt, laid back along his legs on the floor as he goes down: not through it)
  const sw: V3 = [1.8 * T * hitK * (1 - knees) - 1.2 * T - 17 * T * down, 0, 1.0 * T + 11 * T * down + 2.0 * T * Math.sin(Math.PI * rise(t, FALL.sway, FALL.still))];
  const slow = 1 - rise(t, FALL.down, FALL_LONG);
  return {
    pose, aimL: aimOf(1), aimR: aimOf(-1), sway: sw,
    orbit: ((2 * Math.PI) / 5) * 4 * (FALL.down + (t - FALL.down) * slow) / IDLE_LONG, capR: 62,
    fx: (c, at) => {
      // a last wisp of cyan curling up off each muzzle, thinning, once he is down
      const age = t - FALL.still;
      if (age > 0) {
        for (const [tip, sd] of [[at.tipL, 1], [at.tipR, 2]] as const) {
          for (let b = 0; b < 4; b++) {
            const a = age - b * 0.06;
            if (a < 0 || a > 0.3) continue;
            const kk = a / 0.3;
            spark(c, add(tip, [rnd(b, 70 + sd) * kk, rnd(b, 72 + sd) * kk, 0.6 + 5 * kk]), 0.5 - 0.3 * kk, b === 0 ? 1.8 : 0, 0.2 * (1 - kk));
          }
        }
      }
    },
  };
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
const LOOSE: number[] = [];
function noLooseFist(d: Drawn, m: Moment): void {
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

function main(): void {
  const out = process.argv[2];
  const what = (process.argv[3] ?? 'idle,walk,brawler').split(',');
  mkdirSync(out, { recursive: true });
  if (what.includes('reload')) {
    if (what.length !== 1) throw new Error('the reload is drawn on a canvas of its own: run it alone');
    CV = RELOAD_CANVAS;
  }
  const meta: Record<string, unknown> = { w: CV.w, h: CV.h, ax: CV.ax, ay: CV.ay, fps: 30 };
  const glowOf = (d: Drawn, g: [number, number][]): number[][] => [
    ...g.map(([x, y]) => [x, y, 4.5, 0.55]),
    ...FXG.filter((q) => q[1] > 0).map(([p, r, a]) => { const s = d.st.at(p); return [s[0], s[1], r, a]; }),
  ];
  /**
   * HIS FEET GRIP THE FLOOR, MEASURED (Movement 8): each toe and heel, sampled ten times a frame through the round; while it
   * is on the floor (within a twentieth of a unit of it), where it is on the floor itself (the floor going back under him at
   * `carry`) must not change. The most any one slides while it is down, figure units.
   */
  const gripOf = (n: number, at: (t: number) => Moment, carry: number, loop = true): number => {
    const N = n * 10;
    let worst = 0;
    if (!loop) {
      // (a move played once, not round: each run of samples on the floor from its first frame to its last, not joined end to start)
      for (const k of ['toeL', 'heelL', 'toeR', 'heelR'] as const) {
        let run: V3[] = [];
        for (let i = 0; i <= N; i++) {
          const t = Math.min((i * n * FR) / N, (n - 1) * FR);
          const p = i < N ? solve(SS_B, { ...standing(SS_B), ...at(t).pose } as Posed)[k] : null;
          if (p && p[2] < 0.05) run.push([p[0] + carry * t, p[1], p[2]]);
          else {
            if (run.length > 1) {
              const xs = run.map((r) => r[0]);
              const ys = run.map((r) => r[1]);
              const sl = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
              if (process.env.GRIP_DBG && sl > 0.1) console.log('slide', k, 'to', ((i * n * FR) / N).toFixed(3), 'samples', run.length, sl.toFixed(2));
              worst = Math.max(worst, sl);
            }
            run = [];
          }
        }
      }
      return +worst.toFixed(3);
    }
    for (const k of ['toeL', 'heelL', 'toeR', 'heelR'] as const) {
      const pts: (V3 | null)[] = [];
      for (let i = 0; i < N; i++) {
        const t = (i * n * FR) / N;
        const p = solve(SS_B, { ...standing(SS_B), ...at(t).pose } as Posed)[k];
        pts.push(p[2] < 0.05 ? [p[0] + carry * t, p[1], p[2]] : null);
      }
      // (a run of samples on the floor, going round the end of the round to its start)
      const start = pts.findIndex((q) => q === null);
      if (start < 0) {
        const xs = pts.map((q) => (q as V3)[0]);
        worst = Math.max(worst, Math.max(...xs) - Math.min(...xs));
        continue;
      }
      let run: V3[] = [];
      for (let j = 1; j <= N; j++) {
        const i = (start + j) % N;
        const q = pts[i];
        const wrap = start + j >= N ? n * FR * carry : 0;
        if (q) run.push([q[0] + wrap, q[1], q[2]]);
        if (!q || j === N) {
          if (run.length > 1) {
            const xs = run.map((r) => r[0]);
            const ys = run.map((r) => r[1]);
            worst = Math.max(worst, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
          }
          run = [];
        }
      }
    }
    return +worst.toFixed(3);
  };
  /**
   * HARD LIMITS, MEASURED EVERY FRAME (How art is made and approved 11, Movement 10): each bone's length against its length
   * at rest (a stretch or a shrink, units); each elbow's and knee's bend (degrees: 0 straight); an elbow that points forward
   * (the share of its bend toward the chest's forward: a real elbow folds the forearm forward, so the elbow itself never
   * points ahead of the arm's line) and a knee that bends backward (the share of the knee's bend toward his back).
   */
  const limitsOf = (m: Moment): Record<string, number> => {
    const s = solve(SS_B, { ...standing(SS_B), ...m.pose } as Posed);
    const L = (a: V3, b: V3): number => Math.hypot(...sub(b, a));
    const bend = (a: V3, b: V3, c: V3): number => 180 - ang(sub(a, b), sub(c, b));
    const fwd = norm([Math.cos((((m.pose.yaw ?? 0) + (m.pose.twist ?? 0)) * Math.PI) / 180), Math.sin((((m.pose.yaw ?? 0) + (m.pose.twist ?? 0)) * Math.PI) / 180), 0]);
    const offLine = (a: V3, b: V3, c: V3): V3 => {
      const ac = sub(c, a);
      const k = dot3(sub(b, a), ac) / dot3(ac, ac);
      return sub(b, add(a, mul(ac, k)));
    };
    const stretch = Math.max(
      Math.abs(L(s.shoulderL, s.elbowL) - SS_B.upperArm), Math.abs(L(s.shoulderR, s.elbowR) - SS_B.upperArm),
      Math.abs(L(s.elbowL, s.handL) - SS_B.foreArm), Math.abs(L(s.elbowR, s.handR) - SS_B.foreArm),
      Math.abs(L(s.hipL, s.kneeL) - SS_B.thigh), Math.abs(L(s.hipR, s.kneeR) - SS_B.thigh),
      Math.abs(L(s.kneeL, s.ankleL) - SS_B.shank), Math.abs(L(s.kneeR, s.ankleR) - SS_B.shank));
    const elbowFwd = (sh: V3, el: V3, ha: V3): number => {
      const o = offLine(sh, el, ha);
      const n = Math.hypot(...o);
      return n < 0.3 ? 0 : dot3(norm(o), fwd);
    };
    const kneeBack = (hi: V3, kn: V3, an: V3): number => {
      const o = offLine(hi, kn, an);
      const n = Math.hypot(...o);
      return n < 0.3 ? 0 : -dot3(norm(o), fwd);
    };
    return {
      stretch: +stretch.toFixed(3),
      elbowL: +bend(s.shoulderL, s.elbowL, s.handL).toFixed(1), elbowR: +bend(s.shoulderR, s.elbowR, s.handR).toFixed(1),
      kneeL: +bend(s.hipL, s.kneeL, s.ankleL).toFixed(1), kneeR: +bend(s.hipR, s.kneeR, s.ankleR).toFixed(1),
      elbowFwdL: +elbowFwd(s.shoulderL, s.elbowL, s.handL).toFixed(2), elbowFwdR: +elbowFwd(s.shoulderR, s.elbowR, s.handR).toFixed(2),
      kneeBackL: +kneeBack(s.hipL, s.kneeL, s.ankleL).toFixed(2), kneeBackR: +kneeBack(s.hipR, s.kneeR, s.ankleR).toFixed(2),
    };
  };
  const film = (name: string, n: number, at: (t: number) => Moment, carry = 0, picks: number[] | null = null): void => {
    const frames: unknown[] = [];
    for (let i = 0; i < n; i++) {
      const t = i * FR;
      const row: Record<string, unknown> = {};
      for (const view of ['front', 'back'] as const) {
        VIEW = view;
        WRISTS.length = 0;
        const f = duelist(at(t));
        if (!process.env.FIST_TEST) noLooseFist(f.d, at(t));
        writeFileSync(`${out}/${name}_${view}_${i}.raw`, Buffer.from(f.d.px.d.buffer));
        if (name === 'tap') writeFileSync(`${out}/${name}_target_${view}_${i}.raw`, Buffer.from(strawMan(t).px.d.buffer));
        // (the reload's straw man stands still: it is not shot at)
        if (name === 'reload') writeFileSync(`${out}/${name}_target_${view}_${i}.raw`, Buffer.from(strawMan(-10).px.d.buffer));
        row[view] = glowOf(f.d, f.glows);
        row[`wrist_${view}`] = WRISTS[0];
        if (AIMS.length) { row[`eye_${view}`] = AIMS[0].map((v) => +ang(v, TO_EYE[view]).toFixed(1)); row[`aim_${view}`] = AIMS[0].map((v) => v.map((x) => +x.toFixed(3))); }
        AIMS.length = 0;
        row[`bare_${view}`] = BARE[BARE.length - 1];
        if (view === 'front') { row.clips = CLIPS[CLIPS.length - 1]; row.limits = limitsOf(at(t)); }
        CLIPS.length = 0;
      }
      frames.push(row);
      if (i % 10 === 0) console.log(name, i, '/', n);
    }
    console.log(name, 'skin outside face, neck and hands, px, all frames both views:', BARE.reduce((p, q) => p + q, 0), 'most in a frame:', Math.max(...BARE));
    BARE.length = 0;
    const grip = gripOf(n, at, carry, !picks);
    console.log(name, 'grip (most a foot slides while down, units):', grip);
    if (name === 'tap') {
      // THE LINE TEST: at rest (the first and last frames), elbow to fist runs on along the wand to the straw man's chest
      for (const i of [0, 1, 2, n - 3, n - 2, n - 1]) {
        const mo = at(i * FR);
        const sk = solve(SS_B, { ...standing(SS_B), ...mo.pose } as Posed);
        const line = (h: V3, e: V3): number => ang(sub(h, e), sub(TARGET, h));
        console.log('rest line, frame', i + 1, 'left', line(sk.handL, sk.elbowL).toFixed(1), 'right', line(sk.handR, sk.elbowR).toFixed(1), 'degrees off');
      }
    }
    console.log(name, 'loose fist pixels painted over, frames with any:', LOOSE.filter((x) => x > 0).length, 'of', LOOSE.length, 'pixels:', LOOSE.reduce((p, q) => p + q, 0));
    LOOSE.length = 0;
    meta[name] = picks ? { n, frames, carry, grip, picks } : { n, frames, carry, grip };
  };
  if (what.includes('idle')) film('idle', Math.round(IDLE_LONG / FR), idleAt);
  if (what.includes('walk')) film('walk', Math.round(WALK_ROUND / FR), walkAt, WALK_CARRY);
  if (what.includes('run')) film('run', Math.round(RUN_LONG / FR), runAt, RUN_CARRY);
  if (what.includes('rest')) film('rest', 1, idleAt);
  // (its eight: before, each of the six as it fires, the kick of the last, settled)
  if (what.includes('tap')) film('tap', Math.round(TAP3_LONG / FR), tap3At, 0, [0, 6, 9, 10, 12, 16, 22, 31]);
  // (its eight: drawn in, whirling, whirling, up, the clack, the nova out, the nova wide, home)
  if (what.includes('reload')) film('reload', Math.round(RELOAD_LONG / FR) + 1, reload2At, 0, [0, 6, 8, 18, 38, 45, 49, 57]);
  // (its eight: braced, the first fanned, the second, the third, the fourth, the fifth, the sixth, the smoke)
  if (what.includes('fan')) film('fan', Math.round(FAN_LONG / FR), fanAt, 0, [6, 9, 12, 16, 19, 22, 26, 32]);
  // (its eight: the dive, over, upside down, coming round, out of it, the draw and the shots, on his knee, risen)
  // (being hit: its eight from the blow to home; falling: struck, the knees going, down on them, falling, on the floor, still)
  if (what.includes('hit')) film('hit', Math.round(HIT_LONG / FR), hitAt, 0, [0, 1, 2, 4, 6, 8, 10, 12]);
  if (what.includes('fall')) film('fall', Math.round(FALL_LONG / FR), fallAt, 0, [1, 5, 11, 17, 22, 27, 31, 41]);
  if (what.includes('roll')) film('roll', Math.round(ROLL_LONG / FR), rollAt, 0, [2, 6, 9, 12, 16, 20, 24, 33]);
  // (one moment of the standing film, for looking at while it is made: ONE_AT seconds)
  if (what.includes('one')) film('one', 1, () => idleAt(Number(process.env.ONE_AT ?? 0)));
  // (one moment of the glide, the same way)
  if (what.includes('wone')) film('wone', 1, () => walkAt(Number(process.env.ONE_AT ?? 0)));
  if (what.includes('brawler')) {
    // THE BRAWLER AS THE GAME SHOWS HIM TODAY (red headband with long tails, brown vest, grey-blue trousers: the figure the game's
    // own sheets are baked from, src/dev/sculpt_veteran.ts and veteran_moves.ts): his own standing loop and his own bounding run,
    // facing down-right, drawn in place on his own canvas at the game's size, thirty frames a second
    for (let i = 0; i < VET_STAND.long; i++) writeFileSync(`${out}/brawler_idle_${i}.raw`, Buffer.from(paintVeteran(vetAt(VET_STAND, i), 0).px.d.buffer));
    for (let i = 0; i < VET_RUN.long; i++) writeFileSync(`${out}/brawler_run_${i}.raw`, Buffer.from(paintVeteran(vetAt(VET_RUN, i), 0).px.d.buffer));
    meta.brawler = { idle: VET_STAND.long, idleFps: VFPS, run: VET_RUN.long, runFps: VFPS, runStep: 1, w: VET_CANVAS.w, h: VET_CANVAS.h, ax: VET_CANVAS.ax, ay: VET_CANVAS.ay, pace: VET_BOUNCE.pace * VFPS };
  }
  writeFileSync(`${out}/meta_${what.join('_')}.json`, JSON.stringify(meta));
}
main();
void SKIN_M; void SKIN_TAN; void SKIN_BROWN; void SKIN_DEEP; void SKIN_RUDDY; void bandana; void chaps; void staffWand; void IRON; void WOOD_L;
void LEATHER; void LEATHER_R; void CRYSTAL_W; void RUNEWOOD_W; void GLOW_W; void BONE_W; void chainedBook; void stole; void floater; void sigilDisc;
void skirt; void sigils; void allMarks; void stubble; void scar; void tattoo; void BONE_SKULL; void BONE_SPINE; void BONE_HORN; void BONE_SPINE_SKULL;
void womanBody; void womanHead; void faceAt; void handlebar; void beard; void goatee; void eyePatch; void hairLong; void spellCircle; void sculptBrawler;
void WAND;
