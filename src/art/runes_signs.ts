// THE SIGNS OF THE RUNES, as outlines, forty-eight to the slab's side: the words' own by hand; a second rank is the same sign and two marks of its own light at its foot;
// a meld's comes from today's sign (runes_today.ts) by `fromCells`, or by hand where that did not read
// (runes_melds.ts). Each is carved and lit by runes_carved.ts in every size the game shows.
import { DRAWN } from './runes_melds';
import { NAMED } from './runes_names';
import { TODAY } from './runes_today';
import HERO from '../../godot/assets/words/hero_melds.json';

import { arc, at, coil, dart, disc, light, mirror, spoke, turn } from './runes_lines';
import type { Light, P2, Part, Rune } from './runes_lines';

const RED: Light = ['#1a0514', '#470b22', '#a51b36', '#e03c44', '#ff8a80', '#ffe4da'];
const FLAME: Light = ['#1c0614', '#521016', '#c43c10', '#ff8a2a', '#ffc64e', '#fff6cc'];
const ICE: Light = ['#06102c', '#12305e', '#2b68ba', '#58a8f0', '#b0e0ff', '#ffffff'];
const BOLT: Light = ['#1c1208', '#544010', '#c4921a', '#ffdc34', '#fff082', '#fffde0'];
const LIME: Light = ['#0c1406', '#2a3e0c', '#6a8a14', '#b4cc24', '#def066', '#f8ffc4'];
const LEAF: Light = ['#07180c', '#16441e', '#3a8a34', '#84c84c', '#d0f080', '#f8ffde'];

const EYE = 'M13.4 22.6 C13.2 19.6 15.4 18.2 18 18.8 C20.6 19.4 22 21 21.8 23.6 C21.6 26 19.8 27.4 17.2 27.2 C14.8 27 13.6 25.2 13.4 22.6 Z';

