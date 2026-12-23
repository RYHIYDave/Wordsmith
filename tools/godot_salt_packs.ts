// THE SALT FLAT'S PACKS: godot/assets/salt/monsters.json, and how each waits (`waits` in land.json, read by salt.gd `begin`).
//   node --import tsx tools/godot_salt_packs.ts        prints how many of each, and where the first of them lie
// About 350, in packs of 8 to 20, none within START of where he comes in nor within HIS of the great worm (salt_boss.gd CLEAR). The kinds are
// written down by the game's own stand-ins (dunefolk/folk.gd IN_SALT gives the flat its own): leech, the worm's young; scorpion, the salt crab;
// cultist, the worm cultist; qgolem, the dunes' sand giant; hound, the dunes' jackal.
// TWO KINDS ARE STILL TO COME from the pyramid: the scarabs and the jackal priests. Their places are laid and marked: every monster there has
// `place`: "scarab" or "priest" (and its pack the same, in `waits`), the dunes' jackals standing in. When they are there: a line each in PACKS'
// `who` and in IN_SALT.
import fs from 'node:fs';

const OUT = 'godot/assets/salt';
const LAND = 96;
const NEAR = 45;
const START = 14;
const HIS = 24;
type Kind = 'leech' | 'scorpion' | 'cultist' | 'qgolem' | 'hound';
const KINDS: Record<Kind, { name: string; from: string; life: number; dmg: number; speed: number; xp: number }> = {
  leech: { name: "Salt Worm's Young", from: 'canyon', life: 62, dmg: 20, speed: 3.9, xp: 12 },
  scorpion: { name: 'Salt Crab', from: 'floor8', life: 118, dmg: 25, speed: 3.5, xp: 20 },
  cultist: { name: 'Worm Cultist', from: 'floor2', life: 120, dmg: 26, speed: 1.9, xp: 22 },
  qgolem: { name: 'Sand Giant', from: 'floor6', life: 620, dmg: 40, speed: 0.75, xp: 90 },
  hound: { name: 'Jackal', from: 'dunes', life: 55, dmg: 18, speed: 4.6, xp: 12 },
};
/** how it waits, who are in it, how wide they lie; `place`: whose it will be; `rank`: a leader among them. */
interface Pack { how: 'swim' | 'heap' | 'post' | 'open'; who: [Kind, number][]; wide: number; place?: string; rank?: boolean }
const W = (n: number, rank = false): Pack => ({ how: 'swim', who: [['leech', n]], wide: 3.4, rank });
const C = (n: number, rank = false): Pack => ({ how: 'heap', who: [['scorpion', n]], wide: 3.0, rank });
const K = (n: number, w: number, rank = false): Pack => ({ how: 'post', who: [['cultist', n], ['leech', w]], wide: 3.2, rank });
const G = (n: number): Pack => ({ how: 'open', who: [['qgolem', 1], ['scorpion', n]], wide: 3.0 });
const S = (n: number): Pack => ({ how: 'open', who: [['hound', n]], wide: 2.8, place: 'scarab' });
const P = (n: number): Pack => ({ how: 'open', who: [['hound', n]], wide: 2.4, place: 'priest' });
// (in the order he can meet them, the nearest to where he comes in first)
const PACKS: Pack[] = [
  W(12), C(8), K(4, 6), S(14), W(12, true), C(8), G(7), K(4, 6), W(14), P(8), C(9, true), S(16), K(4, 8), W(14), G(8), C(8), K(5, 6, true),
  W(16), S(16), C(9), P(9), K(4, 8), W(14, true), G(8), C(10), K(5, 8), W(16), C(9, true), K(5, 7), G(9), W(14),
];
const WORDS: string[][] = [['frost', 'swift'], ['lightning', 'swift'], ['power', 'frost'], ['fire', 'swift']];
const SAID: Record<string, string> = { fire: 'Flame', swift: 'Swift', frost: 'Frost', lightning: 'Lightning', power: 'Power' };

