## ROOM FOR EVERY WORD (his words, 26 Dec 2026: “so the text doesn't get squished and change font size”): `--only=textroom --part=play,gear --level=6|30 --shots=<dir>
## --phone=2556x1179 --safe=177,0,177,63 --touch=1 --menusanew=1`, `--cls=`. check_menus_anew.gd goes through every menu with a finger; wherever it takes a picture, here every
## text drawn in that moment (slate.gd `ear`, pixel_font.gd `ear`) is a rectangle with a size, and
##   OVER     no two lie over one another (what a panel drawn later covers is not there)
##   OUT      none leaves the slab, the slot or the panel it begins in, nor the half of the gear screen, nor the screen
##   SIZES    like things side by side have one size: buttons in a row or under one another, the lines of a list, a column of numbers
## A line for each fault, a picture of each place that has one (<place>.png, the fault's boxes drawn on it). TEXTROOM DONE: how many places, how many faults.
extends "res://scripts/check_menus_anew.gd"

const PF := preload("res://scripts/pixel_font.gd")
var said: Array = []
var places := 0
var faults := {}


func _heard(kind: String, ci: CanvasItem, r: Rect2, s: String, size: int, align: String, c: Color, shift: Vector2) -> void:
	if kind == "old":
		# (the older letters: two dots to a game pixel, on the screens only, not what is written in the world)
		if not ci is Control:
			return
		r = Rect2(r.position * 2.0, r.size * 2.0)
		size *= 2
		shift = Slate.shift
	var o := shift
	if "_xf" in ci:
		o += ci._xf
	said.append({"kind": "text" if kind == "old" else kind, "old": kind == "old", "ci": ci, "r": Rect2(r.position + o, r.size), "s": s, "n": size, "al": align, "c": c, "f": Engine.get_process_frames(), "half": o})


func _shot(name: String) -> void:
	await _look(name)
	# (at a service, the gear screen's other pages beside it too)
	if inv.visible and (inv.shop != "" or inv.altar >= 0 or inv.wsmith == "trade" or inv.svc != "") and name.count("_") == 1:
		var was: String = inv._page
		for pg in ["attacks", "stats", "talents"]:
			inv._page = pg
			await _look("%s_%s" % [name, pg])
		inv._page = was


func _look(name: String) -> void:
	# (painted only for the picture: the waiting between goes many times faster unpainted; needs --fixed-fps)
	RenderingServer.render_loop_enabled = true
	said = []
	Slate.ear = _heard
	PF.ear = _heard
	for i in 3:
		for q in M.get_tree().root.find_children("*", "Control", true, false):
			if q.is_visible_in_tree() and q.get_script() != null:
				q.queue_redraw()
		await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	Slate.ear = Callable()
	PF.ear = Callable()
	places += 1
	var img: Image = M.get_viewport().get_texture().get_image()
	RenderingServer.render_loop_enabled = false
	# (--all=1: a picture of every place, to be looked at: what stands badly without breaking a rule)
	if M._arg("all") == "1":
		img.save_png("%s/%s.png" % [dir, name])
	# (of each canvas item its last whole drawing)
	var last := {}
	for q in said:
		if is_instance_valid(q["ci"]):
			last[q["ci"]] = maxi(int(last.get(q["ci"], 0)), int(q["f"]))
	var out: Array = []
	var by := {}
	for q in said:
		if is_instance_valid(q["ci"]) and q["f"] == last[q["ci"]]:
			by.get_or_add(q["ci"], []).append(q)
	for ci in by:
		_read(ci, by[ci], out)
	if out.is_empty():
		return
	faults[name] = out.size()
	for q in out:
		print("TEXTROOM %s: %s" % [name, q[0]])
		for r in q[1]:
			var b := Rect2i(r.grow(3.0)).intersection(Rect2i(Vector2i.ZERO, img.get_size()))
			for e in [Rect2i(b.position, Vector2i(b.size.x, 1)), Rect2i(b.position + Vector2i(0, b.size.y - 1), Vector2i(b.size.x, 1)), Rect2i(b.position, Vector2i(1, b.size.y)), Rect2i(b.position + Vector2i(b.size.x - 1, 0), Vector2i(1, b.size.y))]:
				img.fill_rect(e, Color.WHITE)
	img.save_png("%s/%s.png" % [dir, name])


