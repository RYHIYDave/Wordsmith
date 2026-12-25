// THE DISCUS AND THE ROLL as small films, at the true speed, on a floor of the game, from two sides (above and below each other).
//   npx tsx tools/heroes6_gladiator_film.ts <a picture of a bare floor, raw rgb 316x146> <out.mp4> <discus|roll|taps>
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { shieldAlone } from '../src/art/heroes6/gladiator';
import type { GSide } from '../src/art/heroes6/gladiator';
import { MOVES } from '../src/art/heroes6/gladiator_moves';
import { Board, shot } from './heroes6_gladiator_lib';
import type { Img } from './heroes6_gladiator_lib';
import { flight, sand } from './heroes6_gladiator_scene';
const [plate, out, what] = process.argv.slice(2), W = 316, H = 146, raw = readFileSync(plate);
type Show = { mv: string; f: number; sweeps?: readonly (readonly ['R' | 'L' | 'S', number])[]; dust?: number; fly?: number; along?: number; fire?: number };
const list: Show[] = [], add = (mv: string, n: number, o: (i: number) => Partial<Show> = () => ({}), from = 0): void => { for (let i = 0; i < n; i++) { const m = MOVES[mv]; list.push({ mv, f: m.loop ? (from + i) % m.n : Math.min(from + i, m.n), ...o(i) }); } };
if (what === 'discus') for (let turn = 0; turn < 2; turn++) {
  add('stand', 12);
  add('big_in', 8);
  add('big_1', 16, () => ({ sweeps: [['S', 3]], dust: 0.25, fire: 0.33 }));
  add('big_2', 32, () => ({ sweeps: [['S', 4], ['R', 1.5]], dust: 0.55, fire: 0.66 }));
  add('big_3', 24, () => ({ sweeps: [['S', 3], ['R', 2]], dust: 1, fire: 1 }));
  add('big_go', 20, (i) => ({ fire: 1, sweeps: i < 10 ? [['S', i < 8 ? 3 : 0], ['R', 2.4]] : [], dust: i < 9 ? 1 : Math.max(0, 1 - (i - 8) / 5), fly: i >= 8 ? i - 7 : 0 }));
  add('big_wait', 12, (i) => ({ fly: i + 13 }));
  add('big_end', 14, (i) => ({ fly: i < 4 ? i + 25 : 0 }));
  add('stand', 14);
} else if (what === 'roll') for (let turn = 0; turn < 4; turn++) {
  add('stand', 14, () => ({ along: 0 }));
  add('roll', 13, (i) => ({ along: Math.min(1, i / 9), dust: i > 1 && i < 11 ? 0.4 : 0 }));
  add('stand', 14, () => ({ along: 1 }));
} else for (let turn = 0; turn < 3; turn++) {
  add('stand', 10);
  add('tap1', 15, (i) => ({ sweeps: i > 4 && i < 8 ? [['R', 1.2]] : [], dust: i > 4 && i < 9 ? 0.3 : 0 }));
  add('tap2', 16, (i) => ({ sweeps: i > 4 && i < 9 ? [['S', 2]] : [] }));
  add('tap3', 22, (i) => ({ sweeps: i > 6 && i < 12 ? [['R', 2.6]] : [], dust: i > 5 && i < 12 ? 0.4 : 0 }));
}
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H * 2}`, '-r', '30', '-i', '-', '-vf', `scale=${W * 4}:${H * 8}:flags=neighbor`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const WAY: Record<string, readonly [number, number]> = { front: [32, 16], side: [45.3, 0], frontL: [-32, 16] }, SIDES: GSide[] = what === 'roll' ? ['side', 'front'] : ['side', 'frontL'];
const seen = new Map<string, Img>();
for (const s of list) {
  const b = new Board(W, H * 2);
  SIDES.forEach((side, row) => {
    const p = new Board(W, H);
    for (let i = 0; i < W * H; i++) { p.d[i * 4] = raw[i * 3]; p.d[i * 4 + 1] = raw[i * 3 + 1]; p.d[i * 4 + 2] = raw[i * 3 + 2]; }
    const [wx, wy] = WAY[side], run = what === 'roll' ? ((s.along ?? 0) - 0.5) * 3 : 0, X = Math.round((what === 'discus' ? (side === 'side' ? 90 : 230) : 158) + wx * run), Y = Math.round((side === 'side' ? 104 : 86) + wy * run);
    for (let y = -7; y <= 7; y++) for (let x = -15; x <= 15; x++) if ((x / 15) ** 2 + (y / 7) ** 2 < 1) { const i = ((Y + y) * W + X + x) * 4; if (i > 0 && i < p.d.length) for (let c = 0; c < 3; c++) p.d[i + c] *= 0.55; }
    if (s.dust) { const n = Math.round(60 * s.dust), d = sand(260, 160, 130, 90, what === 'discus' && s.mv !== 'big_go' ? 0 : Math.atan2(-wy, -wx), what === 'discus' && s.mv !== 'big_go' ? 6.3 : 1.4, 40 + 55 * s.dust, n, 10 + Math.floor(s.f / 2) * 7, 0.35); p.lay(d, X - 130, Y - 90); }
    const key = `${s.mv}|${s.f}|${side}|${s.fire ?? 0}|${JSON.stringify(s.sweeps ?? [])}`;
    let q = seen.get(key);
    if (!q) { let m = MOVES[s.mv]; if (s.fire) m = { ...m, keys: m.keys.map((k) => ({ ...k, p: { ...k.p, fire: s.fire } })) }; q = shot(m, s.f, side, {}, undefined as unknown as null, s.sweeps ?? []); seen.set(key, q); }
    p.lay(q, X - 104, Y - 134);
    if (s.fly) {
      // (out in 14 pictures, back in 15)
      const u = s.fly <= 14 ? s.fly / 14 : 1 - (s.fly - 14) / 15, far = 4.2, at = (v: number): readonly [number, number] => [X + wx * (0.9 + far * Math.max(0, v)), Y + wy * (0.9 + far * Math.max(0, v)) - 30 - 6 * Math.sin(Math.PI * v)], back = s.fly <= 14 ? -0.22 : 0.22;
      const [x, y] = at(u), [x0, y0] = at(Math.max(0, Math.min(1, u + back))), fl = flight(W, H, 0, 0, [[x0, y0], [x, y]], 1, s.fly, false);
      p.lay(fl.px, 0, 0);
      p.lay(shieldAlone([0.22 * Math.cos(s.fly), 0.22 * Math.sin(s.fly), 0.95], s.fly * 0.21), Math.round(x) - 30, Math.round(y) - 30);
    }
    b.lay(p, 0, row * H);
  });
  ff.stdin.write(Buffer.from(b.d.buffer, b.d.byteOffset, b.d.byteLength));
}
ff.stdin.end();
ff.on('close', () => console.log(out, list.length, 'pictures', (list.length / 30).toFixed(1), 's'));
