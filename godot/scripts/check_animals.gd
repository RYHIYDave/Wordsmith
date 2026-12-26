## THE RANGER'S SIX ANIMALS PAINTED ANEW (--only=animals --cls=ranger; companions.gd COMPANIONS_ANEW), in the game as it runs:
##   --do=stills    him in a fight on `--on=<place>` with `--pets=<hunting>,<wild>`, a picture every fifth of a second for `--secs=`: <dir>/<place>_<n>.png
##   --do=bites     each of the six beside one foe that stands: when its bite lands and how long it takes, by the game's own clock; the same with the switch
##                  off; then two of them out in a crowd, milliseconds a picture with the switch off and on. ANIMALS <what>: OK or WRONG
##   --do=film      the film (tools/animals_film.sh, under Godot's movie writer): three fights, two animals in each; ANIMALS CUT <name> <picture>
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Pets := preload("res://scripts/companions.gd")

var M
var h
var wrong := 0


func _arg(n: String, d := "") -> String:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--%s=" % n):
			return a.split("=", true, 1)[1]
	return d


func _line(ok: bool, what: String) -> void:
	if not ok:
		wrong += 1
	print("ANIMALS %s: %s" % ["OK" if ok else "WRONG", what])


func _with(hunt: String, wild: String) -> void:
	for id in ["huntcompanion", "wildcompanion"]:
		if not h.talents.has(id):
			h.talents.append(id)
	h.talents_changed()
	h.picks["pet:hunt"] = hunt
	h.picks["pet:wild"] = wild


func start(main, hero) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.level = 20
	M.loot.derive()
	h.walked = 9999.0


func run(main, hero, dir: String) -> void:
	start(main, hero)
	match _arg("do", "stills"):
		"stills":
			await _stills(dir)
		"bites":
			await _bites()
		"film":
			await _film()
	print("ANIMALS done, %d wrong" % wrong)


## Those that fight on foot with what they have in their hands: nobody who sets the ground alight, stands far off or is a giant.
const NOT_THESE := ["qgolem", "firepot", "minifm", "chanter", "cultist", "priest", "devil", "archer", "bonearcher", "warden", "guardian", "brute"]
var foes: Array = []
var _spare: Array = []
var _from := Vector2.ZERO


func _clear(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y)) and M._monsters.clear(p.x, p.y, 0.4)


## THE STAGE: him on the widest open ground of the floor, the foes to come from one side of the screen; all others of the floor put by.
func _stage(right: bool) -> bool:
	var were := _spare.filter(func(o): return is_instance_valid(o))
	for o in were:
		M._monsters.list.append(o)
	_spare = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not bool(o.elite) and not bool(o.champion) and not (str(o.kind) in NOT_THESE))
	var side: Vector2 = Iso.screen_dir_to_world(Vector2(1 if right else -1, 0.12))
	var best := Vector2.INF
	var most := -1
	var all: Array = M._monsters.list.filter(func(o): return is_instance_valid(o))
	for a in range(0, all.size(), maxi(1, all.size() / 40)):
		var o = all[a]
		for k in 9:
			var p: Vector2 = o.world + Vector2(k % 3 - 1, floorf(k / 3.0) - 1.0) * 2.5
			if not _open(p, 1.5) or not _clear(p):
				continue
			var n := 0
			for i in range(-3, 9):
				for j in range(-3, 4):
					if _clear(p + side * float(i) + side.orthogonal() * float(j)):
						n += 1
			# (nothing of the floor's standing before him)
			for pr in M._monsters.map.props:
				if p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 2.2:
					n -= 12
			if n > most:
				most = n
				best = p
	if best == Vector2.INF or _spare.size() < 5:
		return false
	_from = side
	h.world = best
	h._place()
	h.face = side
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss and not _spare.has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	# (of one kind or two, as they live together: the most there are of any come first)
	var many := {}
	for o in _spare:
		many[o.kind] = int(many.get(o.kind, 0)) + 1
	_spare.sort_custom(func(x, y): return many[x.kind] > many[y.kind] if many[x.kind] != many[y.kind] else x.kind < y.kind)
	for o in _spare:
		M._monsters.list.erase(o)
		o.visible = false
		o.set_process(false)
	foes = []
	print("ANIMALS stage %s: %d of 84 tiles open round him, %d foes to come" % [M.place, most, _spare.size()])
	return true


