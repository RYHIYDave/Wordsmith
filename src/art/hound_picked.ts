// THE MUTE HOUND AS PICKED (floor 11; behind CITY_TWO_ANEW, in place of the mastiff with the red cloth and the iron spikes). WHAT HE IS is the live game's (hounds.ts): the watch's own
// dog, lean, deep in the chest and tucked at the belly, his back at the knight's hip, a short brindled coat, dark and drained; ears up; the watch's collar with its brass tag; and what
// one knows him by, THE ORDER'S BLACK GAG wound round his muzzle, the grey breath that seeps past it, the dull pink of his eyes. His solids, his poses, his moments are untouched.
// HERE IS ONLY THE PAINT (picked_paint.ts): his solids melted into one body (picked_sculpt.ts), ribs and stripes on it, cloth that is wound cloth, leather that is leather.
import { Px } from '../engine/px';
import { headFrame, houndBits, PIVOT, poseOf, worldOf } from './hounds';
import type { HoundPose } from './hounds';
import type { Shape } from './new_mobs3';
import { Figure, c01, h3, noise, paintFigure, step } from './picked_paint';
import type { Look } from './picked_paint';
import { dotsOf, mould, ring } from './picked_sculpt';
import { stage } from './skin';
import type { PaintView } from './skin';
import { add, mul, norm, sub } from './skeleton';
import type { V3 } from './skeleton';
import { pour } from './wolf_picked';

/** His colours, seven tones a stuff (names as the baker reads them: tools/godot_bake_city_two.ts). */
export const HT = {
  coat: ['#120e18', '#211b23', '#352b2d', '#4c403b', '#66574c', '#867462', '#ae9b82'],
  coatRed: ['#150e19', '#271b22', '#3d2b29', '#563d34', '#715343', '#917058', '#b89778'],
  coatPale: ['#13111b', '#23212b', '#38353b', '#4f4a4c', '#686160', '#878079', '#b0a798'],
  throat: ['#211a26', '#3a3037', '#584b4c', '#796963', '#99887c', '#b9a898', '#d9cab6'],
  gag: ['#06040c', '#0b0912', '#13101b', '#1e1a28', '#2e2839', '#453d53', '#675d74'],
  strap: ['#150d15', '#271a1f', '#3f2b2a', '#594036', '#755746', '#95755d', '#b9997c'],
  iron: ['#12131f', '#232634', '#3a3f4e', '#585f6d', '#7d8590', '#a9b0b6', '#dde0df'],
  brass: ['#261a18', '#46301e', '#6f5026', '#9a7532', '#c49c48', '#e6c670', '#fbeab0'],
  horn: ['#0a0812', '#13101b', '#1f1a26', '#302935', '#473e49', '#665b64', '#8f8488'],
  bone: ['#3a2f3a', '#625361', '#8f7f80', '#b7a89d', '#d8ccb9', '#eee6d2', '#fcf8ea'],
  flame: ['#4a1038', '#861a54', '#c42a6c', '#ee4f88', '#ff7fa4', '#ffb4c4', '#ffeaf0'],
  breath: ['#6e6a7c', '#8a869a', '#a5a1b4', '#bcb8c8', '#d2cfdb', '#e8e6ee', '#ffffff'],
  wet: ['#5c5262', '#6e6472', '#827884', '#988e98', '#b0a7ae', '#c9c1c6', '#e2dcdf'],
  ink: ['#120d24', '#120d24', '#120d24', '#120d24', '#120d24', '#120d24', '#120d24'],
} as const;
export const HOUND_COLOURS: readonly Partial<Record<'coat', 'coatRed' | 'coatPale'>>[] = [{}, { coat: 'coatRed' }, { coat: 'coatPale' }];
const NAMES = Object.keys(HT) as (keyof typeof HT)[], rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
const PAL: readonly (readonly [number, number, number, number])[] = [[0, 0, 0, 0], [255, 79, 138, 110], [255, 79, 138, 110], ...NAMES.flatMap((n) => HT[n].map((c) => [...rgb(c), n === 'breath' ? 205 : 255] as [number, number, number, number]))];
const inkOf = (s: string, tone: number): number => 3 + NAMES.indexOf(s as keyof typeof HT) * 7 + Math.max(0, Math.min(6, Math.floor(tone)));
const D = Math.PI / 180, TAU = Math.PI * 2, d3 = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const HOUND_CANVAS = { w: 220, h: 170, ax: 110, ay: 116 } as const;
export const VIEWS: readonly PaintView[] = ['front', 'rear', 'frontL', 'rearL'];
/** A moment of his: his pose, how far his breath has come round (whole turns where a list loops). */
export interface HoundMoment { P: HoundPose; round: number; t: number }
export const houndAt = (which: string, t: number, round: number): HoundMoment => ({ P: poseOf(which, t), round, t });

