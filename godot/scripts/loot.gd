## FLOOR 1'S LOOT, THE HERO'S GEAR, HIS LEVELS AND HIS WORDS, as the game has them (game.ts dropLoot, updateDrops, takeItem,
## gainXp; game/stats.ts derive; tools/godot_loot.ts saved the game's own gear and pictures: assets/loot).
##   WHAT FALLS (dropLoot, with LOOT2), the gold each time the floor's level: an ordinary monster, gold 25% of the time (3 to
##   8), a piece of gear 4%, a life orb 6%; a pack's leader, gold 8 to 16 and a piece 75% of the time (a leader's luck); a
##   guardian, gold 15 to 25, two pieces (a hoard's luck, then an ordinary one; from floor 6 both a hoard's) and an orb, and the
##   flasks filled; a boss, gold 25 to 45, three pieces (four on floors 5, 10, 15 and 20: the first never plain, the others
##   a better monster's luck, from floor 6 a hoard's), now and then his own unique, and an orb. The dead the Warden calls leave
##   nothing. Each piece is of the rarity the game's rules roll (UNIQUE ITEMS below) and one the game itself rolled on that
##   floor (items.json), so their kinds, names, rarities and properties are the game's.
##   TAKING IT (updateDrops): walking; nothing is taken till it has lain 0.4 s; gold and orbs within 3.2 tiles fly to him
##   at 9 a second and are taken at 0.75; gear lies where it fell and is taken within 1.1: worn at once in an empty slot
##   it fits, else into the bag of 24, else "Your bag is full". An orb gives back 15% of his life.
##   THE FLASKS: three, each 45% of his life (Q); one comes back for every 18 kills.
##   LEVELS (gainXp; defs.ts xpToNext = 3 x (45 + 33L + 9L^2)): each gives 12 life, all of it back, and +5 to one of Str,
##   Dex or Int, his choice (inventory.gd asks).
##   HIS STATS (stats.ts derive): every worn piece's properties added together; the weapon's own damage among them.
##   THE FALLEN WORDSMITH (game.ts enterDungeon, placeBody, searchBody): he lies on floor 1 until its way down has been
##   taken (searched already, if the hero has searched one); on a later floor ONLY for a hero who has neither the lit ring
##   nor the stone and has not searched one. Walking within 1.3 tiles of him searches him: before the ring is lit, the
##   Master Rune-stone and the flasks filled (it is carried to the wordsmith in town, who lights the ring and gives the
##   first word, POWER: town.gd); once it is lit, the flasks filled and the Warrior's first word laid beside him.
##   WORDS (game.ts wordsFall, spawn, dropLoot, updateProps, updateDrops): none falls before the ring is lit, nor on floor
##   1. From then a monster that carries a word gives it up where it falls (a boss always carries one; the rune over its
##   head says so); an ordinary monster leaves one 3 times in 1000 and a chest 5 in 100 (the first chest opened in a
##   treasure vault 25), the likelier the deeper (wordGrowth), one of the floor's own (wordsAt). A word on the floor is an
##   event: it stands in a shaft of its own light under its name (render.ts drawWordDrops), 1 s before it can be taken,
##   comes to him from 3.2 tiles and is taken at 0.75. Then it is among his words (`words`), the top of the screen says
##   WORD FOUND (hud.gd), and, while no word of his is at work yet, the gear screen opens on it at the next quiet moment
##   (main.ts `offer`, `quiet`).
##   BURNING A WORD INTO A PIECE (game.ts imbue; items.ts imbueProblem, imbueOptionsFor, imbueItem): the word is used up,
##   and becomes one of the things it can become on that kind of piece, picked evenly, its size rolled (items.json `imbue`:
##   every size the game's own imbueItem can roll). A piece has room for four properties, those it was found with and the
##   words burned in, and never two of a kind.
##   THE ARMOURER'S QUEST (game/quests15.ts; game.ts armourerDue, armourerHandIn, furnaceGearTaken, turnCrank): `furnace`,
##   where the hero stands in it; it is his, and outlasts the place (town.gd asks and rewards; furnace.gd tells it of the
##   gear and of the furnace going out).
##   THE MELDSTONE (game/quests15.ts, the wordsmith's quest; game/melds.ts STONE_RISE; game.ts dropLoot, updateDrops,
##   takeMeldstone, meldAskDue; render/meld_drops.ts riseOf, takenOf; art/meld_drops.ts, its pictures, tools/godot_fx.ts `ms_`):
##   (THE PORTAL RUN: the boss of floor 3 leaves it, whichever was dealt, or the next one after: _first_stone.) Before that:
##   once the armourer has rewarded him, the wordsmith asks for it (`meld_ask`); as the Fleshmancer dies (fleshmancer.gd) it
##   waits under the floor while he is dragged down (2.6 s), its light cracking the floor, then bursts up spinning where he went
##   down, its halves torn apart, slams together and comes down to hang, turning to and fro, "Meldstone" over it; it cannot be
##   taken for 1.2 s, then comes to him as gold does and is taken (`meld` "stone"): it leaps over his head, slams together and
##   dives into him. Given to the wordsmith (town.gd), `meld` "open": he gives the two words to meld (FLAME and FROST) and says
##   the lesson's lines; and from then on he melds (the block WORDMELDING AT THE WORDSMITH below; his page, inventory.gd).
##   WORDMELDING: two spare words and runedust in, one word out (game.ts meldProblem, meldWords); the words melding makes on gear
##   as the game has them (EVERY WORD ON GEAR: a melded word's two properties in one place, `alsoRolls`; tools/godot_loot.ts).
extends Node

const Ink := preload("res://scripts/ink.gd")
const Carved := preload("res://scripts/runes_carved.gd")

const Iso := preload("res://scripts/iso.gd")
const Hero := preload("res://scripts/hero.gd")
const Words := preload("res://scripts/words.gd")
const Melds52 := preload("res://scripts/melds52.gd")
const ClassWords := preload("res://scripts/class_words.gd")
## (GOLD SINKS, gold_sinks.gd: the stranger dearer, gold at the meld; both ON, at his picks of 14 and 15 Dec 2026)
const GoldSinks := preload("res://scripts/gold_sinks.gd")
## (THE LAST OLD THINGS PAINTED ANEW: the fallen wordsmith, gold, the drop of life: things_anew.gd THINGS_ANEW, off)
const Things := preload("res://scripts/things_anew.gd")
const ClassMelds := preload("res://scripts/class_melds.gd")
## (THE MELDS OF THE SIX WORDS AND FINISHER, with the six words' switch on)
const HeroMelds := preload("res://scripts/hero_melds.gd")
const FoeWords := preload("res://scripts/foe_words.gd")
const DoorWords := preload("res://scripts/door_words.gd")
const FloorMap := preload("res://scripts/floor_map.gd")
const QuarryCarvers := preload("res://scripts/act1/quarry_carvers.gd")
const Perils := preload("res://scripts/perils.gd")

const DIR := "res://assets/loot"
const EQUIP := ["mainhand", "offhand", "helm", "chest", "gloves", "belt", "boots", "amulet", "ring1", "ring2"]

## THE THREE DEFENCES (his words, 22 Nov 2026: “I was also thinking about other defensive layers like barrier that scales with int
## or dodge that scales with dex.  What do you think about that?  Those values can be base values on pieces of gear.  Str gear with
## armor, Dex gear with dodge and int gear with barrier.  Barrier differing from armor by not giving damage mitigation but a second
## pool of HP before the life pool.”; then “I feel like some of the gear already tries to do this”, “We don't have mana, we have
## cooldowns so we don't need that on cloth gear”, “So maybe cdr on cloth”). The three kinds of piece the gear already has, each
## its own defence built into it, and one small thing more:
##   HEAVY   (Iron, Steel, War: plate, helm, gauntlets, belt, greaves)  ARMOUR, as ever (and Strength his life, as ever)
##   LEATHER (Hide, Leather, Studded; the hoods)  DODGE in place of its armour, its speed or life kept: a chance that a blow misses
##           him altogether, dodge / (dodge + 40 + 20 a floor) of hero.gd DODGE_K, never certain; Dexterity makes it more (DEX_DODGE %
##           a point, as the damage reads attributes: words.gd eff_attr)
##   CLOTH   (Linen, Silk, Velvet: robe, gloves, sash)  BARRIER in place of its mana, and a little cooldown recovery: a second life
##           in front of his life that takes every harm first (no less for it), and fills again when nothing has touched him for
##           hero.gd BARRIER_WAIT seconds; Intelligence makes it more (INT_BARRIER % a point)
## A piece's defence is sized by its kind's heavy piece's armour at its level (HEAVY_ARMOUR: items.ts GEAR_KINDS), LEATHER_K of it
## for leather, LEATHER_K x BARRIER_K for cloth. ON at his “Yes.” to its pictures (docs/mockups/defences: the barrier round his
## life globe, its line over his life and its shimmer on him, DODGE over him, the cards and the stats page), 22 Nov 2026.
static var DEFENCE_LAYERS := true
## A CRITICAL HIT AT LEAST DOUBLE A REGULAR ONE (his words, 26 Nov 2026, told a critical hit does 50% more at base: “See there's the
## problem.  A crit should be at least double a regular hit”, then “Maybe 2.5x”): every class's base critical damage +150% (a
## critical hit 2.5 times a regular one) in place of the items table's +50% (tune baseCritMult), what gear adds on top. ON at his
## yes, 26 Nov 2026: “Both on (Recommended)”.
static var CRIT_DOUBLE := true
const CRIT_DOUBLE_BASE := 150.0
## THE THREE DEFENCES EVENED (his pick, 26 Nov 2026, “Fix the balance (Recommended)”, after the speed and tank test found every
## hero's toughest build all Strength and heavy armour, his dodge never past 1%): see derive. ON at his yes to the numbers (the
## toughest builds before and after, docs/tests/speed_tank_2026-11-26.txt), 26 Nov 2026: “Yes, both (Recommended)”.
static var DEFENCE_EVEN := true
## (each point of Dexterity's dodge, each of Intelligence's barrier, with DEFENCE_EVEN on: as each of Strength is 3 life, items.json
## attr strLife; dodge reckoned as armour is, d / (d + 40 + 20 a floor): hero.gd dodge_chance)
const EVEN_DEX_DODGE := 0.8
const EVEN_INT_BARRIER := 2.5
const HEAVY_ARMOUR := {"helm": [5.0, 3.0], "chest": [8.0, 5.0], "gloves": [3.0, 2.0], "belt": [3.0, 2.0], "boots": [3.0, 2.0]}
const LEATHER_K := 0.75
const BARRIER_K := 2.0
const CLOTH_CDR := 0.05
## (how much more each point of Dexterity makes his gear's dodge, and each of Intelligence his gear's barrier, %: as the damage
## reads attributes, words.gd eff_attr; with no leather or cloth on, neither)
const DEX_DODGE := 0.5
const INT_BARRIER := 0.5
## (what the dodge chance and the barrier's filling are: hero.gd DODGE_K, BARRIER_WAIT, BARRIER_FILL)


## THE UNIQUES' DEFENCES (his words, 23 Nov 2026: “I'd like you to go back and look at our uniques that we made and change them to
## reflect what the class that would be using them would be most likely using as a defense. So if it's a mage unique and it has
## some flat armor on it, change that to barrier. Or if it's a ranger unique, add dodge.”; game/uniques.ts THE UNIQUES' DEFENCES).
## A unique's piece may say its own (`udef`: "armor", "dodge", "barrier"): on a piece of armour its base's defence is that one
## instead, as big as a piece of that kind is at its level, what else is built into it kept; on anything else (an amulet, a ring)
## it is one more thing built in, as big as a pair of gloves'. A leveling unique (`bare`) carries nothing of its base (“nothing
## but 20% movement speed”), so no defence of its base's kind either: only what is written on it.
const UDEF_FAMILY := {"armor": "heavy", "dodge": "leather", "barrier": "cloth"}


static func _slot_of(it: Dictionary) -> String:
	return str(it.get("slot", "")).trim_suffix("1").trim_suffix("2")


static func _udef(it: Dictionary) -> String:
	var u = it.get("udef")
	return str(u) if u != null and UDEF_FAMILY.has(str(u)) else ""


## The kind a piece of gear is of by its base's name alone: "heavy", "leather", "cloth", or "" (a weapon, an off-hand, a ring...).
static func base_family(it) -> String:
	if it == null or not (it is Dictionary):
		return ""
	if not HEAVY_ARMOUR.has(_slot_of(it)):
		return ""
	var base: String = str(it.get("base", it.get("name", "")))
	if base.ends_with("Hood"):
		return "leather"
	for w in ["Hide ", "Leather ", "Studded "]:
		if base.begins_with(w):
			return "leather"
	for w in ["Linen ", "Silk ", "Velvet "]:
		if base.begins_with(w):
			return "cloth"
	for w in ["Iron ", "Steel ", "War "]:
		if base.begins_with(w):
			return "heavy"
	return ""


## The kind a piece of gear is of: its base's, or the one a unique says is its own (`udef`); a leveling unique, none.
static func family(it) -> String:
	if it == null or not (it is Dictionary):
		return ""
	if it.get("bare", false) == true:
		return ""
	var u := _udef(it)
	if u != "" and HEAVY_ARMOUR.has(_slot_of(it)):
		return UDEF_FAMILY[u]
	return base_family(it)


## THE UNIQUES' DEFENCES: the defence a unique's amulet, ring or other piece that is not armour has built in: [stat, value], or [].
static func jewel_defence(it: Dictionary) -> Array:
	var u := _udef(it)
	if not DEFENCE_LAYERS or u == "" or it.get("bare", false) == true or HEAVY_ARMOUR.has(_slot_of(it)):
		return []
	var heavy: float = defence_size(str(it.get("slot", "")), float(it.get("ilvl", 1))) / (LEATHER_K * 1.2)
	return [u, roundf(heavy * (1.0 if u == "armor" else LEATHER_K * (BARRIER_K if u == "barrier" else 1.0)))]


## What is built into a piece (its implicit), as the three defences make it: [[stat, value], ...].
static func implicit_of(it: Dictionary) -> Array:
	var im: Array = it.get("imods", [])
	if not DEFENCE_LAYERS:
		return im
	var jewel := jewel_defence(it)
	if not jewel.is_empty():
		return im + [jewel]
	var fam := family(it)
	var was := base_family(it)
	if fam == "" or (fam == "heavy" and was == "heavy"):
		return im
	var slot := _slot_of(it)
	var H: Array = HEAVY_ARMOUR[slot]
	var heavy: float = float(H[0]) + float(H[1]) * (float(it.get("ilvl", 1)) - 1.0)
	var size: float = heavy * LEATHER_K
	var out: Array = []
	# (THE UNIQUES' DEFENCES: a piece whose defence is not its base's kind's: that one, what else is built in kept)
	if fam != was:
		out.append(["armor", roundf(heavy)] if fam == "heavy" else (["dodge", roundf(size)] if fam == "leather" else ["barrier", roundf(size * BARRIER_K)]))
		for m in im:
			if m[0] != "armor" and m[0] != "maxMana":
				out.append(m)
		return out
	if fam == "leather":
		out.append(["dodge", roundf(size)])
		for m in im:
			if m[0] != "armor":
				out.append(m)
	else:
		out.append(["barrier", roundf(size * BARRIER_K)])
		var mana := 0.0
		for m in im:
			if m[0] == "maxMana":
				mana += float(m[1])
		out.append(["cdr", maxf(1.0, roundf(mana * 0.1 * CLOTH_CDR * 10.0))])
	return out


## THE THREE DEFENCES' WORDS on gear: how big a barrier or a dodge burned into a piece of this kind and level is at most (as a
## leather or cloth piece's own, times the 1.2 a word burned in has over an affix; a weapon, a ring or an amulet as gloves, an
## off-hand as a helm).
static func defence_size(slot: String, ilvl: float) -> float:
	var s := slot.trim_suffix("1").trim_suffix("2")
	var H: Array = HEAVY_ARMOUR.get("helm" if s == "offhand" else s, HEAVY_ARMOUR["gloves"])
	return (float(H[0]) + float(H[1]) * (ilvl - 1.0)) * LEATHER_K * 1.2


## A word's option on a piece as the three defences' words make it: a chance to block, barrier; Swift's cooldown recovery on a
## piece that keeps him (off-hand, helm, chest, belt), dodge; and, CRAFTING EVERY MOD (his “Yes, build it as listed
## (Recommended)”, 3 Dec 2026), on gloves and boots, the two leather pieces it could not reach (sized as gloves: defence_size). Each roll where it fell in the old range, in the new (from 55% of
## the most to the most; a melded word's three quarters of that).
func _defence_option(w: String, slot: String, ilvl: float, o: Dictionary) -> Dictionary:
	var k := 0.75 if Words.is_meld(w) else 1.0
	var to := {}
	var swift_here: bool = Words.parts_of(w).has("swift") and slot.trim_suffix("1").trim_suffix("2") in ["offhand", "helm", "chest", "belt", "gloves", "boots"]
	for r in o.get("rolls", []):
		for m in r[1]:
			if m[0] == "blockChance":
				to["blockChance"] = ["barrier", defence_size(slot, ilvl) * BARRIER_K * k, "Barrier"]
			elif m[0] == "cdr" and swift_here:
				to["cdr"] = ["dodge", defence_size(slot, ilvl) * k, "Dodge"]
	if to.is_empty():
		return o
	var lo := {}
	var hi := {}
	for r in o["rolls"]:
		for m in r[1]:
			if to.has(m[0]):
				lo[m[0]] = minf(float(lo.get(m[0], 1e9)), float(m[1]))
				hi[m[0]] = maxf(float(hi.get(m[0], -1e9)), float(m[1]))
	var rolls: Array = []
	var nlo := 1e9
	var nhi := 0.0
	var label := ""
	for r in o["rolls"]:
		var mods: Array = []
		var lines: Array = []
		var old_lines: Array = r[2] if r.size() > 2 else []
		for idx in (r[1] as Array).size():
			var m: Array = r[1][idx]
			if to.has(m[0]):
				var span: float = float(hi[m[0]]) - float(lo[m[0]])
				var f: float = (float(m[1]) - float(lo[m[0]])) / span if span > 0.0 else 1.0
				var v: float = maxf(1.0, roundf(float(to[m[0]][1]) * (0.55 + 0.45 * f)))
				mods.append([to[m[0]][0], v])
				lines.append("+%d %s" % [int(v), to[m[0]][2]])
				nlo = minf(nlo, v)
				nhi = maxf(nhi, v)
				label = to[m[0]][2]
			else:
				mods.append(m)
				if idx < old_lines.size():
					lines.append(old_lines[idx])
		rolls.append([r[0], mods, lines])
	var out := o.duplicate(true)
	out["rolls"] = rolls
	if to.has(str(o["stat"])):
		out["stat"] = to[str(o["stat"])][0]
		out["range"] = "+%d to %d %s" % [int(nlo), int(nhi), label]
	return out


## Everything a piece gives (its `mods`, its implicit as the three defences make it).
static func mods_of(it: Dictionary) -> Array:
	var mods: Array = it.get("mods", [])
	if not DEFENCE_LAYERS or not _built_changed(it):
		return mods
	var rest: Array = mods.duplicate()
	for m in it.get("imods", []):
		for k in rest.size():
			if rest[k][0] == m[0] and float(rest[k][1]) == float(m[1]):
				rest.remove_at(k)
				break
	return implicit_of(it) + rest


## Is what is built into this piece other than its base's own, by the three defences (a leather or cloth piece; a unique's own)?
static func _built_changed(it: Dictionary) -> bool:
	return family(it) != ("heavy" if base_family(it) == "heavy" else "") or not jewel_defence(it).is_empty()


## The lines of what is built into a piece, as the three defences make it (lines_of with "implicit").
static func implicit_lines(it: Dictionary) -> Array:
	var out: Array = []
	for m in implicit_of(it):
		match str(m[0]):
			"dodge":
				out.append("+%d Dodge" % int(m[1]))
			"barrier":
				out.append("+%d Barrier" % int(m[1]))
			"cdr":
				out.append("+%d%% Cooldown Recovery" % int(m[1]))
			"moveSpeed":
				out.append("+%d%% Movement Speed" % int(m[1]))
			"atkSpeed":
				out.append("+%d%% Attack Speed" % int(m[1]))
			"maxLife":
				out.append("+%d Max Life" % int(m[1]))
			"armor":
				out.append("+%d Armour" % int(m[1]))
			_:
				out.append("+%s %s" % [m[1], m[0]])
	return out
const BAG := 24
const RARITY_COLOR := [Color("#cfc6bc"), Color("#6f8cff"), Color("#ffe070"), Color("#ff8a3a")]
const PULL := 3.2
const TAKE := 0.75
const GEAR_TAKE := 1.1
const FLY := 9.0
const WAIT := 0.4
const POTIONS := 3
const POTION_HEAL := 0.45
const KILLS_A_POTION := 18
const ORB_HEAL := 0.15
const SEARCH := 1.3
## (defs.ts MSG: news about words; every line of a quest; the flasks; what cannot be done)
const MSG_WORD := Color("#7af8f0")
const MSG_QUEST := Color("#7af8f0")
const MSG_LIFE := Color("#ff9aa0")
const MSG_BAD := Color(0.96, 0.27, 0.47)
## (main.ts: monsters awake this near keep a moment from being quiet; a new player's first word is seen so long in its
## light before the screen opens for it, any other so long; how long WORD FOUND stays, large and small)
const BUSY_NEAR := 10.0
const OFFER_FIRST := 2.4
const OFFER_WAIT := 0.9
const TOAST_BIG := 3.6
const TOAST := 2.8

var hero: Hero
var monsters  # monsters.gd
var stands: Node2D
var sfx  # sfx.gd
var map  # floor_map.gd

var gear := {}
var bag: Array = []
var attrs := {"str": 14.0, "dex": 8.0, "int": 6.0}
var level := 1
var xp := 0.0
var gold := 0
var potions := POTIONS
var kills := 0
## THE WORDS HE HOLDS, unset: by id, how many (game.ts hero.words). A word he has never held has no entry.
var words := {"power": 0}
var quest := ""
var ring_lit := false
## the wordsmith has asked for the stone (guide: "Take the STAIRS down" from then on)
var quest_given := false
## THE STORY'S LINES said to this hero (story_lines.gd: each place's once; kept in his run, the save's `storySaid`)
var story_said := {}
## seconds left of the "carry" or "ring" prompt (QUEST_ITEM.promptSecs)
var prompt_t := 0.0
## (game.ts bodySearched: he has searched a fallen wordsmith)
var body_searched := false
## THE STAIRS CAVE IN (main.gd _cave_in, cave_in.gd): floor 1's stairs up have fallen in behind him, once and for good
var stairs_caved := false
## (NIGHT, night.gd: the ride up from floor 5 has brought the morning: the town and floor 1 by day from then on)
var morning := false
## (THE TOWN'S CAGE COMES UP THROUGH A TRAP DOOR, town_cage_ride.gd: he has ridden the cage up from floor 5, so it stands in the
## town from then on; saved with the run, `cageUp`. Kept whether town.gd CAGE_RISES is on or off)
var cage_up := false
## (THE CITY TOWN'S MOMENTS, the gatehouse's, city_gate.gd: the camp's portcullis has dropped behind him, his first time in from
## floor 10 (`gateDropped`); the Order's banner over its gate: "" up, "due" the Crier beaten, "down" seen come down (`banner`).
## Kept whether its switch is on or off)
var gate_dropped := false
var banner := ""
## (THE TOWN AFTER FLOOR 20, speech.gd TOWN_AFTER_20: which of the town's four have said their new line to this hero; saved with his
## own run, `town20Said`, never in the shared meta)
var town20_said: Array = []
## (THE CITY TOWN'S MOMENTS, main.gd CITY_MOMENTS_STAIR: the city's words have flown home over the camp, the first time home after
## the Censor fell (words_home.gd, moment 7); and the hill stair's seal is broken, its chains fallen, so it takes him up to floor 16
## (city_stair.gd, moment 8). Saved with the run, `wordsHome` and `hillStair`; kept with the switch off too)
var words_home := false
var hill_stair := false
## (THE CITY TOWN'S OTHER FOUR MOMENTS, city_more.gd, main.gd CITY_MOMENTS_MORE: the camp's spout, bread oven and shuttered windows:
## "" as they were, "due" floor 12's, 13's, 14's boss beaten (ways.gd), "on" seen running, lit, thrown open (`cityWater`,
## `cityOven`, `cityShutters`); the carts across the street off the yard hauled open, the way on lit (`cityCarts`). Kept whether
## its switch is on or off)
var city_water := ""
var city_oven := ""
var city_shutters := ""
var city_carts := false
## (game.ts cleared, how many floors' ways on he has taken: here the deepest floor he has come into, less one)
var cleared := 0
## THE ARMOURER'S QUEST, where he stands in it (quests15.ts FurnaceStep; game.ts hero.furnace): "" not asked, "asked", "gear"
## (he carries the crank's gear), "out" (the furnace put out), "done" (rewarded).
var furnace := ""
## THE MELDSTONE (game.ts hero.meld, hero.meldAsk): "" not his, "stone" carried, "open" given to the wordsmith; and whether
## the wordsmith has asked for it.
var meld := ""
var meld_ask := false
## THE FLESHMANCER DROPS RUNEDUST (docs/gameplay/fleshmancer_runedust.md, the Design lane's; his words, 30 Nov 2026: “The
## fleshmancer boss should drop at least 1 runedust.”; his pick, 1 Dec 2026: “3, as the game had it (Recommended)”): every time
## he is killed, Normal and Hardcore, and on an endless level that is floor 5 (not in the practice room, nor a minifm), words.json
## melds.tune.fleshmancerDust (3) where he fell, held under the floor DUST_WAIT s (just after the Meldstone's STONE_WAIT), then
## bursting up as a stronghold's does (act1/quest610.gd drop_dust). ON at his yes, 1 Dec 2026, by pop-up, to the pictures: “Yes,
## switch them on (Recommended)”.
static var FLESH_DUST := true
const DUST_WAIT := 2.75
## THE FIRST MELD, SHOWN AT THE WORDSMITH: meld_lesson.gd. `meld_taught` (saved, "meldTaught"): this hero has melded once; till then a meld costs him no gold.
var meld_taught := false
## (his two words for the first meld: "" not given; "old" with the stone, before the lesson of now; "given": saved "meldGave")
var meld_gave := ""
const MeldLesson := preload("res://scripts/meld_lesson.gd")
const WordLesson := preload("res://scripts/word_lesson.gd")
## THE FIRST BURN, SHOWN AT THE ARMOURER (burn_lesson.gd): home from level BURN_FROM or a later one, the armourer has a mark over him; used, he asks whether to
## show how a rune is burned onto gear, and gives a plain (white) weapon of the hero's own kind (burn_tut_piece) and a rune for it. Shown once (`burn_tut`, saved "burnTut"; the player's:
## burn_lesson.gd DONE). `--burntut=0` turns it off for a run.
static var BURN_TUT := true
## ("" not begun; "due" the plain weapon given and the lesson not over; "done" shown through or skipped)
var burn_tut := ""
## (the rune given with it, once a save: "" none yet; saved "burnRune")
var burn_rune := ""
## (game.ts toldCarrier: what the rune over a monster's head means has been said)
var told_carrier := false
## THE CHAINED RARE: the floors of the story whose chained rare he has beaten; there he is never chained again (chained_rare.gd).
## His pick, 22 Nov 2026, asked whether one should come back each time the floor is laid: “Once per floor”.
var chained_beaten: Array = []
## (THE CHAINED FOE MADE PLAIN: whether this hero has been shown the banner the first time he met one: chained_rare.gd)
var chained_told := false
## (THE PORTAL, portal.gd: which of the great ones have already looked out at him in full: {10: true}; empty while it is off)
var wheel_met := {}
## (THE RIFT, rift_play.gd: whether this hero has been told the one line of it, the first time he comes near one)
var rift_told := false
## (FLOOR 6 LONGER, THE CARVERS' FLOOR: the master mason's mallet has fallen for this hero, the first time the foreman fell: it falls
## once for each hero; kept in his save as `malletTaken`: act1/quarry_carvers.gd)
var mallet_taken := false
## A NEW PLAYER'S FIRST WORD HAS BEEN SET IN AN ATTACK (game.ts guide.set, endGuide): the lesson of the first word is over.
## Until then a word he holds is pressed on him (guide.gd), and goes on an attack and nowhere else.
var taught := false
## THE FIRST WORD TRIED (his words, 27 Nov 2026: “i want the speak to the armorer quest to fire after everything is done with the
## wordsmith (inserting the rune, getting the word, using the attack”): false from the moment a new player's first word is set (the
## lesson's end, inventory.gd) till the move it is on is used (main.gd _process: `word_uses_from`, that move's uses then); the
## armourer has no task till it is. Not kept in the save: a hero come back to has tried it.
var word_tried := true
var word_uses_from := 0
## THE WORD'S BREATH: a moment after the first word is tried before the armourer's task shows (as the gate's, town.gd
## HUSH_SECS). His words, 7 Dec 2026: “Same thing with the armorer quest after turning the stone into the altar”. Left (s).
const HUSH_SECS := 4.0
var armourer_hush := 0.0
## ABILITIES: COOLDOWNS or MANA (main.ts meta.limit, flipLimit; the start screen's options and the pause panel): what limits his
## moves that wait, the device's own choice, kept with the Lexicon
var limit := "cooldown"


