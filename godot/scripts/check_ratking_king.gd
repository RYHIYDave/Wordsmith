## THE KING, ONE FILM (docs/audit/2026-12-23/ratking-fight/king.mp4): `--only=ratkingking --bosskind=ratking --bossintros=1 --ratkingintro=1
## --ratkinggiant=1 --touch=1`, run by tools/ratking_king_film.sh with --write-movie: the Warrior walks in at the way into the cistern, the whole
## entrance, and straight on into the fight, the phone's buttons on the screen. He fights by the stick, the tap, the hold and the swipe: he
## reads what is coming as check_boss_profile.gd's player does, steps out of it, and keeps about the middle of the hall. The King fights by
## himself, nothing of him staged. Prints the film's first and last frame, and what of him was seen: each move, how often, how often it
## struck; his stages.
extends "res://scripts/check_boss_profile.gd"

const HOME := Vector2(115.0, 88.6)
const Intro := preload("res://scripts/check_boss_intro.gd")
const Talents := preload("res://scripts/talents.gd")
var B


## (last of all each frame, before anything is drawn)
class Quiet extends Node:
	var loot
	func _process(_dt: float) -> void:
		loot.msgs.clear()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "ratking"
	REACT = 0.2
	seed(int(OS.get_environment("WS_RK_SEED")) if OS.has_environment("WS_RK_SEED") else 5)
	B = Intro.new()
	B.M = M
	B.h = h
	B.dir = d
	var tidy := func() -> void:
		# (no lesson, no quests, no line of what has just happened over the film)
		M.loot.taught = true
		if h.talents.size() < 90 and M.loot.talent_level() > 0 and Talents.points(M.loot.talent_level()) > Talents.spent(h.cls, h.talents):
			for tl in Talents.tree(h.cls)["talents"]:
				var id: String = tl["id"]
				if Talents.ported(h.cls, id) and not h.talents.has(id) and Talents.take_problem(h.cls, M.loot.talent_level(), h.talents, id) == "":
					h.talents.append(id)
					break
	M.get_tree().process_frame.connect(tidy)
	var quiet := Quiet.new()
	quiet.loot = M.loot
	quiet.process_priority = 4000
	M.add_child(quiet)
	await B._onto(12)
	# (Power, not Flame: he is to be seen in his own colours)
	h.loadout.front[0] = ["power"]
	h.loadout.front[1] = ["power"]
	M.loot.derive()
	var boss = B._boss("ratking")
	M.trial = 1
	for w in 90:
		await M.get_tree().process_frame
	# (in by his cistern's own way in, on foot from some steps outside it)
	var way := _way(boss)
	print("RKKING walks in from %s, %d tiles" % [way[0], way.size()])
	h.world = way[0]
	h.face = (way[1] - way[0]).normalized()
	h._place()
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.unhurt = false
	await B._secs(0.4)
	print("RKKING FILM FROM %d" % Engine.get_frames_drawn())
	await B._secs(0.3)
	for p in way.slice(1):
		if M._doors._met:
			break
		await B._walk(p, 2.0, func() -> bool: return M._doors._met or h.world.distance_to(p) < 0.5)
	print("RKKING his entrance begins at frame %d (%s)" % [Engine.get_frames_drawn(), M._doors._met])
	while boss.cine != null or M._doors.intro_t > 0.0:
		await M.get_tree().process_frame
	print("RKKING his fight begins at frame %d" % Engine.get_frames_drawn())
	await _fights(boss)
	print("RKKING he falls at frame %d" % Engine.get_frames_drawn())
	B._stick(Vector2.ZERO)
	h.auto_attack = false
	h.auto_whirl = false
	await B._secs(5.9)
	print("RKKING FILM TO %d" % Engine.get_frames_drawn())
	print("RKKING done")
	await M.get_tree().process_frame


