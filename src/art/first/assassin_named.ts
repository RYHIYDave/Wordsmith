// THE ASSASSIN'S OWN UNIQUE DAGGERS IN HIS HANDS (godot/scripts/heroes/new_uniques.gd; as things in the bag: art/items_new_uniques.ts). Only the dagger is another: where it is held, how long it is, which way
// it looks are the plain one's (assassin_bones.ts AF_DAGGER, daggersOf), so his moves and the trails of his blades stay as they are. Each has one thing large enough to be known by on a phone; the rest is plain.
//   PATIENCE       black glass with a vein of light; its guard is an eye, half shut
//   EMPTY CLOAK    a hood with nobody in it, and the blade comes out where the face would be; its cloth hangs torn from the hilt
//   SLOW KNIFE     a broad flaying knife, its belly wet and red
//   NINE SHEATHS   a fist of hide from which nine knives stand in a fan, the middle one of light
//   SHEARS         two blades on one brass rivet, open; the two grips stand out under the fist
// What lies on the arm's side of a blade is kept narrow: the blades are carried along the forearm.
import { AF_DAGGER } from './assassin_bones';
import type { Held } from './assassin_bones';
import { Form, add, at3, clamp, cross, dot, lerp3, mul, norm, ring, sq, step, sub, tones } from './assassin_paint';
import type { Look, Stuff, V3 } from './assassin_paint';

export type Dagger = 'patience' | 'emptycloak' | 'slowknife' | 'ninesheaths' | 'shears';
export const DAGGERS: readonly Dagger[] = ['patience', 'emptycloak', 'slowknife', 'ninesheaths', 'shears'];

const cloth = (k = 0) => (d: Look): number => { const lit = 1.3 + 2.25 * d.nl, dark = 0.55 + 0.6 * clamp(d.ny) + 0.4 * clamp(-d.nx) + 0.2 * d.nz; return k + dark + (lit - dark) * step(0.3, 0.7, d.sun) - 0.8 * d.occ; };
/** (a blade: its flat a tone under its ground edge, as his plain ones) */
const edged = (flat: number, edge: number) => (d: Look): number => (d.tag ? flat : edge) + 1.4 * d.nl - (d.sun > 0.4 ? 0 : 0.35);
const STEEL = tones('#2a2560', '#5a5896', '#9a9ccc', '#dcdff6', '#fffef8'), GLASS = tones('#05040f', '#100e2e', '#2a2660', '#6c68ac', '#cfd0f4');
const steel: Stuff = { tones: STEEL, shade: edged(1.8, 3.0), rim: 0.4, under: 0.3, whole: 3, bold: 1.5, least: 1 };
const glass: Stuff = { tones: GLASS, shade: edged(0.6, 2.7), rim: 0.6, under: 0.2, whole: 3, bold: 1.5 };
const red: Stuff = { tones: tones('#3a0618', '#6e0c24', '#9c162c', '#d0303a', '#f88070'), shade: (d) => 1.3 + 1.5 * d.nl, rim: 0.5, under: 0.2, whole: 3, bold: 1.4, least: 1 };
const silver: Stuff = { tones: tones('#2a2658', '#5a5896', '#8c8cc0', '#c8cce8', '#ffffff'), shade: cloth(0.5), rim: 0.7, under: 0.5, whole: 3, bold: 1.3 };
const light: Stuff = { tones: tones('#1295b2', '#3cdce8', '#8af4f4', '#e4fffc'), shade: (d) => 1.4 + 1.6 * d.nl, glows: true, bold: 1.5 };
const vein: Stuff = { ...light, shade: () => 1.4, bold: 2.2 };
const pit: Stuff = { tones: tones('#07061a', '#0c0b26'), shade: () => 0, under: 0, whole: 2, bold: 1.4 };
const brass: Stuff = { tones: tones('#54262c', '#8a501e', '#c88e28', '#f2cc58', '#fff0b0'), shade: cloth(0.5), rim: 0.7, under: 0.5, whole: 2, bold: 1.4 };
const hide: Stuff = { tones: tones('#2c1426', '#4c262a', '#743f2e', '#a0683c', '#d09a62'), shade: cloth(0.35), rim: 0.6, under: 0.5, whole: 3, bold: 1.2 };
const wool: Stuff = { tones: tones('#12203e', '#23425e', '#3f6c80', '#6e9ea8', '#b4d6d8'), shade: cloth(0.25), rim: 0.6, under: 0.6, whole: 4 };
const jade: Stuff = { tones: tones('#0a4040', '#0f6450', '#1d9466', '#48c486', '#98eab4'), shade: cloth(0.3), rim: 0.5, under: 0.5, whole: 2, bold: 1.3 };
const dark: Stuff = { tones: tones('#141432', '#2a2856', '#47467c', '#7674a8', '#b8b8dc'), shade: cloth(0.2), rim: 0.6, under: 0.6, whole: 2, bold: 1.2 };

