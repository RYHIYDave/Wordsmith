## THE MOTH'S ENTRANCE CUT SHORT (boss_cines/moth.gd): --only=mothcut --mothintro=1. He falls in it (in the walk, in the dark, as she opens, behind the
## dust), the game is paused in it, the floor is left in it: each time all of it gone, the picture's grain, the place's dark, his scarf and she
## herself as they were; and the music's hush (music.gd quiet) back up by itself.
extends RefCounted

const Cine := preload("res://scripts/boss_cine.gd")
const Mothc := preload("res://scripts/boss_cines/moth.gd")
var M
var h
var n := 0
var bad := 0


func _line(ok: bool, what: String) -> void:
	n += 1
	bad += 0 if ok else 1
	print("MOTHCUT %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _left() -> Array:
	var out: Array = []
	if M.look != null:
		for c in M.look.flat_layer.get_children():
			if c is Mothc.Scene and not c.is_queued_for_deletion():
				out.append("the scene")
		if M.look._dark != null and not M.look._dark.visible:
			out.append("the place's dark")
	if M.get_viewport().canvas_item_default_texture_filter != Viewport.DEFAULT_CANVAS_ITEM_TEXTURE_FILTER_NEAREST:
		out.append("the grain")
	if h.tails.pull != Vector2.ZERO:
		out.append("his scarf's wind")
	var m = M.tower._moth() if M.tower.on() else null
	if m != null and (not m.visible or m.h2.a1.has("cine_pose")):
		out.append("she is not herself")
	return out


## Up to her, her entrance on and so many seconds in.
func _into(at: float) -> bool:
	await M.go_to("floor20", "down")
	await _secs(0.5)
	Cine.again.clear()
	h.life = h.max_life
	h.alive = true
	var S: Dictionary = M.tower.plan["stair"]
	h.world = Vector2(S["x"], S["y"]) + Vector2(0.4, 0.4)
	var t := 0.0
	while t < 14.0 and (Cine._on == null or not is_instance_valid(Cine._on) or Cine._on.t < at):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	return Cine._on != null and is_instance_valid(Cine._on) and M.tower._moth() != null and Mothc.scene_of(M.tower._moth()) != null


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	h.stays_down = true
	for at in [1.2, Mothc.DARKNESS + 0.4, Mothc.OPEN + 0.2, Mothc.TURN + 0.1]:
		var on := await _into(at)
		h.life = 0.0
		h._invuln = 0.0
		h._fall()
		await _secs(0.2)
		_line(on and _left().is_empty(), "he falls %.2f s into it: all of it gone, left over: %s" % [at, _left()])
		h.revive(0.05)
		await _secs(0.3)
		h.alive = true
		h.life = h.max_life
		M.get_tree().paused = false
	var on2 := await _into(Mothc.OPEN - 0.4)
	M.get_tree().paused = true
	var was: float = Cine._on.t if on2 else -1.0
	for i in 60:
		await M.get_tree().process_frame
	var still: bool = on2 and is_equal_approx(Cine._on.t, was) and M.music.dip_db > -40.0
	M.get_tree().paused = false
	await _secs(0.3)
	_line(still and Cine._on.t > was, "paused in it: it stands still, the music's hush let go of (%.1f dB after 2 s of it), and it goes on" % M.music.dip_db)
	await M.go_to("floor19", "down")
	await _secs(2.5)
	_line(_left().is_empty() and M.music.dip_db > -0.01, "the floor left in it: all of it gone, left over: %s; the hush gone (%.2f dB)" % [_left(), M.music.dip_db])
	print("MOTHCUT: %d checks, %d wrong" % [n, bad])
