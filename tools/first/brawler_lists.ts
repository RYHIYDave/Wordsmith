// THE BRAWLER'S LISTS FOR THE GAME (tools/first/bake.ts): each picture painted by art/first/brawler.ts on the poses of art/first/brawler_moves.ts, the air of a blow laid with
// him, before him or behind him by how near the eye each dot is. What a blow does to the floor is a list of its own (<blow>_floor), which stays where it was struck
// (godot/scripts/first/brawler.gd). The headband's two ends are hung by the game.
import { BR_CANVAS as C, BR_SPIN, knotOf, paintBrawler } from '../../src/art/first/brawler';
import { ENDS } from '../../src/art/first/brawler_band';
import { AIR_CANVAS as A, paintAir } from '../../src/art/first/brawler_air';
import { BLOWS, LEADS, at } from '../../src/art/first/brawler_moves';
import type { Blow } from '../../src/art/first/brawler_moves';
import { LOOPS } from '../../src/art/first/brawler_stand';
import { fistOf, posed } from '../../src/art/first/brawler_bones';
import type { BrPose } from '../../src/art/first/brawler_bones';
import { add, lerp3, mul } from '../../src/art/skeleton';
import type { Skeleton, V3 } from '../../src/art/skeleton';
import { Px } from '../../src/engine/px';
import type { FirstHero, FirstList, Room, Shot } from './bake';


