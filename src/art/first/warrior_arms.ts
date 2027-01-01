// THE WEAPONS OF THE WARRIOR DRAWN LARGE, other than his plain great sword (that one is art/warrior_first.ts `sword`): THE BATTLE AXE, THE MAUL, and every weapon of his that has a name of its own, each
// drawn to what it is in the game today (art/warrior_up_weapons.ts axeB, hammerA; art/heavy_skins.ts; art/sword_skins.ts), in this painter's broad planes and at his new size.
// A place on one of them: x along it from where his right hand holds it toward its head, y out toward its edge (a maul's striking face), z its thickness.
//   THE BATTLE AXE  two broad bits, one to each side, dark iron, their edges a hand broad honed white and cyan; a spike on top. As long as he is to his chin.
//   THE MAUL        a squared block of iron as large as his helm twice over, a broad plate for a face, its rim honed bright; a long spike behind.
import { WF_BODY, WF_SWORD, clothShade, glove, groove, iron, lit, onHisBack, steelShade } from '../warrior_first';
import type { ArmOf, HeldAt } from '../warrior_first';
import { Form, add, at3, cross, lerp3, mul, norm, ring, step, tones } from '../first_paint';
import type { Look, RGB, Stuff, V3 } from '../first_paint';
import type { Skeleton } from '../skeleton';

const D = Math.PI / 180, B = WF_BODY;
type P2 = readonly [number, number];
/** Where the middle of a head is along its haft; how much larger it is than today's; the haft's two ends, its breadth. */
const HEAD = 35, BIG = 1.42, BUTT = -21, TOP = 41, HAFT = 1.75;
/** (a place of today's drawings, in this one) */
const now = ([x, y]: P2, k = BIG): P2 => [HEAD + (x - 27) * k, y * k];

const metal = (t: readonly RGB[], less = 0.35): Stuff => ({ tones: t, shade: (d: Look) => steelShade(d) - less, rim: 0.9, under: 0.7, whole: 3 });
const wood = (t: readonly RGB[]): Stuff => ({ tones: t, shade: clothShade, rim: 0.5, under: 0.5, whole: 3, takes: 0.4 });
const DARKIRON = metal(tones('#1f1c4c', '#2b3262', '#4a5c84', '#7d93ac', '#c8d6dc'));
const BAND = metal(tones('#17143a', '#231f50', '#34395f', '#566888', '#93a6b8'));
const ASH = wood(tones('#26142a', '#40243a', '#68404a', '#96645a', '#c49272'));

interface Frame { P: (x: number, y: number, z: number) => V3; t: V3; e: V3; n: V3 }
const frameOf = (h: HeldAt): Frame => { const t = h.point, e = h.across, n = norm(cross(t, e)); return { t, e, n, P: (x, y, z) => at3(h.at, t, x, e, y, n, z) }; };

