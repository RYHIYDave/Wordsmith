// HER FACE, drawn dot by dot for each side it is seen from, and laid where the skin of her head or the hair on it is what one sees (nothing that lies before her face is painted over). (mage.ts)
//   1 to 6: her skin, dark to light. a b c d e: her hair, dark to light. K: brow and lash. W: the white of an eye, I: what looks at you. m n: her mouth, its shade. A dot: left as it is.
//   The point each is laid from is the bridge of her nose: a head that nods or turns a little takes its face along.
import type { Solid7, Drawn7, RGB } from '../anew_solid';
import { ramp7 } from '../anew_solid';
import type { PaintView, Stage } from '../skin';
import { add, along, dot, norm } from '../skeleton';
import type { Skeleton, V3 } from '../skeleton';
import type { More } from './mage_bones';

export interface Sprite { x: number; y: number; rows: readonly string[] }
export const FACES: Record<string, Sprite> = {
  // toward you
  '0': { x: -5, y: -4, rows: [
    'bcddddcccba',
    'cd3444333ab',
    'c4KK434KK2b',
    'c5KKK4KKK3b',
    'd5WIW5WIW3b',
    'c5545554332',
    '.545564332.',
    '..45mmm43..',
    '...55443...',
    '....443....'] },
  // she looks down to the left
  '45': { x: -3, y: -5, rows: [
    '..ddccccba',
    '.5dddddccb',
    '.K55444dcb',
    '.WI5KKKK3c',
    '.54.KWIW3c',
    '555555443b',
    '.65555433.',
    '.5mmm443..',
    '..5n443...',
    '..5543....',
    '...2211...',
    '...221....'] },
  // she looks down to the right
  '-45': { x: -6, y: -5, rows: [
    'abcccccd..',
    'bccddddd4.',
    'bcd444544.',
    'c4KKKK4KI.',
    'c4WIWK44W.',
    'b455555555',
    '.4455554.4',
    '..444mmm4.',
    '...4444n..',
    '....4454..',
    '...1122...'] },
  // to the left
  '90': { x: -3, y: -5, rows: [
    '...ddccb',
    '..5dddcc',
    '..555ddc',
    '..5KKKKd',
    '..54IWK4',
    '.6655544',
    '66.55544',
    '..5555 4',
    '..mm5443',
    '..55443.',
    '...553..'] },
  // to the right
  '-90': { x: -4, y: -5, rows: [
    'bccdd...',
    'ccddd4..',
    'cdd444..',
    'dKKKK4..',
    '4KWI45..',
    '4455544.',
    '44555.44',
    '4 4554..',
    '3445mm..',
    '.34444..',
    '..344...'] },
};
const SKIN = ramp7('#3c1a3e', '#7c3c58', '#b46460', '#d98a72', '#f4b494', '#ffdabb', '#fff2de'), HAIR = ramp7('#380c3a', '#741048', '#ae1a50', '#dc2a58', '#fa4c6c', '#ff7e88', '#ffb6b4');
const hex = (c: string): RGB => ramp7(c)[0];
const LASH = hex('#3a1034'), MOUTH = hex('#c02c50'), MOUTH_IN = hex('#5c1036'), WHITE = hex('#fff4ea'), IRIS = hex('#0e7c94');

export function stampFace(dr: Drawn7, st: Stage, b: Solid7, s: Skeleton, more: More, view: PaintView): void {
  void view;
  const F = (x: number, y: number, z: number): V3 => add(s.head, along(s.face, [x, y, z])), P = F(4.8, 0, -1), [px, py] = st.at(P);
  // (how far round from the eye she looks: 0 at you, 90 to your left)
  const [ox, oy] = st.at([0, 0, 0]), rx = norm([st.at([1, 0, 0])[0] - ox, st.at([0, 1, 0])[0] - ox, 0]), tw = norm([st.at([1, 0, 0])[1] - oy, st.at([0, 1, 0])[1] - oy, 0]);
  const deg = (Math.atan2(-dot(s.face[0], rx), dot(s.face[0], tw)) * 180) / Math.PI;
  let best = '', far = 26;
  for (const k of Object.keys(FACES)) { const d = Math.abs(((deg - Number(k) + 540) % 360) - 180); if (d < far) { far = d; best = k; } }
  if (!best) return;
  const sp = FACES[best], W = dr.px.w, X0 = Math.floor(px), Y0 = Math.floor(py), near = st.near(P), burn = more.eyes, cry = more.mouth;
  const ok = new Set(['face', 'hair', 'fringe', 'neck', 'lock0', 'lock1'].map((n) => b.named(n)));
  const col = (ch: string): RGB | null => {
    if (ch >= '1' && ch <= '6') return SKIN[Number(ch)];
    if (ch >= 'a' && ch <= 'e') return HAIR['abcde'.indexOf(ch) + 1];
    if (ch === 'K') return burn > 1.3 ? hex('#1484b0') : LASH;
    if (ch === 'W') return burn > 0.35 ? hex('#ffffff') : WHITE;
    if (ch === 'I') return burn > 0.35 ? hex(burn > 0.8 ? '#d6fffa' : '#40e0ee') : IRIS;
    if (ch === 'm') return cry > 0.4 ? MOUTH_IN : MOUTH;
    if (ch === 'n') return cry > 0.4 ? MOUTH_IN : SKIN[2];
    return null;
  };
  sp.rows.forEach((row, j) => [...row].forEach((ch, i) => {
    const c = col(ch);
    if (!c) return;
    const x = X0 + sp.x + i, y = Y0 + sp.y + j, k = y * W + x;
    if (x < 1 || y < 1 || x >= W - 1 || y >= dr.px.h - 1) return;
    // (on her head, or on nothing where her nose and chin stand out before what is behind her)
    if (dr.stuff[k] >= 0 && !ok.has(dr.piece[k]) && dr.z[k] > near - 6) return;
    for (let q = 0; q < 3; q++) dr.px.d[k * 4 + q] = c[q];
    dr.px.d[k * 4 + 3] = 255;
  }));
}
