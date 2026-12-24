## THE GIANT AMALGAMATION, ONE FILM (docs/audit/2026-12-23/amalgam-fight/in_the_game.mp4): `--only=amalgamking --bosskind=amalgam --bossintros=1
## --amalgamintro=1 --amalgamgiant=1 --prisonanew=1 --touch=1`, run by tools/amalgam_king_film.sh with --write-movie: the Warrior walks in at the gate
## of its hall, the whole entrance, and straight on into the fight, the phone's buttons on the screen. He fights by the stick, the tap, the hold and
## the swipe: he reads what is coming as check_boss_profile.gd's player does, steps out of it, and keeps about the middle of the hall. It fights by
## itself, nothing of it staged (made as check_ratking_king.gd is). Prints the film's first and last frame, and what of it was seen.
extends "res://scripts/check_boss_profile.gd"

var HOME := Vector2.ZERO
const Intro := preload("res://scripts/check_boss_intro.gd")
const Talents := preload("res://scripts/talents.gd")
var B
var _fell := false


## (last of all each frame, before anything is drawn)
class Quiet extends Node:
	var loot
	var speech
	func _process(_dt: float) -> void:
		loot.msgs.clear()
		# (the hero says nothing over it)
		if speech != null:
			speech.quip = {}


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "amalgam"
	# (the middling hand of check_amalgam_deadly.gd: what he does is to be seen landing, too)
	REACT = 0.6
	seed(int(OS.get_environment("WS_AM_SEED")) if OS.has_environment("WS_AM_SEED") else 5)
	B = Intro.new()
	B.M = M
	B.h = h
	B.dir = d
	var tidy := func() -> void:
		# (no lesson, no quests, no line of what has just happened over the film)
		M.loot.taught = true
		if M.guide != null:
			M.guide._speak = {}
		if h.talents.size() < 90 and M.loot.talent_level() > 0 and Talents.points(M.loot.talent_level()) > Talents.spent(h.cls, h.talents):
			for tl in Talents.tree(h.cls)["talents"]:
				var id: String = tl["id"]
				if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
					h.talents.append(id)
					break
	M.get_tree().process_frame.connect(tidy)
	# (what he leaves is held back: nothing lies over his end, in the film alone)
	M.get_tree().process_frame.connect(func() -> void:
		if _fell:
			for left in M.loot._drops:
				if is_instance_valid(left.get("node")):
					left["node"].queue_free()
			M.loot._drops = [])
	# (WS_AM_STILLS=<n>: a picture every nth frame, to look at)
	var every := int(OS.get_environment("WS_AM_STILLS")) if OS.has_environment("WS_AM_STILLS") else 0
	if every > 0:
		RenderingServer.frame_post_draw.connect(func() -> void:
			if Engine.get_frames_drawn() % every == 0:
				M.get_viewport().get_texture().get_image().save_jpg(dir.path_join("%05d.jpg" % Engine.get_frames_drawn()), 0.9))
	var quiet := Quiet.new()
	quiet.loot = M.loot
	quiet.speech = M._speech
	if M._speech != null:
		M._speech.V.erase("hero")
	preload("res://scripts/hud.gd").no_bag = true
	quiet.process_priority = 4000
	M.add_child(quiet)
	await B._onto(4)
	# (Power, not Flame: he is to be seen in his own colours)
	# (WS_AM_WORD=none: a plain hero, no word on a move of his nor waiting for one, and no word on the monster)
	var plain := OS.get_environment("WS_AM_WORD") == "none"
	if plain:
		for i in 3:
			h.loadout.front[i] = []
			h.loadout.behind[i] = []
		M.loot.words = {}
		M.loot.points = 0
	else:
		h.loadout.front[0] = [OS.get_environment("WS_AM_WORD") if OS.has_environment("WS_AM_WORD") else "power"]
		h.loadout.front[1] = ["power"]
	M.loot.derive()
	var boss = B._boss("amalgam")
	if plain:
		boss.words = []
		boss.half = []
		boss.carries = []
		boss.title = str(boss.def.get("name", boss.title))
	if OS.has_environment("WS_AM_LIFE"):
		# (so much of his life, that the film is not longer than it may be; nothing else of him changed)
		boss.max_life = roundf(boss.max_life * float(OS.get_environment("WS_AM_LIFE")))
		boss.life = boss.max_life
	M.trial = 1
	for R in M._doors.map.rooms:
		if M._doors.FloorMap.in_room(R, boss.world):
			# (a little down the hall from its middle, as the eye has it: so it comes at him from up the screen, its mouth to be seen)
			HOME = Vector2(R["x"] + R["w"] * 0.5, R["y"] + R["h"] * 0.5) + Vector2(3.4, 3.4)
	for w in 90:
		await M.get_tree().process_frame
	# (in by his cistern's own way in, on foot from some steps outside it)
	var W: Dictionary = B._ways_in(boss)[0]
	var out: Vector2 = (Vector2(W["from"]) - Vector2(W["to"])).normalized()
	var way := [Vector2(W["from"]) + out * 0.5, Vector2(W["from"]), Vector2(W["to"])]
	print("AMKING walks in from %s, %d tiles" % [way[0], way.size()])
	h.world = way[0]
	h.face = (way[1] - way[0]).normalized()
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	await B._secs(0.4)
	print("AMKING FILM FROM %d" % Engine.get_frames_drawn())
	# (`--soundlog=<json>`: every sound of the film written down, its music by itself: sfx_log.gd)
	var heard = null
	var from := Engine.get_frames_drawn()
	if M._arg("soundlog") != "":
		heard = preload("res://scripts/sfx_log.gd").put_on(M, func(): return Engine.get_frames_drawn() - from)
		heard.boss = boss
	await B._secs(0.3)
	for p in way.slice(1):
		if M._doors._met:
			break
		await B._walk(p, 4.0, func() -> bool: return M._doors._met or h.world.distance_to(p) < 0.5)
	print("AMKING his entrance begins at frame %d (%s)" % [Engine.get_frames_drawn(), M._doors._met])
	while boss.cine != null or M._doors.intro_t > 0.0:
		await M.get_tree().process_frame
	print("AMKING his fight begins at frame %d" % Engine.get_frames_drawn())
	if OS.has_environment("WS_AM_ENTRANCE"):
		return
	await _fights(boss)
	_fell = true
	print("AMKING he falls at frame %d" % Engine.get_frames_drawn())
	B._stick(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	# (a few steps back from what comes down)
	var back: Vector2 = (h.world - boss.world).normalized() if h.world.distance_to(boss.world) > 0.1 else Vector2(1, 1).normalized()
	if back.dot(HOME - boss.world) < 0.0 and h.world.distance_to(HOME) > 4.0:
		back = (HOME - boss.world).normalized()
	for i in 210:
		_go(back if is_instance_valid(boss) and h.world.distance_to(boss.world) < 4.4 and i < 75 else Vector2.ZERO)
		if i == 76:
			h._turn(-back)
		await M.get_tree().process_frame
	print("AMKING FILM TO %d" % Engine.get_frames_drawn())
	if heard != null:
		heard.write(M._arg("soundlog"))
		print("AMKING sounds %d written, %s asked for and not heard" % [heard.log.size(), heard.unheard])
	print("AMKING done")
	await M.get_tree().process_frame


func _fights(boss) -> void:
	h.blow_log = []
	var perils = boss.mgr.perils
	var dangers: Array = []
	var warned: Array = []
	var seen := {}
	var hit := {}
	var t := 0.0
	var prev = null
	var last_evade := -9.0
	var spun := 0.0
	var home := false
	var far := 0.0
	while is_instance_valid(boss) and not boss.dead and t < 150.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		# (his entrance leaves him by the grating, eight tiles off)
		if t > 6.0:
			far = maxf(far, h.world.distance_to(HOME))
		var act = _act(boss)
		if act != null and not is_same(act, prev):
			var id := _id_of(boss, act)
			seen[id] = int(seen.get(id, 0)) + 1
			print("AMKING %5.1f %s%s (his life %d%%, the hero %.1f from the middle)" % [t, id, "" if false else "", roundi(100.0 * boss.life / boss.max_life), h.world.distance_to(HOME)])
			_act_danger(boss, act, t, dangers, warned)
		prev = act
		for b in h.blow_log:
			if not b.get("dodged", false) and not b.get("blocked", false) and b.get("bo", false):
				var id := _id_of(boss, act)
				hit[id] = int(hit.get(id, 0)) + 1
				print("AMKING %5.1f struck (%s) life %d%%" % [t, id, roundi(100.0 * h.life / h.max_life)])
		h.blow_log.clear()
		for p in perils.list:
			if not p.has("_pf"):
				p["_pf"] = true
				if p.get("src") == boss or p.get("of") == boss:
					_mark_danger(boss, p, t, dangers, warned)
		dangers = dangers.filter(func(x): return t < float(x["until"]) and (x.get("act") == null or is_same(x["act"], _act(boss))))
		if h.life < h.max_life * 0.4 and M.loot.potions > 0:
			M.loot.drink()
		var to: Vector2 = boss.world - h.world
		var esc := _escape(boss, dangers, t)
		if not esc.is_empty():
			h.auto_attack = false
			h.auto_whirl = false
			var way: Vector2 = esc["way"]
			var need: float = float(esc["dist"]) / PACE + (0.3 if h._act != "" else 0.0)
			if need > float(esc["left"]) - 0.05 and t - last_evade >= 2.5 and h.held <= 0.0:
				h.auto_lunge = h.world + way * maxf(2.5, float(esc["dist"]) + 0.8)
				last_evade = t
			_go(way)
			continue
		if h.cls == "ranger" or h.cls == "mage":
			_shoots(boss, dangers, t)
			continue
		# (its small ones at his feet: he sweeps them off him first)
		var small := 0
		for o in boss.mgr.list:
			if is_instance_valid(o) and o != boss and not o.dead and o.world.distance_to(h.world) < 1.5:
				small += 1
		if small >= 2:
			_go(Vector2.ZERO)
			h.auto_attack = false
			h.auto_whirl = true
			continue
		# (about the middle of the hall: drawn off it, he walks back over it, the King after him)
		var off: float = h.world.distance_to(HOME)
		home = t > 25.0 and (off > 4.4 or (home and off > 2.6))
		if home:
			h.auto_attack = false
			h.auto_whirl = false
			var v: Vector2 = (HOME - h.world).normalized()
			# (round him, not through him)
			if to.length() < 3.4 and v.dot(to.normalized()) > 0.3:
				var side := Vector2(-to.y, to.x).normalized()
				v = side if side.dot(v) >= 0.0 else -side
			_go(v)
			continue
		var reach := 0.9 + float(boss.r)
		var stay := false
		for x in dangers:
			if _inside(boss, x, h.world + to.normalized() * 0.6):
				stay = true
		if to.length() > reach:
			h.auto_attack = false
			h.auto_whirl = false
			_go(Vector2.ZERO if stay else to.normalized())
			continue
		_go(Vector2.ZERO)
		h._turn(to.normalized())
		# (the tap; and after a slam, while it lies on its hands, the hold)
		spun = spun + dt if dangers.is_empty() and (act == null or float(act["t"]) > 1.6) else 0.0
		h.auto_whirl = spun > 0.0
		h.auto_attack = spun <= 0.0
	print("AMKING seen %s; struck by %s; the furthest he was from the middle %.1f tiles; %.0f s of fight" % [seen, hit, far, t])


## One who shoots: some seconds well off him, all of him to be seen, then some close by, about the middle of the hall, shooting whenever he stands.
func _shoots(boss, dangers: Array, t: float) -> void:
	var off: Vector2 = h.world - boss.world
	var d := off.length()
	# (close at first and now and then, for his fan and his bite; else well off)
	var near: bool = t < 3.5 or fmod(t, 16.0) > 12.0
	var want: float = 3.4 if near else 6.0
	# (where on the ring round him: the open side of the hall, by the shorter way round)
	var a0 := off.angle()
	var to := a0
	var most := -99.0
	for k in range(-8, 9):
		var a := a0 + TAU * k / 16.0
		var p: Vector2 = boss.world + Vector2.from_angle(a) * want
		if not boss.mgr.clear(p.x, p.y, 0.35):
			continue
		var s := -0.45 * p.distance_to(HOME) - 0.22 * absi(k)
		if s > most:
			most = s
			to = a
	var turn := to - a0
	var round_ := Vector2.from_angle(a0 + PI / 2.0) * signf(turn) * clampf(absf(turn) * 2.0, 0.0, 1.0)
	var out := off.normalized() * clampf((want - d) * 0.8, -1.0, 1.0)
	var goal := round_ + out
	var best := Vector2.ZERO
	if goal.length() > 0.3:
		most = -99.0
		for k in 16:
			var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
			var p: Vector2 = h.world + w
			if not (boss.mgr.clear(p.x, p.y, 0.35) and boss.mgr.clear(h.world.x + w.x * 0.5, h.world.y + w.y * 0.5, 0.35)):
				continue
			var s := w.dot(goal)
			for x in dangers:
				if _inside(boss, x, p):
					s -= 3.0
			for o in boss.mgr.list:
				if is_instance_valid(o) and o != boss and not o.dead and o.world.distance_to(p) < 1.5:
					s -= 0.3
			if s > most:
				most = s
				best = w
	# (he stops to shoot: a shot in every second and a half at least)
	if fmod(t, 1.5) < 0.6 and d > 2.6:
		best = Vector2.ZERO
	h.auto_whirl = false
	h.auto_attack = best == Vector2.ZERO
	_go(best)
	if best == Vector2.ZERO:
		h._turn(-off.normalized())


func _go(way: Vector2) -> void:
	B._stick(Iso.to_screen(way.x, way.y).normalized() if way != Vector2.ZERO else Vector2.ZERO)


## (check_boss_profile.gd's, line for line but where it says so)
func _escape(boss, dangers: Array, t: float) -> Dictionary:
	var best = null
	for d in dangers:
		if t < float(d["born"]) + REACT or not _inside(boss, d, h.world):
			continue
		if best == null or float(d["strike"]) < float(best["strike"]):
			best = d
	if best == null:
		return {}
	var others: Array = dangers.filter(func(x): return not is_same(x, best) and t >= float(x.get("seen", x["born"])) + REACT)
	var pick := {}
	var fallback := {}
	for k in 16:
		var w := Vector2.RIGHT.rotated(TAU * k / 16.0)
		var s := 0.0
		var ok := true
		while s < 7.0:
			s += 0.1
			var p: Vector2 = h.world + w * s
			if not boss.mgr.clear(p.x, p.y, 0.3):
				ok = false
				break
			if not _inside(boss, best, p):
				break
		if not ok or s >= 7.0:
			continue
		s += 0.15
		var end: Vector2 = h.world + w * s
		var clean := not others.any(func(x): return _inside(boss, x, end))
		# (of the ways out, the one that keeps him about the middle)
		var c := s + 0.8 * end.distance_to(HOME)
		# (out of a bite to its side, still by him, not a long way back)
		if false and end.distance_to(boss.world) > 4.3:
			c += 4.0
		if clean and (pick.is_empty() or c < float(pick["c"])):
			pick = {"way": w, "dist": s, "c": c}
		if fallback.is_empty() or s < float(fallback["dist"]):
			fallback = {"way": w, "dist": s}
	if pick.is_empty():
		pick = fallback
	if pick.is_empty():
		var off: Vector2 = h.world - boss.world
		pick = {"way": off.normalized() if off.length() > 0.05 else -boss.face, "dist": 1.0}
	pick["left"] = float(best["left_fn"].call()) if best.has("left_fn") else float(best["strike"]) - t
	return pick
