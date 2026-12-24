// THE GUNSLINGER'S COAT AND HAIR: strands of points that hang from him, stepped 120 times a second in the world he moves through, so that the coat
// comes after every move of his and is never still. Numbers only: art/heroes6/spellslinger.ts paints what hangs here.
//   The coat: strands from the open front round his back to the open front again, each hung at the waist, held apart and together by its neighbours, kept
//   outside his legs and above the floor (always pushed out on its own side, so that a strand never slips to the wrong side of a leg).
//   The hair: three strands from under the hat's brim, kept off his back.
import type { Build, Skeleton, V3 } from '../skeleton';
import { add, cross, dot, len, lerp3, mul, norm, sub } from '../skeleton';

const D = Math.PI / 180;
/** The coat's strands: how far round him from the way he faces, and how long each is (shares of the whole): a duster, its hem nearly even, a little torn. */
export const COAT = [22, 46, 71, 96, 121, 146, 169, 191, 214, 239, 264, 289, 314, 337].map((deg, i) => ({ deg, long: [0.97, 0.94, 0.99, 0.96, 1.01, 0.97, 1.02, 1.01, 0.97, 1.0, 0.95, 0.99, 0.94, 0.96][i] }));
export const COAT_NODES = 7;
/** The coat is slit behind, from its second node down: between this strand and the next. */
export const VENT = 6;
/** How long the coat is from the waist to its hem, of his thigh and shank together. */
const COAT_LONG = 0.93;
const HAIR = [-1, 0, 1] as const;
const HAIR_NODES = 4;

/** THE CAPE: one piece from his throat over his left shoulder and his back, thrown back over the right one, so that arm is free. Where its strands leave the neck, and how long each is. */
export const CAPE = [38, 55, 72, 89, 107, 126, 145, 164, 182, 199, 215, 230, 244].map((deg, i) => ({ deg, long: [16.0, 17.6, 19.0, 20.2, 20.0, 18.6, 16.6, 15.4, 15.8, 15.2, 16.6, 17.8, 17.0][i] }));
export const CAPE_NODES = 7;
export interface Hung { coat: V3[][]; hair: V3[][]; cape: V3[][] }
/** What the cloth needs to know of him at a moment: his bones, how far the world has gone by under him, and the air (a push on all that hangs). */
export interface Moment { s: Skeleton; at: V3; wind?: V3; whirl?: number }

/** Where the coat hangs from, and the way out from him there. */
export function coatTop(b: Build, s: Skeleton, deg: number): { p: V3; out: V3 } {
  const [hf, hl, hu] = s.hips, c = Math.cos(deg * D), n = Math.sin(deg * D);
  const mid = add(s.waist, mul(hu, -0.6));
  const p = add(mid, add(mul(hf, c * (b.waistDeep + 1.9)), mul(hl, n * (b.waistHalf + 1.9))));
  return { p, out: norm(add(mul(hf, c), mul(hl, n))) };
}
const hairTop = (b: Build, s: Skeleton, k: number): { p: V3; out: V3 } => {
  const [ff, fl, fu] = s.face, a = (180 + k * 44) * D;
  const out = add(mul(ff, Math.cos(a)), mul(fl, Math.sin(a)));
  return { p: add(s.head, add(mul(out, b.headR[1] * 1.12), mul(fu, -b.headR[2] * 0.1))), out };
};

const at3c = (c: V3, x: V3, k: number): V3 => add(c, mul(x, k));
/** Where the cape leaves his neck. */
export function capeTop(s: Skeleton, deg: number): { p: V3; out: V3 } {
  const [cf, cl, cu] = s.upper, c = Math.cos(deg * D), n = Math.sin(deg * D);
  return { p: add(at3c(at3c(s.neck, cu, 2.2), cf, 0.1), add(mul(cf, c * 2.6), mul(cl, n * 2.6))), out: norm(add(mul(cf, c), mul(cl, n))) };
}

