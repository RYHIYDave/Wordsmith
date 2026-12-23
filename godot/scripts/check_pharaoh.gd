## THE PHARAOH: HIS FIGHT (`--only=pharaoh --desert=1 --place=pyramid_floor --trial=13 --cls=<hero> --shots=<dir> --phone=1266x585
## --touch=1`), the level select's hero for floor 13 against him, nothing of the fight chosen by the check. By `--pharaoh=`:
##   fight  (or none given) `WS_PLAYER=good|careless`: one fight, and its measures. GOOD: sees a warning 0.25 s after it shows, walks out
##          of it the shortest way (his evade if his feet are too slow, one in 4 s), turns the glass when it is free, strikes when he
##          can be struck. CARELESS: never dodges, strikes at the king till he has seen the light turn him away three times, then goes
##          for the glass. Fallen, he is up again whole (the practice room's rule) and it is counted. WS_CAP: seconds at most (240)
##   film   the same fight, the good player, nobody protected: the frames to <shots>/f (with --write-movie for the sound)
##   force  the points of his blows, frame by frame, for tools/force_card.mjs: <shots>/force_<move>.json
##   cost   the time of a frame in his room with him and without; draw calls
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Pharaoh := preload("res://scripts/pharaoh.gd")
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
	if P == null or P.get("king") == null:
		print("PHARAOH WRONG: the switch is off (--desert=1 --place=pyramid_floor)")
		return
	K = P.king
	for G in P._mirrors:
		G["i"] = int(G["right"])
		G["way"] = G["outs"][G["i"]]
	P._door_open = true
	P._door = 0.99
	for x in range(int(P.land["front"]["door"][0]), int(P.land["front"]["door"][1])):
		M.map.shut[(int(P.land["front"]["y"]) - 1) * M.map.w + x] = 0
	# (the floor's chests are not for his fight; nor its packs)
	for i in P._props.keys():
		var c: Dictionary = P._props[i][0]
		if Vector2(c["x"], c["y"]).distance_to(K.at) < 13.0:
			P._props[i][1].visible = false
			M.map.props.erase(c)
			P._props.erase(i)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != K.boss and m != K.glass:
			M._monsters.take_off(m)
	h.world = K.at + Vector2(1.0, 14.0)
	h.home = h.world
	P._stream(true)
	P._trace()
	await M._wait(0.6)
	match M._arg("pharaoh"):
		"cost": await _cost()
		"force": await _force()
		"film": await _fight(true)
		_: await _fight(false)
	print("PHARAOH DONE")


# --- A FIGHT ---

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


