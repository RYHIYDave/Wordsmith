// THE GIANT AMALGAMATION IN TILES (what its rules must fit):  npx tsx tools/amalgam_giant_measure.ts
import * as G from '../src/art/amalgam_giant';
const T = 39.19;
const of = (P: G.AgPose, name: RegExp): string => {
  const b = G.solidOf(P), names = b.partNames();
  let f0 = 1e9, f1 = -1e9, l0 = 1e9, l1 = -1e9, top = 0;
  for (const t of b.tris) if (name.test(names[t.g])) for (const p of t.p) { f0 = Math.min(f0, p[0]); f1 = Math.max(f1, p[0]); l0 = Math.min(l0, p[1]); l1 = Math.max(l1, p[1]); top = Math.max(top, p[2]); }
  const q = (v: number): string => (v / T).toFixed(2);
  return `forward ${q(f0)} to ${q(f1)}, sideways ${q(l0)} to ${q(l1)}, up to ${top.toFixed(0)} dots`;
};
for (const [n, P] of Object.entries({ STANDS: G.STANDS, CROWN: G.CROWN, FAN: G.FAN, SLAM: G.SLAM, DEVOUR: G.DEVOUR })) {
  console.log(`${n}\n  trunk   ${of(P, /^(b|core|bl|cg)/)}\n  mouth   ${of(P, /^j\d/)}\n  front hands ${of(P, /^front[LR]h/)}\n  hind hands  ${of(P, /^hind[LR]h/)}${P.shot ? `\n  shot arms   ${of(P, /^x\d+h/)}` : ''}`);
}