func _read(ci: CanvasItem, all: Array, out: Array) -> void:
	var on_: Transform2D = ci.get_global_transform_with_canvas()
	var view: Rect2 = M.get_viewport().get_visible_rect()
	var texts: Array = []
	for i in all.size():
		var q: Dictionary = all[i]
		# (the melding stone's own "?" is drawn from the stone's corner, not the screen's: meld_stone.gd)
		if q["kind"] != "text" or str(q["s"]).strip_edges() in ["", "?"] or (q["c"] as Color).a < 0.25:
			continue
		var r: Rect2 = q["r"]
		# (covered by what was laid over it later; drawn a second time over its own dark edge)
		var gone := false
		for j in range(i + 1, all.size()):
			var o: Dictionary = all[j]
			if o["kind"] == "cover" or o["kind"] == "cut" and (o["c"] as Color).a > 0.6:
				var b: Rect2 = (o["r"] as Rect2).intersection(r)
				if b.size.x <= 0.0 or b.size.y < r.size.y - 4.0 or (o["r"] as Rect2).size.y <= 12.0:
					continue
				# (what is left of it to be seen)
				if b.position.x <= r.position.x + 1.0:
					r = Rect2(b.end.x, r.position.y, r.end.x - b.end.x, r.size.y)
				elif b.end.x >= r.end.x - 1.0:
					r = Rect2(r.position, Vector2(b.position.x - r.position.x, r.size.y))
				gone = gone or r.size.x < 2.0
			elif o["kind"] == "text" and o["s"] == q["s"] and (o["r"] as Rect2).position.distance_to(r.position) < 4.0:
				gone = true
		if gone:
			continue
		# (what lies half over it; at a list's edge, where it runs on out of sight, so it must be)
		for j in range(i + 1, all.size()):
			var o: Dictionary = all[j]
			var b: Rect2 = (o["r"] as Rect2).intersection(r)
			if o["kind"] in ["slab", "slot", "panel"] and b.size.x > r.size.x * 0.4 and b.size.y > 2.0 and not all.slice(j).any(func(k): return k["kind"] == "cover" and (k["r"] as Rect2).intersects(r)):
				out.append(["OVER  '%s' (%d) lies %d deep under a %s" % [q["s"], q["n"], b.size.y, o["kind"]], [on_ * r]])
				break
		# (what it is written on: the last thing laid there before it)
		var home := {}
		var w0: Rect2 = q["r"]
		var from := Vector2(w0.get_center().x if q["al"] == "c" else (w0.end.x - 1.0 if q["al"] == "r" else w0.position.x + 1.0), w0.get_center().y)
		for j in range(i - 1, -1, -1):
			var o: Dictionary = all[j]
			if o["kind"] == "text" or not (o["r"] as Rect2).has_point(from) or o["kind"] == "cut" and (o["c"] as Color).a < 0.6:
				continue
			home = o if o["kind"] != "cover" else {}
			# (a piece of a slab, a slot, a panel or a card: the whole of it)
			for k in range(j - 1, maxi(-1, j - 5), -1):
				var g: Dictionary = all[k]
				if o["kind"] == "cut" and g["kind"] in ["slab", "slot", "panel", "cut"] and (g["r"] as Rect2).grow(1.0).encloses(o["r"]) and (g["r"] as Rect2).get_area() < (o["r"] as Rect2).get_area() * 1.6:
					home = g
			break
		texts.append([q, r, home])
	var at := func(r: Rect2) -> Rect2: return on_ * r
	# OVER
	for i in texts.size():
		for j in range(i + 1, texts.size()):
			var b: Rect2 = (texts[i][1] as Rect2).intersection(texts[j][1])
			if b.size.x > 1.5 and b.size.y > 1.5:
				out.append(["OVER  '%s' (%d) and '%s' (%d), by %d x %d" % [texts[i][0]["s"], texts[i][0]["n"], texts[j][0]["s"], texts[j][0]["n"], b.size.x, b.size.y], [at.call(texts[i][1]), at.call(texts[j][1])]])
	# OUT
	for t in texts:
		var r: Rect2 = t[1]
		var home: Rect2 = view if t[2].is_empty() else t[2]["r"]
		var name: String = "the screen" if t[2].is_empty() else "its " + t[2]["kind"]
		if t[2].is_empty():
			r = at.call(r)
			if "_xf" in ci and ci == inv and (t[0]["half"] as Vector2).x != 0.0:
				# (of the gear screen's own two halves the one it is written in)
				var w: float = inv.size.x / 2.0
				if not inv._tall():
					home = on_ * (Rect2(0, -200, w, 2000) if (t[1] as Rect2).position.x < w else Rect2(w, -200, w, 2000))
					name = "its half"
		elif t[2]["kind"] == "slab":
			# (its face, not its lit edge nor its foot)
			home = Slate.face(home, t[2]["n"] == 1).grow_individual(-1.0, 0.0, -1.0, 0.0)
		elif t[2]["kind"] != "slot":
			home = home.grow_individual(-1.0, 0.0, -1.0, 0.0)
		var over := maxf(maxf(home.position.x - r.position.x, r.end.x - home.end.x), maxf(home.position.y - r.position.y, r.end.y - home.end.y))
		if over > 0.5:
			out.append(["OUT   '%s' (%d) leaves %s by %d" % [t[0]["s"], t[0]["n"], name, ceili(over)], [at.call(t[1])]])
	# SIZES
	var told := {}
	for i in texts.size():
		for j in range(i + 1, texts.size()):
			var a: Dictionary = texts[i][0]
			var b: Dictionary = texts[j][0]
			if a["n"] == b["n"] or maxi(a["n"], b["n"]) > 4 or a["old"] != b["old"]:
				continue
			var ra: Rect2 = texts[i][1]
			var rb: Rect2 = texts[j][1]
			var why := ""
			if not texts[i][2].is_empty() and not texts[j][2].is_empty() and texts[i][2]["kind"] == "slab" and texts[j][2]["kind"] == "slab" and texts[i][2] != texts[j][2]:
				var sa: Rect2 = texts[i][2]["r"]
				var sb: Rect2 = texts[j][2]["r"]
				# (the same line of two buttons as high as each other: side by side, or one under the other)
				var same: bool = absf((ra.get_center().y - sa.position.y) - (rb.get_center().y - sb.position.y)) < 5.0 and absf(sa.size.y - sb.size.y) < 2.0
				var row: bool = absf(sa.position.y - sb.position.y) < 2.0 and maxf(sa.position.x, sb.position.x) - minf(sa.end.x, sb.end.x) < 30.0
				var col: bool = absf(sa.position.x - sb.position.x) < 2.0 and absf(sa.size.x - sb.size.x) < 2.0 and maxf(sa.position.y, sb.position.y) - minf(sa.end.y, sb.end.y) < 30.0
				if same and (row or col):
					why = "two buttons " + ("in a row" if row else "under one another")
			elif texts[i][2].get("kind", "") in ["", "panel"] and texts[j][2].get("kind", "") in ["", "panel"] and a["half"] == b["half"]:
				var left: bool = a["al"] == "l" and b["al"] == "l" and absf(ra.position.x - rb.position.x) < 1.5
				var right: bool = a["al"] == "r" and b["al"] == "r" and absf(ra.end.x - rb.end.x) < 1.5
				if (left or right) and a["c"] == b["c"] and absf(ra.position.y - rb.position.y) < 52.0:
					why = "a list" if left else "a column"
				elif a["al"] == "c" and b["al"] == "c" and absf(ra.get_center().y - rb.get_center().y) < 5.0 and maxf(ra.position.x, rb.position.x) - minf(ra.end.x, rb.end.x) < 160.0:
					why = "in one line"
			if why != "":
				var key := "%s %d %d" % [why, minf(ra.position.y, rb.position.y) / 30.0, a["half"].x]
				if not told.has(key):
					told[key] = true
					out.append(["SIZES %s: '%s' (%d), '%s' (%d)" % [why, a["s"], a["n"], b["s"], b["n"]], [at.call(ra), at.call(rb)]])


