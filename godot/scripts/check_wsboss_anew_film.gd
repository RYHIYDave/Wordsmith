## THE WARPED WORDSMITH'S FILM, ONE RUN: his entrance, then a played fight to his death (`--only=wsbossanew --what=fight --wsintro=1 --wsbossanew=1 --shots=<dir> [--frames=<dir>] [--seed=n]`,
## `--at=1`: a picture every half second,,
## check_wsboss_anew.gd). THE HERO'S HANDS are the good player's of check_boss_profile.gd (he reads the warnings late, walks out of them, strikes when it is safe). THE ORDER OF HIS MOVES
## is given him, so that every one is seen once, and his life goes down as fast as that order goes; each move itself, its times and what it takes are his fight's own.
extends "res://scripts/check_boss_profile.gd"

const WX := preload("res://scripts/act3/wsboss.gd")
const Talents := preload("res://scripts/talents.gd")
const SADDLE := ["charge", "power", "gore", "frost", "stomp", "flame", "lightning", "poison"]
const MELDS := ["eruption", "hailstorm"]
var _b = null
var _next := 0
var _melds := 0
var _was = null
var _stood := Vector2.ZERO
var _set := false
var _shot := 0
var _most := 0.0
var _slow := 0.0
var _last := 0
var _said := []
var _lure := false
var _spot := Vector2.ZERO
var _waited := 0.0
var _t := 0.0


func _trial(cls: String, f: int) -> void:
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, f))
	M.loot.derive()
	M.loot.taught = true
	M.loot.meld_taught = true
	h.walked = 9999.0
	# (no talent waiting to be taken: no button over the film)
	M.loot.points = 0
	for n in 40:
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id := str(tl["id"])
			if Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()
	M.open_endless(20)
	M.final_open = true
	M.go_final()
	while _b == null or M.place != "final":
		await M.get_tree().process_frame
		for x in M._monsters.list:
			if is_instance_valid(x) and x.kind == "wsboss":
				_b = x
	if M._touch != null:
		M._touch.set_process(false)
	print("WSFIGHT FROM %d" % Engine.get_frames_drawn())
	M.loot.msgs.clear()
	M.get_tree().process_frame.connect(_direct)
	if M._arg("frames") != "":
		RenderingServer.frame_post_draw.connect(_keep)
	while _b.waits or _b.cine != null or _b.state == "sleep":
		await M.get_tree().process_frame
	_stood = h.world


func _keep() -> void:
	M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.93)
	_shot += 1


## (he fights from where the entrance leaves him, not set down anew)
func _here() -> void:
	if _stood != Vector2.ZERO:
		h.world = _stood


## WHAT THE FILM ASKS OF THE HERO'S HANDS, over what the good player chose this frame: his sword alone (his whirl hides who he fights), and, when he is in reach and nothing comes,
## round to the side of him that is nearer the one who watches, so that he is seen from before.
func _hands() -> void:
	if M._touch != null:
		M._touch.on = true
	M.loot.msgs.clear()
	h.auto_whirl = false
	if not is_instance_valid(_b) or _b.dead:
		return
	# (as his boar dies: he stands off a little below it, and sees it)
	if _b.h2._id() == "wsboss:fall":
		h.auto_attack = false
		if h.auto_dir == Vector2.ZERO or h.world.distance_to(_b.world) > 5.0:
			_walk(_b.world + (Vector2(3.4, 1.6) if WX.on_arena(_b.world.x + 3.4, _b.world.y + 1.6, 0.6) else Vector2(1.6, 3.4)) - h.world, 0.4)
		return
	# (as he dies: his sword down, a step off to the side)
	if int(_b.h2.a1.get("dying", 0)) != 0:
		h.auto_attack = false
		var away: Vector2 = h.world - _b.world
		_walk((Vector2(1.0, -0.2) if away.x >= away.y else Vector2(-0.2, 1.0)).normalized() * 2.7 - away if away.length() < 2.6 else Vector2.ZERO, 0.1)
		return
	# (his last charge: he waits for it with the middle of the floor behind him)
	if _lure:
		if h.auto_attack or h.auto_dir == Vector2.ZERO:
			_walk(_spot - h.world, 0.3)
		return
	if not h.auto_attack:
		return
	var off: Vector2 = h.world - _b.world
	var want := Vector2(1.0, -0.12).normalized() if off.x - off.y >= 0.0 else Vector2(-0.12, 1.0).normalized()
	if off.length() > 0.2 and off.normalized().dot(want) < 0.86:
		var way: Vector2 = off.normalized().slerp(want, 0.45) * maxf(off.length(), 2.0) + _b.world - h.world
		if WX.on_arena(h.world.x + way.x, h.world.y + way.y, 0.9):
			_walk(way, 0.0)


func _walk(way: Vector2, near: float) -> void:
	h.auto_attack = false
	h.auto_dir = Iso.to_screen(way.x, way.y).normalized() if way.length() > near else Vector2.ZERO
	if h.auto_dir == Vector2.ZERO:
		h._turn((_b.world - h.world).normalized())


