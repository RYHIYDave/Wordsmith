// THE CLUB'S HEAD AND HIS HEAD, EVERY FRAME, FROM HIS FOUR SIDES (the main chat's fact 7 and ruling 4 of 19 Dec 2026: nothing at or
// beside his face or head from any side; the slam's heave taken up at his right side). For each frame of a list, in each painted
// side, how far the middle of the club's head is drawn from the middle of his eyes (sheet px, two to a game px); closer than
// NEAR (22: the club's head's own half-width, 9, and his head's, 13) is counted as the club's head across his head.
//   npx esbuild tools/guardian_head_clear.ts --bundle --platform=node --format=esm --outfile=<tmp>.mjs && node <tmp>.mjs <list> [k]
// (`list`: swing, attack (the slam), ...; `k`: the swing's strength)
import { GD_CLIPS, gdSwing, poseAt } from '../src/art/brute2_moves';
import { BR_SIDES } from '../src/art/brute2_art';
import { clubHead, sculptBrute } from '../src/art/brute2_sculpt';

const NEAR = 22;
const list = process.argv[2] ?? 'swing';
const k = Number(process.argv[3] ?? '1');
const c = list === 'swing' ? gdSwing(k) : GD_CLIPS[list];
const n = c.loop ? Math.round(c.long * c.fps) : c.frames;
const across: string[] = [];
const rows: string[] = [];
for (let i = 0; i < n; i++) {
  const q = poseAt(c, i / c.fps);
  if (q.dropped || q.fall) continue;
  const ds = BR_SIDES.map((s) => {
    const d = sculptBrute('front', q, 45 + s.turn);
    const h = d.at(clubHead(q));
    const e = d.eyes.map((x) => d.at(x));
    return Math.hypot(h[0] - (e[0][0] + e[1][0]) / 2, h[1] - (e[0][1] + e[1][1]) / 2);
  });
  rows.push(`${i}: ${ds.map((v) => v.toFixed(0)).join(' ')}`);
  ds.forEach((v, s) => { if (v < NEAR) across.push(`frame ${i} side ${s} (${BR_SIDES[s].name}): ${v.toFixed(0)} px`); });
}
console.log(rows.join('\n'));
console.log(`${list}${list === 'swing' ? ` at strength ${k}` : ''}: the club's head across his head (closer than ${NEAR} sheet px to his eyes) on ${new Set(across.map((a) => a.split(' side')[0])).size} frames${across.length ? ': ' + across.join('; ') : ''}`);
