## THE SNOW'S FIRST FLOOR WALKED WHOLE, from its first snow to the Drummer's fall, by a player's hand (`--only=snowwalk --snow=1 --place=battle
## --trial=10 --cls=<hero> --shots=<dir> --phone=1266x585 --touch=1`), by `--walk=`:
##   whole     (or none given) `WS_PLAYER=good|careless`: a real hero, real life, his three flasks; it ends where he falls. GOOD sees a warning
##             0.25 s after it shows and walks out of it the shortest way, his evade where his feet are too slow (one in 4 s), goes round the
##             shield wall. CARELESS never dodges. WS_SEED; WS_FROM: how far along the way he begins (0 to 1)
##   film      the same, the good hand, the frames of what the film is cut from told in the log (tools/snow_floor_film.sh)
##   entrance  the Drummer's entrance, a picture each WS_EVERY seconds (0.25)
##   fall      the hero falls in the Drummer's fight, and gets up: all set back
##   words     the words, burning and chill on each of the five, looked at
##   round     a man awake behind each thing that lies there finds his way round it to the hero
##   scale     one picture of any place (`--place=`), to hold sizes against the hero's
##   cost      draw calls, men, script time and pictures held at the busiest places
extends "res://scripts/snow/check_drummer_fight.gd"

const Folk := preload("res://scripts/snow/folk.gd")
const Talents := preload("res://scripts/talents.gd")
var now := 0.0
var _seen := {}
var _s := 0.0
var _stuck := 0.0
var _last := Vector2.ZERO
var _evaded := -9.0
var _aside := 0.0
var _met := {}


func run(main, hero, to: String) -> void:
	M = main
	h = hero
	dir = to
	M.loot.taught = true
	h.walked = 9999.0
	if M._arg("walk") == "scale":
		h.unhurt = true
		await M._wait(5.0)
		await _shot("scale_" + M._arg("place"))
		return
	if M.snow == null:
		await M._wait(0.3)
		await M.go_to("battle", "start")
		await M._wait(1.0)
	S = M.snow
	if S == null or S.fight == null:
		print("WALK WRONG: the switch is off (--snow=1)")
		return
	K = S.fight
	_spend()
	M.loot.msgs.clear()
	match M._arg("walk"):
		"film": await _whole(true)
		"entrance": await _entrance()
		"fall": await _fall()
		"words": await _words()
		"cost": await _costs()
		"round": await _round_things()
		_: await _whole(false)
	print("WALK DONE")


## (his talent points spent, as any player's are by then: check_folk.gd)
func _spend() -> void:
	M.loot.points = 0
	var guard := 0
	while Talents.spent(h.cls, h.talents) < Talents.points(M.loot.talent_level()) and guard < 40:
		guard += 1
		var took := false
		for tl in Talents.tree(h.cls)["talents"]:
			var id: String = tl["id"]
			if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
				h.talents.append(id)
				took = true
				break
		if not took:
			break
	h.talents_changed()


func _at_way(s: float) -> Vector2:
	var W: Array = S.land["way"]
	var i := clampi(int(s), 0, W.size() - 2)
	return Vector2(W[i][0], W[i][1]).lerp(Vector2(W[i + 1][0], W[i + 1][1]), clampf(s - i, 0.0, 1.0))


func _stand_at(p: Vector2) -> void:
	h.world = M._free_near(p)
	h.home = h.world
	S.ring = h.world
	for i in S._hist.size():
		S._hist[i] = h.world
	S._stream(true)


# --- the road's warnings, as the player sees them ---

func _told(key, what: String, strike: float, f: Callable, out: Array) -> void:
	if not _seen.has(key):
		_seen[key] = now
	out.append({"what": what, "born": _seen[key], "strike": strike, "in": f, "key": key})