const OWN: Record<string, Rune> = {
  power: { parts: [{ light: RED, d: 'M24 6.6 L39 19.4 L33.8 25.4 L24 17 L14.2 25.4 L9 19.4 Z M24 21.4 L39 34.2 L33.8 40.2 L24 31.8 L14.2 40.2 L9 34.2 Z' }] },
  fire: { parts: [{ light: FLAME, broad: true, d: 'M24 38.7 C15 38.7 9.4 33.3 9.4 26.3 C9.4 22.1 11.6 18.9 13 14.7 C15 17.1 16.2 18.7 17.4 20.3 C17.2 15.1 20.2 10.1 26.6 5.7 C26 10.1 27.4 12.7 30.2 15.3 C32.4 17.3 33.4 19.1 33.6 21.7 C34.6 20.5 35.2 18.9 35.4 16.7 C38 19.9 39 23.3 38.5 27.1 C37.7 33.9 32.4 38.7 24 38.7 Z',
    in: [['M24 38.7 C17.6 38.7 13.6 34.9 13.8 29.9 C13.9 26.7 15.6 25.1 16.4 22.1 C18.2 23.3 19.4 24.5 20.2 26.1 C20.6 21.5 22.6 18.1 26 15.1 C26.6 18.9 28.6 20.9 30.6 23.5 C33.4 27.1 34 29.7 32.6 33.1 C31.2 36.7 28.4 38.7 24 38.7 Z', 4], ['M24.2 38.7 C20.4 38.7 18 36.5 18.3 33.5 C18.6 30.9 20.6 29.9 21.6 27.3 C23.4 28.1 24.6 27.3 25.6 25.1 C27.8 27.7 29.6 30.3 29.2 33.7 C28.8 37.1 27 38.7 24.2 38.7 Z', 5]] }] },
  frost: { parts: [{ light: ICE, thin: true, d: [0, 90, 180, 270].map((a) => { const p: P2 = [24 + Math.cos((a * Math.PI) / 180) * 8.4, 24 + Math.sin((a * Math.PI) / 180) * 8.4]; return [spoke(a, 0, 17.4, 3.1, 2.3), spoke(a + 45, 0, 7.6, 1.9, 1.7, p), spoke(a - 45, 0, 7.6, 1.9, 1.7, p), spoke(a + 45, 0, 16, 2.7, 2.2)].join(' '); }).join(' ') }] },
  lightning: { parts: [{ light: BOLT, d: 'M23 7 L35.4 7 L28.6 18.6 L37.4 18.6 L14.6 41 L20.8 26.8 L11.4 26.8 Z' }] },
  poison: { holes: [EYE, mirror(EYE), 'M24 26.6 L26.6 31.6 L21.4 31.6 Z', 'M19.4 35 L21 35 L21 41 L19.4 41 Z', 'M27 35 L28.6 35 L28.6 41 L27 41 Z'],
    parts: [{ light: LIME, broad: true, d: 'M24 7.6 C33 7.6 39 13.6 39 21.8 C39 26.6 37 29.8 33.8 31.4 L33.2 38.2 C33 39.6 32.2 40.2 31 40.2 L17 40.2 C15.8 40.2 15 39.6 14.8 38.2 L14.2 31.4 C11 29.8 9 26.6 9 21.8 C9 13.6 15 7.6 24 7.6 Z' }] },
  swift: { parts: [{ light: LEAF, d: 'M8.6 10 L16.6 10 L26 24 L16.6 38 L8.6 38 L18 24 Z M22 10 L30 10 L39.4 24 L30 38 L22 38 L31.4 24 Z' }] },
  twin: { parts: [{ light: ['#051816', '#12403a', '#2c8a7c', '#58c8b4', '#b0f0e0', '#f2fffb'], d: 'M10.4 12 L15.4 7 L20.4 12 L20.4 36 L15.4 41 L10.4 36 Z M27.6 12 L32.6 7 L37.6 12 L37.6 36 L32.6 41 L27.6 36 Z' }] },
  leech: { parts: [{ light: ['#200a12', '#5a1e2c', '#bc4a50', '#ff8a80', '#ffb8ac', '#ffffff'], broad: true, top: 4, d: 'M24 6 C27 12.6 36.4 19 36.4 28.6 C36.4 36 30.8 41 24 41 C17.2 41 11.6 36 11.6 28.6 C11.6 19 21 12.6 24 6 Z',
    in: [['M24 13 C27 18 32.8 22.4 32.8 29 C32.8 34.4 28.8 37.6 24 37.6 C18.6 37.6 15 34 15 29 C15 22.6 21.4 18.6 24 13 Z', 4], ['M17.6 25.6 C15.8 30.6 17.6 35 21.6 36.4 C19.8 33.4 19.8 30 21 26.4 C20.2 24.8 18.4 24.4 17.6 25.6 Z', 5]] }] },
  volatile: { parts: [{ light: ['#120628', '#32145c', '#6a34ac', '#9850dc', '#d09cfc', '#f8ecff'], broad: true, in: [[disc(24, 24, 6.8), 4], [disc(23.4, 23.4, 3), 5]], d: [disc(24, 24, 11), ...[0, 45, 90, 135, 180, 225, 270, 315].map((a) => spoke(a, 8, a % 90 ? 18.4 : 17.4, 3.6, 0.9))].join(' ') }] },
  heavy: { parts: [{ light: ['#160c08', '#3c2614', '#78562e', '#ac8753', '#e0c08c', '#fff4d8'], broad: true, top: 4, d: `M15.4 19 L32.6 19 L39.4 40 L8.6 40 Z ${arc(24, 14, 6, 4)}`, in: [['M18.6 28 L29.4 28 L30.8 33 L17.2 33 Z', 5]] }] },
  precise: { parts: [{ light: ['#0e1024', '#30345c', '#8890c0', '#d8dff8', '#f6f8ff', '#ffffff'], thin: true, d: [disc(24, 24, 3.3), ...[0, 90, 180, 270].map((a) => `${spoke(a, 9.4, 18.4, 3.4, 2.6)} ${spoke(a + 180, -9.6, -5, 3.4, 0.4)}`)].join(' ') }] },
  frenzied: { parts: [{ light: ['#1e0806', '#581810', '#c03c1c', '#ff6034', '#ffa47c', '#fff0dc'], d: 'M9.4 6.8 C18 12 24.4 24 25 41 C16.4 32.6 10 20.6 9.4 6.8 Z M23 6.8 C31.6 12 38 24 38.6 41 C30 32.6 23.6 20.6 23 6.8 Z' }] },
  guarding: { parts: [{ light: ['#04180e', '#0e4026', '#1e7c4a', '#30a868', '#8ae4a8', '#f0fff4'], d: 'M9.6 9 C15 9 20 8 24 6 C28 8 33 9 38.4 9 L38.4 22 C38.4 31 32.4 37.6 24 41.4 C15.6 37.6 9.6 31 9.6 22 Z', out: ['M15 14 C18.4 14 21.6 13.2 24 12 C26.4 13.2 29.6 14 33 14 L33 22.4 C33 28.4 29.2 32.8 24 35.6 C18.8 32.8 15 28.4 15 22.4 Z'] },
    { light: ['#082014', '#1c5434', '#58b87c', '#8ae4a8', '#ccffdc', '#ffffff'], d: 'M18.6 17 L24 15.4 L29.4 17 L29.4 23 C29.4 26.8 27.4 29.4 24 31.6 C20.6 29.4 18.6 26.8 18.6 23 Z' }] },
  pulling: { parts: [{ light: ['#0a0a2c', '#24245e', '#4a48a8', '#7a74e4', '#c4c0ff', '#ffffff'], d: coil(24, 24, 15.6, 0.8, 2.05, -30, 4.8, 4) }] },
  splitting: { parts: [{ light: ['#180a26', '#42245c', '#9060b8', '#dca8f2', '#f2d8ff', '#ffffff'], d: ['M12.4 31 L17 35.6 L12.4 40.8 L7.8 35.6 Z', ...[-84, -45, -6].map((a) => at(turn('M0 -31 L4.6 -19.6 L1.9 -21 L1.9 -10 L0 -7.6 L-1.9 -10 L-1.9 -21 L-4.6 -19.6 Z', a + 90), 12.4, 35.6))].join(' ') }] },
  hexing: { parts: [{ light: ['#100e18', '#322e42', '#74708c', '#b4b0c4', '#e6e2f0', '#ffffff'], d: `${arc(25, 17.6, 9.4, 4.4)} M22.4 25 L28.8 25 C28.8 33 25 38.6 14.6 41.6 C19.6 36.6 22.4 32 22.4 25 Z` }, { light: ['#100e18', '#322e42', '#a09cb8', '#e6e2f0', '#ffffff', '#ffffff'], thin: true, d: disc(25, 17.6, 3.2) }] },
  stilling: { parts: [{ light: ['#061a12', '#164a32', '#3c9c6c', '#86eeb0', '#d0ffe4', '#ffffff'], broad: true, top: 4, d: 'M9.6 7.4 L38.4 7.4 L38.4 12.6 L35 12.6 C34.4 18.6 30 21.4 27.6 24 C30 26.6 34.4 29.4 35 35.4 L38.4 35.4 L38.4 40.6 L9.6 40.6 L9.6 35.4 L13 35.4 C13.6 29.4 18 26.6 20.4 24 C18 21.4 13.6 18.6 13 12.6 L9.6 12.6 Z', in: [['M17.4 15.6 L30.6 15.6 C29.4 20 26.4 22 25.6 24 C26.4 26 29.4 28 30.6 32.4 L17.4 32.4 C18.6 28 21.6 26 22.4 24 C21.6 22 18.6 20 17.4 15.6 Z', 4], ['M24 18 L27 24 L24 30 L21 24 Z', 5]] }] },
  lasting: { parts: [{ light: ['#180e0a', '#42281e', '#7e5a48', '#b48e7c', '#eccca8', '#fff8e8'], d: 'M8.6 7.4 L39.4 7.4 L39.4 12.6 L36.6 12.6 C36 19 31 21.6 28.4 24 C31 26.4 36 29 36.6 35.4 L39.4 35.4 L39.4 40.6 L8.6 40.6 L8.6 35.4 L11.4 35.4 C12 29 17 26.4 19.6 24 C17 21.6 12 19 11.4 12.6 L8.6 12.6 Z', out: ['M16 12.8 L32 12.8 C31 17.6 27 19.6 24.6 22.4 L23.4 22.4 C21 19.6 17 17.6 16 12.8 Z', 'M23.4 25.6 L24.6 25.6 C27 28.4 31 30.4 32 35.2 L16 35.2 C17 30.4 21 28.4 23.4 25.6 Z'] },
    { light: ['#1e140a', '#5a4020', '#c49c60', '#f2d490', '#fff0c4', '#ffffff'], thin: true, d: 'M23 14.8 L25 14.8 L25 28.6 C27.4 30 30 31.6 30.8 35 L17.2 35 C18 31.6 20.6 30 23 28.6 Z' }] },
  binding: { parts: [{ light: ['#161008', '#40321c', '#8a744a', '#c8b080', '#f2e6c0', '#ffffff'], d: `${arc(14.6, 17, 6.4, 4.2, 0, 360, 4.2, 7)} ${arc(33.4, 17, 6.4, 4.2, 0, 360, 4.2, 7)} M19.6 21.6 L25.6 24.4 C23 32 18.6 37.4 11.4 41.6 L8.8 36.6 C14.6 33 18 28.6 19.6 21.6 Z M28.4 21.6 L22.4 24.4 C25 32 29.4 37.4 36.6 41.6 L39.2 36.6 C33.4 33 30 28.6 28.4 21.6 Z` }, { light: ['#20160a', '#5a4624', '#c0a468', '#f2e0b0', '#fff6dc', '#ffffff'], d: 'M19.4 13.6 L28.6 13.6 L30 19 L28.6 25 L19.4 25 L18 19 Z' }] },
  piercing: { parts: [{ light: ['#101010', '#363630', '#7c7c70', '#b4b4a4', '#e4e4d8', '#ffffff'], d: arc(23, 25, 10.6, 5.2) }, { light: ['#101420', '#3c4460', '#a0a8c4', '#f0f2ff', '#ffffff', '#ffffff'], d: 'M40.6 6.6 L38.6 17 L34.6 14.8 L13 37.4 L8 41.4 L10.6 35 L33 13 L30.6 9 Z' }] },
  bleeding: { parts: [{ light: ['#14030a', '#40061a', '#7c0c22', '#b4142a', '#e83440', '#ffb4a0'], broad: true, top: 3, d: 'M27 6 C31 11.6 39.4 18 39.4 27 C39.4 35.4 33 41.2 24.8 41.2 C15.6 41.2 9 35.4 9 28 C9 19.4 21 13.6 27 6 Z', in: [['M12.4 33.8 C20 30 28.6 22.8 34.4 13.6 C35.6 21.4 27.6 32 15 37.6 Z', 4], ['M16 33.6 C22 30.4 28.8 25 33.6 17.6 C33.2 23.6 26 31.4 17 35.4 Z', 5]] }] },
  reaping: { parts: [{ light: ['#0a140e', '#24402e', '#48745a', '#74a48a', '#b0dcc2', '#f0fff6'], d: 'M31.4 9 L36.6 10.6 L20 41.4 L14.4 40 Z' }, { light: ['#0a1812', '#2a5442', '#78b498', '#cff8e0', '#f2fff8', '#ffffff'], d: 'M38.6 8.6 C28.6 4 13.6 6.4 7.4 20 C15.6 13.8 25 13 34.6 16.6 Z' }] },
  culling: { parts: [{ light: ['#0c0e1c', '#2a2c48', '#555878', '#7c80a4', '#a4a8c4', '#e8eaff'], d: 'M27.6 5.6 L34.4 5.6 L34.4 30 L27.6 30 Z' }, { light: ['#0c0e1c', '#2a2c48', '#6a6e90', '#a0a4c4', '#ccd0e8', '#f0f2ff'], broad: true, top: 4, d: 'M12.6 5 C6.4 12.6 6.4 22.4 12.6 30 C15.4 25.4 20.4 23 28.4 22.6 L28.4 12.4 C20.4 12 15.4 9.6 12.6 5 Z', zones: [['M12.6 5 C6.4 12.6 6.4 22.4 12.6 30 L15.8 26 C11.6 20.4 11.6 14.6 15.8 9 Z', ['#1a1610', '#5a4e3c', '#c0b098', '#f2e6d0', '#fff8ea', '#ffffff']]] }, { light: ['#0c0e1c', '#2a2c48', '#555878', '#8488a8', '#b4b8d2', '#f0f2ff'], d: 'M8.6 33.6 L39.4 33.6 L37.8 41 L10.2 41 Z' }] },
  surging: { parts: [{ light: ['#06081e', '#14204e', '#2a4aa4', '#4a78dc', '#a8c4fc', '#ffffff'], d: 'M5.6 26.6 C11 13.4 18 8.4 24 5.4 C30 8.4 37 13.4 42.4 26.6 C35.6 19.6 29.6 16.8 24 16 C18.4 16.8 12.4 19.6 5.6 26.6 Z' }, { light: ['#081030', '#1c387c', '#5088e0', '#a0c4fc', '#e4f0ff', '#ffffff'], d: 'M11 35.6 C15 25.6 19.6 22 24 19.6 C28.4 22 33 25.6 37 35.6 C32 30.6 28 29.4 24 29 C20 29.4 16 30.6 11 35.6 Z' }, { light: ['#081030', '#1c387c', '#6c9cec', '#c4dcff', '#ffffff', '#ffffff'], thin: true, d: 'M24 31.6 C25.8 34.6 28.4 35.8 28.4 38.4 C28.4 40.6 26.4 41.8 24 41.8 C21.6 41.8 19.6 40.6 19.6 38.4 C19.6 35.8 22.2 34.6 24 31.6 Z' }] },
  plundering: { parts: [{ light: ['#160e02', '#3e3004', '#7c6408', '#b89818', '#f0dc70', '#fffce0'], d: arc(24, 30, 9.6, 4.6) }, { light: ['#1c1404', '#504010', '#a08a20', '#e0c848', '#fff29c', '#ffffff'], broad: true, d: 'M17 6.8 L31 6.8 L36 13.4 L24 24.6 L12 13.4 Z' }] },
  mirroring: { parts: [{ light: ['#0c1614', '#2c443c', '#6a8c82', '#a4ccbe', '#d0ece0', '#f4fffa'], broad: true, top: 4, d: 'M22.2 6.6 C14 8.6 9.6 15.4 9.6 24 C9.6 32.6 14 39.4 22.2 41.4 Z' }, { light: ['#101c1a', '#3c5c54', '#a0ccbe', '#dcf6ec', '#ffffff', '#ffffff'], broad: true, top: 4, d: 'M25.8 6.6 C34 8.6 38.4 15.4 38.4 24 C38.4 32.6 34 39.4 25.8 41.4 Z' }] },
  fleeting: { parts: [{ light: ['#141020', '#403858', '#a898c4', '#dcccec', '#fbf4ff', '#ffffff'], broad: true, d: 'M39.4 6 C28 7 16.4 14.6 14.4 27.4 L12.4 33 L7.6 41.6 L11.8 40 L16.4 33.4 C20.4 34 24 33 27.4 30.8 L25 28.4 L31.4 27 C33.4 24.8 35 22.4 36.2 19.8 L32.6 19 L37.6 16.4 C38.8 13 39.4 9.4 39.4 6 Z', in: [['M36.6 9 C28 14.6 20 22.4 13.4 34.6 L15.2 34.8 C21 24 28.6 16 36.6 9 Z', 5]] }] },
  vast: { parts: [{ light: ['#140c06', '#3e2616', '#765030', '#a87c50', '#dcb888', '#fff2d4'], d: `${arc(24, 24, 7.4, 4.4)} ${disc(24, 24, 2.2)}` }, { light: ['#160e06', '#483218', '#a07640', '#dcb274', '#f8e2b8', '#ffffff'], thin: true, d: [45, 135, 225, 315].map((a) => dart(a, 12.6, 22.4, 5.6)).join(' ') }] },
  smoking: { parts: [{ light: ['#12181a', '#2a3634', '#4e6260', '#98b8b0', '#d4e4de', '#f4fcfa'], d: arc(24, 32, 14.4, 5.2, 0, 360, 5.2, 7.4) }, { light: ['#12181a', '#2a3634', '#6a827e', '#b4d0c8', '#e8f4f0', '#ffffff'], thin: true, d: 'M19 22 C12 18.4 20.8 14 14 5.6 C25.4 10.4 19 16.4 24.4 22 Z M29.4 22 C22.4 18.4 31.2 14 24.4 5.6 C35.8 10.4 29.4 16.4 34.8 22 Z' }] },
  charging: { parts: [{ light: ['#1c0e08', '#3e1e10', '#7a3a1e', '#c86a3c', '#f2c09a', '#fff4ea'], top: 4, d: 'M6.6 24 L22.4 8.6 L22.4 17 L41 17 L36.4 24 L41 31 L22.4 31 L22.4 39.4 Z' }] },
  finisher: { parts: [{ light: ['#1c080a', '#3e1014', '#7a2028', '#c8404a', '#f2a0a6', '#fff0f0'], top: 4, d: 'M8 11.4 L11 8 L14 11.4 L14 36.6 L11 40 L8 36.6 Z M17 11.4 L20 8 L23 11.4 L23 36.6 L20 40 L17 36.6 Z M26 11.4 L33 6.6 L40 11.4 L40 36.6 L33 41.4 L26 36.6 Z' }] },
};

