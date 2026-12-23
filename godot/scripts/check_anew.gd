## THE BOSSES PAINTED AGAIN, ALL BY ONE CHECK (anew.gd): `--only=anew --floor=N --bossesanew=1 --shots=<dir> --phone=1266x585 --touch=1`
##   `--what=ails`  he stands still: plain, burning, poisoned, chilled, tinted by a word, behind raised ground; pictured, and the coloured part of each
##                  looked for outside him: a box
##   `--what=fall`  what he sends out or calls up is out as he falls (FALLS); from then the hero stands in the midst of it: what it takes of his life,
##                  who of his calling is still up, and pictures of the six seconds after
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
## floor: [act begun, seconds of play, act begun after it (-1 none), seconds till he falls]
const FALLS := {8: [2, 3.2, 0, 0.9], 11: [3, 4.5, 1, 1.6], 12: [1, 0.7, -1, 0.0], 14: [4, 3.0, 3, 1.2], 16: [2, 1.2, -1, 0.0], 17: [1, 1.0, -1, 0.0], 18: [2, 4.4, -1, 0.0], 19: [1, 4.2, -1, 0.0]}
var M
var h
var boss
var dir := ""
var bad := 0
var n := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("ANEW %s %s" % ["ok   " if ok else "WRONG", what])


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var floor_n := int(M._arg("floor"))
	seed(77)
	load("res://scripts/boss_cine.gd").BOSS_INTROS = false
	M.go_to("floor%d" % floor_n, "down")
	await _wait(1.0)
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss and Anew.ROWS.has(m.kind):
			boss = m
	for m in M._monsters.list.duplicate():
		if m != boss:
			M._monsters.list.erase(m)
			m.queue_free()
	h.max_life = 100000.0
	h.life = h.max_life
	h.world = boss.world + Vector2(3.0, 1.2)
	h._place()
	h.face = Vector2(-1, 0)
	boss.waits = false
	await _wait(2.0)
	if M._arg("what") == "fall":
		await _fall(floor_n)
	else:
		await _ails(floor_n)
	print("ANEW %s floor %d: %d checks, %d wrong" % [M._arg("what"), floor_n, n, bad])


