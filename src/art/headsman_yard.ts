// THE HEADSMAN'S YARD, ROOM TO FIGHT (the owner, 24 Dec 2026: "he can't move it's way too cluttered and confined"): his room on floor 2 sixteen tiles by
// seventeen, free in the middle, all that is his along its two far walls. The map-maker's own layout is left as it is (today's yard is built on it);
// this lays the wider room over it, the same as godot/scripts/headsman_yard.gd does in the game: both read godot/assets/yard_anew/yard.json.
// What stands in it is painted by yard_anew.ts.
import fs from 'node:fs';
import type { Layout } from './solid/world';

export type Yard = {
  rooms: Record<string, number[]>; blocked: number[][]; scaffold: number[]; gallows: number[]; ropes: number[]; baskets: number[]; grindstone: number[]; bell: number[];
  props: number[][]; torches: number[][]; banners: number[]; drain: number[]; stairs: number[][]; boss: number[];
};
export const YARD = JSON.parse(fs.readFileSync('godot/assets/yard_anew/yard.json', 'utf8')) as Yard;

/** The layout with his room widened: its floor and its walls, what may be broken in it, where the stairs down may open. */
export function widened(L: Layout, name: string): Layout {
  const now = YARD.rooms[name];
  if (!now) return L;
  const [x, y, w, h] = now, tiles = L.tiles.slice(), old = L.rooms.find((r) => r.kind === 'boss')!;
  const within = (q: { x: number; y: number }): boolean => q.x >= old.x && q.x < old.x + old.w && q.y >= old.y && q.y < old.y + old.h;
  const way = new Set(L.doors.filter((d) => d.kind === 'bossgate').flatMap((d) => d.way as number[]));
  for (let j = y - 1; j <= y + h; j++) for (let i = x - 1; i <= x + w; i++) {
    const c = j * L.w + i, edge = i < x || j < y || i === x + w || j === y + h;
    if (!way.has(c)) tiles[c] = edge ? 2 : 1;
  }
  let n = 0;
  const props = L.props.map((p) => { if (!within(p)) return p; const q = YARD.props[n++]; return { ...p, x: x + q[0], y: y + q[1] }; });
  return { ...L, tiles, props, rooms: L.rooms.map((r) => (r === old ? { ...r, x, y, w, h } : r)), stairs: L.stairs.map((s, i) => ({ ...s, x: x + YARD.stairs[i][0], y: y + YARD.stairs[i][1] })) };
}
