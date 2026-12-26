## THE LITTLE RED BARS (monster.gd RED_BARS, crowd_bars.gd; `--only=redbars --hordes=1 --shots=<ABS dir> --phone=1266x585 --touch=1 [--barefilm=1]`):
##   `--what=rules`   one of the floor and one of a crowd: whole, no bar; struck, a bar, and still there eight seconds after; healed whole, none; dead, none; a boss, none. A line each, OK or WRONG
##   `--what=heads`   `--floors=1,9 --who=skeleton,wolf`: two of each kind, one of the floor's own and one of a crowd, all hurt, he among them: a picture, to see whose bar is not over its own head
##   `--what=cost`    a hundred of a crowd round him, all hurt: what a frame costs with their bars and without
extends RefCounted

var M
var h
var dir := ""
var wrong := 0


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	DirAccess.make_dir_recursive_absolute(dir)
	h.unhurt = true
	M.loot.taught = true
	match M._arg("what"):
		"heads": await _heads()
		"cost": await _cost()
		_: await _rules()


func _line(ok: bool, what: String) -> void:
	wrong += 0 if ok else 1
	print("REDBARS %s: %s" % ["OK" if ok else "WRONG", what])


func _open() -> Vector2:
	var most := -1
	var c := Vector2.ZERO
	for ty in range(8, M.map.h - 8, 3):
		for tx in range(8, M.map.w - 8, 3):
			var got := 0
			for dy in range(-6, 7, 2):
				for dx in range(-6, 7, 2):
					got += 1 if M.map.fits(tx + dx + 0.5, ty + dy + 0.5, 0.4) else 0
			if M.map.walkable(tx, ty) and got > most:
				most = got
				c = Vector2(tx + 0.5, ty + 0.5)
	return c


func _alone(fl: String) -> Vector2:
	await M.go_to("floor" + fl, "down")
	await M._wait(1.0)
	h = M.hero
	h.unhurt = true
	M.sight.see_all()
	var L = M._monsters
	for o in L.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			L.take_off(o)
	if L.horde != null:
		for c in L.horde.crowds:
			c["state"] = "done"
	var c := _open()
	h.world = c
	h._place()
	await M._wait(0.4)
	return c


func _own(kind: String, at: Vector2):
	var L = M._monsters
	if not L._plain.has(kind):
		var t: Dictionary = L.fresh_plain(kind)
		if t.is_empty():
			return null
		L._plain[kind] = t
	return L.call_up(kind, at, 900, Vector2(1, 0))


## (what the bar of one of the floor's own shows now)
func _shown(m) -> bool:
	return m._over.drawn and m.bar_up()


func _rules() -> void:
	var c: Vector2 = await _alone("9")
	var L = M._monsters
	var a = _own("wolf", c + Vector2(4, 0))
	var b = L.horde.one("wolf", c + Vector2(0, 4), {}, {})
	var bars = L.stands.get_node("CrowdBars")
	for m in [a, b]:
		m.max_life = 1000.0
		m.life = 1000.0
	await M._wait(0.5)
	_line(not _shown(a) and bars.drawn == 0, "whole, neither wears a bar")
	for m in [a, b]:
		m.damage(100.0) if m.has_method("damage") else m._take(100.0, "phys", false, false, [], false, false)
	await M._wait(0.4)
	_line(_shown(a) and bars.drawn == 1, "struck, both wear one (%s, %d of the crowd)" % [_shown(a), bars.drawn])
	await M._wait(8.0)
	_line(_shown(a) and bars.drawn == 1, "eight seconds after, still")
	_line(a.bar_wide() == 16.0, "a plain one's is 16 wide")
	a.elite = true
	_line(a.bar_wide() == 20.0, "one's with a name 20")
	a.elite = false
	for m in [a, b]:
		m.life = m.max_life
	await M._wait(0.3)
	_line(not _shown(a) and bars.drawn == 0, "healed whole, none")
	for m in [a, b]:
		m.life = 300.0
	await M._wait(0.3)
	for m in [a, b]:
		m._take(9999.0, "phys", false, false, [], false, false)
	for i in 3:
		await M.get_tree().process_frame
	_line(a.dead and b.dead and not a._over.drawn and bars.drawn == 0, "dead, none, three pictures after the blow")
	for m in L.list:
		if is_instance_valid(m) and m.boss:
			m.life = m.max_life * 0.5
			_line(not m.bar_up(), "%s, a boss, has none over him" % m.kind)
	print("REDBARS DONE: %d wrong" % wrong)


