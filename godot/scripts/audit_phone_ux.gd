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
	if stage == "newplayer":
		await newplayer()
	if stage == "aim":
		await aim()
	if stage == "mistap":
		await mistap()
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


# ---------------------------------------------------------------------------------------------------------------------------
## A TRUE NEW PLAYER (WS_STAGE=newplayer, WS_CLS=warrior|ranger): the hero made on the title's cards (main.gd makes him a level 1
## hero with the first levels' locks, as in play: hero.first_levels and stays_down for this stage only, on this branch), the
## town's people used as a tap on them uses them (town._do of what their prompt says), floors 1 and 2 played by the game's own
## autopilot (check_autorun.gd _play, monsters at full life, he kept alive), every prompt, talk box and line he is told logged
## with the seconds since the game began, and pictured.
var clock := 0.0
var watching := false
var _lb := ""
var _lw := ""
var _nm := 0
var _lplace := ""
var _llevel := -1
var _linv := false
var _lopen := ""
var _lsnap := -99.0
var nsnaps := 0


func _log(what: String, txt: String) -> void:
	print("UXT %6.1f | %s | %s | %s L%d" % [clock, what, txt.replace("\n", " / "), M.place, M.loot.level])


func _watch() -> void:
	while watching:
		await M.get_tree().process_frame
		clock += M.get_process_delta_time()
		var snap_now := ""
		var b: Dictionary = M.guide.banner(false) if M._title == null else {}
		var key := "%s|%s|%s" % [b.get("caption", ""), b.get("text", ""), b.get("sub", "")]
		if key != _lb:
			_lb = key
			if key != "||":
				_log("PROMPT", key)
				snap_now = "prompt"
		var w: String = str(M._hud.words) if M._hud != null else ""
		if w != _lw:
			_lw = w
			if w != "":
				_log("TALK", w)
				snap_now = "talk"
		var msgs: Array = M.loot.msgs
		if msgs.size() < _nm:
			_nm = 0
		while _nm < msgs.size():
			_log("LINE", str(msgs[_nm].get("text", "")))
			_nm += 1
		if M.place != _lplace:
			_lplace = M.place
			_log("PLACE", M.place)
		if M.loot.level != _llevel:
			if _llevel >= 0:
				_log("LEVEL", "level %d, points %d" % [M.loot.level, M.loot.points])
				snap_now = "level"
			_llevel = M.loot.level
		var iv: bool = M._inv != null and M._inv.visible
		if iv != _linv:
			_linv = iv
			_log("GEARSCREEN", "open page=%s shop=%s" % [M._inv._page, M._inv.shop] if iv else "closed")
		if M._mini != null and M._mini.open != _lopen:
			_lopen = M._mini.open
			_log("PANEL", _lopen)
			if _lopen != "":
				snap_now = "panel_" + _lopen
		if snap_now != "" and clock - _lsnap > 1.5 and nsnaps < 70:
			_lsnap = clock
			nsnaps += 1
			await M._snap("%s/n%03d_%05.0fs_%s.png" % [dir, nsnaps, clock, snap_now])


func _np_snap(name: String) -> void:
	nsnaps += 1
	await M._snap("%s/n%03d_%05.0fs_%s.png" % [dir, nsnaps, clock, name])


func _use_station(kind: String) -> String:
	var town = M.town
	if town == null:
		return "no town"
	for s in town.data["stations"]:
		if str(s["kind"]) == kind:
			h.world = Vector2(float(s["x"]) + 0.6, float(s["y"]) + 0.6)
			await _frames(4)
			var pr: Array = town.prompt
			_log("USE", "%s: prompt %s" % [kind, pr])
			if str(pr[1]) != "":
				town._do(str(pr[1]))
			await M._wait(2.5)
			return str(pr[1])
	return "none"


func _close_all() -> void:
	if M._inv.visible:
		M._inv.toggle()
	await _frames(3)


