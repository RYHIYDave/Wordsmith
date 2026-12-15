## TWO BARRIERS TRIED (audit only): `--only=auditbarrier --cls=<class> --which=cave|keep --shots=<dir> [--cavein=1] [--angs=..]
## [--pic=1] [--shut=0|1]`. CAVE: floor 1, its stairs caved in behind him (the heap and the doorway shut to him: main.gd _cave_in).
## KEEP: floor 19, a portcullis held down across its hall (act3/keep.gd). The hero at the barrier uses each move that carries him (the
## swipe, the plain roll, the attack, the hold move) aimed across it, each try fresh. A line a try: BAR <which> <class> <move> <angle>:
## CROSSED or held, where he ends, whether he may stand there. Then the barrier's tiles as the game asks them; and for the keep, the
## portcullis wound up again: its tiles as before.
extends RefCounted

var M
var h
var cls := ""
var which := ""
var n := 0
var crossed_n := 0
var bad_end := 0


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		M.loot.offer = ""


func _flood(from: Vector2) -> Dictionary:
	var map = M.map
	var w: int = map.w
	var seen := {}
	var q: Array = [Vector2i(floori(from.x), floori(from.y))]
	seen[q[0]] = true
	var i := 0
	while i < q.size():
		var c: Vector2i = q[i]
		i += 1
		for d in [Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
			var nn: Vector2i = c + d
			if nn.x < 0 or nn.y < 0 or nn.x >= w or nn.y >= map.h or seen.has(nn):
				continue
			if map.walkable(nn.x, nn.y):
				seen[nn] = true
				q.append(nn)
	return seen


func _fresh() -> void:
	h._act = ""
	h._lunge_cd = 0.0
	if h.kit != null:
		h.kit.cd = [0.0, 0.0, 0.0]
	if h.roll != null:
		h.roll.cd = 0.0


func _try(mv: String, ang: float, best: Vector2, way: Vector2, near_side: Dictionary, hold: Callable) -> void:
	h.world = best
	h._place()
	h.face = way
	_fresh()
	await _run(1.0)
	hold.call()
	_fresh()
	h.world = best
	h._place()
	h.face = way
	var from: Vector2 = h.world
	match mv:
		"swipe":
			h.auto_lunge = best + way * 6.0
		"roll":
			h.auto_roll = best + way * 3.0
		"hold":
			h.auto_whirl = true
	var t := 0.0
	while t < 1.6:
		hold.call()
		if mv == "attack":
			h.auto_attack = true
			h.face = way
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
	var end: Vector2 = h.world
	var crossed: bool = not near_side.has(Vector2i(floori(end.x), floori(end.y)))
	var stands: bool = M.map.fits(end.x, end.y, h.RADIUS)
	n += 1
	if crossed:
		crossed_n += 1
	if not stands:
		bad_end += 1
	print("BAR %s %s %s %+d: %s, from %s to %s (moved %.2f), may stand there %s" % [which, cls, mv, int(ang), "CROSSED" if crossed else "held",
		from, end, from.distance_to(end), stands])


func _ask(tiles: Array, best: Vector2, across: Vector2, tag: String) -> void:
	var t0: int = int(tiles[tiles.size() / 2])
	var tx: int = t0 % int(M.map.w)
	var ty: int = t0 / int(M.map.w)
	print("BAR %s %s %s: its tiles walk %s shut %s; sight across %s; a shot flies in it %s" % [which, cls, tag,
		tiles.map(func(i): return int(M.map.walk[int(i)])), tiles.map(func(i): return int(M.map.shut[int(i)])),
		M._monsters.sees(best, best + across * 3.0), M.map.flies(tx + 0.5, ty + 0.5, 0.1)])


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.visit_roll = false
	M.loot.level = 20
	M.loot.taught = true
	M.loot.word_tried = true
	M.loot.ring_lit = true
	M.loot.derive()
	cls = M._arg("cls")
	which = M._arg("which")
	var angs: Array = [-35.0, 0.0, 35.0]
	if M._arg("angs") != "":
		angs = Array(M._arg("angs").split(",")).map(func(a): return float(a))
	var tiles: Array = []
	var hold := func() -> void: pass
	var port := {}
	if which == "cave":
		M.loot.stairs_caved = true
		preload("res://scripts/new_floor.gd").on = true
		M.visit_keep = {"place": "floor1", "seed": 1, "layout": "floor1v4"}
		await M.go_to("floor1", "stairs")
		await _run(2.0)
		for t in M._gate["tiles"]:
			tiles.append(int(t[1]) * M.map.w + int(t[0]))
		# (and the heap's own tiles: every tile shut to him within 3 of the gate's middle that is floor)
		var g0: Array = M._gate["tiles"][0]
		for dy in range(-4, 5):
			for dx in range(-4, 5):
				var i: int = (int(g0[1]) + dy) * M.map.w + int(g0[0]) + dx
				if i >= 0 and i < M.map.walk.size() and M.map.walk[i] == 0 and M.map.tiles[i] == M.map.FLOOR and not tiles.has(i):
					tiles.append(i)
	else:
		M.visit_keep = {}
		await M.go_to("floor19", "down")
		await _run(1.0)
		if M.keep == null or M.keep.ports.is_empty():
			print("BAR keep %s: no portcullis here" % cls)
			return
		port = M.keep.ports[0]
		tiles = M.keep.tiles_of(port)
		var mid0 := Vector2(float(port["x"]) + float(port["n"]) / 2.0, float(port["y"]) + 0.5) if port["along_x"] else Vector2(float(port["x"]) + 0.5, float(port["y"]) + float(port["n"]) / 2.0)
		# (him near it, so it does not wait; then down, and held down)
		h.world = M._spot_near(mid0, 3.0, h.world)
		h._place()
		port["phase"] = "warn"
		port["t"] = 0.0
		await _run(0.5)
		hold = func() -> void:
			if port["phase"] == "down":
				port["t"] = 99.0
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	if M._hud != null:
		M._hud.floor_card = {}
	var mid := Vector2.ZERO
	for i in tiles:
		mid += Vector2(int(i) % int(M.map.w) + 0.5, int(i) / int(M.map.w) + 0.5)
	mid /= float(tiles.size())
	# (his side: the walkable tile beside the barrier he can stand on, nearest its middle; across: toward the middle)
	var best := Vector2.INF
	var near_side := {}
	if which == "cave":
		near_side = _flood(h.world)
	for dy in range(-3, 4):
		for dx in range(-3, 4):
			var c := Vector2i(floori(mid.x) + dx, floori(mid.y) + dy)
			if not M.map.walkable(c.x, c.y):
				continue
			if which == "keep" and near_side.is_empty():
				near_side = _flood(Vector2(c.x + 0.5, c.y + 0.5))
			if near_side.has(c):
				var cc := Vector2(c.x + 0.5, c.y + 0.5)
				if best == Vector2.INF or cc.distance_to(mid) < best.distance_to(mid):
					best = cc
	var across: Vector2 = (mid - best).normalized()
	print("BAR %s %s: %d tiles, middle %s; he stands at %s; his side %d tiles" % [which, cls, tiles.size(), mid, best, near_side.size()])
	_ask(tiles, best, across, "down")
	if M._arg("pic") == "1" and out != "":
		h.world = best - across * 1.5
		h._place()
		await _run(1.0)
		hold.call()
		await M._snap("%s/bar_%s_shut%s.png" % [out, which, M._arg("shut")])
	for mv in ["swipe", "roll", "attack", "hold"]:
		for ang in angs:
			await _try(mv, ang, best, across.rotated(deg_to_rad(ang)), near_side, hold)
	if which == "keep":
		# (wound up again: its tiles as before)
		port["t"] = 0.0
		await _run(1.5)
		_ask(tiles, best, across, "up again (phase %s)" % port["phase"])
	print("BAR %s %s DONE: %d tries, %d crossed, %d ended where he may not stand" % [which, cls, n, crossed_n, bad_end])
