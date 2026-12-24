// THE ONE-FLOOR QUESTS' OWN FILES (godot/scripts/quests_one_floor.gd), for godot/assets/quests/:
//   pics.png + pics.json   what lies on the floor for them, at two picture pixels to a game pixel: a city seal, a muster roll
//     (src/art/quests_one_floor.ts), the knight-captain's jar (the jar of floor 12 with nothing of its floor round it:
//     src/art/floor12.ts): {name: [x, y, w, h, anchor x, anchor y]}.
//   chests.json            the ward-stone's prize: fully modded rares for the chest, eight at each level 6 to 20, rolled by the game's
//     own rollFullRare with dice of their own, each written as tools/godot_loot.ts writes a piece.
//   npx tsx tools/godot_quests_one_floor.ts
import { mkdirSync, writeFileSync } from 'node:fs';
import { paintWithoutCanvas, paintingOf } from '../tests/helpers';
import { gameSwitches } from './godot_switches';
import { encodePng } from './png.mjs';
import type { Sprite } from '../src/engine/px';
import { sealSprite, tallySprite } from '../src/art/quests_one_floor';
import { undercityPieces } from '../src/art/floor12';
import { RNG } from '../src/engine/rng';
import type { Imbue, Item, Rarity } from '../src/game/types';
import { itemMods, itemRoom, itemValue, kindName, modLines, rarityFor, rollFullRare } from '../src/game/items';

const OUT = 'godot/assets/quests';
paintWithoutCanvas();
gameSwitches();
mkdirSync(OUT, { recursive: true });

const jar = undercityPieces().find((p) => p.name === "the jar of the Crier's voice");
if (!jar) throw new Error('no jar on floor 12');
const pics: [string, Sprite][] = [['seal', sealSprite()], ['roll', tallySprite()], ['jar', jar.frames[0]]];
let w = 0;
let h = 0;
for (const [, s] of pics) {
  const p = paintingOf(s);
  w += p.w + 2;
  h = Math.max(h, p.h);
}
const sheet = new Uint8ClampedArray(w * h * 4);
const at: Record<string, number[]> = {};
let x = 0;
for (const [name, s] of pics) {
  const p = paintingOf(s);
  const d = s.density ?? 1;
  if (d !== 2) throw new Error(`${name}: ${d} picture pixels to a game pixel`);
  for (let y = 0; y < p.h; y++) sheet.set(p.d.subarray(y * p.w * 4, (y + 1) * p.w * 4), (y * w + x) * 4);
  at[name] = [x, 0, p.w, p.h, Math.round(s.ax * d), Math.round(s.ay * d)];
  x += p.w + 2;
}
writeFileSync(`${OUT}/pics.png`, Buffer.from(encodePng(w, h, sheet)));
writeFileSync(`${OUT}/pics.json`, JSON.stringify(at));

// (as tools/godot_loot.ts plain0 writes a piece)
const ifMana = (cd: string[], mana: string[]): string[] | undefined => (JSON.stringify(cd) === JSON.stringify(mana) ? undefined : mana);
const VALUE = { rarity: [1, 2.5, 6, 15], affix: 0.15, imbued: 1.2 };
function worth(it: Item): number[] {
  const out: number[] = [];
  for (let n = 1; n <= itemRoom(it); n++) {
    const imbues: Imbue[] = [...it.imbues, ...Array.from({ length: n }, (): Imbue => ({ word: 'power', kind: 'prefix', mods: [] }))];
    out.push(itemValue({ ...it, imbues, rarity: Math.max(it.rarity, rarityFor(it.affixes.length + imbues.length)) as Rarity }));
  }
  return out;
}
const plain = (it: Item): Record<string, unknown> => {
  const mods = itemMods(it);
  return {
    name: it.name, base: it.baseName, kind: kindName(it), slot: it.slot, rarity: it.rarity, ilvl: it.ilvl, req: it.reqLevel,
    icon: `${it.icon}:${it.rarity}`, weapon: !!it.weapon, hands: it.hands ?? 0, aps: it.aps ?? 0, value: itemValue(it),
    mods: mods.map((m) => [m.stat, m.value]),
    implicit: modLines(it.implicit, 'cooldown'),
    lines: modLines(it.affixes.flatMap((a) => a.mods), 'cooldown'),
    implicitMana: ifMana(modLines(it.implicit, 'cooldown'), modLines(it.implicit, 'mana')),
    linesMana: ifMana(modLines(it.affixes.flatMap((a) => a.mods), 'cooldown'), modLines(it.affixes.flatMap((a) => a.mods), 'mana')),
    // (the properties it was found with: how many of its four places they take (items.ts itemRoom), and which they are, so
    // that no word gives it one of them again (items.ts carried))
    affixes: it.affixes.length,
    has: it.affixes.flatMap((a) => a.mods.map((m) => m.stat)),
    // (its price with one word burned into it, with two, as far as it has room)
    worth: worth(it),
    // (SPLITTING AND BINDING, items.ts splitItem, bindItems: each property it was found with, its mods and its lines; what is built
    // into its base; its price before its colour, its properties and its words, itemValue)
    props: it.affixes.map((a) => ({ mods: a.mods.map((m) => [m.stat, m.value]), lines: modLines(a.mods, 'cooldown'), linesMana: ifMana(modLines(a.mods, 'cooldown'), modLines(a.mods, 'mana')) })),
    imods: it.implicit.map((m) => [m.stat, m.value]),
    vbase: itemValue(it) / (VALUE.rarity[it.rarity] * (1 + VALUE.affix * it.affixes.length) * VALUE.imbued ** it.imbues.length),
  };
};
const rng = new RNG(909);
const chests: Record<string, unknown[]> = {};
for (let lv = 6; lv <= 20; lv++) chests[String(lv)] = Array.from({ length: 8 }, () => plain(rollFullRare(lv, 'chest', rng, { cls: 'warrior' })));
writeFileSync(`${OUT}/chests.json`, JSON.stringify(chests));
console.log(`pictures ${w} x ${h}: ${JSON.stringify(at)}; chests at levels 6 to 20, 8 each, e.g. ${JSON.stringify(chests['9'][0]).slice(0, 300)}`);
