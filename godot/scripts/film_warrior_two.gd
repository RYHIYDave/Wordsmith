## THE WARRIOR, TODAY AND NEW, SIDE BY SIDE (check_warrior_moves.gd --film=2; tools/warrior_two_film.sh lays the two halves together): an empty piece of floor,
## no enemy, no numbers, nothing of the screen's own; him at twice the phone's size, dot for dot. The same moves by the same clock, first as today, then new:
## the three cuts, the Whirl, being struck, his fall, each at full speed and at half; and his run. HALF <0 today, 1 new> <from> <to>; SLOW <from> <to> (from the
## half's first picture). Struck and felled by hand, by the very calls a blow makes, that no number or bar comes up.
extends RefCounted

const Moves := preload("res://scripts/warrior_moves.gd")
const Iso := preload("res://scripts/iso.gd")
var M
var h
var spot: Vector2
var way: Vector2
var start := 0


func run(main, hero) -> void:
	M = main
	h = hero
	M.go_to("floor6", "start")
	await M._wait(5.0)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	var finder = preload("res://scripts/check_ranger_run.gd").new()
	finder.M = M
	finder.h = h
	# (a little down the screen from it, off the stones at its upper edge)
	spot = M._free_near(finder._open_spot(6) + Iso.screen_dir_to_world(Vector2(-0.4, 1.0)).normalized() * 2.5)
	way = Iso.screen_dir_to_world(Vector2(1, 0.0)).normalized()
	h.unhurt = true
	h._cam.zoom *= 2.0
	for on in [false, true]:
		Moves.ON = on
		h.talents = []
		h.arm()
		h._lay_arts({})
		await _back()
		await M._wait(1.0)
		_bare()
		start = Engine.get_process_frames()
		for slow in [false, true]:
			await _part(slow, func(): await _cuts())
		for slow in [false, true]:
			await _part(slow, func(): await _whirl())
		for slow in [false, true]:
			await _part(slow, func(): await _struck())
		for slow in [false, true]:
			await _part(slow, func(): await _fall())
		await _back()
		# (from behind, that he runs over the same bare floor)
		h.world = spot - way * 2.0
		h._place()
		await _for(1.2, func(_t): _walk(Iso.to_screen(way.x, way.y).normalized()))
		_walk(Vector2.ZERO)
		print("HALF %d %d %d" % [int(on), start, Engine.get_process_frames()])
	print("FILM done")


## Nothing of the screen's own on the picture, and no life bar over him.
func _bare() -> void:
	for n in M.find_children("*", "CanvasLayer", true, false):
		n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false


func _back() -> void:
	h.world = spot
	h._place()
	h._turn(way)
	h.life = h.max_life
	h._whirl_cd = 0.0
	h.moves.moved()


func _part(slow: bool, what: Callable) -> void:
	await _back()
	var a := Engine.get_process_frames()
	Engine.time_scale = 0.5 if slow else 1.0
	await _for(0.2, func(_t): pass)
	await what.call()
	Engine.time_scale = 1.0
	if slow:
		print("SLOW %d %d" % [a - start, Engine.get_process_frames() - start])


## So many seconds of the game's own time, `each` called every picture.
func _for(secs: float, each: Callable) -> void:
	var t := 0.0
	while t < secs - 1e-4:
		each.call(t)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func _cuts() -> void:
	# (the button held for three swings, then let go: he goes home)
	await _for(2.2, func(_t): h.auto_attack = true)
	h.auto_attack = false
	await _for(0.95, func(_t): pass)


func _whirl() -> void:
	h.auto_whirl = true
	await _for(0.05, func(_t): pass)
	h.auto_whirl = false
	await _for(0.85, func(_t): pass)


func _struck() -> void:
	for from in [-1.0, 1.0]:
		h._flash = 0.15
		if Moves.ON:
			h.moves.struck(h, way * from)
		await _for(0.55, func(_t): pass)


func _fall() -> void:
	h.stays_down = true
	h._fall()
	await _for(1.9, func(_t): M._fell_for = 0.0)
	h.stays_down = false
	h.revive(1.0)
	M._fell_for = -1.0


func _walk(dir: Vector2) -> void:
	h.auto_dir = dir
	var T = M.get("_touch")
	if T != null and is_instance_valid(T):
		T.stick = {"active": dir != Vector2.ZERO, "id": 99, "ox": 200.0, "oy": 400.0, "dx": dir.x, "dy": dir.y, "t0": 0, "moved": 40.0}
