// THE SIX HEROES, EACH IN ONE LINE: what the Quill writes on the wet floor in the pair's entrance (godot/scripts/boss_cines/scraper.gd; baked
// by tools/bake_pair_entrance.ts). Each is ONE stroke, the nib never lifted, that ends at the point of the weapon, made from the hero's own
// picture (assets/heroes): what tells him from the others at a glance, and no more.
//
// HOW A LINE IS SAID: points "x,y" in a sheet 200 wide and 200 high (down is down), joined by a smooth curve; "!" a corner; "*1.4" how hard
// the nib is pressed from there on. Its thick and thin are a broad nib's, held always at one slant (NIB), as a pen's are.

export type HeroOf = 'warrior' | 'ranger' | 'mage' | 'warlock' | 'tinkerer' | 'brawler';
export const SHEET = 200;
/** Turned about, so that the weapon, where the line ends, is on the Quill's side (the Ranger's and the Warlock's are there already). */
export const TURNED: readonly HeroOf[] = ['warrior', 'mage', 'tinkerer', 'brawler'];
/** The nib's slant (degrees), and its line at its thinnest and its broadest, in the sheet's measure. */
const NIB = 38;
const THIN = 0.95;
const BROAD = 5;

export const PORTRAITS: Record<HeroOf, string> = {
  // his sword upright in his fist, his round shoulder, the scarf, the pointed helm and its beak, the other shoulder, his tabard's torn hem
  warrior: `34,-2! 25,16! 36,114! 12,110! 13,119! 68,115! 67,106! 51,109! 45,14! 34,-2! 43,112! 48,140!
    43,149 50,154 56,147 48,140! 38,134 35,124 42,117 56,114 65,120 65,130 60,137 48,140! 68,152 86,154 100,146!
    96,130 82,124! 62,120 50,104 54,86 70,76 88,80 98,94 96,112 82,124! 88,106 80,92 58,92! 72,102 78,112 74,122!
    82,124! 98,110 96,98 88,86! 76,66 75,40 88,12 112,-14! 120,8 136,22 150,40! 176,68! 158,82 130,92 104,92 88,86!
    93,68 96,53! 124,45*2 156,47! 126,55 98,57*1! 110,72 118,91!
    142,96 164,86! 152,108 122,114 98,104 88,86! 106,100 134,104 164,86!
    176,82 190,92 194,108 184,122 168,124 156,112 158,98 170,92! 178,102 178,112 168,124!
    164,142 158,156! 132,164 100,158! 88,197! 106,180! 118,200! 131,181! 146,199! 158,156! 172,164 188,154`,
  // the arrow on the string, his bow, the scarf, the broad flat cap, his nose and his moustache, his cloak
  ranger: `199,104! 184,95! 188,104! 184,112! 199,104! 102,112! 150,34! 161,26 173,44 171,72 183,103 173,132 175,158 163,178 151,174! 102,112!
    92,106 84,112 86,122 98,124 104,116 94,114! 84,132 62,142 46,134 42,116 54,100 76,92!
    96,102 116,98 122,90 100,88 78,84! 68,72 72,58 76,46! 100,52 128,41!
    129,48! 114,46 104,50! 110,57 120,57 129,48! 130,56 143,66! 131,71! 144,77 156,68 152,60! 150,76 134,82 120,75 104,80 94,74!
    106,84 122,84! 122,96 114,104! 98,94 84,78 78,62 76,46!
    54,50 38,40 42,22 60,12! 42,-10 14,-20 -12,-8! 6,-6! 0,4! 18,0! 16,11! 32,6! 34,16! 48,12 60,12! 22,-8! 60,12!
    88,0 122,6 144,26 158,42! 132,40 104,46 76,46!
    64,60 66,80 76,92! 46,104 30,134 22,196! 40,184 58,197 76,183 96,196 106,170 102,144 98,124!`,
  // her staff and its leaf of crystal, her wide sleeve, her plait, the great hat with its bent point, her cloak
  mage: `37,0! 53,40 39,62! 23,42 37,0! 38,30! 36,66! 20,199! 34,104! 24,110 28,121 41,119 43,107 33,103! 58,112 80,106!
    76,138 48,146! 45,121! 74,136 90,116 98,102! 88,92 99,84 88,76 97,66! 86,76 98,85 86,94 97,104 86,114 96,124 88,138! 100,126 87,114 98,102! 116,106 132,97 135,88! 139,82! 134,74!
    124,72 118,77! 125,81 131,78 134,72! 134,64!
    112,65 80,73 48,74 44,62 72,52 88,49! 96,24 112,0 136,-6 158,12! 136,15 136,32 145,47! 118,55 88,49! 90,58 118,64 148,56! 145,47!
    178,48 194,60 172,68 134,64! 124,92! 116,106!
    140,110 158,122 166,146 170,172 182,197! 150,187 124,198 98,187 70,197! 84,162 78,138!`,
  // the flame over his clawed hand, his long sleeve, the hood with its two horns and nothing in it but eyes, his robe
  warlock: `170,-6! 158,20 144,36 145,57 160,68 180,65 189,48 182,28 170,-6! 168,32 159,50 169,61 176,47 168,32!
    196,40! 199,64 186,84 164,89 144,82 134,64 133,46! 143,70 155,77! 158,58! 166,77 177,75! 182,58! 186,84!
    178,114 156,146 122,154! 134,122 146,90! 132,106 116,112!
    136,88 140,64 130,42! 150,30 156,10 144,-10! 141,10 126,22 106,17 86,22! 68,10 66,-10! 50,10 56,32 76,42! 64,64 72,88 92,106 106,114! 116,112!
    128,84 126,62 107,44! 92,52 86,66! 90,77 100,78 104,71! 86,66! 104,71! 110,71! 128,65! 124,77 114,78 110,71! 104,71! 86,66! 84,86 92,102 106,114!
    84,106 54,112 38,134 30,166 18,199! 42,188 60,200 82,188! 90,152 106,126! 114,158 120,191! 142,199 154,184 148,148`,
  // her spanner over her shoulder, the goggles pushed up on her brow, the hair tied up and falling, her fist on her hip
  tinkerer: `28,0! 33,21! 47,23! 54,4! 69,17 67,38 53,47! 63,120! 50,123! 38,49! 20,41 15,18 28,0! 52,114!
    42,106 38,118 47,128 62,126 68,116 60,108 48,110! 70,124 86,120 90,106! 68,100 74,90 96,88!
    98,80 88,68 83,54! 74,43 80,29 95,28 104,40 97,52 83,54! 92,44 104,40! 108,28 124,27 131,40 123,51 108,50 104,40! 118,36 131,40!
    128,26 108,16! 126,2 130,-20! 114,-10! 108,-34 90,-32! 96,-14! 80,-24 70,-12! 86,-2! 76,0 74,18! 90,12 100,18 108,16! 122,22 131,40!
    131,53! 119,55 112,61! 119,66 127,63 131,53! 139,64! 130,68! 130,77 119,85 104,83 98,80! 112,76 122,74!
    113,84 114,92! 136,90 156,100 174,122 187,142! 166,150 148,154! 138,146 146,137 156,144 151,153! 160,134 144,114!
    148,152 150,174 156,199! 118,190 82,199! 87,160 86,120! 108,106 128,91! 114,114 90,138! 118,150 148,152!`,
  // the ends of his headband flying, his jaw, his great bare shoulder and arm, both fists up
  brawler: `0,24! 22,8 42,22 60,12 80,28! 56,36 36,30 4,56! 36,46 60,48 80,41! 80,28! 104,33 131,27! 133,39! 104,45 80,41!
    75,26 82,6 106,-4 126,6 131,27! 134,46! 118,46 110,51! 118,56 128,55 134,46! 146,60! 134,63! 136,70! 124,72 114,70! 124,74 135,73! 134,82 120,92 104,88 90,72 84,52!
    93,47 98,58 90,66! 98,78 102,92! 82,94 52,92 30,108 24,134 36,156 58,158 74,142 74,122! 54,132 36,156!
    48,176 74,192 102,182 126,154! 122,140 128,128! 122,112 126,98! 138,92 152,93 164,97! 168,104! 150,103! 169,107! 170,114! 151,113! 170,117! 168,124! 150,122! 166,128 146,134 128,128!
    124,118 130,108 146,108! 166,97! 164,84 170,76! 182,73 194,76! 197,84! 184,84! 198,88! 198,96! 185,95! 196,101 182,106 170,103!
    188,112 194,136 178,164 146,172! 138,188 142,200! 110,192 78,199! 74,192`,
};

