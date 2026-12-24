// THE MOUNTAIN'S SMALL ONES, THEIR BLOWS MEASURED off the drawn solids: how far the striking part draws back, how far and how fast it goes to the game's moment, beside
// today's. node --import tsx tools/mountain_force.ts     (dots; 39.2 to a tile; the middle of all that stands in front)
import { ALL } from '../src/art/mountain_all';
import { X } from '../src/art/mountain_solid';
import type { Body } from '../src/art/mountain_solid';
import { RB_CLIPS, poseAt as rb } from '../src/art/rubbling2_moves';
import { LC_CLIPS, poseAt as lc } from '../src/art/leech2_moves';
import { jawsOf, leapPose } from '../src/art/action_f9_pinewood';
import { WF_CLIPS, poseAt as wf } from '../src/art/wolf2_moves';
const thin = new Set<number>([X.mist, X.haze, X.water, X.eye, X.ember].map(Number));
/** The foremost tenth of it: where that is. */
const fore = (o: Body): [number, number] => { const p = o.tris.filter((t) => !thin.has(Number(t.m))).flatMap((t) => t.p).sort((a, b) => b[0] - a[0]).slice(0, 40); return [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[2], 0) / p.length]; };
const say = (who: string, hit: number, at: (f: number) => [number, number]): void => {
  const P = Array.from({ length: hit + 1 }, (_, f) => at(f)), step = (i: number): number => Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), back = Math.min(...P.map((p) => p[0]));
  let from = hit; while (from > 1 && step(from) > 1.5) from--;
  console.log(`${who.padEnd(24)} drawn back ${(P[0][0] - back).toFixed(1)}, then ${Math.hypot(P[hit][0] - P[from][0], P[hit][1] - P[from][1]).toFixed(1)} dots to the blow, its fastest picture ${Math.max(...P.slice(1).map((_, i) => step(i + 1))).toFixed(1)}`);
};
const was = (f: number, a: number): number => f / 30 + a * 0;
say('rubbling, new', 13, (f) => fore(ALL.rubbling.attack.draw(f, 0)));
say('rubbling, today', 13, (f) => { const q = rb(RB_CLIPS.attack, was(f, 0)); return [q.ahead + 12 * Math.cos((q.pitch * Math.PI) / 180), q.height + 12 * Math.sin((q.pitch * Math.PI) / 180)]; });
say('leech, new', 19, (f) => fore(ALL.leech.attack.draw(f, 0)));
say('leech, today', 19, (f) => { const p = lc(LC_CLIPS.attack, was(f, 0)).spine; const e = p[p.length - 1]; return [e[0], e[2]]; });
// (the wolf as picked is painted whole, at October's poses: its jaws)
say('wolf, new', 19, (f) => { const p = jawsOf(leapPose(f / 30)); return [p[0], p[2]]; });
say('wolf, today', 19, (f) => { const q = wf(WF_CLIPS.attack, was(f, 0)); return [q.ahead + 24 * (1 + q.stretch * 0.15), 28 + q.lift + 20 * Math.sin((q.neck * Math.PI) / 180) - q.crouch * 5]; });
say('vulture, new', 21, (f) => fore(ALL.vulture.attack.draw(f, 0)));
