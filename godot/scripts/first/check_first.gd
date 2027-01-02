## WHAT MUST NOT CHANGE HAS NOT, for any hero drawn new (`--only=firstcheck --of=<hero>`; tools/first/game.sh): the same hands on the same ground, once with the switch off and once with it on,
## from the same seed, and what the RULES did laid side by side: how far he goes in a second each way, when each of his blows begins and lands and what it takes, how his step carries him, when he is
## free again. And of the new pictures: that every list is there from all eight sides, that a plain blow shakes nothing, that he is shown in them. A line each: CHECK nn OK or WRONG.
extends "res://scripts/film_twelve.gd"

const First := preload("res://scripts/first/first.gd")
var _said := 0
var _wrong: Array = []


func _line_(ok: bool, what_: String) -> void:
	_said += 1
	if not ok:
		_wrong.append(_said)
	print("CHECK %02d %s: %s" % [_said, "OK" if ok else "WRONG", what_])


func _still() -> void:
	h.life = h.max_life
	h.mana = h.max_mana
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			m._cd = 1e9


## One round of it, told as numbers.
func _round(on: bool, room: Vector2) -> Dictionary:
	First.tried = [str(h.cls)] if on else []
	if h.first != null and not on:
		h.first.gone()
		h.first = null
	h.first_none = ""
	# (his pictures, and his rules where he has others: laid anew)
	M.set_class(h.cls, false)
	h.talents_changed()
	h.arm()
	M._kit_look()
	# (one who reloads begins each round loaded, else his reload falls into the second)
	if h.kit != null and "loaded" in h.kit and h.kit.has_method("most"):
		h.kit.reload_t = 0.0
		h.kit.loaded = h.kit.most()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}
	h.world = room
	h._place()
	h._turn(Vector2(1, 0))
	await _play(1.2)
	var out := {"walk": [], "blows": [], "life": [], "world": [], "shown": h.first != null and h.first.shows(), "shake": 0.0, "nudge": 0.0}
	# --- he walks, half a second each way
	for a in 4:
		var from: Vector2 = h.world
		h.auto_dir = Vector2.RIGHT.rotated(a * PI / 2.0)
		await _play(0.5)
		h.auto_dir = Vector2.ZERO
		out["walk"].append(snappedf(h.world.distance_to(from), 0.001))
		await _play(0.1)
	# --- he strikes at one who stands there and cannot fall, for three seconds
	h.world = room
	h._place()
	h._turn(Vector2(1, 0))
	seed(77)
	var kind := "golem" if M._arg("large") == "" else str(M._arg("large"))
	var m = M._monsters.call_up(kind, room + Vector2(1.9, 0.0), 900, Vector2(-1, 0))
	m.max_life = 1.0e7
	m.life = m.max_life
	m.speed = 0.0
	m.seen = true
	foes_.append(m)
	await _play(0.2)
	# (a hold is counted by the picture here and not by the clock on the wall: this runs faster than it is played: fx.gd advance)
	h.fx.film_step = 1.0 / 30.0
	var f0 := Engine.get_process_frames()
	var t0: float = h._clock
	var was: float = m.life
	var begun := -1.0
	var t := 0.0
	# (a hero with a way of fighting of his own, kit.gd: by his own clock, which stands still while the picture holds; the picture holds longer now at each blow)
	while (t if h.kit == null else h._clock - t0 - 0.6) < 3.4:
		h.touch_aim = {0: m.world}
		h.auto_attack = (t if h.kit == null else h._clock - t0) < 2.5
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.kit == null and h._last_swing > begun and h._last_swing >= t0:
			begun = h._last_swing
			out["blows"].append(Engine.get_process_frames() - f0)
			out["world"].append(snappedf(h.world.distance_to(room), 0.001))
		if m.life < was - 0.001:
			out["life"].append([Engine.get_process_frames() - f0, snappedf(was - m.life, 0.01), roundi((h._clock - t0) * 30.0)])
			was = m.life
		out["shake"] = maxf(out["shake"], maxf(h._shake, h._kick))
		out["nudge"] = maxf(out["nudge"], h.nudged.length())
	out["free"] = h._act == "" if h.kit == null else h.kit.windup.is_empty()
	# --- twenty blows made by the rules themselves, each with a throw of its own, the same twenty both times
	out["harm"] = []
	if h.kit == null:
		for k in 20:
			seed(500 + k)
			was = m.life
			h._strike(0, h.world, h.face, 1.0)
			out["harm"].append(snappedf(was - m.life, 0.01))
	else:
		# (one who shoots: twenty of his tap's own shots, made by the rules and let into the foe one by one, each with a throw of its own)
		h.kit.shots.clear()
		for k in 20:
			h.kit._deliver(0, h.world, m.world, 1.0, true)
			if h.kit.shots.is_empty():
				break
			var p: Dictionary = h.kit.shots.pop_back()
			h.kit.shots.clear()
			seed(500 + k)
			was = m.life
			h.kit._shot_hit(p, m)
			out["harm"].append(snappedf(was - m.life, 0.01))
	# --- how far off he can strike one
	var far := 1.2
	for i in 40:
		var r: float = far + i * 0.05
		if M._monsters.strike_target(room, Vector2(1, 0), h.strike_reach() if h.kit == null else float(h.kit._def(0).get("range", 0.0)), 0.35) == null:
			break
		m.world = room + Vector2(r, 0)
		out["reach"] = r - 0.05 - m.r
	return out


## The same to one picture.
func _near(p: Array, q: Array) -> bool:
	if p.size() != q.size():
		return false
	for i in p.size():
		if absi(int(p[i]) - int(q[i])) > 1:
			return false
	return true


