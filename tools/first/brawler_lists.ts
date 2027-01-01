// THE BRAWLER'S LISTS FOR THE GAME (tools/first/bake.ts): each picture painted by art/first/brawler.ts on the poses of art/first/brawler_moves.ts; the torn air of a blow (art/first/brawler_air.ts) is a
// layer of its own over him (`over`), cut out where he is nearer the eye. The headband's two ends are hung by the game. What of the rules is his new blows' own (how far each carries him and reaches)
// is told in `more.rules`, from the sculpt: what one sees is what hits (godot/scripts/heroes/brawler6.gd takes it from there).
import { WU_SPIN } from '../../src/art/warrior_up';
import { BR_CANVAS as C, BandWalk, CUFF, HAND, knotOf, paintBrawler } from '../../src/art/first/brawler';
import { ENDS } from '../../src/art/first/brawler_band';
import { AIRED, AIR_CANVAS as A, paintAir } from '../../src/art/first/brawler_air';
import { BLOWS, LEADS, TILE, WAYS, at } from '../../src/art/first/brawler_moves';
import type { Blow } from '../../src/art/first/brawler_moves';
import { LOOPS } from '../../src/art/first/brawler_stand';
import { fistOf, posed } from '../../src/art/first/brawler_bones';
import type { BrPose } from '../../src/art/first/brawler_bones';
import { add, lerp3, mul, norm, sub } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import { Px } from '../../src/engine/px';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { FirstHero, FirstList, Room, Shot } from './bake';

