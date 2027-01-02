## WARPS, THEIR CHECK (warps.gd): `--only=warps --what=<one of these> --shots=<dir>`; a line each, OK or WRONG.
##   roll    ten thousand floors dealt: none to floor 5, a third from 6 to 20, all past 20, none in the last hall, never the same twice running, none of a mechanic not met
##   kept    the offer and the choice written and read back; an old save
##   look    (with a screen; `--warp=chains --card=quarry --lv=7`) the portal touched with a real touch, the choice, a tap beside it, the warped floor taken, the line on arrival
##   chest   the chest of BOUNTY, shut and opened, after the app is closed and the floor picked up again
##   hers    (`--warp=runaways|feud --cards=quarry,ward --lv=12`) the hero's Smoke and a decoy of his there: a Runaway alone in Smoke, two in it, a decoy by it; a Feuder in the
##           middle of its blow at another as the Smoke or the decoy comes: nobody left standing in a blow, no Runaway's blow at the hero
##   oldsave (`--file=<what allheroes --part=write wrote>`) a save from before the warps, its next floor 6 or more: won, the choice comes; nothing else of the save changed
##   count   (`--warp=... --cards=quarry,ward --lv=12`) each card laid plain and warped: who is on it, how many of each, how long it took, memory
extends RefCounted

const Save := preload("res://scripts/save.gd")
const PR := preload("res://scripts/portal_run.gd")
const W := preload("res://scripts/warps.gd")
const FK := preload("res://scripts/floor_keep.gd")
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
	if DisplayServer.get_name() != "headless" and M._arg("film") != "1":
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
				elif lv > 20 and p["card"] != "last" and not W.UNFIT.has(p["card"]) and part == 1:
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
	# (the daily floor, a trial, the town: never under a warp, whatever his own next floor is offered as, and that is left as it was)
	_put(7, "quarry")
	M.portal["warp"] = {"id": "chains", "level": 7, "took": true}
	var got := []
	W.enter(M, "floor6")
	got.append(W.here)
	var was_d = M.daily
	M.daily = {"day": 1}
	W.enter(M, "floor6")
	got.append_array([W.here, W.offered(M)])
	M.daily = was_d
	var was_t: int = int(M.trial)
	M.trial = 6
	W.enter(M, "floor6")
	got.append_array([W.here, W.offered(M)])
	M.trial = was_t
	W.enter(M, "town")
	got.append(W.here)
	_line(got == ["chains", "", "", "", "", ""] and M.portal["warp"] == {"id": "chains", "level": 7, "took": true}, "his floor, the daily one (on it, offered), a trial's, the town: %s" % [got])
	W.force = was


## (check_warps_film.gd)
func _film() -> void:
	await load("res://scripts/check_warps_film.gd").new().run(M, h, M._arg("shots"))


func _chest() -> void:

	var was: String = W.force
	W.force = "bounty"
	_put(12, "quarry")
	for step in 4:
		if step == 0:
			M.visit_next = 1234
			M.go_warp("floor%d" % PR.floor_of(M))
			await M._wait(0.5)
		else:
			# (the app gone, and begun again)
			M._build(M.home_place(), "start")
			await M._wait(0.3)
			Save.restore_run(M, kept)
			var k: Dictionary = FK.begin(M, kept)
			if not _line(not k.is_empty(), "opened again on %s" % k.get("place", "nothing")):
				return
			M._build(str(k["place"]), "start")
			FK.put_back(M, k)
			await M._wait(0.3)
		var B = W._bounty
		var here: Array = M.map.props.filter(func(p): return p.get("bounty", false))
		match step:
			0:
				_kill(B.marks[0]["m"])
				await M._wait(0.3)
			1:
				_line(B.fell == 1 and here.is_empty(), "one fallen, closed and opened: %d fallen, no chest" % B.fell)
				for q in B.marks:
					if not q["dead"]:
						_kill(q["m"])
				await M._wait(0.3)
			2:
				_line(here.size() == 1 and int(here[0]["state"]) == 0 and not B.chest._shut.is_empty(), "all three fallen, closed and opened: the chest stands, shut, at %s" % B.at)
				for c in M._place.get_children():
					if c.get_script() != null and c.get_script().resource_path.ends_with("/props.gd"):
						c._open(here[0])
			3:
				_line(here.size() == 1 and int(here[0]["state"]) == 1, "the chest opened, closed and opened: open, nothing to take twice")
		var run: Dictionary = Save.run_of(M)
		run["keep"] = FK.of(M)
		kept = JSON.parse_string(JSON.stringify(run))
	W.force = was