## A piece's lines (`key`: "implicit", "lines"), or a word's on it, as they read under the limit: with mana, its Max Mana and Mana
## Regen as themselves and its cooldown recovery as less Mana Cost (items.ts statView, modLines; tools/godot_loot.ts `...Mana`).
func lines_of(it: Dictionary, key := "lines") -> Array:
	# (THE THREE DEFENCES: a leather or cloth piece's built-in lines as they make it)
	if key == "implicit" and DEFENCE_LAYERS and _built_changed(it):
		# (THE UNIQUES' DEFENCES: an amulet's or a ring's own: its base's lines, and the defence's after them)
		var jewel := jewel_defence(it)
		if not jewel.is_empty():
			var base_lines: Array = (it[key + "Mana"] if limit == "mana" and it.get(key + "Mana") is Array else it.get(key, [])).duplicate()
			base_lines.append("+%d %s" % [int(jewel[1]), {"armor": "Armour", "dodge": "Dodge", "barrier": "Barrier"}[jewel[0]]])
			return base_lines
		return implicit_lines(it)
	if limit == "mana" and it.get(key + "Mana") is Array:
		return it[key + "Mana"]
	return it.get(key, [])


## The switch turned: his moves made again under the other limit, his mana full.
## THE MANA OPTION GONE (his words, 22 Nov 2026: “We don't have mana, we have cooldowns”, “Mana option should go”): his moves
## always wait on their cooldowns; the start screen and the pause panel no longer offer mana, and a save kept with it comes back
## with cooldowns.
func set_limit(_l: String) -> void:
	limit = "cooldown"
	if hero != null:
		derive()
		hero.mana = hero.max_mana
		if hero.kit != null:
			hero.kit.limit_changed()
## THE WORD JUST COME BY, for the top of the screen (main.ts toast; hud.gd WORD FOUND): {word, t, big}, empty when none.
var toast := {}
## A word waiting for a quiet moment to be offered a place (game.ts offer), and the word the gear screen is opened on
## (inventory.gd takes it in hand).
var offer := ""
var offered := ""
## What a word has just become on a piece (game.ts `burned`): {word, item, text}, for the gear screen's card.
var burned := {}
var main  # main.gd
## a level-up's +5 still to be placed (inventory.gd asks which)
var points := 0
var msgs: Array = []  # {text, t, color, life}

var sheet: Texture2D
var pics := {}
var stat_info := {}
var _pools := {}
## (any floor: the same pools as the game rolls them on each floor, tools/godot_loot.ts; floor 1's where a floor has none. Read
## from depth/<d>.json for the floor a drop is of, and let go of with the next: `_depths` the floors that have their own)
var _depths: Array = []
## (QUESTS1115: the armourer's pick for the clapper, fully modded rares by level and slot: tools/godot_loot.ts fullRares)
## (MEMORY, 2 Jan 2027: read from rares/<level>.json where one is given, the last level read kept: `full_rares`; some 16 MB held all the time before)
var _rares_at := ""
var _rares := {}
## UNIQUE ITEMS (game/uniques.ts, UNIQUES on; items.json `uniques`, tools/godot_loot.ts): what each is and where it drops (`defs`),
## pieces of each as the game's own makeUnique made them at each floor's level, a leveling unique at its own (`pieces`), the odds
## (`drops`, `gamble`), the chances of Normal, Magic and Rare at each floor's level (`chances`) and LOOT2's (`loot2`).
##   WHERE THEY DROP (game.ts rollGear, poolUnique, makePoolUnique, dropBossUnique, gamble; uniques.ts poolChance, levelChance,
##   levelPoolFor): any piece of gear about to drop is now and then one of the pool's instead: 2 in 1000 from an ordinary monster,
##   4 from a better one, 8 from a hoard, times (1 + his magic find / 100), from floor 2; the ones for everyone and his own, never
##   another hero's, and a Warrior only his own weapon's of his three. Failing that, as often, one of the leveling uniques of this
##   floor's level or below (anyone's, or his class's), on any floor. A boss drops his own one kill in ten (floor 13's pair as the
##   last falls); the stranger's gamble gives one of the pool's of the kind gambled for 5 throws in 1000. Each lands with the
##   rare chime.
##   MAGIC FIND (items.ts rollRarity; game.ts rollGear): the chances of Magic and Rare at the floor's level, each times (1 + his
##   magic find / 100) and a better monster's luck (1.5, 2) or a hoard's (3, 4), and from floor 6 (LOOT2.from) every roll's 1.25
##   times; a boss's or a guardian's first never plain (from floor 6 a rare at the least). A piece of the rarity rolled is one the
##   game rolled on this floor (out of all its pools: luck changes only the rarity).
var _uniques := {}
## (the floor of the last drop: the pieces the game rolled there, by rarity, Normal, Magic, Rare: the uniques among them left out)
var _by_rarity := {}
## THE ROYAL CARDS (act3/royal_cards.gd; items.json `royal`): the cards he holds, by royal (game.ts Hero.cards: kept for good,
## save.gd); where in the bag the pieces the last hand handed in brought lie (game.ts wonHand); the deck's names, colours, numbers
## and what a hand may pay.
var cards := {}
var won_hand: Array = []
var royal := {}
## (items.ts VALUE_BY_RARITY, VALUE_PER_AFFIX, VALUE_IMBUED: a piece's price from its own, `vbase`: tools/godot_loot.ts VALUE)
var _value := {}
## the vendors' shelves (Game.rollShop on his first day in town; with VENDOR_REFRESH on, rolled again for him: roll_shops)
var shops := {}
## (what he has sold to the vendors on this visit, oldest first: game.ts `sold`)
var sold: Array = []
## (what each word becomes on each kind of piece; which words are found where; the armourer's quest's own lines:
## tools/godot_loot.ts. What each word becomes is read when first asked for, one option at a time: imbue_options)
var _imbue := {}
var _imbue_read := {}
var _words := {}
var quest_text := {}
var _starters := {}
var _tune := {}
var _attr := {}
var _drops: Array = []  # {kind, at, node, age, amount?, item?, word?}
## (the fallen wordsmith where he lies in this place: {at, searched, node}; null where none lies)
var _body = null
## (floor 1's fallen wordsmith, where the loot's own file has him; a floor's own is where its layout says: FloorMap.body)
var _body1 = null
var _body_floor := 1
var _quiet := 0.0
var _font: Font
## (the clock the Meldstone bobs and turns by; the Meldstone taken, as it leaps over him and into him: {g, from, pics, slammed})
var _clock := 0.0
var _taken := {}


func _ready() -> void:
	_font = ThemeDB.fallback_font
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/items.json"))
	_pools = data["pools"]
	_depths = data.get("split", {}).get("depths", [])
	_uniques = data.get("uniques", {})
	# (THE BRAWLER'S COMBOS: the Fourth Globe named The Hat Trick, heroes/brawler5.gd)
	if preload("res://scripts/heroes/brawler5.gd").on():
		if _uniques.get("defs", {}).has("fourthglobe"):
			_uniques["defs"]["fourthglobe"]["name"] = preload("res://scripts/heroes/brawler5.gd").PIECE_NAME
	# (THE UNIQUE ITEMS' TEXTS IN THE NEW STYLE: unique_texts.gd reads the tune its numbers come from)
	preload("res://scripts/unique_texts.gd").D = _uniques
	_value = data.get("value", {})
	shops = data["shops"]
	_vendors = data.get("vendors", {})
	# (a check of the vendors' new stock with its switch on: --vendors=on)
	if "--vendors=on" in preload("res://scripts/test_switches.gd").args():
		VENDOR_REFRESH = true
	_words = data["words"]
	quest_text = data["quest"]
	stat_info = data["stats"]
	_tune = data["tune"]
	_gamble = data.get("gamble", {})
	_arms = data.get("warriorArms", {})
	royal = data.get("royal", {})
	stash = []
	stash.resize(int(_tune["stashSize"]))
	_attr = data["attr"]
	# (THE THINGS PAINTED ANEW, items_anew.gd, their switch on: their own sheet and its table)
	sheet = load(preload("res://scripts/items_anew.gd").file(DIR + "/icons.png"))
	for p in JSON.parse_string(FileAccess.get_file_as_string(preload("res://scripts/items_anew.gd").file(DIR + "/icons.json"))):
		pics[p["key"]] = {"rect": Rect2(p["x"], p["y"], p["w"], p["h"]), "anchor": Vector2(p["ax"], p["ay"])}
	# (EVERY RUNE, carved, under the sheet's own pictures: runes_carved.gd)
	sheet = Carved.stones(sheet, func(id, r): pics["word:" + id] = {"rect": r, "anchor": Carved.FOOT})
	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES, melds52.gd: their colours; and of the words kept beside them, Greed and the door words, melds52.json `extra`)
	for id in Melds52.T()["order"] + Melds52.T().get("extra", {}).keys():
		_words["color"][id] = Melds52.T()["color"][id]
	# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd, and THE CLASS MELDS, class_melds.gd, their switches on: their colours)
	ClassWords.add_loot(_words)
	ClassMelds.add_loot(_words)
	HeroMelds.add_loot(_words)
	# (THREE RINGS THAT CHANGE THE HOLD, hold_rings.gd: the rings among the uniques and their pictures on the sheet, with its switch on)
	preload("res://scripts/hold_rings.gd").install(self)
	for s in EQUIP:
		gear[s] = null
	gear["mainhand"] = data["starter"].duplicate(true)
	_starters = data.get("starters", {})
	if data["body"] != null:
		_body1 = Vector2(data["body"]["x"], data["body"]["y"])
	derive()
	hero.life = hero.max_life


func setup_body() -> void:
	if _body == null:
		return
	var n := Sprite2D.new()
	n.centered = false
	n.position = Iso.to_screen(_body["at"].x, _body["at"].y)
	stands.add_child(n)
	_body["node"] = n
	_show_body()


func _show_body() -> void:
	var key := "body:searched" if _body["searched"] else "body"
	_body["node"].texture = _pic_tex(key)
	_body["node"].offset = -pics[key]["anchor"]
	if Things.THINGS_ANEW:
		Things.lay_body(_body["node"], _body_floor, _body["searched"], main, _body["at"])


# --- his stats ---

## stats.ts derive: what every worn piece gives, added together, made into the numbers he fights with.
func derive() -> void:
	var s := {}
	for slot in EQUIP:
		var it = gear[slot]
		if it == null:
			continue
		for m in mods_of(it):
			s[m[0]] = s.get(m[0], 0.0) + float(m[1])
	# (UNIQUE ITEMS: which work for him, their numbers as they rolled; what they add that is not written on them: uniques.gd)
	var U = hero.uniques if hero != null else null
	var changed := false
	if U != null:
		changed = U.set_gear(gear, cls)
		for m in U.mods():
			s[m[0]] = s.get(m[0], 0.0) + float(m[1])
	var g := func(k: String) -> float: return s.get(k, 0.0)
	var str_: float = attrs["str"] + g.call("str")
	var dex: float = attrs["dex"] + g.call("dex")
	var int_: float = attrs["int"] + g.call("int")
	var weapon = gear["mainhand"]
	var dmin: float = g.call("dmgMin")
	var dmax: float = g.call("dmgMax")
	var aps: float = weapon["aps"] if weapon != null and weapon["aps"] > 0 else float(_tune["unarmedAps"])
	if weapon == null:
		dmin += float(_tune["unarmedMin"])
		dmax += float(_tune["unarmedMax"])
	dmax = maxf(dmax, dmin)
	var life := roundf((float(_tune["baseLife"]) + float(_tune["lifePerLevel"]) * (level - 1) + str_ * float(_attr["strLife"]) + g.call("maxLife")) * (1.0 + g.call("maxLifePct") / 100.0))
	hero.stats = {
		"str": str_, "dex": dex, "int": int_, "level": level,
		"dmg_min": dmin, "dmg_max": dmax,
		"aps": aps * (1.0 + (g.call("atkSpeed") + Words.eff_attr(dex) * float(_attr["dexSpeed"])) / 100.0),
		# (ATTACK SPEED, words.gd ATTACK_SPEED: what his gear's Attack Speed and his Dexterity make of how fast his attacks are played)
		"as_k": 1.0 + (g.call("atkSpeed") + Words.eff_attr(dex) * float(_attr["dexSpeed"])) / 100.0,
		# (his damage's bonuses, %: all of it; and by the element of the blow, as game.ts hitMonster adds them: a plain blow his
		# physical, a word's element its own; his poison's)
		"dmg_pct": g.call("dmgPct"),
		"phys_pct": g.call("physPct"), "fire_pct": g.call("firePct"), "frost_pct": g.call("frostPct"), "light_pct": g.call("lightPct"),
		"poison_pct": g.call("poisonPct"),
		"crit_chance": float(_tune["baseCrit"]) + g.call("critChance") + Words.eff_attr(dex) * float(_attr["dexCrit"]),
		"crit_mult": (CRIT_DOUBLE_BASE if CRIT_DOUBLE else float(_tune["baseCritMult"])) + g.call("critMult"),
		"life_regen": float(_tune["baseLifeRegen"]) + g.call("lifeRegen"),
		"life_on_hit": g.call("lifeOnHit"), "life_on_kill": g.call("lifeOnKill"),
		"armor": g.call("armor"), "move_speed": g.call("moveSpeed"), "area": 1.0 + g.call("areaPct") / 100.0,
		"gold_find": g.call("goldFind"), "magic_find": g.call("magicFind"),
		# (what a word burned into a piece may add besides: the damage added to his hits of one element (items.ts FLAT_PAIRS;
		# game.ts baseFor), his chance to stun, what he withstands of each element)
		"fire_min": g.call("fireMin"), "fire_max": g.call("fireMax"), "frost_min": g.call("frostMin"), "frost_max": g.call("frostMax"),
		"light_min": g.call("lightMin"), "light_max": g.call("lightMax"), "poison_min": g.call("poisonMin"), "poison_max": g.call("poisonMax"),
		"stun_chance": g.call("stunChance"),
		# (Guarding burned into a piece: a chance to block a blow outright, 50% at most: game.ts hurtHero)
		"block_chance": g.call("blockChance"),
		# (what he withstands of each element, at most TUNE.resCap, 75%: stats.ts derive, `Math.min(cap, stats.fireRes)`; uncapped,
		# a hero with enough of it took nothing from that element at all: the speed and tank test, 26 Nov 2026)
		"res_fire": minf(float(_tune["resCap"]), g.call("fireRes")), "res_frost": minf(float(_tune["resCap"]), g.call("frostRes")),
		"res_light": minf(float(_tune["resCap"]), g.call("lightRes")), "res_poison": minf(float(_tune["resCap"]), g.call("poisonRes")),
	}
	hero.set_max_life(maxf(1.0, life))
	# (THE THREE DEFENCES: his dodge and his barrier, his gear's and what Dexterity and Intelligence add)
	if DEFENCE_LAYERS:
		# (THE FIFTEEN OF THE THREE DEFENCES: the Glazier's Ring, his gear's armour barrier instead; Featherweight, more dodge and no
		# armour; Tailwind, his movement speed dodge too: uniques.gd)
		var from_armour := 0.0
		var more_dodge := 0.0
		if U != null:
			from_armour = float(hero.stats["armor"]) * U.armour_as_barrier()
			if from_armour > 0.0 or U.no_armour():
				hero.stats["armor"] = 0.0
			more_dodge = U.speed_as_dodge(float(hero.stats["move_speed"]))
		hero.stats["dodge"] = roundf((g.call("dodge") + more_dodge) * (1.0 + Words.eff_attr(dex) * DEX_DODGE / 100.0) * (U.dodge_more() if U != null else 1.0))
		# (THE THREE DEFENCES EVENED, DEFENCE_EVEN: every point of Dexterity his own dodge too, as every point of Strength is his own
		# life: so that a hero built on it is as hard to kill as one built on Strength)
		# (but only with a dodge on his gear to begin with, as Intelligence's barrier below: his words, 27 Nov 2026, asked whether
		# Dodge should go as Barrier had, “does strength give armor?  i dont think so”: Strength gives no armour of its own)
		if DEFENCE_EVEN and hero.stats["dodge"] > 0.0:
			hero.stats["dodge"] += roundf(dex * EVEN_DEX_DODGE)
		# (THE THREE DEFENCES' WORDS: a chance to block gone; a piece that had one burned into it before, its barrier: ten a point)
		var from_block := 0.0
		if Words.DEFENCE_WORDS:
			from_block = g.call("blockChance") * 10.0
			hero.stats["block_chance"] = 0.0
		# (DEFENCE_EVEN: every point of Intelligence his own barrier too, as every point of Strength is his own life; but only with a
		# barrier on his gear to begin with, his words, 27 Nov 2026: “if you have no barrier on gear i dont think you should have just
		# because you have 1 point of int”)
		var gear_barrier: float = g.call("barrier") + from_block + from_armour
		hero.set_max_barrier(roundf(gear_barrier * (1.0 + Words.eff_attr(int_) * INT_BARRIER / 100.0) + (int_ * EVEN_INT_BARRIER if DEFENCE_EVEN and gear_barrier > 0.0 else 0.0)))
	else:
		hero.stats["dodge"] = 0.0
		hero.set_max_barrier(0.0)
	# (his moves' words: the slots his level and the lit ring open, and the numbers the words read. Cooldown recovery as
	# stats.ts derive has it: his gear's, a tenth of its mana and twice its mana regeneration, a quarter of his Intelligence,
	# 60% at most)
	# (ABILITIES: MANA: no mana turned into quicker waits; his mana, as stats.ts derive has it: a base, three for each point of
	# Intelligence and his gear's; it comes back as fast as its base, his Intelligence's share and his gear's say)
	var mana_cdr: float = g.call("maxMana") * 0.1 + g.call("manaRegen") * 2.0 if limit == "cooldown" else 0.0
	var cdr: float = minf(0.6, (g.call("cdr") + mana_cdr + int_ * float(_attr["intCdr"])) / 100.0)
	hero.stats["cdr"] = cdr
	hero.max_mana = float(roundi(float(_tune["baseMana"]) + int_ * float(_attr["intMana"]) + g.call("maxMana")))
	hero.mana_regen = float(_tune["baseManaRegen"]) + int_ * float(_attr["intManaRegen"]) + g.call("manaRegen")
	hero.mana = minf(hero.mana, hero.max_mana)
	hero.loadout.limit = limit
	hero.loadout.set_level(level, ring_lit)
	# (a unique taken off: the slots it opened close, and the words in them come back to his pouch: game.ts refresh)
	if changed:
		for w in hero.loadout.trim():
			words[w] = int(words.get(w, 0)) + 1
		hero.uniques_changed()
	hero.loadout.set_stats({"str": str_, "dex": dex, "int": int_, "area": hero.stats["area"], "aps": hero.stats["aps"], "cdr": cdr})
	# (THE GLADIATOR'S WAY goes by his off hand: his pictures and his moves' names at once, the game held still behind the bag too: heroes/six_arms.gd)
	if cls == "gladiator" and hero.cls == cls and not hero.arts.is_empty():
		hero.dress(gear["mainhand"], gear["offhand"])


## (TOOLTIP NUMBERS IN THEIR ATTRIBUTE'S COLOUR, attr_tint.gd) The numbers his moves are worked out from (loadout.gd set_stats), as
## they would be with `bump` more of attribute `a`: with more Dexterity his attacks quicker, with more Intelligence his waits shorter
## (to the most they can be), as derive makes them.
func move_stats_with(a: String, bump: float) -> Dictionary:
	var d: Dictionary = hero.loadout._d.duplicate()
	d[a] = float(d[a]) + bump
	if a == "dex":
		var as_k := float(hero.stats.get("as_k", 1.0))
		var more := (Words.eff_attr(float(d["dex"])) - Words.eff_attr(float(d["dex"]) - bump)) * float(_attr["dexSpeed"]) / 100.0
		d["aps"] = float(d["aps"]) / maxf(0.0001, as_k) * (as_k + more)
	if a == "int" and float(d["cdr"]) < 0.6:
		d["cdr"] = minf(0.6, float(d["cdr"]) + bump * float(_attr["intCdr"]) / 100.0)
	return d


# --- his words ---

## How many words he holds, unset (ui/hud.ts `spare`).
func spare() -> int:
	var n := 0
	for w in words:
		n += int(words[w])
	return n


## The words he holds, in the order the game lists them (types.ts WORD_IDS: his pouch on the gear screen).
func held() -> Array:
	var out: Array = []
	# (and after them the 52 designed melds and the 11 level 2 runes, melds52.gd)
	# (and the words kept beside them, Greed and the door words: melds52.json `extra`)
	# (and the words the paid heroes unlock, class_words.gd, its switch on)
	for w in _words["order"] + Melds52.T()["order"] + Melds52.T().get("extra", {}).keys() + ClassWords.order() + ClassMelds.order() + HeroMelds.order():
		if int(words.get(w, 0)) > 0:
			out.append(w)
	return out


## The first of the words he holds, or "" (ui/hud.ts: the rune beside the INVENTORY button; ui/guide.ts guideWord).
func first_spare() -> String:
	var h := held()
	return h[0] if not h.is_empty() else ""


## EVERY HERO'S OWN FIRST WORD, the wordsmith's as his ring is lit: the owner's picks, 27 Dec 2026, one of the five damage words each. The one
## place it is said; the lesson puts it on the tap, whoever he is (guide.gd, inventory.gd _coach).
const FIRST_WORDS := {
	"warrior": "power", "ranger": "poison", "mage": "frost", "brawler": "power", "tinkerer": "lightning", "demon": "fire",
	"necromancer": "fire", "assassin": "poison", "cannoneer": "fire", "gladiator": "power", "cleric": "frost", "spellslinger": "lightning",
	# (the old class, where a save still knows him)
	"warlock": "fire",
}


## AND THE WORD BESIDE IT FOR HIS FIRST MELD: the owner's picks, 27 Dec 2026. The Meldstone's two words are his first word and this one, in that order (meldstone_words).
const FIRST_MELDS := {
	# Onrush, Needle, Scald, Onslaught, Chain Reaction, Fervor
	"warrior": "swift", "ranger": "precise", "mage": "fire", "brawler": "twin", "tinkerer": "volatile", "demon": "frenzied",
	# Cinderbrood, Nightshade, Powderkeg, Duelist, Avalanche, Forking
	"necromancer": "reaping", "assassin": "culling", "cannoneer": "volatile", "gladiator": "precise", "cleric": "power", "spellslinger": "twin",
	"warlock": "frenzied",
}


func first_word() -> String:
	return str(FIRST_WORDS.get(cls, _words["first"]))


## HIS CLASS (main.gd set_class): his first word and the armourer's word for him; a new hero's starting attributes and weapon.
var cls := "warrior"


func set_class(c: String, fresh: bool) -> void:
	cls = c
	# (THE DEMON's finds: talons where another finds wraps: heroes/demon_talons.gd)
	if DemonHero.on():
		DemonHero.Talons.install(self, c == "demon")
	# (THE SIX NEW HEROES', the same: heroes/six_arms.gd)
	if SixArms.Six.on():
		SixArms.install(self, c)
	var C: Dictionary = Words.data()["classes"][c]
	if fresh:
		for k in ["str", "dex", "int"]:
			attrs[k] = float(C["attrs"][k])
		var st = _starters.get(c)
		if st != null:
			gear["mainhand"] = st.duplicate(true)
		# (ONE WEAPON IN EACH HAND: the Gunslinger, the Assassin, the Gladiator begin with both hands filled: heroes/six_arms.gd)
		if SixArms.Six.on() and SixArms.OFF.has(c):
			gear["offhand"] = SixArms.fellow(self, c)
	if quest_text.has("wordOf"):
		quest_text["word"] = quest_text["wordOf"].get(c, quest_text["word"])
		quest_text["reward"] = quest_text["rewardOf"].get(c, quest_text["reward"])
	derive()
	hero.life = hero.max_life


