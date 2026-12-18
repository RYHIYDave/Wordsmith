// THE NECROMANCER'S FILMS MEASURED AGAINST THE ART RULEBOOK (the owner, 18 Dec 2026: “Check everything against the art and
// animation rules before you send anything else”). A MOCK-UP'S CHECKS; NOTHING OF THE GAME IMPORTS IT. Every picture of every film
// she has (her idle and her glide, from in front and from behind, as necromancer_idle.ts paints them; the slow turn of
// necromancer_turn.ts), measured on her bones and solids as she is sculpted (sculpt_necromancer.ts QUEEN_LAST) and on her pixels:
//
//   Heroes 6, clean bodies: the scythe (haft, blade, skull) inside anything of her but the fist round it; her forearms and hands
//     inside her trunk, gown, collar, head or halo; her legs out through her skirt. Signed distance, below 0 inside.
//   Movement 10, real fists and wrists: her arms' two bones, each frame against the first (they never stretch); her elbows' bend;
//     her wrists' bend (the fist's length, and her open palm's nearest axis, off the line of her forearm);
//     the haft through her fist (how far off its line the fist is) and how much of it is under the fist (it never slides).
//   Movement 8 and her haft planted: where her feet and the haft's foot stand, standing (she glides: a flier, its exception).
//   Movement 5, slick: how far her blade's point, the haft's head, her hands and her head move each picture, the most against the
//     middling (a jump), and from the last picture to the first (the loop's seam).
//   Pixels 1, 5 and Colour 3, on every picture: pixels neither whole nor empty (but the one-pixel friend's edge, 110 strong);
//     black pixels; vivid pink and vivid gold.
//
//   npx -y tsx docs/mockups/heroes6_idles/necromancer_checks.ts      (prints one line a film and a check)

import { HERO_SPEED, QUEEN_FPS, QUEEN_IDLE_LONG, QUEEN_WALK_LONG, queenSideFrame } from '../../../src/dev/necromancer_idle';
import { QUEEN_LAST } from '../../../src/dev/sculpt_necromancer';
import type { Prim } from '../../../src/dev/sculpt';

type V = readonly [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V): number => Math.hypot(a[0], a[1], a[2]);
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
void HERO_SPEED;

/** How far point `q` is outside solid `p` (below 0: inside it), near enough for a graze of half a unit. */
function sdf(p: Prim, q: V): number {
  if (p.k === 'cone') {
    const ab = sub(p.b, p.a);
    const t = Math.max(0, Math.min(1, dot(sub(q, p.a), ab) / Math.max(1e-9, dot(ab, ab))));
    return len(sub(q, lerp(p.a, p.b, t))) - (p.ra + (p.rb - p.ra) * t);
  }
  if (p.k === 'tri') return 99;
  const d = sub(q, p.c);
  let s = 0;
  let mn = 1e9;
  for (const ax of p.axes) {
    const l = len(ax);
    const u = dot(d, ax) / l / l;
    s += u * u;
    mn = Math.min(mn, l);
  }
  return (Math.sqrt(s) - 1) * mn;
}
/** Points along a solid's middle, each with how far its skin stands off it there. */
function samples(p: Prim): [V, number][] {
  if (p.k === 'cone') {
    const out: [V, number][] = [];
    for (let i = 0; i <= 8; i++) out.push([lerp(p.a, p.b, i / 8), (p.ra + (p.rb - p.ra) * (i / 8)) * 0.5]);
    return out;
  }
  if (p.k === 'tri') return [];
  return [[p.c, 0]];
}
const SCYTHE = new Set(['haft', 'blade', 'skull']);
const BODY = new Set(['torso', 'hips', 'skirt', 'feathers', 'head', 'crown', 'bun']);

interface Films { name: string; kind: 'idle' | 'walk'; spin: (i: number) => number; n: number }
const nIdle = Math.round(QUEEN_IDLE_LONG * QUEEN_FPS);
const nWalk = Math.round(QUEEN_WALK_LONG * QUEEN_FPS);
const FILMS: Films[] = [
  { name: 'idle, in front', kind: 'idle', spin: () => 0, n: nIdle },
  { name: 'idle, behind', kind: 'idle', spin: () => 90, n: nIdle },
  { name: 'glide, in front', kind: 'walk', spin: () => 0, n: nWalk },
  { name: 'glide, behind', kind: 'walk', spin: () => 90, n: nWalk },
  { name: 'the turn', kind: 'idle', spin: (i) => (i / (8 * QUEEN_FPS)) * 360, n: 8 * QUEEN_FPS },
];

const worstOf = (o: Record<string, number>, k: string, v: number): void => {
  o[k] = Math.min(o[k] ?? 99, v);
};
const r1 = (v: number): string => v.toFixed(1);

