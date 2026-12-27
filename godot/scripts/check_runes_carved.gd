## THE CARVED RUNES, EVERYWHERE (runes_carved.gd): `--only=runescarved --part=<one of them> --shots=<dir> --phone=1266x585 --touch=1`
##   table  every word the game knows has its rune, in every size, and none is empty; no old stone is left on a sheet
##   menus  the play bar, the bag, the RUNES panel, a rune's card, ATTACKS
##   town   the wordsmith's shelf, the meld bench and its flight, the daily floor's panel
##   floor  a rune on the ground, over a marked monster, a word found, a word door (a word struck out: check_censor_anew.gd --what=poses --pose=take)
##   signs  the melds' signs where they flare over what is struck (fx_m52kit.gd _glyph), the words the Physician holds, the letters of a ring's circle (hold_rings.gd; --holdrings=1: the circle itself)
##   title  the lexicon, the cards of the heroes that bring a word of their own
## Everything is opened by a finger, as check_menus_anew.gd does it, or set down as the game sets it down.
extends "res://scripts/check_menus_anew.gd"

const Carved := preload("res://scripts/runes_carved.gd")
const Words := preload("res://scripts/words.gd")
const HELD := {"power": 3, "fire": 1, "frost": 2, "lightning": 1, "eruption": 1, "thunder": 1, "poison": 2, "swift": 1, "twin": 1, "leech": 1, "volatile": 1, "heavy": 1, "precise": 1, "hexing": 1, "guarding": 1,
	"static": 1, "charnel": 1, "shatter": 1, "breaker": 1, "power2": 1, "hornet": 1, "mercy": 1, "slowburn": 1, "bloodlust": 1, "powderkeg": 1, "haymaker": 1, "crown": 1, "smoking": 1}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	dress()
	L.words.clear()
	for w in HELD:
		L.words[w] = HELD[w]
	await M.get_tree().create_timer(2.0).timeout
	match M._arg("part"):
		"table":
			_table()
			await _kept()
		"menus":
			await _menus()
		"town":
			await _bench()
		"floor":
			await _floor()
		"signs":
			await _signs()
		"title":
			await _title()
			await _cards()
	print("RUNESCARVED %s: %d checks, WRONG: %s" % [M._arg("part"), n, str(bad)])


func _table() -> void:
	var known: Array = Words.ids()
	for w in L._words["order"] + preload("res://scripts/melds52.gd").T()["order"] + preload("res://scripts/melds52.gd").T().get("extra", {}).keys() + preload("res://scripts/class_words.gd").order() + preload("res://scripts/class_melds.gd").order():
		if not known.has(w):
			known.append(w)
	var none: Array = known.filter(func(w): return not Carved.has(w))
	_line(none.is_empty(), "%d words the game knows, without a rune: %s" % [known.size(), none])
	none = known.filter(func(w): return not L.pics.has("word:" + w) or not M._hud._data["pics"].has("word:" + w))
	_line(none.is_empty(), "not on the shared sheets: %s" % [none])
	var img: Image = L.sheet.get_image()
	none = known.filter(func(w): return img.get_region(Rect2i(L.pics["word:" + w]["rect"])).get_used_rect().size.x < 20)
	_line(none.is_empty(), "empty there: %s" % [none])
	var wrong: Array = []
	var ms := 0
	var most := 0
	for w in Carved.words():
		for s in [36, 48, 60, 72, 96, 144]:
			var t0 := Time.get_ticks_usec()
			var t: Texture2D = Carved.pic(w, s)
			var dt := Time.get_ticks_usec() - t0
			ms += dt
			most = maxi(most, dt)
			var u := t.get_image().get_used_rect().size if t != null else Vector2i.ZERO
			if t == null or t.get_width() != s or u.x < int(s * 0.94) or u.y < int(s * 0.94):
				wrong.append("%s %d %s" % [w, s, u])
	_line(wrong.is_empty(), "%d runes in six sizes opened, %.2f ms each, the longest %.1f; wrong: %s" % [Carved.words().size(), ms / 1000.0 / (Carved.words().size() * 6), most / 1000.0, wrong])
	_line(Carved._open.size() <= Carved.KEPT, "%d of them kept open" % Carved._open.size())


