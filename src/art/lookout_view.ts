// THE LEDGE ROAD'S LOOKOUTS: THE LAND FAR BELOW, AND THE TOWN IN IT, AS EACH LOOKOUT SEES IT (game/longer_floors.ts LOOKOUT_ART,
// off; the art lane's, 3 Dec 2026). Under each lookout's lip the cliff's face sinks into haze and mist (art/ledge.ts LOOKOUT_DROP),
// and past it this picture shows: the land a long way down, fields and hedges, woods, a river and the roads, crowding together
// toward the horizon and lost in its haze; the town on it, small with distance, its roofs packed inside a wall with towers, a keep
// and a spire, smoke going up off its chimneys, a lit window or two; and mist lying over the land, thicker further down, its foot
// the sky's own haze. Each lookout its own: the town seen from its own side and its own distance, its own mist, its own time of
// light (the first early, cool and hazy; the second at midday, clearest; the third late in the day, warm and long-shadowed). No
// glow of either side's colours: a town, in the land's own far-off colours. The light falls from the upper left, as everywhere.
// Painted a game pixel at a time (two by two picture pixels), crisp; what is half seen through haze or mist is dithered, not blurred.
//
// Also a band of mist of each view's own (paintLookoutMist): coming round every MIST_PIC.w across, so that the game can slide it
// slowly across the view, a layer or two, drifting (look.gd _Sky, render/outdoor.ts drawSky).

import type { RGB } from './terrain';
import { fbm, vnoise } from './terrain';
import { hash } from './kit';

const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a: RGB, b: RGB, t: number): RGB => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** A 4 by 4 ordered dither's threshold at a game pixel, 0 to 1. */
const bay = (x: number, y: number): number => (BAYER4[(((y % 4) + 4) % 4) * 4 + (((x % 4) + 4) % 4)] + 0.5) / 16;

/**
 * The view's picture: `w` by `h` picture pixels, its top `top` picture pixels below the sky's horizon (the sky's own measure), its
 * middle across under the lookout's lip's middle (render/outdoor.ts paintLookoutViews). Its top thins out into the sky's own land
 * behind; its sides too, far out past where the opening under the lip can show; its foot is the sky's haze (VIEW_FOOT), so that
 * what the game lays under the sky's picture goes on from it unseen.
 */
export const VIEW_PIC = { w: 2200, h: 420, top: 4 };
/** The sky's haze under its picture (tools/godot_record.mjs `haze`): the view's foot comes down to it. */
export const VIEW_FOOT: RGB = hex('#8a98b4');
/**
 * The drifting mist's picture: comes round every `w` across; its banks `banks` picture pixels down it. Laid over each view twice
 * (lookoutMistAt): once with its first bank above the town and the others under it, once lower down, under the town.
 */
export const MIST_PIC = { w: 1280, h: 240, banks: [30, 120, 172] };

interface ViewOf {
  /** the air's haze far off, the sun's light, the shade's */
  haze: RGB;
  sun: RGB;
  shade: RGB;
  /** the town's middle: game pixels across from the picture's middle, picture pixels below the horizon */
  town: [number, number];
  /** the wall's reach (game pixels at the town's distance, across) */
  rw: number;
  /** how the town's streets and the fields are turned to the eye (radians), and how steeply the land is seen (its depth on the screen to its width) */
  turn: number;
  tilt: number;
  /** how clear the air is at the town (1: no haze) */
  clear: number;
  /** windows lit, chimneys smoking, how long a shadow falls to the lower right (game pixels) */
  windows: number;
  smoke: number;
  shadow: number;
  /** the river: before the town (1) or past it (-1) */
  river: number;
  seed: number;
  /** the mist: its underside, its body, its light, and its tops where the sun catches them */
  mist: RGB[];
}

