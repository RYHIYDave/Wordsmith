## THE PHARAOH MADE AGAIN, looked at and fought (`--only=pharaoh2 --desert=1 --pharaoh2=1 --place=pyramid_floor --trial=13 --cls=<hero>
## --shots=<dir> --phone=1266x585 --touch=1`). By `--pharaoh2do=`:
##   fight  (or none given) `WS_PLAYER=good|careless`: one fight, nothing of it chosen by the check, and its measures. GOOD: sees a warning
##          0.25 s after it shows and walks out of it the shortest way (his evade if his feet are too slow, one in 4 s), breaks the coffins
##          that open, strikes the king when he stands in the sun or his ribs are bare, and draws him into the sun. CARELESS: strikes at him
##          always, dodges nothing. WS_CAP: seconds at most (260); WS_SEED
##   film   the same fight, the good hand: the frames to <shots>/f (with --write-movie for the sound)
##   moves  every move of his from two sides, the tearing, his end: the frames to <shots>/f
##   stills one picture of each at its great moment: <shots>/<n>_<move>.png
##   intro  his entrance (--pharaoh2intro=1), the hero walking in by himself: its stills (<shots>/i_<seconds>.png), what it leaves, and the game's
##          retry; `introfilm`: its frames to <shots>/f
##   cost   the time of a frame with him and without
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const REACT := 0.25
const PACE := 4.6
const EVADE_EVERY := 4.0
var M
var h
var K
var P
var dir := ""
## (he that is fought: check_desert.gd)
var boss:
	get: return K.boss if K != null else null


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	M.loot.taught = true
	h.walked = 9999.0
	if M.pyramid == null or M.place != "pyramid_floor":
		await M._wait(0.3)
		await M.go_to("pyramid_floor", "start")
		await M._wait(1.0)
	P = M.pyramid
	K = P.king2 if P != null else null
	if K == null:
		print("PHARAOH2 WRONG: the switch is off (--desert=1 --pharaoh2=1 --place=pyramid_floor)")
		return
	P._door_open = true
	P._door = 0.99
	if M._arg("pharaoh2do") in ["moves", "stills", "cost"]:
		K.scripted = true
		K.awake = true
		K.dead_most = 2
	for x in range(int(P.land["front"]["door"][0]), int(P.land["front"]["door"][1])):
		M.map.shut[(int(P.land["front"]["y"]) - 1) * M.map.w + x] = 0
	for i in P._props.keys():
		var c: Dictionary = P._props[i][0]
		if Vector2(c["x"], c["y"]).distance_to(K.at) < 13.0:
			P._props[i][1].visible = false
			M.map.props.erase(c)
			P._props.erase(i)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != K.boss:
			M._monsters.take_off(m)
	h.world = K.at + (Vector2(1.0, 13.0) if M._arg("pharaoh2do") in ["", "fight", "film", "intro", "introfilm"] else Vector2(4.6, 4.9))
	h.home = h.world
	P._stream(true)
	P._trace()
	await M._wait(0.6)
	if K.scripted:
		# (the floor's name and his first word are read and gone)
		K.play("idle", 0)
		await M._wait(4.6)
	match M._arg("pharaoh2do"):
		"intro", "introfilm": await _intro(M._arg("pharaoh2do") == "introfilm")
		"moves": await _moves(true)
		"stills": await _moves(false)
		"cost": await _cost()
		"film": await _fight(true)
		_: await _fight(false)
	print("PHARAOH2 DONE, his room at %s" % (K.at if is_instance_valid(K) else "-"))


func _way(d: Vector2) -> void:
	h.auto_dir = Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.02 else Vector2.ZERO
	# (the stick shows it too)
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = h.auto_dir != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = h.auto_dir.x
		t.stick["dy"] = h.auto_dir.y


func _rel(p: Vector2) -> Vector2:
	return p - K.at


## The shortest way out of `T` (sixteen tried): {way, dist}; one that ends in no other danger first.
func _out(T: Dictionary) -> Dictionary:
	var pick := {}
	var second := {}
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		var ok := true
		while s < 7.0:
			s += 0.12
			var p: Vector2 = h.world + w * s
			if not M._monsters.clear(p.x, p.y, 0.3):
				ok = false
				break
			if not T["in"].call(_rel(p)):
				break
		if not ok or s >= 7.0:
			continue
		s += 0.2
		var end: Vector2 = _rel(h.world + w * s)
		var clean: bool = not K.threats.any(func(x: Dictionary) -> bool: return not is_same(x, T) and x["in"].call(end))
		if clean and (pick.is_empty() or s < float(pick["dist"])):
			pick = {"way": w, "dist": s}
		if second.is_empty() or s < float(second["dist"]):
			second = {"way": w, "dist": s}
	return pick if not pick.is_empty() else second


