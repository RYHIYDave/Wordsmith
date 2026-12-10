// THE SPELLSLINGER, ROUND 3 (Dexterity + Intelligence): ten more cowboy mages, numbered 21 to 30. PICTURES ONLY; NOTHING OF
// THE GAME IMPORTS THIS.
//
// His word on round 2, 10 Dec 2026: “Eh, they’re very cowboy, not so much mage”. So in these the mage must read as strongly as
// the cowboy, at the game's size, at a glance: spell-light at work (runes wheeling round a wand's muzzle, a spell circle under
// the boots, runes lit on a duster, crystals grown through a hat, pages and cards hung in the air, a spellbook on a chain),
// mantles and robes under or over the duster, an amulet; hats still of the West (a tall soft crown on a wide brim, a band of
// stars and moons, a brim pinned up like a cavalryman's); wands that look magical first (crystal, carved bone, wood wound
// with runes, a glow down the barrel) and are still held as six-shooters. Cyan is the only light, as the friend's must be.
//
// Drawn as round 2 was and as the Brawler, the Warlock and the Tinkerer are: SCULPTED (src/dev/sculpt.ts) on the heroes' bones
// (src/art/skeleton.ts), a body of one piece of flesh (manBody, womanBody), clothes laid over it with the same tailor
// (tailorFor), five tones lit from the upper left, inked where one stuff meets another, the friend's cyan edge. Each one is
// drawn from the front and from the back.
//
//   npx esbuild docs/mockups/heroes6_sketches/spellslinger3.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   node <tmp>.mjs <outdir>
//   python3 docs/mockups/heroes6_sketches/spellslinger3.py <outdir> <sheet.png> <singles dir>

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
}): Ctx {
  const B = buildOf(o.tall, HEAD_B * o.head, o.shape);
  const q = { ...standing(B), ...o.pose(B) } as Posed;
  const s = solve(B, q);
  const w: Who = { s, B, view: o.view ?? VIEW, spin: 0 };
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
  /** Its magic: a glow down the top of the barrel, bands of runes round it, carved bone, or a barrel of crystal. */
  magic?: 'glow' | 'bands' | 'bone' | 'crystal';
  /** Runes wheeling round the muzzle, this many. */
  orbit?: number;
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
  if (look.magic === 'crystal') c.glows.push(lerp3(b0, b1, 0.6));
  if (look.orbit) {
    // runes wheeling round the muzzle: a ring of sparks about the barrel's line, just behind the crystal
    const s1 = norm(cross(a, Math.abs(dot3(a, c.u)) > 0.8 ? c.f : c.u));
    const s2 = norm(cross(a, s1));
    const rr = 2.9 * Math.max(1, k * 0.85);
    const om = c.sc.mat({ ramp: CRYSTAL });
    for (let i = 0; i < look.orbit; i++) {
      const an = (i / look.orbit) * Math.PI * 2 + 0.3;
      const p = add(tip, add(mul(s1, Math.cos(an) * rr), add(mul(s2, Math.sin(an) * rr), mul(a, -0.6 + (i % 2) * 0.5))));
      c.sc.ell(om, `${piece}orbit`, p, [mul(a, 0.45), mul(s1, 0.55), mul(s2, 0.55)], 0.0, { tag: 'rune' });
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

/** A short mantle over the shoulders (to `len` below the neck), its hem trimmed with a line of cyan light if `trim`. */
function mantle(c: Ctx, ramp: Ramp, len: number, trim: boolean, runes = 0, open = 2.6, stars = false): void {
  const { s } = c.w;
  const { ribs } = c.t;
  // (it hangs from round the base of the neck, over the shoulders and the upper arms, flaring to its hem)
  const top = add(ribs.c, add(mul(c.u, dot3(sub(s.neck, ribs.c), c.u) - 1.0), mul(c.f, -0.3)));
  const foot = add(top, mul(c.u, -len));
  const hemZ = foot[2];
  const mm = c.mat(ramp, both(
    (h) => (trim && h.p[2] < hemZ + 1.1 ? CYAN[h.x % 2 === 0 ? 4 : 3] : null),
    runes > 0 ? (h) => (runeAt(h.x, h.y, runes, 3) ? CYAN[3] : null) : () => null,
    stars ? (h) => ((h.x * 7 + h.y * 11) % 23 === 0 ? CYAN[4] : (h.x * 5 + h.y * 3) % 19 === 0 ? CYAN[2] : null) : () => null,
    (h) => ((h.x + Math.floor(h.y / 2)) % 6 === 0 ? shadeOf(ramp, h.tone - 1) : null),
  ));
  c.sc.cone(mm, 'mantle', top, foot, c.B.shoulderHalf * 0.7 + 1.4, c.B.shoulderHalf + 3.4, 1.0, { tag: 'mantle', cuts: [{ n: DOWN, o: -(hemZ + 0.3) }] });
  if (open > 0) {
    // open down the front from the clasp, so it reads as a mantle and not a coat
    const vAt = add(top, add(mul(c.u, -len * 0.75), mul(c.f, ribs.h[0] + 2.0)));
    c.sc.box(mm, 'mantle', vAt, [mul(c.f, 3.5), mul(norm(add(c.u, mul(c.l, 0.5))), len * 0.7), mul(norm(sub(c.l, mul(c.u, 0.5))), open)], 0.3, 0.4, { carve: true });
  }
  gem(c, add(top, add(mul(c.f, ribs.h[0] * 0.8 + 1.4), mul(c.u, -1.2))), 0.8, 'clasp');
}

/** An amulet on a chain round the neck: a silver setting, a big crystal. */
function amulet(c: Ctx, r = 1.1): void {
  const at = c.t.front(0, c.t.ribs.h[2] * 0.35, 1.2);
  const ch = c.sc.mat({ ramp: SILVER });
  for (const sd of [1, -1]) c.sc.cone(ch, 'amulet', add(c.w.s.neck, add(mul(c.l, sd * 2.2), mul(c.f, 1.0))), add(at, mul(c.u, r)), 0.22, 0.22, 0.05, { tag: 'chain' });
  c.sc.ell(ch, 'amulet', at, [mul(c.f, 0.5), mul(c.l, r * 1.25), mul(c.u, r * 1.3)], 0.05, { tag: 'setting' });
  gem(c, add(at, mul(c.f, 0.4)), r * 0.85, 'amulet');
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
// 21: ORBIT-RUNE MARSHAL

function marshal(): Made {
  const c = begin({
    tall: 58, head: 1.12, shape: { shoulders: 1.08, chest: 1.0, waist: 0.9, hips: 0.92, legs: 1.04, limbs: 1.0 }, bulk: 0.98, skin: SKIN_TAN, brow: '#3a2418',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -14, twist: 6, faceTurn: -22, faceUp: 8, lfx: 2.8 * t, lfy: 2.4 * t, lft: 18, lk: 14, rfx: -2.4 * t, rfy: -2.2 * t, rft: -16, rk: -10,
        lhIn: 0, lhx: 10.0 * t, lhy: 4.0 * t, lhz: 1.5 * t, le: 30,
        rhIn: 0, rhx: 14.0 * t, rhy: 1.0 * t, rhz: -4.0 * t, re: 24,
      };
    },
  });
  const DUSTER = rampOf('#2a3a66');
  upperWear(c, c.mat(rampOf('#d8ccb0')), 0.35, 'none', 0);
  upperWear(c, c.mat(rampOf('#3e4a48')), 0.6, 'none', 3.0, 1, c.t.belly.c[2] - c.t.belly.h[2] * 0.6);
  legsAndBoots(c, rampOf('#4a3e36'), rampOf('#3a2a22'), true, 0.8, rampOf('#5ad0e0'));
  spurs(c, SILVER);
  gunBelt(c, LEATHER, CRYSTAL);
  holster(c, 1, LEATHER_R, false);
  const duster = c.mat(DUSTER, sigils(['panel', 'coat', 'sleeve'], 0.55, 1));
  upperWear(c, duster, 1.0, 'full', 5.0, 1);
  tails(c, duster, 22, 4.2, 0.55, 12);
  amulet(c, 0.9);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin, true);
  sigilDisc(c, add(hl.c, add(mul(hl.d, 3.0), mul(c.u, 1.2))));
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 0.6), mul(c.l, 0.8)), CRYSTAL_W);
  hairShort(c, rampOf('#3a2418'));
  cowHat(c, { ramp: rampOf('#4a3a2e'), band: rampOf('#1e1a2a'), bandMarks: true, brim: 2.25, curl: 0.8, crown: 2.0, kind: 'soft', tilt: 12 });
  spellCircle(c, 11);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 22: CRYSTAL-CROWN WITCH

