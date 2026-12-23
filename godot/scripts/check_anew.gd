## THE BOSSES PAINTED AGAIN, ALL BY ONE CHECK (anew.gd): `--only=anew --floor=N --bossesanew=1 --shots=<dir> --phone=1266x585 --touch=1`
##   `--what=ails`  he stands still: plain, burning, poisoned, chilled, tinted by a word, behind raised ground; pictured, and the coloured part of each
##                  looked for outside him: a box
##   `--what=fall`  what he sends out or calls up is out as he falls (FALLS); from then the hero stands in the midst of it: what it takes of his life,
##                  who of his calling is still up, and pictures of the six seconds after
extends RefCounted

const Anew := preload("res://scripts/anew.gd")
const Iso := preload("res://scripts/iso.gd")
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
	# (as one who has played: no lesson over the picture)
	h.walked = 9999.0
	M.loot.taught = true
	await _wait(2.0)
	if M._arg("what") == "fall":
		await _fall(floor_n)
	elif M._arg("what") == "cost":
		await _cost()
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
			_line(over != null and over.visible and over.material == Anew.flat(boss._sprite) and Anew.listed(boss._sprite), "%s, %s: laid only where there is something of him" % [boss.kind, q])
		else:
			_line(Anew.listed(boss._sprite) and boss._sprite.material.get_shader_parameter("ink") != null, "%s, %s: in his own colours" % [boss.kind, q])
		Anew.clipped(boss._sprite, PackedVector2Array())
	var cut: Image = Anew.picture(boss._sprite)
	cut.save_png("%s/f%02d_own.png" % [dir, f])
	_line(cut.get_used_rect().get_area() > 400, "%s: a picture of him in his own colours, for the cull (%s)" % [boss.kind, cut.get_used_rect()])


## What he costs (`--what=cost`, with his switch on and off): 30 s of his fight, the hero going round him unhurt: of his pictures the most held at
## once, what the game asks to be drawn, and how long a frame takes on this machine.
func _cost() -> void:
	h.unhurt = true
	boss.state = "chase"
	boss.life = boss.max_life * 0.3
	var t := 0.0
	var held := 0
	var calls: Array = []
	var ms: Array = []
	var vp: RID = M.get_viewport().get_viewport_rid()
	while t < 30.0:
		var a := Time.get_ticks_usec()
		await M.get_tree().process_frame
		ms.append((Time.get_ticks_usec() - a) / 1000.0)
		t += M.get_process_delta_time()
		if boss.life < boss.max_life * 0.2:
			boss.life = boss.max_life * 0.3
		var way := Vector2.from_angle(t * 0.7) * 3.2
		var to: Vector2 = boss.world + way - h.world
		h.auto_dir = Iso.to_screen(to.x, to.y).normalized() if to.length() > 0.4 else Vector2.ZERO
		var now := 0
		var seen := {}
		for fig in M._monsters._figures.values() + [boss.art]:
			if fig == null or seen.has(fig) or not str(fig.name).begins_with(boss.kind):
				continue
			seen[fig] = true
			for q in fig.sheets:
				if q != null:
					now += q.get_width() * q.get_height() * (1 if Anew.on(boss.kind) else 4)
		held = maxi(held, now)
		calls.append(RenderingServer.viewport_get_render_info(vp, RenderingServer.VIEWPORT_RENDER_INFO_TYPE_CANVAS, RenderingServer.VIEWPORT_RENDER_INFO_DRAW_CALLS_IN_FRAME))
	h.auto_dir = Vector2.ZERO
	calls.sort()
	ms.sort()
	print("ANEWCOST %s %s: his pictures %.1f MB at most; all textures %.0f MB; draw calls %d in the middling frame, %d at most; a frame %.0f ms middling, %.0f the longest" % [boss.kind, "new" if Anew.on(boss.kind) else "today", held / 1e6,
		Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6, calls[calls.size() / 2], calls[-1], ms[ms.size() / 2], ms[-1]])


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
		# (one of them struck down a moment before)
		up[0].hurt(1e9)
		await _wait(0.4)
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


## A RUN KEPT PICTURE BY PICTURE (`--rec=1` with any of the bosses' own checks, --write-movie beside it for the sound): every picture as the phone
## shows it in <shots>/frames/, named by its frame; and what the boss does and when the hero is struck, by the same numbers: REC lines, for the cut.
class Rec extends Node:
	var M
	var h
	var dir := ""
	var _was := ""
	var _life := 0.0

	## (in his entrance the hero's hands are still, whoever plays the hero; `--reclife=0.5`: the boss begins the fight at so much of his life)
	func _process(_dt: float) -> void:
		var b = null
		for m in M._monsters.list if M._monsters != null and is_instance_valid(M._monsters) else []:
			if is_instance_valid(m) and m.boss and Anew.ROWS.has(m.kind):
				b = m
		if b == null or b.dead:
			return
		if b.cine != null and not b.cine.waiting:
			h.auto_attack = false
			h.auto_whirl = false
			h.auto_change = false
		# (`--fallin=<his move>/<seconds>`: he is struck down in that move, once he is low: his last life taken by the next blow)
		var fi: PackedStringArray = M._arg("fallin").split("/")
		if fi.size() == 2 and b.life < b.max_life * 0.7 and b.h2.act != null and str(b.h2.acts()[b.h2.act["i"]]["id"]) == fi[0] and float(b.h2.act["t"]) >= float(fi[1]):
			b.life = minf(b.life, 2.0)
		if _was == "scene" and b.cine == null and M._arg("reclife") != "" and b.life > b.max_life * 0.9:
			b.life = b.max_life * float(M._arg("reclife"))

	func _ready() -> void:
		process_priority = -100000
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		RenderingServer.frame_post_draw.connect(_keep)

	## (as a player that far on: no talent point waiting, no button for one over the picture)
	func _spend() -> void:
		var T = load("res://scripts/talents.gd")
		var more := true
		while more and T.spent(h.cls, h.talents) < T.points(M.loot.talent_level()):
			more = false
			for tl in T.tree(h.cls)["talents"]:
				if T.ported(h.cls, tl["id"]) and not h.talents.has(tl["id"]) and T.take_problem(h.cls, M.loot.talent_level(), h.talents, tl["id"]) == "":
					h.talents.append(tl["id"])
					h.talents_changed()
					more = true
					break

	func _keep() -> void:
		var f := Engine.get_frames_drawn()
		if f % 10 == 0:
			_spend()
		M.get_viewport().get_texture().get_image().save_jpg("%s/frames/%05d.jpg" % [dir, f], 0.93)
		var b = null
		for m in M._monsters.list if M._monsters != null and is_instance_valid(M._monsters) else []:
			if is_instance_valid(m) and m.boss and Anew.ROWS.has(m.kind):
				b = m
		var now := ""
		if b != null:
			now = "dead" if b.dead else ("scene" if b.cine != null and not b.cine.waiting else ("waits" if b.waits else (str(b.h2.acts()[b.h2.act["i"]]["id"]) if b.h2 != null and b.h2.act != null else "-")))
		if now != _was:
			_was = now
			print("REC %d %s life %d%% apart %.1f" % [f, now, roundi(100.0 * b.life / b.max_life) if b != null else 0, h.world.distance_to(b.world) if b != null else 0.0])
		if h.life + h.barrier < _life - 1.0:
			print("REC %d struck %d%%" % [f, roundi(100.0 * (_life - h.life - h.barrier) / (h.max_life + h.max_barrier))])
		_life = h.life + h.barrier
