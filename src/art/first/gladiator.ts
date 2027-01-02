// THE GLADIATOR DRAWN ANEW (26 December 2026; “they just need to be the most exciting thing in the game”): the same man, the champion of the arena, 72 dots from sole to
// crown (58 before), on bones of his own (gladiator_bones.ts), painted by gladiator_paint.ts. Behind the game's switch `heroesfirst`, off. NOTHING OF HIS OLD PICTURE IS
// IN IT; what is kept is what he wears: the crested helm, the round red shield with the griffin, the short broad sword, the bare chest, one arm in bands of bronze under a
// tall shoulder guard, the other bare with a cuff, the broad belt, the leather strips and his cloth's two tongues, bronze on his shins, sandals.
//   HIS SHAPE: arms open, the chest thrown out, a great red mane over everything.
//   HIS COLOURS: red leads (mane, shield), bronze that shines like gold second, bare skin; the blade nearly white. Cyan only what is magic on him: two glints behind the grille,
//   and the fire of the crowd's favour in the mane (`fire`).
// Lengths are the skeleton's: x the way he faces, y to his left, z up; an upright length of 1 is one dot.
import { G_RIM } from '../heroes6/gladiator';
import { Drape, Strand } from './gladiator_cloth';
import type { Edge, Rod } from './gladiator_cloth';
import { GF_BODY, GF_CANVAS, GF_SHIELD, GF_SIDES, GF_SWORD } from './gladiator_bones';
import { skinSword } from './gladiator_skins';
import type { GfSkin, Hangs } from './gladiator_skins';
import type { GfPosed, GfSide } from './gladiator_bones';
import { things } from './gladiator_arena';
import { LOOP, onBelt as beltAt } from './gladiator_hip';
import { Form, add, at3, bump, camera, clamp, cross, dot, len, lerp3, mean, mul, norm, paint, ring, sq, step, sub, tones } from './gladiator_paint';
import type { Cam, Look, Painted, Stuff, V3 } from './gladiator_paint';
import type { Skeleton } from '../skeleton';

const B = GF_BODY, D = Math.PI / 180;

// --- WHAT HE IS MADE OF: five tones each, a good step apart, darkest first -----------------------------------------------------------------------
const SKIN = tones('#48204e', '#7e364e', '#c26c52', '#f0a878', '#ffe2b4');
const GOLD = tones('#332152', '#623f38', '#b07c26', '#f5c43c', '#fff8c4');
const RED = tones('#4a1046', '#74103a', '#bd1a2a', '#f2402c', '#ff8c56');
const CLOTH = tones('#2c2456', '#665a86', '#b0a0a2', '#eadfc6', '#fffbee');
const LEATHER = tones('#3c1650', '#56143c', '#821a38', '#b4303a', '#e06a4c');
const HIDE = tones('#2e2150', '#402848', '#573444', '#84544a', '#b88a62');
const STEEL = tones('#1d1c4e', '#4a64a0', '#94b8d0', '#e2f2f2', '#fffef6');
const DARK = tones('#0f0b28', '#19133a', '#2a2050');
const CYAN = tones('#0b4a68', '#1295b2', '#22d0e0', '#7af0f0', '#d8fffa', '#ffffff');

const soft = (lo: number, hi: number, dark: number, sky: number, fold = 0.8) => (d: Look): number => {
  const lit = lo + (hi - lo) * d.nl, night = dark + sky * clamp(d.ny) + 0.75 * clamp(-d.nx) + 0.15 * d.nz - 0.25 * clamp(d.nx);
  return night + (lit - night) * step(0.3, 0.7, d.sun) - fold * d.occ;
};
/** Bronze rubbed bright: nearly white where it looks at the light, a narrow middle, a deep dark; on the side away from the light a breath of the floor. */
const metal = (d: Look): number => {
  const lit = 0.9 + 2.75 * d.nl + 0.45 * step(0.86, 0.97, d.nl), night = 0.75 + 0.9 * clamp(0.7 * d.ny + 0.35 * d.nz) + (d.nx > 0.25 ? 0.6 * step(0.35, 0.8, 1 - d.nz) : 0);
  return night + (lit - night) * step(0.3, 0.7, d.sun) - 0.7 * d.occ;
};
const skin: Stuff = { tones: SKIN, shade: soft(1.25, 3.75, 1.0, 0.9, 0.9), rim: 0.35, under: 0.8, whole: 6 };
const gold: Stuff = { tones: GOLD, shade: metal, rim: 0.8, under: 1.1, whole: 4 };
/** The helm, the comb: the same; a seam of it is no line. */
const crown: Stuff = { ...gold, under: 0.6, shade: (d) => metal(d) - 0.35 * clamp(d.nx) * (1 - step(0.3, 0.7, d.sun)) };
const red: Stuff = { tones: RED, shade: soft(1.25, 3.7, 0.8, 0.7), rim: 0.4, under: 0.8, whole: 5, takes: 0.3 };
/** His mane: hair lets the light through; it is never dark red over all. */
const mane: Stuff = { tones: RED, shade: soft(1.75, 4.0, 1.6, 0.75, 1.0), rim: 0.5, under: 0.9, whole: 5, takes: 0.3 };
/** The bronze on his shins, which look down as he stands: what shade falls on it stays light. */
const shin: Stuff = { ...gold, shade: (d) => { const k = Math.hypot(d.nx, d.nz) || 1, side = clamp((-0.72 * d.nx + 0.66 * d.nz) / k); return 0.8 + 3.1 * side ** 1.5 - 0.75 * (1 - step(0.3, 0.7, d.sun)) - 0.5 * d.occ - 0.5 * clamp(d.nx - 0.5) + (d.nx > 0.4 ? 0.5 * step(0.5, 0.9, 1 - d.nz) : 0); } };
const IVORY = tones('#8a6a5a', '#e8c070', '#ffe9a8', '#fffbe4');
const sign: Stuff = { tones: IVORY, shade: (d) => (d.sun > 0.5 ? 2.15 : 1.1), rim: 0, under: 0, whole: 4 };
const eyeRed: Stuff = { tones: RED, shade: () => 1, under: 0, whole: 1, bold: 1.5, takes: 0 };
const enamel: Stuff = { tones: RED, shade: (d) => 0.95 + 2.2 * d.nl * step(0.3, 0.7, d.sun) + 0.35 * clamp(d.ny) - 0.5 * d.occ, rim: 0, under: 0, least: 1, whole: 8, takes: 0.3 };
/** Red lacquer over bronze: the guard on his shoulder. */
const lacquer: Stuff = { tones: RED, shade: (d) => soft(1.1, 3.6, 0.9, 0.9)(d) + 0.9 * step(0.9, 0.97, d.nl), rim: 0.3, under: 0.8, whole: 6, takes: 0.3 };
const cloth: Stuff = { tones: CLOTH, shade: soft(1.4, 3.8, 0.9, 0.6), rim: 0.4, under: 0.8, whole: 5 };
const leather: Stuff = { tones: LEATHER, shade: soft(1.1, 3.5, 0.7, 0.6), rim: 0.5, under: 0.8, whole: 4 };
const hide: Stuff = { tones: HIDE, shade: (d) => soft(0.6, 2.4, 0.5, 0.5)(d), rim: 0.3, under: 0.6, whole: 4 };
const steel: Stuff = { tones: STEEL, shade: (d) => 1.7 + 2.6 * d.nl + 0.6 * clamp(d.ny) - (d.sun > 0.4 ? 0 : 0.5), rim: 0.8, under: 0.3, least: 1, whole: 3, bold: 1.3 };
const gloom: Stuff = { tones: DARK, shade: (d) => 0.3 + 0.8 * clamp(d.ny), under: 0, whole: 2, takes: 0 };
const burning: Stuff = { tones: CYAN, shade: (d) => 5 * d.u, glows: true, bold: 1.8 };

