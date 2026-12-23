// THE WARDEN DRAWN ANEW, MEASURED (art/warden2_sculpt.ts): at each of his looks, whether anything of him goes through anything else,
// whether each foot and the maul stand on the floor and each fist is where it is told, by the solids themselves.
// and every frame of every move he has so far (art/warden2_moves.ts), or of the moves named: only the frames at fault are told.
// (his armour as it comes apart is left out: it falls on itself.)
//   WD_FRAMES=15,16: only those pictures of them
//   npx tsx tools/warden2_clear.ts [looks|idle|walk|swing ..]
import { sculptWarden } from '../src/art/warden2_sculpt';
import { WD_LOOKS } from '../src/art/warden2_looks';
import { KEY_MOVES, KEY_POSES } from '../src/art/warden2_key';
import { WD_BARE } from '../src/art/warden2_moves';
import { ALL_MOVES as WD_MOVES } from '../src/art/warden2_holds';
import { primDist, primLow } from '../src/dev/sculpt';
import type { Prim } from '../src/dev/sculpt';
import type { V3 } from '../src/art/skeleton';
// (WD_YAW: seen from that many degrees round; only the fan of iron in his fist goes by it, its broad side to the eye)
const YAW = Number(process.env.WD_YAW ?? 0);

/** Points on or in a solid: enough of them that nothing the width of a finger is missed. */
function points(p: Prim): V3[] {
  const out: V3[] = [];
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  if (p.k === 'cone') for (let i = 0; i <= 6; i++) out.push(mix(p.a, p.b, i / 6));
  else if (p.k === 'tri') for (let i = 0; i <= 5; i++) for (let j = 0; i + j <= 5; j++) out.push(mix(mix(p.a, p.b, i / 5), p.c, j / 5));
  else for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) {
    if (p.k === 'ell' && i * i + j * j + k * k > 16) continue;
    out.push([0, 1, 2].map((n) => p.c[n] + (p.axes[0][n] * i + p.axes[1][n] * j + p.axes[2][n] * k) / 4) as unknown as V3);
  }
  return out.filter((q) => primDist(p, q) < 0.05 && q[2] >= 0);
}
/** A ball round a solid: nothing of it is nearer a point than that ball is. */
function ball(p: Prim): readonly [V3, number] {
  const far = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  if (p.k === 'cone') { const c: V3 = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2]; return [c, far(p.a, p.b) / 2 + Math.max(p.ra, p.rb)]; }
  if (p.k === 'tri') return [p.a, Math.max(far(p.a, p.b), far(p.a, p.c)) + p.thick];
  return [p.c, Math.hypot(...p.axes.map((v) => Math.hypot(...v)))];
}
const GROUPS: [string, RegExp, RegExp][] = [
  ['cape / legs', /^cape|^collar/, /^leg/],
  ['cape / trunk and arms', /^cape/, /^(fauld|breast|back|plack|arm|fore|elbow|mail|pl\d)/],
  ['maul / him', /^maul/, /^(leg|fauld|breast|plack|belt|helm|horn|pl\d|arm|fore|elbow|ring|key)/],
  ['haft / him', /^haft/, /^(leg|fauld|breast|plack|helm|horn|pl\d|arm|elbow|skull|jaw)/],
  ['keys / him', /^(ring|key)/, /^(leg|breast|fauld|helm|horn|pl\d|arm|elbow|fore|cuff)/],
  ['arms / head', /^(arm|fore|elbow|cuff|hand)/, /^(helm|horn|skull)/],
  ['great key, irons / him', /^(great|iron\d)/, /^(helm|horn|breast|leg|pl\d|armL|elbowL|maul|fauld)/],
  ['horns / pauldrons', /^horn/, /^(pl\d|spike)/],
];
let bad = 0;
WD_BARE.on = true;
const asked = process.argv.slice(2);
const all: [string, Parameters<typeof sculptWarden>[0], boolean][] = [];
if (!asked.length || asked.includes('looks')) for (const [n, p] of Object.entries(WD_LOOKS)) all.push([n, p, true]);
if (!asked.length || asked.includes('key')) for (const [n, k] of Object.entries(KEY_POSES)) all.push([`entrance ${n}`, k.pose, true]);
for (const m of KEY_MOVES) if (asked.includes('key-' + m.name)) for (let f = 0; f < m.n; f++) all.push([`key-${m.name} ${f}`, m.at(f), false]);
for (const m of WD_MOVES) if (!asked.length || asked.includes(m.name)) for (let f = 0; f < m.n; f++) if ((!process.env.WD_FRAMES || process.env.WD_FRAMES.split(',').includes(String(f))) && !((m.at(f).apart ?? 0) > 0)) all.push([`${m.name} ${f}`, m.at(f), false]);
const least = new Map<string, [number, string]>();
let off = 0;
for (const [name, pose, tell] of all) {
  const d = sculptWarden(pose, YAW, { w: 40, h: 340, ax: 20, ay: 300 });
  const was = bad;
  const of = (r: RegExp): Prim[] => d.prims.filter((p) => r.test(p.piece) && !p.carve && p.tag !== 'top');
  const say: string[] = [];
  for (const [what, a, b] of GROUPS) {
    let worst = Infinity;
    let who = '';
    const B = of(b).map((o) => [o, ...ball(o)] as const);
    for (const p of of(a)) for (const q of points(p)) for (const [o, c, r] of B) { const lb = Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) - r; if (lb > 1.5 && lb * 0.5 > worst) continue; const x = primDist(o, q); if (x < worst) { worst = x; who = `${p.piece}>${o.piece}`; } }
    if (worst < -0.4) bad++;
    if (worst < (least.get(what)?.[0] ?? Infinity)) least.set(what, [worst, name]);
    say.push(`${what} ${worst.toFixed(1)}${worst < -0.4 ? ` THROUGH (${who})` : ''}`);
  }
  const low = (r: RegExp): string => { const l = Math.min(...of(r).map((p) => { const c = p.cuts?.length ? p.cuts : undefined; const q = { ...p, cuts: c?.filter((x) => x.n[2] !== -1) } as Prim; return primLow(q); })); return l.toFixed(1); };
  const J = d.joints;
  const miss = ([1, -1] as const).map((s) => Math.hypot(...J.arm[s].fist.map((v, i) => v - J.arm[s].want[i])).toFixed(1));
  off = Math.max(off, Number(miss[0]), Number(miss[1]));
  if (tell || bad > was) console.log(`${name}: ${say.join('; ')}; lowest: foot L ${low(/^legLf/)}, R ${low(/^legRf/)}, maul ${low(/^maul(end)?$/)}; fists off by L ${miss[0]}, R ${miss[1]}; top ${Math.max(...of(/^horn/).map((p) => (p.k === 'cone' ? p.b[2] : 0))).toFixed(0)}`);
}
console.log(`the nearest of each, over ${all.length} pictures: ${[...least].map(([k, [v, n]]) => `${k} ${v.toFixed(1)} (${n})`).join('; ')}; a fist off by at most ${off.toFixed(1)}`);
console.log(bad ? `WARDEN2 CLEAR: ${bad} THROUGH` : 'WARDEN2 CLEAR: OK, nothing through anything');
