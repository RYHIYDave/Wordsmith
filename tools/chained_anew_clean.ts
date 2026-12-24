// STRAY DOTS TAKEN OUT of a picture: a dot like none of the eight round it, inside the figure, and nearly the colour of one beside it, takes that one's (twice over).
// A glint, an eye or a gap in the cage is far from its neighbours' colours and stays.
export function clean(p: { w: number; h: number; d: Uint8ClampedArray }, near = 160): void {
  const { w, h } = p, v = new Uint32Array(p.d.buffer, p.d.byteOffset, w * h);
  const far = (a: number, b: number): number => Math.abs((a & 255) - (b & 255)) + Math.abs(((a >> 8) & 255) - ((b >> 8) & 255)) + Math.abs(((a >> 16) & 255) - ((b >> 16) & 255)) + Math.abs((a >>> 24) - (b >>> 24));
  for (let pass = 0; pass < 2; pass++) {
    const u = v.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, c = u[i];
      if (!(c >>> 24)) continue;
      const n4 = [u[i - w], u[i + w], u[i - 1], u[i + 1]];
      if (n4.some((q) => q === c || !(q >>> 24)) || u[i - w - 1] === c || u[i - w + 1] === c || u[i + w - 1] === c || u[i + w + 1] === c) continue;
      const best = n4.reduce((a, b) => (far(b, c) < far(a, c) ? b : a));
      if (far(best, c) < near) v[i] = best;
    }
  }
}
