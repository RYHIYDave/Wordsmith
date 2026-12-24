// THE FOUR SIDE BOSSES' ARRIVALS, THEIR MOVING PICTURES (src/art/side_arrivals_acts.ts): npx tsx tools/bake_side_arrivals_acts.ts <act> [--look]
// Each act godot/assets/arrivals/<act>-<n>.png (no side over 2048) and <act>.json: clips -> [[sheet, x, y, w, h, ax, ay, t], ...] in time.
// `--look`: a strip of it to look at instead (scratch only). Then: godot --headless --path godot --import
import { writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import * as S from '../src/art/side_arrivals_acts';
import type { Shot } from '../src/art/side_arrivals_acts';
import { stokerAnewShade, stokerAnewShot } from '../src/art/stoker_anew_scene';
import * as A from '../src/art/side_arrivals';
import { COMES, comesShot, handAt, lockShot } from '../src/art/turnkey_comes';
import { chiefAnewShot, haunchAnew } from '../src/art/chief_anew_scene';
import { encodePng } from './png.mjs';

declare const process: { argv: string[]; env: Record<string, string | undefined> };
const DIR = 'godot/assets/arrivals';
type Clip = [number, Shot][];
const run = (from: number, to: number, fps: number, make: (t: number) => Shot): Clip => {
  const out: Clip = [];
  for (let i = 0; from + i / fps < to - 1e-6; i++) out.push([from + i / fps, make(from + i / fps)]);
  return out;
};
const stoker = (m: boolean, S1: { stokerShot: typeof S.stokerShot; stokerShade: typeof S.stokerShade } = S) => (): Record<string, Clip> => ({
  him: [...run(0, 0.3, 10, (t) => S1.stokerShot(t, m)), ...run(0.3, 0.65, 20, (t) => S1.stokerShot(t, m)), ...run(0.65, 1.3, 10, (t) => S1.stokerShot(t, m)), ...run(1.3, 1.7, 30, (t) => S1.stokerShot(t, m)),
    ...run(1.7, 2.5, 15, (t) => S1.stokerShot(t, m)), ...run(2.5, 3.0, 24, (t) => S1.stokerShot(t, m)), ...run(3.0, 3.6, 12, (t) => S1.stokerShot(t, m))],
  wall: [[0, S.litWall(m)]],
  blast: run(0, 0.45, 20, (t) => S.blast(t + 0.03, m)),
  shade: [...run(1.3, 1.7, 15, (t) => S1.stokerShade(t, m, 1.3)), ...run(1.7, 2.9, 10, (t) => S1.stokerShade(t, m, 1.3))],
});
/** The two of them: the Knife goes to the screen's left (a) or right (b), the Flame the other way and round. */
const keys = (b: boolean) => (): Record<string, Clip> => {
  const K = b ? 45 : -135;
  const F = b ? -135 : 45;
  // (the Flame round to the side the hero is on, by the side the eye is on)
  const T = b ? 45 : -135;
  const stand = (fl: boolean, turn: number): Clip => [[0, S.bearerShot(fl, 0, turn)], ...run(0.94, 1.3, 20, (t) => S.bearerShot(fl, t, turn)), ...run(1.3, 1.86, 8, (t) => S.bearerShot(fl, t, turn)), ...run(1.86, 2.55, 20, (t) => S.bearerShot(fl, t, turn))];
  return {
    knife: stand(false, K),
    knifeWalk: run(0, 0.8, 15, (t) => S.bearerWalk(false, t, K)),
    flame: stand(true, F),
    flameWalk: run(0, 1.2, 12, (t) => S.bearerWalk(true, t, F)),
    flameTurn: run(0, 0.5, 18, (t) => S.bearerShot(true, 3 + t, F + (T - F) * t * 2)),
  };
};
const KC = { w: 90, h: 90, ax: 45, ay: 45 };
const air = (): Record<string, Clip> => Object.fromEntries([0, 1, 3].map((kind) => [`key${kind}`, Array.from({ length: 48 }, (_, d) => {
  const p = A.flyingKey(d * 7.5, 0, 22, kind, 0.96, false, KC);
  return [d, { px: p.px, ax: 45, ay: 45 }] as [number, Shot];
})]));
const chief = (m: boolean) => (): Record<string, Clip> => {
  const T = S.CHIEFT;
  return {
    him: [...run(T.act, 1.02, 14, (t) => S.chiefShot(t, m)), ...run(1.02, 1.3, 15, (t) => S.chiefShot(t, m)), ...run(1.3, 1.7, 30, (t) => S.chiefShot(t, m)),
      ...run(1.7, 2.45, 12, (t) => S.chiefShot(t, m)), ...run(2.45, 2.85, 24, (t) => S.chiefShot(t, m)), ...run(2.85, 3.5, 12, (t) => S.chiefShot(t, m))],
  };
};
const chiefSits = (): Record<string, Clip> => ({
  sits: Array.from({ length: 12 }, (_, i) => [i, S.chiefShot(0, false, true, i / 12)] as [number, Shot]),
  haunch: Array.from({ length: 8 }, (_, i) => [i, S.haunchAlone(i * 45)] as [number, Shot]),
});
/** (THE TROLL CHIEFTAIN PAINTED ANEW: the same moments) */
const chiefAnew = (m: boolean) => (): Record<string, Clip> => {
  const T = S.CHIEFT, go = (a: number, b: number, fps: number): Clip => run(a, b, fps, (t) => chiefAnewShot(t, m));
  return { him: [...go(T.act, 1.02, 12), ...go(1.02, 1.3, 15), ...go(1.3, 1.7, 30), ...go(1.7, 2.45, 10), ...go(2.45, 2.85, 24), ...go(2.85, 3.5, 12)] };
};
const chiefAnewSits = (): Record<string, Clip> => ({
  sits: Array.from({ length: 12 }, (_, i) => [i, chiefAnewShot(0, false, true, i / 12)] as [number, Shot]),
  haunch: Array.from({ length: 8 }, (_, i) => [i, haunchAnew(i * 45)] as [number, Shot]),
});
const wolf = (turn: number) => (): Record<string, Clip> => ({
  him: [[0, S.wolfShot(0, turn)], ...run(1.6, 2.34, 30, (t) => S.wolfShot(t, turn)), ...run(2.34, 3.5, 12, (t) => S.wolfShot(t, turn))],
});
/** (the Turnkey: he himself, his padlock at every slant, open and shut, the bow of it that goes round the bar; where his hand is: boss_cines/turnkey.gd) */
const turnkey = (): Record<string, Clip> => ({
  waits: run(0, 2.4, 10, (t) => comesShot(t, true)),
  him: [...run(0, 0.75, 12, (t) => comesShot(t)), ...run(0.75, 1.5, 24, (t) => comesShot(t)), ...run(1.5, 2.08, 12, (t) => comesShot(t)), ...run(2.08333, COMES.end + 0.02, 16 / 1.3333, (t) => comesShot(t))],
  open: Array.from({ length: 24 }, (_, i) => [i, lockShot(i * 15, 1)] as [number, Shot]),
  shut: Array.from({ length: 24 }, (_, i) => [i, lockShot(i * 15, 0)] as [number, Shot]),
  bow: Array.from({ length: 24 }, (_, i) => [i, lockShot(i * 15, 0, 'bow')] as [number, Shot]),
});
/** (the Stoker painted anew, in the same scene) */
const ANEW = { stokerShot: stokerAnewShot, stokerShade: stokerAnewShade };
const ACTS: Record<string, () => Record<string, Clip>> = {
  stoker_a: stoker(false), stoker_b: stoker(true), stoker_a_anew: stoker(false, ANEW), stoker_b_anew: stoker(true, ANEW), keys_a: keys(false), keys_b: keys(true), keys_air: air,
  chief_anew_sits: chiefAnewSits, chief_anew_a: chiefAnew(false), chief_anew_b: chiefAnew(true),
  turnkey_a: turnkey, chief_sits_act: chiefSits, chief_a: chief(false), chief_b: chief(true), wolf_a: wolf(-90), wolf_b: wolf(0),
};
const cut = (s: Shot): Shot => {
  const { px } = s;
  let [x0, y0, x1, y1] = [px.w, px.h, -1, -1];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) if (px.d[(y * px.w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x0 === 0 || y0 === 0 || x1 === px.w - 1 || y1 === px.h - 1) console.log('  AT ITS PICTURE\'S EDGE', x0, y0, x1, y1, px.w, px.h);
  const out = new Px(x1 - x0 + 1, y1 - y0 + 1);
  for (let y = y0; y <= y1; y++) out.d.set(px.d.subarray((y * px.w + x0) * 4, (y * px.w + x1 + 1) * 4), (y - y0) * out.w * 4);
  return { px: out, ax: s.ax - x0, ay: s.ay - y0 };
};
const act = process.argv[2];
const clips = ACTS[act]();
if (process.argv.includes('--look')) {
  // (every frame, its floor point on one line, on grey)
  for (const [name, c] of Object.entries(clips)) {
    const every = Math.max(1, Math.ceil(c.length / 24));
    const f = c.filter((_, i) => i % every === 0).map(([t, s]) => [t, cut(s)] as const);
    const w = Math.max(...f.map(([, s]) => Math.max(s.ax, s.px.w - s.ax))) * 2 + 8;
    const up = Math.max(...f.map(([, s]) => s.ay)) + 4;
    const h = up + Math.max(...f.map(([, s]) => s.px.h - s.ay)) + 4;
    const n = Math.min(8, Math.max(1, Math.floor(1900 / w)));
    const W = n * w;
    const H = Math.ceil(f.length / n) * h;
    const d = Buffer.alloc(W * H * 4);
    for (let i = 0; i < W * H; i++) d.set([92, 88, 96, 255], i * 4);
    f.forEach(([, s], i) => {
      const ox = (i % n) * w + w / 2 - Math.round(s.ax);
      const oy = Math.floor(i / n) * h + up - Math.round(s.ay);
      for (let y = 0; y < s.px.h; y++) for (let x = 0; x < s.px.w; x++) { const k = (y * s.px.w + x) * 4; if (s.px.d[k + 3]) d.set(s.px.d.subarray(k, k + 4), ((oy + y) * W + Math.round(ox) + x) * 4); }
    });
    writeFileSync(`${process.env.OUT ?? '/tmp'}/${act}_${name}.png`, Buffer.from(encodePng(W, H, d)));
  }
} else {
  const SHEET = 2048;
  const sheets: { s: Shot; x: number; y: number }[][] = [[]];
  let x = 0; let y = 0; let row = 0;
  const said: Record<string, number[][]> = {};
  let raw = 0;
  for (const [name, c] of Object.entries(clips)) {
    said[name] = c.map(([t, s0]) => {
      const s = cut(s0);
      if (x + s.px.w > SHEET) { x = 0; y += row + 1; row = 0; }
      if (y + s.px.h > SHEET) { sheets.push([]); x = 0; y = 0; row = 0; }
      sheets[sheets.length - 1].push({ s, x, y });
      const r = [sheets.length - 1, x, y, s.px.w, s.px.h, s.ax, s.ay, +t.toFixed(4)];
      x += s.px.w + 1;
      row = Math.max(row, s.px.h);
      return r;
    });
  }
  sheets.forEach((l, i) => {
    const W = Math.max(...l.map((p) => p.x + p.s.px.w));
    const H = Math.max(...l.map((p) => p.y + p.s.px.h));
    const d = Buffer.alloc(W * H * 4);
    for (const p of l) for (let j = 0; j < p.s.px.h; j++) d.set(p.s.px.d.subarray(j * p.s.px.w * 4, (j + 1) * p.s.px.w * 4), ((p.y + j) * W + p.x) * 4);
    writeFileSync(`${DIR}/${act}-${i}.png`, Buffer.from(encodePng(W, H, d)));
    raw += W * H * 4;
  });
  writeFileSync(`${DIR}/${act}.json`, JSON.stringify({ sheets: sheets.length, clips: said, ...(act === 'turnkey_a' ? { hands: Array.from({ length: Math.round(COMES.end * 30) + 1 }, (_, i) => handAt(i / 30)) } : {}) }));
  console.log(act, sheets.length, 'sheets', (raw / 1048576).toFixed(1), 'MB raw');
}
