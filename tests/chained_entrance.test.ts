// THE CHAINED ONE'S ENTRANCE (src/art/chained_scene.ts, chained_pillars.ts; played by godot/scripts/boss_cines/chained.gd): he hangs, he
// hauls, the pillars come down behind him, he is free. From both the fronts his hall shows. About ten seconds:
//   1. nothing of the game imports it;
//   2. his bones true: neither arm stretched, nothing of him in the floor, a planted foot still;
//   3. his chains: links their true length in every frame, wrists' and ball's; straight from his fists to the rings all through the haul;
//   4. HE STAYS ON HIS FEET: his hands never near the floor; his head to the hero and still for his line; his waiting goes round;
//   5. NOTHING OF THE PILLARS THROUGH HIM, a frame at a time, from the haul to the last drum lying; what is left lies low;
//   6. his last picture is his fight's stand's first;
//   7. nothing cyan; nothing cut off; the baked files and the stage's times are these.
//   run: npx tsx --test tests/chained_entrance.test.ts

// @ts-ignore
import nodeTest from 'node:test';
// @ts-ignore
import nodeAssert from 'node:assert/strict';
// @ts-ignore
import * as nodeFs from 'node:fs';
import * as S from '../src/art/chained_scene';
import * as P from '../src/art/chained_pillars';
import type { SceneView } from '../src/art/chained_pillars';
import { chainedLookMob, cuffOf, lookSolids } from '../src/art/chained_look';
import { canvasOf, paintMobOn, skeletonAt } from '../src/art/new_mobs3';
import { sideCanvas, sideStage } from '../src/art/mob_turned';
import { add, dot, len, mul, sub } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import type { Px } from '../src/engine/px';

interface Assert {
  ok(value: unknown, message?: string): void;
  equal(actual: unknown, expected: unknown, message?: string): void;
}
const test: (name: string, fn: () => void) => void = nodeTest;
const assert: Assert = nodeAssert;
const fs = nodeFs as { readdirSync(p: string, o: { recursive: boolean }): string[]; readFileSync(p: string, e: string): string };
const VIEWS: readonly SceneView[] = ['front', 'frontL'];
const FIGHT = chainedLookMob(0);
const B = FIGHT.build;
const frames = (long: number): number[] => Array.from({ length: Math.round(long * 30) + 1 }, (_, i) => i / 30);
const MOVES: ReadonlyArray<readonly [string, number]> = [['idle', S.WAIT_LONG], ['scene', S.SCENE_LONG], ['settle', S.SETTLE_LONG]];
const none = (faults: string[]): void => assert.equal(faults.length, 0, `${faults.length}: ${faults.slice(0, 60).join('; ')}`);

test('1. nothing of the game imports it', () => {
  const users = fs.readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.ts') && !/chained_(scene|pillars)\.ts$/.test(f) && /from ['"][^'"]*chained_(scene|pillars)['"]/.test(fs.readFileSync(`src/${f}`, 'utf8')));
  assert.equal(users.join(' '), '');
});

test('2. his bones true, nothing of him in the floor, a planted foot still', () => {
  const faults: string[] = [];
  const reach = B.upperArm + B.foreArm + 0.01;
  for (const v of VIEWS) {
    const { mob } = S.chainedEntrance(v);
    for (const [mv, long] of MOVES) {
      let was: Record<string, V3> | null = null;
      for (const t of frames(long)) {
        const s = skeletonAt(mob, mv, t);
        for (const [h, sh] of [[s.handL, s.shoulderL], [s.handR, s.shoulderR]] as const) if (len(sub(h, sh)) > reach) faults.push(`${v} ${mv} @${t.toFixed(2)}: an arm ${len(sub(h, sh)).toFixed(1)}`);
        for (const [a, b, L] of [[s.hipL, s.kneeL, B.thigh], [s.kneeL, s.ankleL, B.shank], [s.hipR, s.kneeR, B.thigh], [s.kneeR, s.ankleR, B.shank]] as const) if (Math.abs(len(sub(a, b)) - L) > 0.05) faults.push(`${v} ${mv} @${t.toFixed(2)}: a leg's bone ${len(sub(a, b)).toFixed(1)}, not ${L.toFixed(1)}`);
        const now: Record<string, V3> = { toeL: s.toeL, toeR: s.toeR };
        for (const k of ['toeL', 'toeR', 'heelL', 'heelR', 'kneeL', 'kneeR', 'handL', 'handR'] as const) if (s[k][2] < -0.35) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${k} ${s[k][2].toFixed(1)} in the floor`);
        // (a toe down in two frames running has not slid; dragged on his toes as he gathers his feet, he is let slide)
        if (was && !(mv === 'scene' && t > S.FEET && t < S.HAUL_AT + 0.05)) for (const k of ['toeL', 'toeR']) if (was[k][2] < 0.15 && now[k][2] < 0.15) { const d = Math.hypot(now[k][0] - was[k][0], now[k][1] - was[k][1]); if (d > 1.2) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${k} slid ${d.toFixed(1)}`); }
        was = now;
      }
    }
  }
  none(faults);
});