## One blow with the word `w` before it ("": none): [the most sheets laid at once along his blade (swipe_true.gd), whether the stroke painted with him was seen].
func _worded(w: String, room: Vector2) -> Array:
	for j in range(h.loadout.slots(0, "front").size() - 1, -1, -1):
		h.loadout.take(0, "front", j)
	if w != "":
		h.loadout.put(0, "front", w)
	h.talents_changed()
	h.arm()
	h.world = room
	h._place()
	await _play(1.5)
	var out := [0, false]
	var t := 0.0
	while t < 0.9:
		h.auto_attack = t < 0.1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		out[0] = maxi(out[0], h.swipe.strokes.size() if h.swipe != null else 0)
		out[1] = out[1] or (h.first._stroke != null and h.first._stroke.visible)
	return out


func run(main, hero, d: String) -> void:
	seed(20261227)
	# (nothing is looked at: nothing is drawn. It wants --fixed-fps)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	who = M._arg("of") if M._arg("of") != "" else "warrior"
	side = Vector2(1, 0)
	await ready(who, ["greatsword"] if who == "warrior" else [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents_changed()
	h.arm()
	M._touch.set_process(false)
	h.unhurt = true
	var room := _place()
	M.get_tree().process_frame.connect(_still)
	var a: Dictionary = await _round(false, room)
	var b: Dictionary = await _round(true, room)
	print("CHECK today's ", JSON.stringify(a))
	print("CHECK new     ", JSON.stringify(b))
	_line_(not a["shown"] and b["shown"], "%s is shown as he was with the switch off, in his new pictures with it on" % who)
	_line_(a["walk"] == b["walk"], "he goes as far, four ways, half a second each: %s" % [b["walk"]])
	# (told in pictures as they are seen, thirty a second: the picture holds two of them now where it held one and a half, so one of them either way is the same)
	_line_(a["blows"].size() > 2 and _near(a["blows"], b["blows"]) if h.kit == null else a["life"].size() > 1, "his blows begin when they did, by the picture: %s, they were %s" % [b["blows"], a["blows"]])
	_line_(a["world"] == b["world"], "his step carries him as far at each: %s" % [b["world"]])
	var by: int = 0 if h.kit == null else 2
	# (agreed for the Cannoneer, 2 Jan 2027: he sets his feet and fires, so his shot leaves 0.2 seconds sooner, six pictures; his pace is the same)
	var sooner: int = roundi((0.33 - h.kit.FIRES) * 30.0) if h.kit != null and "FIRES" in h.kit else 0
	_line_(not a["life"].is_empty() and _near(a["life"].map(func(q): return q[by] - sooner), b["life"].map(func(q): return q[by])), "each lands when it did: %s, they were %s" % [b["life"].map(func(q): return q[by]), a["life"].map(func(q): return q[by])])
	_line_(a["harm"] == b["harm"], "and takes what it took, twenty blows with the same twenty throws: %s" % [b["harm"]])
	_line_(a["free"] == b["free"], "he is free again when he was")
	_line_(b["shake"] <= 0.001, "no blow of the chain shakes the picture (today's most: %.1f; new: %.1f); it is pushed %.1f dots by the last" % [a["shake"], b["shake"], b["nudge"]])
	print("CHECK his blow reaches %.2f tiles (it was %.2f)" % [float(b.get("reach", 0.0)), float(a.get("reach", 0.0))])
	if h.first != null:
		var bad: Array = []
		for name_ in h.first.lists:
			var L: Dictionary = h.first.lists[name_]
			for k in ["at", "over"]:
				if L.has(k) and (L[k].size() != 8 or L[k].any(func(s): return s.size() != int(L["n"]))):
					bad.append("%s %s" % [name_, k])
		_line_(bad.is_empty(), "every list from all eight sides: %s %s" % [h.first.lists.keys(), bad])
	if h.first != null:
		# (here he is shown from the painted pictures themselves; in the app from what the import made of them: first.gd _sheet)
		var off: Array = []
		for png in h.first.file.d["sheets"]:
			var at := "res://assets/first/%s/%s" % [h.first.cls, png]
			var one := Image.new()
			one.load_png_from_buffer(FileAccess.get_file_as_bytes(at))
			var two: Image = load(at).get_image() if ResourceLoader.exists(at) else null
			if two == null or two.get_format() != Image.FORMAT_L8 or two.get_size() != one.get_size() or two.get_data() != one.get_data():
				off.append(png)
		_line_(off.is_empty(), "his %d sheets are the same dot for dot as the app loads them %s" % [h.first.file.d["sheets"].size(), off])
	if h.first != null and str(h.cls) in First.swipe().WHO and h.first.lists.has("tap1") and h.first.lists["tap1"].has("path"):
		h.loadout.set_level(20, true)
		var plain: Array = await _worded("", room)
		var fire: Array = await _worded("fire", room)
		_line_(plain == [0, true] and int(fire[0]) > 0 and not fire[1], "a word lies along the new blade: with FIRE before his blow its own sheet is laid (%d) and the painted stroke left out; without a word only the painted stroke is seen" % int(fire[0]))
	if h.first != null and h.first.cloth != null:
		var t0 := Time.get_ticks_usec()
		for i in 240:
			h.first.cloth.step(1.0 / 60.0, 0)
		print("CHECK his loose cloth takes %.2f ms a picture on this machine, at sixty a second" % ((Time.get_ticks_usec() - t0) / 240000.0))
	print("CHECK %d of %d right%s" % [_said - _wrong.size(), _said, "" if _wrong.is_empty() else ", WRONG: %s" % [_wrong]])
	M.get_tree().quit()