func _on_road() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or not m.kind.begins_with("snow_") or m.h2.frozen or m.world.distance_to(h.world) > 12.0:
			continue
		var at: Vector2 = m.world
		var f: Vector2 = m.face
		var s = m.h2
		if s is Folk:
			var way := Vector2.ZERO
			var go := 0.0
			if not s._slide.is_empty():
				way = s._slide["way"]
				go = 1.0
			elif s.act != null and s.who == "half" and float(s.act["t"]) > 0.25:
				way = f
				go = 1.0
			if go > 0.0:
				_told([m.get_instance_id(), "slide", way.snapped(Vector2(0.3, 0.3))], "half", now + maxf(0.0, at.distance_to(h.world) - 1.0) / 9.0, func(p: Vector2) -> bool: return Geometry2D.get_closest_point_to_segment(p, at, at + way * 9.0).distance_to(p) < 1.35, out)
			if s.act != null and s.who == "xbow" and s.acts()[int(s.act["i"])]["clip"] == "shoot" and float(s.act["t"]) < 1.0:
				_told([m.get_instance_id(), "shot", int(s.act.get_instance_id() if s.act is Object else 0)], "xbow", now + 1.0 - float(s.act["t"]) + at.distance_to(h.world) / 17.0, func(p: Vector2) -> bool: return Geometry2D.get_closest_point_to_segment(p, at, at + f * 12.0).distance_to(p) < 0.6, out)
			else:
				_seen.erase([m.get_instance_id(), "shot", 0])
		elif s.act != null and float(s.act["t"]) < 0.67:
			_told([m.get_instance_id(), "blow"], "a man", now + 0.667 - float(s.act["t"]), func(p: Vector2) -> bool:
				var d := p - at
				return d.dot(f) > -0.2 and d.dot(f) < 2.8 and absf(d.cross(f)) < (1.05 if s._officer else 0.6), out)
		else:
			_seen.erase([m.get_instance_id(), "blow"])
	if S.folk != null:
		for q in S.folk.shades:
			var way: Vector2 = q["way"]
			var strike: float = now + float(q["secs"]) - float(q["t"])
			if way == Vector2.ZERO:
				_told(q["p"], "shade", strike, func(p: Vector2) -> bool: return p.distance_to(q["p"]) < float(q["r"]) + 0.45, out)
			else:
				_told(q["p"], "shade", strike, func(p: Vector2) -> bool:
					var d: Vector2 = p - q["p"]
					return d.dot(way) > -0.5 and d.dot(way) < float(q["r"]) + 0.7 and absf(d.cross(way)) < float(q["broad"]) + 0.5, out)
		for b in S.folk.bolts:
			var bp: Vector2 = b["p"]
			var bw: Vector2 = b["w"]
			_told([b["m"], "bolt"], "bolt", now + bp.distance_to(h.world) / 17.0, func(p: Vector2) -> bool: return Geometry2D.get_closest_point_to_segment(p, bp, bp + bw * float(b["left"])).distance_to(p) < 0.6, out)
	# (the arrows' shadows running to where they come down)
	for a in S._flying:
		if a["is"] == "flies":
			var to: Vector2 = Iso.to_world(a["from"] + a["by"])
			if to.distance_to(h.world) < 1.2:
				_told([a["i"], "arrow"], "arrow", now + 0.85 - float(a["t"]), func(p: Vector2) -> bool: return p.distance_to(to) < 0.75, out)
	return out


## THE PLAYER'S HANDS ON THE ROAD, one frame of them.
## (the film: the first of each kind is let show what it does, the hero off a little and out of its way, so long and so far)
const SHOWS := {"half": [6.0, 4.0], "xbow": [5.0, 5.0], "wall": [6.5, 2.6], "high": [6.5, 3.0], "engine": [8.0, 6.2]}
var _film := false
var _shows_for := {}


