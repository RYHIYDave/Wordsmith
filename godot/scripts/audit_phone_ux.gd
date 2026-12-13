## THE PHONE-UX AUDIT (13 Dec 2026, a report branch only: audit/phone-ux; never merged into the game). `--only=phoneux`.
## Pictures every screen a player meets, as a finger shows it, at the window's size, and prints the size of every button it can
## find (in game pixels and in the phone's own points, WS_PT = points per game pixel for the device being played as).
## Changes nothing the game does: only opens screens as a player's presses would, and reads what they lay out.
extends RefCounted

var M
var h
var dir := ""
var shot := 0
var pt := 1.0


func _snap(name: String) -> void:
	shot += 1
	await M._snap("%s/p%02d_%s.png" % [dir, shot, name])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


## One line a button: its name, w x h in game pixels and points; SMALL under 44 points either way.
func _rects(screen: String, list: Array) -> void:
	var small := 0
	var minw := 1e9
	var minh := 1e9
	list = list.filter(func(e): return (e[0] as Rect2).size.x > 0.0 and (e[0] as Rect2).size.y > 0.0)
	for e in list:
		var r: Rect2 = e[0]
		var nm := str(e[1])
		var wpt := r.size.x * pt
		var hpt := r.size.y * pt
		minw = minf(minw, wpt)
		minh = minf(minh, hpt)
		var bad := wpt < 44.0 or hpt < 44.0
		if bad:
			small += 1
		print("UXBTN %s | %s | %dx%d gp | %.0fx%.0f pt%s" % [screen, nm, r.size.x, r.size.y, wpt, hpt, " SMALL" if bad else ""])
	# (buttons nearer than 8 points to each other, edge to edge)
	var close := 0
	for i in list.size():
		for j in range(i + 1, list.size()):
			var a: Rect2 = list[i][0]
			var b: Rect2 = list[j][0]
			if a.size == Vector2.ZERO or b.size == Vector2.ZERO:
				continue
			var gx := maxf(0.0, maxf(a.position.x - b.end.x, b.position.x - a.end.x))
			var gy := maxf(0.0, maxf(a.position.y - b.end.y, b.position.y - a.end.y))
			if maxf(gx, gy) * pt < 8.0:
				close += 1
	print("UXSUM %s | %d buttons | %d under 44 pt | smallest %.0f x %.0f pt | %d pairs closer than 8 pt" % [screen, list.size(), small, minw if list.size() > 0 else 0.0, minh if list.size() > 0 else 0.0, close])


func _hits_of(node) -> Array:
	var out: Array = []
	if node == null:
		return out
	var hs = node.get("_hits")
	if hs is Array:
		for e in hs:
			if e is Array and e.size() >= 2 and e[0] is Rect2:
				out.append([e[0], str(e[1]) + ("" if e.size() < 3 or e[2] == null else ":" + str(e[2]))])
	return out


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	pt = float(OS.get_environment("WS_PT")) if OS.has_environment("WS_PT") else 1.0
	M._touch.on = true
	var vr: Vector2 = M.get_viewport().get_visible_rect().size
	print("UXVIEW window %s, view %s picture px = %s game px, %.3f pt a game px, safe %s" % [DisplayServer.window_get_size(), vr, vr / 2.0, pt, M.safe_insets()])
	var stage := OS.get_environment("WS_STAGE")
	if stage == "" or stage == "title":
		await _title()
	if stage == "" or stage == "play":
		await _play()
	if stage == "first":
		await _first()
	if stage == "death":
		await _death()
	print("UXDONE")


func _title() -> void:
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(4.5)
	await _snap("title")
	var L: Dictionary = ts.layout()
	var list: Array = []
	var items: Array = ts._items()
	for i in items.size():
		list.append([L["rects"][i], items[i][1]])
	_rects("title", list)
	for page in [["options", "title_options"], ["lexicon", "title_lexicon"]]:
		items = ts._items()
		L = ts.layout()
		var p = null
		for i in items.size():
			if items[i][0] == page[0]:
				p = (L["rects"][i] as Rect2).get_center()
		if p == null:
			continue
		ts.press_at(p)
		await _frames(6)
		await M._wait(0.4)
		await _snap(page[1])
		if ts.page == "options":
			var L2: Dictionary = ts.layout()
			var it2: Array = ts._items()
			var l2: Array = []
			for i in it2.size():
				l2.append([L2["rects"][i], it2[i][1]])
			_rects("title_options", l2)
			for i in it2.size():
				if it2[i][0] == "audio":
					ts.press_at((L2["rects"][i] as Rect2).get_center())
					await _frames(6)
					await _snap("title_audio")
					for j in 3:
						Input.action_press("ui_cancel")
						await _frames(2)
						Input.action_release("ui_cancel")
						await _frames(2)
					break
			ts.page = "menu"
			ts.queue_redraw()
			await _frames(6)
		else:
			ts.pointer = Vector2(-50, -50)
			print("UXNOTE title lexicon page=%s open=%s" % [ts.page, ts.lex_open])
			ts.lex_open = false
			ts.page = "menu"
			ts.queue_redraw()
			await _frames(6)
	# NEW GAME: the class cards
	items = ts._items()
	L = ts.layout()
	for i in items.size():
		if items[i][0] == "new":
			ts.press_at((L["rects"][i] as Rect2).get_center())
	await _frames(6)
	await M._wait(0.6)
	await _snap("cards")
	var cc = ts.get("cards")
	if cc != null:
		var CL: Dictionary = cc._layout()
		var cl: Array = []
		var order: Array = cc.K["order"]
		for i in (CL["cards"] as Array).size():
			cl.append([CL["cards"][i], order[i] if i < order.size() else "card%d" % i])
		cl.append([CL["confirm"], "confirm"])
		if CL.get("back") is Rect2:
			cl.append([CL["back"], "back"])
		if CL.get("mode") is Rect2:
			cl.append([CL["mode"], "mode"])
		_rects("cards", cl)
		# (a card picked: its page of what the hero is)
		if cc.has_method("press_at"):
			cc.press_at((CL["cards"][0] as Rect2).get_center())
		await _frames(6)
		await _snap("cards_picked")
		# (a locked hero, the shop's card, the last of them)
		var last: Rect2 = CL["cards"][(CL["cards"] as Array).size() - 1]
		if cc.has_method("press_at"):
			cc.press_at(last.get_center())
			await _frames(6)
			await _snap("cards_locked")
	M._title_down()
	M.get_tree().paused = false
	await _frames(4)


