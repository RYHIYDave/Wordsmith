## THE DEMON WHOLE (`--only=firstfilm --of=demon --heroesfirst=demon --cls=demon`, tools/first/demon_film.sh): on the prowl and off, each of his moves alone, close to the eye, then a crowd he sets alight and rips up.
##   `--part=alone` or `--part=crowd`: only that.   `--blaze=0.6`: how wide his ring is as he begins.
##   `--act=harm`: no film: what his rakes do in a minute to one that stands still (`--old=1`: the same with his rules before), the same seed.
extends "res://scripts/first/film_assassin.gd"


var _shown6 := {}
var _as_of := {}
var _big := {}
var _most := 0.0


## WHAT HE HOLDS in the time of the game (a film is made slower or faster than the clock on the wall goes): all shown in the last seven seconds, and his run; said once a second.
func _counts() -> void:
	if h == null or h.first == null:
		return
	var now := Engine.get_process_frames()
	var n := 0.0
	for f in [h.first.file, h.first.things()]:
		if f == null:
			continue
		for k in f._used:
			var id := "%s %d" % [f.d["sheets"][k], k]
			if _as_of.get(id, -1) != f._used[k]:
				_as_of[id] = f._used[k]
				_shown6[id] = now
			if f._hand.has(k):
				_big[id] = f._hand[k].get_width() * f._hand[k].get_height() / 1048576.0
			if f.hot.has(k) or now - int(_shown6.get(id, -9999)) <= 7 * 30:
				n += _big.get(id, 0.0)
	_most = maxf(_most, n)
	if now % 30 == 0:
		print("HOLDS %.1f MB, most %.1f" % [n, _most])


func _cut(at: Vector2) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.kit.homes.clear()
	h.kit.grounds.clear()
	h.kit.souls.clear()
	h.world = M._free_near(at)
	h._place()


func _ring(k: float) -> void:
	h.kit.blaze = k


## Damnation: every one of them set alight before, as his rakes do.
func _rips(way: Vector2, secs: float) -> void:
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h._turn(way)
	await _play(secs, func(t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: h.world + way * 2.5, 1: h.world + way * 2.5}
		h.auto_whirl = t < 0.02)
	h.touch_aim = {}


## Hellgate, laid under those who stand `far` tiles off.
func _gate(way: Vector2, far: float, held_: float, after: float) -> void:
	h.mana = h.max_mana
	h.kit.cd[2] = 0.0
	h.kit.charges[2] = maxi(1, h.kit.max_charges[2])
	h.auto_attack = false
	h._turn(way)
	h.aim_hold.start(way, "test", far)
	await _play(held_, func(_t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		if h.big.held():
			h.aim_hold.aim(way))
	h.aim_hold.let_go()
	await _go(after)


func _alight() -> void:
	for m in _up():
		h.kit._light(m)


func _three(small: Array, large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	if M._arg("act") == "harm":
		await _harm(small[0])
		return
	room = room_
	near = 2.0
	if M._arg("near") != "":
		near = float(M._arg("near"))
	_begin()
	h._arrive_t = -1.0
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	var s: String = small[0]
	var right := _w(1, 0.5)
	var left := _w(-1, 0.45)
	h.world = M._free_near(room)
	h._place()
	h._turn(left)
	h.kit._roar_due = false
	h.kit.roar_t = -1.0
	await M._wait(0.4)
	black.visible = false
	said.call("demon")
	M.get_tree().process_frame.connect(_counts)
	h.look_rise = 14.0
	if M._arg("part") != "crowd":
		said.call("prowl")
		await _go(0.9)
		said.call("run")
		await _go(0.95, left)
		await _go(0.7)
		await _go(0.5, right)
		await _go(0.35)
		said.call("rakes")
		_put(s, right, 2.3, -0.5, 60.0)
		_put(s, right, 2.5, 0.6, 60.0)
		await _stabs(3, right, 0.9)
		_cut(h.world)
		said.call("damnation")
		for a in [-1.9, -0.6, 0.7, 2.0]:
			_put(s, left, 2.6, a, 0.9)
		_ring(0.45)
		_alight()
		await _rips(left, 1.9)
		_cut(h.world)
		said.call("hellgate")
		for a in [-0.9, 0.3, 1.2]:
			_put(s, left, 4.1, a, 0.9, 0.0)
		await _gate(left, 4.1, 2.5, 1.7)
		said.call("roll")
		h.auto_roll = h.world + right * 2.0
		await _play(0.5, func(_t: float) -> void: _clear())
		await _go(0.3)
	_cut(room)
	h._turn(right)
	said.call("crowd")
	_ring(0.35)
	_crowd(s, 15, 2.2, 4.6, 2.6, 1.3)
	await _hunts(2.9)
	_crowd(s, 8, 3.0, 4.6, 1.2, 1.3)
	_alight()
	said.call("damnation in it")
	await _rips(right, 1.6)
	said.call("large")
	var big_ = _comes(large, h.world + _w(1, 0.1) * 3.8, 9.0, 0.9)
	_crowd(s, 6, 2.4, 4.2, 0.9, 1.3)
	await _hunts(2.6)
	if is_instance_valid(big_) and not big_.dead:
		big_.life = minf(big_.life, h.avg_hit(0, 2.0))
		await _rips((big_.world - h.world).normalized(), 1.3)
	await _go(0.7)
	said.call("end")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


func _harm(kind: String) -> void:
	# (nothing of it is looked at, so nothing is drawn: a minute is done in seconds. It needs --fixed-fps, as tools/first/game.sh runs it; take it out if the game ever gets GPU particles)
	RenderingServer.render_loop_enabled = false
	_begin()
	if M._arg("old") == "1":
		h.kit = load("res://scripts/heroes/demon.gd").new(h)
	room = M._free_near(h.world)
	h.world = room
	seed(20270102)
	var m = _put(kind, _w(1, 0.4), 2.0, 0.0, 1.0)
	m.max_life = 1e9
	m.life = 1e9
	var gone := 0.0
	var n := 0
	var was := {}
	var told: Array = []
	h._turn(_w(1, 0.4))
	for i in 1800:
		h.auto_attack = true
		h.touch_aim = {0: m.world}
		m.world = h.world + _w(1, 0.4) * 2.0
		if not h.kit.attack.is_empty() and not is_same(was, h.kit.attack):
			was = h.kit.attack
			n += 1
		if 1e9 - m.life >= 0.5:
			told.append([i, snappedf(1e9 - m.life, 0.1)])
		gone += 1e9 - m.life
		m.life = 1e9
		await M.get_tree().process_frame
	print("CHECK harm a minute %s: %d in %d rakes" % ["before" if M._arg("old") == "1" else "new", roundi(gone), n])
	print("CHECK by %s, the first blows [picture, harm]: %s" % [str(h.kit.get_script().resource_path), told.slice(0, 16)])
	M.get_tree().quit()
