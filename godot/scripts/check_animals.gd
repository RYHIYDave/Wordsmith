## THE RANGER'S SIX ANIMALS PAINTED ANEW (--only=animals --cls=ranger; companions.gd COMPANIONS_ANEW), in the game as it runs:
##   --do=stills    him in a fight on `--on=<place>` with `--pets=<hunting>,<wild>`, a picture every fifth of a second for `--secs=`: <dir>/<place>_<n>.png
##   --do=bites     each of the six beside one foe that stands: when its bite lands and how long it takes, by the game's own clock; the same with the switch
##                  off; then two of them out in a crowd, milliseconds a picture with the switch off and on. ANIMALS <what>: OK or WRONG
##   --do=page      the picker, today's page and the new menus' (--menusanew=1): <dir>/page_<hunt|wild>.png
##   --do=same      a fight of six seconds that is the same at every run (one seed), eight pictures of it: <dir>/same_<n>.png; run it on two states of
##                  the game with the switch off and lay them on one another
##   --do=floors    who lives on `--on=<place>,<place>` and how it looks there: a line and a picture each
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
		"floors":
			# (who lives where: `--on=<place>,<place>`, him on the widest ground of each with some of them before him, a picture: <dir>/<place>.jpg)
			_mixed = true
			for on in _arg("on").split(","):
				await _go(on)
				if _stage(true):
					_wave(6, 4.0)
					await M._wait(0.6)
					M.get_viewport().get_texture().get_image().save_jpg("%s/%s.jpg" % [dir, on], 0.92)
		"page":
			await _page(dir)
		"same":
			await _same(dir)
	print("ANIMALS done, %d wrong" % wrong)


## Those that fight on foot with what they have in their hands: nobody who sets the ground alight, stands far off or is a giant.
const NOT_THESE := ["qgolem", "firepot", "minifm", "chanter", "cultist", "priest", "devil", "archer", "bonearcher", "warden", "guardian", "brute"]
var foes: Array = []
var _spare: Array = []
var _from := Vector2.ZERO
var _mixed := false


func _clear(p: Vector2) -> bool:
	return M.map.walkable(floori(p.x), floori(p.y)) and M._monsters.clear(p.x, p.y, 0.4)


## THE STAGE: him on the widest open ground of the floor, the foes to come from one side of the screen; all others of the floor put by.
func _stage(right: bool, none := "") -> bool:
	var out: Array = Array(none.split("+")) + NOT_THESE
	var were := _spare.filter(func(o): return is_instance_valid(o))
	for o in were:
		M._monsters.list.append(o)
	_spare = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not bool(o.elite) and not bool(o.champion) and not (str(o.kind) in out))
	var side: Vector2 = Iso.screen_dir_to_world(Vector2(1 if right else -1, 0.0 if _mixed else 0.12))
	var best := Vector2.INF
	var most := -1
	var things: Array = M._monsters.map.props.map(func(pr): return Vector2(float(pr["x"]), float(pr["y"])))
	for t in _traps_of(M):
		things.append(t)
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
			# (nothing of the floor's standing before him or in the way of what he and they do, and no trap)
			for q in things:
				var d: Vector2 = q - p
				var on: float = d.dot(side)
				var off: float = absf(d.dot(side.orthogonal()))
				if on > -6.0 and on < 8.0 and off < 4.0:
					n -= 9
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
	if _mixed:
		# (one of each kind in turn, over and over: a crowd of several kinds)
		var by := {}
		for o in _spare:
			by.get_or_add(o.kind, []).append(o)
		_spare = []
		while by.values().any(func(q): return not q.is_empty()):
			for k in by:
				if not by[k].is_empty():
					_spare.append(by[k].pop_front())
	for o in _spare:
		M._monsters.list.erase(o)
		o.visible = false
		o.set_process(false)
	foes = []
	print("ANIMALS stage %s: %d of 84 tiles open round him, %d foes to come, %s" % [M.place, most, _spare.size(), str(many)])
	return true


## One of them by itself, `far` off that way, of this kind if there is one left.
func _alone(way: Vector2, far: float, kind := "") -> void:
	var was := _from
	for k in _spare.size():
		if str(_spare[k].kind) == kind:
			_spare.push_front(_spare.pop_at(k))
			break
	_from = way
	_wave(1, far, 0.0)
	_from = was