/** Each lookout's (the first, the second, the third along the road). */
const VIEWS: ViewOf[] = [
  {
    // early: the air cool and hazy, the sun low and pale, long shadows, the mist thick; the town furthest off, seen across its wide side
    haze: hex('#a2abc6'),
    sun: hex('#efe6d4'),
    shade: hex('#525a7c'),
    town: [74, 156],
    rw: 30,
    turn: 0.42,
    tilt: 0.42,
    clear: 0.5,
    windows: 2,
    smoke: 3,
    shadow: 2,
    river: 1,
    seed: 11,
    mist: ['#7e87a6', '#98a1bd', '#b8bfd4', '#dcdce6'].map(hex),
  },
  {
    // midday: the clearest air, short shadows, the mist thin; nearer, from the town's other side
    haze: hex('#adb9ce'),
    sun: hex('#faf6ec'),
    shade: hex('#525d78'),
    town: [-70, 168],
    rw: 36,
    turn: -0.6,
    tilt: 0.5,
    clear: 0.66,
    windows: 0,
    smoke: 2,
    shadow: 1,
    river: -1,
    seed: 23,
    mist: ['#8792ad', '#a1acc3', '#c0c8d9', '#e8ebf1'].map(hex),
  },
  {
    // late in the day: the air warm, the light low from the left and golden-grey, long shadows; nearest, steepest, lamps lit
    haze: hex('#b3aca6'),
    sun: hex('#f6d7aa'),
    shade: hex('#4f4d68'),
    town: [28, 170],
    rw: 42,
    turn: 1.05,
    tilt: 0.56,
    clear: 0.7,
    windows: 6,
    smoke: 4,
    shadow: 3,
    river: 1,
    seed: 37,
    mist: ['#87849a', '#a3a0ae', '#c6bfbb', '#eedac0'].map(hex),
  },
];

/** The land's own colours: fields (crops, pasture, stubble, fallow), hedges, woods lit and in shade, water, the roads, the town's stones. */
const FIELDS = ['#7c8b58', '#90a061', '#a39d6a', '#ad9a6a', '#7e7656', '#6b8352', '#98945e'].map(hex);
const HEDGE = hex('#465640');
const WOOD = ['#33433a', '#405240', '#556a4c', '#6a7d58'].map(hex);
const WATER = ['#7d8ea8', '#97a8be', '#c7d2de'].map(hex);
const BANK = hex('#55634a');
const ROAD = hex('#b3a585');
const PAVE = ['#7d776c', '#8f887a'].map(hex);
/** Roofs: tiles, slate, thatch, each lit and in shade; walls lit, in shade; a window; a lamp in one. */
const ROOFS: [RGB, RGB][] = [
  [hex('#a65c40'), hex('#7a4234')],
  [hex('#b46c4a'), hex('#84503c')],
  [hex('#6a7086'), hex('#4c5066')],
  [hex('#a78e5e'), hex('#7a6648')],
  [hex('#94523c'), hex('#6c3c30')],
];
const WALL: [RGB, RGB] = [hex('#dcd2c0'), hex('#9e9484')];
const STONE: [RGB, RGB, RGB] = [hex('#d2cabb'), hex('#aaa293'), hex('#7e786e')];
const SLATE: [RGB, RGB] = [hex('#5e647a'), hex('#44485c')];
const WINDOW: RGB = hex('#3c3a48');
/** The sky's own land at its horizon, in its haze (art/ledge.ts paintSky). */
const SKY_LAND: RGB = hex('#a9b3c2');
const LAMP: RGB = hex('#f4b25e');
const SMOKE: [RGB, RGB] = [hex('#d6d8de'), hex('#9ea2b0')];

/** Where a point of the land lies on the picture, and back: the land seen from high above, crowding toward the horizon. */
class Ground {
  /** the town's row (game pixels below the horizon), its depth, its middle across (game pixels on the picture) */
  readonly yt: number;
  readonly zt: number;
  readonly cx: number;
  readonly c: number;
  readonly s: number;
  constructor(readonly V: ViewOf, gw: number) {
    this.yt = V.town[1] / 2;
    this.zt = this.yt / V.tilt;
    this.cx = gw / 2 + V.town[0];
    this.c = Math.cos(V.turn);
    this.s = Math.sin(V.turn);
  }
  /** The land's point (u, v) (game pixels at the town's distance; the town's middle at 0, 0) seen at game pixel (gx, yg: below the horizon); and how many of its units a game pixel spans there. */
  land(gx: number, yg: number): [number, number, number] {
    const z = (this.zt * this.yt) / yg;
    const x = ((gx - this.cx) * z) / this.zt;
    const dz = z - this.zt;
    return [x * this.c + dz * this.s, -x * this.s + dz * this.c, z / this.zt];
  }
  /** Where the land's point (u, v) is seen: game pixel across, game pixels below the horizon, and how big a unit of it is there. */
  seen(u: number, v: number): [number, number, number] {
    const x = u * this.c - v * this.s;
    const z = this.zt + u * this.s + v * this.c;
    const k = this.zt / Math.max(1, z);
    return [this.cx + x * k, this.yt * k, k];
  }
}

