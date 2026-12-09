// THE CENTIPEDE MEASURED, every frame (art/centipede.ts): its bones' lengths, its joints' angles, its feet, its bite on the target.
// A table to read while it is made; tests/centipede.test.ts holds it to its limits. Nothing of the game imports it.
//   node node_modules/tsx/dist/cli.mjs tools/centipede_measure.ts [list: stand walk attack reel die leap] [side 0-3] [low]
//   (`low`: also how far below the rock its sculpture reaches, slower)
import { CP_LISTS, LIMITS, SCALE, TARGET, biteOf, fpsOf, groundOf, legAngles, measure, poseOf, sculptCentipede } from '../src/art/centipede';
import { primLow } from '../src/dev/sculpt';

const D = 180 / Math.PI;
const f1 = (v: number): string => v.toFixed(1);
const which = process.argv[2] ?? 'attack';
const side = Number(process.argv[3] ?? 0);
const low = process.argv[4] === 'low';
const n = (CP_LISTS.find((l) => l.name === (which === 'stand' ? 'idle' : which))?.frames ?? 16) + (which === 'walk' || which === 'stand' ? 1 : 0);
const fps = fpsOf(which === 'stand' ? 'idle' : which);
let last: ReturnType<typeof poseOf> | null = null;
let lastT = 0;
for (let i = 0; i < n; i++) {
  const t = i / fps;
  const P = poseOf(which, t, side);
  const m = measure(P);
  let worst = 0;
  m.legs.forEach((l, k) => {
    if (l.short > m.legs[worst].short) worst = k;
  });
  const ang = m.legs.map(legAngles);
  const kn = ang.map((a) => a.knee * D);
  const th = ang.map((a) => a.thigh * D);
  const under = m.legs.filter((b) => {
    const w = (p: number[]): number => p[0] * b.up[0] + p[1] * b.up[1] + p[2] * b.up[2];
    return w(b.knee) < Math.min(w(b.hip), w(b.ankle)) - 1e-6;
  }).length;
  const b = biteOf(P);
  const head = m.joints[0];
  const miss = Math.hypot(b[0] - TARGET[0], b[1] - TARGET[1], b[2] - TARGET[2]);
  // (a foot planted in this frame and the last must have moved only as the rock under it has)
  let slid = 0;
  const g = groundOf(which, t) - groundOf(which, lastT);
  if (last) P.feet.forEach((p, k) => {
    if (P.planted[k] && last!.planted[k]) slid = Math.max(slid, Math.hypot(p[0] - last!.feet[k][0] - g, p[1] - last!.feet[k][1]));
  });
  last = P;
  lastT = t;
  const feetZ = Math.min(...P.feet.map((f) => f[2]));
  const bad = (v: number, a: number, z: number): string => (v < a - 1e-6 || v > z + 1e-6 ? '!' : '');
  const lowS = low ? ` sculpt=${f1(Math.min(...sculptCentipede(P).sc.prims.map(primLow)) / SCALE)}` : '';
  console.log(
    `${which} ${String(i).padStart(2)} t=${t.toFixed(3)} short=${m.legs[worst].short.toFixed(2)}@${worst} knee=${f1(Math.min(...kn))}..${f1(Math.max(...kn))}${bad(Math.min(...kn), LIMITS.kneeMin * D, 999)}${bad(Math.max(...kn), 0, LIMITS.kneeMax * D)} thigh=${f1(Math.min(...th))}..${f1(Math.max(...th))}${bad(Math.min(...th), LIMITS.thighMin * D, 999)}${bad(Math.max(...th), -999, LIMITS.thighMax * D)} under=${under} bend=${f1(Math.max(...m.bends) * D)}@${m.bends.indexOf(Math.max(...m.bends))} slid=${slid.toFixed(2)} planted=${P.planted.filter(Boolean).length} feetZ=${f1(feetZ)}${lowS} head=${head.map(f1).join(',')} miss=${f1(miss)}`,
  );
}
