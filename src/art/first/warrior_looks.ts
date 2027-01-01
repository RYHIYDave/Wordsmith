// EVERY WEAPON OF HIS THAT HAS A NAME OF ITS OWN, drawn large as it is known from the bag and the game (art/heavy_skins.ts, art/sword_skins.ts say what each is): the same haft, grip and length as the
// plain one, so that every move of his is its; only its head and its stuffs are its own. Their honed edges glow the friend's cyan, as the plain ones' do; the Starbreaker's fire is an honest fire's orange.
import { WF_SWORD, clothShade, iron, lit, onHisBack, steelShade } from '../warrior_first';
import type { ArmOf, HeldAt } from '../warrior_first';
import { Form, add, at3, mul, norm, ring, tones } from '../first_paint';
import type { Look, RGB, Stuff, V3 } from '../first_paint';
import { hash } from '../kit';
import { ASH, BAND, BEARD_EDGE, HEAD, MAUL_OF_HIS, MOON_EDGE, WAR, WAR_AXE, WAR_EDGE, axe, block, collar, frameOf, maul, metal, mirrored, sheared, wood } from './warrior_arms';
import type { Frame } from './warrior_arms';

const leather = (...c: string[]): Stuff => ({ ...wood(tones(...c)) }), flatOf = (t: readonly RGB[], u = 2): Stuff => ({ tones: t, shade: (d: Look) => u + 1.5 * (d.nl - 0.4), whole: 2 });
const BLUE = leather('#0e1a3a', '#16285a', '#203c84', '#3058b0', '#5a84d8'), REDG = leather('#2a0a0c', '#4a1216', '#781e22', '#a8322e', '#d05a4a'), VIOLET = leather('#1a0c30', '#2c1650', '#46247a', '#6638a6', '#9060d0'), BROWN = leather('#28141e', '#402224', '#7e4c32', '#a87048', '#d8a474');
const DARKWOOD = wood(tones('#170d14', '#26161c', '#40261e', '#5e3a28', '#86583a')), EBONY = wood(tones('#0c0a14', '#18141f', '#28222f', '#3e3646', '#5c5268')), STORM = wood(tones('#1c1e2c', '#30343e', '#4a505c', '#6c7480', '#9aa2ac')), BEECH = wood(tones('#3e2a1e', '#684a2a', '#96703c', '#c09a5c', '#e2c48c'));
const ball = (f: Form, F: Frame, name: string, s: Stuff, p: readonly [number, number, number], r: readonly [number, number, number], shift = 0.2): void => { f.begin(name, s, shift); f.ball(F.P(...p), mul(F.t, r[0]), mul(F.e, r[1]), mul(F.n, r[2]), 5, 8); };

