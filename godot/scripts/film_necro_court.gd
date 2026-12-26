## HER DEAD, THE DEAD COURT, AGAINST A REAL HORDE (`--only=necrofilm --part=horde --cls=necromancer --necronew=1 --floor=floor9 --spot=x,y --shots=<dir>`; MOVIE=1 tools/necro_new_b_film.sh): about
## a minute, one run, the picture bare. She comes in alone; four of the cult, four blows, four old knights climb out of the ground; the wood's own pack (horde.gd's wolves, out from under the trees, with
## its seats, its pace and its bites) falls on them; they strike as she strikes; she points, and they leap and burst; the Harvest draws them up her blade, and along its way the dead stand up; others go
## into one, and the giant mows. `--take=<n>`: another throw of the dice. `--of=1,4`: only those of its parts, to try one alone. FILM <second> <what> is told on the log.
extends "res://scripts/film_necro.gd"

var H = null
var pack := {}
## (who is still to come: [when, whence (degrees in the picture: 0 right, 90 down, 180 left, 270 up), how far that may differ, his kind])
var _late: Array = []
var _bigs: Array = []
var _clock := 0.0
var _nowhere := 0
var _f0 := 0


## The way `a` degrees round in the picture, on the floor.
static func _round(a: float) -> Vector2:
	return _way(cos(deg_to_rad(a)), sin(deg_to_rad(a)))


func _tell_of(w: String) -> void:
	var by := {}
	for d in h.kit.dead:
		var k: String = h.kit.look._new_dead.kind_of(d) if h.kit.look._new_dead != null else "?"
		by[k] = int(by.get(k, 0)) + 1
	print("FILM %.2f %s %s hers %s foes %d at %s" % [(Engine.get_process_frames() - _f0) / 30.0, w, h.kit._shown, JSON.stringify(by), _left(foes_).size(), (h.world - _mid_at).snapped(Vector2(0.1, 0.1))])


## So many of them from there, the first in `t` seconds, one each `gap`.
func _come_from(a: float, many: int, t: float, gap: float, wide := 28.0, kind := "wolf") -> void:
	for i in many:
		_late.append([_clock + t + i * gap, a, wide, kind])


## Every picture: whose time it is comes out from under the trees, if there are any that way, or else from outside the picture. One blow fells each, as it is with a horde (horde.gd).
func _pour() -> void:
	_clock += 1.0 / 30.0
	# (the horde's own clock brings nobody: this one does)
	pack["births"] = [{"t": 1.0e9, "u": 0, "side": 0, "a": 0.0}]
	# (the twisted deer comes with its antlers alone: the hedge its charge leaves would stand across the picture like a fence)
	for m in _bigs:
		if is_instance_valid(m) and m.h2 != null and m.h2.cds.size() > 1:
			m.h2.cds[1] = 1.0e9
	for q in _late.duplicate():
		if float(q[0]) > _clock:
			continue
		_late.erase(q)
		var m = null
		for k in 16:
			var way := _round(float(q[1]) + H.dice.randf_range(-1.0, 1.0) * (float(q[2]) + 3.0 * k))
			var s: Dictionary = H._spot("wood", h.world, way.angle(), 5.0, 14.0)
			if not s.is_empty() and k < 8:
				m = H.one(q[3], s["from"], pack, s)
				H._breaks(s)
				break
			var p: Vector2 = h.world + way * H.dice.randf_range(9.0, 10.5)
			if M._monsters.clear(p.x, p.y, 0.3) and M._monsters.sees(h.world, p):
				m = H.one(q[3], p, pack)
				break
		if m == null:
			_nowhere += 1
			continue
		m.max_life = 0.3 * _one
		m.life = m.max_life
		m.dmg_min = 0.02 * h.max_life
		m.dmg_max = 0.03 * h.max_life
		m.xp = 0.0
		# (they bite a second later than they would, so that she is not red all the time)
		m._cd = H.dice.randf_range(3.0, 3.8)
		foes_.append(m)


