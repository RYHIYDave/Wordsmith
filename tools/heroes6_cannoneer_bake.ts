// THE CANNONEER, ALL HIS PICTURES FOR THE GAME, step one: painted, one job to a file (tools/heroes6_cannoneer_bake.py runs these at once and packs them).
//   npx tsx tools/heroes6_cannoneer_bake.ts <dir> <list> <side>      -> <dir>/<list>-<side>.json, .bin (the dots of every picture cut out, four bytes each)
//   npx tsx tools/heroes6_cannoneer_bake.ts <dir> things             -> the keg and its fuse, the ball, his gun alone; and every colour the gun's looks change
// Each picture is painted with no keg on his back, then with one, two and three: what each keg changes is a small picture of its own, laid over.
// @ts-ignore - node typings are not part of this project
import { mkdirSync, writeFileSync } from 'node:fs';
import { CN_CANVAS, CN_SPIN, GUN_LOOKS, GUN_ROLES, cnStuffs, layBarrel, layGun, paintCannoneer } from '../src/art/heroes6/cannoneer';
import type { CnSide, CnState } from '../src/art/heroes6/cannoneer';
import { poseCannoneer } from '../src/art/heroes6/cannoneer_rig';
import { BARREL_AT, CN_MOVES, CN_REST } from '../src/art/heroes6/cannoneer_moves';
import { Solid7, paint7 } from '../src/art/anew_solid';
import { stage } from '../src/art/skin';
import { WU_RIM, turnedStage } from '../src/art/warrior_up';
import { norm } from '../src/art/skeleton';
import { paintWithoutCanvas } from '../tests/helpers';
declare const process: { argv: string[] };
declare const Buffer: { from(b: unknown): Uint8Array; concat(b: Uint8Array[]): Uint8Array };
paintWithoutCanvas();
export const LISTS: Record<string, { move: string; step: number; fps: number; from?: number }> = {
  stand: { move: 'stand', step: 3, fps: 10 }, stand_hitch: { move: 'stand_hitch', step: 2, fps: 15 }, stand_wipe: { move: 'stand_wipe', step: 2, fps: 15 }, run: { move: 'run', step: 1, fps: 30 },
  town_stand: { move: 'town_stand', step: 3, fps: 10 }, town_walk: { move: 'town_walk', step: 1, fps: 30 }, tap1: { move: 'tap1', step: 1, fps: 30 }, tap2: { move: 'tap2', step: 1, fps: 30 }, tap3: { move: 'tap3', step: 1, fps: 30 },
  hold: { move: 'hold', step: 1, fps: 30 }, roll: { move: 'roll', step: 1, fps: 30 }, cannonball: { move: 'cannonball', step: 1, fps: 30 }, big_in: { move: 'big_in', step: 1, fps: 30 }, big_1: { move: 'big_1', step: 1, fps: 30 }, big_2: { move: 'big_2', step: 1, fps: 30 },
  big_3: { move: 'big_3', step: 1, fps: 30 }, big_go: { move: 'big_go', step: 1, fps: 30 }, big_end: { move: 'big_end', step: 1, fps: 30 }, struck_f: { move: 'struck_f', step: 1, fps: 30 }, struck_b: { move: 'struck_b', step: 1, fps: 30 },
  fall: { move: 'fall', step: 2, fps: 15 }, ready: { move: 'ready', step: 1, fps: 30 },
  // (THE BIG ONE loaded as he walks, and what lies between that and all else)
  ...Object.fromEntries(Object.keys(CN_MOVES).filter((k) => /^big_(walk|lift|take|set|plant)/.test(k)).map((k) => [k, { move: k, step: 1, fps: 30 }])),
};
const [dir, list, side] = process.argv.slice(2), W = CN_CANVAS.w, H = CN_CANVAS.h, bins: Uint8Array[] = [];
let at = 0;
mkdirSync(dir, { recursive: true });
interface Cut { x: number; y: number; w: number; h: number; at: number }
/** What `d` has that `was` has not, cut out. */
function cut(d: Uint8ClampedArray, was: Uint8ClampedArray | null, ax = CN_CANVAS.ax, ay = CN_CANVAS.ay): Cut | null {
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  const on = (i: number): boolean => (was ? d[i] !== was[i] || d[i + 1] !== was[i + 1] || d[i + 2] !== was[i + 2] || d[i + 3] !== was[i + 3] : d[i + 3] > 0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (on((y * W + x) * 4)) {
    if (was && !d[(y * W + x) * 4 + 3]) throw new Error('a keg takes a dot away');
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return null;
  if (!was && (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1)) console.log(`CUT OFF BY ITS CANVAS: ${list} ${side}`);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * W + x + x0) * 4; if (on(i)) o.set(d.subarray(i, i + 4), (y * w + x) * 4); }
  bins.push(o); at += o.length;
  return { x: x0 - ax, y: y0 - ay, w, h, at: at - o.length };
}
const r1 = (v: number): number => Math.round(v * 10) / 10;
if (list === 'things') {
  const st = stage('front', CN_CANVAS.ax, CN_CANVAS.ay, CN_CANVAS), out: Record<string, (Cut | null)[]> = { keg: [], ball: [], ball_big: [], gun: [] };
  const draw = (f: (b: Solid7, m: ReturnType<typeof cnStuffs>) => void, spin = 0, ember = 0.35): Uint8ClampedArray => { const b = new Solid7(); b.sun = 0.53; f(b, cnStuffs(b, ember)); return paint7(b, spin ? turnedStage(st, spin) : st, [], W, H, WU_RIM).px.d as Uint8ClampedArray; };
  out.keg.push(cut(draw((b, m) => layBarrel(b, m, { p: [0, 0, 14], u: [0, 0, 1] }, 'k')), null));
  for (let i = 0; i < 24; i++) out.keg.push(cut(draw((b, m) => layBarrel(b, m, { p: [0, 0, 14], u: [0, 0, 1], lit: 0.03 + (i / 24) * 0.96 }, 'k')), null));
  for (const [k, r] of [['ball', 3.4], ['ball_big', 5.2]] as const) for (let i = 0; i < 4; i++) out[k].push(cut(draw((b, m) => b.ball('shot', m.hoop, [0, 0, 0], [r * Math.cos(i * 0.4), r * Math.sin(i * 0.4), 0], [-r * Math.sin(i * 0.4), r * Math.cos(i * 0.4), 0], [0, 0, r], 5, 8)), null));
  const u = norm([Math.cos(0.8) * 0.8, Math.sin(0.8) * 0.8, 0.6]), flat: [number, number, number] = [Math.cos(0.35), Math.sin(0.35), 0];
  for (const [d, z] of [[u, 0], [flat, 7.8]] as const) { const l = norm([-d[1], d[0], 0]), up = norm([d[1] * l[2] - d[2] * l[1], d[2] * l[0] - d[0] * l[2], d[0] * l[1] - d[1] * l[0]]); out.gun.push(cut(draw((b, m) => layGun(b, m, { p: [d[0] * -14, d[1] * -14, z + d[2] * -14], u: d, up }, 0.35)), null)); }
  writeFileSync(`${dir}/things.json`, JSON.stringify({ out, looks: GUN_LOOKS, roles: GUN_ROLES }));
  writeFileSync(`${dir}/things.bin`, Buffer.concat(bins));
} else {
  const L = LISTS[list], m = CN_MOVES[L.move], still = ['stand', 'town_stand'].includes(list), frames: unknown[] = [], strip = (p: ReturnType<typeof poseCannoneer>, worn: number): CnState => ({ ...p, worn });
  const last = m.loop ? m.n - 1 : m.n, raw = stage('front', 0, 0), t = turnedStage(raw, CN_SPIN[side as CnSide]), first = poseCannoneer(m, CN_REST, 0);
  for (let f = 0; f <= last; f += L.step) {
    const p = poseCannoneer(m, CN_REST, f);
    let was: Uint8ClampedArray | null = null;
    const kegs: (Cut | null)[] = [];
    let body: Cut | null = null, mz = { x: 0, y: 0 }, front = false;
    for (let k = 0; k < 4; k++) {
      const pic = paintCannoneer(strip(p, k), side as CnSide, WU_RIM, still && f ? strip(first, k) : null), d = new Uint8ClampedArray(pic.px.d);
      if (k) kegs.push(cut(d, was)); else { body = cut(d, null); mz = pic.muzzle; front = pic.over; }
      was = d;
    }
    const [dx, dy] = t.seen(p.gun.u);
    frames.push({ body, kegs, muzzle: [r1(mz.x - CN_CANVAS.ax), r1(mz.y - CN_CANVAS.ay)], way: [Math.round(dx * 100) / 100, Math.round(dy * 100) / 100], before: front });
  }
  // (where the barrel stands as he lets go of it, dots from his foot)
  const o = t.at([0, 0, 0]), q = t.at([BARREL_AT[0], BARREL_AT[1], 0]);
  writeFileSync(`${dir}/${list}-${side}.json`, JSON.stringify({ list, side, stands: list === 'hold' ? [r1(q[0] - o[0]), r1(q[1] - o[1])] : null, fps: L.fps, step: L.step, loop: !!m.loop, hit: m.hit === undefined ? null : Math.round(m.hit / L.step), chain: m.chain === undefined ? null : Math.round(m.chain / L.step), frames }));
  writeFileSync(`${dir}/${list}-${side}.bin`, Buffer.concat(bins));
}
