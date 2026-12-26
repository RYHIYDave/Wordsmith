## HER KNIGHTS AGAINST THE CULT (`--only=necrofilm --part=cult --cls=necromancer --necronew=1 --floor=floor8 --spot=x,y --shots=<dir>`; MOVIE=1 tools/necro_new_b_film.sh): about forty seconds, one run,
## the picture bare, near all the time. In the light of the Cantor's Gorge: she comes in alone; four of the cult, four blows, four old knights climb out of the ground and go with her; the cult comes, about
## twenty at a time, out of the three ways into the gorge, cultists, daggers, priests, and the Keybearer of the Knife, a head taller than they are; the knights strike as she strikes; she points, and they
## leap and burst; the wheel; the giant. She is not struck. `--take=<n>`, `--of=1,2`: as in film_necro_court.gd, whose helpers these are.
extends "res://scripts/film_necro_court.gd"

const Cult := preload("res://scripts/cult_anew.gd")
const FOLK := ["dagger", "cultist", "dagger", "priest", "dagger", "cultist"]
var _next_kind := 0


## The next one is none of those whose lot it is to go up in the flames of his own candle (cult_anew.gd BURNT): out of flames nobody is seen climbing.
func _no_flames() -> void:
	while absi(hash((100001 + int(M._monsters._called)) * 7919 + 3 * 104729)) % 100 < 45:
		M._monsters._called += 1


## The next of `many` who come from there; the kinds in turn.
func _cult_from(a: float, many: int, t: float, gap: float, wide := 16.0) -> void:
	for i in many:
		_next_kind += 1
		_late.append([_clock + t + i * gap, a, wide, FOLK[_next_kind % FOLK.size()]])


func _tame(m) -> void:
	# (he comes to her, whatever he throws at home; and strikes nobody)
	m.def = m.def.duplicate()
	m.def["ranged"] = false
	m.def["range"] = 1.1
	m._cd = 1.0e9
	m.xp = 0.0


## Every picture: whose time it is comes from outside the picture. One blow fells each, as it is with a horde.
func _pour() -> void:
	_clock += 1.0 / 30.0
	pack["births"] = [{"t": 1.0e9, "u": 0, "side": 0, "a": 0.0}]
	for m in _bigs:
		if is_instance_valid(m) and m.h2 != null:
			for i in m.h2.cds.size():
				m.h2.cds[i] = 1.0e9
	for q in _late.duplicate():
		if float(q[0]) > _clock:
			continue
		_late.erase(q)
		var m = null
		_no_flames()
		for k in 20:
			var way := _round(float(q[1]) + H.dice.randf_range(-1.0, 1.0) * (float(q[2]) + 2.0 * k))
			# (outside the picture: it is wider than it is high)
			var far := 1.0 / maxf(absf(way.x - way.y) * 0.7071 / 8.6, absf(way.x + way.y) * 0.7071 / 8.2)
			var p: Vector2 = h.world + way * (far + H.dice.randf_range(0.0, 1.2))
			if M._monsters.clear(p.x, p.y, 0.3) and M._monsters.sees(h.world, p):
				m = H.one(q[3], p, pack)
				break
		if m == null:
			_nowhere += 1
			continue
		m.max_life = 0.3 * _one
		m.life = m.max_life
		_tame(m)
		foes_.append(m)
	# (their sheets stay here as long as the film runs)
	for k in ["cultist", "dagger", "priest"]:
		for l in Cult.LOOKS:
			Cult._want["cult_%s%d" % [k, l]] = Cult.KEEP
	Cult._want["cult_keyblade3"] = Cult.KEEP
	# (the key to the temple of floor 5, which its bearer lets fall, has nothing to open here)
	for n in M.get_tree().get_nodes_in_group("temple_keys"):
		n.queue_free()


