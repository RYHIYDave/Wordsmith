## THE DRUMMER: HIS FIGHT (`--only=drummerfight --snow=1 --place=battle --trial=10 --cls=<hero> --shots=<dir> --phone=1266x585 --touch=1`), the
## level select's hero for the floor against him; nothing of the fight chosen by the check. By `--drummer=`:
##   fight  (or none given) `WS_PLAYER=good|careless`: one fight, and its measures. GOOD: sees a warning 0.25 s after it shows and walks out of
##          it the shortest way (his evade if his feet are too slow, one in 4 s). CARELESS: never dodges, goes at him and strikes. Fallen, he
##          is up again whole (the practice room's rule) and it is counted. WS_CAP: seconds at most (240); WS_SEED
##   film   the same fight, the good player, nobody protected (with --write-movie: tools/drummer_fight_film.sh)
##   stills the same, a picture each WS_EVERY seconds (2)
##   cost   the time of a frame on his field, draw calls, pictures held
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Drummer := preload("res://scripts/snow/drummer.gd")
const REACT := 0.25
const PACE := 4.6
const EVADE_EVERY := 4.0
var M
var h
var S
var K
var dir := ""


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	M.loot.taught = true
	h.walked = 9999.0
	if M.snow == null:
		await M._wait(0.3)
		await M.go_to("battle", "start")
		await M._wait(1.0)
	S = M.snow
	if S == null or S.fight == null:
		print("DRUMMER WRONG: the switch is off (--snow=1)")
		return
	K = S.fight
	# (up the way in, as one comes)
	h.world = K.at + Vector2(-9.6, 17.5)
	h.home = h.world
	S.ring = h.world
	S._stream(true)
	await M._wait(1.5)
	match M._arg("drummer"):
		"cost": await _cost()
		"film": await _fight(true)
		_: await _fight(false)
	print("DRUMMER FIGHT DONE")


func _way(d: Vector2) -> void:
	h.auto_dir = Iso.to_screen(d.x, d.y).normalized() if d.length() > 0.02 else Vector2.ZERO
	var t = M._touch
	if t != null and t.on:
		t.stick["active"] = h.auto_dir != Vector2.ZERO
		t.stick["ox"] = 88.0
		t.stick["oy"] = 226.0
		t.stick["dx"] = h.auto_dir.x
		t.stick["dy"] = h.auto_dir.y


## All that is coming: his own blows, and his men's thrusts.
func _coming() -> Array:
	var out: Array = K.threats.duplicate()
	for m in K._led:
		if is_instance_valid(m) and not m.dead and m.h2.act != null and float(m.h2.act["t"]) < 0.67:
			var at: Vector2 = m.world
			var f: Vector2 = m.face
			out.append({"what": "a man", "born": K.clock - float(m.h2.act["t"]), "strike": K.clock + 0.667 - float(m.h2.act["t"]), "in": func(p: Vector2) -> bool:
				var d := p - at
				return d.dot(f) > -0.2 and d.dot(f) < 2.8 and absf(d.cross(f)) < 0.62})
	return out


func _out(T: Dictionary, all: Array) -> Dictionary:
	var pick := {}
	var second := {}
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		var ok := true
		while s < 8.0:
			s += 0.14
			var p: Vector2 = h.world + w * s
			if not M._monsters.clear(p.x, p.y, 0.3):
				ok = false
				break
			if not T["in"].call(p):
				break
		if not ok or s >= 8.0:
			continue
		s += 0.25
		var end: Vector2 = h.world + w * s
		var clean: bool = not all.any(func(x: Dictionary) -> bool: return not is_same(x, T) and x["in"].call(end))
		if clean and (pick.is_empty() or s < float(pick["dist"])):
			pick = {"way": w, "dist": s}
		if second.is_empty() or s < float(second["dist"]):
			second = {"way": w, "dist": s}
	return pick if not pick.is_empty() else second