// --- WHAT IS LOOSE ON HIM ----------------------------------------------------------------------------------------------------------------------
interface Belt { c: V3; f: V3; l: V3; u: V3; a: number; b: number }
/** Where his belt runs: its middle, its ways, its half-lengths before and to the side. */
export function gfBelt(s: Skeleton): Belt {
  const [f, l, u] = s.hips;
  return { c: add(s.pelvis, mul(u, B.waist * 0.62)), f, l, u, a: B.pelvisDeep + 1.1, b: B.pelvisHalf + 0.9 };
}
const onBelt = (w: Belt, deg: number, more = 0, up = 0): V3 => at3(at3(w.c, w.f, Math.cos(deg * D) * (w.a + more), w.l, Math.sin(deg * D) * (w.b + more)), w.u, up);
/** His strips: at which angles round the hips each hangs (0 before him, 90 at his left), how broad (degrees), how long; and the two tongues. */
const STRIPS: readonly { a: number; w: number; long: number }[] = [
  { a: 40, w: 33, long: 10 }, { a: 76, w: 34, long: 11 }, { a: 112, w: 34, long: 11 }, { a: 147, w: 32, long: 10.5 },
  { a: -40, w: 33, long: 10.5 }, { a: -76, w: 34, long: 10.5 }, { a: -112, w: 34, long: 11.5 }, { a: -147, w: 32, long: 10.5 },
];
const TONGUES: readonly { a: number; w: number; long: number }[] = [{ a: 0, w: 50, long: 15 }, { a: 180, w: 56, long: 16 }];
const SHEETS: readonly { of: Drape['of']; cols: number; a: number; w: number; more: number }[] = [
  ...STRIPS.map((q, i) => ({ of: { long: q.long, rows: 6, stiff: 150 + 23 * ((i * 3) % 5), flare: 0.16, air: 0.9 }, cols: 2, a: q.a, w: q.w, more: i % 2 ? 0.7 : 1.4 })),
  ...TONGUES.map((q, i) => ({ of: { long: q.long, rows: 8, stiff: 110 + 14 * i, flare: 0.08, air: 0.8 }, cols: 7, a: q.a, w: q.w, more: 0.2 })),
];
/** THE LONG HAIR of the crest that falls behind him: where on the comb each lock begins (degrees over the helm from the brow), to which side, how long, how thick. */
const FALLS: readonly { at: number; side: number; long: number; r: number; heavy: number }[] = [
  { at: 158, side: -1.5, long: 21, r: 3.0, heavy: 1.0 }, { at: 166, side: 1.6, long: 24, r: 3.1, heavy: 1.1 }, { at: 176, side: -0.3, long: 27, r: 2.9, heavy: 1.2 },
];
export interface Loose { sheets: readonly (readonly (readonly V3[])[])[]; hair: readonly (readonly V3[])[]; /** how far the tips of the standing hair lag, in his lengths */ lag: V3 }
/** Everything loose on him, stepped through a move: `new GfLoose(posed)`, then `to(posed, seconds, wind)` for each picture, `now()` for the painter. */
export class GfLoose {
  private readonly sheets = SHEETS.map((q) => new Drape(q.of));
  private edges: readonly Edge[];
  private readonly hair: Strand[];
  private off: [number, number, number] = [0, 0, 0];
  private vel: [number, number, number] = [0, 0, 0];
  private was: V3;
  private pace: V3 = [0, 0, 0];
  /** `gather`: in a deep lunge his strips stay together (his newer moves; what was approved before hangs as it did) */
  constructor(private last: GfPosed, private readonly gather = false) {
    this.edges = this.give(last, [0, 0, 0]);
    this.hair = FALLS.map((h) => { const r = root(last.s, h); return new Strand(h.long, 7, r.p, r.way, h.heavy); });
    this.was = last.s.head;
    this.settle();
  }
  private give(p: GfPosed, wind: V3): Edge[] {
    const s = p.s, w = gfBelt(s), rods: Rod[] = [
      { a: s.hipL, b: s.kneeL, ra: B.legR[0] + 2.5, rb: B.legR[1] + 2.7 }, { a: s.hipR, b: s.kneeR, ra: B.legR[0] + 2.5, rb: B.legR[1] + 2.7 },
      { a: s.kneeL, b: s.ankleL, ra: B.legR[1] + 2.7, rb: B.legR[2] + 2.0 }, { a: s.kneeR, b: s.ankleR, ra: B.legR[1] + 2.7, rb: B.legR[2] + 2.0 },
    ];
    const most = this.gather ? 5.4 - 3 * clamp((B.shank + B.thigh + B.ankle - 9 - s.pelvis[2]) / 9) : undefined;
    return SHEETS.map(({ cols, a, w: wide, more }) => {
      const deg = Array.from({ length: cols }, (_, j) => a + wide * (j / (cols - 1) - 0.5));
      return { top: deg.map((g) => onBelt(w, g, more, -2.4)), out: deg.map((g) => norm(sub(onBelt(w, g, 1), onBelt(w, g)))), rods: more > 0.5 ? rods.map((r) => ({ ...r, ra: r.ra + 0.9, rb: r.rb + 0.9 })) : rods, wind, most };
    });
  }
  private step(p: GfPosed, wind: V3, dt: number): void {
    const s = p.s, u = s.upper, slung = p.shield?.back ? 5 : 0;
    this.edges = this.give(p, wind);
    this.sheets.forEach((h, i) => h.step(this.edges[i], dt));
    const rods: Rod[] = [{ a: s.ribs, b: at3(s.neck, u[2], -2), ra: B.ribDeep + 3.2 + slung, rb: B.ribDeep + 2.0 + slung }, { a: s.shoulderL, b: s.shoulderR, ra: 6.4, rb: 6.4 }, { a: s.head, b: at3(s.head, s.face[2], -1), ra: 7.6, rb: 7.6 }];
    this.hair.forEach((h, i) => { const r = root(s, FALLS[i]); h.step(r.p, r.way, rods, wind, dt, s.face[0]); });
    // (the standing hair: one spring, shaken by how his head goes)
    const v = mul(sub(s.head, this.was), 1 / dt), acc = mul(sub(v, this.pace), 1 / dt);
    this.was = s.head; this.pace = v;
    for (let i = 0; i < 3; i++) {
      this.vel[i] += (-420 * this.off[i] - 17 * this.vel[i] - clamp(acc[i], -6000, 6000) * 0.42 + (wind[i] - v[i]) * 10) * dt;
      this.off[i] = clamp(this.off[i] + this.vel[i] * dt, -7, 7);
    }
  }
  /** Let it hang still where he is. */
  settle(wind: V3 = [0, 0, 0], secs = 1.2): this { this.was = this.last.s.head; this.pace = [0, 0, 0]; this.sheets.forEach((h) => h.still()); for (let i = 0; i < secs * 240; i++) this.step(this.last, wind, 1 / 240); return this; }
  /** On to the next picture, `secs` after the last; `wind`: the air over him in lengths a second (a run at his pace: [-pace, 0, 0]). */
  to(p: GfPosed, secs: number, wind: V3 = [0, 0, 0]): this {
    const n = Math.max(1, Math.round(secs * 240)), a = this.last;
    for (let i = 1; i <= n; i++) this.step(i === n ? p : between(a, p, i / n), wind, secs / n);
    this.last = p;
    return this;
  }
  now(): Loose { return { sheets: this.sheets.map((h, i) => h.rows(this.edges[i])), hair: this.hair.map((h) => h.points()), lag: [...this.off] }; }
}
const PTS = ['pelvis', 'waist', 'ribs', 'neck', 'head', 'shoulderL', 'shoulderR', 'hipL', 'hipR', 'kneeL', 'kneeR', 'ankleL', 'ankleR'] as const;
/** Him between two pictures, as far as what is loose needs him. */
function between(a: GfPosed, b: GfPosed, k: number): GfPosed {
  const s = { ...b.s } as { -readonly [K in keyof Skeleton]: Skeleton[K] };
  for (const n of PTS) s[n] = lerp3(a.s[n], b.s[n], k);
  for (const n of ['hips', 'upper', 'face'] as const) s[n] = [0, 1, 2].map((i) => norm(lerp3(a.s[n][i], b.s[n][i], k))) as unknown as Skeleton['hips'];
  return { ...b, s };
}