export class Cloth {
  private coat: { p: V3; was: V3 }[][] = [];
  private hair: { p: V3; was: V3 }[][] = [];
  private cape: { p: V3; was: V3 }[][] = [];
  private t = 0;
  private readonly seg: number;
  constructor(private readonly b: Build) {
    this.seg = ((b.thigh + b.shank + b.waist) * COAT_LONG) / (COAT_NODES - 1);
  }
  /** Hung straight, as a start. */
  private begin(m: Moment): void {
    this.coat = COAT.map((c) => {
      const { p, out } = coatTop(this.b, m.s, c.deg), w = add(p, m.at);
      return Array.from({ length: COAT_NODES }, (_, i) => { const q = add(w, add(mul([out[0], out[1], 0], i * 1.1), [0, 0, -i * this.seg * c.long * 0.96])); return { p: q, was: q }; });
    });
    this.cape = CAPE.map((c) => {
      const { p, out } = capeTop(m.s, c.deg), w = add(p, m.at), n = Math.abs(Math.sin(c.deg * D));
      return Array.from({ length: CAPE_NODES }, (_, i) => { const far = (c.long * i) / (CAPE_NODES - 1), side = Math.min(far, 5 + 3.5 * n), q = add(w, add(mul(out, side), [0, 0, -(far - side) - side * 0.35])); return { p: q, was: q }; });
    });
    this.hair = HAIR.map((k) => {
      const { p, out } = hairTop(this.b, m.s, k), w = add(p, m.at);
      return Array.from({ length: HAIR_NODES }, (_, i) => { const q = add(w, add(mul(out, i * 0.5), [0, 0, -i * 3])); return { p: q, was: q }; });
    });
  }
  /** One step of `dt` seconds, to the moment `m`. */
  step(m: Moment, dt: number): void {
    if (!this.coat.length) this.begin(m);
    const b = this.b, s = m.s;
    this.t += dt;
    const G = 460, keep = Math.pow(0.05, dt), wind = m.wind ?? [0, 0, 0];
    const legs: [V3, V3, number, number][] = [];
    for (const [h, k, a, t] of [[s.hipL, s.kneeL, s.ankleL, s.toeL], [s.hipR, s.kneeR, s.ankleR, s.toeR]] as const) {
      legs.push([add(h, m.at), add(k, m.at), b.legR[0] + 1.9, b.legR[1] + 2.9], [add(k, m.at), add(a, m.at), b.legR[1] + 2.9, b.legR[2] + 3.4], [add(a, m.at), add(t, m.at), 3.2, 2.6]);
    }
    const high = s.neck[2] - s.waist[2] < 9 ? Infinity : m.at[2] + s.neck[2] - 9;
    const hips = add(add(s.pelvis, mul(s.hips[2], -1.5)), m.at);
    const fall = (n: { p: V3; was: V3 }, push: V3): void => {
      const v = mul(sub(n.p, n.was), keep);
      n.was = n.p;
      n.p = add(add(n.p, v), mul(add([0, 0, -G], push), dt * dt));
    };
    // (in the whirl its open edges are flung round before him too: the coat is a whole wheel)
    const round = 1 + 0.1 * Math.max(0, Math.min(1, ((m.whirl ?? 0) - 700) / 300));
    const tops = COAT.map((c) => coatTop(b, s, 180 + (c.deg - 180) * round));
    this.coat.forEach((row, j) => {
      const o = tops[j].out, flat = norm([o[0], o[1], 0], o);
      row.forEach((n, i) => {
        if (!i) return;
        // (its own flare: the cloth is cut wide; and the air under it, never still)
        const flare = 40 * (1 - i / 14), air = 26 * Math.sin(this.t * 3.1 + j * 0.8 - i * 0.55) + 15 * Math.sin(this.t * 5.3 + j * 1.7 - i * 0.9);
        fall(n, add(mul(flat, flare + air + (m.whirl ?? 0) * (0.4 + i * 0.13)), wind));
      });
    });
    for (let pass = 0; pass < 7; pass++) {
      this.coat.forEach((row, j) => {
        const { p, out } = tops[j], L = this.seg * COAT[j].long;
        row[0].p = add(p, m.at);
        row[0].was = row[0].p;
        for (let i = 1; i < COAT_NODES; i++) {
          const a = row[i - 1], c = row[i], d = sub(c.p, a.p), far = len(d) || 1;
          const w = i === 1 ? 0 : 0.42;
          const fix = mul(d, (far - L) / far);
          a.p = add(a.p, mul(fix, w));
          c.p = sub(c.p, mul(fix, 1 - w));
          // (no sharp fold back on itself)
          if (i > 1) { const g = sub(c.p, row[i - 2].p), f2 = len(g) || 1, least = L * 1.5; if (f2 < least) c.p = add(c.p, mul(g, (0.5 * (least - f2)) / f2)); }
        }
        // (its neighbour: never closer than a fold, never further than the cloth is wide there)
        if (j) for (let i = 1; i < COAT_NODES; i++) {
          if (j === VENT + 1 && i > 1 && (m.whirl ?? 0) < 1000) break;
          const a = this.coat[j - 1][i], c = row[i], d = sub(c.p, a.p), far = len(d) || 1;
          const most = (3.6 + i * 0.95) * (1 + Math.min(1, (m.whirl ?? 0) / 600) * 0.75), least = 1.7 + i * 0.18, to = far > most ? most : far < least ? least : far;
          if (to === far) continue;
          const fix = mul(d, (0.5 * (far - to)) / far);
          a.p = add(a.p, fix);
          c.p = sub(c.p, fix);
        }
        // (the edge of a front panel gives way to the side, so that the leg shows in the gap; the rest of it lies over the leg)
        const e = COAT[j].deg < 180 ? 1 : -1, hl = s.hips[1], w = j === 0 ? 0.12 : 0, flat = norm([out[0] * (1 - w) + hl[0] * e * w, out[1] * (1 - w) + hl[1] * e * w, 0], out);
        for (let i = 1; i < COAT_NODES; i++) {
          let q = row[i].p;
          for (const [a, c, ra, rc] of legs) {
            const ac = sub(c, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ac) / (dot(ac, ac) || 1))), at = lerp3(a, c, t), r = ra + (rc - ra) * t;
            const v = sub(q, at), n = len(v);
            if (n >= r) continue;
            // out on its own side of him
            const along = dot(v, flat), k = -along + Math.sqrt(Math.max(0, along * along - n * n + r * r));
            q = add(q, mul(flat, Math.min(k, 3)));
          }
          // (his hips: an egg round them)
          const v = sub(q, hips), e = Math.hypot(v[0] / (b.pelvisDeep + 2.4), v[1] / (b.pelvisHalf + 2.4), v[2] / 6);
          if (e < 1 && e > 0.05) q = add(hips, mul(v, 1 / e));
          if (q[2] < 0.8) q = [q[0], q[1], 0.8];
          // (and however he turns it never flies up before his face)
          if (q[2] > high) q = [q[0], q[1], high];
          row[i].p = q;
        }
      });
    }
    // THE CAPE: lies on his shoulders and his upper arms, whatever they do, and hangs from there
    const [xf, xl, xu] = s.upper, arm = b.armR;
    const caps: [V3, V3, number, number][] = [];
    for (const [sh, el, ha] of [[s.shoulderL, s.elbowL, s.handL], [s.shoulderR, s.elbowR, s.handR]] as const) caps.push([add(sh, m.at), add(el, m.at), arm[0] + 0.6, arm[1] + 0.9], [add(el, m.at), add(lerp3(el, ha, 0.5), m.at), arm[1] + 0.9, arm[2] + 1.3]);
    const eggs: [V3, number, number, number][] = [[add(at3c(s.ribs, xu, 2.2), m.at), b.ribDeep + 2.6, b.shoulderHalf * 0.8, 8.6], [add(s.waist, m.at), b.waistDeep + 3.0, b.waistHalf + 3.0, 6.5]];
    const capeTops = CAPE.map((c) => capeTop(s, c.deg));
    const lies = CAPE.map((c, j) => {
      const n = Math.sin(c.deg * D), k = Math.cos(c.deg * D), sh = n > 0 ? s.shoulderL : s.shoulderR, far = Math.abs(n) ** 3, top = capeTops[j].p;
      const round = add(add(s.ribs, mul(xu, 3.6)), add(mul(xf, k * (b.ribDeep + (k > 0 ? 2.5 : 2.9))), mul(xl, n * (b.shoulderHalf * 0.8)))), over = add(add(sh, mul(xu, arm[0] - 0.3)), add(mul(xl, n * 1.5), mul(xf, k * 5.5)));
      const third = lerp3(round, over, far), sag = 0.55 * (1 - far);
      return [1, 2, 3].map((i) => add(add(lerp3(top, third, i / 3), mul(capeTops[j].out, i < 3 ? sag : 0)), m.at));
    });
    this.cape.forEach((row, j) => { const o = capeTops[j].out, flat = norm([o[0], o[1], 0], o); row.forEach((n, i) => { if (i) fall(n, add(mul(flat, 10 + 26 * i + 7 * Math.sin(this.t * 2.7 + j * 0.7 - i * 0.5) + (m.whirl ?? 0) * (0.25 + i * 0.13)), mul(wind, 0.75))); }); });
    for (let pass = 0; pass < 8; pass++) this.cape.forEach((row, j) => {
      const L = CAPE[j].long / (CAPE_NODES - 1), { p, out } = capeTops[j];
      row[0].p = add(p, m.at); row[0].was = row[0].p;
      for (let i = 1; i < CAPE_NODES; i++) {
        const a = row[i - 1], c = row[i], d = sub(c.p, a.p), far = len(d) || 1, fix = mul(d, (far - L) / far), w = i === 1 ? 0 : 0.4;
        a.p = add(a.p, mul(fix, w)); c.p = sub(c.p, mul(fix, 1 - w));
        if (i > 1) { const g = sub(c.p, row[i - 2].p), f2 = len(g) || 1; if (f2 < L * 1.55) c.p = add(c.p, mul(g, (0.5 * (L * 1.55 - f2)) / f2)); }
      }
      if (j) for (let i = 1; i < CAPE_NODES; i++) {
        const a = this.cape[j - 1][i], c = row[i], d = sub(c.p, a.p), far = len(d) || 1, most = 2.0 + i * 0.86 + Math.min(1.6, (m.whirl ?? 0) / 600), least = 1.1 + i * 0.12, to = far > most ? most : far < least ? least : far;
        if (to === far) continue;
        const fix = mul(d, (0.5 * (far - to)) / far); a.p = add(a.p, fix); c.p = sub(c.p, fix);
      }
      for (let i = 1; i < CAPE_NODES; i++) {
        let q = row[i].p;
        for (const [c, rx, ry, rz] of eggs) { const v = sub(q, c), x = dot(v, xf) / rx, y = dot(v, xl) / ry, z = dot(v, xu) / rz, e = Math.hypot(x, y, z); if (e < 1) q = add(c, mul(e > 0.2 ? v : add(v, mul(out, 2)), 1 / Math.max(e, 0.2))); }
        for (const [a, c, ra, rc] of caps) { const ac = sub(c, a), t = Math.max(0, Math.min(1, dot(sub(q, a), ac) / (dot(ac, ac) || 1))), at = lerp3(a, c, t), r = ra + (rc - ra) * t, v = sub(q, at), n = len(v); if (n < r) q = add(at, mul(n > 0.3 ? mul(v, 1 / n) : xu, r)); }
        // (its upper half LIES: on the slope from the neck over the shoulder's point, before and behind on breast and back; only the rest hangs)
        if (i <= 3) q = lerp3(q, lies[j][i - 1], i < 3 ? 0.9 : 0.7);
        // (never up before his face)
        const top = s.neck[2] + m.at[2] + 2.6; if (q[2] > top) q = [q[0], q[1], top];
        row[i].p = q;
      }
    });
    // THE HAIR
    this.hair.forEach((row, j) => {
      const { p, out } = hairTop(b, s, HAIR[j]);
      row.forEach((n, i) => { if (i) fall(n, add(mul(out, (m.whirl ?? 0) * 0.35 + 26 + 14 * Math.sin(this.t * 4 + j * 2 - i)), mul(wind, 0.8))); });
      const back = add(lerp3(s.ribs, s.neck, 0.72), m.at), [cf, cl, cu] = s.upper;
      for (let pass = 0; pass < 5; pass++) {
        row[0].p = add(p, m.at);
        for (let i = 1; i < HAIR_NODES; i++) {
          const a = row[i - 1], c = row[i], d = sub(c.p, a.p), far = len(d) || 1;
          c.p = sub(c.p, mul(d, (far - 3.3) / far));
          // (off his shoulders and his back)
          const v = sub(c.p, back), x = dot(v, cf) / (b.ribDeep + 3.4), y = dot(v, cl) / (b.shoulderHalf + 2.4), z = dot(v, cu) / (b.chest * 0.75), e = Math.hypot(x, y, z);
          if (e < 1) c.p = add(back, mul(add(mul(v, 1 / Math.max(e, 0.2)), [0, 0, 0]), 1));
        }
      }
    });
  }
  /** As it hangs now, in his own space (`at`: how far the world has gone by). */
  hung(at: V3): Hung {
    return { coat: this.coat.map((r) => r.map((n) => sub(n.p, at))), hair: this.hair.map((r) => r.map((n) => sub(n.p, at))), cape: this.cape.map((r) => r.map((n) => sub(n.p, at))) };
  }
}
void cross;