type At = (d: number, e: number, o: number) => V3;
type Rows = readonly (readonly [d: number, edge: number, back: number])[];
/** A blade of two planes a side: along it how far its edge stands out and how far its back; `th` half as thick. */
function blade(f: Form, name: string, P: At, rows: Rows, flat: Stuff, ground: Stuff, share = 0.42, th = 0.8): void {
  const mid = (e: number, b: number): number => b + (e - b) * share, t = (i: number): number => (i === rows.length - 1 ? 0.05 : th);
  for (const fc of [1, -1] as const) {
    f.begin(`${name}_flat`, flat);
    f.loft(rows.map(([d, e, b], i) => [P(d, b, fc * t(i) * 0.5), P(d, mid(e, b), fc * t(i))]), { open: true, hard: true, tag: 1 });
    f.begin(`${name}_edge`, ground);
    f.loft(rows.map(([d, e, b], i) => [P(d, mid(e, b), fc * t(i)), P(d, e, 0)]), { open: true, hard: true });
  }
}
/** Its grip through the fist and the cap under it. */
function held(f: Form, S: string, P: At, h: Held, n: V3, grip: Stuff, cap: Stuff): void {
  const G = AF_DAGGER.grip;
  f.begin(`grip${S}`, grip, 0.2);
  f.tube([P(AF_DAGGER.guard, 0, 0), P(-1, 0, 0), P(-G, 0, 0)], [1.3, 1.4, 1.2], h.edge, 8);
  f.begin(`cap${S}`, cap, 0.4);
  f.loft([[-G + 0.3, 1.3], [-G - 0.8, 2.2], [-G - 2.2, 2.1], [-G - 3.2, 0.8]].map(([d, r]) => ring(P(d, 0, 0), h.edge, r, n, r * 0.9, 8)), { cap: [true, true] });
}