// --- THE HELM'S OWN PLACES -----------------------------------------------------------------------------------------------------------------------
const HX = 7.5, HY = 6.7, HZ = 7.5;
/** A place over his helm: `deg` from straight ahead (0) over the crown (90) to the nape (180), `r` out from its bowl, `side` to his left. */
const over = (s: Skeleton, deg: number, r: number, side: number): V3 => { const [x, y, z] = s.face, a = deg * D; return at3(s.head, x, Math.cos(a) * (HX + r) - 0.6, z, Math.sin(a) * (HZ + r) - 0.4, y, side); };
function root(s: Skeleton, h: { at: number; side: number }): { p: V3; way: V3 } {
  const p = over(s, h.at, 2.2, h.side), way = norm(add(mul(s.face[0], -0.9), add(mul(s.face[2], 0.42), mul(s.face[1], h.side * 0.08))));
  return { p, way };
}

// --- WHAT A PICTURE OF HIM IS ASKED FOR AND GIVES ---------------------------------------------------------------------------------------------
export interface GfAround {
  /** What is loose on him, at this moment; none: as it hangs when he stands so. */
  loose?: Loose;
  /** The two glints behind the grille (1 as he stands; more in a blow; 0 none). */
  eyes?: number;
  /** The crowd's favour, 0 to 1: a cyan fire that climbs the mane. */
  fire?: number;
  /** Laid with him before he is painted (the sweep of a blow). */
  with?: (f: Form, cam: Cam) => void;
  /** A larger picture than his own, for what goes far from him. */
  canvas?: { w: number; h: number; ax: number; ay: number };
  /** A unique sword in place of his own (gladiator_skins.ts), and how what hangs on it hangs. */
  skin?: GfSkin; hangs?: Hangs;
  /** Leave these out: 'swords', 'shield', 'body', 'arena'. */
  no?: readonly string[];
}
export interface GfFrame { drawn: Painted; cam: Cam; form: Form }
export const gfCam = (side: GfSide): Cam => camera(GF_SIDES[side], GF_CANVAS.ax, GF_CANVAS.ay, GF_CANVAS.w, GF_CANVAS.h);

/** HIM, at a pose, from one of his eight sides. */
export function paintGladiator(p: GfPosed, side: GfSide, around: GfAround = {}, rim: string | null = G_RIM): GfFrame {
  const cam = around.canvas ? camera(GF_SIDES[side], around.canvas.ax, around.canvas.ay, around.canvas.w, around.canvas.h) : gfCam(side), f = new Form(), s = p.s, no = around.no ?? [], loose = around.loose ?? new GfLoose(p).now();
  if (!no.includes('body')) {
    legs(f, s, cam);
    trunk(f, s);
    skirt(f, s, loose);
    arms(f, p, cam);
    helm(f, s, around.eyes ?? 1);
    crest(f, s, loose, around.fire ?? 0);
  }
  if (!no.includes('shield')) shield(f, p);
  if (!no.includes('swords')) for (const w of p.swords) if (around.skin) skinSword(f, w, around.skin, around.hangs); else sword(f, w);
  if (p.hip && !no.includes('swords')) { const w = { ...p.hip, hand: 'U' as 'R' }; if (around.skin) skinSword(f, w, around.skin, around.hangs); else sword(f, w); }
  if (p.arena && !no.includes('arena')) things(f, p.arena, cam.eye);
  around.with?.(f, cam);
  const drawn = paint(f, cam, { rim, group: groupOf, form: { c: lerp3(s.pelvis, s.neck, 0.6), r: 44, k: 0.3 }, depth: { c: s.pelvis, r: 18, k: 0.25 } });
  return { drawn, cam, form: f };
}

/** THE LINE of all heroes runs where one of these ends before another; what belongs together shares it. */
const GROUPS: readonly (readonly [RegExp, string])[] = [
  [/^tri_(shaft|band|wrap|butt)/, 'trishaft'], [/^tri_(socket|mid|side|light)/, 'trihead'], [/^tri_tail/, 'tritail'], [/^(cord|netrim|netlead|netlight)/, 'net'], [/^linkA0/, 'chainA'], [/^linkB0/, 'chainB'], [/^linkA1/, 'chainC'], [/^linkB1/, 'chainD'], [/^chain(spike|light)/, 'chainspike'], [/^ball/, 'ball'], [/^edge.U$/, 'bladeU'], [/^(guard|grip|pommel)U$/, 'hiltU'],
  [/^(lock|fall|comb)/, 'mane'], [/^(night|bowl|nape|cheek|chin|bars|brow|nose|eye)/, 'helm'], [/^(neck|trunk|hips)$/, 'trunk'], [/^(belt|plate)$/, 'belt'], [/^hiploop$/, 'hiploop'], [/^(strip|tip)/, 'strips'], [/^(tongue|hem)/, 'cloth'],
  [/^(guard|guardlame|guardlip|collar)$/, 'guard'], [/^(armR|deltR|foreR|band)/, 'armR'], [/^(armL|deltL|foreL|cuff)/, 'armL'], [/^(palm|finger|thumb)L/, 'handL'], [/^(palm|finger|thumb)R/, 'handR'],
  [/^(inside|field|griffin|griffineye|rim)$/, 'shield'], [/^sk(blade|red|tine|barb|lug|dark|eye|fang)[a-z0-9]*R/, 'bladeR'], [/^sk(blade|red|tine|barb|lug|dark|eye|fang)[a-z0-9]*L/, 'bladeL'], [/^sk(blade|red|tine|barb|lug|dark|eye|fang)[a-z0-9]*U/, 'bladeU'], [/^sk(net|lead)/, 'sknet'], [/^sk(chain|ball)/, 'skchain'], [/^skribbon/, 'skribbon'], [/^skknotR/, 'hiltR'], [/^skknotL/, 'hiltL'], [/^edge.R$/, 'bladeR'], [/^edge.L$/, 'bladeL'], [/^(guard|grip|pommel)R$/, 'hiltR'], [/^(guard|grip|pommel)L$/, 'hiltL'],
  [/^(thigh)L/, 'thighL'], [/^(thigh)R/, 'thighR'], [/^(calf|strap|greave|cop|foot|sole|lace)L/, 'legL'], [/^(calf|strap|greave|cop|foot|sole|lace)R/, 'legR'],
];
export const groupOf = (n: string): string => GROUPS.find(([re]) => re.test(n))?.[1] ?? n;
/** How much darker what is on his far side is. */
const farOf = (s: Skeleton, cam: Cam) => (q: V3): number => -0.8 * step(2, 12, dot(sub([s.pelvis[0], s.pelvis[1], q[2]], q), cam.eye));