func newplayer() -> void:
	var cls := OS.get_environment("WS_CLS") if OS.has_environment("WS_CLS") else "warrior"
	watching = true
	_watch()
	var ts = M.title_up(M.place)
	await M._wait(3.0)
	await _np_snap("title")
	var items: Array = ts._items()
	var L: Dictionary = ts.layout()
	for i in items.size():
		if items[i][0] == "new":
			ts.press_at((L["rects"][i] as Rect2).get_center())
	await _frames(6)
	var cc = ts.cards
	var CL: Dictionary = cc._layout()
	cc.press_at((CL["cards"][(cc.K["order"] as Array).find(cls)] as Rect2).get_center())
	await _frames(6)
	await _np_snap("card_picked")
	cc.press_at((cc._layout()["confirm"] as Rect2).get_center())
	var t := 0.0
	while M._title != null and t < 10.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_log("BEGUN", "hero %s level %d first_levels %s, moves open %s" % [h.cls, M.loot.level, h.first_levels, [h.move_open(0) if h.has_method("move_open") else "?", h.move_open(1) if h.has_method("move_open") else "?", h.move_open(2) if h.has_method("move_open") else "?"]])
	await M._wait(4.0)
	await _np_snap("town_first_hud")
	# (his thumb on the left: walked a few steps, as the first prompt asks)
	M._touch.stick = {"active": true, "id": 9, "ox": 60.0, "oy": 200.0, "dx": 1.0, "dy": 0.3, "t0": 0, "moved": 30.0}
	await M._wait(1.6)
	M._touch.stick = {"active": false, "id": -1, "ox": 0.0, "oy": 0.0, "dx": 0.0, "dy": 0.0, "t0": 0, "moved": 0.0}
	await M._wait(3.0)
	# (each townsperson as a tap on them uses them: what they say first)
	for k in ["wordsmith", "armourer", "mystic", "stash", "stranger", "lexicon"]:
		await _use_station(k)
		await _np_snap("town_" + k)
		await _close_all()
		await M._wait(1.0)
	# FLOORS 1 AND 2, the autopilot
	var AR = load("res://scripts/check_autorun.gd").new()
	AR.M = M
	AR.h = h
	AR.dir = dir
	for f in [1, 2]:
		if M.place != "floor%d" % f:
			await M.go_to("floor%d" % f, "down" if f > 1 else "stairs")
		await M._wait(2.0)
		M._touch.audit_steer = true
		var r: Dictionary = await AR._play(f, 1.0)
		M._touch.audit_steer = false
		_log("FLOOR", "floor %d played: %s" % [f, r])
		await M._wait(3.0)
		await _np_snap("floor%d_end" % f)
		M._inv.toggle()
		for pg in ["gear", "attacks"]:
			M._inv._page = pg
			M._inv.queue_redraw()
			await M._wait(0.4)
			await _np_snap("floor%d_gear_%s" % [f, pg])
		await _close_all()
	# BACK TO TOWN, what each townsperson says now; the first sale and purchase
	await M.go_to("town", "start")
	await M._wait(3.0)
	await _np_snap("town_back")
	for k in ["wordsmith", "armourer"]:
		await _use_station(k)
		await M._wait(5.0)
		await _np_snap("town_back_" + k)
		await _close_all()
	await _use_station("wordsmith")
	await M._wait(6.0)
	await _np_snap("town_back_wordsmith2")
	await _close_all()
	M.open_shop("armourer")
	await M._wait(0.6)
	var gold0: int = M.loot.gold
	if M.loot.bag.size() > 0:
		M._inv._press("bag", 0)
		await M._wait(0.4)
		await _np_snap("first_sale_picked")
		M._inv._press("bag", 0)
		await M._wait(0.4)
	_log("SALE", "gold %d -> %d" % [gold0, M.loot.gold])
	var g1: int = M.loot.gold
	M.loot.buy("armourer", 0)
	await M._wait(0.4)
	_log("BUY", "gold %d -> %d" % [g1, M.loot.gold])
	await _np_snap("first_purchase")
	await _close_all()
	M._inv.toggle()
	M._inv._page = "attacks"
	M._inv.queue_redraw()
	await M._wait(0.5)
	await _np_snap("town_back_attacks")
	await _close_all()
	await M._wait(2.0)
	watching = false
	_log("END", "level %d, gold %d, words %s, ring %s" % [M.loot.level, M.loot.gold, M.loot.held(), M.loot.ring_lit])


# ---------------------------------------------------------------------------------------------------------------------------
## AUTO AIM, MEASURED (WS_STAGE=aim): for each hero, on floor 1: three monsters held still at about 3, 5.5 and 8 tiles, awake and in
## sight, and a fourth walking up from about 7 tiles to stand 1 tile beside him. For each of the four aim modes, a tap every half
## second for 8 s (WHERE YOU TAP: the tap on the walker as drawn; ONE HAND: no tap, the attack it makes by itself), and where the
## quick attack went (touch.gd `asked`), named as the monster nearest that point. WRONG: the walker within 2.5 tiles and the attack
## at another; or the walker farther and the attack not at the nearest of the four.
func _screen_of(w: Vector2) -> Vector2:
	var cam: Camera2D = M.get_viewport().get_camera_2d()
	var tl: Vector2 = cam.get_screen_center_position() - M.get_viewport().get_visible_rect().size / 2.0 if cam != null else Vector2.ZERO
	return (preload("res://scripts/iso.gd").to_screen(w.x, w.y) - tl) / 2.0