/** One of them as he holds it. `hang`: the way loose cloth on it falls (down, and back from where it is carried). `away`: it is in its sheath: nothing of the blade. */
export function namedDagger(f: Form, S: string, h: Held, which: Dagger, hang: V3 = [0, 0, -1], away = false): void {
  const { guard: g, tip: L } = AF_DAGGER, n = cross(h.way, h.edge), P: At = (d, e, o) => at3(h.at, h.way, d, h.edge, e, n, o), B = `own${S}`;
  if (which === 'patience') {
    if (!away) {
      blade(f, `${B}blade`, P, [[g, 2.6, -2.2], [g + 9, 3.6, -2.4], [L * 0.62, 3.5, -2.2], [L * 0.84, 1.9, -1.6], [L, -0.4, -0.5]], glass, { ...glass, shade: (d) => 1.5 + 1.9 * d.nl });
      // (the vein of light down the middle of it, on both its faces)
      f.begin(`${B}blade_vein`, vein);
      for (const o of [1, -1]) f.loft([[g + 5, 0.95], [L * 0.6, 0.95], [L * 0.86, 0.3]].map(([d, w]) => [P(d, -0.5 - w, o * 1.0), P(d, -0.5 + w, o * 1.05)]), { open: true });
    }
    held(f, S, P, h, n, dark, silver);
    // THE EYE: a ball of silver drawn out to two corners; on either face of it, between heavy lids, the light and the slit that looks out
    const c = g + 1.6, X = (e: number): number => Math.max(0.05, 1 - Math.abs(e / 8.4) ** 1.6);
    f.begin(`${B}eye_lid`, silver);
    f.loft([-8.4, -6.6, -4.2, -1.6, 1.6, 4.2, 6.6, 8.4].map((e) => ring(P(c, e, 0), h.way, 4.3 * X(e) + 0.25, n, 3.0 * X(e) + 0.2, 12)), { cap: [true, true] });
    for (const o of [1, -1]) {
      const Q = (e: number, d: number, up: number): V3 => P(c + d, e, o * (3.0 * X(e) + up));
      f.begin(`${B}eye_light`, light);
      f.loft([-5.6, -3.4, -1.2, 1.2, 3.4, 5.6].map((e) => [-1, -0.4, 0.4, 1].map((k) => Q(e, k * (2.3 * X(e * 1.35) + 0.15) - 0.4, 0.45 - 0.35 * k * k))), { open: true });
      f.begin(`${B}eye_slit`, pit);
      f.flat([Q(-1.1, -0.4, 0.9), Q(0, -2.3, 0.7), Q(1.1, -0.4, 0.9), Q(0, 1.6, 0.7)]);
    }
    return;
  }
  if (which === 'emptycloak') {
    if (!away) blade(f, `${B}blade`, P, [[g + 2, 2.3, -2.0], [g + 10, 2.9, -2.2], [L * 0.7, 2.7, -2.0], [L * 0.88, 1.2, -1.4], [L, -0.8, -0.9]], steel, steel);
    held(f, S, P, h, n, dark, jade);
    // THE HOOD: a cowl that looks along the blade, its crown drawn out to a point behind, away from the arm; in it is nobody: a dark that stands out of it a little, and the blade comes out of that
    const hoop = (d: number, r: number, e: number, peak = 0): V3[] => Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2, co = Math.cos(a), k = 1 + peak * Math.max(0, co) ** 3; return at3(P(d, e + 0.8, 0), h.edge, co * r * k, n, Math.sin(a) * r * 0.95, h.way, -2.2 * Math.max(0, -co)); });
    f.begin(`${B}hood_in`, pit); f.ball(P(g + 7.6, 0.7, 0), mul(h.edge, 4.5), mul(n, 4.3), mul(h.way, 5.8), 7, 14);
    f.begin(`${B}hood`, wool, 0.3);
    f.loft([hoop(g + 7.4, 4.6, 0.2, 0.2), hoop(g + 8.0, 5.5, 0.3, 0.3), hoop(g + 5.0, 5.9, 0.5, 0.42), hoop(g + 1.6, 5.2, 1.0, 0.7), hoop(g - 1.2, 3.6, 2.2, 0.95), hoop(g - 3.2, 1.7, 4.4, 0.9), hoop(g - 4.6, 0.3, 7.2, 0.2)], {});
    f.begin(`${B}hood_rim`, { ...light, shade: () => 1.0, bold: 2 });
    f.loft([hoop(g + 8.2, 4.5, 0.2, 0.2), hoop(g + 8.8, 5.3, 0.3, 0.3), hoop(g + 8.0, 5.7, 0.3, 0.3)], {});
    // (the cloak goes on from it, torn in long strips, and falls past the back of the fist; what reaches the floor lies on it)
    const dn = norm(hang, [0, 0, -1]), out = sq(h.edge, dn, sq([1, 0, 0], dn)), wide = cross(dn, out), on = (p: V3): V3 => (p[2] < 0.6 ? at3([p[0], p[1], 0.6], out, (0.6 - p[2]) * 0.5) : p);
    ([[-4.2, 15, -3.5], [-1.2, 22, -0.6], [1.9, 18, 2], [4.4, 13, 4]] as const).forEach(([x, long, lean], i) => {
      const root = at3(P(g + 2.4, 2.0, 0), wide, x * 0.85, out, 1.6 - Math.abs(x) * 0.3);
      f.begin(`${B}cape${i}`, wool, [-0.45, -0.15, -0.6, -0.35][i]);
      const row = (k: number, w: number): V3[] => [-1, 0, 1].map((q) => on(at3(root, dn, long * k - 2, wide, lean * k + 1.1 * Math.sin(k * 4.4 + i * 2) + q * w, out, 1.8 * Math.sin(k * 2.6) + (q === 0 ? 1.2 : 0))));
      f.loft([row(0, 2.2), row(0.3, 2.3), row(0.6, 1.8), row(0.82, 1.1), row(1, 0.15)], { open: true });
    });
    return;
  }
  if (which === 'slowknife') {
    if (!away) {
      // THE BLADE: broad, its belly round, its back hollow, so that the point sweeps up; three cuts in the back near the hilt
      const rows: Rows = [[g, 2.0, -2.0], [g + 4, 4.4, -1.6], [L * 0.4, 6.6, -0.2], [L * 0.6, 7.2, 1.0], [L * 0.77, 5.8, 0.9], [L * 0.9, 2.6, -0.8], [L + 0.5, -2.9, -3.1]];
      blade(f, `${B}blade`, P, rows, steel, { ...steel, shade: edged(1.8, 2.4) }, 0.55, 0.9);
      f.begin(`${B}blade_cut`, pit);
      for (const d of [g + 4.6, g + 7.8, g + 11]) for (const o of [1, -1]) f.flat([P(d - 1.0, -2.4, o * 1.15), P(d + 1.0, -2.4, o * 1.15), P(d + 0.2, 1.1, o * 1.15)]);
      // (what it drew, running down its belly: nowhere as broad as beside it)
      const wet: readonly (readonly [number, number])[] = [[0.3, 0.3], [0.38, 1.4], [0.45, 3.6], [0.52, 1.9], [0.6, 4.4], [0.67, 2.3], [0.75, 3.7], [0.84, 1.5], [0.93, 0.7]];
      const edge = (d: number): number => { let i = 0; while (i < rows.length - 2 && d > rows[i + 1][0]) i++; const a = rows[i], b = rows[i + 1]; return a[1] + ((b[1] - a[1]) * (d - a[0])) / (b[0] - a[0]); };
      f.begin(`${B}blade_wet`, red);
      for (const o of [1, -1]) f.loft(wet.map(([t, w]) => { const d = L * t, e = edge(d); return [P(d, e + 0.25, 0), P(d, e - w * 0.5, o * 0.75), P(d, e - w, o * 1.1)]; }), { open: true });
    }
    held(f, S, P, h, n, hide, brass);
    f.begin(`guard${S}`, brass, 0.3);
    f.loft([[-2.8, 1.2], [0, 1.8], [3.0, 1.7], [4.6, 0.9]].map(([e, r]) => ring(P(g - 0.4, e, 0), h.way, r, n, r, 7)), { cap: [true, true] });
    return;
  }
  if (which === 'ninesheaths') {
    // THE FAN opens away from the forearm: the long blade of light where his plain one is, and from it on, each in a sheath of its own with a mouth of brass, four knives more in his right hand and three in
    // his left: nine in all
    const N = S[0] === 'R' ? 5 : 4, turn = N === 5 ? 19 : 23;
    for (let i = 0; i < N && !away; i++) {
      const a = (i * turn * Math.PI) / 180, w = norm(at3([0, 0, 0], h.way, Math.cos(a), h.edge, Math.sin(a))), e = norm(cross(n, w)), o = n, c = P(g - 1.6, 0.4, 0), far = i === 0 ? L - g + 1.6 : 28 - i * 1.2, y0 = i % 2 ? 0.5 : -0.5;
      const Q = (d: number, x: number, y: number): V3 => at3(c, w, d, e, x, o, y + y0);
      if (i === 0) blade(f, `${B}blade0`, Q, [[8, 2.3, -2.2], [far * 0.6, 2.6, -2.3], [far * 0.82, 1.7, -1.5], [far, 0, 0]], { ...light, shade: () => 0.6 }, { ...light, shade: () => 2.1 }, 0.5, 0.9);
      else blade(f, `${B}blade${i}`, Q, [[8, 1.9, -1.9], [far * 0.55, 1.5, -1.5], [far, 0, 0]], { ...steel, shade: edged(1.2, 1.2) }, { ...steel, shade: edged(3.1, 3.1) }, 0.5, 0.7);
      f.begin(`${B}fan_sheath${i}`, hide, i % 2 ? -0.6 : 0.3);
      f.loft([[1, 1.0], [5, 2.0], [8.4, 2.3]].map(([d, r]) => ring(Q(d, 0, 0), e, r, o, 1.5, 6)), { cap: [true, true] });
      f.begin(`${B}fan_mouth${i}`, brass, 0.1);
      f.loft([[7.8, 2.45], [9.6, 2.45]].map(([d, r]) => ring(Q(d, 0, 0), e, r, o, 1.8, 6)), { cap: [true, true] });
    }
    held(f, S, P, h, n, hide, brass);
    f.begin(`${B}fan_heart`, brass, 0.2);
    f.loft([[-2.6, 1.9], [-2.0, 3.1], [2.0, 3.1], [2.6, 1.9]].map(([o, r]) => ring(P(g - 0.2, 0.8, o), h.way, r, h.edge, r, 10)), { cap: [true, true] });
    return;
  }
  // SHEARS: one blade where his plain one is, the other opened away from the arm; the rivet; under the fist the two grips, bowed
  const open = 27 * (Math.PI / 180), W2 = norm(at3([0, 0, 0], h.way, Math.cos(open), h.edge, Math.sin(open))), E2 = norm(at3([0, 0, 0], h.edge, Math.cos(open), h.way, -Math.sin(open))), pin = P(g + 3.2, 0.4, 0);
  const A: At = (d, e, o) => at3(pin, h.way, d, h.edge, e, n, o - 0.7), C: At = (d, e, o) => at3(pin, W2, d, E2, e, n, o + 0.7), long = L - g - 3.2;
  if (!away) {
    blade(f, `${B}bladea`, A, [[-2, 1.4, -2.2], [5, 1.9, -2.6], [long * 0.6, 1.5, -2.3], [long, -1.4, -1.5]], steel, steel, 0.5);
    blade(f, `${B}bladeb`, C, [[-2, 2.2, -1.4], [5, 2.6, -1.9], [long * 0.6, 2.3, -1.5], [long * 0.97, 1.5, 1.4]], { ...steel, shade: edged(3.0, 1.9) }, { ...steel, shade: edged(3.0, 1.9) }, 0.5);
  }
  f.begin(`grip${S}`, dark, 0.2);
  f.tube([P(g + 2, 0, 0), P(-1, 0, 0), P(-4.6, 0, 0)], [1.5, 1.5, 1.4], h.edge, 8);
  for (const k of [1, -1]) {
    const G = (d: number, e: number): V3 => P(d, e * k, 0);
    f.begin(`${B}bow${k > 0 ? 'a' : 'b'}`, dark, 0.5);
    f.tube([G(-4.4, 0.4), G(-6.6, 3.0), G(-9.8, 3.6), G(-12.6, 2.0), G(-13.2, 0.4)], [1.2, 1.25, 1.2, 1.1, 0.7], n, 7);
    f.begin(`${B}bow${k > 0 ? 'a' : 'b'}_wrap`, jade, 0.2);
    f.tube([G(-6.4, 2.9), G(-8.2, 3.5), G(-10.2, 3.6)], [1.55, 1.6, 1.55], n, 7);
  }
  f.begin(`${B}rivet`, brass, 0.4);
  f.loft([[-2.4, 1.6], [-1.9, 2.8], [1.9, 2.8], [2.4, 1.6]].map(([o, r]) => ring(at3(pin, n, o), h.way, r, h.edge, r, 10)), { cap: [true, true] });
  f.begin(`${B}rivet_light`, light);
  for (const o of [1, -1]) f.flat(Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return at3(pin, n, o * 2.6, h.way, Math.cos(a) * 1.4, h.edge, Math.sin(a) * 1.4); }));
}
/** How loose cloth on a hand hangs: down, and back from the way the hand goes (`v`: lengths a second). */
export const falls = (v: V3): V3 => { const w = at3([0, 0, -1], v, -1 / 260), l = Math.hypot(...w); return l > 1e-6 ? mul(w, 1 / l) : [0, 0, -1]; };
void add; void dot; void lerp3; void sub;