## On the lawn, where all who will stand about her have floor under their feet (their places: necromancer_new_dead.gd FLANK, HIS_FLANK), and few of the fallen lie among them.
func _open_place() -> Vector2:
	var best: Vector2 = _mid_at
	var least := INF
	var N = h.kit.look._new_dead
	var his: float = N._his_side()
	for i in range(-8, 9):
		for j in range(-6, 7):
			var p: Vector2 = _mid_at + _way(i * 0.4, j * 0.4)
			if not M._monsters.clear(p.x, p.y, 0.6):
				continue
			var worth: float = 0.1 * p.distance_to(h.world) + 0.03 * absf(i) + 0.03 * absf(j)
			for side_ in [-1.0, 1.0]:
				for k in (1 if side_ == his else 3):
					var o: Vector2 = p + _way(side_ * N.FLANK[k][0], N.FLANK[k][1])
					worth += 0.0 if M._monsters.clear(o.x, o.y, 0.35) else 1.2
			var g: Vector2 = p + _way(his * N.HIS_FLANK[0], N.HIS_FLANK[1])
			worth += 0.0 if M._monsters.clear(g.x, g.y, 0.8) else 1.5
			for q in M.map.props:
				worth += 1.0 if _among(Vector2(float(q["x"]), float(q["y"])) - p) else 0.0
			for m in foes_:
				if is_instance_valid(m) and not m.rabble and _among(m.world - p):
					worth += 0.9 if m.kind == "keyblade" else 0.3
			if worth < least:
				least = worth
				best = p
	print("FILM an open place (%.2f) at %s" % [least, (best - _mid_at).snapped(Vector2(0.1, 0.1))])
	return best


## (whether `v`, seen from her, lies among those who stand about her)
func _among(v: Vector2) -> bool:
	var right := (v.x - v.y) * 0.7071
	var down := (v.x + v.y) * 0.7071
	return absf(right) < 3.8 and down > -2.4 and down < 1.6


func _in_picture(m) -> bool:
	var v: Vector2 = Iso.to_screen(m.world.x - h.world.x, m.world.y - h.world.y)
	return absf(v.x) < 330.0 and absf(v.y) < 160.0


## She goes to that place of the lawn (along the picture, down it, from its middle), and does nothing else on the way.
func _goes_to(right: float, down: float, secs := 1.4) -> void:
	var p: Vector2 = _mid_at + _way(right, down)
	h.auto_attack = false
	_aim = Vector2.INF
	await _till(secs, func(_t: float) -> void: _walk(p - h.world), func() -> bool: return h.world.distance_to(p) < 0.25)
	_walk(Vector2.ZERO)


