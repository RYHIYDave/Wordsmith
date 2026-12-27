## THUMBS CLEAR AND THE FIRST LESSONS (thumbs.gd THUMBS_CLEAR; hud.gd: the guide's arrows; touch.gd SWAP_SIDES): `--only=thumbsguide
## --shots=<dir> --phone=1266x585 --touch=1`. With THUMBS_CLEAR on, the sides as ever and then swapped (MOVE: RIGHT THUMB), what a new
## player sees: the walking lesson (its ghost on the stick's side, its words), the first fight's (the tap's ghost on the attacks'
## side). Pictured each. Last line:
## "THUMBSGUIDE: N checks, M wrong".
extends RefCounted

const Thumbs := preload("res://scripts/thumbs.gd")

var M
var h
var n := 0
var bad: Array = []
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("THUMBSGUIDE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _shot(name: String) -> void:
	if dir == "":
		return
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name])


func _W() -> float:
	return M.get_viewport().get_visible_rect().size.x / 2.0


func _to_view(v: Vector2) -> Vector2:
	return v + M._hud.position / 2.0


func _floor() -> void:
	await M.go_to("town", "down")
	await M._wait(0.3)
	await M.go_to("floor1", "down")
	await M._wait(1.0)
	h = M.hero
	h.unhurt = true


func _lessons(side: String) -> void:
	var sw: bool = side == "swapped"
	var T = M._touch
	var G = M.guide
	_line(T.swapped() == sw, "%s: MOVE: %s (swapped %s)" % [side, "RIGHT THUMB" if sw else "LEFT THUMB", T.swapped()])
	# --- the walking lesson ---
	await _floor()
	M.loot.taught = false
	h.walked = 0.0
	G.met = false
	# (the floor's own card, its name, gone by first: the lessons wait for it)
	await M._wait(4.0)
	var b: Dictionary = G._move_banner()
	var g: Dictionary = G.gesture
	_line(str(b["text"]) == ("RIGHT THUMB to MOVE" if sw else "LEFT THUMB to MOVE") and g.get("kind", "") == "stick",
		"%s, the walking lesson: \"%s\", its ghost the stick's (%s), drawn at %d%% across, the stick's side" % [side, b["text"], g.get("kind", ""), 83 if sw else 17])
	await _shot("j_lesson_walk_%s" % side)
	# --- the first fight's lesson: the tap ---
	h.walked = 9999.0
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	if best != null:
		h.world = M._free_near(best.world + Vector2(4.0, 4.0))
		best.wake_up()
	G.met = true
	G.quick = false
	# (the floor's own card, its name, gone by first: the lessons wait for it)
	await M._wait(4.0)
	g = G.gesture
	var at: Vector2 = g.get("at", Vector2(-1, -1))
	var half_ok: bool = (at.x <= _W() * 0.6) if sw else (at.x >= _W() * 0.4)
	_line(g.get("kind", "") == "tap" and half_ok, "%s, the first fight's lesson: the tap's ghost at %s, on the attacks' side" % [side, at])
	await _shot("k_lesson_tap_%s" % side)
	G.quick = true
	G.slow = true
	G.evade = true


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	var Touch = load("res://scripts/touch.gd")
	var was := [Thumbs.THUMBS_CLEAR, Touch.SWAP_SIDES, M._touch.right_move]
	M._touch.on = true
	M._touch.set_mode("auto")
	Thumbs.THUMBS_CLEAR = true
	Touch.SWAP_SIDES = true
	M._touch.right_move = false
	await _lessons("as_ever")
	M._touch.right_move = true
	await _lessons("swapped")
	Thumbs.THUMBS_CLEAR = was[0]
	Touch.SWAP_SIDES = was[1]
	M._touch.right_move = was[2]
	print("THUMBSGUIDE: %d checks, %d wrong" % [n, bad.size()])
