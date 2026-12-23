// THE CRIER'S ENTRANCE, PAINTED (src/art/crier_scene.ts; played by godot/scripts/boss_cines/crier.gd).
//   npx tsx tools/bake_crier_entrance.ts peek <dir>     his poses to look at, side by side
import { mkdirSync, writeFileSync } from 'node:fs';
import { Px } from '../src/engine/px';
import { paintMobOn } from '../src/art/new_mobs3';
import * as S from '../src/art/crier_scene';
import * as Q from '../src/art/crier_square';
import { HERO_BRACED } from '../src/art/crier_hero';
import { WU_REAR3 } from '../src/art/warrior_up_moves';
import { paintWu } from '../src/art/warrior_up_art';
import { encodePng } from './png.mjs';

declare const process: { argv: string[] };
const [, , what, dir] = process.argv;
if (what === 'peek') {
  mkdirSync(dir, { recursive: true });
  const C = S.SCENE_CANVAS;
  const names = ['halt', 'breath', 'shout'];
  const all = new Px(C.w * names.length, C.h);
  names.forEach((n, i) => {
    const p = paintMobOn(S.crierSceneMob(), n, 0, S.sceneStage()).px;
    for (let y = 0; y < C.h; y++) for (let x = 0; x < C.w; x++) {
      const a = (y * C.w + x) * 4;
      const b = (y * all.w + x + i * C.w) * 4;
      const k = p.d[a + 3] / 255;
      const g = [74, 68, 78];
      for (let j = 0; j < 3; j++) all.d[b + j] = p.d[a + j] * k + g[j] * (1 - k);
      all.d[b + 3] = 255;
    }
  });
  writeFileSync(`${dir}/peek.png`, Buffer.from(encodePng(all.w, all.h, all.d)));
}
if (what === 'props') {
  // (each piece as a picture of its own, and what the stills lay it by: godot/scripts/film_crier_poses.gd)
  mkdirSync(dir, { recursive: true });
  const list: Record<string, { ax: number; ay: number }> = {};
  const save = (n: string, px: Px, can: Q.Can): void => {
    writeFileSync(`${dir}/${n}.png`, Buffer.from(encodePng(px.w, px.h, px.d)));
    list[n] = { ax: can.ax, ay: can.ay };
  };
  const m = S.crierSceneMob();
  const bells: Record<string, readonly number[]> = {};
  for (const [n, q] of [['halt', S.HALT], ['breath', S.BREATH], ['shout', S.SHOUT]] as const) {
    const [x, y] = S.sceneStage().at(S.bellAt(q).rim);
    bells[n] = [x - S.SCENE_CANVAS.ax, y - S.SCENE_CANVAS.ay];
  }
  for (const n of ['halt', 'breath', 'shout']) save(n, paintMobOn(m, n, 0, S.sceneStage()).px, S.SCENE_CANVAS);
  save('march', paintMobOn(m, 'walk', 9 / 15, S.sceneStage()).px, S.SCENE_CANVAS);
  const [wx, wy] = S.SCENE_WAY;
  const WALLS = { w: Q.floorWay(1, 0), n: Q.floorWay(Math.SQRT1_2, Math.SQRT1_2) } as const;
  const WAYS = { on: Q.floorWay(0, 1), back: Q.floorWay(0, -1), east: Q.floorWay(0.9, -0.45) } as const;
  for (const [wn, out] of Object.entries(WALLS)) for (const [bn, blow] of Object.entries(WAYS)) {
    for (const [kn, k] of [['hang', 0.06], ['lean', 0.45], ['flat', 1]] as const) save(`banner_${wn}_${bn}_${kn}`, Q.paintBanner(out, blow, k, 1.3), Q.BANNER_CANVAS);
    save(`lamp_${wn}_${bn}_lit`, Q.paintLamp(out, blow, 4, true).px, Q.LAMP_CANVAS);
    save(`lamp_${wn}_${bn}_lean`, Q.paintLamp(out, blow, 30, true).px, Q.LAMP_CANVAS);
    save(`lamp_${wn}_${bn}_out`, Q.paintLamp(out, blow, 74, false).px, Q.LAMP_CANVAS);
  }
  const heroIn = (name: string, mv: unknown, way: number): void => {
  const h = paintWu(mv as never, 0, 'side');
  // (his scarf's two ends, which the game hangs, stood straight back in it)
  const big = new Px(h.px.w + 60, h.px.h);
  for (let y = 0; y < h.px.h; y++) for (let x = 0; x < h.px.w; x++) if (h.px.has(x, y)) for (let j = 0; j < 4; j++) big.d[(y * big.w + x + 60) * 4 + j] = h.px.d[(y * h.px.w + x) * 4 + j];
  const ends = new Px(big.w, big.h);
  for (const [i, tl] of ((h as unknown as { tails?: { x: number; y: number }[] }).tails ?? []).entries()) {
    for (let k = 0; k < 38 - i * 7; k++) {
      const w = 3.4 - k * 0.035;
      const y0 = tl.y + k * (0.1 + 0.12 * i) + Math.sin(k * 0.55 + i * 2) * (0.5 + k * 0.03);
      for (let v = -w / 2; v <= w / 2; v += 0.5) ends.set(Math.round(tl.x + 60 - k * way), Math.round(y0 + v), v < -0.6 ? '#ff6a48' : v < 0.9 ? '#d02a34' : '#8c1a30');
    }
  }
  Q.seamed(ends);
  for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) if (!big.has(x, y) && ends.has(x, y)) for (let j = 0; j < 4; j++) big.d[(y * big.w + x) * 4 + j] = ends.d[(y * big.w + x) * 4 + j];
  save(name, big, { w: big.w, h: big.h, ax: h.ax + 60, ay: h.ay });
  };
  heroIn('hero', HERO_BRACED, 1);
  heroIn('hero_drawn', WU_REAR3, -0.9);
  const b = S.bellAt(S.SHOUT);
  // (his lengths to the floor's: x toward the hero)
  const turn = (p: readonly [number, number, number]): [number, number, number] => { const f = Q.floorWay(wx, wy); return [f[0] * p[0] - f[1] * p[1], f[1] * p[0] + f[0] * p[1], p[2]]; };
  const R: Q.Can = { w: 900, h: 620, ax: 660, ay: 360 };
  save('rings', Q.paintRings(turn(b.rim), turn(b.way), 1, R), R);
  const br = S.bellAt(S.BREATH);
  save('inrush', Q.paintInrush(turn(br.rim), turn(br.way), R), R);
  save('ground', Q.paintGroundRings(turn([b.rim[0], b.rim[1], 0]), turn(b.way), 1, R), R);
  save('slates', Q.paintSlates(Q.floorWay(0, 1), Q.floorWay(1, 0), 150, 7), Q.SLATE_CANVAS);
  save('slates2', Q.paintSlates(Q.floorWay(0, 1), Q.floorWay(1, 0), 150, 19), Q.SLATE_CANVAS);
  const TINT = ['#1a1418', '#5e3634', '#7c4a44', '#9a6256'];
  const wall = [Q.floorWay(0, 1), Q.floorWay(1, 0)] as const;
  save('shut_hi', Q.paintShutters(...wall, 88, [0, 0], TINT), Q.SHUTTER_CANVAS);
  save('shut_lo', Q.paintShutters(...wall, 34, [0, 0], TINT), Q.SHUTTER_CANVAS);
  save('slam_hi', Q.paintShutters(...wall, 88, [0, 62], TINT), Q.SHUTTER_CANVAS);
  save('slam_lo', Q.paintShutters(...wall, 34, [48, 20], TINT), Q.SHUTTER_CANVAS);
  writeFileSync(`${dir}/list.json`, JSON.stringify({ ...list, bells }));
}
