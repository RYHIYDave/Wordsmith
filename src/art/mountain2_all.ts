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
  golem: [look({}), look({ stone: r7('20163a 403058 6a4e62 947062 b89a78 d8be98 f4e4c0'), ochre: r7('1a1836 33335c 545a84 858598 b9ab98 dccaa4 f6ebc8') }), look({ stone: r7('151432 2a2b52 484d74 6e7690 989ca4 c0c0b4 e6e4d0'), ochre: r7('120f28 22203f 36365a 505270 71768c 9ba0a8 d2d4d0'), slate: r7('20163a 403058 6a4e62 8a6a62 a8866a c8a880 ecd4aa') })],
  crawler: [look({}), look({ shell: r7('180a24 2e1436 4a2246 683856 885668 a87c80 d6b4ac'), leg: r7('1a1024 34202c 543634 785040 9c7450 c0a070 e8d4a4') }), look({ shell: r7('0e0e28 1a1c3e 2a2f58 40486e 5c6684 8088a0 bcc0c4'), lip: r7('161832 2a2e4c 444a68 666c82 8c909a b4b4ac dedac4'), leg: r7('180c24 301830 4c2a38 6e4240 906048 b48e66 e0c698') })],
  scorpion: [look({}), look({ plate: r7('120c24 22183a 382a4e 524060 706070 96868a c8bcac'), joint: r7('0e0a1c 1c1430 2e2240 443450 5e4c60 807078 b0a498') }), look({ plate: r7('20142c 40283c 684a4a 90705a b4946e d2b88a f2e2b8'), joint: r7('1a1026 341e30 543638 785442 9c7850 c0a06c e6d09c') })],
  deer: [look({}), look({ hide: r7('14101f 28202e 403642 5a4e54 786a64 9c8e7e ccc0a6'), hidedark: r7('0e0b1a 1c1728 2c2636 403844 584e54 766c68 a49a8a') }, ['moss']), look({ hide: r7('0c0e1c 181c2a 282e36 3a4242 525a4c 747a5e a8a886'), hidedark: r7('090a16 121522 1e232c 2d3336 40473f 5c624e 8a8c70'), moss: r7('170d22 2c1a30 482c3a 694642 8c664e b08c68 dcc49a') })],
  spawn: [look({}), look({ bark: r7('0a0a18 161a28 262e32 3a443a 545e44 7a805a b0b088'), root: r7('0c0e1a 1a1f28 2c332e 444a38 60644a 888862 bcb88e') }), look({ bark: r7('100e20 221f34 38344a 545060 747078 9c988e d0c8ac'), peat: r7('0d0b1a 1b1728 2c2636 423a42 5c5250 80745f b4a684'), root: r7('120e1e 25202e 3c343e 585050 787066 a09680 d0c6a2') })],
  drowned: [look({}), look({ coat: r7('160c1e 2a1830 422a38 5c3f40 7a5a4c a08064 ccb48c'), iron: r7('0e0b1c 1e1628 342530 503a3a 6e5444 94785a c8ac80') }), look({ coat: r7('0a101e 14202e 213440 354b4e 50645a 778668 acb48a'), iron: r7('0b0c1c 1a1d33 2e334a 484f62 687078 949890 ccccb8'), weed: r7('0e0b18 1f1826 322a32 4a413c 66594a 8c7c5e bcac84'), flesh: r7('0c1020 182034 283450 3c4e68 5a6e7c 8494908 b8bcae'.replace('8494908', '849490')) })],
  m_golem: [look({})], m_scorpion: [look({})], m_deer: [look({})], m_drowned: [look({})],
};
