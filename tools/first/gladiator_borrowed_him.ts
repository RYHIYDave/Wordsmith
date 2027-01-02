// HIM WITH A BORROWED WEAPON (src/art/first/gladiator_borrowed.ts), painted at a picture of a list from one of his sides; what is loose on him stepped through the list as he goes.
import { GfLoose, paintGladiator } from '../../src/art/first/gladiator';
import type { GfAround, GfFrame, Loose } from '../../src/art/first/gladiator';
import type { GfSide } from '../../src/art/first/gladiator_bones';
import { TRIDENT_MOVES } from '../../src/art/first/gladiator_borrowed';
import { FLAIL_MOVES } from '../../src/art/first/gladiator_borrowed_flail';
import { GF_RUN } from '../../src/art/first/gladiator_gait';
import { poseAt } from '../../src/art/first/gladiator_keys';
import type { Move } from '../../src/art/first/gladiator_keys';
import type { V3 } from '../../src/art/skeleton';
export const BORROWED: Record<string, Move> = { ...TRIDENT_MOVES, ...FLAIL_MOVES };
const CLOTH = new Map<string, Loose[]>();
export function clothOf(name: string, f: number): Loose {
  let c = CLOTH.get(name); const m = BORROWED[name], run = /run$/.test(name), air = (i: number): V3 => (run ? GF_RUN.wind(i) : [0, 0, 0]);
  if (!c) {
    const l = new GfLoose(poseAt(m, 0)).settle(air(0), 0.8); c = [];
    if (m.loop) for (let r = 0; r < Math.ceil(50 / m.n); r++) for (let i = 1; i <= m.n; i++) l.to(poseAt(m, i % m.n), 1 / 30, air(i));
    for (let i = 0; i <= m.n; i++) { if (i) l.to(poseAt(m, m.loop ? i % m.n : i), 1 / 30, air(i)); c.push(l.now()); }
    CLOTH.set(name, c);
  }
  return c[m.loop ? ((Math.round(f) % m.n) + m.n) % m.n : Math.max(0, Math.min(m.n, Math.round(f)))];
}
export const borrowed = (name: string, f: number, side: GfSide, around: GfAround = {}): GfFrame => paintGladiator(poseAt(BORROWED[name], f), side, { loose: clothOf(name, f), eyes: 1, ...around });
