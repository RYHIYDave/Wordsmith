// WHO LOOKS OUT OF THE PORTAL AT A FIFTH: godot/assets/portal/great<level>.solid, one for each, opened only when he is met (godot/scripts/portal_great.gd plays them).
//   npx tsx tools/godot_portal.ts greats          The pictures: tools/portal_great/<level>.png, each made by the painter that lies beside it.
//   A picture in colours is a byte a dot, 1 to 255 a row of its own `pal` (0 nothing); many of them lie on one sheet, each cut down to what it holds: `cells` [x, y, w, h, off x, off y], the offsets from
//   the wheel's middle. All but the hand (5, it comes out over the stones, and is leant here) lie as if the wheel stood square to one: the game leans them as the wheel leans, a dot down for every two across.
import { PNG } from './portal_png';
import { MOUTH, inMouth } from './portal_shared';

type RGBA = number[];
type Frame = { w: number; h: number; ox: number; oy: number; at: (x: number, y: number) => RGBA };
const DIR = 'tools/portal_great';
/** Pictures cut down, laid on one sheet, their colours in one row of at most `most` (what is rarest goes to what is nearest it). `own`: a dot that is no colour but a number the game knows. */
export function sheet(F: Frame[], most = 255, own: (c: RGBA) => number = () => 0, wide = 1024): { w: number; h: number; b: Buffer; pal: number[][]; cells: number[][] } {
  const seen = new Map<number, number>(), cut = F.map((f) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = f.at(x, y); if (!c[3]) continue; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (!own(c)) { const k = (c[0] << 16) | (c[1] << 8) | c[2]; seen.set(k, (seen.get(k) ?? 0) + 1); } } return x1 < 0 ? [0, 0, 1, 1] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1]; });
  const by = [...seen.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]), keep = by.slice(0, most), rgb = (k: number): number[] => [k >> 16, (k >> 8) & 255, k & 255], pal = keep.map(rgb), no = new Map<number, number>(); keep.forEach((k, i) => no.set(k, i + 1));
  const near = (k: number): number => { let n = no.get(k); if (n) return n; const c = rgb(k); let d = 1e9; pal.forEach((p, i) => { const e = 2 * (p[0] - c[0]) ** 2 + 4 * (p[1] - c[1]) ** 2 + 3 * (p[2] - c[2]) ** 2; if (e < d) { d = e; n = i + 1; } }); no.set(k, n!); return n!; };
  let x = 0, y = 0, high = 0; const at = cut.map(([, , w, h]) => { if (x + w > wide) { x = 0; y += high; high = 0; } const p = [x, y]; x += w; high = Math.max(high, h); return p; }), H = y + high, b = Buffer.alloc(wide * H);
  F.forEach((f, i) => { const [cx, cy, w, h] = cut[i]; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) { const c = f.at(cx + u, cy + v); if (c[3]) b[(at[i][1] + v) * wide + at[i][0] + u] = own(c) || near((c[0] << 16) | (c[1] << 8) | c[2]); } });
  if (by.length > most) console.log('  colours', by.length, 'brought down to', most);
  return { w: wide, h: H, b, pal, cells: cut.map(([cx, cy, w, h], i) => [at[i][0], at[i][1], w, h, F[i].ox + cx, F[i].oy + cy]) };
}
/** Parts of a picture, each `w` by `h`, one after another (left to right, then down), their middles the wheel's. */
const parts = (file: string, w: number, h: number, from = 0, n = 999): Frame[] => { const i = PNG.read(`${DIR}/${file}.png`), cols = Math.floor(i.w / w), all = cols * Math.floor(i.h / h); return Array.from({ length: Math.min(n, all - from) }, (_, k) => { const X = ((k + from) % cols) * w, Y = Math.floor((k + from) / cols) * h; return { w, h, ox: -w / 2, oy: -h / 2, at: (x, y) => i.at(X + x, Y + y) }; }); };
/** One part as it is, `n` bytes a dot. */
const raw = (f: Frame, n: number): Buffer => { const b = Buffer.alloc(f.w * f.h * n); for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const c = f.at(x, y); if (c[3]) for (let k = 0; k < n; k++) b[(y * f.w + x) * n + k] = c[k]; } return b; };
const pic = (key: string, s: { w: number; h: number; b: Buffer }): { key: string; x: number; y: number; w: number; h: number; b: Buffer } => ({ key, x: 0, y: 0, w: s.w, h: s.h, b: s.b });
const plain = (key: string, f: Frame, n: number): ReturnType<typeof pic> => ({ key, x: f.ox, y: f.oy, w: f.w, h: f.h, b: raw(f, n) });

export async function bake(pack: (file: string, more: object, pics: any[]) => void): Promise<void> {
  {
    // 5, THE HAND: leant as the wheel leans; what of it is still behind the stones is seen only inside the light
    const S = 264, F = parts('5', S, S).map((f): Frame => ({ ...f, h: S + 160, oy: f.oy - 80, at: (x, y) => { const v = y - 80 - Math.floor((x - S / 2) / 2); if (v < 0 || v >= S) return [0, 0, 0, 0]; const c = f.at(x, v); return c[3] === 128 && !inMouth(x - S / 2, y - 80 - S / 2) ? [0, 0, 0, 0] : c; } }));
    const s = sheet(F, 255, undefined, 2048); pack('great5', { pal: s.pal, cells: s.cells }, [pic('hand', s)]);
  }
  { const F = parts('10', 150, 240), s = sheet(F.slice(0, 2)); pack('great10', { pal: s.pal, cells: s.cells }, [pic('lids', s), plain('ball', F[2], 1)]); }
  { const F = parts('15', 144, 160), s = sheet(F.slice(3, 7)); pack('great15', { pal: s.pal, cells: s.cells }, [plain('one', F[0], 2), plain('two', F[1], 2), plain('off', F[2], 2), pic('brush', s), plain('drop', { ...F[7], w: 40, h: 60, at: (x, y) => F[7].at(x + 52, y) }, 2)]); }
  { const s = sheet(parts('20', 120, 150), 239, (c) => (c[3] >= 100 && c[3] < 120 ? 240 + c[3] - 100 : 0)); pack('great20', { pal: s.pal, cells: s.cells }, [pic('moth', s)]); }
  { const F = parts('25', 144, 160), s = sheet(F.slice(1)); pack('great25', { pal: s.pal, cells: s.cells }, [plain('rune', { ...F[0], at: (x, y) => F[0].at(x, y) }, 4), pic('hand', s)]); }
  void MOUTH;
}
