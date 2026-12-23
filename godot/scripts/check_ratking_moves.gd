## THE GIANT RAT KING, HE MOVES (docs/audit/2026-12-23/ratking-fight): `--only=ratkingmoves --ratkinggiant=1 --shots=<ABS dir>`: in his cistern,
## the game's own fight, clocks and hero, but staged: he walks up from four sides, makes each of his four moves twice (one lands, one is
## stepped out of), is struck, and dies. Run with --write-movie for the film (tools/ratking_moves_film.sh). It checks as it goes: that each
## blow lands and is got out of; what of memory he holds; that nothing he is cut from is missing; that his crown never leaves the picture nor
## goes behind his name; that a touch on the floor still lands where the finger is, the picture drawn back.
## WS_RK_ONLY=<a,b>: some of it only: walk, bite, words, roll, unknot, struck, stages, die. WS_RK_STILLS=1: a picture every sixth frame.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const RK := preload("res://scripts/act2/ratking.gd")
const HOME := Vector2(115.5, 88.8)

var M
var h
var boss
var B
var dir := ""
var ok := 0
var bad := 0
var most := 0
var crown := INF
var frames := 0
var slow := 0.0
var stage := ""
var begun := 0
var _was_act = null


func _line(good: bool, s: String) -> void:
	ok += 1 if good else 0
	bad += 0 if good else 1
	print("RKMOVES %s %s" % ["ok  " if good else "FAIL", s])


## A frame of it: he does nothing of his own but walk (`his` true: he may), the hero whole.
func _frame(walks := false) -> void:
	# (his cistern's sluices held shut: his moves alone to be looked at)
	boss.h2.a1["fight"] = 0.0
	M.loot.taught = true
	# (no lessons over the film: guide.gd)
	M.trial = 1
	for i in boss.h2.cds.size():
		boss.h2.cds[i] = 99.0
	if not walks:
		boss._cd = 99.0
		if boss.h2.act == null:
			boss.h2.mode = "stand"
	await M.get_tree().process_frame
	frames += 1
	if boss != null and is_instance_valid(boss) and not boss.dead:
		h.life = maxf(h.life, h.max_life * 0.4)
		var R = boss.h2.rats
		if R != null and boss._sprite.visible and boss._sprite.texture != null:
			most = maxi(most, boss.art.bytes())
			# (how far under his name's bar the top of his picture is, the screen's dots)
			var V: Transform2D = boss.get_viewport().get_canvas_transform()
			var top: float = (V * (boss.position + boss._sprite.position + Vector2(0, boss._sprite.offset.y * boss._sprite.scale.y))).y
			if stage != "unknot" and top < crown:
				crown = top
				print("RKMOVES top %.0f in %s (%s %.2f)" % [top, stage, boss._list, boss._anim_t])
	if OS.has_environment("WS_RK_STILLS") and frames % 6 == 0:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png(dir.path_join("%05d_%s.png" % [frames, stage]))


func _for(secs: float, walks := false) -> void:
	var t := 0.0
	while t < secs:
		await _frame(walks)
		t += 1.0 / 30.0


func _stand(at: Vector2, hero_at: Vector2) -> void:
	boss.world = at
	boss.h2.act = null
	boss.state = "chase"
	boss.h2.mode = "stand"
	h.world = hero_at
	h._place()
	boss.face = (hero_at - at).normalized()
	boss.art.seen = -1
	h.face = -boss.face
	h._turn(-boss.face)
	h.life = h.max_life