function crystalWitch(): Made {
  const c = begin({
    woman: true, tall: 54, head: 1.16, shape: { shoulders: 0.92, chest: 0.96, waist: 0.88, hips: 1.08, legs: 0.98, limbs: 0.9 }, skin: SKIN_FAIR, brow: '#c8c4cc', eyes: '#1a0c1a',
    pose: (B) => {
      const t = B.tall / 54;
      return {
        yaw: -12, twist: 6, bend: 4, faceTurn: -22, faceUp: 8, lfx: 2.2 * t, lfy: 1.8 * t, lft: 16, lk: 12, rfx: -2.0 * t, rfy: -2.0 * t, rft: -14, rk: -10,
        lhIn: 0, lhx: 6.5 * t, lhy: 5.0 * t, lhz: 5.0 * t, le: 50,
        rhIn: 0, rhx: 12.0 * t, rhy: -1.0 * t, rhz: -8.0 * t, re: 26,
      };
    },
  });
  const ROBE = rampOf('#4e6e5a');
  const robe = c.mat(ROBE, both(
    (h) => (h.prim.tag === 'skirt' && (onCone(h.prim as Cone, h.p, c.f).t > 0.95 && onCone(h.prim as Cone, h.p, c.f).t < 0.995) ? CYAN[h.x % 2 === 0 ? 4 : 3] : null),
    sigils(['skirt'], 0.4, 2, false),
    (h) => ((h.x + Math.floor(h.y / 3)) % 6 === 0 ? shadeOf(ROBE, h.tone - 1) : null),
  ));
  upperWear(c, robe, 0.45, 'full', 0, 0.85);
  legsAndBoots(c, rampOf('#2e2622'), rampOf('#3e2a22'), true, 0.5);
  skirt(c, robe, 24, 7.5, 0.5);
  spurs(c, IRON);
  gunBelt(c, LEATHER_D, CRYSTAL, SILVER, 0.7, 1.6);
  holster(c, 1, LEATHER_R, true, BONE_W);
  chainedBook(c, -1, false, rampOf('#5a2a22'));
  mantle(c, rampOf('#8a4a2a'), 8.5, true);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin, true);
  sigilDisc(c, add(hl.c, add(mul(hl.d, 2.0), mul(c.u, 1.6))), 1.9, 8);
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 1), add(mul(c.l, -0.15), mul(c.u, 0.1))), BONE_W);
  hairLong(c, rampOf('#b8b4bc'), 'bun');
  cowHat(c, { ramp: rampOf('#3a3440'), band: rampOf('#8a4a2a'), brim: 2.15, curl: 0.5, crown: 1.15, kind: 'round', crystals: 5, tilt: 12 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 23: PAGE-STORM SCHOLAR

function scholar(): Made {
  const c = begin({
    tall: 55, head: 1.16, shape: { shoulders: 0.96, chest: 0.9, waist: 0.86, hips: 0.9, legs: 1.04, limbs: 0.88 }, bulk: 0.86, skin: SKIN_FAIR, brow: '#5a3a24',
    pose: (B) => {
      const t = B.tall / 55;
      return {
        yaw: -12, twist: 6, faceTurn: -18, faceUp: 14, lfx: 2.2 * t, lfy: 1.8 * t, lft: 16, lk: 12, rfx: -2.0 * t, rfy: -2.0 * t, rft: -14, rk: -10,
        lhIn: 0, lhx: 10.0 * t, lhy: 2.0 * t, lhz: -6.0 * t, le: 40,
        rhIn: 0, rhx: 4.0 * t, rhy: -10.0 * t, rhz: 9.5 * t, re: 36,
      };
    },
  });
  const ROBE = rampOf('#56627a');
  const robe = c.mat(ROBE, both(sigils(['skirt'], 0.18, 4, false), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(ROBE, h.tone - 1) : null)));
  upperWear(c, robe, 0.45, 'full', 0, 0.85);
  legsAndBoots(c, rampOf('#3a3030'), rampOf('#4a3022'), true, 0.6);
  skirt(c, robe, 23, 6.0, 0.45);
  spurs(c, IRON);
  upperWear(c, c.mat(rampOf('#7a5232')), 0.8, 'none', 3.4, 0.85, c.t.belly.c[2] - c.t.belly.h[2] * 0.8);
  gunBelt(c, LEATHER_D, null, BRASS, 0.7, 1.7);
  holster(c, 1, LEATHER, true, RUNEWOOD_W);
  // the storm of pages wheeling round him
  const { s } = c.w;
  const mid = lerp3(s.pelvis, s.neck, 0.6);
  // (laid out as the onlooker sees the floor: across the picture, and toward him)
  const across: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  const toward: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0];
  for (let i = 0; i < 8; i++) {
    const a = 0.2 + i * 0.785;
    const at = add(mid, add(mul(across, Math.cos(a) * 15), add(mul(toward, Math.sin(a) * 8), [0, 0, -9 + ((i * 7) % 19)])));
    const face = norm(add(toward, [Math.sin(a * 1.7) * 0.45, Math.cos(a * 1.3) * 0.35, 0.55]));
    const up = norm(add([0, 0, 1], mul(across, Math.sin(a * 2.3) * 0.7)));
    floater(c, at, face, up, 2.0, 2.6, IVORY, `page${i}`, 'page');
    if (i % 2 === 0) c.glows.push(at);
  }
  const skin = c.m.skin;
  // the far hand holds the open book, the near hand raises the wand over it
  hand(c, 'L', skin);
  chainedBook(c, 1, true, rampOf('#2a3a5a'), c.t.hipFront(1));
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.u, 1), add(mul(c.f, 0.45), mul(c.l, 0.1))), RUNEWOOD_W);
  hairShort(c, rampOf('#6a4428'), 0.4);
  cowHat(c, { ramp: rampOf('#d4c8a8'), band: rampOf('#2a3a5a'), bandMarks: true, brim: 1.95, curl: 0.4, crown: 1.15, kind: 'flat', tilt: 10 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 24: CAVALRY CONJURER

function cavalry(): Made {
  const c = begin({
    woman: true, tall: 57, head: 1.12, shape: { shoulders: 1.04, chest: 1.0, waist: 0.86, hips: 1.02, legs: 1.06, limbs: 0.98 }, skin: SKIN_DEEP, brow: '#0e080c', eyes: '#0e080c',
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -12, twist: 4, faceTurn: -20, faceUp: 8, lfx: 3.0 * t, lfy: 3.0 * t, lft: 20, lk: 16, rfx: -2.6 * t, rfy: -2.8 * t, rft: -18, rk: -14,
        lhIn: 0, lhx: 6.0 * t, lhy: 12.0 * t, lhz: -3.0 * t, le: 20,
        rhIn: 0, rhx: 6.0 * t, rhy: -12.0 * t, rhz: -3.0 * t, re: 20,
      };
    },
  });
  const COAT = rampOf('#7a2a34');
  upperWear(c, c.mat(rampOf('#e4dccc')), 0.35, 'full', 0, 0.92);
  legsAndBoots(c, rampOf('#2a2830'), rampOf('#1e1a20'), true, 0.6, SILVER);
  spurs(c, SILVER);
  gunBelt(c, LEATHER_D, CRYSTAL, SILVER, 0.8, 1.4);
  holster(c, 1, LEATHER_D, false);
  holster(c, -1, LEATHER_D, false);
  // the frock-robe: braided across the chest with silver like a cavalry coat, runes lit down its front and round its skirts
  const coat = c.mat(COAT, both(
    sigils(['panel', 'coat', 'sleeve'], 0.5, 6),
    (h) => (h.prim.tag === 'coat' && Math.abs(dot3(sub(h.p, c.t.ribs.c), c.l)) < 2.6 && Math.floor(h.p[2] * 0.8) % 2 === 0 && h.p[2] > c.t.belly.c[2] ? shadeOf(SILVER, h.tone + 1) : null),
  ));
  upperWear(c, coat, 0.9, 'full', 2.6, 0.92);
  tails(c, coat, 26, 4.6, 0.5, 12);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 0.3), add(mul(c.l, 1), mul(c.u, 0.25))), RUNEWOOD_W);
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 0.3), add(mul(c.l, -1), mul(c.u, 0.25))), RUNEWOOD_W);
  hairLong(c, rampOf('#0e080c'), 'tail');
  cowHat(c, { ramp: rampOf('#1e1a22'), band: rampOf('#a0a4b4'), brim: 2.2, curl: 0.3, crown: 1.25, kind: 'cattleman', pin: -1, tilt: 12 });
  spellCircle(c, 11.5);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 25: BONE-WAND HEXSLINGER

