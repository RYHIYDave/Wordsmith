// THE HARBOUR BRUTE'S CLIPPING, MEASURED (heroes6, 18 Dec 2026; the art rulebook, The figure 6 “Clean bodies. Arms never pass
// through clothing or the body, in any frame.” and How art is made 11, “Hard limits, measured”): over every frame of his stance,
// walk and run, from in front and from behind, as drawn:
//   SKIN THROUGH THE SHIRT  the pixels where the bare skin of his trunk shows that the vest should cover: a pixel of trunk skin
//                           not in the vest's neck scoop or its armholes, and above its hem;
//   SHIRT ADRIFT            the pixels of the vest seen apart from the vest itself (a fleck of it on a bare shoulder): shirt
//                           pixels not joined to its biggest patch, unless what parts them is nearer the eye (the head, an
//                           arm, the gun in front of the vest);
//   ARM INTO THE HEAD; GUN INTO HIM  how deep an arm's skin goes into his head, and the cannon into his trunk, hips or head;
//   A HOLE IN THE VEST      the pixels of a patch of his bare trunk with the vest nearly all round it (nine tenths of its border);
//   ARM INTO THE TRUNK      how deep any point of an arm's skin goes inside his trunk or his vest (a length of the figure; 0
//                           clean), his shoulders' own joints left out (an arm grows out of its shoulder);
//   npx tsx tools/heroes6_cannoneer_clip.ts [film,...]   (each line: film view, the worst frame's numbers and the totals)
import { BRUTE_CANVAS, MU, sculptBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { IDLE_LONG, RUN, WALK, idleAt, runAt, walkAt } from '../src/dev/heroes6/cannoneer_moves';
import { draw, primDist } from '../src/dev/sculpt';
import type { Hit, Prim } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';

const films = (process.argv[2] ?? 'idle,walk,run').split(',');
const FILMS = { idle: [IDLE_LONG, idleAt], walk: [WALK.long, walkAt], run: [RUN.long, runAt] } as const;

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);

/** Points over a solid's skin (a cone's along its length, round it; a ball's over it), to test for going inside another; only
 * those its cuts keep (a band is a longer rod cut flat at both ends: what is cut away is not there). */
function skinPoints(p: Prim): V3[] {
  const kept = (q: V3): boolean => !p.cuts || p.cuts.every((c) => c.n[0] * q[0] + c.n[1] * q[1] + c.n[2] * q[2] <= c.o);
  return rawPoints(p).filter(kept);
}
function rawPoints(p: Prim): V3[] {
  const out: V3[] = [];
  if (p.k === 'cone') {
    const ax = sub(p.b, p.a);
    const L = len(ax);
    const d: V3 = L > 1e-6 ? [ax[0] / L, ax[1] / L, ax[2] / L] : [0, 0, 1];
    const ref: V3 = Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const u0 = sub(ref, [d[0] * (ref[0] * d[0] + ref[1] * d[1] + ref[2] * d[2]), d[1] * (ref[0] * d[0] + ref[1] * d[1] + ref[2] * d[2]), d[2] * (ref[0] * d[0] + ref[1] * d[1] + ref[2] * d[2])]);
    const ul = len(u0);
    const u: V3 = [u0[0] / ul, u0[1] / ul, u0[2] / ul];
    const v: V3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const r = p.ra + (p.rb - p.ra) * t;
      for (let j = 0; j < 16; j++) {
        const a = (j / 16) * Math.PI * 2;
        out.push([p.a[0] + ax[0] * t + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * r, p.a[1] + ax[1] * t + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * r, p.a[2] + ax[2] * t + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * r]);
      }
    }
  } else if (p.k === 'ell' || p.k === 'box') {
    for (let i = 1; i < 8; i++) {
      const th = (i / 8) * Math.PI;
      for (let j = 0; j < 16; j++) {
        const ph = (j / 16) * Math.PI * 2;
        const k = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
        out.push([0, 1, 2].map((c) => p.c[c] + p.axes[0][c] * k[0] + p.axes[1][c] * k[1] + p.axes[2][c] * k[2]) as unknown as V3);
      }
    }
  }
  return out;
}

