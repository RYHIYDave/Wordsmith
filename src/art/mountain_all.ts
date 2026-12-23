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
  wolf: [look({}), look({ fog: ['#1c1838', '#322e56', '#4c4a74', '#66668c', '#7e80a0', '#9a9cb4', '#c0c2ce'], ear: ['#1c1838', '#322e56', '#4c4a74', '#6a6a90', '#8c8eaa', '#b0b4c4', '#dadce0'], fogdark: ['#141030', '#211c44', '#322e58', '#46426e', '#605e88', '#8080a2', '#a6a8bc'] }, ['ear']), look({ fog: ['#101c3a', '#1c3656', '#305672', '#48768a', '#6292a0', '#82acb2', '#b0d0cc'], ear: ['#101c3a', '#1c3656', '#305672', '#4c7a8e', '#70a0a8', '#9ac4c2', '#cce6dc'], fogdark: ['#0c142e', '#142444', '#20385a', '#305270', '#487088', '#6892a0', '#92b4ba'] })],
  leech: [look({}), look({ slime: ['#0c0820', '#1a122e', '#2c2032', '#443430', '#665038', '#9c8850', '#f4eec0'], rust: ['#1c0a22', '#40122a', '#741e2c', '#a83628', '#d8603a', '#f4a060', '#ffe8b8'] }), look({ slime: ['#060a22', '#0a1832', '#10303c', '#184a4c', '#2a6a62', '#5ca488', '#dcfce8'], rust: ['#16142c', '#2c2c36', '#58503a', '#8c8038', '#bcb048', '#e4dc78', '#fffcd0'] })],
  vulture: [look({}), look({ plume: ['#120f28', '#221f40', '#3a3a58', '#58586e', '#7e7c82', '#aca496', '#e0d4b4'], quill: ['#0e0c22', '#181632', '#28284a', '#3e4060', '#5a5c76', '#868690', '#c0b8a8'] }, ['feather']), look({ plume: ['#180c26', '#321832', '#50283a', '#70383e', '#925046', '#ba7c5c', '#e6bc90'], quill: ['#100c22', '#201432', '#36203c', '#502e42', '#6c3e48', '#946050', '#c8987a'] })],
  devil: [look({}), look({ sand: ['#381a34', '#62343e', '#985a44', '#c48858', '#e6b884', '#f8dcb4', '#fff8e6'] }, ['stream']), look({ sand: ['#321a2c', '#60382e', '#965c30', '#c48c3c', '#e6bc68', '#f8e2a4', '#fffadc'] }, ['stream'])],
};