for (const F of FILMS) {
  const clip: Record<string, number> = {};
  const clipAt: Record<string, number> = {};
  const bones: number[][] = [];
  let elbowMin = 999;
  let elbowMax = -1;
  let offLine = 0;
  let wristMax = 0;
  let wristLMax = 0;
  let below0 = NaN;
  let slide = 0;
  let footDrift = 0;
  let haftFootDrift = 0;
  let haftFootZ = [99, -99];
  let feet0: V[] = [];
  let hf0: V | null = null;
  const track: V[][] = [];
  let soft = 0;
  let black = 0;
  let pink = 0;
  let gold = 0;
  let px0 = 0;
  for (let i = 0; i < F.n; i++) {
    const d = queenSideFrame(F.kind, i, F.spin(i));
    const prims = QUEEN_LAST.prims;
    const s = QUEEN_LAST.s!;
    // (clean bodies)
    const scy = prims.filter((p) => SCYTHE.has(p.piece));
    const notScy = prims.filter((p) => !SCYTHE.has(p.piece) && !(p.piece === 'armR' && ['fist', 'thumb', 'knuckles', 'wrist'].includes(p.tag ?? '')));
    for (const p of scy) for (const [q, r] of samples(p)) for (const o of notScy) {
      const v = sdf(o, q) - r;
      if (v < (clip[`scythe in ${o.piece}`] ?? 99)) clipAt[`scythe in ${o.piece}`] = i;
      worstOf(clip, `scythe in ${o.piece}`, v);
    }
    const hands = prims.filter((p) => (p.piece === 'armL' || p.piece === 'armR') && ['fore', 'wrist', 'fist', 'thumb', 'knuckles', 'palm', 'finger', 'cuff'].includes(p.tag ?? ''));
    const body = prims.filter((p) => BODY.has(p.piece) && !(p.piece === 'head' && p.tag === 'neck'));
    for (const p of hands) for (const [q, r] of samples(p)) for (const o of body) {
      const k = `${p.piece} in ${o.piece}`;
      const v = sdf(o, q) - r;
      if (v < (clip[k] ?? 99)) clipAt[k] = i;
      worstOf(clip, k, v);
    }
    // (her legs out through her skirt: a point of her shin or calf outside every piece of her skirt)
    const skirt = prims.filter((p) => p.piece === 'skirt');
    for (const p of prims.filter((p) => (p.piece === 'legL' || p.piece === 'legR') && (p.tag === 'shin' || p.tag === 'calf'))) {
      for (const [q] of samples(p)) {
        const v = -Math.min(...skirt.map((o) => sdf(o, q)));
        const k = `${p.piece} out of skirt`;
        if (v < (clip[k] ?? 99)) clipAt[k] = i;
        worstOf(clip, k, v);
      }
    }
    // (her arms: their two bones, their elbows)
    const b = [len(sub(s.elbowL, s.shoulderL)), len(sub(s.handL, s.elbowL)), len(sub(s.elbowR, s.shoulderR)), len(sub(s.handR, s.elbowR))];
    bones.push(b);
    for (const [sh, el, ha] of [[s.shoulderL, s.elbowL, s.handL], [s.shoulderR, s.elbowR, s.handR]] as const) {
      const u = sub(sh, el);
      const f = sub(ha, el);
      const a = (Math.acos(Math.max(-1, Math.min(1, dot(u, f) / len(u) / len(f)))) * 180) / Math.PI;
      elbowMin = Math.min(elbowMin, a);
      elbowMax = Math.max(elbowMax, a);
    }
    // (the haft through her fist)
    const haft = prims.find((p) => p.piece === 'haft' && p.tag === 'haft');
    const fist = prims.find((p) => p.piece === 'armR' && p.tag === 'fist');
    if (haft && haft.k === 'cone' && fist && fist.k === 'box') {
      const g = sub(haft.b, haft.a);
      const L = len(g);
      const t = dot(sub(fist.c, haft.a), g) / L;
      offLine = Math.max(offLine, len(sub(fist.c, lerp(haft.a, haft.b, t / L))));
      // (her right wrist: how far her fist is bent off the line of her forearm)
      const fore = sub(s.handR, s.elbowR);
      const ax = fist.axes[0];
      wristMax = Math.max(wristMax, (Math.acos(Math.max(-1, Math.min(1, dot(fore, ax) / len(fore) / len(ax)))) * 180) / Math.PI);
      if (Number.isNaN(below0)) below0 = t;
      slide = Math.max(slide, Math.abs(t - below0));
      if (F.kind === 'idle') {
        if (!hf0) hf0 = haft.a;
        haftFootDrift = Math.max(haftFootDrift, Math.hypot(haft.a[0] - hf0[0], haft.a[1] - hf0[1]));
        haftFootZ = [Math.min(haftFootZ[0], haft.a[2]), Math.max(haftFootZ[1], haft.a[2])];
      }
    }
    // (her left wrist: her open hand, its palm off the line of her forearm)
    const palm = prims.find((p) => p.piece === 'armL' && p.tag === 'palm');
    if (palm && palm.k === 'box') {
      const fore = sub(s.handL, s.elbowL);
      let best = 0;
      for (const ax of palm.axes) best = Math.max(best, Math.abs(dot(fore, ax)) / len(fore) / len(ax));
      wristLMax = Math.max(wristLMax, (Math.acos(Math.min(1, best)) * 180) / Math.PI);
    }
    // (her feet, standing)
    if (F.kind === 'idle') {
      const ft: V[] = [s.heelL, s.toeL, s.heelR, s.toeR];
      if (!feet0.length) feet0 = ft;
      for (let k = 0; k < 4; k++) footDrift = Math.max(footDrift, len(sub(ft[k], feet0[k])));
    }
    // (what moves: her blade's point, the haft's head, her hands, her head)
    const blades = prims.filter((p) => p.piece === 'blade');
    const tip = blades.length ? (blades[blades.length - 1] as { c: V }).c : [0, 0, 0] as V;
    track.push([tip, haft && haft.k === 'cone' ? haft.b : [0, 0, 0], s.handL, s.handR, s.head]);
    // (her pixels)
    const P = d.px;
    for (let o = 0; o < P.w * P.h * 4; o += 4) {
      const a = P.d[o + 3];
      if (a === 0) continue;
      px0++;
      const R = P.d[o];
      const G = P.d[o + 1];
      const B = P.d[o + 2];
      if (a !== 255 && Math.abs(a - 110) > 2) soft++;
      if (R < 8 && G < 8 && B < 8) black++;
      const mx = Math.max(R, G, B);
      const mn = Math.min(R, G, B);
      if (mx > 150 && (mx - mn) / mx > 0.5) {
        const dd = mx - mn;
        let h = mx === R ? ((G - B) / dd) % 6 : mx === G ? (B - R) / dd + 2 : (R - G) / dd + 4;
        h *= 60;
        if (h < 0) h += 360;
        if (h > 300 && h < 350) pink++;
        if (h > 35 && h < 60) gold++;
      }
    }
  }
  // (slick: each point's step each picture; the most against the middling; the seam, last to first)
  const names = ['blade point', 'haft head', 'left hand', 'right hand', 'head'];
  const slick: string[] = [];
  const loops = F.name !== 'the turn';
  for (let k = 0; k < names.length; k++) {
    const st: number[] = [];
    for (let i = 1; i < F.n; i++) st.push(len(sub(track[i][k], track[i - 1][k])));
    const seam = loops ? len(sub(track[0][k], track[F.n - 1][k])) : NaN;
    const sorted = [...st].sort((a, b) => a - b);
    const mid = sorted[Math.floor(sorted.length / 2)];
    const most = sorted[sorted.length - 1];
    const at = st.indexOf(most) + 1;
    slick.push(`${names[k]} step most ${r1(most)} (picture ${at + 1}) middling ${r1(mid)}${loops ? `, seam ${r1(seam)}` : ''}`);
  }
  const b0 = bones[0];
  let stretch = 0;
  for (const b of bones) for (let k = 0; k < 4; k++) stretch = Math.max(stretch, Math.abs(b[k] / b0[k] - 1));
  const bad = Object.entries(clip).filter(([, v]) => v < -0.3).map(([k, v]) => `${k} ${r1(v)} (picture ${clipAt[k] + 1})`);
  const near = Object.entries(clip).filter(([k]) => k.startsWith('scythe')).sort((a, b) => a[1] - b[1])[0];
  console.log(`FILM ${F.name}, ${F.n} pictures`);
  console.log(`  clean bodies: ${bad.length ? 'INSIDE: ' + bad.join('; ') : 'nothing inside anything'}; the scythe nearest ${near ? `${near[0]} ${r1(near[1])}` : '-'}`);
  console.log(`  arms: bones stretch at most ${(stretch * 100).toFixed(2)}%; elbows bent ${r1(180 - elbowMax)} to ${r1(180 - elbowMin)} degrees; fist off the haft's line at most ${r1(offLine)}; haft slid through the fist at most ${r1(slide)}; wrists bent at most ${r1(wristMax)} (right, the fist) and ${r1(wristLMax)} (left, the open hand) degrees`);
  if (F.kind === 'idle') console.log(`  standing: feet moved at most ${r1(footDrift)}; the haft's foot moved on the floor at most ${r1(haftFootDrift)}, its height ${r1(haftFootZ[0])} to ${r1(haftFootZ[1])}`);
  console.log(`  slick: ${slick.join('; ')}`);
  console.log(`  pixels: ${px0} painted; neither whole nor empty (not the edge) ${soft}; black ${black}; vivid pink ${pink}; vivid gold ${gold}`);
}