## ONE FIGHT.
func _fight(film: bool) -> void:
	var good := film or OS.get_environment("WS_PLAYER") != "careless"
	var cap := float(OS.get_environment("WS_CAP")) if OS.has_environment("WS_CAP") else 260.0
	seed(5200 + hash(M._arg("cls")) % 97 + (5 if good else 0) + (int(OS.get_environment("WS_SEED")) if OS.has_environment("WS_SEED") else 0))
	h.practice = not film
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	var melee: bool = M._arg("cls") in ["", "warrior", "brawler"]
	var reach := 1.2 if melee else 4.2
	if h.kit != null:
		reach = minf(reach, maxf(1.0, float(h.kit._def(0).get("range", reach)) - 0.4))
	var t := 0.0
	var begun := -1.0
	var half := 0.0
	var falls := 0
	var flasks := 0
	var by := {}
	var worst := {}
	var bled := 0.0
	var low := 1.0
	var pl: float = h.life
	var last_evade := -9.0
	var over := 0.0
	var sunny := 0.0
	var two := 0
	var last_t := -9.0
	var last_by := ""
	var still := 0.0
	var still_most := 0.0
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/f")
		RenderingServer.frame_post_draw.connect(_frame)
	M.loot.msgs.clear()
	if OS.has_environment("WS_GEAR"):
		K.gear = float(OS.get_environment("WS_GEAR"))
	var head_out := 0
	var head_worst := 0.0
	var head_all := 0
	var m = K.boss
	while t < cap and over < (3.0 if not film else 8.5):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		if K.awake and begun < 0.0:
			begun = t
		if K.state in ["bare", "dead"] and half == 0.0:
			half = t - begun
		if K.state == "dead":
			over += dt
		if K.awake and K._busy == "blow" and K.clip != "":
			# (his face and his raised hand: his picture's top now, the crook's far end left out of it)
			var top := 0.0
			var F: Array = K._frames()[maxi(0, K._pic_n)]
			for i in range(0, F.size(), 6):
				top = maxf(top, -float(F[i + 5]))
			var y: float = (h.get_viewport().get_canvas_transform() * (K.seen(K.kp) - Vector2(0, minf(top, 330.0)))).y
			head_all += 1
			if y < 0.0:
				head_out += 1
				head_worst = maxf(head_worst, -y)
		if K.state == "wound" and K.in_sun():
			sunny += dt
		if K.state == "bare":
			still = still + dt if K.clip == "low" else 0.0
			still_most = maxf(still_most, still)
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var share: float = (float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / h.max_life
			var who: String = K._hit_by if (K._clock - K._hit_at) < 0.03 else "the dead"
			bled += float(lb.get("dmg", 0.0)) / h.max_life
			by[who] = int(by.get(who, 0)) + 1
			worst[who] = maxf(float(worst.get(who, 0.0)), share)
			if t - last_t < 0.4 and last_by != who and "the dead" not in [who, last_by]:
				two += 1
			last_t = t
			last_by = who
		h.blow_log.clear()
		low = minf(low, h.life / h.max_life)
		if not film and h.life >= h.max_life - 0.5 and pl < h.max_life * 0.6:
			falls += 1
		pl = h.life
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
			pl = h.life
		if not h.alive:
			break
		if OS.has_environment("WS_TRACE") and int(t * 2.0) != int((t - dt) * 2.0):
			print("PHARAOH2 TRACE %.1f %s/%s at %s side %d; hero %s life %d; boss %d%%; sun %s on %.1f in %s; dead %d" % [t, K.clip, K._busy, K.kp.snapped(Vector2(0.1, 0.1)), K.side, K.hero_at().snapped(Vector2(0.1, 0.1)), h.life, m.life / m.max_life * 100.0 if is_instance_valid(m) else 0, K.sun, K.sun_on, K.in_sun(), K.risen.filter(func(e: Dictionary) -> bool: return not e["gone"]).size()])
		_hands(good, melee, reach, t, last_evade)
		if h.auto_lunge != Vector2.INF:
			last_evade = t
	_way(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	if film:
		RenderingServer.frame_post_draw.disconnect(_frame)
	var w := []
	for k in by:
		w.append("%s %d (most %.0f%%)" % [k, by[k], worst[k] * 100.0])
	print("PHARAOH2 FIGHT %s head and hand out of the picture in %d of %d frames of his blows, at most %.0f px" % [M._arg("cls"), head_out, head_all, head_worst])
	var used := []
	for k in K._told:
		if str(k).begins_with("used:"):
			used.append("%s %d" % [str(k).substr(5), K._told[k]])
	print("PHARAOH2 FIGHT %s %s: %s in %.0f s (half at %.0f s); falls %d, flasks %d, bled %.0f%% of his life, lowest %.0f%%; struck by: %s; his moves: %s; in the sun %.0f s, openings spent %d; coffins smashed %d, dead raised %d; two at once %d; unwrapped he stood still %.1f s at most" % [
		M._arg("cls"), "good" if good else "careless", "WON" if K.state == "dead" else ("FELL" if not h.alive else "NOT WON, his life at %.0f%%" % (m.life / m.max_life * 100.0)), t - begun - over, half, falls, flasks, bled * 100.0, low * 100.0,
		", ".join(w), ", ".join(used), sunny, int(K._told.get("spent", 0)), int(K._told.get("smashed", 0)), int(K._told.get("raised", 0)), two, still_most])


## THE PLAYER'S HANDS, one frame of them.
func _hands(good: bool, melee: bool, reach: float, t: float, last_evade: float) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	h.auto_lunge = Vector2.INF
	var here: Vector2 = K.hero_at()
	if K.state in ["dead", "tearing"]:
		_way(Vector2.ZERO)
		return
	if good and _away(t, last_evade):
		return
	if not K.awake:
		_way(Vector2(1.0, 8.2) - here if here.y > 8.4 else Vector2(3.0, 5.0) - here)
		return
	var d: Vector2 = K.kp - here
	var ripe: bool = K.ripe()
	var at: Vector2 = K.kp
	var near := reach + 0.85
	var swing := true
	var foe = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != K.boss and m.state != "rise" and (foe == null or m.world.distance_to(h.world) < foe.world.distance_to(h.world)):
			foe = m
	if good:
		var box := {}
		for c in K.coffins:
			if c["is"] == "rattles" and (box.is_empty() or K.foot_of(c).distance_to(here) < K.foot_of(box).distance_to(here)):
				box = c
		if ripe:
			pass
		elif not box.is_empty() and K.foot_of(box).distance_to(here) < 9.0:
			at = K.foot_of(box) + (Vector2(0, 0.6) if box["wall"] == "y" else Vector2(0.6, 0))
			near = 1.3
		elif foe != null and foe.world.distance_to(h.world) < 4.0:
			at = foe.world - K.at
			near = reach
		elif K.state == "wound" and K.sun_on > 0.5 and K._sun_in > 1.5:
			# (he stands beyond the sun, so that the king comes through it at him)
			var way: Vector2 = (K.sun - K.kp).normalized() if K.sun.distance_to(K.kp) > 0.6 else (here - K.kp).normalized()
			var spot: Vector2 = K.sun + way * 1.7
			spot = Vector2(clampf(spot.x, -5.0, 8.8), clampf(spot.y, -5.0, 8.8))
			if spot.distance_to(here) > 0.7 and d.length() > near:
				_go(spot - here)
				h.auto_attack = d.length() < reach + 0.9
				h._turn(d.normalized())
				return
	elif foe != null and foe.world.distance_to(h.world) < 1.4:
		at = foe.world - K.at
		near = reach
	var to := at - here
	if to.length() > 0.05:
		h._turn(to.normalized())
	if to.length() > near:
		_go(to)
	else:
		_way(Vector2.ZERO)
	h.auto_attack = swing and to.length() <= near + 0.35
	h.auto_whirl = h.auto_attack and ripe


## (never a step back into what is still to strike; and round his legs, not through them)
func _go(to: Vector2) -> void:
	var here: Vector2 = K.hero_at()
	var way := to.normalized()
	var c: Vector2 = K.kp - here
	if c.length() < 2.8 and way.dot(c) > 0.3 and to.length() > c.length():
		var turn := 1.35 if way.cross(c) < 0.0 else -1.35
		var by := way.rotated(turn)
		if absf((here + by * 1.2).x - 1.5) > 7.2 or absf((here + by * 1.2).y - 1.5) > 7.2:
			by = way.rotated(-turn)
		way = by
	var next := here + way * 0.55
	if K.threats.any(func(x: Dictionary) -> bool: return K._clock - float(x["born"]) >= REACT and x["in"].call(next)):
		_way(Vector2.ZERO)
		return
	_way(way)


## Out of what is coming; whether there was anything.
func _away(t: float, last_evade: float) -> bool:
	var T := {}
	for x in K.threats:
		if K._clock - float(x["born"]) >= REACT and x["in"].call(K.hero_at()) and (T.is_empty() or x["strike"] < T["strike"]):
			T = x
	if T.is_empty():
		return false
	var o := _out(T)
	if o.is_empty():
		return false
	var left: float = float(T["strike"]) - K._clock
	if float(o["dist"]) / PACE + (0.25 if h._act != "" else 0.0) > left - 0.05 and t - last_evade > EVADE_EVERY and M._arg("cls") != "brawler":
		h.auto_lunge = h.world + o["way"] * maxf(2.5, float(o["dist"]) + 0.8)
	_way(o["way"])
	return true


# --- EVERY MOVE OF HIS, SHOWN ---

func _until(f: Callable, most: float, avoid := true) -> void:
	var t := 0.0
	var e := -9.0
	while t < most and not f.call():
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		h.auto_lunge = Vector2.INF
		if not avoid or not _away(t, e):
			_way(Vector2.ZERO)
			var d: Vector2 = K.kp - K.hero_at()
			h._turn(d.normalized())


func _shot(what: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, what])


func _moves(film: bool) -> void:
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/f")
		RenderingServer.frame_post_draw.connect(_frame)
	K.awake = true
	K.scripted = true
	K._sun_in = 999.0
	M.loot.msgs.clear()
	h.unhurt = true
	var only: String = M._arg("move")
	# [what, where he stands, which side, where the hero is, which picture at (seconds in)]
	var L := [
		["walk", Vector2(0.4, 3.4), 1, Vector2(6.4, 3.8), 1.2], ["walk", Vector2(5.6, 5.0), 5, Vector2(-1.6, 4.4), 1.2],
		["flail", Vector2(2.6, 0.2), 0, Vector2(5.8, 4.2), 1.72], ["flail", Vector2(5.8, -2.6), 7, Vector2(5.2, 3.2), 1.72],
		["sweep", Vector2(1.6, 1.6), 0, Vector2(3.6, 2.6), 0.98], ["sweep", Vector2(3.6, 5.6), 3, Vector2(4.2, 3.0), 0.98],
		["crook", Vector2(1.2, 2.2), 0, Vector2(3.8, 6.6), 1.62], ["crook", Vector2(-2.6, 5.4), 1, Vector2(3.6, 3.9), 1.62],
		["coffin", Vector2(5.0, 1.2), 0, Vector2(4.6, 6.4), 1.9], ["coffin", Vector2(1.2, 5.2), 0, Vector2(7.0, 5.0), 1.9],
		["tear", Vector2(1.9, 1.9), 0, Vector2(5.4, 5.7), float(M._arg("tearat")) if M._arg("tearat") != "" else 1.95],
		["prowl", Vector2(-1.4, 5.4), 1, Vector2(6.6, 5.6), 0.8], ["prowl", Vector2(6.6, 6.0), 4, Vector2(0.4, -1.4), 0.8],
		["lunge", Vector2(1.2, 1.4), 0, Vector2(5.6, 5.8), 0.66], ["lunge", Vector2(6.4, 0.6), 7, Vector2(6.0, 7.2), 0.66],
		["spew", Vector2(1.6, 1.6), 0, Vector2(6.2, 3.2), 1.3], ["spew", Vector2(5.8, 1.0), 7, Vector2(2.6, 5.0), 1.3],
		["end", Vector2(1.9, 1.9), 0, Vector2(6.8, 4.4), 2.6]]
	for i in L.size():
		var e: Array = L[i]
		if only != "" and not only.split(",").has(e[0]):
			continue
		var bare: bool = e[0] in ["prowl", "lunge", "spew", "end"]
		if bare and K.state != "bare":
			K.state = "bare"
			K._sun_want = 0.0
			K._curse_want = 0.42
			K.curse = 0.42
			K.sun_on = 0.0
			for c in K.coffins:
				if c["is"] != "open":
					c["is"] = "open"
					K._dress_coffin(c)
			K._told["mask"] = K._put("mask", Vector2(4.9, 3.2))
		K.kp = e[1]
		K._carry = {}
		K.side = e[2]
		K.play("low" if bare else "idle", e[2])
		if not bare and e[0] != "tear":
			K.sun = e[1] + Vector2(0.4, 0.4)
			K._sun_want = 1.0
		h.world = K.at + e[3]
		h.home = h.world
		for r in K.risen:
			if not r["gone"] and is_instance_valid(r["m"]) and e[0] != "end":
				M._monsters.take_off(r["m"])
		await _until(func() -> bool: return false, 0.75)
		var t0: float = K._clock
		match e[0]:
			"walk", "prowl":
				K._told["next"] = ""
				K._walked = 0.0
				K.play(e[0], e[2], K.PROWL_PACE if bare else 1.0)
				K._told["march"] = (K.PROWL * K.PROWL_PACE) if bare else K.STRIDE
			"coffin":
				var c: Dictionary = K._nearest_box()
				K.kp = K._box_place(c)
				K.rip(c)
			"end":
				h.unhurt = false
				K.boss.life = 0.0
				K.boss._die()
			_:
				K.call(e[0])
		if not film:
			await _until(func() -> bool: return K._clock - t0 >= float(e[4]), 9.0)
			await _shot("%02d_%s" % [i, e[0]])
		elif e[0] in ["walk", "prowl"]:
			await _until(func() -> bool: return false, 2.5 if e[0] == "walk" else 1.7)
		else:
			await _until(func() -> bool: return K.state != "tearing" if e[0] == "tear" else K.clip == "" if e[0] == "end" else K._done() and (e[0] != "coffin" or K.clip == "throw"), 10.0)
			if e[0] == "coffin":
				K._crook_home()
			if e[0] == "end":
				await _until(func() -> bool: return false, 2.4)
		K._told.erase("march")
		if not film:
			await _until(func() -> bool: return false, 0.2)
		print("PHARAOH2 %s %d shown" % [e[0], e[2]])
	if film:
		RenderingServer.frame_post_draw.disconnect(_frame)


## (the film's own frames, the phone's size: the movie writer's are the project's; it gives the sound)
var _n0 := -1
func _frame() -> void:
	if _n0 < 0:
		_n0 = Engine.get_process_frames()
		print("PHARAOH film from frame %d" % _n0)
	M.get_viewport().get_texture().get_image().save_jpg(dir + "/f/f%05d.jpg" % (Engine.get_process_frames() - _n0), 0.92)


func _time(what: String) -> void:
	var n := 90
	var a := Time.get_ticks_usec()
	var draws := 0.0
	for i in n:
		await M.get_tree().process_frame
		draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
	var ms := (Time.get_ticks_usec() - a) / 1000.0 / n
	var b := Time.get_ticks_usec()
	for i in 60:
		K._process(1.0 / 600.0)
	print("PHARAOH2 COST %s: %.1f ms a frame, %d draw calls, his own reckoning %.2f ms, pictures held %d MB" % [what, ms, int(draws / n), (Time.get_ticks_usec() - b) / 60000.0, int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)])