/** How hazy the land is, `yg` game pixels below the horizon: thick toward the horizon, least at the town's distance and a little nearer. */
function hazeAt(V: ViewOf, G: Ground, yg: number): number {
  const far = clamp(1 - yg / G.yt);
  return 1 - V.clear + V.clear * Math.pow(far, 0.75);
}

/** The ground at land point (u, v) (`s` units to a game pixel): fields and their hedges, woods, the river and its banks, the roads, the town's stones. */
function groundAt(V: ViewOf, u: number, v: number, s: number, gx: number, gy: number): RGB {
  const sd = V.seed;
  const rw = V.rw;
  const er = Math.hypot(u, v / 0.8) / wallR(V, Math.atan2(v / 0.8, u));
  // the river, wandering across the land, before or past the town
  const rv = v - (V.river * rw * 1.7 + 22 * Math.sin(u / 57 + sd) + 9 * Math.sin(u / 23 + 2 * sd));
  const rwid = 2.4 + 0.6 * Math.sin(u / 41 + sd);
  if (Math.abs(rv) < rwid) {
    // (lit along its far bank, the sky's light glinting on it)
    if (hash(gx, gy, sd + 3) > 0.93) return WATER[2];
    return rv < -rwid + Math.max(1, s * 0.8) ? WATER[1] : WATER[0];
  }
  if (Math.abs(rv) < rwid + Math.max(1, s * 0.9)) return BANK;
  // inside the wall: the town's stones, packed (its houses are laid over them)
  if (er < 1) return PAVE[hash(gx, gy, sd + 5) > 0.5 ? 1 : 0];
  // the roads out of the gates: one to the eye, one each way
  for (let j = 0; j < 3; j++) {
    const a = j * 2.2 + 1.2 + sd * 0.1;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const along = u * ca + v * sa;
    if (along < rw * 0.8) continue;
    const off = -u * sa + v * ca + 4 * Math.sin(along / 23 + j);
    if (Math.abs(off) < Math.max(0.8, s * 0.55)) return ROAD;
  }
  // woods in clumps, not near the town's gardens; their crowns lit on the upper left
  const wd = fbm(u / 74 + sd, v / 74, sd + 7);
  if (wd > 0.6 && er > 1.5) {
    const cr = vnoise(u / 2.4, v / 2.4, sd + 9);
    const lit = vnoise((u - 1) / 2.4, (v - 1) / 2.4, sd + 9) - cr;
    return WOOD[cr < 0.3 ? 0 : lit < -0.04 ? 3 : cr > 0.55 ? 2 : 1];
  }
  // a lone tree here and there along the hedges; the fields between, each its own crop, ploughed in rows where near enough to see
  // (two ways of laying the fields out, each over its own stretch of the land, turned to each other; the plots small by the town)
  const other = vnoise(u / 160 + 3, v / 160, sd + 19) > 0.52;
  const ra = other ? 0.55 : 0;
  const u1 = other ? u * Math.cos(ra) + v * Math.sin(ra) : u;
  const v1 = other ? -u * Math.sin(ra) + v * Math.cos(ra) : v;
  const C = er < 1.7 ? 9 : other ? 30 : 22;
  const ju = u1 + 6 * (vnoise(v1 / 37, 1.5, sd) - 0.5);
  const jv = v1 + 6 * (vnoise(u1 / 37, 2.5, sd) - 0.5);
  const cu = Math.floor(ju / C);
  const cv = Math.floor(jv / (C * 0.8));
  const fu = ju - cu * C;
  const fv = jv - cv * C * 0.8;
  const edge = Math.min(fu, C - fu, fv, C * 0.8 - fv);
  if (edge < Math.max(0.7, s * 0.55)) return hash(cu * 7 + Math.floor(fu), cv * 5 + Math.floor(fv), sd + 11) > 0.86 ? WOOD[1] : HEDGE;
  const t = hash(cu, cv, sd + 13);
  let c = FIELDS[Math.floor(t * FIELDS.length)];
  if (t > 0.55 && s < 1.8) {
    const a = hash(cu, cv, sd + 17) > 0.5;
    if (Math.floor((a ? fu : fv) / 1.6) % 2 === 0) c = mixc(c, HEDGE, 0.22);
  }
  return c;
}

