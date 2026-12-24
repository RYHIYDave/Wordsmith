// THE HEADSMAN'S ENTRANCE SCENE (src/art/headsman2_scene.ts): his whetstone, the light, his turn on you; moves seen only in his
// entrance (docs/audit/2026-12-20/boss-intros/HOW_TO_DRAW.md). None strikes, so none has a force card (docs/art/ATTACK_STANDARD.md
// 10); every movement rule holds. Two seconds:
//   1. nothing of the game imports them (they reach the game only as baked pictures, behind BOSS_INTROS);
//   2. EVERY BOSS CHECK (src/art/boss_checks.ts) on each, every frame, from in front and from behind: nothing through him or his coat,
//      feet that grip, nothing in the floor, nothing jerky;
//   3. REAL HANDS (Movement 10): his right hand never off the haft (the axe's butt where his hand and its draw put it); neither arm
//      stretched; in the whetstone the stone on the edge as drawn (bowed) and outside it all through each stroke, never in the steel;
//   4. ONE MOVE INTO THE NEXT WITH NO JUMP: the whetstone goes round (its last frame its first: his work while he waits), the
//      light begins on the flick's last frame, picture for picture, the light's last is the turn's first, and the
//      turn's last his vault's frame at VAULT_FROM, pose for pose;
//   5. from the side it is baked from (`side`: the hero to his right on the screen, as he stands in the yard's south-west): nothing cyan, his pink edge, every pixel whole or empty
//      but the edge, nothing cut off; the sparks only with the effects on (the body first, bare: ATTACK_STANDARD 3).
//   6. HIS HEAD STILL OVER HIS WORK (the owner of the film before: "His head is kinda wonky", "Kinda noodles around"): one look for each
//      beat, held to 3 degrees, one clean move between two; the hood's lean never turning back inside a move; its point never far behind.
//   7. THE HONING (the owner, 22 Dec 2026: "It looks like he's humping the axe", "The sharpening animation as a whole is too fast"): one
//      slow stroke along the whole edge, hips and feet still, the haft, the hands and the stone never before the front of his hips;
//   8. THE AXE SEEN ("Why does the turn his axe exactly at the camera to slam it down so the head is almost gone?"): from the side its broad
//      side to the eye from the light to the bite, never turning over; the vault of his fight too, from its two sides;
//   9. THE STONE: out at his side, then dropped: never nearer the front of his hips than a hand's breadth, falling to the floor, still
//      where it lies, and nothing of him or his axe coming on it;
//   10. the stage's own times (godot/scripts/headsman_entrance_times.gd, written by the bake) are these moves', the knock on the snap.
//   run: npx tsx --test tests/headsman2_entrance.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
// @ts-ignore
import * as nodeFs from 'node:fs';
// @ts-ignore
import * as nodePath from 'node:path';
import { checkBoss, findingsSaid, framesOf } from '../src/art/boss_checks';
import { AXE2_HOLD, H2_BODY, H2_CANVAS, axe2Of } from '../src/art/headsman2';
import { HEADSMAN_2, H2_SHAPE } from '../src/art/headsman2_moves';
import { ENTRANCE_MOVES, HEADSMAN_ENTRANCE } from '../src/art/headsman2_entrance';
import { FLICK, HAND_OFF, PLANTS, STONE_R, STROKES, WHET_LONG, axeOf, edgeOf, stoneAt, stoneOn } from '../src/art/headsman2_whet';
import { LIES, LIGHT_AT, LIGHT_LONG, STONE_DOWN, STONE_GO, STONE_REST, WHET_OUT, stoneAtLight } from '../src/art/headsman2_light';
import { SAY, SAY_HOLD, STAGE_TIMES, TURN_LONG, VAULT_FROM, VOICE } from '../src/art/headsman2_turn';
import { HOOD_LAG_MOST } from '../src/art/headsman2_scene';
import { RIM_ALPHA } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
import { momentOf, paintMobOn, posedOfMob, skeletonAt } from '../src/art/new_mobs3';
import { sideStage } from '../src/art/mob_turned';
import type { Bit } from '../src/art/new_mobs3';
import { add, dot, len, mul, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { rgba } from '../src/engine/px';

interface Assert {
  ok(value: unknown, message?: string): void;
  equal(actual: unknown, expected: unknown, message?: string): void;
}
const test: (name: string, fn: () => void) => void = nodeTest;
const assert: Assert = nodeAssert;
const fs = nodeFs as { readdirSync(p: string, o: { recursive: boolean }): string[]; readFileSync(p: string, e: string): string };
const path = nodePath as { join(...p: string[]): string };
const MOB = HEADSMAN_ENTRANCE;
const MOVES = [...ENTRANCE_MOVES];

test('1. nothing of the game imports them', () => {
  const users: string[] = [];
  for (const f of fs.readdirSync('src', { recursive: true })) {
    if (!f.endsWith('.ts')) continue;
    if (/from ['"][^'"]*headsman2_(whet|light|turn|scene|entrance)['"]/.test(fs.readFileSync(path.join('src', f), 'utf8')) && !/headsman2_(whet|light|turn|scene|entrance)\.ts$/.test(f)
      // (his lists painted anew, for the same bake: that nothing of the game imports THEM is tests/headsman2.test.ts 1)
      && !/headsman_anew_moves\.ts$/.test(f)) users.push(f);
  }
  assert.equal(users.join(' '), '', 'game files that import them');
  assert.equal(MOVES.join(','), 'whet,light,turn');
});

test('2. every boss check on each, every frame, from in front and from behind', () => {
  const found = checkBoss(MOB, H2_SHAPE, MOVES);
  assert.equal(found.length, 0, findingsSaid(found).slice(0, 14).join('; '));
});

test('3. real hands: the axe in his right hand, neither arm stretched, the stone on the edge and outside it', () => {
  const B = H2_BODY;
  const reach = B.upperArm + B.foreArm;
  const faults: string[] = [];
  for (const mv of MOVES) {
    for (const t of framesOf(MOB, mv)) {
      const s = skeletonAt(MOB, mv, t);
      const q = posedOfMob(MOB, mv, t);
      const a = axe2Of(s, q);
      // (the haft's foot as far from his right hand as his hold on it says: the haft in his fist)
      const held = len(sub(s.handR, a.butt));
      if (Math.abs(held - AXE2_HOLD(q.draw)) > 0.05) faults.push(`${mv} @${t.toFixed(2)}: the haft ${held.toFixed(1)} from his hand, his hold ${AXE2_HOLD(q.draw).toFixed(1)}`);
      for (const [hand, sh] of [[s.handL, s.shoulderL], [s.handR, s.shoulderR]] as const) {
        const arm = len(sub(hand, sh));
        if (arm > reach + 0.01) faults.push(`${mv} @${t.toFixed(2)}: an arm stretched to ${arm.toFixed(1)} (it is ${reach.toFixed(1)} long)`);
      }
      if (mv === 'whet' && stoneOn(t)) {
        const A = axeOf(t);
        const p: V3 = add(stoneAt(t), mul(A.out, STONE_R));
        let best = Infinity;
        let bk = 0;
        for (let i = -10; i <= 110; i++) {
          const d = len(sub(p, edgeOf(A, i / 100)));
          if (d < best) [best, bk] = [d, i / 100];
        }
        const outside = dot(sub(p, edgeOf(A, bk)), A.out) > 0;
        if (!outside || Math.abs(best - STONE_R) > 1.5 || bk < -0.05 || bk > 1.05) faults.push(`whet @${t.toFixed(2)}: the stone ${best.toFixed(1)} from the edge (${outside ? 'outside' : 'INSIDE'}), ${bk.toFixed(2)} along it`);
        void HAND_OFF;
      }
    }
  }
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test('4. one move into the next with no jump, the last into his vault', () => {
  // (where his joints and his axe are, frame against frame: the same to a hair, however each pose says its hands)
  const where = (mob: typeof MOB, mv: string, t: number): Record<string, V3> => {
    const s = skeletonAt(mob, mv, t);
    const a = axe2Of(s, posedOfMob(mob, mv, t));
    return { pelvis: s.pelvis, head: (s as unknown as { head: V3 }).head, handL: s.handL, handR: s.handR, toeL: s.toeL, toeR: s.toeR, kneeL: s.kneeL, kneeR: s.kneeR, eye: a.eye, edge: a.edge, butt: a.butt };
  };
  const faults: string[] = [];
  const same = (a: Record<string, V3>, b: Record<string, V3>, tag: string): void => {
    for (const k of Object.keys(b)) if (len(sub(a[k], b[k])) > 0.05) faults.push(`${tag}: ${k} ${len(sub(a[k], b[k])).toFixed(2)} apart`);
  };
  const last = (mv: string): number => (framesOf(MOB, mv).slice(-1)[0] as number);
  same(where(MOB, 'whet', last('whet')), where(MOB, 'whet', 0), 'the whetstone round into itself');
  assert.equal(WHET_OUT, FLICK[1], 'the light takes over at the end of the flick');
  same(where(MOB, 'whet', WHET_OUT), where(MOB, 'light', 0), 'the flick into the light');
  same(where(MOB, 'light', last('light')), where(MOB, 'turn', 0), 'the light into the turn');
  // (and over the join no joint goes farther in a frame than the flick's own hand did just before it)
  const step = (a: Record<string, V3>, b: Record<string, V3>): number => Math.max(...Object.keys(a).map((k) => len(sub(a[k], b[k]))));
  const was = step(where(MOB, 'whet', WHET_OUT - 1 / 30), where(MOB, 'whet', WHET_OUT));
  const now = step(where(MOB, 'light', 0), where(MOB, 'light', 1 / 30));
  if (now > was) faults.push(`the first frame of the light goes ${now.toFixed(1)}, the flick's last ${was.toFixed(1)}`);
  // (and its picture is the flick's own, the sparks with it, but for a pixel or two that glimmer by each move's own clock)
  const px = (mv: string, t: number) => paintMobOn(MOB, mv, t, sideStage(MOB, 'side')).px.d;
  const [flick, light] = [px('whet', WHET_OUT), px('light', 0)];
  let other = 0;
  for (let i = 0; i < flick.length; i += 4) if ([0, 1, 2, 3].some((j) => flick[i + j] !== light[i + j])) other++;
  if (other > 4) faults.push(`the first picture of the light is ${other} pixels off the last of the flick`);
  same(where(MOB, 'turn', last('turn')), where(HEADSMAN_2, 'vault', VAULT_FROM), 'turn into the vault');
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test('5. painted from the side baked: nothing cyan, his pink edge, every pixel whole or empty, nothing cut off; sparks only with the effects on', () => {
  const [pr, pg, pb] = rgba(ENEMY_RIM);
  const faults: string[] = [];
  for (const mv of MOVES) {
    for (const t of framesOf(MOB, mv)) {
      const p = paintMobOn(MOB, mv, t, sideStage(MOB, 'side'));
      const { w, h, d } = p.px;
      let rim = 0;
      let odd = 0;
      let x0 = w;
      let y0 = h;
      let x1 = -1;
      let y1 = -1;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        if (d[i + 3] !== 255 && d[i + 3] !== RIM_ALPHA) odd++;
        if (d[i + 2] > d[i] + 60 && d[i + 1] > d[i] + 40) faults.push(`${mv} @${t.toFixed(2)}: cyan`);
        if (d[i + 3] === RIM_ALPHA && d[i] === pr && d[i + 1] === pg && d[i + 2] === pb) rim++;
        const x = (i / 4) % w;
        const y = Math.floor(i / 4 / w);
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      if (odd || rim < 60) faults.push(`${mv} @${t.toFixed(2)}: ${odd} pixels neither whole nor empty, ${rim} of his edge`);
      const room = Math.min(x0, y0, w - 1 - x1, h - 1 - y1);
      if (room < 4) faults.push(`${mv} @${t.toFixed(2)}: ${room} pixels from the picture's edge`);
      void H2_CANVAS;
      const st = sideStage(MOB, 'side');
      const move = MOB.more![mv];
      const sparksOf = (bare: boolean): number => MOB.bits(st, { ...momentOf(MOB, move, t), bare }).filter((b: Bit) => b.part === 'sparks').length;
      if (sparksOf(true) !== 0) faults.push(`${mv} @${t.toFixed(2)}: sparks with the effects off`);
      if (mv === 'whet' && stoneOn(t) && t > 0.02 && sparksOf(false) === 0) faults.push(`whet @${t.toFixed(2)}: no sparks as the stone runs`);
    }
  }
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

/** His hood as drawn at `t`: its lean from upright on the screen (to the right, from the side baked), the way of his face, and how far its point is left behind. */
function hoodAt(mv: string, t: number): { lean: number; az: number; up: number; behind: number } {
  const st = sideStage(MOB, 'side');
  const m = momentOf(MOB, MOB.more![mv], t);
  const hood = MOB.bits(st, { ...m, bare: true }).filter((b: Bit) => b.piece === 'hood');
  const ball = hood.find((b: Bit) => b.shape.k === 'ball')!.shape as unknown as { c: V3; ax: [V3, V3, V3] };
  const point = hood.filter((b: Bit) => b.shape.k === 'rod')[1].shape as unknown as { b: V3 };
  const a = st.at(ball.c);
  const b = st.at(point.b);
  const deg = 180 / Math.PI;
  const f = m.s.face[0];
  // (where its point is with nothing left behind: art/headsman2.ts, from the hood's own axes)
  const unit = (v: V3): V3 => mul(v, 1 / len(v));
  const rest = add(ball.c, add(mul(unit(ball.ax[2]), len(ball.ax[2]) + 18), mul(unit(ball.ax[0]), -9.5)));
  return { lean: Math.atan2(b[0] - a[0], a[1] - b[1]) * deg, az: Math.atan2(f[1], f[0]) * deg, up: Math.asin(f[2]) * deg, behind: len(sub(point.b, rest)) };
}

test('6. his head still over his work: one look for each beat, one clean move between two, never to and fro', () => {
  const faults: string[] = [];
  const frames = (mv: string, from: number, to: number) => framesOf(MOB, mv).filter((t) => t * 30 >= from - 0.01 && t * 30 <= to + 0.01).map((t) => ({ t, ...hoodAt(mv, t) }));
  const spread = (v: number[]): number => Math.max(...v) - Math.min(...v);
  const held = (name: string, h: ReturnType<typeof frames>, least: number, most: number, by = 3): void => {
    if (spread(h.map((x) => x.lean)) > by) faults.push(`${name}: its lean goes ${spread(h.map((x) => x.lean)).toFixed(1)} degrees`);
    if (spread(h.map((x) => x.az)) > 3 || spread(h.map((x) => x.up)) > 3) faults.push(`${name}: his face goes ${spread(h.map((x) => x.az)).toFixed(1)} round and ${spread(h.map((x) => x.up)).toFixed(1)} up`);
    for (const x of h) if (x.lean < least || x.lean > most) faults.push(`${name} @${x.t.toFixed(2)}: a lean of ${x.lean.toFixed(1)}`);
  };
  held('the edge', frames('whet', 0, WHET_LONG * 30), 19, 30);
  held('the light', frames('light', LIGHT_AT.up * 30, LIGHT_AT.till * 30), -10, 12);
  held('the hero', frames('turn', 2, (SAY + SAY_HOLD) * 30), -6, 14, 1);
  // (dead still through his whole line: his head itself, not only its look)
  const at0 = skeletonAt(MOB, 'turn', 2 / 30).head;
  for (const { t } of frames('turn', 2, (SAY + SAY_HOLD) * 30)) if (len(sub(skeletonAt(MOB, 'turn', t).head, at0)) > 0.01) faults.push(`turn @${t.toFixed(2)}: his head moves as he speaks`);
  for (const mv of MOVES) {
    // (no turning back by more than 3 degrees in the whole of a move, one look into the next)
    let ext = NaN;
    let way = 0;
    let back = 0;
    for (const x of frames(mv, 0, 999)) {
      if (x.behind > HOOD_LAG_MOST + 0.01) faults.push(`${mv} @${x.t.toFixed(2)}: the hood's point ${x.behind.toFixed(1)} behind`);
      if (Number.isNaN(ext)) ext = x.lean;
      const d = x.lean - ext;
      if (way === 0 ? Math.abs(d) > 3 : Math.sign(d) === way) {
        way = Math.sign(d);
        ext = x.lean;
      } else if (way !== 0 && Math.abs(d) > 3) {
        way = -way;
        ext = x.lean;
        back++;
      }
    }
    if (back > 0) faults.push(`${mv}: his hood turns back ${back} times`);
  }
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test('7. the honing: one slow stroke along the whole edge; his hips and feet still; nothing near the front of his hips', () => {
  const faults: string[] = [];
  const [[from, to]] = STROKES;
  if (to - from < 1.05 || to - from > 1.2 || Math.abs(WHET_LONG - 1.9) > 0.05) faults.push(`a stroke of ${(to - from).toFixed(2)} s in ${WHET_LONG.toFixed(2)}`);
  const first = skeletonAt(MOB, 'whet', 0);
  const HAND = 9; // (a hand's breadth, his own lengths)
  let near = 1;
  let far = 0;
  for (const t of framesOf(MOB, 'whet')) {
    const s = skeletonAt(MOB, 'whet', t);
    const a = axeOf(t);
    for (const j of ['pelvis', 'hipL', 'hipR', 'toeL', 'toeR', 'heelL', 'heelR'] as const) if (len(sub(s[j], first[j])) > 1) faults.push(`@${t.toFixed(2)}: ${j} moved ${len(sub(s[j], first[j])).toFixed(1)}`);
    // (the front of his hips: a box before them, as wide as they are, from a hand under them to a hand over them; the haft, both hands and the stone out of it)
    const f = s.hips[0];
    const l = s.hips[1];
    const inHips = (p: V3): boolean => {
      const d = sub(p, s.pelvis);
      return Math.abs(d[2]) < HAND && Math.abs(dot(d, l)) < H2_BODY.pelvisHalf + 1 && dot(d, f) > 0 && dot(d, f) < H2_BODY.pelvisDeep + HAND * 2;
    };
    for (let k = 0; k <= 40; k++) if (inHips(add(a.butt, mul(sub(a.eye, a.butt), k / 40)))) faults.push(`@${t.toFixed(2)}: the haft before his hips`);
    for (const [n, p] of [['left hand', s.handL], ['right hand', s.handR], ['stone', stoneAt(t)]] as const) if (inHips(p)) faults.push(`@${t.toFixed(2)}: his ${n} before his hips`);
    if (stoneOn(t)) {
      const p: V3 = add(stoneAt(t), mul(a.out, STONE_R));
      let best = Infinity;
      let bk = 0;
      for (let i = 0; i <= 100; i++) if (len(sub(p, edgeOf(a, i / 100))) < best) [best, bk] = [len(sub(p, edgeOf(a, i / 100))), i / 100];
      near = Math.min(near, bk);
      far = Math.max(far, bk);
    }
  }
  if (near > 0.12 || far < 0.9) faults.push(`the stone goes from ${far} to ${near} of the edge`);
  void PLANTS;
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test('8. the axe seen from the side: its broad side to the eye from the light to the bite, turning over in no frame, its face lit', () => {
  const faults: string[] = [];
  const bladeOf = (mob: typeof MOB, mv: string, t: number, side: 'side' | 'sideL'): { broad: number; out: V3; pt: V3 } => {
    const st = sideStage(mob, side);
    const mm = (mob.more as Record<string, Parameters<typeof momentOf>[1]>)[mv];
    const blade = mob.bits(st, momentOf(mob, mm, t)).find((b: Bit) => b.part === 'blade' && b.shape.k === 'panel')!.shape as unknown as { u: V3; v: V3 };
    const unit = (v: V3): V3 => mul(v, 1 / len(v));
    const [u, v] = [unit(blade.u), unit(blade.v)];
    const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return { broad: Math.abs(dot(n, st.eye)), out: u, pt: v };
  };
  const look = (mob: typeof MOB, mv: string, from: number, to: number, side: 'side' | 'sideL', least: number): void => {
    let was: { out: V3; pt: V3 } | null = null;
    for (const t of framesOf(mob, mv)) {
      if (t < from - 1e-6 || t > to + 1e-6) continue;
      const b = bladeOf(mob, mv, t, side);
      if (b.broad < least) faults.push(`${mv} ${side} @${t.toFixed(2)}: ${(b.broad * 100).toFixed(0)} percent of its broad side to the eye`);
      // (turned over: the edge gone to the haft's other side, the haft's own swing left out)
      if (was && dot(b.out, was.out) < 0 && dot(b.pt, was.pt) > 0.5) faults.push(`${mv} ${side} @${t.toFixed(2)}: it turns over`);
      was = b;
    }
  };
  look(MOB, 'whet', 0, 9, 'side', 0.8);
  look(MOB, 'light', LIGHT_AT.up, 9, 'side', 0.8);
  look(MOB, 'turn', 0, 9, 'side', 0.6);
  for (const side of ['side', 'sideL'] as const) look(HEADSMAN_2, 'vault', VAULT_FROM, 1.7, side, 0.6);
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test('9. the stone: out at his side, dropped, lying: never before his hips, never in the floor, nothing of him on it', () => {
  const faults: string[] = [];
  const HAND = 9; // (a hand's breadth, his own lengths)
  let high = Infinity;
  for (const mv of ['light', 'turn']) {
    for (const t of framesOf(MOB, mv)) {
      const s = skeletonAt(MOB, mv, t);
      const a = axe2Of(s, posedOfMob(MOB, mv, t));
      const at = mv === 'light' ? t : LIGHT_LONG + t;
      const stone = stoneAtLight(at, s.handL);
      const ends = [-8, -4, 0, 4, 8].map((k) => add(stone.c, mul(stone.along, k)));
      // (how far each point of it, and his hand while it holds it, is from the front of his hips: a face as wide as they are, from their foot to his belt)
      const front = (p: V3): number => {
        const d = sub(p, s.pelvis);
        const over = (v: number, half: number): number => Math.max(0, Math.abs(v) - half);
        const fwd = dot(d, s.hips[0]);
        return Math.hypot(over(dot(d, s.hips[1]), H2_BODY.pelvisHalf), over(d[2], HAND), fwd < H2_BODY.pelvisDeep ? H2_BODY.pelvisDeep - fwd : fwd - H2_BODY.pelvisDeep);
      };
      const speaking = mv === 'light' || t <= SAY + SAY_HOLD;
      for (const p of speaking ? [...ends, s.handL] : ends) if (front(p) - STONE_R < HAND) faults.push(`${mv} @${t.toFixed(2)}: ${(front(p) - STONE_R).toFixed(1)} from the front of his hips`);
      if (ends.some((p) => p[2] < STONE_R - 0.05)) faults.push(`${mv} @${t.toFixed(2)}: the stone in the floor`);
      if (at > STONE_GO) {
        // (down all the way to its first knock, and never higher after it than a hand)
        if (at <= STONE_DOWN + 1e-6 && stone.c[2] > high + 1e-6) faults.push(`turn @${t.toFixed(2)}: it rises as it falls`);
        if (at > STONE_DOWN && stone.c[2] > HAND) faults.push(`turn @${t.toFixed(2)}: it hops ${stone.c[2].toFixed(1)} high`);
        high = stone.c[2];
        if (at >= STONE_REST - 1e-6) {
          if (len(sub(stone.c, LIES.c)) > 1e-6) faults.push(`turn @${t.toFixed(2)}: it moves where it lies`);
          for (const p of ends) for (const [n, q] of [['left toe', s.toeL], ['right toe', s.toeR], ['left heel', s.heelL], ['right heel', s.heelR], ["axe's foot", a.butt]] as const) if (len(sub(p, q)) < 6) faults.push(`turn @${t.toFixed(2)}: his ${n} on the stone`);
        }
      }
    }
  }
  assert.equal(faults.length, 0, faults.slice(0, 12).join('; '));
});

test("10. the stage's times are these moves' own, and the knock, the snap and the line in their order", () => {
  const gd = fs.readFileSync('godot/scripts/headsman_entrance_times.gd', 'utf8');
  for (const [name, [is]] of Object.entries(STAGE_TIMES)) {
    const m = new RegExp(`^const ${name} := ([0-9.]+)$`, 'm').exec(gd);
    assert.ok(m && Math.abs(Number(m[1]) - is) < 1e-9, `${name}: ${m ? m[1] : 'not there'} for the stage, ${is} as drawn: bake again (tools/godot_bake_entrance_move.ts)`);
  }
  assert.ok(STONE_GO > LIGHT_AT.up && STONE_GO < LIGHT_LONG, 'he lets the stone go while he looks along the blade');
  assert.ok(Math.abs(STAGE_TIMES.STONE_DOWN[0] - STAGE_TIMES.SNAP[0]) < 1e-9, 'its first knock on the frame his hood snaps round');
  assert.ok(STONE_REST - LIGHT_LONG < SAY && Math.abs(SAY - STAGE_TIMES.SNAP[0] - 0.2) < 1e-6, 'its second before his line, which begins 0.2 s after the snap');
  assert.ok(SAY_HOLD >= VOICE + 0.1 - 1e-6 && SAY_HOLD < VOICE + 0.1 + 1 / 30, 'he holds for his line and a tenth of a second more');
  assert.ok(Math.abs(TURN_LONG - (SAY + SAY_HOLD + 10 / 30)) < 1e-6, 'and then the whip round');
});