func _play() -> void:
	M.go_to("town", "start")
	await M._wait(2.0)
	h.unhurt = true
	await _snap("town_hud")
	var hud = M._hud
	var hl: Array = [[hud._flask, "flask"], [hud._inv_button, "inventory"], [hud._level_button, "level_up"], [hud._use_button, "use"], [hud._talent_button, "new_talent"]]
	for i in hud._plates.size():
		var pl = hud._plates[i]
		if pl is Rect2:
			hl.append([pl, "plate%d" % i])
		elif pl is Dictionary and pl.get("r") is Rect2:
			hl.append([pl["r"], "plate%d" % i])
	var mini = M._mini
	var W := floorf(mini.size.x / 2.0)
	hl.append([Rect2(W - 14 - 4, mini.MH + 7, 14, 12), "pause"])
	_rects("hud_town", hl)
	# THE GEAR SCREEN and its pages
	var inv = M._inv
	inv.toggle()
	await M._wait(0.5)
	for pg in ["gear", "attacks", "stats", "talents"]:
		inv._page = pg
		inv.queue_redraw()
		await M._wait(0.4)
		await _snap("gear_" + pg)
		var tl: Array = _hits_of(inv)
		for t in inv._tabs:
			tl.append([t["r"], "tab:" + str(t["page"])])
		_rects("gear_" + pg, tl)
	inv._page = "gear"
	inv._press("lex", null)
	await M._wait(0.4)
	await _snap("gear_lexicon")
	_rects("gear_lexicon", _hits_of(inv))
	inv._press("lex", null)
	inv.toggle()
	await M._wait(0.3)
	# THE VENDORS and the town's services
	for sv in ["armourer", "wordsmith", "stash", "lexicon", "stranger"]:
		if sv == "armourer":
			inv.open_shop("armourer")
		elif sv == "wordsmith":
			inv.open_wordsmith()
		else:
			inv.open_service(sv)
		await M._wait(0.5)
		await _snap("service_" + sv)
		_rects("service_" + sv, _hits_of(inv))
		if inv.visible:
			inv.toggle()
		await M._wait(0.2)
	# THE PAUSE PANEL, its audio, the map (on floor 1), death
	mini.show_panel("pause")
	await _frames(4)
	await M._wait(0.2)
	await _snap("pause")
	_rects("pause", _hits_of(mini))
	mini._press("sound")
	await _frames(4)
	await _snap("pause_audio")
	mini.audio = false
	mini.show_panel("")
	await _frames(4)
	M.go_to("floor1", "start")
	await M._wait(2.5)
	h.unhurt = true
	await _snap("floor1_hud")
	mini.show_panel("map")
	await _frames(4)
	await M._wait(0.2)
	await _snap("map")
	mini.show_panel("")
	await _frames(4)
	await _death()


func _death() -> void:
	var mini = M._mini
	if M.place == "town":
		M.go_to("floor1", "start")
		await M._wait(2.5)
	h.unhurt = false
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 6.0 and mini.open != "death":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await M._wait(0.3)
	await _snap("death")
	_rects("death", _hits_of(mini))


## A NEW PLAYER'S FIRST STEPS, as the guide shows them (loot.taught false): town, a few steps, floor 1, a level gained.
func _first() -> void:
	M.loot.taught = false
	M.go_to("town", "start")
	await M._wait(3.0)
	await _snap("first_town_arrive")
	h.walked = 10.0
	await M._wait(2.0)
	await _snap("first_town_walked")
	M.go_to("floor1", "start")
	await M._wait(3.0)
	await _snap("first_floor1_arrive")
	h.walked = 10.0
	await M._wait(3.0)
	await _snap("first_floor1_walked")
	M.loot.points = 5
	await M._wait(1.0)
	await _snap("first_levelup_hud")
	var hud = M._hud
	_rects("hud_levelup", [[hud._flask, "flask"], [hud._inv_button, "inventory"], [hud._level_button, "level_up"], [hud._use_button, "use"], [hud._talent_button, "new_talent"]])