// --- THE LEGS: bare thighs, bronze over the shin and up over the knee, the calf bare behind it under two straps, sandals ------------------------------------
function legs(f: Form, s: Skeleton, cam: Cam): void {
  const [lH, lK, lA] = B.legR, far = farOf(s, cam), hf = s.hips[0];
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', hip = left ? s.hipL : s.hipR, knee = left ? s.kneeL : s.kneeR, ankle = left ? s.ankleL : s.ankleR, heel = left ? s.heelL : s.heelR, toe = left ? s.toeL : s.toeR, sg = left ? 1 : -1;
    const foot = norm(sub(toe, heel)), td = norm(sub(knee, hip)), sd = norm(sub(ankle, knee)), out = mul(s.hips[1], sg), dk = 0.45 * far(knee);
    const kn = sub(knee, lerp3(hip, ankle, 0.5)), tf = sq(add(mul(norm(kn), clamp(len(kn) / 4)), add(mul(foot, 0.5), mul(hf, 0.3))), td), ts = cross(td, tf), sf = sq(add(foot, mul(norm(kn), 0.4 * clamp(len(kn) / 4))), sd), ss = cross(sd, sf), os = dot(ts, out) >= 0 ? 0 : 180;
    // the thigh: the long muscle before, the outer one over the knee, the string behind
    f.begin(`thigh${S}`, skin, dk);
    const th = (t: number, a: number, b: number, w: number, k: number): V3[] => ring(lerp3(hip, knee, t), tf, a, ts, w, 20, { back: b, f: (g) => 1 + k * (bump(g, 30 - os, 40) + 0.6 * bump(g, -34 + os, 34) - 0.5 * bump(g, 100, 26) - 0.5 * bump(g, 260, 26)) });
    f.loft([th(-0.08, lH, lH + 0.6, lH + 0.2, 0), th(0.18, lH + 1.0, lH + 1.0, lH + 1.0, 0.04), th(0.45, lH + 1.3, lH + 0.4, lH + 0.8, 0.07), th(0.7, lH + 0.2, lK + 0.6, lK + 1.3, 0.09), th(0.86, lK + 0.5, lK, lK + 0.4, 0.05), th(1, lK + 0.1, lK - 0.4, lK, 0)], { cap: [true, true] });
    // the calf
    f.begin(`calf${S}`, skin, dk - 0.2);
    const ca = (t: number, a: number, b: number, w: number): V3[] => ring(lerp3(knee, ankle, t), sf, a, ss, w, 16, { back: b });
    f.loft([ca(0, lK - 0.6, lK - 0.4, lK - 0.4), ca(0.22, lK - 0.4, lK + 1.3, lK + 0.5), ca(0.42, lK - 0.8, lK + 0.9, lK + 0.1), ca(0.72, lA - 0.2, lA + 0.3, lA + 0.1), ca(1.02, lA - 0.3, lA, lA - 0.2)], { cap: [true, true] });
    for (const [t, r] of [[0.3, lK + 1.5], [0.62, lA + 1.3]] as const) {
      f.begin(`strap${S}${t}`, leather, dk);
      f.loft([-0.045, 0.045].map((e) => ca(t + e, lK - 1, r, r - 0.6)), {});
    }
    // the bronze: a ridge down the shin, flared over the instep, drawn up over the knee into a round cop
    f.begin(`greave${S}`, shin, dk);
    const G = [-118, -88, -58, -30, -12, 0, 12, 30, 58, 88, 118], gr = (c: V3, d: V3, r: number, w: number, k: number): V3[] => { const x = sq(sf, d), y = cross(d, x); return G.map((g) => at3(c, x, Math.cos(g * D) * r + (g === 0 ? k : 0), y, Math.sin(g * D) * w)); };
    const at = (t: number): V3 => lerp3(knee, ankle, t);
    f.loft([gr(at(0.16), sd, lK + 1.1, lK + 1.3, 0.9), gr(at(0.34), sd, lK + 0.9, lK + 1.3, 1.1), gr(at(0.6), sd, lA + 1.3, lA + 1.6, 1.1), gr(at(0.84), sd, lA + 0.9, lA + 1.0, 0.9), gr(at(0.95), sd, lA + 1.5, lA + 1.5, 0.8), gr(at(1.02), sd, lA + 2.4, lA + 2.0, 0.6)], { open: true });
    f.begin(`cop${S}`, gold, dk + 0.35);
    const kd = norm(add(td, sd)), kx = sq(norm(add(tf, sf)), kd), ky = cross(kd, kx);
    f.loft([[-4.6, 0.62], [-3.6, 0.9], [-1.2, 1.06], [1.4, 1.02], [3.4, 0.84], [4.4, 0.66]].map(([u, r]) => [-96, -64, -32, 0, 32, 64, 96].map((g) => at3(at3(knee, kd, u), kx, Math.cos(g * D) * (lK + 2.2) * r, ky, Math.sin(g * D) * (lK + 1.5) * r))), { open: true });
    // the foot, bare in a sandal: a sole, the instep, five toes as one row, two straps over it
    const up = sq([0, 0, 1], foot, [0, 0, 1]), fy = cross(up, foot), L = len(sub(toe, heel)), sole = add(heel, mul(up, 0.9));
    const lie = (q: V3): V3 => (q[2] < 0.02 ? [q[0], q[1], 0.02] : q);
    const row = (x: number, w: number, hi: number, lo = 0): V3[] => [[-1, 0], [-0.94, 0.45], [-0.6, 0.86], [0, 1.04], [0.6, 0.86], [0.94, 0.45], [1, 0]].map(([l, z]) => lie(at3(sole, foot, x, fy, l * w, up, lo + z * hi)));
    f.begin(`sole${S}`, hide, dk);
    f.loft([[-2.0, 1.8], [-0.6, 2.9], [L * 0.5, 3.3], [L * 0.86, 4.2], [L + 2.4, 3.2], [L + 3.6, 1.4]].map(([x, w]) => [[-1, 0], [1, 0], [1, -0.9], [-1, -0.9]].map(([l, z]) => lie(at3(sole, foot, x, fy, l * w, up, z + 0.2)))), { cap: [true, true] });
    f.begin(`foot${S}`, skin, dk);
    f.loft([row(-1.7, 1.5, 3.0), row(-0.6, 2.4, 4.6), row(L * 0.32, 2.7, 5.4), row(L * 0.6, 3.3, 4.2), row(L * 0.86, 3.8, 3.0), row(L + 1.4, 3.3, 2.2), row(L + 2.8, 2.2, 1.4)], { cap: [true, true] });
    f.begin(`lace${S}`, leather, dk);
    f.loft([row(L * 0.52, 3.5, 4.9), row(L * 0.8, 4.0, 3.7)], {});
    for (const l of [-0.42, 0.02, 0.44]) f.line(`foot${S}`, [at3(sole, foot, L * 0.95, fy, l * 3.5, up, 2.6 - 1.4 * Math.abs(l)), at3(sole, foot, L + 2.6, fy, l * 2.6, up, 1.3)], { add: -1 }, 1.6);
  }
}

// --- THE TRUNK: bare: two broad plates of breast with a clean shadow under them, a flat belly, a back in two blades; the belt a hand broad ---------------------
function trunk(f: Form, s: Skeleton): void {
  const [cf, cl, cu] = s.chest, [uf, ul, uu] = s.upper, w = gfBelt(s), N = 40;
  const breast = add(s.ribs, mul(cu, B.chest * 0.44)), gut = lerp3(s.waist, s.ribs, 0.5);
  const pec = (k: number) => (g: number): number => 1 + k * (bump(g, 30, 38) + bump(g, 330, 38) - 0.9 * bump(g, 0, 11)) + 0.5 * k * (bump(g, 150, 34) + bump(g, 210, 34) - 1.0 * bump(g, 180, 12));
  const lat = (k: number) => (g: number): number => 1 + k * (bump(g, 104, 40) + bump(g, 256, 40)) - 0.05 * bump(g, 180, 14) - 0.035 * bump(g, 0, 9);
  f.begin('neck', skin, -0.4);
  f.tube([at3(s.neck, uu, -1.5), lerp3(s.neck, s.skull, 0.6), at3(s.skull, s.face[2], 1)], [5.0, 4.3, 4.2], uf, 14);
  f.begin('trunk', skin);
  f.loft([
    ring(at3(s.neck, uu, 1.0), uf, 3.6, ul, 4.6, N),
    ring(at3(s.neck, uu, -0.9), uf, 5.0, ul, 9.0, N, { back: 5.4 }),
    ring(at3(s.neck, uu, -2.9), uf, B.ribDeep + 0.7, ul, 11.4, N, { back: B.ribDeep + 1.0, square: 2.3, f: pec(0.03) }),
    ring(at3(breast, cu, 1.6), cf, B.ribDeep + 2.3, cl, B.ribHalf + 2.8, N, { back: B.ribDeep + 1.6, square: 2.4, f: pec(0.1) }),
    ring(at3(breast, cu, -1.5), cf, B.ribDeep + 2.7, cl, B.ribHalf + 2.6, N, { back: B.ribDeep + 1.4, square: 2.4, f: pec(0.12) }),
    ring(at3(breast, cu, -3.4), cf, B.ribDeep + 1.7, cl, B.ribHalf + 2.0, N, { back: B.ribDeep + 1.0, square: 2.3, f: pec(0.06) }),
    ring(at3(breast, cu, -4.4), cf, B.ribDeep + 0.1, cl, B.ribHalf + 1.5, N, { back: B.ribDeep + 0.6, square: 2.2, f: lat(0.03) }),
    ring(gut, s.belly[0], B.waistDeep + 1.6, s.belly[1], B.waistHalf + 1.5, N, { square: 2.2, f: lat(0.02) }),
    ring(at3(w.c, w.u, 1.2), w.f, w.a - 0.5, w.l, w.b - 0.6, N, { square: 2.1 }),
  ], { cap: [true, false] });
  // the shoulder guard's strap: over the left shoulder, across the breast, a ring of bronze on it
  // (the belt: bronze, its plate before)
  f.begin('hips', cloth, -0.9);
  f.loft([ring(at3(w.c, w.u, -1), w.f, w.a - 0.3, w.l, w.b - 0.3, 20), ring(s.pelvis, w.f, B.pelvisDeep + 1.2, w.l, B.pelvisHalf + 1.0, 20), ring(at3(s.pelvis, w.u, -4.5), w.f, B.pelvisDeep + 0.6, w.l, B.pelvisHalf + 0.8, 20), ring(at3(s.pelvis, w.u, -6.5), w.f, 2.5, w.l, 4, 20)], { cap: [false, true] });
  f.begin('belt', gold);
  f.loft([[2.9, 0.2], [2.5, 1.1], [1.5, 1.2], [-1.7, 1.2], [-2.7, 1.1], [-3.1, 0.2]].map(([z, o]) => ring(at3(w.c, w.u, z), w.f, w.a + o, w.l, w.b + o, 32)), { ringed: true });
  // (the loop at his left hip, his sword's place while his hand is busy)
  f.begin('hiploop', leather, -0.15);
  f.tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8, g = Math.sin(t * Math.PI); return beltAt(s, LOOP.at + LOOP.wide * (t - 0.5) * (1 + 0.5 * g), 0.9 + LOOP.out * g, 0.6 - LOOP.low * g); }), Array.from({ length: 9 }, () => [0.8, 1.25] as const), w.u, 6);
  const c = onBelt(w, 0, 1.3, -0.1);
  f.begin('plate', gold, 0.3);
  f.loft([[0, 3.9], [0.9, 3.7], [1.2, 2.5], [1.0, 2.3], [1.7, 1.3], [1.8, 0.1]].map(([o, r]) => ring(at3(c, w.f, o), w.l, r, w.u, r, 16)), { cap: [true, false] });
}

