// THE CARRION QUEEN'S ENTRANCE (floor 7), HER SHADOW FIRST: how she is posed and painted in it. Her own body, colours and scale
// (art/carrion_queen2.ts, the Queen of her fight), nothing of it changed; only the poses are new. She faces the eye (`toward`): her
// perch is at the far edge of her eyrie, so she comes down on it broad to us. Nothing of the game imports this file.

import { BEAK, Q2_SCALE, TALON, queen2Bits, standPose } from './carrion_queen2';
import type { QueenPose, WingPose } from './carrion_queen2';
import type { Painted } from './kit';
import { ENEMY_RIM, FLAME } from './mkit';
import { paintBits } from './new_mobs3';
import type { Bit } from './new_mobs3';
import { stage } from './skin';
import { add, cross, mul, norm } from './skeleton';
import type { V3 } from './skeleton';
import { turnedStage } from './warrior_up';

/** Her canvas here: wide enough for both wings at their full spread; her floor point. */
export const QE_CANVAS = { w: 1500, h: 1100, ax: 750, ay: 800 } as const;

/** AT THEIR FULL SPREAD, BRAKING: her arms up and out, her forearms and hands long, every finger parted; their undersides square to
 *  the eye, their feathers hanging down before her, cupping the air she comes down on. */
export const SPREAD: WingPose = { arm: [0.1, 0.8, 0.6], fore: [0.05, 0.96, 0.3], hand: [-0.05, 0.93, 0.36], top: [-0.87, 0, -0.35], tipTop: [-0.87, 0, -0.4], open: 1, fan: 1 };

/** SHE LANDS: driven down into her legs by her own weight, her talons shut on the stone, her breast to us, her head thrust out low
 *  between her wings, her tail fanned under her. */
export function landPose(): QueenPose {
  return {
    ...standPose(0),
    body: [-12, 0, 76],
    pitch: 58,
    yaw: 0,
    roll: 0,
    head: [46, 0, 168],
    look: [1, 0, -0.25],
    gape: 0.5,
    wings: [SPREAD, SPREAD],
    feet: [[14, 26, 0], [8, -26, 0]],
    grasp: [1, 1],
    tail: 1,
    heat: 1,
    ruffle: 0.8,
  };
}

/** Her wings in the scream: half open, thrown wide behind her as a cloak is, both broad to the eye: their undersides forward, hands hanging. */
export const CLOAK: WingPose = { arm: [-0.3, 0.88, 0.34], fore: [0.02, 0.99, 0.06], hand: [0.05, 0.72, -0.7], top: [-0.92, 0, -0.15], tipTop: [-0.95, 0.1, -0.15], open: 1, fan: 0.9 };

/** SHE SCREAMS: folded forward over the edge, her neck run out long and low at you, her beak as wide as it goes, her crown up; her wings
 *  thrown wide behind her. */
export function screamPose(): QueenPose {
  return {
    ...standPose(0),
    body: [10, 0, 74],
    pitch: 8,
    yaw: 0,
    roll: 0,
    head: [150, 0, 84],
    look: [1, 0, 0.16],
    gape: 1,
    wings: [CLOAK, CLOAK],
    feet: [[14, 26, 0], [8, -26, 0]],
    grasp: [1, 1],
    tail: 1,
    heat: 1,
    ruffle: 1,
  };
}

/** HER BEAK AT ITS WIDEST, wider than any of her fight's calls: her lower jaw dropped, her raw throat and her tongue in it, burning. Only
 *  at a full scream (`gape` 1). In her own lengths, at her scale. */
function scream(P: QueenPose): Bit[] {
  const L = norm(P.look);
  const hs = norm(cross([0, 0, 1], L));
  const hu = norm(cross(L, hs));
  const at = (a: number, b: number): V3 => mul(add(P.head, add(mul(L, a), mul(hu, b))), Q2_SCALE);
  const k = Q2_SCALE;
  return [
    { part: 'head', piece: 'jaw', shape: { k: 'rod', a: at(8, -4), b: at(15.5, -17), ra: 3.8 * k, rb: 2.6 * k, ramp: BEAK } },
    { part: 'head', piece: 'jawTip', shape: { k: 'rod', a: at(15.5, -17), b: at(19, -20), ra: 2.6 * k, rb: 1.0 * k, ramp: TALON } },
    { part: 'head', piece: 'maw', shape: { k: 'ball', c: at(10.5, -5), ax: [mul(L, 6 * k), mul(hs, 3.4 * k), mul(hu, 7 * k)], skin: ['#2a060c', '#2a060c', '#4a0a14', '#6e101c', '#8c1d2a'] } },
    { part: 'head', piece: 'tongue', shape: { k: 'rod', a: at(10, -6), b: at(19, -9), ra: 1.8 * k, rb: 0.9 * k, ramp: [FLAME[1], FLAME[2], FLAME[2], FLAME[3], FLAME[4]] } },
  ];
}

