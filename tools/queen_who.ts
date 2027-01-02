// The three new queens by name, and how they are looked at. For tools/queen_*.ts.
import type { Clay, Light, Stamp } from '../src/art/heroes6/queen_solid';
import type { PaintView } from '../src/art/skin';
export const SIZE = { w: 250, h: 230, ax: 125, ay: 185 };
export const VIEWS: Record<string, PaintView> = { front: 'frontL', rear: 'rear', back: 'rear', side: 'sideL', swing: 'turn-118', right: 'front', away: 'away', toward: 'toward' };
/** Her great swing is seen from where it shows best: each her own. */
export const SWUNG: Record<string, PaintView> = { dragon: 'turn-118', raven: 'frontL', carried: 'frontL' };
export const viewFor = (who: string, v: string): PaintView => (v === 'swing' ? SWUNG[who] : VIEWS[v]);
export type Queen = (what: string, view: string) => { clay: Clay; stamps: Stamp[]; light?: Light };
/** (her great swing, where it is made: `SWING`) */
const pose = (m: { STAND: unknown }, what: string): never => ((what === 'swing' && (m as { SWING?: unknown }).SWING) || m.STAND) as never;
export const QUEENS: Record<string, () => Promise<Queen>> = {
  dragon: async () => { const m = await import('../src/art/heroes6/queen_dragon'); return (what, view) => m.dragonQueen(pose(m, what), view); },
  raven: async () => { const m = await import('../src/art/heroes6/queen_raven'); return (what, view) => m.ravenQueen(pose(m, what), view); },
  carried: async () => { const m = await import('../src/art/heroes6/queen_carried'); return (what, view) => m.carriedQueen(pose(m, what), view); },
};
