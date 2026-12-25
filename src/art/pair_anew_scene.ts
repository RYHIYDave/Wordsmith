// THE PAIR'S ENTRANCE BY THE PAIR PAINTED ANEW (floor 13; played by godot/scripts/boss_cines/scraper.gd, baked by tools/bake_pair_entrance_anew.ts): the same scene, the
// same moments, the same times (art/pair_scene.ts, whose clock, line, hole and shavings these are); and of this ground's trade: YOU ARE SEWN, AND CUT OUT. On a
// wet bleached sheet a hero in one line of black stitches; the last of them is the Quill's. The shears come up through it and cut him out of the cloth.
// THEY ARE THE SIZE THEY FIGHT AT, in every picture (the old scene had the Scraper come up at us near half as big again).
import { Px } from '../engine/px';
import { ENEMY_RIM } from './mkit';
import { paint7 } from './anew_solid';
import type { Solid7 } from './anew_solid';
import { stage } from './skin';
import type { V3 } from './skeleton';
import { INK } from './pair_skins';
import * as O from './pair_scene';
import type { Held, Rake } from './pair_scene';
import * as Q from './quill';
import * as R from './scraper';
import type { SrPose } from './scraper';
import { spun } from './warrior_up';
import { lineOf } from './pair_portraits';
import type { HeroOf } from './pair_portraits';
import { STRIPS, rootOf, scraperSolid, tipsOfClaw } from './scraper_anew';
import type { SaPose } from './scraper_anew';
import { QA_HANGS, pointOf, quillSolid } from './quill_anew';
import type { QaPose } from './quill_anew';
import { QA_MOVES, SA_MOVES } from './pair_anew_moves';
import { clamp, hangs, mixn } from './pair_anew_kit';

export { BACK, CUT, DROP, HEAVE, KLAK, LIFTED, LONG, RAKED, RAKES, S0, SETTLE, STOOD, TURN, TURNED_BY, WROTE, holeOf, scraped } from './pair_scene';
export type { Held } from './pair_scene';
const { CAN, FLOOR, INKED, KLAK, RAKES, RAKED, TURN, TURNED_BY, SETTLE, STOOD, CUT, WRITES, AT_HIM } = O;
const sm = R.sm;

// --- PULP TO LINEN: the old scene's own colours, each for its place's in this one ------------------------------------------------------------------
const CLOTH = ['#6a6488', '#9a93a4', '#c2bab6', '#e0d8c6', '#f8f0dc'];
const swap = (px: Px, map: Record<string, string>): Px => {
  const h = (c: string): number => parseInt(c.slice(1), 16), m = new Map(Object.entries(map).map(([a, b]) => [h(a), h(b)]));
  for (let i = 0; i < px.d.length; i += 4) {
    if (!px.d[i + 3]) continue;
    const to = m.get((px.d[i] << 16) | (px.d[i + 1] << 8) | px.d[i + 2]);
    if (to !== undefined) { px.d[i] = to >> 16; px.d[i + 1] = (to >> 8) & 255; px.d[i + 2] = to & 255; }
  }
  return px;
};
const PULP = Object.fromEntries(O.PULPW.map((c, i) => [c, CLOTH[i]]));
/** (a slit in the cloth: the wet floor in it, its lips frayed) */
const SLIT = { ...PULP, '#3a3734': '#1a1630', '#d6d1c0': '#8c86a6', '#a7a294': '#5a5272', '#8e897c': '#463e60', '#6f6b61': '#342c4c', '#dcd7c7': '#fffdf0' };
/** (a shaving: a strip cut off it, black where the thread ran) */
const CURLS = { ...PULP, ...Object.fromEntries(INK.map((c, i) => [c, ['#6a6488', '#8a84a0', '#b4adb4', '#d2cabe', '#f0e8d4'][i]])), '#a9aebf': '#fffdf0', '#0b0a10': '#2e2556' };
const re = (h: Held, map: Record<string, string>): Held => ({ ...h, px: swap(h.px, map) });

