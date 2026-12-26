// THE RUNES AS REAL STONES: each a piece of the slate the portal's wheel is cut from, broken in its own way, as thick as one's thumb, lit along its upper edge; the
// word's sign (today's, cell for cell the same sign, drawn larger) cut into it, and the word's own light standing in the cut and falling on the stone round it.
// At the dot of the hero on his stand, eighteen across. A melded one is two stones grown together, a notch above and below where they meet, each with its own
// word's mark at its foot. Switch: --itemsplain=1.
import { Px } from '../engine/px';
import { dot } from './items_plain';

/** The sign: `a` its light, `b` the brighter, `c` the brightest; `lo` what stands deepest in the cut. `of`: the two words of a melded one, their colours. */
export interface Sign { map: string; a: string; b: string; c?: string; of?: [string, string] }
export const SIGNS: Record<string, Sign> = {
  power: { a: '#f0444c', b: '#ff9c90', map: `
....bb....
...bbbb...
..aaaaaa..
.aaa..aaa.
.aa....aa.
....bb....
...bbbb...
..aaaaaa..
.aaa..aaa.
.aa....aa.` },
  fire: { a: '#ff7a22', b: '#ffc04a', c: '#fff6c4', map: `
.....a....
....aa....
....aaa...
.a..abaa..
.aa.abba..
.aaabbbaa.
aaabbcbaa.
aabbccbba.
.abbccba..
..abbba...` },
  frost: { a: '#58b0ff', b: '#a8e0ff', c: '#ffffff', map: `
....b....
.a..b..a.
..a.b.a..
...bbb...
bbbbcbbbb
...bbb...
..a.b.a..
.a..b..a.
....b....` },
  lightning: { a: '#ffe23c', b: '#fff8b0', map: `
.....aaa
....aab.
...aab..
..aabbb.
.aabbba.
....ba..
...ba...
..aba...
..aa....
.a......` },
  poison: { a: '#a8d020', b: '#e6fa7a', map: `
..bbbbaa..
.bbbaaaaa.
.baaaaaaa.
.b..aa..a.
.b..aa..a.
.aaaaaaaa.
..aa..aa..
...aaaa...
...a..a...` },
  swift: { a: '#6cc83c', b: '#d0f880', map: `
aa..aa....
.aa..aa...
..ab..ab..
...bb..bb.
...bb..bb.
..ab..ab..
.aa..aa...
aa..aa....` },
  eruption: { a: '#e8641c', b: '#ffc04a', c: '#fff6c4', of: ['#f0444c', '#ff8a2a'], map: `
.b..b...b.
..b.b..b..
...bc.b...
....cc....
...bccb...
...accba..
..aabcaa..
..aaabbaa.
.aaaaabaa.
aaaaaaaaaa` },
  thunder: { a: '#b478ff', b: '#fff27a', c: '#e4ccff', of: ['#f0444c', '#ffe23c'], map: `
...ccc.a..
..ccaaaaa.
.caaaaaaaa
.aaaaaaaa.
....bbb...
...bbb....
..bbbbbb..
....bbb...
...bbb....
...bb.....` },
};

const STONE = ['#c2bcdc', '#9a94bc', '#6e6898', '#524c80', '#38336a', '#231f4e'] as const;
const SECOND = ['#b8cce4', '#8aa4c8', '#5c76a4', '#425a8a', '#2c3e70', '#1a2654'] as const;
const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** A number of its own for every word, the same each time. */
function dice(s: string): () => number { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9 | 0; return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }; }

// THE BREAKS: `#` its face, `h` a side broken toward the light, `d` one broken away from it, `/` a crack; `2` the second stone of a melded one. Seventeen by fifteen.
const BREAKS: string[] = [`
....########.....
...h#########....
..hh##########...
.hhh###########..
hhh#############.
hh##############.
h###############.
################.
################.
.###############.
.##############d.
.#############dd.
.############ddd.
..##########ddd..
....#######dd....`, `
...######........
..##########.....
.#############...
.##############..
h###############.
h###############.
hh##############.
h################
.################
.################
################d
################d
.##############dd
..#####/#####ddd.
...####.#####d...`, `
.......######....
..####.########..
.#####/#########.
.################
.################
#################
################.
################.
################.
d###############.
dd##############.
ddd############..
.ddd###########..
..ddd#########...
.....######......`, `
....#########....
..#############..
.hh#############.
hhh##############
hh###############
h###############.
h##############..
.##############..
.##############..
.###############.
.################
..##############d
..#############dd
...###########dd.
.....####.###d...`, `
..##########.....
.#############...
##############h..
##############hh.
##############hh.
################.
#################
.################
.################
################.
################.
###############d.
.#############dd.
..####/######dd..
...##..####dd....`];
const GROWN: string[] = [`
..........2222...
..####...2222222.
.######.222222222
########222222222
########222222222
#########22222222
#########2222222.
########22222222.
########22222222.
.#######222222222
.########2222222d
.########222222dd
########222222dd.
.######.22222dd..
...###...222.....`, `
...#####.........
..#######.222....
.########222222..
#########2222222.
##########2222222
##########2222222
#########22222222
#########2222222.
########22222222.
########222222222
.########22222222
.########2222222d
d########222222d.
.dd####..22222d..
..dd##....222....`];
const N = 18;