function hexslinger(): Made {
  const c = begin({
    tall: 57, head: 1.12, shape: { shoulders: 1.0, chest: 0.9, waist: 0.82, hips: 0.86, legs: 1.08, limbs: 0.88 }, bulk: 0.82, skin: SKIN_FAIR, brow: '#d8d4cc',
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -16, twist: 4, faceTurn: -22, faceUp: 6, lfx: 3.2 * t, lfy: 3.6 * t, lft: 18, lk: 14, rfx: -2.6 * t, rfy: -3.4 * t, rft: -18, rk: -12,
        lhIn: 0, lhx: 9.0 * t, lhy: 5.5 * t, lhz: -11.5 * t, le: 24,
        rhIn: 0, rhx: 9.0 * t, rhy: -5.5 * t, rhz: -11.5 * t, re: 24,
      };
    },
  });
  const DUSTER = rampOf('#a08448');
  upperWear(c, c.mat(rampOf('#2e2a30')), 0.4, 'none', 0, 0.85);
  legsAndBoots(c, rampOf('#2e2a30'), rampOf('#1e1a20'), true, 0.7);
  spurs(c, SILVER, true);
  gunBelt(c, LEATHER_D, null, SILVER, 0.85, 1.4);
  holster(c, 1, LEATHER_D, false, BONE_W, true);
  holster(c, -1, LEATHER_D, false, BONE_W, true);
  const duster = c.mat(DUSTER, both(sigils(['panel', 'coat'], 0.5, 8), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(DUSTER, h.tone - 1) : null)));
  upperWear(c, duster, 1.0, 'full', 5.2, 0.85);
  tails(c, duster, 24, 4.6, 0.6, 12);
  mantle(c, rampOf('#3a3e52'), 7.5, true, 0.45);
  amulet(c, 1.4);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  gem(c, add(hl.c, mul(hl.x, -1.0)), 0.45, 'armL', false);
  wandIn(c, hl, add(mul(c.f, 1), add(mul(c.l, 0.25), mul(c.u, -0.35))), BONE_W);
  const hr = hand(c, 'R', skin);
  gem(c, add(hr.c, mul(hr.x, -1.0)), 0.45, 'armR', false);
  wandIn(c, hr, add(mul(c.f, 1), add(mul(c.l, -0.25), mul(c.u, -0.35))), BONE_W);
  hairShort(c, rampOf('#d8d4cc'), 0.6);
  handlebar(c, rampOf('#e0dcd4'));
  cowHat(c, { ramp: rampOf('#1e1a22'), band: rampOf('#5a5e70'), bandMarks: true, brim: 2.3, curl: 0.95, crown: 1.3, kind: 'cattleman', stars: true });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 26: STARFALL GUNMAGE