/** How far within the sheet a dot of the floor is (0 off it, 1 well in): four sides and four corners, its hem not quite straight. */
function within(x: number, y: number): number {
  const u = (x + 0.12 * y) / (246 + 9 * O.lumps(y, 3, 40, 36)), v = (y - 0.05 * x) / (148 + 7 * O.lumps(x, 5, 46, 37));
  return Math.max(0, Math.min(1, (1 - (Math.abs(u) ** 7 + Math.abs(v) ** 7) ** (1 / 7)) * 17));
}
/** THE SHEET: bleached linen lying wet on the stones: creased where it was folded, its hem sewn, the stones' courses showing where it lies tight. */
export function pulpSheet(): Held {
  const px = new Px(FLOOR.w, FLOOR.h);
  for (let j = 0; j < FLOOR.h; j++) for (let i = 0; i < FLOOR.w; i++) {
    const x = i - FLOOR.ax, y = j - FLOOR.ay, d = within(x, y);
    if (d <= 0) continue;
    // (folded four times one way and twice the other: long straight creases, one side of each in the light; and small soft ones between)
    const a = x * 0.5 + y, b = x * 0.5 - y, fold = (v: number, w: number): number => { const q = ((v % w) + w) % w; return q < 2 ? 1.1 : q < 5 ? -0.7 : 0; };
    let t = 2.9 + fold(a + 8 * O.lumps(x, y * 2, 60, 31), 92) + 0.8 * fold(b + 6 * O.lumps(x, y * 2, 50, 32), 124) + 1.1 * (O.lumps(x + y * 1.4, y * 3 - x * 0.6, 26, 33) - 0.5);
    if (O.lumps(x * 0.6 - y, y * 2.6, 15, 34) > 0.77) t -= 0.9;
    if (O.lumps(x, y * 2, 34, 35) > 0.66 && (j % 5 === 0 || (i + (Math.floor(j / 5) % 2) * 5) % 10 === 0)) t -= 0.5;
    if (d < 0.3) t = y > 0 ? 0.4 : 1.4; else if (d < 0.52) t = 3.7; else if (d > 0.8 && d < 0.98 && (i + j) % 5 < 3) t -= 1.1;
    px.set(i, j, CLOTH[Math.max(0, Math.min(4, Math.round(t)))]);
  }
  return { px, ax: FLOOR.ax, ay: FLOOR.ay };
}
export const gouges = (rakes: readonly Rake[]): Held => re(O.gouges(rakes), SLIT);
/** The line as the game lays it, in STITCHES: the old one's, with a gap where the needle went down between two of them. */
export function inkForGame(who: HeroOf, s0: number): { px: Px; nib: [number, number, number][] } {
  const got = O.inkForGame(who, s0), near = new Float32Array(FLOOR.w * FLOOR.h).fill(99), gap = new Uint8Array(FLOOR.w * FLOOR.h);
  let run = 0, last: readonly [number, number] | null = null;
  for (const q of lineOf(who, 0.35, INKED.flat)) {
    const cx = (q.x - INKED.mid[0]) * INKED.k + FLOOR.ax, cy = (q.y - INKED.mid[1] * INKED.flat) * INKED.k + FLOOR.ay, r = Math.max(0.75, q.r * INKED.k * 1.12) + 1;
    if (last) { const s = Math.hypot(cx - last[0], cy - last[1]); if (s < 8) run += s; }
    last = [cx, cy];
    for (let j = Math.floor(cy - r); j <= cy + r; j++) for (let i = Math.floor(cx - r); i <= cx + r; i++) {
      if (i < 0 || j < 0 || i >= FLOOR.w || j >= FLOOR.h) continue;
      const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy), at = j * FLOOR.w + i;
      if (d < near[at]) { near[at] = d; gap[at] = run % 13 < 3 ? 1 : 0; }
    }
  }
  for (let at = 0; at < gap.length; at++) if (gap[at]) got.px.d[at * 4 + 3] = 0;
  return got;
}