func _touch_at(p: Vector2, down: bool, idx := 5) -> void:
	var e := InputEventScreenTouch.new()
	e.index = idx
	e.pressed = down
	e.position = p * 2.0
	M._touch._input(e)


func _spot(AR, dist: PackedInt32Array, d: float, used: Array) -> Vector2:
	var best := Vector2(-1, -1)
	var bs := 1e9
	for y in M.map.h:
		for x in M.map.w:
			if dist[y * M.map.w + x] < 0:
				continue
			var p := Vector2(x + 0.5, y + 0.5)
			var e := absf(p.distance_to(h.world) - d)
			if e > 0.8 or not M._monsters.sees(h.world, p):
				continue
			var spread := 0.0
			for u in used:
				spread = maxf(spread, (p - h.world).normalized().dot((u - h.world).normalized()))
			var score := e + spread * 2.0
			if score < bs:
				bs = score
				best = p
	return best


func aim() -> void:
	var AR = load("res://scripts/check_autorun.gd").new()
	AR.M = M
	AR.h = h
	AR.dir = dir
	var classes := ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]
	if OS.has_environment("WS_CLS"):
		classes = OS.get_environment("WS_CLS").split(",")
	for c in classes:
		M.set_class(c, true)
		await M.go_to("floor1", "start")
		await M._wait(2.5)
		h = M.hero
		AR.h = h
		h.unhurt = true
		var mons: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.chained != 1)
		for m in mons:
			m.world = Vector2(-500, -500)
			m.state = "sleep"
		var fl: Array = AR._flood(AR._tile_of(h.world))
		var used: Array = []
		var spots: Array = []
		for d in [3.0, 5.5, 8.0, 7.0]:
			var p := _spot(AR, fl[0], d, used)
			used.append(p)
			spots.append(p)
		var four: Array = mons.slice(0, 4)
		print("UXAIM %s spots %s (from %s)" % [c, spots, h.world])
		for mode in ["auto", "tap", "face", "one"]:
			M._touch.mode = mode
			M._touch.lock = null
			for i in 4:
				four[i].world = spots[i]
				four[i].max_life = 1e9
				four[i].life = 1e9
				if four[i].has_method("wake_up"):
					four[i].wake_up()
			var walker = four[3]
			var wrong := 0
			var n := 0
			var went: Array = []
			var t := 0.0
			var next := 0.5
			while t < 8.0:
				await M.get_tree().process_frame
				var dt: float = M.get_process_delta_time()
				t += dt
				h.life = h.max_life
				for i in 3:
					four[i].world = spots[i]
					four[i].life = 1e9
				walker.life = 1e9
				var to: Vector2 = h.world - walker.world
				if to.length() > 1.0:
					walker.world += to.normalized() * minf(1.4 * dt, to.length() - 1.0)
				if t >= next:
					next += 0.5
					M._touch.asked = []
					if mode != "one":
						var p: Vector2 = _screen_of(walker.world) - Vector2(0, 10) if mode == "tap" else Vector2(M.get_viewport().get_visible_rect().size.x / 2.0 * 0.75, M.get_viewport().get_visible_rect().size.y / 2.0 * 0.55)
						_touch_at(p, true)
						await M.get_tree().process_frame
						_touch_at(p, false)
					await _frames(3)
					var a: Array = M._touch.asked
					if a.size() < 2 or a[0] != "quick" or a[1] == null:
						went.append("-")
						continue
					var at: Vector2 = a[1]
					var hit := -1
					var hd := 1.2
					for i in 4:
						if four[i].world.distance_to(at) < hd:
							hd = four[i].world.distance_to(at)
							hit = i
					var meant := 3
					if walker.world.distance_to(h.world) > 2.5:
						var nd := 1e9
						for i in 4:
							if four[i].world.distance_to(h.world) < nd:
								nd = four[i].world.distance_to(h.world)
								meant = i
					n += 1
					if hit != meant:
						wrong += 1
					went.append("ABCW"[hit] if hit >= 0 else "x")
			print("UXAIM %s | %s | attacks %d | wrong %d | %s" % [c, mode, n, wrong, "".join(went)])
	M._touch.mode = "auto"


# ---------------------------------------------------------------------------------------------------------------------------
## MIS-TAPS, PROVED (WS_STAGE=mistap): presses sent as a finger's, and what the game did.
static var ended := false


