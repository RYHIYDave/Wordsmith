## ALL TWELVE HEROES IN ONE BUILD, EACH FROM HIS CHOICE TO HIS FALL (`--only=twelve --cls=<id> --shots=<dir>`, with the heroes' switches): begun afresh, town, his bag, each way of his
## tree bought by itself, a floor with ten about him: three taps, the hold, the roll, the big move under a thumb; saved and loaded; his fall. TWELVE lines, and one TABLE line for the table:
## what his pictures hold in memory, and what the scripts cost a frame (middle, 95 of 100, worst) with ten about him, striking.
extends "res://scripts/film_six_of_today.gd"

const Save2 := preload("res://scripts/save.gd")
const Costs := preload("res://scripts/check_horde_cost.gd")
const Six := preload("res://scripts/heroes/six.gd")
var lines := 0
var wrong: Array = []


func _l(ok: bool, what_: String) -> void:
	lines += 1
	if not ok:
		wrong.append(what_)
	print("TWELVE %s %s: %s" % [h.cls, "OK" if ok else "WRONG", what_])


func _pic(name: String) -> void:
	if DisplayServer.get_name() == "headless":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, h.cls, name])


## Every sheet he shows himself in, those of his painted moves and of what stands by him too, MB.
func _holds() -> float:
	var arts: Array = h.arts.values()
	if h.Painted.ON:
		arts.append_array(h.painted._files.values())
	var seen := {}
	var out := 0.0
	for a in arts:
		if a == null:
			continue
		for t in a.sheets + a._ptex.values():
			if t != null and not seen.has(t):
				seen[t] = true
				out += t.get_width() * t.get_height() * (1.0 if Ink.listed(t) else {Image.FORMAT_L8: 1.0, Image.FORMAT_R8: 1.0, Image.FORMAT_LA8: 2.0, Image.FORMAT_RG8: 2.0}.get(RenderingServer.texture_get_format(t.get_rid()), 4.0)) / 1048576.0
	return out


const Ink := preload("res://scripts/ink.gd")


