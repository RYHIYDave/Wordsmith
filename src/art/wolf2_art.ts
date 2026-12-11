// THE FOG WOLF REDRAWN: ITS PICTURES (its sculpt, art/wolf2_sculpt.ts, at its moves' poses, art/wolf2_moves.ts), from each of its FOUR
// SIDES each truly turned (the art rulebook's Monsters 9), then MADE FOG as his brief asks (15 Oct 2026: “Wolves made of fog”, and on
// seeing it, “More fog, less solid wolf”): its body thinned away in drifting patches that churn back along it, few at its head, more
// and more toward its haunch, its tail and its legs, so that you see through it and its outline frays (its pink edge going with its
// fog); only its EYES and its FANGS never thinned; fog pouring off it, back off its back and down from its belly, and lying low on the
// ground round it; embers of its eyes' fire streaming back. Its lunge's spring smeared (Movement 9) along the ground the game carries
// it over, its eyes' fire drawn out in two lines; fog bursting from its jaws as they snap, from where it is struck, and out of all of
// it as it dies. Nothing cyan.
import { Px } from '../engine/px';
import type { Light, Sprite } from '../engine/px';
import { toSprite } from './kit';
import { FLAME } from './mkit';
import { FOG, WF_CANVAS, WISP, sculptWolf, spineOf } from './wolf2_sculpt';
const FOGSOFT = FOG[1];
import { WF_CLIPS, poseAt } from './wolf2_moves';
import { MIST, ghost, smear } from './f9_bosses_paint';

export const WF_SIDES: readonly { name: string; turn: number }[] = [
  { name: 'front', turn: 0 },
  { name: 'back', turn: 90 },
  { name: 'frontL', turn: -90 },
  { name: 'backL', turn: 180 },
];
export const WF_AURA: Light = { x: WF_CANVAS.ax, y: WF_CANVAS.ay - 24, r: 30, color: '#ff3a78', a: 0.1 };
export const WF_LISTS = ['idle', 'walk', 'attack', 'die', 'reel'] as const;