func dress() -> void:
	super()
	var lv: int = maxi(1, int(M._arg("level"))) if M._arg("level") != "" else 20
	L.level = lv
	h.loadout.set_level(lv, true)
	if lv >= 30:
		# (the longest there are, and as many and as much as a player may have)
		var LO = h.loadout
		for i in 3:
			for q in [[LO.front[i], ["pressurepoint", "thornshield", "broadspear", "bloodburst", "flashfreeze", "thornspray"]], [LO.behind[i], ["powderkeg", "chainreaction", "demolition", "contagion", "cauterize", "avalanche"]]]:
				for k in q[0].size():
					q[0][k] = q[1][(i * 2 + k) % 6]
		LO._r = [null, null, null]
		L.gold = 1284750
		for w in L._words["order"]:
			L.words[w] = 12
	L.derive()
	h.life = h.max_life


func run(main, hero, d: String) -> void:
	_whole_window()
	RenderingServer.render_loop_enabled = false
	for p in main._arg("part").split(","):
		await _go(main, hero, d, p)
	print("TEXTROOM DONE: %d places, faults in %d: %s" % [places, faults.size(), str(faults)])


func _go(main, hero, d: String, p: String) -> void:
	M = main
	h = hero
	L = M.loot
	inv = M._inv
	dir = d
	if _finger == null:
		for k in ["met", "trip", "life", "wheel", "after"]:
			preload("res://scripts/town_talk.gd").told(M)[k] = true
		_finger = Control.new()
		M.add_child(_finger)
		dress()
		await M.get_tree().create_timer(2.0).timeout
	match p:
		"play": await _play()
		"gear": await _gear()
		"attacks": await _attacks()
		"card": await _rune_card()
		"talents": await _talents()
		"stats": await _stats()
		"panels": await _panels()
		"title": await _title()
		"town1": await _town1()
		"town2": await _town2()
		"test":
			# (its finger does not know of a notch)
			if M._arg("safe") in ["", "0,0,0,0"]:
				await _test_pages()
		"notices": await _notices()
		"heroes": await _heroes()
		"more": await _more()
		"three": await _three()
		"rim": await _rim()
		"burn": await _burn()
	if inv.visible:
		inv.toggle()
	M.get_tree().paused = false
	await _wait(0.2)


