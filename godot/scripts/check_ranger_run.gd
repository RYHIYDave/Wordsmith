## THE RANGER'S RUN, FILMED (--only=rangerrun --cls=ranger; main.gd's shot mode sends it here). His words, 5 Dec 2026: “I'm being
## told the ranger runs like he has to shit”. On floor 1, its monsters taken away, in the most open place of it, he runs each of
## his eight ways on the screen (and back again, to where he began), a picture every frame; beside each picture's name, where he
## stands on it (for a close crop of him). `--rangerrun=1` puts hero.gd RANGER_RUN_REDRAW on for the run, `=0` off, unset as it is.
##   RANGERRUN <frame> <x> <y> <side> <list> <frame of the list>   a line a picture (x, y: his feet on the picture, its own pixels)
extends RefCounted

var M
var h
var dir := ""
var shot := 0


## The tile with the most open floor round it within `r` (of every `stepn`th), on this floor.
func _open_spot(r: int) -> Vector2:
	var map = M._monsters.map
	var best := Vector2(map.start)
	var best_n := -1
	var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss)
	for ty in range(r, map.h - r, 2):
		for tx in range(r, map.w - r, 2):
			if not map.walkable(tx, ty):
				continue
			var far := true
			for b in bosses:
				if b.world.distance_to(Vector2(tx, ty)) < 30.0:
					far = false
			if not far:
				continue
			var n := 0
			for dy in range(-r, r + 1):
				for dx in range(-r, r + 1):
					if map.walkable(tx + dx, ty + dy):
						n += 1
			if n > best_n:
				best_n = n
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


func _snap() -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var at: Vector2 = h.get_global_transform_with_canvas().origin
	img.save_png("%s/f%04d.png" % [dir, shot])
	var pic: Array = h.kit.picture(h._side) if h.kit != null else [h._list, -1]
	print("RANGERRUN %04d %.1f %.1f %s %s %d %s %s" % [shot, at.x, at.y, h.BakedHero.SIDES[h._side], str(pic), h.walked * 1000.0, str(h.world), str(h.auto_dir)])
	shot += 1


## (on a phone's touch controls, his way is the stick's, held as a thumb holds it (touch.gd writes it over auto_dir each frame))
func _hold(way: Vector2) -> void:
	h.auto_dir = way
	var T = M.get("_touch")
	if T != null and is_instance_valid(T):
		T.stick = {"active": way != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": way.x, "dy": way.y, "t0": 0, "moved": 40.0}


func _run(way: Vector2, secs: float) -> void:
	var t := 0.0
	while t < secs:
		_hold(way)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		await _snap()
	_hold(Vector2.ZERO)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	h.unhurt = true
	await M._wait(1.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.list.erase(o)
			o.queue_free()
	h.world = _open_spot(4)
	h._place()
	await M._wait(1.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.boss:
			o.state = "sleep"
	print("RANGERRUN begin %s at %s, switch %s; pace %.2f, processing %s, alive %s, tree paused %s" % [h.cls, str(h.world), "on" if h.ranger_run_redraw() else "off", h.walk_pace(), h.is_processing(), h.alive, M.get_tree().paused])
	# (the eight ways on the screen: across, toward and away from the eye, and the four between; each out and back)
	var ways := [Vector2(1, 0), Vector2(0, 1), Vector2(1, 1).normalized(), Vector2(-1, 1).normalized()]
	for w in ways:
		await _run(w, 1.3)
		await _run(-w, 1.3)
		for k in 6:
			await M.get_tree().process_frame
	print("RANGERRUN done, %d pictures" % shot)