// --- THE STRIPS AND THE CLOTH ---------------------------------------------------------------------------------------------------------------------
function skirt(f: Form, s: Skeleton, loose: Loose): void {
  loose.sheets.forEach((rows, n) => {
    const R = rows.length - 1;
    if (n >= STRIPS.length) {
      // (his red, folded once down its middle, a broad pale hem at its foot)
      f.begin(`tongue${n}`, red, -0.35);
      const fold = (q: readonly V3[], r: number): V3[] => { const across = norm(sub(q[6], q[0])), dn = norm(sub(mean(...rows[Math.min(R, r + 1)]), mean(...rows[Math.max(0, r - 1)])), [0, 0, -1]), o0 = norm(cross(dn, across)), o = dot(o0, sub(mean(...q), s.pelvis)) >= 0 ? o0 : mul(o0, -1); return q.map((v, j) => at3(v, o, [0.3, 0.9, 0.2, -0.7, 0.2, 0.9, 0.3][j] * (0.4 + 0.6 * (r / R)))); };
      const F = rows.map(fold), d = norm(sub(mean(...F[R]), mean(...F[R - 1])), [0, 0, -1]), low = (by: number): V3[] => F[R].map((q) => add(q, mul(d, by)));
      f.loft(F, { open: true });
      f.begin(`hem${n}`, cloth, 0.1);
      f.loft([low(-0.1), low(2.6)], { open: true });
      return;
    }
    // (a strip has a thickness: its face and its two edges; its end is a leaf of bronze)
    const face = (q: readonly V3[], r: number): V3[] => { const a = q[0], b = q[1], y = norm(sub(b, a)), dn = norm(sub(mean(...rows[Math.min(R, r + 1)]), mean(...rows[Math.max(0, r - 1)]))), o = norm(cross(dn, y)), oo = dot(o, sub(mean(a, b), s.pelvis)) >= 0 ? o : mul(o, -1); return [at3(a, oo, -0.5), at3(a, oo, 0.4), at3(lerp3(a, b, 0.5), oo, 0.8), at3(b, oo, 0.4), at3(b, oo, -0.5)]; };
    f.begin(`strip${n}`, leather, n % 2 ? -0.3 : 0.2);
    f.loft(rows.map(face), { cap: [true, true] });
    const e = face(rows[R], R), e0 = face(rows[R - 1], R - 1), d = norm(sub(e[2], e0[2])), grow = (k: number, by: number): V3[] => e.map((q) => add(lerp3(e[2], q, k), mul(d, by)));
    f.begin(`tip${n}`, gold, 0.2);
    f.loft([grow(1.04, -1.5), grow(1.1, -1.2), grow(1.1, 0.4), grow(0.7, 1.7), grow(0.05, 2.5)].map((r, i) => (i < 4 ? r.map((q) => add(q, mul(sub(q, r[0]), 0.02))) : r)), { cap: [true, true] });
  });
}

