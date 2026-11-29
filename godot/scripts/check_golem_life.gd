## THE GOLEM ALIVE, FILMED (`--only=golemlife --cls=tinkerer [--lively=1]`, under Godot's own recording, `--write-movie <f.avi>
## --fixed-fps 30`; heroes/tinkerer_look.gd LIVELY): the Tinkerer on floor 1 with its monsters away, her Golem whistled out beside
## her; it stands, it is turned to each of its eight sides in turn, she walks off and it rolls after her and stops, and back again.
extends RefCounted

var M
var h


func _wait(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


func run(main, hero) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	await _wait(1.0)
	for o in M._monsters.list:
		if is_instance_valid(o) and not o.dead:
			o.world = Vector2(-400, -400)
			o.state = "sleep"
			o._place()
	var kit = h.kit
	kit.golems = []
	kit._whistle(1, h.world + Vector2(2.5, 0.0), 0.01, 1)
	await _wait(4.0)
	if kit.golems.is_empty():
		print("GOLEMLIFE: no Golem")
		return
	var g: Dictionary = kit.golems[0]
	# (turned to each of its eight sides in turn, standing)
	for k in 9:
		var a := deg_to_rad(45.0 * k + 45.0)
		g["fx"] = cos(a)
		g["fy"] = sin(a)
		await _wait(0.9)
	await _wait(1.5)
	# (she walks off; it rolls after her and stops; and back)
	for way in [Vector2(1, 1), Vector2(-1, -1)]:
		h.auto_dir = way.normalized()
		await _wait(1.4)
		h.auto_dir = Vector2.ZERO
		await _wait(3.0)
	print("GOLEMLIFE: filmed")
