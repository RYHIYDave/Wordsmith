// EVERYTHING OF THE TEMPLAR THAT COULD PASS THROUGH SOMETHING ELSE OF HER, MEASURED IN EVERY FRAME (heroes6, 18 Dec 2026).
// His rulebook's Heroes 6, “Arms never pass through clothing or the body, in any frame”; and his word of 18 Dec on two other
// heroes' clipping that the old measuring let through: “One of your most broken rules”. So: points all over the skin of each
// thing that moves on her (her forearms and hands, the sleeves' rolls, the censer and its chain, each boot), and how deep
// the deepest of them lies inside what it must not enter (her body and clothes, the other leg's boot, the veil), every frame
// of her stance, walk and run, from the figure itself (it is the same from in front and from behind: truly turned).
//   npx tsx tools/heroes6_templar_pierce.ts [idle,walk,run]
import { add, mul } from '../src/art/skeleton';
import type { V3 } from '../src/art/skeleton';
import { primDist } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import { LONG, matronAt } from '../src/dev/matron_moves';
import type { MMove } from '../src/dev/matron_moves';

/** Points over a solid's skin. */
export function skinOf(p: Prim): V3[] {
  const pts: V3[] = [];
  const dirs: V3[] = [];
  for (let i = 0; i < 10; i++) for (let k = 0; k < 16; k++) {
    const b = ((i + 0.5) / 10) * Math.PI - Math.PI / 2;
    const a = (k / 16) * Math.PI * 2;
    dirs.push([Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]);
  }
  if (p.k === 'cone') {
    const ax: V3 = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const c = add(p.a, mul(ax, t));
      const r = p.ra + (p.rb - p.ra) * t;
      for (const d of dirs) pts.push(add(c, mul(d, r)));
    }
  } else if (p.k === 'ell' || p.k === 'box') {
    for (const d of dirs) pts.push(add(p.c, add(mul(p.axes[0], d[0]), add(mul(p.axes[1], d[1]), mul(p.axes[2], d[2])))));
  }
  // (only what is truly on its own skin: a point of a rod's ring that is inside the rod's own length elsewhere is dropped)
  return pts.filter((q) => primDist(p, q) > -0.05 && (!p.cuts || p.cuts.every((c) => q[0] * c.n[0] + q[1] * c.n[1] + q[2] * c.n[2] <= c.o)));
}

/** In by more than this counts (a hair, for the points' spacing). */
export const IN = 0.05;

const BODY = new Set(['torso', 'hips', 'legL', 'legR', 'skirtBack', 'head', 'veil']);
const HAND = new Set(['fore', 'foreBulge', 'wrist', 'wrap', 'fist', 'fingers', 'knuckle', 'thumb', 'palm', 'finger']);
const BOOTS = new Set(['laced', 'foot', 'sole']);

interface Pair { name: string; mover: (p: Prim) => boolean; into: (p: Prim, m: Prim) => boolean }
export const PAIRS: Pair[] = [
  { name: 'her forearms and hands into her body or clothes', mover: (p) => p.piece.startsWith('arm') && HAND.has(p.tag ?? ''), into: (p) => BODY.has(p.piece) },
  { name: 'her sleeves\' rolls into her body or clothes', mover: (p) => p.piece.startsWith('arm') && p.tag === 'roll', into: (p) => BODY.has(p.piece) && p.piece !== 'torso' },
  { name: 'her arms into the veil', mover: (p) => p.piece.startsWith('arm'), into: (p) => p.piece === 'veil' },
  { name: 'the censer and its chain into her body, clothes or arms', mover: (p) => p.piece === 'censer' || (p.piece === 'chain' && p.tag !== 'ring'), into: (p) => BODY.has(p.piece) || ((p.piece === 'armL' || p.piece === 'armR') && !HAND.has(p.tag ?? '')) },
  { name: 'a boot into the other leg (its boot or skirt)', mover: (p) => p.piece.startsWith('leg') && BOOTS.has(p.tag ?? ''), into: (p, m) => p.piece.startsWith('leg') && p.piece !== m.piece },
];

export function pierce(m: MMove): { name: string; deepest: number; at: number; frames: number[] }[] {
  const res = PAIRS.map((pr) => ({ name: pr.name, deepest: Infinity, at: -1, frames: [] as number[] }));
  // (and the holy smoke's trail, a line through the air: never into her)
  const smoke = { name: 'the holy smoke into her body, clothes or arms', deepest: Infinity, at: -1, frames: [] as number[] };
  res.push(smoke);
  for (let f = 0; f < LONG[m]; f++) {
    const fig = matronAt(m, f);
    const all = fig.sc.prims.filter((p) => !p.carve);
    PAIRS.forEach((pr, i) => {
      let worst = Infinity;
      for (const mv of all.filter(pr.mover)) {
        const into = all.filter((p) => p !== mv && pr.into(p, mv));
        for (const q of skinOf(mv)) for (const b of into) worst = Math.min(worst, primDist(b, q));
      }
      if (worst < res[i].deepest) { res[i].deepest = worst; res[i].at = f; }
      if (worst < -IN) res[i].frames.push(f);
    });
    const sm = fig.more?.smoke ?? [];
    const body = all.filter((p) => BODY.has(p.piece) || p.piece === 'armL' || p.piece.startsWith('armR'));
    let sw = Infinity;
    for (let i = 0; i + 1 < sm.length; i++) for (let k = 0; k < 6; k++) {
      const q = add(sm[i], mul([sm[i + 1][0] - sm[i][0], sm[i + 1][1] - sm[i][1], sm[i + 1][2] - sm[i][2]], k / 6));
      for (const b of body) sw = Math.min(sw, primDist(b, q));
    }
    if (sw < smoke.deepest) { smoke.deepest = sw; smoke.at = f; }
    if (sw < -IN) smoke.frames.push(f);
  }
  return res;
}

if (process.argv[1]?.endsWith('heroes6_templar_pierce.ts')) {
  for (const m of (process.argv[2] ?? 'idle,walk,run').split(',') as MMove[]) {
    console.log(`${m} (${LONG[m]} frames):`);
    for (const r of pierce(m)) console.log(`  ${r.name}: deepest ${r.deepest.toFixed(2)} (frame ${r.at}); ${r.frames.length} frames in by more than ${IN}${r.frames.length ? ': ' + r.frames.join(',') : ''}`);
  }
}