// --- the axes
const PALE = metal(tones('#33335a', '#55557a', '#8a8ab4', '#c4c4e6', '#f6f6ff'), 0.1), ROT = metal(tones('#12240f', '#1e3a18', '#33592a', '#568238', '#90b85c'), 0.2), BLOODIRON = metal(tones('#200810', '#420e18', '#6e1a1e', '#9a3028', '#cc5a44'), 0.1), BLACK = metal(tones('#0f0c1a', '#1a162e', '#2e2848', '#4a4268', '#7c72a6'), 0.2);
const OOZE = flatOf(tones('#1c420f', '#2c641c', '#46932a', '#70bc3c', '#b2e678'), 2.4), BLOOD = flatOf(tones('#3a040a', '#5e0a10', '#8e1414', '#be241c', '#e8503c'), 2.4), GOLD = metal(tones('#4a3010', '#7a5418', '#b0862e', '#dcb450', '#fae69a'), 0), RIBBON = flatOf(tones('#5a5868', '#86849a', '#b4b2c6', '#dcdaea', '#f6f4ff'), 2.2);
/** GYRE: two pale bits sweeping opposite ways, a pinwheel even lying still; a round boss; a storm-grey haft, a blue grip. */
const GYRE = axe('gyre', { iron: PALE, wood: STORM, grip: BLUE, spike: 5, bits: [{ edge: sheared(WAR_EDGE, 0.5), root: [HEAD - 4.6, HEAD + 4.6] }, { edge: sheared(mirrored(WAR_EDGE), 0.5), root: [HEAD - 4.6, HEAD + 4.6] }], more: (f, F, T) => { for (const z of [1, -1]) ball(f, F, `boss${T}`, iron, [HEAD, 0, z * 3.2], [4.2, 4.2, 1.3]); } });
/** RED TITHE: one bearded blade gone black-red, drops falling from its beard; a gold coin on a cord from its poll. */
const REDTITHE = axe('redtithe', { iron: BLOODIRON, wood: DARKWOOD, grip: REDG, spike: 4, bits: [{ edge: BEARD_EDGE, root: [HEAD - 5.4, HEAD + 5.4], waist: 0.72 }], more: (f, F, T) => {
  block(f, F, `block${T}`, BLOODIRON, [[-6.4, 3.4, 2.6, 0.8], [-3, 4.4, 3, 1]], HEAD);
  for (const [x, y, r] of [[13.2, 11.6, 1.5], [10.4, 12.2, 1.1]] as const) ball(f, F, `drop${T}`, BLOOD, [x, y, 0], [r * 1.4, r, r]);
  f.begin(`cord${T}`, REDG); f.tube([F.P(HEAD - 2, -5.6, 0), F.P(HEAD - 9, -8, 0)], [0.7, 0.7], F.n, 5);
  f.begin(`coin${T}`, GOLD, 0.3); f.loft([ring(F.P(HEAD - 11.4, -9, 0.8), F.t, 3, F.e, 3, 10), ring(F.P(HEAD - 11.4, -9, -0.8), F.t, 3, F.e, 3, 10)], { cap: [true, true], hard: true });
} });
/** WIDOWFALL: one long black crescent, horned above and below; a pale mourning ribbon tied under the head; a violet grip. */
const WIDOWFALL = axe('widowfall', { iron: BLACK, wood: EBONY, grip: VIOLET, spike: 4, bits: [{ edge: MOON_EDGE, root: [HEAD - 6, HEAD + 6], waist: 0.9, honed: 0.2 }], more: (f, F, T) => {
  f.begin(`ribbon${T}`, RIBBON, 0.3); f.loft([-1.4, 1.4].map((x) => ring(F.P(HEAD - 12 + x, 0, 0), F.e, 2.9, F.n, 2.9, 8)), { cap: [true, true] });
  for (const s of [1, -1]) f.flat([F.P(HEAD - 13, s * 2.4, 0.6), F.P(HEAD - 13, s * 2.4, -1.4), F.P(HEAD - 22, s * 5.4, -1.6), F.P(HEAD - 24, s * 4.2, 0), F.P(HEAD - 21, s * 3.6, 0.9)]);
} });
/** THE ROT AXE: the two bits gone green, ooze clotted on them and dripping. */
const ROTAXE = axe('rotaxe', { iron: ROT, wood: DARKWOOD, grip: BROWN, bits: WAR, more: (f, F, T) => { for (const s of [1, -1]) { for (const [x, y, r] of [[HEAD - 3, 8, 2.5], [HEAD - 9, 13, 2], [HEAD - 14, 15.6, 1.5], [HEAD - 17.6, 15.8, 1]] as const) ball(f, F, `ooze${T}`, OOZE, [x, s * y, 0], [r * 1.3, r, 2.1]); } } });

