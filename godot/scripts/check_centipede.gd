## THE GIANT CENTIPEDE ON FLOOR 7, CHECKED IN THE GAME (--only=centipede; act1/crawler.gd; src/art/jungle_centipede.ts). At the phone's size:
##   ITS PICTURES: every one there is drawn from them, from four sides, every list on each of them as long as made.
##   A FIGHT: the hero (unhurt) fights three of them where they come up over the lip; every frame of them shown with its picture, none missing; every one of their lists shown; in their bite they stay
##     where they stand; their hold's haul carries them back the way they drag him, 1.6 tiles (where the floor lets them); drawn over him while they bite him; at the end they die, lie, and fade.
##   `--what=colours`: three of them round the hero, in each of the three colourings for the mountain (colours_<a, b, c>.png, ground.json: the floor's own colour), for tools/jungle_centipede_colours.py.
##   `--film=1`: every frame of the fight pictured (`film/NNNN.png`, 30 a second with --fixed-fps 30), for a film.
extends RefCounted

const Crawler := preload("res://scripts/act1/crawler.gd")

var M
var h
var n := 0
var bad: Array = []
## (its lists as made, frames each: src/art/troll_way_clips.ts centipede)
const LISTS := {"idle": 64, "walk": 16, "attack": 40, "leap": 40, "leapStay": 40, "climb": 40, "reel": 13, "reel2": 13, "spawn": 33, "die": 28, "die2": 28}
## (how long a body lies before it is gone: monster.gd BODY_LIES)
const LIES := 30.0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print(("  ok  " if ok else "  NO  ") + what)