function starfall(): Made {
  const c = begin({
    tall: 58, head: 1.1, shape: { shoulders: 1.2, chest: 1.2, waist: 1.18, hips: 1.08, legs: 0.98, depth: 1.12, limbs: 1.1 }, bulk: 1.12, skin: SKIN_BROWN, brow: '#14101a',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -18, twist: 8, faceTurn: -22, faceUp: 8, lfx: 3.0 * t, lfy: 3.2 * t, lft: 20, lk: 14, rfx: -2.6 * t, rfy: -3.0 * t, rft: -18, rk: -12,
        lhIn: 0, lhx: 13.0 * t, lhy: -1.5 * t, lhz: -4.0 * t, le: 24,
        rhIn: 0, rhx: 10.0 * t, rhy: 2.5 * t, rhz: -6.5 * t, re: 26,
      };
    },
  });
  const NIGHT = rampOf('#1c2650', 0.5);
  upperWear(c, c.mat(rampOf('#8a6a48')), 0.45, 'rolled', 0, 1.08);
  legsAndBoots(c, rampOf('#3e3a40'), rampOf('#4a3022'), true, 0.9);
  const robe = c.mat(rampOf('#2e2a36'), sigils(['skirt'], 0.3, 10, false));
  skirt(c, robe, 18, 5.5, 0.5);
  spurs(c, IRON);
  gunBelt(c, LEATHER, CRYSTAL, BRASS, 0.8, 1.6);
  // a mantle of the night sky, stars and runes of light worked through it
  mantle(c, NIGHT, 11, true, 0.22, 2.4, true);
  const skin = c.m.skin;
  const hr = hand(c, 'R', skin);
  const hl = hand(c, 'L', skin);
  // the hand-cannon: a crystal barrel as thick as a wrist, held at the hip in both hands
  wandIn(c, hr, norm(sub(hl.c, hr.c)), { ...CRYSTAL_W, k: 1.45, len: 7, orbit: 7 });
  hand(c, 'L', skin);
  hairShort(c, rampOf('#14101a'));
  beard(c, rampOf('#1a1418'), 2.5, true);
  cowHat(c, { ramp: rampOf('#26305a'), band: rampOf('#14141e'), bandMarks: true, brim: 2.4, curl: 0.55, crown: 2.1, kind: 'soft', stars: true, tilt: 10 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 27: MOON-MANTLE RANGER

function moonRanger(): Made {
  const c = begin({
    woman: true, tall: 56, head: 1.14, shape: { shoulders: 0.96, chest: 0.94, waist: 0.84, hips: 1.0, legs: 1.06, limbs: 0.9 }, skin: SKIN_TAN, brow: '#4a2016', eyes: '#1a0c10',
    pose: (B) => {
      const t = B.tall / 56;
      return {
        yaw: -14, twist: 8, side: 2, faceTurn: -22, faceUp: 8, lfx: 3.2 * t, lfy: 2.6 * t, lft: 22, lk: 16, rfx: -2.6 * t, rfy: -2.4 * t, rft: -18, rk: -14,
        lhIn: 0, lhx: 14.5 * t, lhy: 4.5 * t, lhz: -1.5 * t, le: 24,
        rhIn: 0, rhx: 9.0 * t, rhy: -8.0 * t, rhz: 1.0 * t, re: 40,
      };
    },
  });
  upperWear(c, c.mat(rampOf('#c8ccd4')), 0.45, 'full', 0, 0.9);
  legsAndBoots(c, rampOf('#4a3426'), rampOf('#2a1e1a'), true, 0.6, SILVER);
  spurs(c, SILVER);
  gunBelt(c, LEATHER, null, SILVER, 0.8, 1.3);
  holster(c, -1, LEATHER_R, true, GLOW_W);
  mantle(c, rampOf('#2e3e64', 0.5), 11, true, 0.42, 2.6, true);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 1), mul(c.l, 0.15)), { ...GLOW_W, len: 8, orbit: 6 });
  const hr = hand(c, 'R', skin, true);
  sigilDisc(c, add(hr.c, add(mul(hr.d, 2.4), mul(c.u, 1.0))), 2.2, 9);
  hairLong(c, rampOf('#6a2e1e'), 'tail');
  cowHat(c, { ramp: rampOf('#2e4a3a'), band: rampOf('#c4c8d8'), bandMarks: true, brim: 2.1, curl: 0.4, crown: 1.2, kind: 'cattleman', pin: 1, tilt: 12 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 28: CARD-STORM GAMBLER

function cardStorm(): Made {
  const c = begin({
    tall: 57, head: 1.12, shape: { shoulders: 1.0, chest: 0.94, waist: 0.84, hips: 0.88, legs: 1.08, limbs: 0.92 }, bulk: 0.9, skin: SKIN_DEEP, brow: '#0e080c',
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -14, twist: 4, faceTurn: -20, faceUp: 10, lfx: 2.2 * t, lfy: 1.6 * t, lft: 14, lk: 8, rfx: -2.0 * t, rfy: -2.0 * t, rft: -14, rk: -10,
        lhIn: 0, lhx: 8.0 * t, lhy: 3.5 * t, lhz: 8.0 * t, le: 40,
        rhIn: 0, rhx: 10.0 * t, rhy: -2.0 * t, rhz: -10.0 * t, re: 24,
      };
    },
  });
  const VEST = rampOf('#2a6060');
  upperWear(c, c.mat(rampOf('#e8e4dc')), 0.35, 'full', 0, 0.9);
  upperWear(c, c.mat(VEST, sigils(['coat'], 0.25, 14, false)), 0.6, 'none', 2.4, 0.9, c.t.belly.c[2] - c.t.belly.h[2] * 0.9);
  legsAndBoots(c, rampOf('#2e2a34'), rampOf('#141016'), true, 0.6);
  spurs(c, SILVER);
  const COAT = rampOf('#1e1c24', 1.4);
  const coat = c.mat(COAT, sigils(['panel', 'coat', 'sleeve'], 0.42, 15));
  upperWear(c, coat, 0.9, 'full', 5.0, 0.9);
  tails(c, coat, 18, 2.8, 0.75, 12);
  gunBelt(c, LEATHER_D, null, SILVER, 0.6, 1.2);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin, true);
  // the cards, conjured out of the raised hand into a fan before him, each face lit with a rune
  const { s } = c.w;
  // (laid out as the onlooker sees them: an arc across the picture, faces turned to him)
  const across: V3 = [Math.SQRT1_2, Math.SQRT1_2, 0];
  const toward: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0];
  const centre = add(hl.c, add(mul(toward, 2.0), [0, 0, 4.0]));
  const face = norm(add(toward, [0, 0, 0.2]));
  for (let i = 0; i < 5; i++) {
    const a = -1.2 + i * 0.6;
    const at = add(centre, add(mul(across, Math.sin(a) * 8.5 - 4.0), [0, 0, Math.cos(a) * 7.0 - 3.0]));
    const up = norm(add([0, 0, Math.cos(a)], mul(across, Math.sin(a))));
    floater(c, at, face, up, 2.1, 3.3, CRYSTAL, `card${i}`, 'card');
    c.glows.push(at);
  }
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 1), add(mul(c.u, -0.55), mul(c.l, -0.1))), CRYSTAL_W);
  hairShort(c, rampOf('#0e080c'));
  c.sc.ell(c.sc.mat({ ramp: rampOf('#0e080c'), meld: true }), 'head', c.hat(0.92, 0, -0.33), [mul(c.hf, 0.4), mul(c.hl, 1.7), mul(c.hu, 0.35)], 0.2, { tag: 'tash' });
  cowHat(c, { ramp: rampOf('#1e1a20'), band: rampOf('#2a6060'), bandMarks: true, brim: 2.0, curl: 0.15, crown: 1.0, kind: 'flat', tilt: 8 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 29: RUNE-CHAIN PREACHER

function preacher(): Made {
  const c = begin({
    tall: 58, head: 1.1, shape: { shoulders: 0.98, chest: 0.9, waist: 0.84, hips: 0.86, legs: 1.1, limbs: 0.9 }, bulk: 0.86, skin: SKIN_RUDDY, brow: '#8a8480',
    pose: (B) => {
      const t = B.tall / 58;
      return {
        yaw: -14, twist: 4, faceTurn: -20, faceUp: 6, lfx: 2.0 * t, lfy: 1.6 * t, lft: 12, lk: 8, rfx: -1.8 * t, rfy: -1.8 * t, rft: -12, rk: -8,
        lhIn: 0, lhx: 3.5 * t, lhy: 5.0 * t, lhz: 16.0 * t, le: 30,
        rhIn: 0, rhx: 9.0 * t, rhy: -7.5 * t, rhz: -5.0 * t, re: 40,
      };
    },
  });
  upperWear(c, c.mat(rampOf('#e8e4dc')), 0.35, 'full', 0, 0.86);
  legsAndBoots(c, rampOf('#24222a'), rampOf('#141016'), true, 0.6);
  spurs(c, IRON);
  gunBelt(c, LEATHER_D, null, SILVER, 0.6, 1.2);
  holster(c, 1, LEATHER_D, true, GLOW_W);
  const COAT = rampOf('#24222c', 1.4);
  const coat = c.mat(COAT, (h) => ((h.x + Math.floor(h.y / 2)) % 8 === 0 ? shadeOf(COAT, h.tone - 1) : null));
  upperWear(c, coat, 0.9, 'full', 5.4, 0.86);
  tails(c, coat, 25, 3.2, 0.7, 12);
  stole(c, rampOf('#6a1a2a'), 22);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.u, 1), add(mul(c.f, 0.3), mul(c.l, 0.15))), { ...GLOW_W, len: 8, orbit: 6 });
  hand(c, 'R', skin, true);
  chainedBook(c, -1, true, rampOf('#3a1a1e'));
  hairShort(c, rampOf('#9a948e'), 0.3);
  cowHat(c, { ramp: rampOf('#1a181e'), band: rampOf('#6a1a2a'), bandMarks: true, brim: 2.0, curl: 0.1, crown: 1.8, kind: 'soft', tilt: 8 });
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// 30: SIGIL-DUSTER APPRENTICE