// --- the mauls
const BRONZE = metal(tones('#2e1a10', '#56351a', '#8c5e26', '#c69244', '#f4d288'), 0.1), CRUDE = metal(tones('#14142a', '#22223c', '#36364e', '#525268', '#7c7c94'), 0.2), CHAIN = metal(tones('#1c1c34', '#32324c', '#54546c', '#82829c', '#babad0'), 0), METEOR = metal(tones('#18122a', '#2a2036', '#443650', '#665468', '#94809a'), 0.2), KITCHEN = metal(tones('#2a2854', '#45418a', '#7a7ab6', '#b6b8e0', '#f6f6ff'), 0);
const FIRE: Stuff = { tones: tones('#7c2c14', '#b8501c', '#ff8a2a', '#ffc24a', '#ffe89a'), shade: (d: Look) => 1.6 + 2.4 * d.u, glows: true, whole: 1, bold: 1.3 };
/** DEATH KNELL: its head a bell of old bronze lying across the haft, its mouth to the striking side, its clapper showing; two bands round it, a ring at its crown. */
const DEATHKNELL = maul('deathknell', { wood: ASH, grip: BROWN, head: (f, F, T) => {
  const R = (y: number, r: number, n = 14): V3[] => ring(F.P(HEAD, y, 0), F.t, r, F.n, r, n);
  f.begin(`spine${T}`, BRONZE); f.loft([R(-9.4, 2.4), R(-8, 4.6), R(-4, 5.6), R(3, 6.4), R(7.6, 8), R(10.4, 9.8), R(12, 10.4)], { cap: [true, false] });
  f.begin(`edge${T}`, BRONZE, 0.6); f.loft([R(12, 10.4), R(12.6, 10), R(12, 8.4)], {});
  f.begin(`groove${T}`, { ...BAND, shade: () => 0.5 }, 0); f.loft([R(12, 8.4), R(4, 5)], { cap: [false, true] });
  for (const y of [-3.4, 4.4]) { f.begin(`block${T}`, BAND, 0.2); f.loft([R(y - 0.9, y < 0 ? 6.2 : 7.3), R(y + 0.9, y < 0 ? 6.4 : 7.7)], { cap: [true, true], ringed: true }); }
  ball(f, F, `clapper${T}`, iron, [HEAD, 11, 0], [2.9, 2.9, 2.9]);
  f.begin(`cross${T}`, BRONZE, 0.2); f.tube(Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return F.P(HEAD + Math.cos(a) * 3.2, -12.4 + Math.sin(a) * 3.2, 0); }), Array.from({ length: 9 }, () => 1), F.n, 6);
  collar(f, F, HEAD - 9, 3, 1.3, iron, T);
} });
/** DEADWEIGHT: a great crude block of dark iron, chains wrapped twice round it, an iron weight hung from it. */
const DEADWEIGHT = maul('deadweight', { wood: DARKWOOD, grip: BROWN, thick: 2.5, head: (f, F, T) => {
  block(f, F, `spine${T}`, CRUDE, [[-10.6, 6.2, 6, 2.4], [-8.6, 7.8, 7.4, 2.6], [1, 8.2, 7.8, 2.2], [10, 7.6, 7.4, 2.6], [11.8, 5.8, 5.6, 2.2]]);
  for (const x of [HEAD - 3.6, HEAD + 3.6]) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), m = Math.pow(Math.abs(c) ** 5 + Math.abs(s) ** 5, -0.2); ball(f, F, `block${T}`, CHAIN, [x, 0.6 + c * m * 11, s * m * 8.4], i % 2 ? [1.7, 1, 1] : [0.9, 1.9, 1.9], 0.3); }
  for (let i = 0; i < 3; i++) ball(f, F, `link${T}`, CHAIN, [HEAD - 3 - i * 2.4, -12 - i * 1.1, 0], i % 2 ? [1.8, 0.9, 0.9] : [0.9, 1.7, 1.7]);
  f.begin(`weight${T}`, CRUDE, 0.3); f.loft([ring(F.P(HEAD - 9.4, -14.6, 0), F.e, 2.4, F.n, 2.4, 8), ring(F.P(HEAD - 14, -16.4, 0), F.e, 4, F.n, 4, 8), ring(F.P(HEAD - 15.4, -17, 0), F.e, 3.6, F.n, 3.6, 8)], { cap: [true, true], hard: true });
  collar(f, F, HEAD - 11, 3.6, 1.5, iron, T);
} });
/** STARBREAKER: a rough head of dark iron fallen from the sky, its fire still in its cracks; a star of brass set in its face; an ebony haft, a red grip. */
const STARBREAKER = maul('starbreaker', { wood: EBONY, grip: REDG, head: (f, F, T) => {
  const N = 10, R = (y: number, r: number, k: number): V3[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, j = r * (0.9 + 0.24 * hash(i, k, 5)); return F.P(HEAD + Math.cos(a) * j, y, Math.sin(a) * j); }), rows = [R(-10.4, 3.4, 1), R(-8, 7, 2), R(-2, 8.2, 3), R(4, 8.6, 4), R(9, 8, 5), R(11.8, 6.4, 6)];
  f.begin(`spine${T}`, METEOR); f.loft(rows, { cap: [true, true], hard: true });
  // (its cracks: lines from ring to ring, each a hair over the stone)
  f.begin(`crack${T}`, FIRE, 0);
  for (let i = 0; i < N; i += 2) for (let r = 0; r < 4; r++) { const a = rows[r][(i + r) % N], b = rows[r + 1][(i + r + 1) % N], out = norm(add(a, mul(F.P(HEAD, (r - 1.6) * 4.6, 0), -1))), w = mul(norm(at3([0, 0, 0], F.t, 1, F.n, 0.4)), 0.62); const A = add(a, mul(out, 0.5)), C = add(b, mul(out, 0.5)); f.flat([add(A, w), add(A, mul(w, -1)), add(C, mul(w, -1)), add(C, w)]); }
  f.begin(`star${T}`, GOLD, 0.4);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, p = (r: number, b: number): V3 => F.P(HEAD + Math.cos(b) * r, 13, Math.sin(b) * r); f.flat([F.P(HEAD, 13.4, 0), p(2, a - 0.63), p(5.6, a), p(2, a + 0.63)]); }
  for (const x of [HEAD - 11, HEAD - 15]) collar(f, F, x, 2.9, 1, iron, T);
} });
/** THE TENDERIZER: a cook's meat mallet grown to a maul: a square steel head, both its faces rows of blunt teeth; a pale beech haft. */
const TENDERIZER = maul('tenderizer', { wood: BEECH, grip: BROWN, head: (f, F, T) => {
  block(f, F, `spine${T}`, KITCHEN, [[-9.4, 6.8, 6.4, 0.9], [9.4, 6.8, 6.4, 0.9]]);
  for (const y of [-5.4, 5.4]) block(f, F, `block${T}`, BAND, [[y - 0.8, 7.2, 6.8, 0.9], [y + 0.8, 7.2, 6.8, 0.9]], HEAD, [true, true], 0.2);
  for (const s of [1, -1]) for (const x of [-4.4, 0, 4.4]) for (const z of [-4, 0, 4]) { f.begin(`edge${T}`, KITCHEN, 0.5); f.loft([[9.2, 1.9], [12.6, 0.7]].map(([y, r]) => ring(F.P(HEAD + x, s * y, z), F.t, r, F.n, r, 4, { turn: 45 })), { cap: [false, true], hard: true }); }
  collar(f, F, HEAD - 9, 3, 1.4, iron, T);
} });