func mistap() -> void:
	if ended:
		print("UXMIS endrun | the game began again: the press 1 game px inside End run ended the run")
		return
	M.go_to("floor1", "start")
	await M._wait(2.5)
	h.unhurt = true
	var hud = M._hud
	var off: Vector2 = hud.position / 2.0
	var W: float = M.get_viewport().get_visible_rect().size.x / 2.0
	var H: float = M.get_viewport().get_visible_rect().size.y / 2.0
	# (A) the left thumb put down on the flask to move
	M.loot.potions = 3
	h.life = h.max_life * 0.5
	var fc: Vector2 = hud._flask.get_center() + off
	var p0: int = M.loot.potions
	var w0: Vector2 = h.world
	_touch_at(fc, true, 1)
	for i in 10:
		await M.get_tree().process_frame
		var e := InputEventScreenDrag.new()
		e.index = 1
		e.position = (fc + Vector2(3.0 * i, -1.0 * i)) * 2.0
		M._touch._input(e)
	await M._wait(0.5)
	_touch_at(fc + Vector2(30, -10), false, 1)
	await _frames(3)
	print("UXMIS flask | thumb down on the flask (%s) and pushed right 30 game px: flasks %d -> %d, stick %s, he moved %.2f tiles" % [fc, p0, M.loot.potions, M._touch.stick["active"], h.world.distance_to(w0)])
	# (the share of the left 40% (the stick's) taken by the screen's own buttons, and of the right 60% in a fight)
	var left := 0
	var left_ui := 0
	var right := 0
	var right_ui := 0
	for y in range(0, int(H), 2):
		for x in range(0, int(W), 2):
			var p := Vector2(x, y)
			var ui: bool = M._touch._is_ui(p)
			if x < W * 0.4:
				left += 1
				left_ui += 1 if ui else 0
			else:
				right += 1
				right_ui += 1 if ui else 0
	print("UXMIS zones | out of a fight: left 40%% %.1f%% buttons, right 60%% %.1f%% buttons" % [100.0 * left_ui / left, 100.0 * right_ui / right])
	# (B) LEVEL UP in a fight: a point to spend, a monster awake beside him, a tap meant as an attack where the button is
	M.loot.points = 1
	await M._wait(0.5)
	var mons: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead)
	if not mons.is_empty():
		mons[0].world = h.world + Vector2(1.2, 0.3)
		if mons[0].has_method("wake_up"):
			mons[0].wake_up()
	await M._wait(0.4)
	right_ui = 0
	right = 0
	for y in range(0, int(H), 2):
		for x in range(int(W * 0.4), int(W), 2):
			right += 1
			right_ui += 1 if M._touch._is_ui(Vector2(x, y)) else 0
	var lb: Rect2 = hud._level_button
	print("UXMIS levelup | in a fight %s; LEVEL UP at %s (game px); right 60%% now %.1f%% buttons" % [M._in_fight(), lb, 100.0 * right_ui / right])
	var hits0: int = int(h.uses[0]) if h.get("uses") != null else -1
	_touch_at(lb.get_center() + off, true, 2)
	await _frames(2)
	_touch_at(lb.get_center() + off, false, 2)
	await M._wait(0.4)
	print("UXMIS levelup | a tap on it in the fight: gear screen open %s (page %s), the game held %s, attacks %d -> %d" % [M._inv.visible, M._inv._page, M.get_tree().paused, hits0, int(h.uses[0]) if h.get("uses") != null else -1])
	await _snap("mistap_levelup_in_fight")
	await _close_all()
	M.loot.points = 0
	# (C) Audio and End run: their edges, and a press just past Audio's right edge
	var mini = M._mini
	mini.show_panel("pause")
	await _frames(4)
	var hs: Dictionary = {}
	for e in mini._hits:
		hs[str(e[1])] = e[0]
	var snd: Rect2 = hs["sound"]
	var quit: Rect2 = hs["quit"]
	var gap: float = quit.position.x - snd.end.x
	print("UXMIS endrun | Audio %s, End run %s: %.0f game px apart = %.1f pt; from Audio's middle to End run %.0f game px = %.1f pt" % [snd, quit, gap, gap * pt, quit.position.x - snd.get_center().x, (quit.position.x - snd.get_center().x) * pt])
	await _snap("mistap_pause")
	ended = true
	var at: Vector2 = Vector2(snd.end.x + gap + 1.0, snd.get_center().y) + mini.position / 2.0
	_touch_at(at, true, 3)
	await _frames(2)
	_touch_at(at, false, 3)
	await M._wait(2.0)
	print("UXMIS endrun | still here after the press: the run was not ended")