function apprentice(): Made {
  const c = begin({
    woman: true, tall: 50, head: 1.26, shape: { shoulders: 0.9, chest: 0.88, waist: 0.86, hips: 0.94, legs: 1.0, limbs: 0.86 }, skin: SKIN_BROWN, brow: '#1a1014', eyes: '#0e080c',
    pose: (B) => {
      const t = B.tall / 50;
      return {
        pz: -0.6 * t, yaw: -10, twist: 4, faceTurn: -18, faceUp: 10, lfx: 3.0 * t, lfy: 3.0 * t, lft: 22, lk: 18, rfx: -2.6 * t, rfy: -2.8 * t, rft: -20, rk: -16,
        lhIn: 0, lhx: 9.0 * t, lhy: 6.5 * t, lhz: 5.5 * t, le: 34,
        rhIn: 0, rhx: 9.0 * t, rhy: -6.5 * t, rhz: 5.0 * t, re: 34,
      };
    },
  });
  upperWear(c, c.mat(rampOf('#2e6a6a')), 0.45, 'full', 0, 0.86);
  legsAndBoots(c, rampOf('#2e2a30'), rampOf('#5a3a24'), true, 0.6);
  const robe = c.mat(rampOf('#2e6a6a'), (h) => (h.prim.tag === 'skirt' && (onCone(h.prim as Cone, h.p, c.f).t > 0.95 && onCone(h.prim as Cone, h.p, c.f).t < 0.995) ? CYAN[3] : null));
  skirt(c, robe, 17, 5.6, 0.45);
  spurs(c, IRON, true);
  gunBelt(c, LEATHER, CRYSTAL, BRASS, 0.8, 1.4);
  const DUSTER = rampOf('#b09060');
  const duster = c.mat(DUSTER, both(sigils(['panel', 'coat', 'sleeve'], 0.42, 20), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(DUSTER, h.tone - 1) : null)));
  upperWear(c, duster, 1.2, 'full', 4.6, 0.9);
  tails(c, duster, 22, 4.8, 0.55, 12);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  wandIn(c, hl, add(mul(c.f, 0.6), add(mul(c.l, 0.55), mul(c.u, 0.6))), GLOW_W);
  const hr = hand(c, 'R', skin);
  wandIn(c, hr, add(mul(c.f, 0.6), add(mul(c.l, -0.55), mul(c.u, 0.6))), GLOW_W);
  hairLong(c, rampOf('#1a1014'), 'braid');
  cowHat(c, { ramp: rampOf('#6a5040'), band: rampOf('#2e6a6a'), brim: 2.45, curl: 0.7, crown: 1.3, kind: 'cattleman', crystals: 3, tilt: 10 });
  spellCircle(c, 10);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------

