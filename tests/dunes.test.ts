// The open dunes (src/art/dunes.ts): no ground hides ground; the hero has his room at each spot; what Godot reads is what is painted.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import fs from 'node:fs';
// @ts-ignore
import zlib from 'node:zlib';
// @ts-ignore
import { test } from 'node:test';
import { BANK_END, GIANT, LAND, beyond, SPOTS, ZPX, clearAt, foldAt, heightAt, stoneAt } from '../src/art/dunes';

test('no slope falls away from the eye steeper than the line of sight', () => {
  let worst = 0;
  for (let y = 1; y < LAND.h - 1; y += 0.25) for (let x = 1; x < LAND.w - 1; x += 0.25) if (beyond(x, y) < BANK_END) worst = Math.max(worst, foldAt(x, y));
  assert.ok(worst < 1, `ground hidden: ${worst.toFixed(2)}`);
});
test('the hero has room where he is set down, and every piece of the giant stands out of the sand', () => {
  for (const [x, y] of Object.values(SPOTS)) for (let a = 0; a < 6.3; a += 0.7) assert.ok(clearAt(x + Math.cos(a), y + Math.sin(a)));
  for (const L of GIANT) {
    let out = 0;
    for (let y = L.at[1] - 7; y < L.at[1] + 7; y += 0.5) for (let x = L.at[0] - 7; x < L.at[0] + 7; x += 0.5) if (stoneAt(L, x, y, heightAt(x, y) + 0.5) < 0) out++;
    assert.ok(out > 3, `${L.id}: ${out}`);
  }
});
test('the baked heights are the painter’s own', () => {
  const land = JSON.parse(fs.readFileSync('godot/assets/dunes/land.json', 'utf8'));
  const b = zlib.gunzipSync(fs.readFileSync('godot/assets/dunes/heights.bin.gz'));
  const w = land.w * land.hg + 1;
  assert.equal(b.length, w * (land.h * land.hg + 1) * 4);
  for (const [x, y] of [[45, 116], [90, 70], [115, 111], [157, 68]]) assert.ok(Math.abs(b.readFloatLE((y * land.hg * w + x * land.hg) * 4) - heightAt(x, y) * ZPX) < 0.05);
});
for (const dir of ['dunes', 'dunes_n1', 'dunes_n2']) test(`${dir}: nobody and nothing stands in the giant, and all of it is reached`, () => {
  const read = (f: string): any => JSON.parse(fs.readFileSync(`godot/assets/${dir}/${f}.json`, 'utf8'));
  const G = read('giant'), lay = read('layout'), land = read('land'), who = read('monsters');
  const shut = new Set<number>(G.solid);
  const tile = (x: number, y: number): number => Math.floor(y) * lay.w + Math.floor(x);
  const seen = new Set<number>([tile(lay.start.x, lay.start.y)]);
  const todo = [...seen];
  while (todo.length) { const i = todo.pop()!; for (const k of [i - 1, i + 1, i - lay.w, i + lay.w]) if (!seen.has(k) && lay.walk[k] && !shut.has(k)) (seen.add(k), todo.push(k)); }
  for (const m of who.monsters) assert.ok(seen.has(tile(m.x, m.y)), `${m.name} at ${m.x}, ${m.y}`);
  for (const p of lay.props) { assert.ok(!shut.has(p.ty * lay.w + p.tx)); assert.ok([-1, 1, -lay.w, lay.w].some((d) => seen.has(p.ty * lay.w + p.tx + d)), `chest ${p.i}`); }
  for (const p of [land.word, land.home, land.spots.boss]) assert.ok(seen.has(tile(p[0], p[1])), `${p}`);
  assert.equal(new Set(G.slices.map((s: { id: string }) => s.id)).size, 12);
});