var kept := {}


func _shot(name: String) -> void:
	if DisplayServer.get_name() != "headless":
		# (drawn only for its pictures, see `run`)
		RenderingServer.render_loop_enabled = true
		for i in 6:
			await M.get_tree().process_frame
		await M._snap("%s/%s.png" % [M._arg("shots"), name])
		RenderingServer.render_loop_enabled = M._arg("film") == "1"


## A finger on the glass at `p`, the window's dots.
func _tap(p: Vector2) -> void:
	# (nothing drawn while the finger is down, a film's frames too: a touch is measured by the clock on the wall, and a slow one is a hold)
	var drew: bool = RenderingServer.render_loop_enabled
	if DisplayServer.get_name() != "headless":
		RenderingServer.render_loop_enabled = false
	for down in [true, false]:
		var e := InputEventScreenTouch.new()
		e.index = 0
		e.position = M.get_viewport().get_final_transform() * p
		e.pressed = down
		Input.parse_input_event(e)
		for i in 4:
			await M.get_tree().process_frame
	RenderingServer.render_loop_enabled = drew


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
	print("WARPSFILM the choice at frame %d" % Engine.get_process_frames())
	await M._wait(4.0 if M._arg("film") == "1" else 0.5)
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
	var at := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss:
			at[str(m.world.snapped(Vector2(0.1, 0.1)))] = true
	d["stacked"] = d["all"] - at.size()
	# (the thickest spot: how many within 14m of one of them)
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss).map(func(m): return m.world)
	d["near"] = 0
	for a in L:
		d["near"] = maxi(d["near"], L.filter(func(b): return a.distance_squared_to(b) < 196.0).size())
	d["way"] = W.Lay.road(M._monsters, M.map).size()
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


func _lying(kind: String) -> int:
	return M.loot._drops.filter(func(d): return d["kind"] == kind).size()


func _kill(m) -> void:
	m.chained = 0 if m.chained == 1 else m.chained
	m.max_life = 1.0
	m.life = 0.0
	m.shield = 0.0
	m._die()


## `works`: `--warp=toll --cards=quarry,ward --lv=12`: what the warp promises, done: the chains broken, the bells rung, the doors opened, ...
func _works() -> void:
	for card in M._arg("cards").split(","):
		var id: String = W.force
		_put(int(M._arg("lv")) if M._arg("lv") != "" else 12, card)
		seed(77)
		M.visit_next = int(M._arg("visit")) if M._arg("visit") != "" else 1234
		M.go_warp("floor%d" % PR.floor_of(M))
		await M._wait(0.8)
		if W.here != id:
			_line(false, "%s: the floor is under '%s'" % [card, W.here])
			continue
		if has_method("_w_" + id):
			await call("_w_" + id, card)


func _w_chains(card: String) -> void:
	var held: Array = M.chained_rares.filter(func(c): return c.held() and c.taken)
	var ok := 0
	var fine := 0
	if not held.is_empty() and DisplayServer.get_name() != "headless":
		h.world = M._free_near(held[held.size() / 2].m.world + Vector2(2.4, 2.4))
		h._place()
		await M._wait(1.2)
		await _shot("chained_%s" % card)
	# (pack by pack: nothing till the last of it has fallen)
	var packs := {}
	for cr in held:
		packs.get_or_add(cr.m.pack_id if cr.m.pack_id >= 0 else -100 - packs.size(), []).append(cr)
	var early := 0
	var two := 0
	for k in packs:
		two += 1 if packs[k].any(func(cr): return cr.m.carries != packs[k][0].m.carries or cr.bonus != packs[k][0].bonus) else 0
		var w0 := _lying("word")
		for cr in packs[k]:
			var m = cr.m
			cr.unchain()
			await M._wait(0.8)
			fine += 1 if m.chained == 2 and m.state != "sleep" else 0
			early += _lying("word") - w0
			_kill(m)
			await M._wait(0.1)
		ok += 1 if _lying("word") == w0 + 1 else 0
	_line(ok == mini(packs.size(), W.RUNE_PACKS) and fine == held.size() and early == 0 and two == 0 and ok > 0, "%s: %d chained in %d packs (%d with two runes), %d freed and awake; %d packs left one rune each, %d runes before a pack was done" % [card, held.size(), packs.size(), two, fine, ok, early])


