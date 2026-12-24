## THE WARDEN COMES IN (boss_cines/warden_anew.gd), looked at. `--only=wardencomes --wardenanew=1 --wardenanewintro=1 --prisonanew=1 --shots=<dir>
## --phone=1266x585 --touch=1`, `WS_LAYING` for another laying of the floor. `WS_WC`:
##   scene   (as it is) the whole of it, the hero walking in through his gate the game's own way: a picture every WS_WC_EVERY frames, or at the seconds
##           WS_WC_SECS of the scene; `WS_WC_ON` seconds of the fight after it.
##   film    for `--write-movie`: the hero's last steps to his gate, the scene, WS_WC_ON seconds of the fight, played as by one who knows him; the first and
##           last picture of it told ("WARDENCOMES FILM a b"), every sound in <dir>/sounds.json.
##   halls   his hall as it is, from over its left wall: where each cell of that wall stands and what stands before it.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Hall := preload("res://scripts/act1/warden2_hall.gd")

var M
var h
var P


func _env(n: String, d: String) -> String:
	return OS.get_environment(n) if OS.has_environment(n) else d


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	M.loot.taught = true
	M.loot.ring_lit = true
	h.walked = 1e6
	P = preload("res://scripts/check_boss_profile.gd").new()
	P.M = M
	P.h = h
	P.kind = "warden"
	M.visit_roll = false
	if _env("WS_WC", "scene") == "halls":
		await _halls(dir)
	elif _env("WS_WC", "scene") == "film":
		await _film(dir)
	else:
		await _scene(dir)


func _halls(dir: String) -> void:
	preload("res://scripts/boss_cine.gd").BOSS_INTROS = false
	await P._trial("warrior", 1)
	var plan := Hall.plan()
	var o := Vector2(plan["room"][0], plan["room"][1])
	var b = M._d_boss()
	h.practice = true
	h.world = o + Vector2(9, plan["room"][3] * 0.5)
	b.world = o + Vector2(16, 4)
	b.visible = false
	M._hud.visible = false
	for c in M._touch.get_children() if M._touch != null else []:
		if c is CanvasItem:
			c.visible = false
	var name := str(preload("res://scripts/new_floor.gd").pick.get("floor1", ""))
	# (the whole wall, a row a stretch: how far out the floor is free before it)
	var y := o.y + 3.0
	var row := ""
	while y < o.y + float(plan["room"][3]) - 2.0:
		var free := 0
		for k in 14:
			var p := Vector2(o.x + 0.75 + 0.25 * k, y + (0.1 * k))
			if M._monsters.clear(p.x, p.y, 0.62):
				free += 1
		row += " %.1f:%d" % [y - o.y, free]
		y += 0.5
	print("WARDENCOMES %s corner %s gate %s: %s" % [name, o, plan["gate"], row])
	print("WARDENCOMES cells ", plan["doors"].filter(func(q): return int(q[2]) == -1).map(func(q): return Iso.to_world(Vector2(q[0], q[1])).y - o.y))
	var n := 0
	for ys in _env("WS_WC_AT", "12").split(" "):
		var w := Vector2(o.x, o.y + float(ys))
		var at := Iso.to_screen(w.x, w.y)
		h.world = w + Vector2(6.0, 1.0)
		for i in 14:
			h._cam.zoom = Vector2(2, 2)
			h.lean = at + Vector2(40, -40) - h.position - Vector2(0, -24)
			await M.get_tree().process_frame
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.get_region(Rect2i(283, 0, 700, 585)).save_png("%s/d%d.png" % [dir, n])
		print("WARDENCOMES %s %d at %s" % [name, n, at])
		_pieces(at)
		n += 1


## (what of the place's own pieces lies round a point of the wall)
func _pieces(at: Vector2) -> void:
	var A = M.look.anew if M.get("look") != null else M.prison_anew
	print("WARDENCOMES sheet ", A._sheet.get_size(), " wall line y ", at.y)
	for s in A._own:
		var r := Rect2(s.position + s.offset, s.region_rect.size)
		if r.intersects(Rect2(at + Vector2(-44, -140), Vector2(88, 150))):
			print("WARDENCOMES piece ", r, " depth ", s.position.y, " (", s.position.y - at.y, ") marked ", A._marked.has(s))