// --- THE TWO OF THEM: posed as they were; painted anew; turned as a whole --------------------------------------------------------------------------------
/** Every number in `a` gone `k` of its way to `b`'s. */
function mix<T>(a: T, b: T, k: number): T {
  if (typeof a === 'number') return mixn(a, b as unknown as number, k) as unknown as T;
  if (Array.isArray(a)) return a.map((v, i) => mix(v, (b as unknown as unknown[])[i], k)) as unknown as T;
  if (a && typeof a === 'object') return Object.fromEntries(Object.entries(a).map(([n, v]) => [n, (b as Record<string, unknown>)[n] === undefined ? v : mix(v, (b as Record<string, unknown>)[n], k)])) as T;
  return a;
}
function turned<P extends { x: number; y: number; yaw: number; feet: V3[] | [V3, V3] }>(P: P, deg: number): P {
  const [x, y] = spun([P.x, P.y, 0], deg);
  return { ...P, x, y, yaw: P.yaw + deg, feet: P.feet.map((f) => spun(f, deg)) };
}
const place = stage('front', CAN.ax, CAN.ay, CAN).at;
const painted = (b: Solid7): Px => paint7(b, stage('front', CAN.ax, CAN.ay, CAN), [], CAN.w, CAN.h, ENEMY_RIM).px;
const only = (b: Solid7, keep: (name: string) => boolean): Solid7 => {
  const names = b.partNames(), out = b.tris.filter((t) => keep(names[t.g]));
  // (what is not drawn still throws its shadow)
  for (const t of b.tris) if (!keep(names[t.g])) b.ghosts.push(t.p);
  b.tris.length = 0;
  b.tris.push(...out);
  return b;
};
const low = (_t: number, p: V3): V3 => [p[0], p[1], Math.max(0.9, p[2])];
/** What hangs from each, stepped through a list's own times (or, a round of steps, as it hangs in each). */
function saHang(pose: (t: number) => SaPose, ts: readonly number[]): V3[][][] {
  return hangs(STRIPS.map((s, i) => ({ seg: s.seg, n: s.n, heavy: 1.7, way: [-0.8, i % 2 ? -0.6 : 0.6, 0.1] as V3, root: (t: number): V3 => rootOf(pose(Math.max(ts[0], t)), i) })), ts, ts[0] - 1.2, () => [0, 0, 0], low);
}
const kept = new Map<string, V3[][][]>();
function heronAt(name: string, pose: (t: number) => QaPose, turnAt: (t: number) => number, t: number, long: number): Held & { nib: [number, number] } {
  const N = 48, i = Math.round(clamp(t / long) * N), at = (u: number): QaPose => turned(pose(clamp(u, 0, long)), O.facing(turnAt(clamp(u, 0, long))));
  let h = kept.get(name);
  if (!h) kept.set(name, (h = hangs(QA_HANGS.map((g) => ({ seg: g.seg, n: g.n, stiff: g.stiff, heavy: g.heavy, way: [0, 0, -1] as V3, root: (u: number): V3 => g.root(at(u)), end: g.end ? (u: number): V3 => g.end!(at(u)) : undefined })), Array.from({ length: N + 1 }, (_, j) => (j / N) * long), -1.5, () => [0, 0, 0], low)));
  const P = at(t), n = place(pointOf(P));
  return { px: painted(quillSolid({ P, hung: h[i], undone: 0, since: 0 })), ax: CAN.ax, ay: CAN.ay, nib: [n[0] - CAN.ax, n[1] - CAN.ay] };
}
const qa = (P: Q.QlPose): QaPose => ({ ...P, bend: 0, sweep: 0, chips: [], flares: [] });
/** (writing, its longer beak still on the floor: all of it stands so much higher and further back) */
const sews = (ph: number): QaPose => { const P = qa(O.writing(ph)); return { ...P, x: P.x - 2.9, z: P.z + 5.1 }; };
/** (as it stands and looks, its neck as long as its own) */
const tall = (P: Q.QlPose): QaPose => ({ ...qa(P), z: P.z + 6, neck: P.neck.map((p): V3 => [13 + (p[0] - 13) * 1.1, p[1], 7 + (p[2] - 7) * 1.17]) });
const F_QL = QA_MOVES.idle.pose(0);
const ASK: V3[] = [[13, 0, 7], [15, 0, 17], [11, 0, 27], [10, 0, 38], [16, 0, 47], [25, 0, 48]];
const stride = Q.QL_WALK.period;
export const heronWrites = (ph: number): Held & { nib: [number, number] } => heronAt('writes', (t) => sews((1 - t / stride + 1) % 1), () => WRITES, ph * stride, stride);
export const heronLifts = (k: number): Held & { nib: [number, number] } => heronAt('lifts', (t) => mix(sews(0), tall(O.content()), sm(t / 0.45)), () => WRITES, k * 0.45, 0.45);
export const heronBacks = (ph: number): Held => heronAt('backs', (t) => ({ ...tall({ ...Q.walkPose(((1 - t / stride + 1) % 1) * stride), neck: O.content().neck }), headPitch: 30, headYaw: 0 }), () => WRITES, ph * stride, stride);
export const heronTurns = (k: number): Held => heronAt('turns', (t) => mix(tall(O.content()), tall({ ...O.looking(0, 26), neck: ASK }), sm(t * 2.7)), (t) => mixn(WRITES, AT_HIM, sm(t * 2)), k * 0.5, 0.5);
export const heronSettles = (k: number): Held => heronAt('settles', (t) => mix(tall({ ...O.looking(0, 26), neck: ASK }), F_QL, sm(t / 0.4)), () => AT_HIM, k * 0.4, 0.4);