test('3. his chains their true length in every frame, and straight from his fists to the rings through the haul', () => {
  const faults: string[] = [];
  const line = (r: readonly V3[], n = r.length - 1): number => r.slice(1, n + 1).reduce((a, q, i) => a + len(sub(q, r[i])), 0);
  const ballLong = line((FIGHT.stand.ropes as (t: number) => Record<string, readonly V3[]>)(0).ball);
  for (const v of VIEWS) {
    const { mob, ropesAt } = S.chainedEntrance(v);
    for (const [mv, long] of MOVES) for (const t of frames(long)) {
      const r = ropesAt(mv, t);
      // (a chain folds, and is never longer than it is)
      for (const [n, L] of [['L', S.WRIST_LONG], ['R', S.WRIST_LONG], ['ball', ballLong]] as const) if (line(r[n]) > L * 1.03) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${n} ${line(r[n]).toFixed(1)} long, not ${L.toFixed(1)}`);
      if (mv === 'settle' || (mv === 'scene' && t > S.GO)) continue;
      const s = skeletonAt(mob, mv, t);
      for (const n of ['L', 'R'] as const) {
        const ring = P.ringOf(n, S.leanAt(n, mv === 'idle' ? 0 : t));
        const gap = len(sub(ring, cuffOf(s, n)));
        // (ten links as he hangs; hauled, as many as lie between, a straight line, and never more than there are)
        const held = S.WRIST_LONG / 2;
        if (mv === 'idle' || t <= S.HAUL_AT) { if (gap < held * 0.9) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${n} slack: ${gap.toFixed(1)} of ${held.toFixed(1)}`); }
        else if (gap > S.WRIST_LONG * 0.99) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${n} ${gap.toFixed(1)} to its ring, its chain ${S.WRIST_LONG.toFixed(1)}`);
        const before = gap - 6;
        for (const q of r[n]) { const c = cuffOf(s, n); const u = sub(q, c); const w = mul(sub(ring, c), 1 / gap); const k = dot(u, w); if (mv === 'scene' && t > S.HAUL_AT && k > 0 && k < before && r[n].indexOf(q) * (S.WRIST_LONG / 20) < before && len(sub(u, mul(w, k))) > 1.5) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${n} not straight`); }
        if (r[n].every((q, i) => i === 0 || len(sub(q, ring)) > 3.2)) faults.push(`${v} ${mv} @${t.toFixed(2)}: ${n} off its ring`);
      }
    }
  }
  none(faults);
});

test('4. on his feet; his head to the hero and still for his line; his waiting goes round', () => {
  for (const v of VIEWS) {
    const { mob, ropesAt } = S.chainedEntrance(v);
    for (const t of frames(S.SCENE_LONG)) {
      const s = skeletonAt(mob, 'scene', t);
      assert.ok(Math.min(s.handL[2], s.handR[2]) > 45, `${v} @${t.toFixed(2)}: a hand ${Math.min(s.handL[2], s.handR[2]).toFixed(0)} off the floor`);
      assert.ok(Math.min(s.kneeL[2], s.kneeR[2]) > 12, `${v} @${t.toFixed(2)}: a knee near the floor`);
    }
    // (he comes to his last picture before he speaks, and it is held)
    const [a, b] = [skeletonAt(mob, 'scene', S.RISEN + 0.03), skeletonAt(mob, 'scene', S.SCENE_LONG)];
    assert.ok(len(sub(a.head, b.head)) < 0.6, `${v}: his head moves as he begins to speak`);
    const way = (Math.atan2(b.face[0][1], b.face[0][0]) * 180) / Math.PI;
    assert.ok(P.awayOf(v) * way > 25, `${v}: his face ${way.toFixed(0)} degrees round, not to the hero`);
    const [r0, r1] = [ropesAt('idle', 0), ropesAt('idle', S.WAIT_LONG)];
    for (const n of ['L', 'R', 'ball'] as const) r0[n].forEach((q, i) => assert.ok(len(sub(q, r1[n][i])) < 0.5, `${v}: his waiting does not close (${n} ${i})`));
  }
});