/** THE LIGHT OF HER SCENE: her wings' undersides, which hang toward the eye, catch what light the road has (her own ramps, a step or
 *  so up them), so that they read as feathers and never as one dark shape. */
const LIFT = 1.4;
function litBits(P: QueenPose, t: number, lit: number): Bit[] {
  if (lit <= 0) return queen2Bits(P, t);
  const wide = P.gape >= 0.95;
  const own = wide ? queen2Bits(P, t).filter((b) => !(b.part === 'head' && (b.piece === 'jaw' || b.piece === 'maw'))).concat(scream(P)) : queen2Bits(P, t);
  return own.map((b) => {
    if (!b.part.startsWith('wing') || b.shape.k !== 'panel') return b;
    const skin = b.shape.skin;
    return { ...b, shape: { ...b.shape, skin: (x: number, y: number, front: boolean, tone: number) => skin(x, y, front, Math.min(4, Math.round(tone + LIFT * lit))) } };
  });
}

/** A pose of hers painted turned `deg` from her front as the game has it (-45: facing the eye; -90: her other front); `lit`: how much of the
 *  scene's own light is on her wings (1; 0: as her fight paints her). */
export function paintEntrance(P: QueenPose, t = 0, deg = -45, lit = 1, can: { w: number; h: number; ax: number; ay: number } = QE_CANVAS): Painted {
  const st = turnedStage(stage('front', can.ax, can.ay, can), deg);
  const lights = paintBits(st, litBits(P, t, lit), mul(P.body, Q2_SCALE));
  return { px: st.whole(ENEMY_RIM), lights };
}

/** SHE GLIDES OVER, seen from below by nobody: only her shadow is. Her wings at their full stretch, swept a little back at the hand, her
 *  long neck out before her, her legs trailing under her tail. */
export function glidePose(): QueenPose {
  const glide: WingPose = { arm: [0.3, 0.95, 0], fore: [-0.05, 1, 0], hand: [-0.42, 0.9, 0], top: [0, 0, 1], tipTop: [0, 0, 1], open: 1, fan: 1 };
  return {
    ...standPose(0),
    body: [0, 0, 300],
    pitch: 0,
    yaw: 0,
    roll: 0,
    head: [112, 6, 300],
    look: [1, 0.12, 0],
    gape: 0,
    wings: [glide, glide],
    feet: [[-70, 12, 290], [-70, -12, 290]],
    grasp: [0.6, 0.6],
    tail: 1,
    ruffle: 0,
    drop: true,
  };
}

/** HER SHADOW'S OWN SHAPE: her solids laid flat on the floor's plan from straight above (1 dot a length, up the picture the way she flies,
 *  her floor point in its middle). Every feather is its own, so the fingers of her wings part in it. */
export function shadowPlan(P: QueenPose = glidePose(), W = 760, H = 460): Uint8Array {
  const out = new Uint8Array(W * H);
  const set = (x: number, y: number): void => {
    const i = Math.round(W / 2 - y);
    const j = Math.round(H / 2 - x);
    if (i >= 0 && j >= 0 && i < W && j < H) out[j * W + i] = 255;
  };
  const disc = (x: number, y: number, r: number): void => {
    for (let a = -Math.ceil(r); a <= r; a++) for (let b = -Math.ceil(r); b <= r; b++) if (a * a + b * b <= r * r) set(x + a, y + b);
  };
  for (const { shape: s } of queen2Bits(P, 0)) {
    if (s.k === 'rod') {
      for (let k = 0; k <= 60; k++) disc(s.a[0] + ((s.b[0] - s.a[0]) * k) / 60, s.a[1] + ((s.b[1] - s.a[1]) * k) / 60, s.ra + ((s.rb - s.ra) * k) / 60);
    } else if (s.k === 'ball') {
      for (let k = 0; k <= 24; k++)
        for (let q = 0; q < 48; q++) {
          const th = (q / 48) * Math.PI * 2;
          const ph = (k / 24) * Math.PI;
          const n = [Math.cos(ph), Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th)];
          for (const f of [1, 0.66, 0.33, 0]) disc(s.c[0] + f * (s.ax[0][0] * n[0] + s.ax[1][0] * n[1] + s.ax[2][0] * n[2]), s.c[1] + f * (s.ax[0][1] * n[0] + s.ax[1][1] * n[1] + s.ax[2][1] * n[2]), 1);
        }
    } else if (s.k === 'panel') {
      const lu = Math.hypot(...s.u);
      const lv = Math.hypot(...s.v);
      const nu = Math.ceil(lu * 2.5);
      const nv = Math.ceil(lv * 2.5);
      for (let a = -nu; a <= nu; a++)
        for (let b = -nv; b <= nv; b++)
          if (s.skin((a / nu) * lu, (b / nv) * lv, true, 2) !== null) set(s.c[0] + (s.u[0] * a) / nu + (s.v[0] * b) / nv, s.c[1] + (s.u[1] * a) / nu + (s.v[1] * b) / nv);
    }
  }
  return out;
}
