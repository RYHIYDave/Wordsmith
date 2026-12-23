// WHAT IS PAINTED ON THE PYRAMID'S WALLS: scenes, each telling one thing, its people in bands of different height; no figure in one of them
// is another's double. (art/pyramid_floor.ts lays them on the walls; tools/godot_pyramid_floor.ts bakes them; godot/scripts/pyramid_floor.gd
// turns their heads, each in its own time.)
//
// A SCENE is flat, as on the wall: x to the right, y up from the ground its people stand on, in picture dots. What never moves is one picture;
// every head that can turn is a picture of its own, laid on it, with three looks: `a` along its own way, `o` out of the wall, `g` along its way
// but its eye gone back. (Looking behind it is `a` turned over.)

import { PAINT, clamp } from './pyramid';
import { rnd } from './endless_splash';

export type Dots = Map<number, string>;
type P2 = readonly [number, number];
const C = PAINT;
const INK = '#21121c', WOOD = '#8a5a2c', LIGHT = '#f6dfae', STONE = '#c8a26a', GREY = '#8d8494', TAN = '#d9a860', BLACK = '#3a2a38';
/** The wall's band for them: from the ground line up to the frieze. */
export const BAND = 112;
const STRIDE = 4096, UP = 200;

/** Paints on a wide wall: (0, 0) the ground at its left end. */
export class Wall {
  readonly d: Dots = new Map();
  set(x: number, y: number, c: string): void { this.d.set((UP - y) * STRIDE + x + 500, c); }
  get(x: number, y: number): string | undefined { return this.d.get((UP - y) * STRIDE + x + 500); }
  static at(q: number): [number, number] { return [(q % STRIDE) - 500, UP - Math.floor(q / STRIDE)]; }
  lay(inside: (x: number, y: number) => boolean, c: string, x0: number, y0: number, x1: number, y1: number, line: string | null): void {
    x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
    const w = x1 - x0 + 1, on = new Uint8Array(w * (y1 - y0 + 1));
    const is = (x: number, y: number): boolean => x >= x0 && x <= x1 && y >= y0 && y <= y1 && on[(y - y0) * w + x - x0] === 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inside(x + 0.5, y + 0.5)) on[(y - y0) * w + x - x0] = 1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (is(x, y)) this.set(x, y, line && (!is(x - 1, y) || !is(x + 1, y) || !is(x, y - 1) || !is(x, y + 1)) ? line : c);
  }
  poly(p: readonly P2[], c: string, line: string | null = C.line): void {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    this.lay((x, y) => {
      let k = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) k = !k;
      return k;
    }, c, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), line);
  }
  limb(p: readonly P2[], w0: number, w1: number, c: string, line: string | null = C.line): void {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), m = Math.max(w0, w1);
    this.lay((x, y) => {
      for (let i = 0; i + 1 < p.length; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1];
        const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1));
        if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) < (w0 + ((w1 - w0) * (i + t)) / (p.length - 1)) / 2) return true;
      }
      return false;
    }, c, Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) + m, Math.max(...ys) + m, line);
  }
  oval(x: number, y: number, rx: number, ry: number, c: string, line: string | null = C.line): void {
    this.lay((a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 < 1, c, x - rx, y - ry, x + rx, y + ry, line);
  }
  box(x: number, y: number, w: number, h: number, c: string, line: string | null = C.line): void { this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, line); }
  string(p: readonly P2[], c: string = C.line, w = 1.2): void { this.limb(p, w, w, c, null); }
}

// ---------------------------------------------------------------------------------------------------------------------------
// HEADS, dot for dot. H hair, B band, S skin, D its shade, E ear, K kohl, W white, I iris, R lip, C a colour of its own.