## The talk panel with every line there is, the level of the day's panel, a boss's bar and two, the town's line of what to do.
## The lesson at the armourer (burn_lesson.gd), each of its boxes, and the gear screen's card on a rune about to be burned, anywhere else.
func _burn() -> void:
	var C = preload("res://scripts/check_burn_tut.gd").new()
	C.M = M
	C.h = h
	C.loot = L
	C.inv = inv
	C.B = M.burn_lesson
	M._touch.on = true
	M._touch.fake_now = 100000
	const R := {"plundering": 1, "frenzied": 2, "heavy": 1, "pulling": 1, "chainreaction": 1}
	for c in ["warrior", "mage", "spellslinger"]:
		await C._home(c, R, L.BAG)
		await C._use()
		await _look("burn_%s_full_bag" % c)
		await C._choice(0)
		await C._frames(6)
		for keep in [false, true]:
			await C._home(c, R)
			# (one with as long an attack's name as there is)
			if c == "spellslinger":
				M.hero.loadout.put(0, "behind", "frenzied")
			await C._use()
			await _look("burn_%s_asks" % c)
			await C._choice(0)
			for k in range(1, 7):
				await C._asked(k)
				M.burn_lesson.still = true
				await _look("burn_%s_%d%s" % [c, k, "_kept" if keep else ""])
				M.burn_lesson.still = false
				await C._do("no" if keep and k == 5 else "")
			await C._frames(20)
	# (and in the inventory, any day: one modifier, two, a meld's, on a thing with a long name; what came of it)
	await C._home("mage", R)
	var it: Dictionary = L.burn_tut_piece()
	it["name"] = "Thundering Runed Staff of the Mountain"
	L.bag.push_front(it)
	inv.toggle()
	for w in ["heavy", "pulling", "chainreaction"]:
		inv._press("word", w)
		inv._press("bag", 0)
		await C._frames(3)
		await _look("burn_card_%s" % w)
		inv._press("no", null)
	inv._press("word", "heavy")
	inv._press("bag", 0)
	inv._press("yes", null)
	await C._frames(30)
	await _look("burn_card_done")
	M._touch.fake_now = -1


