// THE CENTIPEDE MEASURED, every frame (art/centipede.ts): its bones' lengths, its joints' angles, its feet, its bite on the target.
// A table to read while it is made; tests/centipede.test.ts holds it to its limits. Nothing of the game imports it.
//   npx tsx tools/centipede_measure.ts
import { CP_STAND, CP_STRIKE, TARGET, biteOf, legAngles, measure, standPose, strikePose } from '../src/art/centipede';

const D = 180 / Math.PI;
const f1 = (v: number): string => v.toFixed(1);
for (const [w, f, n, fps] of [
  ['stand', standPose, CP_STAND.frames, CP_STAND.fps],
  ['attack', strikePose, Math.round(CP_STRIKE.long * CP_STRIKE.fps) + 1, CP_STRIKE.fps],
] as const) {
  let last: ReturnType<typeof f> | null = null;
  for (let i = 0; i < n; i++) {
    const t = i / fps;
    const P = f(t);
    const m = measure(P);
    let worst = 0;
    m.legs.forEach((l, k) => {
      if (l.short > m.legs[worst].short) worst = k;
    });
    const ang = m.legs.map(legAngles);
    const kn = ang.map((a) => a.knee * D);
    const th = ang.map((a) => a.thigh * D);
    const b = biteOf(P);
    const head = m.joints[0];
    const miss = Math.hypot(b[0] - TARGET[0], b[1] - TARGET[1], b[2] - TARGET[2]);
    // (a foot planted in this frame and the last must not have moved)
    let slid = 0;
    if (last) P.feet.forEach((p, k) => {
      if (P.planted[k] && last!.planted[k]) slid = Math.max(slid, Math.hypot(p[0] - last!.feet[k][0], p[1] - last!.feet[k][1]));
    });
    last = P;
    const lowZ = Math.min(...m.legs.map((l) => Math.min(l.knee[2], l.ankle[2], l.toe[2])), ...m.joints.map((j) => j[2]));
    console.log(
      `${w} ${String(i).padStart(2)} t=${t.toFixed(3)} short=${m.legs[worst].short.toFixed(2)}@${worst} knee=${f1(Math.min(...kn))}..${f1(Math.max(...kn))} thigh=${f1(Math.min(...th))}..${f1(Math.max(...th))} yawB=${f1(Math.max(...m.yawBends) * D)} pitchB=${f1(Math.max(...m.pitchBends) * D)} slid=${slid.toFixed(2)} low=${f1(lowZ)} head=${head.map(f1).join(',')} bite=${b.map(f1).join(',')} miss=${f1(miss)}`,
    );
  }
}
