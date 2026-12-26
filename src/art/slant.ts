// What lies from one corner of its slot to the other, laid out along that very slant, so that every edge of it is a clean stair: `s` runs from the lower left (0) to the
// upper right (2n - 2), `t` across it, below nought toward the light. The letter for each dot, '' for none.
export function slant(n: number, f: (s: number, t: number) => string): string {
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => { const up = n - 1 - y; return f(x + up, x - up) || '.'; }).join('')).join('\n');
}
/** One of three by its side: toward the light, the middle, away. */
export const side = (t: number, abc: string, m = 0): string => (t < -m ? abc[0] : t <= m ? abc[1] : abc[2]);
/** A map leaned to the right, `k` dots a row from its foot up. */
export function lean(map: string, k: number): string {
  const rows = map.split('\n').filter((r) => r.length), most = Math.round((rows.length - 1) * k);
  return rows.map((r, y) => { const by = Math.round((rows.length - 1 - y) * k); return '.'.repeat(by) + r + '.'.repeat(most - by); }).join('\n');
}
