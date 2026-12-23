## ONE FLOOR IS ONE RUN (one_floor.gd), its films and its check.
## `--only=onefloorfilm --onefloor=1|2 --floor=N --shots=<dir>`: the floor's boss struck down by the hero at his side, the waypoint
## home come, walked onto, and town: some twelve seconds, with `--write-movie`. A line FILM START / END says the frames of it, so
## that what comes before is cut off.
extends RefCounted

const Profile := preload("res://scripts/check_boss_profile.gd")
const Iso := preload("res://scripts/iso.gd")

var M
var h
var dir := ""


func _boss():
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			return m
	return null


func _frame() -> float:
	await M.get_tree().process_frame
	return M.get_process_delta_time()


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	var n := int(M._arg("floor"))
	var P = Profile.new()
	P.M = main
	P.h = hero
	P.kind = ""
	await P._trial("warrior", n)
	M.loot.quest_given = true
	var b = _boss()
	h.unhurt = true
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	h.world = M._free_near(b.world + Vector2(2.2, 2.2))
	if M.sight != null:
		M.sight.see_all()
	# (his entrance played out)
	var t := 0.0
	while t < 16.0 and (b.waits or b.state == "sleep" or (t < 6.0)):
		t += await _frame()
		h.life = h.max_life
	b.state = "sleep"
	# (floor 4: they have fought their way over before the wall that gives way, so that the film has it whole)
	if M.ways != null and is_instance_valid(M.ways) and M.ways.way_kind() == "cave":
		var c: Dictionary = M.ways._w["cave"]["spot"]
		var mid := Vector2(float(c["a"]) + 1.5, float(c["plane"])) if bool(c["alongX"]) else Vector2(float(c["plane"]), float(c["a"]) + 1.5)
		b.world = M._free_near(mid + (Vector2(-3.2, 5.2) if bool(c["alongX"]) else Vector2(5.2, -3.2)))
	h.world = M._free_near(b.world + Vector2(2.4, 1.0))
	h.face = (b.world - h.world).normalized()
	M._hud.floor_card = {}
	M._hud.card = {}
	t = 0.0
	while t < 0.6:
		t += await _frame()
		b.state = "sleep"
	print("FILM START ", Engine.get_frames_drawn())
	b.life = 1.0
	h.auto_attack = true
	M.loot.taught = true
	h.walked = 1000.0
	t = 0.0
	var struck := false
	var w = null
	var shots := 0
	while t < 16.0:
		var dt: float = await _frame()
		t += dt
		M.loot.offer = ""
		if not struck and t > 0.8:
			struck = true
			h.auto_attack = false
			if not b.dead:
				b.hurt(1e9)
		if M.home_way != null and is_instance_valid(M.home_way):
			w = M.home_way
			if w.state == "open" and w.t > (5.9 if w.mode == 2 else 1.6):
				_walk(w)
		if t >= shots * 0.5:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_jpg("%s/s%02d.jpg" % [dir, shots], 0.9)
			shots += 1
		if M.is_home(M.place):
			break
	print("ONEFLOOR FILM floor %d: %s after %.1f s; body %s, home at %s" % [n, M.place, t, M._monsters.boss_at if M._monsters != null else "-", w.at if is_instance_valid(w) else "-"])
	t = 0.0
	while t < 2.0:
		t += await _frame()
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_jpg("%s/s%02d.jpg" % [dir, shots], 0.9)
	print("FILM END ", Engine.get_frames_drawn())


var _path: Array = []
## Him walked to it as a thumb would walk him, round what is in the way.
func _walk(w) -> void:
	if w.state != "open":
		return
	h.scene_pace = 1.0
	var to: Vector2 = w.at
	if w._way == "stair":
		var s: Dictionary = M.map.stairs[M._stairs.opened]
		to = Vector2(float(s["x"]) + 0.3, float(s["y"]) + 0.62)
	if _path.is_empty():
		_path = _find(h.world, to)
		_path.append(to)
	while _path.size() > 1 and h.world.distance_to(_path[0]) < 0.45:
		_path.pop_front()
	var g: Vector2 = _path[0] - h.world
	h.auto_dir = Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()


func _find(a: Vector2, b: Vector2) -> Array:
	var g := AStarGrid2D.new()
	g.region = Rect2i(0, 0, M.map.w, M.map.h)
	g.diagonal_mode = AStarGrid2D.DIAGONAL_MODE_ONLY_IF_NO_OBSTACLES
	g.update()
	for y in M.map.h:
		for x in M.map.w:
			if not M.map.walkable(x, y):
				g.set_point_solid(Vector2i(x, y))
	var out: Array = []
	if M._stairs != null and M.home_way != null and M.home_way._way == "stair":
		# (the stairwell come at by its open end, over none of its kerbs)
		var s: Dictionary = M.map.stairs[M._stairs.opened]
		for x in range(0, 3):
			g.set_point_solid(Vector2i(int(s["x"]) + x, int(s["y"])))
			g.set_point_solid(Vector2i(int(s["x"]) + x, int(s["y"]) + 1))
		b = Vector2(float(s["x"]) - 0.6, float(s["y"]) + 0.62)
	for p in g.get_id_path(Vector2i(floori(a.x), floori(a.y)), Vector2i(floori(b.x), floori(b.y)), true):
		out.append(Vector2(p.x + 0.5, p.y + 0.5))
	if not out.is_empty():
		out.pop_front()
	return out
