// HIS FACE AND WHAT LIES OVER IT, EVERY FRAME, FROM HIS FOUR SIDES (the main chat's fact 7 and its look at the slam of bbe99dd95,
// 19 Dec 2026: from the first lift to the strike, from both front sides, no fist, forearm, bracer, club shaft or club head over his
// brow, either eye, his nose, mouth or tusks).
//
//   npx esbuild tools/guardian_head_clear.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs
//   node <tmp>.mjs <list> [k] [from-to]       (list: attack (the slam), swing, ...; k: the swing's strength; frames, all if left out)
//
// For each frame and painted side, each part is drawn ALONE where it is (brute2_sculpt.ts BR_ONLY), with the eye's depth of every
// pixel, and so is HIS FACE: his head's own parts (the head, the jaw, the eyes, the maw, the nose, the teeth, the tusks; not the
// ears) from the top of his brow down (the brow drawn alone gives its top row). A part lies OVER HIS FACE where its pixels and his
// face's overlap on the sheet and the part is nearer the eye there than his face is; counted when 3 pixels or more do. The parts:
// each fist (hand, fingers, thumb), each forearm (elbow to wrist, its leather wrap and its iron bracer), the club's shaft and the
// club's head (the club's pixels within 10 sheet px of where the middle of its head is drawn, and the rest of it).
import { GD_CLIPS, gdSwing, poseAt } from '../src/art/brute2_moves';
import { BR_SIDES } from '../src/art/brute2_art';
import { BR_ONLY, clubHead, sculptBrute } from '../src/art/brute2_sculpt';
import type { BrPose } from '../src/art/brute2_sculpt';

type Shot = { w: number; h: number; z: Float32Array; a: Uint8ClampedArray };
const list = process.argv[2] ?? 'attack';
const k = Number(process.argv[3] ?? '1');
const span = process.argv[4];
const c = list === 'swing' ? gdSwing(k) : GD_CLIPS[list];
const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
const [f0, f1] = span ? span.split('-').map(Number) : [0, n - 1];
const FACE = /^(head|jaw|eye|maw|nostril|teeth|teethS|tusk|lip)$/;
const PARTS: Record<string, (piece: string) => boolean> = {
  'right fist': (p) => /^(hand|finger|thumb)R/.test(p),
  'left fist': (p) => /^(hand|finger|thumb)L/.test(p),
  'right forearm': (p) => /^(fore|wrap)R/.test(p),
  'left forearm': (p) => /^(fore|wrap)L/.test(p),
  club: (p) => p === 'club' || p === 'band' || p === 'spike',
};
const HEAD_R = 10;
const MIN = 3;

function shot(q: BrPose, yaw: number, keep: (piece: string, tag?: string) => boolean): Shot & { at: (p: number[]) => [number, number] } {
  BR_ONLY.keep = keep;
  const d = sculptBrute('front', q, yaw);
  BR_ONLY.keep = null;
  const px = d.px as unknown as { w: number; h: number; d: Uint8ClampedArray };
  const z = (d as unknown as { z: Float32Array }).z;
  return { w: px.w, h: px.h, z, a: px.d, at: (p) => d.at(p as [number, number, number]) };
}
const has = (s: Shot, i: number): boolean => s.a[i * 4 + 3] > 0 && s.z[i] > -Infinity;

const found: Record<number, Record<string, number[]>> = { 0: {}, 1: {}, 2: {}, 3: {} };
const lines: string[] = [];
for (let i = f0; i <= f1; i++) {
  const q = poseAt(c, i / c.fps);
  if (q.dropped || q.fall) continue;
  const row: string[] = [];
  BR_SIDES.forEach((side, v) => {
    const yaw = 45 + side.turn;
    const face = shot(q, yaw, (p) => FACE.test(p));
    const brow = shot(q, yaw, (p, t) => p === 'head' && t === 'brow');
    let browTop = Infinity;
    for (let j = 0; j < brow.w * brow.h; j++) if (has(brow, j)) browTop = Math.min(browTop, Math.floor(j / brow.w));
    const over: string[] = [];
    for (const [name, keep] of Object.entries(PARTS)) {
      const s = shot(q, yaw, (p) => keep(p));
      const parts: [string, (j: number) => boolean][] = name === 'club'
        ? (() => {
            const h = s.at(clubHead(q));
            const near = (j: number): boolean => Math.hypot((j % s.w) - h[0], Math.floor(j / s.w) - h[1]) <= HEAD_R;
            return [["the club's head", near], ["the club's shaft", (j: number) => !near(j)]] as [string, (j: number) => boolean][];
          })()
        : [[name, () => true]];
      for (const [pn, sel] of parts) {
        let m = 0;
        for (let j = 0; j < s.w * s.h; j++) {
          if (!has(s, j) || !sel(j) || !has(face, j) || Math.floor(j / s.w) < browTop) continue;
          if (s.z[j] > face.z[j]) m++;
        }
        if (m >= MIN) {
          over.push(`${pn} ${m}`);
          (found[v][pn] ??= []).push(i);
        }
      }
    }
    row.push(`${v}: ${over.length ? over.join(', ') : '-'}`);
  });
  lines.push(`frame ${i}  ${row.join(' | ')}`);
}
console.log(lines.join('\n'));
const what = list === 'swing' ? `the swing at strength ${k}` : list === 'attack' ? 'the slam' : list;
for (let v = 0; v < 4; v++) {
  const frames = new Set(Object.values(found[v]).flat());
  console.log(`${what}, side ${v} (${BR_SIDES[v].name}): his face covered on ${frames.size} frames${frames.size ? ` (${[...frames].sort((a, b) => a - b).join(', ')})` : ''}; ${Object.entries(found[v]).map(([p, fr]) => `${p}: ${fr.join(', ')}`).join('; ') || 'nothing over it'}`);
}
