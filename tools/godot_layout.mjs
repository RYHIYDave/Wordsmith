// A BAKED GROUP'S LISTS IN THE PLACES THE GODOT COPY READS THEM (tools/bake_one_group.mjs, tools/godot_heroes.mjs). The Godot
// scripts know a hero's lists by their place in art/heroes3.ts bakeLists as it was when they were written: the Veteran's moves
// (art/veteran_art.ts VET_LISTS) eleven of them, so his lists from 58 to 112, then each hero's things done standing at 113 and 114
// (class_cards.gd), his making ready at 115, the Warrior's weapons' own moves at 116 to 124 (heroes/warrior_arms.gd), a second
// swing walking at 125 (heroes/kit.gd) and the Mage's and the Ranger's moves to swap at 129 to 132 (kit.gd). Two moves were added to
// VET_LISTS on 26 Nov 2026 (hammerfist, flyknee: thirteen), each with its five lists (the move, its half-frames, its three layers of
// action lines), so a group baked since has those ten lists more and every list after them ten places on. A hero who has no
// pictures in those ten (every hero but the Brawler, and the Brawler on his class card) has them taken out here, so that his lists
// are where the Godot scripts look for them; the Brawler's own groups, which have pictures there, are left as baked (his scripts
// read them so).
/** Where the Veteran's lists begin (after every other hero's moves, art/heroes3.ts HERO_PICKS: 0 to 57). */
const VET_START = 58;
/** How many Veteran moves the Godot scripts' list numbers were made for, and how many the bake has now. */
const VET_GODOT = 11;
const VET_NOW = 13;

/** The lists a group baked with VET_NOW has that the Godot scripts do not know of, highest first. */
function extraLists() {
  const out = [];
  for (let k = VET_GODOT; k < VET_NOW; k++) {
    out.push(VET_START + k, VET_START + VET_NOW + k);
    for (let j = 0; j < 3; j++) out.push(VET_START + 2 * VET_NOW + 3 * k + j);
  }
  return out.sort((a, b) => b - a);
}

/**
 * Group file `f` (render/baked.ts BakeFile) with each of its heroes' lists in the Godot scripts' places, in place; how many of its
 * heroes were moved. A hero is moved only if his lists are the bake's now (VET_NOW: as many lists as that makes, with or without
 * the moves to swap) and he has no picture in the ten; a group already in the Godot scripts' places is left as it is.
 */
export function godotLayout(f) {
  if (!Array.isArray(f.keys)) return 0;
  const drop = extraLists();
  const dropSet = new Set(drop);
  const now = VET_START + 5 * VET_NOW;
  const moved = new Set();
  f.keys.forEach((k, ki) => {
    const n = k.lens[0].length;
    // (after the Veteran's lists: the two things done standing, making ready, the Warrior's weapons' nine, a second swing walking's
    // four, and the moves to swap's four where the hero has them)
    const tails = [2 + 1 + 9 + 4, 2 + 1 + 9 + 4 + 4];
    if (tails.includes(n - (VET_START + 5 * VET_GODOT))) return;
    if (!tails.includes(n - now)) throw new Error(`godot_layout: ${f.group} ${k.cls}:${k.place}: ${n} lists, not a layout known here`);
    for (let i = 0; i < k.at.length; i += 4) if (dropSet.has(k.at[i + 1])) return;
    for (const pk of f.packs ?? []) for (let i = 0; i < pk.at.length; i += 5) if (pk.at[i] === ki && dropSet.has(pk.at[i + 2])) return;
    moved.add(ki);
  });
  const to = (l) => l - drop.filter((d) => d < l).length;
  for (const ki of moved) {
    const k = f.keys[ki];
    k.lens = k.lens.map((side) => side.filter((_, l) => !dropSet.has(l)));
    for (let i = 0; i < k.at.length; i += 4) k.at[i + 1] = to(k.at[i + 1]);
  }
  for (const pk of f.packs ?? []) for (let i = 0; i < pk.at.length; i += 5) if (moved.has(pk.at[i])) pk.at[i + 2] = to(pk.at[i + 2]);
  return moved.size;
}
