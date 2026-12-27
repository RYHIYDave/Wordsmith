// THE MOUNTAIN'S SECOND HALF, all of it: who, their lists, how many sides, their looks (behind MOUNTAIN_TWO_ANEW, off: act1/mountain_two.gd).
import { GOLEM } from './mountain2_golem';
import { CRAWLER } from './mountain2_crawler';
import { SCORPION } from './mountain2_scorpion';
import { DEER } from './mountain2_deer';
import { DROWNED_CLIPS as DROWNED, DROWNED_LOOKS } from './drowned_picked_art';
import { SPAWN, SPAWN_LOOKS } from './eyespawn_picked_art';
import { MARKS } from './mountain2_marks';
import { DROWNED_MARKS, DROWNED_MARK_LOOKS } from './drowned_marks_picked';
import { look } from './mountain2_solid';
import { VENOM_INK } from './scorpion_venom';
import type { Clip, Entry } from './mountain2_solid';
export const ALL: Record<string, Record<string, Clip>> = { golem: GOLEM, crawler: CRAWLER, scorpion: SCORPION, deer: DEER, spawn: SPAWN, drowned: DROWNED, ...MARKS, m_drowned: DROWNED_MARKS };
/** (the order of a figure of four sides among the eight: front, back, front to the left, back to the left) */
export const FOUR = [0, 1, 3, 5] as const;
export const SIDED: Record<string, 4 | 8> = { golem: 8, crawler: 4, scorpion: 8, deer: 4, spawn: 4, drowned: 4, m_golem: 4, m_scorpion: 4, m_deer: 4, m_drowned: 4 };
const r7 = (s: string): string[] => s.split(' ').map((c) => '#' + c);
/** THEIR LOOKS, for nothing: the same pictures in other lists of colours, and with something left out. */
export const LOOKS: Record<string, Entry[][]> = {
  golem: [look({}), look({ stone: r7('1c1638 383054 5a4a6c 7c6a80 9c8c88 bcaaa0 e0d0bc'), mass: r7('1c1638 32284e 4c3e64 685874 867480 a69492 cebeaa') }), look({ stone: r7('141434 262a50 40486e 5a6486 7a8498 a0a8a8 ccd0c4'), mass: r7('121230 21244a 343a62 4a5276 646e88 868f9c b4bab4') })],
  crawler: [look({}), look({ shell: r7('1a0a30 32124a 501e68 712e86 9048a2 b476bc e2bee2'), lip: r7('22103e 441e62 6a3486 9052a6 b47ac2 d2a8d8 f4e2f4') }), look({ shell: r7('0e0c34 1a1852 2a2874 3e3c96 5a5ab2 868aca c6cae8'), lip: r7('141444 28286c 424494 6466b4 8c90ce b8bce2 e6e8f8'), mask: r7('1c0824 3a102e 621c36 8e2e38 b44c3e d87e58 f8c49a') })],
  scorpion: [look({}), look({ plate: r7('0e0820 1c1238 302052 4a346e 6a4e8a 9880ac d2c4d8') }), look({ plate: r7('090a16 10161e 19252a 28383a 3e5049 647668 aebaa0'), joint: r7('1c0a1e 3a1228 641e2c 92342e b85638 d88858 f4c694') })],
  deer: [look({}), look({ hide: r7('14101f 28202e 403642 5a4e54 786a64 9c8e7e ccc0a6'), hidedark: r7('0e0b1a 1c1728 2c2636 403844 584e54 766c68 a49a8a') }, ['moss']), look({ hide: r7('0c0e1c 181c2a 282e36 3a4242 525a4c 747a5e a8a886'), hidedark: r7('090a16 121522 1e232c 2d3336 40473f 5c624e 8a8c70'), moss: r7('170d22 2c1a30 482c3a 694642 8c664e b08c68 dcc49a') })],
  spawn: SPAWN_LOOKS,
  drowned: DROWNED_LOOKS,
  m_golem: [look({})], m_scorpion: [VENOM_INK], m_deer: [look({}).map((e, i): Entry => (i === 1 || i === 2 ? [26, 15, 34, 235] : e))], m_drowned: DROWNED_MARK_LOOKS,
};
