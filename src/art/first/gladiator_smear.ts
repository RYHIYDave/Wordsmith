// THE SMEAR OF HIS TAPS: what one sees of a cut of two pictures. Not a light: the blade itself, drawn along the way it came since the picture before, as broad as the blade is long where it is now, running out to
// a point where it came from; white steel at its edge, darker behind. A thrust: the blade drawn out long. The shield: its whole round, drawn along. Painted with him by his own painter (`paintGladiator`, `with`).
import { Form, tones } from './gladiator_paint';
import type { Look, Stuff } from './gladiator_paint';
import type { GfPosed } from './gladiator_bones';
import { GF_SWORD } from './gladiator_bones';
import { poseAt } from './gladiator_keys';
import type { Move } from './gladiator_keys';
import { add, mul, norm, sub } from '../skeleton';
import type { V3 } from '../skeleton';

const STEEL = tones('#3c5c9c', '#6f97cc', '#a9cbe8', '#dcf0fb', '#ffffff'), RED = tones('#6a1030', '#a81a34', '#dd3a30', '#f6b23c', '#ffe9a0');
/** (lighter at its outer edge and where the thing is now; three long strokes along it) */
const combed = (t: Stuff['tones']): Stuff => ({ tones: t, glows: true, shade: (d: Look) => 4.3 - 3.2 * d.u ** 0.8 - 1.5 * Math.max(0, d.v - 0.25) - (Math.abs(d.v - 0.42) < 0.05 || Math.abs(d.v - 0.72) < 0.04 ? 0.9 : 0) } as Stuff);
type Cut = readonly [hit: number, kind: 'cut' | 'thrust' | 'shield', blades: readonly ('L' | 'R')[]];
/** Blow by blow, as gladiator_chain.ts has them. */
export const SMEARS: Record<string, readonly Cut[]> = {
  chain: [[8, 'thrust', ['R']], [38, 'cut', ['R']], [68, 'shield', []], [98, 'thrust', ['R']]],
  two_chain: [[8, 'thrust', ['R']], [24, 'cut', ['L']], [40, 'cut', ['L', 'R']], [56, 'thrust', ['L', 'R']]],
};
const floor = (p: V3): V3 => (p[2] < 0.6 ? [p[0], p[1], 0.6] : p);
/** What is smeared in picture `f` of chain `name`, added to his form. */
export function smear(form: Form, name: string, m: Move, f: number): void {
  for (const [hit, kind, blades] of SMEARS[name] ?? []) {
    const n = f - hit;
    if (n !== 0 && n !== 1) continue;
    if (kind === 'cut') for (const hand of blades) {
      // (the picture it lands in: the whole way since he let go; the next: on to the far side, half as broad)
      const from = n ? hit + 0.1 : hit - 0.82, N = 22, rows: V3[][] = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N, w = (poseAt(m, f + (from - f) * u) as GfPosed).swords.find((q) => q.hand === hand) as GfPosed['swords'][number], L = GF_SWORD.blade, out = L + 1.5, inner = Math.min(out - 0.4, L * ((n ? 0.45 : 0.06) + (n ? 0.55 : 0.94) * u ** 1.25));
        rows.push([0, 0.25, 0.5, 0.75, 1].map((v) => floor(add(w.guard, mul(w.way, out + (inner - out) * v)))));
      }
      form.begin(`smear${hand}`, combed(STEEL), -0.4); form.loft(rows, { open: true });
    }
    if (n) continue;
    if (kind === 'thrust') for (const hand of blades) {
      const at = (t: number): GfPosed['swords'][number] => (poseAt(m, t) as GfPosed).swords.find((q) => q.hand === hand) as GfPosed['swords'][number], w = at(f), back = at(hit - 0.5).guard, tip = add(w.tip, mul(w.way, 7)), way = norm(sub(tip, back)), e = w.edge;
      // (long as the way the hilt came, broadest at the middle of the blade now, a point at both ends)
      const long = Math.hypot(...sub(tip, back)), rows = Array.from({ length: 15 }, (_, i) => { const u = i / 14, c = add(tip, mul(way, -long * u)), b = GF_SWORD.wide * 1.75 * (u < 0.3 ? (u / 0.3) ** 0.8 : ((1 - u) / 0.7) ** 0.9); return [-1, -0.4, 0.4, 1].map((k) => floor(add(c, mul(e, k * b)))); });
      form.begin(`smear${hand}`, { ...combed(STEEL), shade: (d: Look) => 4.2 - 3 * d.u - 2.2 * Math.abs(d.v - 0.45) } as Stuff, -1.2); form.loft(rows, { open: true });
    }
    if (kind === 'shield') {
      // (its round drawn out behind it along the way it came: blunt where it strikes, a point before it reaches him)
      const h = (poseAt(m, f) as GfPosed).shield as NonNullable<GfPosed['shield']>, back = ((poseAt(m, hit - 0.22) as GfPosed).shield as NonNullable<GfPosed['shield']>).c, way = norm(sub(h.c, back)), nose = add(h.c, mul(way, 9)), long = 40;
      const rows = Array.from({ length: 19 }, (_, i) => { const u = i / 18, c = add(nose, mul(way, -long * u)), r = h.r * 1.02 * (u < 0.16 ? Math.sqrt(1 - (1 - u / 0.16) ** 2) : ((1 - u) / 0.84) ** 0.75); return [-1, -0.5, 0, 0.5, 1].map((k) => floor(add(c, [0, 0, k * r]))); });
      form.begin('smearS', { ...combed(RED), shade: (d: Look) => 3.4 - 2.9 * d.u - 1.2 * Math.abs(d.v - 0.3) + (d.v < 0.1 || d.v > 0.9 ? 1 : 0) } as Stuff, -1.5); form.loft(rows, { open: true });
    }
  }
}
/** What of it each list of his shows: whose chain, where in it the list begins, its first picture with a smear and how many. */
export const SMEARED: Record<string, { chain: string; begins: number; from: number; n: number }> = Object.fromEntries(Object.entries(SMEARS).flatMap(([c, all]) => all.map(([hit, kind], i) => [`${c.replace('chain', '')}tap${i + 1}`, { chain: c, begins: hit - 8, from: 8, n: kind === 'cut' ? 2 : 1 }])));
