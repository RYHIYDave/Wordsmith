// THE SPELLSLINGER, LOOK 25 TEN WAYS (Dexterity + Intelligence): the Bone-Wand Hexslinger of round 3, varied, numbered 25-01 to
// 25-10. PICTURES ONLY; NOTHING OF THE GAME IMPORTS THIS.
//
// His words, 10 Dec 2026: “I like 25, can I get some variations of that”. Kept in every one: the gaunt old gunslinger-hexer,
// the duster and the capelet written over with runes, the crystal amulet, a carved bone six-gun wand in each hand with runes
// wheeling round its muzzle; half cowboy, half mage. Varied: the duster's and the capelet's colours, the hat, the hair and the
// beard, the face (a scar, a patch with a rune on it, lit tattoo lines), the amulet's shape, the wands' carving (rings,
// vertebrae, horn, a skull for a pommel), how he holds them, his build within gaunt and old, a spell circle or none. 25-01 is
// 25 as drawn, polished. Cyan is the only light, as the friend's must be. Kept off the Mage (a purple pointed hat, pink hair),
// the Warlock (a horned hood) and the Necromancer (a crown of bone, a scythe).
//
// Drawn as round 3 is (spellslinger3.ts: its pieces are copied here, so neither file leans on the other): SCULPTED
// (src/dev/sculpt.ts) on the heroes' bones (src/art/skeleton.ts), as the Brawler is; drawn from the front and the back.
//
//   npx esbuild docs/mockups/heroes6_sketches/spellslinger25.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   node <tmp>.mjs <outdir>
//   python3 docs/mockups/heroes6_sketches/spellslinger25.py <outdir> <sheet.png> <singles dir>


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
  /** Marks on the face itself (a scar, lit tattoo lines, stubble), asked of each point of the head by where on it it is. */
  face?: (on: V3, h: Hit) => string | null;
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
function wandIn(c: Ctx, hd: Hand, aim: V3, look: WandLook = WAND, piece = 'wand'): V3 {
  const a = norm(aim);
  const k = look.k ?? 1;
  // (down, as seen square to the barrel; if the barrel points up or down, the back of the hand)
  let dn = sub(DOWN, mul(a, dot3(DOWN, a)));
  if (Math.hypot(...dn) < 0.3) dn = mul(hd.o, -1);
  dn = norm(dn);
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
  c.sc.cone(g, piece, add(at, mul(grip, -0.6)), add(at, mul(grip, 3.6 * k)), 0.85 * k, 0.95 * k, 0.4, { tag: 'grip' });
  if (look.pommel === 'skull' || look.pommel === 'knuckle') {
    // a little skull of bone for the butt, its face turned back along the grip; or a knob of bone like a knuckle
    const bone = c.sc.mat({ ramp: IVORY });
    const sk = add(at, mul(grip, 4.2 * k));
    const r0 = look.pommel === 'skull' ? 1.35 : 1.1;
    c.sc.ell(bone, piece, sk, [mul(grip, r0 * 0.95 * k), mul(hd.x, r0 * k), mul(cross(grip, hd.x), r0 * k)], 0.2, { tag: 'pommel' });
    if (look.pommel === 'skull') {
      const back = norm(add(mul(a, -1), mul(grip, 0.6)));
      for (const sd of [1, -1]) c.sc.mark(add(sk, add(mul(back, r0 * 0.85), add(mul(hd.x, sd * 0.45), mul(grip, -0.2)))), '#1a1420', 1, 1, 0, 0, 0.9);
    }
  } else {
    c.sc.ell(ring, piece, add(at, mul(grip, 3.9 * k)), [mul(grip, 0.5 * k), mul(hd.x, 1.0 * k), mul(cross(grip, hd.x), 1.0 * k)], 0.1, { tag: 'butt' });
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
      const an = (i / look.orbit) * Math.PI * 2 + 0.3;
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
const BONE_SKULL: WandLook = { barrel: IVORY, grip: EBONY, ring: SILVER, len: 7, magic: 'bone', orbit: 5, pommel: 'skull' };
const BONE_SPINE: WandLook = { barrel: IVORY, grip: WOOD, ring: SILVER, len: 7, orbit: 6, carve: 'vertebra', pommel: 'knuckle' };
const HORN: Ramp = ['#2a1e18', '#4e3a2a', '#8a7454', '#c8b48c', '#efe2c0'];
const BONE_HORN: WandLook = { barrel: HORN, grip: LEATHER_D, ring: BRASS, len: 7, orbit: 5, carve: 'horn', wound: true };
const BONE_SPINE_SKULL: WandLook = { ...BONE_SPINE, pommel: 'skull' };

// ---------------------------------------------------------------------------------------------
// THE HEXSLINGER, one figure with its choices

type Hold = 'low' | 'wide' | 'out' | 'updown' | 'downup' | 'crossed' | 'duel' | 'shoulder' | 'raised';

interface Hex {
  /** Build: how tall, how narrow (a share of 25's own build), how far the upper back is hunched with age. */
  tall: number;
  narrow: number;
  hunch?: number;
  skin: Ramp;
  duster: string;
  /** The duster's runes, how thick (0 to 1). */
  dusterRunes?: number;
  cape: string;
  capeLen?: number;
  capeRunes?: number;
  /** Under the duster: the shirt and the trousers, the boots. */
  shirt: string;
  trousers: string;
  boots: string;
  hat: HatLook;
  hair: { ramp: Ramp; kind: 'short' | 'long' | 'braid' | 'tail'; long?: number };
  tash?: 'handlebar' | 'droop';
  goatee?: boolean;
  beard?: number;
  face?: FaceMark;
  patch?: number;
  amulet: AmuletShape;
  amuletR?: number;
  wand: WandLook;
  hold: Hold;
  circle?: number;
  /** Rings of crystal on the fingers that hold the wands. */
  rings?: boolean;
  spurSpark?: boolean;
}

/** The hands' places (from each shoulder, along the chest) and the wands' aims, for each way of holding them. */
function holdOf(hold: Hold, t: number): { q: Partial<Bones>; aimL: (c: Ctx) => V3; aimR: (c: Ctx) => V3 } {
  const v = (c: Ctx, f: number, l: number, u: number): V3 => add(mul(c.f, f), add(mul(c.l, l), mul(c.u, u)));
  switch (hold) {
    case 'low':
      // 25 as drawn: both low and forward, a little out
      return {
        q: { lhIn: 0, lhx: 9.0 * t, lhy: 6.5 * t, lhz: -11.0 * t, le: 28, rhIn: 0, rhx: 7.0 * t, rhy: -9.0 * t, rhz: -10.0 * t, re: 34 },
        aimL: (c) => v(c, 0.8, 0.8, -0.1),
        aimR: (c) => v(c, 0.5, -1, -0.05),
      };
    case 'wide':
      // both out from the hips, wide, the muzzles a little up
      return {
        q: { lhIn: 0, lhx: 5.0 * t, lhy: 10.5 * t, lhz: -9.0 * t, le: 34, rhIn: 0, rhx: 5.0 * t, rhy: -10.5 * t, rhz: -9.0 * t, re: 34 },
        aimL: (c) => v(c, 0.55, 1, 0.1),
        aimR: (c) => v(c, 0.55, -1, 0.1),
      };
    case 'out':
      // both arms out to the sides at the shoulders, wands levelled
      return {
        q: { lhIn: 0, lhx: 5.0 * t, lhy: 12.0 * t, lhz: -2.5 * t, le: 20, rhIn: 0, rhx: 5.0 * t, rhy: -12.0 * t, rhz: -2.5 * t, re: 20 },
        aimL: (c) => v(c, 0.35, 1, 0.2),
        aimR: (c) => v(c, 0.35, -1, 0.2),
      };
    case 'updown':
      // the near hand raised by his hat, its wand to the sky; the far hand low and out
      return {
        q: { lhIn: 0, lhx: 8.0 * t, lhy: 8.0 * t, lhz: -10.0 * t, le: 30, rhIn: 0, rhx: 3.0 * t, rhy: -10.5 * t, rhz: 9.5 * t, re: 10 },
        aimL: (c) => v(c, 0.9, 0.7, -0.35),
        aimR: (c) => v(c, 0.25, -0.25, 1),
      };
    case 'downup':
      // the far hand raised high, its wand to the sky; the near hand low and out, its wand to the floor before him
      return {
        q: { lhIn: 0, lhx: 2.0 * t, lhy: 9.0 * t, lhz: 9.0 * t, le: 15, rhIn: 0, rhx: 4.0 * t, rhy: -9.5 * t, rhz: -10.0 * t, re: 32 },
        aimL: (c) => v(c, 0.2, 0.3, 1),
        aimR: (c) => v(c, 0.5, -1, -0.45),
      };
    case 'crossed':
      // the arms crossed over the chest, each wand's muzzle up past the other shoulder, beside his hat
      return {
        q: { lhIn: 0, lhx: 6.5 * t, lhy: -11.0 * t, lhz: -4.0 * t, le: 14, rhIn: 0, rhx: 7.5 * t, rhy: 6.5 * t, rhz: -3.5 * t, re: 14 },
        aimL: (c) => v(c, 0.15, -0.8, 1),
        aimR: (c) => v(c, 0.15, 0.8, 1),
      };
    case 'duel':
      // the near arm levelled out at the side, the far hand low at the hip, ready
      return {
        q: { lhIn: 0, lhx: 7.0 * t, lhy: 6.0 * t, lhz: -12.0 * t, le: 26, rhIn: 0, rhx: 7.0 * t, rhy: -12.5 * t, rhz: -0.5 * t, re: 16 },
        aimL: (c) => v(c, 1, 0.4, -0.3),
        aimR: (c) => v(c, 0.45, -1, 0.05),
      };
    case 'raised':
      // both wands raised beside his hat, muzzles to the sky
      return {
        q: { lhIn: 0, lhx: 4.0 * t, lhy: 8.5 * t, lhz: 6.5 * t, le: 45, rhIn: 0, rhx: 1.0 * t, rhy: -11.0 * t, rhz: 6.0 * t, re: 30 },
        aimL: (c) => v(c, 0.2, 0.35, 1),
        aimR: (c) => v(c, 0.0, -0.5, 1),
      };
    default:
      // 'shoulder': the near wand rested on his shoulder, muzzle to the sky; the far one levelled out
      return {
        q: { lhIn: 0, lhx: 7.0 * t, lhy: 11.0 * t, lhz: -4.0 * t, le: 22, rhIn: 0, rhx: 3.5 * t, rhy: -4.5 * t, rhz: 3.0 * t, re: 55 },
        aimL: (c) => v(c, 0.5, 1, 0.15),
        aimR: (c) => v(c, -0.3, -0.2, 1),
      };
  }
}

function hexslinger(x: Hex): Made {
  const n = x.narrow;
  const hd = holdOf(x.hold, x.tall / 57);
  const c = begin({
    tall: x.tall, head: 1.12, shape: { shoulders: 0.5 + n * 0.5, chest: 0.9 * n, waist: 0.82 * n, hips: 0.86 * n, legs: 1.08, limbs: 0.88 * n }, bulk: 0.82 * n,
    skin: x.skin, brow: x.hair.ramp[3], face: x.face,
    pose: (B) => {
      const t = B.tall / 57;
      return {
        yaw: -16, twist: 4, faceTurn: -22, faceUp: 6 + (x.hunch ?? 0) * 0.4, hunch: x.hunch ?? 0,
        lfx: 3.2 * t, lfy: 3.6 * t, lft: 18, lk: 14, rfx: -2.6 * t, rfy: -3.4 * t, rft: -18, rk: -12,
        ...hd.q,
      };
    },
  });
  const DUSTER = rampOf(x.duster);
  upperWear(c, c.mat(rampOf(x.shirt)), 0.4, 'none', 0, 0.85);
  legsAndBoots(c, rampOf(x.trousers), rampOf(x.boots), true, 0.7);
  spurs(c, SILVER, x.spurSpark ?? true);
  gunBelt(c, LEATHER_D, null, SILVER, 0.85, 1.4);
  holster(c, 1, LEATHER_D, false, x.wand, true);
  holster(c, -1, LEATHER_D, false, x.wand, true);
  const duster = c.mat(DUSTER, both(sigils(['panel', 'coat'], x.dusterRunes ?? 0.5, 8), (h) => ((h.x + Math.floor(h.y / 2)) % 7 === 0 ? shadeOf(DUSTER, h.tone - 1) : null)));
  upperWear(c, duster, 1.0, 'full', 5.2, 0.85);
  tails(c, duster, 24 * (x.tall / 57), 4.6, 0.6, 12);
  mantle(c, rampOf(x.cape), x.capeLen ?? 7.5, true, x.capeRunes ?? 0.45);
  // (hung out over the capelet, where it is seen)
  amulet(c, x.amuletR ?? 1.5, x.amulet, SILVER, 3.6, 0.2);
  const skin = c.m.skin;
  const hl = hand(c, 'L', skin);
  if (x.rings !== false) gem(c, add(hl.c, mul(hl.x, -1.0)), 0.45, 'armL', false);
  wandIn(c, hl, hd.aimL(c), x.wand);
  const hr = hand(c, 'R', skin);
  if (x.rings !== false) gem(c, add(hr.c, mul(hr.x, -1.0)), 0.45, 'armR', false);
  wandIn(c, hr, hd.aimR(c), x.wand, 'wand2');
  if (x.hair.kind === 'short') hairShort(c, x.hair.ramp, x.hair.long ?? 0.6);
  else hairLong(c, x.hair.ramp, x.hair.kind);
  if (x.beard !== undefined) beard(c, x.hair.ramp, x.beard, false);
  if (x.goatee) goatee(c, x.hair.ramp);
  if (x.tash === 'handlebar') handlebar(c, x.hair.ramp);
  if (x.tash === 'droop') droopTash(c, x.hair.ramp);
  if (x.patch) eyePatch(c, x.patch);
  cowHat(c, x.hat);
  if (x.circle) spellCircle(c, x.circle);
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// The ten

const WHITE = rampOf('#d8d4cc');
const SNOW = rampOf('#e4e0d8');
const GREY_H = rampOf('#a8a4a4');

export const SLINGERS: { name: string; line: string; x: Hex }[] = [
  {
    name: 'Bone-Wand Hexslinger',
    line: '25 as drawn, polished: tan duster, slate capelet, star-stitched black hat, white handlebar, the amulet hung where it is seen, both bone wands out low where they read.',
    x: {
      tall: 57, narrow: 1, skin: SKIN_FAIR, duster: '#a08448', cape: '#3a3e52', shirt: '#2e2a30', trousers: '#2e2a30', boots: '#1e1a20',
      hat: { ramp: rampOf('#1e1a22'), band: rampOf('#5a5e70'), bandMarks: true, brim: 2.3, curl: 0.95, crown: 1.3, kind: 'cattleman', stars: true },
      hair: { ramp: WHITE, kind: 'short' }, tash: 'handlebar', amulet: 'round', amuletR: 2.1, wand: BONE_RINGS, hold: 'low',
    },
  },
  {
    name: 'Bone-White Drifter',
    line: 'A bone-white duster, an ash capelet, a flat black hat with a wide brim, long white hair, a drooping moustache, a tear-drop amulet, skull-butted bone wands held wide.',
    x: {
      tall: 58, narrow: 0.95, skin: SKIN_RUDDY, duster: '#cdc4aa', cape: '#5e5e66', shirt: '#3a3036', trousers: '#2a2630', boots: '#24181a',
      hat: { ramp: rampOf('#24201e'), band: rampOf('#7a7a80'), brim: 2.75, curl: 0.12, crown: 0.95, kind: 'flat', tilt: 12 },
      hair: { ramp: SNOW, kind: 'long' }, tash: 'droop', amulet: 'drop', amuletR: 1.9, wand: BONE_SKULL, hold: 'wide',
    },
  },
  {
    name: 'One-Eyed Ash Hexer',
    line: 'An ash duster and oxblood capelet, a patch with a rune over one eye, a grey braid, white stubble, a diamond amulet; vertebra wands, one to the sky, one low.',
    x: {
      tall: 57, narrow: 0.95, skin: SKIN_TAN, duster: '#76767e', cape: '#6a2228', shirt: '#2a2a30', trousers: '#34302e', boots: '#2a1c16',
      hat: { ramp: rampOf('#3e2e24'), band: rampOf('#6a2228'), brim: 2.3, curl: 0.8, crown: 1.3, kind: 'cattleman', tilt: 14 },
      hair: { ramp: GREY_H, kind: 'braid' }, face: stubble(GREY_H), patch: -1, amulet: 'diamond', amuletR: 2.0, wand: BONE_SPINE, hold: 'updown',
    },
  },
  {
    name: 'Oxblood Hex-Preacher',
    line: 'An oxblood duster, a charcoal capelet, a tall soft-crowned hat, lit tattoo lines, goatee and handlebar, an eye amulet; horn wands out to both sides, a spell circle.',
    x: {
      tall: 57, narrow: 0.92, skin: SKIN_FAIR, duster: '#6e2228', cape: '#2c2a32', shirt: '#d0c6b0', trousers: '#26222a', boots: '#1a1418',
      hat: { ramp: rampOf('#3a3230'), band: rampOf('#5a1a20'), bandMarks: true, brim: 2.25, curl: 0.55, crown: 1.9, kind: 'soft', tilt: 12 },
      hair: { ramp: WHITE, kind: 'short', long: 0.9 }, goatee: true, tash: 'handlebar', face: tattoo, amulet: 'eye', amuletR: 1.8, wand: BONE_HORN, hold: 'out', circle: 11.5,
    },
  },
  {
    name: 'Dusk-Blue Duelist',
    line: 'A dusk-blue duster, a bone capelet, his hat pinned up with a crystal, a scar across one eye, a drooping moustache, a crescent amulet; arms crossed, wands up.',
    x: {
      tall: 57, narrow: 1, skin: SKIN_FAIR, duster: '#4a5e94', cape: '#cbc2a8', shirt: '#2a2830', trousers: '#2a2a36', boots: '#1e1a20',
      hat: { ramp: rampOf('#1e1a22'), band: rampOf('#a0a4b4'), brim: 2.3, curl: 0.4, crown: 1.3, kind: 'cattleman', pin: -1, tilt: 12 },
      hair: { ramp: WHITE, kind: 'short' }, tash: 'droop', face: scar(-1), amulet: 'crescent', amuletR: 2.0, wand: BONE_RINGS, hold: 'crossed', capeRunes: 0.3,
    },
  },
  {
    name: 'Rust-Duster Elder',
    line: 'Stooped, in a rust duster and slate-blue capelet, a slouch hat, long white hair, a short beard, a star amulet; one vertebra wand on his shoulder, one levelled.',
    x: {
      tall: 55, narrow: 0.94, hunch: 14, skin: SKIN_BROWN, duster: '#8a4a2a', cape: '#34405a', shirt: '#2e2a2a', trousers: '#2e2a30', boots: '#22160e',
      hat: { ramp: rampOf('#4a4038'), band: rampOf('#34405a'), bandMarks: true, brim: 2.6, curl: -0.25, crown: 1.15, kind: 'round', tilt: 8 },
      hair: { ramp: SNOW, kind: 'long' }, beard: 1.4, amulet: 'star', amuletR: 1.9, wand: BONE_SPINE_SKULL, hold: 'shoulder',
    },
  },
  {
    name: 'Long-Shanks Hexslinger',
    line: 'Tall and rail-thin, a dust-olive duster, an oxblood capelet, a high-crowned hat, a rune patch over one eye, a triangle amulet; horn wands, one out, one at the hip.',
    x: {
      tall: 61, narrow: 0.86, hunch: 6, skin: SKIN_FAIR, duster: '#6a6844', cape: '#5e1e24', shirt: '#2a2a2e', trousers: '#2a2622', boots: '#1e1614',
      hat: { ramp: rampOf('#2a2626'), band: rampOf('#6a6844'), brim: 2.15, curl: 0.7, crown: 1.7, kind: 'cattleman', tilt: 10 },
      hair: { ramp: WHITE, kind: 'short' }, tash: 'handlebar', patch: -1, amulet: 'tri', amuletR: 2.0, wand: BONE_HORN, hold: 'duel',
    },
  },
  {
    name: 'Storm-Cloak Hexslinger',
    line: 'A storm-grey duster under a long black capelet thick with runes, a white braid, lit tattoos, a big round amulet; skull-butted wands raised by his hat, a spell circle.',
    x: {
      tall: 57, narrow: 0.95, skin: SKIN_TAN, duster: '#4e5a6c', cape: '#22202a', capeLen: 9.5, capeRunes: 0.7, shirt: '#3a3236', trousers: '#2a2a30', boots: '#1a1418',
      hat: { ramp: rampOf('#24242a'), band: rampOf('#4e5a6c'), brim: 2.3, curl: 0.9, crown: 1.3, kind: 'cattleman', stars: true, tilt: 16 },
      hair: { ramp: SNOW, kind: 'braid' }, goatee: true, face: tattoo, amulet: 'round', amuletR: 2.2, wand: BONE_SKULL, hold: 'raised', circle: 11,
    },
  },
  {
    name: 'Pale-Hat Nightrider',
    line: 'A charcoal duster, a tan capelet, a pale wide-brimmed hat, a white tail of hair, a drooping moustache, a scar, a diamond amulet; one wand to the sky, one down, a spell circle.',
    x: {
      tall: 58, narrow: 0.95, skin: SKIN_RUDDY, duster: '#3c3a44', cape: '#a08448', shirt: '#6a2228', trousers: '#3a3430', boots: '#2a1c16',
      hat: { ramp: rampOf('#8e887c'), band: rampOf('#3c3a44'), bandMarks: true, brim: 2.7, curl: 0.35, crown: 1.15, kind: 'cattleman', tilt: 12 },
      hair: { ramp: SNOW, kind: 'tail' }, tash: 'droop', face: allMarks(scar(1), stubble(SNOW)), amulet: 'diamond', amuletR: 2.0, wand: BONE_SPINE, hold: 'downup', circle: 11,
    },
  },
  {
    name: 'Grand Hexslinger',
    line: 'The eldest: a sand duster, an oxblood capelet, a star-stitched hat pinned with a crystal, long white hair and a full beard, a star amulet; wands out wide over a spell circle.',
    x: {
      tall: 57, narrow: 0.96, hunch: 8, skin: SKIN_FAIR, duster: '#ac9e80', cape: '#6a2228', capeRunes: 0.55, shirt: '#2e2a30', trousers: '#2e2a30', boots: '#1e1a20',
      hat: { ramp: rampOf('#1e1a22'), band: rampOf('#6a2228'), bandMarks: true, brim: 2.35, curl: 0.7, crown: 1.35, kind: 'cattleman', stars: true, pin: -1, tilt: 12 },
      hair: { ramp: SNOW, kind: 'long' }, beard: 3.0, amulet: 'star', amuletR: 2.1, wand: BONE_SKULL, hold: 'out', circle: 12,
    },
  },
];

function main(): void {
  const out = process.argv[2];
  const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
  mkdirSync(out, { recursive: true });
  const meta: Record<string, unknown> = { w: CANVAS3.w, h: CANVAS3.h, ax: CANVAS3.ax, ay: CANVAS3.ay, figures: [] as unknown[] };
  writeFileSync(`${out}/brawler.raw`, Buffer.from(sculptBrawler('front').px.d.buffer));
  SLINGERS.forEach((sl, i) => {
    const n = i + 1;
    if (only && !only.includes(n)) return;
    const t0 = Date.now();
    VIEW = 'front';
    const f = hexslinger(sl.x);
    writeFileSync(`${out}/${n}.raw`, Buffer.from(f.d.px.d.buffer));
    VIEW = 'back';
    const b = hexslinger(sl.x);
    writeFileSync(`${out}/${n}b.raw`, Buffer.from(b.d.px.d.buffer));
    (meta.figures as unknown[]).push({ n, name: sl.name, line: sl.line, glows: f.glows, backGlows: b.glows });
    console.log(n, sl.name, Date.now() - t0, 'ms');
  });
  writeFileSync(`${out}/meta.json`, JSON.stringify(meta, null, 1));
}
main();
void SKIN_M; void SKIN_TAN; void SKIN_BROWN; void SKIN_DEEP; void SKIN_RUDDY; void bandana; void chaps; void staffWand; void IRON; void WOOD_L;
void LEATHER; void LEATHER_R; void CRYSTAL_W; void RUNEWOOD_W; void GLOW_W; void BONE_W; void chainedBook; void stole; void floater; void sigilDisc;
void skirt; void sigils; void allMarks; void stubble; void scar; void tattoo; void BONE_SKULL; void BONE_SPINE; void BONE_HORN; void BONE_SPINE_SKULL;
void SNOW; void GREY_H; void womanBody; void womanHead; void faceAt;
