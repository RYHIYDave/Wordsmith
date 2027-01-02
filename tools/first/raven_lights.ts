// THE LIGHT OF HER SWEEPS, MEASURED: npx tsx tools/first/raven_lights.ts [move ...]: in every picture it hangs on the blade, from all eight sides: how many of its dots lie ahead of the blade's point, in the hollow of the blade, and how far outside
// the outer half of its back (from the point to the middle) it reaches at most. (What lies under the steel is not counted.)
import { CANVAS, bladeEdges } from '../../src/art/first/raven';
import { boneAt } from '../../src/art/first/raven_moves';
import { CUTS, HANGS, strokeOf } from '../../src/art/first/raven_stroke';
import { camera } from '../../src/art/first/assassin_paint';
const SPIN = { front: 0, toward: -45, frontL: -90, sideL: -135, backL: 180, away: 135, back: 90, side: 45 };
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['tap1', 'tap2', 'tap3', 'big_go'], none = { z: new Float32Array(CANVAS.w * CANVAS.h), d: new Uint8Array(CANVAS.w * CANVAS.h * 4), near: (): number => 0, steel: () => false };
for (const m of names) {
  const cut = CUTS[m], last = m === 'big_go' ? cut[1] : cut[1] + HANGS; let bad = 0;
  const line: string[] = [];
  for (let i = cut[0]; i <= last; i++) for (const [side, spin] of Object.entries(SPIN)) {
    const d = strokeOf(m, i, side, () => none as never); if (!d) { line.push(`${i} ${side}: none`); continue; }
    const cam = camera(spin, CANVAS.ax, CANVAS.ay, CANVAS.w, CANVAS.h), e = bladeEdges(boneAt(m, i).s, 48), at = (p: (typeof e.out)[0]): number[] => [...cam.at(p)].slice(0, 2), A = e.out.map(at), B = e.hollow.map(at), tip = A[48], q = A[40], dl = Math.hypot(tip[0] - q[0], tip[1] - q[1]) || 1, dir = [(tip[0] - q[0]) / dl, (tip[1] - q[1]) / dl];
    const within = (P: number[][], x: number, y: number): boolean => { let c = false; for (let j = 0, l = P.length - 1; j < P.length; l = j++) if (P[j][1] > y !== P[l][1] > y && x < ((P[l][0] - P[j][0]) * (y - P[j][1])) / (P[l][1] - P[j][1]) + P[j][0]) c = !c; return c; }, blade = [...A, ...[...B].reverse()];
    let ahead = 0, hollow = 0, outside = 0;
    for (let y = 0; y < CANVAS.h; y++) for (let x = 0; x < CANVAS.w; x++) if (d[(y * CANVAS.w + x) * 4 + 3]) {
      const X = x + 0.5, Y = y + 0.5; if (within(blade, X, Y)) continue;
      const near = [...A, ...B].map((p) => Math.hypot(p[0] - X, p[1] - Y)), l = Math.min(...near), j = near.indexOf(l) % 49;
      if (within(B, X, Y) && l > 1.2) hollow++; else if (j >= 47 && l < 30 && (X - tip[0]) * dir[0] + (Y - tip[1]) * dir[1] > 1) ahead++; else if (j >= 26 && j < 47 && l < 14) outside = Math.max(outside, l);
    }
    if (ahead || hollow || outside > 2.5) { bad++; line.push(`${i} ${side}: ahead ${ahead}, in the hollow ${hollow}, outside ${outside.toFixed(1)}`); }
  }
  console.log(`${m}: ${bad} pictures of ${(last - cut[0] + 1) * 8} not clean${line.length ? `\n  ${line.join('\n  ')}` : ''}`);
}