## Move `i`, by his own script; `away`: the way the hero steps out of it, from `when` seconds in (his move's clock).
func _move(i: int, away := Vector2.ZERO, when := 0.35, rest := 0.35) -> bool:
	var last = h.last_blow
	h.life = h.max_life
	boss.h2.start_act(boss, boss.h2.acts(), i, h)
	var struck := false
	var guard := 0
	while boss.h2.act != null and guard < 240:
		guard += 1
		if not is_same(boss.h2.act, _was_act):
			_was_act = boss.h2.act
			begun += 1
		var t: float = boss.h2.act["t"]
		B._stick(Vector2.ZERO)
		if away != Vector2.ZERO and t > when and t < when + 1.1:
			var s := Iso.to_screen(away.x, away.y)
			B._stick(s.normalized())
		await _frame()
		if not is_same(h.last_blow, last) and not h.last_blow.is_empty() and not h.last_blow.get("dodged", false):
			struck = true
	B._stick(Vector2.ZERO)
	await _for(rest)
	return struck


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(12)
	B = preload("res://scripts/check_boss_intro.gd").new()
	B.M = M
	B.h = h
	await B._onto(12)
	boss = B._boss("ratking")
	M._doors.set_process(false)
	M.loot.taught = true
	# (no lessons over the film: guide.gd)
	M.trial = 1
	h.stats["dodge"] = 0.0
	_line(RK.RATKING_GIANT and boss.art.has_method("pic"), "he is the giant (RATKING_GIANT %s)" % RK.RATKING_GIANT)
	# (off, his numbers are today's; on again, the giant's)
	RK.RATKING_GIANT = false
	_line(RK.BITE9["reach"] == 3.4 and RK.BITE9["arc"] == 130.0 and RK.BITE9["near"] == 0.6 and RK.ROLL9["half"] == 1.2 and RK.ROLL9["endR"] == 2.2 and RK.UNKNOT9["ring"] == 2.6 and RK.GAIT["stopAt"] == 1.9
		and RK.WORDS["from"] == 0.572 and RK.WORDS["rise"] == 40.8 and RK.UNKNOT["near"] == 2.5 and RK.UNKNOT["far"] == 4.5 and RK.UNKNOT["apart"] == 3.5 and RK.UNKNOT["room"] == 1.0, "with the switch off every number is the knot's own")
	RK.RATKING_GIANT = true
	h.world = HOME + Vector2(8, 0)
	h._place()
	M._monsters.wake(boss)
	boss.waits = false
	boss.max_life = 1e6
	boss.life = 1e6
	boss.words = []
	var W := 0
	while (not boss.art.whole() or boss.h2.rats == null) and W < 150:
		W += 1
		await _frame()
	print("RKMOVES his pictures in hand after %d frames" % W)
	_stand(HOME, HOME + Vector2(6.5, 0))
	await _for(3.2)
	print("RKMOVES FILM FROM %d" % Engine.get_frames_drawn())
	var only := OS.get_environment("WS_RK_ONLY")
	var does := func(n: String) -> bool:
		stage = n
		return only == "" or only.split(",").has(n)
	if does.call("walk"):
		for f in [Vector2(1, 0), Vector2(0.7071, -0.7071), Vector2(0, 1), Vector2(-0.7071, -0.7071)]:
			_stand(HOME - f * 4.6, HOME + f * 4.2)
			await _for(0.12)
			await _for(1.75, true)
	if does.call("bite"):
		_stand(HOME, HOME + Vector2(0.7071, -0.7071) * 3.7)
		await _for(0.3)
		_line(await _move(0), "the bite lands on one who stands")
		_stand(HOME, HOME + Vector2(3.7, 0))
		await _for(0.25)
		_line(not await _move(0, Vector2(1, 0.15), 0.3), "the bite is stepped back out of")
	if does.call("words"):
		_stand(HOME, HOME + Vector2(6.4, 0))
		await _for(0.3)
		_line(await _move(1, Vector2.ZERO, 0.0, 0.5), "the stolen word lands on one who stands")
		_stand(HOME, HOME + Vector2(0.7071, -0.7071) * 6.4)
		await _for(0.25)
		_line(not await _move(1, Vector2(0.7071, 0.7071), 1.22, 0.5), "the stolen word is stepped out of")
	if does.call("roll"):
		var S0 := HOME - Vector2(0.7071, -0.7071) * 3.0
		_stand(S0, S0 + Vector2(0.7071, -0.7071) * 5.0)
		await _for(0.3)
		_line(await _move(2), "the roll runs down one who stands")
		_stand(HOME + Vector2(1, 2), HOME + Vector2(-4.6, 2))
		await _for(0.25)
		_line(not await _move(2, Vector2(0, -1), 0.3), "the roll is stepped out of")
	if does.call("unknot"):
		_stand(HOME - Vector2(0.7071, -0.7071) * 3.2, HOME + Vector2(0.7071, -0.7071) * 1.4)
		await _for(0.3)
		await _move(3, Vector2.ZERO, 0.0, 0.5)
		_stand(HOME - Vector2(3, 0), HOME + Vector2(1.6, 0))
		await _for(0.25)
		await _move(3, Vector2.ZERO, 0.0, 0.5)
	if does.call("struck"):
		_stand(HOME, HOME + Vector2(0.7071, -0.7071) * 2.9)
		await _for(0.4)
		for i in 4:
			await _strikes()
			await _for(0.35)
		await _for(0.4)
	if does.call("stages"):
		# (HIS SECOND STAGE: a bite, and another at once, turned on the hero afresh; HIS THIRD: the roll that comes back)
		boss.life = boss.max_life * 0.5
		_stand(HOME, HOME + Vector2(0.7071, -0.7071) * 3.2)
		await _for(0.3)
		begun = 0
		await _move(0)
		_line(begun == 2, "his second stage: a bite is followed by another at once (%d begun)" % begun)
		boss.life = boss.max_life * 0.25
		_stand(HOME + Vector2(1, 2), HOME + Vector2(-4.0, 2))
		await _for(0.3)
		begun = 0
		await _move(2, Vector2(0, -1), 0.3)
		_line(begun == 2, "his third stage: his roll comes back (%d begun)" % begun)
	# (burning, chilled: the colour laid over him is his shape, not the box his picture lies in)
	boss.burn_t = 1.0
	await _for(0.2)
	var over = boss.get_children().filter(func(c): return c is Sprite2D and c.visible and c.texture == boss._sprite.texture and c != boss._sprite)
	_line(over.size() == 1 and over[0].material.shader.code.contains("step("), "burning, the colour over him is his own shape")
	var im: Image = load("res://scripts/anew.gd").picture(boss._sprite)
	_line(im.get_pixel(0, 0).a == 0.0 and im.get_used_rect().size.x > 100, "a copy of his picture has his colours, and nothing round him")
	boss.burn_t = 0.0
	if boss.h2.riders != null:
		_line(boss.h2.riders.held() < 15 and boss.h2.riders.gone() > 0, "his big ones: %d on him at %d%% of his life, %d gone for good" % [boss.h2.riders.held(), roundi(100.0 * boss.life / boss.max_life), boss.h2.riders.gone()])
	# (a touch on the floor lands where the finger is, the picture drawn back)
	var V: Transform2D = M.get_viewport().get_canvas_transform()
	var P := Vector2(900, 300)
	var there: Vector2 = Iso.to_world(V.affine_inverse() * P)
	var back: Vector2 = V * Iso.to_screen(there.x, there.y)
	_line(back.distance_to(P) < 1.0 and absf(V.get_scale().x - 0.84) < 0.01, "the picture at %.2f; a touch at %s is the floor's %s, seen at %s" % [V.get_scale().x, P, there, back])
	_line(crown >= 40.0, "his crown at its highest %.0f dots down the screen (his name and his life take 40)" % crown)
	_line(most > 0 and most < 90000000, "his pictures hold %.1f MB" % (most / 1e6))
	if does.call("die"):
		_stand(HOME, HOME + Vector2(0.7071, -0.7071) * 3.4)
		await _for(0.5)
		boss.life = 0.0
		boss._die()
		for i in 127:
			boss.h2.a1["fight"] = 0.0
			M.loot.taught = true
			await M.get_tree().process_frame
			frames += 1
			if OS.has_environment("WS_RK_STILLS") and frames % 6 == 0:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_png(dir.path_join("%05d_%s.png" % [frames, stage]))
	print("RKMOVES FILM TO %d" % Engine.get_frames_drawn())
	print("RKMOVES: %d ok, %d bad" % [ok, bad])


## The hero's own blow, by his own button.
func _strikes() -> void:
	h._turn((boss.world - h.world).normalized())
	h.auto_attack = true
	await _frame()
	h.auto_attack = false
