## THE TOWN PAINTED ANEW, LOOKED AT (`--only=townanew --shots=<dir> --phone=1266x585 --touch=1`, with `--townanew=1` the new one, without it today's):
##   (no --part)      from where the page shows it, the ring lit, the hero at (12.9, 11.8), without the buttons, names, signs: town_today.png or town_new.png
##   --part=states    every state of the town, each a picture: the ring dark, given, running round, flaring, burning; the gate barred, its bar coming off, off,
##                    rising, up; the stairs fallen in; the hatch, the cage coming up, landed; the waypoint asleep and awake; the morning
##   --part=lives     sixteen moments, a second apart, of what lives in it, cut out and laid side by side: lives.png
##   --part=folk      each of the four, ten pictures a row: his business; the hero comes, goes round him, goes; he has bought: folk_<who>.png
##   --part=edges     the grounds, as the phone shows them from the hall's edges
##   --part=film      the film's walk (check_town_film.gd, tools/town_film.sh)
##   --part=cost      draw calls, picture memory, the time a frame takes, standing at five places
extends RefCounted

var _m
var _h
var _dir := ""
var _tag := ""


func run(M, hero, dir: String) -> void:
	_m = M
	_h = hero
	_dir = dir
	M.loot.taught = true
	M.loot.quest_given = true
	M.loot.ring_lit = true
	if M._arg("town") != "" and M._arg("part") != "film":
		await load("res://scripts/check_towns_look.gd").new().run(M, hero, dir)
		return
	if M._arg("part") == "film":
		if M._arg("town") == "camp":
			await load("res://scripts/check_town_film.gd").new().camp(M, hero, dir)
		elif M._arg("town") == "rim":
			await load("res://scripts/check_town_film.gd").new().rim(M, hero, dir)
		else:
			await load("res://scripts/check_town_film.gd").new().film(M, hero, dir)
		return
	await M.go_to("town", "gate")
	_tag = "new" if M.town.anew != null else "today"
	await _put(Vector2(12.9, 11.8), 2.0)
	match M._arg("part"):
		"states":
			await _states()
		"lives":
			await _lives()
		"cost":
			await _cost()
		"folk":
			await _folk()
		"edges":
			# (the hall with its grounds from the four edges one can walk to, and from the page's own place; `--morning=1` by day)
			if M._arg("morning") == "1":
				M.loot.morning = true
				M.way_depth = 3
				await _again()
			for q in {"back": Vector2(7.5, 6.6), "right": Vector2(21.4, 7.6), "left": Vector2(7.5, 19.4), "front": Vector2(21.0, 19.3), "middle": Vector2(12.9, 11.8), "gate": Vector2(14.5, 7.0)}.values():
				await _put(q, 1.2)
				await _shot("edge_%d_%d" % [int(q.x), int(q.y)])
		"morning":
			M.loot.morning = true
			M.way_depth = 3
			await _again()
			await _put(Vector2(12.9, 11.8), 1.0)
			await _shot("morning")
		_:
			await _shot("town_%s" % _tag)
	print("TOWNANEW DONE (%s)" % _tag)


func _bare() -> void:
	for n in _m.get_children():
		if n is CanvasLayer:
			n.visible = false
	if _m.town._names != null:
		_m.town._names.visible = false
	# (the task's sign over a giver's head, the thumb's ring)
	if _m.quest610 != null and _m.quest610._marks != null:
		_m.quest610._marks.modulate.a = 0.0
	if _m._touch != null:
		_m._touch.modulate.a = 0.0


func _put(at: Vector2, secs := 0.4) -> void:
	_h.world = at
	_h.home = at
	_h.face = Vector2(0.7071, 0.7071)
	_h._place()
	await _m._wait(secs)


func _shot(name: String) -> void:
	_bare()
	await _m.get_tree().process_frame
	await RenderingServer.frame_post_draw
	_m.get_viewport().get_texture().get_image().save_png(_dir + "/" + name + ".png")


func _again(how := "gate") -> void:
	await _m.go_to("town", how)


func _states() -> void:
	var T = _m.town
	# the ring
	_m.loot.ring_lit = false
	await _m._wait(0.2)
	await _shot("s01_ring_dark")
	T.given_at = T._t
	for s in [["s02_stone_flies", 0.9], ["s03_slab_catches", 2.7], ["s04_runs_round", 3.5], ["s05_flares", 4.25]]:
		while T._t - T.given_at < float(s[1]):
			await _m.get_tree().process_frame
		await _shot(s[0])
	_m.loot.ring_lit = true
	T.given_at = -1.0
	await _m._wait(0.6)
	await _shot("s06_ring_burns")
	# the gate
	await _put(Vector2(14.5, 10.4))
	await _shot("s07_gate_barred")
	T.unbar = 0.0
	for s in [["s08_bar_goes", 1.0], ["s09_bar_falls", 1.4]]:
		while T.unbar != null and T.unbar < float(s[1]):
			await _m.get_tree().process_frame
		await _shot(s[0])
	while T.unbar != null:
		await _m.get_tree().process_frame
	await _m._wait(0.45)
	await _shot("s10_gate_rising")
	await _m._wait(1.5)
	await _shot("s11_gate_up")
	# the waypoint, asleep as he comes in and awake once he has been by
	var deep: int = _m.way_depth
	_m.way_depth = maxi(3, deep)
	await _put(Vector2(9.5, 9.4), 1.2)
	await _shot("s12_waypoint")
	_m.way_depth = deep
	# the corner: the hatch, the cage's way up, the cage
	_m.loot.quest_given = true
	var C = T.cage
	await _put(Vector2(17.5, 16.0))
	C.show_before()
	await _shot("s13_hatch")
	C.play(null)
	for s in [["s14_hatch_open", 40], ["s15_cage_comes", 60], ["s16_cage_lands", 72]]:
		while C.state == "rising" and C.frame < int(s[1]):
			await _m.get_tree().process_frame
		await _shot(s[0])
	while C.state == "rising":
		await _m.get_tree().process_frame
	await _shot("s17_cage")
	if T.anew != null:
		T.anew.show_stairs(true)
		await _put(Vector2(13.0, 15.6))
		await _shot("s18_stairs_fallen")
	# the morning
	_m.loot.morning = true
	await _again()
	await _put(Vector2(12.9, 11.8), 1.0)
	await _shot("s19_morning")


