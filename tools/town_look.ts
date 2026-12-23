// THE OASIS TOWN'S FOUR, STILLS IN THE RUNNING TOWN: this paints each figure of each scene (SCENES below) and says where it stands from the
// hero; tools/town_look.gd stands them in the town itself (art/desert-town), so that the camera, the light, the hero, what hangs over them
// and the screen's own buttons are the game's.      node --import tsx tools/town_look.ts <a folder of its own, emptied first>
import fs from 'node:fs';
import type { Px } from '../src/engine/px';
import { IM_CANVAS, IM_RUN, IM_THROW, ember, imp } from '../src/art/town_imp';
import { LZ_BITE, LZ_CANVAS, lizard } from '../src/art/town_lizard';
import { GD_CANVAS, GD_THRUST, guard } from '../src/art/town_guard';
import { CM_CANVAS, CM_CHARGE, camelRaider } from '../src/art/town_camel';
import { fire } from '../src/art/town_kit';
import { Fig, hash } from '../src/art/desert_kit';
import { draw, Sculpt } from '../src/dev/sculpt';
import { encodePng } from './png.mjs';

const [out] = process.argv.slice(2);
const W = 1266;
const H = 584;
interface Put { px: Px; ax: number; ay: number; x: number; y: number; shade?: readonly [number, number]; glow?: number; up?: number }
const FR = 45;
const BK = 135;
const FL = -45;
const BL = 225;
type P = Record<string, unknown>;
const I = (x: number, y: number, yaw = FR, p: P = {}, rider: P | null = null): Put => ({ px: imp(yaw, p, rider).px, ...at(IM_CANVAS), x, y, shade: [15, 7], glow: 44 });
const L = (x: number, y: number, yaw = FR, p: P = {}): Put => ({ px: lizard(yaw, p).px, ...at(LZ_CANVAS), x, y, shade: [32, 13], glow: (p.lit as number) > 0.5 ? 60 : 0 });
const G = (x: number, y: number, yaw = FR, p: P = {}): Put => ({ px: guard(yaw, p).px, ...at(GD_CANVAS), x, y, shade: [22, 10] });
const K = (x: number, y: number, yaw = FR, p: P = {}): Put => ({ px: camelRaider(yaw, p).px, ...at(CM_CANVAS), x, y, shade: [62, 27] });
const E = (x: number, y: number, way: readonly [number, number], t = 0): Put => ({ px: ember(way, t).px, ax: 40, ay: 40, x, y: y });
const at = (c: { ax: number; ay: number }): { ax: number; ay: number } => ({ ax: c.ax, ay: c.ay });
/** A STRIP OF FIRE on the floor, from where it was lit to the one who runs: low and dying at its far end. */
function strip(x0: number, y0: number, x1: number, y1: number): Put {
  const w = 420;
  const d = draw(new Sculpt(), 'front', w / 2, 200, { w, h: 300 }, undefined, null);
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
  const all = Array.from({ length: n }, (_, i) => {
    const k = i / (n - 1);
    const X = (x1 - x0) * (k - 0.5) + (hash(i, 1, 3) - 0.5) * 6;
    const Y = (y1 - y0) * (k - 0.5) + (hash(i, 2, 3) - 0.5) * 11;
    return { X, Y, way: [(x0 - x1) * 0.05 + (hash(i, 3, 3) - 0.5) * 12, -(4 + 26 * k * hash(i, 4, 3) ** 1.6 + 9 * k)] as const, w: 3 + 3.6 * k * (0.5 + hash(i, 6, 3)), seed: i + 5 };
  }).sort((a, b) => a.Y - b.Y);
  for (const T of all) {
    const o = d.st.at([0, 0, 0]);
    // (a point of the floor whose place in the picture this is)
    const q = floorAt(d, T.X + o[0], T.Y + o[1]);
    fire(d, { W: () => q } as unknown as Fig, [{ at: q, way: T.way, w: T.w, seed: T.seed }], 0.2, { near: 1 });
  }
  return { px: d.px, ax: w / 2, ay: 200, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}
function floorAt(d: ReturnType<typeof draw>, x: number, y: number): [number, number, number] {
  const o = d.st.at([0, 0, 0]);
  const a = d.st.at([1, 0, 0]);
  const b = d.st.at([0, 1, 0]);
  const [A, B, C, D] = [a[0] - o[0], b[0] - o[0], a[1] - o[1], b[1] - o[1]];
  const det = A * D - B * C;
  const X = x - o[0];
  const Y = y - o[1];
  return [(X * D - Y * B) / det, (A * Y - C * X) / det, 0];
}

// ------------------------------------------------------------------------------------------------ THE SCENES (the hero's feet: 634, 312)
const HERO = 312;
/** An ember's arc: from a hand to a place, so many of them on their way. */
const arc = (x0: number, y0: number, x1: number, y1: number, high: number, ks: readonly number[]): Put[] => ks.map((k) => {
  const y = (q: number): number => y0 + (y1 - y0) * q - 4 * high * q * (1 - q);
  return { ...E(x0 + (x1 - x0) * k, y(k), [x1 - x0, (y(k + 0.02) - y(k - 0.02)) / 0.04], k), up: Math.max(0, HERO + 6 - y(k)) };
});
export const SCENES: Record<string, { at: string; burn?: boolean; put: () => Put[] }> = {};
SCENES.imps = { at: 'square', put: () => [
  I(420, 250), I(480, 292, FR, { loot: 'lantern', t: 0.2 }), I(395, 330, FR, { loot: 'bowl', t: 0.4 }), I(470, 372, FR, { t: 0.1 }, { t: 0.6 }), I(545, 405, BK, { t: 0.7 }), I(560, 228, FL, { t: 0.5 }),
  I(800, 215, FL, { ...IM_THROW, t: 0.3 }), I(735, 405, BL, { ...IM_THROW, t: 0.5 }), ...arc(775, 168, 650, 300, 60, [0.12, 0.6]), ...arc(712, 366, 655, 300, 70, [0.3]),
  strip(985, 265, 865, 325), I(845, 338, FL, { ...IM_RUN, t: 0.15 }), I(900, 420, BL, { t: 0.9 }),
] };
SCENES.lizards = { at: 'square', put: () => [L(430, 250), L(440, 380, BK), L(520, 318, FR, { lit: 0.62, gape: 0.35 }), L(760, 238, FL, LZ_BITE as unknown as P), L(800, 400, BL, LZ_BITE as unknown as P)] };
const four = (x: number, y: number, yaw: number, p: P): Put[] => { const g = new Fig(yaw); const d = draw(new Sculpt(), 'front', 0, 0, { w: 2, h: 2 }); return [0, 1, 2, 3].map((i) => { const q = d.st.at(g.W([0, (i - 1.5) * 32, 0])); return G(x + q[0], y + q[1], yaw, { ...p, t: i * 0.3 }); }); };
SCENES.guards = { at: 'square', put: () => [G(400, 250), G(480, 300, BK, { t: 0.4 }), G(400, 380, FL), ...four(775, 225, FL, GD_THRUST as unknown as P), ...four(735, 420, BL, GD_THRUST as unknown as P)] };
SCENES.camel = { at: 'square', put: () => [K(350, 270), K(425, 440, BK, CM_CHARGE as unknown as P), K(955, 262, FL, CM_CHARGE as unknown as P), K(810, 440, BL)] };
SCENES.pack = { at: 'bazaar', burn: true, put: () => [
  K(800, 318, FL, CM_CHARGE as unknown as P), ...four(500, 238, FR, GD_THRUST as unknown as P),
  L(560, 408, BK, { lit: 0.7, gape: 0.4 }), L(745, 418, BL, LZ_BITE as unknown as P), L(960, 330, FL), L(330, 372, FR),
  I(640, 176, FR, { ...IM_THROW, t: 0.2 }), I(700, 214, FL, { t: 0.4 }), I(860, 372, FL, { t: 0.1 }, { t: 0.3 }), I(905, 430, BL, { ...IM_THROW, t: 0.6 }), I(420, 440, BK, { loot: 'lantern', t: 0.3 }), I(660, 452, BK, { t: 0.8 }), I(500, 470, BK, { t: 0.5 }), I(1000, 400, FL, { t: 0.95 }), strip(250, 300, 372, 352), I(395, 362, FR, { ...IM_RUN, t: 0.4 }), I(300, 440, FR, { loot: 'bowl', t: 0.15 }),
  ...arc(664, 140, 640, 290, 60, [0.35]),
] };

/** A picture cut to what is in it, and where its own middle then is. */
const cut = (p: { px: Px; ax: number; ay: number }): { w: number; h: number; d: Uint8ClampedArray; ax: number; ay: number } => {
  const b = p.px.bounds(1) ?? { x: 0, y: 0, w: 1, h: 1 };
  const d = new Uint8ClampedArray(b.w * b.h * 4);
  for (let y = 0; y < b.h; y++) d.set(p.px.d.subarray(((y + b.y) * p.px.w + b.x) * 4, ((y + b.y) * p.px.w + b.x + b.w) * 4), y * b.w * 4);
  return { w: b.w, h: b.h, d, ax: p.ax - b.x, ay: p.ay - b.y };
};
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const said: unknown[] = [];
for (const [name, S] of Object.entries(SCENES)) {
  const all = S.put();
  // (on the stones: the light their fire throws, in flat steps, and their shade)
  const f = new Float32Array(W * H * 4);
  const over = (x: number, y: number, c: readonly number[], a: number): void => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; const A = a + f[i + 3] * (1 - a); for (let k = 0; k < 3; k++) f[i + k] = (c[k] * a + f[i + k] * f[i + 3] * (1 - a)) / A; f[i + 3] = A; };
  for (const p of all) if (p.glow) for (const [r, a] of [[1, 0.1], [0.7, 0.12], [0.42, 0.14]] as const) { const R = p.glow * r; for (let y = -Math.ceil(R); y < R; y++) for (let x = -Math.ceil(R * 2); x < R * 2; x++) if (Math.hypot(x / 1.7, y * 1.18) < R * (0.92 + 0.1 * hash(Math.floor(Math.atan2(y, x) * 7), 1, 2))) over(Math.round(p.x + x), Math.round(p.y + y), [255, 140, 70], a); }
  for (const p of all) if (p.shade) for (const [r, a] of [[1, 0.28], [0.78, 0.3]] as const) for (let y = -p.shade[1]; y <= p.shade[1]; y++) for (let x = -p.shade[0]; x <= p.shade[0]; x++) if (Math.hypot(x / p.shade[0], y / p.shade[1]) < r) over(Math.round(p.x + x), Math.round(p.y + y), [22, 14, 40], a);
  const o = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < f.length; i++) o[i] = i % 4 === 3 ? f[i] * 255 : f[i];
  fs.writeFileSync(`${out}/${name}_floor.png`, encodePng(W, H, o));
  const list = all.map((p, i) => { const q = cut(p); fs.writeFileSync(`${out}/${name}_${i}.png`, encodePng(q.w, q.h, q.d)); return { f: `${name}_${i}.png`, x: p.x - 634, y: p.y - HERO + (p.up ?? 0), ax: q.ax, ay: q.ay + (p.up ?? 0) }; });
  said.push({ name, at: S.at, burn: S.burn ?? false, list });
}
fs.writeFileSync(`${out}/scenes.json`, JSON.stringify(said));
