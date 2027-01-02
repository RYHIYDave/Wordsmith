## CHECKS: GOLD SINKS (gold_sinks.gd; assets/loot/gold_sinks.json), `--only=goldsinks --shots=<dir> --phone=1266x585 --touch=1`: a line
## a step (OK or WRONG), pictured. Both switches thrown here, whatever they stand at, and put back.
##   THE STRANGER DEARER: off, a throw's price as items.json has it (floors 1, 10, 20, all 17 kinds); on, gamble.mult times it; on,
##     thousands of throws: no plain piece, rare near its odds; with noPlain false, plain as often as today; "Not enough gold" refuses
##     and takes nothing. Pictures: the stranger's page at floor 10, today; on, a throw he can pay; on, one he cannot.
##   GOLD AT THE MELD: off, no gold; on, meld.goldPerFloor for each floor cleared at 0, 1, 5, 10 and 20 cleared; paid once as a meld
##     is made; too little gold refused, nothing taken; a Rank II the same; the first meld (never melded before) free with no gold.
##     Pictures: the melding page, 10 floors cleared: today; on with enough gold; on with too little.
extends RefCounted

const GS := preload("res://scripts/gold_sinks.gd")

var M
var h
var inv
var loot
var dir := ""
var n := 0
var bad: Array = []
var shot := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("GOLDSINKS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _hold(name: String, secs := 1.2) -> void:
	var t := 0.0
	while t < secs:
		inv.queue_redraw()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	shot += 1
	await M._snap("%s/gs_%02d_%s.png" % [dir, shot, name])


func _close() -> void:
	if inv.visible:
		inv.toggle()
	await M._wait(0.2)


## `k` throws of kind `kind` (gold enough, the bag emptied each time): [plain, magic, rare, unique].
func _throws(k: int, kind: int) -> Array:
	var c := [0, 0, 0, 0]
	for i in k:
		loot.gold = 10000000
		loot.bag = []
		var why: String = loot.gamble(kind)
		if why != "":
			continue
		var r: int = clampi(int(loot.bag[0]["rarity"]), 0, 3)
		c[r] += 1
	loot.bag = []
	return c


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	inv = M._inv
	loot = M.loot
	var was := [GS.dearer_on(), GS.meld_gold_on()]
	var endless_was: int = M.endless
	var last_was: int = M.last_floor
	M.endless = 0
	var I: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	var price: Dictionary = I["gamble"]["price"]
	var mult := float(GS.T()["gamble"]["mult"])

	# --- THE STRANGER DEARER ---
	GS.set_dearer(false)
	var off_ok := true
	for f in [1, 10, 20]:
		M.last_floor = f
		for k in 17:
			if loot.gamble_price(k) != int(price[str(f)][k]):
				off_ok = false
	_line(off_ok and loot.gamble_kinds().size() == 17, "the stranger, switch off: every throw's price as items.json has it, floors 1, 10 and 20, all 17 kinds (floor 1 %d to %d, floor 10 %d to %d, floor 20 %d to %d)" %
		[(price["1"] as Array).min(), (price["1"] as Array).max(), (price["10"] as Array).min(), (price["10"] as Array).max(), (price["20"] as Array).min(), (price["20"] as Array).max()])
	GS.set_dearer(true)
	for f in [1, 10, 20]:
		M.last_floor = f
		var row: Array = []
		var ok := true
		for k in 17:
			row.append(loot.gamble_price(k))
			if loot.gamble_price(k) != roundi(float(price[str(f)][k]) * mult):
				ok = false
		_line(ok, "the stranger dearer (x%s), floor %d, the 17 kinds: %s" % [str(mult), f, row])
	M.last_floor = 10
	var c: Array = _throws(4000, 0)
	var thrown: int = c[0] + c[1] + c[2] + c[3]
	var rare_k: float = float(c[2]) / maxf(1.0, float(thrown))
	var odds: Dictionary = loot._tune["gambleOdds"]
	_line(thrown == 4000 and c[0] == 0 and absf(rare_k - float(odds["rare"])) < 0.02, "the stranger dearer, gamble.noPlain true: 4000 throws at floor 10: plain %d, magic %d, rare %d (%.1f%%; the odds %.0f%%), unique %d" % [c[0], c[1], c[2], rare_k * 100.0, float(odds["rare"]) * 100.0, c[3]])
	GS.T()["gamble"]["noPlain"] = false
	var c2: Array = _throws(4000, 0)
	GS.T()["gamble"]["noPlain"] = true
	var plain_want: float = 1.0 - float(odds["rare"]) - float(odds["magic"])
	_line(absf(float(c2[0]) / 4000.0 - plain_want) < 0.03 and loot.gamble_price(0) == roundi(float(price["10"][0]) * mult), "the stranger dearer, gamble.noPlain false (ten times dearer, the odds as they are): plain %d, magic %d, rare %d of 4000 (plain asked about %.0f%%)" % [c2[0], c2[1], c2[2], plain_want * 100.0])
	GS.set_dearer(false)
	var c3: Array = _throws(4000, 0)
	_line(absf(float(c3[0]) / 4000.0 - plain_want) < 0.03, "the stranger, switch off: plain %d, magic %d, rare %d of 4000, as today" % [c3[0], c3[1], c3[2]])
	GS.set_dearer(true)
	loot.bag = []
	loot.gold = loot.gamble_price(3) - 1
	var g0: int = loot.gold
	var why: String = loot.gamble(3)
	_line(why == "Not enough gold" and loot.gold == g0 and loot.bag.is_empty() and loot.gamble_problem(3) == "Not enough gold", "the stranger dearer, %d gold for a throw of %d: '%s', nothing taken (gold %d, bag %d)" % [g0, loot.gamble_price(3), why, loot.gold, loot.bag.size()])

	# (the line under THE STRANGER: none with the switch on, at his word of 14 Dec 2026; today's with it off)
	GS.set_dearer(true)
	var blurb_on: String = inv._gm_blurb()
	GS.set_dearer(false)
	var blurb_off: String = inv._gm_blurb()
	_line(blurb_on == "" and blurb_off == "Pay gold for one random piece of gear. Most often the gear is magic, sometimes rare, seldom unique.", "the line under THE STRANGER: switch on '%s' (none drawn); off '%s'" % [blurb_on, blurb_off])
	# (the pictures: his page at floor 10)
	loot.ring_lit = true
	loot.won = -1
	for p in [[false, 1000, "stranger_today"], [true, 5000, "stranger_dearer_can"], [true, 1000, "stranger_dearer_cannot"]]:
		GS.set_dearer(p[0])
		loot.gold = p[1]
		loot.bag = []
		inv.open_service("stranger")
		inv.gm_pick = 0
		await _hold(p[2])
		await _close()
	_line(shot == 3, "the stranger's page at floor 10 pictured: today (1000 gold, a throw %d), dearer with 5000 gold, dearer with 1000 (a throw %d)" % [int(price["10"][0]), roundi(float(price["10"][0]) * mult)])

	# --- GOLD AT THE MELD ---
	var per := int(GS.T()["meld"]["goldPerFloor"])
	loot.meld = "open"
	loot.ring_lit = true
	loot.meld_taught = true
	M.quest610.dust = 999
	GS.set_meld_gold(false)
	loot.cleared = 10
	loot.gold = 0
	loot.words["fire"] = 1
	loot.words["frost"] = 1
	var w_off: String = loot.meld_words("fire", "frost", true)
	_line(loot.meld_gold() == 0 and w_off == "" and loot.gold == 0, "a meld, switch off: no gold asked (%d), made with no gold ('%s')" % [loot.meld_gold(), w_off])
	GS.set_meld_gold(true)
	var costs := {}
	var cost_ok := true
	for cl in [0, 1, 5, 10, 20]:
		loot.cleared = cl
		costs[cl] = loot.meld_gold()
		if loot.meld_gold() != per * maxi(1, cl):
			cost_ok = false
	_line(cost_ok, "a meld's gold, %d a floor cleared (at least one): %s" % [per, costs])
	loot.cleared = 10
	loot.gold = 5000
	loot.words["fire"] = 1
	loot.words["frost"] = 1
	var dust0: int = loot.dust()
	var w_on: String = loot.meld_words("fire", "frost", true)
	_line(w_on == "" and loot.gold == 5000 - 10 * per and loot.dust() == dust0 - loot.meld_cost(), "a meld at 10 floors cleared, 5000 gold: made ('%s'), gold %d (once: %d taken), runedust %d to %d" % [w_on, loot.gold, 5000 - loot.gold, dust0, loot.dust()])
	loot.gold = 10 * per - 1
	loot.words["fire"] = 1
	loot.words["frost"] = 1
	var g1: int = loot.gold
	var d1: int = loot.dust()
	var made1: int = int(loot.words.get(Hero_meld("fire", "frost"), 0))
	var w_no: String = loot.meld_words("fire", "frost", true)
	_line(w_no == "Not enough gold" and loot.gold == g1 and loot.dust() == d1 and int(loot.words["fire"]) == 1 and int(loot.words["frost"]) == 1 and int(loot.words.get(Hero_meld("fire", "frost"), 0)) == made1,
		"a meld with %d gold: '%s'; nothing taken (gold %d, runedust %d, Flame and Frost still held)" % [g1, w_no, loot.gold, loot.dust()])
	# (a Rank II at the bench: two of a damage word, the same price)
	loot.gold = 5000
	loot.words["power"] = 2
	var up: String = preload("res://scripts/words.gd").meld_of("power", "power")
	var w_rank: String = loot.meld_words("power", "power", true)
	_line(up != "" and w_rank == "" and loot.gold == 5000 - 10 * per and int(loot.words.get(up, 0)) >= 1, "a Rank II (two Power: %s) at 10 floors cleared: made ('%s'), %d gold taken" % [up, w_rank, 5000 - loot.gold])
	# (the first meld: never melded before, no gold at all)
	loot.meld_taught = false
	loot.gold = 0
	loot.words["fire"] = 1
	loot.words["frost"] = 1
	var asked_first: int = loot.meld_gold()
	var w_first: String = loot.meld_words("fire", "frost", true)
	_line(asked_first == 0 and w_first == "" and loot.gold == 0 and loot.meld_taught, "the first meld (meld_taught false), 0 gold, 10 floors cleared: %d gold asked, made ('%s'), gold %d; taught after: %s" % [asked_first, w_first, loot.gold, loot.meld_taught])

	# (the pictures: the melding page, 10 floors cleared, Flame and Frost laid in)
	loot.cleared = 10
	loot.meld_taught = true
	M.quest610.dust = 9
	for p in [[false, 400, "meld_today"], [true, 2400, "meld_gold_enough"], [true, 400, "meld_gold_too_little"]]:
		GS.set_meld_gold(p[0])
		loot.gold = p[1]
		loot.words["fire"] = 1
		loot.words["frost"] = 1
		loot.melded = {}
		inv.open_wordsmith()
		inv.wsmith = "meld"
		inv.meld_in = ["fire", "frost"]
		await _hold(p[2])
		inv.meld_in = [null, null]
		await _close()
	_line(shot == 6, "the melding page at 10 floors cleared pictured: today (400 gold), on with 2400 gold (its cost %d), on with 400 (refused: '%s')" % [10 * per, "Not enough gold"])

	GS.set_dearer(was[0])
	GS.set_meld_gold(was[1])
	M.endless = endless_was
	M.last_floor = last_was
	print("GOLDSINKS: %d checks, %d wrong %s" % [n, bad.size(), bad])


func Hero_meld(a: String, b: String) -> String:
	return preload("res://scripts/words.gd").meld_of(a, b)