/** ONE BIT of an axe: `edge`, its cutting edge from its upper horn to its lower; `root` where it grows out of the eye, from and to along the haft; `waist`: how narrow it is half way out. */
interface Bit { edge: readonly P2[]; root: readonly [number, number]; waist?: number; /** how broad its honed band is (a share of it) */ honed?: number; iron?: Stuff }
function bit(f: Form, F: Frame, b: Bit, tag: string, metalOf: Stuff, glow: number): void {
  const [bright, dark] = lit(glow), N = b.edge.length, side = Math.sign(b.edge[N >> 1][1]), honed = b.honed ?? 0.25, w = b.waist ?? 0.6;
  const mid = (b.root[0] + b.root[1]) / 2, far: number[] = [0];
  for (let i = 1; i < N; i++) far.push(far[i - 1] + Math.hypot(b.edge[i][0] - b.edge[i - 1][0], b.edge[i][1] - b.edge[i - 1][1]));
  const rows = b.edge.map(([x, y], i) => {
    const v = far[i] / far[N - 1], rx = b.root[1] + (b.root[0] - b.root[1]) * v, half: P2 = [mid + ((rx + x) / 2 - mid) * w * 1.15, y * 0.5 + side * 1.1], h: P2 = [x + (half[0] - x) * honed, y + (half[1] - y) * honed * 1.25];
    return { r: [rx, side * 2.2] as P2, m: half, h, e: [x, y] as P2 };
  });
  for (const fc of [1, -1] as const) {
    f.begin(`spine${tag}`, b.iron ?? metalOf);
    f.loft(rows.map((q) => [F.P(q.r[0], q.r[1], fc * 2.1), F.P(q.m[0], q.m[1], fc * 1.7), F.P(q.h[0], q.h[1], fc * 1.3)]), { open: true, hard: true });
    f.begin(`groove${tag}`, { ...dark, shade: () => 1 }, 0);
    f.loft(rows.map((q) => { const o: P2 = [q.h[0] + (q.m[0] - q.h[0]) * 0.16, q.h[1] + (q.m[1] - q.h[1]) * 0.16]; return [F.P(o[0], o[1], fc * 1.42), F.P(q.h[0], q.h[1], fc * 1.36)]; }), { open: true, hard: true });
    f.begin(`edge${tag}`, bright, 0.1);
    f.loft(rows.map((q) => [F.P(q.h[0], q.h[1], fc * 1.32), F.P(q.e[0], q.e[1], 0)]), { open: true, hard: true });
  }
}
const mirrored = (e: readonly P2[]): P2[] => e.map(([x, y]) => [x, -y]);
const sheared = (e: readonly P2[], k: number): P2[] => e.map(([x, y]) => [x + k * y, y]);
/** A squared body along `y`: at each row how far out, its half-length along the haft, its half-breadth, how much its corners are cut. */
function block(f: Form, F: Frame, name: string, s: Stuff, rows: readonly (readonly [number, number, number, number])[], x = HEAD, cap: readonly [boolean, boolean] = [true, true], shift = 0): void {
  f.begin(name, s, shift);
  f.loft(rows.map(([y, a, b, c]) => ([[a, b - c], [a - c, b], [c - a, b], [-a, b - c], [-a, c - b], [c - a, -b], [a - c, -b], [a, c - b]] as const).map(([p, q]) => F.P(x + p, y, q))), { cap, hard: true });
}
const collar = (f: Form, F: Frame, x: number, r: number, w: number, s: Stuff, tag: string): void => { f.begin(`band${tag}${Math.round(x)}`, s, 0.3); f.loft([-1, 1].map((k) => ring(F.P(x + k * w, 0, 0), F.e, r, F.n, r, 10)), { cap: [true, true] }); };
function haft(f: Form, F: Frame, tag: string, timber: Stuff, grip: Stuff, cap: Stuff, top = TOP - 2, r = HAFT): void {
  f.begin(`haft${tag}`, timber, -0.1);
  f.tube([F.P(4, 0, 0), F.P(16, 0, 0), F.P(top, 0, 0)], [r, r * 0.96, r], F.e, 8);
  f.begin(`grip${tag}`, { ...grip, shade: (d: Look) => clothShade(d) + (Math.floor(d.u * 9) % 2 ? -0.6 : 0.2) }, -0.2);
  f.tube([F.P(BUTT + 2, 0, 0), F.P(-8, 0, 0), F.P(5.4, 0, 0)], [r + 0.15, r + 0.2, r + 0.1], F.e, 8);
  f.begin(`pommel${tag}`, cap, 0.3);
  f.loft([ring(F.P(BUTT + 2.4, 0, 0), F.e, 2.1, F.n, 2.1, 8), ring(F.P(BUTT + 1.4, 0, 0), F.e, 2.9, F.n, 2.9, 8), ring(F.P(BUTT - 0.8, 0, 0), F.e, 2.7, F.n, 2.7, 8), ring(F.P(BUTT - 2, 0, 0), F.e, 1.4, F.n, 1.4, 8)], { cap: [true, true], hard: true });
}
const eye = (f: Form, F: Frame, tag: string, s: Stuff): void => block(f, F, `block${tag}`, s, [[-3.3, 5.6, 2.2, 1], [-2.2, 6.4, 3.2, 1.2], [2.2, 6.4, 3.2, 1.2], [3.3, 5.6, 2.2, 1]], HEAD, [true, true], 0.25);
const spike = (f: Form, F: Frame, tag: string, s: Stuff, long = 9, r = 2.3): void => { f.begin(`cross${tag}`, s, 0.2); f.loft([ring(F.P(TOP - 0.6, 0, 0), F.e, r, F.n, r, 4), ring(F.P(TOP + 1.4, 0, 0), F.e, r * 0.92, F.n, r * 0.92, 4), ring(F.P(TOP + long, 0, 0), F.e, 0.15, F.n, 0.15, 4)], { cap: [true, true], hard: true }); };

// --- where they lie in town: across his back, the head out past his right shoulder, clear of his helm, its edge down; the butt by his left hip
function slung(s: Skeleton): HeldAt {
  const [x, y, z] = s.chest, a = 50 * D, point = norm(at3([0, 0, 0], y, -Math.sin(a), z, Math.cos(a), x, -0.06)), across = norm(at3([0, 0, 0], y, -Math.cos(a), z, -Math.sin(a)));
  const head = at3(at3(s.neck, x, -(B.ribDeep + 6.4), y, -B.shoulderHalf * 1.72), z, -3.4);
  return { at: add(head, mul(point, -HEAD)), point, across };
}

