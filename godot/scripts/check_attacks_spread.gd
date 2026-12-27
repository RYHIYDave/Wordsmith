## THE ATTACKS SPREAD OUT (hud_anew.gd _attacks, inventory_anew.gd): `--only=attackspread --part=<one of them> --shots=<dir> --phone=2556x1179 --safe=177,0,177,63 --touch=1`
##   page   his own pictures' state: the Cleric, level 6: the row in town, ATTACKS at the Mystic, the pack's corner
##   long   level 30, two words in front and two behind on all three; one attack alone; two; ATTACKS in his own inventory, at the wordsmith's, at the altar, with a ring's row
##   still  nothing of a fight moves the row; a finger put down on a slab: a tap opens, a push walks (or swipes)
##   deals  of all the heroes, a word in front and one behind on each attack: in how many of a hundred deals the row goes small
extends "res://scripts/check_menus_anew.gd"

const Words := preload("res://scripts/words.gd")
const S := preload("res://scripts/slate.gd")


func _state(rows: Array, level: int, held: Dictionary) -> void:
	L.level = level
	L.ring_lit = true
	L.taught = true
	L.word_tried = true
	L.points = 0
	L.words.clear()
	for w in held:
		L.words[w] = held[w]
	var LO = h.loadout
	LO.front = [[], [], []]
	LO.behind = [[], [], []]
	LO.set_level(level, true)
	for i in 3:
		for side in 2:
			var g: Array = LO.front[i] if side == 0 else LO.behind[i]
			for k in g.size():
				g[k] = rows[i][side][k] if i < rows.size() and k < rows[i][side].size() else null
	LO._r = [null, null, null]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	for k in ["met", "low", "quick", "slow", "evade", "flask"]:
		M.guide.set(k, true)
	h.unhurt = true
	h.walked = 9999.0
	# (the wordsmith's own talks heard already)
	for k in ["met", "trip", "life", "wheel", "after"]:
		preload("res://scripts/town_talk.gd").told(M)[k] = true
	L.cleared = 6
	await M.go_to("town", "gate")
	await M.get_tree().create_timer(3.0).timeout
	print("SCREEN ", M.get_viewport().get_visible_rect().size, " hud ", M._hud.position, M._hud.size, " inv ", inv.position, inv.size)
	match M._arg("part"):
		"page":
			await _page()
		"long":
			await _long()
		"still":
			await _still()
		"deals":
			_deals()
	print("ATTACKSPREAD %s: %d checks, WRONG: %s" % [M._arg("part"), n, str(bad)])


const HIS := [[["lightning"], ["power"]], [[], ["poison"]], [["lightning"], ["frost"]]]


func _page() -> void:
	_state(HIS, 6, {"siege": 1})
	L.gold = 579
	h.max_barrier = 110.0
	h.barrier = 106.0
	L.roll_shops()
	await _wait(0.6)
	await _shot("town")
	inv.open_shop("mystic")
	await _wait(0.5)
	inv._focus = 1
	await tab("attacks")
	await _shot("mystic")
	inv.toggle()


const Rings := preload("res://scripts/hold_rings.gd")
const OWN := [[["plundering", "lightning"], ["lightning", "guarding"]], [["guarding", "splitting"], ["stilling", "frenzied"]], [["mirroring", "volatile"], ["bleeding", "plundering"]]]
const MELDED := [[["chainreaction", "cauterize"], ["demolition", "contagion"]], [["powderkeg", "avalanche"], ["chainreaction", "powderkeg"]], [["contagion", "chainreaction"], ["cauterize", "demolition"]]]


