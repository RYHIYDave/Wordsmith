// THE WARDEN'S ENTRANCE, HIS POSES PAINTED (src/art/warden2_key.ts):   npx tsx tools/warden2_poses.ts <folder> [pose ...]
//   <folder>/<pose>.png (his whole canvas, his floor point at 280, 330) and poses.json: where his lights and the lock are in it
import { mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { Px } from '../src/engine/px';
import { KEY_POSES, LOCK } from '../src/art/warden2_key';
import { WD_CANVAS, sculptWarden } from '../src/art/warden2_sculpt';
import { paintWarden } from '../src/art/warden_anew';

(Px.prototype as unknown as { toCanvas: (this: Px) => unknown }).toCanvas = function (this: Px): unknown { return this; };
const dir = process.argv[2];
mkdirSync(dir, { recursive: true });
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b: Buffer): number => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t: string, d: Buffer): Buffer => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const b = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
const png = (w: number, h: number, d: Uint8ClampedArray): Buffer => {
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
};
const only = process.argv.slice(3);
const told: Record<string, unknown> = {};
// (WD_YAW: the same, turned so)
const YAW = process.env.WD_YAW === undefined ? null : Number(process.env.WD_YAW);
for (const [name, K] of Object.entries(KEY_POSES)) {
  const d = sculptWarden(K.pose, YAW ?? K.yaw);
  const off = ([1, -1] as const).map((s) => Math.hypot(...d.joints.arm[s].fist.map((v, i) => v - d.joints.arm[s].want[i])).toFixed(1));
  const p = (v: readonly number[]): number[] => d.at(v as [number, number, number]).map((n) => Math.round(n));
  told[name] = { w: WD_CANVAS.w, h: WD_CANVAS.h, ax: WD_CANVAS.ax, ay: WD_CANVAS.ay, lock: p(LOCK), eyes: d.eyes.map((e) => p(e)), rune: p(d.rune), head: p(d.joints.head.at([10, 0, 104])), chest: p(d.joints.chest.at([10, 0, 74])), great: p(d.great) };
  // (WD_ANEW=1: painted anew, art/warden_anew.ts)
  const px = process.env.WD_ANEW === '1' ? paintWarden(K.pose, YAW ?? K.yaw).px : d.px;
  if (!only.length || only.includes(name)) writeFileSync(`${dir}/${name}.png`, png(px.w, px.h, px.d));
  console.log(name, 'his fists off what they hold by', off.join(' and '));
}
writeFileSync(`${dir}/poses.json`, JSON.stringify(told));