/** A building, laid at land point (u, v): its kind and size. */
interface Bld {
  u: number;
  v: number;
  kind: 'house' | 'tower' | 'keep' | 'spire' | 'gate';
  w: number;
  roof: number;
  lamp: boolean;
  smoke: boolean;
}

/** The town's buildings: its houses inside the wall along their streets, more along the roads out, its keep, its spire, the towers of its wall and its gate. */
function buildingsOf(V: ViewOf): Bld[] {
  const sd = V.seed;
  const rw = V.rw;
  const out: Bld[] = [];
  for (let iu = -14; iu <= 14; iu++) {
    for (let iv = -12; iv <= 12; iv++) {
      const u = iu * 3.3 + (hash(iu, iv, sd + 21) - 0.5) * 1.2;
      const v = iv * 2.9 + (hash(iu, iv, sd + 22) - 0.5) * 1.0;
      const er = Math.hypot(u, v / 0.8) / wallR(V, Math.atan2(v / 0.8, u));
      if (er > 0.9) continue;
      // the main streets and the market square left open
      if (Math.abs(v - 1) < 1.6 || Math.abs(u + 2) < 1.4 || Math.hypot(u - rw * 0.25, v + rw * 0.15) < rw * 0.14) continue;
      if (hash(iu, iv, sd + 23) > 0.86) continue;
      out.push({ u, v, kind: 'house', w: 2 + Math.floor(hash(iu, iv, sd + 24) * 2.6), roof: Math.floor(hash(iu, iv, sd + 25) * ROOFS.length), lamp: false, smoke: false });
    }
  }
  // along the roads out, fewer and further apart
  for (let j = 0; j < 3; j++) {
    const a = j * 2.2 + 1.2 + sd * 0.1;
    for (let i = 0; i < 9; i++) {
      if (hash(i, j, sd + 26) > 0.6) continue;
      const along = rw * (1.12 + i * 0.16);
      const side = hash(i, j, sd + 27) > 0.5 ? 3 : -3;
      const u = along * Math.cos(a) - side * Math.sin(a);
      const v = along * Math.sin(a) + side * Math.cos(a);
      out.push({ u, v, kind: 'house', w: 2 + Math.floor(hash(i, j, sd + 28) * 2), roof: Math.floor(hash(i, j, sd + 29) * ROOFS.length), lamp: false, smoke: false });
    }
  }
  // the lamps lit and the chimneys smoking, picked among the houses
  const houses = out.slice();
  for (let i = 0; i < V.windows; i++) houses[Math.floor(hash(i, 1, sd + 31) * houses.length)].lamp = true;
  for (let i = 0; i < V.smoke; i++) houses[Math.floor(hash(i, 2, sd + 33) * houses.length)].smoke = true;
  // the keep on the town's high ground, the spire of its temple, the wall's towers and its gate
  out.push({ u: -rw * 0.35, v: -rw * 0.3, kind: 'keep', w: 7, roof: 2, lamp: V.windows > 2, smoke: false });
  out.push({ u: rw * 0.42, v: rw * 0.1, kind: 'spire', w: 4, roof: 2, lamp: false, smoke: false });
  const ga = 1.2 + sd * 0.1;
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + 0.2;
    if (Math.abs(Math.atan2(Math.sin(a - ga), Math.cos(a - ga))) < 0.3) continue;
    const r = wallR(V, a);
    out.push({ u: Math.cos(a) * r, v: Math.sin(a) * r * 0.8, kind: 'tower', w: 2, roof: 2, lamp: false, smoke: false });
  }
  const gr = wallR(V, ga);
  out.push({ u: Math.cos(ga) * gr, v: Math.sin(ga) * gr * 0.8, kind: 'gate', w: 4, roof: 2, lamp: false, smoke: false });
  return out;
}

/** The town's wall's reach at angle `a` round its middle: not a ring, but where the ground let it be built, bulging and drawn in. */
function wallR(V: ViewOf, a: number): number {
  return V.rw * (1 + 0.09 * Math.sin(2 * a + V.seed) + 0.06 * Math.sin(3 * a + 2 * V.seed));
}

/**
 * PAINT LOOKOUT `k`'S VIEW (0 the first along the road): VIEW_PIC.w by VIEW_PIC.h picture pixels, RGBA; clear only where its top and
 * its far sides thin out into the sky's own picture behind.
 */
