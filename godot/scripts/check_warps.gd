## WARPS, THEIR CHECK (warps.gd): `--only=warps --warps=1 --what=<one of these> --shots=<dir>`; a line each, OK or WRONG.
##   roll    ten thousand floors dealt: none to floor 5, a third from 6 to 20, all past 20, none in the last hall, never the same twice running, none of a mechanic not met
##   kept    the offer and the choice written and read back; an old save; the switch off: nothing of it
##   look    (with a screen; `--warp=chains --card=quarry --lv=7`) the portal touched with a real touch, the choice, a tap beside it, the warped floor taken, the line on arrival
##   count   (`--warp=... --cards=quarry,ward --lv=12`) each card laid plain and warped: who is on it, how many of each, how long it took, memory
extends RefCounted

const Save := preload("res://scripts/save.gd")
const PR := preload("res://scripts/portal_run.gd")
const W := preload("res://scripts/warps.gd")
var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> bool:
	n += 1
	if not ok:
		bad.append(n)
	print("WARPS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])
	return ok


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	# (nobody looks between the pictures; it needs --fixed-fps, and goes should the game ever get GPU particles)
	if DisplayServer.get_name() != "headless":
		RenderingServer.render_loop_enabled = false
	for w in (M._arg("what") if M._arg("what") != "" else "roll,kept").split(","):
		await call("_" + w)
	print("WARPS DONE %d lines, %d wrong %s" % [n, bad.size(), bad])


func _put(lv: int, card: String) -> void:
	var cls: String = M._arg("cls") if M._arg("cls") != "" else "warrior"
	M.set_class(cls, true)
	var r: Dictionary = M.trial_run(cls, mini(lv, 20))
	r.merge({"way": mini(lv, 20), "cleared": lv - 1, "depth": mini(lv, 20), "oneLife": true, "ring": true, "asked": true, "endless": maxi(0, lv - 20)}, true)
	M.in_endless = false
	Save.restore_run(M, r)
	M.portal = {"level": lv, "card": card, "deck": PR.in_deck().filter(func(q): return q != card), "last": card, "talk": {"met": true, "trip": true, "wheel": true, "big": lv}}
	if lv > 20:
		M.endless_floor = PR.floor_of(M)
	M.loot.taught = true
	h.walked = 1000.0
	h.unhurt = true


func _roll() -> void:
	var was: String = W.force
	W.force = ""
	W.dice = RandomNumberGenerator.new()
	W.dice.seed = 5
	M.talk_said = {}
	M.loot.chained_told = false
	M.loot.chained_beaten = []
	var got := {}
	var wrong: Array = []
	var of := [0, 0]
	for part in 2:
		if part == 1:
			for k in W.ALL:
				if W.ALL[k].get("meet", "") != "":
					W.met(M, W.ALL[k]["meet"])
		for one in 250:
			var p: Dictionary = PR.fresh()
			var last := ""
			for lv in range(2, 31):
				PR.deal(p, lv)
				W.roll(M, p)
				var id: String = W._of(p)
				if id != "":
					if lv < W.FROM or p["card"] == "last" or not W.knows(M, id) or (id == last and W.ALL.size() > 1 and part == 1) or not W.fits(id, p["card"]):
						wrong.append([lv, p["card"], id])
					last = id
				elif lv > 20 and p["card"] != "last" and part == 1:
					wrong.append([lv, p["card"], "none"])
				if part == 1 and lv >= W.FROM and lv <= 20:
					of[0] += 1
					of[1] += 1 if id != "" else 0
				if part == 1 and id != "":
					got[id] = int(got.get(id, 0)) + 1
	_line(wrong.is_empty() and absf(float(of[1]) / of[0] - 1.0 / W.ONE_IN) < 0.04, "500 heroes to floor 30: %d of %d floors from 6 to 20 warped; of each %s; wrong %s" % [of[1], of[0], got, wrong.slice(0, 5)])
	W.force = was
	W.dice = null


func _kept() -> void:
	var was: String = W.force
	W.force = ""
	var bad_: Array = []
	for yes in [true, false]:
		_put(7, "quarry")
		M.portal["warp"] = {"id": "chains", "level": 7, "took": yes}
		M.portal["warped"] = "chains"
		var p0: Dictionary = M.portal.duplicate(true)
		Save.restore_run(M, JSON.parse_string(JSON.stringify(Save.run_of(M))))
		W.enter(M, "floor6")
		if str(M.portal.get("warp")) != str(p0["warp"]) or M.portal.get("warped") != "chains" or W.here != ("chains" if yes else "") or W.offered(M) != "chains":
			bad_.append([yes, M.portal, W.here])
	_line(bad_.is_empty(), "the offer and the choice, written and read back: %s" % str(bad_))
	_put(7, "quarry")
	var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
	Save.restore_run(M, s)
	_line(not M.portal.has("warp") and W.offered(M) == "", "a save without one: none")
	s["portal"]["warp"] = {"id": "nothing", "level": 7, "took": true}
	Save.restore_run(M, s)
	W.enter(M, "floor6")
	var a: bool = not M.portal.has("warp") and W.here == ""
	s["portal"]["warp"] = {"id": "chains", "level": 6, "took": true}
	Save.restore_run(M, s)
	_line(a and not M.portal.has("warp"), "one nobody knows, one of another floor: none")
	s["portal"]["warp"] = {"id": "chains", "level": 7, "took": true}
	W.WARPS = false
	Save.restore_run(M, s)
	W.enter(M, "floor6")
	PR.home(M, 7)
	_line(W.here == "" and not M.portal.has("warp") and not Save.run_of(M)["portal"].has("warp") and W.offered(M) == "", "the switch off: nothing of it")
	W.WARPS = true
	W.force = was


func _shot(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		# (drawn only for its pictures, see `run`)
		RenderingServer.render_loop_enabled = true
		for i in 6:
			await M.get_tree().process_frame
		await M._snap("%s/%s.png" % [M._arg("shots"), name])
		RenderingServer.render_loop_enabled = false


## A finger on the glass at `p`, the window's dots.
func _tap(p: Vector2) -> void:
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * p
		e.pressed = down
		Input.parse_input_event(e)
		for i in 4:
			await M.get_tree().process_frame


func _till(what: Callable, secs: float) -> bool:
	var t0 := Time.get_ticks_msec()
	while not what.call() and Time.get_ticks_msec() - t0 < secs * 1000.0:
		await M.get_tree().process_frame
	return what.call()


func _look() -> void:
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 7
	var card: String = M._arg("card") if M._arg("card") != "" else "quarry"
	_put(lv, card)
	var id: String = W.force if W.force != "" else "chains"
	W.force = ""
	M.portal["warp"] = {"id": id, "level": lv, "took": false}
	M._build(M.home_place(), "start")
	M._arrived()
	await M._wait(1.0)
	var P = M.town.portal
	h.world = M._free_near(Vector2(P.at.x - 0.2, P.at.y + 4.6))
	h._place()
	await M._wait(1.5)
	_line(M.talk == null and P.state == "still", "he stands before the portal, not touched: nothing opens")
	await _tap(M.town.way_out.on_screen().get_center())
	print("WARPS    touched at %s: errand %s, on %s, asked %s, %.1f off" % [M.town.way_out.on_screen().get_center(), M._touch.errand, M._touch.on, M.town.way_out._asked, M.town.way_out.far()])
	_line(await _till(func(): return M.talk != null, 10.0) and P.state == "still", "touched: the choice, the wheel still")
	if M.talk == null:
		var O = M.town.way_out
		print("WARPS    %.1f off, asked %s, near %s, free %s, settled %s, wheel %s, offered '%s', errand %s, title %s, cards %s, going %s, portal %s" % [O.far(), O._asked, O.near(), O._free(), O.settled(), P.state, W.offered(M), M._touch.errand, M._title, M._cards, M._going, M.portal.get("warp")])
	await M._wait(0.6)
	await _shot("choice_%s" % id)
	await _tap(Vector2(40, 40))
	await M._wait(1.0)
	_line(M.talk == null and P.state == "still" and not M.get_tree().paused, "a touch beside it: closed, the wheel still")
	await _tap(M.town.way_out.on_screen().get_center())
	await _till(func(): return M.talk != null, 10.0)
	await M._wait(0.5)
	var which: String = "plain" if M._arg("take") == "plain" else "warped"
	await _tap((M.talk.get(which) as Rect2).get_center() + M.talk.position)
	_line(M.talk == null and M.portal["warp"]["took"] == (which == "warped"), "the button pressed: %s" % which)
	_line(await _till(func(): return not M.is_home(M.place) and not M._going, 90.0), "through the portal: %s, the warp there: %s" % [M.place, W.here])
	await M._wait(1.3)
	await _shot("arrive_%s" % id)
	_line(W.here == (id if which == "warped" else ""), "on the floor: %s" % W.line())
	M._mini.show_panel("pause")
	await M._wait(0.5)
	await _shot("pause_%s" % id)


## Who is on the floor as it is laid.
func _who() -> Dictionary:
	var d := {"all": 0, "rare": 0, "champion": 0, "chained": 0, "runes": 0, "royal": 0}
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or m.boss:
			continue
		d["all"] += 1
		d["champion"] += 1 if m.champion else 0
		d["rare"] += 1 if m.elite and not m.champion else 0
		d["chained"] += 1 if m.chained == 1 else 0
		d["runes"] += m.carries.size()
		d["royal"] += 1 if str(m.get("royal")) not in ["", "<null>"] else 0
	d["bells"] = M._monsters.bells.get("plan", {}).get("bells", []).size()
	var q = M.quest610
	d["holds"] = (q.holds.data["holds"].size() if q.holds != null else 0) + (q.rooms.data["holds"].size() if q.rooms != null else 0)
	d["tear"] = M.rift != null
	d["crowds"] = M._monsters.horde.crowds.size() if M._monsters.horde != null else 0
	return d


func _count() -> void:
	var id: String = W.force
	var lv := int(M._arg("lv")) if M._arg("lv") != "" else 12
	for card in (M._arg("cards").split(",") if M._arg("cards") != "" else PackedStringArray(PR.cards().filter(func(c): return c != "prison"))):
		for w in ["", id]:
			W.force = w
			_put(lv, card)
			seed(77)
			M.visit_next = 1234
			var t0 := Time.get_ticks_msec()
			M.go_warp("floor%d" % PR.floor_of(M))
			await M._wait(0.5)
			print("WARPS    %s %s: %s, laid in %d ms, %d MB" % [card, w if w != "" else "plain", str(_who()).replace('"', ""), Time.get_ticks_msec() - t0, OS.get_static_memory_usage() / 1048576])
	W.force = id
