// LOOKING AT HIM while he is being drawn:      npx tsx tools/first/ranger_look.ts <out.png> [GUARD] [sides] [times] [floors] [black]
import { dress } from './ranger_dress';
import { paintRanger } from '../../src/art/first/ranger';
import { RF_BODY, RF_SIDES } from '../../src/art/first/ranger_bones';
import type { Bones, RfSide } from '../../src/art/first/ranger_bones';
import * as STAND from '../../src/art/first/ranger_stand';
import { solve } from '../../src/art/skeleton';
import { FLOORS, black, sheet } from './ranger_sheet';
const [out = 'look.png', name = 'GUARD', sides = 'all', times = '4', floors = 'grey', flat = ''] = process.argv.slice(2);
const t0 = Date.now(), q = (STAND as unknown as Record<string, Bones>)[`RF_${name}`], s = solve(RF_BODY, q), around = dress(s, Number(process.env.SECS ?? 3), name === 'TOWN' ? 0.5 : 1);
const list = (sides === 'all' ? RF_SIDES : sides.split(',')) as RfSide[], half = Math.ceil(list.length / (list.length > 4 ? 2 : 1));
const pics = list.map((side) => { const p = paintRanger(s, q, side, around).drawn; if (process.env.PARTS) { const n = new Map<string, number>(); for (const a of p.part) if (a >= 0) n.set(p.names[a], (n.get(p.names[a]) ?? 0) + 1); console.log(side, [...n].sort((a, b) => b[1] - a[1]).map(([a, b]) => `${a} ${b}`).join(', ')); } if (flat.startsWith('only:')) { const want = flat.slice(5).split('+'); for (let i = 0; i < p.part.length; i++) if (p.part[i] >= 0) { const nm = p.names[p.part[i]], k = want.findIndex((w) => nm.startsWith(w)); if (k >= 0) p.px.d.set([[255, 60, 60], [60, 120, 255], [255, 220, 40], [255, 60, 255], [60, 255, 120]][k % 5], i * 4); else { const g = (p.px.d[i * 4] + p.px.d[i * 4 + 1] + p.px.d[i * 4 + 2]) / 6 + 30; p.px.d.set([g, g, g], i * 4); } } return p.px; } return flat ? black(p.px) : p.px; });
const rows = floors.split(',').flatMap((fl) => [pics.slice(0, half), pics.slice(half)].filter((r) => r.length).map((r) => r.map((px) => ({ px, floor: FLOORS[fl] }))));
sheet(out, rows, Number(times));
console.log(`${Date.now() - t0} ms`);
