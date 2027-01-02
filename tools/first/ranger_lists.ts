// THE RANGER'S LISTS FOR THE GAME (tools/first/bake.ts): everything he does, with his own longbow. He is painted by art/first/ranger.ts from the poses of art/first/ranger_stand.ts,
// ranger_moves.ts and ranger_more.ts, dressed by ranger_shown.ts. His cloak and feather are in his pictures. What he sends is not: his own script (godot/scripts/first/ranger.gd) sends
// it, from `grip`, the middle of his bow, and `tip`, the point of the arrow on his string. His unique bows are laid over these pictures: tools/first/ranger_bow.ts.
import { bowOf } from '../../src/art/first/ranger_bones';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { LISTS, listShown, paintShown } from '../../src/art/first/ranger_shown';
import type { List } from '../../src/art/first/ranger_shown';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList } from './bake';
export const CANVAS = { w: 400, h: 330, ax: 200, ay: 230 };
/** (what settles slowly is painted in every second picture; the one between shows the one before) */
export const pick = (l: List, i: number): number => (l.twos === undefined || i <= l.twos ? i : i - ((i - l.twos) % 2));
// (nobody is moved by a hit of his: how his arrows are answered is told by ranger.gd how_met)
const STILL = { way: [1, 0], shove: 0, throw: 0, high: 0 };
/** Held as long as he is worn: he stands, runs, his three shots and his Volley from where he stands, his roll, struck. His shots on the move (four ways each), Longshot, what a talent gives him, the fall and the
 *  town come as they are shown. The same of a bow laid over him (ranger_bow.ts). */
export const HOT = /^(stand|run|tap\d|hold|roll|struck_[fb])$/;
export const HERO: FirstHero = {
  hero: 'ranger', tall: 72, hot: HOT,
  lists: Object.fromEntries(LISTS.map((l): [string, FirstList] => [l.name, {
    n: l.n, ...(l.hit === undefined ? {} : { hit: l.hit }), ...(l.stride === undefined ? {} : { stride: l.stride }), ...(l.hit === undefined ? {} : { blow: STILL }),
    shot: (side, i) => { const f = paintShown(listShown(l.name)[pick(l, i)], side as RfSide, CANVAS); return { w: CANVAS.w, h: CANVAS.h, d: f.drawn.px.d, ax: CANVAS.ax, ay: CANVAS.ay }; },
    room: (i) => {
      const { s, q } = listShown(l.name)[pick(l, i)], b = bowOf(s, q);
      return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], grip: s.handL, ...(l.name.startsWith('big') || l.name.startsWith('bar') ? { tip: add(b.nock, mul(b.point, l.name.startsWith('big') ? 43 : 34)) } : {}) };
    },
  }])),
};