func _grown(c: String, level: int, spent := false) -> void:
	# (a hero of that level: one of the six by the hero whose weapon his is made of)
	var from: String = Six.OF[c]["body"][4] if Six.OF.has(c) else c
	var run_: Dictionary = M.trial_run(from, 9)
	run_["cls"] = c
	run_["level"] = level
	Save2.restore_run(M, run_)
	M.set_class(c, false)
	if from != c:
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	h.talents = ["greatsword"] if c == "warrior" and spent else []
	h.talents_changed()
	M.loot.taught = true
	M.trial = 1


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	M.loot.taught = true
	var c := str(M._arg("cls"))
	# BEGUN AFRESH, floor 1
	M.set_class(c, true)
	M._kit_look()
	await M._wait(0.6)
	_l(h.cls == c and h.alive and M.loot.level == 1, "begun afresh at level 1")
	await _pic("new")
	# HIS TREE, each way by itself
	var tree: Dictionary = Talents.tree(c)
	var got := []
	var few := false
	# (a way: the shortest road to it, then as much of it as his points buy)
	var by := {}
	for t in tree["talents"]:
		by[str(t["id"])] = t
	for p in tree["paths"]:
		var way := str(p["id"])
		# (a way no talent is in, and that has no name: what the Tinkerer's gold leaves in her tree with her turrets on)
		if str(p.get("name", "")) == "" and not by.values().any(func(q): return str(q["path"]) == way):
			got.append("%s: nothing in it" % way)
			continue
		_grown(c, 40, way in ["iron", "join"])
		var can := func(id: String) -> bool: return not h.talents.has(id) and Talents.take_problem(c, M.loot.talent_level(), h.talents, id) == ""
		var roads: Array = by.keys().filter(func(id): return can.call(id)).map(func(id): return [id])
		var seen := {}
		var road: Array = []
		while not roads.is_empty():
			var r: Array = roads.pop_front()
			var last := str(r[-1])
			if seen.has(last):
				continue
			seen[last] = true
			if str(by[last]["path"]) == way:
				road = r
				break
			for id in by:
				if (by[id]["from"] as Array).has(last) or (by[last]["from"] as Array).has(id):
					roads.append(r + [id])
		for id in road:
			if can.call(str(id)):
				h.talents.append(str(id))
		for round_ in 12:
			for id in by:
				if str(by[id]["path"]) == way and can.call(id):
					h.talents.append(id)
		h.talents_changed()
		await M._wait(0.1)
		var n_: int = h.talents.filter(func(q): return str(by[q]["path"]) == way).size()
		got.append("%s %d" % [way, n_])
		few = few or n_ < 1
	_l(got.size() >= 3 and not few, "his ways, each bought alone: %s of %d talents" % [", ".join(PackedStringArray(got)), tree["talents"].size()])
	# SAVED AND LOADED
	_grown(c, 40, true)
	_spend(c)
	h.talents_changed()
	M.loot.gold = 777
	var had: Array = h.talents.duplicate()
	var a: Dictionary = JSON.parse_string(JSON.stringify(Save2.run_of(M)))
	M.set_class("warrior" if c != "warrior" else "ranger", true)
	Save2.restore_run(M, a)
	M.set_class(c, false)
	M.restore_talents(a)
	var b: Dictionary = JSON.parse_string(JSON.stringify(Save2.run_of(M)))
	for k in a:
		if JSON.stringify(a[k]) != JSON.stringify(b.get(k)):
			print("DIFFERS %s %s: %s | %s" % [c, k, JSON.stringify(a[k]).left(200), JSON.stringify(b.get(k)).left(200)])
	_l(h.cls == c and h.talents == had and M.loot.gold == 777 and JSON.stringify(a) == JSON.stringify(b), "saved and loaded: the same save again, %d talents" % had.size())
	# TOWN, THE BAG
	h.unhurt = true
	await M.go_to("town", "start")
	M._kit_look()
	await M._wait(1.0)
	await _pic("town")
	M._inv.toggle()
	await M._wait(0.6)
	await _pic("bag")
	M._inv.toggle()
	await M._wait(0.2)
	# A FLOOR
	await M.go_to("floor6", "start")
	await M._wait(1.4)
	h.unhurt = true
	# (nobody but those called: his boss's entrance would stop everything)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M._hud.lesson_t = -1.0
	h.world = _room() + Vector2(1.0, 0.0)
	h._place()
	M._touch.set_process(false)
	var ring: Array = []
	for i in 10:
		ring.append(Vector2.from_angle(TAU * i / 10.0) * (1.7 if i % 2 == 0 else 2.6))
	foes_at(ring, 400.0)
	await M._wait(0.6)
	var u: Array = h.uses.duplicate()
	for k in 3:
		await _play(0.9, func(t: float) -> void:
			_face_near()
			h.auto_attack = t < 0.12)
	await _pic("tap")
	_l(h.uses[0] > u[0], "his tap: %d" % [h.uses[0] - u[0]])
	await _play(1.6, func(t: float) -> void:
		var m = _nearest()
		h.touch_aim = {} if m == null else {1: m.world}
		if c == "demon" and m != null:
			m.burn_t = 3.0
			m.burn_dps = 1.0
		h.auto_whirl = t < 0.9)
	h.touch_aim = {}
	h.auto_whirl = false
	await _pic("hold")
	_l(h.uses[1] > u[1], "his hold: %d" % [h.uses[1] - u[1]])
	await M._wait(0.8)
	var was: Vector2 = h.world
	var tries := 0
	while load("res://scripts/aimed.gd").SWIPE_HOLD_ALL and tries < 6 and h.world.distance_to(was) < 0.8:
		tries += 1
		h.auto_roll = h.world + Vector2(0.0, 2.4)
		await _play(0.5)
	if load("res://scripts/aimed.gd").SWIPE_HOLD_ALL:
		_l(h.world.distance_to(was) > 0.8, "his roll: %.1f tiles, asked %d times" % [h.world.distance_to(was), tries])
	# (the roll over first: the Brawler's, by Light Feet, is a jump of more than a second; its state wiped in the middle of it, his big move was refused as in the air. In the game it
	# waits for the landing by itself: check_big_thumb.gd)
	for k in 90:
		if (h.roll == null or not h.roll.busy()) and (h.kit == null or not h.kit.roll_busy()):
			break
		await M.get_tree().process_frame
	_clear_waits()
	var life := 0.0
	for m in foes_:
		life += m.life if is_instance_valid(m) else 0.0
	_face_near()
	var held := [false]
	if h.big == null or not load("res://scripts/aimed.gd").SWIPE_HOLD_ALL:
		# (the rows without "Swipe rolls": his old swipe)
		var u2: int = h.uses[2]
		for k in 5:
			if h.uses[2] == u2:
				h.auto_lunge = h.world + h.face * 2.0
				await _play(0.6)
		_l(h.uses[2] > u2, "his swipe as today")
		await _ends(c)
		return
	h.aim_hold.start(h.face, "test")
	await _play(2.4, func(t: float) -> void:
		held[0] = held[0] or h.big.held()
		var mid := _middle()
		if h.big.held() and mid.distance_to(h.world) > 0.05:
			h.aim_hold.aim(mid - h.world, -1.0, mid.distance_to(h.world)))
	await _pic("big_held")
	h.aim_hold.let_go()
	await _play(0.35)
	await _pic("big_gone")
	await _play(1.6)
	var left := 0.0
	for m in foes_:
		left += m.life if is_instance_valid(m) else 0.0
	_l(held[0] and left < life, "his big move, aimed: took %d of their life" % int(life - left))
	h.aim_hold.clear()
	await _ends(c)


func _ends(c: String) -> void:
	# WHAT IT COSTS
	var cost = Costs.new()
	cost.M = M
	cost.h = h
	RenderingServer.frame_pre_draw.connect(cost._drawn)
	var all: Array = []
	for i in 90:
		h.auto_attack = i % 12 < 3
		await M.get_tree().process_frame
		cost._t0 = Time.get_ticks_usec()
		await RenderingServer.frame_post_draw
		all.append((cost._t1 - cost._t0) / 1000.0)
	all.sort()
	RenderingServer.frame_pre_draw.disconnect(cost._drawn)
	var mb := _holds()
	# HIS FALL
	h.unhurt = false
	# (more than once: some have a talent that keeps them standing the first time)
	for k in 6:
		if h.alive:
			h.life = 1.0
			h.hurt_by(99999.0, "phys", [], {}, _nearest())
			await _play(0.8)
	await _play(1.1)
	await _pic("fall")
	_l(not h.alive, "his fall")
	for k in h.arts:
		print("HELD %s %s: %s" % [c, k, h.arts[k].sheets.map(func(t): return "%s %dx%d%s" % [t.resource_path.get_file(), t.get_width(), t.get_height(), "" if Ink.listed(t) else "!"])])
	print("TABLE %s | %.1f MB | %.1f ms, 95 of 100 under %.1f, worst %.1f" % [c, mb, all[45], all[85], all[89]])
	print("TWELVE %s DONE: %d checks, %d WRONG %s" % [c, lines, wrong.size(), wrong])