/** The point he strikes with, and where that limb begins. */
function striker(b: Blow, s: Skeleton, q: Partial<BrPose>): { tip: V3; root: V3 } {
  const L = b.limb.endsWith('L');
  if (b.limb.startsWith('fist')) { const f = fistOf(s, q, L); return { tip: add(f.c, mul(f.out, 5)), root: L ? s.elbowL : s.elbowR }; }
  if (b.limb.startsWith('elbow')) { const el = L ? s.elbowL : s.elbowR, sh = L ? s.shoulderL : s.shoulderR; return { tip: add(el, mul(norm(sub(el, sh)), 5)), root: sh }; }
  if (b.limb === 'kneeL') return { tip: add(s.kneeL, mul(norm(sub(s.kneeL, s.hipL)), 5)), root: s.hipL };
  const heel = b.id === 'kick3' || b.id === 'sidekick', to = L ? s.toeL : s.toeR, he = L ? s.heelL : s.heelR;
  return { tip: heel ? he : to, root: L ? s.kneeL : s.kneeR };
}
const room = (s: Skeleton, q: Partial<BrPose>, b?: Blow): Room => ({ head: s.head, feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], knot: knotOf(s), trunk: [s.pelvis, s.neck], ...(b?.hit ? striker(b, s, q) : {}) });
export function shotOf(s: Skeleton, q: Partial<BrPose>, spin: number): Shot { const p = paintBrawler(s, q, spin).drawn; return { w: C.w, h: C.h, d: p.px.d, ax: C.ax, ay: C.ay, part: p.part }; }
/** THE AIR OF A BLOW, a layer over him: where he is nearer the eye than it, it is cut out. */
export function airShot(b: Blow, f: number, spin: number): Shot {
  const p = at(b, f), him = paintBrawler(p.s, p.q, spin).drawn, { air } = paintAir(b, f, spin), dx = A.ax - C.ax, dy = A.ay - C.ay;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const i = y * A.w + x, bx = x - dx, by = y - dy, j = bx >= 0 && by >= 0 && bx < C.w && by < C.h ? by * C.w + bx : -1;
    if (air.px.d[i * 4 + 3] && j >= 0 && him.px.d[j * 4 + 3] === 255 && air.z[i] <= him.z[j]) air.px.d[i * 4 + 3] = 0;
  }
  return { w: A.w, h: A.h, d: air.px.d, ax: A.ax, ay: A.ay };
}
const aired = (b: Blow, f: number): boolean => { const a = AIRED[b.id]; return !!a && f >= a[0] && f < a[0] + a[1]; };
/** Both in one, for looking at. */
export function bothOf(b: Blow, f: number, spin: number): Shot {
  const p = at(b, f), him = shotOf(p.s, p.q, spin), w = aired(b, f) ? airShot(b, f, spin) : null, out = new Px(A.w, A.h), dx = A.ax - C.ax, dy = A.ay - C.ay;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const i = (y * A.w + x) * 4, bx = x - dx, by = y - dy, j = bx >= 0 && by >= 0 && bx < C.w && by < C.h ? (by * C.w + bx) * 4 : -1, from = w && w.d[i + 3] ? w.d : j >= 0 && him.d[j + 3] ? him.d : null, k = from === him.d ? j : i;
    if (from) for (let c = 0; c < 4; c++) out.d[i + c] = from[k + c];
  }
  return { w: A.w, h: A.h, d: out.d, ax: A.ax, ay: A.ay };
}
/** What the world answers (godot/scripts/first/answers.gd): nobody is shoved by a hit (the owner, 30 Dec 2026), a big one makes them flinch; who dies of it falls the way it went. `way` as it lands: ahead, to his left. */
const ANSWER: Record<string, Record<string, unknown>> = {
  punch1: { way: [1, 0], hold: 2, shove: 0, chips: 0.7, throw: 0.6, high: 22 }, punch2: { way: [0.7, 0.2], hold: 2, shove: 0, chips: 0.8, throw: 0.6, high: 46 },
  punch3: { way: [0.8, -0.4], hold: 2, shove: 0, chips: 0.9, throw: 0.6, high: 24 }, elbow: { way: [0.8, 0.6], hold: 3, shove: 0.35, chips: 1.4, throw: 1.1, high: 30, kick: 3 },
  kick1: { way: [0.7, -0.7], hold: 2, shove: 0, chips: 0.8, throw: 0.6, high: 12 }, kick2: { way: [0.7, 0.7], hold: 2, shove: 0, chips: 1.1, throw: 0.9, high: 30 },
  kick3: { way: [0.5, 0.85], hold: 3, shove: 0.35, chips: 1.6, throw: 1.3, high: 36, kick: 4 }, uppercut: { way: [0.6, 0.1], hold: 3, shove: 0, chips: 1.2, throw: 0.8, high: 60, kick: 3 },
  sidekick: { way: [1, 0], hold: 3, shove: 0.35, chips: 1.3, throw: 1.5, high: 24, kick: 3 }, knee: { way: [0.8, 0], hold: 3, shove: 0.35, chips: 1.4, throw: 0.8, high: 40, kick: 4 },
  flurryEnd: { way: [0.6, 0.1], hold: 3, shove: 0, chips: 1.3, throw: 0.8, high: 60, kick: 4 }, axe: { way: [1, 0], hold: 3, shove: 0, chips: 1.2, throw: 0.6, high: 20, kick: 4 },
};
/** His way home from a blow is slow: from the eighth picture after it on, each picture serves for two (fifteen a second), which halves what it holds in the phone's memory. */
const kept = (b: Blow, i: number): number => (b.hit && i > b.hit + 8 ? i - ((i - b.hit) % 2) : i);
const lists: Record<string, FirstList> = {}, loops = ['flurry', 'kicks'];
for (const b of Object.values(BLOWS)) {
  const n = loops.includes(b.id) ? b.long : b.long + b.home + 1;
  lists[b.was] = {
    n, ...(ANSWER[b.id] ? { hit: b.hit, blow: ANSWER[b.id] } : {}),
    room: (i) => { const p = at(b, kept(b, i)); return room(p.s, p.q, b); }, shot: (side, i) => { const p = at(b, kept(b, i)); return shotOf(p.s, p.q, WU_SPIN[side].spin); },
    ...(AIRED[b.id] ? { over: (side, i) => (aired(b, i) ? airShot(b, i, WU_SPIN[side].spin) : null) } : {}),
    // (from where he is at each moment: the game lays a word's own sheet along it)
    ...(ANSWER[b.id] ? { path: { at: [b.hit - 1, b.hit + 4] as const, of: (f: number) => { const p = at(b, f); return { ...striker(b, p.s, p.q), mid: lerp3(p.s.ribs, p.s.neck, 0.5) }; } } } : {}),
  };
}
for (const [name, l] of Object.entries(LEADS)) lists[name] = { n: l.n, room: (i) => { const p = at(l.of, i, l.keys); return room(p.s, p.q, l.of); }, shot: (side, i) => { const p = at(l.of, i, l.keys); return shotOf(p.s, p.q, WU_SPIN[side].spin); } };
// --- how he stands and goes: the figure's own (art/first/brawler_stand.ts)
for (const [name, l] of [['stand', LOOPS.stand], ['run', LOOPS.run], ['town_stand', LOOPS.town], ['town_run', LOOPS.townrun]] as const) {
  const n = Math.round(l.long * (name === 'town_stand' ? 15 : 30)), pose = (i: number): BrPose => l.at((i / n) * l.long);
  lists[name] = { n, fps: n / l.long, ...(l.pace ? { stride: (l.pace * l.long) / TILE } : {}), room: (i) => { const q = pose(i); return room(posed(q), q); }, shot: (side, i) => { const q = pose(i); return shotOf(posed(q), q, WU_SPIN[side].spin); } };
}
// --- on his card, as he stands and runs in town, and in the bag, in his guard: the headband painted with him, for there the game does not hang it
const withBand = (l: (typeof LOOPS)['town'], side: 'front' | 'toward', fps: number): FirstList => {
  const n = Math.round(l.long * fps), q = (i: number): BrPose => l.at((i / n) * l.long);
  let ends: BandWalk['ends'][] = [];
  const hung = (): BandWalk['ends'][] => {
    if (ends.length) return ends;
    const w = new BandWalk(), a = (WU_SPIN[side].spin * Math.PI) / 180, to = -1;
    for (let i = -3 * n; i < n; i++) {
      const s = posed(q(((i % n) + n) % n));
      // (blown across the picture, never straight up it: a light wind from his front and to the side his band lies on)
      w.step(s, 1 / fps, [l.pace * 0.7 + 30, 60 * to * Math.cos(a), 0], [0, 0, 0], 50);
      if (i >= 0) ends.push(w.ends.map((e) => Object.assign(Object.create(Object.getPrototypeOf(e)) as typeof e, e, { p: e.p.map((v) => [...v]) })));
    }
    return ends;
  };
  return { n, fps, one: side, shot: (_side, i) => ({ w: C.w, h: C.h, d: paintBrawler(posed(q(i)), q(i), WU_SPIN[side].spin, { ends: hung()[i] }).drawn.px.d, ax: C.ax, ay: C.ay }) };
};
lists.card_stand = withBand(LOOPS.town, 'front', 15);
lists.card_run = withBand(LOOPS.townrun, 'front', 30);
lists.doll = withBand(LOOPS.stand, 'toward', 30);
/** HIS WRAPS, by the six with a name of their own (godot/scripts/skins.gd): the same pictures, the wraps and the bracers dyed: dark to light, [wraps, bracers]. Colours of their pictures in the bag (art/items_uniq_arms.ts). */
export const LOOKS: Record<string, readonly [readonly string[], readonly string[]]> = {
  lastround: [['#2a0a24', '#5c1226', '#96202a', '#cc3e2a', '#f07a3c', '#ffc070'], ['#1a0c20', '#34162c', '#5a2430', '#8c4030', '#c87a3c', '#ffc860']],
  fourthglobe: [['#140e24', '#2a1c34', '#443040', '#68504e', '#96785e', '#c8a878'], ['#0c2434', '#145058', '#2a8878', '#5cc090', '#a8e8a4', '#e8ffcc']],
  winningstreak: [['#2c0c24', '#5c1a28', '#983228', '#d0562c', '#f08a40', '#fcc070'], ['#2a1a2c', '#5a3430', '#8e5a34', '#c48c3e', '#ecc45c', '#fff0a8']],
  tapedknuckles: [['#1c1838', '#3c3a60', '#6c6c90', '#a0a4c0', '#d0d6e4', '#f2f6fa'], ['#34062a', '#6e0c2c', '#b01428', '#e6282a', '#ff5638', '#ff8a56']],
  butcherswraps: [['#280a20', '#521626', '#8a2c30', '#c05a4c', '#e09a80', '#f4d0b0'], ['#16163a', '#343c64', '#66789a', '#a8bac8', '#e4eef0', '#ffffff']],
  brassknuckles: [['#2a182c', '#56342e', '#8a5a32', '#c08a3a', '#e8c058', '#fff0a4'], ['#120a20', '#24142c', '#40222e', '#623830', '#8a5638', '#b88250']],
};
export function writeLooks(): void {
  const to = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../godot/assets/first/brawler');
  for (const [look, [w, c]] of Object.entries(LOOKS)) fs.writeFileSync(path.join(to, `brawler-${look}.json`), JSON.stringify({ hero: 'brawler', as: 'brawler', swap: Object.fromEntries([...HAND.map((h, i) => [`${h}ff`, `${w[i]}ff`]), ...CUFF.map((h, i) => [`${h}ff`, `${c[i]}ff`])]) }));
}
if (process.argv[1]?.endsWith('brawler_lists.ts')) writeLooks();
/** HOW FAR A BLOW REACHES, as drawn: from where he stood as it began to the farthest its point gets ahead of him, in the pictures it goes through them; tiles. */
export function reachOf(b: Blow): number {
  let far = 0;
  for (let f = b.hit - 1; f <= b.hit + 2; f += 0.25) { const p = at(b, f), t = striker(b, p.s, p.q).tip; far = Math.max(far, (t[0] + p.place) / TILE); }
  return Math.round(far * 100) / 100;
}
const r2 = (v: number): number => Math.round(v * 1000) / 1000;
const RED = ['#3a0826', '#7a102a', '#c01c28', '#f23c2c', '#ff7a4e'];
export const HERO: FirstHero = {
  hero: 'brawler', tall: 72, lists,
  // (his row of four and the ways into it lie at hand, as another's tap1 to tap3 do; each kick, his big moves, the fall by themselves)
  hot: /^(stand|run|struck_[fb]|roll|(jab|cross|hook|elbow)(_from_\w+)?)$/,
  cloth: ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -1.2 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, tear: e.tear, tones: RED, wave: i ? 3.2 : 4.6, shade: i ? -0.5 : 0, trunk: 13 })),
  more: {
    /** the numbers the game's words know his blows by, and whether each is a tap, a hold or his big move (godot/scripts/first/first.gd number_of) */
    old: { jab: [58, 0], cross: [59, 0], hook: [60, 0], roundkick: [61, 1], push: [63, 1], elbow: [64, 0], uppercut: [65, 0], knee: [66, 1], spinkick: [67, 1], spinkickClose: [68, 1], big_end: [143, 2], kicks_end: [148, 2] },
    /** a word laid along a blow of his (godot/scripts/swipe_true.gd): a fist's or a foot's own breadth, not a blade's [half of it in dots; what goes on past it as it lands: its shape, how wide (degrees), how far up (dots)] */
    word: { jab: [8, 'cone', 36, 0], cross: [8, 'cone', 50, 40], hook: [9, 'cone', 50, 0], elbow: [11, 'crescent', 110, 0], roundkick: [11, 'crescent', 90, 0], push: [12.5, 'crescent', 110, 0], spinkick: [13, 'crescent', 200, 0], uppercut: [9, 'cone', 50, 50], spinkickClose: [11, 'cone', 50, 0], knee: [10, 'cone', 50, 30], big_end: [10, 'cone', 50, 50], kicks_end: [11, 'cone', 50, 0] },
    long: Object.fromEntries(Object.values(BLOWS).map((b) => [b.was, b.long])), from: WAYS,
    rules: Object.fromEntries(Object.values(BLOWS).filter((b) => ANSWER[b.id] && !b.was.startsWith('big') && !b.was.startsWith('kicks')).map((b) => [b.was, { place: Array.from({ length: b.long + 1 }, (_, i) => r2(b.place[Math.min(i, b.place.length - 1)])), reach: reachOf(b) }])),
  },
};
