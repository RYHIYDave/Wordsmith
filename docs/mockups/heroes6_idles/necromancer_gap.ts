// THE AIR BETWEEN HER BLADE AND HER HEAD (the dispatcher, 18 Dec 2026: at least 2 game pixels on every side, standing and gliding,
// in every picture): her head with its crown drawn alone, and her blade drawn alone, for every picture of her idle and glide on
// each of her eight sides; the smallest gap between them in picture pixels (0: touching; -1: over it). A MOCK-UP'S CHECK.
//
//   npx -y tsx docs/mockups/heroes6_idles/necromancer_gap.ts
import { queenSideFrame, setFootBack, setFootFollow, setGlideOut, setFistOut, setHold, setHabit } from '../../../src/dev/necromancer_idle';
import { QUEEN_ONLY } from '../../../src/dev/sculpt_necromancer';
const SIDES = [['front', 0], ['toward', -45], ['frontL', -90], ['sideL', -135], ['backL', 180], ['away', 135], ['back', 90], ['side', 45]] as const;
const a = process.argv.slice(2).map(Number);
if (a.length > 1) { setFootFollow(a[0]); setFootBack(a[1]); setGlideOut(a[2]); if (a[4]) setFistOut(a[4]); if (a[5]) setHold(a[5]); if (a[6] !== undefined) setHabit(a[6]); }
const step = a[3] || 1;
const HEAD = new Set(['head', 'crown', 'bun']);
const mask = (kind: 'idle' | 'walk', i: number, spin: number, keep: (p: string) => boolean): number[] => {
  QUEEN_ONLY.keep = keep; const d = queenSideFrame(kind, i, spin); QUEEN_ONLY.keep = null;
  const o: number[] = []; for (let y = 0; y < 176; y++) for (let x = 0; x < 176; x++) { const m = d.stuff[y * 176 + x]; if (m >= 0 && m < 1000) o.push(x, y); }; return o;
};
const out: string[] = [];
for (const [nm, spin] of SIDES) {
  const res: string[] = [];
  for (const [kind, n] of [['idle', 90], ['walk', 32]] as const) {
    let worst = 99, at = -1;
    for (let i = 0; i < n; i += step) {
      const head = mask(kind, i, spin, (p) => HEAD.has(p)), blade = mask(kind, i, spin, (p) => p === 'blade');
      let g = 99;
      for (let j = 0; j < blade.length; j += 2) for (let k = 0; k < head.length; k += 2) {
        const dd = Math.max(Math.abs(blade[j] - head[k]), Math.abs(blade[j + 1] - head[k + 1])) - 1; if (dd < g) g = dd; }
      if (g < worst) { worst = g; at = i; }
    }
    res.push(`${kind === 'idle' ? 'standing' : 'gliding'} ${worst} (picture ${at})`);
  }
  out.push(`${nm}: ${res.join(', ')}`);
}
console.log(a.join(' '), '|', out.join(' | '));