// --- THE ARMS -----------------------------------------------------------------------------------------------------------------------------------
function arms(f: Form, p: GfPosed, cam: Cam): void {
  const s = p.s, [aS, aE, aW] = B.armR, far = farOf(s, cam), [cf, cl, cu] = s.upper, breast = add(s.ribs, mul(s.chest[2], B.chest * 0.42));
  for (const S of ['L', 'R'] as const) {
    const left = S === 'L', sg = left ? 1 : -1, sh = left ? s.shoulderL : s.shoulderR, el = left ? s.elbowL : s.elbowR, hand = left ? s.handL : s.handR, out = mul(cl, sg), dk = 0.5 * far(el);
    const ud = norm(sub(el, sh), [0, 0, -1]), fd = norm(sub(hand, el), cf);
    let bend = sub(ud, fd);
    bend = len(bend) > 0.15 ? norm(bend) : mul(cf, -1);
    // (the arm's front: where the elbow folds to)
    const ux = sq(mul(bend, -1), ud), uy = cross(ud, ux), vo = sq(add(mul(sq(bend, fd), 0.8), mul(sq(out, fd), 0.6)), fd), vs = cross(fd, vo);
    const armed = !left;
    f.begin(`arm${S}`, skin, dk);
    const up = (t: number, a: number, b: number, w: number): V3[] => ring(lerp3(sh, el, t), ux, a, uy, w, 18, { back: b });
    f.loft([up(-0.05, aS + 0.4, aS + 0.4, aS), up(0.3, aS + 0.9, aS + 1.1, aS + 0.1), up(0.55, aS + 1.4, aS + 0.7, aS), up(0.8, aE + 0.7, aE + 0.6, aE + 0.3), up(1.02, aE, aE, aE)], { cap: [true, true] });
    // the shoulder's own muscle, one great round plane running into the arm
    f.begin(`delt${S}`, skin, dk + 0.15);
    const dz = norm(add(mul(ud, -0.72), mul(out, 0.55))), dx = sq(cf, dz), dy = cross(dz, dx);
    f.ball(at3(sh, out, 1.2, ud, 1.6), mul(dx, 6.6), mul(dy, 6.0), mul(dz, 7.0), 9, 18);
    const fore = (t: number, r: number, k = 0.06): V3[] => ring(lerp3(el, hand, t), vo, r, vs, r * 0.94, 18, { f: (g) => 1 + k * bump(g, 20, 50) });
    f.begin(`fore${S}`, skin, dk);
    f.loft([fore(-0.08, aE - 0.4), fore(0.1, aE + 1.0), fore(0.3, aE + 1.5, 0.12), fore(0.55, aE + 0.6, 0.08), fore(0.8, aW + 0.4), fore(0.97, aW)], { cap: [true, true] });
    if (!armed) {
      f.begin('cuff', leather, dk + 0.2);
      f.loft([fore(0.56, aE + 0.4), fore(0.58, aE + 1.3), fore(0.86, aW + 1.4), fore(0.88, aW + 0.4)], {});
    } else {
      // three bands of bronze over the elbow and three under it, each lapped over the next, each with a lip that catches the light
      const band = (n: string, a: V3, b: V3, x: V3, y: V3, t0: number, t1: number, r0: number, r1: number, sh2: number): void => {
        const R = (t: number, r: number): V3[] => ring(lerp3(a, b, t), x, r, y, r * 0.96, 18), d = t1 - t0;
        f.begin(n, gold, dk + sh2);
        f.loft([R(t0, r0 - 0.4), R(t0 + d * 0.12, r0), R(t1 - d * 0.22, r1 + 0.1), R(t1 - d * 0.14, r1 + 0.75), R(t1, r1 + 0.75), R(t1, r1 - 0.4)], {});
      };
      band('bandu1', sh, el, ux, uy, 0.44, 0.74, aS + 1.8, aE + 1.9, 0.1); band('bandu2', sh, el, ux, uy, 0.7, 1.0, aE + 1.4, aE + 1.1, -0.2);
      band('bandf1', el, hand, vo, vs, 0.02, 0.34, aE + 1.5, aE + 2.1, 0.1); band('bandf2', el, hand, vo, vs, 0.32, 0.62, aE + 1.7, aE + 1.2, -0.15); band('bandf3', el, hand, vo, vs, 0.6, 0.88, aE + 0.9, aW + 1.5, 0.1);
    }
    const holds = left ? (p.shield && !p.shield.back ? { way: norm(cross(fd, p.shield.n)) } : null) : { way: s.point };
    const own = p.swords.find((w) => w.hand === S && !w.back), grip = own ? own.way : holds && !p.swords.some((w) => w.back) ? holds.way : null;
    if (grip && !p.open?.includes(S)) fist(f, S, hand, fd, grip, breast, dk); else openHand(f, S, hand, fd, sq(cf, fd), out, dk);
  }
  // THE SHOULDER GUARD on the sword's side: a tall plate that stands up beside his helm, broad over the shoulder, a lip all round it, a lame under it
  const sh = s.shoulderR, out = mul(cl, -1), ud = norm(sub(s.elbowR, sh), [0, 0, -1]), x = sq(cf, sq(out, cu)), c = at3(sh, out, 0.6, cu, -2.4), dk = 0.4 * far(sh);
  const on = (g: number, t: number, r: number): V3 => {
    const low = clamp((g - 40) / 70), w = at3([0, 0, 0], cu, Math.cos(g * D), out, Math.sin(g * D)), bow = Math.pow(1 - Math.pow(Math.min(1, Math.abs(t)), 2.4), 1 / 2.4);
    return at3(at3(at3(c, ud, 3.0 * low), w, 9.4 * r * (0.06 + 0.94 * bow)), x, t * 9.2);
  };
  const T = [-1, -0.94, -0.8, -0.58, -0.3, 0, 0.3, 0.58, 0.8, 0.94, 1], arc = (g: number, r: number): V3[] => T.map((t) => on(g, t, r));
  f.begin('guardlame', gold, dk - 0.35);
  f.loft([arc(64, 0.9), arc(98, 0.93), arc(101, 1.0), arc(105, 1.0), arc(105, 0.9)], { open: true });
  f.begin('guard', lacquer, dk);
  f.loft([arc(-40, 0.98), arc(-20, 1.0), arc(12, 1.04), arc(46, 1.04), arc(70, 1.0)], { open: true });
  f.begin('guardlip', gold, dk + 0.2);
  f.loft([arc(66, 1.0), arc(68, 1.1), arc(80, 1.1), arc(81, 0.97)], { open: true });
  // (toward his neck it stands up in a broad collar, bronze along its edge)
  const W0 = [-1, -0.8, -0.5, -0.2, 0.2, 0.5, 0.8, 1], wing = (up: number, o: number): V3[] => W0.map((q) => at3(at3(on(-16, q * 0.86, 1.02), cu, up * (1 - 0.35 * q * q)), out, o));
  f.begin('collar', gold, dk);
  f.loft([wing(-1.6, 0.9), wing(1.6, 1.0), wing(3.0, 0.8), wing(3.2, 0), wing(2.4, -0.9), wing(-1.6, -1.0)], { open: true });
}
/** A FIST round what it holds: the back of the hand, four fingers bent round it, each apart from the next, the thumb over them. Never so dark that the fingers are lost. */
const knuckle: Stuff = { ...skin, under: 0.5, whole: 2, shade: (d) => Math.max(1.0, soft(1.5, 3.9, 1.3, 1.0, 0.5)(d)) };
function fist(f: Form, S: string, hand: V3, fd: V3, g: V3, trunkAt: V3, dk: number): void {
  const r = sq(fd, g), o0 = norm(cross(g, r)), o = dot(o0, sub(hand, trunkAt)) >= 0 ? o0 : mul(o0, -1), K = 1.14, at = (a: number, b: number, c: number): V3 => at3(hand, r, a * K, g, b * K, o, c * K);
  f.begin(`palm${S}`, knuckle, dk + 0.1);
  const slab = (x: number, up: number, lo: number, wd: number): V3[] => [[1, up], [0.55, up + 0.5], [-0.55, up + 0.5], [-1, up], [-1, lo], [1, lo]].map(([y, z]) => at(x, y * wd, z));
  f.loft([slab(-4.4, 0.9, -1.4, 2.1), slab(-2.4, 1.9, -1.4, 3.0), slab(0.2, 2.4, 0, 3.6), slab(2.0, 2.3, 0.4, 3.6)], { cap: [true, true] });
  for (let i = 0; i < 4; i++) {
    const y = (i - 1.5) * 1.95, k = i === 0 || i === 3 ? 0.94 : 1.04;
    f.begin(`finger${S}${i}`, knuckle, dk + (i % 2 ? -0.55 : 0.6));
    f.tube([at(1.4, y, 2.0), at(3.4 * k, y, 1.2), at(3.2 * k, y, -1.5), at(0.9, y, -2.7), at(-1.2, y, -1.9)], [1.15, 1.3, 1.25, 1.15, 0.9], o, 7);
  }
  f.begin(`thumb${S}`, knuckle, dk + 0.7);
  f.tube([at(-3.0, 2.2, -0.4), at(-1.4, 3.6, -2.2), at(1.4, 3.2, -3.0)], [1.6, 1.4, 1.05], o, 7);
}
/** A HAND that holds nothing: the palm to his thigh, the fingers a little bent, the thumb before them. */
function openHand(f: Form, S: string, hand: V3, fd: V3, fw: V3, out: V3, dk: number): void {
  const wide = sq(fw, fd), flat = sq(out, fd), at = (a: number, b: number, c: number): V3 => at3(hand, fd, a, wide, b, flat, c);
  f.begin(`palm${S}`, skin, dk);
  f.loft([[-4, 1.8, 1.4], [-1.6, 2.7, 1.5], [1.4, 2.9, 1.3]].map(([a, w, d]) => ring(at(a, 0, 0), wide, w, flat, d, 10)), { cap: [true, true] });
  for (let i = 0; i < 4; i++) { const b = (1.5 - i) * 1.45, l = [4.0, 4.6, 4.3, 3.2][i]; f.begin(`finger${S}${i}`, skin, dk + (i % 2 ? -0.35 : 0.2)); f.tube([at(1, b, 0), at(1 + l * 0.6, b, -0.5), at(1 + l, b * 0.9, -1.8)], [0.95, 0.9, 0.7], wide, 6); }
  f.begin(`thumb${S}`, skin, dk + 0.3);
  f.tube([at(-2.6, 2.0, -0.4), at(-0.4, 3.7, -0.9), at(2.0, 3.9, -1.4)], [1.2, 1.05, 0.8], flat, 6);
}

