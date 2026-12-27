// THE RANGER'S LISTS FOR THE GAME (tools/first/bake.ts): his longbow, standing, running, his three shots. He is painted by art/first/ranger.ts from the poses of
// art/first/ranger_stand.ts and ranger_moves.ts, dressed by ranger_shown.ts. His cloak and feather are in his pictures. What he sends is not: his own script
// (godot/scripts/first/ranger.gd) sends it, from `grip`, the middle of his bow.
import { LISTS, listShown, paintShown } from '../../src/art/first/ranger_shown';
import type { RfSide } from '../../src/art/first/ranger_bones';
import { lerp3 } from '../../src/art/skeleton';
import type { V3 } from '../../src/art/skeleton';
import type { FirstHero, FirstList } from './bake';
const CANVAS = { w: 400, h: 330, ax: 200, ay: 230 };
const BLOW: Record<string, Record<string, unknown>> = { tap1: { way: [1, 0], hold: 1 }, tap2: { way: [1, 0], hold: 1 }, tap3: { way: [1, 0], hold: 2, kick: 3, shove: 1.6, chips: 1.6, throw: 3.4 } };
export const HERO: FirstHero = {
  hero: 'ranger', tall: 72,
  lists: Object.fromEntries(LISTS.map((l): [string, FirstList] => {
    // (what settles slowly is painted in every second picture; the one between shows the one before)
    const pick = (i: number): number => (l.twos === undefined || i <= l.twos ? i : i - ((i - l.twos) % 2));
    return [l.name, {
      n: l.n, ...(l.hit === undefined ? {} : { hit: l.hit }), ...(l.stride === undefined ? {} : { stride: l.stride }), ...(l.name.startsWith('tap') ? { blow: BLOW[l.name.slice(0, 4)] } : {}),
      shot: (side, i) => { const f = paintShown(listShown(l.name)[pick(i)], side as RfSide, CANVAS); return { w: CANVAS.w, h: CANVAS.h, d: f.drawn.px.d, ax: CANVAS.ax, ay: CANVAS.ay }; },
      room: (i) => { const { s } = listShown(l.name)[pick(i)]; return { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)] as readonly V3[], grip: s.handL }; },
    }];
  })),
};
