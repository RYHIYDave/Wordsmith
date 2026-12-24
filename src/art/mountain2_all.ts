// THE MOUNTAIN'S SECOND HALF, all of it: who, their lists, how many sides, their looks (behind MOUNTAIN_TWO_ANEW, off: act1/mountain_two.gd).
import { GOLEM } from './mountain2_golem';
import { CRAWLER } from './mountain2_crawler';
import { SCORPION } from './mountain2_scorpion';
import { DEER } from './mountain2_deer';
import { DROWNED } from './mountain2_drowned';
import { SPAWN } from './mountain2_spawn';
import { MARKS } from './mountain2_marks';
import { look } from './mountain2_solid';
import type { Clip, Entry } from './mountain2_solid';
export const ALL: Record<string, Record<string, Clip>> = { golem: GOLEM, crawler: CRAWLER, scorpion: SCORPION, deer: DEER, spawn: SPAWN, drowned: DROWNED, ...MARKS };
/** (the order of a figure of four sides among the eight: front, back, front to the left, back to the left) */
export const FOUR = [0, 1, 3, 5] as const;
export const SIDED: Record<string, 4 | 8> = { golem: 8, crawler: 4, scorpion: 8, deer: 4, spawn: 4, drowned: 4, m_golem: 4, m_scorpion: 4, m_deer: 4, m_drowned: 4 };
const r7 = (s: string): string[] => s.split(' ').map((c) => '#' + c);
/** THEIR LOOKS, for nothing: the same pictures in other lists of colours, and with something left out. */
export const LOOKS: Record<string, Entry[][]> = {
  golem: [look({}), look({ stone: r7('20163a 403058 6a4e62 947062 b89a78 d8be98 f4e4c0'), ochre: r7('1a1836 33335c 545a84 858598 b9ab98 dccaa4 f6ebc8'), mass: r7('1c1638 32284e 4c3e64 685874 867480 a69492 cebeaa') }), look({ stone: r7('151432 2a2b52 484d74 6e7690 989ca4 c0c0b4 e6e4d0'), ochre: r7('120f28 22203f 36365a 505270 71768c 9ba0a8 d2d4d0'), mass: r7('121230 21244a 343a62 4a5276 646e88 868f9c b4bab4') })],
  crawler: [look({}), look({ shell: r7('1a0a30 32124a 501e68 712e86 9048a2 b476bc e2bee2'), lip: r7('22103e 441e62 6a3486 9052a6 b47ac2 d2a8d8 f4e2f4') }), look({ shell: r7('0e0c34 1a1852 2a2874 3e3c96 5a5ab2 868aca c6cae8'), lip: r7('141444 28286c 424494 6466b4 8c90ce b8bce2 e6e8f8'), mask: r7('1c0824 3a102e 621c36 8e2e38 b44c3e d87e58 f8c49a') })],
  scorpion: [look({}), look({ plate: r7('0e0820 1c1238 302052 4a346e 6a4e8a 9880ac d2c4d8') }), look({ plate: r7('0c0a18 1a1628 2c263e 443c56 625870 8e8496 cac2c8'), joint: r7('1c0a1e 3a1228 641e2c 92342e b85638 d88858 f4c694') })],
  deer: [look({}), look({ hide: r7('14101f 28202e 403642 5a4e54 786a64 9c8e7e ccc0a6'), hidedark: r7('0e0b1a 1c1728 2c2636 403844 584e54 766c68 a49a8a') }, ['moss']), look({ hide: r7('0c0e1c 181c2a 282e36 3a4242 525a4c 747a5e a8a886'), hidedark: r7('090a16 121522 1e232c 2d3336 40473f 5c624e 8a8c70'), moss: r7('170d22 2c1a30 482c3a 694642 8c664e b08c68 dcc49a') })],
  spawn: [look({}), look({ bark: r7('0a0a18 161a28 262e32 3a443a 545e44 7a805a b0b088'), root: r7('0c0e1a 1a1f28 2c332e 444a38 60644a 888862 bcb88e') }), look({ bark: r7('100e20 221f34 38344a 545060 747078 9c988e d0c8ac'), peat: r7('0d0b1a 1b1728 2c2636 423a42 5c5250 80745f b4a684'), root: r7('120e1e 25202e 3c343e 585050 787066 a09680 d0c6a2') })],
  drowned: [look({}), look({ coat: r7('160c1e 2a1830 422a38 5c3f40 7a5a4c a08064 ccb48c'), iron: r7('0e0b1c 1d1428 30202e 46303a 5e4244 7c5f56 a68c7c') }), look({ coat: r7('0a101e 14202e 213440 354b4e 50645a 778668 acb48a'), iron: r7('0b0c1c 1a1d33 2e334a 484f62 687078 949890 ccccb8'), weed: r7('0e0b18 1f1826 322a32 4a413c 66594a 8c7c5e bcac84'), flesh: r7('0c1020 182034 283450 3c4e68 5a6e7c 8494908 b8bcae'.replace('8494908', '849490')) })],
  m_golem: [look({})], m_scorpion: [look({})], m_deer: [look({})], m_drowned: [look({})],
};
