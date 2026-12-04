// Items: base types, random loot generation, power-word imbuing and the text shown for modifiers.
//
// How a random item is made (rollItem):
//   1. slot     which gear slot it is for                       SLOT_WEIGHTS
//   2. base     the plain item underneath, e.g. "Steel Helm"    WEAPON_KINDS / OFFHAND_KINDS / GEAR_KINDS
//   3. rarity   Normal, Magic or Rare, by how deep the dungeon is  RARITY_START, RARITY_STEP
//   4. affixes  random modifiers (Magic 1-2, Rare 3-4)          AFFIX_FAMILIES
//   5. name     base name plus affix labels, or an invented two-word name for a Rare
//
// Every piece has room for four properties (ITEM_ROOM): the affixes it was found with and the
// power words burned into it since. The owner, 4 Oct 2026: "All items have room for 4 mods.
// White starts with 0, blue 1-2, yellow 3-4". So a white piece takes four words, a blue one two
// or three, a yellow one a single word or none; the colour follows the count as a piece is
// crafted; and a piece never carries the same property twice (imbueOptionsFor).
//
// An Item is plain data: it can be saved as JSON and loaded back unchanged.
// Every tunable number sits in the tables between here and the "CODE" marker.
// tests/items.test.ts spells out the design rules a second time (slots, ranges, weights, the imbue
// table), so a deliberate rule change needs the same change there.

import type { RNG } from '../engine/rng';
import { CLASSES, CLASS_WEAPON_NAME, ONE_HAND_SWORDS, classWeapon } from './defs';
import type { Affix, BaseWordId, ClassId, ClassWeaponKind, IconKey, Imbue, Item, Limit, MeldId, OffhandKind, OldWeaponKind, RankId, Rarity, Slot, StatKey, StatMod, WarriorWeaponKind, WeaponKind, WordId } from './types';
import { MELD_OF, RANK_OF, SLOTS } from './types';

type Range = readonly [number, number];
type Three<T> = readonly [T, T, T];
type Four<T> = readonly [T, T, T, T];

// =============================================================================================
// STAT NAMES

export interface StatInfo {
  /** Display name, e.g. "Attack Speed". */
  label: string;
  /** Shown with a % sign. */
  pct: boolean;
  /** Decimals shown, and kept when a value is rolled. */
  dp: number;
}

export const STAT_INFO: Record<StatKey, StatInfo> = {
  str: { label: 'Strength', pct: false, dp: 0 },
  dex: { label: 'Dexterity', pct: false, dp: 0 },
  int: { label: 'Intelligence', pct: false, dp: 0 },
  dmgMin: { label: 'Minimum Damage', pct: false, dp: 0 },
  dmgMax: { label: 'Maximum Damage', pct: false, dp: 0 },
  fireMin: { label: 'Minimum Fire Damage', pct: false, dp: 0 },
  fireMax: { label: 'Maximum Fire Damage', pct: false, dp: 0 },
  frostMin: { label: 'Minimum Frost Damage', pct: false, dp: 0 },
  frostMax: { label: 'Maximum Frost Damage', pct: false, dp: 0 },
  lightMin: { label: 'Minimum Lightning Damage', pct: false, dp: 0 },
  lightMax: { label: 'Maximum Lightning Damage', pct: false, dp: 0 },
  dmgPct: { label: 'Damage', pct: true, dp: 0 },
  physPct: { label: 'Physical Damage', pct: true, dp: 0 },
  firePct: { label: 'Fire Damage', pct: true, dp: 0 },
  frostPct: { label: 'Frost Damage', pct: true, dp: 0 },
  lightPct: { label: 'Lightning Damage', pct: true, dp: 0 },
  atkSpeed: { label: 'Attack Speed', pct: true, dp: 0 },
  critChance: { label: 'Critical Chance', pct: true, dp: 0 },
  critMult: { label: 'Critical Damage', pct: true, dp: 0 },
  maxLife: { label: 'Max Life', pct: false, dp: 0 },
  lifeRegen: { label: 'Life Regen', pct: false, dp: 1 },
  lifeOnHit: { label: 'Life on Hit', pct: false, dp: 1 },
  lifeOnKill: { label: 'Life on Kill', pct: false, dp: 0 },
  maxMana: { label: 'Max Mana', pct: false, dp: 0 },
  manaRegen: { label: 'Mana Regen', pct: false, dp: 1 },
  armor: { label: 'Armour', pct: false, dp: 0 },
  fireRes: { label: 'Fire Resistance', pct: true, dp: 0 },
  frostRes: { label: 'Frost Resistance', pct: true, dp: 0 },
  lightRes: { label: 'Lightning Resistance', pct: true, dp: 0 },
  moveSpeed: { label: 'Movement Speed', pct: true, dp: 0 },
  cdr: { label: 'Cooldown Recovery', pct: true, dp: 0 },
  areaPct: { label: 'Area of Effect', pct: true, dp: 0 },
  goldFind: { label: 'Gold Find', pct: true, dp: 0 },
  magicFind: { label: 'Magic Find', pct: true, dp: 0 },
  stunChance: { label: 'Chance to Stun', pct: true, dp: 0 },
  blockChance: { label: 'Chance to Block', pct: true, dp: 0 },
  pickupPct: { label: 'Pickup Reach', pct: true, dp: 0 },
  poisonMin: { label: 'Minimum Poison Damage', pct: false, dp: 0 },
  poisonMax: { label: 'Maximum Poison Damage', pct: false, dp: 0 },
  poisonPct: { label: 'Poison Damage', pct: true, dp: 0 },
  poisonRes: { label: 'Poison Resistance', pct: true, dp: 0 },
  maxLifePct: { label: 'Max Life', pct: true, dp: 0 },
};

// =============================================================================================
// TUNING: BASES

/** Average hit of the plainest sword at item level 1. All weapon damage is derived from this. */
const SWORD_HIT_AT_LEVEL_1 = 5.5;
/** Every item level adds this share of the level-1 hit (a straight line, no cap). */
const HIT_GROWTH_PER_LEVEL = 0.22;
/** A weapon's minimum damage is about this share of its maximum. */
const MIN_DAMAGE_RATIO = 0.7;
/** Damage is balanced around this attack speed (the sword's): slower weapons hit harder, faster ones softer. */
const REFERENCE_APS = 1.3;
/** Damage per second of a two-handed melee weapon compared with a one-handed sword: it gives up a shield. */
const TWO_HANDER_DPS = 1.3;
/** Damage per second of a staff compared with a wand: it gives up a focus. */
const STAFF_DPS = 1.25;

/** Every kind of base has three names, weakest first. A name can drop once the item level reaches this. */
const BASE_TIER_MIN_ILVL: Three<number> = [1, 5, 10];
/** Weapon damage multiplier for name tiers 1-3. Kept small on purpose, so damage stays close to the curve above. */
const WEAPON_TIER_BONUS: Three<number> = [1, 1.04, 1.08];
/** Multiplier for the level-scaled bonuses of everything else (armour, life, mana, attributes). */
const GEAR_TIER_BONUS: Three<number> = [1, 1.15, 1.3];
/** How often a drop uses the best name unlocked at its item level. Otherwise it is an older, weaker name. */
const TOP_TIER_CHANCE = 0.7;

/**
 * One built-in bonus of a base. Either it grows with item level (`at1` at level 1, plus `perLevel`
 * for each level after, times GEAR_TIER_BONUS), or it is one fixed number per name tier (`tiers`).
 */
type ImplicitLine = { stat: StatKey; at1: number; perLevel: number } | { stat: StatKey; tiers: Three<number> };

interface WeaponDef {
  /** Also the id stem and the icon: the three bases are kind + 1, 2, 3 (e.g. 'sword2'). */
  kind: WeaponKind;
  /** 1 = one-handed, 2 = two-handed. */
  hands: 1 | 2;
  /** Attacks per second. */
  aps: number;
  /**
   * Damage per second compared with a one-handed sword of the same level (1 = the same). Damage per hit
   * is worked out from this and aps. One-handers and bows are 1 because an off-hand piece comes on top;
   * a two-hander that leaves the off-hand empty gets more to make up for it.
   */
  dps: number;
  names: Three<string>;
  /** Built-in bonuses besides the damage itself. */
  extra: readonly ImplicitLine[];
}

// Any character can use any weapon (Version 12), and the weapon decides the quick attack
// (defs.ts, WEAPON_TAP). The owner: "boil the melee weapons down to just sword"; "slower harder
// hitting variants is good" (the two-handed ones); "just a regular bow with a quiver off hand".
// Damage per second is kept within 10% inside each of three groups: one-handers (sword, wand),
// two-handers that go without an off-hand (greatsword, staff), and the bow.
const WEAPON_KINDS: readonly WeaponDef[] = [
  // one-handed (pairs with a shield), and its two-handed variant
  { kind: 'sword', hands: 1, aps: 1.3, dps: 1, names: ['Short Sword', 'Long Sword', 'War Sword'], extra: [] },
  { kind: 'greatsword', hands: 2, aps: 1.05, dps: TWO_HANDER_DPS, names: ['Iron Greatsword', 'Steel Greatsword', 'War Greatsword'], extra: [] },
  // two-handed, but a quiver still fits
  { kind: 'bow', hands: 2, aps: 1.4, dps: 1, names: ['Short Bow', 'Hunting Bow', 'Horn Bow'], extra: [] },
  // a one-handed wand (pairs with a focus), and its two-handed variant, the staff
  { kind: 'wand', hands: 1, aps: 1.5, dps: 1, names: ['Twig Wand', 'Carved Wand', 'Runed Wand'], extra: [{ stat: 'critChance', tiers: [2, 3, 4] }] },
  { kind: 'staff', hands: 2, aps: 1.0, dps: STAFF_DPS, names: ['Walking Staff', 'Carved Staff', 'Runed Staff'], extra: [{ stat: 'maxMana', at1: 10, perLevel: 2.5 }] },
];

/** A weapon's numbers (its hands, its speed, its damage, what is built into it), under another kind and other names. */
function asIf(like: WeaponKind, kind: ClassWeaponKind | WarriorWeaponKind, names: Three<string>): WeaponDef {
  const w = WEAPON_KINDS.find((d) => d.kind === like) as WeaponDef;
  return { ...w, kind, names };
}

/**
 * THE NEW CLASSES' WEAPONS (behind NEW_WEAPONS, defs.ts; off): each one class's own (defs.ts CLASS_WEAPON), and found only by
 * a hero of that class (pickBase), as often as each other kind is. Its numbers are another weapon's, all of them: the Veteran's
 * brawler's wraps the greatsword's (two hands, and nothing goes in the other: no off-hand piece pairs with them); the
 * Warlock's demonic tome the wand's (a focus beside it); the Tinkerer's wrench the sword's (a shield beside it). Their names are
 * a proposal, his to change (the plainest tome is called as he called it, a demonic tome). Their bases are apart from
 * ITEM_BASES (CLASS_BASES).
 */
const CLASS_WEAPON_DEFS: readonly WeaponDef[] = [
  asIf('greatsword', 'wraps', ["Brawler's Wraps", 'Studded Wraps', 'War Wraps']),
  asIf('wand', 'tome', ['Demonic Tome', 'Chained Tome', 'Pact Tome']),
  asIf('sword', 'wrench', ['Iron Wrench', 'Steel Wrench', 'War Wrench']),
  // (THE WARRIOR'S THREE WEAPONS, behind WARRIOR_TREE2: his battle axe and warhammer, the greatsword's numbers; found by none, his
  // greatswords found become his own: asWarriorWeapon)
  asIf('greatsword', 'battleaxe', ['Iron Battle Axe', 'Steel Battle Axe', 'War Axe']),
  asIf('greatsword', 'warhammer', ['Iron Warhammer', 'Steel Warhammer', 'War Maul']),
];

/**
 * Weapons that were in the game until Version 12, and the kind that took the place of each: a
 * saved item of one of these becomes that kind, keeping its level, its affixes and its word.
 */
const OLD_WEAPON: Record<OldWeaponKind, WeaponKind> = { axe: 'sword', mace: 'sword', maul: 'greatsword', longbow: 'bow' };

/**
 * THE NEW CLASSES' WEAPONS renamed before they were ever on: the Warlock's was the 'grimoire' until the art chat painted it as
 * his demonic tome ('tome'). The switch was never on in a release, so no save should hold one; a piece that does loads as the
 * tome of the same name tier (migrateItem), as an old weapon does.
 */
const RENAMED_WEAPON: Readonly<Record<string, ClassWeaponKind>> = { grimoire: 'tome' };

interface OffhandDef {
  /** Also the id stem and the icon: the three bases are kind + 1, 2, 3 (e.g. 'shield2'). */
  kind: OffhandKind;
  /** The main-hand weapon kinds it can be worn with (see canPair). */
  pairsWith: readonly WeaponKind[];
  names: Three<string>;
  implicit: readonly ImplicitLine[];
}

// (THE NEW CLASSES' WEAPONS: a shield goes with the Tinkerer's wrench too, a focus with the Warlock's demonic tome; nothing with the wraps)
const OFFHAND_KINDS: readonly OffhandDef[] = [
  { kind: 'shield', pairsWith: ['sword', 'wrench'], names: ['Iron Buckler', 'Steel Shield', 'War Shield'], implicit: [{ stat: 'armor', at1: 7, perLevel: 4.5 }, { stat: 'maxLife', at1: 5, perLevel: 2 }] },
  { kind: 'quiver', pairsWith: ['bow'], names: ['Hide Quiver', 'Leather Quiver', 'Studded Quiver'], implicit: [{ stat: 'critChance', tiers: [3, 4, 5] }, { stat: 'atkSpeed', tiers: [2, 3, 4] }] },
  { kind: 'focus', pairsWith: ['wand', 'tome'], names: ['Glass Focus', 'Crystal Focus', 'Runed Focus'], implicit: [{ stat: 'maxMana', at1: 8, perLevel: 2.5 }, { stat: 'cdr', tiers: [2, 3, 4] }] },
];

