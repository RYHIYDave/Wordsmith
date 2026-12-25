// THE WARPED WORDSMITH'S OWN SIGNS: a few strokes each (x to the right, y up, -1 to 1), burnt into his staff, his boar's iron, the stone at his belt; and what he comes apart into. HIS GREAT RUNE is
// `word`: an upright stem with two short arms that slant down to the right, one under the other (the old sign for the spoken word). Never a sign with arms to both sides of an upright, never a bolt
// with a bar across it, never a cross in a ring: those are badges of the far right in real life.
export type Stroke = readonly [number, number, number, number];
export const SIGNS: Record<string, readonly Stroke[]> = {
  word: [[-0.3, -1, -0.3, 1], [-0.3, 0.98, 0.55, 0.45], [-0.3, 0.36, 0.55, -0.17]],
  gate: [[-0.5, -1, -0.5, 1], [-0.5, 1, 0.5, 0.4], [0.5, 0.4, 0.5, -1]],
  torch: [[0.45, 1, -0.4, 0], [-0.4, 0, 0.45, -1]],
  water: [[-0.25, -1, -0.25, 1], [-0.25, 1, 0.5, 0.35]],
  thorn: [[-0.3, -1, -0.3, 1], [-0.3, 0.55, 0.45, 0.05], [0.45, 0.05, -0.3, -0.45]],
  horse: [[-0.6, -1, -0.6, 1], [0.6, -1, 0.6, 1], [-0.6, 1, 0, 0.35], [0, 0.35, 0.6, 1]],
};
export const SIGN_NAMES = Object.keys(SIGNS);
