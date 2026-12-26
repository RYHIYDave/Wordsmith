// THE DROWNED EYE EATS THE FLOOR (src/art/eye_feast.ts, tools/bake_eye_feast.ts): what the game reads of it. node --import tsx --test tests/eye_feast.test.ts
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, readdirSync, statSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { BITES, EYES, GROUPS, IN, TEETH, outOf } from '../src/art/eye_feast';

const DIR = 'godot/assets/eye_feast', man = JSON.parse(readFileSync(`${DIR}/feast.json`, 'utf8'));
const held = (g: string): number => man.groups[g].sheets.concat(man.groups[g].lays ?? []).reduce((n: number, s: number[]) => n + s[2] * s[3], 0) / 1048576;

test('every group is baked, picture for picture', () => {
  // (his army stands as four wrecks, `hulk`. Modelled since by tools/eye3d, with a number of pictures of their own; he does not drink any more, so the dry bed and his wave, `bed` and `surge`, are gone; no thrown water
  // and no foam by him: rings of light on the water, godot/scripts/act1/fen_water.gd; his eye as it tears, `peel`; what spills of it is drawn by the game, no longer jelly)
  // (his bites and his jaws jammed are one group now, `maw`, tools/eye6: he stands in the hole he makes)
  // (and how he comes up, `looms`: made anew by tools/eye6 on 25 December 2026, 72 pictures, the owner's yes: "Great job.  Killer work.")
  // (his mouth from the side as his arms rake, `rakel` and `raker`: anew too; they were `left` and `right`)
  // (what the rake rolls along, `roll`, and what then stands across his mouth, `held`: the owner, 25 December: "The wagon looks really bad in the rake")
  // (his end, `melt`: anew too, in the shape he has now, tools/eye6/shots6.py)
  // (his stomach twice, by how many pieces of the platform lie in it: tools/eye3d/belly.py `lain`)
  const own: Record<string, number> = { peel: 15, looms: 72, spit: 17, maw: 12, lash: 6, rakel: 17, raker: 17, room: 2, melt: 8, held: 18, roll: 36 };
  for (const g of Object.keys(GROUPS).filter((q) => !['army', 'wave', 'wavelow', 'jelly', 'splash', 'spray', 'bite_far', 'bite_left', 'bite_right', 'jam', 'left', 'right', 'bed'].includes(q) && !(q in own))) assert.equal(man.groups[g].pics.length, GROUPS[g].n, g);
  for (const g of Object.keys(own)) assert.equal(man.groups[g].pics.length, own[g], g);
  assert.equal(man.looks.n, EYES.length); assert.equal(man.teeth, TEETH); assert.equal(man.in, IN);
});
test('under 14 MB on disk; no sheet over 4096; what a move holds is under 45 MB', () => {
  const disk = readdirSync(DIR).reduce((n: number, f: string) => n + statSync(`${DIR}/${f}`).size, 0) / 1048576; assert.ok(disk < 14, `${disk}`);
  for (const g of Object.keys(man.groups)) for (const s of man.groups[g].sheets) assert.ok(s[2] <= 4096 && s[3] <= 4096, g);
  const always = ['eye', 'rim', 'fly', 'wreck', 'bits'], sets = [['rise', 'split', 'gape', 'chew', 'spit'], ['maw', 'piece'], ['looms', 'gape', 'spit', 'lash', 'piece'], ['rakel', 'roll', 'held'], ['raker', 'roll', 'held'], ['drift', 'rise', 'split', 'gape'], ['swallow', 'room'], ['room', 'melt']];
  // (rise, split and gape are one file, held once)
  for (const s of sets) { const files = new Set<string>(), mb = [...always, ...s].filter((g) => !files.has(man.groups[g].file) && files.add(man.groups[g].file)).reduce((n, g) => n + held(g), 0); assert.ok(mb < 45, `${s}: ${mb}`); }
});
test('no bite beside an obelisk, and no three cut the stone in two', () => {
  for (const [u, v] of [[-0.9, 6.05], [17.9, 6.05], [8.5, 11.9]]) for (const b of BITES) assert.ok(outOf(b, u, v) > 0.1, `${u} ${v}`);
  for (const b of BITES) for (let u = 0.5; u <= 16.5; u += 0.25) assert.ok(outOf(b, u, 6) * Math.min(b.ru, b.rv) > 0.3, `${b.u} at ${u}`);
});
test('his stone is no box, and whatever three pieces he bites out of it, what is left is one piece', () => {
  // (the owner, 25 December: "Can the platform not be a perfect square to start with?"; godot/scripts/act1/eye_stone.gd `past` goes by the same)
  const w = man.worn as { far: number[]; near: number[]; left: number[]; right: number[]; kept: number[][] };
  assert.deepEqual([w.far.length, w.near.length, w.left.length, w.right.length], [35, 35, 23, 23]);
  const along = (a: number[], s: number): number => { const q = Math.max(0, Math.min(a.length - 1.001, s * 2)), i = Math.floor(q); return a[i] + (a[i + 1] - a[i]) * (q - i); };
  const past = (u: number, v: number): number => Math.max(-9, ...[[along(w.far, u), v], [along(w.near, u), 11 - v], [along(w.left, v), u], [along(w.right, v), 17 - u]].filter(([k]) => k > -0.3).map(([k, e]) => k - e));
  // (where he comes over from the landing, and where the way on begins, its edge is whole; each piece he bites is stone for the most part)
  for (let u = 7.2; u <= 11.4; u += 0.1) assert.ok(past(u, 10.9) < -1, `${u}`);
  for (const b of BITES) assert.ok(past(b.u, b.v) < -0.25, `${b.u} ${b.v}`);
  // (so far from a hole and from the broken edge a body 0.3 round is stopped: eye_feast.gd `holds_stone`, eye_stone.gd `stands`)
  const st = 0.25, W = 68, H = 44, on: boolean[] = [];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = (i + 0.5) * st, v = (j + 0.5) * st; on.push(u > 0.3 && u < 16.7 && v > 0.3 && v < 10.7 && past(u, v) < -0.27); }
  assert.ok(on.filter(Boolean).length * st * st > 140);
  for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) for (let c = b + 1; c < 5; c++) {
    const m = on.map((q, k) => q && [a, b, c].every((i) => outOf(BITES[i], ((k % W) + 0.5) * st, (Math.floor(k / W) + 0.5) * st) * Math.min(BITES[i].ru, BITES[i].rv) >= 0.37)), all = m.filter(Boolean).length;
    const q = [m.indexOf(true)]; m[q[0]] = false; let n = 0;
    while (q.length) { const k = q.pop()!; n++; for (const d of [k % W > 0 ? k - 1 : -1, k % W < W - 1 ? k + 1 : -1, k - W, k + W]) if (d >= 0 && d < m.length && m[d]) { m[d] = false; q.push(d); } }
    assert.equal(n, all, `${a}${b}${c}`); assert.ok(n * st * st > 80, `${a}${b}${c}: ${n * st * st}`);
  }
});