/** Gear any class can wear. */
interface GearDef {
  /** Id stem: the three bases are id + 1, 2, 3 (e.g. 'plate2'). Saved games store these, so never rename one. */
  id: string;
  slot: Slot;
  icon: IconKey;
  names: Three<string>;
  implicit: readonly ImplicitLine[];
}

// Name ladders, so a tier is recognisable at a glance: metal is Iron -> Steel -> War,
// leather is Hide -> Leather -> Studded, cloth is Linen -> Silk -> Velvet.
const GEAR_KINDS: readonly GearDef[] = [
  // helm slot
  { id: 'helm', slot: 'helm', icon: 'helm', names: ['Iron Cap', 'Steel Helm', 'War Helm'], implicit: [{ stat: 'armor', at1: 5, perLevel: 3 }] },
  { id: 'hood', slot: 'helm', icon: 'hood', names: ['Cloth Hood', 'Leather Hood', 'Mail Hood'], implicit: [{ stat: 'armor', at1: 3, perLevel: 1.8 }, { stat: 'maxLife', at1: 5, perLevel: 2 }] },
  // (THE CLOTH COWL, the Barrier gear's own head: the art chat's picture, his “Yes, both are right (Recommended)”, 26 Nov 2026; a Cowl, not
  // a Hood, since every Hood is leather to the Barrier's rules (loot.gd base_family); its mana is Barrier there, as the robe's)
  { id: 'cowl', slot: 'helm', icon: 'cowl', names: ['Linen Cowl', 'Silk Cowl', 'Velvet Cowl'], implicit: [{ stat: 'maxMana', at1: 5, perLevel: 1.5 }] },
  // chest slot
  { id: 'plate', slot: 'chest', icon: 'armor', names: ['Iron Plate', 'Steel Plate', 'War Plate'], implicit: [{ stat: 'armor', at1: 8, perLevel: 5 }] },
  { id: 'jerkin', slot: 'chest', icon: 'armor', names: ['Hide Jerkin', 'Leather Jerkin', 'Studded Jerkin'], implicit: [{ stat: 'armor', at1: 5, perLevel: 3 }, { stat: 'moveSpeed', tiers: [2, 3, 4] }] },
  { id: 'robe', slot: 'chest', icon: 'robe', names: ['Linen Robe', 'Silk Robe', 'Velvet Robe'], implicit: [{ stat: 'maxMana', at1: 10, perLevel: 3 }, { stat: 'armor', at1: 2, perLevel: 1.2 }] },
  // gloves slot
  { id: 'gauntlets', slot: 'gloves', icon: 'gloves', names: ['Iron Gauntlets', 'Steel Gauntlets', 'War Gauntlets'], implicit: [{ stat: 'armor', at1: 3, perLevel: 2 }] },
  { id: 'leathergloves', slot: 'gloves', icon: 'gloves', names: ['Hide Gloves', 'Leather Gloves', 'Studded Gloves'], implicit: [{ stat: 'atkSpeed', tiers: [3, 4, 5] }] },
  { id: 'silkgloves', slot: 'gloves', icon: 'gloves', names: ['Linen Gloves', 'Silk Gloves', 'Velvet Gloves'], implicit: [{ stat: 'maxMana', at1: 5, perLevel: 1.5 }] },
  // belt slot
  { id: 'leatherbelt', slot: 'belt', icon: 'belt', names: ['Hide Belt', 'Leather Belt', 'Studded Belt'], implicit: [{ stat: 'maxLife', at1: 6, perLevel: 2 }] },
  { id: 'heavybelt', slot: 'belt', icon: 'belt', names: ['Iron Belt', 'Steel Belt', 'War Belt'], implicit: [{ stat: 'armor', at1: 3, perLevel: 2 }] },
  { id: 'sash', slot: 'belt', icon: 'belt', names: ['Linen Sash', 'Silk Sash', 'Velvet Sash'], implicit: [{ stat: 'maxMana', at1: 5, perLevel: 1.5 }] },
  // boots slot
  { id: 'greaves', slot: 'boots', icon: 'boots', names: ['Iron Greaves', 'Steel Greaves', 'War Greaves'], implicit: [{ stat: 'armor', at1: 3, perLevel: 2 }] },
  { id: 'leatherboots', slot: 'boots', icon: 'boots', names: ['Hide Boots', 'Leather Boots', 'Studded Boots'], implicit: [{ stat: 'moveSpeed', tiers: [4, 6, 8] }] },
  // (THE CLOTH SLIPPERS, the Barrier gear's own feet: the art chat's picture, his same yes)
  { id: 'slippers', slot: 'boots', icon: 'slippers', names: ['Linen Slippers', 'Silk Slippers', 'Velvet Slippers'], implicit: [{ stat: 'maxMana', at1: 5, perLevel: 1.5 }] },
  // ring slot: red stones give life, blue stones give mana
  { id: 'lifering', slot: 'ring', icon: 'ring', names: ['Jasper Ring', 'Garnet Ring', 'Ruby Ring'], implicit: [{ stat: 'maxLife', at1: 5, perLevel: 1.5 }] },
  { id: 'manaring', slot: 'ring', icon: 'ring', names: ['Azurite Ring', 'Topaz Ring', 'Sapphire Ring'], implicit: [{ stat: 'maxMana', at1: 4, perLevel: 1.2 }] },
  // amulet slot: one attribute each
  { id: 'stramulet', slot: 'amulet', icon: 'amulet', names: ['Flint Amulet', 'Onyx Amulet', 'Obsidian Amulet'], implicit: [{ stat: 'str', at1: 2, perLevel: 0.4 }] },
  { id: 'dexamulet', slot: 'amulet', icon: 'amulet', names: ['Jade Amulet', 'Peridot Amulet', 'Emerald Amulet'], implicit: [{ stat: 'dex', at1: 2, perLevel: 0.4 }] },
  { id: 'intamulet', slot: 'amulet', icon: 'amulet', names: ['Quartz Amulet', 'Opal Amulet', 'Amethyst Amulet'], implicit: [{ stat: 'int', at1: 2, perLevel: 0.4 }] },
];

// =============================================================================================
// TUNING: DROPS

/** Chance weights for the slot of a random drop. */
const SLOT_WEIGHTS: Record<Slot, number> = { mainhand: 18, offhand: 9, chest: 12, helm: 11, gloves: 11, belt: 9, boots: 11, ring: 12, amulet: 7 };
/**
 * With RollOpts.forWeapon set, this share of main-hand drops is the kind of weapon the hero is
 * carrying, and this share of off-hand drops the piece that goes with it; the rest is any kind.
 * (Until Version 12 four in five were pieces of the hero's own class. Now nothing is anyone's own:
 * half of what is found fits the weapon in hand, and the other half is there to tempt.)
 */
const HELD_PIECE_CHANCE = 0.5;
/**
 * Character level needed to equip an item: its item level (the dungeon it was rolled for), never
 * below 1. Until Version 11.1 it was item level x 2 - 1 (1, 3, 5, ...), which went with a pace of
 * about two levels a dungeon. Levels now come half as often (TUNE.xpScale), and a character
 * arriving in dungeon 5 at level 7 could wear nothing that fell there: tools/count_levels.ts
 * prints the level a character has at the end of each dungeon, which must stay at or above this.
 */
const REQ_LEVEL_PER_ILVL = 1;
const REQ_LEVEL_OFFSET = 0;

/** The character level an item of this item level asks for. */
export function reqLevelFor(ilvl: number): number {
  const v = Number.isFinite(ilvl) ? Math.floor(ilvl) : 1;
  return Math.max(1, REQ_LEVEL_PER_ILVL * v + REQ_LEVEL_OFFSET);
}

/**
 * Chances in 100 of Normal, Magic and Rare. Rarity grows as you play (the owner, 4 Oct 2026:
 * "early on there can be white rarity gear with only a few blue items, yellow items should be
 * pretty rare": the good things on gear are meant to be put there with words). In the first
 * dungeon they are RARITY_START; every dungeon after it moves RARITY_STEP from Normal to Magic and
 * to Rare, until those reach RARITY_CAP (Magic at dungeon 13, Rare at dungeon 11). Magic find
 * multiplies the chances of Magic and Rare by (1 + magicFind / 100).
 */
const RARITY_START: Three<number> = [89, 10, 1];
const RARITY_STEP: readonly [magic: number, rare: number] = [2.2, 0.4];
const RARITY_CAP: readonly [magic: number, rare: number] = [36, 5];
/** A Magic item has 1 affix, or with this chance 2 (one prefix and one suffix). */
const MAGIC_TWO_AFFIX_CHANCE = 0.4;
/** A Rare item has 3 affixes, or with this chance 4 (two prefixes and two suffixes). */
const RARE_FOUR_AFFIX_CHANCE = 0.4;
/** With an odd number of affixes (1 or 3), how often the odd one out is a prefix rather than a suffix. */
const ODD_AFFIX_IS_PREFIX_CHANCE = 0.5;

// =============================================================================================
// TUNING: AFFIXES

/** First item level of affix tiers 1-4: the bands are 1-3, 4-7, 8-12 and 13+. The tier picks the label word. */
const AFFIX_TIER_FROM_ILVL: Four<number> = [1, 4, 8, 13];
/** Affix ranges are written down at these two item levels. Other levels lie on the straight line through them. */
const AFFIX_LOW_ILVL = 1;
const AFFIX_HIGH_ILVL = 15;
/** An "Adds X-Y Damage" affix averages this share of a same-level plain sword hit. */
const ADDED_DAMAGE_SHARE: Range = [0.2, 0.3];
/** Every affix family is equally likely unless its row in AFFIX_FAMILIES ends with its own weight. */
const DEFAULT_AFFIX_WEIGHT = 10;

// What an affix does past AFFIX_HIGH_ILVL:
/**
 * POISON DAMAGE, ITS OWN KIND, AS FIRE IS (his words, 12 Nov 2026, asked how a unique axe's poison should hurt: “There really
 * should be poison damage in the game”; then, “Over a few seconds, stacking (Recommended)” and “On all gear, like fire
 * (Recommended)”). On: gear rolls Poison Damage and Poison Resistance as it rolls fire's, and the Poison word burned into gear
 * gives poison's own (elementImbue), flat poison on a weapon, gloves and a ring. The stats themselves always work where a piece
 * has them (game/game.ts: the hero's poison of every kind more, flat poison on a hit that poisons, poison on him resisted): with
 * this off, nothing has them. ON, at his yes with the leveling uniques, 12 Nov 2026: “Switch them on now”.
 */
export const POISON_DMG = { on: true };
const POISON_STATS = new Set<string>(['poisonPct', 'poisonRes']);

/** Plain amounts (life, armour, attributes...) keep climbing at the same pace, as monsters do. */
const GROWS = true;
/** Percentages stay at their level-15 range, so stacking them cannot run away in deep dungeons. */
const LEVELS_OFF = false;

// Slot groups used by the affix and imbue tables.
const ALL_SLOTS: readonly Slot[] = SLOTS;
const NOT_MAINHAND: readonly Slot[] = ['offhand', 'helm', 'chest', 'gloves', 'belt', 'boots', 'amulet', 'ring'];
/** Pieces that can carry armour. */
const ARMOUR_SLOTS: readonly Slot[] = ['offhand', 'helm', 'chest', 'gloves', 'belt', 'boots'];
/** The damage-dealing pieces. */
const OFFENCE_SLOTS: readonly Slot[] = ['mainhand', 'gloves', 'ring', 'amulet'];
/** The same plus the off-hand, for the damage affixes an off-hand shares with them. */
const OFFENCE_AND_OFFHAND: readonly Slot[] = ['mainhand', 'offhand', 'gloves', 'ring', 'amulet'];
/** The protective pieces. */
const DEFENCE_SLOTS: readonly Slot[] = ['offhand', 'helm', 'chest', 'belt', 'boots'];
const REGEN_SLOTS: readonly Slot[] = ['offhand', 'helm', 'chest', 'belt', 'ring', 'amulet'];
const FIND_SLOTS: readonly Slot[] = ['helm', 'belt', 'boots', 'ring', 'amulet'];

interface FamilyDef {
  /** An affix id is this plus its tier, e.g. 'life3'. Saved games store these, so never rename one. */
  id: string;
  kind: 'prefix' | 'suffix';
  /** The stat it grants. 'damage' is the special pair dmgMin + dmgMax ("Adds X-Y Damage"). */
  stat: StatKey | 'damage';
  /** The slots it may appear on. */
  slots: readonly Slot[];
  /** [lowest, highest] roll at item level 1 and at item level 15. */
  at1: Range;
  at15: Range;
  /** GROWS or LEVELS_OFF. */
  grows: boolean;
  /** Name fragment for tiers 1-4. */
  labels: Four<string>;
  /** Relative chance to be picked among the affixes allowed on the slot. */
  weight: number;
}

