// THE TALKING FACES (src/art/talk_faces.ts): each look a painting of its own that fills the panel's window; baked as it is painted; light; off till the owner's yes.
// @ts-ignore
import assert from 'node:assert/strict';
// @ts-ignore
import { readFileSync, readdirSync, statSync } from 'node:fs';
// @ts-ignore
import { test } from 'node:test';
import { FACE_H, FACE_W, LOOKS, OVER, SIDE, WINDOW, talkFace, talkGround } from '../src/art/talk_faces';
import { pngRGBA } from '../tools/mage_up_sheet';
import { talkSheet } from '../tools/talk_faces_bake';

const faces = LOOKS.map((l) => talkFace(l));
test('he fills his window to its foot and its sides at the foot, and nothing of him is lost over the top', () => {
  for (const p of faces) {
    const has = (x: number, y: number): boolean => p.d[(y * FACE_W + x) * 4 + 3] === 255;
    for (let x = WINDOW.x; x < WINDOW.x + WINDOW.w; x++) assert.ok(has(x, WINDOW.y + WINDOW.h - 1), `a gap at the foot, ${x}`);
    // (17 dots over the window is the panel's own edge; the cowl's point is not cut at the window's right)
    for (let y = 0; y < WINDOW.y - 17; y++) for (let x = 0; x < FACE_W; x++) assert.ok(!has(x, y), `over the panel's edge, ${x},${y}`);
    for (let y = 0; y < WINDOW.y + 60; y++) assert.ok(!has(WINDOW.x + WINDOW.w - 1, y), `cut off at the right, ${y}`);
    // (over the window's sides reach his hands in the shrug alone, and they are whole)
    for (let y = 0; y < WINDOW.y + WINDOW.h; y++) for (const x of [WINDOW.x - SIDE - 1, WINDOW.x + WINDOW.w + SIDE]) assert.ok(!has(x, y), `a hand cut off, ${x},${y}`);
    if (p !== faces[LOOKS.indexOf('shrug')]) for (let y = 0; y < WINDOW.y + WINDOW.h; y++) for (let k = 0; k < SIDE; k++) assert.ok(!has(WINDOW.x - 1 - k, y) && !has(WINDOW.x + WINDOW.w + k, y), `over the window's side, ${k},${y}`);
    for (let y = 0; y < WINDOW.y - OVER; y++) for (let x = 0; x < FACE_W; x++) assert.ok(!has(x, y), `cut off at the top, ${x},${y}`);
  }
  assert.equal(FACE_H * FACE_W * 4, faces[0].d.length);
});
test('six paintings, not one with other eyes: a quarter of the dots at least differ between any two', () => {
  for (let i = 0; i < faces.length; i++) for (let j = 0; j < i; j++) { let n = 0, k = 0; for (let q = 0; q < faces[i].d.length; q += 4) { if (!faces[i].d[q + 3] && !faces[j].d[q + 3]) continue; k++; if (faces[i].d[q] !== faces[j].d[q] || faces[i].d[q + 1] !== faces[j].d[q + 1] || faces[i].d[q + 3] !== faces[j].d[q + 3]) n++; } assert.ok(n / k > 0.25, `${LOOKS[i]} and ${LOOKS[j]}: ${(n / k).toFixed(2)}`); }
});
test('no dot half clear, and none of the enemy\'s pink', () => {
  for (const p of [...faces, talkGround()]) for (let q = 0; q < p.d.length; q += 4) { assert.ok(p.d[q + 3] === 0 || p.d[q + 3] === 255); const [r, g, b] = [p.d[q], p.d[q + 1], p.d[q + 2]]; assert.ok(!(p.d[q + 3] && r > 200 && g < 120 && b > 90), `pink ${r},${g},${b}`); }
});
test('what lies in the game is what is painted, and all of it is light', () => {
  assert.deepEqual(new Uint8Array(readFileSync('godot/assets/talk/wordsmith.png')), pngRGBA(talkSheet()));
  assert.ok(readdirSync('godot/assets/talk').reduce((n: number, f: string) => n + statSync(`godot/assets/talk/${f}`).size, 0) < 1e6);
});
test('off till his yes', () => assert.match(readFileSync('godot/scripts/talk_faces.gd', 'utf8'), /static var TALK_FACES := false/));