func _fight(film: bool) -> void:
	var good := film or OS.get_environment("WS_PLAYER") != "careless"
	var stills: bool = M._arg("drummer") == "stills"
	var every := float(OS.get_environment("WS_EVERY")) if OS.has_environment("WS_EVERY") else 2.0
	var cap := float(OS.get_environment("WS_CAP")) if OS.has_environment("WS_CAP") else 240.0
	seed(5200 + hash(M._arg("cls")) % 97 + (5 if good else 0) + (int(OS.get_environment("WS_SEED")) if OS.has_environment("WS_SEED") else 0))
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
	var begun := -1.0
	var falls := 0
	var flasks := 0
	var took := 0.0
	var by := {}
	var worst := {}
	var close_two := 0
	var last_t := -9.0
	var last_evade := -9.0
	var pl: float = h.life
	var at2 := 0.0
	var at3 := 0.0
	var over := 0.0
	var low := 1.0
	var tick := 0
	var snap := 0.0
	var slowest := 0.0
	if film:
		print("DRUMMER film from frame %d" % Engine.get_process_frames())
	M.loot.msgs.clear()
	var m = K.boss
	# (WS_FROM=2 or 3: from his second look on, or his third)
	if OS.has_environment("WS_FROM"):
		m.life = m.max_life * (0.68 if OS.get_environment("WS_FROM") == "2" else 0.345)
		K.D.look = int(OS.get_environment("WS_FROM")) - 1
	while t < cap and over < (3.0 if not film else 9.5):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		tick += 1
		if K.state == "fights" and begun < 0.0:
			begun = t
		if K.D.look >= 2 and at2 == 0.0:
			at2 = t - begun
		if K.D.look >= 3 and at3 == 0.0:
			at3 = t - begun
		if K.state == "dead":
			over += dt
		if stills and t >= snap:
			snap += every
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/s%04d.png" % [dir, int(t * 10)])
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var share: float = (float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / whole
			var who: String = K.hit_by if K.clock - K._hit_at < 0.05 else "?"
			took += share
			if who == "?" and int(by.get("?", 0)) < 6:
				var o = lb.get("by")
				print("DRUMMER WHOSE at %.1f: %s %s" % [t, str(lb).left(260), "%s led %s frozen %s his %s act %s" % [o.kind, K._led.has(o), o.h2.frozen, o in K.men, o.h2.act] if o != null and is_instance_valid(o) and o.h2 != null and o.h2.get("frozen") != null else str(o)])
			by[who] = int(by.get(who, 0)) + 1
			worst[who] = maxf(float(worst.get(who, 0.0)), share)
			if t - last_t < 0.4:
				close_two += 1
				print("DRUMMER two in %.2f s: %s at %.1f" % [t - last_t, who, t])
			last_t = t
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
			print("DRUMMER TRACE [%d ms] %.1f %s %s %.0f look %d side %d boss %d%% hero at %s r %s life %d awake %d shown %d frozen %d near %d men %d held %.1f MB" % [Time.get_ticks_msec(), t, K.state, K.D.move, K.D.t, K.D.look, K.D.side, m.life / m.max_life * 100.0 if is_instance_valid(m) else 0, h.world.round(), K.rel(h.world).round(), h.life, K._led.size(), K.men.filter(func(q): return is_instance_valid(q) and q.visible).size(), K.men.filter(func(q): return is_instance_valid(q) and q.h2.frozen).size(), K.men.filter(func(q): return is_instance_valid(q) and q.visible and q.world.distance_to(h.world) < 3.0).size(), K.men.size(), Drummer.bytes_held() / 1048576.0])
		_hands(good, reach, t, last_evade)
		if h.auto_lunge != Vector2.INF:
			last_evade = t
	_way(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	var w := []
	for k in by:
		w.append("%s %d (most %.0f%%)" % [k, by[k], worst[k] * 100.0])
	print("DRUMMER FIGHT %s %s: %s in %.0f s (two thirds at %.0f, one third at %.0f); falls %d, flasks %d; took %.0f%% of a whole hero, lowest %.0f%%; two at once %d; by: %s; whole %d; %s" % [
		M._arg("cls"), "good" if good else "careless", "WON" if K.state == "dead" else ("FELL" if not h.alive else "NOT WON, his life at %.0f%%" % (m.life / m.max_life * 100.0)), t - maxf(0.0, begun) - over, at2, at3, falls, flasks, took * 100.0, low * 100.0, close_two, ", ".join(w), whole, str(K.told)])


## THE PLAYER'S HANDS, one frame of them.
func _hands(good: bool, reach: float, t: float, last_evade: float) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	if K.state == "dead":
		_way(Vector2.ZERO)
		return
	if K.state != "fights":
		_way(K.at + Vector2(-5.0, 5.6) - h.world if h.world.distance_to(K.at) > 8.0 else Vector2.ZERO)
		return
	var all := _coming() if good else []
	if good:
		var T := {}
		for x in all:
			if K.clock - float(x["born"]) >= REACT and x["in"].call(h.world) and (T.is_empty() or x["strike"] < T["strike"]):
				T = x
		# (from a sweep far off or a charge not yet begun he need not run till it is near)
		if not T.is_empty():
			var o := _out(T, all)
			if not o.is_empty():
				var left: float = float(T["strike"]) - K.clock
				if float(o["dist"]) / PACE + (0.25 if h._act != "" else 0.0) > left - 0.05 and t - last_evade > EVADE_EVERY and M._arg("cls") != "brawler" and T["what"] != "a man":
					h.auto_lunge = h.world + o["way"] * maxf(2.5, float(o["dist"]) + 0.8)
				_way(o["way"])
				return
	# (whom he strikes: a man right by him, if he is awake; else the beast)
	var foe = K.boss
	var near := reach + 1.0
	for m in K.men:
		if is_instance_valid(m) and not m.dead and m.visible and not m.h2.frozen and m.world.distance_to(h.world) < (2.2 if good else 1.6) and (K.D.look < 3 or K.boss.world.distance_to(h.world) > reach + 1.6):
			foe = m
			near = reach
			break
	if not is_instance_valid(foe):
		return
	var to: Vector2 = foe.world - h.world
	if to.length() > 0.05:
		h._turn(to.normalized())
	var next: Vector2 = h.world + to.normalized() * 0.5
	var bad: bool = good and all.any(func(x: Dictionary) -> bool: return K.clock - float(x["born"]) >= REACT and x["in"].call(next))
	if to.length() > near and not bad:
		_way(to)
	else:
		_way(Vector2.ZERO)
	h.auto_attack = to.length() <= near + 0.35
	h.auto_whirl = h.auto_attack and foe == K.boss


func _cost() -> void:
	h.unhurt = true
	h.practice = true
	for secs in [2.0, 7.0, 12.0]:
		h.world = K.at + Vector2(-5.0, 5.6)
		await M._wait(secs)
		var a := Time.get_ticks_usec()
		var draws := 0.0
		for i in 60:
			await M.get_tree().process_frame
			draws += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
		print("DRUMMER COST at %.0f s (%s): %.1f ms a frame here, %d draw calls, his pictures %.1f MB" % [K.clock, K.D.move, (Time.get_ticks_usec() - a) / 60000.0, int(draws / 60), Drummer.bytes_held() / 1048576.0])
