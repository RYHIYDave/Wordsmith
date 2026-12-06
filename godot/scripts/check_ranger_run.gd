## THE RANGER'S RUN, FILMED (--only=rangerrun --cls=ranger; main.gd's shot mode sends it here). His words, 5 Dec 2026: “I'm being
## told the ranger runs like he has to shit”. On floor 1, its monsters taken away, in the most open place of it, he runs each of
## his eight ways on the screen (and back again, to where he began), a picture every frame; beside each picture's name, where he
## stands on it (for a close crop of him). The new run is in every group of his (hero.gd RANGER_RUN_REDRAW, on); `--bow=<unique>` films
## him with that unique bow in his hand, in its pictures (`ranger-<skin>`).
##   RANGERRUN <frame> <x> <y> <side> [<list>, <frame of it>] <walked, thousandths of a tile> <where> <way>   a line a picture
##   (x, y: his feet on the picture, its own pixels)
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""
var shot := 0
var wrong := 0
## (`--shoot=1`: a skeleton kept, held where it stands, to shoot at on the move)
var target = null


## The tile with the most open floor round it within `r` (of every `stepn`th), on this floor.
func _open_spot(r: int) -> Vector2:
	var map = M._monsters.map
	var best := Vector2(map.start)
	var best_n := -1
	var bosses: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and o.boss)
	# (what of the floor's look stands up off it, a torch, a pillar, a wall: where each stands)
	var standing: Array = []
	if M.look != null:
		# (its lights, but the daylight let in from above: a torch's, a brazier's; on the picture, in its pixels)
		for l in M.look.data.get("lights", []):
			if str(l.get("type", "")) != "hole":
				standing.append(Iso.to_world(Vector2(float(l["x"]), float(l["y"]))))
	print("RANGERRUN %d lights of the floor's look kept away from" % standing.size())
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
			# (and clear along each of his eight ways on the screen, as far as he runs, so that he never runs into a wall; nothing of
			# the floor's standing near enough to stand in front of him)
			var at := Vector2(tx + 0.5, ty + 0.5)
			for pr in map.props:
				if at.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 6.0:
					n -= 40
			for st in standing:
				if at.distance_to(st) < 4.0:
					n -= 30
			for k in 8:
				var w: Vector2 = Iso.screen_dir_to_world(Vector2.RIGHT.rotated(k * PI / 4.0)).normalized()
				for step in range(1, 14):
					var p := at + w * (step * 0.5)
					if not map.walkable(floori(p.x), floori(p.y)) or not map.walkable(floori(p.x + 0.35), floori(p.y + 0.35)) or not map.walkable(floori(p.x - 0.35), floori(p.y - 0.35)):
						n -= 100
						break
			if n > best_n:
				best_n = n
				best = Vector2(tx + 0.5, ty + 0.5)
	return best


## A monster held where it stands, awake, doing nothing (check_heroes.gd _hold).
static func _still(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9
	m.life = maxf(m.life, 1e6)


func _snap() -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	var at: Vector2 = h.get_global_transform_with_canvas().origin
	img.save_png("%s/f%04d.png" % [dir, shot])
	var pic: Array = h.kit.picture(h._side) if h.kit != null else [h._list, -1]
	# (A WRONG FRAME: a picture asked for that his pictures have not (a list empty, or shorter than the frame asked))
	var ok: bool = pic.size() >= 2 and int(pic[1]) >= 0 and int(pic[1]) < h.art.count(h._side, int(pic[0]))
	if not ok:
		wrong += 1
	print("RANGERRUN %04d %.1f %.1f %s %s %d %s %s%s" % [shot, at.x, at.y, h.BakedHero.SIDES[h._side], str(pic), h.walked * 1000.0, str(h.world), str(h.auto_dir), "" if ok else " WRONG FRAME"])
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
	var shoot := OS.get_cmdline_user_args().has("--shoot=1")
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			if shoot and target == null:
				target = o
				continue
			M._monsters.list.erase(o)
			o.queue_free()
	h.world = _open_spot(6)
	if target != null:
		_still(target)
		target.world = h.world + Vector2(40, 40)
		target._place()
	# (`--spot=x,y`: where he runs from, given)
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--spot="):
			var xy: PackedStringArray = a.split("=", true, 1)[1].split(",")
			h.world = Vector2(float(xy[0]), float(xy[1]))
	h._place()
	await M._wait(4.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and o.boss:
			o.state = "sleep"
	# (`--bow=<unique>`: the unique bow in his hand, drawn as itself (main.gd dresses him in what he holds, each frame: hero.gd dress),
	# its pictures its own group, `ranger-<skin>` (skins.gd OF_UNIQUE: rainwalker, fan, poachersbow, fledgling, runnersbow, longshot))
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--bow="):
			var g: Dictionary = (M.loot.gear["mainhand"] as Dictionary).duplicate()
			g["rarity"] = 3
			g["unique"] = a.split("=", true, 1)[1]
			M.loot.gear["mainhand"] = g
	await M._wait(0.2)
	print("RANGERRUN begin %s at %s, pictures %s, switch %s; pace %.2f, processing %s, alive %s, tree paused %s" % [h.cls, str(h.world), h.skin if h.skin != "" else h.cls, "on" if h.RANGER_RUN_REDRAW else "off", h.walk_pace(), h.is_processing(), h.alive, M.get_tree().paused])
	# (the eight ways on the screen: across, toward and away from the eye, and the four between; each out and back)
	var ways := [Vector2(1, 0), Vector2(0, 1), Vector2(1, 1).normalized(), Vector2(-1, 1).normalized()]
	for w in ways:
		await _run(w, 1.1)
		await _run(-w, 1.1)
		for k in 6:
			await M.get_tree().process_frame
	# COMING TO A STAND: a run across, let go, and a second of him standing (his stop out of the run, then his stand)
	await _run(Vector2(1, 0), 0.8)
	print("RANGERRUN stop")
	for k in 30:
		await M.get_tree().process_frame
		await _snap()
	# SHOOTING ON THE MOVE, AND STOPPING (`--shoot=1`): the skeleton set a few tiles off; he shoots at it as he runs past it one way
	# and back, then stops, still shooting, then stands; every picture's list and frame are his pictures' own (none wrong)
	if target != null:
		var side_w: Vector2 = Iso.screen_dir_to_world(Vector2.UP).normalized()
		target.world = h.world + side_w * 4.0
		target._place()
		_still(target)
		print("RANGERRUN shoot begin, the skeleton at %s" % str(target.world))
		for w in [Vector2(1, 0), Vector2(-1, 0)]:
			var t := 0.0
			while t < 1.4:
				_hold(w)
				h.auto_attack = true
				_still(target)
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				h.life = h.max_life
				await _snap()
			_hold(Vector2.ZERO)
			print("RANGERRUN shoot stop")
			t = 0.0
			while t < 0.8:
				h.auto_attack = true
				_still(target)
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				await _snap()
			h.auto_attack = false
			t = 0.0
			while t < 1.0:
				_still(target)
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				await _snap()
		print("RANGERRUN shoot done, his shots %d" % int(h.uses[0]))
	print("RANGERRUN done, %d pictures, %d wrong frames" % [shot, wrong])
