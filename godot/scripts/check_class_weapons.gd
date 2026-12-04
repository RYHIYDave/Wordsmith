## CHECKS: THE NEW CLASSES' OWN WEAPONS IN THE DROPS (his words, 4 Dec 2026: “Are all the weapon types in the game cause I've never
## seen a wrench”; asked whether wrenches, tomes and wraps should drop like the other weapons: “Yes obviously”), `--only=classweapons
## --shots=<dir>`, in town. The pools (tools/godot_loot.ts) were a Warrior's: greatswords, bows, staves and wands only. Now:
##   1. every floor's pools hold 15 of each of the Tinkerer's wrench, the Warlock's demonic tome and the Brawler's wraps (7, 4, 2 and 2
##      of the four pools), as many as a bow, a staff or a wand comes to there; none a unique; each name tier only where its item
##      level allows it (Steel, Chained, Studded from 5; War, Pact, War from 10);
##   2. their numbers in line with the others' at the same floor, tier and level: the wraps' damage the greatsword's, the tome's
##      damage and critical chance the wand's, the wrench's damage a second within a tenth of the wand's; each one's price before its
##      properties (`vbase`) the greatsword's of the same tier and level;
##   3. the drops themselves (loot.gd roll_gear, at floors 1, 5, 10, 15, 20, from an ordinary monster, a better one, a hoard, a boss):
##      each of the three drops on every one of those floors, at every rarity over them, each as often as a bow, a staff or a wand
##      within a half to twice their mean, and none flooding;
##   4. the starters and the uniques as they were: the six heroes' first weapons' numbers and pictures, the eighteen uniques that are
##      a wrench, a tome or wraps, and the unique skins' ids (skins.gd OF_UNIQUE) all uniques still;
##   5. a Warrior may wear one, as he may a bow (no hero is kept from any weapon), and it stays what it is (his greatswords alone
##      become his axe or hammer: loot.gd for_him);
##   6. three stills: the gear screen with one of each in the bag, each one's card in turn (a finger's tap on it).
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
	for d in range(1, 21):
		var f := _floor(d)
		var by := {}
		for q in f:
			for it in f[q]:
				if it["weapon"]:
					by[str(it["kind"])] = int(by.get(str(it["kind"]), 0)) + 1
		var per_q := []
		for q in ["0", "1", "2", "4"]:
			per_q.append((f[q] as Array).filter(func(it): return OWN.has(str(it["kind"])) and str(it["kind"]) == "Wrench").size())
		for k in OWN:
			if int(by.get(k, 0)) != 15:
				counts_ok = false
				counts_said += " floor %d %s %d;" % [d, k, int(by.get(k, 0))]
		if per_q != [7, 4, 2, 2]:
			counts_ok = false
			counts_said += " floor %d wrenches by pool %s;" % [d, per_q]
		if d in [1, 10, 20]:
			near[d] = "%s" % [OWN.map(func(k): return "%s %d" % [k, int(by.get(k, 0))]) + OTHERS.map(func(k): return "%s %d" % [k, int(by.get(k, 0))]) + ["Greatsword %d" % int(by.get("Greatsword", 0))]]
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
	_line(counts_ok, "every floor 1 to 20: 15 wrenches, 15 tomes, 15 wraps (7, 4, 2, 2 of the four pools); floor 1 %s, floor 10 %s, floor 20 %s%s" % [near[1], near[10], near[20], counts_said])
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
	var drops_ok := true
	var drops_said: Array = []
	var rar := {"Wrench": [0, 0, 0], "Demonic Tome": [0, 0, 0], "Brawler's Wraps": [0, 0, 0]}
	var total := 0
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
		for k in OTHERS:
			mean += float(c.get(k, 0)) / 3.0
		var here: Array = []
		for k in OWN:
			var ratio := float(c.get(k, 0)) / maxf(1.0, mean)
			here.append("%s %d" % [k, int(c.get(k, 0))])
			if int(c.get(k, 0)) == 0 or ratio < 0.5 or ratio > 2.0:
				drops_ok = false
		here += OTHERS.map(func(k): return "%s %d" % [k, int(c.get(k, 0))])
		here.append("Greatsword %d" % int(c.get("Greatsword", 0)))
		drops_said.append("floor %d of %d: %s" % [d, all, ", ".join(PackedStringArray(here))])
	L.map = was_map
	_line(drops_ok, "rolled %d drops (loot.gd roll_gear): each of the three on every floor, each within a half to twice a bow's, staff's or wand's: %s" % [total, "; ".join(PackedStringArray(drops_said))])
	_line(rar.values().all(func(a): return a[0] > 0 and a[1] > 0 and a[2] > 0), "and at every rarity (plain, magic, rare): %s" % [rar])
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
	# --- 6: THE STILLS
	L.bag = [pick["Wrench"], pick["Demonic Tome"], pick["Brawler's Wraps"]]
	var inv = M._inv
	inv.toggle()
	await M._wait(0.3)
	inv._press("tab", "gear")
	var names := ["classweapons_01_wrench_card", "classweapons_02_tome_card", "classweapons_03_wraps_card"]
	for i in 3:
		inv._picked = {}
		inv._tap_piece("bag", i)
		inv.queue_redraw()
		await M._wait(0.25)
		await M._snap(dir + "/" + names[i] + ".png")
	inv._picked = {}
	inv.toggle()
	L.bag = was_bag
	print("CLASSWEAPONS DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