## A rune drawn once and left on the screen, with every other rune opened after it, and the smallest: neither turns into a white square.
func _kept() -> void:
	var c := Control.new()
	c.draw.connect(func():
		c.draw_rect(Rect2(0, 0, 400, 200), Color.BLACK)
		Carved.into(c, "power", Rect2(20, 20, 48, 48))
		Carved.into(c, "power", Rect2(100, 20, 24, 24))
		Carved.into(c, "power", Rect2(140, 20, 144, 144)))
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	layer.add_child(c)
	await _wait(0.2)
	for w in Carved.words():
		Carved.pic(w, 60)
	await _wait(0.2)
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var white: Array = []
	for r in [Rect2i(20, 20, 48, 48), Rect2i(100, 20, 24, 24), Rect2i(140, 20, 144, 144)]:
		var u := 0
		for y in r.size.y:
			for x in r.size.x:
				u += int(img.get_pixel(r.position.x + x, r.position.y + y).v > 0.97 and img.get_pixel(r.position.x + x, r.position.y + y).s < 0.05)
		if u > r.get_area() / 10:
			white.append("%d: %d of %d dots white" % [r.size.x, u, r.get_area()])
	_line(white.is_empty(), "a rune left on the screen stays there while %d others are opened; gone white: %s" % [Carved.words().size(), white])
	await _shot("kept")
	layer.queue_free()


func _menus() -> void:
	h.loadout.put(0, "front", "frost")
	h.loadout.put(0, "behind", "fire")
	h.loadout.put(1, "front", "eruption")
	await _wait(0.6)
	await _shot("play")
	await tap(hud(M._hud._inv_button))
	_line(inv.visible and inv._page == "gear", "the pack tapped: the gear screen")
	await _wait(1.0)
	await _shot("bag")
	await tap(on(inv._lex_r))
	_line(inv._lex, "RUNES tapped: his words")
	await _wait(0.8)
	await _shot("runes")
	inv._rb.open_card("frost")
	await _wait(0.4)
	await _shot("card")
	inv._rb.open_card("breaker")
	await _wait(0.4)
	await _shot("card_meld")
	inv._rb.card = ""
	await tap(on(inv._lex_r))
	await tab("attacks")
	_line(inv._page == "attacks", "ATTACKS tapped")
	await _wait(0.6)
	await _shot("attacks")


func _bench() -> void:
	await M.go_to("town", "gate")
	await _wait(0.5)
	L.level = 20
	L.gold = 5000
	L.ring_lit = true
	L.meld = "open"
	M.quest610.dust = 40
	L.word_stock = ["swift", "poison", "heavy"]
	inv.open_wordsmith()
	await _wait(0.5)
	await _shot("shelf")
	await tap(_hit("ws_tab"))
	_line(inv.wsmith == "meld", "MELD tapped: the bench")
	inv._ms_lay("fire")
	inv._ms_lay("frost")
	await _wait(0.9)
	await _shot("bench")
	await tap(_hit("ws_meld"))
	_line(not inv._ms.anim.is_empty(), "MELD tapped")
	for q in [["melt", 0.36], ["gather", 1.5], ["made", 2.3]]:
		while not inv._ms.anim.is_empty() and float(inv._ms.anim["t"]) < q[1]:
			await M.get_tree().process_frame
		await _shot("bench_" + q[0])
	var made: String = inv._ms.waiting()
	_line(made != "", "it makes %s" % made)
	_touch(_hit("ms_take"), true)
	await M.get_tree().process_frame
	_touch(_at, false)
	await M.get_tree().create_timer(0.2, true).timeout
	await _shot("bench_flight")
	await _wait(0.8)
	inv.toggle()
	await _wait(0.3)
	var p = load("res://scripts/daily/daily_panel.gd").open(M, M.Daily.shown())
	await _wait(0.8)
	await _shot("daily")
	_line(p != null and is_instance_valid(p), "the daily floor's panel")