/** The same sign a little smaller, room left at the slab's foot. */
const fit = (d: string): string => d.replace(/(-?[\d.]+(?:e-?\d+)?) (-?[\d.]+(?:e-?\d+)?)/g, (_, x, y) => `${24 + (Number(x) - 24) * 0.88} ${6.4 + (Number(y) - 6.4) * 0.86}`);
const second = (r: Rune): Rune => ({ ...r, second: true, holes: r.holes?.map(fit), parts: r.parts.map((q) => ({ ...q, d: fit(q.d), in: q.in?.map(([d, n]) => [fit(d), n] as const), zones: q.zones?.map(([d, l]) => [fit(d), l] as const), out: q.out?.map(fit) })) });

// A SIGN OF CELLS MADE AN OUTLINE: a run of cells becomes a stroke, cells that touch by their corners a clean slant, a heap of them a plane with straight sides, a
// stroke's end a chiselled point, a cell alone a spark. Nothing of the stairs is left.
const CX = (x: number): number => 24 + (x - 4) * 4.5, CY = (y: number): number => 9 + y * 4.1, HALF = 2.35;
export function fromCells(on: (x: number, y: number) => boolean, half = HALF): string {
  const out: string[] = [], P = (q: readonly P2[]): void => { out.push(`M${q.map(([x, y]) => `${x} ${y}`).join(' L')} Z`); };
  for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) {
    if (!on(x, y)) continue;
    const c: P2 = [CX(x), CY(y)], next: P2[] = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && on(x + i, y + j)) next.push([i, j]);
    const [L, R, U, D] = [on(x - 1, y), on(x + 1, y), on(x, y - 1), on(x, y + 1)];
    if (!next.length) { P([[c[0], c[1] - half * 1.35], [c[0] + half * 1.25, c[1]], [c[0], c[1] + half * 1.35], [c[0] - half * 1.25, c[1]]]); continue; }
    // (its own round, square where a straight side ends)
    const sq = (dx: number, dy: number, h: boolean, v: boolean): P2[] => { const e: P2 = [c[0] + dx * half, c[1] + dy * half]; const square = h && v && on(x - dx, y - dy) && !on(x + dx, y) && !on(x, y + dy) && !on(x + dx, y - dy) && !on(x - dx, y + dy) && !on(x + dx, y + dy); const k = square ? 0.12 : 0.58; return [[e[0], e[1] - dy * half * k], [e[0] - dx * half * k, e[1]]]; };
    const tl = sq(-1, -1, R, D), tr = sq(1, -1, L, D), br = sq(1, 1, L, U), bl = sq(-1, 1, R, U);
    P([tl[0], tl[1], tr[1], tr[0], br[0], br[1], bl[1], bl[0]]);
    // (a point where a stroke ends)
    if (next.length === 1) { const [i, j] = next[0], l = Math.hypot(i, j), u: P2 = [-i / l, -j / l], n: P2 = [-u[1], u[0]]; P([[c[0] + n[0] * half * 0.96, c[1] + n[1] * half * 0.96], [c[0] + u[0] * half * 1.75, c[1] + u[1] * half * 1.75], [c[0] - n[0] * half * 0.96, c[1] - n[1] * half * 0.96]]); }
    for (const [i, j] of [[1, 0], [0, 1], [1, 1], [-1, 1]] as const) if (on(x + i, y + j)) {
      const e: P2 = [CX(x + i), CY(y + j)], l = Math.hypot(e[0] - c[0], e[1] - c[1]), n: P2 = [(-(e[1] - c[1]) / l) * half, ((e[0] - c[0]) / l) * half];
      P([[c[0] + n[0], c[1] + n[1]], [e[0] + n[0], e[1] + n[1]], [e[0] - n[0], e[1] - n[1]], [c[0] - n[0], c[1] - n[1]]]);
    }
    if (R && D) P([c, [CX(x + 1), CY(y)], [CX(x), CY(y + 1)]]);
    if (R && U) P([c, [CX(x + 1), CY(y)], [CX(x), CY(y - 1)]]);
    if (L && D) P([c, [CX(x - 1), CY(y)], [CX(x), CY(y + 1)]]);
    if (L && U) P([c, [CX(x - 1), CY(y)], [CX(x), CY(y - 1)]]);
  }
  return out.join(' ');
}
function meld([, cells, X, o, a, b]: readonly string[]): Rune {
  const rows = cells.split('/'), at = (x: number, y: number): string => rows[y]?.[x] ?? '.', any = (x: number, y: number): boolean => at(x, y) !== '.', parts: Part[] = [], seen = new Set<string>();
  // (each heap of cells that hang together; what of it burns in the second light is a place in it)
  for (let y = 0; y < 7; y++) for (let x = 0; x < 8; x++) {
    if (!any(x, y) || seen.has(`${x},${y}`)) continue;
    const heap = new Set<string>(), go = [[x, y]];
    while (go.length) { const [u, v] = go.pop()!; if (!any(u, v) || heap.has(`${u},${v}`)) continue; heap.add(`${u},${v}`); seen.add(`${u},${v}`); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) go.push([u + i, v + j]); }
    const mine = (u: number, v: number): boolean => heap.has(`${u},${v}`), bright = [...heap].filter((q) => { const [u, v] = q.split(',').map(Number); return at(u, v) === 'o'; }).length;
    // (three cells and more each way: a plane, not a stroke)
    const broad = [...heap].some((q) => { const [u, v] = q.split(',').map(Number); return [0, 1, 2].every((i) => [0, 1, 2].every((j) => mine(u + i, v + j))); });
    if (bright === heap.size) parts.push({ light: light(o || X), d: fromCells(mine), broad, thin: !broad, top: broad ? 4 : 5 });
    else parts.push({ light: light(X), d: fromCells(mine), broad, thin: !broad, top: broad ? (bright ? 3 : 4) : 5, zones: bright ? [[fromCells((u, v) => mine(u, v) && at(u, v) === 'o'), light(o)]] : undefined });
  }
  return { parts, of: [a, b] };
}

