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


## THE FILM (`--film=1`, under Godot's movie writer: tools/ranger_anew_film.sh): him new (--rangeranew=1) in a fight of his own on floor 6,
## then one moment of it held still, today beside new, then a fight on floor 8. He is played by this script: he keeps his distance, runs and
## shoots, rains his Volley, rolls away and leaves his trap, and rolls plainly; nobody hurts him, and the monsters have few lives, so that the
## fight moves on.
func film(main, hero) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	h.walked = 9999.0
	for place in ["floor6", "floor8"]:
		M.go_to(place, "start")
		await M._wait(2.5)
		h.walked = 9999.0
		# (a fight in which he is seen: the great golems, those who set the ground under him alight, the named and their men away, and of every pack no more than four)
		var packs := {}
		for o in M._monsters.list.duplicate():
			if not is_instance_valid(o) or o.boss:
				continue
			var n: int = packs.get(o.pack_id, 0) + 1
			packs[o.pack_id] = n
			if n > 4 or bool(o.elite) or bool(o.champion) or str(o.kind) in ["qgolem", "firepot", "minifm", "chanter", "cultist", "priest", "devil"]:
				M._monsters.list.erase(o)
				o.queue_free()
		_to_crowd()
		await M._wait(0.6)
		print("FILM fight %s" % place)
		await _fight(20.0)
		if place == "floor6":
			await _beside()
	print("RANGERANEW film done")


## Down some way off the biggest crowd that is left.
func _to_crowd() -> bool:
	var crowd := _crowd()
	if crowd.is_empty():
		return false
	var c := Vector2.ZERO
	for m in crowd:
		c += m.world / crowd.size()
	# (on open ground: nothing of the floor's standing within two tiles of him, a walkable tile all round; up the screen from them, so that he
	# faces the eye)
	var at: Vector2 = M._free_near(c + Iso.screen_dir_to_world(Vector2(-1, -0.6)).normalized() * 5.0)
	for k in 60:
		var p: Vector2 = c + Iso.screen_dir_to_world(Vector2.UP.rotated((k % 12 - 6) * PI / 12.0)).normalized() * (4.0 + 0.6 * (k / 12))
		var open := true
		for d in [Vector2.ZERO, Vector2(1, 0), Vector2(-1, 0), Vector2(0, 1), Vector2(0, -1), Vector2(1, 1)]:
			if not M.map.walkable(floori(p.x + d.x), floori(p.y + d.y)):
				open = false
		if open and not M._monsters.map.props.any(func(pr): return p.distance_to(Vector2(float(pr["x"]), float(pr["y"]))) < 2.4):
			at = p
			break
	h.world = at
	h._place()
	h.face = (c - h.world).normalized()
	return true