func _more() -> void:
	await M.go_to("town", "gate")
	await _wait(0.5)
	var Talk = preload("res://scripts/town_talk.gd")
	var most := {}
	for k in ["meets", "portal", "todo", "life", "shops", "trip", "next", "remind"]:
		for e in Talk.list_of("wordsmith." + k):
			var line: String = Talk._filled(M, str(e["say"]), {"boss": "THE WARPED WORDSMITH", "card": ""})
			if line.length() > str(most.get("l", "")).length():
				most["l"] = line
	var p = preload("res://scripts/talk_panel.gd").open(M, M.town, "wordsmith", [str(most.get("l", ""))])
	await _wait(0.4)
	await _shot("m_talk")
	if is_instance_valid(p):
		p.get_parent().queue_free()
	M.get_tree().paused = false
	await _wait(0.3)
	p = load("res://scripts/daily/daily_panel.gd").open(M, M.Daily.shown())
	await _wait(0.8)
	await _shot("m_daily")
	if is_instance_valid(p):
		p.get_parent().queue_free()
	M.get_tree().paused = false
	await _wait(0.3)
	# (THE RECORD STONE's page, both tabs, the most there is to write: record_page.gd)
	p = load("res://scripts/record_page.gd").open(M)
	for c in p._heads["at"]:
		M.deepest[c] = 188
		p._new[c] = true
	await _wait(0.3)
	await _shot("m_record")
	p.tab = "daily"
	await _wait(0.3)
	await _shot("m_recordday")
	if is_instance_valid(p):
		p.close()
	M.deepest = {}
	await _wait(0.3)
	await _shot("m_town")


## THREE PICTURES, the same in any build: in a level with foes round him, GEAR with a full bag, ATTACKS at a shop (his Cleric, level 6, his words as on 26 December).
func _three() -> void:
	L.level = 6
	var LO = h.loadout
	LO.set_level(6, true)
	for i in 3:
		LO.front[i].fill(null)
		LO.behind[i].fill(null)
	LO.front[0][0] = "lightning"
	LO.behind[0][0] = "power"
	LO.behind[1][0] = "poison"
	LO.front[2][0] = "lightning"
	LO.behind[2][0] = "frost"
	LO._r = [null, null, null]
	L.points = 0
	L.derive()
	h.unhurt = true
	seed(11)
	await M.go_to("floor2", "down")
	await M.get_tree().create_timer(4.0).timeout
	M._hud.floor_card = {}
	var k := 0
	for q in M._monsters.list:
		if is_instance_valid(q) and not q.boss and not q.dead:
			if k < 5:
				q.world = h.world + [Vector2(2.2, -0.6), Vector2(3.0, 0.6), Vector2(1.4, 1.8), Vector2(3.2, 1.9), Vector2(-0.4, 2.8)][k]
			k += 1
	await M.get_tree().create_timer(0.5).timeout
	M._hud.floor_card = {}
	await _look("three_play")
	await M.go_to("town", "gate")
	await _wait(0.6)
	await _touch_open()
	await _look("three_gear")
	inv.toggle()
	await _wait(0.3)
	L.cleared = 3
	seed(5)
	L.roll_shops()
	inv.open_shop("mystic")
	await _wait(0.4)
	inv._page = "attacks"
	await _wait(0.3)
	await _look("three_attacks")


func _touch_open() -> void:
	inv.toggle()
	inv._page = "gear"
	await _wait(0.4)


## WHAT HEARS THE FINGER IS LARGER THAN WHAT IS DRAWN (slate.gd spot, apart, near): the edge of every such place touched, above, under, left and right of what is drawn, in play, on the
## gear screen's pages, in the pause panel. A line each: "RIM OK" or "RIM WRONG".
func _edge(r: Rect2) -> Array:
	var c := r.get_center()
	return [Vector2(c.x, r.position.y + 2.0), Vector2(c.x, r.end.y - 3.0), Vector2(r.position.x + 2.0, c.y), Vector2(r.end.x - 3.0, c.y)]


func _rims(what: String, place: Rect2, drawn: Rect2, to_view: Callable, before: Callable, done: Callable) -> void:
	var missed: Array = []
	for i in 4:
		await before.call()
		await tap(to_view.call(_edge(place)[i]))
		if not done.call():
			missed.append(["over", "under", "left", "right"][i])
	print("RIM %s: %s, drawn %d x %d, heard on %d x %d dots%s" % ["OK" if missed.is_empty() else "WRONG", what, drawn.size.x, drawn.size.y, place.size.x, place.size.y, "" if missed.is_empty() else ": not heard at its rim " + str(missed)])