func _fight(film: bool) -> void:
	var good := film or OS.get_environment("WS_PLAYER") != "careless"
	var cap := float(OS.get_environment("WS_CAP")) if OS.has_environment("WS_CAP") else 240.0
	var cls: String = M.loot.cls if M.loot.get("cls") != null else M._arg("cls")
	seed(4100 + hash(M._arg("cls")) % 97 + (5 if good else 0) + (int(OS.get_environment("WS_SEED")) if OS.has_environment("WS_SEED") else 0))
	h.practice = not film
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	var whole: float = h.max_life + h.max_barrier
	var melee: bool = M._arg("cls") in ["", "warrior", "brawler"]
	var reach := 1.2 if melee else 4.2
	if h.kit != null:
		reach = minf(reach, maxf(1.0, float(h.kit._def(0).get("range", reach)) - 0.4))
	var t := 0.0
	var falls := 0
	var flasks := 0
	var took := 0.0
	var by := {}
	var worst := {}
	var close_two := 0
	var last_t := -9.0
	var last_by := ""
	var last_evade := -9.0
	var pl: float = h.life
	var half_at := 0.0
	var begun := -1.0
	var over := 0.0
	var tick := 0
	var low := 1.0
	var bled := 0.0
	var fell_was: int = 0
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/f")
		RenderingServer.frame_post_draw.connect(_frame)
		M.loot.msgs.clear()
	var m = K.boss
	while t < cap and over < (5.5 if not film else 9.6):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		tick += 1
		if K.awake and begun < 0.0:
			begun = t
		if K.state != "throne" and half_at == 0.0:
			half_at = t - begun
		if K.state == "dead":
			over += dt
		# (what struck him)
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var share: float = (float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / whole
			var src = lb.get("by")
			var who := "the dead"
			if src != null and is_instance_valid(src) and is_same(src, m) or t - begun < 0.0 or (K._clock - K._hit_at) < 0.02:
				who = K._hit_by
			took += share
			bled += float(lb.get("dmg", 0.0)) / h.max_life
			by[who] = int(by.get(who, 0)) + 1
			worst[who] = maxf(float(worst.get(who, 0.0)), share)
			if t - last_t < 0.4 and last_by != who and (who != "the dead" or last_by != "the dead"):
				close_two += 1
				print("PHARAOH two in %.2f s: %s then %s at %.1f" % [t - last_t, last_by, who, t])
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
		if OS.has_environment("WS_TRACE") and tick % 30 == 0:
			print("PHARAOH TRACE %.1f move %s %s turned %s guard %.1f boss %d%% hero %s life %d told %s" % [t, K.move, K.face.get("is", "-"), K.turned, K._guard, m.life / m.max_life * 100.0 if is_instance_valid(m) else 0, _rel(h.world).snapped(Vector2(0.1, 0.1)), h.life, str(K._told.get("turned", 0))])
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
	print("PHARAOH FIGHT %s %s: %s in %.0f s (half at %.0f s); falls %d, flasks %d; took %.0f%% of a whole hero, bled %.0f%% of his life, lowest %.0f%%; mirror turned %d times, blows turned away %d, he was hurt %d times; dead raised %d; two at once %d; by: %s; whole %d" % [
		M._arg("cls"), "good" if good else "careless", "WON" if K.state == "dead" else ("FELL" if not h.alive else "NOT WON, his life at %.0f%%" % (m.life / m.max_life * 100.0)), t - begun - over, half_at, falls, flasks, took * 100.0, bled * 100.0, low * 100.0,
		int(K._told.get("mirrors", 0)), int(K._told.get("turned", 0)), int(K._told.get("hurt", 0)), int(K._told.get("raised", 0)), close_two, ", ".join(w), whole])


## THE PLAYER'S HANDS, one frame of them.
func _hands(good: bool, melee: bool, reach: float, t: float, last_evade: float) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	var here: Vector2 = _rel(h.world)
	if not K.held.is_empty():
		_way(Vector2.ZERO)
		h.auto_attack = true
		return
	# (out of what is coming)
	if good:
		var T := {}
		for x in K.threats:
			if K._clock - float(x["born"]) >= REACT and x["in"].call(here) and (T.is_empty() or x["strike"] < T["strike"]):
				T = x
		if not T.is_empty():
			var o := _out(T)
			if not o.is_empty():
				var left: float = float(T["strike"]) - K._clock
				if float(o["dist"]) / PACE + (0.25 if h._act != "" else 0.0) > left - 0.05 and t - last_evade > EVADE_EVERY and M._arg("cls") != "brawler":
					h.auto_lunge = h.world + o["way"] * maxf(2.5, float(o["dist"]) + 0.8)
				_way(o["way"])
				return
	var goal := here
	var at: Vector2 = here
	var near := reach
	var swing := false
	var boss_open: bool = K.state == "throne" and K.turned or K.state == "storm" and K.reached()
	var foe = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m != K.boss and m != K.glass and m.state != "rise" and (foe == null or m.world.distance_to(h.world) < foe.world.distance_to(h.world)):
			foe = m
	if K.state == "dead":
		_way(Vector2.ZERO)
		return
	if not K.awake:
		_way(Vector2(5.0, 5.6) - here if here.y < 9.6 else Vector2(1.0, 8.6) - here)
		return
	if boss_open:
		at = _rel(K.boss.world)
		near = minf(reach, 2.0) + (0.95 if K.state != "throne" else 0.2)
		swing = true
	elif K.state == "throne" and not K.turned and K.move != "tear" and K._guard <= 0.0 and (good and int(K._told.get("turned", 0)) >= 1 or int(K._told.get("turned", 0)) >= 3):
		at = K.mirror
		near = minf(reach, 1.9) + 0.3
		swing = true
	elif foe != null and foe.world.distance_to(h.world) < (5.0 if good else 3.0):
		at = _rel(foe.world)
		near = reach
		swing = true
	elif K.state == "throne" and K.move != "tear":
		at = _rel(K.boss.world)
		near = reach + 0.95
		swing = int(K._told.get("turned", 0)) < 3 or not good
		if good and not swing:
			at = Vector2(4.8, 4.8)
			near = 0.4
	else:
		at = Vector2(4.0, 4.0)
		near = 0.6
	var to := at - here
	if to.length() > 0.05:
		h._turn(to.normalized())
	# (never a step back into what is still to strike)
	var next := here + to.normalized() * 0.5
	var bad: bool = good and K.threats.any(func(x: Dictionary) -> bool: return K._clock - float(x["born"]) >= REACT and x["in"].call(next))
	if to.length() > near and not bad:
		_way(to)
	else:
		_way(Vector2.ZERO)
	h.auto_attack = swing and to.length() <= near + 0.35
	h.auto_whirl = h.auto_attack and boss_open


## (the film's own frames, the phone's size: the movie writer's are the project's; it gives the sound)
var _n0 := -1
func _frame() -> void:
	if _n0 < 0:
		_n0 = Engine.get_process_frames()
		print("PHARAOH film from frame %d" % _n0)
	M.get_viewport().get_texture().get_image().save_jpg(dir + "/f/f%05d.jpg" % (Engine.get_process_frames() - _n0), 0.92)


# --- THE FORCE OF HIS BLOWS ---

## The points of each blow, on the screen, dots, frame by frame at 30 a second: what strikes, and the middle of his breast (of the loose
## face or hand, the thing itself); the floor under him is (0, 0).
func _force() -> void:
	h.unhurt = true
	h.world = K.at + Vector2(6.0, 4.4)
	h.home = h.world
	K.awake = true
	K.boss.state = "sleep"
	await M._wait(0.8)
	var skull: Vector3 = K.fl(0, 0, 0)
	var foot0: Vector2 = K.seen(Vector3(0, 0, 0.765))
	for e in [["whip", 1.0], ["sweep", 1.0]]:
		await _points(e[0], foot0, func() -> void: K.begin(e[0]))
	K.begin("tear")
	await M._wait(9.0)
	K.move = ""
	for e in K.risen:
		if is_instance_valid(e["m"]):
			M._monsters.take_off(e["m"])
	await M._wait(1.5)
	for e in ["clap", "slap", "blow"]:
		h.world = K.at + Vector2(4.8, 4.6)
		await M._wait(0.8)
		await _points(e, K.seen(Vector3(h.world.x - K.at.x, h.world.y - K.at.y, 0)), (func() -> void: K.slap(1)) if e == "slap" else (func() -> void: K.begin(e)))


func _points(what: String, foot0: Vector2, go: Callable) -> void:
	h.world = h.home if what in ["whip", "sweep"] else h.world
	var hw: Vector2 = h.world
	go.call()
	var W := []
	var C := []
	var strike: float = -1.0
	for T in K.threats:
		strike = float(T["strike"]) - K._clock
	if what == "sweep":
		strike = 1.42
	var n := roundi((strike + (0.6 if what == "blow" else (0.45 if what in ["slap", "clap"] else 0.75))) * 30.0)
	var target: Vector2 = K.seen(K.hero_at() + Vector3(0, 0, 0.4)) - foot0
	var f0 := Engine.get_process_frames()
	for i in n:
		h.world = hw
		# (no blow lands on him here: the game's hold at a hit would stretch the frames)
		h._invuln = 9.0
		var w: Vector3
		var c: Vector3
		match what:
			"whip", "sweep":
				w = K.bands[1].end_at
				c = K.part("chest")
			"slap":
				w = K.hands[1]["p"]
				c = K.hands[1]["p"] - Vector3(0, 0, -0.55 + 1.1 * float(K.hands[1]["f"]) / 7.0)
			"clap":
				w = K.hands[1]["p"]
				c = K.hands[1]["p"] - Vector3(0, 0, 0.75)
			"blow":
				w = (K.part("right") + K.part("left")) * 0.5 if K._formed else Vector3.ZERO
				c = K.part("chest") if K._formed else Vector3.ZERO
		var ws: Vector2 = K.seen(w) - foot0
		var cs: Vector2 = K.seen(c) - foot0
		if what != "blow" or K._formed:
			W.append([snappedf(ws.x, 0.1), snappedf(ws.y, 0.1)])
			C.append([snappedf(cs.x, 0.1), snappedf(cs.y, 0.1)])
		await M.get_tree().process_frame
	var hit: int = clampi(int(K._told.get("landed", 0)) - f0 + 1 - (n - W.size()), 2, W.size() - 2)
	# (CONTACT: the frame it is first where it lands; the game's own hit may be a frame after)
	var land := hit
	while land > 2 and Vector2(W[land - 1][0], W[land - 1][1]).distance_to(Vector2(W[hit][0], W[hit][1])) < 10.0:
		land -= 1
	# (where the thing itself is at the hit: what it lands on)
	if what in ["whip", "sweep"]:
		target = Vector2(W[hit][0], W[hit][1])
	elif what != "whip":
		target = Vector2(W[hit][0], W[hit][1])
	var f := FileAccess.open("%s/force_%s.json" % [dir, what], FileAccess.WRITE)
	f.store_string(JSON.stringify({"move": "the Pharaoh's " + what, "class": "BOSS", "made": "new", "view": "facing you (he has that side only)", "points": "from the game itself: godot/scripts/check_pharaoh.gd _points (his breast and his fists from the sculpt, by tools/godot_pharaoh.ts)",
		"H": 173, "struckH": 76, "gameHitFrame": hit, "beats": {"start": 0, "contact": land, "end": W.size() - 1}, "endsOn": "buried", "weapon": W, "chest": C, "target": [target.x, target.y],
		"fx": {"smear": 0, "burst": 290 if what != "clap" else 280, "hold": 0.1, "kick": 5, "thrown": 24, "flash": true}}))
	f.close()
	await M._wait(1.5)


# --- WHAT HE COSTS ---

func _time(what: String) -> void:
	var n := 90
	var a := Time.get_ticks_usec()
	var own := 0.0
	var draws := 0.0
	for i in n:
		await M.get_tree().process_frame
		draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
	var ms := (Time.get_ticks_usec() - a) / 1000.0 / n
	if K.is_processing():
		var b := Time.get_ticks_usec()
		for i in 60:
			K._process(1.0 / 60.0)
		own = (Time.get_ticks_usec() - b) / 1000.0 / 60.0
	var pieces: int = ([K._lain] + K._stood).filter(func(q: Node2D) -> bool: return q.visible).size()
	print("PHARAOH COST   (%s: his bands in %d pieces, %d of the dead up, %d things for a while)" % [what, pieces, K.risen.filter(func(e: Dictionary) -> bool: return not e["gone"]).size(), K._fx.size()])
	print("PHARAOH COST %s: %.1f ms a frame, %d draw calls, his own reckoning %.2f ms, pictures held %d MB" % [what, ms, int(draws / n), own, int(Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)])


## What each part of him costs: hidden one after another, the draw calls that go with each.
func _parts() -> void:
	var was := await _drawn()
	var gone: Array = []
	var parts := {"his dead": K.risen.map(func(e: Dictionary): return e["n"]), "cloth stood": K._stood, "cloth on the floor": [K._lain], "weights": K.bands.map(func(b): return b._tip), "the ray": K._ray, "face and hands": [K.face["n"], K.hands[0]["n"], K.hands[1]["n"]], "body, fists": [K._body, K._fists, K._spark, K._foot_shade, K._glint_node], "round shades": [K._rounds], "cloth's shade": [K._shades], "the rest on the floor": [K._under], "on the walls": [K._gone, K._shut]}
	for k in parts:
		for n in parts[k]:
			if n != null and is_instance_valid(n) and n.visible:
				n.visible = false
				gone.append(n)
		var now := await _drawn()
		print("PHARAOH COST   %s: %d" % [k, was - now])
		was = now
	for n in gone:
		n.visible = true


func _drawn() -> int:
	var sum := 0.0
	for i in 12:
		await M.get_tree().process_frame
		if i > 3:
			sum += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME) / 8.0
	return roundi(sum)


func _cost() -> void:
	h.unhurt = true
	h.world = K.at + Vector2(5.0, 5.0)
	h.home = h.world
	K.boss.state = "sleep"
	K.awake = true
	await M._wait(2.0)
	await _time("at rest")
	K.begin("tear")
	await M._wait(9.0)
	await _time("the storm")
	K.set_process(false)
	await _parts()
	K._under.visible = false
	for b in K.bands:
		b.hide()
	K._weave()
	for e in [K._body, K._fists, K._spark, K._foot_shade, K.face["n"], K.hands[0]["n"], K.hands[1]["n"]] + K._ray:
		e.visible = false
	for e in K.risen:
		if e["n"] != null:
			e["n"].visible = false
	await M._wait(1.0)
	await _time("without him")