// One item never carries two affixes of the same family.
const AFFIX_FAMILIES: readonly FamilyDef[] = [
  //     id           stat          slots               level 1     level 15    past 15     tier 1 .. tier 4 label
  prefix('life',      'maxLife',    NOT_MAINHAND,       [8, 15],    [50, 80],   GROWS,      ['Hearty', 'Hardy', 'Stalwart', 'Undying']),
  prefix('mana',      'maxMana',    NOT_MAINHAND,       [6, 12],    [35, 60],   GROWS,      ['Glimmering', 'Flowing', 'Brimming', 'Boundless']),
  prefix('armor',     'armor',      ARMOUR_SLOTS,       [4, 8],     [40, 70],   GROWS,      ['Padded', 'Sturdy', 'Reinforced', 'Impervious']),
  prefix('dmg',       'dmgPct',     OFFENCE_AND_OFFHAND, [6, 12],   [25, 45],   LEVELS_OFF, ['Keen', 'Fierce', 'Wrathful', 'Ruinous']),
  prefix('adddmg',    'damage',     OFFENCE_SLOTS,      addedDamageAt(AFFIX_LOW_ILVL), addedDamageAt(AFFIX_HIGH_ILVL), GROWS, ['Barbed', 'Spiked', 'Serrated', 'Rending']),
  prefix('phys',      'physPct',    OFFENCE_SLOTS,      [6, 12],    [25, 45],   LEVELS_OFF, ['Heavy', 'Forceful', 'Crushing', 'Sundering']),
  prefix('fire',      'firePct',    OFFENCE_AND_OFFHAND, [6, 12],   [25, 45],   LEVELS_OFF, ['Smoky', 'Kindled', 'Blazing', 'Infernal']),
  prefix('frost',     'frostPct',   OFFENCE_AND_OFFHAND, [6, 12],   [25, 45],   LEVELS_OFF, ['Chilly', 'Frosted', 'Icebound', 'Glacial']),
  prefix('light',     'lightPct',   OFFENCE_AND_OFFHAND, [6, 12],   [25, 45],   LEVELS_OFF, ['Static', 'Crackling', 'Arcing', 'Thundering']),

  suffix('str',       'str',        ALL_SLOTS,          [2, 5],     [10, 18],   GROWS,      ['of the Ram', 'of the Boar', 'of the Bull', 'of the Bear']),
  suffix('dex',       'dex',        ALL_SLOTS,          [2, 5],     [10, 18],   GROWS,      ['of the Hare', 'of the Fox', 'of the Hawk', 'of the Lynx']),
  suffix('int',       'int',        ALL_SLOTS,          [2, 5],     [10, 18],   GROWS,      ['of the Novice', 'of the Scribe', 'of the Sage', 'of the Oracle']),
  suffix('aspd',      'atkSpeed',   ['mainhand', 'gloves', 'ring'], [4, 7], [10, 18], LEVELS_OFF, ['of Briskness', 'of Haste', 'of Zeal', 'of Frenzy']),
  suffix('crit',      'critChance', OFFENCE_AND_OFFHAND, [2, 4],    [6, 10],    LEVELS_OFF, ['of Focus', 'of Insight', 'of Precision', 'of Certainty']),
  suffix('critdmg',   'critMult',   ['mainhand', 'amulet'], [10, 18], [30, 50],   LEVELS_OFF, ['of Spite', 'of Malice', 'of Cruelty', 'of Execution']),
  suffix('move',      'moveSpeed',  ['boots'],          [5, 8],     [12, 20],   LEVELS_OFF, ['of the Path', 'of the Road', 'of the Wind', 'of the Gale']),
  suffix('liferegen', 'lifeRegen',  REGEN_SLOTS,        [0.3, 0.6], [2, 4],     GROWS,      ['of Mending', 'of Renewal', 'of Regrowth', 'of Rebirth']),
  suffix('manaregen', 'manaRegen',  REGEN_SLOTS,        [0.3, 0.6], [2, 4],     GROWS,      ['of Calm', 'of Clarity', 'of Serenity', 'of the Font']),
  suffix('loh',       'lifeOnHit',  ['mainhand', 'ring', 'gloves'], [0.5, 1], [3, 5], GROWS,  ['of Sipping', 'of Thirst', 'of Feasting', 'of Devouring']),
  suffix('lok',       'lifeOnKill', ['mainhand', 'ring', 'amulet'], [2, 4], [10, 18], GROWS,  ['of Gleaning', 'of Reaping', 'of Harvest', 'of Carnage']),
  suffix('cdr',       'cdr',        ['offhand', 'helm', 'amulet'], [3, 5],     [8, 14],    LEVELS_OFF, ['of Timing', 'of Readiness', 'of Recovery', 'of Quickening']),
  suffix('area',      'areaPct',    ['mainhand', 'amulet'], [5, 9],   [15, 25],   LEVELS_OFF, ['of Reach', 'of Breadth', 'of Expanse', 'of the Horizon']),
  suffix('fireres',   'fireRes',    NOT_MAINHAND,       [8, 14],    [25, 40],   LEVELS_OFF, ['of the Hearth', 'of the Brazier', 'of the Forge', 'of the Pyre']),
  suffix('frostres',  'frostRes',   NOT_MAINHAND,       [8, 14],    [25, 40],   LEVELS_OFF, ['of Wool', 'of Fur', 'of the Thaw', 'of Midsummer']),
  suffix('lightres',  'lightRes',   NOT_MAINHAND,       [8, 14],    [25, 40],   LEVELS_OFF, ['of Grounding', 'of Earthing', 'of the Lull', 'of Clear Skies']),
  // (POISON DAMAGE, as fire's: rolled only with POISON_DMG on, pickFamilies; with it off, every roll is as it was)
  prefix('poison',    'poisonPct',  OFFENCE_AND_OFFHAND, [6, 12],   [25, 45],   LEVELS_OFF, ['Noxious', 'Venomous', 'Virulent', 'Pestilent']),
  suffix('poisonres', 'poisonRes',  NOT_MAINHAND,       [8, 14],    [25, 40],   LEVELS_OFF, ['of the Antidote', 'of Purity', 'of the Cure', 'of Immunity']),
  suffix('gold',      'goldFind',   FIND_SLOTS,         [8, 15],    [30, 50],   LEVELS_OFF, ['of Pennies', 'of Coin', 'of Plenty', 'of Riches']),
  suffix('mf',        'magicFind',  FIND_SLOTS,         [8, 15],    [30, 50],   LEVELS_OFF, ['of Luck', 'of Omens', 'of Windfall', 'of Providence']),
  // (Version 19.3: two stats that come only from a word burned into gear, never rolled on a drop: weight 0. Their sizes are set here, for the imbue.)
  prefix('stun',      'stunChance', ALL_SLOTS,          [3, 5],     [8, 12],    LEVELS_OFF, ['Jarring', 'Stunning', 'Dazing', 'Shattering'], 0),
  prefix('block',     'blockChance', ALL_SLOTS,         [3, 5],     [8, 12],    LEVELS_OFF, ['Braced', 'Guarded', 'Bulwarked', 'Unbroken'], 0),
  // (Version 23.8: Pulling's, the same: gold and orbs fly to the hero from further; burned in at about his doc's +50%)
  prefix('pickup',    'pickupPct',  ALL_SLOTS,          [25, 35],   [35, 45],   LEVELS_OFF, ['Drawing', 'Gathering', 'Beckoning', 'Hauling'], 0),
];

// Row builders for the table above. An optional last argument overrides DEFAULT_AFFIX_WEIGHT for that row.
function prefix(id: string, stat: FamilyDef['stat'], slots: readonly Slot[], at1: Range, at15: Range, grows: boolean, labels: Four<string>, weight = DEFAULT_AFFIX_WEIGHT): FamilyDef {
  return { id, kind: 'prefix', stat, slots, at1, at15, grows, labels, weight };
}

function suffix(id: string, stat: FamilyDef['stat'], slots: readonly Slot[], at1: Range, at15: Range, grows: boolean, labels: Four<string>, weight = DEFAULT_AFFIX_WEIGHT): FamilyDef {
  return { id, kind: 'suffix', stat, slots, at1, at15, grows, labels, weight };
}

// =============================================================================================
// TUNING: IMBUES (a power word burned into a gear piece)

/** An imbue rolls in the range of a same-level affix of the same stat, times this. */
const IMBUE_STRENGTH = 1.2;

/**
 * EVERY WORD ON GEAR (his words, 8 Nov 2026, 06:44 and 06:45, of the words: “Do the sounds, then I want every tune in the
 * game to be used on an item”, “Every rune sorry”, and of the new ones, “And those all craftable as well”). Until then a
 * melded word and a ranked one went on attacks only. Now a MELDED word burned into a piece gives one property of each of
 * its two words, in the one place: each this much of what that word gives alone (two for the room of one, so each a
 * little less); a RANKED word gives what its word gives, half as strong again (as rank II is on an attack).
 */
export const MELD_GEAR_STRENGTH = 0.75;
export const RANK_GEAR_STRENGTH = 1.5;

/** How many properties a piece holds in all: the affixes it came with and the words burned into it. */
export const ITEM_ROOM = 4;

type ImbueChoice = readonly ['prefix' | 'suffix', StatKey];
interface ImbueRule {
  slots: readonly Slot[];
  /** One, two or three choices. With more than one, imbueItem picks one at random. */
  options: readonly ImbueChoice[];
  /**
   * CRAFTING EVERY MOD (his “Yes, build it as listed (Recommended)”, 3 Dec 2026, to docs/gameplay/crafting_every_mod.md; his words
   * that day, “I need crafting to be able to add all mods available on gear”): how many of the last choices were added then, each
   * a mod the piece can be found with that no word burned into it before. A melded word's pairs with one of them come after all
   * its pairs of before (imbueOptions), so that a meld keeps the first two pairs it had.
   */
  late?: number;
}

/**
 * Word -> what it becomes on each slot. Every word lists every slot exactly once. The main hand,
 * gloves, ring and amulet get the offensive version; off-hand, helm, chest, belt and boots the
 * protective one.
 */
const IMBUE_TABLE: Record<BaseWordId, readonly ImbueRule[]> = {
  power: [
    // (FLAT DAMAGE: “Adds X-Y Damage” on a weapon, gloves and a ring)
    { slots: ['mainhand', 'gloves', 'ring'], options: [['prefix', 'physPct'], ['prefix', 'dmgMin'], ['suffix', 'str']] },
    // (CRAFTING EVERY MOD: and Adds X-Y Damage on an amulet, as on a ring)
    { slots: ['amulet'], options: [['prefix', 'physPct'], ['suffix', 'str'], ['prefix', 'dmgMin']], late: 1 },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'armor'], ['suffix', 'str']] },
  ],
  // (Swift's cooldown recovery on a piece that keeps him is dodge in the Godot game: loot.gd _defence_option. CRAFTING EVERY MOD: and
  // on gloves and boots, the two leather pieces it could not reach)
  swift: [
    { slots: ['mainhand', 'ring', 'amulet'], options: [['prefix', 'atkSpeed'], ['suffix', 'dex']] },
    { slots: ['gloves'], options: [['prefix', 'atkSpeed'], ['suffix', 'dex'], ['prefix', 'cdr']], late: 1 },
    { slots: ['boots'], options: [['prefix', 'moveSpeed'], ['suffix', 'dex'], ['prefix', 'cdr']], late: 1 },
    { slots: ['offhand', 'helm', 'chest', 'belt'], options: [['prefix', 'cdr'], ['suffix', 'dex']] },
  ],
  twin: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'critChance'], ['suffix', 'dex']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'critMult'], ['suffix', 'dex']] },
  ],
  fire: elementImbue('firePct', 'fireRes', 'fireMin'),
  frost: elementImbue('frostPct', 'frostRes', 'frostMin'),
  lightning: elementImbue('lightPct', 'lightRes', 'lightMin'),
  leech: [
    { slots: ['mainhand'], options: [['prefix', 'lifeOnHit'], ['suffix', 'lifeOnKill']] },
    // (CRAFTING EVERY MOD: and Max Life on gloves, a ring and an amulet: Leech the life word)
    { slots: ['gloves', 'ring', 'amulet'], options: [['prefix', 'lifeOnHit'], ['suffix', 'lifeOnKill'], ['prefix', 'maxLife']], late: 1 },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'maxLife'], ['suffix', 'lifeRegen']] },
  ],
  volatile: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'areaPct'], ['suffix', 'int']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'maxMana'], ['suffix', 'int']] },
  ],
  // THE NEW WORDS (his doc "Wordsmith: The New Words", his yes of 8 Oct 2026, 16:53): Heavy a chance
  // to stun, Precise critical chance, Frenzied attack speed, Guarding a chance to block (his own
  // words page's gear for three of them); each, or its attribute
  heavy: [
    { slots: ['mainhand', 'ring', 'amulet'], options: [['prefix', 'stunChance'], ['suffix', 'str']] },
    // (CRAFTING EVERY MOD: and Armour on gloves: Heavy the armour word)
    { slots: ['gloves'], options: [['prefix', 'stunChance'], ['suffix', 'str'], ['prefix', 'armor']], late: 1 },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'armor'], ['suffix', 'str']] },
  ],
  precise: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'critChance'], ['suffix', 'dex']] },
    // (CRAFTING EVERY MOD: and Critical Chance on the off-hand)
    { slots: ['offhand'], options: [['prefix', 'critMult'], ['suffix', 'dex'], ['prefix', 'critChance']], late: 1 },
    { slots: ['helm', 'chest', 'belt', 'boots'], options: [['prefix', 'critMult'], ['suffix', 'dex']] },
  ],
  frenzied: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'atkSpeed'], ['suffix', 'str']] },
    // (CRAFTING EVERY MOD: and Attack Speed on the off-hand, a quiver's own)
    { slots: ['offhand'], options: [['prefix', 'moveSpeed'], ['suffix', 'str'], ['prefix', 'atkSpeed']], late: 1 },
    { slots: ['helm', 'chest', 'belt', 'boots'], options: [['prefix', 'moveSpeed'], ['suffix', 'str']] },
  ],
  guarding: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'blockChance'], ['suffix', 'str']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'blockChance'], ['suffix', 'str']] },
  ],
  // THE CITY'S WORDS (Version 23.8; his doc "Wordsmith: The New Words", his yes of 8 Oct 2026, 16:53): Pulling gold and orbs
  // flying to you from further; Splitting more damage, or Dexterity; Hexing more damage, or Intelligence; Stilling faster
  // cooldowns, or Intelligence
  pulling: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'pickupPct']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'pickupPct']] },
  ],
  splitting: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'dex']] },
    // (CRAFTING EVERY MOD: and more damage on the off-hand, as on the weapon)
    { slots: ['offhand'], options: [['suffix', 'dex'], ['prefix', 'dmgPct']], late: 1 },
    { slots: ['helm', 'chest', 'belt', 'boots'], options: [['suffix', 'dex']] },
  ],
  hexing: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'int']] },
    // (CRAFTING EVERY MOD: and more damage on the off-hand, as on the weapon)
    { slots: ['offhand'], options: [['suffix', 'int'], ['prefix', 'dmgPct']], late: 1 },
    { slots: ['helm', 'chest', 'belt', 'boots'], options: [['suffix', 'int']] },
  ],
  stilling: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'cdr'], ['suffix', 'int']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'cdr'], ['suffix', 'int']] },
  ],
  // (BINDING: more damage or Strength on what strikes; armour or Strength on what keeps)
  binding: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'str']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'armor'], ['suffix', 'str']] },
  ],
  // THE LAST WORDS (8 Nov 2026; his words, of them, “And those all craftable as well”): each its own on what strikes, or its
  // attribute; something of the same mind on what keeps
  // (PIERCING: critical damage, or Dexterity)
  piercing: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'critMult'], ['suffix', 'dex']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'critMult'], ['suffix', 'dex']] },
  ],
  // (BLEEDING: physical damage or Strength; life coming back, or Strength)
  bleeding: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'physPct'], ['suffix', 'str']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'lifeRegen'], ['suffix', 'str']] },
  ],
  // (REAPING: life on a kill, or Intelligence; faster cooldowns, or Intelligence)
  reaping: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'lifeOnKill'], ['suffix', 'int']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'cdr'], ['suffix', 'int']] },
  ],
  // (CULLING: more damage or Strength; more life or Strength)
  culling: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'str']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'maxLife'], ['suffix', 'str']] },
  ],
  // (SURGING: a bigger area, or Intelligence; mana, or Intelligence)
  surging: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'areaPct'], ['suffix', 'int']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'manaRegen'], ['suffix', 'int']] },
  ],
  // (PLUNDERING: more gold, or Dexterity; better finds, or Dexterity)
  plundering: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'goldFind'], ['suffix', 'dex']] },
    // (CRAFTING EVERY MOD: and Gold Find on the pieces that keep him, as on those that strike)
    { slots: DEFENCE_SLOTS, options: [['prefix', 'magicFind'], ['suffix', 'dex'], ['prefix', 'goldFind']], late: 1 },
  ],
  // (MIRRORING: more damage, or Intelligence; a chance to block, or Intelligence)
  mirroring: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'int']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'blockChance'], ['suffix', 'int']] },
  ],
  // HIS THREE NEW WORDS (9 Nov 2026; every word craftable, his 8 Nov “And those all craftable as well”)
  // (LASTING: more damage or Intelligence; life coming back, or Intelligence)
  lasting: [
    { slots: ['mainhand', 'gloves'], options: [['prefix', 'dmgPct'], ['suffix', 'int']] },
    // (CRAFTING EVERY MOD: and life coming back on a ring and an amulet)
    { slots: ['ring', 'amulet'], options: [['prefix', 'dmgPct'], ['suffix', 'int'], ['prefix', 'lifeRegen']], late: 1 },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'lifeRegen'], ['suffix', 'int']] },
  ],
  // (FLEETING: faster cooldowns, or Dexterity, on either)
  fleeting: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'cdr'], ['suffix', 'dex']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'cdr'], ['suffix', 'dex']] },
  ],
  // (VAST: a bigger area, or Strength; armour, or Strength)
  vast: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'areaPct'], ['suffix', 'str']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'armor'], ['suffix', 'str']] },
  ],
  // (with POISON_DMG off, no poison damage or poison resistance on gear: poison grows with all damage, and is outlasted with life;
  // on, poison's own, as fire's: POISON_IMBUE)
  poison: [
    { slots: OFFENCE_SLOTS, options: [['prefix', 'dmgPct'], ['suffix', 'dex']] },
    { slots: DEFENCE_SLOTS, options: [['prefix', 'maxLife'], ['suffix', 'dex']] },
  ],
};