func _cost() -> void:
	K.awake = true
	K.scripted = true
	h.unhurt = true
	await M._wait(1.0)
	await _time("he stands")
	K.play("walk", 1)
	await _time("he walks")
	K._figure.visible = false
	K._shadow.visible = false
	K.play("idle", 0)
	await M._wait(0.5)
	await _time("without him")


# --- HIS ENTRANCE ---

var _n := 0
var _bad := 0
func _line(ok: bool, what: String) -> void:
	_n += 1
	_bad += 0 if ok else 1
	print("PHARAOH2 INTRO %s: %s" % ["ok" if ok else "WRONG", what])


## Where the picture he is in is on the screen, px.
func _him() -> Rect2:
	var R := Rect2()
	var F: Array = K._frames()[K._pic_n]
	var xf: Transform2D = K._figure.get_global_transform_with_canvas()
	for i in range(0, F.size(), 6):
		var q: Rect2 = xf * Rect2(F[i + 4], F[i + 5], F[i + 2], F[i + 3])
		R = q if i == 0 else R.merge(q)
	return R


func _intro(film: bool) -> void:
	var Cine = load("res://scripts/boss_cine.gd")
	if K.scene == null:
		_line(false, "he stands as a statue as the floor begins (--pharaoh2intro=1)")
		return
	_line(true, "he stands as a statue as the floor begins (%s, his room at %s)" % [P.DIR if "DIR" in P else "", K.at])
	h.world = K.at + Vector2(float(M._arg("introx")) if M._arg("introx") != "" else 1.0, 13.0)
	# (the floor's name and the hero's first word are read and gone)
	await M._wait(4.8)
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/f")
		RenderingServer.frame_post_draw.connect(_frame)
	M.loot.msgs.clear()
	var life: float = h.life
	var walls := [K._walls.get_child_count(), K._floor.get_child_count()]
	var t := 0.0
	var began := -1.0
	var out := 0.0
	var bars := 0
	var seen_hero := 0
	var frames := 0
	var stills := [0.4, 1.0, 1.7, 2.6, 3.3, 4.0, 4.6, 5.4, 5.95, 6.3, 7.0, 7.35, 7.5, 8.0, 9.2] if not film else []
	var V: Vector2 = M.get_viewport().get_visible_rect().size
	while t < 24.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		var c = K.scene.c if K.scene != null else null
		if c != null and is_instance_valid(c):
			if began < 0.0:
				began = t
			_way(Vector2.ZERO) if h.scene_pace <= 0.0 and c.t < 0.05 else null
			if not stills.is_empty() and c.t >= stills[0]:
				await _shot("i_%04d" % int(stills.pop_front() * 100.0))
			if c.t > 0.9:
				frames += 1
				var R := _him()
				var hb: float = roundf(V.y * Cine.BARS)
				var over: float = maxf(maxf(hb - R.position.y, R.end.y - V.y + hb), maxf(-R.position.x, R.end.x - V.x))
				if c.t < 3.0 or c.t > 6.9:
					out = maxf(out, over)
				var p: Vector2 = h.get_global_transform_with_canvas().origin
				if p.x > 20 and p.x < V.x - 20 and p.y > hb + 60 and p.y < V.y - hb:
					seen_hero += 1
				bars += 1 if h.held > 0.0 or h.scene_pace > 0.0 else 0
		elif began >= 0.0:
			break
		elif not K.awake:
			_way(Vector2(1.0, 8.2) - K.hero_at())
	_way(Vector2.ZERO)
	_line(began >= 0.0 and K.awake and K.state == "wound", "his fight begins %.1f s after his entrance" % (t - began))
	_line(t - began >= 8.0 and t - began <= 10.0, "8 to 10 s long")
	_line(is_equal_approx(h.life, life) or h.life > life, "the hero is not struck: %.0f of %.0f" % [h.life, life])
	_line(is_equal_approx(K.boss.life, K.boss.max_life), "nor he")
	_line(out <= 2.0, "all of him between the bars but where the camera goes in on his face: at most %.0f px out" % out)
	_line(bars == frames, "the hero held or led all through: %d of %d frames; %d with the hero in the picture" % [bars, frames, seen_hero])
	_line(K.clip == "idle" and K.kp.distance_to(Vector2(1.9, 1.9)) < 1.3 and K._stands(K.kp), "he stands at %s" % K.kp)
	await M._wait(1.2)
	if film:
		for i in 45:
			await M.get_tree().process_frame
		RenderingServer.frame_post_draw.disconnect(_frame)
		return
	await _shot("i_9999")
	await M._wait(5.0)
	_line(K._walls.get_child_count() == walls[0] and K.P._ground_mat.get_shader_parameter("hall").w == 0.0 and K._body_mat.get_shader_parameter("stone") == Vector3.ZERO, "the hall's light is the fight's again")
	_line(not K.boss.has_meta("king_scene") or not is_instance_valid(K.boss.get_meta("king_scene")), "nothing left of its stage")
	_line(M.map.shut[int(K.at.y + 9.5) * M.map.w + int(P.land["front"]["door"][0])] == 1 and not h._clear(K.at.x, K.at.y + 10.0) and h._clear(K.at.x, K.at.y + 8.5), "the way out is shut")
	# THE GAME'S RETRY of him: awake as the hero comes back
	Cine.again["pharaoh2"] = true
	await M.go_to("pyramid_floor", "start")
	await M._wait(1.0)
	P = M.pyramid
	K = P.king2
	Cine.again["pharaoh2"] = true
	await M._wait(0.2)
	_line(K.scene == null and K.clip == "idle", "on the game's retry he stands there awake: no statue, no entrance")
	print("PHARAOH2 INTRO: %d checks, %d wrong" % [_n, _bad])