/** THE SIX WORDS OF 27 DEC 2026 (godot/scripts/hero_words.gd): laid after all the others, so that no other slab changes its face. */
const MELDS = HERO as unknown as { of: Record<string, string[]>; colorOf: Record<string, string> };
const SIX: Record<string, Rune> = {
  // (a hood, and two eyes in its dark)
  lurking: { parts: [{ light: ['#0a0c1e', '#20264e', '#46548e', '#7288cc', '#b4c4f4', '#f4f8ff'], broad: true, top: 4, d: 'M24 5 C33 10 40 19 41 41 L31.6 41 C35 33 34.6 22 24 15.6 C13.4 22 13 33 16.4 41 L7 41 C8 19 15 10 24 5 Z' },
    { light: ['#0a141e', '#1c4658', '#5cb8d0', '#b8f0fa', '#ffffff', '#ffffff'], thin: true, d: 'M15.8 25.2 L22.6 28.6 L21.4 32.2 C18.4 32 16.2 29.4 15.8 25.2 Z M32.2 25.2 L25.4 28.6 L26.6 32.2 C29.6 32 31.8 29.4 32.2 25.2 Z' }] },
  // (a banner planted, its cloth out in the wind)
  defiant: { parts: [{ light: ['#1a1206', '#4a3410', '#a47420', '#e2ac3c', '#ffdc8c', '#fffbe6'], broad: true, top: 4, d: 'M17 8 C24 4.6 29 12 40.6 8.4 L36 17 L40.6 26 C29 29.6 24 22.2 17 25.6 Z' },
    { light: ['#161008', '#3c2c18', '#84683c', '#c8a870', '#f4e0b4', '#ffffff'], d: 'M11 5 L15.4 5 L15.4 35.4 L20.4 35.4 L24 41 L6 41 L8.6 35.4 L11 35.4 Z' }] },
  // (two darts of light point to point, thin towards their backs, the sun at its height between them; no guard and no grip: with them they were two crosses lying down)
  dueling: { parts: [{ light: ['#1a0e06', '#4c2a12', '#a8622a', '#eca052', '#ffd6a0', '#fff8ec'], broad: true, d: [disc(24, 15, 5.4), ...[180, 225, 270, 315, 0].map((a) => spoke(a, 7.4, a === 270 ? 11.4 : 12.6, 1.7, 0.5, [24, 15]))].join(' ') },
    { light: ['#101420', '#3c4460', '#98a2c4', '#e4eaff', '#ffffff', '#ffffff'], d: ['M23.2 33 L17.8 36.5 L3 34.1 L3 31.9 L17.8 29.5 Z'].flatMap((d) => [d, mirror(d)]).join(' ') }] },
  // (the falling blade between its two posts)
  ruthless: { parts: [{ light: ['#100c0e', '#342a2e', '#6c5a60', '#a8929a', '#dccace', '#ffffff'], d: 'M8 6 L12.6 6 L12.6 41 L8 41 Z M35.4 6 L40 6 L40 41 L35.4 41 Z M12.6 6 L35.4 6 L35.4 10 L12.6 10 Z' },
    { light: ['#1c0a10', '#54202e', '#b04a58', '#f0949a', '#ffd6d6', '#ffffff'], broad: true, top: 4, d: 'M14.4 12.4 L33.6 12.4 L33.6 34.6 L14.4 23.4 Z', zones: [['M14.4 19.4 L33.6 30.4 L33.6 34.6 L14.4 23.4 Z', ['#1c0a10', '#54202e', '#ffd6d6', '#ffffff', '#ffffff', '#ffffff']]] }] },
  // (a blow caught on a shield's rim and thrown back)
  vengeful: { parts: [{ light: ['#14121e', '#3a3650', '#7c7898', '#bcb8d4', '#eceaf8', '#ffffff'], d: arc(20, 24, 18, 5.2, -62, 62) },
    { light: ['#1a1404', '#4e3e0c', '#b0902a', '#f4d458', '#fff2ac', '#fffdf0'], top: 4, d: 'M33 20.6 L33 27.4 L20.6 27.4 L20.6 35.6 L6 24 L20.6 12.4 L20.6 20.6 Z' }] },
  // (two horns, and the drop they have drawn)
  unholy: { parts: [{ light: ['#120a10', '#3a222e', '#785060', '#b88898', '#ead0d8', '#ffffff'], d: ['M21.6 27 C13 26.6 6.4 20 8.8 6 C12 14 16.4 17.4 23.2 18.4 Z'].flatMap((d) => [d, mirror(d)]).join(' ') },
    { light: ['#16040a', '#48081c', '#8e1230', '#cc2444', '#f4607a', '#ffd0d4'], broad: true, top: 4, d: 'M24 21 C26.4 26 31.4 29.4 31.4 34.6 C31.4 39 28.2 41.6 24 41.6 C19.8 41.6 16.6 39 16.6 34.6 C16.6 29.4 21.6 26 24 21 Z', in: [['M24 27 C26 30 28.4 32 28.4 35 C28.4 37.6 26.4 39 24 39 C21.6 39 19.6 37.6 19.6 35 C19.6 32 22 30 24 27 Z', 4]] }] },
};