const room = (s: Skeleton, q: Partial<BrPose>, b?: Blow): Room => {
  const L = b?.limb.endsWith('L') ?? true, out: Record<string, V3 | readonly V3[]> = { feet: [lerp3(s.heelL, s.toeL, 0.5), lerp3(s.heelR, s.toeR, 0.5)], knot: knotOf(s), trunk: [s.pelvis, s.neck] };
  if (b) { const f = fistOf(s, q, L); out.tip = b.limb === 'elbowR' ? s.elbowR : b.limb.startsWith('fist') ? add(f.c, mul(f.out, 5)) : L ? s.toeL : s.toeR; out.root = L ? s.shoulderL : s.shoulderR; }
  return out;
};
export function shotOf(s: Skeleton, q: Partial<BrPose>, spin: number): Shot { return { w: C.w, h: C.h, d: paintBrawler(s, q, spin).drawn.px.d, ax: C.ax, ay: C.ay }; }
/** THE AIR OF A BLOW, a picture of its own that the game lays over him (what strikes him and colours him does not colour the wind): where he is nearer the eye than it, it is cut out. */
export function airShot(b: Blow, f: number, spin: number): Shot {
  const p = at(b, f), him = paintBrawler(p.s, p.q, spin).drawn, { air } = paintAir(b, f, spin), dx = A.ax - C.ax, dy = A.ay - C.ay;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const i = y * A.w + x, bx = x - dx, by = y - dy, j = bx >= 0 && by >= 0 && bx < C.w && by < C.h ? by * C.w + bx : -1;
    if (air.px.d[i * 4 + 3] && j >= 0 && him.px.d[j * 4 + 3] === 255 && air.z[i] <= him.z[j]) air.px.d[i * 4 + 3] = 0;
  }
  return { w: A.w, h: A.h, d: air.px.d, ax: A.ax, ay: A.ay };
}
/** Both in one, for looking at. */
export function bothOf(b: Blow, f: number, spin: number): Shot {
  const p = at(b, f), him = shotOf(p.s, p.q, spin), w = f >= b.from && f <= b.long ? airShot(b, f, spin) : null, out = new Px(A.w, A.h), dx = A.ax - C.ax, dy = A.ay - C.ay;
  for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) {
    const i = (y * A.w + x) * 4, bx = x - dx, by = y - dy, j = bx >= 0 && by >= 0 && bx < C.w && by < C.h ? (by * C.w + bx) * 4 : -1, from = w && w.d[i + 3] ? w.d : j >= 0 && him.d[j + 3] ? him.d : null, k = from === him.d ? j : i;
    if (from) for (let c = 0; c < 4; c++) out.d[i + c] = from[k + c];
  }
  return { w: A.w, h: A.h, d: out.d, ax: A.ax, ay: A.ay };
}
const AIRS = 15;
/** What the world answers (godot/scripts/first/answers.gd): `way` as it lands: ahead, to his left. */
const ANSWER: Record<string, Record<string, unknown>> = {
  punch1: { way: [1, 0], hold: 2, shove: 0.9, chips: 0.8, throw: 1.6, high: 22 },
  punch2: { way: [0.55, 0.15], hold: 2, shove: 0.8, chips: 1, throw: 1.3, high: 62 },
  punch3: { way: [1, -0.45], hold: 3, shove: 1.5, chips: 1.6, throw: 2.6, high: 34, kick: 3 },
  kick1: { way: [0.8, -0.7], hold: 2, shove: 1.1, chips: 1, throw: 1.9, high: 26 },
  kick2: { way: [1, 0], hold: 2, shove: 1.5, chips: 1.1, throw: 2.6, high: 24 },
  kick3: { way: [0.7, -0.8], hold: 3, shove: 1.5, chips: 1.5, throw: 2.6, high: 40, kick: 3 },
  elbow: { way: [0.9, 0.5], hold: 2, shove: 1.2, chips: 1.2, throw: 1.9, high: 28 },
};
const lists: Record<string, FirstList> = {};
for (const b of Object.values(BLOWS)) {
  lists[b.was] = { n: b.long + b.home, hit: b.hit, blow: ANSWER[b.id], room: (i) => { const p = at(b, i); return room(p.s, p.q, b); }, shot: (side, i) => { const p = at(b, i); return shotOf(p.s, p.q, BR_SPIN[side as keyof typeof BR_SPIN]); } };
  lists[`${b.was}_air`] = { n: Math.min(AIRS, b.long - b.from), shot: (side, i) => airShot(b, b.from + i, BR_SPIN[side as keyof typeof BR_SPIN]) };
  // (the floor's own pictures, from where he stood as the blow began)
  lists[`${b.was}_floor`] = { n: b.long - b.from + 6, shot: (side, i) => { const f = b.from + i, { floor } = paintAir(b, f, BR_SPIN[side as keyof typeof BR_SPIN], A, true); return { w: A.w, h: A.h, d: floor.px.d, ax: A.ax, ay: A.ay }; } };
}
for (const [name, l] of Object.entries(LEADS)) lists[name] = { n: l.n, room: (i) => { const p = at(l.of, i, l.keys); return room(p.s, p.q, l.of); }, shot: (side, i) => { const p = at(l.of, i, l.keys); return shotOf(p.s, p.q, BR_SPIN[side as keyof typeof BR_SPIN]); } };
// --- how he stands and goes: the figure's own (art/first/brawler_stand.ts)
for (const [name, l] of [['stand', LOOPS.stand], ['run', LOOPS.run], ['town_stand', LOOPS.town]] as const) {
  const n = Math.round(l.long * 30), pose = (i: number): BrPose => l.at((i / n) * l.long);
  lists[name] = { n, fps: n / l.long, ...(l.pace ? { stride: (l.pace * l.long) / 39.19 } : {}), room: (i) => { const q = pose(i); return room(posed(q), q); }, shot: (side, i) => { const q = pose(i); return shotOf(posed(q), q, BR_SPIN[side as keyof typeof BR_SPIN]); } };
}

const RED = ['#3a0826', '#7a102a', '#c01c28', '#f23c2c', '#ff7a4e'];
export const HERO: FirstHero = {
  hero: 'brawler', tall: 72, lists,
  cloth: ENDS.map((e, i) => ({ at: 'knot', off: [0, 0, i ? -1.2 : 0.6], long: e.long, n: e.n, w: e.w, beat: e.beat, seed: e.seed, heavy: e.heavy, tear: e.tear, tones: RED, shade: i ? -0.5 : 0, trunk: 13 })),
  more: { floor: Object.fromEntries(Object.values(BLOWS).map((b) => [b.was, b.from])), long: Object.fromEntries(Object.values(BLOWS).map((b) => [b.was, b.long])), /** the way into a blow from another than the one it is drawn from; `after`: the one it is */ from: { push: { after: 'roundkick', jab: 'push_from_jab', '': 'push_from_stand' }, elbow: { after: 'roundkick', '': 'elbow_from_stand' } } },
};