/** The Poison word on gear with POISON_DMG on: poison's own, as the elements' (elementImbue). */
function poisonImbue(): readonly ImbueRule[] {
  return POISON_IMBUE ?? (POISON_IMBUE = elementImbue('poisonPct', 'poisonRes', 'poisonMin'));
}
let POISON_IMBUE: ImbueRule[] | null = null;
/** The table a base word goes by on gear: the Poison word's own with POISON_DMG on. */
function imbueTable(word: BaseWordId): readonly ImbueRule[] | undefined {
  return word === 'poison' && POISON_DMG.on ? poisonImbue() : IMBUE_TABLE[word];
}

/** The three element words share one pattern: damage on the weapon, resistance on protective pieces, either on the rest. */
function elementImbue(damage: StatKey, resistance: StatKey, flat: StatKey): ImbueRule[] {
  // (FLAT DAMAGE on a weapon, gloves and a ring: his 8 Nov 2026 “Craftabke on weapons and gloves and rings”)
  return [
    { slots: ['mainhand'], options: [['prefix', damage], ['prefix', flat]] },
    { slots: ['gloves', 'ring'], options: [['prefix', damage], ['prefix', flat], ['suffix', resistance]] },
    { slots: ['amulet'], options: [['prefix', damage], ['suffix', resistance]] },
    // (CRAFTING EVERY MOD: and its damage on the off-hand, as on the amulet)
    { slots: ['offhand'], options: [['suffix', resistance], ['prefix', damage]], late: 1 },
    { slots: ['helm', 'chest', 'belt', 'boots'], options: [['suffix', resistance]] },
  ];
}

// =============================================================================================
// TUNING: NAMES OF RARE ITEMS ("<first word> <second word>", e.g. "Grim Fang")

const RARE_FIRST_WORDS: readonly string[] = [
  'Grim', 'Ash', 'Dusk', 'Hollow', 'Ember', 'Storm', 'Dread', 'Pale', 'Blight', 'Raven', 'Cinder', 'Gloom',
  'Thorn', 'Wraith', 'Rune', 'Bone', 'Shadow', 'Frost', 'Blood', 'Iron', 'Night', 'Bitter', 'Doom', 'Sorrow',
];

/** The second word depends on the slot (for an off-hand: on its kind), so the name suits the item. */
type RareNameGroup = Exclude<Slot, 'offhand'> | OffhandKind;
const RARE_SECOND_WORDS: Record<RareNameGroup, readonly string[]> = {
  mainhand: ['Fang', 'Bite', 'Bane', 'Thirst', 'Song', 'Sting', 'Spite', 'Wrath', 'Howl', 'Ruin', 'Call', 'Scar'],
  shield: ['Wall', 'Bulwark', 'Aegis', 'Rampart', 'Bastion', 'Barrier', 'Shelter', 'Refuge'],
  quiver: ['Flight', 'Volley', 'Nest', 'Sheaf', 'Hail', 'Barb', 'Feather', 'Flock'],
  focus: ['Orb', 'Prism', 'Lens', 'Sigil', 'Whisper', 'Dream', 'Riddle', 'Glyph'],
  helm: ['Crown', 'Brow', 'Visage', 'Gaze', 'Crest', 'Cowl', 'Mask', 'Veil'],
  chest: ['Shell', 'Hide', 'Mantle', 'Ward', 'Shroud', 'Coat', 'Guard', 'Husk'],
  gloves: ['Grasp', 'Clutch', 'Touch', 'Fist', 'Grip', 'Hold', 'Claw', 'Hand'],
  belt: ['Cinch', 'Girdle', 'Cord', 'Clasp', 'Buckle', 'Strap', 'Lash', 'Tether'],
  boots: ['Stride', 'Tread', 'Trail', 'Step', 'Spur', 'Track', 'March', 'Path'],
  ring: ['Loop', 'Coil', 'Band', 'Circle', 'Knot', 'Whorl', 'Spiral', 'Eye'],
  amulet: ['Heart', 'Tear', 'Charm', 'Token', 'Star', 'Locket', 'Beads', 'Idol'],
};

// =============================================================================================
// TUNING: SCORE AND GOLD VALUE

/** itemScore: points per point of weapon damage per second. */
const SCORE_PER_DPS = 10;
/** itemScore: "adds damage" on gear other than a weapon is scored as if swung this many times a second. */
const SCORE_ASSUMED_APS = 1.2;
/** itemScore: a class's own attribute counts this many times as much as the other two. */
const CLASS_ATTRIBUTE_BONUS = 2;
const CLASS_ATTRIBUTE: Record<ClassId, StatKey> = { warrior: 'str', ranger: 'dex', mage: 'int', warlock: 'int', tinkerer: 'int', brawler: 'str' };

/** itemScore: points per point of each stat. Roughly, one average affix of any kind is worth about the same. */
const SCORE_PER_POINT: Record<StatKey, number> = {
  str: 2.5,
  dex: 2.5,
  int: 2.5,
  dmgMin: 0, // damage is scored through SCORE_PER_DPS instead
  dmgMax: 0,
  fireMin: 0,
  fireMax: 0,
  frostMin: 0,
  frostMax: 0,
  lightMin: 0,
  lightMax: 0,
  dmgPct: 2,
  physPct: 1.2,
  firePct: 1.2,
  frostPct: 1.2,
  lightPct: 1.2,
  atkSpeed: 4.5,
  critChance: 7,
  critMult: 1.5,
  maxLife: 1,
  lifeRegen: 15,
  lifeOnHit: 12,
  lifeOnKill: 3,
  maxMana: 0.8,
  manaRegen: 15,
  armor: 1,
  fireRes: 1.2,
  frostRes: 1.2,
  lightRes: 1.2,
  moveSpeed: 3,
  cdr: 4,
  areaPct: 2,
  goldFind: 0.5,
  magicFind: 0.6,
  stunChance: 5,
  blockChance: 5,
  pickupPct: 0.3,
  poisonMin: 0,
  poisonMax: 0,
  poisonPct: 1.2,
  poisonRes: 1.2,
  maxLifePct: 6,
};

/** itemValue: gold for a Normal helm at item level 1, and the gold each further level adds. */
const VALUE_AT_LEVEL_1 = 12;
const VALUE_PER_LEVEL = 6;
const VALUE_BY_SLOT: Record<Slot, number> = { mainhand: 1.5, offhand: 1.2, chest: 1.3, helm: 1, gloves: 0.9, belt: 0.9, boots: 0.9, ring: 1.2, amulet: 1.4 };
/** itemValue: multiplier for Normal, Magic, Rare, Unique. */
const VALUE_BY_RARITY: Four<number> = [1, 2.5, 6, 15];
/** itemValue: multiplier for the base's name tier 1-3. */
const VALUE_BY_BASE_TIER: Three<number> = [1, 1.15, 1.3];
/** itemValue: each affix adds this share on top. */
const VALUE_PER_AFFIX = 0.15;
/** itemValue: multiplier for each word burned into a piece. */
const VALUE_IMBUED = 1.2;

// =============================================================================================
// CODE
// =============================================================================================

// ---------------------------------------------------------------------------------------------
// Text

/**
 * The two limits on abilities (see Limit) each leave one kind of stat without a job: with
 * cooldowns there is no mana to have more of, and with mana there is no cooldown to shorten.
 * So that no piece of gear carries a dead line, such a stat does the other limit's work instead:
 *   - cooldowns: mana on gear quickens cooldowns (MANA_AS_CDR; stats.ts does the sum)
 *   - mana: cooldown recovery makes abilities cheaper (words.ts already does this)
 * and it is written the way it works: "+1.2% Cooldown Recovery", "-5% Mana Cost".
 */
export const MANA_AS_CDR = {
  /** % cooldown recovery for each point of Max Mana on gear. */
  perMana: 0.1,
  /** % cooldown recovery for each point of Mana Regen on gear. */
  perRegen: 2,
};

/** How a stat is named and counted under this limit: `mult` turns its value into what is shown, `less` shows it as a reduction. */
export function statView(stat: StatKey, limit: Limit): StatInfo & { mult: number; less: boolean } {
  if (limit === 'cooldown' && stat === 'maxMana') return { label: STAT_INFO.cdr.label, pct: true, dp: 1, mult: MANA_AS_CDR.perMana, less: false };
  if (limit === 'cooldown' && stat === 'manaRegen') return { label: STAT_INFO.cdr.label, pct: true, dp: 1, mult: MANA_AS_CDR.perRegen, less: false };
  if (limit === 'mana' && stat === 'cdr') return { label: 'Mana Cost', pct: true, dp: 0, mult: 1, less: true };
  return { ...STAT_INFO[stat], mult: 1, less: false };
}

/** "+12% Attack Speed", "+8 Strength", "+0.6 Life Regen". Never empty. */
export function modText(m: StatMod, limit: Limit): string {
  const known = STAT_INFO[m.stat] as StatInfo | undefined;
  // A stat this build does not know (say, from a newer save) still gets a readable line.
  if (!known) return `${m.value < 0 ? '-' : '+'}${Math.abs(m.value)} ${m.stat}`;
  const info = statView(m.stat, limit);
  const sign = m.value < 0 !== info.less ? '-' : '+';
  return `${sign}${Math.abs(m.value * info.mult).toFixed(info.dp)}${info.pct ? '%' : ''} ${info.label}`;
}