## Do words fall here and now (game.ts wordsFall): not before the ring is lit, and not on floor 1.
func words_fall() -> bool:
	return ring_lit and map != null and int(map.depth) > 1


## Has he put a word to work yet (game.ts wordAtWork): one set in a move, or burned into a piece he wears or carries?
func word_at_work() -> bool:
	if hero.loadout.any():
		return true
	for slot in EQUIP:
		if gear[slot] != null and not gear[slot].get("imbues", []).is_empty():
			return true
	for it in bag:
		if not it.get("imbues", []).is_empty():
			return true
	return false


## Is there a free slot somewhere that this word may go into (game.ts placeable)?
func placeable(w: String) -> bool:
	for i in 3:
		for side in ["front", "behind"]:
			if hero.loadout.problem(i, side, w) == "":
				return true
	return false


## Is the lesson of the first word still to come (game.ts `guide` with nothing set): no word has been set in a move yet?
func lesson() -> bool:
	return not taught and not hero.loadout.any()


## Is his first word waiting to be set (ui/guide.ts guideCoach, not done)? Until it is set it goes on an attack and nowhere
## else.
func first_word_waits() -> bool:
	return lesson() and spare() > 0


## A WORD COME BY (game.ts: hero.words[w]++, and the event wordGot): it is among his words; the top of the screen says so
## (hud.gd WORD FOUND: large for a new player's first); and, `place` asked and no word of his at work yet, it is offered a
## place at the next quiet moment (updateDrops: "A character's FIRST word is pressed on them").
func gain_word(w: String, place := true) -> void:
	words[w] = int(words.get(w, 0)) + 1
	toast = {"word": w, "t": 0.0, "big": lesson()}
	_quiet = 0.0
	if place and not word_at_work() and placeable(w):
		offer = w


## (game.ts giveRingWord) The wordsmith gives the word, and the gear screen opens on it (`offer`). (In the game the word is
## announced first, WORD FOUND, and the screen opens 2.4 s on; here at once, as the first quest has had it.)
func give_word(w: String) -> void:
	words[w] = int(words.get(w, 0)) + 1
	say("The wordsmith gives you a word: %s." % str(Words.word(w)["name"]).to_upper(), MSG_WORD)
	sfx.play("rare")
	# (THE FIRST WORD'S LESSON, word_lesson.gd: he has asked whether to show it)
	if main != null and main.word_lesson != null and main.word_lesson.comes():
		return
	if main != null:
		offered = w
		main.offer_word(w)


# --- what falls ---

## (HORDES, horde.gd: what the floor's crowds give is taken from its packs: a plain one's chances times this; 1.0 with the switch off)
var thin := 1.0


## A monster has fallen (monster.gd _die): his experience, and what it leaves (game.ts dropLoot).
func on_kill(m) -> void:
	# (HORDES: one of the rabble gives a crumb; what a crowd is worth comes at its end: horde.gd)
	if m.get("rabble") == true:
		m.horde.pay(m)
		return
	# (THE PRACTICE ROOM: no experience, and nothing to collect but the odd life orb: game.ts gainXp, dropLoot)
	var practising: bool = main != null and main.get("practice") == true
	if not practising:
		# (XP_BY_LEVEL: by his level against the floor's band, as the monster dies)
		gain_xp(m.xp * kill_xp_scale())
	hero.heal_flat(hero.stats["life_on_kill"])
	# (UNIQUE ITEMS: The Physician's Coat, no flask refills from kills)
	var counts: bool = hero.uniques == null or hero.uniques.flasks_from_kills()
	if counts:
		kills += 1
	if counts and kills % KILLS_A_POTION == 0 and potions < POTIONS:
		potions += 1
		say("One of your potions is full again", Color(0.86, 0.3, 0.36))
	var at: Vector2 = m.world
	# (whatever else it leaves, a monster that carried a word gives it up: the boss's too. None before the ring is lit. THE CHAINED
	# RARE's always, freed and killed: on an endless level's floor 1 too, where nothing else gives one up: chained_rare.gd)
	if words_fall() or m.get("chained") == 2:
		# (THE WARP CHAINS: one rune a pack, as its last Chained Foe falls: warps.gd pack_done)
		for w in (m.carries if main == null or main.Warps.pack_done(main, m) else []):
			_word(at, drop_ok(str(w)))
		# (GREED on it: it carried better loot, an extra item of a hoard's luck)
		if m.has_method("word_share") and m.word_share("greed") > 0.0:
			_item(at, 2)
		# (THE RARE RUNES: the Glass Queen on an endless level, now and then, Mirroring)
		if queen_mirror(m):
			_word(at, "mirroring")
			say("The Queen leaves MIRRORING", Color("#e8f4ff"))
	# (THE ROYAL CARDS, the High City's: one a royal touched drops that royal's card: game.ts kill)
	var r: String = str(m.get("royal")) if m.get("royal") != null else ""
	if r != "" and royal_floor() and (not ROYAL_ONE_A_PACK or _last_of_pack(m)):
		_card(at, r)
	# (ENDLESS_KEY: the boss of an endless level on floor 5, 10, 15 or 20, his shard of the tablet: shards.gd)
	if main != null and main.get("shards") != null:
		main.shards.boss_down(m)
	# (ENDLESS MODE, NO STORY: none of the quests' pieces from what dies on an endless level: game.ts storyHere)
	var story: bool = main == null or main.story_here()
	# (FLOORS 6 TO 10: a piece of the ward-stone it carried, the Queen's feather and her eyrie's scene: act1/quest610.gd)
	if story and main != null and main.quest610 != null:
		main.quest610.killed(m)
	# (FLOORS 11 TO 15: an unstruck page, as the last of floor 13's pair falls and as the Physician does: act2/quest1115.gd)
	if story and main != null and main.quest1115 != null:
		main.quest1115.killed(m)
	# (FLOORS 16 TO 20: the songbird's key as the Prince falls, its spring as the Queen does: act3/quest1620.gd)
	if story and main != null and main.get("quest1620") != null:
		main.quest1620.killed(m)
	if m.summoned:
		return
	if practising:
		if randf() < float(_tune["dropOrb"]):
			_orb(at)
		return
	# (FLOOR 6 LONGER, THE CARVERS' FLOOR: the first time the foreman falls for this hero, the master mason's mallet: quarry_carvers.gd)
	if str(m.get("carvers")) == "foreman" and not mallet_taken:
		_mallet(at)
	# (FLOOR 13'S DOUBLE BOSS: the first of the pair to fall leaves part of a boss's hoard, the last the whole of it; the other
	# fights on alone: game.ts kill)
	var other = _partner_of(m) if m.boss else null
	# (gold by the floor's level, game.ts dropLoot `goldBase`; LOOT2: from floor 6 a boss's later pieces and a guardian's second
	# with a hoard's luck; a boss one more on floors 5, 10, 15 and 20, TUNE.bossItemsFifth)
	var p := power()
	var deep := p >= int(_uniques.get("loot2", {}).get("from", 6))
	# (ENDLESS_KEY: THE WARPED WORDSMITH, the best drops in the game (game.ts finalLoot, final_arena.ts FINAL_LOOT): a great hoard of
	# gold, six pieces of a boss's first quality, two words, a life orb; one kill in four, one of his own two uniques)
	if m.boss and other == null:
		_first_stone(m, at)
	if m.kind == "wsboss":
		var F: Dictionary = {"gold": [70, 110], "items": 6, "words": 2}
		if main != null and main.get("final_data") is Dictionary and main.final_data.has("loot"):
			F = main.final_data["loot"]
		_gold(at, randi_range(int(F["gold"][0]), int(F["gold"][1])) * maxi(1, p))
		for i in int(F["items"]):
			_item(at, 4)
		if words_fall():
			for i in int(F["words"]):
				_word(at, tilt_word(drops_at(p).pick_random()))
		if not _uniques.is_empty() and randf() < float(_uniques["drops"].get("final", 0.0)):
			var two: Array = []
			for id in _uniques["defs"]:
				if _uniques["defs"][id]["from"] == "final":
					two.append(id)
			if not two.is_empty():
				var it = unique_piece(two.pick_random())
				if it != null:
					_drop("gear", _scatter(at), it["icon"], {"item": it})
					sfx.play("rare", linear_to_db(0.9))
		# (THREE RINGS THAT CHANGE THE HOLD, with its switch on: a roll of their own, one kill in five: hold_rings.gd drop)
		preload("res://scripts/hold_rings.gd").drop(self, at)
		if FLESH_DUST and main != null and main.quest610 != null and main.PortalRun.leaves_dust(main):
			main.quest610.drop_dust(at, int(Words.data()["melds"]["tune"]["fleshmancerDust"]), DUST_WAIT)
		_orb(at)
		return
	if other != null:
		# (in their new fight the other one's cry and stance say it: act2/pair/)
		if not preload("res://scripts/anew.gd").new_fight(m):
			say("%s falls. %s fights on alone." % [m.title, other.title], Color("#ff8a3a"))
		_gold(at, randi_range(12, 22) * p)
		_item(at, 4)
		_orb(at)
		return
	if m.boss:
		_gold(at, randi_range(25, 45) * p)
		var n := 3 + (int(_tune.get("bossItemsFifth", 1)) if map != null and int(map.depth) % 5 == 0 else 0)
		for i in n:
			_item(at, 4 if i == 0 else (2 if deep else 1))
		_boss_unique(m, at)
		_orb(at)
		# (THE PORTAL RUN: what the level's quest gave: portal_gifts.gd)
		if main != null and main.PortalRun.quiet(main):
			preload("res://scripts/portal_gifts.gd").gift(main, m, at)
		# (FLESH_DUST: the Fleshmancer's runedust where he fell, held under the floor while his pit closes; the minifm none)
		# (THE PORTAL RUN: as much from the boss of a level from 6 on that has no stronghold: portal_run.gd leaves_dust)
		if FLESH_DUST and main != null and main.quest610 != null and (str(m.kind) == "fleshmancer" or main.PortalRun.leaves_dust(main)):
			main.quest610.drop_dust(at, int(Words.data()["melds"]["tune"]["fleshmancerDust"]), DUST_WAIT if m.h2 == null or not m.h2.has_method("end_secs") else m.h2.end_secs() + 0.4)
	elif m.rarity == "runaway":
		main.Warps.Folk.sack(self, at)
	elif m.champion and m.rarity == "warped":
		# (THE WARP CHAMPIONS, warps_lay.gd: one of a whole floor of them)
		if randf() < 0.5:
			_gold(at, randi_range(3, 8) * p)
		if randf() < main.Warps.Lay.GEAR:
			_item(at, 2)
		if randf() < 0.12:
			_orb(at)
		if randf() < float(_tune["dropWord"]) * 4.0 * _growth() and words_fall():
			_word(at, _found())
	elif m.champion:
		potions = POTIONS
		_gold(at, randi_range(15, 25) * p)
		_item(at, 2)
		_item(at, 2 if deep else 0)
		_orb(at)
	elif m.elite:
		_gold(at, randi_range(8, 16) * p)
		if randf() < 0.75:
			_item(at, 1)
	else:
		# (THE TINKERER's tree: Alchemy, what her vials kill always drops gold: game.ts dropLoot, `brewing`)
		var alchemy: bool = hero.kit != null and hero.kit.get("brewing") == true and hero.has("alchemy")
		if randf() < 0.25 * thin or alchemy:
			_gold(at, randi_range(3, 8) * p)
		# (the words burned into the dungeon at the Rim's gate: 30% likelier items and words for each, game.ts dropLoot `bonus`)
		var bonus: float = 1.0 + 0.3 * (main.burned_weight() if main != null else 0.0)
		if randf() < 0.04 * bonus * thin * (main.Warps.Folk.FEUD_GEAR if m.get("warped_by") is Object and main.Warps.here == "feud" else 1.0):
			_item(at, 0)
		if randf() < 0.06 * thin:
			_orb(at)
		# (an ordinary monster holds a word very rarely: TUNE.dropWord, the likelier the deeper)
		var one: bool = main != null and main.Warps.here == "oneword"
		if randf() < float(_tune["dropWord"]) * bonus * _growth() * thin * (main.Warps.Lay.ONE_WORD if one else 1.0) and words_fall():
			_word(at, main.Warps.word if one else _found())


## THE MASTER MASON'S MALLET (act1/quarry_carvers.gd), where the foreman fell: a plain piece of loot, once for each hero.
func _mallet(at: Vector2) -> void:
	var it = QuarryCarvers.mallet_piece(self)
	if it == null:
		return
	mallet_taken = true
	_drop("gear", _scatter(at), it["icon"], {"item": it})
	say("The foreman lets fall the master mason's mallet", RARITY_COLOR[2])
	sfx.play("rare", linear_to_db(0.9))


## A barrel or an urn broken (game.ts breakProps): maybe gold (1 to 5), a life orb, a piece of gear.
func from_breakable(at: Vector2) -> void:
	if randf() < 0.4:
		_gold(at, randi_range(1, 5))
	if randf() < 0.08:
		_orb(at)
	if randf() < 0.04:
		_item(at, 0)


## A chest opened (game.ts updateProps): one piece (in a treasure vault perhaps two, the first a hoard's), and gold, laid
## before it; and now and then a word (TUNE.chestWord; the first chest opened in a treasure vault, TUNE.vaultWord: the
## likeliest place on a floor to find one).
func from_chest(at: Vector2, vault: bool) -> void:
	if main != null and main.daily != null:
		_orb(at + Vector2(0, 0.6))
		return
	var before := at + Vector2(0, 0.6)
	var n: int = 1 + (1 if vault and randf() < 0.5 else 0) + (hero.uniques.chest_more() if hero.uniques != null else 0)
	for i in n:
		_item(before, 2 if vault and i == 0 else 1)
	_gold(before, randi_range(10, 20) * (2 if vault else 1))
	var chance := float(_tune["vaultWord"]) if vault and _first_in_vault(at) else float(_tune["chestWord"])
	if randf() < chance * _growth() and words_fall():
		_word(before, _found())


## Is the chest at `at` the first opened in its treasure vault: no other chest of that room is open?
func _first_in_vault(at: Vector2) -> bool:
	if map == null:
		return false
	for r in map.rooms:
		if r.get("kind", "") != "treasure" or not FloorMap.in_room(r, Vector2(floorf(at.x), floorf(at.y))):
			continue
		for p in map.props:
			if p["kind"] == "chest" and int(p["state"]) == 1 and FloorMap.in_room(r, Vector2(p["tx"], p["ty"])) and Vector2(p["x"], p["y"]).distance_to(at) > 0.01:
				return false
		return true
	return false


## How many times as likely a word is on this floor (defs.ts wordGrowth), and one of the words found on it (types.ts wordsAt).
func _growth() -> float:
	# (defs.ts wordGrowth: by the floor's strength, `power`; past the table, as it grows: a tenth more for each level, held at triple)
	var p := power()
	return float(_words["growth"].get(str(p), minf(3.0, 1.0 + 0.1 * float(p - 1)))) if map != null else 1.0


func _found() -> String:
	var here: Array = drops_at(power()) if map != null else [_words["first"]]
	return tilt_word(here.pick_random())


## THE RIM'S DOOR: WHAT IS BURNED IN DROPS MORE (his yes, 23 Nov 2026, “Yes”, to: “each rune you burn into the door makes that rune
## three times as likely whenever a rune drops on that level. Burn the same rune in more than once and it stacks: two Lightnings
## make Lightning five times as likely, three make it seven times. A meld counts for both of its runes”; every rune that drops
## there, an elite's, a chest's, the rare ones from ordinary monsters). Each burning adds BURN_MORE to its rune's share, one the
## share of every other rune the level gives. The door takes a rune only once (main.gd plan_problem, as the game always had it), so
## a rune is burned in twice only as its Rank II: Lightning's Rank II makes Lightning five times as likely.
const BURN_MORE := 2.0
## THE RIM'S DOOR AND PLUNDERING (his words, 24 Nov 2026: “adding them to the endless door shouldn't give all enemies that word, it
## should just increase either the gold dropped or magic find of the floor as a whole. It would be pretty game breaking to put
## plundering in the door once, get a bunch back, meld it into every word on your attacks and be able to put it on every door for the
## rest of eternity”): burned in at the door, Plundering is carried by no monster there (main.gd) and drops no more often for it
## (tilt_word); instead the level's gold is worth DOOR_GOLD % more for each one burned in (its gold picked up). The rewards every
## burned rune gives, Plundering too, as before (+30% items, +25 rarity, +10% experience).
const DOOR_GOLD_WORDS := ["plundering"]
const DOOR_GOLD := 50.0
## (GREED likewise: burned in, carried by none, no more often for it; the level's magic find DOOR_MF increased for each)
const DOOR_MF_WORDS := ["greed"]
const DOOR_MF := 50.0
## (THE DOOR WORDS likewise, door_words.gd: burned in, carried by none, no more often for it; each brings more of its encounter)
const DOOR_WORDS := ["plundering", "greed", "chains", "siege", "toll", "crown"]
## (GREED in front of the move that killed what is falling: the magic find its drops are made with, hero's kill to its drops)
var kill_mf := 0.0
## (PLUNDER_PULL, words.gd: the gold the kill drops flies to him from wherever it lies, the drop's `fly`; set by last_words.gd killed
## as the kill is answered, cleared once its drops are made: monster.gd _die)
var kill_fly := false


## How much more magic find the level gives, %, for the Greed burned into it at the door.
func door_mf(ws = null) -> float:
	var B := burned_runes(ws)
	var n := 0
	for w in DOOR_MF_WORDS:
		n += int(B.get(w, 0))
	return DOOR_MF * n


## How much more the level's gold is worth, %, for the Plundering burned into it at the door.
func door_gold(ws = null) -> float:
	var B := burned_runes(ws)
	var n := 0
	for w in DOOR_GOLD_WORDS:
		n += int(B.get(w, 0))
	return DOOR_GOLD * n


## How many times each rune is burned into the level he is on (main.gd dungeon_words), or into `ws`: a meld's two runes once each,
## a level 2 rune's own rune twice (it is two of it).
func burned_runes(ws = null) -> Dictionary:
	var out := {}
	var laid: Array = ws if ws is Array else (main.dungeon_words if main != null else [])
	for w in laid:
		var parts: Array = FoeWords.parts_of(str(w))
		if FoeWords.is_rank(str(w)):
			parts = [parts[0], parts[0]]
		for p in parts:
			out[p] = int(out.get(p, 0)) + 1
	return out


## A rune about to drop on the level he is on, or to be carried by a monster made there (so the rune over its head is what it
## leaves): `w`, as it would have been, one of the `n` runes the level gives; with runes burned into the level, one of them in its
## place now and then, so that each is (1 + BURN_MORE x its burnings) times as likely as any other: with chance
## BURN_MORE x S / (n + BURN_MORE x S), S all the burnings, one of the burned (each by its burnings), else `w`.
func tilt_word(w: String, rng: RandomNumberGenerator = null) -> String:
	# (THE WORDS THE PAID HEROES UNLOCK, class_words.gd: for an owner, his heroes' words one more among what the level gives, from
	# floor 1; no roll for anyone else)
	return ClassWords.tilt(self, _tilt_word(w, rng), rng)


func _tilt_word(w: String, rng: RandomNumberGenerator = null) -> String:
	var B := burned_runes()
	# (Plundering burned in drops no more often for it: DOOR_GOLD_WORDS; nor what may not drop here: THE RARE RUNES)
	for k in DOOR_WORDS:
		B.erase(k)
	for k in B.keys():
		if not may_drop(str(k)):
			B.erase(k)
	if B.is_empty():
		return w
	var n := maxi(1, drops_at(power()).size())
	var sum := 0
	for k in B:
		sum += int(B[k])
	var roll: float = rng.randf() if rng != null else randf()
	if roll >= BURN_MORE * sum / (float(n) + BURN_MORE * sum):
		return w
	var r: int = (rng.randi() if rng != null else randi()) % sum
	for k in B:
		r -= int(B[k])
		if r < 0:
			return str(k)
	return w


## Where a thing lands: about where it fell, on open floor, a little apart from the rest; on a floor with pits (the Ledge
## Road's drop, the Fen's water), what falls over one lands on the nearest floor, not in the hole (game.ts addDrop).
func _scatter(at: Vector2) -> Vector2:
	for i in 12:
		var p := at + Vector2(randf_range(-0.9, 0.9), randf_range(-0.9, 0.9))
		if map.walkable(floori(p.x), floori(p.y)):
			return p
	return _off_pits(at, at)


## (monster.gd BOSS_DEATHS, off till his yes) What a boss dropped as he fell, from `from` on in the drops: `how` 1, held back unseen
## and not to be taken till `wait` (his death's length) has gone by; 2, laid clear of his body, round it, RING tiles out and more;
## 3, both: laid round him, unseen till his death has played; his gold and orbs laid round him too but free at once, as today.
## (The Warped Wordsmith's death is a move played before he falls, his `wait` 0: for him 3 is 2.)
const RING := 1.7


## (all that has fallen since `from` held back, unseen, `wait` seconds from now: a boss painted again whose fall is long)
func wait_all(from: int, wait: float) -> void:
	for i in range(from, _drops.size()):
		var d: Dictionary = _drops[i]
		if str(d["kind"]) != "stone":
			d["held"] = true
			d["age"] = minf(float(d["age"]), 0.0) - wait
			d["node"].visible = false


func boss_drops(from: int, at: Vector2, wait: float, how: int) -> void:
	var mine: Array = []
	for i in range(from, _drops.size()):
		if str(_drops[i]["kind"]) != "stone":
			mine.append(_drops[i])
	if how == 1 or how == 3:
		for d in mine:
			# (3: only what has a name or a word on it held; gold and orbs laid in the ring and free at once, flying to him as today,
			# so that one who leaves as the boss falls keeps what today's game would have given him)
			if how == 3 and (str(d["kind"]) == "gold" or str(d["kind"]) == "orb"):
				continue
			d["held"] = true
			d["age"] = float(d["age"]) - wait
			d["node"].visible = false
		if how == 1:
			return
	# (round him, evenly, each on floor, a little further out when the place is taken)
	var a0 := randf() * TAU
	for k in mine.size():
		var d: Dictionary = mine[k]
		var put = null
		# (its own place on the ring first; where that is wall, the next places round it, a sixteenth of a turn at a time)
		for j in 16:
			var ang := a0 + k * TAU / maxf(1.0, mine.size()) + (j / 2 + 1) * TAU / 16.0 * (1 if j % 2 == 0 else -1) * (0 if j == 0 else 1)
			for r in [RING, RING + 0.5, RING + 1.0, RING + 1.6]:
				var p: Vector2 = at + Vector2.from_angle(ang) * float(r)
				if map != null and map.walkable(floori(p.x), floori(p.y)) and not map.in_wall(p.x, p.y):
					put = p
					break
			if put != null:
				break
		if put != null:
			d["at"] = put
			d["node"].position = Iso.to_screen(put.x, put.y)


## (game.ts addDrop, PITS) Where a thing dropped at `p` (fallen at `at`) lies: where it is, on a floor with no pits or ledges;
## else, off floor, where it fell if that is floor, else the nearest floor.
func _off_pits(p: Vector2, at: Vector2) -> Vector2:
	if map == null or map.step.is_empty() or _on_floor(p):
		return p
	return at if _on_floor(at) else floor_near(at)


## Floor that can be stood on, not a pit, not a wall, not the wall half of a tile cut corner to corner (game.ts onFloor).
func _on_floor(p: Vector2) -> bool:
	return map.tile(floori(p.x), floori(p.y)) == FloorMap.FLOOR and not map.in_wall(p.x, p.y)


## The middle of the nearest tile within 4 a body may stand on, or `at` itself if there is none (game.ts floorNear).
func floor_near(at: Vector2) -> Vector2:
	var best := at
	var best_d := INF
	for ty in range(floori(at.y) - 4, floori(at.y) + 5):
		for tx in range(floori(at.x) - 4, floori(at.x) + 5):
			var d := Vector2(tx + 0.5, ty + 0.5).distance_squared_to(at)
			if map.walkable(tx, ty) and d < best_d:
				best_d = d
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _gold(at: Vector2, amount: int) -> void:
	var key := "gold:2" if amount >= 30 else ("gold:1" if amount >= 8 else "gold:0")
	_drop("gold", _scatter(at), key, {"amount": amount, "fly": true} if kill_fly else {"amount": amount})


## (UNIQUE ITEMS: The Miser's Purse, a hit he takes spills gold round him: uniques.gd)
func spill_gold(at: Vector2, amount: int) -> void:
	_gold(at, amount)


func _orb(at: Vector2) -> void:
	_drop("orb", _scatter(at), "orb", {})


## (LEECH behind, game.ts kill: an enemy killed by a move carrying it drops a life orb now and then: hero.gd killed)
func orb_at(at: Vector2) -> void:
	if map != null:
		_orb(at)


func _item(at: Vector2, quality: int) -> void:
	var it: Dictionary = roll_gear(quality)
	_drop("gear", _scatter(at), it["icon"], {"item": it})


## The floor's level, what is found on it is made for (game.ts `power`): the floor's depth; in town, the floor he came up from.
## ENDLESS MODE: on an endless level, and in town once they are open to him, the depth of the one he has reached (endless.ts
## endlessPower: past the last floor). What is rolled from the game's tables (its pieces, their chances, the words found) is
## rolled as on the last floor (`_tp`): the tables go no deeper; the gold and the rest go by the whole depth.
## (game.ts talentLevel) The level his talent points are counted by: his own; in the practice room, every point (PRACTICE_TALENTS:
## his words, 7 Nov 2026, “And can I get all the talent points in practice mode?”).
func talent_level() -> int:
	if main != null and bool(main.get("practice")):
		return 99999
	return level


func power() -> int:
	if main != null and int(main.endless) > 0 and (main.in_endless or main.is_home(main.place)):
		return main.endless_power()
	if map != null and int(map.depth) >= 1:
		# (THE PORTAL RUN: the level's number, whichever floor it is laid as: portal_run.gd)
		var as_n: int = main.PortalRun.other_level(main, int(map.depth)) if main != null else 0
		return as_n if as_n > 0 else clampi(int(map.depth), 1, 20)
	return _town_power()


func _tp() -> int:
	return clampi(power(), 1, 20)


