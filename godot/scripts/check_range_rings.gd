## THE RINGS OF BARRELS AND TURRETS (range_rings.gd): `--only=rangerings --part=<...> --shots=<dir>`.
##   film     about 25 seconds of a fight (--write-movie): the Cannoneer's barrel in a pack, three barrels, the Tinkerer with one, two and three turrets
##   looks    pictures: a barrel at half time, three turrets, with 20 and with 40 enemies about (--floor=)
##   rules    who stands within is hurt, who without is not; the spark and the blast; how far a turret shoots, each kind; joined, apart, one gone; leaving, dying
##   cost     what a frame costs with three turrets, three barrels, forty enemies: with the rings and without
extends "res://scripts/check_nova.gd"

var K
var place := "floor1"
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	if str(M._arg("floor")) != "":
		place = "floor" + str(M._arg("floor"))
	await call("_" + str(M._arg("part")))
	print("RINGS DONE: %d checks, wrong %s" % [n, str(bad)])


## `c` in the place, at its most open spot.
func _as(c: String, talents := []) -> void:
	var Save := preload("res://scripts/save.gd")
	const Six := preload("res://scripts/heroes/six.gd")
	Save.restore_run(M, M.trial_run(Six.OF[c]["body"][4] if Six.OF.has(c) else c, int(place.trim_prefix("floor"))))
	M.set_class(c, false)
	if Six.OF.has(c):
		M.loot.gear["mainhand"] = M.loot._starters[c].duplicate(true)
	M.loot.derive()
	h.loadout.set_level(20, true)
	await M.go_to(place, "start")
	await _wait(0.3)
	h.practice = false
	h.talents = talents.duplicate()
	h.talents_changed()
	h.swap()
	for i in 3:
		h.loadout.front[i] = [null, null]
		h.loadout.behind[i] = [null, null]
	h.loadout.refresh()
	for t in M.find_children("*", "", true, false):
		if t.get_script() == preload("res://scripts/traps.gd"):
			t.set_process(false)
	if M.sight != null:
		M.sight.see_all()
	K = h.kit
	for m in M._monsters.list:
		if kind == "" and is_instance_valid(m) and not m.boss and not m.elite and M._monsters._plain.has(m.kind) and not bool(m.def.get("ranged", false)):
			kind = m.kind
	if place == "floor1" or kind == "":
		kind = "skeleton"
	home = _open_place()
	await _round(0, 1.0)
	h.face = Vector2(1, 0)


## `k` of them coming at him from all round, `far` tiles off.
func _come(k: int, far: float, life := 60.0, from := Vector2.ZERO) -> Array:
	var out: Array = []
	for i in k:
		# (from all round, or, `from`, as a pack out of one side)
		var off := Vector2.from_angle(TAU * i / k + 0.3) * (far + 0.8 * (i % 3)) if from == Vector2.ZERO else from * (far + 0.7 * floorf(i / 4.0)) + from.orthogonal() * (i % 4 - 1.5) * 0.8
		var p: Vector2 = M._free_near(h.world + off)
		var m = M._monsters.call_up(kind, p, 900 + i, (h.world - p).normalized())
		m.xp = 0
		m.max_life = life
		m.life = life
		m.seen = true
		out.append(m)
	return out


func _barrel(off: Vector2) -> void:
	K.charges[1] = maxi(1, K.charges[1])
	h.mana = 1e6
	K._use_skill(1, h.world + off)


func _turret(off: Vector2) -> void:
	h.mana = 1e6
	K.swing_t = 0.0
	K.attack = {}
	K.windup = {}
	K._deliver(0, h.world, h.world + off, 1.0, true)


func _walk(way: Vector2, secs: float) -> void:
	h.auto_dir = way
	await _wait(secs)
	h.auto_dir = Vector2.ZERO


func _taps(secs: float) -> void:
	var t := 0.0
	while t < secs:
		h.auto_attack = true
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _roll(way: Vector2) -> void:
	K.charges[2] = 1
	K.cd[2] = 0.0
	h.auto_lunge = h.world + way * 3.0


func _cut(what: String) -> void:
	print("RINGS CUT %s %d" % [what, Engine.get_process_frames()])


func _film() -> void:
	await _as("cannoneer", ["cnfour"])
	home += Vector2(-1.5, 0.0)
	await _round(0, 1.0)
	_cut("in")
	# one barrel in the way of a pack
	_come(8, 5.5, 45.0, Vector2(1, 0))
	_barrel(Vector2(2.4, 0.0))
	await _wait(0.9)
	await _walk(Vector2(-1, 0), 0.8)
	await _taps(1.7)
	await _wait(0.9)
	# three
	_come(16, 7.5, 60.0, Vector2(1, 0))
	for k in 3:
		_barrel(Vector2([2.8, 1.9, 1.9][k], [0.0, 1.9, -1.9][k]))
		await _wait(0.8)
	await _walk(Vector2(-1, 0), 0.5)
	await _wait(3.2)
	_cut("out")
	await _as("tinkerer")
	_cut("in")
	_come(6, 9.0, 60.0)
	_turret(Vector2(2.2, 0.0))
	await _wait(3.2)
	_come(6, 9.0, 60.0)
	_turret(Vector2(-3.0, 2.0))
	await _wait(1.0)
	_roll(Vector2(-0.7, 0.7))
	await _wait(2.4)
	_come(8, 9.0, 60.0)
	_turret(Vector2(1.0, -3.6))
	await _wait(1.2)
	_roll(Vector2(0.7, -0.7))
	await _wait(3.6)
	_cut("out")


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _many() -> Array:
	return [int(M._arg("many"))] if str(M._arg("many")) != "" else [0, 20, 40]


func _looks() -> void:
	for many in _many():
		await _as("cannoneer")
		_come(many, 2.0 if many > 10 else 4.0, 1e6)
		await _wait(0.6)
		_barrel(Vector2(0.3, 0.0))
		while K.kegs.is_empty():
			await M.get_tree().process_frame
		for q in [[1.5, "half"], [0.45, "late"]]:
			while not K.kegs.is_empty() and float(K.kegs[0]["t"]) > float(q[0]):
				await M.get_tree().process_frame
			await _snap("barrel_%s_%s_%d" % [place, q[1], many])
	for many in _many():
		await _as("tinkerer")
		_come(many, 4.0, 1e6)
		for o in [Vector2(2.2, 0.0), Vector2(-1.5, 2.6), Vector2(-1.8, -2.8)]:
			_turret(o)
			await _wait(0.9)
		await _wait(1.2)
		await _snap("turrets_%s_%d" % [place, many])
