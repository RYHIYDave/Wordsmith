// THE HARBOUR BRUTE'S HANDS, MEASURED (heroes6, 18 Dec 2026; the art rulebook's Movement 10 and the dispatcher's ruling on
// hands at a hero's size: at least 4 by 4 game pixels a hand): over every frame of a film, each hand's drawn size (its pixels'
// box, wrist to knuckles), the smallest, and how many pixels of it show.
//   npx tsx tools/heroes6_cannoneer_hands.ts [idle,walk,run]
import { BRUTE_CANVAS, sculptBrute } from '../src/dev/heroes6/sculpt_cannoneer';
import { IDLE_LONG, RUN, WALK, idleAt, runAt, walkAt } from '../src/dev/heroes6/cannoneer_moves';
import { draw } from '../src/dev/sculpt';

const HAND = new Set(['fist', 'fingers', 'knuckle', 'thumb', 'palm', 'nail']);
export function handsOf(hold: Parameters<typeof sculptBrute>[0], turn: number): Record<'L' | 'R', { w: number; h: number; n: number; x: number; y: number }> {
  const fig = sculptBrute(hold, turn);
  const W = BRUTE_CANVAS.w;
  const box: Record<string, number[]> = { L: [1e9, 1e9, -1, -1, 0], R: [1e9, 1e9, -1, -1, 0] };
  fig.sc.mats.forEach((m) => {
    const was = m.paint;
    m.paint = (h) => {
      const side = h.prim.piece === 'armL' ? 'L' : h.prim.piece === 'armR' ? 'R' : null;
      if (side && HAND.has(h.prim.tag ?? '')) {
        const b = box[side];
        b[0] = Math.min(b[0], h.x); b[1] = Math.min(b[1], h.y); b[2] = Math.max(b[2], h.x); b[3] = Math.max(b[3], h.y); b[4]++;
      }
      return was ? was(h) : null;
    };
  });
  draw(fig.sc, 'front', BRUTE_CANVAS.ax, BRUTE_CANVAS.ay, BRUTE_CANVAS, undefined, null);
  void W;
  const out = (b: number[]) => (b[4] ? { w: b[2] - b[0] + 1, h: b[3] - b[1] + 1, n: b[4], x: b[0], y: b[1] } : { w: 0, h: 0, n: 0, x: 0, y: 0 });
  return { L: out(box.L), R: out(box.R) };
}

if (process.argv[1]?.endsWith('heroes6_cannoneer_hands.ts')) {
  const FILMS = { idle: [IDLE_LONG, idleAt], walk: [WALK.long, walkAt], run: [RUN.long, runAt] } as const;
  for (const name of (process.argv[2] ?? 'idle,walk,run').split(',')) {
    const [n, at] = FILMS[name as keyof typeof FILMS];
    for (const [view, turn] of [['front', 0], ['back', 90]] as const) {
      const worst: Record<string, { w: number; h: number; n: number; f: number }> = {};
      for (let f = 0; f < n; f++) {
        const h = handsOf(at(f).hold, turn);
        for (const s of ['L', 'R'] as const) if (!worst[s] || h[s].n < worst[s].n) worst[s] = { ...h[s], f };
      }
      console.log(`${name} ${view}: left hand smallest ${worst.L.w}x${worst.L.h} (${worst.L.n} px seen, frame ${worst.L.f}); right hand smallest ${worst.R.w}x${worst.R.h} (${worst.R.n} px seen, frame ${worst.R.f})`);
    }
  }
}
