// THE CENSOR'S COLOURS IN OTHER LIGHTS: each of his stuffs' seven tones (art/censor_anew.ts), by day and in three other lights. No picture of him is painted twice:
// his dots are numbers in a list of colours, and the list is what changes (tools/censor_anew_night.ts bakes it; godot/scripts/censor_anew_hall.gd shows it).
//   0   IN THE DARK HALL: his ink is wet: cloth nearly black, along every fold a broken white shine; the faces and his own mask bone white, seen first
//   1   IN A FACE'S LOOK, on the side it falls on: warm, hard, bone white and blue black
//   2   DRIED: no shine left, old paint
const RAMPS: readonly (readonly [string, readonly string[], readonly string[], readonly string[], readonly string[]])[] = [
  ['wet', ['#080a16', '#0e1424', '#172136', '#243450', '#4a6284', '#9db4cc', '#f4f8fa'],
    ['#04060d', '#070b16', '#0b1221', '#101a2d', '#243652', '#b4cadf', '#ffffff'],
    ['#0c0e1a', '#1c2238', '#33405e', '#5c6f8c', '#a4b4c0', '#eee8d6', '#fffdf0'],
    ['#1b1a21', '#28272e', '#38363c', '#4a474b', '#625e60', '#827c78', '#a39c92']],
  ['sheen', ['#080a17', '#0e1425', '#172137', '#243451', '#243452', '#9db4cd', '#f4f8fb'],
    ['#22314a', '#7c96b6', '#a6bcd4', '#c8d9ea', '#121d32', '#f0f6fa', '#ffffff'],
    ['#8a8880', '#e6dfcc', '#f6efda', '#fff8e4', '#8e98a4', '#fffdf4', '#ffffff'],
    ['#2c2b31', '#403d42', '#4e4a4d', '#5c5759', '#4a474b', '#88827c', '#a8a196']],
  ['lining', ['#070812', '#0b0e1c', '#111728', '#1a2338', '#28364e', '#40526c', '#7088a0'],
    ['#04050c', '#060914', '#0a0f1c', '#0d1422', '#17233a', '#2e4460', '#6f8ca8'],
    ['#0a0a14', '#161a2a', '#283042', '#425066', '#74808c', '#b4b2a8', '#e8e2d0'],
    ['#19181e', '#232228', '#302e33', '#403d41', '#524e50', '#6a6562', '#8a8379']],
  ['bones', ['#070813', '#0b0e1d', '#111729', '#1a2339', '#28364f', '#40526d', '#7088a1'],
    ['#5a5f74', '#7c8092', '#989ca8', '#aeb0b6', '#d2d0c8', '#eae4d4', '#fbf6e8'],
    ['#4a4c58', '#7e7c7c', '#aca698', '#d2c9b2', '#eee4ca', '#fdf5de', '#fffdf2'],
    ['#3a3840', '#55525a', '#74706f', '#928c84', '#aea698', '#c6bdaa', '#dcd3be']],
  ['dead', ['#22263c', '#383e56', '#565e76', '#7e8596', '#a6aab2', '#c8c8c6', '#e6e2d8'],
    ['#1c2034', '#9a9eac', '#bfc0c6', '#d6d4d0', '#eae6da', '#f8f3e6', '#ffffff'],
    ['#262430', '#9c968a', '#c8bfaa', '#e4dac0', '#f8eed4', '#fff9e6', '#ffffff'],
    ['#2e2c34', '#5e5a5c', '#837d78', '#a19a8e', '#bcb3a2', '#d2c8b4', '#e6dcc8']],
  ['plaster', ['#30344e', '#535974', '#848a9e', '#b8bac2', '#dedcd8', '#f6f1e6', '#ffffff'],
    ['#545a74', '#9297aa', '#c2c4cc', '#e2e1de', '#f4f1ea', '#fffcf4', '#ffffff'],
    ['#6a645e', '#a89f8e', '#d6ccb4', '#f0e7cf', '#fdf6e2', '#fffdf2', '#ffffff'],
    ['#4c484c', '#78726e', '#9c958a', '#bab19f', '#d2c8b4', '#e6dcc6', '#f4ead6']],
  ['linen', ['#2c2a3e', '#4c4654', '#7a6c68', '#a8967e', '#d0be9c', '#ecdec0', '#fdf6e2'],
    ['#262a40', '#454a60', '#70748a', '#9c9da6', '#c4c0b8', '#e2dac6', '#fbf3df'],
    ['#4e4038', '#87705a', '#b89d76', '#dcc494', '#f4e2b6', '#fff3d2', '#fffbe8'],
    ['#38343a', '#544c4c', '#746a62', '#958878', '#b4a58e', '#ccbea4', '#e0d4ba']],
  ['bamboo', ['#2a2030', '#4e3a36', '#7e6040', '#ae8a52', '#d4b474', '#f0daa2', '#fff6d8'],
    ['#231f34', '#46404e', '#736862', '#a69273', '#d2bd90', '#f0deb2', '#fffaea'],
    ['#4a3428', '#87643c', '#b88c4c', '#dcb464', '#f6d88c', '#fff0bc', '#fffbe4'],
    ['#38302e', '#54463c', '#76634c', '#96805e', '#b49c74', '#ccb48c', '#e0cca6']],
  ['lacquer', ['#0a0a14', '#141624', '#202638', '#323c52', '#5a6c86', '#a8bccc', '#ffffff'],
    ['#05060d', '#0a0e1a', '#111a2c', '#162236', '#2c4060', '#c8dae8', '#ffffff'],
    ['#101019', '#242638', '#3e465c', '#68748a', '#aab4bc', '#eee8d8', '#ffffff'],
    ['#1c1b21', '#2b2a30', '#3e3b40', '#524e52', '#6c6766', '#8a837c', '#aaa294']],
  ['ink', ['#05060e', '#090c18', '#101828', '#1b2940', '#40587a', '#a4bcd4', '#ffffff'],
    ['#04050c', '#070a14', '#0c1322', '#142036', '#567499', '#c0d4e8', '#ffffff'],
    ['#0a0a12', '#161828', '#28304a', '#48587a', '#94a4b8', '#e6e2d4', '#ffffff'],
    ['#1a191f', '#25242a', '#333137', '#444146', '#5a5658', '#7c7671', '#a0998e']],
];
const rgb = (h: string): number[] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const at = new Map<string, readonly [number, number]>();
RAMPS.forEach(([, day], r) => day.forEach((c, t) => { const k = rgb(c).join(); if (!at.has(k)) at.set(k, [r, t]); }));
/** The colour `c` in the light `row`; and whether it is one of his stuffs' own tones. What is none (his burning slits, brass, a hand's warm side) stays, but dried it fades. */
export function inLight(c: readonly number[], row: number): { c: number[]; own: boolean } {
  const q = at.get(c.join());
  if (q) return { c: rgb(RAMPS[q[0]][2 + row][q[1]]), own: true };
  if (row < 2) return { c: [...c], own: false };
  const g = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15;
  return { c: [g * 0.8 + 18, g * 0.77 + 16, g * 0.72 + 16].map(Math.round), own: false };
}
