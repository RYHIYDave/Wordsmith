## THE RANGER PAINTED ANEW, BESIDE TODAY'S (--only=rangeranew --cls=ranger; hero.gd RANGER_ANEW): on floor 1 and on a light floor
## (6; `--light=<place>` another), set down before the biggest crowd of it, he stands and then shoots; at each moment the game is
## held still and pictured twice, in today's pictures and in the new ones, nothing else changed.
##   <dir>/<floor>_<stand|shot>_<today|new>.png     RANGERANEW <what>: OK or WRONG
extends RefCounted

const Baked := preload("res://scripts/baked_hero.gd")
const Hold := preload("res://scripts/check_ranger_run.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var wrong := 0


func _crowd() -> Array:
	var ms: Array = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.boss and not o.dead and not bool(o.get("elite")) and not bool(o.get("champion")))
	var best: Array = []
	for m in ms:
		var near: Array = ms.filter(func(o): return o.world.distance_to(m.world) < 5.0)
		if near.size() > best.size():
			best = near
	return best


func _both(name: String, dir: String) -> void:
	M.get_tree().paused = true
	var was = h.art
	var side: int = h._side
	var tails := {}
	for who in ["today", "new"]:
		h.art = Baked.new("res://assets/heroes", "ranger" if who == "today" else "ranger_anew", "dungeon")
		h._show()
		var tex: AtlasTexture = h._sprite.texture
		var path: String = tex.atlas.resource_path
		tails[who] = path.get_file()
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/%s_%s.png" % [dir, name, who])
	h.art = was
	M.get_tree().paused = false
	var ok: bool = str(tails["new"]).begins_with("ranger_anew") and not str(tails["today"]).begins_with("ranger_anew")
	if not ok:
		wrong += 1
	print("RANGERANEW %s: %s (side %s; %s, %s; his feet at %s)" % [name, "OK" if ok else "WRONG", Baked.SIDES[side], tails["today"], tails["new"], str(h.get_global_transform_with_canvas().origin)])


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	# (no HOW TO PLAY over the pictures)
	M.loot.taught = true
	h.walked = 9999.0
	var light := "floor6"
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--light="):
			light = a.split("=", true, 1)[1]
	for place in ["floor1", light]:
		if M.place != place:
			M.go_to(place, "start")
			await M._wait(3.0)
		var crowd := _crowd()
		if crowd.is_empty():
			print("RANGERANEW %s: WRONG no crowd" % place)
			wrong += 1
			continue
		var c := Vector2.ZERO
		for m in crowd:
			c += m.world / crowd.size()
		# (the rest of the floor's monsters away; these held where they stand, awake)
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and not o.boss and not crowd.has(o):
				M._monsters.list.erase(o)
				o.queue_free()
		# (up the screen from them and a little to their left, so that he faces the eye and they stand before him and beside)
		var best := c
		var far := -1.0
		for k in 32:
			var off := Vector2.UP.rotated((k % 8 - 5) * PI / 14.0)
			var p: Vector2 = c + Iso.screen_dir_to_world(off).normalized() * (2.6 + 0.5 * (k / 8))
			if not M.map.walkable(floori(p.x), floori(p.y)) or not M.map.walkable(floori(p.x + 0.6), floori(p.y + 0.6)):
				continue
			# (nothing of the floor's standing in front of him)
			if M._monsters.map.props.any(func(pr): return p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 2.2):
				continue
			var d := 1e9
			for m in crowd:
				d = minf(d, m.world.distance_to(p))
			d = minf(d, 2.4) - 0.02 * k
			if d > far:
				far = d
				best = p
		h.world = best
		h.face = (c - best).normalized()
		h._place()
		for m in crowd:
			Hold._still(m)
		h.life = h.max_life
		for k in 210:
			await M.get_tree().process_frame
			h.face = (c - best).normalized()
			for m in crowd:
				Hold._still(m)
		await _both(place + "_stand", dir)
		h.auto_attack = true
		for k in 30:
			await M.get_tree().process_frame
			h.auto_attack = true
			var pic: Array = h.kit.picture(h._side) if h.kit != null else []
			if pic.size() > 1 and int(pic[0]) in [14, 15, 16, 17, 18] and int(pic[1]) >= 7:
				break
		await _both(place + "_shot", dir)
	print("RANGERANEW done, %d wrong" % wrong)
