## CHECKS: HEXING THE WARLOCK'S ALONE (class_words.gd OWNERS_ONLY; class_words.json `ownersOnly`), `--only=hexowners --shots=<dir>`.
## His words, 14 Dec 2026: “No we’re removing hexing and giving it to the warlock, same as the other two classes”.
##   A NON-OWNER (no hero bought), on floors 11, 14 (a monster laid carrying Hexing), 15, 20 and an endless level's tables: the words
##     a level gives, rolled many times by the game's own ways (a word dropped, an ordinary monster's rare word, what a monster
##     carries, a chest's word, the shelf, the jar's reward): Hexing, its Rank II and its melds never; as many words given as with the
##     switch off (a chest's word every time, the same count either way); with the switch off, Hexing among them (the rolls do reach it).
##   AN OWNER of the Warlock: Hexing among the words of floor 1.
##   THE BENCH: a non-owner refused Hexing's melds and its Rank II, and Hexing in the hollows, in the game's own words; an owner melds it.
##   A NON-OWNER'S SAVE holding Hexing, a meld of it (Doom) and a piece with Hexing burned in, Hexing set in an attack and kept in the
##     Lexicon: written and read back, all of it kept, and Hexing in the attack still at work (its numbers on the move).
## GOLD AT THE MELD (gold_sinks.gd MELD_GOLD, ON 15 Dec 2026): off for this check's run, put back at its end (gold is not what it tests).
extends RefCounted