## The row's own words for it: how large its letters are, how far from each other and from the ends its blocks stand; and what is wrong with it.
func _row(name: String) -> void:
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	var A = M._hud._anew
	var q: Dictionary = A._row
	var it: Array = []
	for i in 3:
		if h.move_open(i):
			it.append([i, 10.0 + (h.loadout.front[i].size() + h.loadout.behind[i].size()) * 42.0 + 46.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][i]) + 10.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][i], S.LOW) + 8.0])
	var at: Array = []
	for k in it:
		var hw: float = A._aside(k, q["side"]) if not M.pad_live else 0.0
		var r: Array = A._reach(q["lines"][k[0]], q["n"], k[1], hw, 0.0)
		at.append([q["mid"][k[0]] - maxf(r[0], r[2]), q["mid"][k[0]] + maxf(r[1], r[3]), q["mid"][k[0]] - r[0], q["mid"][k[0]] + r[1]])
	var gaps: Array = [at[0][0] - A.left()]
	var apart := INF
	for i in range(1, at.size()):
		gaps.append(at[i][0] - at[i - 1][1])
		apart = minf(apart, at[i][2] - at[i - 1][3])
	gaps.append(A.right() - at[-1][1])
	_line(at[0][0] >= A.left() - 1.0 and at[-1][1] <= A.right() + 1.0 and apart >= 14.0 * q["n"] - 1.0, "%s: letters %d, beside in %d, the spaces %s, names apart %s" % [name, q["n"], q["side"], gaps.map(func(g): return roundi(g)), roundi(apart) if apart < INF else 0])


func _long() -> void:
	_state(OWN, 30, {})
	await _wait(0.5)
	await _row("two words in front and two behind on all three")
	await _shot("long_own")
	_state(MELDED, 30, {})
	await _wait(0.5)
	await _row("the longest melds there are")
	await _shot("long_meld")
	h.first_levels = true
	_state([[["lightning"], []]], 1, {})
	await _wait(0.5)
	await _row("one attack")
	await _shot("one")
	_state([[["lightning"], ["power"]], [["frost"], []]], 4, {})
	await _wait(0.5)
	await _row("two attacks")
	await _shot("two")
	h.first_levels = false
	_state(HIS, 6, {})
	M.pad_live = true
	await _wait(0.4)
	await _row("with a pad")
	await _shot("pad")
	M.pad_live = false
	# ATTACKS: his own inventory, with a ring's row, at the wordsmith's, at the altar
	var many := {}
	for w in ["power", "fire", "frost", "lightning", "poison", "swift", "heavy", "eruption", "thunder", "breaker", "twin", "leech", "precise", "guarding", "hexing", "vast", "pulling", "reaping", "stilling", "culling", "surging", "volatile"]:
		many[w] = 1
	_state(OWN, 30, many)
	inv.toggle()
	await _wait(0.4)
	await tab("attacks")
	await _shot("a_own")
	_page_says("his own inventory")
	var ring := _ring_on()
	await _wait(0.4)
	await _shot("a_ring")
	_page_says("with the ring's row")
	inv.toggle()
	await _wait(0.4)
	await _row("a loaded ring")
	await _shot("ring")
	L.gear["ring1"] = null
	L.meld = "open"
	L.word_stock = ["swift", "poison", "heavy"]
	inv.open_wordsmith()
	await _wait(0.3)
	await tab("attacks")
	await _shot("a_smith")
	_page_says("at the wordsmith's")
	await tap(_hit("swap"))
	await _shot("a_smith_runes")
	_page_says("at the wordsmith's, RUNES open")
	inv.toggle()
	await _wait(0.3)
	inv.open_altar(0, preload("res://scripts/check_audit_looks.gd").Holds.new())
	await _wait(0.3)
	await tab("attacks")
	await _shot("a_altar")
	_page_says("at the altar")
	inv.toggle()
	await _wait(0.3)
	L.roll_shops()
	inv.open_shop("armourer")
	await _wait(0.3)
	await tab("attacks")
	await _shot("a_shop")
	_page_says("at a shop")
	await tap(on(inv._lex_r))
	await _shot("a_shop_runes")
	_line(inv._lex and inv._rb_on == "game", "RUNES at a shop: every word he holds, over the shop's half")
	await tab("stats")
	await _shot("a_shop_stats")
	inv.toggle()