func _scene(dir: String) -> void:
	var C = preload("res://scripts/check_boss_intro.gd").new()
	C.M = M
	C.h = h
	C.dir = dir
	await P._trial("warrior", 1)
	var b = M._d_boss()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	P._plain()
	# (before his gate, and in through it)
	var g: Dictionary = C._gate()
	print("WARDENCOMES gate ", g)
	var plan := Hall.plan()
	var gate := Vector2(plan["gate"][0], plan["gate"][1])
	var into: Vector2 = (Vector2(0, 1) if plan["gate"][2] else Vector2(1, 0)) * -float(plan["gate"][3])
	h.world = gate - into * 4.0
	h._place() if h.has_method("_place") else null
	var secs: Array = Array(_env("WS_WC_SECS", "").split(" ", false)).map(func(s): return float(s))
	var every := int(_env("WS_WC_EVERY", "0"))
	var on := float(_env("WS_WC_ON", "1"))
	var n := 0
	var waited := 0.0
	var after := 0.0
	var last := -9.0
	while waited < 14.0 and after < on:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		h.life = h.max_life
		var c = b.cine
		var t: float = c.t if c != null and is_instance_valid(c) and not c.waiting else -1.0
		if (c == null or not is_instance_valid(c) or c.waiting) and last < 0.0:
			waited += dt
			C._stick(Iso.to_screen(into.x, into.y).normalized())
			if int(waited * 30.0) % 60 == 0:
				print("WARDENCOMES hero at %s, gate met %s, his scene %s" % [h.world, M._doors.intro_t if M._doors.get("intro_t") != null else "-", c != null])
			continue
		if last < 0.0:
			print("WARDENCOMES begins after %.1f s" % waited)
			C._stick(Vector2.ZERO)
		if c == null or not is_instance_valid(c):
			after += dt
			t = last + dt
		var due: bool = every > 0 and n % every == 0
		while not secs.is_empty() and t >= secs[0]:
			secs.pop_front()
			due = true
		n += 1
		last = t
		if due:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/t%05.2f.png" % [dir, t])
	print("WARDENCOMES over at %.2f, he at %s, awake %s" % [last, b.world, b.state])


class Late extends Node:
	var M

	func _ready() -> void:
		process_priority = 10000

	func _process(_dt: float) -> void:
		if M._touch != null:
			M._touch.on = true


func _film(dir: String) -> void:
	seed(int(_env("WS_WC_SEED", "5")))
	await P._trial("warrior", 1)
	var b = M._d_boss()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and m != b:
			M._monsters.list.erase(m)
			m.queue_free()
	P._plain()
	# (the player here is no thumb on the glass: check_warden_fight.gd _film)
	var late := Late.new()
	late.M = M
	M.add_child(late)
	M._hud.process_priority = 10001
	var hands := func() -> void: if M._touch != null: M._touch.on = false
	M.get_tree().process_frame.connect(hands)
	M.get_tree().physics_frame.connect(hands)
	M._hud.floor_card = {}
	# (the quests' own lines on the glass away)
	M.practice = true
	h.life = h.max_life
	h.barrier = h.max_barrier
	var plan := Hall.plan()
	var gate := Vector2(plan["gate"][0], plan["gate"][1])
	var into: Vector2 = (Vector2(0, 1) if plan["gate"][2] else Vector2(1, 0)) * -float(plan["gate"][3])
	h.world = gate - into * 5.5
	h.face = into
	for i in 20:
		await M.get_tree().process_frame
	var n := [0]
	var log = preload("res://scripts/sfx_log.gd").put_on(M, func(): return n[0])
	log.boss = b
	var first := Engine.get_frames_drawn()
	var on := float(_env("WS_WC_ON", "8"))
	var after := 0.0
	var begun := false
	var rolled := -9.0
	var t := 0.0
	while after < on and t < 40.0:
		await M.get_tree().process_frame
		n[0] = Engine.get_frames_drawn() - first
		var dt: float = M.get_process_delta_time()
		t += dt
		var c = b.cine
		var on_scene: bool = c != null and is_instance_valid(c) and not c.waiting
		h.auto_attack = false
		if on_scene:
			if not begun:
				print("WARDENCOMES scene from picture %d" % n[0])
			begun = true
			continue
		if not begun:
			h.auto_dir = Iso.to_screen(into.x, into.y).normalized()
			continue
		if after == 0.0:
			print("WARDENCOMES fight from picture %d, he at %s facing %s" % [n[0], b.world, b.face])
		after += dt
		h.auto_dir = _play(b, t, after)
	print("WARDENCOMES FILM %d %d" % [first, Engine.get_frames_drawn()])
	log.write(dir + "/sounds.json")


## One who knows him: beside him on the screen, out from under the stone, in again while it lies.
func _play(b, _t: float, _after: float) -> Vector2:
	var R = b.h2
	var id := str(R.act["id"]) if R.act != null else ""
	var at: float = R.act["t"] if R.act != null else 0.0
	var to: Vector2 = b.world - h.world
	var d := to.length()
	var look: Vector2 = R.seen()
	var way := Vector2.ZERO
	if id == "slam" and at > 0.3 and at < 0.8 and d < 4.3:
		way = Vector2(-look.y, look.x) * (1.0 if look.cross(-to) >= 0.0 else -1.0)
		if not M._monsters.clear(h.world.x + way.x * 1.2, h.world.y + way.y * 1.2, 0.3):
			way = -way
	elif id == "side" and at > 0.22 and at < 0.95 and d < 3.9:
		way = -to / maxf(d, 0.01)
	elif id == "fling" and at < 0.9:
		way = Vector2(-to.y, to.x) / maxf(d, 0.01)
	else:
		var by: Vector2 = b.world + Vector2(1.15, -1.15) * (1.0 if to.y - to.x > 0.0 else -1.0)
		if d >= 3.2:
			way = M._monsters.flow_dir(h.world, M._monsters.flow_to(b.world))
		elif d > 2.1:
			way = (by - h.world).normalized()
		else:
			h._turn(to / maxf(d, 0.01))
			h.auto_attack = true
	return Iso.to_screen(way.x, way.y).normalized() if way.length() > 0.01 else Vector2.ZERO