// --- THE HELM: a bowl with a ridge; a brow drawn up to a point in the middle, that hangs over a dark grille; two cheek plates that meet at the chin; a neck guard ---------
function helm(f: Form, s: Skeleton, eyes: number): void {
  const [x, y, z] = s.face, c = s.head, at = (a: number, l: number, u: number): V3 => at3(c, x, a, y, l, z, u);
  // (round him at `g` degrees from straight ahead; before, his face is flatter than round, so that both eyes are seen from the side too)
  const rnd = (g: number, r: number, u: number): V3 => { const c0 = Math.cos(g * D), s0 = Math.sin(g * D), e = c0 > 0 ? 3 : 2, k = Math.pow(Math.pow(Math.abs(c0), e) + Math.pow(Math.abs(s0), e), -1 / e) * (c0 > 0 ? 0.97 : 1); return at(c0 * HX * r * k - 0.4, s0 * HY * r * k, u); };
  // (what is dark in it)
  f.begin('night', gloom);
  const inner = (r: number, u: number): V3[] => Array.from({ length: 15 }, (_, i) => rnd(-84 + i * 12, r, u));
  f.loft([inner(0.92, 2.6), inner(0.95, 0), inner(0.93, -4), inner(0.86, -7.2)], { open: true });
  // the bowl
  f.begin('bowl', crown, -0.1);
  const N = 30;
  f.loft([[-1.2, 1.0], [1.6, 1.02], [3.6, 0.93], [5.4, 0.74], [6.6, 0.46], [7.1, 0.08]].map(([u, r]) => Array.from({ length: N }, (_, i) => { const q = rnd((i / N) * 360, r, u), o = at(-0.4, 0, u); return u > 2 ? lerp3(q, ring(o, x, HX * r, y, HY * r, N)[i], clamp((u - 1.6) / 4)) : q; })), { cap: [false, true] });
  // the neck guard, turned out over the nape
  f.begin('nape', crown, -0.2);
  const back = (r: number, u: number): V3[] => Array.from({ length: 15 }, (_, i) => rnd(82 + i * 14, r, u));
  f.loft([back(1.0, -0.6), back(1.02, -3.4), back(1.12, -5.6), back(1.42, -7.6), back(1.5, -7.9), back(1.44, -8.4)], { open: true });
  // the cheek plates: from the ear round toward the mouth, cut away for the eye, drawn in to the chin; between them the grille
  for (const sg of [1, -1]) {
    f.begin(sg > 0 ? 'cheekL' : 'cheekR', crown, 0.1);
    const row = (g0: number, r: number, u: number, u2 = u): V3[] => [96, 82, 68, 54, 40].map((g, i) => { const k = i / 4, gg = g + (g0 - 40) * k; return rnd(sg * gg, r + 0.05 * Math.sin(k * Math.PI), u + (u2 - u) * k * k); });
    f.loft([row(60, 1.05, -1.0, -2.2), row(47, 1.12, -2.8, -3.0), row(40, 1.14, -4.8, -5.0), row(33, 1.1, -6.8, -7.2), row(20, 1.02, -8.2, -9.2)], { open: true });
  }
  f.begin('chin', crown, 0.2);
  f.loft([[1.04, -6.9], [1.12, -7.3], [1.1, -8.6], [1.0, -9.4]].map(([r, u]) => [-36, -24, -12, 0, 12, 24, 36].map((g) => rnd(g, r, u + 0.4 * Math.abs(g / 36)))), { open: true });
  // the grille: two upright bars before the dark
  f.begin('bars', crown, -1.2);
  for (const g of [-13, 13]) f.tube([rnd(g, 1.05, -2.6), rnd(g, 1.08, -4.8), rnd(g, 1.05, -7.4)], [0.5, 0.5, 0.5], y, 5);
  // the brow: a thick lip from temple to temple, drawn up to a point in the middle; from it a short nose bar down between the eyes
  f.begin('brow', crown, 0.5);
  const lip = (r: number, u: number): V3[] => Array.from({ length: 17 }, (_, i) => { const g = -96 + i * 12; return rnd(g, r + 0.05 * bump(g, 0, 50), u + (u > 3 ? 2.2 : 0.5) * bump(g, 0, 44)); });
  f.loft([lip(1.0, 4.2), lip(1.1, 3.7), lip(1.16, 2.6), lip(1.13, 1.9), lip(0.98, 1.8)], { open: true });
  f.begin('nose', crown, 0.3);
  f.loft([[1.08, 2.4, 8], [1.1, 0.4, 6], [1.1, -1.6, 6.5], [1.05, -2.6, 8]].map(([r, u, w]) => [-1, -0.4, 0.4, 1].map((k) => rnd(k * w, r + (1 - Math.abs(k)) * 0.03, u))), { open: true });
  // two glints in the dark
  if (eyes > 0.02) for (const sg of [1, -1]) {
    f.begin(sg > 0 ? 'eyeL' : 'eyeR', burning);
    const q = (g: number, u: number): V3 => rnd(sg * g, 1.04, u), n = norm(sub(q(24, 0), c)), k = clamp(0.62 * eyes, 0, 1);
    f.tri(q(15, 0.5), q(15, -1.2), q(34, -0.3), n, n, n, [k, 0], [k, 0], [k, 0]); f.tri(q(15, 0.5), q(34, -0.3), q(34, 1.2), n, n, n, [k, 0], [k, 0], [k, 0]);
    f.lamps.push({ a: rnd(sg * 18, 1.15, -0.4), b: rnd(sg * 32, 1.15, 0.2), r: 1.2, k: 0.4 * eyes });
  }
}

// --- THE CREST: A GREAT RED MANE. A comb of bronze over the bowl; on it hair in big locks, each a blade that leans back and ends in a point of its own; from the crown on it
// grows longer, and behind it falls between his shoulder blades. The locks lag behind his head and swing through.
const LOCKS: readonly { at: number; long: number; lean: number; side: number; w: number }[] = [
  { at: 34, long: 9.5, lean: 26, side: 0, w: 3.4 }, { at: 50, long: 13, lean: 24, side: 1.0, w: 3.8 }, { at: 66, long: 13.5, lean: 26, side: -1.0, w: 4.0 }, { at: 82, long: 15.5, lean: 28, side: 0.8, w: 4.1 },
  { at: 98, long: 15, lean: 32, side: -0.9, w: 4.1 }, { at: 114, long: 16.5, lean: 34, side: 0.9, w: 4.1 }, { at: 130, long: 16, lean: 36, side: -0.8, w: 4.0 }, { at: 146, long: 16.5, lean: 34, side: 0.8, w: 3.8 }, { at: 162, long: 14.5, lean: 34, side: -0.5, w: 3.6 },
];
function crest(f: Form, s: Skeleton, loose: Loose, fire: number): void {
  const y = s.face[1];
  f.begin('comb', crown, 0.1);
  f.loft(Array.from({ length: 13 }, (_, i) => { const g = 24 + i * 12.5; return [over(s, g, -0.6, -1.7), over(s, g, 1.5, -1.5), over(s, g, 1.9, 0), over(s, g, 1.5, 1.5), over(s, g, -0.6, 1.7)]; }), { cap: [true, true], open: false });
  const lag = loose.lag;
  /** THE CROWD'S FAVOUR: a cyan fire that eats its way down the hair from the tips; full, only the roots are red. */
  const burn = (name: string, rows: readonly (readonly V3[])[], n: number): void => {
    if (fire < 0.03) return;
    const M = rows.length - 1, from = clamp(1 - fire * (0.86 + 0.06 * (n % 3)), 0.08, 0.97), cut: V3[][] = [];
    for (let i = 0; i <= 5; i++) { const u = (from + ((1 - from) * i) / 5) * M, a = Math.min(M - 1, Math.floor(u)), row = rows[a].map((q, j) => lerp3(q, rows[a + 1][j], u - a)), c = mean(...row); cut.push(row.map((q) => lerp3(c, q, i === 0 ? 0.6 : 1.12))); }
    f.begin(`${name} fire`, burning);
    f.loft(cut, { cap: [true, true], u: [0.28, 0.86] });
    if (n % 3 === 1) f.lamps.push({ a: mean(...cut[1]), b: mean(...cut[4]), r: 5, k: 0.55 * fire });
  };
  LOCKS.forEach((k, n) => {
    f.begin(`lock${n}`, mane, [0, -0.25, 0.15, -0.2, 0.1, -0.3, 0, -0.35, -0.2][n]);
    const M = 6, rows: V3[][] = [];
    for (let i = 0; i <= M; i++) {
      const u = i / M, g = k.at + k.lean * u ** 1.4, out = 0.8 + k.long * (u - 0.1 * u * u), mid = add(over(s, g, out, k.side * (0.25 + 2.3 * u)), mul(lag, u * u * (0.7 + 0.06 * n)));
      // (broad at its root along the comb, broadest a third of the way out, to a point)
      const w = k.w * (u < 0.35 ? 0.9 + 0.35 * (u / 0.35) : 1.25 * (1 - ((u - 0.35) / 0.65) ** 1.5) + 0.02), t = (1.9 + 1.5 * Math.min(1, u * 2.5)) * (1 - 0.25 * u) * (1 - u ** 4) + 0.05;
      const a = k.at + k.lean * u, along = norm(sub(over(s, a + 4, out, 0), over(s, a - 4, out, 0)));
      rows.push(ring(mid, along, w, y, t, 10));
    }
    f.loft(rows, { cap: [true, true] });
    burn(`lock${n}`, rows, n);
  });
  // (what falls behind)
  loose.hair.forEach((pts, n) => {
    f.begin(`fall${n}`, mane, [-0.1, 0.1, -0.35][n]);
    const R = FALLS[n].r, M = pts.length - 1;
    const rows = pts.map((q, i) => {
      const u = i / M, t = norm(sub(pts[Math.min(M, i + 1)], pts[Math.max(0, i - 1)])), a = sq(y, t), b = cross(t, a), k = u < 0.4 ? 0.85 + 0.4 * (u / 0.4) : 1.25 * (1 - ((u - 0.4) / 0.6) ** 1.7) + 0.03;
      return ring(q, a, R * k, b, R * 0.72 * k, 10);
    });
    f.loft(rows, { cap: [true, true] });
    burn(`fall${n}`, rows, n);
  });
}