func _w_toll(card: String) -> void:
	var b = M.bells
	var D: Dictionary = b.D
	var map = M.map
	var far: PackedInt32Array = M._monsters.horde._far
	var off: Array = (D["plan"]["bells"] + [D["plan"]["muffled"]]).filter(func(q): return [Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1)].all(func(d): return far[floori(q["y"] + d.y) * map.w + floori(q["x"] + d.x)] < 0))
	var road: int = M._monsters.horde.road.size()
	b.start()
	h.world = M._free_near(Vector2(D["plan"]["bells"][0]["x"], D["plan"]["bells"][0]["y"]) + Vector2(3, 0))
	await M._wait(9.0)
	var boss: Vector2 = Vector2.ZERO
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m.world
	_line(off.is_empty() and b.risen > 0 and not b.in_hush(boss.x, boss.y) and b.in_hush(h.world.x, h.world.y), "%s: %d bells, %d out of reach, the way %d long, %d seconds; %d risen in 9 s; the boss's hall outside" % [card, b.bells_n(), off.size(), road, b.limit, b.risen])
	await _shot("toll_%s" % card)
	var was := _lying("gear")
	var worst := 0
	for i in b.bells_n():
		var t0 := Time.get_ticks_usec()
		b.ring(i)
		b._show_fog()
		worst = maxi(worst, Time.get_ticks_usec() - t0)
		await M._wait(0.3)
	_line(b.phase == "won" and _lying("gear") - was >= 8, "%s: all rung: %s, %d pieces of gear; a bell rung costs %.1f ms at most" % [card, b.phase, _lying("gear") - was, worst / 1000.0])


func _w_siege(card: String) -> void:
	var q = M.quest610
	var n_open := 0
	var said: Array = []
	for H in [q.holds, q.rooms]:
		if H == null:
			continue
		for k in H.data["holds"].size():
			H.st[k]["words"] = ["fire"]
			var d: bool = H.open_door(k)
			await H.through(k, true)
			await M._wait(3.0)
			var up: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and H.st[k]["packs"].has(m.pack_id)).size()
			if d and H.inside == k and up > 0:
				n_open += 1
			said.append("%s, %d in the first wave" % ["open" if d else "shut", up])
			await H.through(k, false)
			await M._wait(0.5)
	_line(n_open == W.HOLDS, "%s: %d strongholds open and fight: %s" % [card, n_open, said])


func _w_crown(card: String) -> void:
	var packs := {}
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and str(m.get("royal")) not in ["", "<null>"]:
			packs.get_or_add(m.pack_id, []).append(m)
	for k in packs:
		for m in packs[k]:
			_kill(m)
		await M.get_tree().process_frame
	_line(_lying("card") == packs.size() and packs.size() >= 12, "%s: %d packs serve a royal, %d cards" % [card, packs.size(), _lying("card")])


func _w_tears(card: String) -> void:
	var T = null
	for c in M._place.get_children():
		if c is W.Lay.Tears:
			T = c
	var n0 := 0
	var at: Array = []
	while M.rift != null and n0 < 8:
		n0 += 1
		at.append(M.rift.at)
		var r = M.rift
		if r.rip != null:
			r.rip.queue_free()
			r.rip = null
		r._to("done")
		await M._wait(W.Lay.Tears.NEXT + 1.0)
		if M.rift == r:
			break
	var near := INF
	for i in at.size():
		for j in i:
			near = minf(near, at[i].distance_to(at[j]))
	_line(T != null and n0 >= 3 and near >= W.Lay.Tears.APART, "%s: %d came one after another, %.0f apart at the least" % [card, n0, near])


