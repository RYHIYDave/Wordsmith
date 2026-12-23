// THE MOUTH OF THE BIGGEST BEAST, as a place to fight in: its head from the front and a little from its side, the chin he stands on, what
// grows on it, the light that falls through the jungle, and the depth behind. Nothing of the game imports this file.
import { Scene, add, clamp, cross, dot, drop, fbm, frond, h3, hang, leaf, mix, mul, norm, ramp, render, rng, step, tuft, vn } from './beasts_ink';
import type { Look, Picture, V3, View } from './beasts_ink';
import { MIST, evening, grow } from './beasts_herd';
import { CHIN, Frame, HEAD_K, HINGE, beast, RAMPS, deadStuff, eyeStuff, fleshStuff, gumStuff, head, hideStuff, leafStuff, mossStuff, ROW, toothStuff } from './beasts_body';
import type { HeadParts } from './beasts_body';
import { bellyStuff, emberStuff, hornStuff, limbStuff, queen, shellStuff, tongueStuff } from './louse_queen';
import type { Marks, Pose } from './louse_queen';

/** The head's place and size on the stage: its chin's floor is the ground; its mouth looks down and to the left. */
export const FR = Frame.at([0, 0, 0], 126, 0.84);
export const SUN: V3 = norm([-0.66, 0.1, 0.74]);
const SU = norm(cross([0, 0, 1], SUN)), SV = cross(SUN, SU);
/** The sun through the leaves: pools of it, one broad one on the chin where he fights, one down the snout. */
export const gaps = (x: number, y: number, z: number): number => {
  const u = dot([x, y, z], SU), v = dot([x, y, z], SV), n = fbm(u * 0.42 + 3, v * 0.42 + 11, 2), m = vn(u * 2.6, v * 2.6, 4);
  const at = (p: V3, r: number): number => clamp(1.25 - Math.hypot(u - dot(p, SU), v - dot(p, SV)) / r);
  const big = Math.max(at(FR.to(13.6, -1.0, 0), 5.2), 0.85 * at(FR.to(8, 2.0, 7), 4.2), 0.8 * at(FR.to(5.0, -1.5, 0), 3.2));
  return mix(0.1, 1.08, step(0.47, 0.56, n * 0.72 + big * 0.34 + (m - 0.5) * 0.16));
};

