// THE DROWNED EYE'S NEW BODY (src/art/eye_giant.ts, tools/bake_giant.ts, godot/assets/eye_giant): his loops close; his places and his small eyes are told with every
// picture; what the game holds of him is what was baked, and no phase holds more than it may.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import * as zlib from 'node:zlib';
import { LOOP, paintGiant } from '../src/art/eye_giant';
import { ISLES, ground } from '../src/art/eye_inside';

const DIR = 'godot/assets/eye_giant';
type Group = { file: string; sheets: number[][]; pics: number[][]; fps: number; at?: Record<string, number[]>[]; eyes?: number[][][] };
const man = JSON.parse(readFileSync(`${DIR}/giant.json`, 'utf8')) as { groups: Record<string, Group> };

test('his loop closes: a whole round of his clock is where it began', () => {
  const at = (t: number): Uint8ClampedArray => paintGiant({ open: 1, tubes: [], small: 0, t, bulge: 0.5 }, 90, 70, 45, 60).d;
  const [a, b, c] = [at(0), at(LOOP), at(LOOP / 2)];
  let [same, moved] = [0, 0];
  for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) same++; if (a[i] !== c[i]) moved++; }
  assert.ok(same < a.length * 0.002, `${same} of ${a.length} differ after a whole round`);
  assert.ok(moved > a.length * 0.05, 'and between he moves');
});

test('every picture has its places and his small eyes, and lies on its sheet', () => {
  for (const [name, G] of Object.entries(man.groups)) {
    for (const [s, x, y, w, h] of G.pics) assert.ok(s < G.sheets.length && x + w <= G.sheets[s][2] && y + h <= G.sheets[s][3], name);
    if (!G.at || !G.eyes) continue;
    assert.equal(G.at.length, G.pics.length, name);
    for (const q of G.at) for (const k of ['mouth', 'root', 'shl', 'shr', 'back']) assert.ok(Array.isArray(q[k]), `${name}: ${k}`);
  }
  for (const g of ['stand', 'last']) for (const e of man.groups[g].eyes as number[][][]) assert.ok(e.length >= 6, `${g}: ${e.length} small eyes`);
});

test('the sheets unpack to the size they say', () => {
  const un = (zlib as unknown as { zstdDecompressSync(b: Uint8Array): Uint8Array }).zstdDecompressSync;
  for (const g of ['eye', 'small', 'wave', 'stand']) {
    const G = man.groups[g];
    const f = readFileSync(`${DIR}/${G.file}`);
    for (const [at, n, w, h] of G.sheets) assert.equal(un(f.subarray(at, at + n)).length, w * h, g);
  }
});

test('held in no phase over 60 MB, on disk under 45', () => {
  const held = (gs: string[]): number => gs.reduce((n, g) => n + man.groups[g].sheets.reduce((m, q) => m + q[2] * q[3], 0), 0) / 1048576;
  const always = ['eye', 'small', 'wave', 'bolt', 'men'];
  for (const phase of [['rise', 'split', 'stand', 'retch'], ['stand', 'retch', 'dive', 'burst', 'gape', 'snap', 'down'], ['stand', 'haul', 'last'], ['last', 'end']]) assert.ok(held([...always, ...phase]) < 60, phase.join());
  assert.ok(Object.values(man.groups).reduce((n, G) => n + statSync(`${DIR}/${G.file}`).size, 0) / 1048576 < 45);
});

test('his belly: at its highest the bile leaves three islands, each wide enough to stand and turn on', () => {
  const rules = readFileSync('godot/scripts/act1/eye_belly.gd', 'utf8');
  const steps = JSON.parse((rules.match(/const STEPS := (\[[^\]]+\])/) as RegExpMatchArray)[1]) as number[];
  const top = steps[steps.length - 1];
  assert.equal(steps.length, 6);
  const dry = ISLES.filter(([x, z]) => {
    // (a tile and more each way from its middle)
    for (let a = 0; a < 16; a++) if (ground(x + 26 * Math.cos((a / 8) * Math.PI), z + 26 * Math.sin((a / 8) * Math.PI)) <= top - 1.5) return false;
    return true;
  });
  assert.ok(dry.length >= 3, `${dry.length} dry`);
});