func _w_champions(card: String) -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	var small: Array = L.filter(func(m): return m.rarity == "warped")
	var words: Array = small.map(func(m): return m.words.size())
	var was := [_lying("gear"), _lying("word")]
	for m in small:
		_kill(m)
	_line(L.all(func(m): return m.champion) and words.min() >= 1 and words.max() == 1, "%s: %d more along the way; %d enemies, %d not champions, %d to %d words each; the %d ordinary ones left %d pieces of gear, %d runes" % [card, L.filter(func(m): return m.pack_id >= 8800 and m.pack_id < 8900).size(), L.size(), L.filter(func(m): return not m.champion).size(),
		words.min(), words.max(), small.size(), _lying("gear") - was[0], _lying("word") - was[1]])


func _w_swarm(card: String) -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	var off: Array = L.filter(func(m): return not M.map.fits(m.world.x, m.world.y, 0.2))
	var at := {}
	for m in L:
		at[str(m.world.snapped(Vector2(0.1, 0.1)))] = true
	_line(off.size() <= 30 and L.size() - at.size() <= 40, "%s: %d enemies, %d of them not on open floor %s, %d in a place of its own" % [card, L.size(), off.size(), off.slice(0, 4).map(func(m): return m.kind), at.size()])


func _w_oneword(card: String) -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
	# (not the floor's own chained rare, nor the few a floor lays later than its packs: the garden's swans)
	L = L.filter(func(m): return m.chained == 0)
	var odd: Array = L.filter(func(m): return m.words != [W.word] and m.kind != "pswan")
	for m in L:
		_kill(m)
	var runes: Array = M.loot._drops.filter(func(d): return d["kind"] == "word").map(func(d): return str(d.get("word", d.get("w", "?"))))
	var H = M._monsters.horde
	_line(H != null and H.crowds.size() >= 3 and not H._plain(str(H.crowds[0]["kind"])).is_empty(), "%s: %d crowds can come" % [card, H.crowds.size() if H != null else 0])
	_line(odd.is_empty() and runes.all(func(w): return w == W.word), "%s: %d enemies, %d with other words %s; runes left: %s" % [card, L.size(), odd.size(), odd.slice(0, 3).map(func(m): return [m.kind, m.words]), runes])


## He walks up to each Runaway: how long till he has caught it, and what its sack held; it never struck him.
func _w_runaways(card: String) -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.warped_by is W.Folk.Runaway)
	var took: Array = []
	var ran: Array = []
	var left: Array = []
	for m in L:
		h.world = M._free_near(m.world + Vector2(4, 0))
		h._place()
		M._monsters._flow_in = 0.0
		M._monsters.wake(m)
		var from: Vector2 = m.world
		var t := 0.0
		if took.size() == 1:
			await M._wait(1.0)
			await _shot("runaways_%s" % card)
			t = 1.0
		# (on foot, at a hero's own pace, by the way to it)
		while t < 40.0 and h.world.distance_to(m.world) > 1.3:
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			var f: PackedInt32Array = M._monsters.flow_to(m.world) if Engine.get_process_frames() % 6 == 0 or took_f.is_empty() else took_f
			took_f = f
			h.world += _down(f, h.world) * 4.6 / 30.0
			h._place()
		took.append(snappedf(t, 0.1))
		ran.append(snappedf(from.distance_to(m.world), 0.1))
		took_f = PackedInt32Array()
		var was := _lying("gear")
		_kill(m)
		await M._wait(0.1)
		left.append(_lying("gear") - was)
	_line(L.size() == W.Folk.SACKS and took.max() < 40.0 and left.all(func(q): return q == W.Folk.SACK_GEAR), "%s: %d runaways (%s), caught after %s s, %s m from where they stood; gear each %s" % [card, L.size(), L.map(func(m): return m.kind if is_instance_valid(m) else "?"), took, ran, left])