const S_SIDE = ['...HHHHHH..', '..HHHHHHHH.', '..BBBBBBBB.', '..SSSSHHHHH', '..SKKKSHHHH', '..SWIKKHHHH', '.SSSSSSSHHH', '.SSSSSSEHHH', '..RRSSSHHHH', '..SSSSSHHHH', '...SSSSHHH.', '....SSSHHH.'];
const S_FRONT = ['..HHHHH', '.HHHHHH', '.BBBBBB', '.HSSSSS', '.HKKKSS', '.HKIWSS', '.ESSSSD', '.HSSSSD', '.HHSSRR', '.HHSSSS', '.HH.SSS', '.HH..SS'];
const M_SIDE = ['.....HHHHHHH...', '...HHHHHHHHHH..', '..HHHHHHHHHHHH.', '..BBBBBBBBBBBB.', '..BBBBBBBBBBBB.', '..SSSSSSHHHHHHH', '..SSSSSSSHHHHHH', '..SKKKKKSHHHHHH', '..SSSSSSSHHHHHH', '..SKKKKSSSHHHHH', '..SWIIWKKSHHHHH', '.SSSKKKSSSEEHHH', '.SSSSSSSSSEEHHH', 'SSSSSSSSSSSHHHH', '.DSSSSSSSSSHHHH', '..RRRSSSSSHHHHH', '..DDSSSSSSHHHHH', '..RRSSSSSHHHHHH', '...SSSSSSHHHHHH', '.....DSSSSHHHH.', '......SSSSHHH..'];
const M_FRONT = ['....HHHHH', '..HHHHHHH', '.HHHHHHHH', '.BBBBBBBB', '.BBBBBBBB', '.HHSSSSSS', '.HHSSSSSS', '.HHKKKKSS', '.HHSSSSSS', '.HHSKKKSS', '.HSKWIWKS', '.EESKKKSD', '.EESSSSSD', '.HHSSSSDD', '.HHSSSSSS', '.HHSSSRRR', '.HHHSSSDD', '.HHHSSSRR', '.HHH.SSSS', '.HHH..DSS', '.HHH..SSS'];
const L_SIDE = ['.......HHHHHHHHH......', '.....HHHHHHHHHHHHH....', '....HHHHHHHHHHHHHHH...', '...HHHHHHHHHHHHHHHHH..', '...BBBBBBBBBBBBBBBBB..', '...BBBBBBBBBBBBBBBBBB.', '...SSSSSSSHHHHHHHHHHH.', '...SSSSSSSSHHHHHHHHHH.', '...SSSSSSSSSHHHHHHHHH.', '...SKKKKKKSSHHHHHHHHH.', '...SSSSSSSKSHHHHHHHHH.', '...SSKKKKKSSSHHHHHHHH.', '..SSKWIIWWKKKSHHHHHHH.', '..SSKWIIWKKSSSEEHHHHH.', '.SSSSKKKKSSSSSEEHHHHH.', '.SSSSSSSSSSSSSEHHHHHH.', 'SSSSSSSSSSSSSSSHHHHHH.', '.DDSSSSSSSSSSSHHHHHHH.', '..SSSSSSSSSSSSHHHHHHH.', '..RRRRSSSSSSSSHHHHHHH.', '..DDDDSSSSSSSSHHHHHHH.', '..RRRSSSSSSSSHHHHHHHH.', '..SSSSSSSSSSSHHHHHHHH.', '...SSSSSSSSSSHHHHHHHH.', '....SSSSSSDDHHHHHHHH..', '.......DDSSSSHHHHHHH..', '........SSSSSSHHHHHH..', '........SSSSSSHHHHHH..'];
const L_FRONT = ['.....HHHHHHH', '...HHHHHHHHH', '..HHHHHHHHHH', '.HHHHHHHHHHH', '.BBBBBBBBBBB', 'HBBBBBBBBBBB', 'HHHHSSSSSSSS', 'HHHSSSSSSSSS', 'HHHSSSSSSSSS', 'HHHSKKKKKSSS', 'HHHKSSSSSSSS', 'HHHSSKKKKSSS', 'HHKKKWIIWKSS', 'HEESKWIIWKSD', 'HEESSKKKKSSD', 'HHESSSSSSSSD', 'HHHSSSSSSSSD', 'HHHSSSSSSSDD', 'HHHSSSSSSSDD', 'HHHSSSSSSSSS', 'HHHHSSSSRRRR', 'HHHHSSSSSDDD', 'HHHHSSSSSRRR', 'HHHH.SSSSSSS', 'HHHH..SSSSSS', 'HHHH...DDSSS', 'HHHH....DDDD', 'HHHH...SSSSS'];
const FACES = { s: [S_SIDE, S_FRONT, 3], m: [M_SIDE, M_FRONT, 5], l: [L_SIDE, L_FRONT, 5] } as const;
type Size = keyof typeof FACES;
/** BEASTS' heads. C the beast's colour, D its darker, H black, B its cloth, K, W, I, R as above, T a tooth. */
const BEASTS: Record<string, { a: string[]; o: string[] }> = {
  jackal: {
    a: ['.........HH.HH.', '........HHH.HH.', '........HHHHHH.', '.......HHHHHHH.', '.....HHHHHHHHH.', '...HHHKIWHHHHHB', 'HHHHHHHHHHHHBBB', 'HHHHHHHHHHBBBBB', '.HHHHHHHBBBLBBB', '....HHHBBBLLBBB', '......BBBBBBBB.', '......BBLLLBBB.', '......BBBBBBBB.'],
    o: ['.HH......HH..', '.HHH....HHH..', '.HHHH..HHHH..', '.HHHHHHHHHH..', '.HHHHHHHHHH..', 'BHIWHHHHIWHB.', 'BHHHHHHHHHHB.', 'BBHHHHHHHHBB.', 'BLBHHHHHHBLB.', 'BLBBHHHHBBLB.', 'BBBBBHHBBBBB.', 'BLLB.KK.BLLB.', 'BBBB....BBBB.'],
  },
  falcon: {
    a: ['.....CCCCCC....', '...CCCCCCCCC...', '..CCCCCCCCCCC..', '.CWWKKKCCCCCBB.', '.WWKIIKWCCCBBB.', 'GGWWKKWWCCBBBB.', 'GG.WWKWWCBBLBB.', 'G...WKWWBBLLBB.', '.....WWBBBBBBB.', '......BBBLLLBB.', '......BBBBBBBB.', '......BBLLLBB..'],
    o: ['....CCCCC....', '..CCCCCCCCC..', '.CCCCCCCCCCC.', 'BCWWWCCCWWWCB', 'BWKIKWGWKIKWB', 'BWWKWGGGWKWWB', 'BLWKWWGWWKWLB', 'BLBWWWGWWWBLB', 'BBBBWWWWWBBBB', 'BLLBB...BBLLB', 'BBBB.....BBBB', '.BBB.....BBB.'],
  },
  ibis: {
    a: ['.......CCCC....', '......CCCCCC...', '.....CCIKCCCBB.', '...HHHCCCCCBBB.', '.HHH..CCCCBBBB.', 'HH....CCCBBLBB.', 'H......CBBLLBB.', 'H......BBBBBBB.', '......BBBLLLBB.', '......BBBBBBBB.', '......BBLLLBB..'],
    o: ['....CCCCC....', '...CCCCCCC...', 'B.CIKCCCKIC.B', 'BBCCCCHCCCCBB', 'BLBCCHHHCCBLB', 'BLBBCHHHCBBLB', 'BBBBB.H.BBBBB', 'BLLBB.H.BBLLB', 'BBBB..H..BBBB', 'BLLB..H..BLLB', '.BBB.....BBB.'],
  },
  cat: { a: ['.C...C.....', '.CC.CC.....', '.CCCCCC....', 'CIKCCCCC...', 'CCCCCCCC...', 'KWWCCCCC...', '.WWCCCC....'], o: ['C.....C....', 'CC...CC....', 'CCCCCCC....', 'CIKCKIC....', 'CCCKCCC....', '.CWKWC.....', '..WWW......'] },
  lion: {
    a: ['.....DDDDDD....', '...CCDDDDDDDD..', '..CCCCDDDDDDDD.', '.CCKIWDDDDDDDD.', 'CCCCCCCDDDDDDD.', 'KCCCCCCDDDDDDD.', 'KCCCCCDDDDDDDD.', '.WWWCCDDDDDDD..', '.KKWWDDDDDDDD..', '..WWDDDDDDDD...', '....DDDDDDD....'],
    o: ['...DDDDDDDD....', '.DDDCDDDDCDDD..', '.DDCCCCCCCCDD..', 'DDCCCCCCCCCCDD.', 'DDCIKCCCCKICDD.', 'DDCCCCCCCCCCDD.', 'DDDCCCKKCCCDDD.', 'DDDCWWKKWWCDDD.', '.DDDWKWWKWDDD..', '.DDDDWWWWDDDD..', '...DDDDDDDD....'],
  },
  beast: {
    a: ['..............DDDD...', '.........CCC.DDDDDD..', '.......CCCCCCDDBBDDD.', '......CCKIWCCDDBDDDDD', 'CCCCCCCCCCCCCDBBDDDDD', 'CCCCCCCCCCCCCDDBBDDDD', 'TKTKTKTKTKCCCDDBDDDDD', '.CCCCCCCCCCCDDBBDDDD.', '..CCCCCCCCCDDDDBDDDD.', '...........DDDDDDDD..'],
    o: ['....DDDDDDDDDD.......', '..DDDBDDDDDDBDDD.....', '.DDBCCCDDDDCCCBDD....', '.DDCKIWCCCCWIKCDD....', '.DDCCCCCCCCCCCCDD....', '.DDBCCCCCCCCCCBDD....', '.DDDBCHCCCCHCBDDD....', '..DDBCCCCCCCCBDD.....', '..DDDTKTKTKTTDDD.....', '....DCCCCCCCCD.......', '.....CCCCCCCC........'],
  },
  croc: { a: ['...........CCC.........', '.CC......CCIKCCC.......', 'CCCCCCCCCCCCCCCCCCC....', 'CTKTKTKTKTKCCCCCCCCCC..', '.CCCCCCCCCCCCCCCCCCCC..'], o: ['.............CCC...CCC.', '............CCIKC.CKICC', '............CCCCCCCCCCC', '.............CCHCCCHCC.', '.............CTKTKTKTC.', '..............CCCCCCC..'] },
  giraffe: {
    a: ['.....K..K.....', '.....C..C.CC..', '....CCCCCCCC..', '..CCCKIWCDC...', '.CCCCCCCCCC...', 'CCCCCDCCCC....', 'KCCCCCCCCC....', '.CCCC.CCDC....'],
    o: ['....K....K....', '....C....C....', '.CC.CCCCCC.CC.', '..CCCCCCCCCC..', '...KICCCCIK...', '...CCCDCCCC...', '....CCCCCC....', '....CKCCKC....', '.....CCCC.....'],
  },
  leopard: {
    a: ['....CC.CC...', '...CCCCCCC..', '..CCKIWCDCC.', '.CCCCCCCCCC.', 'KCCCCCDCCCC.', '.WWCCCCCCC..', '..WWCCCDC...'],
    o: ['.CC....CC...', '.CCCCCCCC...', 'CCCDCCDCCC..', 'CCIKCCKICC..', 'CDCCCCCCDC..', '.CWWKKWWC...', '..CWWWWC....'],
  },
  bird: { a: ['..CCC.', '.CKICC', 'GCCCCC', '..CCCC'], o: ['.CCCC.', 'CKCCKC', '.CGGC.', '..CC..'] },
  ape: { a: ['...DDDDD..', '..DDDDDDD.', '.CCKIDDDDD', 'CCCCCCDDDD', 'KCCCCDDDDD', '.RRCCDDDD.'], o: ['..DDDDDD..', '.DDDDDDDD.', 'DDIKCCKIDD', 'DDCCCCCCDD', 'DDCCKKCCDD', '.DDCRRCDD.'] },
};
const BEAST_COLOURS: Record<string, { C?: string; D?: string }> = {
  jackal: {}, falcon: { C: '#8a5a2c' }, ibis: { C: '#fff3d6' }, cat: { C: '#d08a3c' }, lion: { C: '#e2a852', D: '#a8562a' }, beast: { C: '#2f8a64', D: '#c8703e' }, croc: { C: '#3f8a58' }, giraffe: { C: '#e2a852', D: '#a8562a' }, leopard: { C: '#eeb03c', D: '#5a2c22' }, bird: { C: '#3558bc' }, ape: { C: '#c8906a', D: '#7c6b58' },
};
export type Wig = 'long' | 'short' | 'bald' | 'cap' | 'king' | 'tail' | 'wrap';
export interface Head { size?: Size; beast?: string; wig?: Wig; hair?: string; band?: string; skin?: string; beard?: boolean; top?: 'feather' | 'cone' | 'lotus' | 'crown' | 'sun' | 'plume2' | 'bun'; iris?: string; tint?: string }
export type Look = 'a' | 'o' | 'g';
export const LOOKS: readonly Look[] = ['a', 'o', 'g'];
const mapped = (w: Wall, rows: readonly string[], of: (c: string, i: number, j: number) => string): void => {
  const wide = Math.max(...rows.map((q) => q.length)), x0 = -Math.floor(wide / 2), high = rows.length;
  const at = (i: number, j: number): string => rows[j]?.[i] ?? '.';
  for (let j = -1; j <= high; j++) for (let i = -1; i <= wide; i++) {
    const c = at(i, j);
    if (c !== '.') w.set(x0 + i, high - 1 - j, of(c, i, j));
    else if (j < high && [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)].some((q) => q !== '.')) w.set(x0 + i, high - 1 - j, C.line);
  }
};
/** (the iris gone to the other end of its white) */
const glance = (rows: readonly string[]): string[] => rows.map((q) => q.replace(/([KW]*)(I+)([KW]*)/, (all, a: string, b: string, c: string) => {
  const l = (a + b + c).split(''), n = b.length;
  const eye = l.join('').replace(/I/g, 'W'), last = Math.min(eye.lastIndexOf('W'), l.length - 1);
  return last < 0 ? all : eye.slice(0, last - n + 1) + 'I'.repeat(n) + eye.slice(last + 1);
}));
/** ONE HEAD, facing the picture's left, its neck's foot at (0, 0). */
export function headOf(H: Head, look: Look): Dots {
  const w = new Wall();
  if (H.beast) {
    const B = BEASTS[H.beast], K = BEAST_COLOURS[H.beast];
    const of: Record<string, string> = { C: H.tint ?? K.C ?? BLACK, D: K.D ?? BLACK, H: BLACK, B: H.band ?? C.lapis, L: C.gold, G: C.gold, K: INK, W: '#fbeecb', I: H.iris ?? (['cat', 'lion', 'jackal', 'beast', 'croc', 'falcon'].includes(H.beast) ? '#f4bc4a' : INK), R: '#8a3324', T: '#fbeecb' };
    mapped(w, look === 'o' ? B.o : look === 'g' ? glance(B.a) : B.a, (c) => of[c]);
    return w.d;
  }
  const [side, front, neck] = FACES[H.size ?? 's'];
  const wig = H.wig ?? 'long', skin = H.skin ?? C.skin, fair = skin === C.fair;
  let rows: string[] = look === 'o' ? front.map((q) => q + [...q.slice(0, -1)].reverse().join('')) : look === 'g' ? glance(side) : [...side];
  const n = rows.length;
  if (wig === 'short' || wig === 'cap') rows = rows.map((q, j) => (j >= n - neck ? q.replace(/H/g, '.') : q));
  if (wig === 'bald' || wig === 'wrap') rows = rows.map((q, j) => (j >= n - neck ? q.replace(/H/g, '.') : look === 'o' ? q.replace(/[HB]/g, j > n * 0.35 ? '.' : 'S') : q.replace(/[HB]/g, 'S').replace(j > n * 0.62 ? /S{2}(\.*)$/ : /$^/, '..$1')));
  if (wig === 'tail') rows = rows.map((q, j) => (j < n - neck ? q : look === 'o' ? q.replace(/H/g, '.') : q.replace(/H+/, (m) => '.'.repeat(Math.max(0, m.length - 2)) + 'HH')));
  const hair = H.hair ?? C.hair, band = H.band ?? C.gold;
  const cut = Math.round(n * 0.28);
  const of = (c: string, i: number, j: number): string => {
    if (c === 'H') return wig === 'king' ? ((look === 'o' ? j : j + Math.floor(i / 3)) % 3 === 0 ? C.lapis : C.gold) : wig === 'cap' && j < cut + 2 ? band : hair;
    if (c === 'B') return wig === 'king' ? C.gold : band;
    if (c === 'S') return wig === 'wrap' && j < cut + 1 ? band : skin;
    return { D: fair ? '#b97a34' : '#96482a', E: fair ? '#b97a34' : '#96482a', K: INK, W: '#fbeecb', I: H.iris ?? INK, R: fair ? '#b4502f' : '#8a3324' }[c] ?? c;
  };
  const wide = Math.max(...rows.map((q) => q.length)), chin = look === 'o' ? 0 : -Math.floor(wide * 0.22), k = n / 28;
  const mid = look === 'o' ? 0 : 1.5 * k;
  if (H.top === 'crown') { w.poly([[mid - 8 * k, n - 6 * k], [mid - 10 * k, n + 3 * k], [mid - 5 * k, n + 13 * k], [mid - 1 * k, n + 16 * k], [mid + 3 * k, n + 13 * k], [mid + 8 * k, n + 3 * k], [mid + 7 * k, n - 6 * k]], '#fff3d6'); }
  if (H.top === 'feather') w.poly([[mid + 2 * k, n - 3], [mid + 1 * k, n + 10 * k], [mid + 6 * k, n + 14 * k], [mid + 7 * k, n - 2]], C.green);
  if (H.top === 'plume2') for (const s of [0, 1]) w.poly([[mid - 4 * k + s * 6 * k, n - 3], [mid - 5 * k + s * 7 * k, n + 13 * k], [mid - 1 * k + s * 7 * k, n + 15 * k], [mid + 1 * k + s * 6 * k, n - 3]], s ? C.ochre : C.lapis);
  mapped(w, rows, of);
  if (H.top === 'cone') w.poly([[mid - 5 * k, n - 1], [mid - 1, n + 9 * k], [mid + 2, n + 9 * k], [mid + 6 * k, n - 1]], C.white);
  if (H.top === 'bun') w.oval(mid + (look === 'o' ? 0 : 5 * k), n + 1, 4 * k + 1, 3 * k + 1, hair);
  if (H.top === 'lotus') { w.string([[mid + 2, n - 2], [mid - 4 * k, n + 4 * k], [mid - 9 * k, n + 1 * k]], C.green, 1.6); w.oval(mid - 9 * k, n, 2.6 * k + 1, 2 * k + 1, C.lapis); }
  if (H.top === 'sun') w.oval(mid, n + 5 * k, 6 * k, 6 * k, C.ochre);
  if (wig === 'king') w.poly(look === 'o' ? [[-1.6, n - 8 * k], [-2, n - 1], [2, n - 1], [1.6, n - 8 * k]] : [[-wide / 2 + 1, n - 7 * k], [-wide / 2 - 1, n - 1], [-wide / 2 + 3, n], [-wide / 2 + 4, n - 6 * k]], C.lapis);
  if (H.beard) w.poly([[chin - 2 * k - 0.6, neck], [chin + 2 * k + 0.6, neck], [chin + 1.2 * k, neck - 8 * k - 1], [chin - 1.6 * k, neck - 8 * k - 1]], wig === 'king' ? C.lapis : hair);
  return w.d;
}
export const headKey = (H: Head): string => H.beast ? `${H.beast}${H.band ?? ''}${H.tint ?? ''}${H.iris ?? ''}` : [H.size ?? 's', H.wig ?? 'long', H.hair ?? '', H.band ?? '', H.skin ?? '', H.beard ? 'b' : '', H.top ?? '', H.iris ?? ''].join('');

