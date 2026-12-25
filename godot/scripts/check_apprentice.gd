## THE FLESHMANCER'S APPRENTICE PAINTED ANEW, IN THE RUNNING GAME (`--only=apprentice --fleshanew=1 --floor=4 --shots=<dir> --phone=1266x585 --touch=1`):
## the first mini fleshmancer the floor has laid, with his own pack.
##   `--what=poses`  he and the hero alone: standing, coming on, his fire, his call over two bodies, struck, dead, pictured
##   `--what=ails`   three of him, burning, poisoned and chilled, pictured
##   `--what=fight`  he and two of his daggers, all lives real, the hero played (check_flesh_anew.gd `_play`): `--secs=25`, `--spare=14` seconds in which he cannot be hurt, `--frames=<dir>` for a film
extends "res://scripts/check_flesh_anew.gd"

const FleshAnew := preload("res://scripts/fleshmancer_anew.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	_season()
	M.go_to("floor%s" % (M._arg("floor") if M._arg("floor") != "" else "4"), "down")
	await M._wait(1.5)
	h = M.hero
	var n := 0
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "minifm" and m.h2.breach == null and m.art != null and m.art.name == FleshAnew.APPRENTICE:
			n += 1
			if boss == null:
				boss = m
	if boss == null:
		# (this laying of the floor has none of him: one is put on it, with two daggers of his own, so that the check has somebody to look at)
		print("APPRENTICE none laid on this floor: one is put there, with two daggers")
		_put_one()
		n = 1
	if boss == null or boss.art == null or boss.art.name != FleshAnew.APPRENTICE:
		print("APPRENTICE WRONG: none on the floor, or not drawn anew: %s" % [boss.art.name if boss != null and boss.art != null else "no pictures" if boss != null else "nobody"])
		return
	print("APPRENTICE %d of them on the floor; the first drawn as %s, life %d, his pack %d" % [n, boss.art.name, boss.life, M._monsters.list.filter(func(o): return is_instance_valid(o) and o.pack_id == boss.pack_id).size()])
	if M._touch != null:
		M._touch.set_process(false)
	if M._arg("what") == "fight":
		await _pack()
	elif M._arg("what") == "ails":
		await _ails()
	else:
		await _shown()


## He and two daggers, where the floor is widest.
func _put_one() -> void:
	var C = load("res://scripts/check_dead2.gd").new()
	C.M = M
	C.h = h
	for fl in ["floor4v3", "floor6v3", "floor10"]:
		C._d1.merge(JSON.parse_string(FileAccess.get_file_as_string("res://assets/%s/monsters.json" % fl))["defs"])
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			o.queue_free()
	M._monsters.list.clear()
	h.world = C._wide()
	h._place()
	var drawn: String = FleshAnew.figure_of("minifm")
	M._monsters._info[drawn] = FleshAnew.lists_of(drawn)
	boss = C.one("minifm", M._free_near(h.world + Vector2(-3.0, 0.0)), Vector2(1, 0))
	boss.art = M._monsters.figure_of(drawn)
	boss.art.fetch()
	for k in 2:
		C.one("dagger", M._free_near(boss.world + Vector2(-0.8, 1.4 - 2.8 * k)), Vector2(1, 0))


## Three of him: burning, poisoned, chilled.
func _ails() -> void:
	h.unhurt = true
	if boss.mgr.list.size() < 1:
		return
	_put_one()
	var all := [boss]
	for k in 2:
		_ails_more(all)
	var at := [Vector2(-2.2, 0.8), Vector2(0.4, -2.3), Vector2(2.3, 0.9)]
	for o in M._monsters.list:
		if not o in all:
			o.world += Vector2(500, 500)
	for i in 70:
		for k in 3:
			var m = all[k]
			m.world = h.world + at[k]
			m.face = Vector2(1, 0)
			m.max_life = 1e5
			m.life = 1e5
			m._cd = 9.0
			if i > 30:
				m.set(["burn_t", "poison_t", "chill_t"][k], 3.0)
				m.set(["burn_dps", "poison_dps", "chill"][k], [1.0, 1.0, 0.5][k])
		await M.get_tree().process_frame
	await _snap("ails")
	print("APPRENTICE AILS done")


func _ails_more(all: Array) -> void:
	var C = load("res://scripts/check_dead2.gd").new()
	C.M = M
	C.h = h
	C._d1 = {"minifm": M._monsters._defs["minifm"]}
	var m = C.one("minifm", h.world + Vector2(2, 2), Vector2(1, 0))
	m.art = M._monsters.figure_of(FleshAnew.APPRENTICE)
	m.art.fetch()
	all.append(m)


func _held() -> int:
	var now := 0
	for s in boss.art.sheets:
		if s != null:
			now += s.get_width() * s.get_height()
	return now


func _wait_t(t: float) -> void:
	while t > 0.0:
		await M.get_tree().process_frame
		t -= M.get_process_delta_time()


## An act of his begun, and pictured at `at` seconds into it.
func _act(name: String, i: int, at: Array) -> void:
	boss._cd = 99.0
	boss.h2._start(boss, i, h)
	for T in at:
		while boss.h2.act != null and float(boss.h2.act["t"]) < T:
			await M.get_tree().process_frame
		await _snap("%s_%d" % [name, roundi(T * 100)])
	while boss.h2.act != null:
		await M.get_tree().process_frame


func _shown() -> void:
	h.unhurt = true
	var bodies: Array = []
	for o in M._monsters.list.duplicate():
		if o == boss or not is_instance_valid(o):
			continue
		if o.pack_id == boss.pack_id and o.kind in ["dagger", "cultist", "priest"] and bodies.size() < 2:
			bodies.append(o)
		else:
			o.world += Vector2(500, 500)
	h.world = M._spot_near(boss.world, 2.2, boss.world)
	h._place()
	_taught()
	boss.state = "chase"
	boss._cd = 99.0
	for k in bodies.size():
		bodies[k].world = M._free_near(boss.world + Vector2(1.6, 1.0 - 2.4 * k))
		bodies[k].hurt(1e9)
	M._speech = null
	await _wait_t(1.2)
	await _snap("stand")
	# (all round him: his eight sides)
	for k in 8:
		var way := Vector2.from_angle(k * TAU / 8.0)
		h.world = M._free_near(boss.world + way * 2.0)
		h._place()
		await _wait_t(0.35)
		await _snap("side_%d" % k)
	h.world = M._free_near(boss.world + Vector2(2.0, 0.6))
	h._place()
	await _wait_t(0.3)
	await _act("fire", 0, [0.7, 0.9, 1.0, 1.15, 1.35, 1.65, 2.1])
	# (what his fire leaves on the floor, a quarter of a second at a time till the mark is gone)
	for k in 9:
		await _snap("ash_%d" % k)
		await _wait_t(0.25)
	await _act("raise", 1, [0.35, 0.66, 1.0, 1.12, 1.5])
	await _wait_t(1.4)
	await _snap("raised")
	# HE FALLS WHILE HIS FIRE POURS, the hero standing in it: the stream ends with him, the floor's fire sinks, and nobody is hurt from then on
	while boss.h2.act != null:
		await M.get_tree().process_frame
	h.unhurt = false
	h.life = h.max_life
	h.world = M._free_near(boss.world + Vector2(1.5, 0.4))
	h._place()
	boss._cd = 99.0
	boss.h2._start(boss, 0, h)
	# (right in the third of the lanes it leaves burning)
	var lane: float = FM.fire_lanes(true)[2]["a"]
	h.world = FM.beside(boss.world, boss.face, boss.h2.act["hand"], 1.6 * cos(lane), 1.6 * sin(lane))
	h._place()
	while boss.h2.act != null and float(boss.h2.act["t"]) < 1.25:
		await M.get_tree().process_frame
	await _snap("fall_0")
	var before: float = h.life + h.barrier
	# (by the fire's own count: `last`, when it last struck him; the rest of what he loses is the words the dead man carried)
	var fires: Array = M._monsters.perils.list.filter(func(p): return p["kind"] == "fm_fire")
	var struck := {"n": 0, "last": float(fires[-1]["last"])}
	boss.hurt(1e9)
	var had: bool = struck["last"] > 0.0
	var worst := 0.0
	var t := 0.0
	var next := 0
	var marks := -1.0
	while t < 2.6:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		worst = maxf(worst, before - h.life - h.barrier)
		if float(fires[-1]["last"]) != struck["last"]:
			struck = {"n": int(struck["n"]) + 1, "last": float(fires[-1]["last"])}
		if marks < 0.0 and not M._monsters.perils.list.any(func(p): return p["kind"] == "fm_fire"):
			marks = t
		if next < 7 and t >= [0.03, 0.12, 0.22, 0.4, 0.9, 1.4, 2.4][next]:
			await _snap("fall_%d" % (next + 1))
			next += 1
	h.unhurt = true
	print("APPRENTICE fallen 1.25 s into his fire, the hero in it: the fire had struck by then: %s; %d strikes of it after his fall (%.1f of life lost in all); his fire off the floor %.2f s after it" % [had, struck["n"], worst, marks])
	print("APPRENTICE POSES done; held %.1f MB of his pictures" % (_held() / 1e6))


func _pack() -> void:
	h.unhurt = false
	# (he and two of his own daggers: the rest of the floor stays away)
	var with := 0
	for o in M._monsters.list:
		if o != boss and is_instance_valid(o):
			if o.pack_id == boss.pack_id and o.kind == "dagger" and with < 2:
				with += 1
			else:
				o.world += Vector2(500, 500)
	h.world = M._spot_near(boss.world, 6.5, boss.world)
	h._place()
	_taught()
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	M._monsters.used = {}
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 25.0
	print("APPRENTICE FROM %d: his life %d, the hero's %d" % [Engine.get_process_frames(), boss.life, h.life])
	var t := 0.0
	var held := 0
	var fell := -1.0
	while t < secs:
		await _frame()
		t += M.get_process_delta_time()
		if is_instance_valid(boss):
			# (he dies in four blows: for a film kept whole so long, to be seen at his work)
			if t < float(M._arg("spare")):
				boss.life = boss.max_life
			held = maxi(held, _held())
			if boss.dead and fell < 0.0:
				fell = t
				print("APPRENTICE   %.1f s: he is dead; moves %s" % [t, M._monsters.used])
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
		if fell >= 0.0 and t > fell + 3.5:
			break
		if not h.alive or not is_instance_valid(boss):
			break
		if fell < 0.0 and t < float(M._arg("spare")) and _alone():
			_keep_off()
		elif fell < 0.0:
			_play()
		else:
			h.auto_dir = Vector2.ZERO
			h.auto_attack = false
	print("APPRENTICE %.1f s: %s; the hero %s, %d left; moves %s; the most of his pictures held %.1f MB" % [t, "HE IS DEAD" if fell >= 0.0 else "time", "alive" if h.alive else "dead", h.life, M._monsters.used, held / 1e6])


## Whether only he is left standing near the hero.
func _alone() -> bool:
	return not M._monsters.list.any(func(o): return is_instance_valid(o) and o != boss and not o.dead and o.state != "rise" and o.world.distance_to(h.world) < 3.0)


## (so that he is seen: two tiles and a half off, out of his fire, not struck)
func _keep_off() -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var off: Vector2 = h.world - boss.world
	if _hot(h.world, 0.4):
		_play()
		h.auto_attack = false
		return
	var want := Vector2(2.5, 0.9)
	h._turn(-off.normalized())
	if (want - off).length() > 0.5:
		_go(want - off)