var took_f := PackedInt32Array()
func _down(f: PackedInt32Array, p: Vector2) -> Vector2:
	var w: int = M.map.w
	var x := floori(p.x)
	var y := floori(p.y)
	var best: int = f[y * w + x]
	var to := p
	for dy in range(-1, 2):
		for dx in range(-1, 2):
			var o: int = f[(y + dy) * w + x + dx]
			if o >= 0 and (o < best or best < 0) and (dx == 0 or dy == 0 or f[y * w + x + dx] >= 0 and f[(y + dy) * w + x] >= 0):
				best = o
				to = Vector2(x + dx + 0.5, y + dy + 0.5)
	return (to - p).normalized() if to != p else Vector2.ZERO


func _w_bounty(card: String) -> void:
	var B = W._bounty
	var who: Array = B.marks.map(func(q): return "%s%s life %d" % [q["m"].kind, " (rare)" if q["m"].elite else " (champion)" if q["m"].champion else " (plain)", q["m"].max_life])
	var way: Array = W.Lay.road(M._monsters, M.map)
	var at: Array = B.marks.map(func(q): return way.map(func(p): return p.distance_to(q["m"].world)).min())
	h.world = M._free_near(B.marks[0]["m"].world + Vector2(2.4, 2.4))
	h._place()
	await M._wait(1.2)
	await _shot("bounty_%s" % card)
	for q in B.marks.duplicate():
		_kill(q["m"])
		await M._wait(0.3)
	var ok: bool = B.chest != null and not B.chest.p.is_empty()
	var was := 0
	if ok:
		h.world = M._free_near(B.at + Vector2(1.6, 1.6))
		h._place()
		await M._wait(0.3)
		await _shot("bounty_chest_%s" % card)
		for c in M._place.get_children():
			if c.has_method("_open") and c.get("loot") != null and c.get("sfx") != null and c.get("look") != null and c.get_script().resource_path.ends_with("props.gd"):
				was = _lying("gear")
				c._open(B.chest.p)
				was = _lying("gear") - was
	_line(ok and B.marks.size() == 3 and was == W.Folk.CHEST_RARES and not B.chest._shut.is_empty() and not B.chest._open.is_empty(), "%s: %s, %s m from the way; the chest %s, %d pieces of gear in it, drawn %s" % [card, who, at.map(func(d): return snappedf(d, 0.1)),
		"stands" if ok else "MISSING", was, [B.chest._shut.size(), B.chest._open.size()] if ok else []])


## He stands by and looks on: how many of each side fell in 17 seconds at each of three places.
func _w_feud(card: String) -> void:
	var F = null
	for c in M._place.get_children():
		if c is W.Folk.Feud:
			F = c
	var n0: Array = F.all.map(func(L): return L.size())
	var spots: Array = []
	for m in F.all[0]:
		if spots.size() < (int(M._arg("spots")) if M._arg("spots") != "" else 3) and not spots.any(func(p): return p.distance_to(m.world) < 20.0) and F.all[1].any(func(o): return o.world.distance_to(m.world) < 7.0):
			spots.append(m.world)
	var shot := false
	for p in spots:
		h.world = M._free_near(p + Vector2(5, 5))
		h._place()
		await M._wait(5.0)
		if not shot:
			shot = true
			await _shot("feud_%s" % card)
		await M._wait(12.0)
	var fell: Array = F.all.map(func(L): return L.filter(func(m): return not is_instance_valid(m) or m.by_foe).size())
	_line(W.kinds.size() == 2 and fell[0] + fell[1] > 0 and not spots.is_empty(), "%s: %s; %s of them, %d places, %s fell to the other side" % [card, W.line(), n0, spots.size(), fell])


func _hers() -> void:
	for card in M._arg("cards").split(","):
		_put(int(M._arg("lv")) if M._arg("lv") != "" else 12, card)
		seed(77)
		M.visit_next = 1234
		M.go_warp("floor%d" % PR.floor_of(M))
		await M._wait(0.8)
		h.unhurt = true
		if W.here == "runaways":
			await _hers_runaways(card)
		else:
			await _hers_feud(card)