## (types.ts wordsAt) The words that may be found at depth `d` (the game's table, its last floor's past it).
func words_found_at(d: int) -> Array:
	var at: Array = _words["at"].get(str(clampi(d, 1, 20)), [_words["first"]])
	# (THE SHOPS' VERSION: the word of a hero not bought is nowhere in the game, neither found nor a foe's: class_words.gd)
	return at.filter(func(w): return not ClassWords.withheld(w)) if ClassWords.Release.on() else at


## THE WORDSMITH'S SHELF BY THE FLOOR'S OWN LIST (roll_word_stock). It changes what can be bought: ON at his pick, 14 Dec 2026, by
## pop-up, of the deep words on the shelf: “Yes, sell them (Recommended)”. OFF: the shelf as before (floor 10's list from floor 11 on).
static var SHELF_BY_FLOOR := true


## THE RARE RUNES (his words, 24 Nov 2026: “plundering and the quality word and mirroring should only drop in endless. Mirroring should
## be very, extremely rare. Like most players will never see it. ... Drops only from the queen in endless. But again, extremely
## rare.”): Plundering drops only on an endless level; Mirroring only from the Glass Queen on one, MIRROR_CHANCE of her kills. What
## the monsters fight with is as it was (words_found_at); what they leave, and what lies about, is of these (drops_at, drop_ok).
const ENDLESS_DROPS := ["plundering", "greed", "chains", "siege", "toll", "crown"]
## (on an endless level, now and then a carrier carries Plundering or Greed, and fights with it: the next level's prize: RARE_CARRY of them)
const RARE_CARRY := 0.05
const QUEEN_ONLY := ["mirroring"]
const MIRROR_CHANCE := 0.01


## THE FIRST FIVE LEVELS DROP DAMAGE WORDS ALONE. The owner, 27 Dec 2026: “Finisher should not be dropping early on.  Only damage words should be
## dropping in the first five levels”. By the portal's level, whichever floor it is laid as; asked by may_drop, which all that falls goes through
## (monsters, chests, bosses and their gifts, strongholds, the rift, the chained rare), and by the wordsmith's shelf (roll_word_stock). As many words fall as ever.
const DAMAGE_WORDS := ["power", "fire", "frost", "lightning", "poison"]
const DAMAGE_ONLY_TO := 5


func early_level() -> bool:
	if main == null or _endless_here() or not main.PortalRun.active(main):
		return false
	return main.PortalRun.level_of(main) <= DAMAGE_ONLY_TO


func _endless_here() -> bool:
	return main != null and bool(main.get("in_endless"))


## May rune `w` drop here? (And HEXING THE WARLOCK'S ALONE, class_words.gd OWNERS_ONLY: never Hexing, its Rank II or a meld with
## it for a player who does not own the Warlock; in its place, as for the rare runes, another the level gives: drop_ok, drops_at.)
func may_drop(w: String) -> bool:
	if early_level() and not DAMAGE_WORDS.has(w):
		return false
	return not QUEEN_ONLY.has(w) and (_endless_here() or not ENDLESS_DROPS.has(w)) and not ClassWords.withheld(w)


## The runes that may drop at depth `d`, here.
func drops_at(d: int) -> Array:
	var out: Array = words_found_at(d).filter(func(w): return may_drop(str(w)))
	# (Greed, found in no floor's table: on an endless level, one of them)
	if _endless_here() and not out.has("greed"):
		out.append("greed")
	# (THE DOOR WORDS, door_words.gd: on an endless level, the four sharing one rune's share, one of them at random each time)
	if _endless_here() and DoorWords.ON and not DoorWords.live().is_empty():
		out.append(DoorWords.live().pick_random())
	return out if not out.is_empty() else [_words["first"]]


## `w` if it may drop here, else another the level gives.
func drop_ok(w: String, rng: RandomNumberGenerator = null) -> String:
	if may_drop(w):
		return w
	var pool := drops_at(power())
	return str(pool[(rng.randi() if rng != null else randi()) % pool.size()])


## The Glass Queen on an endless level, falling: whether she leaves Mirroring (MIRROR_CHANCE).
func queen_mirror(m, roll := -1.0) -> bool:
	return str(m.kind) == "gqueen" and bool(m.boss) and _endless_here() and (randf() if roll < 0.0 else roll) < MIRROR_CHANCE


## His magic find, % (game.ts rollGear: his gear's; the gate's words are not laid in the Godot version).
func magic_find() -> float:
	# (and 25 for each word burned into the dungeon at the Rim's gate: game.ts rollGear, wordsWeight(dungeonWords))
	var burned: float = main.burned_weight() if main != null else 0.0
	# (and GREED: its kill's drops, and the level's for each burned in at the door)
	# (DELVE DEEPER: 15 more for each depth past the first, on an endless level: main.gd delve_mf)
	var deep_mf: float = float(main.delve_mf()) if main != null and main.has_method("delve_mf") else 0.0
	return float(hero.stats.get("magic_find", 0.0)) + 25.0 * burned + kill_mf + door_mf() + deep_mf if hero != null else 0.0


## A piece of gear for this floor, of quality `quality` (game.ts rollGear: 0 an ordinary monster's, 1 a better one's, 2 a
## hoard's, 3 a boss's first before LOOT2, 4 a boss's or a guardian's first): now and then a unique (`_pool_unique`), else of the
## rarity its luck and his magic find roll.
func roll_gear(quality: int) -> Dictionary:
	var mf := magic_find()
	var u = _pool_unique(quality, mf)
	if u != null:
		sfx.play("rare", linear_to_db(0.9))
		return u
	return _piece_of(_tp(), _rarity(quality, mf))


## items.ts rollRarity, with game.ts rollGear's luck and least.
func _rarity(quality: int, mf: float) -> int:
	var p := _tp()
	var w: Array = _uniques.get("chances", {}).get(str(p), [100.0, 0.0, 0.0])
	var boost := maxf(0.0, 1.0 + mf / 100.0)
	var luck: Array = [1.0, 1.0]
	if quality == 1:
		luck = _tune["betterLuck"]
	elif quality >= 2:
		luck = _tune["hoardLuck"]
	var L2: Dictionary = _uniques.get("loot2", {})
	var deep: bool = not L2.is_empty() and p >= int(L2["from"])
	if deep:
		luck = [float(luck[0]) * float(L2["deep"]), float(luck[1]) * float(L2["deep"])]
	var w0 := float(w[0])
	var w1 := float(w[1]) * boost * float(luck[0])
	var w2 := float(w[2]) * boost * float(luck[1])
	var r := randf() * (w0 + w1 + w2)
	var i := 0 if r < w0 else (1 if r < w0 + w1 else 2)
	var least := 0
	if quality == 3:
		least = 1
	elif quality == 4:
		least = 2 if deep else 1
	return maxi(i, least)


## The rares with all their mods, as level `lv` has them: {slot (a weapon's with its kind, `mainhand:greatsword`): [pieces]}; {} there are none of that level. As his own weapon's
## kind is called for the hero who plays (heroes/demon_talons.gd, heroes/six_arms.gd).
func full_rares(lv) -> Dictionary:
	var key := str(lv)
	var as_ := "%s %s" % [key, cls]
	if _rares_at != as_:
		var file := DIR + "/rares/" + key + ".json"
		_rares_at = as_
		_rares = JSON.parse_string(FileAccess.get_file_as_string(file)) if FileAccess.file_exists(file) else {}
		if cls == "demon":
			DemonHero.Talons.turn(_rares, true)
		if SixArms.Six.is_six(cls):
			SixArms.turn(_rares, cls)
	return _rares


## Every piece of unique `id` the game rolled, on all its floors (unique/<id>.json: 30 MB and more in hand, all of them, before 2 Jan 2027).
func unique_pieces(id: String) -> Array:
	if cls == "demon" and DemonHero.Talons.UNIQUES.has(id):
		return DemonHero.Talons.pieces_of(self, id)
	var file := DIR + "/unique/" + id + ".json"
	if not FileAccess.file_exists(file):
		return []
	var all: Array = JSON.parse_string(FileAccess.get_file_as_string(file))
	preload("res://scripts/heroes/brawler5.gd").rename_pieces(all)
	return all


## The pieces the game rolled on floor `p`, plain, magic and rare apart (no unique among them).
func _lists_at(p: int) -> Array:
	var key := str(p)
	var here: Dictionary = _pools
	if _depths.has(key):
		here = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/depth/" + key + ".json"))
	var lists: Array = [[], [], []]
	if cls == "demon" and here != _pools:
		DemonHero.Talons.turn(here, true)
	if SixArms.Six.is_six(cls) and here != _pools:
		SixArms.turn(here, cls)
	for q in here:
		for it in here[q]:
			var r := int(it["rarity"])
			if r <= 2:
				lists[r].append(it)
	return lists


## One of the pieces the game rolled on floor `p` of rarity `rarity` (the nearest rarity there is, if none).
func _piece_of(p: int, rarity: int) -> Dictionary:
	var key := str(p)
	if not _by_rarity.has(key):
		# (MEMORY, 22 Nov 2026: only this floor's pieces held, read from their own file: tools/godot_loot_split.mjs)
		_by_rarity.clear()
		_by_rarity[key] = _lists_at(p)
	var by: Array = _by_rarity[key]
	for k in [rarity, rarity - 1, rarity - 2, rarity + 1, rarity + 2]:
		if k >= 0 and k <= 2 and not (by[k] as Array).is_empty():
			var it: Dictionary = (by[k] as Array).pick_random()
			# (EVERY CLASS FINDS ITS OWN MORE: a weapon that drops is of his own kind OWN_WEAPON_LEAN of the time)
			if str(it.get("slot", "")) == "mainhand" and OWN_WEAPON_LEAN > 0.0:
				var kind := _lean_kind(_kinds_in(by, "mainhand"))
				if kind != "":
					var of: Array = _of_kind(by, k, "mainhand", kind)
					if not of.is_empty():
						it = of.pick_random()
			return it.duplicate(true)
	var any: Array = _pools["0"]
	return any.pick_random().duplicate(true)


## EVERY CLASS FINDS ITS OWN MORE (his pick, 4 Dec 2026, asked how often each hero should find his own weapon: “Every class finds its
## own more (Recommended)”): of the weapons that drop for him (or are rolled onto a vendor's shelf that sells his kind), this share is
## his class's own kind (the kind of the weapon he starts with: the Warrior's greatsword, made his axe or hammer as it is laid down by
## for_him; the Ranger's bow, the Mage's staff, the Warlock's demonic tome, the Tinkerer's wrench, the Brawler's wraps), the rest even
## among the other kinds there. 0.625: what a Warrior's own came to before (the game's own HELD_PIECE_CHANCE, half, and his share of
## the other half among the four kinds a Warrior found), now for every class. The pools themselves are even (tools/godot_loot.ts
## EVEN_WEAPONS), so the weapons' share of all drops is as it was. 0: every kind as often as the next.
static var OWN_WEAPON_LEAN := 0.625


## His class's own kind of weapon, by its name ("Greatsword", "Bow", ...), or "".
const DemonHero := preload("res://scripts/heroes/demon.gd")
const SixArms := preload("res://scripts/heroes/six_arms.gd")
func own_kind() -> String:
	if SixArms.Six.is_six(cls):
		return SixArms.own(cls)
	return str(_starters.get(cls, {}).get("kind", ""))


## The kind a weapon about to be found is to be, among `kinds`: his own OWN_WEAPON_LEAN of the time (where it is among them), else
## any other evenly; "" where nothing is to change.
func _lean_kind(kinds: Array) -> String:
	var own := own_kind()
	if own == "" or not kinds.has(own) or kinds.size() < 2:
		return ""
	if randf() < OWN_WEAPON_LEAN:
		return own
	var rest: Array = kinds.filter(func(k): return k != own)
	return str(rest.pick_random())


## The kinds of `slot` among the pieces of `by` (lists by rarity).
func _kinds_in(by: Array, slot: String) -> Array:
	var out: Array = []
	for l in by:
		for it in l:
			if str(it.get("slot", "")) == slot and not out.has(str(it["kind"])):
				out.append(str(it["kind"]))
	return out


## The pieces of `kind` in `by` (lists by rarity) at rarity `r`, or the nearest rarity that has one.
func _of_kind(by: Array, r: int, slot: String, kind: String) -> Array:
	for k in [r, r - 1, r - 2, r + 1, r + 2]:
		if k >= 0 and k <= 2:
			var of: Array = (by[k] as Array).filter(func(it): return str(it.get("slot", "")) == slot and str(it.get("kind", "")) == kind)
			if not of.is_empty():
				return of
	return []


## game.ts poolUnique: a unique in place of a piece of quality `quality` (of slot `slot`, of weapon `weapon`, where asked), or
## null: nearly always null.
func _pool_unique(quality: int, mf: float, slot := "", weapon := ""):
	if _uniques.is_empty() or (main != null and main.get("practice") == true):
		return null
	var D: Dictionary = _uniques["drops"]
	var p := power()
	var boost := maxf(0.0, 1.0 + mf / 100.0)
	var P: Dictionary = D["pool"]
	var base := float(P["hoard"] if quality >= 2 else P["elite"] if quality == 1 else P["plain"])
	if p >= int(P["from"]) and randf() < base * boost:
		return make_pool_unique(slot, weapon)
	# (THE LEVELING UNIQUES: a roll of their own, as often; one of those of this floor's level or below, anyone's or his class's)
	var L: Dictionary = D["level"]
	base = float(L["hoard"] if quality >= 2 else L["elite"] if quality == 1 else L["plain"])
	if randf() < base * boost:
		var pool: Array = []
		for id in _uniques["defs"]:
			var d: Dictionary = _uniques["defs"][id]
			if d.get("set") == "level2" and not LEVEL2_UNIQUES:
				continue
			if d.get("set") == "level3" and not LEVEL3_UNIQUES:
				continue
			if d["from"] == "level" and int(d["level"] if d["level"] != null else 1) <= p and (d["cls"] == null or d["cls"] == cls) \
					and (slot == "" or d["slot"] == slot) and (weapon == "" or d["weapon"] == weapon):
				pool.append(id)
		if not pool.is_empty():
			return unique_piece(pool.pick_random())
	return null


## THE FIFTEEN OF THE THREE DEFENCES (game/uniques.ts DEFENCE_DEFS; uniques.gd): five uniques for armour, five for barrier, five
## for dodge, the pool's (his words, 23 Nov 2026: “give me maybe 15 more uniques that each sort of go with, 5 for armor, 5 for
## barrier, 5 for dodge. So we can sort of include those new mechanics in the move pool. Sorry, not the move pool, the item
## pool.”). ON at his yes, 23 Nov 2026, shown their cards (docs/mockups/defence_uniques): “Yes, switch them on”. With it off none
## drops or is gambled for; one worn all the same (a check's) works.
static var DEFENCE_UNIQUES := true
## THE FIFTEEN'S OWN PICTURES (art/items_unique.ts DEFENCE_PAINTERS; a piece's `uicon`): his words, 23 Nov 2026, told they wore their
## bases' pictures: “Uniques always have unique sprite art”. ON at his yes to them, 23 Nov 2026, shown their sheet and a bag of
## them (docs/mockups/defence_uniques): “Yes, turn them on”. Off, each its base's orange look.
static var DEFENCE_ART := true


## FIFTEEN MORE LEVELING UNIQUES (game/uniques.ts LEVEL2_DEFS; his words, 24 Nov 2026: “Give me 15 more leveling uniques”): as the
## twenty are, each its level's own, stats alone. ON at his yes, 24 Nov 2026, shown their cards and pictures: “They’re all good.
## A unique weapon needs a skin to go on the Warrior if he equips it.  So you’ll have to get that going” (the Barn Door's:
## skins.gd). With it off none drops.
static var LEVEL2_UNIQUES := true


## TWELVE LEVELING WEAPONS (game/uniques.ts LEVEL3_DEFS; his words, 24 Nov 2026: “we should have 3-4 for each class”; told them
## before any art, “Yes good to go”): two more for each hero, each with a skin on him (skins.gd). ON at his yes, 24 Nov 2026,
## shown their cards, their pictures and each hero holding his two: “Yes, switch them on (Recommended)”. With it off none drops.
static var LEVEL3_UNIQUES := true


## game.ts makePoolUnique: one of the pool's for him (of that slot, of that weapon, where asked), made for this floor; null if none.
func make_pool_unique(slot := "", weapon := ""):
	var pool: Array = []
	var arms := ["greatsword", "battleaxe", "warhammer"]
	for id in _uniques["defs"]:
		var d: Dictionary = _uniques["defs"][id]
		if d["from"] != "pool" or (not preload("res://scripts/free_roll_words.gd").his(id, d["cls"], cls) and _uniques["rules"]["ownOnly"]):
			continue
		if d.get("set") == "defence" and not DEFENCE_UNIQUES:
			continue
		if slot != "" and d["slot"] != slot:
			continue
		# (a Warrior finds only the uniques of the weapon he uses, of his three)
		var w: String = str(d["weapon"]) if d["weapon"] != null else ""
		if cls == "warrior" and hero != null and w in arms and w != str(hero.weapon):
			continue
		if weapon != "" and w != weapon:
			continue
		pool.append(id)
	return unique_piece(pool.pick_random()) if not pool.is_empty() else null


## A piece of unique `id` as the game made it for this floor (a leveling unique at its own level; a boss's at his floor).
func unique_piece(id: String):
	var it = _unique_piece(id)
	# (THE FIFTEEN'S OWN PICTURES, with their switch on)
	if it != null and DEFENCE_ART and it.has("uicon") and pics.has(str(it["uicon"])):
		it["icon"] = it["uicon"]
	return it


func _unique_piece(id: String):
	var all: Array = unique_pieces(id)
	if all.is_empty():
		return null
	var d: Dictionary = _uniques["defs"][id]
	if d["from"] == "level":
		return all.pick_random().duplicate(true)
	var p := power()
	var best: Array = []
	# (past any gap there could be: from 999, at an endless level past it none was nearer and a null was copied, a script error;
	# the bug hunt's sixth round)
	var gap := 1 << 30
	for it in all:
		var g := absi(int(it.get("floor", p)) - p)
		if g < gap:
			gap = g
			best = []
		if g == gap:
			best.append(it)
	return best.pick_random().duplicate(true)


## game.ts dropBossUnique: a boss dies; his own unique, one kill in ten.
func _boss_unique(m, at: Vector2) -> void:
	if _uniques.is_empty():
		return
	for id in _uniques["defs"]:
		var d: Dictionary = _uniques["defs"][id]
		if d["from"] == "boss" and d["boss"] is Array and str(m.kind) in d["boss"]:
			if randf() < float(_uniques["drops"]["boss"]):
				var it = unique_piece(id)
				if it != null:
					_drop("gear", _scatter(at), it["icon"], {"item": it})
					sfx.play("rare", linear_to_db(0.9))
			return


## A piece given him, laid at his feet (game.ts addDrop 'item': QUESTS1620's whole court and the knight-captain's gift).
func lay_item(at: Vector2, it: Dictionary) -> void:
	_drop("gear", _scatter(at), it["icon"], {"item": it})


## GEAR'S BUTTONS, DROP (his words, 30 Nov 2026: “Gear need a drop button and a compare button.  Change wear to equip”; his answer,
## by pop-up: “I don’t want it to ask, just drop it.  And it stays on the floor”): a piece of the bag (`where` its place) or one he
## wears (`where` its slot, taken off) dropped at once, as it is (the words burned into it stay in it), laid on the floor where he
## stands, in town as on a floor, a little beyond his reach (drop_spot) so that it is not taken straight back up; floor loot from
## then on, picked up again by walking onto it, and gone with the place as any loot left lying (nothing on a floor is saved).
## What it says.
func drop_piece(where) -> String:
	var it = piece(where)
	if it == null:
		return ""
	if where is String:
		gear[where] = null
	else:
		bag.remove_at(int(where))
	derive()
	if hero != null and stands != null and map != null:
		_drop("gear", drop_spot(hero.world), it["icon"], {"item": it, "dropped": true})
	return "%s dropped" % it["name"]


## (DROP) Where a piece he drops lies: on floor round him, a little beyond his reach (GEAR_TAKE), apart from other gear lying there
## where it can be; failing all, the nearest floor (a piece he dropped waits for him to have stepped off it all the same: _process).
func drop_spot(at: Vector2) -> Vector2:
	var a0 := randf() * TAU
	for apart in [true, false]:
		for r in [GEAR_TAKE + 0.35, GEAR_TAKE + 0.65, GEAR_TAKE + 1.0]:
			for k in 16:
				var p: Vector2 = at + Vector2.from_angle(a0 + k * TAU / 16.0) * float(r)
				if not map.walkable(floori(p.x), floori(p.y)) or map.in_wall(p.x, p.y):
					continue
				if not map.step.is_empty() and not _on_floor(p):
					continue
				var clear := true
				if apart:
					for d in _drops:
						if d["kind"] == "gear" and (d["at"] as Vector2).distance_to(p) < 0.6:
							clear = false
				if clear:
					return p
	return floor_near(at)


## (QUESTS1115, game.ts layOut) A piece of a pick of three laid out before `by` (the armourer), at `at`: taken, the others go back.
func lay_pick(at: Vector2, it: Dictionary, by: String) -> void:
	_drop("gear", at, it["icon"], {"item": it, "choice": by})


## (the same) What of `by`'s pick lies laid out is taken away.
func take_back(by: String) -> void:
	var keep: Array = []
	for d in _drops:
		if str(d.get("choice", "")) == by:
			if is_instance_valid(d["node"]):
				d["node"].queue_free()
		else:
			keep.append(d)
	_drops = keep


## A WORD FALLS (game.ts addDrop 'word'; the event wordDrop): within 0.7 of where it fell, or just there; it is heard.
func _word(at: Vector2, w: String, just_there := false) -> void:
	if main != null and main.daily != null:
		return
	# (a word that is not one of floors 1 to 5's has no rune stone here yet)
	if not pics.has("word:" + w):
		return
	var p := at
	if not just_there:
		p = at + Vector2(randf_range(-0.7, 0.7), randf_range(-0.7, 0.7))
		if map == null or not map.walkable(floori(p.x), floori(p.y)):
			p = at
	p = _off_cut(_off_pits(p, at))
	if preload("res://scripts/bare_film.gd").ON:
		return
	var n := _WordDrop.new()
	n.sheet = sheet
	n.src = pics["word:" + w]["rect"]
	n.anchor = pics["word:" + w]["anchor"]
	n.color = word_color(w)
	n.title = str(Words.word(w)["name"]).to_upper()
	n.phase = p.x
	n.position = Iso.to_screen(p.x, p.y)
	stands.add_child(n)
	_drops.append({"kind": "word", "at": p, "node": n, "age": 0.0, "word": w})
	sfx.play("rare", linear_to_db(0.8))


## Never into a cut in the ground that will close: beside it (floor 13's two).
func _off_cut(at: Vector2) -> Vector2:
	# (theirs alone: floor 10's gate keeps only its monsters off, not what is dropped)
	if main == null or main.map == null or main.map.keep_off == null or main.map.keep_off.get_method() != &"_off_it" or not main.map.keep_off.call(at.x, at.y, 0.3):
		return at
	for i in 24:
		var q := at + Vector2.from_angle(i * 2.4) * (0.5 + 0.12 * i)
		if main.map.walkable(floori(q.x), floori(q.y)) and not main.map.keep_off.call(q.x, q.y, 0.3):
			return q
	return at


## A word's own colour (art/icons.ts WORD_COLOR).
func word_color(w: String) -> Color:
	return Color(_words["color"].get(w, "#ffffff"))


func _drop(kind: String, at: Vector2, pic: String, extra: Dictionary) -> void:
	# (THE DAILY FLOOR: nothing drops but the fight's life orbs)
	if main != null and main.daily != null and kind != "orb":
		return
	if preload("res://scripts/bare_film.gd").ON:
		return
	at = _off_cut(at)
	var n := Node2D.new()
	var s := Sprite2D.new()
	s.texture = _pic_tex(pic)
	s.centered = false
	s.offset = -pics[pic]["anchor"]
	n.add_child(s)
	if Things.THINGS_ANEW:
		Things.dress(s, pic)
	if kind == "gear":
		var tag := _Tag.new()
		extra["tag"] = tag
		var it: Dictionary = for_him(extra["item"])
		s.texture = _pic_tex(it["icon"])
		s.offset = -pics[it["icon"]]["anchor"]
		tag.text = it["kind"]
		tag.color = RARITY_COLOR[int(it["rarity"])]
		tag.z_index = 60
		n.add_child(tag)
	n.position = Iso.to_screen(at.x, at.y)
	stands.add_child(n)
	# (`pic`: its picture, for a floor picked up again: floor_keep.gd)
	var d := {"kind": kind, "at": at, "node": n, "age": 0.0, "pic": pic}
	d.merge(extra)
	_drops.append(d)


## (THE LAST FLOOR 1–10 MELDS: Lifeline behind, its life orbs fly straight to him, `speed` tiles a second.) True if any flew.
func pull_orbs(dt: float, speed: float) -> bool:
	var any := false
	for d in _drops:
		if d["kind"] == "orb" and float(d["age"]) >= WAIT and hero != null:
			d["at"] = (d["at"] as Vector2).move_toward(hero.world, speed * dt)
			d["node"].position = Iso.to_screen(d["at"].x, d["at"].y)
			any = true
	return any


func _pic_tex(key: String) -> AtlasTexture:
	var t := AtlasTexture.new()
	t.atlas = sheet
	t.region = pics[key]["rect"]
	return t


# --- taking it ---

