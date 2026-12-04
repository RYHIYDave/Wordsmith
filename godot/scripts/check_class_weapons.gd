## CHECKS: THE NEW CLASSES' OWN WEAPONS IN THE DROPS (his words, 4 Dec 2026: “Are all the weapon types in the game cause I've never
## seen a wrench”; asked whether wrenches, tomes and wraps should drop like the other weapons: “Yes obviously”), `--only=classweapons
## --shots=<dir>`, in town. The pools (tools/godot_loot.ts) were a Warrior's: greatswords, bows, staves and wands only. Now:
##   1. every floor's weapons (as many as the Warrior's pools rolled) split evenly among the seven kinds, the greatsword, bow, staff,
##      wand, the Tinkerer's wrench, the Warlock's demonic tome and the Brawler's wraps; none a unique; each name tier only where its
##      item level allows it (Steel, Chained, Studded from 5; War, Pact, War from 10);
##   2. their numbers in line with the others' at the same floor, tier and level: the wraps' damage the greatsword's, the tome's
##      damage and critical chance the wand's, the wrench's damage a second within a tenth of the wand's; each one's price before its
##      properties (`vbase`) the greatsword's of the same tier and level;
##   3. the drops themselves (loot.gd roll_gear, at floors 1, 5, 10, 15, 20, from an ordinary monster, a better one, a hoard, a boss):
##      every kind of weapon on every one of those floors, the three at every rarity, each within 0.7 to 1.4 times the mean of the
##      seven (the greatsword too), and weapons still 15 to 21 in 100 of all drops;
##   4. the starters and the uniques as they were: the six heroes' first weapons' numbers and pictures, the eighteen uniques that are
##      a wrench, a tome or wraps, and the unique skins' ids (skins.gd OF_UNIQUE) all uniques still;
##   5. a Warrior may wear one, as he may a bow (no hero is kept from any weapon), and it stays what it is (his greatswords alone
##      become his axe or hammer: loot.gd for_him);
##   6. a Warrior's own weapon (his greatswords made his greatsword, battle axe or warhammer: for_him) drops for him, on floor 10, about
##      as often whichever he holds, and as often as any hero's own;
##   7. the vendors (roll_shops, 400 restocks at level 10 for a Warrior, a Tinkerer, a Brawler, a Warlock): ten pieces a shelf, the
##      rolled main hands each kind within 10% of an even share (the armourer's greatsword, bow, wrench, wraps; the mystic's staff, wand,
##      tome), the plain weapons the game's for him (his own weapon's after the vendor's own, CLASS_WEAPON_VENDOR);
##   8. the stranger: his 17 kinds in order, the three after the other weapons at the same price, 60 throws for each giving that kind;
##      the knight-captain's weapon (act3/quest1620.gd captain_reward) of the kind in his hand, for each of the nine;
##   EVERY CLASS FINDS ITS OWN MORE (his pick, 4 Dec 2026, loot.gd OWN_WEAPON_LEAN): 3 is with it off (the pools even); with it on, for
##      each of the six classes at floors 1, 10, 20 his own kind 10 to 13% of drops, each other kind 0.6 to 1.8% (CLASSWEAPONS TABLE);
##      6 a Warrior's over 9%; 7 a vendor's rolled weapons his own 62.5% where the vendor sells it, the rest even;
##   9. five stills: the gear screen with one of each in the bag, each one's card in turn (a finger's tap on it); the stranger with the
##      wrench picked; the armourer's shelf for a Tinkerer.
## A line a step (CLASSWEAPONS nn).
extends RefCounted

const Skins := preload("res://scripts/skins.gd")


class FakeMap:
	var depth := 1


var M
var n := 0
var bad: Array = []
var dir := ""
var L

