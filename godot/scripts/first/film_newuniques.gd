## THE NEW UNIQUE WEAPONS, ONE SHORT FILM A HERO (heroes/new_uniques.gd; tools/first/newuniques_film.sh): each weapon's change, one after the other, close to, on a calm pale floor, no buttons.
## `--of=<assassin|spellslinger|cleric>`, `--worn=<ids>`: only these. FILM <second> <id> on the log as each begins: its name is written under the picture by the tool.
extends "res://scripts/first/film_assassin.gd"

const NU := preload("res://scripts/heroes/new_uniques.gd")
## (those who may strike in this scene)
var strikers: Array = []
## (how far the picture stands aside of him, screen pixels)
var aside := Vector2.ZERO


func _still() -> void:
	super()
	h.lean = aside
	for m in strikers:
		if is_instance_valid(m) and m._cd > 1e6:
			m._cd = 0.1


## The next scene: the floor empty, he on it at `at`, nothing of the last one left about him.
func _cut(at: Vector2) -> void:
	for m in foes_:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	h.kit.clear()
	h.glide = Vector2.ZERO
	h.world = M._free_near(at)
	h._place()


func _three(small: Array, _large: String, room_: Vector2, _taps: int, black: ColorRect, f0: int) -> void:
	room = room_
	near = 2.5
	_begin()
	h.kit._habit = {"t": h.kit._anim_t, "wait": 1e9, "n": ""}
	if M._arg("act") != "":
		await call("_look_" + M._arg("act"), str(small[0]), _large, black)
		M.get_tree().quit()
		return
	var said := func(what: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, what])
	var ids: Array = Array(M._arg("worn").split(",")) if M._arg("worn") != "" else NU.of(h.cls).filter(func(id): return NU.ALL[id][2] == "mainhand")
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	var first_ := true
	for id in ids:
		strikers = []
		aside = Vector2.ZERO
		_cut(room)
		M.loot.gear[str(NU.ALL[id][2])] = M.loot.unique_piece(id)
		M.loot.derive()
		h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
		h.talents_changed()
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0
		if h.kit.own_u != null:
			h.kit.own_u.clear()
		if h.cls == "spellslinger":
			h.kit.reload_t = 0.0
			h.kit.loaded = h.kit.most()
		h._turn(_w(1, 0.4))
		near = 2.2 if id == "ssbank" else 2.5
		h.look_zoom = near
		h._cam.zoom = Vector2.ONE * near
		if first_:
			await M._wait(0.15)
			black.visible = false
			said.call(h.cls)
			first_ = false
		said.call("ID " + id)
		await call("_f_" + id, str(small[0]))
		h.auto_attack = false
		h.touch_aim = {}
		h.auto_dir = Vector2.ZERO
		h.kit.hold_auto = false
	said.call("end")
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


# --- to look at, no film (`--act=marks`, `--act=fan`): pictures in the run's folder ---

## THE ASSASSIN'S MARKS in the game's own size on thirty small ones and two large ones, one to ten of them, and close to.
func _look_marks(s: String, large: String, black: ColorRect) -> void:
	_cut(room)
	for i in 30:
		var a := i * 2.4
		var m = _comes(s, h.world + Vector2.from_angle(a) * (1.3 + 0.62 * sqrt(float(i)) + (i % 3) * 0.3), 30.0, 0.0)
		if m != null:
			# (a third of them as one of a crowd: the count over the head)
			m.rabble = i % 3 == 0
			h.kit.mark(m, 1 + i % 10)
	for i in 2:
		h.kit.mark(_put(large, _w([1, -1][i], 0.5), 3.4, 0.0, 30.0), [10, 5][i])
	black.visible = false
	for z in [1.0, 2.5]:
		near = z
		h.look_zoom = z
		h._cam.zoom = Vector2.ONE * z
		await _play(0.7)
		await _shot("marks_%d" % roundi(z * 10))


## NINE SHEATHS from his eight sides, as he stands, walks and stabs, with five knives of nine, and nine.
func _look_fan(s: String, _large_: String, black: ColorRect) -> void:
	_cut(room)
	M.loot.gear["mainhand"] = M.loot.unique_piece("assheaths")
	M.loot.derive()
	h.dress(M.loot.gear["mainhand"], M.loot.gear["offhand"])
	h.talents_changed()
	h.kit.wears("assheaths")
	near = 2.5
	h.look_zoom = near
	h._cam.zoom = Vector2.ONE * near
	black.visible = false
	for i in 8:
		var way := Vector2.from_angle(i * PI / 4.0)
		h.kit.own_u.loaded = 9 if i % 2 else 5
		h._turn(way)
		await _play(0.5)
		await _shot("fan_%d_stand" % i)
		h.world = room
		h._place()
		await _play(0.4, func(_t: float) -> void: h.auto_dir = _on_screen(way))
		await _shot("fan_%d_walk" % i)
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {0: h.world + way * 1.6}
		h.auto_attack = true
		await _play(0.1)
		h.auto_attack = false
		await _shot("fan_%d_stab" % i)
		await _play(0.4)
		h.touch_aim = {}


