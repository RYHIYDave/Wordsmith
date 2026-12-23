// THE MOUNTAIN'S SMALL ONES, all of them: who, their lists, their looks (behind MOUNTAIN_SMALL_ANEW, off: godot/scripts/act1/small_anew.gd).
import { DEVIL } from './mountain_devil';
import { LEECH } from './mountain_leech';
import { RUBBLING } from './mountain_rubbling';
import { WOLF } from './mountain_wolf';
import { VULTURE } from './mountain_vulture';
import { look } from './mountain_solid';
import type { Clip, Entry } from './mountain_solid';
export const ALL: Record<string, Record<string, Clip>> = { rubbling: RUBBLING, leech: LEECH, wolf: WOLF, vulture: VULTURE, devil: DEVIL };
/** THEIR LOOKS, for nothing: the same pictures in another list of colours, and with something left out (a splinter, an ear, a feather). */
export const LOOKS: Record<string, Entry[][]> = {
  rubbling: [look({}), look({ stone: ['#22163a', '#46305c', '#7a5468', '#ac7c64', '#d8b080', '#f4d6a0', '#fff4d2'], ochre: ['#1d1838', '#3a3560', '#5f5f8c', '#968fa0', '#cfbfa6', '#f2e2ba', '#fffbe6'] }, ['shard']), look({ stone: ['#181636', '#30305c', '#525886', '#8088a4', '#b4b8bc', '#dfe0d2', '#fdfdf0'], shard: ['#22163a', '#46305c', '#7a5468', '#ac7c64', '#d4a468', '#f0cb88', '#fff0c4'] })],
  wolf: [look({}), look({ fog: ['#241f42', '#453e6a', '#6c628c', '#9a90ae', '#c6bfcc', '#e8e2e2', '#ffffff'], ear: ['#241f42', '#453e6a', '#6c628c', '#9a90ae', '#c6bfcc', '#e8e2e2', '#ffffff'], fogdark: ['#1a1634', '#2c264e', '#4a426c', '#6a608a', '#9086a6', '#b8b0c0', '#e0dade'] }, ['ear']), look({ fog: ['#16203e', '#2c4466', '#4a6c88', '#74a0a8', '#a8ccc4', '#d6ecdc', '#fbfff4'], ear: ['#16203e', '#2c4466', '#4a6c88', '#74a0a8', '#a8ccc4', '#d6ecdc', '#fbfff4'], fogdark: ['#101830', '#1c2e4a', '#30506a', '#4e7486', '#7698a0', '#a2bebc', '#d0e2d8'] })],
  leech: [look({}), look({ slime: ['#0c0820', '#1a122e', '#2c2032', '#443430', '#665038', '#9c8850', '#f4eec0'], rust: ['#1c0a22', '#40122a', '#741e2c', '#a83628', '#d8603a', '#f4a060', '#ffe8b8'] }), look({ slime: ['#060a22', '#0a1832', '#10303c', '#184a4c', '#2a6a62', '#5ca488', '#dcfce8'], rust: ['#16142c', '#2c2c36', '#58503a', '#8c8038', '#bcb048', '#e4dc78', '#fffcd0'] })],
  vulture: [look({}), look({ plume: ['#120f28', '#221f40', '#3a3a58', '#58586e', '#7e7c82', '#aca496', '#e0d4b4'], quill: ['#0e0c22', '#181632', '#28284a', '#3e4060', '#5a5c76', '#868690', '#c0b8a8'] }, ['feather']), look({ plume: ['#180c26', '#321832', '#50283a', '#70383e', '#925046', '#ba7c5c', '#e6bc90'], quill: ['#100c22', '#201432', '#36203c', '#502e42', '#6c3e48', '#946050', '#c8987a'] })],
  devil: [look({}), look({ sand: ['#2c0a2e', '#60183a', '#a03a34', '#d0683c', '#f0a050', '#ffd080', '#fff6cc'] }), look({ sand: ['#260a34', '#4c1240', '#801e40', '#b43440', '#dc6048', '#f89c68', '#ffe0b0'] })],
};