/** The pixels of a set as the eye sees them in patches, side by side (4-joined), biggest first. */
export function patches(px: Set<number>, W: number): number[][] {
  const out: number[][] = [];
  const left = new Set(px);
  while (left.size) {
    const st = [left.values().next().value as number];
    left.delete(st[0]);
    const c: number[] = [];
    while (st.length) {
      const i = st.pop()!;
      c.push(i);
      for (const j of [i - 1, i + 1, i - W, i + W]) if (left.has(j)) { left.delete(j); st.push(j); }
    }
    out.push(c);
  }
  return out.sort((a, b) => b.length - a.length);
}

/** Whether a patch is cut off from the rest by something nearer the eye: a third of its border (of the figure) nearer by 1.6. */
export function cutOff(c: number[], own: Set<number>, z: Float32Array, W: number): boolean {
  let border = 0;
  let nearer = 0;
  for (const i of c) {
    for (const j of [i - 1, i + 1, i - W, i + W]) {
      if (own.has(j) || !(z[j] > -Infinity)) continue;
      border++;
      if (z[j] > z[i] + 1.6) nearer++;
    }
  }
  return border > 0 && nearer * 3 >= border;
}

export interface Clip { skin: number; adrift: number; deep: number; holes: number; armHead: number; gun: number }

export function clipOf(hold: Parameters<typeof sculptBrute>[0], turn: number): Clip {
  const fig = sculptBrute(hold, turn);
  const sc = fig.sc;
  const W = BRUTE_CANVAS.w;
  const H = BRUTE_CANVAS.h;
  const seen = new Map<number, { piece: string; tag: string; p: V3; shirt: boolean; skin: boolean }>();
  const skinMat = sc.prims.find((p) => p.piece === 'torso' && p.tag === 'ribs')!.mat;
  const shirtMat = sc.prims.find((p) => p.tag === 'shirt')!.mat;
  sc.mats.forEach((m, i) => {
    const was = m.paint;
    m.paint = (h: Hit) => {
      seen.set(h.y * W + h.x, { piece: h.prim.piece, tag: h.prim.tag ?? '', p: h.p, shirt: i === shirtMat, skin: i === skinMat });
      return was ? was(h) : null;
    };
  });
  const dr = draw(sc, 'front', BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, null);
  const carves = sc.prims.filter((p) => p.carve && (p.tag === 'scoop' || p.tag === 'armhole' || p.tag === 'backcut'));
  const hem = sc.prims.find((p) => p.tag === 'shirt')!.cuts![0];
  const inside = (cut: { n: V3; o: number }, p: V3): boolean => cut.n[0] * p[0] + cut.n[1] * p[1] + cut.n[2] * p[2] <= cut.o;
  let skin = 0;
  const shirtPx = new Set<number>();
  for (const [i, s] of seen) {
    if (s.shirt) shirtPx.add(i);
    if (s.skin && s.piece === 'torso' && inside(hem, s.p) && !carves.some((c) => primDist(c, s.p) < 0.5)) skin++;
  }
  // (the vest's patches as the eye sees it, side by side: all but the biggest are adrift)
  const comps = patches(shirtPx, W);
  // (a patch cut off by something nearer the eye (the head, an arm, the gun) is the vest seen past it; one that lies on bare
  // skin with nothing in front of it is adrift: under a third of its border nearer the eye than it by an inked step)
  // (and, whatever stands in front of it, a patch of the vest's back standing behind his neck at his shoulders' height, cut off
  // from the rest: the fleck of stripes on top of his near shoulder the owner saw)
  const [fw, , upw] = fig.s.upper as unknown as [V3, V3, V3];
  const behind = (i: number): boolean => {
    const v = sub(seen.get(i)!.p, fig.s.neck);
    return v[0] * fw[0] + v[1] * fw[1] + v[2] * fw[2] < -2 && v[0] * upw[0] + v[1] * upw[1] + v[2] * upw[2] > -3;
  };
  let adrift = 0;
  for (const c of comps.slice(1)) if (!cutOff(c, shirtPx, dr.z, W) || c.some(behind)) adrift += c.length;
  // (an arm's skin points inside the trunk: the trunk's solids and the vest's, all their own field, as the smooth union is never
  // less deep than any one solid in it; the shoulder's own ball, where the arm grows out, left out: as big as his shoulder's
  // muscle is, `MU`)
  const trunk = sc.prims.filter((p) => p.piece === 'torso' && !p.carve);
  let deep = 0;
  const shoulders = [fig.s.shoulderL, fig.s.shoulderR];
  for (const p of sc.prims) {
    if ((p.piece !== 'armL' && p.piece !== 'armR') || p.carve) continue;
    for (const q of skinPoints(p)) {
      if (shoulders.some((sh) => len(sub(q, sh)) < 6.5 * MU)) continue;
      let d = Infinity;
      for (const t of trunk) d = Math.min(d, primDist(t, q));
      if (d < 0) deep = Math.max(deep, -d);
    }
  }
  // (a patch of his trunk's bare skin seen with the vest round it, nine tenths of its border the vest's: a hole in it)
  const bare = new Set<number>();
  for (const [i, s] of seen) if (s.skin && s.piece === 'torso') bare.add(i);
  let holes = 0;
  for (const c of patches(bare, W)) {
    let border = 0;
    let vest = 0;
    for (const i of c) for (const j of [i - 1, i + 1, i - W, i + W]) {
      if (bare.has(j)) continue;
      border++;
      if (shirtPx.has(j) || (seen.get(j) === undefined && dr.z[j] > -Infinity && dr.stuff[j] === shirtMat)) vest++;
    }
    if (border && vest >= border * 0.9) holes += c.length;
  }
  // (an arm's skin into his head (its neck and jaw), and the gun's iron into his trunk, hips or head: the deepest point of either)
  const head = sc.prims.filter((p) => p.piece === 'head' && !p.carve);
  let armHead = 0;
  for (const p of sc.prims) {
    if ((p.piece !== 'armL' && p.piece !== 'armR') || p.carve) continue;
    for (const q of skinPoints(p)) {
      if (shoulders.some((sh) => len(sub(q, sh)) < 6.5)) continue;
      for (const t of head) armHead = Math.max(armHead, -primDist(t, q));
    }
  }
  const body = sc.prims.filter((p) => (p.piece === 'torso' || p.piece === 'hips' || p.piece === 'head') && !p.carve);
  let gun = 0;
  for (const p of sc.prims) {
    if (p.piece !== 'gun' || p.carve) continue;
    for (const q of skinPoints(p)) for (const t of body) gun = Math.max(gun, -primDist(t, q));
  }
  void H;
  return { skin, adrift, deep, holes, armHead: Math.max(0, armHead), gun: Math.max(0, gun) };
}