/** Text lines for a list of mods, merging a dmgMin + dmgMax pair into one "Adds 3-7 Damage" line (and FLAT DAMAGE's pairs of each element). */
export function modLines(mods: readonly StatMod[], limit: Limit): string[] {
  const merged = new Map<number, string>(); // position of the pair's first half -> the combined line
  const hidden = new Set<number>(); // position of the pair's second half
  for (const f of FLAT_PAIRS) {
    // The first least pairs with the first most, the second with the second, and so on.
    const minAt: number[] = [];
    const maxAt: number[] = [];
    mods.forEach((m, i) => {
      if (m.stat === f.min) minAt.push(i);
      else if (m.stat === f.max) maxAt.push(i);
    });
    for (let k = 0; k < Math.min(minAt.length, maxAt.length); k++) {
      const lo = mods[minAt[k]].value.toFixed(0);
      const hi = mods[maxAt[k]].value.toFixed(0);
      merged.set(Math.min(minAt[k], maxAt[k]), `Adds ${lo}-${hi} ${f.label}`);
      hidden.add(Math.max(minAt[k], maxAt[k]));
    }
  }
  // (THE LEVELING UNIQUES: the four resistances at one roll, one line)
  const res = ['fireRes', 'frostRes', 'lightRes', 'poisonRes'] as const;
  const resAt = res.map((s) => mods.findIndex((m) => m.stat === s));
  if (resAt.every((i) => i >= 0 && !hidden.has(i)) && resAt.every((i) => mods[i].value === mods[resAt[0]].value)) {
    const v = mods[resAt[0]].value;
    merged.set(Math.min(...resAt), `${v < 0 ? '-' : '+'}${Math.abs(v).toFixed(0)}% All Resistances`);
    for (const i of resAt) if (i !== Math.min(...resAt)) hidden.add(i);
  }
  // (THE SAME MOD TWICE: lines that read the same, a piece rolled before statGroup, shown as one, their values added)
  const lines: string[] = [];
  const same = new Map<string, number>();
  mods.forEach((m, i) => {
    if (hidden.has(i)) return;
    const pair = merged.get(i);
    if (pair) {
      lines.push(pair);
      return;
    }
    const known = STAT_INFO[m.stat] as StatInfo | undefined;
    if (!known) {
      lines.push(modText(m, limit));
      return;
    }
    const info = statView(m.stat, limit);
    const key = `${info.label}|${info.pct}|${info.less}`;
    const at = same.get(key);
    if (at === undefined) {
      same.set(key, lines.length);
      lines.push(modText(m, limit));
      return;
    }
    // (added to the line already there: its value read back from the mods that made it)
    const sum = mods.reduce((t, q, j) => {
      if (hidden.has(j) || merged.has(j) || !(STAT_INFO[q.stat] as StatInfo | undefined)) return t;
      const v = statView(q.stat, limit);
      return `${v.label}|${v.pct}|${v.less}` === key ? t + q.value * v.mult : t;
    }, 0);
    const sign = sum < 0 !== info.less ? '-' : '+';
    lines[at] = `${sign}${Math.abs(sum).toFixed(info.dp)}${info.pct ? '%' : ''} ${info.label}`;
  });
  return lines;
}

// ---------------------------------------------------------------------------------------------
// Small number helpers

/** Item levels are whole numbers from 1 up. Anything else (0, a fraction, NaN) is tidied, not rejected. */
function cleanLevel(ilvl: number): number {
  return Number.isFinite(ilvl) ? Math.max(1, Math.floor(ilvl)) : 1;
}

/** Round to the number of decimals this stat keeps (whole numbers, or one decimal for regen and life on hit). */
function roundStat(stat: StatKey, value: number): number {
  const scale = 10 ** STAT_INFO[stat].dp;
  return Math.round(value * scale) / scale;
}

/** A random value for this stat between lo and hi (both included), in the stat's own decimals. Never below one step. */
function rollStat(stat: StatKey, lo: number, hi: number, rng: RNG): number {
  const scale = 10 ** STAT_INFO[stat].dp;
  const a = Math.max(1, Math.round(lo * scale));
  const b = Math.max(a, Math.round(hi * scale));
  return rng.int(a, b) / scale;
}

/** Average hit of the plainest sword at this item level: the yardstick for all damage numbers. */
function swordHit(ilvl: number): number {
  return SWORD_HIT_AT_LEVEL_1 * (1 + HIT_GROWTH_PER_LEVEL * (ilvl - 1));
}

/** The [low, high] average of an "Adds X-Y Damage" affix at this item level. */
function addedDamageAt(ilvl: number): Range {
  return [ADDED_DAMAGE_SHARE[0] * swordHit(ilvl), ADDED_DAMAGE_SHARE[1] * swordHit(ilvl)];
}

/**
 * Whole-number [min, max] for a wanted average hit. min + max is fixed first so the average stays on
 * target (that is what keeps weapon kinds balanced); then the split nearest MIN_DAMAGE_RATIO is chosen.
 * Always 1 <= min < max.
 */