## Where the floor's traps are.
func _traps_of(n: Node) -> Array:
	var out: Array = []
	for c in n.get_children():
		if c.get_script() != null and str(c.get_script().resource_path).ends_with("/traps.gd"):
			for t in c._traps:
				var sp = t["spot"]
				out.append(Vector2(float(sp["x"]) + 0.5, float(sp["y"]) + 0.5) if sp is Dictionary else Vector2(float(sp[0]) + 0.5, float(sp[1]) + 0.5) if sp is Array else Vector2(sp))
		else:
			out.append_array(_traps_of(c))
	return out


## The next of them come in at the side, in a loose row, awake.
func _wave(n: int, far: float, wide := 1.35, off := 0.0) -> void:
	for i in n:
		if _spare.is_empty():
			return
		var o = _spare.pop_front()
		var at := Vector2.INF
		for k in 14:
			var p: Vector2 = h.world + _from * (far + (i % 3) * 1.4 + 0.3 * k) + _from.orthogonal() * (off + (i - (n - 1) / 2.0) * wide + (0.4 if k % 2 == 1 else 0.0))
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
		if not _mixed:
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
func _fight(secs: float, each: Callable = Callable(), often := 1.0, wave := 6, stands := false) -> void:
	var rolled := 0.0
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
		if foes.size() < 4:
			_wave(wave - foes.size(), 13.5)
		var foe = _foe()
		if foe != null:
			var to: Vector2 = foe.world - h.world
			rolled -= dt
			if to.length() < 2.2 and rolled <= 0.0 and not stands:
				# (they are at him: a roll out from among them, off to where they came from least)
				var out: Vector2 = h.world - to.normalized() * 3.2
				for q in [0.0, 0.6, -0.6, 1.2, -1.2]:
					var p: Vector2 = h.world - to.normalized().rotated(q) * 3.2
					if _open(p, 0.6):
						out = p
						break
				h.auto_attack = false
				h.auto_roll = out
				rolled = 2.4
				shot = 0.7
			elif to.length() < 2.6 and away <= -0.5 and not stands:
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


## THE FILM'S FIGHT: he never stands for long. He shoots, steps aside or back over open ground (near where he began, `off` from them, seldom twice the same
## way), shoots again; when one is at him he rolls. Nobody's pace is touched. The next wave comes as the last grows thin.
func _dance(secs: float, each: Callable, wave: int, off := 5.0) -> void:
	var began: Vector2 = h.world
	var t := 0.0
	var at := -0.15
	var rolled := 0.6
	var way := Vector2.ZERO
	var last := Vector2.ZERO
	var shot := false
	var was: Vector2 = h.world
	var way_long := 0.0
	var stood := 0.0
	var most := 0.0
	while t < secs:
		var dt: float = M.get_process_delta_time()
		t += dt
		at += dt
		rolled -= dt
		var gone: float = h.world.distance_to(was)
		was = h.world
		way_long += gone
		stood = 0.0 if gone > 0.01 else stood + dt
		most = maxf(most, stood)
		h.life = maxf(h.life, h.max_life * 0.8)
		foes = foes.filter(func(o): return is_instance_valid(o) and not o.dead)
		if foes.size() < 4:
			_wave(wave - foes.size(), 12.0)
		var foe = _foe()
		if foe != null and foe.world.distance_to(h.world) < minf(1.7, off * 0.6) and rolled <= 0.0:
			var to := _step_to(3.2, began, last, off)
			if to != Vector2.INF:
				h.auto_attack = false
				_stick(Vector2.ZERO)
				h.auto_roll = to
				last = (to - h.world).normalized()
				rolled = 2.2
				at = -0.45
		if at >= 0.0 and not shot:
			_stick(Vector2.ZERO)
			h.auto_attack = foe != null
			shot = true
		elif at >= 0.3 and way == Vector2.ZERO and shot:
			var to := _step_to(2.5, began, last, off)
			if to != Vector2.INF:
				way = (to - h.world).normalized()
				last = way
			else:
				at = 1.0
		if way != Vector2.ZERO:
			_stick(Iso.to_screen(way.x, way.y).normalized())
		if at >= 0.3 + 0.56:
			way = Vector2.ZERO
			_stick(Vector2.ZERO)
		if at >= 0.9:
			at = 0.0
			shot = false
		if each.is_valid():
			each.call(t)
		await M.get_tree().process_frame
	_stick(Vector2.ZERO)
	print("ANIMALS he went %.1f tiles in %.1f s and never stood for more than %.2f s" % [way_long, t, most])