func _floor() -> void:
	await M.go_to("floor4", "down")
	await M.get_tree().create_timer(4.0).timeout
	var H = M._hud
	H.floor_card = {}
	h.loadout.put(0, "front", "frost")
	h.loadout.put(0, "behind", "fire")
	var m = null
	for q in M._monsters.list:
		if is_instance_valid(q) and not q.dead and not q.boss and (m == null or q.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = q
	if m != null:
		h.world = M._free_near(m.world - Vector2(1, 1).normalized() * 3.0)
		m.elite = true
		m.carries = ["lightning", "breaker"]
	for q in [["fire", Vector2(1.6, -1.2)], ["shatter", Vector2(-1.8, 1.0)], ["power", Vector2(0.6, 2.0)]]:
		L._word(h.world + q[1], q[0], true)
	await _wait(1.0)
	await _shot("ground_and_mark")
	_line(L._drops.filter(func(d): return d["kind"] == "word").size() == 3 and m != null, "three runes lie there; a monster marked: %s" % (m.kind if m != null else "none"))
	L.toast = {"word": "lightning", "t": 0.7, "big": true}
	await _shot("found_big")
	L.toast = {"word": "breaker", "t": 0.7, "big": false}
	await _shot("found")
	L.toast = {}
	# the words as the Censor throws them and holds them (act2/censor_fight_marks.gd _sign), over this floor
	var c := Control.new()
	c.scale = Vector2(2, 2)
	c.draw.connect(func():
		var Marks = load("res://scripts/act2/censor_fight_marks.gd")
		for i in 4:
			Marks._sign(c, ["frost", "power", "breaker", "poison"][i], Vector2(60 + i * 70, 170), 1.0 + i % 2, 1.0))
	var layer := CanvasLayer.new()
	layer.layer = 90
	M.add_child(layer)
	layer.add_child(c)
	await _wait(0.4)
	await _shot("censors_words")
	layer.queue_free()
	_line(true, "four words in the Censor's own light")
	# a door that wants a word
	var door = null
	for d in M.map.doors:
		if str(d["kind"]) == "worddoor":
			door = d
	_line(door != null, "a word door on this floor: %s" % (door["word"] if door != null else ""))
	if door != null:
		var mid := Vector2(float(door["middle"]["x"]), float(door["middle"]["y"]))
		h.world = mid + (Vector2(0, 1.6) if door["alongX"] else Vector2(1.6, 0))
		await _wait(1.0)
		await _shot("door")


func _cards() -> void:
	var ts = M.title_up(M.place)
	await _wait(0.4)
	ts.open_cards()
	var cc = ts.cards
	cc.no_mode = true
	for sg in [cc.picked, cc.carried]:
		for q in sg.get_connections():
			sg.disconnect(q["callable"])
	await _wait(0.6)
	for i in cc.K["order"].size():
		if cc.K["order"][i] in preload("res://scripts/class_words.gd").T()["of"].keys():
			await tap(cc._layout()["cards"][i].get_center() * 2.0)
			await _wait(0.4)
			await _shot("hero_" + str(cc.K["order"][i]))
	_line(true, "the heroes with a word of their own: %s" % [cc.K["order"].filter(func(c): return preload("res://scripts/class_words.gd").T()["of"].has(c))])


const FLARES := [["constellation", "star"], ["splinter", "jolt"], ["frostlock", "lock"], ["web", "wrap"], ["strangler", "vines"], ["anchor", "stun"], ["spore", "puff"], ["coven", "mark"],
	["jinx", "mark"], ["reel", "hook"], ["doom", "thorn"], ["stagnation", "hold"]]


func _signs() -> void:
	await M.go_to("floor4", "down")
	await M.get_tree().create_timer(3.0).timeout
	M._hud.floor_card = {}
	for q in M._monsters.list:
		if is_instance_valid(q) and not q.boss:
			q.visible = false
			q.world += Vector2(400, 400)
	var fx = M.fx
	fx.holds = false
	for i in FLARES.size():
		var at: Vector2 = h.world + Vector2(1, -1) * (float(i % 6) - 2.5) * 1.9 + Vector2(1, 1) * (float(i / 6) * 3.4 - 0.6)
		fx.m52fx.handle({"id": FLARES[i][0], "what": FLARES[i][1], "x": at.x, "y": at.y, "r": 1.0, "m": null})
	await M.get_tree().create_timer(0.12).timeout
	await _shot("signs_flare")
	await M.get_tree().create_timer(1.5).timeout
	# (the Powder Keg's mark, bare on the ground, half way through its fuse and nearly at its end: the looks from before the attacks' new kit, which a hero without one still has)
	var Kit = preload("res://scripts/attack_kit.gd")
	var kit_was: bool = Kit.ON
	Kit.ON = false
	await M.get_tree().create_timer(1.0).timeout
	for q in [[0.55, "keg_half"], [1.2, "keg_hot"]]:
		M.wakes.list = [{"kind": "rune", "x": h.world.x + 2.6, "y": h.world.y + 2.6, "r": 2.0, "t": q[0], "dur": 1.4, "element": "fire", "dmg": 0.0, "slow": 0.0, "tick": 99.0, "skill": 0, "meld": "powderkeg"}]
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		await _shot(q[1])
	M.wakes.list = []
	Kit.ON = kit_was
	# (--holdrings=1, the rings' switch: a circle of theirs written on the floor round him)
	if h.rings != null:
		h.rings.circles.append({"x": h.world.x, "y": h.world.y, "r": 4.0, "t": 0.0, "dur": 1.0, "mode": "write", "col": Color("#ff9a3c"), "n": 14, "spin": 0.2})
		await M.get_tree().create_timer(0.9).timeout
		await _shot("signs_ring")
		await M.get_tree().create_timer(0.6).timeout
	# (the Physician's word, held over him, and the ring's circles: painted by their own hands on a layer of their own)
	var c := Control.new()
	var Ph = load("res://scripts/act2/ph_anew_marks.gd")
	var Rings = load("res://scripts/hold_rings.gd")
	var rg = Rings.new()
	c.draw.connect(func():
		c.draw_rect(Rect2(0, 0, 1300, 600), Color("#14121f"))
		var ws := ["splitting", "blight", "contagion", "poison", "frost", "lightning", "guarding", "reaping", "eruption", "shatter", "leech", "culling"]
		for i in ws.size():
			Ph._held(c, 50.0 + (i % 6) * 100.0, 60.0 + (i / 6) * 60.0, ws[i], 1.0)
		c.draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		for i in Rings.GLYPHS.size():
			rg._glyph(c, i, Vector2(60.0 + i * 70.0, 200.0), 1.0, Rings.CYAN[3])
			rg._glyph(c, i, Vector2(60.0 + i * 70.0, 240.0), 2.0, Rings.CYAN[3]))
	var layer := CanvasLayer.new()
	layer.layer = 90
	M.add_child(layer)
	layer.add_child(c)
	await _wait(0.4)
	await _shot("signs_held")
	layer.queue_free()
	var none: Array = Carved.words().filter(func(w): return Carved.cells(w).size() != 16 or Carved.cells(w).any(func(r): return r.length() != 16) or "".join(Carved.cells(w)).count("X") + "".join(Carved.cells(w)).count("o") < 20)
	_line(none.is_empty(), "%d signs of sixteen by sixteen cells; none or next to nothing in: %s" % [Carved.words().size(), none])