func _process(dt: float) -> void:
	prompt_t = maxf(0.0, prompt_t - dt)
	# (a boss's end plays: what is not written now is written after it: boss_end.gd)
	if main == null or main.get("_speech") == null or not is_instance_valid(main._speech) or not main._speech.hushed():
		for m in msgs:
			m["t"] += dt
	msgs = msgs.filter(func(m): return m["t"] < m["life"])
	# (held while the floor's name is up, as the HUD holds it: hud.gd)
	var held: bool = main != null and main.get("_hud") != null and not (main._hud.floor_card as Dictionary).is_empty()
	if not toast.is_empty() and not held and not (main != null and main.news_waits()):
		toast["t"] += dt
		if toast["t"] > (TOAST_BIG if toast["big"] else TOAST):
			toast = {}
	_lay_tags()
	_clock += dt
	_show_taken(dt)
	if hero == null or not hero.alive:
		return
	if Input.is_action_just_pressed("potion"):
		drink()
	_search_body()
	_tell_carrier()
	_offer(dt)
	var keep: Array = []
	var picked := ""
	for d in _drops:
		d["age"] += dt
		# (BOSS_DEATHS 1: a boss's drop held back, shown once his death has played)
		if d.has("held") and float(d["age"]) >= 0.0:
			d.erase("held")
			d["node"].visible = true
		var take := false
		var dist: float = d["at"].distance_to(hero.world)
		if d["kind"] == "word" and not d.has("held"):
			# (a word on the floor lights the room round it: render.ts, the dark's own spot; not while it is held back, BOSS_DEATHS)
			if main != null and main.look != null:
				main.look.spot(Iso.to_screen(d["at"].x, d["at"].y) / 2.0 + Vector2(0, -10), 40.0, 0.85)
		if d["kind"] == "stone":
			_show_stone(d)
		# (a word stands in its light for a moment before it can be taken: it is an event, not a coin; the Meldstone, while it
		# bursts up and comes down to hang)
		if d["age"] >= (float(_tune["wordStands"]) if d["kind"] == "word" else STONE_STANDS if d["kind"] == "stone" else WAIT):
			# (DROP: a piece he dropped is not taken up again till he has once been out of its reach)
			if d.get("dropped", false) and dist > GEAR_TAKE:
				d["dropped"] = false
			if d["kind"] == "gear":
				take = picked == "" and dist <= GEAR_TAKE and not d.get("dropped", false) and _take_item(d["item"])
				# (QUESTS1115: one of the armourer's pick taken: the others laid with it go back, game.ts pickTaken)
				if take and d.has("choice"):
					picked = str(d["choice"])
			else:
				# (PLUNDER_PULL: gold marked to fly comes from however far)
				if dist <= PULL or d.get("fly", false):
					d["at"] = d["at"].move_toward(hero.world, FLY * dt)
					d["node"].position = Iso.to_screen(d["at"].x, d["at"].y)
				if d["at"].distance_to(hero.world) <= TAKE:
					take = true
					if d["kind"] == "stone":
						_stone_taken(d)
					elif d["kind"] == "gold":
						var n := int(round(d["amount"] * (1.0 + (hero.stats["gold_find"] + door_gold()) / 100.0)))
						gold += n
						say("+%d gold" % n, Color(1.0, 0.85, 0.4))
						sfx.play("gold", -6.0)
						if d.get("fly", false) and hero.last != null:
							hero.last.rec("plunder_stream")
					elif d["kind"] == "word":
						gain_word(d["word"])
						sfx.play("word")
					elif d["kind"] == "card":
						_card_taken(d["royal"], d["at"])
					else:
						hero.heal(ORB_HEAL)
						# (THE 52 DESIGNED MELDS: Bloodlust and Second Wind behind, what an orb gives: melds52_rules.gd)
						hero.m52.orb_taken()
						sfx.play("pickup", -6.0)
		if take:
			d["node"].queue_free()
		else:
			keep.append(d)
	_drops = keep
	if picked != "":
		take_back(picked)
		if main != null and main.quest1115 != null:
			main.quest1115.pick_taken(picked)
		# (THE MUSTER ROLL: the mystic's pick, act1/quest610.gd)
		if main != null and main.quest610 != null:
			main.quest610.pick_taken(picked)


## (main.ts `quiet`, `offer`) A word come by that has somewhere to go is offered its place at the first quiet moment: nothing
## awake within 10 tiles for 2.4 s (a new player's first word, seen in its light first) or 0.9 s; then the gear screen
## opens on it.
func _offer(dt: float) -> void:
	if offer != "" and (int(words.get(offer, 0)) <= 0 or not placeable(offer)):
		offer = ""
	if offer == "" or main == null:
		return
	# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT: the gear screen waits till the moment is over, and its quiet is counted after)
	if Words.SLOT_MOMENT and main.slot_moment_up():
		_quiet = 0.0
		return
	# (nor while a boss's end plays: nothing is laid over it, boss_end.gd; its quiet is counted after)
	if main._speech != null and main._speech.hushed():
		_quiet = 0.0
		return
	# (THE PORTAL RUN: not as he goes into its light or is thrown out of it, nor into what is said to him: portal_town.gd)
	var busy: bool = main.PortalRun.on() and main.portal_busy()
	if monsters != null:
		for m in monsters.list:
			if is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(hero.world) < BUSY_NEAR:
				busy = true
				break
	_quiet = 0.0 if busy else _quiet + dt
	if _quiet > (OFFER_FIRST if lesson() else OFFER_WAIT):
		offered = offer
		offer = ""
		main.offer_word(offered)


## (game.ts wake: "a character's first dungeon: say what the rune over its head means, once") The first time a monster that
## carries a word, and is no boss, wakes on floor 1 before its way down has been taken. (As the game stands nothing on
## floor 1 carries a word, so this is never said: "no words on monsters for dungeon 1".)
func _tell_carrier() -> void:
	if told_carrier or map == null or int(map.depth) != 1 or cleared != 0 or monsters == null:
		return
	for m in monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and m.state != "sleep" and not m.carries.is_empty():
			told_carrier = true
			say("%s carries a WORD. Kill %s to take the word." % [m.title, m.title], MSG_WORD)
			return


## takeItem: worn at once in an empty slot it fits, else into the bag, else it stays.
func _take_item(it: Dictionary) -> bool:
	var slot := _empty_slot_for(it)
	if slot != "":
		gear[slot] = it
		derive()
		say("%s equipped" % it["name"], RARITY_COLOR[int(it["rarity"])])
		sfx.play("equip", -4.0)
		return true
	if bag.size() < BAG:
		bag.append(it)
		say(it["name"], RARITY_COLOR[int(it["rarity"])])
		sfx.play("pickup", -6.0)
		return true
	say("Your bag is full", MSG_BAD)
	return false


func _empty_slot_for(it: Dictionary) -> String:
	for s in slots_for(it):
		if gear[s] == null and not (s == "offhand" and not _fits_offhand(gear["mainhand"], it)):
			return s
	return ""


func slots_for(it: Dictionary) -> Array:
	match it["slot"]:
		"ring":
			return ["ring1", "ring2"]
		_:
			return [it["slot"]]


func _two_handed() -> bool:
	return gear["mainhand"] != null and int(gear["mainhand"]["hands"]) == 2


## Whether an off-hand piece can be worn with that main-hand weapon: a two-handed weapon takes both hands, save a bow, which
## takes a quiver (items.ts: "two-handed, but a quiver still fits"; canPair: a quiver with a bow).
func _fits_offhand(main, off) -> bool:
	if main == null or off == null or int(main.get("hands", 1)) != 2:
		return true
	return str(main.get("kind", "")) == "Bow" and str(off.get("kind", "")) == "Quiver"


## Wear a piece from the bag (game.ts equipFromBag): what was worn there goes into the bag in its place; a two-handed
## weapon sends the off-hand to the bag too. (GEAR'S BUTTONS: a ring put on in place of the one `into` names, "ring1" or "ring2",
## his left or right, as its tab chose.)
func equip_from_bag(i: int, into := "") -> void:
	var it: Dictionary = bag[i]
	var slots := slots_for(it)
	var slot: String = slots[0]
	for s in slots:
		if gear[s] == null:
			slot = s
			break
	if into != "" and slots.has(into):
		slot = into
	if slot == "offhand" and not _fits_offhand(gear["mainhand"], it):
		say("Your weapon takes both hands", MSG_BAD)
		return
	bag.remove_at(i)
	if gear[slot] != null:
		bag.append(gear[slot])
	gear[slot] = it
	if slot == "mainhand" and gear["offhand"] != null and not _fits_offhand(it, gear["offhand"]):
		bag.append(gear["offhand"])
		gear["offhand"] = null
	derive()
	sfx.play("equip", -4.0)


func unequip(slot: String) -> void:
	if gear[slot] == null:
		return
	if bag.size() >= BAG:
		say("Your bag is full", MSG_BAD)
		return
	bag.append(gear[slot])
	gear[slot] = null
	derive()


func drink() -> void:
	# (UNIQUE ITEMS: Bloodprice, a flask may be drunk at full life: its fury)
	var blood: bool = hero.uniques != null and hero.uniques.wears("bloodprice")
	if potions <= 0 or (hero.life >= hero.max_life and not blood):
		return
	potions -= 1
	# (UNIQUE ITEMS: Bloodprice, a flask heals nothing: it makes him hit harder for a while)
	if hero.uniques == null or not hero.uniques.blood_flask():
		hero.heal(POTION_HEAL)
	# (THE FIFTEEN OF THE THREE DEFENCES: the Decanter, a flask fills his barrier)
	if hero.uniques != null:
		hero.uniques.flask_drunk()
	sfx.play("potion", -4.0)
	# (THE SKILL TREES REMADE: Second Wind, a flask throws back what is near, and nothing hurts him for a second)
	hero.second_wind()


# --- levels ---

