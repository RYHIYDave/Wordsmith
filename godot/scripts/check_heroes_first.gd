## THE HEROES DRAWN LARGE (heroes_first.gd), looked at and checked in the running game (--only=heroesfirst --cls=warrior --place=floor4):
##   `--look=<what>`   pictures of the running game, one of every frame, for whoever draws him: stand, run, chain, crowd (<dir>/<what>_<n>.png)
##   (nothing more)    WHAT MUST NOT CHANGE HAS NOT: the same presses with the switch off and on: when each blow lands, how far he goes, when he is free again; that every
##                     list is there from every side; what a blow does to whom it strikes; that nothing shakes for a plain blow. HEROESFIRST <what>: OK or WRONG
##   `--film=1`        the film and the stills for the first look: film_heroes_first.gd
extends RefCounted

const First := preload("res://scripts/heroes_first.gd")
const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
const Finder := preload("res://scripts/check_ranger_run.gd")
var M
var h
var dir := ""
var wrong := 0
var spot := Vector2.ZERO


func run(main, hero, dir_: String) -> void:
	M = main
	h = hero
	dir = dir_
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	if M._arg("film") == "1":
		await load("res://scripts/film_heroes_first.gd").new().run(M, h, dir)
		return
	await M._wait(1.0)
	print("HEROESFIRST he wears ", h.skin, " group ", h.art.group, " large ", h.art.under != null, " switch ", First.ON, " arms '", h.arms(), "'")
	if M._arg("look") != "":
		await _look(M._arg("look"))
		return


func wear(on: bool) -> void:
	First.ON = on
	h._lay_arts({})
	if h.first != null and not on:
		h.first.shown({"part": {}}, 0)
	h._show()


## The floor's open places, the most open first, ten tiles apart, none in a boss's hall: [where, how open].
func spots(r: int, many: int) -> Array:
	var map = M._monsters.map
	var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and (o.boss or str(o.kind) in ["amalgam", "headsman"])).map(func(o): return o.world)
	var all := []
	for ty in range(r, map.h - r):
		for tx in range(r, map.w - r):
			if not map.walkable(tx, ty) or bosses.any(func(b): return b.distance_to(Vector2(tx, ty)) < 26.0):
				continue
			var n := 0
			for dy in range(-r, r + 1):
				for dx in range(-r, r + 1):
					n += 1 if map.walkable(tx + dx, ty + dy) else 0
			for pr in map.props:
				if Vector2(tx + 0.5, ty + 0.5).distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 3.0:
					n -= 12
			all.append([Vector2(tx + 0.5, ty + 0.5), n])
	all.sort_custom(func(p, q): return p[1] > q[1] or (p[1] == q[1] and (p[0].x < q[0].x or (p[0].x == q[0].x and p[0].y < q[0].y))))
	var out := []
	for q in all:
		if not out.any(func(o): return o[0].distance_to(q[0]) < 10.0):
			out.append(q)
			if out.size() >= many:
				break
	return out


## So many of the floor's own round him at the spot (`--spot=x,y`, else the most open), `kinds` in their order, at `ring`; the rest sent away.
func crowd(kinds: Array, ring: Array, life := 40.0) -> Array:
	var at: String = M._arg("spot")
	spot = Vector2(float(at.split(",")[0]), float(at.split(",")[1])) if at != "" else Vector2(78.5, 134.0)
	h.world = spot
	h._place()
	var keep := []
	for k in kinds.size():
		var best = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and str(o.kind) == str(kinds[k]) and not keep.has(o) and not o.elite and not o.champion and o.words.is_empty():
				best = o
				break
		if best == null:
			# (a great one of the floor has a word on it: here it goes without)
			for o in M._monsters.list:
				if best == null and is_instance_valid(o) and not o.dead and str(o.kind) == str(kinds[k]) and not keep.has(o):
					best = o
					o.words = []
					o.elite = false
					o.champion = false
		if best == null:
			var c := {}
			for o in M._monsters.list:
				if is_instance_valid(o):
					c[str(o.kind)] = int(c.get(str(o.kind), 0)) + 1
			print("HEROESFIRST none of ", kinds[k], " in ", c)
			continue
		best.world = M._free_near(spot + ring[k])
		best.max_life = life
		best.life = life
		best._place()
		keep.append(best)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not keep.has(o):
			M._monsters.list.erase(o)
			o.queue_free()
	if M.sight != null:
		M.sight.see_all()
	return keep


func walk(way: Vector2) -> void:
	h.auto_dir = way
	var T = M.get("_touch")
	if T != null and is_instance_valid(T):
		T.stick = {"active": way != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": way.x, "dy": way.y, "t0": 0, "moved": 40.0}


func shots(what: String, frames: int, each := Callable()) -> void:
	for i in frames:
		if each.is_valid():
			each.call(i)
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.save_png("%s/%s_%03d.png" % [dir, what, i])
		await M.get_tree().process_frame


func _look(what: String) -> void:
	seed(5)
	h.life = h.max_life
	match what:
		"spots":
			await M._wait(4.0)
			var n := 0
			for q in spots(5, 14):
				h.world = q[0]
				h._place()
				if M.sight != null:
					M.sight.see_all()
				await M._wait(0.6)
				print("HEROESFIRST spot %d: %s open %d" % [n, str(q[0]), q[1]])
				await shots("spot%02d" % n, 1)
				n += 1
		"stand":
			await crowd([], [])
			await M._wait(1.0)
			for s in 8:
				h._turn(Vector2.from_angle(s * PI / 4.0))
				await M._wait(0.8)
				await shots("stand%d" % s, 2)
		"scarf":
			# (he stands, runs, stops, turns about and runs back)
			await crowd([], [])
			h.world = spot - Vector2(3.0, 0.0)
			h._place()
			h._turn(Vector2(1, 0))
			await M._wait(4.0)
			await shots("scarf", 170, func(i):
				walk(Iso.to_screen(1.0, 0.0).normalized() if i >= 50 and i < 86 else (Iso.to_screen(0.0, 1.0).normalized() if i >= 120 and i < 150 else Vector2.ZERO)))
		"chain":
			var ms: Array = await crowd(["golem"], [Vector2(2.6, 0.0)], 4000.0)
			h._turn(Vector2(1, 0))
			for o in ms:
				o.freeze_immune = 0.0
			await M._wait(4.0)
			await shots("chain", 96, func(i): h.auto_attack = i < 60)
		"crowd":
			var ms: Array = await crowd(["skeleton", "skeleton", "skeleton", "skeleton", "skeleton", "golem"], [Vector2(2.6, 0.2), Vector2(2.9, -1.0), Vector2(3.0, 1.2), Vector2(4.0, 0.2), Vector2(4.2, -1.4), Vector2(5.0, 1.0)], 14.0)
			h._turn(Vector2(1, 0))
			await shots("crowd", 110, func(i):
				h.life = h.max_life
				h.auto_attack = i % 6 == 0)
	print("HEROESFIRST look done")
