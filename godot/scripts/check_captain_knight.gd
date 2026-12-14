## THE KNIGHT ASLEEP IN THE KNIGHT-CAPTAIN (act3/quest1620.gd _clear_post, the launch audit's find, 14 Dec 2026): floor 19 laid
## again and again (its two versions come at random), and on each laying with his post: what was moved off it and to where, no
## monster left within POST_CLEAR of it, the one moved on floor and asleep still, its bar over its own head, not at his feet; then
## the barracks knights still standing down at his word (his voice brought: captain_used). A picture close on him, at the phone's size.
##   --only=captainknight --shots=<dir>      prints "CAPTAIN KNIGHT: ..." and right / wrong.
extends RefCounted

var M
var h
var right := 0
var wrong := 0


func _line(ok: bool, what: String) -> void:
	if ok:
		right += 1
	else:
		wrong += 1
	print("CAPTAIN KNIGHT %s: %s" % ["right" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


## (for the pictures only: every monster kept asleep where it lies, the hero beside them)
func _sleep_all(secs: float) -> void:
	var t := 0.0
	while t < secs:
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead:
				m.state = "sleep"
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.level = 40
	M.loot.taught = true
	M.way_depth = maxi(M.way_depth, 19)
	var Q = M.quest1620
	var with_post := 0
	var moved_any := false
	var shot := false
	for i in 6:
		await M.go_to("floor19", "down")
		h.walked = 50.0
		# (the pack kept asleep where it was laid from the first moment)
		await _sleep_all(1.0)
		if Q.captain == null:
			print("CAPTAIN KNIGHT: laying %d: no barracks, no captain" % i)
			continue
		with_post += 1
		var c: Vector2 = Q.captain
		var near := INF
		for m in M._monsters.list:
			if is_instance_valid(m) and not m.dead:
				near = minf(near, m.world.distance_to(c))
		var moved: Array = Q.post_moved
		var what := ", ".join(PackedStringArray(moved.map(func(e): return "%s %s from %s to %s" % [e[2].kind, e[2].title, e[0], e[1]])))
		_line(near > Q.POST_CLEAR, "laying %d: his post %s; the nearest monster %.2f tiles off; moved: %s" % [i, c, near, what if what != "" else "none"])
		for e in moved:
			moved_any = true
			var m = e[2]
			var p: Vector2 = m.world
			_line(M.map.walkable(floori(p.x), floori(p.y)) and M._monsters.clear(p.x, p.y, minf(m.r, 0.42)) and m.state == "sleep",
				"the one moved, %s, on floor a body fits (%s), asleep still (%s)" % [m.title, p, m.state])
		if not moved.is_empty() and not shot:
			shot = true
			if M.sight != null:
				M.sight.see_all()
			# (the pictures, the hero by him, the pack kept asleep as laid: the knight set back on his post for the first, as it lay
			# before the mend, then where the mend put it)
			# (the hero to one side, so that nothing of his covers the captain; no lesson over the names)
			h.walked = 50.0
			h.world = M._spot_near(c + Vector2(3.0, 0.0), 1.0, h.world)
			await _sleep_all(4.0)
			var m = moved[0][2]
			var put: Vector2 = m.world
			m.world = moved[0][0]
			m._place()
			await _sleep_all(0.5)
			await M._snap(dir.path_join("captain_knight_before.png"))
			m.world = put
			m._place()
			await _sleep_all(0.5)
			await M._snap(dir.path_join("captain_knight_after.png"))
			var ov: Vector2 = m.get_global_transform_with_canvas().origin
			var cs: Vector2 = Q._captain_node.get_global_transform_with_canvas().origin
			_line(m._shows_over() and ov.distance_to(cs) > 20.0, "moved off him on the screen: its place %s, %.0f px from his; its name and bar drawn over it (%s)" % [ov, ov.distance_to(cs), m._shows_over()])
			# (his voice brought: the barracks knights stand down, the one moved among them)
			var knights0: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == "kknight").size()
			var asleep: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == "kknight" and o.state == "sleep").size()
			Q.captain_jar = "got"
			h.world = M._spot_near(c, 1.2, h.world)
			Q.captain_used()
			await _run(1.0)
			var knights: int = M._monsters.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == "kknight").size()
			_line(knights0 > 0 and knights == 0, "the barracks knights before his word %d (asleep %d), after it %d; the one moved gone with them %s" % [knights0, asleep, knights, not is_instance_valid(m) or m.dead])
			Q.captain_jar = ""
	_line(with_post > 0 and moved_any, "layings with his post %d of 6; one moved off it on some %s" % [with_post, moved_any])
	print("CAPTAIN KNIGHT: right %d / wrong %d" % [right, wrong])