let seed = 20261223;
const rnd = (): number => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const land = JSON.parse(fs.readFileSync(`${OUT}/land.json`, 'utf8'));
const boss = land.spots.open as [number, number];
const start = land.spots.flat as [number, number];
const far = (x: number, y: number, p: readonly number[]): number => Math.hypot(x - p[0], y - p[1]);
const open = (x: number, y: number, m = 1): boolean => x > 2 + m && y > 2 + m && x < LAND - 3 - m && y < LAND - 3 - m && x + y > NEAR + 1 + m;
/** (dry salt, by the size of its picture: an egg a little inside it) */
const salt = (x: number, y: number): boolean => (land.patches as number[][]).some(([k, px, py]) => {
  const a = ((x - px) - (y - py)) * 32, b = ((x - px) + (y - py)) * 16, [w, h] = land.sizes[k];
  return (a / (w * 0.52)) ** 2 + (b / (h * 0.52)) ** 2 < 1;
});
// their middles: scattered, none near another, each tried a good many times for the widest gap
// (the first four where he goes first, one after another: the young, the heaps, the post, the scarabs' place)
const FIRST: [number, number][] = [[39, 32], [47.5, 38.5], [58.5, 40], [29, 58]];
const at: [number, number][] = [...FIRST];
for (let i = FIRST.length; i < PACKS.length; i++) {
  let best: [number, number] = [0, 0], gap = -1;
  for (let t = 0; t < 900; t++) {
    const x = 3 + rnd() * (LAND - 6), y = 3 + rnd() * (LAND - 6);
    if (!open(x, y, 4) || far(x, y, start) < START || far(x, y, boss) < HIS) continue;
    const g = Math.min(...at.map((q) => far(x, y, q)), 12 + rnd() * 2);
    if (g > gap) (gap = g), (best = [x, y]);
  }
  if (gap < 6.5) throw new Error(`pack ${i}: no room (${gap.toFixed(1)})`);
  at.push(best);
}
at.splice(FIRST.length, 99, ...at.slice(FIRST.length).sort((a, b) => far(...a, start) - far(...b, start)));

const read = (f: string): { monsters: Record<string, unknown>[]; defs: Record<string, unknown> } => JSON.parse(fs.readFileSync(`godot/assets/${f}/monsters.json`, 'utf8'));
const defs: Record<string, unknown> = {};
const model = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => {
  const F = read(v.from);
  Object.assign(defs, F.defs);
  const L = F.monsters.filter((m) => m.kind === k);
  const m = L.find((e) => !e.elite && !e.champion && !e.rarity) ?? L[0];
  if (!m) throw new Error(`no ${k} on ${v.from}`);
  return [k, m];
}));
const monsters: Record<string, unknown>[] = [];
const waits: Record<number, unknown> = {};
let ranked = 0;
PACKS.forEach((q, i) => {
  const id = i + 1;
  const list = q.who.flatMap(([k, n]) => Array.from({ length: n }, () => k));
  const [cx, cy] = at[i];
  const words = q.rank ? WORDS[ranked++ % WORDS.length] : [];
  const put: [number, number][] = [];
  list.forEach((k, j) => {
    const V = KINDS[k];
    const gapOf = k === 'scorpion' ? 1.35 : k === 'qgolem' ? 2 : 0.95;
    let p: [number, number] = [cx, cy];
    for (let t = 0; t < 400; t++) {
      const r = (q.wide + t * 0.022) * Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
      p = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      if (open(...p) && far(...p, boss) > HIS - 5 && !(k === 'leech' && salt(...p)) && put.every((o) => far(...p, o) > gapOf)) break;
      if (t === 399) throw new Error(`pack ${id}: no room for a ${k}`);
    }
    put.push(p);
    const lead = q.rank && j === (q.how === 'post' ? 2 : 0);
    const big = lead ? 3.2 : 1;
    const face = Math.atan2(start[1] - p[1], start[0] - p[0]);
    monsters.push({
      ...model[k], id: monsters.length + 1, name: lead ? `${words.map((w) => SAID[w]).join(' ')} ${V.name}` : V.name, x: p[0], y: p[1], fx: Math.cos(face), fy: Math.sin(face), packId: id,
      life: Math.round(V.life * big), maxLife: Math.round(V.life * big), dmgMin: V.dmg * 0.85, dmgMax: V.dmg * 1.15, speed: V.speed, xp: Math.round(V.xp * (lead ? 4 : 1)), state: 'sleep', seed: rnd(), a1: null,
      elite: !!lead, champion: false, rarity: lead ? 'leader' : undefined, words: lead ? words : [], half: [], carries: lead ? [words[0]] : [], ...(q.place ? { place: q.place } : {}),
    });
  });
  waits[id] = { how: q.how, x: cx, y: cy, n: list.length, ...(q.place ? { place: q.place } : {}) };
});
fs.writeFileSync(`${OUT}/monsters.json`, JSON.stringify({ hero: { x: start[0], y: start[1] }, monsters, defs }));
fs.writeFileSync(`${OUT}/land.json`, JSON.stringify({ ...land, waits }));
const count: Record<string, number> = {};
for (const m of monsters) count[(m.place as string) ? `${m.kind} (${m.place})` : (m.kind as string)] = (count[(m.place as string) ? `${m.kind} (${m.place})` : (m.kind as string)] ?? 0) + 1;
console.log(`${monsters.length} in ${PACKS.length} packs: ${JSON.stringify(count)}; first at ${at.slice(0, 4).map((p) => p.map((v) => v.toFixed(0)).join(',')).join(' ')}`);
