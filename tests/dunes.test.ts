// The open dunes (src/art/dunes.ts): no ground hides ground; the hero has his room at each spot; what Godot reads is what is painted.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import fs from 'node:fs';
// @ts-ignore
import zlib from 'node:zlib';
// @ts-ignore
import { test } from 'node:test';
import { BANK_END, LAND, beyond, SPOTS, ZPX, clearAt, foldAt, heightAt, letterAt, LETTERS, wordsOf } from '../src/art/dunes';

test('no slope falls away from the eye steeper than the line of sight', () => {
  let worst = 0;
  for (let y = 1; y < LAND.h - 1; y += 0.25) for (let x = 1; x < LAND.w - 1; x += 0.25) if (beyond(x, y) < BANK_END) worst = Math.max(worst, foldAt(x, y));
  assert.ok(worst < 1, `ground hidden: ${worst.toFixed(2)}`);
});
test('the hero has room where he is set down, and every letter stands out of the sand', () => {
  for (const [x, y] of Object.values(SPOTS)) for (let a = 0; a < 6.3; a += 0.7) assert.ok(clearAt(x + Math.cos(a), y + Math.sin(a)));
  for (const L of LETTERS) {
    let out = 0;
    for (let y = L.at[1] - 7; y < L.at[1] + 7; y += 0.5) for (let x = L.at[0] - 7; x < L.at[0] + 7; x += 0.5) if (letterAt(L, x, y, heightAt(x, y) + 0.5) < 0) out++;
    assert.ok(out > 5, `${L.id}: ${out}`);
  }
});
test('the baked heights are the painter’s own', () => {
  const land = JSON.parse(fs.readFileSync('godot/assets/dunes/land.json', 'utf8'));
  const b = zlib.gunzipSync(fs.readFileSync('godot/assets/dunes/heights.bin.gz'));
  const w = land.w * land.hg + 1;
  assert.equal(b.length, w * (land.h * land.hg + 1) * 4);
  for (const [x, y] of [[45, 116], [90, 70], [115, 111], [157, 68]]) assert.ok(Math.abs(b.readFloatLE((y * land.hg * w + x * land.hg) * 4) - heightAt(x, y) * ZPX) < 0.05);
});
test('the letters near each other make no word', () => {
  assert.deepEqual(wordsOf(LETTERS.map((L) => L.ch)), []);
  assert.ok(wordsOf(LETTERS.map((_, i) => (i === 5 ? 'N' : i === 7 ? 'A' : null))).length > 0, 'and it would be told');
});
