## THE GIANT AMALGAMATION, IT MOVES (docs/audit/2026-12-23/amalgam-fight): `--only=amalgammoves --amalgamgiant=1 --shots=<ABS dir>`: in its
## ossuary, the game's own fight, clocks and hero, but staged: it stands, crawls up from four sides, makes each of its moves (one lands, one is
## stepped out of), a beast bursts out of it, he goes behind it and under its arms, it is struck, and dies. Run with --write-movie for the film
## (tools/amalgam_moves_film.sh). It checks as it goes: that each blow lands and is got out of; the memory; that its hands never leave the picture;
## that he is always seen; that with the switch off every number is today's.
## WS_AM_ONLY=<a,b>: some of it only: stand, walk, fan, rain, arms, devour, burst, behind, struck, die. WS_AM_STILLS=<n>: a picture every nth frame.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const AM := preload("res://scripts/amalgam.gd")

var M
var h
var boss
var B
var dir := ""
var HOME := Vector2.ZERO
var ok := 0
var bad := 0
var most := 0
var crown := INF
var frames := 0
var stage := ""
var least_warn := INF


func _line(good: bool, s: String) -> void:
	ok += 1 if good else 0
	bad += 0 if good else 1
	print("AMMOVES %s %s" % ["ok  " if good else "FAIL", s])


## A frame of it: it does nothing of its own but walk (`walks`), the hero whole.
func _frame(walks := false) -> void:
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
		if boss._sprite.visible and boss._sprite.texture != null and boss.art.has_method("bytes"):
			most = maxi(most, boss.art.bytes())
			# (how far under its name's bar the top of its picture is, the screen's dots)
			var V: Transform2D = boss.get_viewport().get_canvas_transform()
			var top: float = (V * (boss.position + boss._sprite.position + Vector2(0, boss._sprite.offset.y * boss._sprite.scale.y))).y
			if top < crown and stage != "behind":
				crown = top
				print("AMMOVES top %.0f in %s (%s %.2f)" % [top, stage, boss._list, boss._anim_t])
	var every := int(OS.get_environment("WS_AM_STILLS")) if OS.has_environment("WS_AM_STILLS") else 0
	if every > 0 and frames % every == 0:
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg(dir.path_join("%05d_%s.jpg" % [frames, stage]), 0.9)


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


## Act `i`, by its own script; `away`: the way the hero steps out of it, from `when` seconds in (its move's own clock), for `run` seconds.
func _move(i: int, away := Vector2.ZERO, when := 0.35, rest := 0.35, run := 1.1) -> bool:
	var last = h.last_blow
	h.life = h.max_life
	boss.h2._start(boss, i, h)
	var struck := false
	var guard := 0
	while guard < 400 and (boss.h2.act != null or rest > 0.0):
		guard += 1
		var t: float = boss.h2.act["t"] if boss.h2.act != null else 99.0
		if boss.h2.act == null:
			rest -= 1.0 / 30.0
		B._stick(Vector2.ZERO)
		if away != Vector2.ZERO and t > when and t < when + run:
			var s := Iso.to_screen(away.x, away.y)
			B._stick(s.normalized())
		await _frame()
		if not is_same(h.last_blow, last) and not h.last_blow.is_empty() and not h.last_blow.get("dodged", false):
			struck = true
	B._stick(Vector2.ZERO)
	return struck


