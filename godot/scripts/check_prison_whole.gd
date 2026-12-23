## THE PRISON AS ONE PLACE, FILMED AND PICTURED (`--only=prisonwhole --floor=1..5 --prisonanew=1 --shots=<dir> --phone=1266x585 --touch=1`): one floor in
## one run, the first step in, a fight with a crowd, the floor's one great thing, and the way into his hall with his entrance (its switch by its own flag:
## `--wardenintro=1` and so on). tools/prison_whole_film.py cuts the five runs into one film. Lines "FILM <part> <frame>"; every filmed frame a picture.
extends "res://scripts/check_prison.gd"

## (`in`: where he sets out and the way he goes; `fight`: where, from where, who; `great`: where he stands and where he goes, how long; `hall`: where he
## stands before the boss's gate, and where he walks to; the pack is as thick as the floor's own)
const LAY := {1: "floor1v4", 2: "floor2v3", 3: "floor3v4", 4: "floor4v4", 5: "floor5v4"}
const PARTS := {
	1: {"in": [Vector2(108.4, 54.5), [Vector2(114.5, 58.5), Vector2(121.5, 62.0)]],
		"fight": [Vector2(84.5, 69.5), Vector2(90.5, 75.5), [["skeleton", 0, 0], ["skeleton", 1.8, 1.2], ["skeleton", -1.8, 1.4], ["skeleton", 0.4, 3], ["skeleton", 3.4, -0.4], ["archer", 5.5, 3], ["archer", 1.5, 5.6]]],
		"great": [Vector2(127.0, 57.5), [Vector2(120.5, 49.5), Vector2(110.5, 50.5)], 1.0],
		"hall": [Vector2(88.5, 158.5), [Vector2(80.5, 162.5), Vector2(68.5, 164.5)]]},
	2: {"in": [Vector2(10.6, 34.6), [Vector2(20.5, 36.6)]],
		"fight": [Vector2(105.8, 35.2), Vector2(112.5, 36.0), [["skeleton", 0, 0], ["skeleton", 1.8, 1.4], ["skeleton", -1.6, 2.0], ["skeleton", 0.6, 3.4], ["skeleton", 3.0, -1.6], ["archer", 5.2, 1.5], ["archer", 1.5, -5.0], ["skeleton", -0.8, -2.4]]],
		"great": [Vector2(23.4, 72.5), [Vector2(32.4, 82.0)], 2.4],
		"hall": [Vector2(117.5, 83.6), [Vector2(117.5, 92.4)]]},
	3: {"in": [Vector2(65.5, 59.5), [Vector2(60.5, 58.5), Vector2(66.5, 66.5)]],
		"fight": [Vector2(75.5, 85.5), Vector2(66.5, 83.5), [["skeleton", 0, 0], ["skeleton", 1.4, 1.4], ["skeleton", -0.6, 2.4], ["skeleton", 2.6, -1.0], ["skeleton", -2.4, 0.6], ["archer", 1.5, -4.5], ["archer", -3.0, -3.6]]],
		"great": [Vector2(137.0, 35.0), [Vector2(132.9, 39.9)], 7.0],
		"hall": [Vector2(147.5, 205.5), [Vector2(136.0, 212.5), Vector2(123.0, 216.0)]]},
	4: {"in": [Vector2(220.5, 183.0), [Vector2(216.5, 186.5), Vector2(221.5, 193.5)]],
		"fight": [Vector2(75.5, 104.5), Vector2(68.5, 106.5), [["skeleton", 0, 0], ["skeleton", 1.8, 1.2], ["skeleton", -1.8, 1.4], ["skeleton", 0.4, 3], ["shade", 3.4, -0.4], ["archer", -5.5, 1], ["cultist", -3, -5], ["brute", -2.5, 4.5]]],
		"great": [Vector2(88.5, 103.5), [Vector2(95.5, 103.5), Vector2(95.5, 91.5)], 1.2],
		"hall": [Vector2(74.5, 53.5), [Vector2(63.5, 56.5), Vector2(57.0, 57.0)]]},
	5: {"in": [Vector2(118.0, 172.6), [Vector2(121.5, 178.5), Vector2(126.5, 182.5)]],
		"fight": [Vector2(99.5, 173.5), Vector2(92.5, 174.5), [["dagger", 0, 0], ["dagger", 1.0, 2.0], ["dagger", -1.6, -1.8], ["skeleton", -2.6, 1.2], ["cultist", -5.0, 0.4], ["cultist", -3.5, 4.2], ["dagger", 2.4, -1.4]]],
		"great": [Vector2(81.5, 75.5), [Vector2(89.5, 75.5)], 6.0],
		"hall": [Vector2(131.5, 45.5), [Vector2(121.5, 42.5), Vector2(113.5, 43.5)]]},
}


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	hero.walked = 500.0
	M.loot.taught = true
	M._touch.on = true
	NewFloor.on = true
	var f := int(M._arg("floor"))
	var P: Dictionary = PARTS[f]
	M.visit_keep = {"place": "floor%d" % f, "seed": 4242, "layout": LAY[f]}
	await M.go_to("floor%d" % f, "down")
	_h.unhurt = false
	_h.max_life = 900.0
	_h.life = 900.0
	if M._arg("part") == "burn":
		await _burns(f)
		return
	if M._arg("part") == "cost":
		await _cost(f)
		return
	await _set_down(P["in"][0], 16.0)
	await _for(5.0)
	_quiet()
	_mark("in")
	# (floor 4: the great wheel of candles turns over the way in: a while to see it)
	await _for(3.6 if f == 4 else 0.8)
	for at in P["in"][1]:
		await _to(at, false, 5.0)
	_mark("cut")
	await _set_down(P["fight"][0], 22.0)
	_pack(P["fight"][1], P["fight"][2])
	await _for(0.3)
	_mark("fight")
	await _to(P["fight"][1], true, 9.0)
	_mark("cut")
	await _set_down(P["great"][0], 22.0)
	if f == 3 and M.furnace != null:
		M.furnace.step = "gear"
		M.look.show_variant("crank_set", 1.0)
	if f == 5 and M.temple != null:
		M.temple.keys = 2
	_mark("great")
	for at in P["great"][1]:
		await _to(at, false, 5.0)
	await _for(P["great"][2])
	_mark("cut")
	await _set_down(P["hall"][0], 24.0)
	_mark("hall")
	for at in P["hall"][1]:
		# (he waits there from the first, his scene's clock at nothing: it has begun once that runs)
		if not _plays():
			await _to(at, false, 5.0)
	# (and on toward him till his scene begins)
	var t := 0.0
	var him = _m._monsters.list.filter(func(m): return m.boss)[0]
	while not _plays() and t < 8.0 and is_instance_valid(him) and _h.world.distance_to(him.world) > 2.0:
		var way := _way(_h.world, him.world)
		_go(_screen((way[mini(2, way.size() - 1)] if not way.is_empty() else him.world) - _h.world))
		t += await _frame()
	_go(Vector2.ZERO)
	t = 0.0
	while t < 16.0:
		t += await _frame()
		if _plays() and Engine.get_frames_drawn() % 15 == 0:
			print("CINE %d %.2f" % [Engine.get_frames_drawn(), Cine._on.t])
	_mark("end")
	print("PRISON WHOLE FILM DONE")


