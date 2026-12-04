## THE CHECK OF THE VENDORS' NEW STOCK (--only=vendors; main.gd sends it here; loot.gd VENDOR_REFRESH, roll_shops; save.gd; the design:
## docs/gameplay/vendor_refresh.md part d, with his pick of 1 Dec 2026, “Each new level”). Its eight cases:
##   1. the switch off: the file's shelves, as before, a level gained and town come into all the same;
##   2. the switch on, a new hero: ten pieces on each shelf, the plain weapons first, floor-1 pieces;
##   3. one bought, out to floor 1 and back with no new level: the same shelf, still without it; buy-back empty; and a floor
##      completed with no new level (his pick: levels only) the same;
##   4. a level gained, then back in town: new shelves, ten each, from the deepest floor completed, none needing more than his level
##      (the last two at most one more); and the wordsmith's three words new with it;
##   5. a level gained with the Armourer's shelf open: the shelf unchanged until he next comes into town;
##   6. saved and loaded: the same shelf, the bought piece still gone;
##   7. a save without shelves: stocked for where he is;
##   8. endless: floor 20's tables.
## Then, with --shots, the Armourer's shelf pictured at level 1, 8 and 15 for him (v_<cls>_level<N>.png). A line a step (OK or WRONG);
## then the sum, VENDORS.
extends RefCounted

