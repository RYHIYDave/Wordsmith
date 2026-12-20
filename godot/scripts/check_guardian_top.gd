## THE NEW GUARDIAN'S OWN TOP: THE PICTURES (bars_by_figure.gd GUARDIAN_TOP). `--only=guardiantop --shots=<dir> --phone=1266x585`.
## Floor 1, one of its guardians (guardian4, GUARDIAN_REDRAW on), the rest taken away; the hero 3 tiles off, before him. Shown as
## the game shows one struck: his bar up, his name (a leader's), the rune of what he carries over it. The same moment drawn twice:
## the switch off (off.png), then on (on.png). Then the switch on with him near the screen's top edge (on_top.png). Each line
## GUARDIANTOP ...: where the screen has him and his top; the last line GUARDIANTOP DONE.
extends RefCounted

const BBF := preload("res://scripts/bars_by_figure.gd")

var M
var h


func _run(secs: float, g = null) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life
		if g != null and is_instance_valid(g):
			g._bar = 4.0
			g.seen = true
			g.state = "sleep"


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.way_depth = 1
	await M.go_to("floor1", "down")
	var t := 0.0
	while M._going and t < 10.0:
		await _run(0.1)
		t += 0.1
	await _run(1.0)
	if M._hud != null:
		M._hud.floor_card = {}
	var g = null
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and g == null and o.art != null and str(o.art.name) == "guardian4":
			g = o
		elif is_instance_valid(o):
			M._monsters.list.erase(o)
			o.queue_free()
	if g == null:
		print("GUARDIANTOP no guardian4 on floor 1 (GUARDIAN_REDRAW off?)")
		print("GUARDIANTOP DONE")
		return
	if g.carries.is_empty():
		g.carries = ["power"]
	g.elite = true
	g.face = Vector2(0.7071, 0.7071)
	# (the hero before him, down the screen from him: he stands in the screen's middle band)
	var at: Vector2 = M._spot_near(g.world + Vector2(2.2, 2.2), 1.5, g.world + Vector2(2.2, 2.2))
	h.world = at
	h._place()
	await _run(1.2, g)
	for pass_ in [["off", false], ["on", true]]:
		BBF.GUARDIAN_TOP = pass_[1]
		g.queue_redraw()
		await _run(0.3, g)
		await M._snap(dir + "/%s.png" % pass_[0])
		var s: Vector2 = g.get_global_transform_with_canvas().origin
		print("GUARDIANTOP %s: he stands at %.0f,%.0f on the screen; his top %.1f game pixels" % [pass_[0], s.x, s.y, g._head()])
	# (near the screen's top edge: the hero further down the screen from him)
	BBF.GUARDIAN_TOP = true
	var far: Vector2 = M._spot_near(g.world + Vector2(5.0, 5.0), 2.0, at)
	h.world = far
	h._place()
	await _run(1.5, g)
	g.queue_redraw()
	await M._snap(dir + "/on_top.png")
	var s2: Vector2 = g.get_global_transform_with_canvas().origin
	print("GUARDIANTOP on, near the top: he stands at %.0f,%.0f on the screen (the hero %.1f tiles off); his top %.1f game pixels" % [s2.x, s2.y, h.world.distance_to(g.world), g._head()])
	print("GUARDIANTOP DONE")