func _direct() -> void:
	_hands.call_deferred()
	var now := Time.get_ticks_usec()
	if _last > 0:
		_slow = maxf(_slow, (now - _last) / 1000.0)
	_last = now
	_t += M.get_process_delta_time()
	if not is_instance_valid(_b) or _b.dead:
		return
	var held := 0.0
	for a in [_b.art, M._monsters.figure_of(preload("res://scripts/act3/wsboss_anew.gd").SHADE)]:
		if a != null:
			for s in a.sheets:
				held += s.get_width() * s.get_height() / 1048576.0 if s != null else 0.0
	if M._arg("at") != "" and floori(_t * 2.0) != floori((_t - M.get_process_delta_time()) * 2.0) and _t > 9.0:
		M.get_viewport().get_texture().get_image().save_jpg("%s/t_%05.1f.jpg" % [dir, _t], 0.9)
	if _b.cine == null and not _b.waits:
		_most = maxf(_most, held)
	else:
		return
	var A: Dictionary = _b.h2.a1
	var act = _b.h2.act
	if act != null:
		if not is_same(act, _was):
			_was = act
			var id: String = _b.h2._id()
			_said.append("%.1f %s%s" % [_t, id.trim_prefix("wsboss:"), (" " + _b.h2.meld_of()) if id == "wsboss:meld" else ""])
			print("WSFIGHT %s, his life %d%%, the hero's %d%%" % [_said[-1], roundi(100.0 * _b.life / _b.max_life), roundi(100.0 * h.life / h.max_life)])
			if id == "wsboss:meld":
				_melds += 1
	# --- his life, no lower than his order has come
	var foot: bool = not _b.h2.in_saddle()
	if not foot:
		var least := 1.0 - 0.47 * float(_next) / SADDLE.size()
		var done: bool = _next >= SADDLE.size() and act == null and int(A.get("runs", 0)) == 0 and int(A.get("windNext", 0)) == 0
		# (all of them seen: the hero to the middle of the floor first, his last charge down it)
		if done and not _lure and int(A.get("fallDue", 0)) == 0:
			var P := WX.place()
			var mid: Vector2 = Vector2(float(P["cx"]), float(P["cy"])) - _b.world
			_lure = true
			_spot = _b.world + mid.normalized() * clampf(mid.length() * 0.9, 2.6, 3.6)
		if _lure and int(A.get("fallDue", 0)) == 0:
			_waited += M.get_process_delta_time()
			done = h.world.distance_to(_spot) < 0.6 or _waited > 1.3
		elif act != null:
			_lure = false
		if int(A.get("fallDue", 0)) == 0:
			_b.life = _b.max_life * (0.5 if done else least) if done or _b.life < _b.max_life * least else minf(_b.life, _b.max_life * (least + 0.06))
	else:
		var over: bool = _melds >= MELDS.size() and act == null and float(A.get("clock", 0.0)) > float(A.get("meldUntil", 0.0)) + 1.2
		var least := 0.5 - 0.2 * _melds
		_b.life = maxf(1.0 if over and _b.h2._id() != "wsboss:death" else _b.life, _b.max_life * least if not over else 1.0) if not int(A.get("dying", 0)) else _b.life
		if not over:
			_b.life = minf(_b.life, _b.max_life * (least + (0.12 if _melds > 0 else 0.0)))
	# --- his next
	if act != null or foot:
		if foot and act == null and _melds < MELDS.size():
			A["want"] = (WX.D()["meldIds"] as Array).find(MELDS[_melds]) + 1
		A["wait"] = minf(float(A.get("wait", 0.0)), 0.3)
		return
	if int(A.get("runs", 0)) > 0 or int(A.get("fallDue", 0)) != 0:
		return
	A["wait"] = minf(float(A.get("wait", 0.0)), 0.22)
	if _next >= SADDLE.size():
		A["wait"] = 0.2
	if int(A.get("windNext", 0)) != 0 or _next >= SADDLE.size() or float(A["wait"]) > 0.12:
		return
	var id: String = SADDLE[_next]
	# (a blow close by waits for him to be there; his other moves do not)
	if id in ["gore", "stomp"] and h.world.distance_to(_b.world) > 2.6:
		A["wait"] = 0.1
		return
	_next += 1
	if id == "charge":
		A["runs"] = 1
		A["run"] = 0
		A["wheel"] = 0
	_b.face = (h.world - _b.world).normalized()
	A["fx"] = _b.face.x
	A["fy"] = _b.face.y
	_b.h2.start_act(_b, _b.h2.acts(), WX.ix(id), h)


func fight(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "wsboss"
	before_fight = _here
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 4242)
	var rec: Dictionary = await _fight("warrior", 20, "good", 100.0)
	await M._wait(1.0)
	if M._arg("frames") != "":
		RenderingServer.frame_post_draw.disconnect(_keep)
	print("WSFIGHT TO %d" % Engine.get_frames_drawn())
	print("WSFIGHT %s in %.1f s; the hero fell %d times, %d flasks, %d dodges; struck: %s" % ["HE IS DEAD" if rec.get("won") else "NOT WON", rec.get("t", 0.0), rec.get("falls", 0), rec.get("flasks", 0),
		rec.get("evades", 0), ", ".join(rec.get("blows", []).map(func(x): return "%.1f %s" % [x["t"], str(x["mv"]).trim_prefix("wsboss:")]))])
	print("WSFIGHT the most of his pictures held %.1f MB; the longest frame %.0f ms" % [_most, _slow])