func _wait(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _img() -> Image:
	await RenderingServer.frame_post_draw
	return M.get_viewport().get_texture().get_image()


func _crop(im: Image) -> Image:
	var c: Vector2 = M.get_viewport().get_canvas_transform() * boss.global_position
	return im.get_region(Rect2i(int(c.x) - 170, int(c.y) - 250, 340, 320).intersection(Rect2i(0, 0, im.get_width(), im.get_height())))


func _ails(f: int) -> void:
	if M.guide != null:
		M.guide.visible = false
	boss.set_process(false)
	boss.set_physics_process(false)
	for q in ["plain", "burn_t", "poison_t", "chill_t", "word", "cut_off"]:
		for k in ["burn_t", "poison_t", "chill_t"]:
			boss.set(k, 4.0 if k == q else 0.0)
		boss._show()
		if q == "cut_off":
			var o: Vector2 = boss._sprite.global_position
			Anew.clipped(boss._sprite, PackedVector2Array([o + Vector2(-90, -40), o + Vector2(0, -40), o + Vector2(90, -40), o + Vector2(90, 40), o + Vector2(0, 40), o + Vector2(-90, 40)]))
		await _wait(0.2)
		if q == "word":
			# (as the picture is drawn: the fight itself asks for no word's tint, and would take it off again)
			var lay := func() -> void: Anew.strike(boss._sprite, [Color("#ffd8e8"), 0.4])
			RenderingServer.frame_pre_draw.connect(lay)
			var struck := await _img()
			RenderingServer.frame_pre_draw.disconnect(lay)
			_crop(struck).save_png("%s/f%02d_word.png" % [dir, f])
			_line(boss._sprite.material.get_shader_parameter("struck").a > 0.3, "%s: tinted by a word, by his own look-up" % boss.kind)
			Anew.strike(boss._sprite, null)
			continue
		var over = M.fx.figures._tints.get(boss.get_instance_id())
		_crop(await _img()).save_png("%s/f%02d_%s.png" % [dir, f, q])
		if q.ends_with("_t"):
			_line(over != null and over.visible and over.material == Anew.flat() and Anew.listed(boss._sprite), "%s, %s: laid only where there is something of him" % [boss.kind, q])
		else:
			_line(Anew.listed(boss._sprite) and boss._sprite.material.get_shader_parameter("ink") != null, "%s, %s: in his own colours" % [boss.kind, q])
		Anew.clipped(boss._sprite, PackedVector2Array())
	var cut: Image = Anew.picture(boss._sprite)
	cut.save_png("%s/f%02d_own.png" % [dir, f])
	_line(cut.get_used_rect().get_area() > 400, "%s: a picture of him in his own colours, for the cull (%s)" % [boss.kind, cut.get_used_rect()])


func _fall(f: int) -> void:
	var F: Array = FALLS[f]
	var acts: Array = boss.h2.acts()
	boss.state = "chase"
	boss.seen = true
	await _wait(0.3)
	boss.h2.start_act(boss, acts, int(F[0]), h)
	await _wait(float(F[1]))
	if int(F[2]) >= 0:
		boss.h2.start_act(boss, acts, int(F[2]), h)
		await _wait(float(F[3]))
	var up: Array = M._monsters.list.filter(func(m): return is_instance_valid(m) and m != boss and not m.dead)
	var marks: Array = M._monsters.perils.list.filter(func(p): return p.get("src") == boss).map(func(p): return str(p.get("a1", p.get("kind", ""))))
	# (the Queen's copies: as many as she may have up, and seen, off to the hero's side)
	if boss.kind == "gqueen":
		while up.size() < 4:
			up.append(M._monsters.call_up("reflection", h.world, boss.pack_id, Vector2(1, 0)))
			up[-1].h2.a1["out_done"] = 1
		for i in 4:
			up[i].world = boss.world + [Vector2(2.4, -1.6), Vector2(-1.8, 2.2), Vector2(1.0, 3.6), Vector2(4.4, 0.6)][i]
		await _wait(0.5)
	print("ANEW %s: as he falls %d called up, marks out %s" % [boss.kind, up.size(), marks])
	# (what his blows may have left on the hero, put there each time)
	for k in ["burn", "poison", "bleed"]:
		h.set(k + "_t", 5.0)
		h.set(k + "_dps", 200.0)
	boss.life = 0.0
	boss._die()
	h.life = h.max_life
	h._invuln = 0.0
	# (every drop of his life counted by itself: he heals meanwhile, and the end alone would hide it)
	var was: float = h.life + h.barrier
	var lost := 0.0
	var first := -1.0
	var t := 0.0
	var next := 0.0
	var k := 0
	while t < 6.4:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if h.life + h.barrier < was - 0.01:
			lost += was - h.life - h.barrier
			if first < 0.0:
				first = t
			print("ANEW hurt at %.2f by %.0f: burn %s poison %s bleed %s" % [t, was - h.life - h.barrier, h.get("burn_t"), h.get("poison_t"), h.get("bleed_t")])
		was = h.life + h.barrier
		if t >= next:
			next += 0.2 if t < 3.2 else 0.8
			(await _img()).save_png("%s/f%02d_%02d_%.2f.png" % [dir, f, k, t])
			k += 1
	_line(lost <= 0.0, "%s: from the moment he fell nothing hurt the hero (%.0f lost, first at %.2f)" % [boss.kind, lost, first])
	up = M._monsters.list.filter(func(m): return is_instance_valid(m) and m != boss and not m.dead)
	_line(up.is_empty(), "%s: nobody of his calling still up (%d)" % [boss.kind, up.size()])