## The way to him, tile by tile, from OUTSIDE steps out of his ground.
const OUTSIDE := 4
func _way(boss) -> Array:
	var from := Vector2i(floori(boss.world.x), floori(boss.world.y))
	var by := {from: from}
	var line: Array = [from]
	var end = null
	var past := {from: 0}
	while not line.is_empty() and end == null:
		var c: Vector2i = line.pop_front()
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var n: Vector2i = c + d
			var at := Vector2(n) + Vector2(0.5, 0.5)
			if by.has(n) or not h._clear(at.x, at.y):
				continue
			by[n] = c
			past[n] = 0 if M._doors.in_ground(at) else int(past[c]) + 1
			line.append(n)
			if int(past[n]) >= OUTSIDE:
				end = n
				break
	var out: Array = []
	while end != null and end != from:
		out.append(Vector2(end) + Vector2(0.5, 0.5))
		end = by[end]
	return out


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
	var off_at := 2.0
	var off_for := 0.0
	var twice := false
	while is_instance_valid(boss) and not boss.dead and t < 150.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		# (his entrance leaves him by the grating, eight tiles off)
		if t > 6.0:
			far = maxf(far, h.world.distance_to(HOME))
		var act = _act(boss)
		if act != null and not is_same(act, prev):
			var id := _id_of(boss, act).trim_prefix("ratking:")
			seen[id] = int(seen.get(id, 0)) + 1
			print("RKKING %5.1f %s%s (his life %d%%, the hero %.1f from the middle)" % [t, id, " AGAIN" if boss.h2._again else "", roundi(100.0 * boss.life / boss.max_life), h.world.distance_to(HOME)])
			_act_danger(boss, act, t, dangers, warned)
			twice = twice or (id == "bite" and boss.h2._again)
		prev = act
		for b in h.blow_log:
			if not b.get("dodged", false) and not b.get("blocked", false) and b.get("bo", false):
				var id := _id_of(boss, act).trim_prefix("ratking:")
				hit[id] = int(hit.get(id, 0)) + 1
				print("RKKING %5.1f struck (%s) life %d%%" % [t, id, roundi(100.0 * h.life / h.max_life)])
		h.blow_log.clear()
		for p in perils.list:
			if not p.has("_pf"):
				p["_pf"] = true
				if p.get("src") == boss or p.get("of") == boss:
					_mark_danger(boss, p, t, dangers, warned)
		_ratking_words(boss, t, dangers, warned)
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
		# (about the middle of the hall: drawn off it, he walks back over it, the King after him)
		var off: float = h.world.distance_to(HOME)
		home = off > 3.8 or (home and off > 2.2)
		if home and off_for <= 0.0 and (off > 5.0 or boss.h2._open <= 0.0):
			h.auto_attack = false
			h.auto_whirl = false
			var v: Vector2 = (HOME - h.world).normalized()
			# (round him, not through him)
			if to.length() < 3.4 and v.dot(to.normalized()) > 0.3:
				var side := Vector2(-to.y, to.x).normalized()
				v = side if side.dot(v) >= 0.0 else -side
			_go(v)
			continue
		# (his stolen word is for one who stands off: now and then he does)
		var cd: Array = boss.h2.cds
		# (how long till he may begin another: he stands open, or is getting up from a bite)
		var rem: float = boss.h2._open if act == null else 9.0
		if _id_of(boss, act) == "ratking:bite" and float(act["t"]) > float(RK.BITE9["hit"]) + 0.1:
			rem = (float(RK.BITE9["long"]) - float(act["t"])) / float(act.get("rate", 1.0)) + 0.06
		if (boss.life > 0.7 * boss.max_life or twice) and rem > 0.25 and rem < 2.0 and int(seen.get("words", 0)) < 1 and cd.size() == 4 and cd[2] > rem + 0.1 and cd[3] > rem + 0.1 and t > off_at:
			off_for = 2.8
			off_at = t + 2.0
		if _id_of(boss, act) == "ratking:words":
			off_for = 0.0
		if off_for > 0.0 and (act == null or _id_of(boss, act) == "ratking:bite"):
			off_for -= dt
			h.auto_attack = false
			h.auto_whirl = false
			var out: Vector2 = -to.normalized()
			if (h.world + out).distance_to(HOME) > 5.0:
				out = out.rotated(1.2)
			_go(out if to.length() < 5.2 else Vector2.ZERO)
			continue
		var reach := 1.5 + float(boss.r)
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
		# (the tap; and while the King stands open, the hold)
		spun = spun + dt if boss.h2._open > 0.3 else 0.0
		h.auto_whirl = not stay and spun > 0.0
		h.auto_attack = not stay and spun <= 0.0
	print("RKKING seen %s; struck by %s; the furthest he was from the middle %.1f tiles; %.0f s of fight" % [seen, hit, far, t])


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
		if str(best.get("label", "")) == "ratking:bite" and end.distance_to(boss.world) > 4.3:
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