## (needs --holdrings=1: hold_rings.gd is off in the game)
func _ring_on() -> Dictionary:
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items.json"))
	var ring: Dictionary = (_find(data, "ring:2") as Dictionary).duplicate(true)
	ring["unique"] = "stormsignet"
	ring["hold"] = {"w": "frost", "n": 12}
	L.gear["ring1"] = ring
	return ring


## ATTACKS: its slabs high enough, evenly under one another, clear of the line of words.
func _page_says(name: String) -> void:
	var A = inv._nu
	var hs: Array = inv._plates.filter(func(r): return r != null)
	if not inv._ring.is_empty():
		hs.append(inv._ring["plate"])
	var steps: Array = []
	for i in range(1, hs.size()):
		steps.append(hs[i].position.y - hs[i - 1].position.y)
	var first: float = inv._pouch[0]["r"].position.y if not inv._pouch.is_empty() else inv._strip_y
	_line(hs.all(func(r): return r.size.y >= (50.0 if A.over else 63.0)) and steps.max() == steps.min() and inv._rows_end <= first and inv._tabs[-1]["r"].end.x <= inv._done.position.x,
		"%s: slabs %s high, every %s, the rows end at %d, his words begin at %d; letters: tabs %d, names %d, how %d, hits %d" % [name, hs[0].size.y, steps, inv._rows_end, first, A.tab_n, A.name_n, A.how_n, A.hit_n])


