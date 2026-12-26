// THE DEMON STANDS WHOLE AND STEADY (26 Dec 2026): what a player sees of him all day. Two things were wrong and are kept right here:
//   1. a twitch once a round: the first picture of the round had his elbows nine units further out than its neighbours (dev/shadow_moves.ts shadowPose); and the same in the one picture with which a move begins or ends in his stance;
//   2. frayed talon tips and teeth: the step against shimmer took what went over a dot in a picture or two for shimmer (tools/demon_anew_bake.ts calm). It may change how light a dot is, never what it is of:
//      so the pictures in the game (godot/assets/heroes/demon-anew-stand-*.png) are, dot for dot, of the stuffs they were painted of.

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
// @ts-ignore
import * as nodeFs from 'node:fs';
// @ts-ignore
import * as nodeZlib from 'node:zlib';
import { paintWithoutCanvas } from './helpers';
import { DEMON_ANEW } from '../src/art/demon_anew';
import { NAMES, inkOf } from '../src/art/demon_solid';
import { MORE_TURN } from '../src/art/sides_more';
import { solve } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { WOLF_B } from '../src/dev/demon_new';
import { RIG_CANVAS } from '../src/dev/sculpt_demon_rig';
import { drawShadowAt, holding, shadowMoves, shadowPose, shadowReadyMove, shadowRoar, shadowShakeMove } from '../src/dev/shadow_moves';
import { DEMON_MOVES_ANEW } from '../src/art/demon_moves_anew';

const test = nodeTest as (name: string, run: () => void) => void;
const assert = nodeAssert as { ok(v: unknown, m?: string): void; deepEqual(a: unknown, b: unknown, m?: string): void };
const DIR = 'godot/assets/heroes/';
const J = ['head', 'skull', 'handL', 'handR', 'elbowL', 'elbowR', 'shoulderL', 'shoulderR', 'kneeL', 'kneeR', 'ankleL', 'ankleR', 'toeL', 'toeR', 'pelvis', 'ribs'] as const;
/** What an ink is of: a crack is of the hide it is in. */
const stuffOf = (i: number): string => NAMES[i].replace(/\d+$/, '').replace('crack', 'hide');

test('his rounds come round with no twitch: no joint in the first picture or the last is further off the middle between the picture before and the one after than in the others', () => {
  const was = DEMON_ANEW.on;
  DEMON_ANEW.on = true;
  try {
    const [stand, run] = shadowMoves();
    for (const [name, m, n, give] of [['standing', stand, 48, 0.2], ['running', run, 21, 0]] as const) {
      const P = Array.from({ length: n }, (_, k) => solve(WOLF_B, shadowPose(m, (k * m.long) / n)));
      const off = P.map((p, k) => Math.max(...J.map((j) => { const a = P[(k + n - 1) % n][j] as V3, b = P[(k + 1) % n][j] as V3, c = p[j] as V3; return Math.hypot(...[0, 1, 2].map((i) => c[i] - (a[i] + b[i]) / 2)); })));
      const others = Math.max(...off.slice(1, n - 1));
      assert.ok(Math.max(off[0], off[n - 1]) <= others + give, `${name}: ${off[0].toFixed(2)} and ${off[n - 1].toFixed(2)}, the others up to ${others.toFixed(2)}`);
    }
  } finally { DEMON_ANEW.on = was; }
});

test('a move that begins or ends in his stance does so as he stands: his elbows where his standing has them, in the very first picture and the very last', () => {
  const was = DEMON_ANEW.on;
  DEMON_ANEW.on = true;
  try {
    const moves = [...shadowMoves(), shadowRoar(), shadowShakeMove(), shadowReadyMove(), ...Object.values(DEMON_MOVES_ANEW)], [stand] = moves, stood = solve(WOLF_B, shadowPose(stand, 0));
    let ends = 0;
    for (const m of moves) for (const t of m.loops ? [] : [0, m.long]) if (holding(m, t) > 0.5) {
      const s = solve(WOLF_B, shadowPose(m, t));
      const out = Math.max(...(['elbowL', 'elbowR'] as const).map((j) => Math.hypot(...[0, 1, 2].map((i) => s[j][i] - stood[j][i]))));
      ends++;
      assert.ok(out < 2.5, `${m.name}, ${t ? 'its end' : 'its beginning'}: his elbow is ${out.toFixed(1)} from where it is as he stands`);
    }
    assert.ok(ends > 60, `${ends} beginnings and ends looked at`);
  } finally { DEMON_ANEW.on = was; }
});

test('his standing in the game: every dot is of what it was painted of, his talons whole as they swing (four pictures from two sides, painted again)', () => {
  const was = DEMON_ANEW.on;
  paintWithoutCanvas();
  DEMON_ANEW.on = true;
  try {
    const j = JSON.parse(nodeFs.readFileSync(`${DIR}demon-anew.json`, 'utf8')) as { inks: { low: string[] }; parts: { ax: number; ay: number }[]; packs: { name: string; sheet: string; frames: number[][]; at: number[] }[] };
    // (which stuff each number of his list is: by its colour, which no other has)
    const of = j.inks.low.map((c) => { const v = [0, 2, 4, 6].map((q) => parseInt(c.slice(q, q + 2), 16)), i = v[3] === 255 ? inkOf(v[0], v[1], v[2]) : -1; return i >= 0 ? stuffOf(i) : v[3] ? 'laid over' : 'air'; });
    const [stand] = shadowMoves();
    for (const [side, view] of [[3, 'frontL'], [4, 'sideL']] as const) {
      const pack = j.packs.find((p) => p.name === `stand:${side}`) as (typeof j.packs)[number], file = nodeFs.readFileSync(DIR + pack.sheet) as Uint8Array & { readUInt32BE(at: number): number };
      // (a sheet as the bake writes it: grey and alpha, a byte each, a row as it is or less the row above)
      const w = file.readUInt32BE(16), h = file.readUInt32BE(20), raw = nodeZlib.inflateSync(file.subarray(41, 41 + file.readUInt32BE(33))) as Uint8Array, grey = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) grey[y * w + x] = raw[y * (w * 2 + 1) + 1 + x * 2] + (raw[y * (w * 2 + 1)] === 2 && y ? grey[(y - 1) * w + x] : 0);
      for (const i of [0, 22, 32, 70]) {
        const n = pack.at.findIndex((v, k) => k % 5 === 3 && v === i), [X, Y, W, H, part] = pack.frames[pack.at[n + 1]], ax = j.parts[part].ax * 2, ay = j.parts[part].ay * 2;
        const { px } = drawShadowAt('front', stand, i / 30, MORE_TURN[view]), wrong: string[] = [];
        for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
          const q = (y * px.w + x) * 4, ink = px.d[q + 3] === 255 ? inkOf(px.d[q], px.d[q + 1], px.d[q + 2]) : -1, painted = ink >= 0 ? stuffOf(ink) : px.d[q + 3] ? 'laid over' : 'air';
          const u = x - RIG_CANVAS.ax + ax, v = y - RIG_CANVAS.ay + ay, now = u >= 0 && v >= 0 && u < W && v < H ? of[grey[(Y + v) * w + X + u]] : 'air';
          if (now !== painted) wrong.push(`${x},${y} ${painted}, now ${now}`);
        }
        assert.deepEqual(wrong.slice(0, 5), [], `${view}, picture ${i}: ${wrong.length} dots of something else`);
      }
    }
  } finally { DEMON_ANEW.on = was; }
});
