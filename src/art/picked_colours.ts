// THE STUFFS OF THE MONSTERS PAINTED AS HE PICKED THEM (picked_solid.ts): added to the end of the dead's one list of colours (dead_solid.ts PALETTE).
// --- WHAT HE IS MADE OF: seven tones each, the dark first. The darks are the prison's and the yard's own (yard_anew.ts: stone, iron, cloth, bone). ---
export const enum P { Bone, Iron, Rust, Wine, Cord, Steel, Void, Pink, Air, Flame, Old, Ember }
const rgb = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];
const ramp = (...s: string[]): [number, number, number][] => s.map(rgb);
export const PICKED_RAMPS = [
  /* bone  */ ramp('#2a1e4c', '#4a3a6a', '#75628a', '#a894a2', '#d6c4ae', '#f2e5c4', '#fffbea'),
  /* iron  */ ramp('#16143a', '#262654', '#3a3c70', '#53588c', '#7178a6', '#9ba6c4', '#dfe8ee'),
  /* rust  */ ramp('#241232', '#40203e', '#643246', '#8c4a48', '#b26a4c', '#d49460', '#f2c890'),
  /* wine  */ ramp('#220a28', '#3a1034', '#58183f', '#7c264e', '#a03a5e', '#c25a70', '#e68c90'),
  /* cord  */ ramp('#160f2a', '#281a3a', '#40294a', '#5e3e54', '#80585c', '#a67c6a', '#d2ae8c'),
  /* steel */ ramp('#1a1a40', '#30325e', '#4a5080', '#6c76a0', '#98a4c2', '#c8d4e2', '#fbfdf8'),
  /* void  */ ramp('#0e0a22', '#0e0a22', '#120d2a', '#171132', '#1c1539', '#211a40', '#261e47'),
  /* pink  */ ramp('#7a1058', '#c0206a', '#ff4f8a', '#ff4f8a', '#ff86aa', '#ffc4d2', '#fff4ea'),
  /* air   */ ramp('#3a3560', '#565078', '#787090', '#9c92a6', '#c2b6ba', '#e2d8cc', '#fff8ea'),
  /* flame */ ramp('#7a1058', '#c0206a', '#ff4f8a', '#ff7a6c', '#ffb070', '#ffd98a', '#fff0a0'),
  /* old   */ ramp('#251a44', '#40325e', '#665274', '#91808c', '#b5a08e', '#d4c2a0', '#f0e3c4'),
  /* ember */ ramp('#2c0f42', '#641a50', '#a43058', '#e0585c', '#ff966a', '#ffcc8e', '#fff2cc'),
];
/** The seam: October's own deep indigo. */
export const SEAM = rgb('#130f30');
/** What is added to the dead's one list of colours (dead_solid.ts PALETTE): the seam, the edge of light as strong as the rulebook has it, then these stuffs. */
export const PICKED_COLOURS = [[...SEAM, 255], [255, 79, 138, 110], ...PICKED_RAMPS.flatMap((r) => r.map((c) => [...c, 255]))] as [number, number, number, number][];