func _shot(path: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(path)


func _crawlers() -> Array:
	var out: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "crawler" and not m.dead:
			out.append(m)
	return out


## Floor 7.
func _floor7() -> Array:
	await M.go_to("town", "down")
	await M._wait(0.5)
	await M.go_to("floor7", "down")
	await M._wait(1.0)
	return _crawlers()


func _colours(dir: String) -> void:
	var cs := await _floor7()
	var L = M._monsters
	var by: Array = [["idle", 0.4, Vector2(-2.4, 0.6)], ["attack", 13.0 / 30.0, Vector2(0.7, -2.5)], ["walk", 0.2, Vector2(2.6, 1.1)]]
	# (a level place with room for them all, nothing standing about)
	var most := -1
	for m in cs:
		for q in 25:
			var p: Vector2 = m.world + Vector2(q % 5 - 2, q / 5 - 2) * 1.6
			var free := 0
			for y in range(-4, 5):
				for x in range(-4, 5):
					free += 1 if L.clear(p.x + x, p.y + y, 0.45) else 0
			if L.clear(p.x, p.y, 0.45) and by.all(func(b): return L.clear(p.x + b[2].x, p.y + b[2].y, 0.6)) and free > most:
				most = free
				h.world = p
	L.set_process(false)
	h.unhurt = true
	h.face = Vector2(0, 1)
	h._place()
	for m in L.list.duplicate():
		if is_instance_valid(m) and not cs.slice(0, 3).has(m):
			L.take_off(m)
	await M._wait(4.5)
	M._hud.visible = false
	for k in 3:
		var m = cs[k]
		m.h2.a1["hid"] = 0
		m.h2.act = null
		m.world = h.world + by[k][2]
		m.face = -(by[k][2] as Vector2).normalized()
		m.state = "chase"
		m.struck_t = 99.0
		m._set_list(by[k][0], true)
		m._anim_t = by[k][1]
	for n_ in ["a", "b", "c"]:
		Crawler.Look.MOUNTAIN = n_
		for m in cs.slice(0, 3):
			m._sprite.material = null
			m._place()
			m._show()
		for i in 4:
			await M.get_tree().process_frame
		await _shot("%s/colours_%s.png" % [dir, n_])
	for m in cs.slice(0, 3):
		m._sprite.visible = false
	h.visible = false
	await M.get_tree().process_frame
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var all: Array = []
	for y in range(-60, 61, 6):
		for x in range(-110, 111, 6):
			all.append(img.get_pixel(img.get_width() / 2 + x, img.get_height() / 2 + y))
	all.sort_custom(func(a, b): return a.get_luminance() < b.get_luminance())
	var g: Color = all[all.size() / 2]
	FileAccess.open(dir + "/ground.json", FileAccess.WRITE).store_string(JSON.stringify([g.r8, g.g8, g.b8]))
	print("COLOURS DONE")


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 999.0
	M.way_depth = maxi(M.way_depth, 7)
	if M._arg("what") == "colours":
		await _colours(dir)
		return
	var film: bool = M._arg("film") == "1"
	var cs := await _floor7()
	_line(not cs.is_empty() and cs.all(func(m): return m.art.name == Crawler.DRAWN and m.art.sides == 4), "%d of them on floor 7, drawn from the giant centipede's figure, painted from four sides" % cs.size())
	if cs.is_empty():
		return
	var art = cs[0].art
	var lists_ok := true
	var said := []
	for l in LISTS:
		for v in 4:
			if art.count(v, l) != LISTS[l]:
				lists_ok = false
				said.append("%s side %d: %d frames" % [l, v, art.count(v, l)])
	_line(lists_ok, "every list on each of its four sides, as long as made%s" % ("" if lists_ok else ": " + str(said)))
	# A FIGHT: three of them, the nearest together, where they wait at the lip; everything else out of the way
	var best = cs[0]
	var most := -1
	# (one waiting under the lip, if there is one, so that its climb is seen)
	var under := cs.filter(func(m): return int(m.h2.a1.get("hid", 0)) == 1)
	for m in (under if not under.is_empty() else cs):
		var k := 0
		for o in cs:
			if o != m and o.world.distance_to(m.world) < 5.0:
				k += 1
		if k > most:
			most = k
			best = m
	cs.sort_custom(func(a, b): return a.world.distance_to(best.world) < b.world.distance_to(best.world))
	var foes: Array = cs.slice(0, 3)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not foes.has(m):
			m.visible = false
			m.queue_free()
	M._monsters.list.clear()
	for m in foes:
		M._monsters.list.append(m)
		m.max_life = 100000.0
		m.life = 100000.0
	# (the hero on the road, two tiles in from the lip the first of them waits at)
	var inward := Vector2(best.h2.a1["ix"], best.h2.a1["iy"]) if int(best.h2.a1.get("hid", 0)) != 0 else Vector2(-0.7071, -0.7071)
	h.world = M._free_near(best.world + inward * 2.2)
	h.face = -inward
	M.sight.see_all()
	var hidden := foes.filter(func(m): return int(m.h2.a1.get("hid", 0)) == 1).size()
	print("  the fight: %d of them, %d waiting under the lip; the hero at %s" % [foes.size(), hidden, h.world])
	if film:
		DirAccess.make_dir_recursive_absolute(dir + "/film")
	var missing := 0
	var lists := {}
	var acts := {}
	var backs: Array = []
	var hauls: Array = []
	var stays: Array = []
	var overs := 0
	var was := {}
	var frame := 0
	var t := 0.0
	var swing := 0.0
	var dying := 14.0
	while t < dying + 6.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		swing -= dt
		var alive := foes.filter(func(m): return is_instance_valid(m) and not m.dead)
		# (the hero fights: he turns on the nearest of them and strikes, as fast as he strikes)
		if not alive.is_empty() and swing <= 0.0 and h._act == "":
			alive.sort_custom(func(a, b): return a.world.distance_to(h.world) < b.world.distance_to(h.world))
			if alive[0].world.distance_to(h.world) < 2.2 and alive[0].visible and int(alive[0].h2.a1.get("hid", 0)) == 0:
				h._turn((alive[0].world - h.world).normalized())
				h._begin_strike()
				swing = 1.0 / h.rate() + 0.15
		# (at the end, they die)
		if t >= dying and t - dt < dying:
			for m in alive:
				m.life = 1.0
				m.damage(10.0)
		for m in foes:
			if not is_instance_valid(m):
				continue
			# (its pictures in: until they have come in, as he comes near, the game holds it unseen a few frames: monster.gd _show)
			if m.visible and m._sprite != null and m._sprite.visible and m._sprite.texture == null and not (m.art.near and not m.art.whole()):
				missing += 1
				if missing <= 5:
					print("  (no picture: %s, %.2f s in, %s %s, hid %d)" % [m.name, t, m._list, m._anim_t, int(m.h2.a1.get("hid", 0))])
			lists[m._list] = true
			var a = m.h2.act
			if a != null:
				var id: String = m.h2.acts()[int(a["i"])]["id"]
				acts[id] = true
				if (id == "crawler:swipe" or id == "crawler:leap") and not was.has(m):
					was[m] = {"at": m.world, "act": a, "id": id, "stay": int(m.h2.a1.get("stay", 0))}
				if was.has(m) and is_same(a, was[m]["act"]):
					was[m]["went"] = float(m.h2.a1.get("went", 0.0))
				if m.h2.over(m) > 0.0:
					overs += 1
			if was.has(m) and (a == null or not is_same(a, was[m]["act"])):
				var w: Dictionary = was[m]
				# (how far it went back by its own move, the fight's jostling apart)
				var went: float = float(w.get("went", 0.0))
				if w["stay"] != 0:
					stays.append(went)
				else:
					(backs if w["id"] == "crawler:swipe" else hauls).append(went)
				was.erase(m)
			# (dead a while: lying, then faded; its time on the floor shortened for the film)
			if m.dead and m._dead_for > 2.5 and m._dead_for < LIES - 2.0:
				m._dead_for = LIES - 2.0
		if film:
			await _shot("%s/film/%04d.png" % [dir, frame])
		frame += 1
	_line(missing == 0, "in the fight: no frame of them shown without its picture (%d missing)" % missing)
	var want := ["idle", "walk", "attack", "reel", "die", "leap", "climb"]
	var seen := want.filter(func(l): return lists.has(l))
	_line(seen.size() == want.size(), "in the fight: their lists shown: %s (of %s)" % [seen, want])
	_line(acts.has("crawler:swipe"), "in the fight: their moves made: %s" % [acts.keys()])
	# (all of it where the floor lets it go back; where it does not, its pictures that stay where it is)
	_line(not backs.is_empty() and backs.all(func(b): return absf(b) < 0.001), "in their bite they stay where they stand (%d of them)" % backs.size())
	_line(hauls.all(func(b): return absf(b - 1.6) < 0.02),
		"their leap's haul back: the way they drag him, all of 1.6 tiles (%s)" % ", ".join(hauls.map(func(b): return "%.2f" % b)))
	_line(stays.all(func(b): return absf(b) < 0.001),
		"where the drop or a wall is behind them: they stay where they are, %d moves (%s)" % [stays.size(), ", ".join(stays.map(func(b): return "%.2f" % b))])
	_line(overs > 0, "drawn over him while they bite him (%d frames)" % overs)
	for m in foes:
		if is_instance_valid(m):
			print("  (at the end: dead %s, %.1f s, alpha %.2f, life %.1f)" % [m.dead, m._dead_for, m.modulate.a, m.life])
	var gone := foes.filter(func(m): return not is_instance_valid(m) or (m.dead and m.modulate.a < 0.05))
	_line(gone.size() == foes.size(), "at the end: they died and faded (%d of %d)" % [gone.size(), foes.size()])
	h.unhurt = false
	print("CENTIPEDE: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