const CW := preload("res://scripts/class_words.gd")
const Words := preload("res://scripts/words.gd")
const Save := preload("res://scripts/save.gd")

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("HEXOWNERS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _hexish(w) -> bool:
	# (Hexing, its Rank II, or a meld with it, whoever owns what: the switch's own test held apart from the game's)
	var was: Dictionary = CW.bought.duplicate()
	var was_on := CW.owners_only_on()
	CW.bought = {}
	CW.set_owners_only(true)
	var yes := CW.withheld(w)
	CW.bought = was
	CW.set_owners_only(was_on)
	return yes


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## Words a chest leaves, `k` chests opened here (each sure to leave one), the switch as `on`: [count, how many Hexing's].
func _chests(k: int, on: bool) -> Array:
	var L = M.loot
	CW.set_owners_only(on)
	var tune_was := [L._tune["chestWord"], L._tune["vaultWord"]]
	L._tune["chestWord"] = 1000.0
	L._tune["vaultWord"] = 1000.0
	var before: int = L._drops.size()
	for i in k:
		L.from_chest(h.world, false)
	var got := 0
	var hex := 0
	for d in L._drops.slice(before):
		if d["kind"] == "word":
			got += 1
			if _hexish(d["word"]):
				hex += 1
	for d in L._drops.slice(before):
		if is_instance_valid(d.get("node")):
			d["node"].queue_free()
	L._drops = L._drops.slice(0, before)
	L._tune["chestWord"] = tune_was[0]
	L._tune["vaultWord"] = tune_was[1]
	CW.set_owners_only(true)
	return [got, hex]


## A non-owner's rolls here: `tag` names the place.
func _rolls(tag: String) -> void:
	var L = M.loot
	CW.bought = {}
	CW.set_owners_only(true)
	var p: int = L.power()
	var pool: Array = L.words_found_at(p)
	var given := {"drop": 0, "found": 0, "carry": 0}
	var hex := {"drop": 0, "found": 0, "carry": 0}
	var seen := {}
	var rng := RandomNumberGenerator.new()
	rng.seed = 5150 + p
	# (what the level gives as a dropped word: loot.gd kill's boss words, the Warped Wordsmith's: tilt_word(drops_at(p).pick_random()))
	for i in 3000:
		var w: String = L.tilt_word(str(L.drops_at(p)[rng.randi() % L.drops_at(p).size()]), rng)
		given["drop"] += 1 if w != "" else 0
		hex["drop"] += 1 if _hexish(w) else 0
		seen[w] = true
	# (an ordinary monster's rare word, a chest's, a bell's: loot.gd _found)
	for i in 3000:
		var w: String = L._found()
		given["found"] += 1 if w != "" else 0
		hex["found"] += 1 if _hexish(w) else 0
	# (what a monster carries, laid and given up: drop_ok(tilt_word(w)), w every word the floor's monsters fight with, Hexing and
	# Doom among them)
	var carried: Array = pool + ["hexing", "doom", "hexing2"]
	for i in 3000:
		var w: String = L.drop_ok(L.tilt_word(str(carried[i % carried.size()]), rng), rng)
		given["carry"] += 1 if w != "" else 0
		hex["carry"] += 1 if _hexish(w) else 0
	var all_ok: bool = hex["drop"] == 0 and hex["found"] == 0 and hex["carry"] == 0 and given["drop"] == 3000 and given["found"] == 3000 and given["carry"] == 3000
	var others: Array = L.drops_at(p).filter(func(w): return not seen.has(w))
	_line(all_ok and others.is_empty(), "%s (its words %s): a non-owner, 3000 words dropped, 3000 rare words, 3000 carried: Hexing's %d, %d, %d; given %d, %d, %d; every other word of the level among them %s" %
		[tag, "with Hexing" if pool.has("hexing") else "without Hexing", hex["drop"], hex["found"], hex["carry"], given["drop"], given["found"], given["carry"], "yes" if others.is_empty() else "NO, missing " + str(others)])


## (GOLD AT THE MELD, gold_sinks.gd MELD_GOLD: switched off for this check's run and put back at its end. Gold is not what it
## tests; its hero has none to pay for a meld. The meld's gold itself is held by check_gold_sinks.gd, which melds with it on.)
func run(main, hero, _dir: String) -> void:
	var GS := preload("res://scripts/gold_sinks.gd")
	var gold_was := GS.meld_gold_on()
	GS.set_meld_gold(false)
	await _run(main, hero, _dir)
	GS.set_meld_gold(gold_was)


func _run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var bought_was: Dictionary = CW.bought.duplicate()
	_line(CW.on() and CW.owners_only_on() and CW.T().get("ownersOnly", []) == ["hexing"], "the switches: class words %s, owners only %s; owners' alone among the game's own words: %s" % [CW.on(), CW.owners_only_on(), CW.T().get("ownersOnly", [])])

	# --- A NON-OWNER, floors 11, 14, 15, 20 ---
	for f in [11, 14, 15, 20]:
		CW.bought = {}
		M.set_class("mage", true)
		Save.restore_run(M, M.trial_run("mage", f))
		M.loot.derive()
		await M.go_to("floor%d" % f, "down")
		await _wait(1.0)
		M.loot.derive()
		_rolls("floor %d" % f)
		# (the monsters as laid on this visit: what each carries, and so gives up)
		var carriers := 0
		var hexc := 0
		for m in M._monsters.list:
			if is_instance_valid(m) and not (m.carries as Array).is_empty():
				carriers += 1
				for w in m.carries:
					if _hexish(w):
						hexc += 1
		_line(hexc == 0 and carriers > 0, "floor %d as laid for a non-owner: %d monsters carry a word, Hexing's among them %d" % [f, carriers, hexc])
		var off: Array = _chests(300, false)
		var on: Array = _chests(300, true)
		_line(on[0] == off[0] and on[0] == 300 and on[1] == 0 and off[1] > 0,
			"floor %d, 300 chests each leaving a word: switch off %d words (Hexing's %d); on, a non-owner %d words (Hexing's %d)" % [f, off[0], off[1], on[0], on[1]])
		# (the shelf, his visits from this floor: never Hexing, as many words as ever)
		var stock_ok := true
		var sizes := {}
		var keep_cleared: int = M.loot.cleared
		for c in range(0, 21):
			M.loot.cleared = c
			M.loot.roll_word_stock(f)
			sizes[M.loot.word_stock.size()] = true
			for w in M.loot.word_stock:
				if _hexish(w):
					stock_ok = false
		M.loot.cleared = keep_cleared
		_line(stock_ok and sizes.keys() == [int(M.loot._tune["wordStock"])], "floor %d, the wordsmith's shelf over 21 visits: no Hexing; %s words each time (%d asked)" % [f, sizes.keys(), int(M.loot._tune["wordStock"])])

	# --- AN ENDLESS LEVEL'S TABLES (from floor 20: the endless switch and its depth as the game reads them) ---
	var end_was := [M.endless, M.in_endless]
	M.endless = maxi(1, int(M.endless))
	M.in_endless = true
	_rolls("an endless level (power %d)" % M.loot.power())
	var e_off: Array = _chests(300, false)
	var e_on: Array = _chests(300, true)
	_line(e_on[0] == e_off[0] and e_on[0] == 300 and e_on[1] == 0 and e_off[1] > 0, "an endless level, 300 chests: switch off %d words (Hexing's %d); on, a non-owner %d (Hexing's %d)" % [e_off[0], e_off[1], e_on[0], e_on[1]])
	M.endless = end_was[0]
	M.in_endless = end_was[1]

	# --- THE JAR'S REWARD (act2/quest1115.gd: one of its five, Hexing among them) ---
	var jar: Array = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act2/quest1115.json"))["jarWords"]
	CW.bought = {}
	var jar_non: Array = jar.filter(func(x): return not CW.withheld(x))
	CW.bought = {"warlock": true}
	var jar_own: Array = jar.filter(func(x): return not CW.withheld(x))
	_line(jar.has("hexing") and not jar_non.has("hexing") and jar_non.size() == jar.size() - 1 and jar_own == jar, "the jar's reward: from %s; a non-owner's from %s; an owner's from all five" % [jar, jar_non])

	# --- AN OWNER: Hexing on floor 1 ---
	CW.bought = {"warlock": true}
	M.set_class("mage", true)
	Save.restore_run(M, M.trial_run("mage", 2))
	await M.go_to("floor1", "down")
	await _wait(1.0)
	var rng := RandomNumberGenerator.new()
	rng.seed = 77
	var hx := 0
	for i in 6000:
		if M.loot.tilt_word(str(M.loot.drops_at(1).pick_random()), rng) == "hexing":
			hx += 1
	CW.bought = {}
	var hx0 := 0
	for i in 6000:
		if M.loot.tilt_word(str(M.loot.drops_at(1).pick_random()), rng) == "hexing":
			hx0 += 1
	_line(hx > 0 and hx0 == 0, "floor 1, 6000 words: an owner of the Warlock finds Hexing %d times; a non-owner %d" % [hx, hx0])

	# --- THE BENCH ---
	var L = M.loot
	L.meld = "open"
	L.ring_lit = true
	if M.get("quest610") != null:
		M.quest610.dust = 999
	CW.bought = {}
	L.words["hexing"] = 3
	L.words["power"] = 3
	var why: String = L.meld_problem("hexing", "power")
	var why2: String = L.meld_problem("hexing", "hexing")
	var hollow: String = M._inv._ws_problem("hexing") if M.get("_inv") != null else "?"
	var made_non: String = L.meld_words("hexing", "power", true)
	var plain: String = L.meld_problem("fire", "power")
	_line(why == "Only an owner of the Warlock melds Hexing" and why2 == why and hollow == why and made_non == why and int(L.words.get("doom", 0)) == 0,
		"the bench, a non-owner: Hexing and Power '%s'; two Hexing '%s'; Hexing into a hollow '%s'; melding them '%s', Doom held %d (Flame and Power: '%s')" % [why, why2, hollow, made_non, int(L.words.get("doom", 0)), plain])
	CW.bought = {"warlock": true}
	var why_own: String = L.meld_problem("hexing", "power")
	var hollow_own: String = M._inv._ws_problem("hexing") if M.get("_inv") != null else "?"
	var made_own: String = L.meld_words("hexing", "power", true)
	_line(why_own == "" and hollow_own == "" and made_own == "" and int(L.words.get("doom", 0)) == 1, "the bench, an owner of the Warlock: Hexing and Power '%s', into a hollow '%s', melded '%s': Doom held %d" % [why_own, hollow_own, made_own, int(L.words.get("doom", 0))])

	# (the class melds made with Hexing, Hounding (Charging) and Witchsmoke (Smoking): the Brawler's owner alone refused it; with
	# the Warlock too, made)
	if preload("res://scripts/class_melds.gd").on():
		L.words["charging"] = 3
		L.words["hexing"] = 3
		CW.bought = {"brawler": true}
		var hb: String = L.meld_problem("charging", "hexing")
		CW.bought = {"brawler": true, "warlock": true}
		var hb2: String = L.meld_problem("charging", "hexing")
		var hm: String = L.meld_words("charging", "hexing", true)
		_line(hb == "Only an owner of the Warlock melds Hexing" and hb2 == "" and hm == "" and int(L.words.get("hounding", 0)) == 1,
			"a class meld with Hexing (Charging and Hexing: Hounding): the Brawler's owner alone '%s'; with the Warlock too '%s', melded '%s', Hounding held %d" % [hb, hb2, hm, int(L.words.get("hounding", 0))])

	# --- A NON-OWNER'S SAVE ---
	CW.bought = {}
	M.set_class("mage", true)
	Save.restore_run(M, M.trial_run("mage", 12))
	M.loot.derive()
	L = M.loot
	L.words["hexing"] = 2
	L.words["doom"] = 1
	var where = "mainhand"
	h.loadout.front[0] = ["hexing"]
	var burned: String = L.burn("hexing", where)
	L.lexicon["hexing"] = 1
	L.derive()
	var hex_before: float = float(h.loadout.r(0).get("hex", 0.0))
	var text := JSON.stringify(Save.run_of(M))
	var meta := JSON.stringify(Save.meta_of(M))
	# (everything of it gone from the game, then read back)
	L.words = {}
	L.lexicon = {}
	h.loadout.front[0] = []
	Save.restore_meta(M, JSON.parse_string(meta))
	Save.restore_run(M, JSON.parse_string(text))
	L = M.loot
	L.derive()
	var gear_hex := false
	var it = L.piece(where)
	if it is Dictionary:
		for im in it.get("imbues", []):
			if str(im.get("word", "")) == "hexing":
				gear_hex = true
	var set_hex: bool = (h.loadout.front[0] as Array).has("hexing")
	var hex_after: float = float(h.loadout.r(0).get("hex", 0.0))
	_line(burned == "" and int(L.words.get("hexing", 0)) == 1 and int(L.words.get("doom", 0)) == 1 and gear_hex and set_hex and int(L.lexicon.get("hexing", 0)) == 1 and hex_after > 0.0 and absf(hex_after - hex_before) < 0.0001,
		"a non-owner's save, written and read: Hexing held %d, Doom held %d, Hexing burned into his weapon %s (burning: '%s'), Hexing set in front of his first attack %s and at work there (its hex %.3f, before %.3f), kept in the Lexicon %d" %
		[int(L.words.get("hexing", 0)), int(L.words.get("doom", 0)), gear_hex, burned, set_hex, hex_after, hex_before, int(L.lexicon.get("hexing", 0))])

	CW.bought = bought_was
	CW.set_owners_only(CW.OWNERS_ONLY)
	print("HEXOWNERS: %d checks, %d wrong %s" % [n, bad.size(), bad])
