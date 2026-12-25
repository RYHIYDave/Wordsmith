// THE COLOURS OF THE THINGS IN THE BAG: the heroes' own, seven tones each, going to violet and indigo.
import { ramp7 } from './items_bench';

// --- THE HEROES' OWN COLOURS (their painters')
export const STEEL = ramp7('#17123a', '#2f2864', '#4a4390', '#7d76c4', '#aca6e2', '#dcd8f8', '#fffdf2');
export const IRON = ramp7('#120f2a', '#232144', '#3a3860', '#5a5882', '#8482a6', '#b6b4cc', '#f2f0f4');
export const BRASS = ramp7('#2a1230', '#54262c', '#86501e', '#bc8424', '#e6b640', '#fbe084', '#fffbe0');
export const RED = ramp7('#260a2c', '#4c0f36', '#821830', '#b8222e', '#dc302c', '#f8543e', '#ff9468');
export const WINE = ramp7('#140420', '#260728', '#3f0b32', '#5e103a', '#821a42', '#ae2c4c', '#d45462');
export const MAIL = ramp7('#120e2c', '#1f1a48', '#332d6a', '#4b458c', '#6c66ae', '#9590ce', '#c8c4ea');
export const CORD = ramp7('#1e0f20', '#40202a', '#6a3830', '#965a3a', '#c08450', '#e2b276', '#f8dca8');
export const LEATHER = ramp7('#1c0c22', '#38182a', '#5a2c2a', '#824a30', '#aa6e40', '#d09a62', '#f0cc98');
export const DARKHIDE = ramp7('#140a22', '#26102e', '#3e1a3e', '#5a284c', '#7c405c', '#a4647a', '#d49c9c');
export const OAK = ramp7('#20122a', '#3e2230', '#663a2e', '#8f5a34', '#b88046', '#dcac6c', '#f6dca4');
export const BOWWOOD = ramp7('#12103a', '#221d62', '#342d8c', '#4a42b0', '#6a62d0', '#8e86ea', '#bab2fa');
export const STAFFWOOD = ramp7('#151236', '#241f58', '#373080', '#504aa6', '#726cc4', '#a09cdc', '#d4cced');
export const LIGHT = ramp7('#0a4a66', '#0f7f9c', '#1ca6c4', '#3cdce8', '#8af4f4', '#d8fffa', '#ffffff');
export const WOOL = ramp7('#101638', '#143a4a', '#185a44', '#258242', '#50aa46', '#94d05a', '#e2f3a0');
export const LINING = ramp7('#0c0a24', '#120e2e', '#1a143c', '#241c4c', '#30265c', '#403470', '#584a88');
export const LINEN = ramp7('#22183a', '#483a56', '#7c6c78', '#a89890', '#d0bfa2', '#ecdcba', '#fff8e0');
export const STRAP = ramp7('#1c0e22', '#301826', '#46262a', '#6a3f30', '#8a5a3c', '#b08050', '#d8ac78');
export const BONE = ramp7('#2a1e46', '#4a3a68', '#7a6688', '#ac9a9e', '#d6cab4', '#f4ecd0', '#fffef0');
export const BLUE = ramp7('#101440', '#1a2468', '#263a9c', '#3a5cd0', '#6890f0', '#a8c8fc', '#f0f8ff');
export const AMBER = ramp7('#2c0f28', '#58241c', '#8e4a14', '#c87c1c', '#eeb03c', '#fbdc80', '#ffffff');
export const EMBER = ramp7('#3a0c28', '#6c161c', '#a83214', '#e05c18', '#f88c34', '#fcc070', '#fff4d8');
export const GARNET = ramp7('#30081e', '#5c0c26', '#94142e', '#cc2634', '#ee5248', '#fc9880', '#fff0e4');
export const ICE = ramp7('#1c3470', '#2c5aa0', '#4a8ccc', '#7ebce8', '#b0e0f8', '#dcf6ff', '#ffffff');
export const BRONZE = ramp7('#1c1230', '#3a2436', '#62403a', '#8e6638', '#b88e48', '#dcba74', '#f8e6b4');
export const PEAT = ramp7('#0e1426', '#182a34', '#28443e', '#416246', '#658454', '#94a872', '#ccd2a4');
export const INK = ramp7(...Array.from({ length: 7 }, () => '#0e0a22'));
/** What a quality's fittings and its stone are made of. */
export const TRIM = [IRON, STEEL, BRASS, BRONZE] as const, STONE = [GARNET, BLUE, AMBER, EMBER] as const;
export const D = Math.PI / 180;