interface Seed { p: V3; n: V3; r: number }
/** Where things can grow, on the lower jaw and on the upper head, in each one's own measures: found once, with the mouth shut. */
let grown: { low: Seed[]; up: Seed[] } | null = null;
function seeds(): { low: Seed[]; up: Seed[] } {
  if (grown) return grown;
  const s = new Scene(), one = new Frame([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), r = rng(5), m = s.stuff(mossStuff);
  const { parts } = head(s, one, 0, 0, { hide: m, gum: m, flesh: m, tooth: m, eye: m }, false), low: Seed[] = [], up: Seed[] = [];
  for (let i = 0; i < 5200; i++) {
    const f = mix(-5, 17.4, r()), l = mix(-7.8, 7.8, r()), q = drop(s, f, l, 9, -3.4, (p) => p.g === parts.up);
    if (q && q.n[2] > 0.25) up.push({ p: q.p, n: q.n, r: r() });
    if (f > 9.2 || Math.abs(l) > 5.6) { const o = drop(s, f, l, 4, -3.4, (p) => p.g === parts.low); if (o && o.n[2] > 0.25) low.push({ p: o.p, n: o.n, r: r() }); }
  }
  return (grown = { low, up });
}

export interface Shot { open: number; lid: number; pose?: Pose; /** strings of spittle: 0 none to 1 whole; how long since they were drawn */ spit?: number }
export interface Built { s: Scene; parts: HeadParts; up: Frame; hers: number[]; marks: Marks | null }
const LOW = 1, UP = 2, DROOL = 5;

export function mouth(o: Shot): Built {
  const s = new Scene();
  s.sun = SUN;
  const up = FR.tip(HINGE[0], HINGE[1], o.open);
  const hide = s.stuff(hideStuff({ size: 1.15, moss: -0.12, back: FR.back })), hide2 = s.stuff(hideStuff({ size: 1.15, moss: -0.2, back: up.back }));
  const flesh = s.stuff(fleshStuff(FR)), gum = s.stuff(gumStuff(FR)), tooth = s.stuff(toothStuff), eye = s.stuff(eyeStuff(up));
  const { parts } = head(s, FR, o.open, o.lid, { hide, gum, flesh, tooth, eye });
  for (const p of s.prims) if (p.mat === hide && (p.g === parts.up || p.g === parts.lid)) p.mat = hide2;
  // THE CHIN'S FLOOR: moss, bare slate where feet have gone, water standing in its hollows
  const base = s.stuffs[hide].paint!;
  s.stuffs[hide] = { ramp: RAMPS.hide, paint: (c) => {
    base(c);
    if (c.nz < 0.86) return;
    const q = FR.back([c.x, c.y, c.z]);
    if (q[0] < 10.6) return;
    const w = fbm(q[0] * 0.62 + 2, q[1] * 0.62 + 8, 1), b = fbm(q[0] * 0.8 + 21, q[1] * 0.8, 7);
    if (w < 0.352) {
      // (a pool: the sky and the leaves over it lying in it, its edge dark)
      c.ramp = RAMPS.water; c.k = 0.2;
      const v = vn(q[0] * 1.2 + q[1] * 1.6, q[1] * 0.7, 3);
      c.bump = w > 0.34 ? 0.08 : 0.2 + (v > 0.6 && w < 0.33 ? 0.2 : v > 0.42 ? 0.08 : 0) + (vn(c.x * 6, c.y * 14, 1) > 0.74 ? 0.08 : 0); c.wet = 0;
    } else if (b > 0.585) { c.ramp = RAMPS.hide; c.bump = (vn(q[0] * 6, q[1] * 6, 1) - 0.5) * 0.25 - (Math.abs(vn(q[0] * 1.8, q[1] * 1.8, 6) - 0.5) < 0.03 ? 0.22 : 0) - 0.03; c.wet = 0.3; }
  } };
  const moss = s.stuff(mossStuff), lf = s.stuff(leafStuff), dead = s.stuff(deadStuff);
  const spit = s.stuff({ ramp: ramp('#4a2030 #7a4a50 #b08c82 #dcc8b0 #fff6e0') });
  const S = seeds(), r = rng(9), W = FR.k;
  const water = (q: V3): boolean => fbm(q[0] * 0.62 + 2, q[1] * 0.62 + 8, 1) < 0.375;
  S.low.forEach((e, i) => {
    const p = FR.p(e.p), n = norm(FR.way(e.n[0], e.n[1], e.n[2])), edge = Math.max(Math.hypot((e.p[0] - 6.2) / 10.9, e.p[1] / 7.6), Math.hypot((e.p[0] - 12.6) / 4.4, e.p[1] / 6.3) * (e.p[0] > 12.6 ? 1 : 0));
    if (water(e.p) && e.p[0] > 10) return;
    const near = e.p[0] > 9.8 && Math.abs(e.p[1]) < 5.4 && edge < 0.84;
    if (e.p[0] < 10.6 && Math.abs(e.p[1]) < 6) return;
    if (!near || fbm(e.p[0] * 0.8 + 21, e.p[1] * 0.8, 7) < 0.55) tuft(s, p, n, (near ? 0.13 : 0.26) * W * (0.7 + e.r), moss, r, { blades: near ? 5 : 7, light: near ? 0 : 0.03, spread: 0.7, tag: LOW });
    if (near && i % 9 === 0) leaf(s, add(p, [0, 0, 0.02]), [Math.cos(e.r * 40), Math.sin(e.r * 40), 0.05], 0.26, 0.15, 0.1, i % 4 ? dead : lf, { light: 0.04, tag: LOW });
    // (ferns and broad leaves round its rim, none where he fights)
    if (!near && edge > 0.86 && i % 7 === 0 && e.p[0] < 15.6) for (let k = 0; k < 6; k++) { const q = k * 1.05 + e.r * 6; frond(s, p, [Math.cos(q), Math.sin(q), 0], (0.7 + 0.7 * r()) * W, 0.55, lf, { rise: 0.75, tag: LOW }); }
    if (!near && edge > 0.86 && i % 17 === 3) for (let k = 0; k < 5; k++) { const q = k * 1.26 + e.r * 6; leaf(s, p, [Math.cos(q), Math.sin(q), 0.9], (0.9 + 0.5 * r()) * W, 0.42 * W, 0.7, lf, { cut: 0.3, tag: LOW }); }
  });
  // ITS BEARD: moss in long strings from the chin's edge and the jaw's sides, blown a little, thick and thin
  for (let i = 0; i < 620; i++) {
    const a = mix(-2.2, 2.2, r()), f = Math.cos(a), l = Math.sin(a), front = f > 0 ? 1 : 0;
    const p = FR.to(front ? 12.4 + 4.75 * f : 6.0 + 9.5 * f, l * (front ? 6.9 : 7.7), -0.75 - 1.2 * r()), n = vn(a * 4.5, 3);
    hang(s, p, (0.5 + 3.6 * n * n + 1.0 * r()) * W, moss, { wide: 0.05 + 0.09 * r(), blow: 0.18, light: -0.04 + 0.1 * (r() - 0.5), leaves: i % 6 === 0 ? 0.12 : 0, leafMat: lf, tag: LOW });
  }
  // WHAT GROWS ON THE UPPER HEAD: it goes with it as the mouth opens
  S.up.forEach((e, i) => {
    const p = up.p(e.p), n = norm(up.way(e.n[0], e.n[1], e.n[2])), snout = e.p[0] > 9.6;
    if (Math.abs(e.p[1]) > 5 && e.p[0] > 1.8 && e.p[0] < 5.2 && e.p[2] < 5) return;
    if (fbm(e.p[0] * 0.5, e.p[1] * 0.5, 9) > 0.43 || snout) tuft(s, p, n, (snout ? 0.12 : 0.24) * W * (0.6 + e.r), moss, r, { blades: 6, spread: 0.8, tag: UP });
    if (snout) return;
    if (i % 23 === 0) for (let k = 0; k < 6; k++) { const q = k * 1.05 + e.r * 6; frond(s, p, [Math.cos(q), Math.sin(q), 0], (0.6 + 0.9 * e.r) * W, 0.6, lf, { rise: 0.75, tag: UP }); }
    if (i % 61 === 7 && e.p[0] < 6) for (let k = 0; k < 7; k++) { const q = k * 0.9 + e.r * 6; leaf(s, p, [Math.cos(q), Math.sin(q), 0.9], (1.1 + 0.6 * r()) * W, 0.5 * W, 0.75, lf, { cut: 0.35, tag: UP }); }
  });
  // (moss hanging from its brow over the eye, from its lip, down its cheeks)
  for (let i = 0; i < 210; i++) {
    const e = i % 2 ? 1 : -1, brow = i < 90, t = r(), q: V3 = brow ? [mix(-3, 5.0, t), e * (5.9 + 0.35 * Math.sin(t * 3)), 5.0 - 0.2 * t] : [ROW(e * t)[0] + 1.35, ROW(e * t)[1] * 1.18, 1.35 - 0.3 * t];
    if (!brow && (t < 0.1 || r() < 0.35)) continue;
    const eyeAt = brow && q[0] > 2.0 && q[0] < 4.9;
    hang(s, up.p(q), (eyeAt ? 0.3 + 0.3 * r() : brow ? 0.8 + 1.5 * r() : 0.35 + 0.9 * r() * r()) * W, moss, { wide: 0.04 + 0.06 * r(), blow: 0.1, light: -0.02, leaves: i % 5 === 0 ? 0.14 : 0, leafMat: lf, tag: UP });
  }
  // STRINGS OF SPITTLE from tooth to tooth
  if (o.spit) for (let i = 0; i < 6; i++) {
    const t = [-0.66, -0.5, -0.12, 0.2, 0.5, 0.62][i], q = ROW(t), a = up.to(q[0], q[1], 0.15), b = FR.to(q[0] - 0.1, q[1] + 1.1 * (h3(i, 6) - 0.5), Math.abs(q[1]) < 1.8 ? 0.35 : 1.2), life = clamp(o.spit * 1.5 - 0.5 * h3(i, 9));
    if (life <= 0) continue;
    const n = 160;
    for (let j = 0; j <= n; j++) {
      const u = j / n, half = life > 0.75 ? 1 : life / 0.75;
      if (u > half * 0.5 && u < 1 - half * 0.35) continue;
      const sag = Math.sin(Math.PI * u) * (0.3 + 0.5 * h3(i, 12)), p: V3 = [mix(a[0], b[0], u) - Math.sin(Math.PI * u) * (0.35 + 0.7 * h3(i, 15)) + 0.05 * Math.sin(u * 11 + i), mix(a[1], b[1], u), mix(a[2], b[2], u) - sag];
      for (let k = 0; k <= (u < 0.12 || u > 0.9 || Math.abs(u - 0.55) < 0.03 ? 2 : 0); k++) s.dot(add(p, [k / 45, 0.05, 0]), [0, 0.6, 0.8], spit, 0.25 + 0.2 * h3(j * 0.15, i), DROOL);
    }
  }
  let hers: number[] = [], marks: Marks | null = null;
  if (o.pose) { const q = queen(s, FR, o.pose, { shell: s.stuff(shellStuff), limb: s.stuff(limbStuff), belly: s.stuff(bellyStuff), tongue: s.stuff(tongueStuff(FR)), ember: s.stuff(emberStuff), tooth: s.stuff(hornStuff) }); hers = q.groups; marks = q.marks; }
  return { s, parts, up, hers, marks };
}
export const LIGHT: Partial<Look> = { key: 0.7, sky: 0.27, seam: 0.14, gaps };
/** Of the lower jaw, or of the upper head, or of her. */
export const isLow = (b: Built) => (g: number, tag: number): boolean => g === -1 ? tag === LOW : g === b.parts.low || g === b.parts.gum || g === b.parts.teeth || g === b.parts.throat;
export const isUp = (b: Built) => (g: number, tag: number): boolean => g === -1 ? tag === UP || tag === DROOL : g === b.parts.up || g === b.parts.roof || g === b.parts.fangs || g === b.parts.eye || g === b.parts.lid || g === b.parts.corner;
export const isHers = (b: Built) => (g: number): boolean => b.hers.includes(g);
/** WHAT LIES BEHIND THE HEAD: treetops far down in the mist, the beast's own neck and back going up into it, great trunks. */
export function behind(): Picture {
  const V = { w: 1760, h: 1040, ox: 990, oy: 470 }, out = evening(V.w, V.h, -260, 250, 1300, 19);
  const lay = (p: Picture): void => { for (let j = 0; j < V.w * V.h; j++) if (p.d[j * 4 + 3]) for (let i = 0; i < 3; i++) out[j * 4 + i] = p.d[j * 4 + i]; };
  {
    const s = new Scene(), r = rng(8); s.sun = SUN;
    const bark = s.stuff({ ramp: RAMPS.hide, paint: (c) => { const f = vn(c.x * 5 + vn(c.x, c.y, c.z * 0.6) * 3, c.y * 5, c.z * 0.5), g = vn(c.x * 14, c.y * 14, c.z * 1.6); c.bump = (f - 0.5) * 0.5 + (g - 0.5) * 0.2; if (fbm(c.x * 0.9, c.y * 0.9, c.z * 0.4) > 0.53) { c.ramp = RAMPS.moss; c.bump = (g - 0.5) * 0.35; } } }), moss = s.stuff(mossStuff), lf = s.stuff(leafStuff);
    for (const [a, b, R] of [[-16.5, -9, 1.5], [-11.0, -20, 1.0], [15.5, -6, 1.8], [9.5, -27, 1.1], [-19.5, 3, 1.1]]) {
      const g = s.group({ disp: (x, y, z) => (fbm(x * 0.8, y * 0.8, z * 0.25) - 0.5) * 1.1 });
      s.line([[a + 1, b, -40], [a, b, -6], [a - 0.5, b, 40]], [R * 1.5, R, R * 0.85], { mat: bark, g, blend: 0.4 });
      for (let i = 0; i < 26; i++) hang(s, [a + (r() - 0.5) * 2.2 * R, b + R * 0.95, mix(-8, 16, r())], 1.5 + 4 * r(), moss, { wide: 0.07, leaves: 0.1, leafMat: lf });
      for (let i = 0; i < 14; i++) { const z = mix(-9, 14, r()), q = r() * 3.14; for (let j = 0; j < 6; j++) leaf(s, [a + Math.cos(q) * R, b + Math.sin(q) * R, z], [Math.cos(q + j - 2.5), Math.abs(Math.sin(q)) + 0.2, 0.6], 1.2 + r(), 0.5, 0.8, lf, { cut: 0.3 }); }
    }
    lay(render(s, { view: V, key: 0.55, sky: 0.22, mist: (x, y, z) => clamp(0.3 - 0.014 * y + step(-3, -15, z)), mistRamp: MIST.slice(1, 7) }));
  }
  {
    // (its own body: the head's frame carried back to it)
    const s = new Scene(); s.sun = SUN;
    const k = FR.k / HEAD_K, fr = new Frame(add(add(FR.o, FR.F, -17.6 * k), FR.U, 4.9 * k), FR.F, FR.L, FR.U, k), hide = s.stuff(hideStuff({ size: 1.3, moss: -0.15, back: fr.back })), q = beast(s, fr, { step: 0 }, { hide, gum: hide, flesh: hide, tooth: hide, eye: hide });
    grow(s, fr, q, 1, 21, 'next', 13);
    lay(render(s, { view: V, ...LIGHT, key: 0.5, keep: (g) => g === -1 || g === q.body || g === q.legs || g > q.parts.throat, mist: (_x, y, z) => clamp(0.1 - 0.016 * y + step(-5, -15, z)), mistRamp: MIST.slice(1, 7) }));
  }
  return { ...V, d: out, z: new Float32Array(0), shade: new Uint8Array(0), g: new Int16Array(0) };
}
export { render, CHIN };
export type { Picture, View };