func _ring(s: String, n: int, off: float, life: float, pace := 0.0, from := 0.0, wide := TAU) -> Array:
	var out: Array = []
	for i in n:
		out.append(_put(s, _w(1, 0.4).rotated(from + (i / float(n) if wide >= TAU else (i + 0.5) / float(n) - 0.5) * wide), off, 0.0, life, pace))
	return out


## `n` taps at whoever is nearest (or `at`), at most `secs`.
func _taps_(n: int, secs: float, at = null) -> void:
	_mark = h.kit.swing_t
	_blows = 0
	await _play_till(secs, func(_t: float) -> bool:
		_count()
		var m = at
		if m == null:
			for o in _up():
				if m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world):
					m = o
		if m != null and is_instance_valid(m):
			h.touch_aim = {0: m.world}
		h.auto_attack = _blows < n
		return _blows >= n and h.kit.attack.is_empty())
	h.auto_attack = false


func _hold_(at: Vector2, secs: float, each := Callable()) -> void:
	h.kit.charges[1] = h.kit.max_charges[1]
	h.kit.cd[1] = 0.0
	await _play(secs, func(t: float) -> void:
		h.touch_aim = {1: at}
		h.auto_whirl = t < 0.04
		if each.is_valid():
			each.call(t))


# --- the Assassin ---

func _f_aspatience(s: String) -> void:
	var m = _put(s, _w(1, 0.4), 1.9, 0.0, 9.0)
	await _play(0.2)
	h.kit.own_u.stood = 0.5
	await _play(1.7)
	await _taps_(1, 1.0, m)
	await _play(1.0)


func _f_ascloak(s: String) -> void:
	var l := _ring(s, 4, 2.0, 30.0, 1.1, PI, 2.6)
	var m = _put(s, _w(1, 0.4), 2.9, 0.0, 30.0)
	h.kit.mark(m, 3)
	await _play(0.3)
	strikers = l
	aside = Vector2(-95, -40)
	await _deathblow(m.world, 3.9)


func _f_asslow(s: String) -> void:
	var l := _ring(s, 5, 1.9, 1.6, 0.0, 0.0, 3.0)
	for m in l:
		h.kit.mark(m, 7)
	await _taps_(2, 1.2)
	await _go(0.45, _w(-1, 0.3))
	h._turn(_w(1, 0.4))
	await _play(2.3)


func _f_assheaths(s: String) -> void:
	h.kit.wears("assheaths")
	h.kit.own_u.loaded = 7
	for q in 2:
		var m = _put(s, _w(1, 0.4), 2.4 + q * 1.6, q * 0.5, 0.3)
		h.kit.mark(m, 1)
	await _play(0.2)
	for q in 2:
		var u := _up()
		if not u.is_empty():
			await _deathblow(u[0].world, 0.75)
	for i in 6:
		_put(s, _w(-1, 0.3).rotated(lerpf(-0.6, 0.6, i / 5.0)), 3.2 + (i % 2) * 0.8, 0.0, 0.9, 0.0)
	await _storms(_w(-1, 0.3), 0.4, 1.9)


func _f_asshears(s: String) -> void:
	for m in _ring(s, 6, 2.1, 2.9):
		h.kit.mark(m, 5)
	await _play(0.3)
	await _taps_(4, 2.2)
	await _play(1.1)


# --- the Spellslinger ---

func _f_sssingle(s: String) -> void:
	for q in 3:
		_put(s, _w(1, 0.4), 3.6 + q * 1.3, [-0.5, 0.5, 0.0][q], 3.0)
	await _taps_(1, 1.0)
	await _play(1.6)
	await _taps_(1, 1.0)
	await _play(1.0)


func _f_ssbeat(s: String) -> void:
	for q in 4:
		_put(s, _w(1, 0.4), 3.6 + q * 0.8, [-0.5, 0.5, 0.0, -0.3][q], 3.0)
	h.kit.wears("ssbeat")
	h.kit.loaded = 2
	await _taps_(2, 1.4)
	await _play_till(1.6, func(_t: float) -> bool: return h.kit.reload_t <= 0.15)
	h.auto_attack = true
	await _play(0.05)
	h.auto_attack = false
	await _play(0.15)
	await _taps_(4, 2.4)
	await _play(0.3)


