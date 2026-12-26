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


## The foes of a floor, in packs one can look through: the great, the named and those who burn the ground away, of every pack no more than `most`.
func _thin(most: int) -> void:
	var packs := {}
	for o in M._monsters.list.duplicate():
		if not is_instance_valid(o) or o.boss:
			continue
		var n: int = packs.get(o.pack_id, 0) + 1
		packs[o.pack_id] = n
		if n > most or bool(o.elite) or bool(o.champion):
			M._monsters.list.erase(o)
			o.queue_free()


func _open(p: Vector2, r: float) -> bool:
	for d in [Vector2.ZERO, Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1), Vector2(1, 1), Vector2(-1, -1), Vector2(1, -1), Vector2(-1, 1)]:
		if not M.map.walkable(floori(p.x + d.x * r), floori(p.y + d.y * r)):
			return false
	return true


## The biggest crowd still up, and him before it on open ground.
func _to_crowd(off := 4.2) -> bool:
	var ms: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead)
	var best: Array = []
	for m in ms:
		var near: Array = ms.filter(func(o): return o.world.distance_to(m.world) < 5.0)
		if near.size() > best.size() and _open(m.world, 2.0):
			best = near
	if best.is_empty():
		return false
	var c := Vector2.ZERO
	for m in best:
		c += m.world / best.size()
	for k in 72:
		var p: Vector2 = c + Iso.screen_dir_to_world(Vector2.LEFT.rotated((k % 12 - 6) * PI / 9.0)).normalized() * (off + 0.6 * (k / 12))
		if _open(p, 1.6) and not M._monsters.map.props.any(func(pr): return p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 2.4):
			h.world = p
			h._place()
			h.face = (c - p).normalized()
			return true
	h.world = M._free_near(c + Iso.screen_dir_to_world(Vector2(-1, 0)).normalized() * off)
	h._place()
	return true


func _foe():
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


## He fights as a hand would play him: off a little when they are close, across, and shooting; `each` is asked every picture.
func _fight(secs: float, each: Callable = Callable(), often := 1.0) -> void:
	var t := 0.0
	var turn := 0.0
	var side := 1.0
	var way := Vector2.ZERO
	var shot := 0.0
	while t < secs:
		var dt: float = M.get_process_delta_time()
		t += dt
		turn -= dt
		shot -= dt
		h.life = h.max_life
		var foe = _foe()
		if foe == null or foe.world.distance_to(h.world) > 12.0:
			h.auto_dir = Vector2.ZERO
			if not _to_crowd():
				break
			await M.get_tree().process_frame
			continue
		var to: Vector2 = foe.world - h.world
		var near: float = to.length()
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if turn <= 0.0:
			turn = 1.1
			side = -side
			way = (-scr * 0.8 + scr.orthogonal() * side * 0.6).normalized() if near < 2.6 else Vector2.ZERO
			var ahead: Vector2 = h.world + Iso.screen_dir_to_world(way).normalized() * 1.6 if way != Vector2.ZERO else h.world
			if way != Vector2.ZERO and not _open(ahead, 0.6):
				way = -way
		h.auto_dir = way if turn > 0.45 else Vector2.ZERO
		if h.auto_dir == Vector2.ZERO and shot <= 0.0:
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
	_thin(int(_arg("most", "7")))
	_to_crowd()
	await M._wait(0.8)
	var n := 0
	var next := 0.0
	var t0 := Time.get_ticks_msec()
	var got := [0]
	var each := func(t: float) -> void:
		if t >= got[0] * 0.2:
			got[0] += 1
			M.get_viewport().get_texture().get_image().save_jpg("%s/%s_%02d.jpg" % [dir, on, got[0]], 0.95)
	await _fight(float(_arg("secs", "8")), each)
	print("ANIMALS stills %s: %d pictures, %d ms" % [on, got[0], Time.get_ticks_msec() - t0])


func _bites() -> void:
	await _go(_arg("on", "floor1"))
	var seen := {}
	for kind in ["hawk", "snake", "wolf", "bat", "fox", "tortoise"]:
		for on in [false, true]:
			Pets.COMPANIONS_ANEW = on
			_thin(3)
			_to_crowd(3.0)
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
		_thin(int(_arg("most", "7")))
		_to_crowd()
		await M._wait(1.0)
		print("ANIMALS CUT %s from %d" % [p[0], Engine.get_process_frames()])
		await _fight(float(_arg("secs", "9")), func(_t): _tell(), 1.1)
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