## His way, by the stick: on a phone's controls touch.gd writes its stick over auto_dir every picture, so it is held as a thumb holds it (check_ranger_run.gd).
func _stick(way: Vector2) -> void:
	h.auto_dir = way
	if M._touch != null and is_instance_valid(M._touch):
		M._touch.stick = {"active": way != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": way.x, "dy": way.y, "t0": 0, "moved": 40.0}


## Where to step to, `far` off: open, `off` from the nearest of them at the most, near where he began, not the way he last went.
func _step_to(far: float, began: Vector2, last: Vector2, off: float) -> Vector2:
	var best := Vector2.INF
	var most := -1e9
	for k in 16:
		var d := Vector2.RIGHT.rotated(k * TAU / 16.0)
		var p: Vector2 = h.world + d * far
		if not _open(p, 0.5) or not _open(h.world + d * far * 0.5, 0.4):
			continue
		var near := 9.0
		for o in foes:
			near = minf(near, minf(o.world.distance_to(p), o.world.distance_to(h.world + d * far * 0.5) + 0.6))
		var n := (near if near < off else off - 0.8 * (near - off)) - 0.55 * p.distance_to(began) - 0.7 * maxf(0.0, d.dot(last)) + 0.25 * randf()
		if n > most:
			most = n
			best = p
	return best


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
	_line(_stage(_arg("right", "1") == "1", _arg("not")), "a stage on %s" % on)
	_wave(int(_arg("most", "6")), 5.5)
	await M._wait(0.4)
	var t0 := Time.get_ticks_msec()
	var got := [0]
	var each := func(t: float) -> void:
		if t >= got[0] * 0.2:
			got[0] += 1
			M.get_viewport().get_texture().get_image().save_jpg("%s/%s_%02d.jpg" % [dir, on, got[0]], 0.95)
	await _fight(float(_arg("secs", "8")), each, 1.3, int(_arg("most", "6")), _arg("stands") == "1")
	print("ANIMALS stills %s: %d pictures, %d ms" % [on, got[0], Time.get_ticks_msec() - t0])


## The floor painted anew that lights its figures (solid_place.gd), if this is one.
func _lamp(n: Node):
	if n.has_method("_light_one"):
		return n
	for c in n.get_children():
		var got = _lamp(c)
		if got != null:
			return got
	return null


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
			var snap := -1.0
			var passed := false
			h.sfx.heard.clear()
			for k in 900:
				await M.get_tree().process_frame
				h.life = h.max_life
				foe.world = h.world + h.face * 1.6 if kind == "tortoise" and is_instance_valid(foe) else foe.world
				for p in C.pets:
					if p["kind"] != kind or p["sprite"] == null:
						continue
					if p["act"] == "bite":
						# (only a bite seen from its beginning: the partner of the round before may be in the midst of one as its own round begins)
						if began < 0.0 and float(p["act_t"]) > 0.1:
							if not passed:
								print("ANIMALS (%s, the switch %s: a bite begun before its round, %.3f s in, is not counted)" % [kind, "on" if on else "off", p["act_t"]])
							passed = true
							continue
						if snap < 0.0 and h.sfx.heard.any(func(q): return q[0] == "pet_%s_bite" % kind):
							snap = float(p["act_t"])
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
			var own: Array = h.sfx.heard.filter(func(q): return str(q[0]).begins_with("pet_")).map(func(q): return q[1])
			_line(hit >= 0.4 - 1e-4 and hit < 0.4 + 0.05 and from.begins_with(kind + "_anew") == on, "%s, the switch %s: its bite lands %.3f s in, it is over after %.3f s, drawn from %s" % [kind, "on" if on else "off", hit, ends, from])
			_line((snap >= 0.3 - 1e-4 and snap < 0.35) if on else own.is_empty(), "%s, the switch %s: %s" % [kind, "on" if on else "off", "its own sound begins %.3f s in, %s" % [snap, str(own)] if on else "no sound of its own"])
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
	# (and on a floor painted anew, --placesanew=all: the light on them and their shades)
	var look = _lamp(M)
	if look != null:
		var a: Array = []
		for k in 60:
			var t0 := Time.get_ticks_usec()
			for q in 40:
				for p in M._companions.pets:
					look._light_one(p["sprite"], 0.016, {})
			a.append((Time.get_ticks_usec() - t0) / 40.0)
			await M.get_tree().process_frame
		print("ANIMALS cost: the place's light on two of them and their shades %.1f millionths of a second a picture" % mid.call(a))
	print("ANIMALS cost: showing two of them takes %.1f millionths of a second a picture with the switch off, %.1f with it on" % [mid.call(ms[false]), mid.call(ms[true])])


func _film() -> void:
	var parts := [["a", _arg("film_a", "floor6"), "hawk", "fox"], ["b", _arg("film_b", "floor13"), "wolf", "bat"], ["c", _arg("film_c", "floor11"), "snake", "tortoise"]]
	var only := _arg("part")
	for p in parts:
		if only != "" and p[0] != only:
			continue
		seed(int(_arg("seed_" + p[0], _arg("seed", "2" if p[0] == "c" else "1"))))
		await _go(p[1])
		_with(p[2], p[3])
		_mixed = true
		h.unhurt = false
		h.life = h.max_life * 0.8
		_line(_stage(_arg("side_" + p[0], "right" if p[0] == "a" else "left") == "right", _arg("not_" + p[0], {"a": "", "b": "hushed", "c": "scribe"}[p[0]])), "a stage on %s" % p[1])
		# (first one alone from either side, from the left and the right, a little up the screen, or down for those whose faces should be seen, and not at once: each of his
		# two takes its own and stands free, seen from the side; then the crowd, from one side)
		var lone: Array = Array(_arg("lone_" + p[0], {"a": "5.6,6.6", "b": "5.6,5.0", "c": "6.2,4.8"}[p[0]]).split(",")).map(func(v): return float(v))
		var right: float = 1.0 if Iso.to_screen(_from.x, _from.y).x > 0.0 else -1.0
		var up := float(_arg("up_" + p[0], "-0.12" if p[0] == "c" else "0.24"))
		var first: Array = Array(_arg("first_" + p[0], {"a": "dagger,rubbling", "b": "fieldhand", "c": "hound"}[p[0]]).split(","))
		_alone(Iso.screen_dir_to_world(Vector2(right, -up)).normalized(), lone[0], first[0])
		_alone(Iso.screen_dir_to_world(Vector2(-right, -up)).normalized(), lone[1], first[-1])
		_wave(5, float(_arg("crowd_" + p[0], {"a": "12.5", "b": "9.5", "c": "9.0"}[p[0]])))
		# (he looks down the screen as it begins: they stand to his left and his right, each nearer to its own)
		h.face = Iso.screen_dir_to_world(Vector2(0, 1)).normalized()
		M._companions.pets.clear()
		await M._wait(0.35)
		print("ANIMALS CUT %s from %d" % [p[0], Engine.get_process_frames()])
		await _dance(float(_arg("secs", "9")), func(_t): _tell(), 7, float(_arg("off_" + p[0], "2.0" if p[0] == "c" else "5.0")))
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


func _page(dir: String) -> void:
	_with("snake", "tortoise")
	await M._wait(0.6)
	for id in ["huntcompanion", "wildcompanion"]:
		M._inv.open_on(0)
		M._inv._press("tab", "talents")
		M._inv._tal.sel = id
		await M._wait(0.5)
		await M._snap("%s/page_%s.png" % [dir, "hunt" if id.begins_with("hunt") else "wild"])
		var row: Array = M._inv._tal_buttons.filter(func(b): return b[1] == "tal_pet")
		_line(row.size() == 3, "%s: three to pick from (%s)" % [id, row.map(func(b): return b[2])])
	M._inv._press("close", null)
	# (each picked as he picks it, in the town: its call, or with the switch off the click there was)
	await M.go_to("town", "start")
	await M._wait(1.0)
	for on in [true, false]:
		Pets.COMPANIONS_ANEW = on
		for kind in ["hawk", "snake", "wolf", "bat", "fox", "tortoise"]:
			h.sfx.heard.clear()
			var no: String = M._companions.pick(kind)
			var now: Array = h.sfx.heard.map(func(q): return q[0])
			_line(no == "" and now.has("pet_%s_call" % kind if on else "trapSet") and (on or not now.any(func(q): return str(q).begins_with("pet_"))), "%s picked in the town, the switch %s: %s%s" % [kind, "on" if on else "off", no, str(now)])
			await M._wait(0.4)


func _same(dir: String) -> void:
	# (one seed before the floor is made, and again before the fight)
	seed(20261226)
	await _go(_arg("on", "floor2"))
	seed(20261226)
	_with("wolf", "fox")
	_line(_stage(true), "a stage")
	_wave(5, 5.0)
	var got := [0]
	await _fight(6.0, func(t: float) -> void:
		if t >= 0.7 * (got[0] + 1) and got[0] < 8:
			got[0] += 1
			M.get_viewport().get_texture().get_image().save_png("%s/same_%d.png" % [dir, got[0]]), 1.2, 5)