func _f_ssfist(s: String) -> void:
	for i in 7:
		_put(s, _w(1, 0.4).rotated(lerpf(-0.8, 0.8, i / 6.0)), 2.2 + (i % 3) * 0.6, 0.0, 3.0, 0.3)
	await _play(0.6)
	await _hold_(h.world + _w(1, 0.4) * 3.0, 2.4)


func _f_sscarousel(s: String) -> void:
	var l := _ring(s, 7, 2.1, 1.3, 0.0)
	await _play(0.3)
	await _hold_(h.world + _w(1, 0.4) * 3.0, 2.0)
	for q in 2:
		_put(s, _w(1, 0.4), 4.0 + q, 0.0, 2.0)
	await _taps_(4, 2.4)


func _f_ssbank(s: String) -> void:
	h.kit.wears("ssbank")
	# (to a wall not far off: the place of the most walls on the way)
	var best := [0, room, _w(1, 0.0), 3.0]
	for k in 220:
		var at: Vector2 = room + Vector2.from_angle(k * 2.4) * 0.9 * sqrt(float(k))
		if not h._clear(at.x, at.y):
			continue
		for a in 6:
			var u := Vector2.from_angle(a * TAU / 6.0)
			var p: Vector2 = M._free_near(at + u * 4.0)
			if p.distance_to(at) < 3.0 or p.distance_to(at) > 5.0 or not h._clear(p.x, p.y) or not h.monsters.sees(at, p):
				continue
			h.kit.own_u.plan = []
			var n: int = h.kit.own_u._follow(at, h.kit.own_u.best_way_to(at, p), {"world": p, "r": 0.3})
			# (every wall of it in the picture)
			if h.kit.own_u.plan.any(func(w): return w[0].distance_to(at.lerp(p, 0.5)) > 3.6):
				continue
			if n > int(best[0]):
				best = [n, at, (p - at).normalized(), p.distance_to(at)]
		if int(best[0]) >= 3:
			break
	h.world = best[1]
	h._place()
	h._turn(best[2])
	var m = _put(s, best[2], best[3], 0.0, 30.0)
	await _play(0.6)
	aside = (Iso.to_screen(m.world.x, m.world.y) - Iso.to_screen(h.world.x, h.world.y)) * 0.5
	var goes: Vector2 = h.kit.own_u.best_way(h.world, (m.world - h.world).normalized())
	print("BANK %s, he stands at %s, it at %s (%.2f), by %d walls" % [best, h.world, m.world, m.r, h.kit.own_u._follow(h.world, goes, m)])
	await _taps_(3, 2.6, m)
	await _play(0.9)


# --- the Cleric ---

func _blow_(k: float) -> void:
	h.unhurt = false
	h.hurt_by(h.max_life * k, "phys", [], {}, null, h.world + h.face * 2.0)
	h.unhurt = true


func _f_clreck(s: String) -> void:
	var l := _ring(s, 5, 2.1, 4.4, 0.0, 0.0, 3.6)
	var hit := [0]
	h.kit.hold_auto = true
	await _hold_(h.world + _w(1, 0.4) * 3.0, 2.1, func(t: float) -> void:
		if t > 0.5 + 0.38 * hit[0] and hit[0] < 4:
			hit[0] += 1
			_blow_(0.075))
	h.kit.hold_auto = false
	await _play(0.45)
	await _taps_(3, 3.2, l[2])
	await _play(0.5)


func _f_clcomet(s: String) -> void:
	_ring(s, 7, 2.3, 4.6, 0.25)
	await _taps_(3, 3.2)
	var hit := [0]
	h.kit.hold_auto = true
	await _hold_(h.world + _w(1, 0.4) * 3.0, 2.4, func(t: float) -> void:
		h.auto_dir = _on_screen(_w(1, 0.4)) if t > 0.4 else Vector2.ZERO
		if t > 0.6 + 0.5 * hit[0] and hit[0] < 3:
			hit[0] += 1
			_blow_(0.05))
	h.kit.hold_auto = false
	h.auto_dir = Vector2.ZERO
	await _play(0.9)


func _f_clheads(s: String) -> void:
	_ring(s, 6, 2.1, 5.0, 0.0, 0.0, 3.6)
	for q in 4:
		_blow_(0.03)
		await _play(0.28)
	await _taps_(3, 3.2)
	await _play(0.6)


func _f_clmarch(s: String) -> void:
	for q in [[3.8, 0.0], [6.4, 2.2], [6.0, -2.0], [9.0, 0.4], [3.0, -3.4]]:
		_put(s, _w(1, 0.4), q[0], q[1], 1.0)
	await _play(0.3)
	await _taps_(6, 4.6)
	await _play(0.5)