func _foe():
	var best = null
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead and not o.boss and (best == null or o.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = o
	return best


func _fight(secs: float) -> void:
	var t := 0.0
	var next := {"volley": 2.5, "trap": 5.0, "roll": 7.5}
	var hold := 0.0
	var side := 1.0
	var way := Vector2.ZERO
	var turn := 0.0
	while t < secs:
		var dt: float = M.get_process_delta_time()
		t += dt
		turn -= dt
		hold -= dt
		h.life = h.max_life
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.boss:
				o.life = minf(o.life, 22.0)
				o.speed = minf(o.speed, 1.2)
		var foe = _foe()
		if foe == null or foe.world.distance_to(h.world) > 11.0:
			h.auto_whirl = false
			h.auto_dir = Vector2.ZERO
			if not _to_crowd():
				break
			await M._wait(0.3)
			t += 0.3
			continue
		var to: Vector2 = foe.world - h.world
		var near: float = to.length()
		var scr: Vector2 = Iso.to_screen(to.x, to.y).normalized()
		if turn <= 0.0:
			turn = 0.9
			side = -side if near > 2.5 else side
			# (off if they are close, across if they are not, now and then standing to shoot)
			way = (-scr * 0.9 + scr.orthogonal() * side * 0.45).normalized() if near < 4.5 else (scr.orthogonal() * side if fmod(t, 3.6) < 1.8 else Vector2.ZERO)
			var ahead: Vector2 = h.world + Iso.screen_dir_to_world(way).normalized() * 1.5
			if way != Vector2.ZERO and not M.map.walkable(floori(ahead.x), floori(ahead.y)):
				way = -way
		if hold > 0.0:
			h.auto_dir = Vector2.ZERO
		else:
			h.auto_dir = way
			if t > next["volley"]:
				next["volley"] = t + 5.0
				hold = 0.7
				h.auto_whirl = true
			elif t > next["trap"]:
				next["trap"] = t + 6.5
				h.auto_lunge = M._free_near(h.world - to.normalized() * 3.0)
			elif t > next["roll"]:
				next["roll"] = t + 6.5
				h.auto_roll = M._free_near(h.world + Iso.screen_dir_to_world(scr.orthogonal() * side).normalized() * 3.0)
			else:
				h.auto_attack = true
		await M.get_tree().process_frame
	h.auto_whirl = false
	h.auto_dir = Vector2.ZERO


## One moment held still: as he is drawn today at the left, painted anew at the right, three times as big, four and a half seconds.
func _beside() -> void:
	# (a moment in which he is drawing, seen from in front, nobody within two and a half tiles of him)
	h.auto_dir = Vector2.ZERO
	_to_crowd()
	h.auto_attack = true
	for k in 300:
		if k % 90 == 89:
			_to_crowd()
		await M.get_tree().process_frame
		h.life = h.max_life
		var foe = _foe()
		if foe != null and foe.world.distance_to(h.world) < 2.5:
			h.auto_attack = true
			continue
		if not (Baked.SIDES[h._side] in ["front", "toward", "frontL"]):
			h.auto_attack = true
			continue
		var pic: Array = h.kit.picture(h._side) if h.kit != null else []
		if pic.size() > 1 and int(pic[0]) in [14, 15, 16, 17, 18] and int(pic[1]) >= 6 and int(pic[1]) < 10:
			break
		# (or, if no such draw has come in two seconds, as he stands in his guard, his face to the eye)
		if k > 60 and h._list == Baked.IDLE:
			break
		h.auto_attack = k < 50
	M.get_tree().paused = true
	h._flash = 0.0
	var was = h.art
	var Tails := preload("res://scripts/tails.gd")
	var layer := CanvasLayer.new()
	layer.layer = 120
	layer.process_mode = Node.PROCESS_MODE_ALWAYS
	var size: Vector2 = M.get_viewport().get_visible_rect().size
	var got: Array = []
	for who in ["today", "new"]:
		h.art = Baked.new("res://assets/heroes", "ranger" if who == "today" else "ranger_anew", "dungeon")
		Tails.BARBS = who == "new"
		h._show()
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		got.append(M.get_viewport().get_texture().get_image())
	h.art = was
	Tails.BARBS = true
	h._show()
	M.add_child(layer)
	var at: Vector2 = h.get_global_transform_with_canvas().origin
	var real := Vector2(got[0].get_size())
	var px := real.x / size.x
	for i in 2:
		var w := int(real.x / 2.0 / 3.0)
		var hh := int(real.y / 3.0)
		var from := Vector2i(int(at.x * px - w / 2.0), int(at.y * px - hh * 0.72)).clamp(Vector2i.ZERO, Vector2i(real) - Vector2i(w, hh))
		var tex := TextureRect.new()
		tex.texture = ImageTexture.create_from_image(got[i].get_region(Rect2i(from, Vector2i(w, hh))))
		tex.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		tex.stretch_mode = TextureRect.STRETCH_SCALE
		tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		tex.position = Vector2(size.x / 2.0 * i, 0)
		tex.size = Vector2(size.x / 2.0 - (2.0 if i == 0 else 0.0), size.y)
		layer.add_child(tex)
		var l := Label.new()
		l.text = ["TODAY", "NEW"][i]
		l.position = Vector2(size.x / 2.0 * i + 18.0, 10.0)
		l.add_theme_font_size_override("font_size", int(size.y / 14.0))
		l.add_theme_color_override("font_outline_color", Color("#0e0c24"))
		l.add_theme_constant_override("outline_size", 8)
		layer.add_child(l)
	print("FILM beside")
	for k in 135:
		await M.get_tree().process_frame
	layer.queue_free()
	M.get_tree().paused = false