export function paintLookoutView(k: number): Uint8ClampedArray {
  const V = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, k))];
  const PW = VIEW_PIC.w;
  const PH = VIEW_PIC.h;
  const GW = PW / 2;
  const GH = PH / 2;
  const top = VIEW_PIC.top / 2;
  const G = new Ground(V, GW);
  const col: RGB[] = new Array(GW * GH);
  const hz = new Float32Array(GH);
  // THE LAND, hazy with distance, a little of the time of day's light over it
  for (let gy = 0; gy < GH; gy++) {
    const yg = top + gy + 0.5;
    hz[gy] = hazeAt(V, G, yg);
    for (let gx = 0; gx < GW; gx++) {
      const [u, v, s] = G.land(gx, yg);
      col[gy * GW + gx] = mixc(groundAt(V, u, v, s, gx, gy), V.sun, 0.1);
    }
  }
  const put = (gx: number, gy: number, c: RGB): void => {
    const x = Math.round(gx);
    const y = Math.round(gy);
    if (x < 0 || y < 0 || x >= GW || y >= GH) return;
    col[y * GW + x] = c;
  };
  const get = (gx: number, gy: number): RGB | null => {
    const x = Math.round(gx);
    const y = Math.round(gy);
    return x < 0 || y < 0 || x >= GW || y >= GH ? null : col[y * GW + x];
  };
  /** lit by the sun, or in shade */
  const lit = (c: RGB): RGB => mixc(c, V.sun, 0.18);
  const dim = (c: RGB): RGB => mixc(c, V.shade, 0.3);
  const shadowAt = (gx: number, gy: number): void => {
    const c = get(gx, gy);
    if (c) put(gx, gy, mixc(c, V.shade, 0.45));
  };
  // THE TOWN, back to front: each building's shadow to the lower right, then it, lit on its left
  const blds = buildingsOf(V)
    .map((b) => ({ b, at: G.seen(b.u, b.v) }))
    .sort((p, q) => p.at[1] - q.at[1]);
  // (the wall between its towers: the far half before the houses, the near half after them)
  const wallRun = (near: boolean): void => {
    const n = 420;
    const [, yc] = G.seen(0, 0);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = wallR(V, a);
      const [x, y, sc] = G.seen(Math.cos(a) * r, Math.sin(a) * r * 0.8);
      if (y > yc !== near) continue;
      const gy = y - top;
      const hgt = Math.max(1, Math.round(1.3 * sc));
      // (the far side shows its inner face, lit; the near side its outer, the half turned left in between, the rest in shade;
      // the walk along its top a step paler)
      const nx = Math.cos(a) * G.c - Math.sin(a) * 0.8 * G.s;
      const face = !near ? STONE[1] : nx < -0.25 ? STONE[1] : STONE[2];
      for (let h = 1; h <= hgt; h++) put(x, gy - h + 1, face);
      put(x, gy - hgt, near ? STONE[1] : lit(STONE[0]));
      if (near) for (let i2 = 1; i2 <= V.shadow; i2++) shadowAt(x + i2, gy + 1);
    }
  };
  wallRun(false);
  for (const { b, at } of blds) {
    const [x0, y0, sc] = at;
    const gy = y0 - top;
    const w = Math.max(2, Math.round(b.w * sc));
    const x = Math.round(x0 - w / 2);
    const [ry] = [Math.round(gy)];
    const roof = ROOFS[b.roof % ROOFS.length];
    if (b.kind === 'house') {
      const rh = w >= 4 ? 2 : 1;
      const wh = sc > 1.05 ? 2 : 1;
      for (let i = 1; i <= V.shadow; i++) for (let r = 0; r < wh; r++) shadowAt(x + w - 1 + i, ry - r);
      // the roof: the slope to the light lit, the ridge's far side and its right end in shade
      for (let r = 0; r < rh; r++) for (let c = 0; c < w; c++) put(x + c, ry - wh - rh + 1 + r, r === 0 && c < w - 1 ? lit(roof[0]) : c === w - 1 ? dim(roof[1]) : roof[0]);
      // the wall under it, lit on the left; a window, or a lamp in one
      for (let r = 0; r < wh; r++) for (let c = 0; c < w; c++) put(x + c, ry - wh + 1 + r, c === w - 1 ? dim(WALL[1]) : lit(WALL[0]));
      if (b.lamp) put(x + Math.floor((w - 1) / 2), ry, LAMP);
      else if (w >= 3 && hash(x, ry, V.seed + 41) > 0.5) put(x + 1, ry, WINDOW);
    } else if (b.kind === 'tower' || b.kind === 'gate') {
      const th = Math.max(2, Math.round((b.kind === 'gate' ? 3.4 : 2.6) * sc));
      const tw = b.kind === 'gate' ? Math.max(3, Math.round(4 * sc)) : Math.max(2, Math.round(2.6 * sc));
      const tx = Math.round(x0 - tw / 2);
      for (let i = 1; i <= V.shadow + 1; i++) shadowAt(tx + tw - 1 + i, ry);
      for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) put(tx + c, ry - r, c === 0 ? lit(STONE[0]) : c === tw - 1 ? STONE[2] : STONE[1]);
      if (b.kind === 'gate') {
        // (its arch, dark, and a tower each side of it a step taller)
        put(tx + Math.floor(tw / 2), ry, WINDOW);
        if (tw > 3) put(tx + Math.floor(tw / 2) - 1, ry, WINDOW);
        for (let r = th; r < th + 2; r++) {
          put(tx, ry - r, lit(STONE[0]));
          put(tx + tw - 1, ry - r, STONE[2]);
        }
        put(tx, ry - th - 2, SLATE[0]);
        put(tx + tw - 1, ry - th - 2, SLATE[1]);
      } else {
        // (a cap of slate, pointed)
        for (let c = 0; c < tw; c++) put(tx + c, ry - th, c === 0 ? lit(SLATE[0]) : SLATE[1]);
        if (tw >= 2) put(tx + Math.floor((tw - 1) / 2), ry - th - 1, SLATE[0]);
      }
    } else if (b.kind === 'keep') {
      // the keep: a hall, a great tower at its left end crenellated, a lesser at its right, their roofs of slate
      const hw = Math.max(5, Math.round(7 * sc));
      const hh = Math.max(3, Math.round(3.5 * sc));
      const tw = Math.max(3, Math.round(3 * sc));
      const th = Math.max(8, Math.round(10 * sc));
      for (let i = 1; i <= V.shadow + 2; i++) for (let r = 0; r < hh; r++) shadowAt(x + hw + i - 1, ry - r);
      for (let r = 0; r < hh; r++) for (let c = 0; c < hw; c++) put(x + c, ry - r, c === hw - 1 ? STONE[2] : r === hh - 1 ? lit(STONE[0]) : STONE[1]);
      for (let c = 0; c < hw; c++) put(x + c, ry - hh, c < hw - 1 ? lit(SLATE[0]) : SLATE[1]);
      for (let c = 1; c < hw - 1; c++) put(x + c, ry - hh - 1, SLATE[1]);
      for (let r = 0; r < th; r++) for (let c = 0; c < tw; c++) put(x - 1 + c, ry - r, c === 0 ? lit(STONE[0]) : c === tw - 1 ? STONE[2] : STONE[1]);
      for (let c = 0; c < tw; c += 2) put(x - 1 + c, ry - th, lit(STONE[0]));
      for (let r = 0; r < th - 3; r++) put(x + hw - 1, ry - r, r < hh ? STONE[2] : STONE[1]);
      put(x + hw - 1, ry - th + 3, SLATE[1]);
      put(x, ry - Math.round(th * 0.6), b.lamp ? LAMP : WINDOW);
    } else {
      // the temple: its nave under a roof of slate, its spire going up off its left end
      const nw = Math.max(4, Math.round(5 * sc));
      const sh = Math.max(5, Math.round(6.5 * sc));
      for (let i = 1; i <= V.shadow + 1; i++) for (let r = 0; r < 2; r++) shadowAt(x + nw - 1 + i, ry - r);
      for (let r = 0; r < 2; r++) for (let c = 0; c < nw; c++) put(x + c, ry - r, c === nw - 1 ? dim(WALL[1]) : lit(WALL[0]));
      for (let c = 0; c < nw; c++) put(x + c, ry - 2, c < nw - 1 ? lit(SLATE[0]) : SLATE[1]);
      // (its tower two pixels wide, lit on the left; the spire on it of slate, one wide, in shade but for its lit tip)
      for (let r = 0; r < sh - 3; r++) {
        put(x, ry - r, lit(WALL[0]));
        put(x + 1, ry - r, dim(WALL[1]));
      }
      for (let r = sh - 3; r < sh; r++) put(x, ry - r, r === sh - 1 ? SLATE[0] : SLATE[1]);
      put(x + 1, ry - sh + 3, SLATE[1]);
    }
  }
  wallRun(true);
  // THE SMOKE off the chimneys: a soft column going up, leaning off to the right on the wind, widening and thinning as it goes,
  // lit on its left
  for (const { b, at } of blds) {
    if (!b.smoke) continue;
    const [x0, y0, sc] = at;
    const gy = y0 - top - 2 * sc - 1;
    const len = Math.round(13 + 7 * hash(Math.round(x0), 1, V.seed + 43));
    for (let t = 0; t < len; t++) {
      const f = t / len;
      const cx = x0 + 9 * f * f + 0.5 * Math.sin(t * 0.7);
      const r = 0.9 + 2.6 * f;
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (Math.abs(dx) > r) continue;
        const px = Math.round(cx + dx);
        const py = Math.round(gy - t);
        if (bay(px, py) > 0.62 * (1 - f * 0.85) * (1 - (Math.abs(dx) / (r + 0.5)) * 0.6)) continue;
        put(px, py, mixc(dx < 0 ? lit(SMOKE[0]) : SMOKE[1], V.haze, 0.35));
      }
    }
  }
  // THE HAZE over all of it, by distance, and THE MIST lying lower down: thicker as it comes nearer, its foot the sky's haze
  const out = new Uint8ClampedArray(PW * PH * 4);
  const MIST0 = 214;
  for (let gy = 0; gy < GH; gy++) {
    const yp = VIEW_PIC.top + gy * 2 + 1;
    for (let gx = 0; gx < GW; gx++) {
      const d = bay(gx, gy);
      let c = col[gy * GW + gx];
      const q = Math.max(0, Math.min(8, Math.floor((hz[gy] + (d - 0.5) * 0.16) * 8)));
      c = mixc(c, V.haze, q / 8);
      // (at the horizon, the sky's own far land, so that the two meet unseen)
      if (yp < 48) c = mixc(c, SKY_LAND, clamp(Math.floor((1 - (yp - 4) / 44 + (d - 0.5) * 0.3) * 4) / 4));
      // (the mist lying over the land lower down: long soft banks of it, gaps between where the land shows, more of it and
      // deeper in shade the further down; only the banks' tops catch the light, and only up where the light reaches)
      const m = clamp((yp - MIST0) / 170);
      if (m > 0) {
        const bankAt = (y: number): number => 0.65 * vnoise(gx / 90 + V.seed, y / 30, V.seed + 51) + 0.35 * vnoise(gx / 31, y / 11, V.seed + 52);
        const bank = bankAt(yp);
        const thick = m * 1.15 + (bank - 0.55) * 0.9 * Math.min(1, m * 3);
        if (thick > d) {
          const deep = clamp((yp - MIST0 - 40) / 130);
          let mc = mixc(V.mist[1], V.mist[0], deep * 0.6);
          if (thick - d < 0.1 && bankAt(yp - 4) < bank - 0.02 && deep < 0.6) mc = V.mist[deep < 0.25 ? 3 : 2];
          else if (thick > 0.95 && deep < 0.5) mc = V.mist[2];
          c = mc;
        }
      }
      const f = clamp((yp - (PH + VIEW_PIC.top - 70)) / 46);
      if (f > 0) c = mixc(c, VIEW_FOOT, Math.min(1, Math.floor((f + (d - 0.5) * 0.3) * 6) / 5));
      if (yp >= PH + VIEW_PIC.top - 24) c = VIEW_FOOT;
      // (its top thins out into the sky's own land behind; its far sides too)
      const a = Math.min(clamp((yp - VIEW_PIC.top) / 10), clamp(gx / 140), clamp((GW - 1 - gx) / 140));
      if (a < 1 && d >= a) continue;
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const o = ((gy * 2 + dy) * PW + gx * 2 + dx) * 4;
          out[o] = c[0];
          out[o + 1] = c[1];
          out[o + 2] = c[2];
          out[o + 3] = 255;
        }
      }
    }
  }
  return out;
}