export interface InkDot {
  x: number;
  y: number;
  /** The way it goes there (a unit), half its breadth, and how much of the whole line is behind it (0 to 1). */
  dx: number;
  dy: number;
  r: number;
  s: number;
}
type P2 = [number, number];
interface Knot {
  p: P2;
  corner: boolean;
  press: number;
}
const knotsOf = (said: string): Knot[] => {
  let press = 1;
  return said
    .trim()
    .split(/\s+/)
    .map((w) => {
      const m = /^(-?[\d.]+),(-?[\d.]+)(\*[\d.]+)?(!)?$/.exec(w);
      if (!m) throw new Error(`not a point of a line: ${w}`);
      if (m[3]) press = Number(m[3].slice(1));
      return { p: [Number(m[1]), Number(m[2])], corner: !!m[4], press };
    });
};
/** The whole line, a dot every `step` of the sheet's measure; `flat` how much of its height is kept (it lies on the floor). */
export function lineOf(who: HeroOf, step = 0.25, flat = 1, wide = 1): InkDot[] {
  // (said from the weapon's point; written the other way, so that the point is the last of it)
  const K = knotsOf(PORTRAITS[who]).reverse();
  if (TURNED.includes(who)) for (const q of K) q.p[0] = SHEET - q.p[0];
  const pts: { p: P2; press: number }[] = [];
  for (let i = 0; i + 1 < K.length; i++) {
    const a = K[i];
    const b = K[i + 1];
    const L = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    // (its way through a point: along from the one before to the one after, as long as this piece; at a corner, none of its own)
    const way = (k: number): P2 | null => {
      if (K[k].corner || k === 0 || k === K.length - 1) return null;
      const d: P2 = [K[k + 1].p[0] - K[k - 1].p[0], K[k + 1].p[1] - K[k - 1].p[1]];
      const l = Math.hypot(d[0], d[1]) || 1;
      return [(d[0] / l) * L, (d[1] / l) * L];
    };
    const chord: P2 = [b.p[0] - a.p[0], b.p[1] - a.p[1]];
    let m0 = way(i);
    let m1 = way(i + 1);
    // (out of a corner into a curve: the curve's own bend carried on; from corner to corner a sure line, very slightly bowed, as a hand's is)
    if (!m0 && m1) m0 = [1.5 * chord[0] - 0.5 * m1[0], 1.5 * chord[1] - 0.5 * m1[1]];
    else if (m0 && !m1) m1 = [1.5 * chord[0] - 0.5 * m0[0], 1.5 * chord[1] - 0.5 * m0[1]];
    else if (!m0 && !m1) {
      const bow = L > 24 ? 0.05 * (i % 2 ? 1 : -1) : 0;
      m0 = [chord[0] - chord[1] * bow, chord[1] + chord[0] * bow];
      m1 = [chord[0] + chord[1] * bow, chord[1] - chord[0] * bow];
    }
    const n = Math.max(2, Math.ceil((L * 1.3) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const h = (u: 0 | 1): number => (2 * t3 - 3 * t2 + 1) * a.p[u] + (t3 - 2 * t2 + t) * (m0 as P2)[u] + (-2 * t3 + 3 * t2) * b.p[u] + (t3 - t2) * (m1 as P2)[u];
      pts.push({ p: [h(0), h(1)], press: a.press + (b.press - a.press) * t });
    }
  }
  pts.push({ p: K[K.length - 1].p, press: K[K.length - 1].press });
  let far = 0;
  const at = pts.map((q, i) => (i ? (far += Math.hypot(q.p[0] - pts[i - 1].p[0], q.p[1] - pts[i - 1].p[1])) : 0));
  const c = Math.cos((NIB * Math.PI) / 180);
  const s = Math.sin((NIB * Math.PI) / 180);
  const raw = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 3)].p;
    const b = pts[Math.min(pts.length - 1, i + 3)].p;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (b[0] - a[0]) / l;
    const dy = (b[1] - a[1]) / l;
    // (across the nib's slant its line is broad, along it thin; it begins and ends in a point)
    const across = Math.abs(dx * s + dy * c);
    const ends = Math.min(1, at[i] / 9, (far - at[i]) / 7);
    return { x: q.p[0], y: q.p[1] * flat, dx, dy, r: ((THIN + (BROAD - THIN) * Math.pow(across, 1.4)) * q.press * wide * (0.25 + 0.75 * ends)) / 2, s: at[i] / far };
  });
  // (its breadth changed no quicker than a hand turns)
  const N = 14;
  return raw.map((q, i) => {
    let sum = 0;
    let k = 0;
    for (let j = Math.max(0, i - N); j <= Math.min(raw.length - 1, i + N); j++, k++) sum += raw[j].r;
    return { ...q, r: sum / k };
  });
}
/** How long the line is, in the sheet's measure. */
export function lineLong(who: HeroOf): number {
  const d = lineOf(who, 1);
  return d.reduce((a, q, i) => (i ? a + Math.hypot(q.x - d[i - 1].x, q.y - d[i - 1].y) : 0), 0);
}
