// THE STROKES AND SHAPES the runes' signs are built from (runes_signs.ts, runes_melds.ts): outlines, forty-eight to the slab's side.
export type P2 = readonly [number, number];
export const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
export const mix = (a: string, b: string, k: number): string => { const [p, q] = [rgb(a), rgb(b)]; return `#${p.map((v, i) => Math.round(v * (1 - k) + q[i] * k).toString(16).padStart(2, '0')).join('')}`; };
/** What stands in a cut: the lip's shade (two), then its light, from the edge to the middle. */
export type Light = readonly [string, string, string, string, string, string];
export interface Part { d: string; light: Light; /** a dark place, no light (the sign burning alone leaves it out) */ dark?: boolean; /** burns in the second light, told, where its place among the parts does not say so */ two?: boolean; /** a broad pool of light, not a stroke */ broad?: boolean; /** a thin stroke: a narrower lip, or no light were left in it */ thin?: boolean; /** its brightest step */ top?: number; /** places in it that burn in a light of their own */ zones?: readonly (readonly [string, Light])[]; /** what of it is left standing, bare stone */ out?: readonly string[]; /** lights drawn into it by hand: [outline, step] */ in?: readonly (readonly [string, number])[] }
export interface Rune { parts: readonly Part[]; holes?: readonly string[]; of?: readonly [string, string]; /** of the second rank */ second?: boolean }