/** ITS POSE AS IT RAKES: the old one's, each lower blade's point on the floor from a blow's start to its end; come further out, for it comes no bigger. */
export function rakingAt(t: number): SaPose {
  const P0 = O.rakingAt(t) as SrPose, P: SaPose = { ...P0, x: P0.x + 20 * sm(t / 0.5), feet: SA_MOVES.idle.pose(0).feet };
  P.hands = [P0.hands[0], P0.hands[1]];
  const on = RAKES.some(([f, g]) => t >= f - 0.001 && t <= g + 0.001) || t > RAKES[2][1];
  for (const k of [0, 1]) {
    const least = Math.min(...tipsOfClaw(P, k).map((p) => R.worldOf(P, p)[2]));
    const by = on ? 0.8 - least : Math.max(0, 0.8 - least) * (t > 0.4 ? 1 : 0), o = R.worldOf(P, [0, 0, 0]), e = ([[1, 0, 0], [0, 1, 0], [0, 0, 1]] as V3[]).map((v) => R.worldOf(P, v)[2] - o[2]);
    const h = P.hands[k], G = P.grip![k];
    P.hands[k] = [h[0] + e[0] * by, h[1] + e[1] * by, h[2] + e[2] * by];
    P.grip = P.grip!.map((g, i) => (i === k ? { ...G, elbow: [G.elbow[0] + e[0] * by * 0.5, G.elbow[1] + e[1] * by * 0.5, G.elbow[2] + e[2] * by * 0.5] as V3 } : g)) as SaPose['grip'];
  }
  return P;
}
export const tipsOf = (P: SaPose): [number, number][] => [0, 1].flatMap((k) => tipsOfClaw(P, k).map((q) => { const w = spun(R.worldOf(P, q), O.facing(0)), [x, y] = place([w[0], w[1], 0]); return [x - CAN.ax, y - CAN.ay] as [number, number]; }));
const held = (px: Px): Held => ({ px, ax: CAN.ax, ay: CAN.ay });
export const holeAlone = (): Held => re(O.holeAlone(), PULP);
const raked = (t: number): Solid7 => { const N = 60, P = (u: number): SaPose => turned(rakingAt(clamp(u, 0, RAKED)), O.facing(0)); let h = kept.get('rake'); if (!h) kept.set('rake', (h = saHang(P, Array.from({ length: N + 1 }, (_, i) => (i / N) * RAKED)))); return scraperSolid({ P: P(t), cloth: h[Math.round((t / RAKED) * N)], pale: 0, pool: 0, chew: t * 2 }); };
const isArm = (n: string): boolean => n.startsWith('arm'), under = (n: string): boolean => /^(leg|ring|under|hook|barb|fan)/.test(n);
export const bodyAt = (t: number): Held => held(swap(O.broken(sm(t / 0.34), painted(only(raked(t), (n) => !isArm(n) && !under(n)))), PULP));
export function armsAt(t: number): Held {
  const px = painted(only(raked(t), isArm));
  // (what of them is still under the floor: cut at the hole's near lip)
  if (t < 0.24) for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const q = (x - CAN.ax) / 60, lip = Math.abs(q) < 1 ? 19 * Math.sqrt(1 - q * q) : 0; if (y - CAN.ay > lip - 2) px.d[(y * px.w + x) * 4 + 3] = 0; }
  return held(px);
}
/** THE CUTS of the three rakes, with when each dot of them is made (as art/pair_scene.ts furrows, by these blades' points). */
export function furrows(): { px: Px; when: Px } {
  const { GOUGE } = O, px = new Px(GOUGE.w, GOUGE.h), when = new Px(GOUGE.w, GOUGE.h), steps = 9;
  RAKES.forEach(([f, g], n) => {
    const at = Array.from({ length: steps }, (_, i) => tipsOf(rakingAt(f + ((g - f) * i) / (steps - 1))));
    for (const q of [0, 1, 2, 3]) {
      const rake: Rake = { pts: at.map((t): [number, number] => t[q]), r: (q % 2 ? 7 : 8) + (n === 2 && q < 2 ? 3 : 0), seed: 160 + n * 4 + q };
      const one = O.gouges([{ ...rake, pts: rake.pts.map(([x, y]): [number, number] => [x + GOUGE.ax - GOUGE.w / 2, y + GOUGE.ay - GOUGE.h / 2]) }]).px;
      for (let j = 0; j < GOUGE.h; j++) for (let i = 0; i < GOUGE.w; i++) {
        const s = ((j - GOUGE.h / 2 + FLOOR.ay) * FLOOR.w + i - GOUGE.w / 2 + FLOOR.ax) * 4, o = (j * GOUGE.w + i) * 4;
        if (!one.d[s + 3]) continue;
        const x = i - GOUGE.ax, y = j - GOUGE.ay, deep = O.gougeAt([rake], x, y).k > 0;
        if (px.d[o + 3] && !deep) continue;
        let best = Infinity, far = 0;
        rake.pts.forEach(([a, b], m) => { const d = Math.hypot(x - a, (y - b) * 1.7); if (d < best) { best = d; far = m / (steps - 1); } });
        px.d.set([one.d[s], one.d[s + 1], one.d[s + 2], 255], o);
        const v = Math.min(when.d[o + 3] ? when.d[o] : 255, Math.round(((f + (g - f) * far) / 3) * 255));
        when.d.set([v, v, v, 255], o);
      }
    }
  });
  return { px: swap(px, SLIT), when };
}
export const rolled = (way: number, k: number): Held => re(O.rolled(way, k), CURLS);
export const flung = (k: number): Held => re(O.flung(k), CURLS);
export const lain = (way: number, k: number): Held => re(O.lain(way, k), CURLS);
export const flat = (k: number): Held => re(O.flat(k), CURLS);
export const small = (k: number): Held => re(O.small(k), CURLS);
export const scrap = (i: number): Held => re(O.scrap(i), CURLS);