func _rim() -> void:
	L.points = 0
	h.unhurt = true
	await M.go_to("town", "gate")
	await _wait(0.6)
	inv.toggle()
	await _wait(0.3)
	# (for whoever lays a page into the gear screen's window)
	print("PANEL the window %d x %d dots, the row of pages from %d, %d high; under it from y %d to the foot, x %d to %d" % [inv._hw(), inv._vh(), inv._tabs[0]["r"].position.y, inv._tabs[0]["r"].size.y, inv._page_y, inv._nu.x0, inv._nu.x1])
	inv.toggle()
	var hv := func(p: Vector2) -> Vector2: return p + M._hud.position
	var two := func(r: Rect2) -> Rect2: return Rect2(r.position * 2.0, r.size * 2.0)
	var shut := func() -> void:
		if inv.visible:
			inv.toggle()
		M._mini.show_panel("")
		await _wait(0.2)
	var u := func(r: Rect2, w: float, high: float) -> Rect2: return Rect2(r.get_center() - Vector2(w, high) / 2.0, Vector2(w, high))
	await shut.call()
	await _rims("the pack", two.call(M._hud._inv_button), u.call(two.call(M._hud._inv_button), 54.0, 54.0), hv, shut, func() -> bool: return inv.visible)
	await _rims("the pause button", two.call(M._mini._pause_spot(floorf(M._mini.size.x / 2.0))), two.call(M._mini._pause_r(floorf(M._mini.size.x / 2.0))), func(p: Vector2) -> Vector2: return p + M._mini.position, shut,
		func() -> bool: return M._mini.open == "pause")
	for i in 2:
		await _rims("the slab of attack %d" % (i + 1), two.call(M._hud._plates[i]), u.call(two.call(M._hud._plates[i]), M._hud._plates[i].size.x * 2.0, 36.0), hv, shut, func() -> bool: return inv.visible and inv._page == "attacks" and inv._focus == i)
	# the gear screen
	var gv := func(p: Vector2) -> Vector2: return inv._to_screen(p) + inv.position
	var open := func(pg: String) -> void:
		if not inv.visible:
			inv.toggle()
		inv._page = pg
		inv._word = ""
		inv._rb_on = ""
		inv._lex = false
		await _wait(0.2)
	await open.call("gear")
	var tabs: Array = inv._tabs.map(func(q): return q["r"]) + [inv._done]
	var heard: Array = Slate.apart(tabs)
	for i in 4:
		var pg: String = inv._tabs[i]["page"]
		await _rims("the tab %s" % pg.to_upper(), heard[i], tabs[i], gv, open.bind("stats" if pg != "stats" else "gear"), func() -> bool: return inv._page == pg)
	# (on GEAR a slot of his gear stands under it: there they meet in the middle)
	await _rims("DONE", heard[4], tabs[4], gv, open.bind("stats"), func() -> bool: return not inv.visible)
	await open.call("gear")
	var line: Array = inv._pouch.slice(0, 6).map(func(c): return c["r"]) + [inv._lex_r]
	# (over the line of words the bag's own things and his gear stand near: what lies on them is theirs)
	var all: Array = line + inv._cells.map(func(c): return c["r"])
	var words: Array = Slate.apart(all)
	for i in [0, 3]:
		await _rims("the word %d of his line" % (i + 1), words[i], line[i], gv, open.bind("gear"), func() -> bool: return inv._word == inv._pouch[i]["w"])
	await _rims("RUNES", words[6], line[6], gv, open.bind("gear"), func() -> bool: return inv._lex or inv._rb_on != "")
	await open.call("attacks")
	var plates: Array = inv._plates.filter(func(q): return q != null)
	var socks: Array = inv._slots.map(func(c): return c["r"])
	var places: Array = Slate.apart(plates + socks)
	for i in plates.size():
		await _rims("the slab of attack %d on ATTACKS" % (i + 1), places[i], plates[i], gv, func() -> void:
			await open.call("attacks")
			inv._focus = (i + 1) % 3, func() -> bool: return inv._focus == i)
	await shut.call()
	# the pause panel
	M._mini.show_panel("pause")
	await _wait(0.3)
	var again := func() -> void:
		M._mini.audio = false
		M._mini.show_panel("pause")
		await _wait(0.2)
	for q in M._mini._hits.duplicate():
		if q[1] in ["resume", "sound"]:
			await _rims("PAUSED, %s" % str(q[1]).to_upper(), two.call(q[0]), u.call(two.call(q[0]), q[0].size.x * 2.0, Slate.TALL), func(p: Vector2) -> Vector2: return p + M._mini.position, again,
				func() -> bool: return M._mini.open == "" if q[1] == "resume" else M._mini.audio)
	await shut.call()
