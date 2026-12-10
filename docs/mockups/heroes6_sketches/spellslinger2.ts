// THE SPELLSLINGER, ROUND 2 (Dexterity + Intelligence): ten cowboy mages, numbered 11 to 20. PICTURES ONLY; NOTHING OF THE
// GAME IMPORTS THIS.
//
// His word on round 1, 10 Dec 2026: “I want more cowboy/mage hybrids.  Better quality, 10 more”; and on the rough sketches the
// same day: “There is a standard of art that we have developed.  These sketches need to be drawn up to our standard before they
// get anything else.” So these are drawn as the Brawler, the Warlock and the Tinkerer are: SCULPTED (src/dev/sculpt.ts) on the
// heroes' bones (src/art/skeleton.ts), a body of one piece of flesh (sculpt_classes.ts manBody, sculpt_tinkerer.ts womanBody),
// its clothes laid over it with the same tailor (tailorFor), lit from the upper left in five tones, inked where one stuff meets
// another, the friend's cyan edge round it (the art rulebook: How art is made and approved 9 and 10, Heroes, The numbers).
//
// Every one is a gunslinger of the Old West crossed with a mage: a wide or tall hat, a coat or a vest, a gun belt and holsters,
// boots with spurs; and the magic worked into them: wands built like six-shooters (a grip in the fist, a brass cylinder, a
// barrel, a cyan crystal at the muzzle), runes, spellbooks, charm bottles.
//
//   npx esbuild docs/mockups/heroes6_sketches/spellslinger2.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   node <tmp>.mjs <outdir>          (each figure's picture as raw RGBA, and the Brawler's, and where their crystals are)
//   python3 docs/mockups/heroes6_sketches/spellslinger2.py <outdir> <sheet.png> <singles dir>   (the sheet and the single pictures)