export const SLINGERS: { name: string; line: string; make: () => Made }[] = [
  { name: 'Orbit-Rune Marshal', line: 'A lawman in a rune-lit midnight duster and a tall soft-crowned hat; runes circle his crystal six-gun wand, a spell-disc floats at his hand, a spell circle at his boots.', make: marshal },
  { name: 'Crystal-Crown Witch', line: 'An old frontier witch, crystals grown up through her hat, a rust mantle trimmed with light over long green robes, a spellbook chained at her hip, a carved bone wand drawn.', make: crystalWitch },
  { name: 'Page-Storm Scholar', line: 'A young scholar in long robes and a vest, his spellbook open and floating on its chain, loose pages of glowing writing wheeling round him, a rune-wound wand raised.', make: scholar },
  { name: 'Cavalry Conjurer', line: 'A conjurer in a rune-lit burgundy frock-robe, her hat brim pinned up with a crystal, rune-wound wands held out to either side, a spell circle under her.', make: cavalry },
  { name: 'Bone-Wand Hexslinger', line: 'A gaunt old hexslinger in a rune-written duster and capelet, a big crystal amulet, a carved bone wand in each hand with runes circling the muzzles.', make: hexslinger },
  { name: 'Starfall Gunmage', line: 'A big gunmage in a mantle of the night sky full of stars and a tall soft hat, a crystal hand-cannon at his hip in both hands, runes wheeling round its muzzle.', make: starfall },
  { name: 'Moon-Mantle Ranger', line: 'A ranger in a night-blue mantle of runes and stars trimmed with light, her hat brim pinned up with a crystal, a glowing wand levelled, a spell-disc at her other hand.', make: moonRanger },
  { name: 'Card-Storm Gambler', line: 'A gambler in a rune-lit black frock coat who conjures his cards out of the air: a fan of glowing spell cards over his raised hand, a crystal wand low in the other.', make: cardStorm },
  { name: 'Rune-Chain Preacher', line: 'A tall preacher in black with a stole of glowing runes and a tall soft hat, his chained spellbook floating open beside him, a wand raised to the sky.', make: preacher },
  { name: 'Sigil-Duster Apprentice', line: 'A young apprentice in a duster too big for her, covered in lit runes, crystals grown through her hat, both glowing wands up, a spell circle at her feet.', make: apprentice },
];

function main(): void {
  const out = process.argv[2];
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  mkdirSync(out, { recursive: true });
  const meta: Record<string, unknown> = { w: CANVAS3.w, h: CANVAS3.h, ax: CANVAS3.ax, ay: CANVAS3.ay, figures: [] as unknown[] };
  writeFileSync(`${out}/brawler.raw`, Buffer.from(sculptBrawler('front').px.d.buffer));
  SLINGERS.forEach((sl, i) => {
    const n = 21 + i;
    if (only && !only.includes(n)) return;
    const t0 = Date.now();
    VIEW = 'front';
    const f = sl.make();
    writeFileSync(`${out}/${n}.raw`, Buffer.from(f.d.px.d.buffer));
    VIEW = 'back';
    const b = sl.make();
    writeFileSync(`${out}/${n}b.raw`, Buffer.from(b.d.px.d.buffer));
    (meta.figures as unknown[]).push({ n, name: sl.name, line: sl.line, glows: f.glows, backGlows: b.glows });
    console.log(n, sl.name, Date.now() - t0, 'ms');
  });
  writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
}
main();
void SKIN_M; void bandana; void chaps; void staffWand; void LEATHER_D;