/** THE SCRAPER in the wide picture, `t` from the cut: over what is left, its shears still down in it; round to him, one up; the two knocked together, and again; and as
 * its fight has it, to the dot. */
const wideTurn = (t: number): number => mixn(40, AT_HIM, sm((t - (TURN - CUT)) / (TURNED_BY - TURN)));
function widePose(t: number): SaPose {
  const F = SA_MOVES.idle.pose(0), A: V3 = [1, -0.06, -0.16], B: V3 = [1, 0.06, -0.16], S: SaPose = { ...F, way: [A, B] }, E0 = SETTLE - CUT;
  const down: SaPose = { ...S, z: S.z - 2, pitch: 8, open: [0.35, 0.4], eyes: 1.5, stalk: 14, hands: [[72, 30, 7], [68, -34, 7]] };
  const high: SaPose = { ...S, z: S.z + 9, pitch: -17, open: [0.75, 0.95], eyes: 1.5, stalk: 14, hands: [[62, 34, 24], [44, -40, 44]], way: [[1, 0.1, 0.1], [0.5, -0.25, 1]] };
  const knock: SaPose = { ...high, z: S.z + 6, pitch: -9, open: [0, 0], hands: [[58, 17, 36], [58, -17, 37]], way: [[1, -0.42, 0.35], [1, 0.42, 0.35]] };
  let P = mix(down, high, sm((t - (TURN - CUT)) / (TURNED_BY - TURN)));
  for (const c of KLAK) { const k = c - CUT; if (t > k - 0.1 && t < k + 0.2) P = mix(high, knock, t <= k ? ((t - k + 0.1) / 0.1) ** 2 : 1 - sm((t - k - 0.04) / 0.16)); }
  return t > E0 ? mix(high, S, sm((t - E0) / (STOOD - SETTLE))) : P;
}
export function scraperWide(t: number): Held {
  const N = 60, long = STOOD - CUT, P = (u: number): SaPose => { const v = clamp(u, 0, long); return turned(widePose(v), O.facing(wideTurn(v))); };
  let h = kept.get('wide');
  if (!h) kept.set('wide', (h = saHang(P, Array.from({ length: N + 1 }, (_, i) => (i / N) * long))));
  return held(painted(scraperSolid({ P: P(t), cloth: h[Math.round(clamp(t / long) * N)], pale: 0, pool: 0, chew: t * 2 })));
}
