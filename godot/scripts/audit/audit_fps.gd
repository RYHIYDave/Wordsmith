## AUDIT ONLY: does the game's speed depend on the frame rate? Run the same scene under --fixed-fps 30, 60 and 120 and compare.
## `--only=audit_fps --cls=<c>`. Floor 1 laid again from a fixed number; then
##   WALK   1.5 s of game time walking one way: how far.
##   FIGHT  one monster set beside him, made unkillable, 20 s of game time: his quick attack and hold held down; damage he deals a
##          second, damage he takes a second (his life filled each frame), how many moves he and it begin, how many fx nodes alive.
##   CHASE  the monster put 6 tiles off, he stands: how far it comes in 1.5 s.
## Lines: FPSAUDIT <key> <value>.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
var M
var h


func _gt() -> float:
	return M.get_process_delta_time()


func _frames_for(sec: float, each: Callable) -> void:
	var t := 0.0
	while t < sec:
		await M.get_tree().process_frame
		var dt: float = _gt()
		t += dt
		each.call(dt)


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	seed(4242)
	M.visit_next = 777
	await M.go_to("floor1", "stairs")
	await M._wait(1.0)
	h.unhurt = true
	var fps := Engine.get_frames_per_second()
	print("FPSAUDIT max_fps %d physics_ticks %d fixed_delta %.5f" % [Engine.max_fps, Engine.physics_ticks_per_second, M.get_process_delta_time()])
	# WALK
	var w0: Vector2 = h.world
	h.auto_dir = Iso.to_screen(1.0, 0.0).normalized()
	await _frames_for(1.5, func(_dt): pass)
	h.auto_dir = Vector2.ZERO
	print("FPSAUDIT walk_tiles_per_s %.3f" % (h.world.distance_to(w0) / 1.5))
	await M._wait(0.5)
	# the nearest monster
	var m = null
	var bd := INF
	var want := OS.get_environment("WS_FPS_MON") if OS.has_environment("WS_FPS_MON") else "Skeleton"
	for x in M._monsters.list:
		if is_instance_valid(x) and not x.dead and not x.boss and str(x.def.get("name", "")) == want and h.world.distance_to(x.world) < bd:
			bd = h.world.distance_to(x.world)
			m = x
	if m == null:
		print("FPSAUDIT no monster")
		return
	print("FPSAUDIT monster %s" % m.def.get("name", m.kind))
	# CHASE first (it woken by being near)
	var dir := Vector2(1, 0)
	for cand in [Vector2(1, 0), Vector2(0, 1), Vector2(-1, 0), Vector2(0, -1)]:
		var ok := true
		for i in range(1, 7):
			var q: Vector2 = h.world + cand * float(i)
			if not M.map.walkable(floori(q.x), floori(q.y)):
				ok = false
		if ok:
			dir = cand
			break
	m.world = h.world + dir * 1.2
	m.state = "chase"
	m.max_life = 1e9
	m.life = 1e9
	var dealt := [0.0]
	var hits := [0]
	var taken := [0.0]
	var h_acts := [0]
	var m_acts := [0]
	var last_act := [h._act]
	var last_state := [m.state]
	var fx_sum := [0.0, 0]
	h.unhurt = false
	h.auto_attack = true
	h.auto_whirl = true
	h.life = h.max_life
	var t_f := [0.0]
	await _frames_for(20.0, func(dt):
		if m.life < 1e9:
			dealt[0] += 1e9 - m.life
			hits[0] += 1
			m.life = 1e9
		if h.life < h.max_life:
			taken[0] += h.max_life - h.life
			h.life = h.max_life
		var to: Vector2 = m.world - h.world
		if to.length() > 0.01:
			h._turn(to.normalized())
		if h._act != last_act[0]:
			if h._act != "" and h._act != "walk" and h._act != "idle":
				h_acts[0] += 1
			last_act[0] = h._act
		if m.state != last_state[0]:
			if m.state == "windup":
				m_acts[0] += 1
			last_state[0] = m.state
		fx_sum[0] += M.fx.get_child_count()
		fx_sum[1] += 1)
	h.auto_attack = false
	h.auto_whirl = false
	h.unhurt = true
	print("FPSAUDIT dealt_per_s %.2f" % (dealt[0] / 20.0))
	print("FPSAUDIT frames_with_damage_per_s %.2f" % (hits[0] / 20.0))
	print("FPSAUDIT taken_per_s %.3f" % (taken[0] / 20.0))
	print("FPSAUDIT hero_moves_begun %d" % h_acts[0])
	print("FPSAUDIT monster_windups %d" % m_acts[0])
	print("FPSAUDIT fx_children_avg %.1f" % (fx_sum[0] / maxf(1.0, fx_sum[1])))
	# CHASE
	await M._wait(1.0)
	m.world = h.world + dir * 6.0
	m.state = "chase"
	var c0: Vector2 = m.world
	var p := [0.0]
	var prev := [m.world]
	await _frames_for(1.5, func(_dt):
		p[0] += m.world.distance_to(prev[0])
		prev[0] = m.world)
	print("FPSAUDIT monster_path_tiles_per_s %.3f closed %.3f" % [p[0] / 1.5, (6.0 - h.world.distance_to(m.world)) / 1.5])
	print("FPSAUDIT done frames %d" % Engine.get_process_frames())