function damageRange(average: number): [number, number] {
  const sum = Math.max(3, Math.round(average * 2));
  const idealMax = sum / (1 + MIN_DAMAGE_RATIO);
  let best: [number, number] = [1, sum - 1];
  let bestError = Infinity;
  for (const max of [Math.floor(idealMax), Math.ceil(idealMax)]) {
    const min = sum - max;
    if (min < 1 || min >= max) continue;
    const error = Math.abs(min / max - MIN_DAMAGE_RATIO);
    if (error < bestError) {
      best = [min, max];
      bestError = error;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------------------------
// Bases

export interface ItemBase {
  /** Stable id stored in saves, e.g. 'sword2'. */
  id: string;
  name: string;
  slot: Slot;
  icon: IconKey;
  /** Always null since Version 12: any character can use any weapon. (Item keeps the field so that older saves read.) */
  cls: ClassId | null;
  /** Main-hand pieces: the weapon kind. Everything else: null. */
  weapon: WeaponKind | null;
  /** Off-hand pieces: the kind. Everything else: null. */
  offhand: OffhandKind | null;
  /** Weapons: 1 or 2 hands. Everything else: 0. */
  hands: 0 | 1 | 2;
  /** Weapons: attacks per second. Everything else: 0. */
  aps: number;
  /** The lowest item level this base drops at. */
  minIlvl: number;
  /** The built-in modifiers of this base at an item level. */
  implicit: (ilvl: number) => StatMod[];
}

/** One kind of base (e.g. all swords): its three names, weakest first. */
interface BaseGroup {
  slot: Slot;
  /** Main-hand groups: the weapon kind. */
  weapon: WeaponKind | null;
  /** Off-hand groups: the weapon kinds the piece goes with. */
  pairsWith: readonly WeaponKind[];
  tiers: ItemBase[];
  /** THE NEW CLASSES' WEAPONS: a weapon that is one class's own (CLASS_WEAPON_DEFS), found only by a hero of that class. */
  own?: true;
}

/** Value of one built-in bonus for a name tier (0-2) at an item level. */
function implicitMod(line: ImplicitLine, tier: number, ilvl: number): StatMod {
  if ('tiers' in line) return { stat: line.stat, value: line.tiers[tier] };
  const plain = line.at1 + line.perLevel * (ilvl - 1);
  // Walk up the tiers so a better name is always at least one step better, even when the numbers are small.
  const step = 1 / 10 ** STAT_INFO[line.stat].dp;
  let value = 0;
  for (let t = 0; t <= tier; t++) value = Math.max(value + step, roundStat(line.stat, plain * GEAR_TIER_BONUS[t]));
  return { stat: line.stat, value: roundStat(line.stat, value) };
}

function weaponDamage(w: WeaponDef, tier: number, ilvl: number): StatMod[] {
  // A hit is worth a sword's hit times (sword speed / this speed), so damage per second comes out as a
  // sword's times the kind's dps factor, whatever the speed.
  const plain = swordHit(ilvl) * w.dps * (REFERENCE_APS / w.aps);
  // min + max, walking up the tiers so a better name is always at least one point better.
  let sum = 0;
  for (let t = 0; t <= tier; t++) sum = Math.max(sum + 1, Math.round(2 * plain * WEAPON_TIER_BONUS[t]));
  const [min, max] = damageRange(sum / 2);
  return [
    { stat: 'dmgMin', value: min },
    { stat: 'dmgMax', value: max },
  ];
}

function buildBaseGroups(): BaseGroup[] {
  const groups: BaseGroup[] = [];
  const weaponGroup = (w: WeaponDef): BaseGroup => {
    const tiers = w.names.map(
      (name, tier): ItemBase => ({
        id: `${w.kind}${tier + 1}`,
        name,
        slot: 'mainhand',
        icon: w.kind,
        cls: null,
        weapon: w.kind,
        offhand: null,
        hands: w.hands,
        aps: w.aps,
        minIlvl: BASE_TIER_MIN_ILVL[tier],
        implicit: (ilvl) => {
          const level = cleanLevel(ilvl);
          return [...weaponDamage(w, tier, level), ...w.extra.map((line) => implicitMod(line, tier, level))];
        },
      }),
    );
    return { slot: 'mainhand', weapon: w.kind, pairsWith: [], tiers };
  };
  for (const w of WEAPON_KINDS) groups.push(weaponGroup(w));
  for (const o of OFFHAND_KINDS) {
    const tiers = o.names.map(
      (name, tier): ItemBase => ({
        id: `${o.kind}${tier + 1}`,
        name,
        slot: 'offhand',
        icon: o.kind,
        cls: null,
        weapon: null,
        offhand: o.kind,
        hands: 0,
        aps: 0,
        minIlvl: BASE_TIER_MIN_ILVL[tier],
        implicit: (ilvl) => o.implicit.map((line) => implicitMod(line, tier, cleanLevel(ilvl))),
      }),
    );
    groups.push({ slot: 'offhand', weapon: null, pairsWith: o.pairsWith, tiers });
  }
  for (const g of GEAR_KINDS) {
    const tiers = g.names.map(
      (name, tier): ItemBase => ({
        id: `${g.id}${tier + 1}`,
        name,
        slot: g.slot,
        icon: g.icon,
        cls: null,
        weapon: null,
        offhand: null,
        hands: 0,
        aps: 0,
        minIlvl: BASE_TIER_MIN_ILVL[tier],
        implicit: (ilvl) => g.implicit.map((line) => implicitMod(line, tier, cleanLevel(ilvl))),
      }),
    );
    groups.push({ slot: g.slot, weapon: null, pairsWith: [], tiers });
  }
  // (THE NEW CLASSES' WEAPONS: last, so that every other group keeps its place)
  for (const w of CLASS_WEAPON_DEFS) groups.push({ ...weaponGroup(w), own: true });
  return groups;
}

const BASE_GROUPS: readonly BaseGroup[] = buildBaseGroups();

/** Every base any hero may find (the new classes' own weapons are apart: CLASS_BASES). */
export const ITEM_BASES: readonly ItemBase[] = BASE_GROUPS.filter((g) => !g.own).flatMap((g) => g.tiers);
/** THE NEW CLASSES' WEAPONS (NEW_WEAPONS): their bases, three names to each, found only by a hero of the class they belong to. */
export const CLASS_BASES: readonly ItemBase[] = BASE_GROUPS.filter((g) => g.own).flatMap((g) => g.tiers);
/** Every base there is, for finding one by its id or its kind. */
const ALL_BASES: readonly ItemBase[] = [...ITEM_BASES, ...CLASS_BASES];

/** Base id -> name tier (0, 1 or 2). */
const BASE_TIER = new Map<string, number>();
for (const g of BASE_GROUPS) g.tiers.forEach((b, tier) => BASE_TIER.set(b.id, tier));

// ---------------------------------------------------------------------------------------------
// Random generation

export interface RollOpts {
  /** Force the slot. Default: random by SLOT_WEIGHTS. */
  slot?: Slot;
  /** Force the rarity (0 Normal, 1 Magic, 2 Rare). Default: random, by the item level's chances (rarityChances) and magicFind. */
  rarity?: Rarity;
  /** When the rarity is rolled: multiply the chance of Magic and of Rare (a hoard is likelier to hold something good). Default [1, 1]. */
  luck?: readonly [magic: number, rare: number];
  /** When the rarity is rolled: the least it can be. A lower roll is raised to it. */
  atLeast?: Rarity;
  /** The weapon the hero is carrying: half the main-hand drops will then be that kind, and half the off-hand drops the piece that goes with it. */
  forWeapon?: WeaponKind | null;
  /** Main hand and off hand only: the piece is one of these weapons, or the piece that goes with one of them (what one of the town's vendors deals in). */
  weapons?: readonly WeaponKind[];
  /** The hero's magic find in %, used only when the rarity is rolled. */
  magicFind?: number;
  /**
   * THE NEW CLASSES' WEAPONS: the class of the hero the piece is for. With NEW_WEAPONS on, his class's own weapon (defs.ts
   * CLASS_WEAPON) is then one of the kinds a main-hand piece may be, as likely as each other kind. Left out, or any other
   * class, or with the switch off: never.
   */
  cls?: ClassId | null;
}

let nextUid = 1;

/** Item uids come from a module counter; after loading a save call this with (largest saved uid + 1). */
export function setNextUid(n: number): void {
  if (Number.isFinite(n)) nextUid = Math.max(1, Math.floor(n));
}

/** Make sure new items get uids above `n` (never lowers the counter). */
export function reserveUids(n: number): void {
  if (Number.isFinite(n)) nextUid = Math.max(nextUid, Math.floor(n) + 1);
}

function makeItem(base: ItemBase, ilvl: number, rarity: Rarity, affixes: Affix[], name: string): Item {
  return {
    uid: nextUid++,
    baseId: base.id,
    baseName: base.name,
    name,
    slot: base.slot,
    rarity,
    ilvl,
    icon: base.icon,
    cls: base.cls,
    weapon: base.weapon,
    offhand: base.offhand,
    hands: base.hands,
    aps: base.aps,
    reqLevel: reqLevelFor(ilvl),
    implicit: base.implicit(ilvl),
    affixes,
    imbues: [],
  };
}

function rollSlot(rng: RNG): Slot {
  return rng.weighted(SLOTS, (s) => SLOT_WEIGHTS[s]);
}

/** The chances in 100 of Normal, Magic and Rare at an item level, before magic find and luck. */
export function rarityChances(ilvl: number): Three<number> {
  const n = Math.max(0, cleanLevel(ilvl) - 1);
  const magic = Math.min(RARITY_CAP[0], RARITY_START[1] + RARITY_STEP[0] * n);
  const rare = Math.min(RARITY_CAP[1], RARITY_START[2] + RARITY_STEP[1] * n);
  return [100 - magic - rare, magic, rare];
}

function rollRarity(rng: RNG, ilvl: number, magicFind: number, luck: readonly [number, number] | undefined, atLeast: Rarity | undefined): Rarity {
  const boost = Number.isFinite(magicFind) ? Math.max(0, 1 + magicFind / 100) : 1;
  const good = (v: number | undefined): number => (v !== undefined && Number.isFinite(v) && v > 0 ? v : 1);
  const w = rarityChances(ilvl);
  const i = rng.weightedIndex([w[0], w[1] * boost * good(luck?.[0]), w[2] * boost * good(luck?.[1])]);
  const rolled: Rarity = i === 2 ? 2 : i === 1 ? 1 : 0;
  const least: Rarity = atLeast === undefined ? 0 : atLeast >= 2 ? 2 : atLeast === 1 ? 1 : 0;
  return rolled < least ? least : rolled;
}

function pickBase(slot: Slot, ilvl: number, rng: RNG, forWeapon?: WeaponKind | null, weapons?: readonly WeaponKind[], cls?: ClassId | null): ItemBase {
  // (THE NEW CLASSES' WEAPONS: one is a kind among the rest only for a hero of its class, and only while NEW_WEAPONS is on)
  const mine = classWeapon(cls);
  // (ONE_HAND_SWORDS off, defs.ts: no one-handed sword is found until the Gladiator)
  let groups = BASE_GROUPS.filter((g) => g.slot === slot && (!g.own || g.weapon === mine) && (ONE_HAND_SWORDS.on || g.weapon !== 'sword'));
  if ((slot === 'mainhand' || slot === 'offhand') && weapons && weapons.length > 0) {
    const own = groups.filter((g) => (g.weapon !== null && weapons.includes(g.weapon)) || g.pairsWith.some((w) => weapons.includes(w)));
    if (own.length > 0) groups = own;
  }
  // Main-hand and off-hand pieces: lean toward what goes with the weapon in the hero's hand.
  if ((slot === 'mainhand' || slot === 'offhand') && forWeapon && rng.chance(HELD_PIECE_CHANCE)) {
    const usable = groups.filter((g) => g.weapon === forWeapon || g.pairsWith.includes(forWeapon));
    if (usable.length > 0) groups = usable;
  }
  const group = rng.pick(groups);
  // Every kind has a level-1 name, so at least one is always unlocked.
  const unlocked = group.tiers.filter((b) => b.minIlvl <= ilvl);
  const best = unlocked[unlocked.length - 1];
  if (unlocked.length === 1 || rng.chance(TOP_TIER_CHANCE)) return best;
  return rng.pick(unlocked.slice(0, -1));
}

/** Affix tier (1-4) for an item level. */
function affixTier(ilvl: number): number {
  let tier = 1;
  AFFIX_TIER_FROM_ILVL.forEach((from, i) => {
    if (ilvl >= from) tier = i + 1;
  });
  return tier;
}

/** The [low, high] range of a family at an item level, before rounding. */
function familyRange(f: FamilyDef, ilvl: number): Range {
  const level = f.grows ? ilvl : Math.min(ilvl, AFFIX_HIGH_ILVL);
  const t = (level - AFFIX_LOW_ILVL) / (AFFIX_HIGH_ILVL - AFFIX_LOW_ILVL);
  return [f.at1[0] + (f.at15[0] - f.at1[0]) * t, f.at1[1] + (f.at15[1] - f.at1[1]) * t];
}

function rollAffix(f: FamilyDef, ilvl: number, rng: RNG): Affix {
  const tier = affixTier(ilvl);
  const [lo, hi] = familyRange(f, ilvl);
  let mods: StatMod[];
  if (f.stat === 'damage') {
    const [min, max] = damageRange(rng.range(lo, hi));
    mods = [
      { stat: 'dmgMin', value: min },
      { stat: 'dmgMax', value: max },
    ];
  } else {
    mods = [{ stat: f.stat, value: rollStat(f.stat, lo, hi, rng) }];
  }
  return { id: `${f.id}${tier}`, kind: f.kind, tier, label: f.labels[tier - 1], mods };
}

/** Pick `count` different families of one kind that are allowed on the slot. */
/**
 * THE SAME MOD TWICE: stats that read as one line on gear count as one. His words, 4 Nov 2026, 19:13: “And I really hate seeing
 * the same mod twice like cooldown reduction.  Seems to be the biggest culprit.” Max Mana and Mana Regen are written as Cooldown
 * Recovery for a hero whose abilities wait on cooldowns (MANA_AS_CDR), so an item could roll two or three of them. Now they
 * are one group: a piece rolls at most one of it, a word crafts none of it onto a piece that has one, and old pieces show it
 * as one line (modLines).
 */
export function statGroup(stat: StatKey): string {
  return stat === 'maxMana' || stat === 'manaRegen' || stat === 'cdr' ? 'cdr' : stat;
}

/**
 * FLAT DAMAGE (his 4 Nov 2026, 19:11: “We don’t have anything that adds flat damage like “2-4 damage” which would be an easy add”;
 * asked how it should get onto gear, 8 Nov: “Craftabke on weapons and gloves and rings”). Each pair of stats is one property,
 * “Adds X-Y ... Damage”: the plain pair to every hit (as a weapon's own damage, and the found “adds damage” affixes); the fire,
 * frost and lightning pairs to the hero's hits of that element. Crafted by Power and by the three elements' words on a weapon,
 * gloves and a ring (IMBUE_TABLE), rolled as the found affix is (addedDamageAt), split into its least and most (damageRange).
 */
export const FLAT_PAIRS: readonly { min: StatKey; max: StatKey; label: string }[] = [
  { min: 'dmgMin', max: 'dmgMax', label: 'Damage' },
  // (FLAT DAMAGE OF AN ELEMENT ADDS TO EVERY HIT, the Godot game's rule, hero.gd hit_monster: his words, 24 Nov 2026, told the four
  // added only to hits already of their element, “Yes, of course make flat elemental damage add to every hit”. So each line says
  // only what it adds; until then, “... Damage to Fire Hits”. This TypeScript game, finished, still adds them as it did.)
  { min: 'fireMin', max: 'fireMax', label: 'Fire Damage' },
  { min: 'frostMin', max: 'frostMax', label: 'Frost Damage' },
  { min: 'lightMin', max: 'lightMax', label: 'Lightning Damage' },
  { min: 'poisonMin', max: 'poisonMax', label: 'Poison Damage' },
];
/** The flat pair whose least is `stat`, if it is one (a crafting outcome names its pair by its least). */
export function flatPair(stat: StatKey): { min: StatKey; max: StatKey; label: string } | undefined {
  return FLAT_PAIRS.find((f) => f.min === stat);
}
/** What a flat crafting outcome can come to, its average hit from `min` to `max`: “Adds lo-hi”. */
export function flatSpan(min: number, max: number): [number, number] {
  return [damageRange(min)[0], damageRange(max)[1]];
}

function pickFamilies(kind: 'prefix' | 'suffix', slot: Slot, count: number, rng: RNG, taken: Set<string> = new Set()): FamilyDef[] {
  const pool = AFFIX_FAMILIES.filter((f) => f.kind === kind && f.slots.includes(slot) && !taken.has(statGroup(f.stat as StatKey)) && (POISON_DMG.on || !POISON_STATS.has(f.stat)));
  const picked: FamilyDef[] = [];
  while (picked.length < count && pool.length > 0) {
    const i = rng.weightedIndex(pool.map((f) => f.weight));
    const f = pool[i];
    picked.push(f);
    taken.add(statGroup(f.stat as StatKey));
    // (taken out, so the same family cannot come up twice; and the others of its group with it)
    for (let k = pool.length - 1; k >= 0; k--) if (pool[k] === f || statGroup(pool[k].stat as StatKey) === statGroup(f.stat as StatKey)) pool.splice(k, 1);
  }
  return picked;
}

function rollAffixes(slot: Slot, ilvl: number, rarity: Rarity, rng: RNG): Affix[] {
  if (rarity === 0) return [];
  let prefixes: number;
  let suffixes: number;
  if (rarity === 1) {
    // Magic: one prefix, one suffix, or one of each.
    if (rng.chance(MAGIC_TWO_AFFIX_CHANCE)) [prefixes, suffixes] = [1, 1];
    else [prefixes, suffixes] = rng.chance(ODD_AFFIX_IS_PREFIX_CHANCE) ? [1, 0] : [0, 1];
  } else {
    // Rare: two of each, or two of one and one of the other.
    if (rng.chance(RARE_FOUR_AFFIX_CHANCE)) [prefixes, suffixes] = [2, 2];
    else [prefixes, suffixes] = rng.chance(ODD_AFFIX_IS_PREFIX_CHANCE) ? [2, 1] : [1, 2];
  }
  // (a group taken by a prefix is not rolled again by a suffix: statGroup)
  const taken = new Set<string>();
  const families = [...pickFamilies('prefix', slot, prefixes, rng, taken), ...pickFamilies('suffix', slot, suffixes, rng, taken)];
  return families.map((f) => rollAffix(f, ilvl, rng));
}

function nameFor(base: ItemBase, rarity: Rarity, affixes: readonly Affix[], rng: RNG): string {
  if (rarity === 0) return base.name;
  if (rarity === 1) {
    const prefix = affixes.find((a) => a.kind === 'prefix');
    const suffix = affixes.find((a) => a.kind === 'suffix');
    return [prefix?.label, base.name, suffix?.label].filter((part) => part !== undefined).join(' ');
  }
  return `${rng.pick(RARE_FIRST_WORDS)} ${rng.pick(RARE_SECOND_WORDS[rareNameGroup(base)])}`;
}

function rareNameGroup(base: ItemBase): RareNameGroup {
  if (base.offhand !== null) return base.offhand;
  // Every off-hand base has a kind, so the 'shield' here is never reached; it only completes the type.
  return base.slot === 'offhand' ? 'shield' : base.slot;
}

/** A random item for a dungeon of this item level. The same rng state and arguments give the same item (bar the uid). */
export function rollItem(ilvl: number, rng: RNG, opts: RollOpts = {}): Item {
  const level = cleanLevel(ilvl);
  const slot = opts.slot !== undefined && SLOTS.includes(opts.slot) ? opts.slot : rollSlot(rng);
  const base = pickBase(slot, level, rng, opts.forWeapon, opts.weapons, opts.cls);
  // Unique (3) is reserved for hand-made items and is never rolled; asking for it gives a Rare.
  const rarity: Rarity = opts.rarity === undefined ? rollRarity(rng, level, opts.magicFind ?? 0, opts.luck, opts.atLeast) : opts.rarity >= 2 ? 2 : opts.rarity === 1 ? 1 : 0;
  const affixes = rollAffixes(slot, level, rarity, rng);
  return makeItem(base, level, rarity, affixes, nameFor(base, rarity, affixes, rng));
}

/**
 * (QUESTS1115, the armourer's reward for the clapper: his words, 13 Nov 2026, “a fully modded rare gloves boots or helm”) A
 * rare of `slot` with every affix a rare may roll: two prefixes and two suffixes (where the slot has that many), at item level
 * `ilvl`.
 */
export function rollFullRare(ilvl: number, slot: Slot, rng: RNG, opts: RollOpts = {}): Item {
  const level = cleanLevel(ilvl);
  const base = pickBase(slot, level, rng, opts.forWeapon, opts.weapons, opts.cls);
  const taken = new Set<string>();
  const families = [...pickFamilies('prefix', slot, 2, rng, taken), ...pickFamilies('suffix', slot, 2, rng, taken)];
  const affixes = families.map((f) => rollAffix(f, level, rng));
  return makeItem(base, level, 2, affixes, nameFor(base, 2, affixes, rng));
}

// ---------------------------------------------------------------------------------------------
// UNIQUE ITEMS (game/uniques.ts, behind UNIQUES; his rules, 4 Oct and 11 Nov 2026: orange, one or two special modifiers
// normal gear cannot roll, “They may have other stats, and those may have a range, but those will always be the same and
// the uniques are uncraftable”). What makes one here: its base (the best name of its kind unlocked at the item level), its
// fixed list of ordinary stats, each rolled in the range a found affix of that stat has at that level (so only the numbers
// roll), and its own name. What it does is game/uniques.ts and game/game.ts.

/** The kinds of base a unique may be made on, by the stem of their ids ('hood', 'lifering', 'greatsword', 'tome'). */
export function baseStems(): string[] {
  return BASE_GROUPS.map((g) => g.tiers[0].id.replace(/1$/, ''));
}

/** The slot of the bases of that stem, or null if there is no such kind. */
export function stemSlot(stem: string): Slot | null {
  const g = BASE_GROUPS.find((q) => q.tiers[0].id === `${stem}1`);
  return g ? g.slot : null;
}

/** The weapon kind of the bases of that stem, if they are weapons. */
export function stemWeapon(stem: string): WeaponKind | null {
  const g = BASE_GROUPS.find((q) => q.tiers[0].id === `${stem}1`);
  return g ? g.weapon : null;
}

/** May a found affix of this stat sit on this slot (AFFIX_FAMILIES)? A unique's ordinary stats are kept to these. */
export function statFits(stat: StatKey, slot: Slot): boolean {
  const f = stat === 'dmgMin' ? AFFIX_FAMILIES.find((q) => q.stat === 'damage') : FAMILY_BY_STAT.get(stat);
  return !!f && f.weight > 0 && f.slots.includes(slot);
}

/** The least and the most a found affix of this stat rolls at an item level (“Adds X-Y Damage”, 'dmgMin': its average hit). */
export function statRangeAt(stat: StatKey, ilvl: number): [number, number] {
  const level = cleanLevel(ilvl);
  if (stat === 'dmgMin') {
    const [lo, hi] = addedDamageAt(level);
    return [Math.max(1, Math.round(lo)), Math.max(1, Math.round(hi))];
  }
  const f = FAMILY_BY_STAT.get(stat);
  if (!f) return [0, 0];
  const [lo, hi] = familyRange(f, level);
  const step = 1 / 10 ** STAT_INFO[stat].dp;
  const min = Math.max(step, roundStat(stat, lo));
  return [min, Math.max(min, roundStat(stat, hi))];
}

/**
 * A unique piece: `id` (game/uniques.ts), on the best base of kind `stem` unlocked at the item level, called `name`, with
 * the ordinary stats `stats` in that order, each rolled as a found affix of its stat is at that level. `reqLevel`: the
 * level it asks for, where that is not its item level's. Null if there is no such kind of base.
 */
export function makeUniqueItem(id: string, stem: string, name: string, stats: readonly StatKey[], ilvl: number, rng: RNG, reqLevel?: number): Item | null {
  const level = cleanLevel(ilvl);
  const g = BASE_GROUPS.find((q) => q.tiers[0].id === `${stem}1`);
  if (!g) return null;
  const unlocked = g.tiers.filter((b) => b.minIlvl <= level);
  const base = unlocked[unlocked.length - 1] ?? g.tiers[0];
  const affixes: Affix[] = [];
  for (const stat of stats) {
    const f = stat === 'dmgMin' ? AFFIX_FAMILIES.find((q) => q.stat === 'damage') : FAMILY_BY_STAT.get(stat);
    if (f) affixes.push(rollAffix(f, level, rng));
  }
  const it = makeItem(base, level, 3, affixes, name);
  it.unique = id;
  if (reqLevel !== undefined) it.reqLevel = Math.max(1, Math.floor(reqLevel));
  return it;
}

/**
 * THE LEVELING UNIQUES (game/uniques.ts LEVEL_DEFS): a unique of its own level, its stats as given (`groups`, each one property:
 * a stat, a flat pair, or the four resistances at one roll), already rolled. Made on the best base of its stem at that level;
 * a weapon keeps its base's damage and nothing else of it, any other piece nothing of its base (his words, of the first of
 * them: “boots with nothing but 20% movement speed”). It asks for its level.
 */
export function makeSetUniqueItem(id: string, stem: string, name: string, groups: readonly (readonly StatMod[])[], level: number): Item | null {
  const lv = cleanLevel(level);
  const g = BASE_GROUPS.find((q) => q.tiers[0].id === `${stem}1`);
  if (!g) return null;
  const unlocked = g.tiers.filter((b) => b.minIlvl <= lv);
  const base = unlocked[unlocked.length - 1] ?? g.tiers[0];
  const affixes: Affix[] = groups.map((mods, k) => ({ id: `lvu${k}_${mods[0].stat}`, kind: k % 2 === 0 ? 'prefix' : 'suffix', tier: 1, label: '', mods: mods.map((m) => ({ stat: m.stat, value: m.value })) }));
  const it = makeItem(base, lv, 3, affixes, name);
  it.implicit = it.implicit.filter((m) => it.slot === 'mainhand' && (m.stat === 'dmgMin' || m.stat === 'dmgMax'));
  it.unique = id;
  it.reqLevel = lv;
  return it;
}

const WEAPON_KIND_NAME: Record<WeaponKind, string> = { sword: 'Sword', greatsword: 'Greatsword', bow: 'Bow', wand: 'Wand', staff: 'Staff', wraps: CLASS_WEAPON_NAME.wraps, tome: CLASS_WEAPON_NAME.tome, wrench: CLASS_WEAPON_NAME.wrench, battleaxe: 'Battle Axe', warhammer: 'Warhammer' };
const OFFHAND_KIND_NAME: Record<OffhandKind, string> = { shield: 'Shield', quiver: 'Quiver', focus: 'Focus' };
const SLOT_KIND_NAME: Record<Slot, string> = { mainhand: 'Weapon', offhand: 'Off hand', helm: 'Helmet', chest: 'Armour', gloves: 'Gloves', belt: 'Belt', boots: 'Boots', amulet: 'Amulet', ring: 'Ring' };

/**
 * What kind of thing an item is, in one word: "Sword", "Amulet", "Helmet". This is all that is
 * written over a piece of loot on the floor (the owner: "we just want it to say amulet or sword
 * not the actual name of the item. It will lower screen clutter"); its name and what it does are
 * in the inventory.
 */
export function kindName(it: Item): string {
  if (it.weapon !== null) return WEAPON_KIND_NAME[it.weapon];
  if (it.offhand !== null) return OFFHAND_KIND_NAME[it.offhand];
  return SLOT_KIND_NAME[it.slot];
}

/** The plain Normal-rarity weapon a new character of this class starts with (ilvl 1). */
export function starterWeapon(cls: ClassId): Item {
  return plainWeapon((CLASSES[cls] ?? CLASSES.warrior).starts);
}

/** The plainest weapon of a kind: Normal rarity, its weakest name, item level 1. */
export function plainWeapon(kind: WeaponKind, ilvl = 1): Item {
  const base = ALL_BASES.find((b) => b.weapon === kind && b.minIlvl === BASE_TIER_MIN_ILVL[0]) ?? ITEM_BASES[0];
  return makeItem(base, cleanLevel(ilvl), 0, [], base.name);
}

/**
 * Bring an item from an older save up to date, in place (and return it). Since Version 12 no
 * weapon belongs to a class, and the axe, the mace, the maul and the longbow are gone: one of
 * those becomes the sword, the greatsword or the bow of the same name tier and item level, with
 * that weapon's own speed and damage; its affixes, its words and its rarity stay as they were.
 * Since Version 13.2 the one word a piece could hold (`imbue`) is the first of a list (`imbues`).
 * And the Warlock's own weapon, the 'grimoire' while the new weapons were being made, is his demonic tome ('tome',
 * RENAMED_WEAPON): a piece of one becomes the tome of the same name tier, keeping all the rest.
 * Anything already up to date comes back unchanged.
 */
export function migrateItem(it: Item): Item {
  if (!it || typeof it !== 'object') return it;
  it.cls = null;
  // Version 13.2: a piece holds a list of words, where it held one. And the colour follows the
  // count of its properties: a white piece that carried a word is blue from now on.
  const old = it as Item & { imbue?: Imbue | null };
  if (!Array.isArray(it.imbues)) it.imbues = old.imbue && typeof old.imbue === 'object' ? [old.imbue] : [];
  it.imbues = it.imbues.filter((im) => !!im && typeof im === 'object' && Array.isArray(im.mods));
  delete old.imbue;
  if (!Array.isArray(it.affixes)) it.affixes = [];
  if (it.rarity < 3) it.rarity = Math.max(it.rarity, rarityFor(it.affixes.length + it.imbues.length)) as Rarity;
  const was = it.weapon as string | null;
  const own = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k);
  if (was !== null && (own(OLD_WEAPON, was) || own(RENAMED_WEAPON, was))) {
    const kind: WeaponKind = own(OLD_WEAPON, was) ? OLD_WEAPON[was as OldWeaponKind] : RENAMED_WEAPON[was];
    const digit = Number.parseInt(String(it.baseId).slice(-1), 10);
    const tier = Number.isFinite(digit) ? Math.max(0, Math.min(2, digit - 1)) : 0;
    const base = ALL_BASES.find((b) => b.id === `${kind}${tier + 1}`) ?? ALL_BASES.find((b) => b.weapon === kind);
    if (base) {
      if (typeof it.name === 'string' && typeof it.baseName === 'string' && it.name.includes(it.baseName)) it.name = it.name.replace(it.baseName, base.name);
      it.baseId = base.id;
      it.baseName = base.name;
      it.icon = base.icon;
      it.weapon = base.weapon;
      it.hands = base.hands;
      it.aps = base.aps;
      it.implicit = base.implicit(it.ilvl);
    }
  }
  return it;
}

/**
 * THE WARRIOR'S THREE WEAPONS (game/talents.ts WARRIOR_TREE2): a greatsword, battle axe or warhammer made the `kind` of the same
 * name tier, in place (and returned), as an old weapon is made new: its name, picture and numbers its new kind's (the three's are
 * the same), its affixes, words and rarity kept. Any other piece comes back as it was. His words, 7 Nov 2026, 21:11: “These will
 * change his current weapon drops as well.  Swords become hammers become axes.”; his pick, “Yes, his weapons change too
 * (Recommended)”.
 */
export function asWarriorWeapon(it: Item, kind: 'greatsword' | WarriorWeaponKind): Item {
  if (!it || (it.weapon !== 'greatsword' && it.weapon !== 'battleaxe' && it.weapon !== 'warhammer') || it.weapon === kind) return it;
  const digit = Number.parseInt(String(it.baseId).slice(-1), 10);
  const tier = Number.isFinite(digit) ? Math.max(0, Math.min(2, digit - 1)) : 0;
  const base = ALL_BASES.find((b) => b.id === `${kind}${tier + 1}`);
  if (!base) return it;
  if (typeof it.name === 'string' && typeof it.baseName === 'string' && it.name.includes(it.baseName)) it.name = it.name.replace(it.baseName, base.name);
  it.baseId = base.id;
  it.baseName = base.name;
  it.icon = base.icon;
  it.weapon = base.weapon;
  return it;
}

/**
 * True when the off-hand piece can be worn together with that main-hand weapon: a shield needs a
 * one-handed sword; a quiver a bow; a focus a wand. Never with empty hands. (THE NEW CLASSES' WEAPONS:
 * a shield goes with a wrench too, a focus with a demonic tome; nothing with the brawler's wraps.)
 */
export function canPair(main: Item | null, off: Item): boolean {
  if (main === null || main.weapon === null || off.offhand === null) return false;
  const kind = OFFHAND_KINDS.find((o) => o.kind === off.offhand);
  return kind !== undefined && kind.pairsWith.includes(main.weapon);
}

// ---------------------------------------------------------------------------------------------
// Imbuing

export interface ImbueOption {
  kind: 'prefix' | 'suffix';
  stat: StatKey;
  /** Lowest and highest value it can roll (both included). */
  min: number;
  max: number;
  /** A MELDED word's second property, given with the first (EVERY WORD ON GEAR): its own word's, rolled on its own. */
  also?: { kind: 'prefix' | 'suffix'; stat: StatKey; min: number; max: number };
  /** One of the choices CRAFTING EVERY MOD added (ImbueRule `late`): a melded word's pairs with it come after its others. */
  late?: boolean;
}

/** The affix family that sets the size of each single stat. */
const FAMILY_BY_STAT = new Map<StatKey, FamilyDef>();
for (const f of AFFIX_FAMILIES) if (f.stat !== 'damage') FAMILY_BY_STAT.set(f.stat, f);

/**
 * What a word may become on gear, as the Lexicon tells it: for each group of slots, the stats it can turn into there (and,
 * for a melded word, `pairs`: the two it gives together, either pair). A ranked word's are its word's.
 */
export function imbueRules(word: WordId): { slots: readonly Slot[]; stats: StatKey[]; pairs?: (readonly [StatKey, StatKey])[] }[] {
  if (word in MELD_OF) {
    // (the slots that give the same, together, in the order of SLOTS)
    const groups = new Map<string, { slots: Slot[]; stats: StatKey[]; pairs: (readonly [StatKey, StatKey])[] }>();
    for (const slot of SLOTS) {
      const pairs = imbueOptions(word, slot, 1).map((o) => [o.stat, o.also ? o.also.stat : o.stat] as const);
      const key = pairs.map((p) => p.join('+')).join('|');
      const g = groups.get(key);
      if (g) g.slots.push(slot);
      else groups.set(key, { slots: [slot], stats: [...new Set(pairs.map((p) => p[0]))], pairs });
    }
    return [...groups.values()];
  }
  return (imbueTable(baseOf(word)) ?? IMBUE_TABLE.power).map((r) => ({ slots: r.slots, stats: r.options.map((o) => o[1]) }));
}

/** The word whose table a word goes by on gear: a ranked word's is its word's; a melded word has two (MELD_OF), and is not asked. */
function baseOf(word: WordId): BaseWordId {
  return word in RANK_OF ? RANK_OF[word as RankId].word : (word as BaseWordId);
}

/** What one power word can become on this slot, at this level, this strong (the table's rule, rolled in a same-level affix's range). */
function wordOptions(word: BaseWordId, slot: Slot, level: number, strength: number): ImbueOption[] {
  // The table covers every word and slot; the fallbacks only keep a bad save from breaking the game.
  const rules = imbueTable(word) ?? IMBUE_TABLE.power;
  const rule = rules.find((r) => r.slots.includes(slot)) ?? rules[0];
  const late = (k: number): { late?: true } => (k >= rule.options.length - (rule.late ?? 0) ? { late: true } : {});
  return rule.options.map(([kind, stat], k) => {
    // (FLAT DAMAGE: its average hit, as the found “adds damage” affix rolls it)
    if (flatPair(stat)) {
      const [lo, hi] = addedDamageAt(level);
      const min = Math.max(1, Math.round(lo * strength));
      return { kind, stat, min, max: Math.max(min, Math.round(hi * strength)), ...late(k) };
    }
    const family = FAMILY_BY_STAT.get(stat);
    const [lo, hi] = family ? familyRange(family, level) : [1, 1];
    const step = 1 / 10 ** STAT_INFO[stat].dp;
    const min = Math.max(step, roundStat(stat, lo * strength));
    const max = Math.max(min, roundStat(stat, hi * strength));
    return { kind, stat, min, max, ...late(k) };
  });
}

/**
 * The modifiers this word can become on this slot at this item level. Never empty. A power word's: one or two. A ranked
 * word's: its word's, half as strong again. A melded word's: each of its first word's with each of its second's (two
 * properties in one, `also`), so long as the two are not of a kind (statGroup); up to four, of which a piece is offered two.
 */
export function imbueOptions(word: WordId, slot: Slot, ilvl: number): ImbueOption[] {
  const level = cleanLevel(ilvl);
  const meld = MELD_OF[word as MeldId];
  if (meld) {
    const [a, b] = meld.map((w) => wordOptions(w, slot, level, IMBUE_STRENGTH * MELD_GEAR_STRENGTH));
    const out: ImbueOption[] = [];
    for (const x of a) for (const y of b) if (statGroup(x.stat) !== statGroup(y.stat)) out.push({ ...x, also: { kind: y.kind, stat: y.stat, min: y.min, max: y.max }, ...(x.late || y.late ? { late: true } : {}) });
    // (CRAFTING EVERY MOD: its pairs of before first, in their order, then those with a choice added since: ImbueRule `late`)
    out.sort((p, q) => Number(!!p.late) - Number(!!q.late));
    return out.length ? out : a;
  }
  return wordOptions(baseOf(word), slot, level, IMBUE_STRENGTH * (word in RANK_OF ? RANK_GEAR_STRENGTH : 1));
}

/** How many more words a piece will take: four properties in all, less the affixes it came with and the words already in it. */
export function itemRoom(item: Item): number {
  // (UNIQUE ITEMS: uncraftable, his words of 11 Nov 2026: “the uniques are uncraftable”)
  if (item.rarity === 3) return 0;
  return Math.max(0, ITEM_ROOM - item.affixes.length - item.imbues.length);
}

/** The colour that goes with a count of properties: none is Normal (white), one or two Magic (blue), three or four Rare (yellow). */
export function rarityFor(count: number): Rarity {
  return count >= 3 ? 2 : count >= 1 ? 1 : 0;
}

// =============================================================================================
// MIXED ELEMENTS IN ONE LINE. His words, 4 Nov 2026, 19:11: “Like, hypothetically, is lightning II would give you “50% lightning
// damage”, then hailstorm would give you “25% lightning and frost damage”.” Hailstorm on gear already gave both (EVERY WORD ON
// GEAR, MELD_GEAR_STRENGTH), as two lines each rolled on its own; asked what was left, 12 Nov 2026 (the Crafting chat): “One line,
// crafting only (Recommended)”: a melded word's two properties of one kind (two kinds of damage, two resistances) are rolled
// once and shown as one line, “+25% Frost and Lightning Damage”; only from melded words at the bench, never on found gear. A
// pair of two kinds (Strength and fire damage, flat damage and a percentage) stays two lines. Behind MELD_LINE: ON at his yes to its
// picture (docs/mockups/foe_melds/pictures/card_now_and_one_line.png), 12 Nov 2026: “Yes, hand it to main (Recommended)”.

export const MELD_LINE = { on: true };
const DAMAGE_PCT: readonly StatKey[] = ['physPct', 'firePct', 'frostPct', 'lightPct'];
const RESIST: readonly StatKey[] = ['fireRes', 'frostRes', 'lightRes'];
/** Two stats a melded word's property may show as one line: both a kind of damage, or both a resistance. */
export function oneLineKind(a: StatKey, b: StatKey): boolean {
  return a !== b && ((DAMAGE_PCT.includes(a) && DAMAGE_PCT.includes(b)) || (RESIST.includes(a) && RESIST.includes(b)));
}

/** The lines a word burned into a piece reads as: a melded word's two of a kind, as much as each other, one line (MELD_LINE); else modLines. */
export function imbueLines(im: Imbue, limit: Limit): string[] {
  const [a, b] = im.mods;
  if (MELD_LINE.on && im.mods.length === 2 && oneLineKind(a.stat, b.stat) && a.value === b.value) {
    const la = statView(a.stat, limit).label.split(' ');
    const lb = statView(b.stat, limit).label.split(' ');
    // (“Frost Damage” and “Lightning Damage”: “Frost and Lightning Damage”)
    const line = modText(a, limit).replace(la.join(' '), `${la.slice(0, -1).join(' ')} and ${lb.join(' ')}`);
    return [line];
  }
  return modLines(im.mods, limit);
}

// =============================================================================================
// SPLITTING AND BINDING CHANGE THE ITEM. His words, 4 Nov 2026, 19:15: “And I really love the erasing type words that don’t craft a
// specific mod but change the item in a different way.  Like splitting would make take a single item and turn it into two items and
// divide the mods up between them.  And maybe another that takes two items and slaps them into 1 item and takes mods from both.”
// Offered the two words already named for it, 8 Nov: “Yes, Splitting and Binding (Recommended)”. At the bench SPLITTING shares a
// piece's properties between it and a second like it, at random; BINDING takes a second piece of the same kind into the first,
// which keeps its own and as many of the other's as there is room for (four in all, never two of a kind; at least one of each's,
// the rest rolled), the second gone. Behind ITEM_WORDS: ON at his yes to its pictures (item_words_look.mjs), 8 Nov 2026: “Yes, put it
// in (Recommended)”; off, they burn in as every word does.

export const ITEM_WORDS = { on: true };
export type ItemWord = 'split' | 'bind';
/** What a word does to a piece at the bench, if it changes the piece rather than burning into it. */
export function itemWordOf(word: WordId): ItemWord | null {
  if (!ITEM_WORDS.on) return null;
  return word === 'splitting' ? 'split' : word === 'binding' ? 'bind' : null;
}

type Prop = { a: Affix } | { i: Imbue };
const propsOf = (it: Item): Prop[] => [...it.affixes.map((a) => ({ a })), ...it.imbues.map((i) => ({ i }))];
const groupOf = (p: Prop): string => statGroup(('a' in p ? p.a.mods[0] : p.i.mods[0]).stat);
function withProps(it: Item, ps: readonly Prop[], uid: number): Item {
  const out: Item = JSON.parse(JSON.stringify(it));
  out.uid = uid;
  out.affixes = ps.flatMap((p) => ('a' in p ? [JSON.parse(JSON.stringify(p.a)) as Affix] : []));
  out.imbues = ps.flatMap((p) => ('i' in p ? [JSON.parse(JSON.stringify(p.i)) as Imbue] : []));
  if (out.rarity !== 3) out.rarity = rarityFor(out.affixes.length + out.imbues.length);
  return out;
}

/** A piece's own properties' mods (its affixes' and its words'), not its base's. */
export function itemModsOwn(item: Item): StatMod[] {
  return [...item.affixes.flatMap((a) => a.mods), ...item.imbues.flatMap((i) => i.mods)].map((m) => ({ stat: m.stat, value: m.value }));
}

/** Why Splitting will not split this piece, or null. */
export function splitProblem(item: Item): string | null {
  if (item.rarity === 3) return 'A unique piece will not split';
  if (item.affixes.length + item.imbues.length < 2) return 'Nothing on it to share between two';
  return null;
}

/** Splitting: the piece and a second like it, its properties shared between the two at random (the first the odd one, if any). */
export function splitItem(item: Item, rng: RNG): [Item, Item] {
  const ps = propsOf(item);
  rng.shuffle(ps);
  const half = Math.ceil(ps.length / 2);
  return [withProps(item, ps.slice(0, half), item.uid), withProps(item, ps.slice(half), nextUid++)];
}

/** Why Binding will not bind `other` into `into`, or null. */
export function bindProblem(into: Item, other: Item): string | null {
  if (into === other || into.uid === other.uid) return 'Bind it to another piece';
  if (into.slot !== other.slot) return 'Only two pieces of the same kind bind';
  if (into.rarity === 3 || other.rarity === 3) return 'A unique piece will not bind';
  return null;
}

/**
 * Binding: `into` with as many of its own properties and `other`'s as there is room for (four), never two of a kind (where both
 * have one, its own kept); with more than there is room for, at least one of each's and the rest rolled.
 */
export function bindItems(into: Item, other: Item, rng: RNG): Item {
  const mine = propsOf(into);
  const groups = new Set(mine.map(groupOf));
  const theirs = propsOf(other).filter((p) => !groups.has(groupOf(p)));
  let keep: Prop[];
  if (mine.length + theirs.length <= ITEM_ROOM) keep = [...mine, ...theirs];
  else {
    const a = [...mine];
    const b = [...theirs];
    rng.shuffle(a);
    rng.shuffle(b);
    keep = [];
    if (a.length) keep.push(a.shift() as Prop);
    if (b.length) keep.push(b.shift() as Prop);
    const rest = [...a, ...b];
    rng.shuffle(rest);
    while (keep.length < ITEM_ROOM && rest.length) keep.push(rest.shift() as Prop);
    // (in the piece's own order: its affixes, then the words burned in)
    keep.sort((x, y) => Number('i' in x) - Number('i' in y));
  }
  return withProps(into, keep, into.uid);
}

/** The properties a piece already carries: those of its affixes and of the words burned into it. (What is built into its base does not count: an affix may repeat that too.) */
function carried(item: Item): Set<StatKey> {
  const have = new Set<StatKey>();
  for (const a of item.affixes) for (const m of a.mods) have.add(m.stat);
  for (const im of item.imbues) for (const m of im.mods) have.add(m.stat);
  return have;
}

/**
 * What this word can still become on THIS piece: imbueOptions for its slot and level, less
 * whatever the piece already carries (a piece never has the same property twice). Empty when
 * the piece has no room left, or when it already has everything the word could give it.
 */
export function imbueOptionsFor(item: Item, word: WordId): ImbueOption[] {
  if (itemRoom(item) <= 0) return [];
  const have = carried(item);
  // (nor anything of the same group: statGroup)
  const groups = new Set([...have].map(statGroup));
  const free = (stat: StatKey): boolean => !have.has(stat) && !groups.has(statGroup(stat));
  // (a melded word's two properties must both be free; of its pairs, the first two that are)
  const all = imbueOptions(word, item.slot, item.ilvl).filter((o) => free(o.stat) && (!o.also || free(o.also.stat)));
  return MELD_OF[word as MeldId] ? all.slice(0, 2) : all;
}

/** Why this word cannot be burned into this piece, or null if it can. */
export function imbueProblem(item: Item, word: WordId): string | null {
  if (item.rarity === 3) return 'A unique piece takes no word';
  if (itemRoom(item) <= 0) return 'That piece is full';
  if (imbueOptionsFor(item, word).length === 0) return 'It already has what this word gives';
  return null;
}

/**
 * Burn a word into an item: it is added to item.imbues (a piece has room for four properties in
 * all) and returned; null, and nothing changes, if the piece has no room or already carries
 * everything the word could become there (imbueProblem says which). `choice` picks which of
 * imbueOptionsFor() to take; left out, one is picked at random. The size is always rolled. The
 * piece's colour follows the count of its properties.
 */
export function imbueItem(item: Item, word: WordId, rng: RNG, choice?: number): Imbue | null {
  const options = imbueOptionsFor(item, word);
  if (options.length === 0) return null;
  const picked = choice !== undefined && Number.isInteger(choice) && choice >= 0 && choice < options.length ? options[choice] : undefined;
  const option = picked ?? (options.length > 1 ? rng.pick(options) : options[0]);
  const pair = flatPair(option.stat);
  const imbue: Imbue = {
    word,
    kind: option.kind,
    // (FLAT DAMAGE: an average hit rolled, then split into its least and most, as the found affix's)
    mods: pair ? (([lo, hi]) => [{ stat: pair.min, value: lo }, { stat: pair.max, value: hi }])(damageRange(rng.range(option.min, option.max))) : [{ stat: option.stat, value: rollStat(option.stat, option.min, option.max, rng) }],
  };
  // (a melded word: its second property, rolled on its own; MELD_LINE, two of a kind, as much as the first: one line, one number)
  if (option.also) imbue.mods.push({ stat: option.also.stat, value: MELD_LINE.on && oneLineKind(option.stat, option.also.stat) && !pair ? imbue.mods[0].value : rollStat(option.also.stat, option.also.min, option.also.max, rng) });
  item.imbues.push(imbue);
  if (item.rarity < 3) item.rarity = Math.max(item.rarity, rarityFor(item.affixes.length + item.imbues.length)) as Rarity;
  return imbue;
}

// ---------------------------------------------------------------------------------------------
// Totals, score and price

/** implicit + every affix's mods + the mods of every word burned in, as one flat list. */
export function itemMods(item: Item): StatMod[] {
  const mods: StatMod[] = [];
  const add = (list: readonly StatMod[]): void => {
    for (const m of list) mods.push({ stat: m.stat, value: m.value }); // copies, so callers cannot alter the item
  };
  add(item.implicit);
  for (const a of item.affixes) add(a.mods);
  for (const im of item.imbues) add(im.mods);
  return mods;
}

/**
 * Rough power score for upgrade hints and sorting; weights attributes by class (str for warrior, dex for
 * ranger, int for mage).
 */
export function itemScore(item: Item, cls: ClassId): number {
  // Each point of dmgMin or dmgMax is half a point of average hit; hits per second turn that into dps.
  const perDamagePoint = (SCORE_PER_DPS / 2) * (item.aps > 0 ? item.aps : SCORE_ASSUMED_APS);
  let score = 0;
  for (const m of itemMods(item)) {
    if (m.stat === 'dmgMin' || m.stat === 'dmgMax') score += m.value * perDamagePoint;
    // (FLAT DAMAGE to one element's hits: half as much, as only some hits take it)
    else if (FLAT_PAIRS.some((f) => f.min !== 'dmgMin' && (f.min === m.stat || f.max === m.stat))) score += m.value * perDamagePoint * 0.5;
    else score += m.value * (SCORE_PER_POINT[m.stat] ?? 0) * (m.stat === CLASS_ATTRIBUTE[cls] ? CLASS_ATTRIBUTE_BONUS : 1);
  }
  return Math.round(score);
}

/** Gold price to buy from a vendor. Selling pays a quarter of this. Always >= 1. */
/** What a plain piece (Normal, the weakest name of its kind, nothing on it) for this slot is worth at an item level: what the stranger's price is counted from. */
export function plainValue(slot: Slot, ilvl: number): number {
  return Math.max(1, Math.round((VALUE_AT_LEVEL_1 + VALUE_PER_LEVEL * (cleanLevel(ilvl) - 1)) * (VALUE_BY_SLOT[slot] ?? 1)));
}

export function itemValue(item: Item): number {
  const value =
    (VALUE_AT_LEVEL_1 + VALUE_PER_LEVEL * (cleanLevel(item.ilvl) - 1)) *
    (VALUE_BY_SLOT[item.slot] ?? 1) *
    (VALUE_BY_RARITY[item.rarity] ?? 1) *
    VALUE_BY_BASE_TIER[BASE_TIER.get(item.baseId) ?? 0] *
    (1 + VALUE_PER_AFFIX * item.affixes.length) *
    VALUE_IMBUED ** item.imbues.length;
  return Math.max(1, Math.round(value));
}
