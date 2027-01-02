// WHETHER HIS CLOAK EVER PASSES BEFORE HIM:      npx tsx tools/first/ranger_cloak_check.ts [names] [--all: a line for each side]
//   every picture of every move from all eight sides, painted with the cloak and without it: how many dots of his head and hat, of his bow (its string, its arrow, the hand and the arm that hold it) and, from
//   the sides his chest is seen from, of his chest the cloak hides; and how many dots any of it hangs out before the shoulder it hangs from. Seen from behind it hangs over his back, as it must: there only his head and his bow are counted.
import { LISTS, listShown, paintShown } from '../../src/art/first/ranger_shown';
import { RF_SIDES } from '../../src/art/first/ranger_bones';
import { dot, norm, sub } from '../../src/art/skeleton';
const A = process.argv.slice(2), all = A.includes('--all'), only = A.filter((a) => !a.startsWith('--')), seen = new Map<unknown, true>();
const KINDS: [string, RegExp][] = [['head', /^(face|ear|hair|tash|brim|band|crown)/], ['bow', /^(bow|horn|string|arrow|palmL|fingerL|thumbL|bracerL|sleeveL)/], ['chest', /^(jerkin|shirt|lapel|baldric|strap|belt|buckle)/]];
let worst = 0;
for (const l of LISTS.filter((q) => !only.length || only.some((o) => q.name === o || (o.endsWith('*') && q.name.startsWith(o.slice(0, -1)))))) {
  const most: Record<string, [number, string]> = { head: [0, ''], bow: [0, ''], chest: [0, ''] }, by = new Map<string, number>(); let pics = 0, bad = 0, ahead = 0, aheadAt = '';
  listShown(l.name).forEach((p, i) => {
    if (l.twos !== undefined && i > l.twos && (i - l.twos) % 2) return;
    // (and in his own room: how far any of it hangs out before the shoulder it hangs from, where he looks and where his chest looks)
    for (const [n, v] of [['ahead of where he looks', p.s.face[0]], ['before his chest', p.s.upper[0]]] as const) if (Math.hypot(v[0], v[1]) > 0.75 && p.around.cloth) { const w = norm([v[0], v[1], 0]), c = p.around.cloth[0]; for (let r = 1; r < c.length; r++) c[r].forEach((q, j) => { const d = dot(sub(q, c[0][j]), w); if (d > ahead) { ahead = d; aheadAt = `${n}, ${i}`; } }); }
    for (const side of RF_SIDES) {
      const on = paintShown(p, side), off = paintShown({ ...p, around: { ...p.around, bare: true } }, side), eye = on.cam.eye, before = dot(eye, p.s.upper[0]) > 0.45, a = on.drawn, b = off.drawn, n: Record<string, number> = { head: 0, bow: 0, chest: 0 };
      for (let o = 0; o < a.part.length; o++) {
        if (a.part[o] < 0 || b.part[o] < 0 || a.names[a.part[o]] !== 'cloak') continue;
        const under = b.names[b.part[o]], k = KINDS.find(([, r]) => r.test(under));
        if (k && (k[0] !== 'chest' || before)) n[k[0]]++;
      }
      pics++; if (n.head > 2 || n.chest > 12 || n.bow > 12) bad++;
      for (const k of Object.keys(n)) { if (n[k] > most[k][0]) most[k] = [n[k], `${side} ${i}`]; if (all && n[k] > 2) by.set(`${side} ${k}`, Math.max(by.get(`${side} ${k}`) ?? 0, n[k])); }
    }
  });
  worst = Math.max(worst, bad);
  console.log(`${l.name}: out before him ${ahead.toFixed(1)}${aheadAt ? ` (${aheadAt})` : ''}; ${bad} of ${pics} with too much hidden; most hidden: ${Object.entries(most).map(([k, v]) => `${k} ${v[0]}${v[0] ? ` (${v[1]})` : ''}`).join(', ')}${all ? `\n    ${[...by].map(([k, v]) => `${k} ${v}`).join('; ')}` : ''}`);
}
void seen;