## One of the wood's great ones (its own fight, monster.gd): he takes so many of her blows.
func _great(kind: String, a: float, far: float, blows: float):
	for k in 12:
		var p: Vector2 = h.world + _round(a + (k % 2 * 2 - 1) * 6.0 * k) * far
		if not M._monsters.clear(p.x, p.y, 0.5):
			continue
		var m = M._monsters.call_up(kind, p, 900 + _n, (h.world - p).normalized())
		_n += 1
		if m == null:
			return null
		m.seen = true
		m.state = "chase"
		m.max_life = blows * _one
		m.life = m.max_life
		m.xp = 0.0
		foes_.append(m)
		_bigs.append(m)
		return m
	return null


## Whom she strikes next: whoever is nearest, a great one first when he is about as near, rather before her than behind her.
func _next_one():
	var best = null
	var least := INF
	for m in _left(foes_):
		if m.state == "rise":
			continue
		var v: float = m.world.distance_to(h.world) - (1.2 if _bigs.has(m) else 0.0) - 0.35 * h.face.dot((m.world - h.world).normalized())
		if v < least:
			least = v
			best = m
	return best


## She fights for so long: at the nearest, blow after blow; while nobody is near she does not stand, she glides on round the middle of the lawn.
func _fights(secs: float, done := Callable()) -> void:
	await _till(secs, func(_t: float) -> void: _on_with_it(), func() -> bool: return done.is_valid() and done.call())
	h.auto_attack = false
	_walk(Vector2.ZERO)


func _on_with_it() -> void:
	var m = _next_one()
	if m == null or m.world.distance_to(h.world) > 3.4:
		h.auto_attack = false
		_aim = Vector2.INF
		_drift()
	else:
		_at_him(m)


## Slowly round the middle of the lawn.
func _drift() -> void:
	var from: Vector2 = h.world - _mid_at
	var on: Vector2 = from.rotated(0.9) if from.length() > 0.5 else _way(1.0, 0.0)
	var to: Vector2 = _mid_at + on.normalized() * 1.6 - h.world
	h.auto_dir = Iso.to_screen(to.x, to.y).normalized() * 0.55 if h.kit.attack.is_empty() and to.length() > 0.05 else Vector2.ZERO


## So many of them within so many tiles, in front of her on the way `u`.
func _near_on(u: Vector2, far: float, wide: float) -> int:
	return _left(foes_).filter(func(m): return m.state != "rise" and (m.world - h.world).dot(u) > 0.0 and (m.world - h.world).dot(u) < far and absf((m.world - h.world).cross(u)) < wide).size()


## Down the picture from her, where nothing stands or lies among those who will stand about her.
func _clear_lawn() -> Vector2:
	var best: Vector2 = h.world + _round(90.0) * 3.0
	var least := INF
	for a in range(20, 161, 10):
		for r in [2.4, 3.0, 3.6, 4.2, 4.8]:
			var p: Vector2 = h.world + _round(a) * r
			if not M._monsters.clear(p.x, p.y, 0.6):
				continue
			var worth: float = absf(a - 85.0) * 0.008 + absf(r - 3.4) * 0.1
			for o in M.map.props.map(func(q): return Vector2(float(q["x"]), float(q["y"]))) + foes_.filter(func(m): return is_instance_valid(m) and not m.rabble).map(func(m): return m.world):
				var v: Vector2 = o - p
				var right := (v.x - v.y) * 0.7071
				var down := (v.x + v.y) * 0.7071
				if absf(right) < 4.4 and down > -2.8 and down < 2.6:
					worth += 1.0
			if worth < least:
				least = worth
				best = p
	print("FILM the lawn is clear (%.2f) at %s" % [least, (best - _mid_at).snapped(Vector2(0.1, 0.1))])
	return best