## BURNING, POISONED, CHILLED (`--part=burn`): the floor's boss, and one of each kind that is about, side by side in each: the colour must lie on them and
## not on a box round them (numbered.gd).
func _burns(f: int) -> void:
	_h.unhurt = true
	var boss = _m._monsters.list.filter(func(m): return m.boss)[0]
	_h.world = _m._free_near(boss.world + Vector2(4.0, 2.0))
	_h._place()
	var with: Array = [boss]
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.dead and with.size() < 6 and with.all(func(q): return q.kind != m.kind):
			with.append(m)
			m.world = boss.world + [Vector2.ZERO, Vector2(-2.5, 3.0), Vector2(0.5, 4.5), Vector2(3.5, -3.0), Vector2(1.0, -4.0), Vector2(-4.0, -1.0)][with.size() - 1]
			m._place()
	await _m._wait(6.0)
	for k in 3:
		for m in with:
			if is_instance_valid(m) and not m.dead:
				m.life = m.max_life
				m.burn_t = 5.0 if k == 0 else 0.0
				m.burn_dps = 0.1
				m.poison_t = 5.0 if k == 1 else 0.0
				m.poison_dps = 0.1
				m.poison_n = 3 if k == 1 else 0
				m.chill_t = 5.0 if k == 2 else 0.0
				m.chill = 0.5 if k == 2 else 0.0
		await _m._wait(0.8)
		await _keep("floor%d_%s" % [f, ["burning", "poisoned", "chilled"][k]])
	print("BURNS floor %d: %s" % [f, with.map(func(m): return m.art.name if is_instance_valid(m) else "-")])