// --- THE SHIELD ----------------------------------------------------------------------------------------------------------------------------------
function shield(f: Form, p: GfPosed): void {
  if (!p.shield) return;
  const { c, n, up, r } = p.shield, l = norm(cross(up, n)), at = (g: number, k: number, d: number): V3 => at3(c, up, Math.cos(g * D) * r * k, l, Math.sin(g * D) * r * k, n, d), N = 40;
  const row = (k: number, d: number): V3[] => Array.from({ length: N }, (_, i) => at((i / N) * 360, k, d));
  const dome = (k: number): number => GF_SHIELD.deep * (1 - (k / 0.84) ** 2);
  f.begin('inside', hide, 0.5);
  f.loft([row(0.84, -0.6), row(0.5, 0.9), row(0.02, 1.6)], {});
  f.begin('field', enamel);
  f.loft([row(0.86, 0), row(0.6, dome(0.6)), row(0.3, dome(0.3)), row(0.02, dome(0))], {});
  griffin(f, (a, b, up1 = 0) => {
    // (its own upright: how it stands when he does; the way he faces is before it)
    const t0 = SIGN_TURN * D, X = a * Math.cos(t0) - b * Math.sin(t0), Y = a * Math.sin(t0) + b * Math.cos(t0), k = Math.hypot(X, Y) / r;
    return at3(c, l, X, up, Y, n, dome(k) + 0.25 + up1);
  });
  f.begin('rim', gold, 0.15);
  f.loft([row(0.84, -0.8), row(0.96, -1.0), row(1.0, -0.2), row(0.97, 0.8), row(0.85, 1.3), row(0.85, 0.2)], { ringed: false });
}

// THE GRIFFIN, his sign, in pale bronze on red. (across, upright; dots on the shield)
/** How far it is turned on the shield so that it stands upright while he stands (degrees from the forearm's own line). */
const SIGN_TURN = 212;
type Poly = readonly (readonly [number, number])[];
/** THE GRIFFIN'S HEAD: the hooked beak, the ear that makes an eagle a griffin, the ruffled neck; one great shape with large gaps, clear of the rim, so that it is known at the phone's size; and his eye. */
const GRIFFIN: Poly = [
  [-8.2, -5.2], [-10.2, -1.4], [-9.6, 2.6], [-7.0, 5.6], [-3.2, 7.2], [0.4, 7.2], [4.6, 9.8], [4.0, 6.0], [8.0, 4.6], [6.0, 1.6], [9.8, -1.2], [6.6, -3.2],
  [9.2, -7.6], [4.6, -6.6], [2.4, -10.2], [0.2, -6.4], [-3.4, -8.4], [-1.6, -3.4], [-1.6, -0.4], [-4.2, 0.8], [-6.4, 0.0], [-7.0, -2.4],
];
const EYE: Poly = [[-4.6, 3.4], [-2.4, 5.2], [-0.4, 4.4], [-1.6, 2.8], [-3.4, 2.6]];
/** A flat drawing laid over a bowed face, in narrow rows. */
function inlay(f: Form, at: Poly, place: (a: number, b: number) => V3): void {
  const ys = at.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), H = 0.4;
  const cuts = (y: number): number[] => { const xs: number[] = []; at.forEach(([ax, ay], i) => { const [bx, by] = at[(i + 1) % at.length]; if (ay > y !== by > y) xs.push(ax + ((bx - ax) * (y - ay)) / (by - ay)); }); return xs.sort((a, b) => a - b); };
  for (let y = y0; y < y1; y += H) {
    const xs = cuts(y + H / 2);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const n = Math.max(1, Math.ceil((xs[i + 1] - xs[i]) / 2.5));
      for (let j = 0; j < n; j++) { const a = xs[i] + ((xs[i + 1] - xs[i]) * j) / n, b = xs[i] + ((xs[i + 1] - xs[i]) * (j + 1)) / n; f.flat([place(a, y), place(b, y), place(b, y + H), place(a, y + H)]); }
    }
  }
}
function griffin(f: Form, place: (a: number, b: number, up?: number) => V3): void {
  f.begin('griffin', sign);
  inlay(f, GRIFFIN, (a, b) => place(a * 0.95, b * 0.95));
  f.begin('griffineye', eyeRed);
  inlay(f, EYE, (a, b) => place(a * 0.95, b * 0.95, 0.3));
}

// --- THE SWORD: a broad leaf with a ridge down it, one side bright; a plain guard, a great round pommel -------------------------------------------------
function sword(f: Form, w: GfPosed['swords'][number]): void {
  const t = w.way, e = w.edge, n = norm(cross(t, e)), g = w.guard, L = GF_SWORD.blade, W = GF_SWORD.wide, P = (d: number, a: number, b: number): V3 => at3(g, t, d, e, a, n, b);
  const wide = [[0, 0.86], [3, 0.8], [8, 0.74], [13, 0.82], [18, 1], [21, 0.96], [24, 0.62], [L, 0.02]] as const;
  for (const sg of [1, -1] as const) for (const fc of [1, -1] as const) {
    f.begin(`edge${sg > 0 ? 'A' : 'B'}${w.hand}`, steel, sg > 0 ? 0.9 : -0.35);
    f.loft(wide.map(([d, k]) => [P(d, sg * W * k, 0), P(d, 0, fc * 1.5 * Math.min(1, (L - d) / 6 + 0.05))]), { open: true, hard: true });
  }
  f.begin(`guard${w.hand}`, gold, 0.2);
  f.loft([[1.0, 4.6, 1.8], [0.4, 5.4, 2.4], [-1.4, 5.0, 2.3], [-2.0, 3.0, 1.8]].map(([d, a, b]) => ring(P(d, 0, 0), e, a, n, b, 12, { square: 2.6 })), { cap: [true, true] });
  f.begin(`grip${w.hand}`, hide);
  f.tube([P(-1.5, 0, 0), at3(w.fist, t, -GF_SWORD.grip)], [1.6, 1.5], e, 8);
  const b = at3(w.fist, t, -GF_SWORD.grip - 1.8);
  f.begin(`pommel${w.hand}`, gold, 0.3);
  f.ball(b, mul(e, 3.0), mul(n, 2.7), mul(t, 2.4), 8, 12);
}