func _road(good: bool, reach: float, dt: float) -> void:
	h.auto_attack = false
	h.auto_whirl = false
	var all := _on_road()
	if good:
		var T := {}
		for x in all:
			if now - float(x["born"]) >= REACT and x["in"].call(h.world) and (T.is_empty() or x["strike"] < T["strike"]) and x["strike"] - now < 1.6:
				T = x
		if not T.is_empty():
			var o := _out(T, all)
			if not o.is_empty():
				var left: float = float(T["strike"]) - now
				if float(o["dist"]) / PACE + (0.25 if h._act != "" else 0.0) > left - 0.05 and now - _evaded > EVADE_EVERY and M._arg("cls") != "brawler" and T["what"] != "a man":
					h.auto_lunge = h.world + o["way"] * maxf(2.5, float(o["dist"]) + 0.8)
					_evaded = now
				_way(o["way"])
				return
	var end: float = S.land["way"].size() - 5.0
	var p := _at_way(_s)
	while _s < end and p.distance_to(h.world) < 1.8:
		_s += 0.25
		p = _at_way(_s)
	# (whom he strikes: the nearest awake; one who throws from afar, though others are nearer the way)
	var foe = null
	var best := 1e9
	for m in M._monsters.list:
		if not is_instance_valid(m) or m.dead or not m.kind.begins_with("snow_") or m.h2.frozen or m.h2.shiver >= 0.0:
			continue
		var d: float = m.world.distance_to(h.world)
		if d < (9.5 if m.h2 is Folk else 5.0) and d + (1.5 if m.h2 is Folk else 0.0) < best:
			best = d + (1.5 if m.h2 is Folk else 0.0)
			foe = m
	# (a shout by the way is worth a step aside)
	var cry = null
	for q in S._shouts:
		if q["left"]:
			var c: Vector2 = q["at"] + Vector2(0.69, -0.72) * 2.5
			if c.distance_to(h.world) < 5.0 and (foe == null or good and c.distance_to(h.world) < 3.0):
				cry = c + Vector2(0.5, 0.5)
	var go: Vector2 = p - h.world
	if cry != null:
		go = cry - h.world
		if go.length() < 1.3:
			h._turn((cry - Vector2(0.5, 0.5) - h.world).normalized())
			h.auto_attack = true
			go = Vector2.ZERO
	elif foe != null and _film and foe.h2 is Folk and float(_shows_for.get(foe.h2.who, 0.0)) < SHOWS[foe.h2.who][0] and best < 9.0:
		_shows_for[foe.h2.who] = float(_shows_for.get(foe.h2.who, 0.0)) + dt
		var off: Vector2 = h.world - foe.world
		var far: float = SHOWS[foe.h2.who][1]
		h._turn(-off.normalized())
		go = -off.normalized() if off.length() > far + 0.5 else (off.normalized() if off.length() < far - 0.7 else Vector2.ZERO)
	elif foe != null:
		var to: Vector2 = foe.world - h.world
		var near: float = reach + (0.5 if foe.h2 is Folk else 0.0)
		go = to
		# (round the shield wall, to its side: nothing goes through its front)
		if good and foe.kind == "snow_wall" and foe.h2 is Folk and foe.h2.act == null and absf(rad_to_deg(foe.face.angle_to(-to))) < 75.0:
			var side: Vector2 = foe.face.orthogonal() * (1.0 if foe.face.orthogonal().dot(-to) >= 0.0 else -1.0)
			go = foe.world + side * 2.0 - foe.face * 0.6 - h.world
			if go.length() < 0.4:
				go = to
		if to.length() <= near + 0.2:
			h._turn(to.normalized())
			h.auto_attack = true
			h.auto_whirl = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "sleep" and m.world.distance_to(h.world) < 2.2).size() >= 2 and fmod(now, 6.0) < 2.6
			if go == to:
				go = Vector2.ZERO
		if good and go.length() > 0.1:
			var next: Vector2 = h.world + go.normalized() * 0.5
			if all.any(func(x: Dictionary) -> bool: return now - float(x["born"]) >= REACT and x["in"].call(next) and x["strike"] - now < 1.2):
				go = Vector2.ZERO
	if go.length() > 0.1:
		var w: Vector2 = go.normalized()
		if _aside > 0.0:
			_aside -= dt
			w = w.rotated(1.5)
		for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]:
			var v: Vector2 = w.rotated(a)
			if M.map.fits(h.world.x + v.x * 0.9, h.world.y + v.y * 0.9, 0.3) and M.map.fits(h.world.x + v.x * 1.8, h.world.y + v.y * 1.8, 0.3):
				w = v
				break
		_way(w)
	else:
		_way(Vector2.ZERO)
	_stuck = _stuck + dt if go.length() > 0.1 and h.world.distance_to(_last) < 0.02 else maxf(0.0, _stuck - dt * 2.0)
	if _stuck > 1.6:
		_stuck = 0.0
		_aside = 0.8
		h.auto_attack = true
	_last = h.world