const hash = (a: number, b: number, s: number): number => {
  const v = Math.sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Smooth noise over the picture (two octaves of value noise), 0 to 1. */
function noise(x: number, y: number, s: number): number {
  const one = (X: number, Y: number, k: number): number => {
    const x0 = Math.floor(X);
    const y0 = Math.floor(Y);
    const fx = X - x0;
    const fy = Y - y0;
    const u = fx * fx * (3 - 2 * fx);
    const v = fy * fy * (3 - 2 * fy);
    const a = hash(x0, y0, k);
    const b = hash(x0 + 1, y0, k);
    const c = hash(x0, y0 + 1, k);
    const d = hash(x0 + 1, y0 + 1, k);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return one(x / 6.5, y / 6.5, s) * 0.65 + one(x / 2.8, y / 2.8, s + 9) * 0.35;
}
const hexRgb = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function put(px: Px, x: number, y: number, col: string, a = 255, under = false): void {
  const X = Math.round(x);
  const Y = Math.round(y);
  if (X < 0 || Y < 0 || X >= px.w || Y >= px.h) return;
  const i = (Y * px.w + X) * 4;
  if (under && px.d[i + 3]) return;
  const [r, g, b] = hexRgb(col);
  const k = a / 255;
  const ka = px.d[i + 3] / 255;
  px.d[i] = Math.round(r * k + px.d[i] * (1 - k) * (ka ? 1 : 0));
  px.d[i + 1] = Math.round(g * k + px.d[i + 1] * (1 - k) * (ka ? 1 : 0));
  px.d[i + 2] = Math.round(b * k + px.d[i + 2] * (1 - k) * (ka ? 1 : 0));
  px.d[i + 3] = Math.max(px.d[i + 3], a);
}
const yawOf = (v: number): number => 45 + WF_SIDES[v].turn;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export function wfPainted(which: string, i: number, v: number): { px: Px; lights: Light[] } {
  const c = WF_CLIPS[which];
  const t = c.loop ? (i / c.fps) % c.long : Math.min(c.long, i / c.fps);
  const yaw = yawOf(v);
  const Q = poseAt(c, t);
  const d = sculptWolf('front', Q, yaw);
  const S = spineOf(Q);
  const pr = (f: number, l: number, u: number): readonly number[] => d.at([f, l, u]);
  const out = new Px(d.px.w, d.px.h);
  const lights: Light[] = [];
  const H2 = d.at(S.head);
  const T2 = d.at(S.turn([-30, 0, 22]));
  const ax = T2[0] - H2[0];
  const ay = T2[1] - H2[1];
  const len2 = ax * ax + ay * ay || 1;
  const len = Math.sqrt(len2);
  const dx = ax / len;
  const dy = ay / len;
  const torn = c.torn?.(t) ?? 0;
  const solidHead = c.solidHead?.(t) ?? 0;
  const dying = which === 'die';
  // THE GROUND FOG, lying low round it, coming and going (under it)
  const g0 = d.at([S.chest[0] * 0.5 + S.hips[0] * 0.5, 0, 0]);
  const fogLeft = dying ? Math.max(0, 1 - t / 1.1) : 1;
  for (let y = -12; y <= 12; y++) for (let x = -40; x <= 40; x++) {
    const r = (x / 40) ** 2 + (y / 11) ** 2;
    if (r > 1) continue;
    const n = noise(g0[0] + x - t * 14, g0[1] + y * 2, 41);
    if (n > 0.38 + r * 0.45 && (x + y) % 2 === 0 && hash(x, y, Math.floor(t * 6)) < 0.75 * fogLeft) put(out, g0[0] + x, g0[1] + y, n > 0.62 ? WISP[2] : WISP[4], 110);
  }
  // ITS LUNGE'S SPRING: after-images and its eyes' fire drawn out along the ground it was carried over
  for (const [a, b] of c.strikes ?? []) {
    if (t < a - 1e-6 || t > b + 0.04) continue;
    const back = (tg: number): number => (c.carry ? c.carry(t) - c.carry(tg) : 0);
    const o0 = pr(0, 0, 0);
    for (const [dt, k] of [[0.033, 0.4], [0.017, 0.6]] as const) {
      const tg = Math.max(a, t - dt);
      if (tg >= t - 1e-6) continue;
      const o1 = pr(-back(tg), 0, 0);
      ghost(out, sculptWolf('front', poseAt(c, tg), yaw).px, MIST, k, 300 + Math.round(tg * 100), Math.round(o1[0] - o0[0]), Math.round(o1[1] - o0[1]));
    }
    const lines: (readonly number[])[][] = [[], [], []];
    for (let s = 0; s <= 12; s++) {
      const tg = a + ((Math.min(t, b) - a) * s) / 12;
      const q = poseAt(c, tg);
      const sp = spineOf(q);
      const shift = back(tg);
      for (const [n, p] of [[0, sp.headTurn([27.4, 2.35, 29.4])], [1, sp.headTurn([27.4, -2.35, 29.4])], [2, sp.headTurn([32.5, 0, 25.4])]] as const) lines[n].push(pr(p[0] - shift, p[1], p[2]));
    }
    if (t - a > 0.01) {
      smear(out, lines[2], 4, MIST, 1);
      for (const n of [0, 1]) smear(out, lines[n], 2, [FLAME[1], FLAME[2], FLAME[3], FLAME[4], FLAME[4]], 1);
    }
  }
  // ITS BODY, MADE FOG: thinned away in drifting patches (few at its head, more toward its haunch, its tail and its legs), its outline
  // fraying with it; its eyes and its fangs never thinned
  const body = new Px(d.px.w, d.px.h);
  body.d.set(d.px.d);
  for (let y = 0; y < body.h; y++) for (let x = 0; x < body.w; x++) {
    const j = (y * body.w + x) * 4;
    if (!body.d[j + 3]) continue;
    const st = d.stuff[y * body.w + x];
    if (d.solid.includes(st)) continue;
    const s = ((x - H2[0]) * ax + (y - H2[1]) * ay) / len2;
    const below = (y - H2[1]) - s * ay;
    const legs = clamp((below - 7) / 12, 0, 1);
    let g = 0.1 + 0.55 * clamp(s, 0, 1.3) + 0.6 * legs + torn;
    if (s < 0.4) g -= solidHead * 0.7 * (1 - s / 0.4);
    if (g <= 0) continue;
    // (the patches churning back along it as it goes)
    const n = noise(x - dx * t * 26 + yaw, y - dy * t * 26 - t * 4, 17);
    if (n < g * 0.82 || (n < g && (x + y) % 2 === 0)) body.d[j + 3] = 0;
  }
  // (fog has no hard lines in it: the ink between one part of it and another softened to its own dark; and its pink edge kept only
  // where fog of it is still beside it, so that it frays with it and never hangs on its own)
  const W0 = body.w;
  const isBody = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < W0 && y < body.h && body.d[(y * W0 + x) * 4 + 3] > 0 && d.stuff[y * W0 + x] >= 0;
  const soft = hexRgb(FOGSOFT);
  for (let y = 0; y < body.h; y++) for (let x = 0; x < W0; x++) {
    const j = (y * W0 + x) * 4;
    if (!body.d[j + 3]) continue;
    const st = d.stuff[y * W0 + x];
    if (st < 0) {
      let near = 0;
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) near += isBody(x + ox, y + oy) ? 1 : 0;
      if (near < 5) body.d[j + 3] = 0;
      continue;
    }
    if (d.solid.includes(st)) continue;
    const luma = body.d[j] * 0.3 + body.d[j + 1] * 0.55 + body.d[j + 2] * 0.15;
    if (luma < 34) {
      body.d[j] = soft[0];
      body.d[j + 1] = soft[1];
      body.d[j + 2] = soft[2];
    }
  }
  over(out, body);
  // FOG POURING OFF IT: wisps streaming back off its back, its tail and its legs, and down from its belly and chest
  const alive = dying ? clamp(1 - (t - 0.1) / 0.9, 0, 1) : 1;
  const px = -dy;
  const py = dx;
  for (let k = 0; k < 40; k++) {
    const ph = ((t / 1.1 + hash(k, 1, 5)) % 1 + 1) % 1;
    if (hash(k, 7, 3) > alive) continue;
    const s0 = 0.05 + hash(k, 2, 5) * 1.1;
    const o = (hash(k, 3, 5) - 0.5) * 22;
    const down = k % 3 === 0;
    const x0 = H2[0] + ax * s0 + px * o + (down ? 0 : dx * ph * 34);
    const y0 = H2[1] + ay * s0 + py * o + (down ? ph * 18 : dy * ph * 34 - ph * 7);
    if (ph > 0.92) continue;
    const col = WISP[Math.min(4, Math.floor(ph * 5))];
    const a = Math.round(230 * (1 - ph * 0.7));
    put(out, x0, y0, col, a);
    if (ph < 0.55) put(out, x0 + dx * 1.5, y0 + dy * 1.5, col, Math.round(a * 0.8));
  }
  // (embers of its eyes' fire streaming back off them)
  if (Q.eyes > 0.3) for (const e of d.eyes) {
    const p = d.at(e);
    lights.push({ x: p[0], y: p[1], r: 4.5, color: FLAME[3], a: Math.min(0.6, 0.4 * Q.eyes) });
    for (let k = 0; k < 5; k++) {
      const ph = ((t / 0.6 + hash(k, Math.round(e[1]), 9)) % 1 + 1) % 1;
      put(out, p[0] + dx * ph * 14 + (hash(k, 4, 9) - 0.5) * 3, p[1] + dy * ph * 14 - ph * 3, FLAME[ph < 0.3 ? 3 : ph < 0.6 ? 2 : 1], Math.round(255 * (1 - ph)));
    }
  }
  // FOG BURSTING: from its jaws as they snap, from where it is struck, out of all of it as it dies
  for (const [at, what] of c.bursts ?? []) {
    const a = t - at;
    if (a < 0 || a > 0.6) continue;
    const from = what === 'jaws' ? d.at(spineOf(poseAt(c, at)).headTurn([32.5, 0, 25.4])) : [H2[0] + ax * 0.45, H2[1] + ay * 0.45];
    const n = what === 'all' ? 60 : 24;
    const spread = what === 'all' ? 46 : 24;
    for (let k = 0; k < n; k++) {
      const ang = hash(k, 5, at * 10) * Math.PI * 2;
      const sp = (0.4 + hash(k, 6, at * 10) * 0.6) * spread;
      const r = sp * (1 - (1 - Math.min(1, a / 0.5)) ** 2);
      const sx = (what === 'all' ? (hash(k, 8, 1) - 0.5) * len * 0.8 * dx : 0) + Math.cos(ang) * r;
      const sy = (what === 'all' ? (hash(k, 8, 1) - 0.5) * len * 0.8 * dy : 0) + Math.sin(ang) * r * 0.6 - a * 16;
      const ph = a / 0.6;
      put(out, from[0] + sx, from[1] + sy, WISP[Math.min(4, Math.floor(ph * 5))], Math.round(255 * (1 - ph)));
    }
  }
  return { px: out, lights };
}
function over(dst: Px, src: Px): void {
  for (let i = 0; i < src.d.length; i += 4) {
    if (!src.d[i + 3]) continue;
    for (let q = 0; q < 4; q++) dst.d[i + q] = src.d[i + q];
  }
}

export function wfSprite(which: string, i: number, v: number): Sprite {
  const f = wfPainted(which, i, v);
  return toSprite({ px: f.px, lights: f.lights }, WF_AURA, WF_CANVAS.ax, WF_CANVAS.ay);
}