export function paintRune(k: string): Px {
  const s = SIGNS[k], r = dice(k), p = new Px(N, N), all = s.of ? GROWN : BREAKS, own = Object.keys(SIGNS).filter((q) => !SIGNS[q].of === !s.of).indexOf(k);
  const face = all[(own < 0 ? Math.floor(r() * 99) : own) % all.length].trim().split('\n').filter((_, i) => i !== 7).map((q) => q.slice(0, 4) + q.slice(5, 12) + q.slice(13));
  // (fifteen by fourteen of them, one dot of air each side in its slot)
  const F = (x: number, y: number): string => face[y]?.[x - 1] ?? '.';
  // (which stone a dot of a melded one is of: a broken corner is of the one beside it)
  const T = (x: number, y: number): number => (F(x, y) === '.' ? 0 : F(x, y) === '2' || (s.of && F(x, y) === 'd' && x > 8) ? 2 : 1);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = T(x, y), R = t === 2 ? SECOND : STONE, c = F(x, y);
    if (t) {
      const up = !T(x, y - 1), left = !T(x - 1, y), low = !T(x, y + 1), right = !T(x + 1, y);
      dot(p, x, y, c === '/' ? R[5] : c === 'd' ? R[3] : up ? R[0] : c === 'h' || left ? R[1] : low || right ? R[3] : R[2]);
      // (where two have grown together the word's light runs in the seam)
      if (s.of && T(x + 1, y) && T(x + 1, y) !== t) dot(p, x, y, y > 10 ? mix(STONE[4], s.a, 0.7) : STONE[5]);
      continue;
    }
    // (its thickness: the side away from the light, and the broken foot of it, dark below)
    const under = [1, 2, 3].find((d) => T(x, y - d)), side = T(x - 1, y);
    if (under) { const u = T(x, y - under) === 2 ? SECOND : STONE; dot(p, x, y, u[under === 3 || (under === 2 && (x * 7 + own * 3) % 5 === 0) ? 5 : 4]); } else if (side) dot(p, x, y, (side === 2 ? SECOND : STONE)[4]);
  }
  // the cut
  const rows = s.map.trim().split('\n'), w = Math.max(...rows.map((q) => q.length)), x0 = Math.round((N - w) / 2), y0 = Math.max(1, Math.round((s.of ? 12 : 14.6) / 2 - rows.length / 2));
  const cell = (x: number, y: number): string => rows[y - y0]?.[x - x0] ?? '.', cut = (x: number, y: number): boolean => cell(x, y) !== '.';
  const hex = (x: number, y: number): string => { const o = (y * N + x) * 4; return `#${[0, 1, 2].map((i) => p.d[o + i].toString(16).padStart(2, '0')).join('')}`; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (T(x, y) && !cut(x, y)) {
    // (the lip toward the light throws its shade into the cut; the far one catches the word's light)
    if (cut(x + 1, y) || cut(x, y + 1)) dot(p, x, y, mix(STONE[5], s.a, 0.12));
    else if (cut(x - 1, y) || cut(x, y - 1)) dot(p, x, y, mix(hex(x, y), s.a, 0.42));
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (cut(x, y)) dot(p, x, y, cell(x, y) === 'c' ? (s.c ?? s.b) : cell(x, y) === 'b' ? s.b : s.a);
  if (s.of) for (let i = 0; i < 3; i++) for (const [q, x] of [[0, 4 + i], [1, 11 + i]]) { dot(p, x, 12, s.of[q]); dot(p, x, 11, STONE[5]); }
  return p;
}