func _heads() -> void:
	for fl in M._arg("floors").split(","):
		var c: Vector2 = await _alone(fl)
		var L = M._monsters
		var who: Array = Array(M._arg("who").split(",")) if M._arg("who") != "" else L._defs.keys().filter(func(k): return not str(k) in ["warchief", "stag", "mistwolf"])
		var all: Array = []
		for i in who.size() * 2:
			var kind: String = who[i / 2]
			# (rows across the screen, two of a kind side by side)
			var on: Vector2 = Vector2((i % 8) - 3.5, 0) * 74.0 * 2.0 + Vector2(0, (i / 8 - 0.5) * 150.0 * 2.0 + 60.0)
			var at: Vector2 = c + preload("res://scripts/iso.gd").to_world(on / 2.0 * 1.0)
			# (the jungle's come out of its crowds and its own list: folk.gd)
			var m = L.horde.one(kind, at, {}, {}) if i % 2 == 1 or kind == "jungle_finback" else _own(kind, at)
			if m == null:
				print("REDBARS no %s" % kind)
				continue
			all.append([m, at, [Vector2(1, 0), Vector2(0, -1)][i / 2 % 2]])
		# (nothing is drawn while they stand in: many times faster without a graphics card; needs --fixed-fps, and must go if the game ever gets GPU particles)
		RenderingServer.render_loop_enabled = false
		for i in 60:
			RenderingServer.render_loop_enabled = i >= 54
			for q in all:
				if not is_instance_valid(q[0]):
					continue
				q[0]._cd = 9.0
				q[0].world = q[1]
				q[0].face = q[2]
				q[0].life = q[0].max_life * 0.6
			h.world = c + Vector2(6, 6)
			h.lean = -preload("res://scripts/iso.gd").to_screen(6, 6)
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/heads_%s.png" % [dir, fl])
		print("REDBARS heads on floor %s: %s" % [fl, who])


func _cost() -> void:
	var c: Vector2 = await _alone("9")
	var L = M._monsters
	var many := 100
	for i in many:
		var m = L.horde.one("wolf", c + Vector2.from_angle(i * 2.39996) * (1.6 + 0.55 * sqrt(i)), {}, {})
		m.max_life = 1000.0
		m.life = 400.0 + i
	await M._wait(2.0)
	var bars = L.stands.get_node_or_null("CrowdBars")
	# (turn about: with them, without them, six times, a crowd's own ups and downs even out)
	var sum := {true: [0.0, 0.0, 0], false: [0.0, 0.0, 0]}
	for turn in 12:
		var on := turn % 2 == 0
		bars.visible = on
		bars.set_process(on)
		for i in 4:
			await M.get_tree().process_frame
		for i in 40:
			var t0 := Time.get_ticks_usec()
			await M.get_tree().process_frame
			sum[on][0] += (Time.get_ticks_usec() - t0) / 1000.0
			sum[on][1] += Performance.get_monitor(Performance.RENDER_TOTAL_DRAW_CALLS_IN_FRAME)
			sum[on][2] += 1
	bars.visible = true
	bars.set_process(true)
	await M._wait(0.3)
	# (its own work alone: a hundred there, nobody hurt, and it only looks)
	var took: float = bars.took
	for m in L.list:
		if is_instance_valid(m) and m.rabble:
			m.life = m.max_life
	bars.drawn = 0
	var t1 := Time.get_ticks_usec()
	for i in 200:
		bars._process(0.016)
	var look := (Time.get_ticks_usec() - t1) / 200.0
	for m in L.list:
		if is_instance_valid(m) and m.rabble:
			m.life = m.max_life * 0.6
	print("REDBARS cost: %d hurt on the floor, %d bars drawn; a frame %.2f ms with them, %.2f without; draw calls %.1f with, %.1f without; looking who is hurt %.0f microseconds" % [L.horde.n, bars.drawn,
		sum[true][0] / sum[true][2], sum[false][0] / sum[false][2], sum[true][1] / sum[true][2], sum[false][1] / sum[false][2], look])
	print("REDBARS cost: writing the bars down %.3f ms a frame" % took)
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png(dir + "/cost.png")