// ---------------------------------------------------------------------------------------------------------------------------
// PEOPLE, by where their hands and feet are

/** How a head goes about looking at him: `n`th of its scene to turn; `eyes`: only its eyes; `shy`: looks at him only while he does not look;
 * `last`: when all the others have; `never`. */
export type Way = number | 'eyes' | 'shy' | 'last' | 'never';
/** (`tug`: a hand's two places, pulling, till the head `before` in the list has turned) */
export interface Put { x: number; y: number; f: 1 | -1; head: Head; way: Way }
export interface Scene { name: string; w: number; d: Dots; heads: Put[]; tug?: { d: [Dots, Dots]; before: number } }
/** (his own measures: ahead of him +, up; a grown man of k = 1 is 100 tall) */
export interface Man {
  x: number; y?: number; k: number; f?: 1 | -1; skin?: string;
  hip?: P2; neck?: P2; feet: readonly [P2, P2]; hands: readonly [P2, P2]; knees?: readonly [number, number]; elbows?: readonly [number, number];
  kilt?: string; long?: number; belt?: string; collar?: string; robe?: string; sash?: string; pelt?: boolean;
  head: Head; way?: Way; headAt?: P2;
}
const joint = (a: P2, b: P2, l1: number, l2: number, side: number): P2 => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 0.01, l1 + l2 - 0.2);
  const u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)) * side, L = Math.hypot(dx, dy) || 0.01;
  return [a[0] + (dx * u) / L - (dy * h) / L, a[1] + (dy * u) / L + (dx * h) / L];
};
export class Painter extends Wall {
  heads: Put[] = [];
  man(M: Man, held?: (at: (p: P2) => P2, layer: 0 | 1) => void): void {
    const { x, k } = M, y = M.y ?? 0, f = M.f ?? -1, skin = M.skin ?? C.skin;
    const at = (p: P2): P2 => [x + f * p[0] * k, y + p[1] * k];
    const T = (l: P2[]): P2[] => l.map(at);
    const wide = (v: number): number => v * k + (k < 0.8 ? 1.5 : 0);
    const hip = M.hip ?? [0, 44], neck = M.neck ?? [hip[0], hip[1] + 25];
    const up: P2 = [neck[0] - hip[0], neck[1] - hip[1]], L = Math.hypot(...up), U: P2 = [up[0] / L, up[1] / L], F: P2 = [U[1], -U[0]];
    const on = (a: number, b: number): P2 => [hip[0] + F[0] * a + U[0] * b, hip[1] + F[1] * a + U[1] * b];
    const arm = (i: 0 | 1): void => {
      const s = on(i ? 9 : -9, L - 3), h = M.hands[i], e = joint(s, h, 17, 16, M.elbows?.[i] ?? 1);
      this.limb(T([s, e, h]), wide(5.6), wide(4), skin);
      this.oval(...at(h), wide(2.4), wide(2.4), skin);
    };
    const leg = (i: 0 | 1): void => {
      const h: P2 = [hip[0] + (i ? 1.5 : -1.5), hip[1] - 1], a: P2 = [M.feet[i][0], M.feet[i][1] + 4], n = joint(h, a, 22, 21, M.knees?.[i] ?? 1);
      this.limb(T([h, n, a]), wide(8), wide(4.8), skin);
      this.poly(T([[a[0] - 3, a[1] + 1], [a[0] - 3.6, a[1] - 4], [a[0] + 11, a[1] - 4], [a[0] + 4, a[1] + 1]]), skin);
    };
    arm(0);
    held?.(at, 0);
    leg(0);
    leg(1);
    const long = M.long ?? 22;
    const down = (i: 0 | 1): P2 => { const h: P2 = [hip[0], hip[1] - 1], a: P2 = [M.feet[i][0], M.feet[i][1] + 4], n = joint(h, a, 22, 21, M.knees?.[i] ?? 1); const t = clamp(long / 22), q = clamp((long - 22) / 21); return [h[0] + (n[0] - h[0]) * t + (a[0] - n[0]) * q, h[1] + (n[1] - h[1]) * t + (a[1] - n[1]) * q]; };
    if (!M.robe) {
      const a = down(0), b = down(1), [l, r] = a[0] < b[0] ? [a, b] : [b, a];
      this.poly(T([on(-7, 6), on(7, 6), [r[0] + 5.5, r[1] - 1], [l[0] - 5, l[1] + 1]]), M.kilt ?? C.white);
    }
    this.poly(T([on(-12, L - 1), on(12, L - 1), on(6, 3), on(-6, 3)]), M.robe ?? skin);
    if (M.robe) { const a = down(0), b = down(1), [l, r] = a[0] < b[0] ? [a, b] : [b, a]; this.poly(T([on(-11, L - 3), on(11, L - 3), on(7, 6), [r[0] + 6, r[1] - 1], [l[0] - 6, l[1] + 1], on(-7, 6)]), M.robe); }
    if (M.pelt) { this.poly(T([on(-11, L - 1), on(2, L - 1), on(8, 0), on(4, -10), on(-6, -4)]), TAN); for (const [a, b] of [[-5, L - 6], [0, 10], [3, 2], [-1, 16]] as P2[]) { const q = at(on(a, b)); this.set(Math.round(q[0]), Math.round(q[1]), C.line); } }
    if (M.sash) this.poly(T([on(-11, L - 2), on(-6, L - 1), on(7, 5), on(3, 3)]), M.sash, k < 0.7 ? null : C.line);
    this.poly(T([on(-7, 7), on(7, 7), on(7, 2.4), on(-7, 2.4)]), M.belt ?? C.ochre, k < 0.7 ? null : C.line);
    if (M.collar !== '') this.poly(T([on(-9, L), on(9, L), on(5, L - 9), on(-5, L - 9)]), M.collar ?? C.lapis, k < 0.7 ? null : C.line);
    this.poly(T([on(-3, L - 1), on(3, L - 1), on(3, L + 5), on(-3, L + 5)]), skin, null);
    held?.(at, 1);
    arm(1);
    const h = at(M.headAt ?? [neck[0] + U[0] * 2, neck[1] + U[1] * 2 - 1]);
    this.heads.push({ x: Math.round(h[0]), y: Math.round(h[1]), f, head: M.head, way: M.way ?? 'never' });
  }
  /** (four legs, a trunk, a tail: from its back; ahead +) */
  beast(x: number, y: number, k: number, f: 1 | -1, c: string, legs: readonly (readonly P2[])[], trunk: readonly P2[], tail: readonly P2[], c2 = c): void {
    const T = (l: readonly P2[]): P2[] => l.map(([a, b]) => [x + f * a * k, y + b * k]);
    this.limb(T(tail), 2.6 * k + 1, 2 * k + 1, c);
    legs.forEach((l, i) => this.limb(T(l), (6.4 * k) + 1, 3.6 * k + 1, i % 2 ? c : c2));
    this.poly(T(trunk), c);
  }
  look(x: number, y: number, f: 1 | -1, head: Head, way: Way): void { this.heads.push({ x: Math.round(x), y: Math.round(y), f, head, way }); }
  ground(x0: number, x1: number, y: number, c: string = C.gold): void { this.box(x0, y - 3, x1 - x0, 3, c); }
  scene(name: string, w: number): Scene { return { name, w, d: this.d, heads: this.heads }; }
}
/** THE PICTURE WHOLE, each head at rest or looking `l`: for the eye. */
export function whole(s: Scene, look: (p: Put, i: number) => Look | 'b' = () => 'a'): Dots {
  const out: Dots = new Map(s.d);
  if (s.tug) for (const [q, c] of s.tug.d[0]) out.set(q, c);
  s.heads.forEach((p, i) => {
    const l = look(p, i), flip = (p.f === 1) !== (l === 'b');
    for (const [q, c] of headOf(p.head, l === 'b' ? 'a' : l)) { const [x, y] = Wall.at(q); out.set((UP - (p.y + y)) * STRIDE + p.x + (flip ? -x : x) + 500, c); }
  });
  return out;
}
export const placed = (q: number): [number, number] => Wall.at(q);
export { BLACK, GREY, INK, LIGHT, STONE, TAN, WOOD, rnd };

