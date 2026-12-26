// THE THINGS IN THE BAG A STEP PLAINER, IN TWO CHOICES, each drawn for itself, dot by dot, in the hero's own paint:
//   27 dots across, shown at two of the screen's dots each (items_plain_27.ts); 18 across, shown at three, the hero's own dot on his stand (items_plain_18.ts).
// Large planes, three to five tones a stuff, one gleam at most; the same things, colours and places as items_anew.ts. No rim round a thing: it stands crisp on its
// slot's dark ground by its own lit edge, with a seam of deep indigo only where two of its parts meet. A thing is a map, each letter a tone; what changes with how
// rare it is (fittings, stone, cloth) changes by its letters. Switch: --itemsplain=a or b (godot/scripts/items_plain.gd).
import { Px } from '../engine/px';
import * as A from './items_plain_27';
import * as B from './items_plain_18';

type Inks = Record<string, string>;
/** What every thing shares: his steel, his leather, the light on an edge, the deep seam. */
const ALL: Inks = {
  A: '#fffdf2', B: '#dcd8f8', C: '#aca6e2', D: '#7d76c4', E: '#4f4896', F: '#352e6e', K: '#17123a',
  l: '#d09a62', m: '#965a3a', n: '#5a2c2a', i: '#8af4f4', j: '#3cdce8', h: '#0f7f9c', N: '#0c0a24', O: '#241c4c',
};
/** Its fittings (r s u w), its stone (x y z), its grip (p q o), its cloth (P Q R), plain, blue, gold. */
const RANK: Inks[] = [
  { r: '#c2c0d8', s: '#8a88ac', u: '#5e5c88', w: '#3a3860', x: '#fc9880', y: '#e23a30', z: '#8a1830', p: '#d09a62', q: '#965a3a', o: '#5a2c2a', P: '#f8543e', Q: '#cc2a2c', R: '#821830' },
  { r: '#dcd8f8', s: '#aca6e2', u: '#7d76c4', w: '#4a4390', x: '#a8c8fc', y: '#5f88f0', z: '#2a409c', p: '#6890f0', q: '#3a5cd0', o: '#22307c', P: '#a8c8fc', Q: '#5a80e8', R: '#2c429c' },
  { r: '#fbe084', s: '#e6b640', u: '#b07a22', w: '#54262c', x: '#ffe89c', y: '#f0a82c', z: '#a4541a', p: '#f8543e', q: '#b8222e', o: '#5c1238', P: '#f8543e', Q: '#cc2a2c', R: '#821830' },
];
const FROST: Inks = { '1': '#e2f8ff', '2': '#7ebce8', '3': '#3f7cc0', '4': '#1c3470' };
const BOWWOOD: Inks = { a: '#9c94f4', b: '#6058cc', c: '#3a3290' };
const LEAF: Inks = { '1': '#94d05a', '2': '#3f9a44', '3': '#1c6446', '4': '#17484c' };
const HIDE: Inks[] = [{ c: '#e2b276', d: '#aa6e40', e: '#6a3830', f: '#d09a62', g: '#a2683c', h: '#62342c' }, { c: '#a8c8fc', d: '#5a80e8', e: '#2c429c', f: '#aca6e2', g: '#6c66ae', h: '#3e3878' }];
const SOLE: Inks = { S: '#8a4664', T: '#4e2448' }, INNER: Inks = { o: '#4a2230', W: '#6e3450' };
const PLUME: Inks = { '1': '#ff7a58', '2': '#dc302c', '3': '#821830', '4': '#c8344e', '5': '#8c1c46', '6': '#561038' };

export interface Plain { map: string; inks: Inks }
const at = (map: string, q: number, more: Inks = {}): Plain => ({ map, inks: { ...ALL, ...RANK[q], t: RANK[q].r, ...more } });
/** A plain sword has no stone in its guard: iron there. */
const BARE: Inks = { x: RANK[0].r, y: RANK[0].s, z: RANK[0].u };

const table = (M: typeof A | typeof B): Record<string, Plain> => ({
  'greatsword:0': at(M.SWORD, 0, BARE), 'greatsword:1': at(M.SWORD, 1), 'greatsword:2': at(M.SWORD, 2), 'u:windcutter': at(M.WIND, 0, FROST),
  'battleaxe:0': at(M.AXE, 0), 'warhammer:1': at(M.HAMMER, 1), 'bow:1': at(M.BOW, 1, BOWWOOD), 'staff:2': at(M.STAFF, 2, BOWWOOD),
  'helm:1': at(M.HELM, 1), 'helm:2': at(M.PLUMED, 2, PLUME), 'hood:0': at(M.HOOD, 0, LEAF),
  'armor:0': at(M.ARMOR, 0), 'armor:1': at(M.ARMOR, 1), 'gloves:1': at(M.GLOVE, 1), 'gloves:2': at(M.GLOVE, 2),
  'boots:0': at(M.BOOT, 0, { ...HIDE[0], ...SOLE }), 'boots:1': at(M.BOOT, 1, { ...HIDE[1], ...SOLE }), 'belt:0': at(M.BELT, 0, INNER), 'belt:2': at(M.BELT, 2, INNER),
  'ring:0': at(M.RING, 0, { r: '#dcd8f8', s: '#aca6e2', u: '#7d76c4' }), 'ring:1': at(M.RING, 1), 'ring:2': at(M.RING, 2), 'amulet:1': at(M.AMULET, 1), 'amulet:2': at(M.AMULET, 2),
  'u:rimecrown': at(M.CROWN, 0, FROST), 'shield:0': at(M.SHIELD, 0),
});
export const PLAIN: Record<18 | 27, Record<string, Plain>> = { 18: table(B), 27: table(A) };

const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
export function dot(p: Px, x: number, y: number, h: string): void { const o = (y * p.w + x) * 4; [p.d[o], p.d[o + 1], p.d[o + 2]] = rgb(h); p.d[o + 3] = 255; }

/** The thing in the middle of its square of `n` dots. */
export function paintPlain(t: Plain, n: number): Px {
  const rows = t.map.split('\n').filter((r) => r.length), p = new Px(n, n);
  const on = rows.flatMap((r, y) => [...r].flatMap((c, x) => (c === '.' ? [] : [[x, y]])));
  const [x0, x1, y0, y1] = [Math.min(...on.map((q) => q[0])), Math.max(...on.map((q) => q[0])), Math.min(...on.map((q) => q[1])), Math.max(...on.map((q) => q[1]))];
  if (x1 - x0 >= n || y1 - y0 >= n) throw new Error(`${x1 - x0 + 1} x ${y1 - y0 + 1} dots, not ${n}: ${rows[0]}`);
  const dx = Math.floor((n - (x1 - x0 + 1)) / 2) - x0, dy = Math.floor((n - (y1 - y0 + 1)) / 2) - y0;
  for (const [x, y] of on) { const c = t.inks[rows[y][x]]; if (!c) throw new Error(`no ink ${rows[y][x]}`); dot(p, x + dx, y + dy, c); }
  return p;
}