func _still() -> void:
	# a finger on a slab, out of a fight
	_state(HIS, 6, {})
	await _wait(0.6)
	var H = M._hud
	await tap(hud(H._plates[0]))
	_line(inv.visible and inv._page == "attacks" and inv._focus == 0, "the first slab tapped: ATTACKS, at that attack")
	inv.toggle()
	await _wait(0.3)
	await tap(hud(H._lunge), 0.5)
	_line(inv.visible and inv._focus == 2, "the third one, let go after half a second: ATTACKS, at that attack")
	inv.toggle()
	await _wait(0.3)
	var from: Vector2 = h.world
	var a: Vector2 = hud(H._plates[0])
	_touch(a, true)
	await M.get_tree().create_timer(0.6).timeout
	_line(not inv.visible and not M._touch.stick["active"] and h.world.distance_to(from) < 0.05, "a finger resting on the first slab: nothing")
	for i in 10:
		_touch(a + Vector2(-6.0, -4.0) * (i + 1), true, true)
		await M.get_tree().process_frame
	await M.get_tree().create_timer(0.5).timeout
	var went: float = h.world.distance_to(from)
	_touch(a + Vector2(-60, -40), false)
	await _wait(0.3)
	_line(went > 0.5 and not inv.visible, "pushed from there: he walks (%.1f tiles), nothing opens" % went)
	from = h.world
	a = hud(H._lunge)
	_touch(a, true)
	for i in 6:
		_touch(a + Vector2(-9.0, -9.0) * (i + 1), true, true)
		await M.get_tree().process_frame
	_touch(a + Vector2(-54, -54), false)
	await _wait(0.6)
	_line(not inv.visible and str(M._touch.asked[0] if not M._touch.asked.is_empty() else "") != "", "pushed from the third slab: %s, nothing opens" % str(M._touch.asked))
	# in a fight
	await M.go_to("floor4", "down")
	await M.get_tree().create_timer(3.0).timeout
	var ring := _ring_on()
	_state([[["lightning"], ["power"]], [["frost"], []]], 4, {})
	var m = null
	for q in M._monsters.list:
		if is_instance_valid(q) and not q.dead and not q.boss and (m == null or q.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = q
	h.world = M._free_near(m.world - Vector2(1, 1).normalized() * 3.0)
	m.state = "chase"
	var t := 0.0
	while not M._in_fight() and t < 4.0:
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	var where := func() -> Array: return [M._hud._anew._row["n"], M._hud._anew._row["mid"].duplicate()]
	for i in 4:
		await M.get_tree().process_frame
	var was: Array = where.call()
	var kept: Array = []
	for step in ["x9", "x0", "struck", "hushed", "level 5: a third attack", "level 15: a second slot"]:
		match step:
			"x9":
				ring["hold"]["n"] = 9
			"x0":
				ring["hold"]["n"] = 0
			"struck":
				h.loadout.strike_out(0, "front", 0)
			"hushed":
				h.loadout.give_back()
				h.hush_t = 1.0
			"level 5: a third attack":
				h.hush_t = 0.0
				h.loadout.set_level(5, true)
			_:
				h.loadout.set_level(15, true)
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		var now: Array = where.call()
		kept.append("%s %s" % [step, "still" if now[0] == was[0] and now[1][0] == was[1][0] and now[1][1] == was[1][1] else "MOVED %s from %s" % [now, was]])
		if step.begins_with("level 5"):
			await _shot("third_in_a_fight")
	_line(M._in_fight() and not kept.any(func(k): return k.contains("MOVED")), "in a fight: %s" % [kept])
	L.gear["ring1"] = null


func _deals() -> void:
	var A = M._hud._anew
	var own: Array = L._words["order"].slice(0, 28)
	var all: Array = L._words["order"] + preload("res://scripts/melds52.gd").T()["order"]
	var W: Dictionary = M._hud._data["words"]
	var rng := RandomNumberGenerator.new()
	rng.seed = 26
	var small := {}
	var lines: Array = []
	var was: String = h.cls
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"] + preload("res://scripts/heroes/six.gd").IDS:
		h.cls = c
		h.loadout.cls = c
		var says := "%s:" % c
		for k in [["words", own], ["words and melds", all]]:
			var low := 0
			for i in 100:
				var rows: Array = []
				for a in 3:
					rows.append([[k[1][rng.randi() % k[1].size()]], [k[1][rng.randi() % k[1].size()]]])
				_state(rows, 6, {})
				var it: Array = []
				for a in 3:
					it.append([a, 10.0 + 84.0 + 46.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][a]) + 10.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][a], S.LOW) + 8.0])
				var q: Dictionary = A._lay_row(it, A.left(), A.right())
				low += int(q["n"] == S.LOW)
			small[k[0]] = int(small.get(k[0], 0)) + low
			says += " %s %d" % [k[0], low]
		lines.append(says)
	# (level 30, two and two of anything there is: how often not even the small letters have room beside their slabs, or at all)
	var over := 0
	var tight := 0
	var none := 0
	var three := 0
	for i in 600:
		h.cls = (["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"] + preload("res://scripts/heroes/six.gd").IDS)[i % 12]
		h.loadout.cls = h.cls
		var rows: Array = []
		var it: Array = []
		for a in 3:
			rows.append([[all[rng.randi() % all.size()], all[rng.randi() % all.size()]], [all[rng.randi() % all.size()], all[rng.randi() % all.size()]]])
			it.append([a, 10.0 + 4.0 * 42.0 + 46.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][a]) + 10.0, S.width(["TAP", "HOLD", "SWIPE+HOLD"][a], S.LOW) + 8.0])
		_state(rows, 30, {})
		var q: Dictionary = A._lay_row(it, A.left(), A.right())
		over += int(q["side"] == S.LOW)
		none += int(q["side"] == 0)
		three += int(q["lines"].values().any(func(l): return l.size() > 2))
		var rs: Array = []
		for a in it:
			rs.append(A._reach(q["lines"][a[0]], q["n"], a[1], A._aside(a, q["side"]), 0.0))
		tight += int(A._spread(rs, A.left(), A.right(), q["n"]).is_empty())
	print("DEALS level 30, two and two: of 600, %d with TAP, HOLD, SWIPE+HOLD small beside the slabs, %d with them over the names, %d with a name on three lines; %d with too little room even so" % [over, none, three, tight])
	h.cls = was
	h.loadout.cls = was
	print("DEALS of a hundred, how many go small: ", "; ".join(lines))
	print("DEALS all twelve: ", small.keys().map(func(k): return "%s %.1f of a hundred" % [k, small[k] / 12.0]))