## WHAT IT COSTS (`--part=cost`, with the switch on or off): every twelve tiles of the way to him the draw calls, with whoever stands there awake or
## asleep as they are; the time a frame takes, a quarter of a second of them at each; then the pictures held as he stands before him in his fight.
func _cost(f: int) -> void:
	for d in _m.map.doors:
		for t in d["way"]:
			_m.map.walk[int(t)] = 1
	_h.unhurt = true
	var boss = _m._monsters.list.filter(func(m): return m.boss)[0]
	var way := _way(_m.map.start, boss.world)
	var most := 0
	var where := Vector2.ZERO
	var T: Array = []
	for i in range(0, maxi(1, way.size() - 14), 12):
		_h.world = way[i]
		_h._place()
		for k in 8:
			await RenderingServer.frame_post_draw
		for k in 12:
			var t0 := Time.get_ticks_usec()
			await RenderingServer.frame_post_draw
			T.append((Time.get_ticks_usec() - t0) / 1000.0)
			var n := int(Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME))
			if n > most:
				most = n
				where = way[i]
	T.sort()
	_h.world = _m._free_near(boss.world + Vector2(4.0, 2.0))
	_h._place()
	await _m._wait(8.0)
	print("COST floor %d %s: most draw calls %d at %s; a frame %.1f ms in the middle, %.1f the longest but one in fifty, %.1f the longest; pictures held at the boss %.1f MB; %s" % [f, "new" if _m.prison_anew != null else "today", most, where.round(), T[T.size() / 2], T[T.size() * 49 / 50], T[-1], Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1048576.0, _m.prison_anew.held() if _m.prison_anew != null else ""])


const Cine := preload("res://scripts/boss_cine.gd")


func _plays() -> bool:
	return Cine._on != null and is_instance_valid(Cine._on) and float(Cine._on.t) > 0.0


## He is set down somewhere, not filmed: whoever is about sent off, the ground waited for.
func _set_down(at: Vector2, wide: float) -> void:
	_on = false
	_go(Vector2.ZERO)
	_h.auto_attack = false
	_h.world = at
	_h.life = _h.max_life
	_h._place()
	for m in _m._monsters.list:
		if is_instance_valid(m) and not m.boss and not m.dead and m.world.distance_to(at) < wide and not m.held_in:
			m.world = _far_from(at)
			m.state = "sleep"
			m._place()
	await _for(1.4)
	_quiet()


## (a tile he can walk on, far from here and from the boss's hall)
func _far_from(at: Vector2) -> Vector2:
	var map = _m.map
	for k in 400:
		var i: int = (k * 7919 + 13) % (map.w * map.h)
		var q := Vector2(i % int(map.w) + 0.5, i / int(map.w) + 0.5)
		if map.walk[i] == 1 and q.distance_to(at) > 45.0 and _m._monsters.list.all(func(m): return not is_instance_valid(m) or not m.boss or m.world.distance_to(q) > 25.0):
			return q
	return at + Vector2(30, 30)