/** THE 210 MELDS OF THE SIX AND FINISHER (tools/hero_melds/make.py): both words' own signs, half as large, the first above to the left and the second below to the right. */
const moved = (d: string, x: number, y: number, k: number): string => at(at(d, -24, -24), x, y, k);
function pair(a: string, b: string): Rune {
  const both = { ...OWN, ...SIX }, K = 0.56, put: readonly P2[] = [[15.4, 14.6], [32.8, 26.8]], parts: Part[] = [], holes: string[] = [];
  [a, b].forEach((w, i) => { const go = (d: string): string => moved(d, put[i][0], put[i][1], K); holes.push(...(both[w].holes || []).map(go));
    parts.push(...both[w].parts.map((q): Part => ({ ...q, d: go(q.d), out: q.out?.map(go), zones: q.zones?.map(([d, l]) => [go(d), l] as const), in: q.in?.map(([d, n]) => [go(d), n] as const) }))); });
  return { parts, holes: holes.length ? holes : undefined, of: [MELDS.colorOf[a], MELDS.colorOf[b]] };
}

/** A new meld's own picture (runes_names.ts); what of it is not of the first word's light burns in the second where it has no stone. */
const named = (k: string, X: Light, o: Light): Rune => { const r = NAMED[k](X, o); return { ...r, parts: r.parts.map((q) => ({ ...q, two: q.light !== X })) }; };

const RANKED = ['power', 'fire', 'frost', 'lightning', 'poison', 'twin', 'leech', 'volatile', 'precise', 'frenzied', 'guarding', 'lasting', 'fleeting', 'vast', 'swift', 'heavy', 'pulling', 'splitting', 'hexing', 'stilling', 'binding', 'piercing', 'bleeding', 'reaping', 'culling', 'surging'];
export const RUNES: Record<string, Rune> = { ...OWN, ...Object.fromEntries(RANKED.map((k) => [`${k}2`, second(OWN[k])])), ...Object.fromEntries(Object.entries(TODAY).map(([k, v]) => [k, DRAWN[k] ? { ...DRAWN[k](light(v[2]), light(v[3] || v[2])), of: [v[4], v[5]] as const } : meld(v)])), ...SIX,
  ...Object.fromEntries(Object.entries(MELDS.of as Record<string, string[]>).map(([k, [a, b]]) => [k, NAMED[k] ? { ...named(k, light(MELDS.colorOf[a]), light(MELDS.colorOf[b])), of: [MELDS.colorOf[a], MELDS.colorOf[b]] as const } : pair(a, b)])) };