const OWN := ["Wrench", "Demonic Tome", "Brawler's Wraps"]
const OTHERS := ["Bow", "Staff", "Wand"]
const ALL := ["Greatsword", "Bow", "Staff", "Wand", "Wrench", "Demonic Tome", "Brawler's Wraps"]
const TIERS := {
	"Wrench": ["Iron Wrench", "Steel Wrench", "War Wrench"],
	"Demonic Tome": ["Demonic Tome", "Chained Tome", "Pact Tome"],
	"Brawler's Wraps": ["Brawler's Wraps", "Studded Wraps", "War Wraps"],
	"Greatsword": ["Iron Greatsword", "Steel Greatsword", "War Greatsword"],
	"Wand": ["Twig Wand", "Carved Wand", "Runed Wand"],
	"Bow": ["Short Bow", "Hunting Bow", "Horn Bow"],
}
const TIER_FROM := [1, 5, 10]
## (the six heroes' first weapons as they were before: name, kind, hands, speed, damage, what else, picture)
const STARTERS := {
	"warrior": ["Iron Greatsword", "Greatsword", 2, 1.05, [["dmgMin", 7], ["dmgMax", 11]], "greatsword:0"],
	"ranger": ["Short Bow", "Bow", 2, 1.4, [["dmgMin", 4], ["dmgMax", 6]], "bow:0"],
	"mage": ["Walking Staff", "Staff", 2, 1.0, [["dmgMin", 7], ["dmgMax", 11], ["maxMana", 10]], "staff:0"],
	"warlock": ["Demonic Tome", "Demonic Tome", 1, 1.5, [["dmgMin", 4], ["dmgMax", 6], ["critChance", 2]], "tome:0"],
	"tinkerer": ["Iron Wrench", "Wrench", 1, 1.3, [["dmgMin", 4], ["dmgMax", 7]], "wrench:0"],
	"brawler": ["Brawler's Wraps", "Brawler's Wraps", 2, 1.05, [["dmgMin", 7], ["dmgMax", 11]], "wraps:0"],
}
## (the eighteen uniques that are one of the three, as they were: id, its weapon, its name)
const UNIQUES := [
	["secondwhistle", "wrench", "The Second Whistle"], ["stickywrench", "wrench", "Tarwrench"], ["foremanswrench", "wrench", "The Foreman's Wrench"],
	["borrowedspanner", "wrench", "The Borrowed Spanner"], ["rustywrench", "wrench", "Rusty Wrench"], ["goldplatedwrench", "wrench", "Gold-Plated Wrench"],
	["ledgerofdebts", "tome", "The Ledger of Debts"], ["restlesstome", "tome", "The Restless Tome"], ["burningverse", "tome", "The Burning Verse"],
	["hornbook", "tome", "The Hornbook"], ["pennydreadful", "tome", "The Penny Dreadful"], ["bloodstainedprimer", "tome", "Bloodstained Primer"],
	["lastround", "wraps", "The Last Round"], ["fourthglobe", "wraps", "The Fourth Globe"], ["winningstreak", "wraps", "Hot Streak"],
	["tapedknuckles", "wraps", "Taped Knuckles"], ["butcherswraps", "wraps", "Butcher's Wraps"], ["brassknuckles", "wraps", "Brass Knuckles"],
]


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("CLASSWEAPONS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _floor(d: int) -> Dictionary:
	return JSON.parse_string(FileAccess.get_file_as_string(L.DIR + "/depth/%d.json" % d))


func _tier(it: Dictionary) -> int:
	return (TIERS.get(str(it["kind"]), []) as Array).find(str(it["base"]))


func _imod(it: Dictionary, stat: String) -> float:
	for m in it["imods"]:
		if str(m[0]) == stat:
			return float(m[1])
	return 0.0


func _dps(it: Dictionary) -> float:
	return (_imod(it, "dmgMin") + _imod(it, "dmgMax")) * 0.5 * float(it["aps"])


## The first piece of `kind` on the floor `f` of tier `t` and item level `lv`, or {}.
func _like(f: Dictionary, kind: String, t: int, lv: int) -> Dictionary:
	for q in f:
		for it in f[q]:
			if str(it["kind"]) == kind and _tier(it) == t and int(it["ilvl"]) == lv:
				return it
	return {}


func run(main, _hero, out: String) -> void:
	M = main
	dir = out
	await M.go_to("town", "gate")
	await M._wait(0.5)
	L = M.loot
	# --- 1 and 2: THE POOLS OF EVERY FLOOR
	var counts_ok := true
	var counts_said := ""
	var tiers_ok := true
	var tiers_said := ""
	var cmp := {"Wrench": 0, "Demonic Tome": 0, "Brawler's Wraps": 0}
	var nums_ok := true
	var nums_said: Array = []
	var near := {}
	var weapons_by_floor := {}
	for d in range(1, 21):
		var f := _floor(d)
		var by := {}
		for q in f:
			for it in f[q]:
				if it["weapon"]:
					by[str(it["kind"])] = int(by.get(str(it["kind"]), 0)) + 1
		var tot := 0
		for k in ALL:
			tot += int(by.get(k, 0))
		for k in ALL:
			if absf(float(by.get(k, 0)) - tot / 7.0) > 3.0:
				counts_ok = false
				counts_said += " floor %d %s %d of %d;" % [d, k, int(by.get(k, 0)), tot]
		if tot < 100 or tot > 130:
			counts_ok = false
			counts_said += " floor %d %d weapons;" % [d, tot]
		for q in f:
			var inq := ALL.map(func(k): return (f[q] as Array).filter(func(it): return str(it["kind"]) == k).size())
			if inq.max() - inq.min() > 1:
				counts_ok = false
				counts_said += " floor %d pool %s %s;" % [d, q, inq]
		weapons_by_floor[d] = tot
		if d in [1, 10, 20]:
			near[d] = "%d weapons: %s" % [tot, ", ".join(PackedStringArray(ALL.map(func(k): return "%s %d" % [k, int(by.get(k, 0))])))]
		for q in f:
			for it in f[q]:
				if not OWN.has(str(it["kind"])):
					continue
				var t := _tier(it)
				if t < 0 or int(it["ilvl"]) < TIER_FROM[t] or int(it["rarity"]) > 2 or it.get("unique") != null or str(it["slot"]) != "mainhand":
					tiers_ok = false
					tiers_said += " %s (%s, level %d, rarity %d);" % [it["name"], it["base"], int(it["ilvl"]), int(it["rarity"])]
				var lv := int(it["ilvl"])
				var gs := _like(f, "Greatsword", t, lv)
				var wd := _like(f, "Wand", t, lv)
				match str(it["kind"]):
					"Brawler's Wraps":
						if not gs.is_empty():
							cmp["Brawler's Wraps"] += 1
							if _imod(it, "dmgMin") != _imod(gs, "dmgMin") or _imod(it, "dmgMax") != _imod(gs, "dmgMax") or int(it["hands"]) != 2 or float(it["aps"]) != float(gs["aps"]):
								nums_ok = false
								nums_said.append("%s %s vs %s %s" % [it["base"], it["imods"], gs["base"], gs["imods"]])
					"Demonic Tome":
						if not wd.is_empty():
							cmp["Demonic Tome"] += 1
							if it["imods"] != wd["imods"] or int(it["hands"]) != 1 or float(it["aps"]) != float(wd["aps"]):
								nums_ok = false
								nums_said.append("%s %s vs %s %s" % [it["base"], it["imods"], wd["base"], wd["imods"]])
					"Wrench":
						if not wd.is_empty():
							cmp["Wrench"] += 1
							if absf(_dps(it) / _dps(wd) - 1.0) > 0.1 or int(it["hands"]) != 1:
								nums_ok = false
								nums_said.append("%s %.1f a second vs %s %.1f" % [it["base"], _dps(it), wd["base"], _dps(wd)])
				# (its price before its colour and properties, worked back from a rounded price: within 2%)
				if not gs.is_empty() and absf(float(it["vbase"]) / float(gs["vbase"]) - 1.0) > 0.02:
					nums_ok = false
					nums_said.append("%s worth %s vs %s %s" % [it["base"], it["vbase"], gs["base"], gs["vbase"]])
	_line(counts_ok, "every floor 1 to 20: its weapons (100 to 130 of its 640 pieces, as the Warrior's pools rolled them) split evenly among the seven kinds, each within 3 of a seventh, each pool's within 1 of each other; floor 1 %s; floor 10 %s; floor 20 %s%s" % [near[1], near[10], near[20], counts_said])
	_line(tiers_ok, "each a main hand, plain, magic or rare, never a unique, each name tier only from its level (5, 10)%s" % tiers_said)
	_line(nums_ok and cmp.values().all(func(c): return c > 20), "their numbers the others' at the same floor, tier and level: wraps = greatsword (%d compared), tome = wand (%d), wrench's damage a second within 10%% of the wand's (%d), price = greatsword's%s" % [cmp["Brawler's Wraps"], cmp["Demonic Tome"], cmp["Wrench"], "" if nums_said.is_empty() else " %s" % [nums_said.slice(0, 6)]])
	# a sample of the numbers, for the report
	for d in [1, 10, 20]:
		var f := _floor(d)
		var said: Array = []
		for k in ["Greatsword", "Bow", "Brawler's Wraps", "Demonic Tome", "Wrench", "Wand"]:
			var best := {}
			for q in f:
				for it in f[q]:
					if str(it["kind"]) == k and (best.is_empty() or int(it["ilvl"]) * 10 + _tier(it) > int(best["ilvl"]) * 10 + _tier(best)):
						best = it
			if not best.is_empty():
				said.append("%s %d-%d x%.2f (%.1f/s, worth %d)" % [best["base"], int(_imod(best, "dmgMin")), int(_imod(best, "dmgMax")), float(best["aps"]), _dps(best), int(best["vbase"])])
		print("CLASSWEAPONS floor %d top tier: %s" % [d, ", ".join(PackedStringArray(said))])
	# --- 3: THE DROPS THEMSELVES
	var was_map = L.map
	var fm := FakeMap.new()
	var warrior_own := {}
	var drops_ok := true
	var drops_said: Array = []
	var rar := {"Wrench": [0, 0, 0], "Demonic Tome": [0, 0, 0], "Brawler's Wraps": [0, 0, 0]}
	var total := 0
	# (the pools themselves, his own kind's lean off: OWN_WEAPON_LEAN 0)
	var lean: float = L.OWN_WEAPON_LEAN
	L.OWN_WEAPON_LEAN = 0.0
	for d in [1, 5, 10, 15, 20]:
		fm.depth = d
		L.map = fm
		var c := {}
		var all := 0
		for qn in [[0, 3000], [1, 1000], [2, 600], [4, 400]]:
			for i in int(qn[1]):
				var it: Dictionary = L.roll_gear(int(qn[0]))
				all += 1
				var k := str(it.get("kind", ""))
				c[k] = int(c.get(k, 0)) + 1
				if rar.has(k) and int(it["rarity"]) <= 2:
					rar[k][int(it["rarity"])] += 1
		L.map = was_map
		total += all
		var mean := 0.0
		var wsum := 0
		for k in ALL:
			mean += float(c.get(k, 0)) / 7.0
			wsum += int(c.get(k, 0))
		var here: Array = []
		for k in ALL:
			var ratio := float(c.get(k, 0)) / maxf(1.0, mean)
			here.append("%s %d" % [k, int(c.get(k, 0))])
			if int(c.get(k, 0)) == 0 or ratio < 0.7 or ratio > 1.4:
				drops_ok = false
		var share := float(wsum) / float(all)
		if share < 0.15 or share > 0.21:
			drops_ok = false
		here.append("weapons %.1f%% of drops" % (100.0 * share))
		drops_said.append("floor %d of %d: %s" % [d, all, ", ".join(PackedStringArray(here))])
	L.map = was_map
	L.OWN_WEAPON_LEAN = lean
	_line(drops_ok, "his own kind's lean off: rolled %d drops (loot.gd roll_gear): every kind of weapon on every floor, each within 0.7 to 1.4 times the mean of the seven (the greatsword too), weapons 15 to 21%% of all: %s" % [total, "; ".join(PackedStringArray(drops_said))])
	_line(rar.values().all(func(a): return a[0] > 0 and a[1] > 0 and a[2] > 0), "and at every rarity (plain, magic, rare): %s" % [rar])
	# --- 3b: EVERY CLASS FINDS ITS OWN MORE (his pick, 4 Dec 2026): for each class at floors 1, 10, 20, 6000 drops (from an ordinary
	# monster, a better one, a hoard, a boss as in 3): his own kind 10 to 13% of drops, every other kind 0.6 to 1.8%, weapons 15 to 21%
	var cls_was: String = L.cls
	var own_ok := true
	print("CLASSWEAPONS TABLE class | floor | own kind % of drops | each other kind % | all weapons %")
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		L.cls = c
		var own: String = L.own_kind()
		for d in [1, 10, 20]:
			fm.depth = d
			L.map = fm
			var cnt := {}
			var all := 0
			for qn in [[0, 3600], [1, 1200], [2, 720], [4, 480]]:
				for i in int(qn[1]):
					var it: Dictionary = L.roll_gear(int(qn[0]))
					all += 1
					var k := str(it.get("kind", ""))
					cnt[k] = int(cnt.get(k, 0)) + 1
			L.map = was_map
			var wsum := 0
			for k in ALL:
				wsum += int(cnt.get(k, 0))
			var own_pc := 100.0 * float(cnt.get(own, 0)) / all
			var others: Array = []
			for k in ALL:
				if k == own:
					continue
				var pc := 100.0 * float(cnt.get(k, 0)) / all
				others.append("%s %.2f" % [k, pc])
				if pc < 0.6 or pc > 1.8:
					own_ok = false
			var w_pc := 100.0 * wsum / all
			if own_pc < 10.0 or own_pc > 13.0 or w_pc < 15.0 or w_pc > 21.0:
				own_ok = false
			print("CLASSWEAPONS TABLE %s | %d | %s %.2f | %s | %.2f" % [c, d, own, own_pc, ", ".join(PackedStringArray(others)), w_pc])
	L.cls = cls_was
	L.map = was_map
	_line(own_ok, "every class finds its own more: for each of the six at floors 1, 10, 20 (6000 drops each), his own kind 10 to 13%% of drops, every other kind 0.6 to 1.8%%, weapons 15 to 21%% (the table above, CLASSWEAPONS TABLE)")
	# --- 4: THE STARTERS AND THE UNIQUES AS THEY WERE
	var st_ok := true
	var st_said: Array = []
	for c in STARTERS:
		var want: Array = STARTERS[c]
		var s: Dictionary = L._starters.get(c, {})
		var got := [str(s.get("name", "")), str(s.get("kind", "")), int(s.get("hands", 0)), float(s.get("aps", 0)), s.get("imods", []), str(s.get("icon", ""))]
		var mods_same: bool = (got[4] as Array).size() == (want[4] as Array).size()
		for j in mini((got[4] as Array).size(), (want[4] as Array).size()):
			mods_same = mods_same and str(got[4][j][0]) == str(want[4][j][0]) and is_equal_approx(float(got[4][j][1]), float(want[4][j][1]))
		var same: bool = got[0] == want[0] and got[1] == want[1] and got[2] == want[2] and is_equal_approx(got[3], want[3]) and mods_same and got[5] == want[5]
		if not same:
			st_ok = false
			st_said.append("%s %s WAS NOT %s" % [c, got, want])
		else:
			st_said.append("%s %s" % [c, got[0]])
	_line(st_ok, "the six heroes' first weapons as they were: %s" % ", ".join(PackedStringArray(st_said)))
	var defs: Dictionary = L._uniques.get("defs", {})
	var u_ok := true
	var u_bad: Array = []
	for u in UNIQUES:
		var dd: Dictionary = defs.get(u[0], {})
		if str(dd.get("weapon", "")) != u[1] or str(dd.get("name", "")) != u[2]:
			u_ok = false
			u_bad.append(u[0])
	var mine := 0
	for id in defs:
		if str(defs[id].get("weapon", "")) in ["wrench", "tome", "wraps"]:
			mine += 1
	for cls in Skins.OF_UNIQUE:
		for id in Skins.OF_UNIQUE[cls]:
			if not defs.has(id):
				u_ok = false
				u_bad.append("skin " + id)
	_line(u_ok and mine == 18, "the eighteen uniques that are a wrench, a tome or wraps as they were (%d), every unique skin's id a unique still%s" % [mine, "" if u_bad.is_empty() else " %s" % [u_bad]])
	# --- 5: A WARRIOR MAY WEAR ONE, AND IT STAYS WHAT IT IS
	var f10 := _floor(10)
	var pick := {}
	for q in ["4", "2", "1", "0"]:
		for it in f10[q]:
			var k := str(it["kind"])
			if OWN.has(k) and not pick.has(k):
				pick[k] = (it as Dictionary).duplicate(true)
	var was_cls: String = L.cls
	var was_bag: Array = L.bag.duplicate()
	var was_main = L.gear["mainhand"]
	var was_off = L.gear["offhand"]
	L.cls = "warrior"
	var kept: Array = []
	for k in OWN:
		var it: Dictionary = L.for_him(pick[k].duplicate(true))
		kept.append(str(it["kind"]) == k)
	L.bag = [pick["Wrench"].duplicate(true)]
	L.equip_from_bag(0)
	var worn_ok: bool = L.gear["mainhand"] != null and str(L.gear["mainhand"]["kind"]) == "Wrench"
	L.gear["mainhand"] = was_main
	L.gear["offhand"] = was_off
	L.cls = was_cls
	L.bag = was_bag
	L.derive()
	_line(worn_ok and kept.all(func(b): return b), "a Warrior wears a wrench as he may a bow, and none of the three becomes his axe or hammer (for_him)")
	# --- 6: A WARRIOR'S OWN WEAPON: his greatswords become his greatsword, axe or hammer (for_him); how often it drops for him, floor 10
	var was_w: String = L.hero.weapon
	var own_said: Array = []
	for w in ["greatsword", "battleaxe", "warhammer"]:
		L.cls = "warrior"
		L.hero.weapon = w
		fm.depth = 10
		L.map = fm
		var got := {}
		var rolls := 5000
		for i in rolls:
			var it: Dictionary = L.for_him(L.roll_gear(0))
			got[str(it.get("kind", ""))] = int(got.get(str(it.get("kind", "")), 0)) + 1
		L.map = was_map
		var his := str(L._arms[w]["kind"])
		warrior_own[w] = int(got.get(his, 0))
		own_said.append("holding a %s: %d of %d drops his (%.1f%%), %d greatswords, %d wrenches" % [his, int(got.get(his, 0)), rolls, 100.0 * int(got.get(his, 0)) / rolls, int(got.get("Greatsword", 0)) if w != "greatsword" else 0, int(got.get("Wrench", 0))])
	L.hero.weapon = was_w
	L.cls = was_cls
	var fair: bool = warrior_own.values().all(func(x): return x > 0)
	for w in warrior_own:
		fair = fair and absf(float(warrior_own[w]) / float(warrior_own["greatsword"]) - 1.0) < 0.3 and float(warrior_own[w]) / 5000.0 > 0.09
	_line(fair, "a Warrior's own weapon drops for him about as often whichever he holds, over 9%% of drops (every class finds its own more): %s" % "; ".join(PackedStringArray(own_said)))
	# --- 7: THE VENDORS (loot.gd roll_shops)
	var was_shops: Dictionary = L.shops.duplicate(true)
	var was_stocked: Dictionary = L.stocked.duplicate(true)
	var was_level: int = L.level
	var was_cleared: int = L.cleared
	L.level = 10
	L.cleared = 10
	var v_ok := true
	var v_said: Array = []
	var want_plain := {"warrior": [["Greatsword", "Bow"], ["Staff", "Wand"]], "ranger": [["Greatsword", "Bow"], ["Staff", "Wand"]], "mage": [["Greatsword", "Bow"], ["Staff", "Wand"]], "tinkerer": [["Greatsword", "Bow", "Wrench"], ["Staff", "Wand"]],
		"brawler": [["Greatsword", "Bow", "Brawler's Wraps"], ["Staff", "Wand"]], "warlock": [["Greatsword", "Bow"], ["Staff", "Wand", "Demonic Tome"]]}
	var even := {"armourer": ["Greatsword", "Bow", "Wrench", "Brawler's Wraps"], "mystic": ["Staff", "Wand", "Demonic Tome"]}
	for c in ["warrior", "ranger", "mage", "tinkerer", "brawler", "warlock"]:
		L.cls = c
		var own_k: String = L.own_kind()
		var rolled := {"armourer": {}, "mystic": {}}
		var plains := {"armourer": [], "mystic": []}
		for i in 400:
			L.roll_shops()
			for id in ["armourer", "mystic"]:
				var v: Dictionary = (L._vendors[id].get("classes", {}) as Dictionary).get(c, L._vendors[id])
				var stock: Array = L.shops[id]
				var nw := (v["weapons"] as Array).size()
				if i == 0:
					plains[id] = stock.slice(0, nw).map(func(it): return str(it["kind"]))
				if stock.size() != 10:
					v_ok = false
				for j in range(nw, stock.size()):
					if str(stock[j]["slot"]) == "mainhand":
						var k := str(stock[j]["kind"])
						rolled[id][k] = int(rolled[id].get(k, 0)) + 1
		for id in ["armourer", "mystic"]:
			var r: Dictionary = rolled[id]
			var sum := 0
			for k in r:
				sum += int(r[k])
			var nk := (even[id] as Array).size()
			for k in even[id]:
				# (his own kind OWN_WEAPON_LEAN of the shelf's rolled weapons where the vendor sells it, the rest even)
				var want := 1.0 / nk
				if (even[id] as Array).has(own_k):
					want = L.OWN_WEAPON_LEAN if k == own_k else (1.0 - L.OWN_WEAPON_LEAN) / (nk - 1)
				if absf(float(r.get(k, 0)) / maxf(1.0, float(sum)) - want) > 0.08:
					v_ok = false
			if r.keys().any(func(k): return not (even[id] as Array).has(k)):
				v_ok = false
		if plains["armourer"] != want_plain[c][0] or plains["mystic"] != want_plain[c][1]:
			v_ok = false
		v_said.append("%s: plain %s / %s; rolled main hands, armourer %s, mystic %s" % [c, plains["armourer"], plains["mystic"], rolled["armourer"], rolled["mystic"]])
	L.cls = was_cls
	L.level = was_level
	L.cleared = was_cleared
	L.shops = was_shops
	L.stocked = was_stocked
	_line(v_ok, "400 restocks of each class's shelves at level 10: ten pieces each, the rolled main hands his own kind 62.5%% where the vendor sells it and the rest even (each within 8%%), the plain weapons the game's for him: %s" % "; ".join(PackedStringArray(v_said)))
	# --- 8: THE STRANGER
	var kinds: Array = L.gamble_kinds()
	var kn: Array = kinds.map(func(k): return str(k["name"]))
	var g_ok: bool = kn == ["Greatsword", "Bow", "Wand", "Staff", "Demonic Tome", "Wrench", "Brawler's Wraps", "Shield", "Quiver", "Focus", "Helmet", "Armour", "Gloves", "Belt", "Boots", "Ring", "Amulet"]
	var g_said: Array = []
	var was_gold: int = L.gold
	for k in range(4, 7):
		g_ok = g_ok and L.gamble_price(k) == L.gamble_price(0)
		var got := {}
		var rr := [0, 0, 0]
		for i in 60:
			L.bag = []
			L.gold = 1000000
			if L.gamble(k) != "":
				g_ok = false
				continue
			var it: Dictionary = L.bag[0]
			got[str(it["kind"])] = int(got.get(str(it["kind"]), 0)) + 1
			if int(it["rarity"]) <= 2:
				rr[int(it["rarity"])] += 1
		g_ok = g_ok and int(got.get(kn[k], 0)) >= 55 and got.keys().all(func(x): return x == kn[k])
		g_said.append("%s at %d gold (a greatsword %d): %s, plain/magic/rare %s" % [kn[k], L.gamble_price(k), L.gamble_price(0), got, rr])
	L.gold = was_gold
	L.bag = was_bag
	_line(g_ok, "the stranger's %d kinds %s; 60 throws for each of the three, each its own kind: %s" % [kn.size(), kn, "; ".join(PackedStringArray(g_said))])
	# --- 8b: THE KNIGHT-CAPTAIN'S WEAPON (act3/quest1620.gd captain_reward): of the kind in his hand, a fully modded rare
	var q16 = M.quest1620
	var cap_ok := true
	var cap_said: Array = []
	var held_main = L.gear["mainhand"]
	var want_kind := {"Greatsword": "Greatsword", "Bow": "Bow", "Wand": "Wand", "Staff": "Staff", "Wrench": "Wrench", "Demonic Tome": "Demonic Tome",
		"Brawler's Wraps": "Brawler's Wraps", "Battle Axe": "Greatsword", "Warhammer": "Greatsword"}
	for k in want_kind:
		var held: Dictionary = {}
		for q in f10:
			for it in f10[q]:
				if held.is_empty() and str(it["kind"]) == k:
					held = (it as Dictionary).duplicate(true)
		if held.is_empty():
			# (the Warrior's axe and hammer are his greatswords made his: one made so here)
			held = {"name": k, "base": k, "kind": k, "slot": "mainhand", "weapon": true, "rarity": 0, "icon": "greatsword:0"}
		L.gear["mainhand"] = held
		var r = q16.captain_reward()
		var ok: bool = r != null and str(r["kind"]) == want_kind[k] and int(r["rarity"]) == 2 and str(r["slot"]) == "mainhand"
		cap_ok = cap_ok and ok
		cap_said.append("%s -> %s" % [k, "nothing" if r == null else "%s (%s, rare %d)" % [r["name"], r["kind"], int(r["rarity"])]])
	L.gear["mainhand"] = null
	var none_r = q16.captain_reward()
	cap_ok = cap_ok and none_r != null and str(none_r["kind"]) == "Greatsword"
	L.gear["mainhand"] = held_main
	_line(cap_ok, "the knight-captain gives a weapon of the kind in his hand (a greatsword for the Warrior's axe or hammer, made his as it is laid down; a greatsword with nothing in hand): %s" % "; ".join(PackedStringArray(cap_said)))
	# --- 9: THE STILLS
	L.bag = [pick["Wrench"], pick["Demonic Tome"], pick["Brawler's Wraps"]]
	var inv = M._inv
	inv.toggle()
	await M._wait(0.3)
	inv._press("tab", "gear")
	var shots := ["classweapons_01_wrench_card", "classweapons_02_tome_card", "classweapons_03_wraps_card"]
	for i in 3:
		inv._picked = {}
		inv._tap_piece("bag", i)
		inv.queue_redraw()
		await M._wait(0.25)
		await M._snap(dir + "/" + shots[i] + ".png")
	inv._picked = {}
	inv.toggle()
	L.bag = was_bag
	await M._wait(0.2)
	L.gold = 5000
	inv.open_service("stranger")
	inv.gm_pick = 5
	inv.queue_redraw()
	await M._wait(0.3)
	await M._snap(dir + "/classweapons_04_stranger_wrench.png")
	inv.toggle()
	await M._wait(0.2)
	L.cls = "tinkerer"
	L.level = 10
	L.cleared = 10
	L.roll_shops()
	inv.open_shop("armourer")
	await M._wait(0.3)
	await M._snap(dir + "/classweapons_05_armourer_for_a_tinkerer.png")
	inv.toggle()
	L.cls = was_cls
	L.level = was_level
	L.cleared = was_cleared
	L.shops = was_shops
	L.stocked = was_stocked
	L.gold = was_gold
	print("CLASSWEAPONS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