const Save := preload("res://scripts/save.gd")
const Loot := preload("res://scripts/loot.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("VENDORS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _names(id: String) -> Array:
	return (M.loot.shops.get(id, []) as Array).map(func(it): return "%s/%d/%d" % [it["name"], int(it["rarity"]), int(it["ilvl"])])


## Both shelves as they should be, stocked from floor `d`: ten each; the vendor's plain weapons first, of item level `d`; then one
## piece of each slot he sells, plain, magic or rare, of item level `d` (the last two `d` + 1, never past 20); none above `most`.
func _shaped(d: int, most: int) -> String:
	var loot = M.loot
	var v: Dictionary = {}
	for id in ["armourer", "mystic"]:
		# (a Tinkerer's, a Brawler's or a Warlock's own shelf where the game has one: loot.gd roll_shops, `classes`)
		v[id] = (loot._vendors[id].get("classes", {}) as Dictionary).get(loot.cls, loot._vendors[id])
	for id in ["armourer", "mystic"]:
		var stock: Array = loot.shops[id]
		var slots: Array = v[id]["slots"]
		var weapons: Array = v[id]["weapons"]
		if stock.size() != weapons.size() + slots.size():
			return "%s has %d" % [id, stock.size()]
		for i in stock.size():
			var it: Dictionary = stock[i]
			var want := d if i < weapons.size() + slots.size() - 2 else mini(20, d + 1)
			if int(it["ilvl"]) != want or int(it["req"]) > want or int(it["rarity"]) > 2:
				return "%s %d: %s ilvl %d req %d rarity %d (want %d)" % [id, i, it["name"], int(it["ilvl"]), int(it["req"]), int(it["rarity"]), want]
			if int(it["req"]) > most + (1 if want > d else 0):
				return "%s %d: %s needs level %d" % [id, i, it["name"], int(it["req"])]
			if i < weapons.size():
				if int(it["rarity"]) != 0 or str(it["slot"]) != "mainhand":
					return "%s %d: %s is not a plain weapon" % [id, i, it["name"]]
			elif str(it["slot"]) != str(slots[i - weapons.size()]):
				return "%s %d: %s is %s, not %s" % [id, i, it["name"], it["slot"], slots[i - weapons.size()]]
			elif str(it["slot"]) in ["mainhand", "offhand"] and not (v[id]["kinds"][str(it["slot"])] as Array).has(str(it["kind"])) and loot.cls != "warrior":
				return "%s %d: %s not of his kinds" % [id, i, it["name"]]
	return ""


func _to_town() -> void:
	await M.go_to("town", "gate")
	await M._wait(0.4)


func _out_and_back() -> void:
	await M.go_to("floor1", "start")
	await M._wait(0.3)
	await _to_town()


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var loot = M.loot
	loot.taught = true
	loot.ring_lit = true
	loot.quest_given = true
	# --- 8 (first): THE SWITCH OFF, the file's shelves, as before
	Loot.VENDOR_REFRESH = false
	var file: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))["shops"]
	var file_names := {}
	for id in file:
		file_names[id] = (file[id] as Array).map(func(it): return "%s/%d/%d" % [it["name"], int(it["rarity"]), int(it["ilvl"])])
	await _to_town()
	var same0: bool = _names("armourer") == file_names["armourer"] and _names("mystic") == file_names["mystic"]
	loot.gain_xp(loot.xp_to_next(loot.level) - loot.xp + 1.0)
	await _out_and_back()
	var same1: bool = _names("armourer") == file_names["armourer"] and _names("mystic") == file_names["mystic"]
	_line(same0 and same1 and not loot.restock_due() and not Save.run_of(M).has("shops"),
		"the switch off: the file's shelves (%d and %d pieces), a level gained (%d) and town come into: the same; nothing of them saved" % [file_names["armourer"].size(), file_names["mystic"].size(), loot.level])
	# --- 1: THE SWITCH ON, A NEW HERO: stocked as he comes into town
	Loot.VENDOR_REFRESH = true
	loot.level = 1
	loot.xp = 0.0
	loot.cleared = 0
	loot.stocked = {"floors": 0, "level": 0}
	loot.derive()
	await _out_and_back()
	var why := _shaped(1, 1)
	var a: Array = loot.shops["armourer"]
	var m: Array = loot.shops["mystic"]
	_line(why == "" and int(loot.stocked["level"]) == 1 and int(a[0]["rarity"]) == 0 and str(a[1]["base"]) == "Short Bow" and str(m[0]["base"]) == "Walking Staff" and str(m[1]["base"]) == "Twig Wand",
		"a new hero (level 1, no floor completed), into town: ten on each shelf, the plain weapons first (%s, %s; %s, %s), floor 1's pieces%s" % [a[0]["name"], a[1]["name"], m[0]["name"], m[1]["name"], "" if why == "" else ": " + why])
	print("  armourer: ", _names("armourer"))
	print("  mystic: ", _names("mystic"))
	# --- 2: ONE BOUGHT, OUT AND BACK WITH NO NEW LEVEL: the same shelf, without it; buy-back empty
	loot.gold = 100000
	var bought: String = str(a[2]["name"])
	loot.buy("armourer", 2)
	loot.sell(loot.bag.size() - 1)
	var after_buy: Array = _names("armourer")
	var sold_then: int = loot.sold.size()
	await _out_and_back()
	_line(_names("armourer") == after_buy and after_buy.size() == 9 and sold_then == 1 and loot.sold.is_empty(),
		"one bought (%s) and sold back to him, out to floor 1 and back, no new level: the same shelf without it (%d), BUY BACK emptied" % [bought, after_buy.size()])
	# (and a floor completed with no new level: his pick is levels only)
	loot.cleared = 3
	await _out_and_back()
	_line(_names("armourer") == after_buy and not loot.restock_due(), "three floors completed, no new level, back in town: the same shelf (his pick, “Each new level”)")
	# --- 3: A LEVEL GAINED, BACK IN TOWN: new shelves from the deepest floor completed, never above his level; new words
	var words0: Array = loot.word_stock.duplicate()
	var before: Array = _names("armourer")
	await M.go_to("floor1", "start")
	await M._wait(0.3)
	loot.gain_xp(loot.xp_to_next(loot.level) - loot.xp + 1.0)
	await _to_town()
	why = _shaped(2, 2)
	_line(loot.level == 2 and why == "" and _names("armourer") != before and loot.stocked["level"] == 2,
		"a level gained on floor 1 (now %d, three floors completed), back in town: new shelves from floor 2's tables (never above his level), the last two from floor 3%s" % [loot.level, "" if why == "" else ": " + why])
	_line(loot.word_stock != words0, "and the wordsmith's three words new with the level: %s, were %s" % [loot.word_stock, words0])
	loot.level = 9
	loot.cleared = 6
	loot.derive()
	await _out_and_back()
	why = _shaped(6, 9)
	_line(why == "", "level 9 with six floors completed: from floor 6's tables (the deepest completed), the last two floor 7's%s" % ("" if why == "" else ": " + why))
	print("  armourer: ", _names("armourer"))
	# --- 4: A LEVEL GAINED WITH THE ARMOURER'S SHELF OPEN: unchanged until he next comes into town
	M._inv.open_shop("armourer")
	await M._wait(0.3)
	var open0: Array = _names("armourer")
	loot.gain_xp(loot.xp_to_next(loot.level) - loot.xp + 1.0)
	await M._wait(0.5)
	var open1: Array = _names("armourer")
	M._inv.toggle()
	await M._wait(0.2)
	var still: bool = _names("armourer") == open0
	await _out_and_back()
	_line(loot.level == 10 and open1 == open0 and still and _names("armourer") != open0,
		"a level gained (%d) with the Armourer's shelf open: the shelf unchanged, and after he leaves it; new as he next comes into town" % loot.level)
	# --- 5: SAVED AND LOADED: the same shelf, the bought piece still gone
	loot.buy("armourer", 4)
	var kept_a: Array = _names("armourer")
	var kept_m: Array = _names("mystic")
	var run: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	loot.shops = {"armourer": [], "mystic": []}
	loot.stocked = {"floors": 0, "level": 0}
	Save.restore_run(M, run)
	await _to_town()
	_line(run.has("shops") and _names("armourer") == kept_a and _names("mystic") == kept_m and kept_a.size() == 9 and int(loot.stocked["level"]) == 10,
		"saved and loaded, back in town: the same shelves (%d and %d), the piece bought still gone" % [kept_a.size(), kept_m.size()])
	# --- 6: A SAVE WITHOUT SHELVES (from before they were kept): stocked for where he is
	run.erase("shops")
	run.erase("stocked")
	run["level"] = 14
	run["cleared"] = 11
	Save.restore_run(M, run)
	var due: bool = loot.restock_due()
	await _to_town()
	why = _shaped(11, 14)
	_line(due and why == "" and int(loot.stocked["level"]) == 14, "a save without shelves (level 14, eleven floors completed): stocked as he comes into town, from floor 11's tables%s" % ("" if why == "" else ": " + why))
	# --- 7: ENDLESS: floor 20's tables
	M.endless = 2
	loot.level = 31
	loot.cleared = 20
	loot.derive()
	await M.go_to(M.home_place(), "start")
	await M._wait(0.4)
	why = _shaped(20, 31)
	_line(M.place == "rim" and why == "", "endless open (level 31), into the Rim: from floor 20's tables, the last two too (the tables go no deeper)%s" % ("" if why == "" else ": " + why))
	M.endless = 0
	if dir != "":
		await _pictures(dir)
	Loot.VENDOR_REFRESH = false
	print("VENDORS: %d steps of the vendors' new stock, %d right%s" % [n, n - bad.size(), "" if bad.is_empty() else "; NOT: " + str(bad)])


## The Armourer's shelf for him at level 1, 8 and 15 (with as many floors completed), a piece of it picked to be read: for the owner.
func _pictures(dir: String) -> void:
	var loot = M.loot
	for step in [[1, 0], [8, 8], [15, 15]]:
		loot.level = int(step[0])
		loot.cleared = int(step[1])
		loot.points = 0
		loot.gold = 3000
		loot.bag = []
		loot.derive()
		loot.stocked = {"floors": 0, "level": 0}
		await M.go_to("floor1", "start")
		await M._wait(0.3)
		await M.go_to("town", "gate")
		await M._wait(0.6)
		for id in ["armourer", "mystic"]:
			# (the dearest piece on it picked, its card read)
			var stock: Array = loot.shops[id]
			var best := 0
			for i in stock.size():
				if int(stock[i]["value"]) > int(stock[best]["value"]):
					best = i
			M._inv.open_shop(id)
			M._inv._shelf_pick = ["buy", best]
			await M._wait(0.5)
			await M._snap(dir + "/v_%s_%s_level%02d.png" % [loot.cls, id, int(step[0])])
			print("  %s level %d, %s: %s" % [loot.cls, int(step[0]), id, _names(id)])
			M._inv.toggle()
			await M._wait(0.2)
