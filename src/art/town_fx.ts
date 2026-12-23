// WHAT THE OASIS TOWN'S FOUR THROW, SPIT AND LEAVE BEHIND: small pictures of their own, laid by the game where they are wanted.
//   ember   flying to the right, its torn tail behind it (turned by the game to the way it goes)
//   flame   a patch of fire on the floor (the strip a burning imp leaves is many of these)
//   gob     the camel's spit in the air; splat: where it lands, and lies
//   stamp   the ring of grit and the cracked stone under an iron foot; puff: dust, broken dots
//   oven    a bread oven of clay, its mouth full of embers, and in them the eyes of who sleeps there
//   burst   a blow landing: torn sparks of the enemy's fire
import { Px } from '../engine/px';
import type { V3 } from './skeleton';
import { Sculpt, draw } from '../dev/sculpt';
import type { Drawn, Hit } from '../dev/sculpt';
import { Fig, TAU, crack, hash } from './desert_kit';
import { dot } from './desert_show';
import { COAL, EMBER, FIRE, SOOT, fire } from './town_kit';
import { ember } from './town_imp';

const bare = (w: number, h: number, ax: number, ay: number): Drawn => draw(new Sculpt(), 'front', ax, ay, { w, h }, undefined, null);
const DUST = ['#5c4e76', '#8c7894', '#b098ac', '#d0b4ac'];
const SPIT = ['#3c4020', '#6c7430', '#a4ac48', '#d8dc88', '#fbfbd8'];
export interface Fx { w: number; h: number; ax: number; ay: number; frames: number; loop: boolean; step: number; paint: (f: number) => Px }
/** A lump of spit: wet, uneven, light on its upper left; strings of it trailing. */
function wet(px: Px, x: number, y: number, rx: number, ry: number, s: number): void {
  for (let j = -Math.ceil(ry) - 2; j <= ry + 2; j++) for (let i = -Math.ceil(rx) - 2; i <= rx + 2; i++) {
    const a = Math.atan2(j / ry, i / rx);
    const r = Math.hypot(i / rx, j / ry) / (1 + 0.16 * Math.sin(a * 3 + s) + 0.1 * Math.sin(a * 7 + s * 2));
    if (r > 1) continue;
    const l = -i / rx * 0.5 - j / ry * 0.7;
    dot(px, x + i, y + j, SPIT[r > 0.82 ? 0 : l > 0.62 ? 4 : l > 0.2 ? 3 : l > -0.3 ? 2 : 1]);
  }
}
function leaning(f: number, s: number): Px {
  const d = bare(60, 70, 30, 54);
  const T = [[-6, 9, 5], [1, 32, 7], [8, 13, 5.4]] as const;
  fire(d, new Fig(45), T.map(([x, up, w], i) => ({ at: [x * 0.8 * s, x * 0.8 * s, 0] as V3, way: [s * (7 + up * 0.42 + 5 * hash(i, f, 21)), -up * (0.75 + 0.4 * hash(i, f, 22))] as const, w, seed: i * 4 + 9 + s, bend: 0.3 * s })), f / 9 + s * 0.2, { near: 1 });
  return d.px;
}
const CLAY = ['#4a2838', '#7c4640', '#b4724c', '#d89c64', '#f0c68c'] as const;
function oven(f: number): Px {
  const g = new Fig(0);
  const mouth = (p: V3): number => Math.hypot(p[1] / 11, (p[2] - 7) / 12);
  const clay = g.sc.mat({ ramp: CLAY, crease: 0.4, paint: (h: Hit) => { const p = g.own(h); if (p[0] > 8) { const m = mouth(p); if (m < 1) return p[2] < 6.5 + 2.6 * hash(Math.round(p[1]), 3, 5) ? FIRE[(hash(Math.round(p[1]), Math.round(p[2]), 7 + f) * 3.4 + (p[2] < 4 ? 1 : 0)) | 0] : SOOT[p[2] < 12 ? 2 : 0]; if (m < 1.22) return CLAY[h.tone > 1 ? 4 : 3]; if (m < 1.7 && p[2] > 14 && hash(Math.round(p[1]), Math.round(p[2]), 4) < 0.6) return SOOT[3]; } return crack(p, 13) < 0.24 ? CLAY[0] : null; } });
  const ash = g.sc.mat({ ramp: SOOT, crease: 0, paint: (h: Hit) => { const p = g.own(h); const n = hash(Math.round(p[0]), Math.round(p[1]), 9); return n > 0.93 ? FIRE[1 + ((f + Math.round(p[0])) & 1)] : n > 0.8 ? COAL[3] : n > 0.5 ? SOOT[3] : null; } });
  g.ell(clay, 'dome', [0, 0, 8], [26, 26, 29], 0.1);
  g.cone(clay, 'neck', [-3, 0, 34], [-3, 0, 42], 6.5, 5.2, 2);
  g.ell(ash, 'ash', [33, 0, 0], [17, 19, 2.2], 0.1);
  const d = draw(g.sc, 'front', 60, 74, { w: 120, h: 110 }, undefined, null);
  // (two of them looking out)
  for (const [x, y] of [[-6, 0], [3, -2]] as const) if ((f + (x < 0 ? 0 : 3)) % 8 !== 0) { dot(d.px, 60 + x, 74 + 8 + y - 6, FIRE[4], 1); dot(d.px, 60 + x + 4, 74 + 8 + y - 6, FIRE[4], 1); }
  return d.px;
}
export const TOWN_FX: Record<string, Fx> = {
  ember: { w: 80, h: 80, ax: 40, ay: 40, frames: 4, loop: true, step: 2, paint: (f) => ember([1, 0], f * 0.13).px },
  flame: { w: 60, h: 70, ax: 30, ay: 54, frames: 6, loop: true, step: 3, paint: (f) => {
    const d = bare(60, 70, 30, 54);
    const g = new Fig(45);
    // (so many tongues out of one torn foot, the middle ones the taller)
    fire(d, g, [-10, -5, 0, 5, 10].map((x, i) => ({ at: [x * 0.8, x * 0.8, 0] as V3, way: [(hash(i, 1, 4) - 0.6) * 10, -(26 - Math.abs(x) * 1.3) * (0.7 + 0.5 * hash(i, f, 5))] as const, w: 6.6 - Math.abs(x) * 0.22, seed: i * 3 + 1 })), f / 9, { near: 1 });
    return d.px;
  } },
  // (one tall tongue leaning hard over, a low one behind it; and the same the other way: no two alike in a row)
  lean: { w: 60, h: 70, ax: 30, ay: 54, frames: 6, loop: true, step: 3, paint: (f) => leaning(f, 1) },
  leant: { w: 60, h: 70, ax: 30, ay: 54, frames: 6, loop: true, step: 3, paint: (f) => leaning(f, -1) },
  // (and a small one, torn off to a side: a strip is made of both)
  lick: { w: 60, h: 60, ax: 30, ay: 48, frames: 6, loop: true, step: 3, paint: (f) => {
    const d = bare(60, 60, 30, 48);
    const g = new Fig(45);
    fire(d, g, [-13, -6, 3, 12].map((x, i) => ({ at: [x * 0.8 + (i % 2) * 3, x * 0.8 - (i % 2) * 3, 0] as V3, way: [-3 + (hash(i, 1, 14) - 0.5) * 12, -(6 + 11 * hash(i, f, 15))] as const, w: 3.2 + 1.8 * hash(i, 2, 14), seed: i * 5 + 2 })), f / 9 + 0.4, { near: 1, heat: 0.86 });
    return d.px;
  } },
  oven: { w: 120, h: 110, ax: 60, ay: 74, frames: 8, loop: true, step: 7, paint: oven },
  gob: { w: 40, h: 40, ax: 20, ay: 20, frames: 4, loop: true, step: 2, paint: (f) => { const px = new Px(40, 40); wet(px, 22, 20, 6.5, 5, f * 1.6); wet(px, 13 - (f % 2), 21 + (f % 3) - 1, 3.4, 2.4, f); wet(px, 7, 20 + (f % 2), 1.8, 1.4, f + 2); return px; } },
  splat: { w: 100, h: 60, ax: 50, ay: 34, frames: 8, loop: false, step: 2, paint: (f) => {
    const px = new Px(100, 60);
    const k = 1 - (1 - Math.min(1, (f + 1) / 4)) ** 2;
    wet(px, 50, 34, 22 * k, 11 * k, 1.3);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.4; const r = (0.95 + 0.4 * hash(i, 1, 6)) * k; const up = f < 5 ? Math.sin(((f + 1) / 6) * Math.PI) * (10 + 10 * hash(i, 2, 6)) : 0; wet(px, 50 + Math.cos(a) * 27 * r, 34 + Math.sin(a) * 13 * r - up, 2 + hash(i, 3, 6) * 2.6, 1.3 + hash(i, 3, 6) * 1.3, i); }
    return px;
  } },
  stamp: { w: 90, h: 56, ax: 45, ay: 32, frames: 7, loop: false, step: 2, paint: (f) => {
    const px = new Px(90, 56);
    for (let i = 0; i < 7; i++) { let a = (i / 7) * TAU + hash(i, 1, 2) * 0.7; let x = 45; let y = 32; const L = 9 + hash(i, 2, 2) * 9; for (let r = 0; r < L; r++) { if (r % 5 === 0) a += (hash(i, r, 3) - 0.5) * 1.2; x += Math.cos(a); y += Math.sin(a) * 0.5; if (f < 5 || (r + i) % 2) dot(px, x, y, f < 1 ? FIRE[2] : '#2c2444', r < L * 0.4 ? 2 : 1); } }
    for (let i = 0; i < 70; i++) { const a = hash(i, 4, 2) * TAU; const r = (10 + f * 5.4) * (0.75 + 0.35 * hash(i, 5, 2)); const up = Math.sin(((f + 1) / 8) * Math.PI) * 12 * hash(i, 6, 2); if (hash(i, 7, 2) < f / 8) continue; dot(px, 45 + Math.cos(a) * r, 32 + Math.sin(a) * r * 0.5 - up, DUST[i % 4], f < 4 && i % 3 === 0 ? 2 : 1); }
    return px;
  } },
  puff: { w: 80, h: 60, ax: 40, ay: 46, frames: 8, loop: false, step: 2, paint: (f) => {
    const px = new Px(80, 60);
    for (let i = 0; i < 90; i++) { const a = hash(i, 1, 7) * TAU; const r = (5 + 24 * (1 - (1 - f / 8) ** 2)) * Math.sqrt(hash(i, 2, 7)); const up = (4 + f * 2.6) * hash(i, 3, 7) * 1.4; if (hash(i, 4, 7) < f / 8.4) continue; dot(px, 40 + Math.cos(a) * r, 46 + Math.sin(a) * r * 0.4 - up, DUST[i % 4], f < 4 && i % 4 === 0 ? 3 : i % 2 ? 2 : 1); }
    return px;
  } },
  burst: { w: 110, h: 100, ax: 55, ay: 55, frames: 6, loop: false, step: 1.5, paint: (f) => {
    const d = bare(110, 100, 55, 55);
    const g = new Fig(45);
    const k = f / 6;
    fire(d, g, Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU + hash(i, 1, 8) * 0.5; const r = (22 + 20 * hash(i, 2, 8)) * (1 - k * 0.5); const o = k * 24; const at: V3 = [0, 0, 0]; return { at, way: [Math.cos(a) * (r + o), Math.sin(a) * (r + o) * 0.8] as const, w: (6.4 - f) * (0.7 + 0.5 * hash(i, 3, 8)), seed: i, bend: 0.05 }; }), f / 20, { near: 9, heat: 1.25 - k * 0.8 });
    return d.px;
  } },
};
