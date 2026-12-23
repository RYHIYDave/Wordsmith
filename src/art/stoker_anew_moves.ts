import { spadeOf } from './stoker_anew';
import type { SaFrame } from './stoker_anew';
import { stokerBonesOf, stokerNumbersAt, heatAt, doorAt } from './stoker_moves';
export function frameAt(mv: string, t: number): SaFrame {
  const s = stokerBonesOf(mv as never, t), v = stokerNumbersAt(mv as never, t), d = doorAt(mv, t);
  return { s, t, x: { heat: heatAt(mv, t) - 0.05, doorL: d, doorR: d, spade: spadeOf(s.handR, s.point, [v.fx, v.fy, v.fz], v.hold), left: 0, load: 0, hot: 0, gold: 0, gout: 0, reach: 0, scrape: 0, burst: null, smoke: 0.7, over: 0, smear: [], drag: [0, 0, 0], sway: [0, 0, 0] } };
}
