// THE KING OF THE OPEN DUNES (src/art/sandking.ts): his look painted to raw panels (RGBA) for tools/sandking_sheet.py, which lays the
// sand, the hero and the captions.   npx tsx tools/sandking_look.ts <out dir> [panel ...]
import { mkdirSync, writeFileSync } from 'node:fs';
import { SK_CANVAS, SK_STAND, paintSandking, skStage, skSting, skTail } from '../src/art/sandking';
import { SK_LOOK } from '../src/art/sandking_look';
import type { MoreSide } from '../src/art/sides_more';

const out = process.argv[2];
const only = process.argv.slice(3);
mkdirSync(out, { recursive: true });
const meta: Record<string, unknown> = {};
for (const [name, side, pose, him] of SK_LOOK) {
  if (only.length && !only.includes(name)) continue;
  const f = paintSandking(pose, side as MoreSide, SK_CANVAS, him);
  writeFileSync(`${out}/${name}.raw`, f.px.d);
  const st = skStage(side as MoreSide);
  const at = (p: readonly [number, number, number]): number[] => st.at(p as never).slice(0, 2).map((v) => Math.round(v));
  const T = skTail(pose);
  let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0;
  for (let y = 0; y < SK_CANVAS.h; y++) for (let x = 0; x < SK_CANVAS.w; x++) if (f.px.d[(y * SK_CANVAS.w + x) * 4 + 3] > 0) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  meta[name] = { side, him, bones: f.bones.map((b) => [...at([b.a[0], b.a[1], 0]), ...at([b.b[0], b.b[1], 0]), b.r, Math.max(b.a[2], b.b[2])]), lights: f.lights, feet: pose.feet.map((p) => at(p)), body: at([pose.x, pose.y, 0]), tail: T.pts.map((p) => at([p[0], p[1], 0])), tip: skSting(pose).tip.map((v) => Math.round(v)), ahead: [60, 120, 180, 240].map((x) => at([x, 0, 0])), fx: at([100, 0, 0]), fy: at([0, 100, 0]), box: [x0, y0, x1, y1] };
  // what runs through what: limbs as rods, any two that are not joined
  const kin = (p: string): string => p.replace(/^(crusher|spear).*/, '$1').replace(/^sting/, 'tail');
  const bad = new Map<string, number>();
  const B = f.bones;
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j];
    const ka = kin(a.part), kb = kin(b.part);
    if (ka === kb || (ka === 'body' && !/tail|sting/.test(b.part)) || (ka.startsWith('took') && kb.startsWith('took'))) continue;
    for (let u = 0; u <= 8; u++) for (let v = 0; v <= 8; v++) {
      const d = Math.hypot(...[0, 1, 2].map((q) => a.a[q] + (a.b[q] - a.a[q]) * (u / 8) - b.a[q] - (b.b[q] - b.a[q]) * (v / 8))) - a.r - b.r;
      if (d < 0 && !(ka === 'body' && u + v >= 0 && a.a[0] * 0 === 0 && B.indexOf(b) === B.findIndex((q) => q.part === 'tail'))) bad.set(`${ka}/${kb}`, Math.min(bad.get(`${ka}/${kb}`) ?? 0, d));
    }
  }
  console.log(name, side, 'box', x1 - x0, 'x', y1 - y0, 'tip', skSting(pose).tip.map((v) => Math.round(v)).join(','), him ? 'through: ' + ([...bad].map(([k, d]) => `${k} ${d.toFixed(1)}`).join('; ') || 'nothing') : '');
}
writeFileSync(`${out}/meta.json`, JSON.stringify(meta));
