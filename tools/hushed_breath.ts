// DOES THE BREATH HIDE THE FACE? node --import tsx tools/hushed_breath.ts: every picture of every moving list of the Hushed, four sides, painted with the
// breath and without it: how many of those in which the face is seen have more than a third of it covered (his eyes to his chin), and whether the breath
// touches the mouth it comes out of. One line a kind; OVER where it is more than a third of the pictures.
import { drawCity, listsOf } from '../src/art/city_small';
import { drawPalace, listsOfPalace } from '../src/art/palace_small';
import { drawTwo, listsOfTwo } from '../src/art/city_two_small';
import { drawList, listsOf as soldiers } from '../src/art/palace_soldiers_all';
import { MUTE } from '../src/art/hushed_head';
interface Pic { px: { w: number; h: number; d: Uint8ClampedArray | Uint8Array }; eyes: readonly (readonly [number, number])[] }
const KINDS: readonly (readonly [string, (l: string, f: number, s: number) => Pic, () => Record<string, { frames: number }>])[] = [
  ...['porter', 'goodwife', 'baker', 'reaper', 'gleaner', 'patient', 'patientw'].map((w) => [w, (l: string, f: number, s: number) => drawCity(w, l, f, s) as Pic, () => listsOf(w)] as const),
  ...['watchman', 'sergeant'].map((w) => [w, (l: string, f: number, s: number) => drawTwo(w, l, f, s) as Pic, () => listsOfTwo(w)] as const),
  ...['groom', 'gardener', 'lady'].map((w) => [w, (l: string, f: number, s: number) => drawPalace(w, l, f, s) as Pic, () => listsOfPalace(w)] as const),
  ['footman', (l, f, s) => drawList('footman', l, f, s) as Pic, () => soldiers('footman')],
];
const only = process.argv[2]?.split(',');
for (const [w, draw, lists] of KINDS) {
  if (only && !only.includes(w)) continue;
  const out: string[] = []; let N = 0, H = 0;
  for (const l of ['idle', 'walk', 'attack', 'reel', ...(w === 'footman' ? ['candelabrum'] : [])]) {
    const c = lists()[l]; let n = 0, hid = 0;
    for (const s of [0, 2]) for (let f = 0; f < c.frames; f += l === 'attack' || l === 'candelabrum' ? 4 : 2) {
      MUTE.on = false; const a = draw(l, f, s); MUTE.on = true; const b = draw(l, f, s); MUTE.on = false;
      if (b.eyes.length < 2) continue;
      const x = (b.eyes[0][0] + b.eyes[1][0]) / 2, y = (b.eyes[0][1] + b.eyes[1][1]) / 2;
      let all = 0, over = 0;
      for (let j = -1; j <= 6; j++) for (let i = -3; i <= 3; i++) { const k = (Math.round(y + j) * a.px.w + Math.round(x + i)) * 4; if (b.px.d[k + 3] < 255) continue; all++; if (a.px.d[k] !== b.px.d[k] || a.px.d[k + 1] !== b.px.d[k + 1]) over++; }
      n++; if (over > all / 3) hid++;
    }
    N += n; H += hid; out.push(`${l} ${hid}/${n}`);
  }
  console.log(`${w}: ${out.join(', ')}; ${Math.round((100 * H) / N)}% ${H > N / 3 ? 'OVER' : 'ok'}`);
}
