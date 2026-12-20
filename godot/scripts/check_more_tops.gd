## MORE TOPS: THE PICTURES (bars_by_figure.gd MORE_TOPS). `--only=moretops --shots=<dir> --phone=1266x585`. For each figure of MORE,
## on its own floor: one of its kind drawn as that figure (the floor's own where it has one, else given that look: monsters.gd
## look_to), the rest taken away, the hero 2.5 tiles before it; shown as the game shows one struck: its bar up, its name, the rune
## of what it carries (a boss shows only the rune over him: monster.gd _shows_over; his bar is the screen's). The same moment drawn
## twice: the switch off (off_<figure>.png), then on (on_<figure>.png). Lines MORETOPS <figure> ...; the last MORETOPS DONE: n of m.
extends RefCounted

const BBF := preload("res://scripts/bars_by_figure.gd")

var M
var h


func _run(secs: float, g = null, awake := false) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		if is_instance_valid(h):
			h.life = h.max_life
		if g != null and is_instance_valid(g):
			g._bar = 4.0
			g.seen = true
			# (one who lies as rubble asleep, the Unfinished, is woken and stands; his blows held off)
			if awake:
				g._cd = 5.0
				g.speed = 0.0
			else:
				g.state = "sleep"


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	h.unhurt = true
	M.loot.taught = true
	M.loot.ring_lit = true
	M.loot.level = 40
	M.loot.derive()
	var done := 0
	var cases := [["unfinished2", "unfinished", 6], ["warchief8", "warchief", 9], ["reflection_2", "reflection", 18]]
	for c in cases:
		var fig: String = c[0]
		M.way_depth = c[2]
		await M.go_to("floor%d" % c[2], "down")
		var t := 0.0
		while M._going and t < 10.0:
			await _run(0.1)
			t += 0.1
		await _run(1.0)
		if M._hud != null:
			M._hud.floor_card = {}
		var g = null
		for o in M._monsters.list:
			if is_instance_valid(o) and not o.dead and o.art != null and str(o.art.name) == fig:
				g = o
				break
		if g == null:
			for o in M._monsters.list:
				if is_instance_valid(o) and not o.dead and str(o.kind) == c[1]:
					g = o
					M._monsters.look_to(g, fig)
					break
		if g == null or g.art == null or str(g.art.name) != fig:
			print("MORETOPS %s: none of kind %s on floor %d to draw: not pictured" % [fig, c[1], c[2]])
			continue
		for o in M._monsters.list.duplicate():
			if o != g and is_instance_valid(o):
				M._monsters.list.erase(o)
				o.queue_free()
		if g.carries.is_empty():
			g.carries = ["power"]
		g.face = Vector2(0.7071, 0.7071)
		g.waits = false
		# (the hero up the screen and to its right, so that the figure stands low on the screen, its head and what is over it in view,
		# and nothing of his own over it; the first lesson done, its banner not over the screen's top)
		h.walked = 50.0
		var off: Vector2 = Vector2(-1.0, -4.5) if fig == "unfinished2" else Vector2(-0.5, -3.5)
		var at: Vector2 = M._spot_near(g.world + off, 1.5, g.world + off)
		h.world = at
		h._place()
		var awake: bool = fig == "unfinished2"
		if awake:
			M._monsters.wake(g)
			await _run(6.0, g, true)
		await _run(1.5, g, awake)
		for pass_ in [["off", false], ["on", true]]:
			BBF.MORE_TOPS = pass_[1]
			g.queue_redraw()
			await _run(0.3, g, awake)
			await M._snap(dir + "/%s_%s.png" % [pass_[0], fig])
			var s: Vector2 = g.get_global_transform_with_canvas().origin
			print("MORETOPS %s %s: '%s' (boss %s, state %s, list %s) at %.0f,%.0f on the screen; its top %.1f game pixels" % [fig, pass_[0], g.title, g.boss, g.state, g.get("_list"), s.x, s.y, g._head()])
		BBF.MORE_TOPS = false
		done += 1
	print("MORETOPS DONE: %d of %d" % [done, cases.size()])