export function paintHoundPicked(m: HoundMoment, side: number, bare = false): { px: Px; eyes: [number, number][]; d: Uint8Array; name: (string | null)[] } {
  const { P } = m, C = HOUND_CANVAS, view = VIEWS[side], st = stage(view, C.ax, C.ay, C), M = mould(), F = new Figure(), H = headFrame(P), bits: { part: string; piece: string; shape: Shape }[] = [];
  houndBits(P, (part, piece, shape) => { bits.push({ part, piece, shape }); }, view, [], m.t);
  // (a point of him back in the lengths he was built in)
  const own = (p: V3): V3 => {
    const v = sub(p, add([P.x, P.y, P.z], PIVOT)), cy = Math.cos(P.yaw * D), sy = Math.sin(P.yaw * D), cp = Math.cos(P.pitch * D), sp = Math.sin(P.pitch * D), cr = Math.cos(P.roll * D), sr = Math.sin(P.roll * D);
    const x2 = v[0] * cy + v[1] * sy, y1 = -v[0] * sy + v[1] * cy, x1 = x2 * cp - v[2] * sp, z1 = x2 * sp + v[2] * cp;
    return add([x1, y1 * cr + z1 * sr, -y1 * sr + z1 * cr], PIVOT);
  };
  // HIS BODY OUT OF HIS SOLIDS
  let wound = 0;
  for (const { part, piece, shape: s } of bits) {
    const body = ['chest', 'barrel', 'haunch', 'withers', 'neckroot', 'neck'].includes(piece), mat = part === 'gag' ? 'gag' : piece === 'nose' ? 'horn' : piece === 'mouth' ? 'maw' : piece === 'fang' ? 'bone' : piece === 'stud' ? 'iron' : piece === 'tag' ? 'brass' : 'coat';
    const own0 = part === 'gag' || part === 'collar' || part === 'jaw' ? part : body ? 'body' : ['head', 'muzzle'].includes(part) ? 'head' : part;
    if (s.k === 'ball') M.sc.ell(M.mat(mat), own0, s.c, s.ax as readonly [V3, V3, V3], body ? 3.2 : piece.startsWith('paw') ? 0.8 : piece === 'stud' ? 0 : 1.6, { tag: piece });
    else if (s.k === 'rod') {
      if (piece.startsWith('ear')) {
        // (his ears: cropped, sharp, a hollow in front)
        const dir = sub(s.b, s.a), e = norm(sub(H.f, mul(norm(dir), d3(H.f, norm(dir)))), H.f);
        M.sc.tri(M.mat('coat'), 'head', add(s.a, mul(e, 1.7)), add(s.a, mul(e, -1.7)), add(s.b, mul(norm(dir), 0.7)), 0.65, 0.7, { tag: 'ear' });
        continue;
      }
      M.sc.cone(M.mat(mat), own0, s.a, s.b, s.ra, s.rb, piece.startsWith('upper') || piece.startsWith('thigh') ? 2.4 : part === 'gag' ? 0.4 : 1.2, { tag: piece });
    } else if (s.k === 'band') {
      const n = wound++, { c, u, v } = s.ring, along = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), cloth = part === 'gag';
      // (cloth wound by hand: no two turns lie alike, each a little over the last)
      ring(M, cloth ? 'gag' : 'strap', cloth ? 'gag' : 'collar', cloth ? `wind${n}` : 'collar', (a) => add(add(c, add(mul(u, Math.cos(a * TAU) * (cloth ? 0.9 : 0.99)), mul(v, Math.sin(a * TAU) * (cloth ? 0.9 : 0.99)))), mul(along, cloth ? 0.55 * Math.sin(a * TAU + n * 2.1) : 0)), (a) => (cloth ? 1.25 + 0.18 * Math.sin(a * TAU * 2 + n) : 1.35), 14);
    }
  }
  const barrelLow = 19.5, dead = !P.alive;
  const look = (h: { p: V3; n: V3 }, tag: string, mat: string): Look => {
    const q = own(h.p), u = [d3(sub(h.p, H.at), H.f), d3(sub(h.p, H.at), H.l), d3(sub(h.p, H.at), H.u)] as const, grain = noise(q[0] * 1.6 + q[2] * 0.5, q[1] * 1.3, q[2] * 1.3);
    if (mat === 'gag') {
      // (the turns of it: each with its folds along it, a frayed edge, damp and greyer where his breath comes through at the front)
      const a = Math.atan2(u[1], u[2] + 2.2), f = Math.sin(u[0] * 5.2 + 0.9 * Math.sin(a * 2 + u[0])), damp = c01((u[0] - 7.6) / 2.4) * (tag.startsWith('wind') ? 1 : 0);
      return { s: 'gag', o: 0.1 + (f > 0.45 ? 0.9 : f < -0.6 ? -1.5 : 0) + 0.55 * damp * (0.6 + noise(a * 3, u[0], 3)) + (tag === 'gagends' ? 0.3 : 0), hard: true };
    }
    if (mat === 'strap') return { s: 'strap', o: -0.7 + 0.9 * noise(q[0] * 0.9, q[1] * 0.9, q[2] * 0.9), wet: 0.4, hard: true };
    if (mat === 'iron') return { s: 'iron', o: 1.6 };
    if (mat === 'brass') return { s: tag === 'tag' && d3(h.n, [0, 0, 1]) < 2 ? 'brass' : 'iron', o: 0.9 };
    if (mat === 'horn') return { s: 'horn', o: 0.6, wet: 1 };
    if (mat === 'maw') return { s: 'horn', o: -1.5 };
    if (mat === 'bone') return { s: 'bone', o: 1.4 };
    if (tag === 'ear') { const inner = d3(h.n, H.f) > 0.45; return { s: inner ? 'horn' : 'coat', o: inner ? 0.6 : 0.2, hard: true }; }
    if (['cranium', 'brow', 'muzzle', 'jaw'].includes(tag)) {
      // (his head: the brow's ridge lit, a furrow between the eyes, dark round them and down the muzzle)
      const eye = Math.min(...[1, -1].map((s) => Math.hypot(u[0] - 4, u[1] - s * 2.6, u[2] - 2.1)));
      if (eye < 1.9) return { s: 'horn', o: 0.2 };
      const mask = c01((u[0] - 2.2) / 2.4), fleck = u[0] < 2.5 && Math.abs((((u[0] * 0.34 + 0.9 * noise(u[0] * 0.4, u[1] * 0.5, u[2] * 0.4)) % 1) + 1) % 1 - 0.5) < 0.12 ? -1.9 : 0;
      return { s: 'coat', o: (tag === 'brow' ? 0.6 : -0.3) - 1.5 * mask * (tag === 'brow' ? 0.4 : 1) + (Math.abs(u[1]) < 0.55 && u[2] > 1.5 && u[0] > -1 ? -1.1 : 0) + 0.7 * grain + fleck, hard: true };
    }
    const limb = /^(upper|fore|thigh|shank|joint|pastern|paw)/.test(tag), paw = tag.startsWith('paw');
    if (paw) { const foot = P.feet[+tag.slice(3)], a = (h.p[1] - foot[1]) * 1.15 + 10.5; return { s: h.n[2] < -0.5 ? 'horn' : 'coat', o: Math.abs((a % 1) - 0.5) > 0.36 && h.p[0] > foot[0] + 1.2 ? -1.8 : 0.3, hard: true }; }
    // (paler under the throat and down the breast)
    if (!limb && !tag.startsWith('tail') && q[0] > 9 && q[2] < 25 - (q[0] - 9) * 0.1 && h.n[0] * 0 + (q[0] > 13 ? 1 : 0) > 0 && d3(h.n, [0, 0, 1]) < 0.3) return { s: 'throat', o: -0.4 + 0.8 * grain, hard: true };
    // THE BRINDLE: broken dark stripes that run round him, thin, tapering; none on the feet
    const wave = q[0] * 0.21 + 0.5 * noise(q[0] * 0.16, q[2] * 0.22, 3) * 2 + 0.1 * Math.sin(q[2] * 0.7), fr = ((wave % 1) + 1) % 1, height = limb ? h.p[2] : q[2], keep = noise(q[0] * 0.5 + 9, q[1] * 0.4, q[2] * 0.33);
    const stripe = limb ? Math.abs((((height * 0.24 + 0.4 * keep) % 1) + 1) % 1 - 0.5) < 0.09 && height > 6 && keep > 0 : !tag.startsWith('neck') && fr < 0.2 + 0.4 * keep && noise(q[0] * 0.3, q[1] * 0.75 + 4, q[2] * 0.5) > -0.06;
    // (the line of his shoulder and of his haunch, as the pick has them)
    const eH = Math.hypot((q[0] + 13) / 6.6, (q[2] - 22.5) / 7.4), eS = Math.hypot((q[0] - 10) / 4.8, (q[2] - 21) / 7), line = !limb && ((Math.abs(eH - 1) < 0.075 && q[0] > -12 && q[2] < 28) || (Math.abs(eS - 1) < 0.08 && q[0] < 10 && q[2] < 27)) ? -3.2 : 0;
    // (his ribs under the short coat, and the hollow of his flank behind them)
    const rib = tag === 'barrel' || tag === 'chest' ? (q[0] > -7 && q[0] < 8 && q[2] > barrelLow - 2 && q[2] < 26 && Math.sin((q[0] + 0.3 * q[2]) * 2.35) > 0.6 ? -0.75 : 0) : 0, flank = step(5, 1.5, Math.hypot((q[0] + 7) * 0.9, (q[2] - 21.5) * 1.1)) * -0.9;
    return { s: 'coat', o: (stripe ? -2.4 : 0) + line + rib + (limb ? 0 : flank) + (h.n[2] > 0.8 && !limb ? 0.75 : 0) + 0.5 * grain - 0.35, hard: true };
  };
  const parts = dotsOf(M, st, view, C, look, (tag, prim) => (tag.startsWith('wind') ? tag : tag === 'ear' ? 'head' : prim.piece));
  for (const [piece, list] of parts) F.given(piece, piece, list);
  // HIS ONE HOWL, without a sound: the Hush going up out of him in torn rags
  if (P.leave >= 0 && P.leave < 1.15 && !bare) {
    const mouth = H.p([9, 0, -3.4]);
    for (let i = 0; i < 16; i++) {
      const age = (P.leave / 1.15 - 0.5 * h3(i, 7, 1)) / 0.5;
      if (age <= 0 || age >= 1) continue;
      const a = h3(i, 8, 1) * TAU, far = (1 + 8 * Math.sqrt(age)) * (0.4 + 0.6 * h3(i, 9, 1)), c = add(mouth, [Math.cos(a) * far, Math.sin(a) * far, 2 + 25 * Math.sqrt(age) * (0.6 + 0.4 * h3(i, 10, 1))]), r = 1.6 + 2.6 * age;
      F.ball(`hush${i}`, `hush${i}`, c, [[r, 0, 0], [0, r, 0], [0, 0, r * 1.5]], (d) => (d.inside || noise(d.p[0] * 0.5 + i, d.p[1] * 0.5, d.p[2] * 0.35 - age * 3) > 0.26 - 0.62 * age * age ? null : { s: 'breath', o: 5.5 - 2.6 * age, own: 1, soft: true }), undefined, 0.6);
    }
  }
  const pic = paintFigure(F, st, C, inkOf, inkOf('ink', 0), { rim: !dead, colours: PAL });
  // (the cloth's shade on his face, and his collar's on his neck: one dot of his own coat, deep, so that each is read at a glance)
  const edged = pic.d.slice();
  for (let k = C.w; k < pic.d.length - C.w; k++) {
    const a = pic.name[k] ?? '', cloth = a.startsWith('wind') || a === 'gag', band = a === 'collar';
    if (cloth || !a || band) continue;
    if ([1, -1, C.w, -C.w].some((q) => { const b = pic.name[k + q] ?? ''; return b.startsWith('wind') || b === 'collar'; })) edged[k] = edged[k] < 3 ? edged[k] : Math.min(edged[k], 4 + Math.floor((edged[k] - 3) / 7) * 7);
  }
  pic.d.set(edged);
  // THE GREY BREATH that seeps past the gag: small flat torn wisps beside the muzzle, never over it (the gag stays black); more as he leaps
  if (P.gag < 0.5 && P.seep > 0.02 && !bare) for (const s of [1, -1]) for (let n = 0; n < 2; n++) {
    const from = H.p([8.4 + 1.2 * n, s * 3.6, -3 + 1.4 * n]), L = 5.5 + 6 * Math.min(1.3, P.seep) - 1.5 * n, id = n + (s > 0 ? 2 : 0);
    for (let v = 0; v < 1; v += 0.04) {
      const w = Math.sin(TAU * (m.round - v * 0.8 + id * 0.3)) * 1.8 * v, c = add(add(add(from, add(mul(H.l, s * (0.8 + 2.4 * v)), mul(H.f, 1.2 * (1 - v) + w - 2 * v))), [0, 0, L * v * 0.75]), mul(P.drag, -1.3 * v)), q = pic.at(c), wide = 1.5 * (1 - v) ** 0.7 + 0.3;
      if (pour(v * 3.2, 0, id, m.round, 51 + id) > 0.12 - 0.16 * v) continue;
      for (let x = -wide; x <= wide; x += 0.8) { const X = Math.floor(q[0] + x), Y = Math.floor(q[1] + x * 0.4), k = Y * C.w + X; if (X > 0 && Y > 0 && X < C.w && Y < C.h && !pic.name[k]) pic.d[k] = inkOf('breath', v < 0.45 ? 5 : 3.6); }
    }
  }
  // HIS EYES: two small dull pinks under the brow, where they are in the pick
  const eyes: [number, number][] = [];
  if (!bare) for (const s of [1, -1]) {
    const e = H.p([4.3, s * 2.7, 2.2]), to = norm(add(mul(H.l, s * 0.7), H.f)), a = pic.at(e), X = Math.floor(a[0]), Y = Math.floor(a[1]), k = Y * C.w + X;
    if (d3(to, st.eye) < 0.05 || pic.near(e) < pic.z[k] - 2.4) continue;
    const ahead = pic.at(H.p([6, s * 2.2, 1.6]))[0] >= a[0] ? 1 : -1, put = (x: number, y: number, c: number): void => { const q = (Y + y) * C.w + X + x * ahead; if (['head', 'gag'].includes((pic.name[q] ?? '').replace(/^wind\d+/, 'gag'))) pic.d[q] = c; };
    if (P.eyes > 0.3) { const hot = P.eyes > 1.4 ? 1 : 0; put(-1, 0, inkOf('flame', 2)); put(0, 0, inkOf('flame', 4 + hot)); put(1, 0, inkOf('flame', 3 + hot)); put(0, 1, inkOf('flame', 2 + hot)); put(1, 1, inkOf('flame', 1 + hot)); put(-1, 1, inkOf('horn', 0)); eyes.push([a[0], a[1]]); } else { put(0, 0, inkOf('horn', 0)); put(1, 0, inkOf('horn', 1)); }
  }
  const px = new Px(C.w, C.h);
  for (let i = 0; i < pic.d.length; i++) if (pic.d[i]) px.d.set(PAL[pic.d[i]], i * 4);
  return { px, eyes, d: pic.d, name: pic.name };
}