// --- THE GREAT SWORDS of their own. A sword is laid from its guard as his plain one is, as long as it, held the same.
interface SwordLook { /** half its breadth along it (0 at the guard, 1 at the point), as a share of the plain one's */ wide: (k: number) => number; /** bowed to its back toward the point */ bow?: number; face: Stuff; edge: readonly [Stuff, Stuff]; groove?: Stuff; square?: boolean; slots?: boolean; straps?: readonly number[]; grip: Stuff; guard: (f: Form, P: (x: number, y: number, z: number) => V3, t: V3, e: V3, n: V3) => void; pommel: Stuff }
const swordLook = (name: string, o: SwordLook): ArmOf => ({
  name, back: (s) => { const b = onHisBack(s); return { at: add(b.guard, mul(b.point, -WF_SWORD.guard)), point: b.point, across: b.across }; },
  root: [WF_SWORD.guard, 0], tip: [WF_SWORD.guard + WF_SWORD.blade, 0], strikes: [WF_SWORD.guard + WF_SWORD.blade, 0],
  lay: (f: Form, h: HeldAt, glow: number, tag = '') => {
    const F = frameOf(h), L = WF_SWORD.blade, W = WF_SWORD.wide, g = add(h.at, mul(F.t, WF_SWORD.guard)), P = (d: number, y: number, z: number): V3 => at3(g, F.t, d, F.e, y, F.n, z);
    // (driven into the floor, it is seen as far as the floor)
    const seen = P(L, 0, 0)[2] < -0.5 && F.t[2] < 0 ? Math.max(1, -g[2] / F.t[2]) : L, half = (d: number): number => { const k = d / L; return o.square ? W * o.wide(k) : d > L - 8.5 ? W * o.wide(0.84) * Math.max(0.02, (L - d) / 8.5) ** 0.8 : W * o.wide(k); }, mid = (d: number): number => -(o.bow ?? 0) * (d / L) ** 2;
    const at = [0, 6, 12, 18, 24, 30, 36, 42, L - 8.5, L - 4, L].filter((d) => d < seen - 0.4).concat([seen]);
    for (const [s, st] of [[1, o.edge[0]], [-1, o.edge[1]]] as const) for (const fc of [1, -1] as const) {
      f.begin(s > 0 ? `edgeA${tag}` : `edgeB${tag}`, st);
      f.loft(at.map((d) => { const w = half(d), r = o.square ? 1 : Math.min(1, (L - d) / 9); return [P(d, mid(d) + s * w, o.square ? fc * 1.5 : 0), P(d, mid(d) + s * w * 0.5, fc * 1.5 * r)]; }), { open: true, hard: true });
    }
    for (const fc of [1, -1] as const) {
      f.begin(`spine${tag}`, o.face); f.loft(at.map((d) => { const w = half(d) * 0.5, r = o.square ? 1 : Math.min(1, (L - d) / 9); return [P(d, mid(d) + w, fc * 1.52 * r), P(d, mid(d) - w, fc * 1.52 * r)]; }), { open: true, hard: true });
      if (o.groove) { f.begin(`groove${tag}`, o.groove); f.loft([2, L * 0.4, L * 0.72].filter((d) => d < seen).map((d) => [P(d, mid(d) + 0.9, fc * 1.7), P(d, mid(d) - 0.9, fc * 1.7)]), { open: true, hard: true }); }
      if (o.slots) for (const c of [0.28, 0.48, 0.68]) if (c * L < seen - 4) { f.begin(`groove${tag}`, { ...BAND, shade: () => 0.4 }); f.flat([P(c * L - 3, mid(c * L) + 1, fc * 1.75), P(c * L + 3, mid(c * L) + 1, fc * 1.75), P(c * L + 3, mid(c * L) - 1, fc * 1.75), P(c * L - 3, mid(c * L) - 1, fc * 1.75)]); }
    }
    if (o.square) { f.begin(`spine${tag}`, o.face); if (seen >= L) f.flat([P(L, W * o.wide(1), 1.5), P(L, W * o.wide(1), -1.5), P(L, -W * o.wide(1), -1.5), P(L, -W * o.wide(1), 1.5)]); }
    for (const c of o.straps ?? []) if (c * L < seen - 2) { const w = W * o.wide(c) + 0.5; f.begin(`strapiron${tag}`, iron, 0.4); f.loft([c * L - 2, c * L + 2].map((d) => [P(d, w, 2), P(d, w, -2), P(d, -w, -2), P(d, -w, 2)]), { cap: [true, true], hard: true }); }
    o.guard(f, P, F.t, F.e, F.n);
    const end = WF_SWORD.guard + WF_SWORD.grip;
    f.begin(`grip${tag}`, { ...o.grip, shade: (d: Look) => clothShade(d) + (Math.floor(d.u * 7) % 2 ? -0.6 : 0.2) }, -0.2); f.tube([P(-1.4, 0, 0), P(-end * 0.55, 0, 0), P(-end, 0, 0)], [1.5, 1.7, 1.45], F.e, 8);
    f.begin(`pommel${tag}`, o.pommel, 0.3); f.loft([[-end + 0.4, 1.6], [-end - 0.6, 2.7], [-end - 2.6, 2.9], [-end - 3.9, 1.5]].map(([x, r]) => ring(P(x, 0, 0), F.e, r, F.n, r, 8)), { cap: [true, true], hard: true });
    void glow;
  },
});
const [CY, CYG] = lit(1), bar = (s: Stuff, long: number, r = 1.9) => (f: Form, P: (x: number, y: number, z: number) => V3, t: V3, _e: V3, n: V3): void => { f.begin('cross', s); f.loft([-long, -long * 0.9, -2.4, 2.4, long * 0.9, long].map((y, i) => ring(P(-1.2, y, 0), t, i === 0 || i === 5 ? r * 0.8 : r, n, r, 6)), { cap: [true, true], hard: true }); };
const MILL = metal(tones('#24223a', '#36344e', '#57566e', '#86849e', '#bcbace'), 0.1), STONE = { ...wood(tones('#3a3844', '#5a5866', '#86848f', '#b0aeb8', '#dcdae2')), takes: 0 }, WIND = metal(tones('#4a6c8e', '#7ea4c2', '#b8d6ec', '#e6f4ff', '#ffffff'), -0.5), DEEP = metal(tones('#0a2440', '#103e62', '#185e82', '#2a8aa2', '#7cd4d4'), -0.2), LIP = metal(tones('#185e82', '#2a8aa2', '#54bcc0', '#96e6e0', '#dcfff8'), -0.6), ANCHOR = metal(tones('#1e2230', '#3a4256', '#6a7488', '#a2aabc', '#e6eaf2'), 0);
const PLANK: Stuff = { ...wood(tones('#2e1a16', '#52301e', '#80522c', '#b07c48', '#dab07c')), shade: (d: Look) => clothShade(d) - (Math.abs(((d.v * 3) % 1) - 0.5) < 0.1 ? 0.9 : 0) }, HONED = metal(tones('#33335a', '#55557a', '#8a8ab4', '#c8c8e8', '#ffffff'), -0.3), WHITE: Stuff = { ...HONED, tones: tones('#8a8ab4', '#c4c4e6', '#f0f0ff', '#ffffff', '#ffffff') };
/** MILLSTONE: a heavy blade of dark grey steel, a cyan groove down it, and a millstone for a guard. */
const MILLSTONE = swordLook('millstone', { wide: (k) => 1.35 - 0.2 * k, face: MILL, edge: [MILL, MILL], groove: CY, grip: BROWN, pommel: STONE, guard: (f, P, _t, e, n) => { f.begin('cross', STONE); f.loft([[-3, 8.6], [-2.4, 9.8], [1.4, 9.8], [2, 8.6]].map(([x, r]) => ring(P(x, 0, 0), e, r, n, r, 16)), { cap: [true, true], ringed: true }); f.line('cross', Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return P(2, Math.cos(a) * 6, Math.sin(a) * 6); }), { add: -1 }, 2); } });
/** WINDCUTTER: a pale blade bowed a little to its back, slotted for the wind; a guard of two swept wings. */
const WINDCUTTER = swordLook('windcutter', { wide: (k) => 1 - 0.15 * k, bow: 4.6, face: WIND, edge: [CY, WIND], slots: true, grip: STORM, pommel: iron, guard: (f, P) => { f.begin('cross', WIND); for (const s of [1, -1]) for (let i = 0; i < 3; i++) f.flat([P(0.6 - i, s * 1.6, 1.4 - i), P(0.6 - i, s * 1.6, -1.4 - i * 0.4), P(-5 - i * 3.2, s * (13 - i * 3), 0), P(-1.6 - i * 2, s * (8.6 - i * 1.6), 0.8 - i)]); } });
/** UNDERTOW: a blade the colour of deep water, lighter at its lip; an anchor's two arms for a guard, barbed. */
const UNDERTOW = swordLook('undertow', { wide: () => 1, face: DEEP, edge: [LIP, DEEP], grip: BLUE, pommel: ANCHOR, guard: (f, P, _t, _e, n) => { f.begin('cross', ANCHOR); f.tube([-1, -0.72, -0.4, 0, 0.4, 0.72, 1].map((k) => P(-1.4 + 8 * k * k, k * 12.6, 0)), [1.3, 1.6, 1.8, 2, 1.8, 1.6, 1.3], n, 6); for (const s of [1, -1]) f.flat([P(10.6, s * 12.8, 0), P(5, s * 16.4, 0.6), P(4, s * 9.4, -0.6)]); } });
/** THE BARN DOOR: a plank off a barn door, sawn square, two iron straps across it. No light of its own. */
const BARNDOOR = swordLook('barndoor', { wide: () => 1.75, square: true, face: PLANK, edge: [PLANK, PLANK], straps: [0.28, 0.78], grip: BROWN, pommel: iron, guard: bar(iron, 9.4, 2) });
/** THE WHETTED EDGE: a lean blade of bright steel, ground to a white edge; a plain guard, a red grip. */
const WHETTED = swordLook('whettededge', { wide: (k) => 0.84 - 0.08 * k, face: HONED, edge: [WHITE, HONED], groove: CYG, grip: REDG, pommel: HONED, guard: bar(HONED, 9.6, 1.6) });
void WAR_EDGE; void steelShade;

/** By their names (the unique's, art/heroes.ts): of which kind each is. */
export const LOOKS: Record<string, ArmOf> = { axe: WAR_AXE, hammer: MAUL_OF_HIS, gyre: GYRE, redtithe: REDTITHE, widowfall: WIDOWFALL, rotaxe: ROTAXE, deathknell: DEATHKNELL, deadweight: DEADWEIGHT, starbreaker: STARBREAKER, tenderizer: TENDERIZER, millstone: MILLSTONE, windcutter: WINDCUTTER, undertow: UNDERTOW, barndoor: BARNDOOR, whettededge: WHETTED };
export const KIND_OF: Record<string, 'sword' | 'axe' | 'hammer'> = { axe: 'axe', gyre: 'axe', redtithe: 'axe', widowfall: 'axe', rotaxe: 'axe', hammer: 'hammer', deathknell: 'hammer', deadweight: 'hammer', starbreaker: 'hammer', tenderizer: 'hammer', millstone: 'sword', windcutter: 'sword', undertow: 'sword', barndoor: 'sword', whettededge: 'sword' };