export const mirror = (d: string): string => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${48 - Number(x)} ${y}`);
export const spoke = (deg: number, r0: number, r1: number, w0: number, w1: number, off: P2 = [24, 24]): string => {
  const a = (deg * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], q = (r: number, w: number): string => `${off[0] + c * r - s * w} ${off[1] + s * r + c * w}`;
  return `M${q(r0, -w0)} L${q(r1 - w1 * 1.1, -w1)} L${q(r1, 0)} L${q(r1 - w1 * 1.1, w1)} L${q(r0, w0)} Z`;
};
/** A band bent round a middle, from one angle to another, its breadth `w` running to `w1`. */
export const arc = (x: number, y: number, r: number, w: number, a0 = 0, a1 = 360, w1 = w, ry = r): string => {
  const n = Math.max(6, Math.round(Math.abs(a1 - a0) / 8)), at = (i: number, k: number): string => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, b = ((w + ((w1 - w) * i) / n) / 2) * k; return `${x + Math.cos(a) * (r + b)} ${y + Math.sin(a) * (ry + b)}`; };
  return `M${[...Array.from({ length: n + 1 }, (_, i) => at(i, 1)), ...Array.from({ length: n + 1 }, (_, i) => at(n - i, -1))].join(' L')} Z`;
};
export const disc = (x: number, y: number, r: number, ry = r): string => `M${Array.from({ length: 24 }, (_, i) => `${x + Math.cos((i * Math.PI) / 12) * r} ${y + Math.sin((i * Math.PI) / 12) * ry}`).join(' L')} Z`;
/** A band wound into its middle, `turns` times round. */
export const coil = (x: number, y: number, r0: number, r1: number, turns: number, a0: number, w0: number, w1: number): string => {
  const n = Math.round(Math.abs(turns) * 40), at = (i: number, k: number): string => { const t = i / n, a = ((a0 + 360 * turns * t) * Math.PI) / 180, r = r0 + (r1 - r0) * t + ((w0 + (w1 - w0) * t) / 2) * k; return `${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; };
  return Array.from({ length: n }, (_, i) => `M${at(i, 1)} L${at(i + 1, 1)} L${at(i + 1, -1)} L${at(i, -1)} Z`).join(' ');
};
/** The light of a word of colour `h`, where no hand has mixed it. */
export const light = (h: string): Light => { const v = rgb(h), l = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11, c = l < 84 ? mix(h, `#${v.map((q) => Math.min(255, Math.round((q * 255) / Math.max(...v))).toString(16).padStart(2, '0')).join('')}`, Math.min(0.75, (84 - l) / 60)) : h; return [mix('#0e081c', c, 0.05), mix('#120a22', c, 0.27), mix('#1a0e2c', c, 0.66), c, mix(c, '#ffffff', 0.42), mix(c, '#ffffff', 0.86)]; };
export const dart = (deg: number, r0: number, r1: number, w: number, off: P2 = [24, 24], notch = 2): string => { const a = (deg * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)], q = (r: number, b: number): string => `${off[0] + c * r - s * b} ${off[1] + s * r + c * b}`; return `M${q(r1, 0)} L${q(r0, w)} L${q(r0 + notch, 0)} L${q(r0, -w)} Z`; };
/** A shape drawn round nought set down at (x, y), `s` times as large. */
export const at = (d: string, x: number, y: number, s = 1): string => d.replace(/(-?[\d.]+(?:e-?\d+)?) (-?[\d.]+(?:e-?\d+)?)/g, (_, a, b) => `${x + Number(a) * s} ${y + Number(b) * s}`);
/** A chiselled stroke from one place to another: broad `w` where it begins, `w1` where it runs to its point. */
export const ln = (x0: number, y0: number, x1: number, y1: number, w = 4.4, w1 = w): string => spoke((Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI, 0, Math.hypot(x1 - x0, y1 - y0), w / 2, w1 / 2, [x0, y0]);
export const box = (x: number, y: number, w: number, h: number, c = 0.8): string => `M${x + c} ${y} L${x + w - c} ${y} L${x + w} ${y + c} L${x + w} ${y + h - c} L${x + w - c} ${y + h} L${x + c} ${y + h} L${x} ${y + h - c} L${x} ${y + c} Z`;
export const wave = (x0: number, x1: number, y: number, up: number, times: number, w = 4.2, shift = 0): string => { const n = 28, P = (i: number, k: number): string => { const u = i / n, a = (u * times + shift) * Math.PI * 2, tip = Math.min(1, Math.min(u, 1 - u) * 7 + 0.25); return `${x0 + (x1 - x0) * u} ${y - Math.sin(a) * up + (k * w * tip) / 2}`; }; return `M${[...Array.from({ length: n + 1 }, (_, i) => P(i, -1)), ...Array.from({ length: n + 1 }, (_, i) => P(n - i, 1))].join(' L')} Z`; };
export const star = (x: number, y: number, r: number, n = 4, inner = 0.34): string => `M${Array.from({ length: n * 2 }, (_, i) => { const a = (i * Math.PI) / n - Math.PI / 2, q = i % 2 ? r * inner : r; return `${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; }).join(' L')} Z`;
export const rays = (x: number, y: number, r0: number, r1: number, w: number, w1: number, n: number, a0 = -90): string => Array.from({ length: n }, (_, i) => spoke(a0 + (i * 360) / n, r0, r1, w, w1, [x, y])).join(' ');
/** A shape turned `deg` round nought. */
export const turn = (d: string, deg: number): string => { const a = (deg * Math.PI) / 180, [c, s] = [Math.cos(a), Math.sin(a)]; return d.replace(/(-?[\d.]+(?:e-?\d+)?) (-?[\d.]+(?:e-?\d+)?)/g, (_, x, y) => `${(Number(x) * c - Number(y) * s).toFixed(3)} ${(Number(x) * s + Number(y) * c).toFixed(3)}`); };
/** A cord laid through some places, `w` thick where it begins and `w1` where it ends. */
export const rope = (p: readonly P2[], w = 4, w1 = w): string => {
  const g = (i: number): P2 => p[Math.max(0, Math.min(p.length - 1, i))], q: [number, number][] = [], n = 9;
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n + (i === p.length - 2 ? 1 : 0); k++) { const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], f = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); q.push([f(0), f(1)]); }
  const at1 = (i: number, k: number): string => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = ((w + ((w1 - w) * i) / (q.length - 1)) / 2) * k; return `${(q[i][0] - ((b[1] - a[1]) / l) * h).toFixed(3)} ${(q[i][1] + ((b[0] - a[0]) / l) * h).toFixed(3)}`; };
  return Array.from({ length: q.length - 1 }, (_, i) => `M${at1(i, 1)} L${at1(i + 1, 1)} L${at1(i + 1, -1)} L${at1(i, -1)} Z`).join(' ');
};