func _whole(film: bool) -> void:
	var good := film or OS.get_environment("WS_PLAYER") != "careless"
	var sd := int(OS.get_environment("WS_SEED")) if OS.has_environment("WS_SEED") else 0
	seed(7700 + hash(M._arg("cls")) % 97 + (5 if good else 0) + sd)
	h.practice = false
	h.unhurt = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.blow_log = []
	var whole: float = h.max_life + h.max_barrier
	var reach := 1.2 if M._arg("cls") in ["", "warrior", "brawler"] else 4.2
	if h.kit != null:
		reach = minf(reach, maxf(1.0, float(h.kit._def(0).get("range", reach)) - 0.4))
	if OS.has_environment("WS_FROM"):
		_s = float(OS.get_environment("WS_FROM")) * (S.land["way"].size() - 1)
		_stand_at(_at_way(_s))
	var t := 0.0
	var t_field := -1.0
	var t_fight := -1.0
	var t_won := -1.0
	var over := 0.0
	var flasks := 0
	var took := 0.0
	var by := {}
	var worst := {}
	var low := 1.0
	var draws := 0
	var men := 0
	var held := 0.0
	var script := 0.0
	var ticks := 0
	var where := ""
	if film:
		_film = true
		await M._wait(0.2)
		print("WALK film from frame %d" % Engine.get_process_frames())
		# (the still beginning)
		await M._wait(2.0)
	var f0 := Engine.get_process_frames()
	while t < 900.0 and over < (9.0 if film else 2.0):
		await M.get_tree().process_frame
		if M._inv != null and M._inv.visible:
			M._inv.toggle()
		var dt: float = M.get_process_delta_time()
		t += dt
		now = t
		ticks += 1
		K = S.fight
		if K.state == "enters" and t_field < 0.0:
			t_field = t
			print("WALK the last field at %.0f s, frame %d" % [t, Engine.get_process_frames() - f0])
		if K.state == "fights" and t_fight < 0.0:
			t_fight = t
			print("WALK the fight at %.1f s, frame %d; life %.0f%%" % [t, Engine.get_process_frames() - f0, h.life / h.max_life * 100.0])
		if K.state == "dead":
			if t_won < 0.0:
				t_won = t
				print("WALK he falls at %.1f s, frame %d" % [t, Engine.get_process_frames() - f0])
			over += dt
		for lb in h.blow_log:
			if lb.get("dodged", false) or lb.get("blocked", false):
				continue
			var share: float = (float(lb.get("barrier", 0.0)) + float(lb.get("dmg", 0.0))) / whole
			var o = lb.get("by")
			var who: String = str(o.kind).trim_prefix("snow_") if o != null and is_instance_valid(o) and o.get("kind") != null else "arrow or ball"
			if who == "drummer":
				who = "drummer " + K.hit_by
			took += share
			by[who] = int(by.get(who, 0)) + 1
			worst[who] = maxf(float(worst.get(who, 0.0)), share)
		h.blow_log.clear()
		low = minf(low, h.life / h.max_life)
		if not h.alive:
			where = "%s, %d%% of the way" % ["the Drummer's field" if K.on else "the road", int(100.0 * _s / S.land["way"].size())]
			break
		if h.life < h.max_life * 0.35 and M.loot.potions > 0:
			M.loot.drink()
			flasks += 1
		if ticks % 15 == 0:
			var d := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
			if d > draws:
				draws = d
				if d > 260:
					print("WALK   %d draw calls at %.1f s: %s %s, folk awake %s, ways %d, bits %d" % [d, t, K.state, K.D.move, M._monsters.list.filter(func(m): return is_instance_valid(m) and m.h2 is Folk and not m.h2.frozen).map(func(m): return m.kind.substr(5)), S.folk.ways.size() if S.folk != null else 0, S.folk.bits.size() if S.folk != null else 0])
				men = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and m.h2.near(m)).size()
			held = maxf(held, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0)
			script = maxf(script, Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
		if film:
			for m in M._monsters.list:
				if is_instance_valid(m) and m.h2 is Folk and not m.dead and not m.h2.frozen and m.h2.act != null and m.world.distance_to(h.world) < 9.0:
					var key := "%s %s" % [m.kind, m.h2.acts()[int(m.h2.act["i"])]["clip"]]
					if t - float(_met.get(key, -9.0)) > 3.0:
						print("WALK   %s at %.1f s" % [key, t])
						_met[key] = t
			for q in S._shouts:
				if not q["left"] and not _met.has(q["at"]):
					_met[q["at"]] = t
					print("WALK   a shout let loose (%s) at %.1f s" % [q["word"], t])
			if K.state == "fights" and int(_met.get("look", 1)) != K.D.look:
				_met["look"] = K.D.look
				print("WALK   his look %d at %.1f s" % [K.D.look, t])
		if K.state == "frozen" and int(_s / 10.0) > int(_met.get("s", 0)):
			_met["s"] = int(_s / 10.0)
			print("WALK   %d%% of the way at %.0f s; life %.0f%%" % [int(100.0 * _s / S.land["way"].size()), t, h.life / h.max_life * 100.0])
		if K.state in ["fights", "dead"]:
			_hands(good, reach, t, _evaded)
			if h.auto_lunge != Vector2.INF:
				_evaded = t
		elif K.state != "enters":
			_road(good, reach, dt)
		else:
			h.auto_attack = false
			h.auto_whirl = false
	h.auto_attack = false
	h.auto_whirl = false
	_way(Vector2.ZERO)
	var w := []
	for k in by:
		w.append("%s %d (most %.0f%%)" % [k, by[k], worst[k] * 100.0])
	print("WALK %s %s: %s; road %.0f s, entrance %.1f, fight %.0f, all %.0f s; flasks %d; took %.0f%% of a whole hero (%d), lowest %.0f%%; by: %s; %d fallen; most awake %d, near him %d; %d draw calls with %d men; %.0f MB of all pictures; script %.0f ms; %s" % [
		M._arg("cls"), "good" if good else "careless", ("WON" if K.state == "dead" else "NOT DONE") if h.alive else "FELL on " + where, t_field if t_field > 0.0 else t, t_fight - t_field if t_fight > 0.0 else 0.0, (t_won if t_won > 0.0 else t) - t_fight if t_fight > 0.0 else 0.0, t, flasks, took * 100.0, int(whole), low * 100.0, ", ".join(w), M.loot.kills if M.loot.get("kills") != null else -1, S.stats["awake_most"], int(S.stats.get("near_most", 0)), draws, men, held, script, str(S.stats)])


func _shot(n: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/" + n + ".png")


func _entrance() -> void:
	h.unhurt = true
	_stand_at(K.at + Vector2(-9.6, 17.5))
	await M._wait(1.2)
	var every := float(OS.get_environment("WS_EVERY")) if OS.has_environment("WS_EVERY") else 0.25
	var t := -1.0
	var next := 0.0
	while t < 11.0:
		await M.get_tree().process_frame
		if K.state == "frozen":
			_way(K.at + Vector2(-5.0, 8.0) - h.world)
			continue
		if t < 0.0:
			t = 0.0
			_way(Vector2.ZERO)
		t += M.get_process_delta_time()
		if t >= next:
			next += every
			await _shot("e%05.2f_%s_%s" % [t, K.state, K.D.move])
		if K.state == "fights" and t > 0.0 and not _met.has("f"):
			_met["f"] = t
			print("WALK entrance: the fight begins %.2f s after the gate; the club came down at %.2f; hero %.1f tiles off" % [K._enter_t, K._struck_at, h.world.distance_to(K.at)])


func _is(ok: bool, what: String) -> void:
	print("WALK %s %s" % ["OK" if ok else "WRONG", what])


func _fall() -> void:
	var _n0: int = K.men.size()
	_stand_at(K.at + Vector2(-9.6, 17.5))
	await M._wait(0.8)
	h.unhurt = true
	while K.state != "fights":
		_way(K.at + Vector2(-5.0, 8.0) - h.world if K.state == "frozen" else Vector2.ZERO)
		await M.get_tree().process_frame
	_way(Vector2.ZERO)
	await M._wait(3.0)
	K.boss.life -= 4000.0
	await M._wait(1.0)
	var was: float = K.boss.life
	h.unhurt = false
	# (again till it lands: he may dodge one)
	for i in 40:
		if not h.alive:
			break
		h.life = 1.0
		h.barrier = 0.0
		h.hurt_by(9999.0, "phys", [], {}, null, h.world + Vector2(1, 0))
		await M._wait(0.1)
	await M._wait(0.6)
	_is(not h.alive, "the hero has fallen, the Drummer at %d of %d" % [was, K.boss.max_life])
	var t := 0.0
	while not h.alive and t < 14.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if M._mini != null and M._mini.open == "death":
			_is(M.fall_retry, "the screen offers his fight again")
			await _shot("fall_1_screen")
			M.death_done()
		elif M.get("_revive") != null and M._revive != null and M._revive.has_method("no") and t > 3.0:
			M._revive.no()
	await M._wait(0.5)
	K = S.fight
	_is(h.alive and h.world.distance_to(K.at) > K.SHUT, "he is up, %.0f tiles from him" % h.world.distance_to(K.at))
	_is(K.state == "frozen" and K.boss.life == K.boss.max_life and M._monsters.list.filter(func(m): return is_instance_valid(m) and m.kind == "drummer").size() == 1, "the Drummer stands frozen, whole, one of him")
	_is(K.men.size() >= _n0 - 6 and K.men.all(func(m): return m.h2.frozen), "%d of his men about him, in their ice (%d as the floor began)" % [K.men.size(), _n0])
	await _shot("fall_2_up")
	h.unhurt = true
	var t0 := 0.0
	while K.state != "fights" and t0 < 60.0:
		_way(K.at + Vector2(-5.0, 8.0) - h.world if K.state == "frozen" else Vector2.ZERO)
		await M.get_tree().process_frame
		t0 += M.get_process_delta_time()
	_is(K.state == "fights", "come again, the fight begins %.1f s after he is met, no scene" % (K._enter_t - K.SHEDS[0]))
	await M._wait(1.0)
	await _shot("fall_3_again")


## THE WORDS, BURNING AND CHILL on each of the five and on a man: a picture each.
func _words() -> void:
	h.unhurt = true
	var P := _at_way(70.0)
	for m in M._monsters.list.duplicate():
		if m != K.boss and m.world.distance_to(P) < 14.0:
			M._monsters.take_off(m)
	_stand_at(P)
	await M._wait(0.6)
	for k in ["half", "xbow", "wall", "high", "engine"]:
		for n in 3:
			var p: Vector2 = M._free_near(h.world + Iso.to_world(Vector2(230.0 + 40 * n, 0)))
			var m = Folk.put(M._monsters, k, p, (h.world - p).normalized(), 950, false)
			m.h2.angry = true
			var what: String = ["words", "burning", "chill"][n]
			if n == 0:
				m.words = ["Swift", "Twin"]
			await M._wait(0.25)
			if n == 1:
				m.set_alight(6.0)
			elif n == 2:
				m.chill_by(0.4)
			await M._wait(0.9)
			await _shot("w_%s_%s" % [k, what])
			for o in M._monsters.list.duplicate():
				if o != K.boss and is_instance_valid(o) and o.world.distance_to(h.world) < 13.0:
					M._monsters.take_off(o)
			if S.folk != null:
				for q in S.folk.stuck:
					q["s"].queue_free()
				S.folk.stuck.clear()


## (a panel the game has opened over a find: shut again)
func _unpause() -> void:
	if M._inv != null and M._inv.visible:
		M._inv.toggle()
	if M.get_tree().paused:
		if M._mini != null and M._mini.open != "":
			M._mini.show_panel("")
		M.get_tree().paused = false


func _round_things() -> void:
	h.unhurt = true
	var bad := 0
	var n := 0
	for t in S.land["things"]:
		var c: Vector2 = Iso.to_world(Vector2(t["x"], t["y"]))
		# (on the Drummer's field nobody moves but at his beat)
		if c.distance_to(K.at) < K.SHUT:
			continue
		for q in M._monsters.list.duplicate():
			if q != K.boss and is_instance_valid(q) and q.world.distance_to(c) < 15.0:
				M._monsters.take_off(q)
		for a in [0.0, PI / 2, PI, -PI / 2]:
			var u := Vector2.from_angle(a + 0.4)
			_stand_at(c + u * 2.2)
			if not M.map.fits(c.x - u.x * 2.4, c.y - u.y * 2.4, 0.3):
				continue
			var m = Folk.call_man(M._monsters, M.map, c - u * 2.4, u, 950)
			if m == null:
				continue
			n += 1
			var s := 0.0
			while s < 6.0 and is_instance_valid(m) and m.world.distance_to(h.world) > 2.4:
				await M.get_tree().process_frame
				_unpause()
				s += M.get_process_delta_time()
			if s >= 6.0:
				bad += 1
				print("WALK   %s at %s: from %s to %s he stops at %s, mode %s, sees %s, flow %s, frozen %s, hero alive %s, lost %s, shiver %.1f thawing %s waking %.1f, act %s, stun %s" % [t["k"], c.round(), (c - u * 2.4).round(), h.world.round(), m.world.snapped(Vector2(0.1, 0.1)), m.h2.mode, m.sees_hero(h), M._monsters.flow_dir(m.world), m.h2.frozen, h.alive, m.cw_lost, m.h2.shiver, m.h2._thawing, m.h2.waking, m.h2.act != null, m.frozen_t])
			M._monsters.take_off(m)
	# (one who stands still under a swarm; and one who keeps moving)
	for moves in [false, true]:
		for q in M._monsters.list.duplicate():
			if q != K.boss and is_instance_valid(q) and q.world.distance_to(K.at) > 25.0:
				M._monsters.take_off(q)
		var sw: Dictionary = S.land["swarms"][3 if moves else 5]
		var was: int = S.stats["hit_him"]
		_stand_at(Iso.to_world(Vector2(sw["x"] + 60.0, sw["y"])))
		h.unhurt = false
		var s := 0.0
		while s < 4.0:
			await M.get_tree().process_frame
			_unpause()
			s += M.get_process_delta_time()
			h.life = h.max_life
			_way(Iso.to_world(Vector2(0, 1 if fmod(s, 1.2) < 0.6 else -1)) if moves else Vector2.ZERO)
		_way(Vector2.ZERO)
		h.unhurt = true
		var hits: int = S.stats["hit_him"] - was
		_is(hits <= 1 if moves else hits > 0, "under a swarm, %s: struck by %d arrows" % ["never still" if moves else "standing still", hits])
	_is(bad == 0, "%d of %d men found their way round what lies there" % [n - bad, n])


func _costs() -> void:
	h.unhurt = true
	for q in [["the start", _at_way(4.0)], ["the wall's narrow place", _at_way(45.0)], ["the catapult", _at_way(75.0)], ["all of them", _at_way(97.0)]]:
		_stand_at(q[1])
		await M._wait(2.5)
		await _count(q[0])
	_stand_at(K.at + Vector2(-9.6, 17.5))
	while K.state != "fights":
		_way(K.at + Vector2(-5.0, 8.0) - h.world if K.state == "frozen" else Vector2.ZERO)
		await M.get_tree().process_frame
		if K.state == "enters" and K._struck_at > 0.0 and not _met.has("x"):
			_met["x"] = true
			await _count("his first beat")
	_way(Vector2.ZERO)
	await M._wait(6.0)
	await _count("his fight")
	K.boss.life = K.boss.max_life / 3.0
	K.D.look = 2
	await M._wait(9.0)
	await _count("the last third")


## (the place's own pictures as held now, MB: its figures, the Drummer, its ground, its backdrop and what stands)
func _own() -> String:
	var by := {}
	var of := func(t) -> float: return 0.0 if t == null else t.get_width() * t.get_height() * (1.0 if t.get_image() != null and t.get_image().get_format() in [Image.FORMAT_L8, Image.FORMAT_R8] else 4.0) / 1048576.0
	for k in M._monsters._figures:
		var sum := 0.0
		for t in M._monsters._figures[k].sheets:
			sum += of.call(t)
		by[k] = sum
	by["ground"] = 0.0
	for b in S._blocks.values():
		by["ground"] += of.call(b.texture)
	by["back"] = of.call(S._sky.texture) + S._far.reduce(func(a, s): return a + of.call(s.texture), 0.0)
	by["things"] = of.call(load(S.DIR + "things.png")) + of.call(S._shout_tex) + of.call(load(S.DIR + "chest.png")) + of.call(load(S.DIR + "wet.png"))
	by["drummer"] = Drummer.bytes_held() / 1048576.0
	var all := 0.0
	var says := []
	for k in by:
		all += by[k]
		says.append("%s %.1f" % [k, by[k]])
	return "%.1f MB (%s)" % [all, ", ".join(says)]


func _count(what: String) -> void:
	print("WALK HELD %s: %s" % [what, _own()])
	var draws := 0.0
	var ms := 0.0
	var men := 0
	for i in 30:
		await M.get_tree().process_frame
		draws = maxf(draws, Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
		ms += Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0 / 30.0
		men = maxi(men, M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.kind.begins_with("snow_") and m.h2.near(m)).size())
	print("WALK COST %s: %d draw calls, %d men on the screen, %.1f ms of script; all the game's pictures %.0f MB, the Drummer's %.1f" % [what, int(draws), men, ms, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, Drummer.bytes_held() / 1048576.0])
	await _shot("cost_" + what.replace(" ", "_").replace("'", ""))
