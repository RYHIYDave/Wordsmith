// THE QUEEN OF GLASS IN NUMBERS: how light she is, before and as on the page, over all eight sides standing:  npx tsx tools/gqueen_page_numbers.ts
import { EIGHT_VIEW } from '../src/art/facings_turn';
import { coldEdge, drawQa } from '../src/art/gqueen_anew';
import { frameOf } from '../src/art/gqueen_anew_moves';
import { QF_LOOK, QF_MOVES } from '../src/art/gqueen_fight';
import { edge } from '../src/art/kit';
import { ENEMY_RIM } from '../src/art/mkit';
const LOOKS: Record<string, Parameters<typeof drawQa>[2]> = { 'the page (its painter)': { cells: 8, bright: 0.74, train: false }, 'the game before': { cells: 8, bright: 0.74, train: false, mirrorComb: true, closed: true }, 'the game now': QF_LOOK };
for (const [name, o] of Object.entries(LOOKS)) {
  const L: number[] = [], lilac: number[] = []; let hi = 0;
  for (const v of Object.values(EIGHT_VIEW)) {
    const d = drawQa(frameOf(QF_MOVES.idle, 0), v, o);
    if (name === 'the game before') coldEdge(d.px);
    edge(d.px, ENEMY_RIM);
    let y0 = 1e9, y1 = 0;
    for (let k = 0; k < d.px.d.length; k += 4) if (d.px.d[k + 3] > 200) { const [r, g, b] = [d.px.d[k], d.px.d[k + 1], d.px.d[k + 2]], l = r * 0.299 + g * 0.587 + b * 0.114, y = Math.floor(k / 4 / d.px.w); L.push(l); y0 = Math.min(y0, y); y1 = Math.max(y1, y); lilac.push(b > 90 && r > g + 14 && b > g + 30 ? 1 : 0); }
    hi = Math.max(hi, y1 - y0 + 1);
  }
  L.sort((a, b) => a - b);
  const q = (u: number): string => L[Math.floor(u * (L.length - 1))].toFixed(0), share = (f: (l: number) => boolean): string => ((L.filter(f).length / L.length) * 100).toFixed(0);
  console.log(`${name}: middle ${q(0.5)}, a tenth over ${q(0.9)}; darker than 40: ${share((l) => l < 40)} %; lighter than 150: ${share((l) => l > 150)} %; lilac ${((lilac.reduce((a, b) => a + b, 0) / lilac.length) * 100).toFixed(0)} %; ${hi} dots high, ${(hi / 58).toFixed(2)} hero's heights`);
}