## The next of them come in at the side, in a loose row, awake.
func _wave(n: int, far: float) -> void:
	for i in n:
		if _spare.is_empty():
			return
		var o = _spare.pop_front()
		var at := Vector2.INF
		for k in 14:
			var p: Vector2 = h.world + _from * (far + (i % 3) * 1.4 + 0.3 * k) + _from.orthogonal() * ((i - (n - 1) / 2.0) * 1.35 + (0.4 if k % 2 == 1 else 0.0))
			if _clear(p):
				at = p
				break
		if at == Vector2.INF:
			o.queue_free()
			continue
		o.world = at
		M._monsters.list.append(o)
		o.visible = true
		o.set_process(true)
		o.seen = true
		o.wake_up()
		o.speed = minf(o.speed, 1.7)
		foes.append(o)


func _open(p: Vector2, r: float) -> bool:
	for d in [Vector2.ZERO, Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1), Vector2(1, 1), Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1)]:
		if not M.map.walkable(floori(p.x + d.x * r), floori(p.y + d.y * r)):
			return false
	return true


func _foe():
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


## He fights as a hand would play him: he stands off and shoots, and gives ground when they are at him; the next wave comes as the last grows thin.
## `each` is asked every picture.
func _fight(secs: float, each: Callable = Callable(), often := 1.0, wave := 6) -> void:
	var t := 0.0
	var shot := 0.5
	var away := 0.0
	while t < secs:
		var dt: float = M.get_process_delta_time()
		t += dt
		shot -= dt
		away -= dt
		h.life = h.max_life
		foes = foes.filter(func(o): return is_instance_valid(o) and not o.dead)
		if foes.size() < 3:
			_wave(wave - foes.size(), 6.5)
		var foe = _foe()
		if foe != null:
			var to: Vector2 = foe.world - h.world
			if to.length() < 2.6 and away <= -0.5:
				away = 0.55
				h.auto_attack = false
			if away > 0.0:
				var scr: Vector2 = Iso.to_screen(-to.x, -to.y).normalized()
				h.auto_dir = scr if _open(h.world + Iso.screen_dir_to_world(scr).normalized() * 1.4, 0.5) else scr.orthogonal()
			else:
				h.auto_dir = Vector2.ZERO
				if shot <= 0.0:
					h.auto_attack = true
					shot = often
		if each.is_valid():
			each.call(t)
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO


func _go(place: String) -> void:
	if M.place != place:
		M.go_to(place, "start")
		await M._wait(2.5)
	h.walked = 9999.0
	h.unhurt = true
	await M._wait(0.4)


func _stills(dir: String) -> void:
	var on := _arg("on", "floor2")
	var pets := _arg("pets", "wolf,fox").split(",")
	await _go(on)
	_with(pets[0], pets[1])
	_line(_stage(_arg("right", "1") == "1"), "a stage on %s" % on)
	_wave(int(_arg("most", "6")), 5.5)
	await M._wait(0.4)
	var t0 := Time.get_ticks_msec()
	var got := [0]
	var each := func(t: float) -> void:
		if t >= got[0] * 0.2:
			got[0] += 1
			M.get_viewport().get_texture().get_image().save_jpg("%s/%s_%02d.jpg" % [dir, on, got[0]], 0.95)
	await _fight(float(_arg("secs", "8")), each, 1.3, int(_arg("most", "6")))
	print("ANIMALS stills %s: %d pictures, %d ms" % [on, got[0], Time.get_ticks_msec() - t0])


