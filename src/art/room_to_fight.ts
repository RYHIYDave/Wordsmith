// ROOM TO FIGHT: what stood in the way of a boss's fight, stood along his hall's walls instead (tools/room_to_fight.py says where: godot/assets/room_to_fight.json; the
// game lays the same: godot/scripts/room_to_fight.gd). For the painters of places anew: the layout and its list of things, both with every such thing at its new place.
import fs from 'node:fs';
import type { Layout } from './solid/world';

const MOVES = JSON.parse(fs.readFileSync('godot/assets/room_to_fight.json', 'utf8')) as Record<string, (string | number)[][]>;

export function roomy<T extends { things: any[] }>(layout: Layout, T: T, name: string): [Layout, T] {
  const M = MOVES[name]?.filter((m) => m[0] !== '-');
  if (!M) return [layout, T];
  const walk = (layout.walk as ArrayLike<number> as number[]).slice(), at = (x: number, y: number): number => Math.floor(y) * layout.w + Math.floor(x);
  for (const m of M) walk[at(m[1] as number, m[2] as number)] = 1;
  for (const m of M) if (m.length > 3) walk[at(m[3] as number, m[4] as number)] = 0;
  const to = new Map(M.map((m) => [at(m[1] as number, m[2] as number), m]));
  const props = (layout.props as any[]).map((p) => { const m = to.get(at(p.x, p.y)); return m && m.length > 3 ? { ...p, x: m[3], y: m[4], tx: Math.floor(m[3] as number), ty: Math.floor(m[4] as number) } : p; });
  const things = T.things.map((t) => { const m = t[3] ? to.get(at(t[1], t[2])) : undefined; if (!m || m[0] !== t[0]) return t; const q = [...t]; q[1] = m[3]; q[2] = m[4]; return q; });
  return [{ ...layout, walk, props } as Layout, { ...T, things }];
}