test('5a. from the rip his fists go straight up from his chest, one path, and stay up to the end of the great pose; the pose a V, 45 to 60 degrees up, held by the crash', () => {
  for (const v of VIEWS) for (const t of frames(S.ROAR_END).filter((q) => q >= S.GO)) {
    if (t < S.GO + 0.12) {
      const [a, b] = [t, t + 1 / 30].map((q) => skeletonAt(S.chainedEntrance(v).mob, 'scene', q));
      assert.ok(b.handL[2] > a.handL[2] + 2 && b.handR[2] > a.handR[2] + 2 && Math.min(a.handL[2], a.handR[2]) > 105, `${v} @${t.toFixed(2)}: his fists not going up`);
      continue;
    }
    const s = skeletonAt(S.chainedEntrance(v).mob, 'scene', t);
    for (const [h, sh] of [[s.handL, s.shoulderL], [s.handR, s.shoulderR]] as const) {
      const d = sub(h, sh);
      const up = (Math.asin(d[2] / len(d)) * 180) / Math.PI;
      assert.ok(d[2] > 20, `${v} @${t.toFixed(2)}: a hand ${d[2].toFixed(0)} over its shoulder`);
      if (t >= S.ROAR + 0.01) assert.ok(up >= 45 && up <= 60, `${v} @${t.toFixed(2)}: a fist ${up.toFixed(0)} degrees up`);
    }
  }
  assert.ok(S.ROAR <= S.CRASH_AT && S.ROAR_END - S.ROAR >= 0.45);
});

test('5b. HE HAULS DOWN, as tall as he can be: each fist dragged to its shoulder in its own heave, that shoulder dropped, both to his chest in the third; elbows out wide; never low; heels up at the last', () => {
  for (const v of VIEWS) {
    const { mob } = S.chainedEntrance(v);
    const at = (t: number): ReturnType<typeof skeletonAt> => skeletonAt(mob, 'scene', t);
    const stood = at(S.SCENE_LONG).head[2];
    for (const t of frames(S.GO).filter((q) => q >= S.HAUL_AT)) {
      const s = at(t);
      assert.ok(s.head[2] > stood * 0.84, `${v} @${t.toFixed(2)}: his head ${s.head[2].toFixed(0)}, standing ${stood.toFixed(0)}`);
      assert.ok(Math.min(s.handL[2] - s.pelvis[2], s.handR[2] - s.pelvis[2]) > 28, `${v} @${t.toFixed(2)}: a fist near his hips`);
      for (const n of ['L', 'R'] as const) assert.ok(S.leanAt(n, t).crack <= 1);
    }
    // (left, then right: that shoulder the lower by a hand, its fist by it, its pillar jerked and the other's not yet)
    const [l, r, g] = [at(S.JERKS[0] + 0.13), at(S.JERKS[1] + 0.13), at(S.GO)];
    assert.ok(l.shoulderR[2] - l.shoulderL[2] > 10 && l.handL[2] - l.shoulderL[2] < 10 && l.handR[2] - l.shoulderR[2] > 18, `${v}: the left heave`);
    assert.ok(r.shoulderL[2] - r.shoulderR[2] > 10 && r.handR[2] - r.shoulderR[2] < 10, `${v}: the right heave`);
    assert.ok(S.leanAt('L', S.JERKS[0] + 0.13).fwd > 4 && S.leanAt('R', S.JERKS[0] + 0.13).fwd < 0.5 && S.leanAt('R', S.JERKS[1] + 0.13).fwd > 4);
    // (both: his fists under his shoulders, his elbows wide of them, his heels off the floor)
    for (const [h, sh, e, n] of [[g.handL, g.shoulderL, g.elbowL, 1], [g.handR, g.shoulderR, g.elbowR, -1]] as const) assert.ok(h[2] < sh[2] - 10 && n * (e[1] - h[1]) > 18, `${v}: both`);
    assert.ok(Math.min(g.heelL[2], g.heelR[2]) > 6, `${v}: his heels ${g.heelL[2].toFixed(0)} ${g.heelR[2].toFixed(0)}`);
    assert.ok(S.leanAt('L', S.GO).bend > 8 && S.leanAt('R', S.GO).bend > 8);
  }
});

test('5. nothing of the pillars through him; what is left lies low', () => {
  const faults: string[] = [];
  const near = (p: V3, a: V3, b: V3): number => {
    const ab = sub(b, a);
    const L2 = dot(ab, ab);
    const k = L2 > 1e-9 ? Math.max(0, Math.min(1, dot(sub(p, a), ab) / L2)) : 0;
    return len(sub(p, add(a, mul(ab, k))));
  };
  for (const v of VIEWS) {
    const { mob } = S.chainedEntrance(v);
    for (const t of frames(S.GO + P.BROKEN)) {
      const s = skeletonAt(mob, 'scene', t);
      const { limbs, lumps } = lookSolids(s);
      const his = [...limbs.map((l) => ({ name: l.name, a: l.a, b: l.b, r: l.r })), ...lumps.map((o) => ({ name: o.name, a: o.c, b: o.c, r: Math.max(...o.h) * 0.8 }))];
      for (const side of ['L', 'R'] as const) for (let i = 0; i < 7; i++) {
        const { c, u } = P.pieceAt(v, side, i, Math.max(0, t - S.GO), S.leanAt(side, Math.min(t, S.GO)));
        const h = i < 5 ? P.PILLAR.drum / 2 : 10;
        const r = i < 5 ? P.PILLAR.r : 10;
        for (const x of his) for (const k of [-1, -0.5, 0, 0.5, 1]) {
          const d = near(add(c, mul(u, h * k * 0.8)), x.a, x.b) - r - x.r;
          if (d < 0) faults.push(`${v} @${t.toFixed(2)}: piece ${i} of ${side} ${(-d).toFixed(1)} into his ${x.name}`);
        }
      }
    }
  }
  none(faults);
});

