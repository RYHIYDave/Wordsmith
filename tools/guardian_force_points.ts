// THE RED TROLL'S FORCE CARDS' POINTS, FROM THE SCULPT (docs/art/ATTACK_STANDARD.md 4.4): his swing at its three strengths,
// frame by frame, in the card's view (four painted sides: facing you, turned right), in game px (the sheets are baked at
// twice the game's size), through the same projection that paints him (sculptBrute's `at`):
// - the weapon point: the middle of his club's head (clubHead);
// - the chest point: the middle of his chest (his chest's own frame, 44 up his trunk, 4 before his spine);
// - H: his standing height, the first frame of his stand, from the lowest pixel of his feet to the top of his skull, the club
//   left out (painted bare with the club let go far off; the skull's top read in the columns of his eyes, so that the spiked
//   plate on his shoulder is left out);
// - the target: dead ahead of him at the reach where his club's head lands, at the struck one's chest (a hero of 38 game px,
//   his chest at 0.6 of it).
// Writes docs/art/attacks/guardian/swing/force.json. `replaces`: today's live red troll, carded by hand from his frames (no
// sculpt: his old drawing is flat), in CHECKS.md.
import fs from 'node:fs';
import { BR_BARE, BR_FX_OFF, brPainted } from '../src/art/brute2_art';
import { GD_CLIPS, GD_STRENGTH, gdSwing, poseAt } from '../src/art/brute2_moves';
import { GUARD_K, clubHead, sculptBrute, segsOf } from '../src/art/brute2_sculpt';

const OUT = 'docs/art/attacks/guardian/swing/force.json';
const YAW = 45; // (side 0: facing you, turned right)
const FX = 190;
const FY = 230;
const game = (p: readonly number[]): [number, number] => [Math.round(((p[0] - FX) / 2) * 10) / 10, Math.round(((p[1] - FY) / 2) * 10) / 10];
const STRUCK = 38;

// (his height: bare, the club let go far off; the skull's top in the columns of his eyes)
BR_BARE.on = true;
const idle = GD_CLIPS.idle;
const q0 = poseAt(idle, 0);
const d0 = sculptBrute('front', { ...q0, dropped: { end: [400, 0, 2], dir: [1, 0, 0] } }, YAW);
const px = d0.px as unknown as { w: number; h: number; d: Uint8ClampedArray };
const ex = d0.eyes.map((e) => d0.at(e)[0]);
const x0 = Math.round(Math.min(...ex)) - 4;
const x1 = Math.round(Math.max(...ex)) + 4;
let top = 1e9;
let low = -1e9;
for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) {
  if (!px.d[(y * px.w + x) * 4 + 3]) continue;
  low = Math.max(low, y);
  if (x >= x0 && x <= x1) top = Math.min(top, y);
}
const H = Math.round(((low - top + 1) / 2) * 10) / 10;
BR_BARE.on = false;

// THE SHOW, MEASURED ON THE DRAWN FRAMES (4.5), in the card's view (side 0): each effect's own pixels are the ones that change
// when it alone is left out (BR_FX_OFF); its size is the widest span across them (the farthest two of its pixels), on the frame
// where it is biggest, in game px.
type Px = { w: number; h: number; d: Uint8ClampedArray };
const span = (pts: number[][]): number => {
  // (the farthest two: over the points of their outline's hull)
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: number[][] = [];
  const hi: number[][] = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  const hull = lo.concat(hi);
  let m = 0;
  for (const a of hull) for (const b of hull) m = Math.max(m, Math.hypot(a[0] - b[0], a[1] - b[1]));
  return m;
};
const fxSpan = (kind: string, n: number): { size: number; frame: number } => {
  let best = { size: 0, frame: -1 };
  for (let i = 0; i < n; i++) {
    BR_FX_OFF.kind = '';
    const full = brPainted('swing', i, 0, 'guard').px as unknown as Px;
    BR_FX_OFF.kind = kind;
    const off = brPainted('swing', i, 0, 'guard').px as unknown as Px;
    BR_FX_OFF.kind = '';
    const pts: number[][] = [];
    for (let j = 0; j < full.w * full.h; j++) {
      let diff = false;
      for (let q = 0; q < 4 && !diff; q++) diff = full.d[j * 4 + q] !== off.d[j * 4 + q];
      if (diff) pts.push([j % full.w, Math.floor(j / full.w)]);
    }
    const size = pts.length > 1 ? Math.round((span(pts) / 2) * 10) / 10 : 0;
    if (size > best.size) best = { size, frame: i };
  }
  return best;
};
// THE GAME'S ANSWER (4.5), read from the game: the force check's log (godot/scripts/check_guardian2.gd, its FORCE lines for the
// swing, GUARDIAN_REDRAW on), and the lines of code that set them (act1/brute2.gd FORCE; hero.gd hurt_by's flash). Strength 1
// and its strengths 2 and 3 are in the game (SWING_STRENGTH, read by the check at each).
type Answer = { hold: number; kick: number; thrown: number; flash: boolean };
const GAME = JSON.parse(fs.readFileSync('docs/art/attacks/guardian/swing/game.json', 'utf8')) as Answer & { strengths: Record<string, Answer> };
const answer = (k: number): Answer => { const a = k === 1 ? GAME : GAME.strengths[String(k)]; return { hold: a.hold, kick: a.kick, thrown: a.thrown, flash: a.flash }; };

const REPLACES = { windupTravel: 0.97, strikeTravel: 0.98, followTravel: 1.41, smear: 1.17, burst: 0, hold: 0, kick: 5, thrownOfStruck: 0 };
const out = [];
for (const k of [1, 2, 3]) {
  GD_STRENGTH.k = k;
  const c = gdSwing(k);
  const W: [number, number][] = [];
  const C: [number, number][] = [];
  for (let i = 0; i < c.frames; i++) {
    const q = poseAt(c, i / c.fps);
    const d = sculptBrute('front', q, YAW);
    W.push(game(d.at(clubHead(q))));
    C.push(game(d.at(segsOf(q).chest([4, 0, 44]))));
  }
  const sm = fxSpan('smear', c.frames);
  const bu = fxSpan('burst', c.frames);
  const [, T1] = (c.strikes ?? [[0.53, 0.6]])[0];
  const contact = Math.round(T1 * c.fps);
  const qc = poseAt(c, T1);
  const dc = sculptBrute('front', qc, YAW);
  const h = clubHead(qc);
  // (the struck one's chest: 0.6 of 38 game px over the floor, in his own lengths: 2 sheet px a game px, GUARD_K sheet px a length)
  const target = game(dc.at([h[0], 0, (0.6 * STRUCK * 2) / GUARD_K]));
  out.push({
    move: `the Guardian (the red troll, redrawn), his swing, strength ${k}`,
    class: 'BOSS',
    made: 'redrawn',
    view: 'facing you, turned right',
    points: 'from the sculpt: tools/guardian_force_points.ts',
    H,
    struckH: STRUCK,
    gameHitFrame: 18,
    beats: { start: 0, top: 16, contact, followEnd: 24, end: c.frames - 1 },
    endsOn: 'through',
    weapon: W,
    chest: C,
    target,
    fx: { smear: sm.size, burst: bu.size, ...answer(k) },
    fxFrames: { smear: sm.frame, burst: bu.frame },
    replaces: REPLACES,
  });
}
GD_STRENGTH.k = 1;
fs.mkdirSync('docs/art/attacks/guardian/swing', { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(`H ${H} game px (skull top ${top}, feet ${low}); wrote ${OUT}`);
