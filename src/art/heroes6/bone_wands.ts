// HIS WANDS AS HIS FINDS SHOW THEM (art/items_arms.ts: the Bone Wands of a pack): four looks, laid on a page. In his hands they are December's own (spellslinger.ts).
import { Solid7, ramp7, ring } from '../anew_solid';
import { add, cross, mul, norm } from '../skeleton';
import type { V3 } from '../skeleton';

const BONEC = ramp7('#241c3e', '#463a5e', '#74657c', '#a8967e', '#d2c09a', '#efe2bc', '#fffbe6');
const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
const at3 = (c: V3, x: V3, a: number, y?: V3, b = 0, z?: V3, e = 0): V3 => {
  let p = add(c, mul(x, a));
  if (y) p = add(p, mul(y, b));
  return z ? add(p, mul(z, e)) : p;
};
/** How long a wand is before the hand, and behind it. */
export const WAND = { fore: 15.5, butt: 4.6 } as const;
/** A wand's look: the plain one, and three others (`skin`: the bone's colours; `kind`: its end). */
export interface WandLook { id: string; kind: 'claw' | 'horn' | 'spine' | 'fork'; skin: ReturnType<typeof ramp7>; light: ReturnType<typeof ramp7> }
export const PLAIN_WAND: WandLook = { id: 'bleached', kind: 'claw', skin: BONEC, light: LIGHT };
/** THREE OTHERS: a pair of black horns with an ice-pale light; two old spines, green with age, deep teal; two forked ribs, red as rust, their light nearly white. */
export const WANDS: readonly WandLook[] = [PLAIN_WAND,
  { id: 'horn', kind: 'horn', skin: ramp7('#0c0a22', '#1a1838', '#2e2c54', '#4a4a78', '#7276a4', '#a8aed0', '#e4e8fa'), light: ramp7('#24566e', '#3a86a2', '#5cb4ca', '#8adce8', '#bef4f8', '#eafffe', '#ffffff') },
  { id: 'spine', kind: 'spine', skin: ramp7('#14202c', '#263c3e', '#40604e', '#6a8a62', '#9cb482', '#ccd8a8', '#f2f6d6'), light: ramp7('#04403e', '#08706c', '#0ea29a', '#22d2c4', '#6cf0de', '#c4fff0', '#ffffff') },
  { id: 'fork', kind: 'fork', skin: ramp7('#220c1e', '#46182a', '#76302e', '#aa5638', '#d48a54', '#f2c08a', '#fff0d0'), light: ramp7('#1a5a86', '#2c8cb8', '#4cc0de', '#86e6f4', '#c4faff', '#f0ffff', '#ffffff') },
];

/** Everything of him at one moment. The pose's spare numbers are his own: `pAz`, `pEl` the way his LEFT wand points (`wAz`, `wEl`: his right); `gale` the turn of
/** ONE WAND: a long bone, knuckled at the butt and before the hand, thinner in the middle, and at its end what holds the drop of light. Gives back where the light sits. */
export function wand(b: Solid7, bone: number, glow: number, hand: V3, g: V3, side: V3, kind: WandLook['kind'], burn: number, lamp: number, which = hand[1] > 0 ? 'a' : 'b'): V3 {
  const x = side, y = norm(cross(g, x)), P = (u: number): V3 => add(hand, mul(g, u));
  const R = (u: number, r: number): V3[] => ring(P(u), mul(x, r), mul(y, r), 6);
  const end = WAND.fore;
  b.loft('shaftw' + which, bone, [[-WAND.butt, 0.7], [-WAND.butt + 0.7, 1.75], [-WAND.butt + 2.0, 1.55], [-2.3, 1.0], [2.6, 1.05], [5.5, 0.95], [9.4, 1.05], [end - 4.0, 1.5]].map(([u, r]) => R(u, r)), { cap: [true, true] });
  const n = 'claw' + which, c = P(end);
  if (kind === 'claw' || kind === 'horn') {
    const k = kind === 'claw' ? 3 : 2;
    for (let i = 0; i < k; i++) {
      const a = (i / k) * 2 * Math.PI + 0.5, o = add(mul(x, Math.cos(a)), mul(y, Math.sin(a))), t = norm(cross(g, o));
      const row = (u: number, r: number, w: number): V3[] => [at3(P(u), o, r + w, t, 0), at3(P(u), o, r, t, w), at3(P(u), o, r - w, t, 0), at3(P(u), o, r, t, -w)];
      b.loft(n, bone, kind === 'claw' ? [row(end - 4.4, 0.8, 0.9), row(end - 2.0, 2.5, 0.7), row(end + 0.4, 2.9, 0.5), row(end + 2.2, 2.2, 0.12)] : [row(end - 4.4, 0.8, 1.1), row(end - 2.0, 2.9, 0.95), row(end + 1.6, 4.0, 0.75), row(end + 5.0, 2.6, 0.12)], { cap: [true, true] });
    }
  } else if (kind === 'spine') {
    for (const u of [-1.4, 3.2, 6.0, 8.8]) b.loft(n, bone, [R(u, 1.0), R(u + 0.8, 2.3), R(u + 1.7, 1.0)], { cap: [true, true] });
    b.loft(n, bone, [R(end - 4, 1.4), R(end - 2.4, 2.4), R(end - 1.6, 1.4)], { cap: [true, true] });
  } else {
    for (const e of [1, -1]) { const row = (u: number, r: number, w: number): V3[] => [at3(P(u), x, e * (r + w)), at3(P(u), x, e * r, y, w), at3(P(u), x, e * (r - w)), at3(P(u), x, e * r, y, -w)]; b.loft(n, bone, [row(end - 4.4, 0.6, 1.1), row(end - 1, 2.6, 0.9), row(end + 3.6, 2.3, 0.7), row(end + 5.4, 2.4, 0.2)], { cap: [true, true] }); }
  }
  const r = (2.15 + 0.9 * burn) * (0.35 + 0.65 * lamp), at = b.tris.length;
  b.ball('drop' + which, glow, c, mul(x, r), mul(y, r), mul(g, r * 1.15), 4, 6);
  // (white in its middle toward the light, cyan round it)
  for (const t of b.tris.slice(at)) (t.uv as unknown as number[]).fill(t.n[2] > 0.1 ? 6 : t.n[2] > -0.5 ? 4 : 3);
  if (lamp > 0.3) b.glows.push({ a: c, b: c, r: 6 + 3 * burn, k: 0.9 });
  return c;
}
