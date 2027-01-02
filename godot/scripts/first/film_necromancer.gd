## THE RAVEN QUEEN WHOLE (`--only=firstfilm --of=necromancer --heroesfirst=necromancer`, tools/first/raven_film.sh): 25 seconds at most: first each of her moves alone, close to the eye;
## then a crowd with her dead about her, and the Harvest in it.
##   `--just=reap`: no more than the three sweeps. `--just=late`: taps that come late, while she is on her way home. `--steel=1`, 2, 3: with a scythe she finds. `--words=fire`: with that word on her blow; `--hold=fire`: on Boneburst.
##   `--act=look`: no film: a picture of every moment of each move (`--every=3`).
extends "res://scripts/first/film_assassin.gd"

var _shown6 := {}
var _as_of := {}
var _big := {}
var _much := {}


## WHAT SHE HOLDS, in the time of the game (the game lets a sheet go six seconds after it was last shown, by the clock on the wall, which goes faster than a film is made): all shown in the last six seconds, and what she always holds.
func _counts() -> void:
	if h == null or h.first == null:
		return
	var f = h.first.file
	var now := Engine.get_process_frames()
	for k in f._used:
		if _as_of.get(k, -1) != f._used[k]:
			_as_of[k] = f._used[k]
			_shown6[k] = now
		if f._hand.has(k):
			_big[k] = f._hand[k].get_width() * f._hand[k].get_height() / 1048576.0
	# (once a second it looks what to let go: a second more than the game's own number)
	var file_keeps := int(f.d.get("more", {}).get("keep", f.KEEP)) / 1000 + 1
	var line := ""
	for secs in [7, 6, 5, 4, 3]:
		var n := 0.0
		for k in _shown6:
			if f.hot.has(k) or now - int(_shown6[k]) <= secs * 30:
				n += _big.get(k, 0.0)
		_much[secs] = maxf(_much.get(secs, 0.0), n)
		line += " %d s: %.1f, most %.1f;" % [secs, n, _much[secs]]
	if now % 30 == 0:
		print("HOLDS (kept %d)%s" % [file_keeps, line])


## `--open=6`: where the widest clear ground is, so many places of it, a picture of each (no film).
func _opens(black: ColorRect) -> void:
	var all: Array = []
	for x in range(-44, 45):
		for y in range(-44, 45):
			var c := room.round() + Vector2(x, y)
			if not h._clear(c.x, c.y):
				continue
			var wide := 0.0
			for r in range(1, 12):
				var ok := true
				for i in 8 + r * 4:
					var q := c + Vector2.from_angle(TAU * i / (8.0 + r * 4.0)) * r
					if not h._clear(q.x, q.y):
						ok = false
						break
				if not ok:
					break
				wide = r
			all.append([wide, c])
	all.sort_custom(func(a, b): return a[0] > b[0])
	var had: Array = []
	for o in all:
		if had.size() < int(M._arg("open")) and had.all(func(k): return k[1].distance_to(o[1]) > 5.0):
			had.append(o)
	black.visible = false
	for k in had:
		print("SPOT open %d at %s" % [int(k[0]), k[1]])
		h.world = k[1]
		h._place()
		await M._wait(0.6)
		await _shot("open_%d_%d" % [int(k[1].x), int(k[1].y)])
	M.get_tree().quit()


func _cut(at: Vector2) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.kit.dead.clear()
	h.kit.wheels.clear()
	h.glide = Vector2.ZERO
	h.world = M._free_near(at)
	h._place()


## The hold at `at`: the scythe levelled, or one drawn up out of the ground.
func _sends(at: Vector2, secs: float) -> void:
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	h.mana = h.max_mana
	h._turn((at - h.world).normalized())
	await _play(secs, func(t: float) -> void:
		_clear()
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: at, 1: at}
		if t < 0.02:
			h.auto_whirl = true)
	h.touch_aim = {}


