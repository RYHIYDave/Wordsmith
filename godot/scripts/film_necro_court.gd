## HER DEAD, THE DEAD COURT, AGAINST A REAL HORDE (`--only=necrofilm --part=horde --cls=necromancer --necronew=1 --floor=floor9 --spot=x,y --shots=<dir>`; MOVIE=1 tools/necro_new_b_film.sh): about
## a minute, one run, the picture bare. She comes in alone; four of the cult, four blows, four old knights climb out of the ground; the wood's own pack (horde.gd's wolves, out from under the trees, with
## its seats, its pace and its bites) falls on them; they strike as she strikes; she points, and they leap and burst; the Harvest draws them up her blade, and along its way the dead stand up; others go
## into one, and the giant mows. `--take=<n>`: another throw of the dice. `--to=<n>`: only so many of its parts. FILM <second> <what> is told on the log.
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
		foes_.append(m)
		_bigs.append(m)
		return m
	return null


## Whom she strikes next: whoever is nearest, a great one first when he is about as near.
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


## She fights for so long: at the nearest, blow after blow.
func _fights(secs: float, each := Callable()) -> void:
	await _play(secs, func(t: float) -> void:
		if each.is_valid():
			each.call(t)
		_at_him(_next_one()))
	h.auto_attack = false
	_walk(Vector2.ZERO)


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
	h.kit._next = h.kit.most() * 10 - 1
	var last_ := _Last.new()
	last_.F = self
	last_.process_priority = 4000
	M.add_child(last_)
	var parts := int(M._arg("to")) if M._arg("to") != "" else 99

	# (four of the cult are on the lawn before it begins)
	h.world = _mid_at + _way(-9.0, -2.6)
	h._place()
	_turns = []
	for q in [["dagger", -1.6, 0.1], ["cultist", 0.9, 0.9], ["chanter", 3.2, -0.6], ["dagger", 5.4, 0.7]]:
		var m = _stands(q[0], q[1], q[2], 0.3)
		if m != null:
			m.def = m.def.duplicate()
			m.def["ranged"] = false
			m.def["range"] = 1.1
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
	for i in four.size():
		var m = four[i]
		_sets_off(m, 1.8, 2.3, 1.2)
		await _till(3.0, func(_t: float) -> void: _at_him(m), func() -> bool: return not is_instance_valid(m) or m.dead)
		_tell_of("one is hers")
		_walk(Vector2.ZERO)
		h.auto_attack = false
		# (she stands in the end of her blow till he is out of the ground; the first and the last of them longest)
		await _play([1.0, 0.62, 0.62, 0.95][i])
	_turns = []

	if parts >= 2:
		# THE PACK: out from under the trees, from the right, from the left, from above; they strike as she strikes
		_tell_of("the pack comes")
		H._heard(pack, true)
		_zoom_to = 1.4
		_lean_to = Vector2(20.0, 6.0)
		_come_from(-20.0, 9, 0.0, 0.09)
		_come_from(200.0, 8, 1.1, 0.1)
		_come_from(-60.0, 8, 2.6, 0.09)
		_come_from(170.0, 7, 4.2, 0.1)
		_come_from(10.0, 9, 5.4, 0.09)
		await _play(0.9, func(_t: float) -> void: _walk(_way(0.9, 0.5) * 0.6))
		_great("deer", 8.0, 10.0, 2.4)
		await _fights(3.4)
		_great("deer", 188.0, 10.0, 2.4)
		await _fights(3.2)

	if parts >= 3:
		# SHE POINTS: they run, leap and burst among them
		_come_from(-12.0, 12, 0.0, 0.05, 16.0)
		await _fights(1.5)
		var there := Vector2.ZERO
		_lean_to = Vector2(70.0, 0.0)
		there = _thickest(6.0, 1.6)
		await _play(0.12, func(_t: float) -> void:
			_aim = h.world + there * 4.4
			h._turn(there))
		_tell_of("points")
		await _play(0.2, func(_t: float) -> void:
			_aim = h.world + there * 4.4
			h.auto_whirl = true)
		h.auto_whirl = false
		_come_from(190.0, 7, 0.5, 0.1)
		await _play(1.15)
		# others have got up out of those who fell; they fight on
		_tell_of("others get up")
		_come_from(-35.0, 9, 0.2, 0.09)
		_come_from(215.0, 8, 1.8, 0.09)
		_lean_to = Vector2(10.0, 0.0)
		await _fights(4.4)

	if parts >= 4:
		# THE HARVEST: they climb her blade bone by bone; the wheel goes out and comes back, and along its way the dead stand up
		_come_from(0.0, 14, 0.0, 0.06, 14.0)
		await _fights(0.5)
		var way := _round(4.0)
		h._turn(way)
		_clear_waits()
		_lean_to = Vector2(90.0, 0.0)
		_tell_of("lifts the wheel")
		h.aim_hold.start(way, "test")
		await _play(2.62, func(_t: float) -> void:
			if h.big.held():
				way = _thickest(9.5, 1.4) if way.dot(_thickest(9.5, 1.4)) > 0.8 else way
				h.aim_hold.aim(way * 7.0, -1.0, 7.0))
		_tell_of("lets it go, step %d" % h.big.steps)
		h.aim_hold.let_go()
		await _play(1.9)
		_tell_of("along its way the dead stand up")

	if parts >= 5:
		# THE GREAT ONE: from both sides at once, more than ever; others go into one of hers, and the giant climbs out
		_zoom_to = 1.25
		_lean_to = Vector2(0.0, 6.0)
		H._heard(pack, false)
		_come_from(-25.0, 13, 0.0, 0.07, 34.0)
		_come_from(205.0, 13, 0.5, 0.07, 34.0)
		await _fights(2.6)
		_tell_of("others go into one: the giant")
		h.talents.append("ncgiant")
		_come_from(-10.0, 14, 0.6, 0.08, 30.0)
		_come_from(192.0, 14, 1.6, 0.08, 30.0)
		await _fights(5.6)
		await _till(6.0, func(_t: float) -> void: _at_him(_next_one()), func() -> bool: return _left(foes_).is_empty() and _late.is_empty())
		h.auto_attack = false

	_walk(Vector2.ZERO)
	_aim = Vector2.INF
	# QUIET: her court about her; their time is over, one after another; she goes on, the giant after her
	_tell_of("nobody is left")
	_zoom_to = 1.7
	_lean_to = Vector2(0.0, -20.0)
	await _play(0.7)
	h._turn(_way(0.25, 1.0).normalized())
	await _play(2.6)
	_tell_of("goes on")
	await _play(1.6, func(_t: float) -> void: _walk(_way(0.8, 0.7)))
	_walk(Vector2.ZERO)
	_sounds(c0)
	print("FILM CROWD born %d felled %d most %d, %d had nowhere to come from" % [H.seen["born"], H.seen["felled"], H.seen["most"], _nowhere])
	_tell_of("end")
	await _play(0.4)
	M.get_tree().process_frame.disconnect(_pour)
	h.aim_hold.clear()
	_film_on = false