import { mkdirSync, writeFileSync } from 'node:fs';
import type { Ramp } from '../../../src/art/kit';
import { CYAN } from '../../../src/art/kit';
import { FRIEND_RIM } from '../../../src/art/hero3_knight';
import { HEAD_B } from '../../../src/art/moves3';
import { CANVAS3 } from '../../../src/art/skin';
import { add, buildOf, cross, lerp3, mul, norm, solve, standing, sub } from '../../../src/art/skeleton';
import type { Bones, Build, Posed, Shape, V3 } from '../../../src/art/skeleton';
import { Sculpt, draw, onBall, onCone } from '../../../src/dev/sculpt';
import type { Cone, Drawn, Ell, Hit } from '../../../src/dev/sculpt';
import { faceAt, faceMarks, farSide, limbFrame, manBody, manHead, onHead, sculptBrawler, shadeOf, tailorFor } from '../../../src/dev/sculpt_classes';
import type { Who } from '../../../src/dev/sculpt_classes';
import { womanBody, womanHead } from '../../../src/dev/sculpt_tinkerer';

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
}): Ctx {
  const B = buildOf(o.tall, HEAD_B * o.head, o.shape);
  const q = { ...standing(B), ...o.pose(B) } as Posed;
  const s = solve(B, q);
  const w: Who = { s, B, view: o.view ?? 'front', spin: 0 };
  const sc = new Sculpt();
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

function finish(c: Ctx): { d: Drawn; glows: [number, number][] } {
  const d = draw(c.sc, c.w.view, CANVAS3.ax, CANVAS3.ay, CANVAS3, undefined, FRIEND_RIM);
  return { d, glows: c.glows.map((p) => { const a = d.st.at(p); return [a[0], a[1]] as [number, number]; }) };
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
  /** Thicker (a staff-wand), or slim. */
  k?: number;
}
const WAND: WandLook = { barrel: EBONY, grip: WOOD_L, ring: BRASS, len: 7 };

/**
 * A WAND BUILT AS A SIX-SHOOTER, in a fist: its grip runs back and down out of the bottom of the fist, a brass cylinder sits
 * ahead of the knuckles with the hammer cocked behind them, a barrel runs on along `aim`, and a cyan crystal is set in its muzzle.
 */
function wandIn(c: Ctx, hd: Hand, aim: V3, look: WandLook = WAND, piece = 'wand'): V3 {
  const a = norm(aim);
  const k = look.k ?? 1;
  // (down, as seen square to the barrel; if the barrel points up or down, the back of the hand)
  let dn = sub(DOWN, mul(a, dot3(DOWN, a)));
  if (Math.hypot(...dn) < 0.3) dn = mul(hd.o, -1);
  dn = norm(dn);
  const grip = norm(add(mul(dn, 1), mul(a, -0.45)));
  const g = c.sc.mat({ ramp: look.grip, paint: (h) => (h.prim.tag === 'grip' && (h.x + h.y) % 3 === 0 ? shadeOf(look.grip, h.tone - 1) : null) });
  const ring = c.sc.mat({ ramp: look.ring });
  const bar = c.sc.mat({ ramp: look.barrel, paint: (h) => (h.prim.tag === 'barrel' && onCone(h.prim as Cone, h.p, c.u).t > 0.82 ? shadeOf(look.ring, h.tone) : null) });
  const cry = c.sc.mat({ ramp: CRYSTAL });
  const at = hd.c;
  c.sc.cone(g, piece, add(at, mul(grip, -0.6)), add(at, mul(grip, 3.6 * k)), 0.85 * k, 0.95 * k, 0.4, { tag: 'grip' });
  c.sc.ell(ring, piece, add(at, mul(grip, 3.9 * k)), [mul(grip, 0.5 * k), mul(hd.x, 1.0 * k), mul(cross(grip, hd.x), 1.0 * k)], 0.1, { tag: 'butt' });
  const cylC = add(at, add(mul(a, 2.3 * k), mul(dn, -0.3)));
  c.sc.cone(ring, piece, add(cylC, mul(a, -0.9 * k)), add(cylC, mul(a, 0.9 * k)), 1.2 * k, 1.2 * k, 0.2, { tag: 'cylinder' });
  c.sc.cone(ring, piece, add(at, add(mul(a, -0.8), mul(dn, -1.4 * k))), add(at, add(mul(a, -1.8), mul(dn, -2.2 * k))), 0.45, 0.35, 0.2, { tag: 'hammer' });
  const b0 = add(cylC, mul(a, 0.9 * k));
  const b1 = add(b0, mul(a, look.len));
  c.sc.cone(bar, piece, b0, b1, 0.7 * k, 0.6 * k, 0.3, { tag: 'barrel' });
  const tip = add(b1, mul(a, 1.1 * k));
  c.sc.ell(cry, piece, tip, [mul(a, 1.4 * k), mul(hd.x, 0.95 * k), mul(norm(cross(a, hd.x)), 0.95 * k)], 0.1, { tag: 'crystal' });
  c.glows.push(add(tip, mul(a, 0.6)));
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

// ---------------------------------------------------------------------------------------------
// Hats

interface HatLook {
  ramp: Ramp;
  band?: Ramp;
  /** The brim's half-width (shares of the head's width) and depth, and how far its sides curl up (negative: droop). */
  brim: number;
  brimDeep?: number;
  curl: number;
  /** The crown: how tall (shares of the head's half-height), and its kind. */
  crown: number;
  kind: 'cattleman' | 'flat' | 'point' | 'round';
  /** Stars of cyan thread round the brim. */
  stars?: boolean;
  /** Tipped back (degrees about the head's left), or forward. */
  tilt?: number;
  /** How high on the head the brim sits (a share of its half-height). */
  at?: number;
}

/**
 * A COWBOY'S HAT: a brim round the head at the brow, its sides curled up (or hanging), a crown on it creased down the middle
 * and pinched at the front, a band round its foot; or a flat crown, a round one, or one drawn up into a bent point.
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
        // its edge bound a tone darker, the underside in shadow; stars of cyan thread on the top of it
        const b = onBall(hh.prim as Ell, hh.p);
        if (b[2] < -0.2) return shadeOf(ramp, Math.min(hh.tone, 2) - 1);
        if (Math.hypot(b[0], b[1]) > 0.9) return shadeOf(ramp, hh.tone - 1);
        if (stars && b[2] > 0.2) {
          const ang = Math.atan2(b[1], b[0]);
          const r = Math.hypot(b[0], b[1]);
          if (r > 0.5 && r < 0.86 && Math.abs(((ang * 7) / Math.PI) % 2) < 0.34) return CYAN[3];
        }
      }
      return null;
    },
  });
  const brimD = h.brimDeep ?? h.brim * 0.62;
  // the brim, flat in the middle, wide from side to side and shallow front to back
  c.sc.ell(hm, 'hat', P(0, 0, 0), [mul(ff, R[0] * brimD), mul(hl, R[1] * h.brim * 0.8), mul(uf, 0.4)], 0.2, { tag: 'brim' });
  // its sides curled up (or let hang): each a leaf of it turned up about the line from front to back
  for (const sd of [1, -1]) {
    const ang = Math.atan(h.curl * 0.9);
    const lean = norm(add(mul(hl, sd * Math.cos(ang)), mul(uf, Math.sin(ang))));
    const upw = norm(cross(ff, lean));
    const upw2 = dot3(upw, uf) < 0 ? mul(upw, -1) : upw;
    const off = R[1] * h.brim * 0.72;
    c.sc.ell(hm, 'hat', add(P(0, sd * h.brim * 0.62, 0), mul(lean, off * 0.32)), [mul(ff, R[0] * brimD * 0.78), mul(lean, off * 0.42), mul(upw2, 0.38)], 0.35, { tag: 'curl' });
  }
  // the crown
  const ch = R[2] * h.crown;
  if (h.kind === 'point') {
    const foot = P(0, 0, 0.3);
    // (stood up a little way, then let fall over sideways, as a witch's hat goes soft with years)
    const knee = P(-0.15, 0.1, ch * 0.62);
    const tip = P(-0.5, 1.7, ch * 0.6);
    c.sc.cone(hm, 'hat', foot, knee, R[1] * 0.98, R[1] * 0.5, 0.6, { tag: 'crown' });
    c.sc.cone(hm, 'hat', knee, tip, R[1] * 0.5, 0.3, 0.7, { tag: 'crown' });
  } else if (h.kind === 'flat') {
    c.sc.box(hm, 'hat', P(0, 0, ch * 0.5), [mul(ff, R[0] * 0.82), mul(hl, R[1] * 0.9), mul(uf, ch * 0.5)], 0.2, 0.25, { tag: 'crown' });
  } else if (h.kind === 'round') {
    c.sc.ell(hm, 'hat', P(0, 0, ch * 0.25), [mul(ff, R[0] * 0.9), mul(hl, R[1] * 0.95), mul(uf, ch * 0.75)], 0.5, { tag: 'crown' });
  } else {
    c.sc.box(hm, 'hat', P(-0.02, 0, ch * 0.45), [mul(ff, R[0] * 0.8), mul(hl, R[1] * 0.86), mul(uf, ch * 0.5)], 1.0, 0.3, { tag: 'crown' });
    // the crease down its top, the pinch either side of its front
    c.sc.box(hm, 'hat', P(-0.05, 0, ch * 0.98), [mul(ff, R[0] * 0.7), mul(hl, 0.45), mul(uf, 0.6)], 0.3, 0.6, { tag: 'crease', carve: true });
    for (const sd of [1, -1]) c.sc.ell(hm, 'hat', P(0.75, sd * 0.72, ch * 0.72), [mul(ff, 1.1), mul(hl, 0.7), mul(uf, 1.2)], 0.6, { tag: 'pinch', carve: true });
  }
  if (h.band) {
    const bm = c.sc.mat({ ramp: h.band });
    const k = h.kind === 'point' ? 1.02 : 0.9;
    c.sc.ell(bm, 'hat', P(-0.02, 0, 0.55), [mul(ff, R[0] * k + 0.25), mul(hl, R[1] * (h.kind === 'point' ? 1.0 : 0.95) + 0.25), mul(uf, 0.55)], 0.1, { tag: 'band' });
  }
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
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / n;
    const near = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (near < gap) continue;
    const dir = norm(add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
    const top = add(beltC, add(mul(fw0, Math.cos(a) * rx), mul(sd0, Math.sin(a) * ry)));
    const foot = add(top, add(mul(DOWN, len), add(mul(dir, flare), mul(sway, Math.max(0, -Math.cos(a)) + 0.4))));
    const tg = norm(cross([0, 0, 1], dir));
    const along = norm(sub(foot, top));
    const nn = norm(cross(along, tg));
    c.sc.box(mat, i % 2 ? 'skirt' : 'skirt2', lerp3(top, foot, 0.5), [mul(along, Math.hypot(...sub(foot, top)) * 0.5), mul(tg, 2.3), mul(nn, 0.45)], 0.3, 0.8, { tag: 'panel' });
  }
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
// 11: STARBRIM DRIFTER

function drifter(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 58, head: 1.12, shape: { shoulders: 1.08, chest: 1.0, waist: 0.9, hips: 0.92, legs: 1.04, limbs: 1.0 }, bulk: 0.98, skin: SKIN_TAN, brow: '#3a2418',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -14, twist: 6, faceTurn: -22, faceUp: 8, lfx: 2.8 * t, lfy: 2.2 * t, lft: 18, lk: 14, rfx: -2.4 * t, rfy: -2.0 * t, rft: -16, rk: -10,
        lhIn: 0, lhx: 14.5 * t, lhy: 4.5 * t, lhz: -3.0 * t, le: 24,
        rhIn: 0, rhx: 12.0 * t, rhy: 3.0 * t, rhz: -9.5 * t, re: 26,
      };
    },
  });
  const DUSTER = rampOf('#8c4a2c');
  const SHIRT = rampOf('#d8ccb0');
  const VEST = rampOf('#3e3430');
  const JEANS = rampOf('#3c4a66');
  // the shirt, the vest, the gun belt and its empty holsters, the duster over all, open
  upperWear(c, c.mat(SHIRT), 0.35, 'none', 0);
  upperWear(c, c.mat(VEST, (h) => (h.prim.tag === 'coat' && (h.x + h.y) % 9 === 0 ? shadeOf(VEST, h.tone + 1) : null)), 0.6, 'none', 3.2, 1, c.t.belly.c[2] - c.t.belly.h[2] * 0.6);
  legsAndBoots(c, JEANS, rampOf('#5a3422'), true, 0.8, rampOf('#a8743c'));
  spurs(c, IRON);
  gunBelt(c, LEATHER, CRYSTAL);
  holster(c, 1, LEATHER_R, false);
  holster(c, -1, LEATHER_R, false);
  const duster = c.mat(DUSTER, (h) => {
    if (h.prim.tag === 'panel') {
      const b = onBall(h.prim as Ell, h.p);
      if (b[0] > 0.86) return (h.x % 3 === 0) ? CYAN[3] : shadeOf(DUSTER, h.tone - 1);
      if (Math.abs(b[1]) > 0.8) return shadeOf(DUSTER, h.tone - 1);
    }
    return null;
  });
  upperWear(c, duster, 1.0, 'full', 5.0, 1);
  tails(c, duster, 22, 4.2, 0.55, 12);
  // the hands, the wands drawn: the far one levelled, the near one low across the body
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 1), mul(c.l, 0.15)));
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 1), add(mul(c.l, 0.35), mul(c.u, -0.2))));
  // the head: stubble, a red bandana, a dark hat with stars stitched round its brim
  hairShort(c, rampOf('#3a2418'));
  bandana(c, rampOf('#a8302c'));
  cowHat(c, { ramp: rampOf('#5a3e2c'), band: rampOf('#a8743c'), brim: 2.3, curl: 1.0, crown: 1.2, kind: 'cattleman', stars: true });
  return finish(c);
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
// 12: MOON-CROWN WITCH

function moonWitch(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    woman: true, tall: 55, head: 1.16, shape: { shoulders: 0.92, chest: 0.94, waist: 0.82, hips: 1.08, legs: 1.04, limbs: 0.9 }, skin: SKIN_FAIR, brow: '#1e1a22', eyes: '#1a0c1a',
    pose: (B) => {
      const t = B.tall / 55;
      return {
        yaw: -12, twist: 8, side: 3, faceTurn: -24, faceUp: 8, faceTilt: 4, lfx: 2.6 * t, lfy: 2.0 * t, lft: 18, lk: 14, rfx: -2.2 * t, rfy: -2.2 * t, rft: -16, rk: -12,
        lhIn: 0, lhx: 10.5 * t, lhy: -1.0 * t, lhz: -11.0 * t, le: 26,
        rhIn: 0, rhx: 9.5 * t, rhy: 11.5 * t, rhz: -8.0 * t, re: 30,
      };
    },
  });
  const BLOUSE = rampOf('#c8a088');
  const SUEDE = rampOf('#b8946a');
  const SKIRT = rampOf('#5a3a2c');
  upperWear(c, c.mat(BLOUSE), 0.35, 'full', 0, 0.85);
  const suede = c.mat(SUEDE, (h) => {
    // a fringe under the yoke: short strands, light and dark
    if (h.prim.tag === 'fringe') return h.x % 2 === 0 ? shadeOf(SUEDE, h.tone + 1) : shadeOf(SUEDE, h.tone - 1);
    return null;
  });
  upperWear(c, suede, 0.7, 'full', 3.0, 0.85, c.t.belly.c[2] + c.t.belly.h[2] * 0.1);
  for (const sd of [1, -1]) c.sc.ell(suede, 'torso', c.t.front(sd * 0.75, c.t.ribs.h[2] * 0.25, 0.5), [mul(c.f, 0.5), mul(c.l, 2.6), mul(c.u, 1.4)], 0.4, { tag: 'fringe' });
  const sk = c.mat(SKIRT, (h) => ((h.x + Math.floor(h.y / 2)) % 5 === 0 ? shadeOf(SKIRT, h.tone - 1) : null));
  legsAndBoots(c, rampOf('#2e2226'), rampOf('#2e2226'), true, 0.6);
  skirt(c, sk, 15, 6.2, 0.55);
  spurs(c, IRON);
  gunBelt(c, LEATHER_D, null);
  holster(c, -1, LEATHER_R, true, { ...WAND, grip: IVORY, ring: SILVER }, true);
  // the charm bottles on her belt
  const glass = c.sc.mat({ ramp: rampOf('#8ab0b0') });
  const cork = c.sc.mat({ ramp: WOOD_L });
  const wine = c.sc.mat({ ramp: rampOf('#7a2232') });
  const { belly } = c.t;
  for (const [i, ang] of [[0, 0.55], [1, 0.95], [2, 1.35]] as const) {
    const dir = norm(add(mul(c.f, Math.cos(ang)), mul(c.l, Math.sin(ang))));
    const p = add(belly.c, add(mul(dir, belly.h[0] * 0.5 + belly.h[1] * 0.5 + 2.2), mul(c.u, -belly.h[2] * 1.2)));
    c.sc.ell(i === 1 ? wine : glass, 'hips', p, [mul(c.f, 1.0), mul(c.l, 1.0), mul(c.u, 1.2)], 0.1, { tag: 'bottle' });
    if (i !== 1) gem(c, add(p, mul(dir, 0.5)), 0.6, 'hips', i === 0);
    c.sc.cone(glass, 'hips', add(p, mul(c.u, 1.0)), add(p, mul(c.u, 2.0)), 0.45, 0.4, 0.1, { tag: 'neck' });
    c.sc.ell(cork, 'hips', add(p, mul(c.u, 2.2)), [mul(c.f, 0.45), mul(c.l, 0.45), mul(c.u, 0.4)], 0.05, { tag: 'cork' });
  }
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 1), mul(c.l, 0.25)), { ...WAND, grip: IVORY, ring: SILVER, len: 8 });
  hand(c, 'R', skin, true);
  hairLong(c, rampOf('#221c26'), 'braid');
  const HAT = rampOf('#7a2232');
  cowHat(c, { ramp: HAT, band: rampOf('#1e1418'), brim: 2.2, curl: 0.55, crown: 2.0, kind: 'point' });
  // a crescent moon of cyan thread on the crown
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + i * 0.45;
    c.sc.mark(c.hat(0.62 + Math.cos(a) * 0.12, -0.1 + Math.sin(a) * 0.28, 1.55 + Math.sin(a) * 0.0 + i * 0.0), CYAN[3]);
  }
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 13: HEX PROSPECTOR

function prospector(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 53, head: 1.2, shape: { shoulders: 1.02, chest: 0.98, waist: 1.0, hips: 0.95, legs: 0.94, limbs: 0.95 }, bulk: 0.9, skin: SKIN_RUDDY, brow: '#d8d4cc',
    pose: (B) => {
      const t = B.tall / 53;
      return {
        pz: -1.0 * t, yaw: -14, hunch: 30, bend: 6, twist: 6, faceTurn: -20, faceUp: 14, lfx: 2.6 * t, lfy: 2.6 * t, lft: 20, lk: 20, rfx: -2.2 * t, rfy: -2.4 * t, rft: -18, rk: -16,
        lhIn: 0, lhx: 12.5 * t, lhy: 3.0 * t, lhz: -2.0 * t, le: 30,
        rhIn: 0, rhx: 2.2 * t, rhy: -3.8 * t, rhz: -13.5 * t, re: 26,
      };
    },
  });
  const FLANNEL = rampOf('#a83a30');
  const CANVAS_ = rampOf('#a89870');
  const flannel = c.mat(FLANNEL, (h) => ((Math.floor(h.x / 2) + Math.floor(h.y / 2)) % 3 === 0 ? shadeOf(FLANNEL, h.tone - 1) : null));
  // the staff-wand slung across his back first: it is behind him
  const { s } = c.w;
  const back = mul(c.f, -c.t.ribs.h[0] - 2.4);
  staffWand(c, add(s.pelvis, add(back, add(mul(c.l, 9), mul(c.u, -4)))), add(s.neck, add(back, add(mul(c.l, -6.5), mul(c.u, 8)))), 'staff', WOOD_L);
  upperWear(c, flannel, 0.5, 'rolled', 0, 0.95);
  legsAndBoots(c, CANVAS_, rampOf('#4a3426'), false, 1.0);
  spurs(c, IRON);
  // suspenders, the sling of the staff across his chest
  const strap = c.sc.mat({ ramp: LEATHER });
  for (const sd of [1, -1]) c.t.strapOver(strap, c.t.shoulderTop(sd, 0.9), c.t.hipFront(sd), 0.5, 0.5, 'strap');
  c.t.strapOver(c.sc.mat({ ramp: LEATHER_D }), c.t.shoulderTop(-1, 0.6), c.t.hipFront(1), 0.6, 0.9, 'sling');
  gunBelt(c, LEATHER_D, BRASS);
  // the spellbook holstered on his near hip: a red cover, its pages' edge, a cyan rune on it, a strap round it
  const { belly } = c.t;
  const out = mul(c.l, -1);
  const bc = add(belly.c, add(mul(out, belly.h[1] + 1.4), add(mul(c.u, -belly.h[2] * 1.5), mul(c.f, belly.h[0] * 0.6 + 1.6))));
  const COVER = rampOf('#6a2a2a');
  const book = c.sc.mat({
    ramp: COVER,
    paint: (h) => {
      const b = onBall(h.prim as Ell, h.p);
      if (h.prim.tag !== 'book') return null;
      // (its pages' edge at the side; on its cover a rune of cyan, a line down and two across)
      if (b[2] > 0.82 && Math.abs(b[0]) < 0.62) return shadeOf(IVORY, h.tone);
      if (b[0] > 0.6 && Math.abs(b[2]) < 0.42 && Math.abs(b[1]) < 0.5) return (Math.abs(b[2]) < 0.12 || Math.abs(b[1] - 0.25) < 0.09 || Math.abs(b[1] + 0.2) < 0.09) ? CYAN[3] : null;
      return null;
    },
  });
  // (its cover turned to face forward and out)
  const nrm = norm(add(mul(c.f, 0.75), mul(out, 0.65)));
  const wid = norm(cross(c.u, nrm));
  c.sc.box(book, 'book', bc, [mul(nrm, 1.0), mul(c.u, 2.8), mul(wid, 2.2)], 0.4, 0.1, { tag: 'book' });
  c.sc.box(strap, 'book', add(bc, mul(c.u, 1.5)), [mul(nrm, 1.15), mul(c.u, 0.4), mul(wid, 2.35)], 0.2, 0.05, { tag: 'strap' });
  c.glows.push(add(bc, mul(nrm, 1.2)));
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 1), add(mul(c.l, 0.1), mul(c.u, 0.25))), { ...WAND, barrel: WOOD, len: 6 });
  hand(c, 'R', skin);
  hairShort(c, rampOf('#d8d4cc'), 0.4);
  beard(c, rampOf('#e0dcd4'), 9);
  cowHat(c, { ramp: rampOf('#6e6a52'), band: rampOf('#3a3028'), brim: 2.0, curl: -0.45, crown: 1.05, kind: 'round', tilt: 8 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 14: RUNE-MASK KID

function runeKid(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 50, head: 1.28, shape: { shoulders: 0.92, chest: 0.9, waist: 0.86, hips: 0.88, legs: 1.02, limbs: 0.88 }, bulk: 0.82, skin: SKIN_BROWN, brow: '#1a1014',
    pose: (B) => {
      const t = B.tall / 50;
      return {
        pz: -0.8 * t, yaw: -10, bend: 6, twist: 4, faceTurn: -18, faceUp: 10, lfx: 3.0 * t, lfy: 3.2 * t, lft: 22, lk: 18, rfx: -2.6 * t, rfy: -3.0 * t, rft: -20, rk: -16,
        lhIn: 0, lhx: 8.0 * t, lhy: -11.0 * t, lhz: -9.0 * t, le: 30,
        rhIn: 0, rhx: 9.0 * t, rhy: 11.5 * t, rhz: -8.0 * t, re: 30,
      };
    },
  });
  const SHIRT = rampOf('#9a4a36');
  const VEST = rampOf('#4a6e44');
  upperWear(c, c.mat(SHIRT, (h) => ((h.x + h.y) % 6 === 0 ? shadeOf(SHIRT, h.tone - 1) : null)), 0.4, 'full', 0, 0.85);
  upperWear(c, c.mat(VEST), 0.75, 'none', 1.8, 0.85, c.t.belly.c[2] - c.t.belly.h[2] * 0.4);
  // its fleece collar
  const fleece = c.sc.mat({ ramp: IVORY, paint: (h) => ((h.x * 2 + h.y) % 4 === 0 ? shadeOf(IVORY, h.tone - 1) : null) });
  for (const sd of [1, -1]) c.sc.ell(fleece, 'torso', add(c.t.shoulderTop(sd, 1.2), mul(c.l, -sd * 0.8)), [mul(c.f, 2.8), mul(c.l, 2.8), mul(c.u, 1.6)], 0.6, { tag: 'fleece' });
  legsAndBoots(c, rampOf('#4a4a5a'), rampOf('#4a2e1e'), true, 0.7);
  chaps(c, rampOf('#7a4a2c'), false, SILVER);
  spurs(c, IRON);
  gunBelt(c, LEATHER, CRYSTAL);
  holster(c, 1, LEATHER_R, false);
  holster(c, -1, LEATHER_R, false);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 0.2), add(mul(c.l, -1), mul(c.u, 0.35))), { ...WAND, len: 6 });
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 0.2), add(mul(c.l, 1), mul(c.u, 0.35))), { ...WAND, len: 6 });
  hairShort(c, rampOf('#1a1014'));
  bandana(c, rampOf('#2a5a8a'), true, true);
  c.glows.push(c.hat(1.1, 0, -0.42));
  cowHat(c, { ramp: rampOf('#7a7268'), band: rampOf('#2a2228'), brim: 2.35, curl: 0.8, crown: 1.25, kind: 'cattleman' });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 15: STAR-BADGE SHERIFF

function sheriff(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 57, head: 1.14, shape: { shoulders: 1.2, chest: 1.26, waist: 1.3, hips: 1.1, legs: 0.96, depth: 1.18, limbs: 1.12 }, bulk: 1.12, skin: SKIN_RUDDY, brow: '#8a8480',
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -16, twist: 4, side: -3, faceTurn: -20, faceUp: 8, lfx: 2.6 * t, lfy: 3.4 * t, lft: 16, lk: 12, rfx: -2.2 * t, rfy: -3.4 * t, rft: -18, rk: -12,
        lhIn: 0, lhx: 2.4 * t, lhy: 3.0 * t, lhz: -13.0 * t, le: 18,
        rhIn: 0, rhx: 1.5 * t, rhy: -8.5 * t, rhz: 15.5 * t, re: 40,
      };
    },
  });
  const SHIRT = rampOf('#e8e2d4');
  const VEST = rampOf('#2c3a5e');
  upperWear(c, c.mat(SHIRT), 0.4, 'rolled', 0, 1.1);
  upperWear(c, c.mat(VEST, (h) => (h.prim.tag === 'coat' && (h.x * 3 + h.y) % 11 === 0 ? shadeOf(VEST, h.tone + 1) : null)), 0.8, 'none', 3.4, 1.1, c.t.belly.c[2] - c.t.belly.h[2] * 0.85);
  legsAndBoots(c, rampOf('#5e5044'), rampOf('#3e2a20'), true, 1.0, rampOf('#a8743c'));
  spurs(c, IRON);
  gunBelt(c, LEATHER, BRASS, BRASS, 0.95, 1.4);
  holster(c, 1, LEATHER_R, true, { ...WAND, grip: WOOD_L });
  // the star on his breast: two brass triangles laid one over the other, a crystal at its heart
  const br = c.sc.mat({ ramp: BRASS });
  const sc0 = c.t.front(-0.55, c.t.ribs.h[2] * 0.35, 1.1);
  const n = c.f;
  for (const rot of [0, Math.PI]) {
    const pts = [0, 1, 2].map((i) => {
      const a = rot + Math.PI / 2 + (i * 2 * Math.PI) / 3;
      return add(sc0, add(mul(c.l, Math.cos(a) * 2.3), mul(c.u, Math.sin(a) * 2.3)));
    });
    c.sc.tri(br, 'badge', pts[0], pts[1], pts[2], 0.3, 0.05, { tag: 'star' });
  }
  gem(c, add(sc0, mul(n, 0.4)), 0.75, 'badge');
  const skin = c.m.skin;
  hand(c, 'L', skin);
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.u, 1), add(mul(c.f, 0.15), mul(c.l, -0.1))), { ...WAND, len: 7 });
  hairShort(c, rampOf('#8a8480'));
  handlebar(c, rampOf('#a8a4a0'));
  cowHat(c, { ramp: rampOf('#e0d4b4'), band: rampOf('#5a3a2a'), brim: 2.25, curl: 0.95, crown: 1.7, kind: 'cattleman' });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 16: RUNE-DUSTER SORCERESS

function runeDuster(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    woman: true, tall: 58, head: 1.1, shape: { shoulders: 0.94, chest: 0.92, waist: 0.82, hips: 1.0, legs: 1.08, limbs: 0.9 }, skin: SKIN_FAIR, brow: '#a8aab8', eyes: '#1a0c1a',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -14, twist: 6, faceTurn: -22, faceUp: 6, lfx: 2.2 * t, lfy: 1.8 * t, lft: 14, lk: 10, rfx: -2.0 * t, rfy: -1.8 * t, rft: -14, rk: -10,
        lhIn: 0, lhx: 13.0 * t, lhy: -13.0 * t, lhz: -3.0 * t, le: 30,
        rhIn: 0, rhx: 9.0 * t, rhy: 10.0 * t, rhz: -8.0 * t, re: 40,
      };
    },
  });
  const ROBE = rampOf('#ece6d6', 1.3);
  const DUSTER = rampOf('#2c5a48');
  const robe = c.mat(ROBE, (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(ROBE, h.tone - 1) : h.prim.tag === 'skirt' ? shadeOf(ROBE, h.tone + 1) : null));
  upperWear(c, robe, 0.35, 'full', 0, 0.85);
  legsAndBoots(c, rampOf('#2a2228'), rampOf('#2a2228'), true, 0.5);
  skirt(c, robe, 27, 6.5, 0.4);
  spurs(c, SILVER);
  gunBelt(c, rampOf('#5a4632'), null, SILVER, 0.6, 1.0);
  holster(c, -1, LEATHER_R, false);
  // the duster, open, to the ankle, its edges and hem stitched with runes of cyan thread
  const duster = c.mat(DUSTER, (h) => {
    const tg = h.prim.tag;
    if (tg === 'panel') {
      const b = onBall(h.prim as Ell, h.p);
      if (b[0] > 0.8) return (h.x % 2 === 0) ? CYAN[3] : shadeOf(DUSTER, h.tone - 1);
      if (Math.abs(b[1]) > 0.8) {
        if (Math.floor((b[0] + 1) * 6) % 2 === 0 && (h.y % 3 === 0)) return CYAN[2];
        return shadeOf(DUSTER, h.tone - 1);
      }
    }
    return null;
  });
  upperWear(c, duster, 0.95, 'full', 5.6, 0.85);
  tails(c, duster, 28, 5.0, 0.6, 12, mul(c.f, -2.5));
  // a high collar standing up behind her jaw
  c.sc.cone(duster, 'torso', add(c.w.s.neck, mul(c.u, -1.2)), add(c.w.s.neck, add(mul(c.u, 3.0), mul(c.f, -0.8))), 3.2, 4.0, 0.6, { tag: 'collar', cuts: [{ n: c.f, o: dot3(c.f, c.w.s.neck) + 0.2 }] });
  const skin = c.m.skin;
  const pale: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 10 };
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 0.1), add(mul(c.l, -1), mul(c.u, 1.0))), { ...pale, len: 11 });
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 0.2), add(mul(c.l, 1), mul(c.u, -0.1))), pale);
  hairLong(c, rampOf('#b4b6c4'), 'long');
  cowHat(c, { ramp: rampOf('#4a5464'), band: rampOf('#22262e'), brim: 2.0, curl: 0.3, crown: 0.95, kind: 'flat', tilt: 10 });
  // runes of cyan thread round the band
  for (let i = 0; i < 4; i++) c.sc.mark(c.hat(0.75, -0.6 + i * 0.4, 0.92), CYAN[3]);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 17: CARD-SHARP CONJURER

function cardSharp(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 58, head: 1.1, shape: { shoulders: 1.0, chest: 0.94, waist: 0.84, hips: 0.88, legs: 1.08, limbs: 0.92 }, bulk: 0.9, skin: SKIN_TAN, brow: '#14101a',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -16, twist: 4, side: 2, faceTurn: -22, faceUp: 6, faceTilt: -4, lfx: 2.2 * t, lfy: 1.4 * t, lft: 14, lk: 8, rfx: -2.0 * t, rfy: -2.0 * t, rft: -14, rk: -10,
        lhIn: 0, lhx: 6.0 * t, lhy: 3.0 * t, lhz: -16.5 * t, le: 16,
        rhIn: 0, rhx: 5.0 * t, rhy: -9.0 * t, rhz: 5.5 * t, re: 50,
      };
    },
  });
  const COAT = rampOf('#ddd2b8');
  const VEST = rampOf('#7a2030');
  upperWear(c, c.mat(rampOf('#f0ece4')), 0.35, 'full', 0, 0.9);
  upperWear(c, c.mat(VEST, (h) => ((h.x + h.y * 2) % 5 === 0 ? shadeOf(BRASS, h.tone - 1) : null)), 0.6, 'none', 2.6, 0.9, c.t.belly.c[2] - c.t.belly.h[2] * 0.9);
  legsAndBoots(c, rampOf('#4a4652'), rampOf('#1e1a20'), true, 0.6);
  spurs(c, SILVER);
  // a string tie, a watch chain
  const tie = c.sc.mat({ ramp: EBONY });
  const nk = add(c.w.s.neck, add(mul(c.f, 2.0), mul(c.u, -1.0)));
  for (const sd of [1, -1]) c.sc.cone(tie, 'torso', nk, add(nk, add(mul(c.u, -5.5), add(mul(c.l, sd * 0.6), mul(c.f, 0.6)))), 0.3, 0.3, 0.05, { tag: 'tie' });
  c.sc.ell(c.sc.mat({ ramp: SILVER }), 'torso', nk, [mul(c.f, 0.4), mul(c.l, 0.6), mul(c.u, 0.6)], 0.05, { tag: 'clasp' });
  // the ivory frock coat to the knee
  const coat = c.mat(COAT, (h) => (h.prim.tag === 'panel' && Math.abs(onBall(h.prim as Ell, h.p)[1]) > 0.8 ? shadeOf(COAT, h.tone - 1) : null));
  upperWear(c, coat, 0.9, 'full', 5.2, 0.9);
  tails(c, coat, 16, 2.5, 0.75, 12);
  // a second wand's grip by his ribs, in a shoulder holster under the coat
  const gm = c.sc.mat({ ramp: IVORY });
  const gp = c.t.front(0.62, -c.t.ribs.h[2] * 0.2, 0.9);
  c.sc.cone(gm, 'torso', gp, add(gp, add(mul(c.u, 2.6), mul(c.f, 0.6))), 0.75, 0.85, 0.1, { tag: 'grip' });
  gunBelt(c, LEATHER_D, null, SILVER, 0.6, 1.2);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 0.55), add(mul(c.u, -1), mul(c.l, 0.1))), { barrel: EBONY, grip: IVORY, ring: SILVER, len: 8 });
  // the near hand up by his shoulder, three spell cards fanned in it
  const hr = hand(c, 'R', skin);
  const cardM = c.sc.mat({
    ramp: rampOf('#2c3a6e'),
    paint: (h) => {
      const b = onBall(h.prim as Ell, h.p);
      if (Math.abs(b[0]) < 0.3 && Math.abs(b[1]) < 0.42) return CYAN[(Math.abs(b[1]) < 0.15 ? 3 : 2)];
      if (Math.abs(b[0]) > 0.78 || Math.abs(b[1]) > 0.84) return '#f0ece0';
      return null;
    },
  });
  for (const [i, ang] of [[0, -0.5], [1, 0], [2, 0.5]] as const) {
    const up = norm(add(mul(c.u, Math.cos(ang)), mul(c.l, -Math.sin(ang))));
    const side = norm(cross(c.f, up));
    const cc = add(hr.c, add(mul(up, 3.4), mul(c.f, 1.4 + i * 0.25)));
    c.sc.box(cardM, `card${i}`, cc, [mul(side, 1.8), mul(up, 2.6), mul(c.f, 0.15)], 0.1, 0.0, { tag: 'card' });
  }
  hairShort(c, rampOf('#14101a'));
  c.sc.ell(c.sc.mat({ ramp: rampOf('#14101a'), meld: true }), 'head', c.hat(0.92, 0, -0.33), [mul(c.hf, 0.4), mul(c.hl, 1.7), mul(c.hu, 0.35)], 0.2, { tag: 'tash' });
  cowHat(c, { ramp: rampOf('#1e1a20'), band: rampOf('#8a2030'), brim: 2.0, curl: 0.15, crown: 1.0, kind: 'flat', tilt: 8 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 18: CRYSTAL CARBINE RANGER

function carbine(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    woman: true, tall: 56, head: 1.14, shape: { shoulders: 1.0, chest: 0.98, waist: 0.86, hips: 1.04, legs: 1.04, limbs: 0.98 }, skin: SKIN_DEEP, brow: '#0e080c', eyes: '#0e080c',
    pose: (B) => {
      const t = B.tall / 56;
      return {
        pz: -0.8 * t, yaw: -18, twist: 10, bend: 4, faceTurn: -22, faceUp: 8, lfx: 3.0 * t, lfy: 2.8 * t, lft: 20, lk: 16, rfx: -2.6 * t, rfy: -2.6 * t, rft: -18, rk: -14,
        lhIn: 0, lhx: 13.0 * t, lhy: -1.5 * t, lhz: -9.0 * t, le: 24,
        rhIn: 0, rhx: 5.5 * t, rhy: 2.5 * t, rhz: -12.0 * t, re: 30,
      };
    },
  });
  const SHIRT = rampOf('#3e4e62');
  upperWear(c, c.mat(SHIRT), 0.45, 'rolled', 0, 0.95);
  legsAndBoots(c, rampOf('#3a3238'), rampOf('#5a3a26'), true, 0.7);
  chaps(c, rampOf('#b89060'), true);
  spurs(c, IRON);
  // the bandolier of crystal rounds from her near shoulder to her far hip
  const strap = c.sc.mat({ ramp: LEATHER });
  const a = c.t.shoulderTop(-1, 0.8);
  const b = c.t.hipFront(1);
  c.t.strapOver(strap, a, b, 0.8, 0.9, 'strap');
  const cry = c.sc.mat({ ramp: CRYSTAL });
  for (let i = 0; i < 6; i++) {
    // (along the strap, brought forward to the front of her chest)
    const base = lerp3(a, b, 0.12 + i * 0.1);
    const p = add(base, mul(c.f, c.t.ribs.h[0] * 0.95 + 1.6 - dot3(sub(base, c.t.ribs.c), c.f)));
    c.sc.cone(cry, 'torso', add(p, mul(c.u, -0.8)), add(p, mul(c.u, 0.8)), 0.55, 0.4, 0.05, { tag: 'round' });
  }
  gunBelt(c, LEATHER_D, CRYSTAL);
  holster(c, 1, LEATHER_R, true);
  holster(c, -1, LEATHER_R, true);
  const skin = c.m.skin;
  // the carbine: a stock under her near arm, a brass action, a long barrel, a crystal at the muzzle
  const hr = hand(c, 'R', skin);
  const hl = hand(c, 'L', skin);
  const aim = norm(sub(hl.c, hr.c));
  const st = c.sc.mat({ ramp: WOOD });
  const stockEnd = add(hr.c, add(mul(aim, -6.5), mul(c.u, -0.6)));
  c.sc.box(st, 'gun', lerp3(stockEnd, hr.c, 0.5), [mul(aim, 3.6), mul(norm(cross(aim, c.u)), 0.9), mul(c.u, 1.5)], 0.6, 0.3, { tag: 'stock' });
  const act = c.sc.mat({ ramp: BRASS });
  c.sc.box(act, 'gun', add(hr.c, mul(aim, 2.0)), [mul(aim, 2.0), mul(norm(cross(aim, c.u)), 0.85), mul(c.u, 1.2)], 0.3, 0.1, { tag: 'action' });
  staffWand(c, add(hr.c, mul(aim, 4.0)), add(hr.c, mul(aim, 21)), 'gun', EBONY, 0.75);
  hand(c, 'R', skin);
  hand(c, 'L', skin);
  hairLong(c, rampOf('#0e080c'), 'bun');
  bandana(c, rampOf('#d8a838'));
  cowHat(c, { ramp: rampOf('#2a2628'), band: rampOf('#9a8a6a'), brim: 2.1, curl: 0.45, crown: 1.1, kind: 'cattleman' });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 19: SPUR-SPARK TRICKSHOT

function trickshot(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    tall: 56, head: 1.16, shape: { shoulders: 1.0, chest: 0.94, waist: 0.84, hips: 0.88, legs: 1.06, limbs: 0.9 }, bulk: 0.88, skin: SKIN_TAN, brow: '#14101a',
    pose: (B) => {
      const t = B.tall / 56;
      return {
        yaw: -12, twist: 8, side: -4, faceTurn: -20, faceUp: 10, lfx: 3.0 * t, lfy: 2.6 * t, lft: 22, lk: 16, rfx: -2.4 * t, rfy: -2.6 * t, rft: -18, rk: -14,
        lhIn: 0, lhx: 4.0 * t, lhy: 6.5 * t, lhz: 13.0 * t, le: 50,
        rhIn: 0, rhx: 12.0 * t, rhy: 5.5 * t, rhz: -9.0 * t, re: 24,
      };
    },
  });
  const SHIRT = rampOf('#a8c8e0');
  const JACKET = rampOf('#24346a');
  upperWear(c, c.mat(SHIRT), 0.35, 'full', 0, 0.88);
  const jacket = c.mat(JACKET, (h) => {
    // white stitching along its edges and in curls on its front
    if ((h.prim.tag === 'coat' || h.prim.tag === 'sleeve') && (h.x * 3 + h.y * 2) % 13 === 0) return IVORY[4];
    return null;
  });
  upperWear(c, jacket, 0.7, 'full', 4.2, 0.88, c.t.ribs.c[2] - c.t.ribs.h[2] * 0.35);
  // the red sash, its tails hanging at his hip
  const SASH = rampOf('#b02a2a');
  const sash = c.sc.mat({ ramp: SASH, paint: (h) => ((h.x + h.y) % 4 === 0 ? shadeOf(SASH, h.tone - 1) : null) });
  const bc = c.t.waistBand(sash, 1.8, 1.0, 0.4);
  const knot = add(bc, add(mul(c.f, c.t.belly.h[0] * 0.6 + 1.2), mul(c.l, -(c.t.belly.h[1] * 0.8 + 0.6))));
  c.sc.ell(sash, 'hips', knot, [mul(c.f, 1.1), mul(c.l, 1.0), mul(c.u, 1.1)], 0.3, { tag: 'knot' });
  for (const [kk, len] of [[0.9, 8.0], [-0.3, 6.4]] as const) c.sc.cone(sash, 'hips', knot, add(knot, add(mul(c.f, kk), add(mul(c.l, -0.8), mul(c.u, -len)))), 1.0, 0.75, 0.3, { tag: 'tail' });
  // flared trousers, silver conchos down the seam
  const TR = rampOf('#1e1a22');
  c.t.legsIn(c.mat(TR, (h) => (h.prim.tag === 'shin' && Math.abs(onCone(h.prim as Cone, h.p, h.prim.piece.endsWith('L') ? c.l : mul(c.l, -1)).around) < 0.4 && h.y % 3 === 0 ? SILVER[4] : null)), 1.92, 1.2);
  const bm = c.sc.mat({ ramp: rampOf('#3a2620'), paint: (h) => (h.prim.tag === 'sole' ? shadeOf(rampOf('#3a2620'), h.tone - 2) : null) });
  c.t.boots(bm, false, null);
  spurs(c, SILVER, true);
  gunBelt(c, LEATHER_D, null, SILVER, 0.95, 1.5);
  holster(c, -1, LEATHER_D, false);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  const tip = wandIn(c, hl, add(mul(c.u, 0.6), add(mul(c.f, 0.6), mul(c.l, 0.5))), { barrel: EBONY, grip: IVORY, ring: SILVER, len: 5 });
  // the wand spun round his finger: the path of its crystal, a ring of cyan sparks round his fist
  const spark = c.sc.mat({ ramp: CRYSTAL });
  const r = Math.hypot(...sub(tip, hl.c));
  const ax1 = norm(sub(tip, hl.c));
  const ax2 = norm(cross(ax1, hl.x));
  for (let i = 1; i < 9; i++) {
    const a = (i / 10) * Math.PI * 2;
    const p = add(hl.c, add(mul(ax1, Math.cos(a) * r), mul(ax2, Math.sin(a) * r)));
    c.sc.ell(spark, 'spin', p, [mul(c.f, 0.45), mul(c.l, 0.45), mul(c.u, 0.45)], 0.0, { tag: 'spark' });
  }
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 1), add(mul(c.l, 0.3), mul(c.u, -0.15))), { barrel: EBONY, grip: IVORY, ring: SILVER, len: 8 });
  hairShort(c, rampOf('#14101a'), 0.3);
  // a grin
  c.sc.mark(c.hat(0.95, 0.05, -0.45), '#f4ece4', 2, 1, -1, 0);
  cowHat(c, { ramp: rampOf('#d4c09a'), band: rampOf('#2a2028'), brim: 2.45, curl: 0.2, crown: 0.85, kind: 'flat', tilt: 6 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 20: VEILED WIDOW

function widow(): { d: Drawn; glows: [number, number][] } {
  const c = begin({
    woman: true, tall: 57, head: 1.12, shape: { shoulders: 0.94, chest: 0.96, waist: 0.8, hips: 1.04, legs: 1.04, limbs: 0.9 }, skin: SKIN_BROWN, brow: '#14101a', eyes: '#0e080c',
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -16, twist: 4, faceTurn: -22, faceUp: 4, lfx: 1.6 * t, lfy: 1.2 * t, lft: 12, lk: 8, rfx: -1.4 * t, rfy: -1.2 * t, rft: -12, rk: -8,
        lhIn: 0, lhx: 7.0 * t, lhy: 4.0 * t, lhz: -15.5 * t, le: 22,
        rhIn: 0, rhx: 7.5 * t, rhy: -3.5 * t, rhz: -15.0 * t, re: 22,
      };
    },
  });
  const DRESS = rampOf('#3c3648', 1.5);
  const dress = c.mat(DRESS, (h) => {
    if (h.prim.tag === 'skirt') {
      const { t } = onCone(h.prim as Cone, h.p, c.f);
      if (t > 0.94) return shadeOf(rampOf('#6a2a30'), h.tone);
      if (t > 0.9 && h.x % 3 === 0) return CYAN[3];
      if ((h.x + Math.floor(h.y / 4)) % 6 === 0) return shadeOf(DRESS, h.tone - 1);
    }
    if (h.prim.tag === 'coat' && Math.abs(dot3(sub(h.p, c.t.ribs.c), c.l)) < 0.4 && h.y % 3 === 0) return shadeOf(rampOf('#6a2a30'), h.tone + 1);
    return null;
  });
  legsAndBoots(c, DRESS, rampOf('#1a161e'), false, 0.5);
  spurs(c, IRON);
  upperWear(c, dress, 0.45, 'full', 0, 0.85);
  skirt(c, dress, 30, 9.5, 0.6, 0.5);
  // the bustle, gathered behind her hips
  c.sc.ell(dress, 'skirt', add(c.t.pel.c, add(mul(c.f, -c.t.pel.h[0] - 2.6), mul(c.u, -1.0))), [mul(c.f, 3.8), mul(c.l, 5.2), mul(c.u, 4.2)], 1.2, { tag: 'bustle' });
  // a lace collar high at her throat, a cameo with a crystal in it
  const lace = c.sc.mat({ ramp: IVORY, paint: (h) => ((h.x + h.y) % 3 === 0 ? shadeOf(IVORY, h.tone - 1) : null) });
  c.sc.cone(lace, 'torso', add(c.w.s.neck, mul(c.u, -1.2)), add(c.w.s.neck, mul(c.u, 1.4)), 3.3, 2.5, 0.5, { tag: 'lace' });
  c.sc.ell(lace, 'torso', c.t.front(0, c.t.ribs.h[2] * 0.75, 0.6), [mul(c.f, 1.0), mul(c.l, 3.6), mul(c.u, 1.6)], 0.6, { tag: 'lace' });
  const cam = c.t.front(0, c.t.ribs.h[2] * 0.45, 1.4);
  c.sc.ell(c.sc.mat({ ramp: SILVER }), 'torso', cam, [mul(c.f, 0.5), mul(c.l, 1.1), mul(c.u, 1.2)], 0.05, { tag: 'cameo' });
  gem(c, add(cam, mul(c.f, 0.4)), 0.65);
  // the gun belt slung over the skirt, two holsters, both empty
  gunBelt(c, LEATHER, SILVER, SILVER, 1.25, 2.4);
  holster(c, 1, LEATHER, false);
  holster(c, -1, LEATHER, false);
  const skin = c.m.skin;
  const white: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 8 };
  const hl = hand(c, 'L', skin, false, c.sc.mat({ ramp: IVORY }));
  wandIn(c, hl, add(mul(c.f, 0.75), add(mul(c.u, -1), mul(c.l, 0.15))), white);
  const hr = hand(c, 'R', skin, false, c.sc.mat({ ramp: IVORY }));
  wandIn(c, hr, add(mul(c.f, 0.8), add(mul(c.u, -1), mul(c.l, 0.3))), white);
  hairLong(c, rampOf('#a8a4a8'), 'bun');
  // the veil: a black net from the brim to her nose, stars of cyan thread in it
  const veil = c.sc.mat({
    ramp: SKIN_BROWN,
    paint: (h) => {
      const [, lf, fu] = onHead(c.w, h.p);
      if (Math.abs(lf - 0.3) < 0.07 && Math.abs(fu - 0.12) < 0.07) return CYAN[3];
      if ((h.x + h.y) % 4 === 0 && h.y % 2 === 0) return '#120e16';
      return shadeOf(SKIN_BROWN, h.tone + 1);
    },
  });
  c.sc.ell(veil, 'veil', c.hat(0.25, 0, 0.12), [mul(c.hf, c.R[0] * 0.98), mul(c.hl, c.R[1] * 1.08), mul(c.hu, c.R[2] * 0.42)], 0.2, { tag: 'veil', cuts: [{ n: mul(c.hf, -1), o: -dot3(c.hf, c.hat(0.2, 0, 0)) }] });
  cowHat(c, { ramp: rampOf('#1e1a22', 1.2), band: rampOf('#6a2a30'), brim: 2.1, curl: 0.25, crown: 0.75, kind: 'flat', tilt: 6 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------

export const SLINGERS: { name: string; line: string; make: () => { d: Drawn; glows: [number, number][] } }[] = [
  { name: 'Starbrim Drifter', line: 'A lean drifter in a rust duster and a brown hat with cyan stars stitched round the brim, both six-gun wands drawn at once.', make: drifter },
  { name: 'Moon-Crown Witch', line: 'A witch of the range: a wine-red hat drawn up to a bent point, a fringed suede jacket, charm bottles on her belt, a pale wand drawn from the hip.', make: moonWitch },
  { name: 'Hex Prospector', line: 'An old bent prospector, white-bearded, a staff-wand slung across his back like a rifle, a spellbook holstered at his hip.', make: prospector },
  { name: 'Rune-Mask Kid', line: 'A young outlaw in a hat too big for him, a blue bandana with a cyan rune over his nose, both wands out in a cross draw.', make: runeKid },
  { name: 'Star-Badge Sheriff', line: 'A big sheriff in a tall cream hat and a navy vest, a brass star with a crystal heart, one wand raised to the sky.', make: sheriff },
  { name: 'Rune-Duster Sorceress', line: 'A tall silver-haired sorceress in a long green duster stitched with cyan runes over ivory robes, her wrists crossed, a pale wand in each hand.', make: runeDuster },
  { name: 'Card-Sharp Conjurer', line: 'A river gambler in an ivory frock coat and a black flat hat, spell cards fanned by his shoulder, a wand low in the other hand.', make: cardSharp },
  { name: 'Crystal Carbine Ranger', line: 'A ranger in fringed buckskin chaps and a bandolier of crystal rounds, a rifle-long staff-wand with a crystal muzzle in both hands.', make: carbine },
  { name: 'Spur-Spark Trickshot', line: 'A young showman in a blue bolero and a red sash, one wand spun round his finger in a ring of cyan, his spurs sparking.', make: trickshot },
  { name: 'Veiled Widow', line: 'A widow in black with a bustle and a gun belt over her skirt, a net veil starred with cyan, two ivory wands drawn and lowered.', make: widow },
];

function main(): void {
  const out = process.argv[2];
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  mkdirSync(out, { recursive: true });
  const meta: Record<string, unknown> = { w: CANVAS3.w, h: CANVAS3.h, ax: CANVAS3.ax, ay: CANVAS3.ay, figures: [] as unknown[] };
  const b = sculptBrawler('front');
  writeFileSync(`${out}/brawler.raw`, Buffer.from(b.px.d.buffer));
  SLINGERS.forEach((sl, i) => {
    const n = 11 + i;
    if (only && !only.includes(n)) return;
    const t0 = Date.now();
    const { d, glows } = sl.make();
    writeFileSync(`${out}/${n}.raw`, Buffer.from(d.px.d.buffer));
    (meta.figures as unknown[]).push({ n, name: sl.name, line: sl.line, glows });
    console.log(n, sl.name, Date.now() - t0, 'ms');
  });
  writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
}
main();
void SKIN_M;