if (process.argv[1]?.endsWith('heroes6_cannoneer_clip.ts')) {
  for (const name of films) {
    const [n, at] = FILMS[name as keyof typeof FILMS];
    for (const [view, turn] of [['front', 0], ['back', 90]] as const) {
      const tot: Clip = { skin: 0, adrift: 0, deep: 0, holes: 0, armHead: 0, gun: 0 };
      const worst: Clip = { skin: 0, adrift: 0, deep: 0, holes: 0, armHead: 0, gun: 0 };
      const where: Record<string, number> = {};
      const bad = new Set<number>();
      for (let f = 0; f < n; f++) {
        const c = clipOf(at(f).hold, turn);
        for (const k of ['skin', 'adrift', 'holes'] as const) { tot[k] += c[k]; worst[k] = Math.max(worst[k], c[k]); }
        worst.deep = Math.max(worst.deep, c.deep);
        for (const k of ['armHead', 'gun'] as const) if (c[k] > worst[k]) { worst[k] = c[k]; where[k] = f; }
        if (c.skin || c.adrift || c.deep > 0.05 || c.holes || c.armHead > 0.05 || c.gun > 0.05) bad.add(f);
      }
      console.log(`${name} ${view} (${n} frames): skin through the shirt ${tot.skin} px (worst frame ${worst.skin}); shirt adrift ${tot.adrift} px (worst ${worst.adrift}); a hole in the vest ${tot.holes} px (worst ${worst.holes}); arm into the trunk at most ${worst.deep.toFixed(2)}; arm into the head at most ${worst.armHead.toFixed(2)}${where.armHead !== undefined ? ` (frame ${where.armHead})` : ''}; gun into him at most ${worst.gun.toFixed(2)}${where.gun !== undefined ? ` (frame ${where.gun})` : ''}; frames with any: ${bad.size}`);
    }
  }
}