## Where most of them stand, seen from her: the way on which so many are within her throw.
func _thickest(far := 9.0, wide := 1.3) -> Vector2:
	var best: Vector2 = h.face
	var most_ := -1.0
	for i in 48:
		var u := Vector2.from_angle(i * TAU / 48.0)
		var v := 0.0
		for m in _left(foes_):
			var d: Vector2 = m.world - h.world
			if d.dot(u) > 0.6 and d.dot(u) < far and absf(d.cross(u)) < wide:
				v += 1.0
		# (rather to the side of the picture than up or down it)
		v += 0.8 * absf((u.x - u.y) * 0.7071)
		if v > most_:
			most_ = v
			best = u
	return best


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
	pack = {"i": 1, "at": h.world, "most": 60, "size": 999, "shape": "waves", "kind": "wolf", "state": "on", "births": [], "t": 0.0, "began": 0.0, "alive": 0, "fell": 0, "last": h.world, "ran": true, "mouths": {},
		"goes": true, "cap": 60, "gap": 0.06, "surge": 9}
	H.crowds.append(pack)
	H._figure("wolf")
	H._cut_ahead("wolf")
	var take := int(M._arg("take")) if M._arg("take") != "" else 1
	H.dice.seed = 900 + take
	# (seven at the most, three seconds longer each, and whom one of them strikes, those beside him are struck too: three of her talents)
	h.talents.append_array(["ncmore", "nclonger", "ncheavy"])
	h.talents_changed()
	# (all three of her moves are open to her, as they are to whoever has come as far as this floor)
	h.first_levels = false
	h.kit._next = h.kit.most() * 10 - 1
	var last_ := _Last.new()
	last_.F = self
	last_.process_priority = 4000
	M.add_child(last_)
	# (`--of=1,4`: only those of its parts, to try one alone)
	var on := func(k: int) -> bool: return M._arg("of") == "" or str(k) in M._arg("of").split(",")

	# (four of the cult are on the lawn before it begins)
	h.world = _mid_at + _way(-9.0, -2.6)
	h._place()
	_turns = []
	# (no chanter among them: his drum wards the others, and that is told by a ring on the floor)
	for q in [["cultist", -1.6, 0.1], ["dagger", 0.9, 0.9], ["cultist", 3.2, -0.6], ["dagger", 5.4, 0.7]]:
		# (none of the four whose lot it is to go up in the flames of his own candle, cult_anew.gd BURNT: out of flames nobody is seen climbing)
		while absi(hash((100001 + int(M._monsters._called)) * 7919 + 3 * 104729)) % 100 < 45:
			M._monsters._called += 1
		var m = _stands(q[0], q[1], q[2], 0.3)
		if m != null:
			m.def = m.def.duplicate()
			m.def["ranged"] = false
			m.def["range"] = 1.1
			m.xp = 0.0
			_turns.append(m)
	_film_on = true
	_zoom = 2.0
	_zoom_to = 2.0
	_lean = Vector2(60.0, -34.0)
	_lean_to = _lean
	h._turn(_way(1.0, 0.25).normalized())
	_black.visible = true
	await M._wait(1.6)
	_black.visible = false
	h.sfx.told = []
	_f0 = Engine.get_process_frames()
	print("FROM %d" % _f0)
	seed(70 + take)
	var c0: float = h.sfx._clock
	M.get_tree().process_frame.connect(_pour)

	# SHE COMES IN, alone, gliding, near
	_tell_of("comes in")
	await _play(1.3, func(_t: float) -> void: _walk(_way(1.0, 0.36)))

	# FOUR BLOWS, four fall, and out of the ground where each fell climbs an old knight: the sword, the claws, the spear, the guard
	var four: Array = _turns.duplicate()
	for i in four.size() if on.call(1) else 0:
		var m = four[i]
		_sets_off(m, 1.8, 2.3, 1.2)
		await _till(3.0, func(_t: float) -> void: _at_him(m), func() -> bool: return not is_instance_valid(m) or m.dead)
		_tell_of("one is hers")
		_walk(Vector2.ZERO)
		h.auto_attack = false
		# (she stands in the end of her blow till he is out of the ground; the first and the last of them longest)
		await _play([1.15, 0.72, 0.72, 1.1][i])
	_turns = []
	if on.call(1):
		# THEY GO WITH HER: she glides on, they run beside her; she stops, and they walk to their places
		_tell_of("they go with her")
		_lean_to = Vector2(10.0, -30.0)
		await _play(0.95, func(_t: float) -> void: _walk(_way(-0.75, 0.8)))
		_walk(Vector2.ZERO)
		await _play(1.15)
		await _play(0.7, func(_t: float) -> void: _walk(_way(0.9, -0.6)))
		_walk(Vector2.ZERO)
		await _play(0.6)
	if not on.call(1):
		_gone_all()
		_raise(h.kit.most())

	if on.call(2):
		# THE PACK: out from under the trees, from the right, from the left, from above; they strike as she strikes
		_tell_of("the pack comes")
		H._heard(pack, true)
		_zoom_to = 1.7
		_lean_to = Vector2(24.0, 0.0)
		_come_from(-15.0, 12, 0.0, 0.08)
		_come_from(195.0, 12, 1.1, 0.08)
		_come_from(-70.0, 8, 2.8, 0.08)
		_come_from(170.0, 10, 4.4, 0.08)
		_come_from(5.0, 10, 5.6, 0.08)
		await _fights(1.2)
		_great("deer", 4.0, 10.0, 2.4)
		await _fights(3.0)
		_great("deer", 186.0, 10.0, 2.0)
		await _fights(3.6)
		await _fights(3.0, func() -> bool: return _left(_bigs).is_empty() and _left(foes_).size() <= 3)

	if on.call(3):
		# SHE POINTS: they run, leap and burst in the thick of them
		_come_from(-4.0, 18, 0.0, 0.045, 12.0)
		var there := _round(-4.0)
		await _fights(0.7)
		await _till(2.2, func(_t: float) -> void: _drift(), func() -> bool: return _near_on(there, 6.4, 2.6) >= 11)
		_walk(Vector2.ZERO)
		_lean_to = Vector2(80.0, 0.0)
		there = _thickest(6.5, 1.6)
		h._turn(there)
		# (a moment before her hand goes up: whither is settled as she begins)
		await _play(0.1, func(_t: float) -> void: _aim = h.world + there * 4.2)
		await _till(0.6, func(_t: float) -> void: _aim = h.world + there * 4.2, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
		_tell_of("points")
		await _play(0.2, func(_t: float) -> void:
			_aim = h.world + there * 4.2
			h.auto_whirl = true)
		h.auto_whirl = false
		_come_from(188.0, 9, 1.0, 0.08)
		await _play(1.5, func(_t: float) -> void: _aim = h.world + there * 4.2)
		# others have got up out of those who fell there; they fight on
		_tell_of("others get up")
		_come_from(-50.0, 9, 0.6, 0.08)
		_come_from(200.0, 9, 1.8, 0.08)
		_lean_to = Vector2(20.0, 0.0)
		await _fights(4.2)

	if on.call(4):
		# THE HARVEST: they climb her blade bone by bone; the wheel goes out and comes back, and along its way the dead stand up
		await _fights(2.0, func() -> bool: return _near_on(h.face, 3.0, 9.0) == 0)
		var way := _round(3.0)
		await _till(0.8, func(_t: float) -> void: h.auto_attack = false, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
		_walk(Vector2.ZERO)
		h._turn(way)
		_aim = Vector2.INF
		_clear_waits()
		_come_from(3.0, 22, 0.25, 0.06, 9.0)
		_zoom_to = 1.4
		_lean_to = Vector2(120.0, 0.0)
		_tell_of("lifts the wheel")
		h.aim_hold.start(way, "test")
		await _play(2.62, func(_t: float) -> void:
			if h.big.held():
				var u := _thickest(9.5, 1.4)
				way = u if u.dot(_round(3.0)) > 0.85 else way
				h.aim_hold.aim(way * 7.0, -1.0, 7.0))
		_tell_of("lets it go, step %d" % h.big.steps)
		h.aim_hold.let_go()
		await _play(2.0)
		_tell_of("along its way the dead stand up")
		_zoom_to = 1.7
		_lean_to = Vector2(20.0, 0.0)
		_come_from(186.0, 6, 0.0, 0.1, 10.0)
		await _fights(2.6)

	if on.call(5):
		# THE GIANT: others go into one of hers; he falls to pieces, and out of the same ground climbs the great one, near
		_zoom_to = 1.75
		_come_from(186.0, 12, 0.0, 0.05, 14.0)
		_come_from(6.0, 10, 1.1, 0.045, 12.0)
		# (from here on whoever falls goes into the one: those of the left are down and have got up, those of the right are still coming)
		await _fights(6.0, func() -> bool: return _late.is_empty() and _left(foes_).size() <= 13)
		h.talents.append("ncgiant")
		await _fights(4.0, func() -> bool: return h.kit.dead.any(func(d): return int(d["n"]) >= 2))
		_tell_of("others go into one: the giant")
		_walk(Vector2.ZERO)
		_aim = Vector2.INF
		_zoom_to = 2.0
		var his: Array = h.kit.dead.filter(func(d): return int(d["n"]) >= 2)
		if not his.is_empty():
			var to_: Vector2 = h.kit.look._new_dead.seen_at(his[0]) - h.world
			var at_: Vector2 = Iso.to_screen(to_.x, to_.y)
			_lean_to = Vector2(clampf(at_.x * 0.7, -120.0, 120.0), -40.0)
			await _till(0.5, func(_t: float) -> void: pass, func() -> bool: return h.kit.attack.is_empty() and h.kit.windup.is_empty())
			# (at him, but so that her face is seen)
			h._turn(_way(signf(at_.x), 0.25).normalized())
		# THE GREAT WAVE: from both sides at once, more than ever; he mows
		_come_from(-18.0, 14, 0.0, 0.05, 30.0)
		_come_from(198.0, 14, 0.2, 0.05, 30.0)
		await _play(1.25)
		_tell_of("the great wave")
		H._heard(pack, false)
		_zoom_to = 1.5
		_lean_to = Vector2(0.0, 0.0)
		_come_from(178.0, 5, 0.0, 0.06, 26.0)
		await _till(8.0, func(_t: float) -> void: _on_with_it(), func() -> bool: return _left(foes_).is_empty() and _late.is_empty())
		h.auto_attack = false

	_walk(Vector2.ZERO)
	_aim = Vector2.INF
	# QUIET: she glides toward us, her whole court after her; they stand about her; their time is over, one after another, each in another way; the giant stays
	_tell_of("nobody is left")
	_zoom_to = 2.0
	_lean_to = Vector2(0.0, -30.0)
	await _play(0.3)
	var there_ := _clear_lawn()
	await _till(1.4, func(_t: float) -> void: _walk(there_ - h.world), func() -> bool: return h.world.distance_to(there_) < 0.2)
	_walk(Vector2.ZERO)
	h._turn(_way(0.25, 1.0).normalized())
	_tell_of("her court about her")
	await _till(6.0, func(_t: float) -> void: pass, func() -> bool: return h.kit.dead.size() <= 1)
	_tell_of("their time is over")
	await _till(6.0, func(_t: float) -> void: pass, func() -> bool: return h.kit.look._new_dead._due.is_empty() and h.kit.look.plays.filter(func(q): return str(q["n"]).contains("_crumble")).is_empty())
	await _play(1.1)
	_sounds(c0)
	print("FILM CROWD born %d felled %d most %d, %d had nowhere to come from" % [H.seen["born"], H.seen["felled"], H.seen["most"], _nowhere])
	_tell_of("end")
	await _play(0.4)
	M.get_tree().process_frame.disconnect(_pour)
	h.aim_hold.clear()
	_film_on = false