func _oldsave() -> void:
	var was_: String = W.force
	W.force = ""
	var all: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(M._arg("file")))
	for c in all.keys().slice(0, int(M._arg("heroes")) if M._arg("heroes") != "" else 3):
		var run: Dictionary = all[c]
		run["oneLife"] = true
		if run.get("portal") is Dictionary:
			run["portal"].erase("warp")
			run["portal"].erase("warped")
		W.dice = RandomNumberGenerator.new()
		W.dice.seed = hash(c)
		var read := func() -> void:
			M.talk_said = {}
			M.loot.bag = []
			Save.restore_run(M, run.duplicate(true))
			M._restored = run
			M.set_class(c, false)
			M.restore_talents(run)
		read.call()
		var s: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
		# (`visit`, `t`: of this start of the game, nothing of his; `portal`: apart, below)
		var differ: Array = run.keys().filter(func(k): return not k in ["visit", "portal"] and JSON.stringify(run[k]) != JSON.stringify(s.get(k)))
		var lv: int = int(M.portal["level"])
		_line(lv >= W.FROM and not M.portal.has("warp") and W.offered(M) == "", "%s: an old save read, floor %d (%s) next; as the save has it, no warp; keys that differ: %s" % [c, lv, M.portal["card"], differ])
		var n_ := [0, 0]
		var ill: Array = []
		for i in 200:
			read.call()
			PR.home(M, lv)
			var a: Dictionary = JSON.parse_string(JSON.stringify(Save.run_of(M)))
			n_[0] += 1
			n_[1] += 1 if W.offered(M) != "" else 0
			ill.append_array(a.keys().filter(func(k): return not k in ["visit", "portal"] and JSON.stringify(a[k]) != JSON.stringify(s.get(k)) and not ill.has(k)))
			ill.append_array((a["portal"] as Dictionary).keys().filter(func(k): return not k in ["level", "card", "deck", "last", "talk", "warp", "warped", "sung"] and not (s["portal"] as Dictionary).has(k) and not ill.has(k)))
		_line(n_[1] > 30 and n_[1] < 110 and ill.is_empty(), "%s: floor %d won and home, %d times: the choice offered %d times; else changed: %s" % [c, lv, n_[0], n_[1], ill])
		# (and in town, by a touch)
		while W.offered(M) == "":
			read.call()
			PR.home(M, lv)
		var p0: Dictionary = M.portal["warp"].duplicate()
		M.portal["talk"] = {"met": true, "trip": true, "wheel": true, "big": lv + 1}
		M._build(M.home_place(), "start")
		M._arrived()
		await M._wait(1.0)
		h.world = M._free_near(Vector2(M.town.portal.at.x - 0.2, M.town.portal.at.y + 4.6))
		h._place()
		await M._wait(1.5)
		await _tap(M.town.way_out.on_screen().get_center())
		var up: bool = await _till(func(): return M.talk != null, 10.0)
		_line(up and M.portal["warp"]["id"] == p0["id"], "%s: the portal touched: the choice, %s" % [c, p0])
		if up:
			await _shot("oldsave_%s" % c)
			M.talk.choose("")
			await M._wait(0.3)
	W.dice = null
	W.force = was_


func _smoke(m, secs: float) -> void:
	h.cw.smoked[m.get_instance_id()] = {"m": m, "t": secs, "k": 0.4, "i": 0, "born": 0.0}
	m._cd = minf(m._cd, 0.1)


func _decoy(at: Vector2, secs: float) -> Dictionary:
	var d := {"x": at.x, "y": at.y, "t": secs, "r": 5.0, "size": 0.4}
	M._monsters.decoys.append(d)
	return d