/** A SCENE BEGUN AND LEFT: only its first part has its colours; of the rest, the red lines, and the squares they were drawn by. */
export function unfinished(s: Scene, part: number): Scene {
  const all = whole(s), d: Dots = new Map();
  const RED = '#c04a2c';
  for (let x = 0; x < s.w; x += 14) for (let y = 0; y < BAND; y++) if (x > s.w * part + 20 && y % 3 !== 2) d.set((UP - y) * STRIDE + x + 500, '#d08a6c');
  for (let y = 4; y < BAND; y += 14) for (let x = Math.ceil(s.w * part) + 20; x < s.w; x++) if (x % 3 !== 2) d.set((UP - y) * STRIDE + x + 500, '#d08a6c');
  for (const [q, c] of all) {
    const [x, y] = Wall.at(q), at = s.w * part + 9 * Math.sin(y / 13) + 5 * Math.sin(y / 5);
    const side = [q - 1, q + 1, q - STRIDE, q + STRIDE].some((o) => (all.get(o) ?? '') !== c);
    if (x < at) d.set(q, c);
    else if (c === C.line || c === INK || c === WOOD || (side && x < at + 26)) d.set(q, RED);
    else if (x < at + 26 && rnd(x >> 1, y >> 1, 9) < 0.5 - (x - at) / 52) d.set(q, c);
    else d.delete(q);
  }
  return { name: `${s.name}_begun`, w: s.w, d, heads: [] };
}