func _lives() -> void:
	var big := Image.create(1266 * 2, 1160, false, Image.FORMAT_RGBA8)
	var A = _m.town.anew
	if A != null:
		A._stir = 1.0
		A._horse["next"] = 0.5
		A._sleep[2]["next"] = 3.0
	for i in 16:
		_bare()
		await RenderingServer.frame_post_draw
		var p: Image = _m.get_viewport().get_texture().get_image()
		p.convert(Image.FORMAT_RGBA8)
		big.blit_rect(p, Rect2i(60, 90, 316, 290), Vector2i((i % 8) * 316, (i / 8) * 290))
		big.blit_rect(p, Rect2i(870, 170, 316, 290), Vector2i((i % 8) * 316, (i / 8) * 290 + 580))
		await _m._wait(0.4)
	big.save_png(_dir + "/lives.png")


func _cost() -> void:
	for at in [Vector2(12.9, 11.8), Vector2(18.5, 9.0), Vector2(17.5, 15.5), Vector2(9.5, 17.6), Vector2(14.5, 8.0)]:
		await _put(at, 1.0)
		var t0 := Time.get_ticks_usec()
		for i in 60:
			await _m.get_tree().process_frame
		print("TOWNANEW cost %s at %s: draw calls %d, textures %.1f MB, %.1f ms a frame here, script %.2f ms" % [_tag, at, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TEXTURE_MEM_USED) / 1048576.0, (Time.get_ticks_usec() - t0) / 60000.0, Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0])
	if _m.town.anew != null:
		print("TOWNANEW " + _m.town.anew.held())


## Ten pictures a row of one of them, cut out of the phone's own picture.
func _folk() -> void:
	var T = _m.town
	for q in [["armourer", Vector2(19.5, 7.5), 34], ["mystic", Vector2(19.5, 12.5), 28], ["wordsmith", Vector2(9.5, 14.5), 25], ["stranger", Vector2(6.5, 7.5), 16]]:
		if _m._arg("who") != "" and _m._arg("who") != q[0]:
			continue
		var w: Dictionary = T.folk._who[q[0]]
		var at: Vector2 = q[1]
		var big := Image.create(1400, 160 * 7, false, Image.FORMAT_RGBA8)
		var n := 0
		# (the mystic's far spot is not the stairs' top step)
		var far: Vector2 = at + {"mystic": Vector2(-5.0, 1.5), "stranger": Vector2(4.0, 4.0)}.get(q[0], Vector2(-5.0, 5.0))
		await _put(far, 0.5)
		if q[0] != "stranger":
			T.folk._go(w, "act")
			for i in 30:
				await _until(w, i * w["lists"]["act"].size() / 30)
				await _cut(big, at, n)
				n += 1
		# (he comes from the side, goes round, comes right up, buys, goes)
		var way: Array = [Vector2(-3.2, 1.4), Vector2(-1.6, 2.7), Vector2(0.2, 3.0), Vector2(2.2, 2.6), Vector2(0.4, 1.3), Vector2(1.3, 0.3), Vector2(0.3, -1.3), Vector2(-1.3, 0.2), Vector2(0.0, 1.35)]
		for i in way.size():
			await _put(at + way[i], 0.75)
			await _cut(big, at, n)
			n += 1
		w["thank"] = true
		for i in 6:
			await _m._wait(0.22)
			await _cut(big, at, n)
			n += 1
		await _put(far, 0.6)
		for i in 5:
			await _cut(big, at, n)
			n += 1
			await _m._wait(0.3)
		big.save_png(_dir + "/folk_%s.png" % q[0])


func _until(w: Dictionary, f: int) -> void:
	for i in 40:
		if w["list"] != "act" or w["f"] >= f:
			return
		await _m.get_tree().process_frame


func _cut(big: Image, at: Vector2, n: int) -> void:
	_bare()
	await RenderingServer.frame_post_draw
	var p: Image = _m.get_viewport().get_texture().get_image()
	p.convert(Image.FORMAT_RGBA8)
	var o: Vector2 = _m.get_viewport().get_canvas_transform() * preload("res://scripts/iso.gd").to_screen(at.x, at.y)
	big.blit_rect(p, Rect2i(int(o.x) - 70, int(o.y) - 118, 140, 160), Vector2i(n % 10 * 140, n / 10 * 160))