## What `m` does for `secs`: how long it is at a blow (of its own rules' acts, or a windup not meant for a decoy or for another enemy), how long it stood in one state "act" with no act.
func _watch(m, secs: float, near := true) -> Dictionary:
	var d := {"at_him": 0.0, "stuck": 0.0, "moved": 0.0, "blows": 0}
	var was: Vector2 = m.world
	var t := 0.0
	var swung := false
	while t < secs and is_instance_valid(m) and not m.dead:
		if near and h.world.distance_to(m.world) > 2.0:
			h.world = M._free_near(m.world + Vector2(1.2, 0.0))
			h._place()
		await M.get_tree().process_frame
		t += 1.0 / 30.0
		if not is_instance_valid(m) or m.dead:
			break
		d["moved"] += was.distance_to(m.world)
		was = m.world
		var act: bool = m.h2 != null and m.h2.get("act") != null
		var smoke: bool = m._turn_on != null or m.h2 != null and m.h2.get("_smoke_blow") != null
		# (the climb out of the ground is no blow)
		var climbs: bool = act and m.h2.acts()[m.h2.act["i"]].get("forced", false)
		act = act and not climbs
		d["blows"] += 1 if smoke and not swung else 0
		swung = smoke
		if act or (m.state == "windup" and not smoke and not m._decoy_swing):
			d["at_him"] += 1.0 / 30.0
		if m.state == "act" and not act and not climbs and not smoke and (m.warped_by == null or not "blow" in m.warped_by or float(m.warped_by.blow.get("t", 0.0)) == float(d.get("bt", -1.0))):
			d["stuck"] += 1.0 / 30.0
		d["bt"] = float(m.warped_by.blow.get("t", -2.0)) if m.warped_by != null and "blow" in m.warped_by else -2.0
	for k in d:
		d[k] = snappedf(float(d[k]), 0.1)
	d.erase("bt")
	return d


func _hers_runaways(card: String) -> void:
	var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.warped_by is W.Folk.Runaway)
	for m in L:
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.dead and not o.boss and not L.has(o) and o.world.distance_to(m.world) < 16.0:
				o.queue_free()
				M._monsters.list.erase(o)
	var kinds := {}
	for m in L:
		if not kinds.has(m.kind):
			kinds[m.kind] = m
	for k in kinds:
		var m = kinds[k]
		m.max_life = 1e7
		m.life = 1e7
		h.world = M._free_near(m.world + Vector2(1.5, 0))
		h._place()
		M._monsters.wake(m)
		var tag := "%s, %s%s" % [card, k, " (rules of its own)" if m.h2 != null else ""]
		_smoke(m, 6.0)
		var a: Dictionary = await _watch(m, 6.0)
		_line(a["at_him"] == 0.0 and a["stuck"] < 0.2 and a["moved"] > 2.0, "%s: a Runaway alone in Smoke: %s" % [tag, a])
		h.cw.smoked.clear()
		_decoy(m.world + Vector2(1.5, 1.0), 5.0)
		a = await _watch(m, 5.0)
		M._monsters.decoys.clear()
		_line(a["at_him"] == 0.0 and a["stuck"] < 0.2, "%s: a decoy by it: %s" % [tag, a])
		a = await _watch(m, 7.0)
		_line(a["at_him"] == 0.0 and a["moved"] > 2.0, "%s: both gone, it runs again: %s" % [tag, a])
	# (two in one smoke: they turn on each other)
	if L.size() > 1 and is_instance_valid(L[0]) and is_instance_valid(L[1]):
		for m in [L[0], L[1]]:
			m.max_life = 1e7
			m.life = 1e7
		L[1].world = L[0].world + Vector2(0.9, 0.2)
		M._monsters.wake(L[1])
		_smoke(L[0], 8.0)
		_smoke(L[1], 8.0)
		var a: Dictionary = await _watch(L[0], 6.0)
		_line(a["blows"] > 0 and a["at_him"] == 0.0, "%s: two Runaways in Smoke: it strikes whoever stands nearest to it, never him: %s" % [card, a])
	h.cw.smoked.clear()


func _hers_feud(card: String) -> void:
	var F = null
	for c in M._place.get_children():
		if c is W.Folk.Feud:
			F = c
	for how in ["smoke", "decoy"]:
		var done := {}
		for side in 2:
			for m in F.all[side]:
				if done.has(m.kind) or not is_instance_valid(m) or m.dead or not F.all[1 - side].any(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(m.world) < 6.0):
					continue
				h.world = M._free_near(m.world + Vector2(7, 3))
				h._place()
				var t := 0.0
				while t < 6.0 and is_instance_valid(m) and not m.dead and m.warped_by.blow.is_empty():
					m.life = m.max_life
					m.warped_by.life = m.life
					await M.get_tree().process_frame
					t += 1.0 / 30.0
				if not is_instance_valid(m) or m.dead or m.warped_by.blow.is_empty():
					continue
				done[m.kind] = true
				var kind: String = m.kind
				var own: bool = m.h2 != null
				m.max_life = 1e7
				m.life = 1e7
				m.warped_by.life = 1e7
				if how == "smoke":
					_smoke(m, 4.0)
				else:
					_decoy(m.world + Vector2(1.5, 1.0), 4.0)
				var a: Dictionary = await _watch(m, 4.0, false)
				h.cw.smoked.clear()
				M._monsters.decoys.clear()
				var b: Dictionary = await _watch(m, 3.0, false)
				_line(a["stuck"] < 0.2 and b["stuck"] < 0.2, "%s, %s%s: in the middle of its blow, the %s comes: %s; after it %s" % [card, kind, " (rules of its own)" if own else "", how, a, b])
				break
		if done.size() < 2:
			print("WARPS    %s: with the %s only %s came to a blow" % [card, how, done.keys()])