/** Value noise in two, coming round every `p` of its lattice's steps across. */
function ringNoise2(x: number, y: number, p: number, k: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const x0 = ((xi % p) + p) % p;
  const x1 = (x0 + 1) % p;
  const a = hash(x0, yi, k);
  const b = hash(x1, yi, k);
  const c = hash(x0, yi + 1, k);
  const d = hash(x1, yi + 1, k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/**
 * PAINT LOOKOUT `k`'S DRIFTING MIST: MIST_PIC.w by MIST_PIC.h picture pixels, RGBA, coming round across: three banks of it, one
 * under another, each broken into drifts and heaps; whole in their middles, thinning out in the dither at their edges, so that the
 * land shows through between and at their fringes; their tops and their upper left sides catching the light, their undersides in
 * shade. The game slides it slowly across the view, and a second time lower down and a little faster.
 */
export function paintLookoutMist(k: number): Uint8ClampedArray {
  const V = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, k))];
  const PW = MIST_PIC.w;
  const PH = MIST_PIC.h;
  const GW = PW / 2;
  const GH = PH / 2;
  const out = new Uint8ClampedArray(PW * PH * 4);
  const sk = V.seed * 7;
  // (where the banks lie: each a soft band down the picture, wandering up and down as it goes across)
  const bands = [
    { c: MIST_PIC.banks[0] / 2, hw: 8, w: 0.9 },
    { c: MIST_PIC.banks[1] / 2, hw: 12, w: 1 },
    { c: MIST_PIC.banks[2] / 2, hw: 14, w: 1.05 },
  ];
  const D = new Float32Array(GW * GH);
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      let e = 0;
      for (let bi = 0; bi < bands.length; bi++) {
        const B = bands[bi];
        const mid = B.c + 8 * (ringNoise2(gx / 64, bi * 3.7, 10, sk + 1) - 0.5);
        const t = (gy - mid) / B.hw;
        // (flatter beneath than above: mist lies on what is under it, and heaps up)
        // (each bank broken into drifts along its length, gaps of clear air between)
        const drift = clamp((ringNoise2(gx / 80, bi * 5.3 + 1, 8, sk + 5) - 0.28) / 0.4);
        e = Math.max(e, B.w * drift * Math.exp(-(t > 0 ? t * t * 1.8 : t * t * 0.8)));
      }
      // (heaped: rounder lumps along its top than its length would give)
      const n = 0.45 * ringNoise2(gx / 32, gy / 8, 20, sk + 2) + 0.35 * ringNoise2(gx / 10, gy / 5, 64, sk + 3) + 0.2 * ringNoise2(gx / 5, gy / 3, 128, sk + 4);
      D[gy * GW + gx] = e * (0.25 + 0.9 * n);
    }
  }
  const at = (x: number, y: number): number => (y < 0 || y >= GH ? 0 : D[y * GW + (((x % GW) + GW) % GW)]);
  const THR = 0.5;
  const FRINGE = 0.16;
  for (let gy = 0; gy < GH; gy++) {
    for (let gx = 0; gx < GW; gx++) {
      const v = at(gx, gy);
      const d = bay(gx, gy);
      if (v < THR - FRINGE || (v < THR && d >= (v - (THR - FRINGE)) / FRINGE)) continue;
      // (thin still just inside its edge, the land showing through it here and there)
      if (v < THR + 0.08 && d > 0.7) continue;
      // (its top lit, brightest only where it faces right into the light at the upper left; beneath it in shade; its thick heart
      // paler)
      const topEdge = at(gx - 1, gy - 2) < THR;
      const c = topEdge ? (at(gx - 3, gy - 3) < THR - 0.12 && at(gx - 3, gy) < at(gx + 3, gy) ? V.mist[3] : V.mist[2]) : at(gx, gy + 2) < THR ? V.mist[0] : v > THR + 0.22 ? V.mist[2] : V.mist[1];
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const o = ((gy * 2 + dy) * PW + gx * 2 + dx) * 4;
          out[o] = c[0];
          out[o + 1] = c[1];
          out[o + 2] = c[2];
          out[o + 3] = 255;
        }
      }
    }
  }
  return out;
}

/** Where lookout `k`'s mist is laid over its picture, twice: how far below its top (picture pixels). */
export function lookoutMistAt(k: number): [number, number] {
  const V = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, k))];
  const t = V.town[1] - VIEW_PIC.top;
  return [t - 70, t + 40];
}

/** Where lookout `k`'s town is on its picture (picture pixels from its top left): for the birds wheeling over it (look.gd _Sky). */
export function lookoutTownAt(k: number): [number, number] {
  const V = VIEWS[Math.max(0, Math.min(VIEWS.length - 1, k))];
  return [VIEW_PIC.w / 2 + V.town[0] * 2, V.town[1] - VIEW_PIC.top];
}