const boxOf = (p: Px): { px: Px; x: number; y: number } => {
  let [x0, y0, x1, y1] = [p.w, p.h, -1, -1];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.d[(y * p.w + x) * 4 + 3]) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
  return { px: p.crop(x0, y0, x1 - x0 + 1, y1 - y0 + 1), x: x0, y: y0 };
};
test("6. his last picture is his fight's stand's first", () => {
  for (const v of VIEWS) {
    const { mob, dots } = S.chainedEntrance(v);
    const can = sideCanvas(mob, v);
    const a = boxOf(paintMobOn(mob, 'settle', S.SETTLE_LONG, P.sceneStage(v, can)).px);
    const b = boxOf(paintMobOn(FIGHT, 'stand', 0, sideStage(FIGHT, v)).px);
    let off = 0;
    let n = 0;
    for (let y = 0; y < b.px.h; y++) for (let x = 0; x < b.px.w; x++) {
      const i = (y * b.px.w + x) * 4;
      const [u, w] = [x + b.x + dots[0] - a.x, y + b.y + dots[1] - a.y];
      const j = u >= 0 && w >= 0 && u < a.px.w && w < a.px.h ? (w * a.px.w + u) * 4 : -1;
      if (b.px.d[i + 3]) n++;
      if (j < 0 ? b.px.d[i + 3] : [0, 1, 2, 3].some((k) => a.px.d[j + k] !== b.px.d[i + k])) off++;
    }
    // (rounding along his edges, no more: his bones are his stand's to a sixth of a dot; and the bake lays the stand's own picture last)
    assert.ok(off <= n * 0.1, `${v}: ${off} of ${n} dots differ`);
  }
});

test('7. nothing cyan, nothing cut off; the baked files and the times are these', () => {
  for (const v of VIEWS) {
    const { mob, shift } = S.chainedEntrance(v);
    const can = sideCanvas(mob, v);
    assert.ok(can.w === canvasOf(mob).w);
    for (const [mv, t] of [['idle', 0], ['scene', 0.4], ['scene', 1.9], ['scene', 2.0], ['scene', 2.1], ['scene', 2.4], ['scene', 2.9], ['scene', 3.4], ['settle', 0.3]] as const) {
      const p = paintMobOn(mob, mv, t, P.sceneStage(v, can)).px;
      const b = boxOf(p);
      assert.ok(b.x > 0 && b.y > 0 && b.x + b.px.w < p.w && b.y + b.px.h < p.h, `${v} ${mv} @${t}: cut off`);
      for (let i = 0; i < p.d.length; i += 4) assert.ok(!(p.d[i + 3] && p.d[i + 2] > 170 && p.d[i + 1] > 170 && p.d[i] < 110), `${v} ${mv} @${t}: cyan`);
    }
    const J = JSON.parse(fs.readFileSync(`godot/assets/monsters/chained_entrance_${v}.json`, 'utf8')) as { lens: number[][]; shift: { fwd: number; left: number } };
    assert.equal(J.lens[0].join(','), [16, Math.round(S.STRODE * 30), Math.round((S.SCENE_LONG - S.STRODE) * 30) + 1, Math.round(S.SETTLE_LONG * 30) + 1].join(','), 'baked lists');
    assert.ok(Math.abs(J.shift.fwd - shift.fwd) + Math.abs(J.shift.left - shift.left) < 1e-6, 'baked shift');
  }
  const gd = fs.readFileSync('godot/scripts/chained_entrance_times.gd', 'utf8');
  for (const [k, n] of [['FEET', S.FEET], ['HAUL', S.HAUL_AT], ['GO', S.GO], ['CRASH', S.CRASH_AT], ['STRODE', S.STRODE], ['ROAR', S.ROAR], ['ROAR_END', S.ROAR_END], ['RISEN', S.RISEN], ['SCENE', S.SCENE_LONG], ['VOICE', S.VOICE], ['SETTLE', S.SETTLE_LONG]] as const) {
    const m = new RegExp(`const ${k} := ([\\d.]+)`).exec(gd);
    assert.ok(m && Math.abs(Number(m[1]) - n) < 1e-5, `times: ${k}`);
  }
});
