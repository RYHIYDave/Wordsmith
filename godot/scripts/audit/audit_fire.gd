## THE FURNACE'S FIRE TRIED (audit only): `--only=auditfire --cls=<class> --shots=<dir> [--fhlay=...] [--firewall=0|1] [--angs=..]
## [--arms=1] [--after=0] [--pic=1]`. Floor 3, the furnace burning, the gear not taken. The hero stands at the fire in the Chained
## One's gateway and uses each move that carries him (the swipe move, the plain roll, the attack and the hold move) aimed across it,
## each try fresh. A line a try: FIRE <class> <laying> <move> <angle>: CROSSED or held, where he ends, whether he may stand there.
## Then the fire's tiles asked as the game asks them (walk, shut, sight, a shot's flight), whether the boss sees him through it; and
## with --after: the crank turned, the same moves again, and the same questions.
extends RefCounted

const Furnace := preload("res://scripts/furnace.gd")

var M
var h
var dir := ""
var cls := ""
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
		if h.kit.get("channel") != null:
			h.kit.channel = {}
	if h.roll != null:
		h.roll.cd = 0.0


## One move tried from `best` the way `way`; true if he ended on the far side.
func _try(lay: String, mv: String, ang: float, best: Vector2, way: Vector2, near_side: Dictionary, tag: String) -> bool:
	h.world = best
	h._place()
	h.face = way
	_fresh()
	await _run(1.2)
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
	print("FIRE %s %s%s %s %+d: %s, from %s to %s (moved %.2f), may stand there %s" % [cls, lay, tag, mv, int(ang), "CROSSED" if crossed else "held",
		from, end, from.distance_to(end), stands])
	return crossed


func _arms(w: String) -> void:
	h.weapon = w
	if w == "greatsword":
		h.loadout.form_moves = ["strike", "whirl", "leap"]
		h.kit = null
	else:
		h.loadout.form_moves = preload("res://scripts/words.gd").data()["warriorKits"][w]
		h.kit = load("res://scripts/heroes/warrior_arms.gd").new(h, w)
	h.loadout.refresh()


func run(main, hero, out: String) -> void:
	M = main
	h = hero
	dir = out
	h.unhurt = true
	M.visit_roll = false
	M.loot.level = 20
	M.loot.taught = true
	M.loot.word_tried = true
	M.loot.ring_lit = true
	M.loot.derive()
	cls = M._arg("cls")
	var lays: Array = ["floor3v4", "floor3v4_n1", "floor3v4_n2", "floor3v4_n3"]
	if M._arg("fhlay") != "":
		lays = Array(M._arg("fhlay").split(","))
	var angs: Array = [-35.0, 0.0, 35.0]
	if M._arg("angs") != "":
		angs = Array(M._arg("angs").split(",")).map(func(a): return float(a))
	var kits: Array = [""]
	if M._arg("arms") == "1" and cls == "warrior":
		kits = ["greatsword", "battleaxe", "warhammer"]
	print("FIRE %s: FIRE_WALL %s" % [cls, Furnace.FIRE_WALL])
	var NF = preload("res://scripts/new_floor.gd")
	for lay in lays:
		M.loot.furnace = "asked"
		NF.on = true
		if not M.is_home(M.place):
			await M.go_to(M.home_place(), "start")
			await _run(0.5)
		M.visit_keep = {"place": "floor3", "seed": 1, "layout": lay}
		await M.go_to("floor3", "down")
		await _run(1.0)
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.boss:
				M._monsters.list.erase(o)
				o.queue_free()
		if M._hud != null:
			M._hud.floor_card = {}
		var F = M.furnace
		if F == null or F._door.is_empty():
			print("FIRE %s %s: no fire here" % [cls, lay])
			continue
		var mid := Vector2(float(F._door["middle"]["x"]), float(F._door["middle"]["y"]))
		var boss = null
		for o in M._monsters.list:
			if is_instance_valid(o) and o.boss:
				boss = o
		var btile := Vector2i(floori(boss.world.x), floori(boss.world.y))
		var near_side := {}
		for dy in range(-3, 4):
			for dx in range(-3, 4):
				var c := Vector2i(floori(mid.x) + dx, floori(mid.y) + dy)
				if not M.map.walkable(c.x, c.y):
					continue
				var fl := _flood(Vector2(c.x + 0.5, c.y + 0.5))
				if not fl.has(btile):
					near_side = fl
					break
			if not near_side.is_empty():
				break
		var best := Vector2.INF
		for k in near_side:
			var cc := Vector2(k.x + 0.5, k.y + 0.5)
			if best == Vector2.INF or cc.distance_to(mid) < best.distance_to(mid):
				best = cc
		var across: Vector2 = (mid - best).normalized()
		var beyond := mid + across * 2.0
		var ts: Array = F._door["tiles"]
		var t0: int = int(ts[ts.size() / 2])
		var tx: int = t0 % int(M.map.w)
		var ty: int = t0 / int(M.map.w)
		print("FIRE %s %s: the gateway a '%s' door; its tiles walk %s shut %s; sight through %s; a shot flies in it %s; the hero's shot clear in it %s; the boss sees him %s" % [
			cls, lay, F._door.get("kind", "?"), ts.map(func(i): return int(M.map.walk[int(i)])), ts.map(func(i): return int(M.map.shut[int(i)])),
			M._monsters.sees(best, beyond), M.map.flies(tx + 0.5, ty + 0.5, 0.1), h.shot_clear(tx + 0.5, ty + 0.5), M._monsters.sees(boss.world, best)])
		if M._arg("pic") == "1" and dir != "":
			h.world = best - across * 2.0
			h._place()
			await _run(1.0)
			await M._snap("%s/fire_%s_wall%s.png" % [dir, lay, "on" if Furnace.FIRE_WALL else "off"])
		for kit in kits:
			if kit != "":
				_arms(kit)
			for mv in ["swipe", "roll", "attack", "hold"]:
				for ang in angs:
					await _try(lay, mv, ang, best, across.rotated(deg_to_rad(ang)), near_side, ("/" + kit) if kit != "" else "")
		if M._arg("after") == "1":
			# (the crank turned: the fire out, the gateway as it was)
			F.step = "out"
			F.turned = Furnace.FIRE_GONE + 0.1
			await _run(0.5)
			print("FIRE %s %s OUT: gone %s; its tiles walk %s shut %s; sight through %s; a shot flies in it %s" % [cls, lay, F.gone,
				ts.map(func(i): return int(M.map.walk[int(i)])), ts.map(func(i): return int(M.map.shut[int(i)])),
				M._monsters.sees(best, beyond), M.map.flies(tx + 0.5, ty + 0.5, 0.1)])
			# (and walked through)
			h.world = best
			h._place()
			var t := 0.0
			while t < 3.0:
				h._slide(across * 4.6 / 30.0)
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			var walked: bool = not near_side.has(Vector2i(floori(h.world.x), floori(h.world.y)))
			var crossed := await _try(lay, "swipe", 0.0, best, across, near_side, " OUT")
			print("FIRE %s %s OUT: walked through %s; leapt through %s" % [cls, lay, walked, crossed])
	print("FIRE %s DONE: %d tries, %d crossed, %d ended where he may not stand" % [cls, n, crossed_n, bad_end])