func _film() -> void:
	who = "film"
	h.kit.dead.clear()
	h.unhurt = true
	_mid_at = h.world
	_one = h.avg_hit(0, 0.9)
	H = M._monsters.horde
	if H == null:
		print("FILM WRONG: no horde here (--hordes=1)")
		return
	for c in H.crowds:
		c["state"] = "done"
	pack = {"i": 1, "at": h.world, "most": 60, "size": 999, "shape": "waves", "kind": "dagger", "state": "on", "births": [], "t": 0.0, "began": 0.0, "alive": 0, "fell": 0, "last": h.world, "ran": true, "mouths": {},
		"goes": true, "cap": 60, "gap": 0.06, "surge": 9}
	H.crowds.append(pack)
	# (the Keybearer is at home on floor 5: his measure from there)
	var D5: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/floor5v3/monsters.json"))["defs"]
	M._monsters._defs["keyblade"] = D5["keyblade"]
	for k in ["cultist", "dagger", "priest", "keyblade"]:
		H._figure(k)
		for l in ([3] if k == "keyblade" else range(Cult.LOOKS)):
			Cult.art_of(k, l).fetch()
	var take := int(M._arg("take")) if M._arg("take") != "" else 1
	H.dice.seed = 500 + take
	# (three seconds longer each, and whom one of them strikes, those beside him are struck too: two of her talents; five of them at the most, as anybody has them)
	h.talents.append_array(["nclonger", "ncheavy"])
	h.talents_changed()
	h.first_levels = false
	h.kit._next = h.kit.most() * 10 - 1
	var last_ := _Last.new()
	last_.F = self
	last_.process_priority = 4000
	M.add_child(last_)
	var on := func(k: int) -> bool: return M._arg("of") == "" or str(k) in M._arg("of").split(",")

	# (the fallen wordsmith who lies here on this floor is taken away: he is large, red and dead, and would lie in the middle of it all)
	if M.loot._body != null and M.loot._body["node"] != null:
		M.loot._body["searched"] = true
		M.loot._body["node"].hide()
	h.world = _mid_at + _way(-8.6, 1.6)
	h._place()
	_turns = []
	for q in [["cultist", -3.3, 0.6], ["dagger", 0.0, 1.3], ["priest", 1.5, -0.3], ["dagger", 3.0, 0.8]] if on.call(1) else []:
		_no_flames()
		var m = _stands(q[0], q[1], q[2], 0.3)
		if m != null:
			_tame(m)
			_turns.append(m)
	_film_on = true
	_zoom = 2.0
	_zoom_to = 2.0
	_lean = Vector2(70.0, -30.0)
	_lean_to = _lean
	h._turn(_way(1.0, 0.1).normalized())
	_black.visible = true
	await M._wait(2.4)
	_black.visible = false
	h.sfx.told = []
	_f0 = Engine.get_process_frames()
	print("FROM %d" % _f0)
	seed(40 + take)
	var c0: float = h.sfx._clock
	M.get_tree().process_frame.connect(_pour)

	# SHE COMES IN, alone
	_tell_of("comes in")
	if on.call(1):
		await _play(0.9, func(_t: float) -> void: _walk(_way(1.0, -0.12)))
		# FOUR BLOWS, four fall, and out of the ground where each fell climbs an old knight
		var four: Array = _turns.duplicate()
		for i in four.size():
			var m = four[i]
			_sets_off(m, 1.8, 2.3, 1.2)
			await _till(3.0, func(_t: float) -> void: _at_him(m), func() -> bool: return not is_instance_valid(m) or m.dead)
			_tell_of("one is hers")
			_walk(Vector2.ZERO)
			h.auto_attack = false
			await _play([1.2, 0.55, 0.55, 1.0][i])
		_turns = []
		# THEY GO WITH HER, and stand about her
		_tell_of("they go with her")
		_lean_to = Vector2(0.0, -24.0)
		await _till(1.5, func(_t: float) -> void: _walk(_mid_at + _way(-0.4, 0.3) - h.world), func() -> bool: return h.world.distance_to(_mid_at + _way(-0.4, 0.3)) < 0.25)
		_walk(Vector2.ZERO)
		h._turn(_way(0.4, 1.0).normalized())
		await _play(0.9)
	else:
		_gone_all()
		h.world = _mid_at
		h._place()
		_raise(h.kit.most())

	if on.call(2):
		# THE CULT COMES, out of all three ways at once
		_tell_of("the cult comes")
		H._heard(pack, true)
		_lean_to = Vector2(0.0, -4.0)
		_cult_from(182.0, 7, 0.0, 0.11)
		_cult_from(286.0, 6, 0.5, 0.12)
		_cult_from(62.0, 6, 0.9, 0.12)
		_cult_from(60.0, 6, 4.2, 0.14)
		_cult_from(288.0, 6, 4.9, 0.14)
		_cult_from(184.0, 7, 5.3, 0.14)
		await _fights(1.9)
		# (he comes alone, where the first of them have fallen)
		var key = _great("keyblade", 183.0, 8.6, 11.0)
		if key != null:
			_tame(key)
			print("FILM the Keybearer is %s, %s" % [key.kind, key.art.name])
		await _fights(6.7, func() -> bool: return _late.is_empty() and _left(_bigs).is_empty() and _left(foes_).size() <= 4)

	if on.call(3):
		# SHE POINTS: they run, leap and burst in the thick of them
		await _goes_to(1.3, 0.3)
		_cult_from(184.0, 13, 0.0, 0.05, 9.0)
		var there := _round(184.0)
		await _till(3.0, func(_t: float) -> void: _on_with_it(), func() -> bool: return _near_on(there, 5.8, 2.4) >= 8)
		h.auto_attack = false
		_walk(Vector2.ZERO)
		_lean_to = Vector2(-70.0, 0.0)
		there = _thickest(6.0, 1.6)
		h._turn(there)
		await _play(0.1, func(_t: float) -> void: _aim = h.world + there * 3.8)
		await _till(0.6, func(_t: float) -> void: _aim = h.world + there * 3.8, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
		_tell_of("points")
		await _play(0.2, func(_t: float) -> void:
			_aim = h.world + there * 3.8
			h.auto_whirl = true)
		h.auto_whirl = false
		_cult_from(286.0, 6, 0.6, 0.12)
		_cult_from(62.0, 6, 1.0, 0.12)
		await _play(1.5, func(_t: float) -> void: _aim = h.world + there * 3.8)
		_tell_of("others get up")
		_lean_to = Vector2(0.0, -4.0)
		await _fights(2.7, func() -> bool: return _late.is_empty() and _left(foes_).size() <= 2)

	if on.call(4):
		# THE HARVEST: they climb her blade bone by bone; the wheel goes out and comes back, and along its way the dead stand up
		var way := _round(180.0)
		await _till(0.8, func(_t: float) -> void: h.auto_attack = false, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
		await _goes_to(1.6, 0.2)
		_walk(Vector2.ZERO)
		h._turn(way)
		_aim = Vector2.INF
		_clear_waits()
		_cult_from(181.0, 18, 0.7, 0.07, 8.0)
		_lean_to = Vector2(-96.0, 4.0)
		_tell_of("lifts the wheel")
		h.aim_hold.start(way, "test")
		await _play(2.62, func(_t: float) -> void:
			if h.big.held():
				var u := _thickest(8.0, 1.4)
				way = u if u.dot(_round(180.0)) > 0.8 else way
				h.aim_hold.aim(way * 7.0, -1.0, 7.0))
		_tell_of("lets it go, step %d" % h.big.steps)
		h.aim_hold.let_go()
		await _play(1.9)
		_tell_of("along its way the dead stand up")
		_lean_to = Vector2(-10.0, -4.0)
		_cult_from(62.0, 6, 0.0, 0.1)
		await _fights(1.0)

	if on.call(5):
		# THE GIANT: the last of a few goes into one of hers; he falls to pieces, and out of the same ground climbs the great one, with room about him
		_cult_from(184.0, 4, 0.0, 0.1)
		await _fights(1.9)
		h.talents.append("ncgiant")
		await _fights(3.0, func() -> bool: return h.kit.dead.any(func(d): return int(d["n"]) >= 2))
		_tell_of("others go into one: the giant")
		# (from here to the end nobody's time runs out: her whole court shall be seen)
		for d in h.kit.dead:
			d["t"] = 20.0
		_walk(Vector2.ZERO)
		_aim = Vector2.INF
		var his: Array = h.kit.dead.filter(func(d): return int(d["n"]) >= 2)
		if not his.is_empty():
			var to_: Vector2 = h.kit.look._new_dead.seen_at(his[0]) - h.world
			var at_: Vector2 = Iso.to_screen(to_.x, to_.y)
			_lean_to = Vector2(clampf(at_.x * 0.6, -90.0, 90.0), -34.0)
			await _till(0.5, func(_t: float) -> void: pass, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
			h._turn(_way(signf(at_.x), 0.25).normalized())
		_cult_from(60.0, 9, 0.0, 0.08, 14.0)
		_cult_from(184.0, 10, 0.1, 0.08, 14.0)
		await _play(1.3)
		_tell_of("the last wave")
		H._heard(pack, false)
		_lean_to = Vector2(0.0, -10.0)
		await _till(5.0, func(_t: float) -> void: _on_with_it(), func() -> bool: return _late.is_empty() and _left(foes_).all(func(m): return not _in_picture(m)))
		h.auto_attack = false

	_walk(Vector2.ZERO)
	_aim = Vector2.INF
	# QUIET: her whole court about her; then their time is over, one after another, each in another way, and she is alone as she came
	_tell_of("nobody is left")
	for d in h.kit.dead:
		d["t"] = maxf(float(d["t"]), 9.0)
	# (who has lost his way and stands somewhere outside the picture is none of this any more)
	for m in _left(foes_):
		if not _in_picture(m):
			M._monsters.list.erase(m)
			foes_.erase(m)
			m.queue_free()
	_lean_to = Vector2(0.0, -30.0)
	await _play(0.25)
	var there_ := _open_place()
	await _till(1.3, func(_t: float) -> void: _walk(there_ - h.world), func() -> bool: return h.world.distance_to(there_) < 0.2)
	_walk(Vector2.ZERO)
	h._turn(_way(0.25, 1.0).normalized())
	_tell_of("her court about her")
	await _play(2.3)
	_tell_of("their time is over")
	# (the great one last)
	var one_by_one: Array = h.kit.dead.filter(func(d): return int(d["n"]) < 2) + h.kit.dead.filter(func(d): return int(d["n"]) >= 2)
	for i in one_by_one.size():
		one_by_one[i]["t"] = 0.1 + 0.22 * i
	await _till(4.0, func(_t: float) -> void: pass, func() -> bool: return h.kit.dead.is_empty() and h.kit.look._new_dead._due.is_empty() and h.kit.look.plays.filter(func(q): return str(q["n"]).contains("_crumble")).is_empty())
	await _play(0.5)
	_sounds(c0)
	print("FILM CROWD born %d felled %d most %d, %d had nowhere to come from" % [H.seen["born"], H.seen["felled"], H.seen["most"], _nowhere])
	_tell_of("end")
	await _play(0.4)
	M.get_tree().process_frame.disconnect(_pour)
	h.aim_hold.clear()
	_film_on = false