// --- THE AXES ----------------------------------------------------------------------------------------------------------------------------------
const WAR_EDGE = ([[36.4, 10.2], [35.2, 11.8], [32.0, 13.1], [27.0, 13.5], [22.0, 13.1], [18.8, 11.8], [17.6, 10.2]] as const).map((p) => now(p));
const BEARD_EDGE = ([[34.6, 11.4], [33.0, 13.2], [30.0, 14.4], [26.0, 14.8], [22.0, 14.4], [18.2, 13.2], [14.8, 11.4], [12.0, 8.8]] as const).map((p) => now(p));
const MOON_EDGE = ([[37.2, 4.4], [35.6, 8.8], [32.4, 12.2], [28.0, 14.2], [23.4, 14.4], [18.8, 12.8], [15.2, 9.8], [13.0, 5.4]] as const).map((p) => now(p));
interface AxeOf { iron: Stuff; wood: Stuff; grip: Stuff; cap?: Stuff; bits: readonly Bit[]; spike?: number; more?: (f: Form, F: Frame, tag: string) => void }
const axe = (name: string, a: AxeOf): ArmOf => ({
  name, back: slung, root: [HEAD - 16, 0], tip: [TOP + 8, 0], strikes: [HEAD, 19],
  lay: (f, h, glow, tag = '') => {
    const F = frameOf(h), T = tag;
    haft(f, F, T, a.wood, a.grip, a.cap ?? iron);
    a.bits.forEach((b, i) => bit(f, F, b, i ? `B${T}` : `A${T}`, a.iron, glow));
    eye(f, F, T, a.iron);
    collar(f, F, HEAD - 9, 2.9, 1.1, a.cap ?? iron, T);
    if (a.spike !== 0) spike(f, F, T, a.cap ?? iron, a.spike ?? 9);
    a.more?.(f, F, T);
  },
});
const WAR: readonly Bit[] = [{ edge: WAR_EDGE, root: [HEAD - 4.6, HEAD + 4.6] }, { edge: mirrored(WAR_EDGE), root: [HEAD - 4.6, HEAD + 4.6] }];
export const WAR_AXE = axe('axe', { iron: DARKIRON, wood: ASH, grip: glove, bits: WAR });

// --- THE MAUL ------------------------------------------------------------------------------------------------------------------------------------
interface MaulOf { wood: Stuff; grip: Stuff; cap?: Stuff; thick?: number; head: (f: Form, F: Frame, tag: string, glow: number) => void }
const maul = (name: string, m: MaulOf): ArmOf => ({
  name, back: slung, root: [HEAD - 12, 0], tip: [HEAD + 13, 0], strikes: [HEAD, 2],
  lay: (f, h, glow, tag = '') => { const F = frameOf(h); haft(f, F, tag, m.wood, m.grip, m.cap ?? iron, TOP - 4, m.thick ?? 2.0); m.head(f, F, tag, glow); },
});
export const MAUL_OF_HIS = maul('hammer', {
  wood: ASH, grip: glove,
  head: (f, F, T, glow) => {
    const [bright] = lit(glow);
    block(f, F, `spine${T}`, DARKIRON, [[-7.6, 5.0, 4.8, 1.4], [-6.4, 6.6, 6.2, 1.6], [7.6, 6.9, 6.5, 1.6]]);
    // (two straps round it, so that its size is read)
    for (const y of [-4.2, 4.6]) block(f, F, `block${T}`, BAND, [[y - 1.1, 7.2, 6.8, 1.6], [y + 1.1, 7.2, 6.8, 1.6]], HEAD, [true, true], 0.2);
    // (the face: a broad plate, its rim honed, the middle of it dark)
    block(f, F, `edge${T}`, bright, [[7.6, 7.2, 6.8, 1.4], [8.6, 8.8, 8.3, 1.6], [11.4, 8.8, 8.3, 1.6], [12.4, 7.6, 7.1, 1.4]], HEAD, [true, false]);
    block(f, F, `groove${T}`, iron, [[12.3, 7.5, 7.0, 1.4], [12.6, 6.6, 6.1, 1.2]], HEAD, [false, true]);
    // (the spike behind)
    f.begin(`cross${T}`, iron, 0.1);
    f.loft([[-7.2, 4.0], [-9.0, 3.5], [-21.5, 0.15]].map(([y, r]) => ring(F.P(HEAD, y, 0), F.t, r, F.n, r, 4, { turn: 45 })), { cap: [true, true], hard: true });
    // (a cap on top, straps down the haft)
    f.begin(`block${T}`, BAND, 0.2);
    f.loft([ring(F.P(HEAD + 6.4, 0.6, 0), F.e, 4.2, F.n, 3.8, 8), ring(F.P(HEAD + 9, 0.6, 0), F.e, 2.9, F.n, 2.7, 8)], { cap: [true, true], hard: true });
    collar(f, F, HEAD - 8, 3.2, 1.4, iron, T);
    collar(f, F, HEAD - 14, 2.7, 0.9, iron, T);
  },
});
export { axe, maul, metal, wood, block, collar, bit, frameOf, now, sheared, mirrored, BAND, ASH, DARKIRON, BEARD_EDGE, MOON_EDGE, WAR, WAR_EDGE, HEAD, BIG };
export type { AxeOf, Frame, MaulOf, P2, Bit };
void WF_SWORD; void groove; void onHisBack; void step; void lerp3;