func _numbers() -> Array:
	return [AM.GAIT.duplicate(), AM.FAN.duplicate(), AM.SLAM_RING.duplicate(), AM.RAIN.duplicate(), AM.ARMS.duplicate(), AM.DEVOUR.duplicate(), AM.BURST.duplicate(), AM.ACTS.duplicate(true), AM.fan_lines().duplicate(true), AM.rain_drops().duplicate(true)]


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(12)
	B = preload("res://scripts/check_boss_intro.gd").new()
	B.M = M
	B.h = h
	await B._onto(4)
	boss = B._boss("amalgam")
	M._doors.set_process(false)
	M.loot.taught = true
	M.trial = 1
	h.stats["dodge"] = 0.0
	for R in M._doors.map.rooms:
		if M._doors.FloorMap.in_room(R, boss.world):
			HOME = Vector2(R["x"] + R["w"] * 0.5, R["y"] + R["h"] * 0.5)
	_line(AM.AMALGAM_GIANT and boss.art.has_method("pic"), "it is the giant (AMALGAM_GIANT %s)" % AM.AMALGAM_GIANT)
	# (off, its numbers are today's; on again, the giant's)
	AM.AMALGAM_GIANT = false
	var N := _numbers()
	_line(N[0]["stopAt"] == 1.9 and N[0]["cycle"] == 0.8 and N[0]["setOff"] == 0.7 and N[0]["halt"] == 0.5 and N[1]["n"] == 12 and N[1]["near"] == 1.0 and N[2]["ahead"] == 1.71 and N[3]["clear"] == 1.8
		and not N[3].has("own") and not N[4].has("own") and N[5]["near"] == 1.0 and N[5]["narrow"] == 0.7 and N[5]["reach"] == 4.2 and N[5]["maw"] == 1.15 and N[6]["spot"] == [-1.174, -1.378] and N[7][3]["far"] == 4.2 and N[7][0]["dmg"] == 1.0 and N[7][1]["dmg"] == 0.45 and N[7][2]["dmg"] == 0.75 and N[7][3]["dmg"] == 1.8 and (N[8] as Array).size() == 12, "with the switch off every number is today's")
	AM.AMALGAM_GIANT = true
	h.world = HOME + Vector2(6, 0)
	h._place()
	M._monsters.wake(boss)
	boss.waits = false
	boss.max_life = 1e6
	boss.life = 1e6
	boss.words = []
	var W := 0
	while (not boss.art.whole() or boss.h2.giant == null) and W < 200:
		W += 1
		await _frame()
	print("AMMOVES its pictures in hand after %d frames" % W)
	_stand(HOME, HOME + Vector2(4.4, 0))
	await _for(2.6)
	crown = INF
	print("AMMOVES FILM FROM %d" % Engine.get_frames_drawn())
	var only := OS.get_environment("WS_AM_ONLY")
	var does := func(n: String) -> bool:
		stage = n
		return only == "" or only.split(",").has(n)
	var D := 0.7071
	if does.call("stand"):
		_stand(HOME, HOME + Vector2(D, D) * 4.2)
		await _for(2.6)
	if does.call("walk"):
		for f in [Vector2(1, 0), Vector2(0, 1), Vector2(D, -D), Vector2(-D, -D)]:
			_stand(HOME - f * 4.4, HOME + f * 3.6)
			await _for(0.1)
			await _for(2.6 if f.x == 1.0 else 1.9, true)
	if does.call("fan"):
		_stand(HOME, HOME + Vector2(1, 0) * 3.8)
		await _for(0.35)
		_line(await _move(0), "the fan lands on one who stands")
		_stand(HOME, HOME + Vector2(D, D) * 3.9)
		await _for(0.3)
		_line(not await _move(0, Vector2(D, D), 0.25), "the fan is stepped back out of")
	if does.call("rain"):
		_stand(HOME, HOME + Vector2(1, 0) * 4.0)
		await _for(0.3)
		await _move(1, Vector2.ZERO, 0.0, 1.7)
		# (its bone mites taken off: they would bite into the next move's own test)
		for o in M._monsters.list.duplicate():
			if is_instance_valid(o) and o != boss:
				M._monsters.take_off(o)
	if does.call("arms"):
		_stand(HOME, HOME + Vector2(0, 1) * 4.0)
		await _for(0.3)
		_line(await _move(2, Vector2.ZERO, 0.0, 1.0), "the floor arms land on one who stands")
		_stand(HOME, HOME + Vector2(D, D) * 4.0)
		await _for(0.3)
		_line(not await _move(2, Vector2(D, D), 1.45, 1.2, 0.9), "the floor arms are stepped out of, the way away from it")
	if does.call("devour"):
		_stand(HOME, HOME + Vector2(D, D) * 4.0)
		await _for(0.3)
		_line(await _move(3), "devour lands on one who stands")
		_stand(HOME, HOME + Vector2(1, 0) * 3.8)
		await _for(0.3)
		_line(not await _move(3, Vector2(0.3, 1).normalized(), 0.55, 0.5, 1.3), "devour is stepped out of, to the side")
	if does.call("burst"):
		for f in [Vector2(D, -D), Vector2(0, -1)]:
			_stand(HOME, HOME + f * 4.0)
			await _for(0.3)
			await _move(4, Vector2.ZERO, 0.0, 1.0)
			for o in AM.beasts_of(boss):
				M._monsters.take_off(o)
	if does.call("behind"):
		# (HE IS NEVER LOST: once round it, close, while it stands; and behind it in its crown)
		var lost := 0
		var under := 0
		_stand(HOME, HOME + Vector2(1, 0) * 3.0)
		for i in 100:
			var a := i / 100.0 * TAU
			var at := HOME + Vector2(cos(a), sin(a)) * 2.0
			h.face = (HOME - at).normalized()
			h.world = at
			h._place()
			boss.face = Vector2(1, 0)
			await _frame()
			boss.face = Vector2(1, 0)
			var thin: float = boss.h2.giant._thin
			if boss.h2.giant.hid():
				under += 1
				lost += 1 if i > 0 and thin < 0.5 and under > 5 else 0
			else:
				under = 0
		_line(lost == 0, "once round it, close: it goes thin wherever it stands over him (%d frames not)" % lost)
		_stand(HOME, HOME + Vector2(-D, -D) * 2.4)
		await _for(0.2)
		await _move(2, Vector2.ZERO, 0.0, 0.8)
	if does.call("turns"):
		# (turned right round and round again, a new side's moves read each time: not a frame of it without its picture)
		var gone := 0
		_stand(HOME, HOME + Vector2(1, 0) * 4.0)
		for i in 160:
			boss.face = Vector2.from_angle(i / 40.0 * TAU)
			boss.h2.giant.art.turn(boss.face, 0.1)
			await _frame()
			gone += 1 if boss._sprite.texture == null or not boss._sprite.visible else 0
		_line(gone == 0, "turned round and round, it is there in every frame (%d without it)" % gone)
	if does.call("struck"):
		_stand(HOME, HOME + Vector2(1, 0) * 2.5)
		await _for(0.3)
		var was: float = boss.life
		for i in 4:
			h._turn((boss.world - h.world).normalized())
			h.auto_attack = true
			await _frame()
			h.auto_attack = false
			await _for(0.45)
		_line(boss.life < was, "the hero's own blows reach it from %.1f tiles" % 2.5)
	boss.burn_t = 1.0
	await _for(0.2)
	var over = boss.get_children().filter(func(c): return c is Sprite2D and c.visible and c.texture == boss._sprite.texture and c != boss._sprite)
	_line(over.size() == 1 and over[0].material.shader.code.contains("step("), "burning, the colour over it is its own shape")
	var im: Image = boss.art.colours_of(boss._sprite.texture)
	_line(im.get_pixel(0, 0).a == 0.0 and im.get_used_rect().size.x > 100, "a copy of its picture has its colours, and nothing round it")
	boss.burn_t = 0.0
	_line(crown >= 40.0, "its hands at their highest %.0f dots down the screen (its name and its life take 40)" % crown)
	_line(most > 0 and most < 90000000, "its pictures hold %.1f MB" % (most / 1e6))
	if does.call("die"):
		_stand(HOME, HOME + Vector2(1, 0) * 3.6)
		await _for(0.5)
		boss.life = 0.0
		boss._die()
		for i in 130:
			M.loot.taught = true
			await M.get_tree().process_frame
			frames += 1
			var every := int(OS.get_environment("WS_AM_STILLS")) if OS.has_environment("WS_AM_STILLS") else 0
			if every > 0 and frames % every == 0:
				await RenderingServer.frame_post_draw
				M.get_viewport().get_texture().get_image().save_jpg(dir.path_join("%05d_%s.jpg" % [frames, stage]), 0.9)
	print("AMMOVES FILM TO %d" % Engine.get_frames_drawn())
	print("AMMOVES: %d ok, %d bad" % [ok, bad])