func _three(small: Array, _large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	near = 2.5
	if M._arg("near") != "":
		near = float(M._arg("near"))
	_begin()
	# (`--steel=1`, 2 or 3: one of the scythes she finds)
	if M._arg("steel") != "":
		var which := int(M._arg("steel"))
		M.loot.gear["mainhand"] = {"base": h.kit.Bodies[mini(which, 2)], "rarity": 3 if which == 3 else 1, "slot": "mainhand", "name": "", "stats": {}}
	if M._arg("hold") != "":
		h.loadout.set_level(20, true)
		print("WORD on the hold, %s: %s" % [M._arg("hold"), h.loadout.put(1, "front", M._arg("hold"))])
		h.talents_changed()
		h.arm()
	if M._arg("open") != "":
		await _opens(black)
		return
	h.kit._habit = {"t": h.kit._anim_t, "wait": 1e9, "n": ""}
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	M.get_tree().process_frame.connect(_counts)
	var s: String = small[0]
	var right := _w(1, 0.4)
	var left := _w(-1, 0.3)
	h.world = M._free_near(room)
	h._place()
	h._turn(left)
	await M._wait(0.3)
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	black.visible = false
	said.call("necromancer")
	# (her crown stands high over her: the eye looks a little higher)
	h.look_rise = 22.0
	# --- EACH MOVE ALONE (25 seconds in all; `--just=reap`: the sweeps and no more)
	if M._arg("part") != "crowd":
		said.call("glides, turns, stops")
		h.world = M._free_near(room + right * 1.6)
		h._place()
		await _go(0.75, left)
		await _go(0.45, _w(0.15, -1))
		await _go(0.45, left)
		await _go(0.55)
		_cut(room)
		if M._arg("just") == "late":
			# (taps that come while she is on her way home from the one before: necromancer_late.gd; the log says what she is shown in)
			h._turn(left)
			for k in 7:
				await _play(0.95 + 0.07 * k, func(t: float) -> void:
					_clear()
					h.touch_aim = {0: h.world + left * 2.0}
					h.auto_attack = t < 0.07
					print("LATE %d %s %d" % [k, h.first.now.get("name", ""), int(h.first.now.get("i", 0))]))
			said.call("end")
			black.visible = true
			await M._wait(0.2)
			M.get_tree().quit()
			return
		said.call("reap")
		_put(s, left, 2.0, -0.5, 30.0)
		_put(s, left, 2.1, 0.6, 30.0)
		h._turn(left)
		await _go(0.15)
		await _stabs(3, left, 0.45)
		if M._arg("just") == "reap":
			said.call("end")
			M.get_tree().quit()
			return
		_cut(room)
		said.call("they get up")
		for a in [-0.7, 0.5]:
			_put(s, right, 2.0, a, 0.6)
		h._turn(right)
		await _go(0.15)
		await _stabs(1, right, 0.1)
		await _go(1.2)
		said.call("boneburst")
		var aside := _w(1, -0.05)
		for a in [-0.6, 0.5]:
			_put(s, aside, 2.9, a, 0.9)
		await _sends(h.world + aside * 2.9, 1.35)
		_cut(room + _w(1, 0.0) * 1.0)
		said.call("harvest")
		for a in [-1.0, 0.0, 1.0]:
			_put(s, _w(-1, -0.1), 2.7 + 0.3 * absf(a), a * 1.0, 0.9, 0.2)
		h._turn(_w(-1, -0.1))
		await _storms(_w(-1, -0.1), 0.75, 1.7)
	# --- THE CROWD
	_cut(room)
	h._turn(right)
	said.call("crowd")
	for k in 4:
		h.kit.raise_at(h.world + Vector2.from_angle(k * 1.6) * 1.4)
	_crowd(s, 14, 2.3, 4.0, 0.9, 1.4)
	await _hunts(2.8)
	_crowd(s, 10, 2.4, 4.0, 0.9, 1.5)
	await _sends(h.world + _w(1, 0.05) * 2.7, 1.1)
	await _hunts(1.6)
	said.call("harvest in it")
	await _storms(_w(1, -0.3), 0.6, 1.5)
	await _go(0.5, left)
	await _go(0.9)
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()