func _bites() -> void:
	await _go(_arg("on", "floor1"))
	var seen := {}
	for kind in ["hawk", "snake", "wolf", "bat", "fox", "tortoise"]:
		for on in [false, true]:
			Pets.COMPANIONS_ANEW = on
			_stage(true)
			_wave(3, 3.0)
			_with(kind if kind in ["hawk", "snake", "wolf"] else "hawk", kind if kind in ["bat", "fox", "tortoise"] else "bat")
			var foe = _foe()
			if foe == null:
				_line(false, "%s: no foe" % kind)
				continue
			foe.life = 1e6
			var C = M._companions
			var began := -1.0
			var hit := -1.0
			var ends := -1.0
			var from := ""
			for k in 900:
				await M.get_tree().process_frame
				h.life = h.max_life
				foe.world = h.world + h.face * 1.6 if kind == "tortoise" and is_instance_valid(foe) else foe.world
				for p in C.pets:
					if p["kind"] != kind or p["sprite"] == null:
						continue
					if p["act"] == "bite":
						from = str(p["sprite"].texture.atlas.resource_path).get_file() if p["sprite"].texture is AtlasTexture else ""
						if began < 0.0:
							began = 0.0
						if p["did"] and hit < 0.0:
							hit = float(p["act_t"])
						ends = float(p["act_t"])
					elif hit >= 0.0:
						k = 900
						break
				if hit >= 0.0 and not C.pets.any(func(p): return p["kind"] == kind and p["act"] == "bite"):
					break
			seen["%s%s" % [kind, on]] = hit
			_line(hit >= 0.4 - 1e-4 and hit < 0.4 + 0.05 and from.begins_with(kind + "_anew") == on, "%s, the switch %s: its bite lands %.3f s in, it is over after %.3f s, drawn from %s" % [kind, "on" if on else "off", hit, ends, from])
	# WHAT TWO OF THEM COST: the same crowd, the same two, the switch off and on by turns
	_with("hawk", "tortoise")
	var ms := {false: [], true: []}
	for turn in 6:
		Pets.COMPANIONS_ANEW = turn % 2 == 1
		await M._wait(0.3)
		for k in 60:
			var t0 := Time.get_ticks_usec()
			for q in 40:
				for p in M._companions.pets:
					M._companions._show(p)
			ms[Pets.COMPANIONS_ANEW].append((Time.get_ticks_usec() - t0) / 40.0)
			await M.get_tree().process_frame
	var mid := func(a: Array) -> float:
		a.sort()
		return a[a.size() / 2]
	print("ANIMALS cost: showing two of them takes %.1f millionths of a second a picture with the switch off, %.1f with it on" % [mid.call(ms[false]), mid.call(ms[true])])


func _film() -> void:
	var parts := [["a", _arg("film_a", "floor2"), "hawk", "fox"], ["b", _arg("film_b", "floor6"), "wolf", "bat"], ["c", _arg("film_c", "floor11"), "snake", "tortoise"]]
	for p in parts:
		await _go(p[1])
		_with(p[2], p[3])
		_line(_stage(p[0] != "b"), "a stage on %s" % p[1])
		_wave(int(_arg("most", "6")), 6.0)
		await M._wait(0.5)
		print("ANIMALS CUT %s from %d" % [p[0], Engine.get_process_frames()])
		await _fight(float(_arg("secs", "9")), func(_t): _tell(), 1.3, int(_arg("most", "6")))
		print("ANIMALS CUT %s to %d" % [p[0], Engine.get_process_frames()])


## (for the cutting: when each bites and where on the screen)
var _was := {}
func _tell() -> void:
	for p in M._companions.pets:
		var biting: bool = p["act"] == "bite"
		if biting and not _was.get(p["kind"], false):
			var at: Vector2 = p["sprite"].get_global_transform_with_canvas().origin if p["sprite"] != null else Vector2.ZERO
			print("ANIMALS BITE %s at %d, %s, facing %s, %d foes near" % [p["kind"], Engine.get_process_frames(), Vector2i(at), str(p["f"]), M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.world.distance_to(p["at"]) < 3.0).size()])
		_was[p["kind"]] = biting