func _frames(n_: int) -> Array:
	var ms: Array = []
	var t0 := Time.get_ticks_usec()
	for i in n_:
		await M.get_tree().process_frame
		var t1 := Time.get_ticks_usec()
		ms.append((t1 - t0) / 1000.0)
		t0 = t1
	ms.sort()
	return ms


func _up() -> int:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 14.0).size()


## (`cost`) In a stronghold's waves, and by an open rift: what they add on their floor.
func _cost_more(card: String) -> void:
	if W.here == "siege":
		var q = M.quest610
		for H in [q.holds, q.rooms]:
			if H == null or H.data["holds"].is_empty():
				continue
			H.st[0]["words"] = ["fire", "frost", "lightning"]
			H.open_door(0)
			await H.through(0, true)
			await M._wait(4.0)
			H.wave(0, 5)
			await M._wait(3.0)
			var ms: Array = await _frames(150)
			print("WARPS    %s siege, in the hall, two waves at once: %d awake; %.1f ms a frame, %.1f at the 95th" % [card, _up(), ms[75], ms[142]])
			return
	elif W.here == "tears" and M.rift != null:
		var r = M.rift
		h.world = M._free_near(r.at)
		h._place()
		# (window by window, 1.5 s each, till the rift is over: the worst of each of its phases)
		var worst := {}
		for k in 60:
			var ph: String = r.phase
			var ms: Array = await _frames(45)
			if not worst.has(ph) or ms[22] > worst[ph][0]:
				worst[ph] = [snappedf(ms[22], 0.1), snappedf(ms[42], 0.1), _up()]
			if r.phase == "done" or ph == "chest":
				break
		print("WARPS    %s breach, [ms a frame, at the 95th, awake] at the worst of each phase: %s" % [card, worst])


## `cost`: `--warp=swarm --cards=garden,pinewood --lv=18`: the floor plain and warped, the hero in the thickest of it, all within 14m awake: milliseconds of script a
## frame (nothing drawn: no graphics chip in it), the middle one and the 95th of a hundred, over 150 frames; memory. `--plain=0`: the warped one alone. Alone on the machine, without a screen.
func _cost() -> void:
	var id: String = W.force
	for card in M._arg("cards").split(","):
		for w in ([id] if M._arg("plain") == "0" else ["", id]):
			W.force = w
			_put(int(M._arg("lv")) if M._arg("lv") != "" else 18, card)
			seed(77)
			M.visit_next = 1234
			M.go_warp("floor%d" % PR.floor_of(M))
			await M._wait(0.6)
			var L: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and not m.boss)
			var best = null
			var most := -1
			for a in L:
				var k: int = L.filter(func(b): return a.world.distance_squared_to(b.world) < 196.0).size()
				if k > most:
					most = k
					best = a
			h.world = M._free_near(best.world)
			h._place()
			for m in L:
				if m.world.distance_to(h.world) < 14.0:
					M._monsters.wake(m)
			await M._wait(1.0)
			var ms: Array = await _frames(150)
			print("WARPS    %s %s: %d enemies, %d within 14m; %.1f ms a frame, %.1f at the 95th; %d MB" % [card, w if w != "" else "plain", L.size(), most, ms[75], ms[142], OS.get_static_memory_usage() / 1048576])
			if M._arg("more") == "1":
				await _cost_more(card)
	W.force = id