## A HERO LEVEL FOR EVERY FLOOR, AND EXPERIENCE BY THE GAP (docs/gameplay/levels_and_experience.md; his words, 1 Dec 2026: “There
## needs to be a player level in mind for each floor level.  And an xp bonus for underleveled characters, as well as an xp penalty
## for overleveled characters.  I'm so wildly overleveled by floor level 15 I'm killing bosses in 3 seconds.”). Each floor has the
## level a hero should come into it at (the test heroes' own to floor 16, then one a floor to 25 at 20; an endless level its depth
## plus 6); its band runs to the next floor's (an endless level's two wide). In the band a kill pays as it did; under it 20% more
## for each level under, at most double; over its top 30% less for each level over, never less than a tenth. And a story floor
## 16 to 20's kills pay 70%. Every kill (on_kill); not the practice room's, not the checks' own gain_xp. `--xpbylevel=1` for the
## checks (check_xp_level.gd).
## ON at his yes to the rule, 2 Dec 2026, by pop-up: “Yes, as set (Recommended)” (it changes no look: nothing on screen but by
## XP_BY_LEVEL_SHOWN).
const XP_BY_LEVEL := {"on": true,
	# the hero level of floors 1 to 20 (the test heroes' to 16, then one a floor); endless: its depth + "endless"
	"targets": [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
	"endless": 6, "endless_width": 2,
	"under": 0.20, "most": 1.0, "over": 0.30, "least": 0.10,
	# a story floor's kills, times this
	"pay": {16: 0.7, 17: 0.7, 18: 0.7, 19: 0.7, 20: 0.7}}
## (`--xpbylevel=1` on for a run, `=0` off; -1 as the switch has it. The same for what he sees, `--xplevelshown`)
static var xp_by_level_arg := -1
## What he sees of it: the floor's hero level on its name card and the endless level's card, and only there (his pick, 2 Dec 2026,
## by pop-up: “Only on the card”). hud.gd _floor_card; main.gd sets the card's "hero". ON at his answer to the card's picture,
## 2 Dec 2026: “It shows LV 13 which is fine.  IF you really want to change it, it could be level 13.  But it doesn’t really
## matter”: the line kept as built.
const XP_BY_LEVEL_SHOWN := {"on": true,
	# its words (the card already says the floor's own "Level 9", so the hero's is named for him; Story's to change)
	"line": "Hero level %d"}
static var xp_by_level_shown_arg := -1


## THE FLOOR'S PAY HELD (docs/gameplay/levels_and_experience.md part f; floors_1_to_10.md card 1; his pick, 2 Dec 2026, by pop-up, for
## experience on the bigger floors: “Keep levels on track (Recommended)”): a floor made bigger has its laid monsters pay its factor
## of their file's pay, min(most, bonus × old ÷ new): `old` the pay of the floor the game lays with its bigger switch off, `new` the
## bigger floor's, both the boss left out (its monsters.json `payHeld`, written as it is laid: tools/godot_export.ts). Its monsters
## together then pay 15% more than today's for the longer stay, never more than today's each. Strongholds' waves, the boss, the
## chained rare, what is called up or split off, the Bells and endless levels pay as they did (main.gd hands the factor to
## monsters.gd load_floor, which puts it only on the file's own records). Off, and comes on with the first longer floor (main.gd
## LONGER: `any_longer`); `--payheld=1` or `=0` for a run (check_pay_held.gd).
const PAY_HELD := {"on": false, "bonus": 1.15, "most": 1.0}
static var pay_held_arg := -1


## Whether THE FLOOR'S PAY HELD is on: its switch, or any longer floor's (main.gd LONGER); `--payheld` over both.
static func pay_held_on() -> bool:
	if pay_held_arg >= 0:
		return pay_held_arg == 1
	return bool(PAY_HELD["on"]) or load("res://scripts/main.gd").any_longer()


## A floor's factor from its monsters.json: min(most, bonus × old ÷ new); 1.0 with no `payHeld`, the switch off, or new <= 0.
static func held_factor(mdata: Dictionary) -> float:
	var p = mdata.get("payHeld")
	if not pay_held_on() or not (p is Dictionary) or float(p.get("new", 0.0)) <= 0.0:
		return 1.0
	return minf(float(PAY_HELD["most"]), float(PAY_HELD["bonus"]) * float(p["old"]) / float(p["new"]))


static func xp_by_level_on() -> bool:
	return xp_by_level_arg == 1 if xp_by_level_arg >= 0 else bool(XP_BY_LEVEL["on"])


static func xp_by_level_shown() -> bool:
	return xp_by_level_shown_arg == 1 if xp_by_level_shown_arg >= 0 else bool(XP_BY_LEVEL_SHOWN["on"])


## The hero level of the floor at depth `p` (loot.power()): floors 1 to 20 by the table; past 20 (an endless level) its depth + 6.
static func level_target(p: int) -> int:
	var t: Array = XP_BY_LEVEL["targets"]
	if p > t.size():
		return p + int(XP_BY_LEVEL["endless"])
	return int(t[clampi(p, 1, t.size()) - 1])


## The floor's band, (lo, hi): from its hero level to the next floor's, at least one wide; an endless level's two wide (floor 20's
## next is the first endless depth's: 27).
static func level_band(p: int) -> Vector2i:
	var lo := level_target(p)
	if p > (XP_BY_LEVEL["targets"] as Array).size():
		return Vector2i(lo, lo + int(XP_BY_LEVEL["endless_width"]))
	return Vector2i(lo, maxi(lo + 1, level_target(p + 1)))


## What a kill pays times, by hero level `lv` on depth `p`: the gap to the band, and a story floor's own pay.
static func xp_scale_at(p: int, lv: int) -> float:
	var b := level_band(p)
	var s := 1.0
	if lv < b.x:
		s = 1.0 + minf(float(XP_BY_LEVEL["most"]), float(XP_BY_LEVEL["under"]) * (b.x - lv))
	elif lv > b.y:
		s = maxf(float(XP_BY_LEVEL["least"]), 1.0 - float(XP_BY_LEVEL["over"]) * (lv - b.y))
	if p <= (XP_BY_LEVEL["targets"] as Array).size():
		s *= float((XP_BY_LEVEL["pay"] as Dictionary).get(p, 1.0))
	return s


## A kill's pay times this, for him as he is, where he is (1.0 with the rule off). power() gives an endless level its depth, so an
## endless level made from floors 16 to 20 never takes their 70%.
func kill_xp_scale() -> float:
	if not xp_by_level_on():
		return 1.0
	return xp_scale_at(power(), level)


func xp_to_next(l: int) -> float:
	return 3.0 * (45.0 + 33.0 * l + 9.0 * l * l)


func gain_xp(n: float) -> void:
	# (THE DAILY FLOOR: nothing is gained in it)
	if main != null and main.daily != null:
		return
	# (10% more for each word burned into the dungeon at the Rim's gate: game.ts gainXp)
	if main != null and main.burned_weight() > 0.0:
		n = roundf(n * (1.0 + 0.1 * main.burned_weight()))
	xp += n
	while xp >= xp_to_next(level):
		xp -= xp_to_next(level)
		var had: Array = Words.socket_count(level) if ring_lit else [0, 0]
		# (A NEW WORD SLOT'S MOMENT, words.gd SLOT_MOMENT: his attacks' OWN slots before the level, so that a slot the Dog-Eared Page
		# or the practice room had open already is not told again)
		var own_had: Array = hero.loadout.slots_at(level, ring_lit)
		level += 1
		points += 1
		derive()
		hero.life = hero.max_life
		say("Hero level %d!" % level, Color(0.35, 0.9, 1.0))
		# (`levelup`, which has no file, played nothing at all till the new sound batch, sfx.gd NEW_SOUNDS: its recorded `level_up`)
		sfx.play("level_up" if sfx.new_on() else "levelup")
		# THE FIRST LEVELS: a move opens with this level (game.ts gainXp, `moveOpen`): its moment on the HUD, and the news
		if hero.first_levels and not hero.practice and main != null:
			var opens: Array = Words.data()["moveOpens"]
			var now: Array = []
			for i in range(1, opens.size()):
				if int(opens[i]) == level:
					now.append(i)
					# (his own move, not the demon's while he is it: the bug hunt's sixth round)
					say("A new move: %s." % str(Words.skill(hero.own_move_id(i))["name"]).to_upper(), MSG_WORD)
			# (two opening with one level, words.gd EVADE_AT: their moments one after the other)
			if not now.is_empty():
				main.move_toast = {"skill": now[0], "t": 0.0, "then": now.slice(1)}
		# (a new slot has opened on his attacks: say so, and if a word he holds fits it, offer it a place: game.ts gainXp)
		var has: Array = Words.socket_count(level) if ring_lit else [0, 0]
		if Words.SLOT_MOMENT:
			# (A NEW WORD SLOT'S MOMENT: only where his attacks' own slots have grown; the line as ever, and the moment, its look
			# main.gd slot_moment; the offer of a held word waits till it is over: _offer)
			had = own_had
			has = hero.loadout.slots_at(level, ring_lit)
		if int(has[0]) > int(had[0]) or int(has[1]) > int(had[1]):
			var front: bool = int(has[0]) > int(had[0])
			var nth: String = ["A", "A second", "A third"][clampi(int(has[0] if front else has[1]) - 1, 0, 2)]
			say("%s word slot has opened %s your attacks." % [nth, "IN FRONT of" if front else "BEHIND"], MSG_WORD)
			if Words.SLOT_MOMENT and main != null:
				main.slot_moment("front" if front else "behind")
			for w in held():
				if placeable(w):
					offer = w
					_quiet = 0.0
					break


func choose_attr(a: String) -> void:
	if points <= 0:
		return
	points -= 1
	attrs[a] += 5.0
	derive()


## LEVEL UP ON THE GEAR PAGE (inventory.gd LEVELUP_GEAR): what +5 to attribute `a` would make of his numbers, by the very sums that
## placing it makes (choose_attr: +5, derive), read by `read` before and after: [before, after]. Nothing of him is left changed: the
## +5 taken back, his numbers made again, his life, barrier and mana as they were.
func attr_preview(a: String, read: Callable) -> Array:
	var keep := [hero.life, hero.barrier, hero.mana]
	var before = read.call()
	attrs[a] += 5.0
	derive()
	var after = read.call()
	attrs[a] -= 5.0
	derive()
	hero.life = keep[0]
	hero.barrier = keep[1]
	hero.mana = keep[2]
	return [before, after]


# --- the fallen wordsmith and the first word ---

## THE PORTAL RUN: whether the wordsmith has the ring to light for him and his first word to give: once level 1 is won, with nothing to bring for it.
## 26 Dec 2026, his words: “The wordsmith gives you your first word as a reward for finishing the first level”.
func ring_due() -> bool:
	return not ring_lit and main != null and main.PortalRun.quiet(main) and main.PortalRun.counts(main) and main.PortalRun.level(main) > 1


func _search_body() -> void:
	if _body == null or _body["searched"] or _body["node"] == null:
		return
	if hero.world.distance_to(_body["at"]) > SEARCH:
		return
	_body["searched"] = true
	body_searched = true
	_show_body()
	sfx.play("rare")
	# (game.ts searchBody, THE FIRST LEVELS: before the ring is lit the satchel holds the Master Rune-stone, not a word, and
	# the flasks are filled; it is carried to the wordsmith in town)
	if not ring_lit:
		quest = "heart"
		potions = POTIONS
		prompt_t = 6.0
		say("You take the MASTER RUNE-STONE.", MSG_QUEST)
		return
	# (the ring lit: the satchel gives up its word, the Warrior's first, laid where he lies; and the flasks: the second half
	# of the floor is met fresh)
	_word(_body["at"], _words["first"], true)
	potions = POTIONS
	say("A fallen wordsmith. In the satchel: full potions, and a WORD.", MSG_WORD)


## A new place: what lay on the floor of the last is gone with it. THE FALLEN WORDSMITH (game.ts enterDungeon): on floor 1
## he lies until its way down has been taken, searched already if the hero has searched one (the game lays floor 1 again
## each time it is come into, its body with it); on a later floor only for a hero who has neither the lit ring nor the
## stone and has not searched one ("A hero who left the first dungeon without searching the fallen wordsmith finds him
## again in the next ... and so on until he is found").
func enter_place(m, st: Node2D, mons, is_floor1: bool) -> void:
	map = m
	stands = st
	monsters = mons
	_drops = []
	_taken = {}
	_body = null
	_quiet = 0.0
	if m == null or int(m.depth) < 1 or stands == null or m.rooms.size() <= 1:
		return
	var first: bool = is_floor1 and cleared == 0
	# (THE PORTAL RUN: by the level's number, whichever floor it is laid as: portal_run.gd)
	cleared = maxi(cleared, (main.PortalRun.level(main) if main != null and main.PortalRun.counts(main) else int(m.depth)) - 1)
	# (ENDLESS MODE, NO STORY: no fallen wordsmith on an endless level: game.ts storyHere)
	if main != null and not main.story_here():
		return
	# (THE PORTAL RUN: he lies nowhere. 26 Dec 2026, his words: “We don’t need the fallen runesmith in level 1”: ring_due)
	if main != null and main.PortalRun.quiet(main):
		return
	var lies: bool = first or (not ring_lit and quest == "" and not body_searched)
	var at = Vector2(m.body["x"], m.body["y"]) if m.body != null else (_body1 if is_floor1 else null)
	if not lies or at == null:
		return
	_body_floor = int(m.depth)
	_body = {"at": at, "searched": body_searched, "node": null}
	setup_body()


# --- burning a word into a piece ---

## The piece worn in a slot (`where` its name) or lying in the bag (`where` its place there), or null.
func piece(where):
	if where is String:
		return gear.get(where)
	return bag[int(where)] if int(where) >= 0 and int(where) < bag.size() else null


## How many more words a piece will take (items.ts itemRoom): four properties in all, less those it was found with and the
## words already in it; a unique piece none.
func room(it: Dictionary) -> int:
	if int(it["rarity"]) == 3:
		return 0
	return maxi(0, int(_words["room"]) - int(it.get("affixes", 0)) - it.get("imbues", []).size())


## WHAT A WORD CAN STILL BECOME ON THIS PIECE (items.ts imbueOptionsFor): what it becomes on a piece of that kind and
## level, less whatever the piece already carries, or anything of the same kind (statGroup). Empty when it has no room.
func burn_options(w: String, it: Dictionary) -> Array:
	if room(it) <= 0:
		return []
	var has: Array = it.get("has", []).duplicate()
	for im in it.get("imbues", []):
		has.append_array(im["stats"])
	var kinds: Array = has.map(_group)
	var all: Array = imbue_options(w, it)
	# (WORDMELDING: a melded word's two properties must both be free; of its pairs, the first two that are)
	var free := func(st) -> bool: return st == null or (not has.has(st) and not kinds.has(_group(st)))
	var out: Array = all.filter(func(o): return free.call(o["stat"]) and free.call(o.get("also")))
	return out.slice(0, 2) if Words.is_meld(w) else out


## WHAT A WORD BECOMES ON A PIECE OF THAT KIND AND LEVEL (items.ts imbueOptions), all of it, whatever the piece has. MEMORY (22 Nov
## 2026, after the web game's crashes on his phone on the later floors: “Will this be a problem in godot?”): the table, 40 MB of
## text and 687 MB once read whole, is read an option at a time as it is asked for (tools/godot_loot_split.mjs): which options a word
## has on each kind of piece (imbue.json `of`), and each option once, as its own line of text (`opts`), made a thing when first wanted.
func imbue_options(w: String, it: Dictionary) -> Array:
	# (GREED: magic find or Intelligence, on any piece: Plundering's magic find, and Intelligence where it gives Dexterity)
	if w == "greed":
		var mf_of := func(ilvl: float) -> Dictionary:
			for o in imbue_options("plundering", {"slot": "helm", "ilvl": ilvl}):
				if str(o["stat"]) == "magicFind":
					return o
			return {}
		var g: Array = []
		for o in imbue_options("plundering", it):
			var st: String = str(o["stat"])
			if st == "goldFind" or st == "magicFind":
				var mfo: Dictionary = mf_of.call(float(it["ilvl"]))
				# (once: CRAFTING EVERY MOD gave Plundering Gold Find beside its Magic Find on the pieces that keep him)
				if not mfo.is_empty() and not g.has(mfo):
					g.append(mfo)
			elif st == "dex":
				for q in imbue_options("reaping", it):
					if str(q["stat"]) == "int":
						g.append(q)
						break
		return g
	# (THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES: made from their runes' own: melds52_options)
	# (THE CLASS MELDS, class_melds.gd: made from their two words' own, as these are)
	if Melds52.is_new(w) or ClassMelds.is_meld(w) or HeroMelds.is_meld(w):
		return melds52_options(w, it)
	if _imbue.is_empty():
		_imbue = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/imbue.json"))
	# (THE WORDS THE PAID HEROES UNLOCK: Smoking's gear Fleeting's, Charging's Frenzied's: class_words.gd)
	var nums: Array = _imbue["of"].get(ClassWords.imbue_as(w), {}).get("%s:%d" % [it["slot"], int(it["ilvl"])], [])
	var opts: Array = _imbue["opts"]
	var out: Array = []
	for n in nums:
		var i := int(n)
		if not _imbue_read.has(i):
			_imbue_read[i] = JSON.parse_string(str(opts[i]))
		out.append(_imbue_read[i])
	# (THE THREE DEFENCES' WORDS, words.gd DEFENCE_WORDS: a chance to block on gear is barrier; Swift on a piece that keeps him,
	# dodge in place of cooldown recovery)
	if DEFENCE_LAYERS and Words.DEFENCE_WORDS:
		out = out.map(func(o): return _defence_option(w, str(it["slot"]), float(it["ilvl"]), o))
	# (THE CLASSES EVENED, words.gd EVEN_GEAR_ATTR: a ranked word gives no more of an attribute than its plain word: its option of
	# Strength, Dexterity or Intelligence is the plain word's own)
	if Words.EVEN_GEAR_ATTR and Words.is_rank(w):
		var plain: Array = imbue_options(str(Words.parts_of(w)[0]), it)
		for k in out.size():
			var st: String = str(out[k]["stat"])
			if st in ["str", "dex", "int"]:
				for o in plain:
					if str(o["stat"]) == st:
						out[k] = o
	return out


func _group(stat: String) -> String:
	return _words["groups"].get(stat, stat)


## THE 52 DESIGNED MELDS AND THE 11 LEVEL 2 RUNES (melds52.gd) on a piece of that kind and level, as the game makes a melded
## word's (items.ts imbueOptions): each option of its first rune with each of its second's, so long as the two are not of a kind,
## each a quarter weaker than its rune gives alone (Melds52.GEAR), rolled on its own; a level 2 rune's, its rune's own half as
## strong again (Melds52.GEAR_RANK). Made when first asked for.
var _opts52 := {}


func melds52_options(w: String, it: Dictionary) -> Array:
	var key := "%s|%s:%d" % [w, it["slot"], int(it["ilvl"])]
	if _opts52.has(key):
		return _opts52[key]
	var of: Array = Words.parts_of(w)
	var out: Array = []
	if Melds52.is_new_rank(w):
		out = imbue_options(of[0], it).map(func(o): return _scaled(o, Melds52.GEAR_RANK) if not str(o["stat"]) in ["str", "dex", "int"] else o)
	else:
		var a: Array = imbue_options(of[0], it).map(func(o): return _scaled(o, Melds52.GEAR))
		var b: Array = imbue_options(of[1], it).map(func(o): return _scaled(o, Melds52.GEAR))
		for x in a:
			for y in b:
				if _group(str(x["stat"])) == _group(str(y["stat"])):
					continue
				var o: Dictionary = x.duplicate()
				o["also"] = y["stat"]
				o["alsoRolls"] = y["rolls"]
				o["range"] = "%s and %s" % [x.get("range", ""), y.get("range", "")]
				if bool(x.get("late", false)) or bool(y.get("late", false)):
					o["late"] = true
				out.append(o)
		# (CRAFTING EVERY MOD: its pairs of before first, in their order, then those with a choice added since (imbue.json `late`,
		# items.ts ImbueRule `late`), so that a meld keeps the first two pairs it had)
		var early: Array = out.filter(func(o): return not bool(o.get("late", false)))
		out = early + out.filter(func(o): return bool(o.get("late", false)))
		if out.is_empty():
			out = a
	_opts52[key] = out
	return out


## A number of a property as `k` of itself (items.ts roundStat, the table's own steps): a property counted in whole numbers stays
## whole, never under one; one counted in tenths (`tenths`: Life on Hit) to a tenth, never under one.
static func _scale_value(v: float, k: float, tenths := false) -> float:
	if not tenths:
		return maxf(1.0 if v > 0.0 else 0.0, roundf(v * k))
	return maxf(0.1, roundf(v * k * 10.0 + 0.0001) / 10.0)


static var _num_re: RegEx


## Text with its numbers shown anew: each number, in order, matched to the next of `olds` it shows (as itself, or a tenth or a
## hundredth of it: "+3.0% Cooldown Recovery" is 30), written as the same share of the next of `news`, as many places as it had.
static func _retext(s: String, olds: Array, news: Array) -> String:
	if _num_re == null:
		_num_re = RegEx.create_from_string("\\d+(\\.\\d+)?")
	var out := ""
	var at := 0
	var k := 0
	for m in _num_re.search_all(s):
		if k >= olds.size():
			break
		var t := float(m.get_string())
		var dec := maxi(0, m.get_string(1).length() - 1)
		var j := -1
		for jj in 4:
			if absf(t - float(olds[k]) / pow(10.0, jj)) < 0.0001:
				j = jj
				break
		if j < 0:
			continue
		var v: float = float(news[k]) / pow(10.0, j)
		out += s.substr(at, m.get_start() - at) + (("%." + str(dec) + "f") % v if dec > 0 else str(int(roundf(v))))
		at = m.get_end()
		k += 1
	return out + s.substr(at)


## An option of the table (imbue.json) as `k` of itself: each of its sizes, its lines and its range; sizes that come to the same
## made one, their chances added.
static func _scaled(o: Dictionary, k: float) -> Dictionary:
	var out: Dictionary = o.duplicate()
	var rolls: Array = []
	var at := {}
	var lo := INF
	var hi := -INF
	var lo2 := INF
	var hi2 := -INF
	# (a property counted in tenths: any of its sizes not a whole number)
	var tenths := {}
	for r in o["rolls"]:
		for m in r[1]:
			if not is_equal_approx(float(m[1]), roundf(float(m[1]))):
				tenths[m[0]] = true
	for r in o["rolls"]:
		var olds: Array = []
		var news: Array = []
		var mods: Array = []
		for m in r[1]:
			var v := _scale_value(float(m[1]), k, tenths.has(m[0]))
			olds.append(float(m[1]))
			news.append(v)
			mods.append([m[0], v])
		lo = minf(lo, float(r[1][0][1]))
		hi = maxf(hi, float(r[1][r[1].size() - 1][1]))
		lo2 = minf(lo2, news[0])
		hi2 = maxf(hi2, news[news.size() - 1])
		var key := str(mods)
		if at.has(key):
			rolls[at[key]][0] = float(rolls[at[key]][0]) + float(r[0])
			continue
		var nr: Array = [r[0], mods]
		for q in range(2, r.size()):
			nr.append((r[q] as Array).map(func(l): return _retext(str(l), olds, news)))
		at[key] = rolls.size()
		rolls.append(nr)
	out["rolls"] = rolls
	for f in ["range", "rangeMana"]:
		if o.has(f):
			out[f] = _retext(str(o[f]), [lo, hi], [lo2, hi2])
	return out


## Why a word cannot be burned into that piece, or "" if it can (game.ts imbueProblem; items.ts imbueProblem).
func burn_problem(w: String, where) -> String:
	# (THE DOOR WORDS, door_words.gd: no piece of gear takes one)
	if DoorWords.is_door(w):
		return DoorWords.only()
	if not ring_lit:
		return _words["dark"]
	var it = piece(where)
	if it == null:
		return "No gear in this slot"
	if first_word_waits():
		return "Set your first word on an attack before you burn a rune into gear"
	if int(words.get(w, 0)) <= 0:
		return "You have no spare word of this kind"
	if int(it["rarity"]) == 3:
		return "Unique gear cannot be imbued with a rune"
	# (SPLITTING and BINDING change a piece at the bench rather than burn into it, items.ts ITEM_WORDS: split_problem, bind_problem)
	if w == "splitting":
		return split_problem(where)
	if w == "binding":
		return "Unique gear cannot be bound" if int(it["rarity"]) == 3 else ""
	if room(it) <= 0:
		return "The %s has no room for another modifier" % it["name"]
	if burn_options(w, it).is_empty():
		return "The %s already carries the modifier that %s adds" % [it["name"], str(Words.word(w)["name"]).to_upper()]
	return ""


## BURN A WORD INTO A PIECE (game.ts imbue; items.ts imbueItem): the word is used up; which of the things it can become
## there is picked evenly, and its size rolled as the game rolls it (each size of the table as likely as the game makes
## it). The piece's colour follows the count of its properties. "" if it was done (`burned` says what it became), else why
## not.
func burn(w: String, where) -> String:
	var why := burn_problem(w, where)
	if why != "":
		return why
	var it: Dictionary = piece(where)
	var o: Dictionary = burn_options(w, it).pick_random()
	var got: Array = _roll_of(o["rolls"])
	# (WORDMELDING: a melded word's second property, rolled on its own: tools/godot_loot.ts twoPart)
	if o.has("alsoRolls"):
		var two: Array = _roll_of(o["alsoRolls"])
		got = [got[0], got[1] + two[1], got[2] + two[2], (got[3] if got.size() > 3 else got[2]) + (two[3] if two.size() > 3 else two[2])]
	var stats: Array = []
	for m in got[1]:
		stats.append(m[0])
	it["mods"] = it["mods"] + got[1]
	if not it.has("imbues"):
		it["imbues"] = []
	# (and how they read with mana the limit, where that differs)
	var im := {"word": w, "lines": got[2], "stats": stats, "mods": got[1]}
	if got.size() > 3 and got[3] != got[2]:
		im["linesMana"] = got[3]
	it["imbues"].append(im)
	var n: int = int(it.get("affixes", 0)) + it["imbues"].size()
	it["rarity"] = maxi(int(it["rarity"]), 2 if n >= 3 else (1 if n >= 1 else 0))
	# (its price with that many words in it, as the game counts it, items.ts itemValue: a fifth more for each word, and its
	# colour's own worth where the word has changed its colour: tools/godot_loot.ts `worth`)
	var worth: Array = it.get("worth", [])
	var nth: int = it["imbues"].size() - 1
	# (a piece split or bound has no `worth` kept: its price by the game's sum from its own, item_value)
	if nth < worth.size():
		it["value"] = int(worth[nth])
	elif it.has("vbase"):
		it["value"] = item_value(it)
	else:
		it["value"] = roundi(float(it.get("value", 0)) * 1.2)
	words[w] = int(words[w]) - 1
	if where is String:
		derive()
	sfx.play("imbue")
	burned = {"word": w, "item": it["name"], "text": ", ".join(lines_of(im))}
	# (WORDMELDING: what a made word becomes on gear is known from now on: game.ts learn(word, 'gear'))
	if Words.made().has(w) or Melds52.is_new(w) or ClassMelds.is_meld(w) or HeroMelds.is_meld(w):
		_know(w)["gear"] = true
	return ""


# --- SPLITTING AND BINDING CHANGE THE PIECE (items.ts ITEM_WORDS, splitProblem, splitItem, bindProblem, bindItems; game.ts
# itemWordProblem, splitPiece, bindPieces). His words, 4 Nov 2026, 19:15: “And I really love the erasing type words that don’t
# craft a specific mod but change the item in a different way.  Like splitting would make take a single item and turn it into two
# items and divide the mods up between them.  And maybe another that takes two items and slaps them into 1 item and takes mods
# from both.” SPLITTING shares a piece's properties between it and a second like it, at random (the first the odd one), the
# second into the bag; BINDING takes a second piece of the same kind into the first, which keeps its own and as many of the other's
# as there is room for (four in all, never two of a kind; at least one of each's, the rest rolled), the second gone. A piece's
# colour follows the count of its properties, its picture and its price with it. ---

## A price by the game's sum (items.ts itemValue), from what the piece was before its colour, its properties and its words.
func item_value(it: Dictionary) -> int:
	if not it.has("vbase") or _value.is_empty():
		return int(it.get("value", 0))
	var v: float = float(it["vbase"]) * float(_value["rarity"][int(it["rarity"])]) * (1.0 + float(_value["affix"]) * int(it.get("affixes", 0))) * pow(float(_value["imbued"]), it.get("imbues", []).size())
	return maxi(1, roundi(v))


## Its properties, each {a: one it was found with} or {i: a word burned into it}, in its own order.
func _props_of(it: Dictionary) -> Array:
	var out: Array = []
	for a in it.get("props", []):
		out.append({"a": a})
	for im in it.get("imbues", []):
		out.append({"i": im})
	return out


func _prop_group(p: Dictionary) -> String:
	var mods: Array = p["a"]["mods"] if p.has("a") else p["i"].get("mods", [])
	if mods.is_empty():
		return str(p["i"]["stats"][0]) if p.has("i") and not p["i"]["stats"].is_empty() else ""
	return _group(str(mods[0][0]))


## (items.ts withProps) The piece with these properties and no others; its colour, its picture and its price theirs.
func _with_props(it: Dictionary, props: Array) -> Dictionary:
	var out: Dictionary = it.duplicate(true)
	var affs: Array = []
	var ims: Array = []
	for p in props:
		if p.has("a"):
			affs.append(p["a"].duplicate(true))
		else:
			ims.append(p["i"].duplicate(true))
	out["props"] = affs
	out["imbues"] = ims
	out["affixes"] = affs.size()
	var mods: Array = it.get("imods", []).duplicate(true)
	var has: Array = []
	var lines: Array = []
	var lines_mana: Array = []
	for a in affs:
		mods.append_array(a["mods"])
		lines.append_array(a["lines"])
		lines_mana.append_array(a["linesMana"] if a.get("linesMana") is Array else a["lines"])
		for m in a["mods"]:
			has.append(m[0])
	for im in ims:
		mods.append_array(im.get("mods", []))
	out["mods"] = mods
	out["has"] = has
	out["lines"] = lines
	out.erase("linesMana")
	if lines_mana != lines:
		out["linesMana"] = lines_mana
	if int(out["rarity"]) != 3:
		var n := affs.size() + ims.size()
		out["rarity"] = 2 if n >= 3 else (1 if n >= 1 else 0)
		var base := str(out["icon"]).split(":")[0]
		if pics.has("%s:%d" % [base, int(out["rarity"])]):
			out["icon"] = "%s:%d" % [base, int(out["rarity"])]
		SixArms.recoloured(out)
	out["value"] = item_value(out)
	out.erase("worth")
	return out


## Why Splitting will not split the piece at `where`, or "" (it wants room in the bag for the second piece).
func split_problem(where) -> String:
	var it = piece(where)
	if it == null:
		return "No gear in this slot"
	if int(it["rarity"]) == 3:
		return "Unique gear cannot be split"
	if not it.has("props"):
		return "Gear needs at least two modifiers to split"
	if _props_of(it).size() < 2:
		return "Gear needs at least two modifiers to split"
	if bag.size() >= BAG:
		return "Your bag is full: the second %s has no room" % it["name"]
	return ""


## Why Binding will not take the piece at `other` into the one at `into`, or "".
func bind_problem(into, other) -> String:
	var a = piece(into)
	var b = piece(other)
	if a == null or b == null:
		return "No gear in this slot"
	if typeof(into) == typeof(other) and into == other:
		return "Pick a second piece of gear to bind"
	if str(a["slot"]) != str(b["slot"]):
		return "Only gear for the same slot can be bound together"
	if int(a["rarity"]) == 3 or int(b["rarity"]) == 3:
		return "Unique gear cannot be bound"
	if not a.has("props") or not b.has("props"):
		return "Only gear for the same slot can be bound together"
	return ""


## SPLITTING at the bench: the piece and a second like it in the bag, its properties shared between them at random. "" if done.
func split_piece(where) -> String:
	var why := split_problem(where) if int(words.get("splitting", 0)) > 0 else "You have no spare word of this kind"
	if why != "":
		return why
	var it: Dictionary = piece(where)
	var ps := _props_of(it)
	ps.shuffle()
	var half := ceili(ps.size() / 2.0)
	var one := _with_props(it, ps.slice(0, half))
	var two := _with_props(it, ps.slice(half))
	if where is String:
		gear[where] = one
	else:
		bag[int(where)] = one
	bag.append(two)
	words["splitting"] = int(words["splitting"]) - 1
	if where is String:
		derive()
	_know("splitting")["gear"] = true
	sfx.play("imbue")
	burned = {"word": "splitting", "item": it["name"], "text": "Split in two: the second %s is in your bag" % it["name"]}
	return ""


## BINDING at the bench: the piece at `other` taken into the one at `into`, which keeps its own and as many of the other's as
## there is room for; the other gone. "" if done.
func bind_pieces(into, other) -> String:
	var why := bind_problem(into, other) if int(words.get("binding", 0)) > 0 else "You have no spare word of this kind"
	if why != "":
		return why
	var a: Dictionary = piece(into)
	var b: Dictionary = piece(other)
	var mine := _props_of(a)
	var groups: Array = mine.map(_prop_group)
	var theirs: Array = _props_of(b).filter(func(p): return not groups.has(_prop_group(p)))
	var room_n := int(_words["room"])
	var keep: Array = []
	if mine.size() + theirs.size() <= room_n:
		keep = mine + theirs
	else:
		var x: Array = mine.duplicate()
		var y: Array = theirs.duplicate()
		x.shuffle()
		y.shuffle()
		if not x.is_empty():
			keep.append(x.pop_front())
		if not y.is_empty():
			keep.append(y.pop_front())
		var rest: Array = x + y
		rest.shuffle()
		while keep.size() < room_n and not rest.is_empty():
			keep.append(rest.pop_front())
		# (in the piece's own order: what it was found with, then the words burned in)
		keep.sort_custom(func(p, q): return p.has("a") and q.has("i"))
	var made := _with_props(a, keep)
	if into is String:
		gear[into] = made
	else:
		bag[int(into)] = made
	if other is String:
		gear[other] = null
	else:
		bag.remove_at(int(other))
	words["binding"] = int(words["binding"]) - 1
	if into is String or other is String:
		derive()
	_know("binding")["gear"] = true
	sfx.play("imbue")
	var lines: Array = []
	for p in keep:
		lines.append_array(lines_of(p["a"]) if p.has("a") else lines_of(p["i"]))
	burned = {"word": "binding", "item": made["name"], "text": ", ".join(lines)}
	return ""


## One of a table's sizes, each as likely as its count makes it: [count, mods, lines].
static func _roll_of(rolls: Array) -> Array:
	var total := 0.0
	for r in rolls:
		total += float(r[0])
	var at := randf() * total
	for r in rolls:
		at -= float(r[0])
		if at < 0.0:
			return r
	return rolls[rolls.size() - 1]


# --- WORDMELDING AT THE WORDSMITH (game.ts meldProblem, meldWords; game/melds.ts MELD_TUNE): once the Meldstone has been given
# him (`meld` "open"), two spare words and runedust go in, one word comes out. The page itself: inventory.gd, its block THE
# WORDSMITH'S HALF. ---

## The last word the wordsmith melded, and whether it was the first of its kind (game.ts `melded`: his half shows it).
var melded := {}
## What the hero knows of each word melding makes (the Lexicon's meta.known): {found, front, behind, gear}.
var known := {}
## (THE MELDS EVER MADE, by any hero of this player, the oldest first: lexicon_melds.gd)
var melds_made: Array = []


## A made word's knowing (made when first wanted).
func _know(w: String) -> Dictionary:
	if not known.has(w):
		known[w] = {"found": false, "front": false, "behind": false, "gear": false}
	return known[w]


## (game.ts learn) A word used, its use known in the Lexicon: on the gate, burned into a dungeon ("dungeon").
func learn(w: String, use := "dungeon") -> void:
	_know(w)["found"] = true
	_know(w)[use] = true


## The runedust he carries (act1/quest610.gd `dust`, counted as the game counts it).
func dust() -> int:
	return int(main.quest610.dust) if main != null and main.quest610 != null else 0


## What a meld costs (MELD_TUNE.cost).
static func meld_cost() -> int:
	return int(Words.data()["melds"]["tune"]["cost"])


## (GOLD SINKS, GOLD AT THE MELD: gold_sinks.gd) The gold a meld costs beside its runedust: 0 with the switch off, and 0 for the
## first meld he ever makes (`meld_taught` false: the one the wordsmith teaches, never blocked); else gold_sinks.json
## meld.goldPerFloor for each floor cleared, at least one.
func meld_gold() -> int:
	if meld_taught:
		return GoldSinks.meld_gold(cleared)
	return 0


## Why the wordsmith cannot meld these two spare words just now, or "" if he can (game.ts meldProblem): the ring dark; the
## Meldstone not yet brought to him; not two words that meld (melds.ts meldProblem); not his to give; not the runedust it takes.
func meld_problem(a: String, b: String) -> String:
	if not ring_lit:
		return _words["dark"]
	if meld != "open":
		return "Give the wordsmith the MELDSTONE first" if meld == "stone" else "The wordsmith needs the MELDSTONE to meld words"
	var why := Words.meld_problem(a, b)
	if why != "":
		return why
	if int(words.get(a, 0)) <= 0 or int(words.get(b, 0)) <= 0:
		return "You have no spare word of this kind"
	# (RANK II: two of the same word take two of it)
	if a == b and int(words.get(a, 0)) < 2:
		return "A Rank II word takes two spare runes of the word %s" % str(Words.word(a)["name"]).to_upper()
	if dust() < meld_cost():
		return "Needs %d runedust" % meld_cost()
	if gold < meld_gold():
		return "Not enough gold"
	return ""


## THE WORDSMITH MELDS two spare words into one, for runedust (game.ts meldWords): both used up, the word made among his words,
## known from now on, in front and behind. `melded` says what came of it, and whether it was the first of its kind. "" if it was
## done, else why not.
func meld_words(a: String, b: String, quiet := false) -> String:
	var why := meld_problem(a, b)
	if why != "":
		return why
	var m := Words.meld_of(a, b)
	if m == "":
		return "These two words do not meld"
	words[a] = int(words[a]) - 1
	words[b] = int(words[b]) - 1
	words[m] = int(words.get(m, 0)) + 1
	main.quest610.dust -= meld_cost()
	# (GOLD SINKS: its gold, once, as it is made; before meld_taught is set, so the first is free)
	gold -= meld_gold()
	meld_taught = true
	var k := _know(m)
	var first: bool = not k["found"]
	k["found"] = true
	k["front"] = true
	k["behind"] = true
	preload("res://scripts/lexicon_melds.gd").add(self, m)
	melded = {"word": m, "first": first}
	# (`quiet`: THE MELDING STONE plays the chime as the new rune forms, inventory.gd RUNE_BAG)
	if not quiet:
		sfx.play("rare")
	return ""


# --- the armourer's quest ---

## Floor 3's furnace still burns for this hero (game.ts furnaceBurns): one who has been down past floor 3 has it out.
func furnace_burns() -> bool:
	# (THE PORTAL RUN: no errand to it: portal_run.gd)
	if main != null and main.PortalRun.on():
		return false
	return furnace != "out" and furnace != "done" and cleared < 3 and (main == null or int(main.way_depth) < 4)


## What the armourer has for this hero (game.ts armourerDue): "furnace", his quest (the ring lit, the furnace burning, not
## yet asked); "reward" (the furnace out); or "".
func armourer_due() -> String:
	# (THE PORTAL RUN, no quests: portal_run.gd QUESTS; the word he gave is the Stoker's to leave)
	if not ring_lit or main != null and main.PortalRun.quiet(main):
		return ""
	if furnace == "out":
		return "reward"
	if furnace == "" and furnace_burns() and word_tried and armourer_hush <= 0.0:
		return "furnace"
	return ""


## THE ARMOURER, USED WITH SOMETHING DUE (game.ts handIn, armourerHandIn): he asks the hero to put out floor 3's furnace;
## or, the furnace out, he gives his word for the Warrior, HEAVY. False if he had nothing (then his shop opens).
func armourer_hand_in() -> bool:
	var what := armourer_due()
	if what == "furnace":
		furnace = "asked"
		sfx.play("power", linear_to_db(0.6))
		_giver_says("armourer", quest_text["furnaceAsk"])
		return true
	if what == "reward":
		furnace = "done"
		gain_word(quest_text["word"], false)
		sfx.play("rare")
		_giver_says("armourer", quest_text["reward"])
		return true
	return false


## (THE FIRST BURN) May it be shown to this hero: the switch on, whoever plays has not had it (`burn_tut` alone does not say: "done" may be the lesson before this one), and not for a test hero, in the
## practice room or on an endless level (no story there, as the guide has it).
func burn_tut_starts() -> bool:
	if not BURN_TUT or main == null or main.talk_said.has(BurnLesson.DONE):
		return false
	return int(main.get("trial")) <= 0 and main.get("practice") != true and main.get("in_endless") != true


## (THE FIRST BURN, THE PORTAL RUN: no furnace's errand to hand in) It is to be had at the armourer: he has been home from this level or a later one, and
## whoever plays has not had it yet, with this hero or one before him (burn_lesson.gd DONE, main.gd talk_said). A mark stands over the armourer till he is used; nothing makes him.
## Home from level 2 won, or a later one: 27 Dec 2026, his words: “Let's have the armorer give you quest when you get back from level 2”. ONE AT A TIME: a talk that waits at the
## wordsmith comes first.
const BURN_FROM := 2
const BurnLesson := preload("res://scripts/burn_lesson.gd")
func burn_tut_offered() -> bool:
	if main == null or not main.PortalRun.on() or not main.PortalRun._his(main) or cleared < BURN_FROM or not burn_tut_starts():
		return false
	if not ring_lit or first_word_waits():
		return false
	if main.town != null and is_instance_valid(main.town) and main.town.talker != null and main.town.talker.due() != "":
		return false
	# (ONE AT A TIME: the first word's lesson before it)
	if WordLesson.due(main):
		return false
	# (he was told NOT NOW: burn_lesson.gd)
	if BurnLesson.not_now(main):
		return false
	# (put off once, and the first meld's turn: meld_lesson.gd)
	if main.talk_said.has(BurnLesson.NO) and MeldLesson.goes_first(main):
		return false
	return not BurnLesson.spent(self)


## (THE FIRST BURN) Seen through, skipped, burned or kept: never shown again to this save, nor to whoever plays.
func burn_tut_end() -> void:
	if burn_tut == "due":
		burn_tut = "done"
		if main != null and main.PortalRun.on():
			main.talk_said[BurnLesson.DONE] = [1]


## (THE FIRST BURN) The plain weapon the armourer gives: a white piece of the hero's own kind (own_kind: the Warrior's made his axe or
## hammer, for_him) from what the game rolls about where he stands (floor 3 at least), else the one he started with. Marked `tutor`,
## so the lesson knows it again (kept with it in the save).
func burn_tut_piece() -> Dictionary:
	var by: Array = _lists_at(clampi(maxi(3, _tp()), 1, 20))
	var kind := own_kind()
	var of: Array = (by[0] as Array).filter(func(it): return str(it.get("slot", "")) == "mainhand" and str(it.get("kind", "")) == kind and int(it.get("affixes", 0)) == 0)
	var it: Dictionary = (of.pick_random() as Dictionary).duplicate(true) if not of.is_empty() else (_starters.get(cls, {}) as Dictionary).duplicate(true)
	if it.is_empty():
		return {}
	it = for_him(it)
	it["tutor"] = true
	return it


## (THE FIRST BURN) The plain weapon given, into the bag (it has room: burn_lesson.gd ask).
func burn_tut_give(it: Dictionary) -> void:
	if not it.is_empty() and bag.size() < BAG:
		bag.append(it)


## The crank's gear taken up where the Stoker fell (game.ts furnaceGearTaken); the crank turned with it and the furnace
## out (turnCrank). furnace.gd tells both. One whom the armourer has rewarded is not sent back.
func furnace_gear() -> void:
	if furnace == "" or furnace == "asked":
		furnace = "gear"


func furnace_out() -> void:
	if furnace != "done":
		furnace = "out"


# --- the Meldstone ---

## (game/melds.ts STONE_RISE: how long it waits under the floor as he is dragged down, and how long from its rising until it
## can be taken; MELD_DUST_COLOR, the friend's cyan it is named in)
const STONE_WAIT := 2.6
const STONE_STANDS := 1.2
const MELD_COLOR := Color("#5ce8f8")
## (game/quests15.ts QUEST_TEXT; game.ts takeMeldstone)
const MELD_ASK := "The wordsmith: \"The MELDSTONE melts two runes into a single rune. Defeat the boss and bring me the MELDSTONE.\""
const MELD_TAKES := "The wordsmith takes the MELDSTONE."
const MELD_WORDS := "He gives you two words, %s and %s, to meld."
## (render/meld_drops.ts: how high it hangs, how far it bobs; RISE and TAKEN, the moments of its rising and of its taking)
const HOVER := 8.0
const BOB := 1.5
const RISE := {"crack_from": -0.4, "top": 0.3, "slam": 0.55, "burst": 0.32, "down": 1.2, "top_z": 38.0}
const TAKEN := {"leap": 0.22, "slam": 0.5, "burst": 0.3, "gone": 0.8, "top_z": 46.0, "chest_z": 20.0}


## Has the wordsmith his ask for the Meldstone (game.ts meldAskDue): the armourer has rewarded him, it is not asked, not his,
## and the gate down the mountain is still barred.
func meld_ask_due() -> bool:
	if main != null and main.PortalRun.quiet(main):
		return false
	return furnace == "done" and not meld_ask and meld == "" and (main == null or (int(main.way_depth) < 6 and not main.OneRun.lost(main, "meld")))


## The wordsmith asks for it (game.ts handIn 'meldAsk').
func ask_meld() -> void:
	meld_ask = true
	sfx.play("power", linear_to_db(0.6))
	_giver_says("wordsmith", MELD_ASK)


## The two words the wordsmith gives for the Meldstone, the class's own pair (FIRST_MELDS; give_meldstone): his first word, then the one beside it.
func meldstone_words() -> Array:
	return [first_word(), FIRST_MELDS[cls]] if FIRST_MELDS.has(cls) else Words.data()["meldstone"]


## (QUEST TALK, main.gd giver_says: his words over his head when it is on; else the whole line here as before)
func _giver_says(who: String, line: String) -> void:
	if main != null and main.has_method("giver_says"):
		main.giver_says(who, line, MSG_QUEST)
	else:
		say(line, MSG_QUEST)


## THE FIRST MELD AFTER FLOOR 3 (30 Dec 2026, his pick of when a new player's first meld comes: “After floor 3 (Recommended)”; the first word after floor 1, crafting after floor 2).
## The boss of floor MELD_FROM, whichever was dealt, leaves the Meldstone, and with it the runedust one meld costs, no more. Who is past that floor without the stone gets it of the next
## boss he beats, on any floor. It rises once the boss's end has played (boss_end.gd), and the way home waits till it stands (home_way.gd). The Fleshmancer sees to his own.
const MELD_FROM := 3
func _first_stone(m, at: Vector2) -> void:
	if meld != "" or main == null or not main.PortalRun.quiet(main) or not main.PortalRun._his(main) or str(m.kind) == "fleshmancer":
		return
	if int(main.endless) <= 0 and main.PortalRun.level(main) < MELD_FROM:
		return
	# (another boss of the floor still stands: the last to fall leaves it)
	if monsters != null and monsters.list.any(func(o): return is_instance_valid(o) and o != m and o.boss and not o.dead):
		return
	var wait: float = m.BossEnd.secs(m)
	meldstone_rises(at, wait, m)
	var lacks := meld_cost() - dust()
	if lacks > 0 and main.quest610 != null and not main.PortalRun.leaves_dust(main):
		main.quest610.drop_dust(_before_body(at), lacks, wait + DUST_WAIT - STONE_WAIT)


## How long till a Meldstone on its way out of the floor stands, 0 if none is (home_way.gd: the way home opens after it).
func stone_comes() -> float:
	for d in _drops:
		if d["kind"] == "stone":
			return maxf(0.0, STONE_STANDS + 0.5 - float(d["age"]))
	return 0.0


## Before the body that lies at `at`, on our side of it, and clear of what else lies there: in a great heap of a boss nobody would see it.
func _before_body(at: Vector2) -> Vector2:
	var stands_on := _fetchable()
	for clear in [1.3, 0.9, 0.0]:
		for far in [3.0, 2.6, 3.5, 2.2]:
			for k in 9:
				var p := at + Vector2.from_angle(PI / 4.0 + (k + 1) / 2 * PI / 12.0 * (1 if k % 2 == 0 else -1)) * float(far)
				if stands_on.call(p) and _drops.all(func(d): return d["kind"] == "stone" or d["kind"] == "gold" or d["at"].distance_to(p) >= clear):
					return p
	return stone_place(at)


## Where the Meldstone can stand and be fetched, as near as can be to where the boss fell: on floor, not in a wall, not over water or a drop, and to be walked to from where the hero is.
func stone_place(at: Vector2) -> Vector2:
	var stands_on := _fetchable()
	if stands_on.call(at):
		return at
	var best := Vector2.INF
	for dy in range(-14, 15):
		for dx in range(-14, 15):
			var p := Vector2(floorf(at.x) + dx + 0.5, floorf(at.y) + dy + 0.5)
			if (best == Vector2.INF or p.distance_squared_to(at) < best.distance_squared_to(at)) and stands_on.call(p):
				best = p
	return best if best != Vector2.INF else hero.world


## func(place): whether the stone can stand and be fetched there: walked to within WALKS tiles of him each way.
const WALKS := 26
func _fetchable() -> Callable:
	var seen := PackedByteArray()
	seen.resize(map.w * map.h)
	var from := Vector2i(floori(hero.world.x), floori(hero.world.y))
	var walks: bool = map.walkable(from.x, from.y)
	var q: Array[Vector2i] = []
	if walks:
		q.append(from)
	var i := 0
	while i < q.size():
		var c := q[i]
		i += 1
		for s in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
			var n: Vector2i = c + s
			if n.x >= 0 and n.y >= 0 and n.x < map.w and n.y < map.h and absi(n.x - from.x) <= WALKS and absi(n.y - from.y) <= WALKS and seen[n.y * map.w + n.x] == 0 and map.walkable(n.x, n.y):
				seen[n.y * map.w + n.x] = 1
				q.append(n)
	return func(p: Vector2) -> bool:
		var x := floori(p.x)
		var y := floori(p.y)
		return x >= 0 and y >= 0 and x < map.w and y < map.h and (not walks or seen[y * map.w + x] == 1) and map.walkable(x, y) and _on_floor(p) and map.fits(p.x, p.y, 0.3)


## A boss dead who leaves it (_first_stone; fleshmancer.gd died): until it has been brought to the wordsmith, and while none lies there yet, the Meldstone, under the floor just where he
## went down (STONE_RISE), to burst up out of it, `wait` seconds from now. `of`: the boss, whose end may carry him on: it rises where he lies in the end.
## `kept`: it lay just there as the game was closed (floor_keep.gd).
func meldstone_rises(at: Vector2, wait := STONE_WAIT, of = null, kept := false) -> void:
	if main != null and main.daily != null:
		return
	if meld != "" or stands == null or map == null:
		return
	for d in _drops:
		if d["kind"] == "stone":
			return
	var p := at if kept else stone_place(at) if of == null else _before_body(at)
	var holder := Node2D.new()
	stands.add_child(holder)
	var pics: Array = []
	for i in 3:
		var q := _FilmPic.new()
		stands.add_child(q)
		pics.append(q)
	var label := _Tag.new()
	label.text = "Meldstone"
	label.color = MELD_COLOR
	label.z_index = 60
	label.visible = false
	stands.add_child(label)
	_drops.append({"kind": "stone", "at": p, "node": holder, "age": -wait, "pics": pics, "label": label, "slammed": false, "of": of})


## THE MELDSTONE AS IT DROPS AND LIES (render.ts standMeldDrop; render/meld_drops.ts riseOf): the crack of its light in the
## floor, then it shoots up spinning, its halves torn apart, hangs, slams together in a burst of light (the screen kicked),
## and comes down to hang over the floor, turning to and fro, named; its light on the floor under it.
func _show_stone(d: Dictionary) -> void:
	if d.get("of") != null and float(d["age"]) >= float(RISE["crack_from"]):
		if is_instance_valid(d["of"]):
			d["at"] = _before_body(d["of"].world)
			for t in main.quest610._things if main.quest610 != null else []:
				if t["what"] == "dust" and float(t["age"]) < 0.0:
					t["at"] = _scatter(d["at"])
					t["node"].position = Iso.to_screen(t["at"].x, t["at"].y)
		d["of"] = null
	var R := rise_of(d["age"], _clock)
	var at: Vector2 = d["at"]
	var scr := Iso.to_screen(at.x, at.y)
	var dd := at.x + at.y
	var pics: Array = d["pics"]
	var c = R["crack"]
	pics[0].visible = c != null and pics[0].put("ms_crack", mini(5, floori(c["k"] * 6.0)), scr, dd - 0.45, 0.0, 1.0, c["alpha"])
	var z: float = R["z"]
	if z < 0.0:
		pics[1].visible = false
		pics[2].visible = false
		d["label"].visible = false
		return
	pics[1].put(_stone_film(R), _stone_frame(R), scr, dd + 0.05, z * 2.0, R["scale"])
	var b = R["burst"]
	pics[2].visible = b != null and pics[2].put("ms_burst", 0, scr, dd + 0.06, z * 2.0, b["scale"], b["alpha"])
	if R["slammed"] and not d["slammed"]:
		d["slammed"] = true
		hero.kick(3.0)
	d["label"].visible = R["shown"] == "hang"
	d["label"].position = scr + Vector2(0, (20.0 - z - 16.0) * 2.0)
	if main != null and main.look != null:
		main.look.spot(scr / 2.0, 16.0, 0.4)
		main.look.spot(scr / 2.0 - Vector2(0, z), 14.0, 0.4)


## TAKEN (game.ts updateDrops 'stone'): his, to be brought to the wordsmith; it leaps over his head, wrenches apart, slams
## together and dives into him (render/meld_drops.ts takenOf).
func _stone_taken(d: Dictionary) -> void:
	for q in d["pics"]:
		q.queue_free()
	d["label"].queue_free()
	if meld == "":
		meld = "stone"
	sfx.play("rare")
	say("You take the MELDSTONE.", MSG_QUEST)
	var pics: Array = []
	for i in 2:
		var q := _FilmPic.new()
		stands.add_child(q)
		pics.append(q)
	_taken = {"g": 0.0, "from": d["at"], "pics": pics, "slammed": false}


func _show_taken(dt: float) -> void:
	if _taken.is_empty():
		return
	_taken["g"] += dt
	var pics: Array = _taken["pics"]
	var T := taken_of(_taken["g"], _taken["from"], hero.world)
	if T.is_empty() or not is_instance_valid(pics[0]):
		for q in pics:
			if is_instance_valid(q):
				q.queue_free()
		_taken = {}
		return
	var scr := Iso.to_screen(T["x"], T["y"])
	var hd := hero.world.x + hero.world.y
	var z: float = T["z"]
	pics[0].put(_stone_film(T), _stone_frame(T), scr, hd + 0.05, z * 2.0, T["scale"])
	var b = T["burst"]
	pics[1].visible = b != null and pics[1].put("ms_burst", 0, scr, hd + 0.06, z * 2.0, b["scale"], b["alpha"])
	if T["slammed"] and not _taken["slammed"]:
		_taken["slammed"] = true
		hero.kick(3.5)


## Its picture: spinning torn apart, spinning fused, or hanging (render.ts meldStoneSprite).
func _stone_film(R: Dictionary) -> String:
	return "ms_apart" if R["shown"] == "apart" else ("ms_whole" if R["shown"] == "whole" else "ms_stone")


func _stone_frame(R: Dictionary) -> int:
	if R["shown"] == "hang":
		return floori(_clock * 12.0) % 24
	# (art/meld_drops.ts spinStep: the step of its turn, of 16)
	return posmod(roundi(float(R["yaw"]) / 360.0 * 16.0), 16)


static func _ease(k: float) -> float:
	return k * k * (3.0 - 2.0 * k)


## render/meld_drops.ts riseOf: the Meldstone as it drops, by its age (below 0, under the floor), and the clock for its bob:
## {z (game pixels; less than 0 not shown), yaw, shown, scale, burst {scale, alpha} or null, crack {k, alpha} or null, slammed}.
static func rise_of(age: float, t: float) -> Dictionary:
	var crack = null
	if age >= RISE["crack_from"] and age < 0.25:
		crack = {"k": clampf((age - RISE["crack_from"]) / -RISE["crack_from"], 0.0, 1.0), "alpha": 1.0 if age < 0.0 else 1.0 - age / 0.25}
	var out := {"z": -1.0, "yaw": 0.0, "shown": "whole", "scale": 1.0, "burst": null, "crack": crack, "slammed": false}
	if age < 0.0:
		return out
	var top_z: float = RISE["top_z"]
	if age < RISE["top"]:
		# (shot up out of the floor, spinning, torn apart)
		var k: float = age / RISE["top"]
		out.merge({"z": top_z * (1.0 - (1.0 - k) * (1.0 - k)), "yaw": 1080.0 * k, "shown": "apart", "scale": 0.7 + 0.3 * k}, true)
		return out
	if age < RISE["slam"]:
		# (hung at the top, still spinning, straining)
		var k: float = (age - RISE["top"]) / (RISE["slam"] - RISE["top"])
		out.merge({"z": top_z + 2.0 * sin(k * PI), "yaw": 1080.0 + 400.0 * k, "shown": "apart", "scale": 1.0 + 0.15 * k}, true)
		return out
	var since: float = age - RISE["slam"]
	if since < RISE["burst"]:
		out["burst"] = {"scale": 0.5 + since / RISE["burst"] * 1.1, "alpha": 1.0 - since / RISE["burst"]}
	out["slammed"] = true
	var bob := BOB * sin(t * PI)
	if age < RISE["down"]:
		# (slammed together; down to hang, its spin running down)
		var k := _ease((age - RISE["slam"]) / (RISE["down"] - RISE["slam"]))
		out.merge({"z": top_z + (HOVER + bob - top_z) * k, "yaw": 1480.0 + 260.0 * k, "shown": "whole"}, true)
		return out
	out.merge({"z": HOVER + bob, "shown": "hang"}, true)
	return out


## render/meld_drops.ts takenOf: the Meldstone `g` seconds after it was taken, between where it hung and him: {x, y, z, yaw,
## shown, scale, burst, slammed}; empty once it is gone into him.
static func taken_of(g: float, from: Vector2, to: Vector2) -> Dictionary:
	if g < 0.0 or g >= TAKEN["gone"]:
		return {}
	var since: float = g - TAKEN["slam"]
	var burst = null
	if since >= 0.0 and since < TAKEN["burst"]:
		burst = {"scale": 0.6 + since / TAKEN["burst"] * 1.2, "alpha": 1.0 - since / TAKEN["burst"]}
	var top_z: float = TAKEN["top_z"]
	if g < TAKEN["leap"]:
		var k := _ease(g / TAKEN["leap"])
		var p := from.lerp(to, k)
		return {"x": p.x, "y": p.y, "z": HOVER + (top_z - HOVER) * k, "yaw": 720.0 * k, "shown": "apart" if k > 0.4 else "whole", "scale": 1.0, "burst": burst, "slammed": false}
	if g < TAKEN["slam"]:
		# (over his head, wrenched wider and wider apart)
		var k: float = (g - TAKEN["leap"]) / (TAKEN["slam"] - TAKEN["leap"])
		return {"x": to.x, "y": to.y, "z": top_z + 2.0 * sin(k * PI), "yaw": 720.0 + 300.0 * k, "shown": "apart", "scale": 1.0 + 0.3 * k, "burst": burst, "slammed": false}
	# (slammed; dives into his chest)
	var k := clampf((g - TAKEN["slam"] - 0.06) / (TAKEN["gone"] - TAKEN["slam"] - 0.06), 0.0, 1.0)
	return {"x": to.x, "y": to.y, "z": top_z + (TAKEN["chest_z"] - top_z) * k * k, "yaw": 1020.0 + 360.0 * k, "shown": "whole", "scale": 1.15 - 0.95 * k * k, "burst": burst, "slammed": true}


## GIVEN TO THE WORDSMITH (game.ts takeMeldstone; town.gd gives it): he can meld from now on; the two words to meld, and his
## lesson. (Melding itself: meld_words below, at his page, inventory.gd.)
func give_meldstone() -> void:
	meld = "open"
	sfx.play("rare")
	say(MELD_TAKES, MSG_QUEST)
	# (EACH CLASS ITS OWN FIRST MELD: a copy of the word the ring gave him and of the one beside it, FIRST_MELDS, the words he has
	# set where they are. His pick, 29 Nov 2026, told the Meldstone gave every class Flame and Frost: “Yes, each class its own pair
	# (Recommended)”, after “every class should not get scald”; the twelve pairs his too, 27 Dec 2026.)
	# (THE FIRST MELD'S LESSON still before him: it hands them over, meld_lesson.gd)
	if main != null and MeldLesson.teaches(main):
		return
	meld_words_given()


## The two words that meld, his: with the stone, or with the lesson; once a save (`meld_gave`).
func meld_words_given() -> void:
	meld_gave = "given"
	var ws: Array = meldstone_words()
	gain_word(ws[0], false)
	words[ws[1]] = int(words.get(ws[1], 0)) + 1
	say(MELD_WORDS % [str(Words.word(ws[0])["name"]).to_upper(), str(Words.word(ws[1])["name"]).to_upper()], MSG_QUEST)


# --- what is said ---

## A line of what has just happened (game.ts msg; render/fx.ts messages): up for 5 s, a long one longer to be read.
## The other of floor 13's pair, alive (pair.ts partnerOf).
func _partner_of(m):
	var want := "quill" if m.kind == "scraper" else ("scraper" if m.kind == "quill" else "")
	if want == "" or m.mgr == null:
		return null
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o != m and o.kind == want and o.pack_id == m.pack_id:
			return o
	return null


## (`secs`: how long, 0: by its length)
func say(text: String, color := Color.WHITE, secs := 0.0) -> void:
	msgs.append({"text": text, "t": 0.0, "color": color, "life": secs if secs > 0.0 else maxf(5.0, 2.5 + text.length() * 0.08)})
	# (one meant for a single line is given the room)
	if secs > 0.0:
		msgs[-1]["wide"] = true
	if msgs.size() > 5:
		msgs.pop_front()


# --- THE WARRIOR'S THREE WEAPONS (game/items.ts asWarriorWeapon; game.ts forHim, allForHim): a greatsword, battle axe or warhammer
# found, bought or won by a Warrior made his own weapon's kind of the same name tier (his words, 7 Nov 2026, 21:11: “These will
# change his current weapon drops as well.  Swords become hammers become axes.”); his weapon picked or changed, every one he wears
# and carries, and the vendors' shelves, made it. Its name, picture and kind its new kind's; its numbers, words and colour kept. ---

var _arms := {}


func for_him(it):
	# (a unique keeps its own weapon, and its moves: his pick of 12 Nov 2026, "Each keeps its weapon's moves")
	if not (it is Dictionary) or cls != "warrior" or hero == null or _arms.is_empty() or it.get("unique") != null:
		return it
	var to: Dictionary = _arms.get(str(hero.weapon), {})
	var from := ""
	for k in _arms:
		if _arms[k]["kind"] == it.get("kind"):
			from = k
	if to.is_empty() or from == "" or from == str(hero.weapon):
		return it
	var tier := maxi(0, (_arms[from]["names"] as Array).find(it.get("base", "")))
	var nb: String = to["names"][tier]
	var ob: String = it.get("base", "")
	if ob != "" and str(it["name"]).contains(ob):
		it["name"] = str(it["name"]).replace(ob, nb)
	it["base"] = nb
	it["kind"] = to["kind"]
	var key := "%s:%s" % [to["icon"], str(it["icon"]).get_slice(":", 1)]
	if pics.has(key):
		it["icon"] = key
	return it


func all_for_him() -> void:
	if cls != "warrior":
		return
	for slot in gear:
		if gear[slot] != null:
			for_him(gear[slot])
	for it in bag:
		if it != null:
			for_him(it)
	for k in shops:
		for it in shops[k]:
			for_him(it)


# --- the vendors ---

## Buy a piece off a vendor's shelf (game.ts buy): its price, into the bag; gone from the shelf.
func buy(shop: String, i: int) -> void:
	var stock: Array = shops.get(shop, [])
	if i < 0 or i >= stock.size():
		return
	var it: Dictionary = stock[i]
	var price := int(it["value"])
	if gold < price:
		say("Not enough gold", MSG_BAD)
		return
	if bag.size() >= BAG:
		say("Your bag is full", MSG_BAD)
		return
	gold -= price
	stock.remove_at(i)
	bag.append(it)
	say("Bought %s" % it["name"], RARITY_COLOR[int(it["rarity"])])
	sfx.play("coin", -4.0)


## What a piece sells for (game.ts sellValue): a quarter of its worth (TUNE.sellRate), never less than one.
func sell_value(it: Dictionary) -> int:
	return maxi(1, floori(float(it.get("value", 0)) * float(_tune.get("sellRate", 0.25))))


## Sell a piece from the bag (game.ts sell): what it sells for. The vendor keeps it for the rest of this visit, to be bought back
## for the same (`sold`, TUNE.soldKept of them; the oldest goes for good).
func sell(i: int) -> void:
	if i < 0 or i >= bag.size():
		return
	var it: Dictionary = bag[i]
	# (THREE RINGS THAT CHANGE THE HOLD: a ring sold gives back the words in it first: hold_rings.gd)
	preload("res://scripts/hold_rings.gd").on_sold(self, it)
	var n := sell_value(it)
	bag.remove_at(i)
	gold += n
	sold.append(it)
	if sold.size() > int(_tune.get("soldKept", 30)):
		sold.remove_at(0)
	say("Sold %s: +%d gold" % [it["name"], n], Color(1.0, 0.85, 0.4))
	sfx.play("coin", -4.0)


## Take back piece `i` of what was sold on this visit, for what was paid for it (game.ts buyBack). Why not, or "".
func buy_back(i: int) -> String:
	if i < 0 or i >= sold.size():
		return "No gear in this slot"
	var it: Dictionary = sold[i]
	var price := sell_value(it)
	if gold < price:
		return "Not enough gold"
	if bag.size() >= BAG:
		return "Your bag is full"
	gold -= price
	bag.append(it)
	sold.remove_at(i)
	sfx.play("coin", -4.0)
	return ""


# --- THE VENDORS' NEW STOCK (docs/gameplay/vendor_refresh.md; game.ts rollShop, defs.ts VENDORS and vendorStock). His words, 30 Nov
# 2026: “I don’t think vendor inventories are changing.  They need to get updated either every player level or every game level
# completed”; 1 Dec 2026: “Fix the vendors”; his pick, 1 Dec 2026, by pop-up: “Each new level”. The Armourer's and the Mystic's
# shelves are stocked again together as he comes into his town (the prison town, the camp or the Rim: main.gd _build) if he has
# gained a level since they were last stocked; never during a visit. Each shelf: a plain weapon of each of the vendor's kinds first
# (the Armourer's greatsword and bow, the Mystic's staff and wand), then one piece for each slot he sells, from the tables of the
# deepest floor completed, never above the hero's level (in endless mode floor 20's, the tables going no deeper), the last two from
# one floor deeper; their rarity the floor's own chances with the shelves' luck (TUNE.shopLuck), no magic find, never a unique; a
# Warrior's greatswords his own weapon's kind (for_him). Saved with the run (save.gd). Buy-back as ever. The wordsmith's draw takes
# in the hero's level too (roll_word_stock). The stranger as ever. OFF: the shelves the file has (`shops`), as before. ---
# ON at his yes, 1 Dec 2026, by pop-up, to the pictures of the shelves: “Yes, switch it on (Recommended)”; then, 2 Dec 2026:
# “id like the vendor's fix put in asap so i can play more with that function”.
static var VENDOR_REFRESH := true
## (what each vendor deals in, his plain weapons at each item level: items.json `vendors`, tools/godot_loot.ts)
var _vendors := {}
## The count of floors completed and his level when the shelves were last stocked; level 0, never stocked for this hero (a new
## hero, or a save from before the shelves were kept: stocked as he first comes into town, for where he is then).
var stocked := {"floors": 0, "level": 0}


## Are the shelves to be stocked again as he comes into town (his pick: “Each new level”)?
func restock_due() -> bool:
	return VENDOR_REFRESH and not _vendors.is_empty() and level > int(stocked.get("level", 0))


## The floor whose tables the shelves are stocked from: the deepest completed, never above his level, 1 to 20; in endless mode
## floor 20's (never above his level either).
func shelf_depth() -> int:
	var d := cleared
	if main != null and int(main.endless) > 0:
		d = 20
	return clampi(mini(d, level), 1, 20)


## A piece's rarity on a shelf from floor `d` (items.ts rollRarity with TUNE.shopLuck): the floor's own chances, magic x3, rare x2.
func _shop_rarity(d: int) -> int:
	var w: Array = _uniques.get("chances", {}).get(str(d), [100.0, 0.0, 0.0])
	var luck: Array = _tune.get("shopLuck", [1.0, 1.0])
	var w0 := float(w[0])
	var w1 := float(w[1]) * float(luck[0])
	var w2 := float(w[2]) * float(luck[1])
	var r := randf() * (w0 + w1 + w2)
	return 0 if r < w0 else (1 if r < w0 + w1 else 2)


## One piece of slot `slot` from `lists` (_lists_at), of rarity `rarity` or the nearest there is; a main-hand or off-hand piece one of
## the vendor's kinds (`kinds`). Null if the floor has none.
func _shop_piece(lists: Array, slot: String, rarity: int, kinds: Dictionary):
	var want: Array = SixArms.sold_as(cls, slot, kinds.get(slot, []))
	# (EVERY CLASS FINDS ITS OWN MORE: a weapon rolled onto a shelf that sells his kind is his own OWN_WEAPON_LEAN of the time)
	if slot == "mainhand" and OWN_WEAPON_LEAN > 0.0:
		var kind := _lean_kind(want)
		if kind != "":
			want = [kind]
	for k in [rarity, rarity - 1, rarity - 2, rarity + 1, rarity + 2]:
		if k < 0 or k > 2:
			continue
		var fit: Array = (lists[k] as Array).filter(func(it): return str(it["slot"]) == slot and (want.is_empty() or want.has(str(it["kind"]))))
		if not fit.is_empty():
			return fit.pick_random().duplicate(true)
	return null


## Both shelves stocked anew for where he is (game.ts rollShop): what was on them and not bought is gone.
func roll_shops() -> void:
	var d := shelf_depth()
	var deeper := mini(20, d + 1)
	var lists := {d: _lists_at(d)}
	if deeper != d:
		lists[deeper] = _lists_at(deeper)
	for id in ["armourer", "mystic"]:
		# (THE NEW CLASSES' OWN WEAPONS: a Tinkerer's or a Brawler's armourer, a Warlock's mystic, as the game stocks them for him: his
		# weapon's plain one after the vendor's own, in the place of the first rolled main hand: tools/godot_loot.ts `classes`)
		var v: Dictionary = (_vendors[id].get("classes", {}) as Dictionary).get(cls, _vendors[id])
		var stock: Array = []
		for w in v["weapons"]:
			stock.append(for_him((_vendors["plain"][w] as Array)[d - 1].duplicate(true)))
		var slots: Array = v["slots"]
		for i in slots.size():
			var at := deeper if i >= slots.size() - 2 else d
			var it = _shop_piece(lists[at], str(slots[i]), _shop_rarity(at), v["kinds"])
			if it != null:
				stock.append(for_him(it))
		shops[id] = stock
	stocked = {"floors": cleared, "level": level}


# --- THE WORDSMITH'S TRADE IN WORDS (game.ts rollShop's lot of words, wordPrice, wordSellValue, buyWord, sellWord, buyBackWord;
# defs.ts TUNE.wordStock and the rest): on each coming into town, his shelf: TUNE.wordStock words, no two the same, drawn from the
# words found at the depth of the floor he has come from (types.ts wordsAt) by a lot of their own, the game's own sequence for the
# game's seed (the one the floors were taken with), so that the same run at the same point has the same shelf. One costs
# TUNE.wordPrice gold for each floor cleared so far (never less than one floor's worth); he pays TUNE.wordSellRate of that for a
# spare word, and keeps the last TUNE.wordsSoldKept sold to him on this visit to be had back for what he paid. ---

## (the game's seed the floors were taken with: tools/godot_export.ts 1 <depth>)
const GAME_SEED := 1
## (the game's own refusal while his ring is dark: game.ts DARK_RING)
const DARK_RING := "The runes are dark"
## His shelf on this visit: a word, or null where one has been bought (its place stays, "SOLD"). What he has been sold, oldest first.
var word_stock: Array = []
var words_sold: Array = []


## Math.imul: the low 32 bits of a x b, as a signed number (the halves kept apart, so that nothing overflows).
static func imul(a: int, b: int) -> int:
	a &= 0xffffffff
	b &= 0xffffffff
	var lo := (a & 0xffff) * (b & 0xffff)
	var mid := (((a >> 16) * (b & 0xffff) + (a & 0xffff) * (b >> 16)) & 0xffff) << 16
	var r := (lo + mid) & 0xffffffff
	return r - 0x100000000 if r >= 0x80000000 else r


## The game's RNG (engine/rng.ts, mulberry32): `s` its state; the next float in [0, 1).
static func mulberry(st: Array) -> float:
	st[0] = (int(st[0]) + 0x6d2b79f5) & 0xffffffff
	var t: int = st[0]
	t = imul(t ^ (t >> 15), t | 1) & 0xffffffff
	t = (t ^ ((t + (imul(t ^ (t >> 7), t | 61) & 0xffffffff)) & 0xffffffff)) & 0xffffffff
	return float((t ^ (t >> 14)) & 0xffffffff) / 4294967296.0


## His shelf for this visit, he having come from floor `depth` (game.ts rollShop): and nobody has anything of his yet.
func roll_word_stock(depth: int) -> void:
	# (THE VENDORS' NEW STOCK, VENDOR_REFRESH on, his pick “Each new level”: his level in the draw too, so that a new level brings new
	# words; at level 1 the draw as before)
	var lv := (level - 1) * 15485863 if VENDOR_REFRESH else 0
	var st := [((imul(GAME_SEED, 69069) ^ (depth * 7919 + cleared * 104729 + lv + 0x57a1)) & 0xffffffff)]
	if st[0] == 0:
		st[0] = 0x9e3779b9
	# (THE WORDSMITH'S SHELF BY THE FLOOR'S OWN LIST, SHELF_BY_FLOOR: the launch audit of 13 Dec 2026 found it drawn from floor
	# 10's list from floor 11 on, so the city's five and the High City's seven were never on it, where DESIGN_NOTES says the city's
	# words are "what the wordsmith sells" from floor 11. ON: the floor's own list (words_found_at, 1 to 20), less what only an
	# endless level or the Glass Queen gives (ENDLESS_DROPS, QUEEN_ONLY). OFF: floor 10's list from floor 11 on, as before.)
	var pool: Array
	if SHELF_BY_FLOOR:
		pool = (words_found_at(depth) as Array).filter(func(w): return not ENDLESS_DROPS.has(str(w)) and not QUEEN_ONLY.has(str(w)))
	else:
		pool = (_words["at"].get(str(clampi(depth, 1, 10)), [_words["first"]]) as Array).duplicate()
	# (THE WORDS THE PAID HEROES UNLOCK: an owner's heroes' words on the shelf too, class_words.gd)
	pool = ClassWords.stock_pool(self, pool)
	# (HEXING THE WARLOCK'S ALONE, class_words.gd OWNERS_ONLY: not on a non-owner's shelf)
	pool = pool.filter(func(w): return not ClassWords.withheld(w))
	# (LEVELS 1 TO 5: damage words alone, as what falls: DAMAGE_WORDS; no hero's own word, no Swift)
	if early_level():
		pool = DAMAGE_WORDS.duplicate()
	word_stock = []
	while word_stock.size() < int(_tune["wordStock"]) and not pool.is_empty():
		var hi := pool.size() - 1
		var k := int(floorf(mulberry(st) * (hi + 1)))
		word_stock.append(pool[k])
		pool.remove_at(k)
	words_sold = []
	# (and what was sold to the vendors is theirs for good once he has gone: game.ts `sold`, a visit's)
	sold = []
	# (and the stranger has thrown nothing for him yet on this visit: game.ts rollShop, `won`)
	won = -1


## What one of his words costs on this visit (game.ts wordPrice).
func word_price() -> int:
	return int(_tune["wordPrice"]) * maxi(1, cleared)


## What he pays for a word (game.ts wordSellValue).
func word_sell_value() -> int:
	return maxi(1, floori(word_price() * float(_tune["wordSellRate"])))


## The word in place `i` of his shelf bought: it joins his spare words. "" or why not, in the game's own words.
func buy_word(i: int) -> String:
	if not ring_lit:
		return DARK_RING
	if i < 0 or i >= word_stock.size() or word_stock[i] == null:
		return "Sold"
	var price := word_price()
	if gold < price:
		return "Not enough gold"
	var w: String = word_stock[i]
	gold -= price
	words[w] = int(words.get(w, 0)) + 1
	word_stock[i] = null
	sfx.play("word")
	return ""


## A spare word sold him: he keeps it for the rest of this visit (the oldest of more than he keeps goes for good).
func sell_word(w: String) -> String:
	if not ring_lit:
		return DARK_RING
	if int(words.get(w, 0)) <= 0:
		return "You have no spare word of this kind"
	words[w] = int(words[w]) - 1
	gold += word_sell_value()
	words_sold.append(w)
	if words_sold.size() > int(_tune["wordsSoldKept"]):
		words_sold.remove_at(0)
	sfx.play("gold")
	return ""


## Word `i` of those sold him on this visit taken back, for what he paid for it.
func buy_back_word(i: int) -> String:
	if not ring_lit:
		return DARK_RING
	if i < 0 or i >= words_sold.size():
		return "No gear in this slot"
	var price := word_sell_value()
	if gold < price:
		return "Not enough gold"
	var w: String = words_sold[i]
	gold -= price
	words[w] = int(words.get(w, 0)) + 1
	words_sold.remove_at(i)
	sfx.play("word")
	return ""


## (render.ts labels) The names of the pieces lying about, the lowest on the screen first, each moved up 8 game pixels at a
## time (at most 12 times) while it would lie over one already placed.
func _lay_tags() -> void:
	var tags: Array = []
	for d in _drops:
		if d.has("tag") and is_instance_valid(d["tag"]) and is_instance_valid(d["node"]):
			tags.append(d)
	if tags.size() < 2:
		for d in tags:
			d["tag"].position.y = 0.0
		return
	tags.sort_custom(func(a, b): return a["node"].position.y > b["node"].position.y)
	var placed: Array = []
	for d in tags:
		var tag: Node2D = d["tag"]
		var at: Vector2 = d["node"].position / 2.0
		var w := _Tag.PF.width(tag.text, "small") + 4.0
		var x := roundf(at.x - w / 2.0)
		var y0 := roundf(at.y - 20.0)
		var y := y0
		for tries in 12:
			var hit := false
			for p in placed:
				if absf(p.y - y) < 8.0 and x < p.x + p.z and p.x < x + w:
					hit = true
					break
			if not hit:
				break
			y -= 8.0
		placed.append(Vector3(x, y, w))
		tag.position.y = (y - y0) * 2.0


## A piece's name over it as it lies on the floor (render.ts labels): in the small letters on a dark strip, 20 game pixels up,
## in its rarity's colour, over the dark.
class _Tag extends Node2D:
	const PF := preload("res://scripts/pixel_font.gd")
	var text := ""
	var color := Color.WHITE
	## (how high over the floor point it hangs, game pixels: a piece's 20, a royal's card's 14)
	var up := 20.0

	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var t := text if text.length() <= 30 else text.substr(0, 29) + "."
		var w := PF.width(t, "small") + 4.0
		var x := roundf(-w / 2.0)
		var y := -up
		draw_rect(Rect2(x, y - 1.0, w, 7.0), Color(Color("#07050a"), 0.78))
		PF.draw(self, t, x + 2.0, y, color, {"font": "small"})


## A WORD LYING ON THE FLOOR (render.ts: the drops, and drawWordDrops): its rune stone, hopping up as it lands (9 game
## pixels over 0.4 s) and bobbing where it hangs; over everything, a shaft of its own light 50 tall that grows in 0.35 s
## and flickers, and its name on a plate above it, in its colour, that can be read from across the room.
class _WordDrop extends Node2D:
	var sheet: Texture2D
	var src := Rect2()
	var anchor := Vector2.ZERO
	var color := Color.WHITE
	var title := ""
	var phase := 0.0
	var age := 0.0
	var clock := 0.0
	var _light

	func _ready() -> void:
		_light = _WordLight.new()
		_light.drop = self
		_light.z_index = 60
		add_child(_light)

	func _process(dt: float) -> void:
		age += dt
		clock += dt
		queue_redraw()
		_light.queue_redraw()

	func _draw() -> void:
		var pop := sin(age / 0.4 * PI) * 9.0 if age < 0.4 else 0.0
		var bob := sin(clock * 4.0 + phase) * 1.5 + 3.0
		draw_texture_rect_region(sheet, Rect2(-anchor + Vector2(0, roundf(-(pop + bob) * 2.0)), src.size), src)


## (the shaft of light a word on the floor stands in, and its name on its plate: over everything, in game pixels)
class _WordLight extends Node2D:
	const PF := preload("res://scripts/pixel_font.gd")
	var drop

	func _draw() -> void:
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		var grow := minf(1.0, maxf(0.0, drop.age) / 0.35)
		var t: float = drop.clock + drop.phase
		var i := 0.0
		while i < 50.0 * grow:
			var k := 1.0 - i / 50.0
			draw_rect(Rect2(-3, -8 - i, 7, 2), Color(drop.color, 0.32 * k * (0.8 + 0.2 * sin(t * 9.0 + i * 0.4))))
			draw_rect(Rect2(0, -8 - i, 1, 2), Color(1, 1, 1, 0.55 * k))
			i += 2.0
		var tw: float = PF.width(drop.title)
		var px := -floorf(tw / 2.0) - 4.0
		var py := -42.0 + roundf(sin(drop.clock * 3.0 + drop.phase) * 1.5) - roundf((1.0 - grow) * 8.0)
		draw_rect(Rect2(px, py, tw + 8.0, 13.0), drop.color)
		draw_rect(Rect2(px + 1.0, py + 1.0, tw + 6.0, 11.0), Color("#1b1622"))
		PF.draw(self, drop.title, px + 4.0, py + 3.0, drop.color)


## ONE OF THE GAME'S OWN PICTURES OF A FILM (assets/fx: tools/godot_fx.ts; perils.gd holds the sheets), stood among the figures:
## the Meldstone's (here), the town's gate's (town.gd).
class _FilmPic extends Node2D:
	const Perils := preload("res://scripts/perils.gd")
	var _s := Sprite2D.new()

	func _init() -> void:
		_s.centered = false
		_s.region_enabled = true
		add_child(_s)

	## Picture `i` of the film `name` (its `stand` layer), its floor point at `at` (picture pixels), sorted at depth `d`, drawn
	## `up` picture pixels over it, `scale` times its size about that point (render.ts stand), `alpha` as strong. False, and
	## hidden, where the film or the picture is not there.
	func put(name: String, i: int, at: Vector2, d: float, up := 0.0, scale := 1.0, alpha := 1.0) -> bool:
		var F = Perils._fx.get("films", {}).get(name)
		var L: Array = F["layers"].get("stand", []) if F != null else []
		visible = i >= 0 and i < L.size() and int(L[i]) >= 0 and alpha > 0.0
		if not visible:
			return false
		var q: Array = Perils._fx["pics"][int(L[i])]
		position = Vector2(at.x, d * 16.0)
		Ink.wear(_s, Perils._sheet(int(q[0])))
		_s.region_rect = Rect2(q[1], q[2], q[3], q[4])
		_s.offset = Vector2(q[5], q[6])
		_s.position = Vector2(0.0, at.y - up - d * 16.0)
		_s.scale = Vector2(scale, scale)
		_s.modulate.a = alpha
		return true


# --- THE STRANGER'S GAMBLE (ui/trades.ts gambleSide; game.ts gambleKinds, gamblePrice, gamble; defs.ts TUNE.gambleMult,
# gambleOdds): the kinds of piece he throws for (tools/godot_loot.ts `gamble`), a throw for one costing so many times a plain
# piece of that kind at the vendors' as he comes up from his floor; paid, a piece of that kind: plain most often, magic
# sometimes, now and then rare (the game's own odds), one the game itself rolled for that kind, quality and floor. (Its very
# rare unique, gambleOdds.unique: the uniques are not in the Godot version.) ---

var _gamble := {}
## (the stranger's pieces at the floor he came up from, read when he throws: gamble/<d>.json; `_gamble_at` that floor)
var _gamble_held: Array = []
var _gamble_at := -1
## (where in the bag the piece the last throw brought lies; -1: nothing thrown for on this visit)
var won := -1


func gamble_kinds() -> Array:
	# (ONE WEAPON IN EACH HAND: what he finds for either hand by its own name and picture; his off hand's one throw: heroes/six_arms.gd)
	if SixArms.OFF.has(cls) and SixArms.Six.on():
		if _thrown_for != cls:
			_thrown = SixArms.thrown_for(cls, _gamble.get("kinds", []))
			_thrown_for = cls
		return _thrown
	return _gamble.get("kinds", [])


var _thrown: Array = []
var _thrown_for := ""
## Which of the stranger's own kinds throw `k` is for: one of them, where several are one to him.
func _thrown_of(k: int) -> int:
	var of: Array = gamble_kinds()[k].get("of", [k]) if k >= 0 and k < gamble_kinds().size() else [k]
	return int(of[0] if of.size() == 1 else of.pick_random())


## (the floor he came up from: game.ts `power`, his depth while he is in town)
func _town_power() -> int:
	# (ENDLESS MODE: once its levels are open to him, what the vendors have grows on with the one he has reached: game.ts power)
	if main != null and int(main.endless) > 0:
		return 20
	return clampi(int(main.last_floor) if main != null else 1, 1, 20)


func _gamble_pieces() -> Array:
	var d := _town_power()
	if d != _gamble_at:
		_gamble_held = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/gamble/%d.json" % d))
		_gamble_at = d
		if SixArms.OFF.has(cls) and SixArms.Six.on():
			SixArms.turn(_gamble_held, cls)
	return _gamble_held


func gamble_price(k: int) -> int:
	var row: Array = _gamble["price"][str(_town_power())]
	k = _thrown_of(k)
	# (GOLD SINKS, THE STRANGER DEARER: gold_sinks.json gamble.mult times today's, the switch on)
	return roundi(float(row[k]) * GoldSinks.gamble_mult()) if k >= 0 and k < row.size() else 0


## Why a throw for kind `k` cannot be made just now, or "" (ui/trades.ts problem).
func gamble_problem(k: int) -> String:
	if gold < gamble_price(k):
		return "Not enough gold"
	if bag.size() >= BAG:
		return "Your bag is full"
	return ""


## A throw for kind `k`: "" or why not, in the game's own words.
func gamble(k: int) -> String:
	if k < 0 or k >= gamble_kinds().size():
		return "No gear in this slot"
	var price := gamble_price(k)
	if gold < price:
		return "Not enough gold"
	if bag.size() >= BAG:
		return "Your bag is full"
	var odds: Dictionary = _tune["gambleOdds"]
	var roll := randf()
	var rarity := 2 if roll < float(odds["rare"]) else (1 if roll < float(odds["rare"]) + float(odds["magic"]) else 0)
	# (GOLD SINKS, THE STRANGER DEARER with gamble.noPlain: never a plain piece; what would have been plain is magic)
	if rarity == 0 and GoldSinks.no_plain():
		rarity = 1
	var pool: Array = _gamble_pieces()[_thrown_of(k)][rarity]
	# (UNIQUE ITEMS: his "very low chance to give a unique", TUNE.gambleOdds.unique: one of the pool's of the kind gambled for, if
	# there is one for him; a dice of its own)
	var kind: Dictionary = gamble_kinds()[k]
	var unique = null
	if not _uniques.is_empty() and randf() < float(odds.get("unique", 0.0)):
		unique = make_pool_unique(str(kind["slot"]), str(kind.get("weapon", "")) if kind["slot"] == "mainhand" and kind.get("weapon") != null else "")
	var it: Dictionary = unique if unique != null else for_him(pool[randi() % pool.size()].duplicate(true))
	gold -= price
	bag.append(it)
	won = bag.size() - 1
	sfx.play("rare" if rarity >= 2 or unique != null else "buy")
	return ""


# --- THE STASH (ui/town.ts stashSide; game.ts stashItem, unstashItem; defs.ts TUNE.stashSize): pieces put away out of the bag
# and taken out again, TUNE.stashSize places. In the game it outlasts the character (meta.stash); the Godot version keeps no
# saved game yet, so here it lasts as long as the game is open. ---

var stash: Array = []


func stash_item(i: int) -> String:
	if i < 0 or i >= bag.size():
		return "No gear in this slot"
	var free := stash.find(null)
	if free < 0:
		return "Your stash is full"
	stash[free] = bag[i]
	bag.remove_at(i)
	sfx.play("equip")
	return ""


func unstash_item(i: int) -> String:
	if i < 0 or i >= stash.size() or stash[i] == null:
		return "No gear in this slot"
	if bag.size() >= BAG:
		return "Your bag is full"
	# (ONE WEAPON IN EACH HAND: the stash is everybody's, so what comes out of it is his own kind: heroes/six_arms.gd)
	SixArms.handed(stash[i], cls)
	bag.append(stash[i])
	stash[i] = null
	sfx.play("equip")
	return ""


# --- THE LEXICON'S SHELF (ui/lexicon.ts lexiconSide; game.ts keepCost, depositWord, withdrawWord): a spare word kept in the book,
# for gold, for his next character: TUNE.keepCost, doubled for each word kept there already; taken out again for nothing. Like
# the stash, the game keeps it past the character (meta.lexicon); here, as long as the game is open. ---

## (how many of each word are kept in the book)
var lexicon := {}


func keep_cost() -> int:
	var kept := 0
	for w in lexicon:
		kept += int(lexicon[w])
	return int(_tune["keepCost"]) * int(pow(2, mini(20, kept)))


func deposit_word(w: String) -> String:
	if int(words.get(w, 0)) <= 0:
		return "You have no spare word of this kind"
	if Words.is_meld(w):
		return "The Lexicon cannot keep a melded word"
	if Words.is_rank(w):
		return "The Lexicon cannot keep a Rank II word"
	var cost := keep_cost()
	if gold < cost:
		return "Needs %d gold" % cost
	gold -= cost
	words[w] = int(words[w]) - 1
	lexicon[w] = int(lexicon.get(w, 0)) + 1
	sfx.play("word")
	return ""


func withdraw_word(w: String) -> String:
	# (another hero's, kept there: no word before the wordsmith's first)
	if not ring_lit:
		return _words["dark"]
	if int(lexicon.get(w, 0)) <= 0:
		return "The Lexicon holds no such word"
	lexicon[w] = int(lexicon[w]) - 1
	if int(lexicon[w]) <= 0:
		lexicon.erase(w)
	words[w] = int(words.get(w, 0)) + 1
	_know(w)["found"] = true
	sfx.play("word")
	return ""



# =====================================================================================================================
# THE ROYAL CARDS (game/royal_cards.ts; act3/royal_cards.gd): a royal's card dropped, taken, and hands handed in to the stranger.

const RoyalCards := preload("res://scripts/act3/royal_cards.gd")


## ONE CARD A PACK (his words, 23 Nov 2026: “we want the royal card to only drop one card per pack of monsters”): a pack a royal
## touched drops its one card as the last of it falls, not one from each. Off: one from each, as the browser game.
static var ROYAL_ONE_A_PACK := true


## Whether `m` is the last of its pack a royal touched still standing (one alone is its own pack).
func _last_of_pack(m) -> bool:
	if int(m.pack_id) < 0 or main == null or main._monsters == null:
		return true
	for o in main._monsters.list:
		if is_instance_valid(o) and o != m and not o.dead and int(o.pack_id) == int(m.pack_id) and str(o.royal) == str(m.royal):
			return false
	return true


## Whether this floor's packs may be touched by the royals: a floor of the High City (royalFloor).
func royal_floor() -> bool:
	if map == null or main == null or main.is_home(main.place):
		return false
	# (ENDLESS ANY LEVEL: an endless level of any floor may have royals' packs: main.gd royal_packs)
	return (int(map.depth) >= 16 and int(map.depth) <= 20) or bool(main.get("in_endless")) or main.Warps.here == "crown"


## A royal's card lying face up where a touched one died (render.ts: the card, popping up as it lands; named in its royal's colour,
## render/royal_cards.ts royalLabelColor).
func _card(at: Vector2, r: String) -> void:
	if main != null and main.daily != null:
		return
	if not pics.has("card:" + r):
		return
	var p := _scatter(at)
	_drop("card", p, "card:" + r, {"royal": r})
	var d: Dictionary = _drops[-1]
	var tag := _Tag.new()
	tag.text = "The %s's card" % royal["names"][r]["one"]
	tag.color = Color(royal["label"][r])
	tag.up = 14.0
	tag.z_index = 60
	d["node"].add_child(tag)
	d["tag"] = tag
	var pop := _CardPop.new()
	pop.pic = d["node"].get_child(0)
	d["node"].add_child(pop)


## (the card hopping up as it lands, 9 game pixels over 0.4 s: render.ts `pop`)
class _CardPop extends Node:
	var pic: Sprite2D
	var age := 0.0
	var base := 0.0

	func _ready() -> void:
		base = pic.position.y

	func _process(dt: float) -> void:
		age += dt
		var pop := sin(age / 0.4 * PI) * 9.0 if age < 0.4 else 0.0
		pic.position.y = base - roundf(pop) * 2.0
		if age >= 0.4:
			set_process(false)


## A royal's card walked over: his for good, for the stranger's hands (game.ts updateDrops, `card`).
func _card_taken(r: String, at: Vector2) -> void:
	cards[r] = int(cards.get(r, 0)) + 1
	if main != null and main.fx != null:
		main.fx.event({"t": "cardGot", "royal": r, "x": at.x, "y": at.y})
		main.fx.event({"t": "text", "x": hero.world.x, "y": hero.world.y, "text": "THE %s'S CARD" % str(royal["names"][r]["one"]).to_upper(), "color": "#e8dcc0"})
	sfx.play("word", linear_to_db(0.6))
	# (a player's first: shown large, and the way to the stranger: royal_lesson.gd)
	if main != null and main.get("royal_lesson") != null:
		main.royal_lesson.take(r)


## Every hand his cards make, best first (handsFrom).
func hands() -> Array:
	return RoyalCards.hands_from(cards)


## Why hand `h` cannot be handed in just now, or "" (ui/royal_cards.ts problem).
func hand_problem(h: Dictionary) -> String:
	var n: int = RoyalCards.hand_pays(h)["n"]
	var free := BAG - bag.size()
	if free < n:
		return "Your bag is full" if n == 1 else "Your bag needs %d free places" % n
	return ""


## The level the pieces of hand `h` are made for.
func hand_level(h: Dictionary) -> int:
	return clampi(_town_power() + int(RoyalCards.hand_pays(h)["plus"]), 1, 25)


## THE ROYAL CARDS (game.ts handInCards): hand `h` in to the stranger, in town: its cards are his no more, and what it pays is in his
## bag: so many pieces of that rarity (rolled by the game's own rollItem: items.json royal.pieces), so many levels over what the
## stranger throws for. "" if it was handed in; else why not.
func hand_in(h: Dictionary) -> String:
	if main == null or not main.is_home(main.place):
		return "Only in town"
	if not RoyalCards.can_make(cards, h):
		return "You do not hold that hand"
	var pays := RoyalCards.hand_pays(h)
	var n: int = pays["n"]
	if BAG - bag.size() < n:
		return "Your bag is full" if n == 1 else "Your bag needs %d free places" % n
	for r in RoyalCards.hand_cards(h):
		cards[r] = int(cards.get(r, 0)) - 1
	for r in RoyalCards.ROYALS:
		if int(cards.get(r, 0)) <= 0:
			cards.erase(r)
	won_hand = []
	var lv := hand_level(h)
	var pool: Array = royal["pieces"][str(lv)][str(int(pays["rarity"]))]
	for k in n:
		var it: Dictionary = pool[randi() % pool.size()].duplicate(true)
		bag.append(it)
		won_hand.append(bag.size() - 1)
	sfx.play("rare" if int(pays["rarity"]) >= 2 else "buy")
	return ""
