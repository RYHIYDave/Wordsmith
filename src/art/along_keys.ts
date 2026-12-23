// One curve through the keys of a move: used by the bosses' entrance scenes (headsman2_scene.ts, chained_scene.ts), drawn by tools alone.

/** A number along keys at `t`: one curve through them, level at a key it turns at or rests on, so that it never swings past one. */
export function along1(at: readonly number[], v: readonly number[], t: number): number {
  const n = at.length;
  if (t <= at[0]) return v[0];
  if (t >= at[n - 1]) return v[n - 1];
  let i = 0;
  while (i < n - 2 && t > at[i + 1]) i++;
  const slope = (j: number): number => {
    if (j === 0 || j === n - 1) return 0;
    const a = (v[j] - v[j - 1]) / (at[j] - at[j - 1]);
    const b = (v[j + 1] - v[j]) / (at[j + 1] - at[j]);
    if (a * b <= 0) return 0;
    return (2 * a * b) / (a + b);
  };
  const T = at[i + 1] - at[i];
  const u = (t - at[i]) / T;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v[i] + (u3 - 2 * u2 + u) * slope(i) * T + (-2 * u3 + 3 * u2) * v[i + 1] + (u3 - u2) * slope(i + 1) * T;
}
